// Política del proyecto para el servidor de Vite (hallazgos CX-02, CX-03, CX-06 y CX-07; decisiones del creador D-012,
// D-020 y D-033). Biblioteca PURA: importarla no ejecuta nada ni termina el proceso. La usan tres sitios:
//   - herramientas/lanzarVite.mjs (lo que ejecutan `npm run dev`, `preview`, `dev:lan`, `preview:lan` y Playwright);
//   - herramientas/comprobarViteParaRed.mjs (el diagnóstico de la versión, solo lectura);
//   - vite.config.ts (el plugin `protegerServidorLocal`, la segunda capa).
//
// Dos condiciones INDEPENDIENTES para abrir el servidor a la red, y hacen falta las dos:
//   1. la versión de Vite instalada está aprobada (mínimo 8.3.8 y en VERSIONES_APROBADAS; D-020);
//   2. el creador autorizó exponer el servidor (RED_AUTORIZADA). Hoy es `false` (D-012): la red no está disponible,
//      aunque la versión estuviera aprobada. Cambiarla exige una decisión del creador y una revisión.
//
// Lo que esto NO es: no es un analizador de comandos de Windows ni un candado absoluto. Quien escriba a mano otro
// comando, otra configuración (`vite --config otra.js`) o edite estos archivos puede abrir la red. Tampoco comprueba la
// integridad criptográfica de la instalación de Vite: solo que el archivo que se ejecuta es el `bin` declarado por el
// paquete instalado en node_modules/vite, sin enlaces, y que es el mismo cuya versión se evaluó.
import { existsSync, lstatSync, readFileSync, realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

/** La versión mínima que exige la política para abrir el servidor a la red (D-020). */
export const VERSION_MINIMA = '8.3.8';
/** Las versiones revisadas y aprobadas. Añadir una exige revisarla antes (avisos, compatibilidad) y autorización. */
export const VERSIONES_APROBADAS = Object.freeze(['8.3.8']);
/** El permiso del creador para exponer el servidor a la red. Independiente de la versión. Hoy no (D-012, D-033). */
export const RED_AUTORIZADA = false;
/** La única dirección en la que escuchan los servidores del proyecto. Explícita: "localhost" puede ser IPv6. */
export const HOST_LOCAL = '127.0.0.1';

/**
 * Los modos del lanzador: qué subcomando de Vite y qué puerto fijo usa cada uno (siempre con --strictPort: si el
 * puerto está ocupado, Vite falla en vez de buscar otro). Los dos de red no tienen argumentos: no se lanzan.
 */
export const MODOS = Object.freeze({
  dev: Object.freeze({ subcomando: null, puerto: 5173, red: false }),
  preview: Object.freeze({ subcomando: 'preview', puerto: 4173, red: false }),
  pruebas: Object.freeze({ subcomando: null, puerto: 5174, red: false }), // el servidor de Playwright
  'dev:lan': Object.freeze({ subcomando: null, puerto: 5173, red: true }),
  'preview:lan': Object.freeze({ subcomando: 'preview', puerto: 4173, red: true }),
});

// --- Versiones --------------------------------------------------------------------------------------------------

// SemVer 2.0.0 estricto: sin "v" delante, sin ceros a la izquierda, con preliminar (-…) y compilación (+…) opcionales.
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

/** Separo una versión SemVer en sus partes; null si no es una versión válida. */
export function analizarVersion(texto) {
  if (typeof texto !== 'string') return null;
  const m = SEMVER.exec(texto);
  if (!m) return null;
  const numeros = [m[1], m[2], m[3]].map(Number);
  if (!numeros.every(Number.isSafeInteger)) return null;
  return { mayor: numeros[0], menor: numeros[1], parche: numeros[2], preliminar: m[4] ?? null, compilacion: m[5] ?? null };
}

/** Comparo dos versiones de publicación (sin preliminar): -1, 0 o 1. Lanza si alguna no es válida. */
export function compararVersiones(a, b) {
  const x = analizarVersion(a);
  const y = analizarVersion(b);
  if (!x || !y) throw new Error(`versión no válida: ${!x ? a : b}`);
  for (const clave of ['mayor', 'menor', 'parche']) {
    if (x[clave] !== y[clave]) return x[clave] < y[clave] ? -1 : 1;
  }
  return 0;
}

/**
 * ¿La política de versiones aprueba esta versión? Devuelve { permitida, motivo }. Rechazo lo que no es texto, lo
 * inválido, lo preliminar, lo que trae metadatos de compilación, lo menor que el mínimo y lo que no está en la lista
 * de aprobadas (aunque sea mayor: una versión nueva no se da por segura sin revisarla).
 */
export function evaluarVersion(version, politica = { minima: VERSION_MINIMA, aprobadas: VERSIONES_APROBADAS }) {
  if (typeof version !== 'string' || version.trim() === '') {
    return { permitida: false, motivo: 'no se pudo determinar la versión de Vite instalada' };
  }
  const v = analizarVersion(version);
  if (!v) return { permitida: false, motivo: `"${version}" no es una versión válida` };
  if (v.preliminar !== null) return { permitida: false, motivo: `${version} es una versión preliminar, que la política no autoriza` };
  if (v.compilacion !== null) return { permitida: false, motivo: `${version} trae metadatos de compilación (+${v.compilacion}): no es una publicación aprobada` };
  if (compararVersiones(version, politica.minima) < 0) {
    return { permitida: false, motivo: `Vite ${version} es menor que la mínima de la política (${politica.minima}): tiene avisos de seguridad conocidos para un servidor abierto a la red` };
  }
  if (!politica.aprobadas.includes(version)) {
    return { permitida: false, motivo: `Vite ${version} no está en la lista de versiones revisadas y aprobadas (${politica.aprobadas.join(', ')}). Una versión mayor no se considera segura hasta revisarla` };
  }
  return { permitida: true, motivo: `Vite ${version} está en la lista de versiones aprobadas por la política del proyecto` };
}

/**
 * Las dos condiciones de la red, por separado: la versión (una evaluación de `evaluarVersion`) y el permiso del
 * creador. Solo `permitida` si se cumplen las dos; el mensaje dice cuál falla, o las dos.
 */
export function evaluarRed(evaluacionVersion, permisoDelCreador) {
  const version = evaluacionVersion?.permitida === true;
  const permiso = permisoDelCreador === true;
  const partes = [
    version ? `versión: aprobada (${evaluacionVersion.motivo})` : `versión: rechazada (${evaluacionVersion?.motivo ?? 'sin evaluar'})`,
    permiso ? 'permiso del creador: concedido' : 'permiso del creador: NO concedido (D-012: la red no está disponible)',
  ];
  return { permitida: version && permiso, version, permiso, motivo: partes.join(' · ') };
}

// --- La Vite instalada: versión y ejecutable, resueltos una sola vez -------------------------------------------

const mismaRuta = (a, b) => (process.platform === 'win32' ? resolve(a).toLowerCase() === resolve(b).toLowerCase() : resolve(a) === resolve(b));
const dentroDe = (padre, hijo) => {
  const r = relative(padre, hijo);
  return r !== '' && !r.startsWith('..') && !isAbsolute(r) && !r.split(sep).includes('..');
};
const fallo = (error) => ({ version: null, binario: null, paquete: null, error });

/**
 * Resuelvo la Vite de node_modules/vite de `raiz`: su versión y la ruta física de su ejecutable (`bin.vite` de su
 * package.json). Devuelvo { version, binario, paquete } o, ante cualquier duda, { version: null, error }.
 * Exijo (conservador): ni la carpeta del paquete ni el ejecutable pueden ser enlaces o uniones (junctions); el
 * ejecutable está DENTRO del paquete; la resolución de Node (`vite/package.json`) apunta al mismo package.json.
 * Así, el archivo cuya versión se evalúa y el que se ejecuta salen del mismo paquete, leído una vez.
 */
export function resolverViteInstalada(raiz) {
  try {
    if (typeof raiz !== 'string' || !isAbsolute(raiz)) return fallo(`la raíz del proyecto debe ser una ruta absoluta (${String(raiz)})`);
    const raizReal = realpathSync(raiz);
    const carpeta = join(raizReal, 'node_modules', 'vite');
    if (!existsSync(carpeta)) return fallo(`no existe ${carpeta}`);
    for (const ruta of [join(raizReal, 'node_modules'), carpeta]) {
      if (lstatSync(ruta).isSymbolicLink()) return fallo(`${ruta} es un enlace o una unión: no ejecuto una Vite que vive en otra parte`);
    }
    if (!lstatSync(carpeta).isDirectory()) return fallo(`${carpeta} no es una carpeta`);
    const carpetaReal = realpathSync(carpeta);
    if (!mismaRuta(carpetaReal, carpeta)) return fallo(`${carpeta} resuelve a otra ruta (${carpetaReal})`);

    const archivoPaquete = join(carpeta, 'package.json');
    let paquete;
    try {
      paquete = JSON.parse(readFileSync(archivoPaquete, 'utf8'));
    } catch (e) {
      return fallo(`no pude leer ${archivoPaquete}: ${e instanceof Error ? e.message : String(e)}`);
    }
    if (paquete === null || typeof paquete !== 'object' || paquete.name !== 'vite') return fallo(`${archivoPaquete} no es el paquete "vite"`);
    if (typeof paquete.version !== 'string') return fallo(`${archivoPaquete} no declara su versión`);

    let resuelto;
    try {
      resuelto = createRequire(join(raizReal, 'package.json')).resolve('vite/package.json');
    } catch (e) {
      return fallo(`Node no resuelve "vite/package.json" desde ${raizReal}: ${e instanceof Error ? e.message : String(e)}`);
    }
    if (!mismaRuta(resuelto, archivoPaquete)) return fallo(`Node resuelve "vite" a ${resuelto}, no a ${archivoPaquete}: resoluciones discordantes`);

    const bin = paquete.bin;
    if (bin === null || typeof bin !== 'object' || Array.isArray(bin) || typeof bin.vite !== 'string' || bin.vite === '') {
      return fallo(`${archivoPaquete} no declara "bin": { "vite": … }`);
    }
    if (isAbsolute(bin.vite) || /^[A-Za-z]:/.test(bin.vite)) return fallo(`el bin de Vite es una ruta absoluta (${bin.vite})`);
    const binario = resolve(carpeta, bin.vite);
    if (!dentroDe(carpeta, binario)) return fallo(`el bin de Vite (${bin.vite}) apunta fuera del paquete`);
    if (!existsSync(binario)) return fallo(`falta el ejecutable de Vite: ${binario}`);
    for (let ruta = binario; dentroDe(carpeta, ruta); ruta = resolve(ruta, '..')) {
      if (lstatSync(ruta).isSymbolicLink()) return fallo(`${ruta} es un enlace o una unión dentro del paquete de Vite`);
    }
    if (!lstatSync(binario).isFile()) return fallo(`${binario} no es un archivo`);
    const binarioReal = realpathSync(binario);
    if (!mismaRuta(binarioReal, binario)) return fallo(`${binario} resuelve a otra ruta (${binarioReal})`);
    return { version: paquete.version, binario: binarioReal, paquete: carpetaReal, error: null };
  } catch (e) {
    return fallo(`no pude comprobar la instalación de Vite: ${e instanceof Error ? e.message : String(e)}`);
  }
}

/** El diagnóstico de la versión (sin terminar el proceso): { codigo: 0 aprobada · 1 rechazada · 2 indeterminable, mensaje }. */
export function comprobarVersionParaRed(raiz) {
  const vite = resolverViteInstalada(raiz);
  if (vite.version === null) {
    return { codigo: 2, mensaje: `No abro el servidor a la red: ${vite.error}. Por seguridad, sin saber qué Vite está instalada no sigo.` };
  }
  const { permitida, motivo } = evaluarVersion(vite.version);
  if (!permitida) {
    return {
      codigo: 1,
      mensaje: `No abro el servidor a la red: ${motivo}.\nUsa "npm run dev" o "npm run preview", que escuchan solo en este equipo (${HOST_LOCAL}). Decisiones del creador D-012 y D-020.`,
    };
  }
  return {
    codigo: 0,
    mensaje: `${motivo}. Ojo: la versión es solo una de las dos condiciones; abrir el servidor a la red exige además el permiso del creador, que hoy no está concedido (D-012).`,
  };
}

/** Los argumentos fijos con los que el lanzador ejecuta Vite en un modo local. Lanza si el modo no existe o es de red. */
export function argumentosVite(modo, archivoConfig) {
  const m = Object.hasOwn(MODOS, modo) ? MODOS[modo] : null;
  if (!m) throw new Error(`modo desconocido: ${String(modo)}`);
  if (m.red) throw new Error(`el modo ${modo} es de red y no tiene argumentos: no se lanza (D-012)`);
  if (typeof archivoConfig !== 'string' || !isAbsolute(archivoConfig)) throw new Error('la configuración debe ser una ruta absoluta');
  return [...(m.subcomando ? [m.subcomando] : []), '--config', archivoConfig, '--host', HOST_LOCAL, '--port', String(m.puerto), '--strictPort'];
}

// --- Segunda capa: el plugin de vite.config.ts ------------------------------------------------------------------

/**
 * Los problemas de exposición de una configuración ya resuelta de Vite ([] = bien), para `dev` o `preview`. Exijo
 * exactamente `127.0.0.1` y `strictPort`; en desarrollo, además, que el WebSocket de recarga (HMR) no abra un servidor
 * propio: Vite lo crea aparte si `server.ws.port` es distinto del puerto o si hay `server.ws.server`, y entonces
 * escucha en `server.ws.host` o, si no hay, en TODAS las interfaces. `server.hmr.port/host` es un alias de `server.ws`.
 */
export function problemasDeExposicion(config, tipo) {
  const p = [];
  const opciones = tipo === 'preview' ? config?.preview : config?.server;
  const nombre = tipo === 'preview' ? 'preview' : 'server';
  if (!opciones || typeof opciones !== 'object') return [`no hay configuración de ${nombre}`];
  if (opciones.host !== HOST_LOCAL) p.push(`${nombre}.host es ${JSON.stringify(opciones.host)}; solo vale "${HOST_LOCAL}"`);
  if (opciones.strictPort !== true) p.push(`${nombre}.strictPort no es true`);
  if (tipo !== 'preview') {
    const ws = opciones.ws;
    if (ws !== false && ws !== undefined) {
      if (ws === null || typeof ws !== 'object') p.push(`server.ws tiene un valor inesperado (${JSON.stringify(ws)})`);
      else {
        if (ws.server !== undefined) p.push('server.ws.server: un servidor de WebSocket propio');
        if (ws.port !== undefined && ws.port !== opciones.port) p.push(`server.ws.port (${ws.port}) distinto del puerto (${opciones.port}): abriría otro servidor`);
        if (ws.host !== undefined && ws.host !== '' && ws.host !== HOST_LOCAL) p.push(`server.ws.host es ${JSON.stringify(ws.host)}`);
      }
    }
  }
  return p;
}

const exigirLocal = (config, tipo) => {
  const p = problemasDeExposicion(config, tipo);
  if (p.length) {
    throw new Error(`[servidor-local] No arranco el servidor ${tipo === 'preview' ? 'de preview' : 'de desarrollo'}: ${p.join('; ')}. `
      + `Este proyecto solo escucha en ${HOST_LOCAL} (decisión del creador D-012; abrir la red no está disponible).`);
  }
};

/**
 * Plugin de Vite: si la configuración efectiva de un SERVIDOR (dev o preview) no es solo-local, lo detengo antes de
 * que escuche. Las compilaciones (`vite build`) no se tocan. Al tener `configurePreviewServer`, Vite deja de dar su
 * error de "falta dist" en preview (solo lo da si ningún plugin tiene ese gancho), así que lo reproduzco aquí.
 * Límite: solo actúa si Vite carga ESTE vite.config.ts; `vite --config otro` o `configFile: false` lo saltan.
 */
export function protegerServidorLocal() {
  let comando = null;
  let esPreview = false;
  return {
    name: 'las-paredes-oyen:servidor-local',
    config(_config, entorno) {
      comando = entorno.command;
      esPreview = entorno.isPreview === true;
    },
    configResolved(config) {
      if (comando !== 'serve') return; // build: no hay servidor
      exigirLocal(config, esPreview ? 'preview' : 'dev');
    },
    configureServer(servidor) {
      exigirLocal(servidor.config, 'dev');
    },
    configurePreviewServer(servidor) {
      exigirLocal(servidor.config, 'preview');
      const salida = servidor.config.environments?.client?.build?.outDir ?? servidor.config.build.outDir;
      if (!existsSync(resolve(servidor.config.root, salida))) throw new Error(`The directory "${salida}" does not exist. Did you build your project?`);
    },
  };
}
