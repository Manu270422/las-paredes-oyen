// Mide el juego en un celular conectado por USB (M19). Necesita la app de compilarPrueba.mjs.
//
//   node herramientas/android/medirAndroid.mjs revisar                     ¿hay un celular?, ¿qué es?
//   node herramientas/android/medirAndroid.mjs tanda <carpeta> <apk sin manos> <apk con manos> baja 5 piso1
//                                                                          la comparación entera, sola: A-B-B-A con descansos (M31)
//   node herramientas/android/medirAndroid.mjs comparar <carpeta>          lo que dicen las corridas de esa carpeta (sin celular)
//   node herramientas/android/medirAndroid.mjs instalar [apk]              instala o actualiza «Paredes PRUEBA»
//   node herramientas/android/medirAndroid.mjs instalar-limpio [apk]       la quita antes: así el primer arranque es el primero
//   node herramientas/android/medirAndroid.mjs primera <carpeta> baja 4    abre el juego cuatro veces, hasta poder jugar
//   node herramientas/android/medirAndroid.mjs funciones <carpeta>         táctil, audio, linterna, pisos, minimizar (~2 min)
//   node herramientas/android/medirAndroid.mjs viajes <carpeta>            solo el eco y los cambios de piso (~1,5 min)
//   node herramientas/android/medirAndroid.mjs medir <carpeta> baja 12     recorrido continuo: FPS, memoria, temperatura
//   node herramientas/android/medirAndroid.mjs medir <carpeta> baja 3 402  lo mismo, por el 402
//   node herramientas/android/medirAndroid.mjs medir <carpeta> baja30 5    lo mismo, con el límite de 30 cuadros (M20)
//
// Cuida el teléfono (M20): no empieza si ya está caliente y se detiene sola, cerrando la app, ante un aviso térmico
// «severo». Con LPO_AUNQUE_CALIENTE=1 empieza igual, pero la parada automática no se puede quitar y lo medido así no se compara.
//
// Cada resultado dice de qué compilación es (M21, CX-16): la huella del APK instalado, leída del teléfono, y la
// identidad que lleva dentro. Los archivos llevan fecha y hora: ninguno pisa a otro, tampoco los interrumpidos.
// Y dice si vale (M31, CX-47): el paseo, y que las manos se pintaran de verdad, en la variante que toca (o que no estuvieran).
// Lo que corre dentro del juego y cómo se juzga está en sondas.mjs.
//
// Cómo habla con el juego: por ADB. `adb forward` conecta un puerto de 127.0.0.1 de ESTE equipo con el depurador de la
// WebView dentro del celular, por el cable: no se abre ningún puerto en la red Wi-Fi (D-012). La app de la Play Store no
// se toca (tiene otro identificador) y no se guarda nada que identifique el celular (ni su número de serie).
// Si hay varios dispositivos, elige con LPO_SERIAL.
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AL_PISO, GRADOS, LEER, LEER_SONDA, PASEO, PASEOS, SONDA, comparar, corridasDe, juzgarArranque, juzgarCalor, juzgarManos, juzgarRecorrido, mediana, resumir, vigilante } from './sondas.mjs';

/** La app del jugador: solo la miro, para comprobar que nadie la tocó. */
const NORMAL = 'com.elmundodemanu.lasparedesoyen';
const PAQUETE = 'com.elmundodemanu.lasparedesoyen.prueba';
const ACTIVIDAD = `${PAQUETE}/com.elmundodemanu.lasparedesoyen.MainActivity`;
const PUERTO = 9333;
const ADB = join(process.env.ANDROID_HOME ?? join(process.env.LOCALAPPDATA ?? '', 'Android', 'Sdk'), 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb');
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
let serie = [];
/** Me detengo. Si ya hay un teléfono elegido, cierro la app de prueba: abierta, lo seguiría calentando. */
const parar = (m) => {
  console.error(`[medirAndroid] ${m}`);
  if (serie.length) sh(`am force-stop ${PAQUETE}`);
  process.exit(1);
};

function adb(...args) {
  const r = spawnSync(ADB, [...serie, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
  return (r.stdout ?? '') + (r.status === 0 ? '' : (r.stderr ?? ''));
}
const sh = (orden) => adb('shell', orden).trim();

function elegirDispositivo() {
  if (!existsSync(ADB)) parar(`No encontré ADB en ${ADB}`);
  const lineas = spawnSync(ADB, ['devices'], { encoding: 'utf8' }).stdout.split('\n').slice(1).map((l) => l.trim().split(/\s+/)).filter((l) => l.length > 1);
  if (lineas.length === 0) parar('Ningún celular conectado. Mira herramientas/android/LEEME.md, «Preparar el teléfono».');
  const elegido = process.env.LPO_SERIAL ? lineas.find((l) => l[0] === process.env.LPO_SERIAL) : lineas[0];
  if (!elegido || (lineas.length > 1 && !process.env.LPO_SERIAL)) parar('Hay varios dispositivos: elige uno con LPO_SERIAL.');
  if (elegido[1] === 'unauthorized') parar('El celular no ha autorizado este PC: desbloquéalo y acepta «¿Permitir depuración por USB?».');
  if (elegido[1] !== 'device') parar(`El celular está en estado «${elegido[1]}»: desconecta y vuelve a conectar el cable.`);
  serie = ['-s', elegido[0]];
}

/** Desde qué temperatura no empiezo lo dice `juzgarCalor`, lo mismo que al comparar. */
function exigirFrio() {
  const t = estadoTermico();
  const malo = juzgarCalor(t);
  if (malo && !process.env.LPO_AUNQUE_CALIENTE)
    parar(`Así no empiezo: ${malo} (batería ${t.bateriaC} °C, aviso ${t.avisoTermico}). Si está caliente, déjalo reposar apagado o sin usar unos 20 minutos.`);
}

/** Temperatura (°C), batería y el aviso térmico de Android (0 normal … 3 severo). Con el cable puesto, SIEMPRE carga. */
function estadoTermico() {
  const b = sh('dumpsys battery');
  const t = sh('dumpsys thermalservice');
  const num = (re, s) => Number(re.exec(s)?.[1] ?? NaN);
  // Los sensores vigentes (los de «Current temperatures»): me quedo con el más caliente de piel, CPU y GPU.
  const actuales = t.split(/Current temperatures from HAL/)[1]?.split(/Current cooling/)[0] ?? '';
  const max = (tipo) => {
    const v = [...actuales.matchAll(new RegExp(`mValue=([\\d.]+), mType=${tipo}\\b`, 'g'))].map((m) => Number(m[1]));
    return v.length ? Math.max(...v) : null;
  };
  return {
    bateriaC: num(/temperature: (\d+)/, b) / 10,
    bateriaPct: num(/^\s*level: (\d+)/m, b),
    // Conectado al cable: ni la temperatura ni el porcentaje sirven para hablar de consumo.
    enchufado: /(?:AC|USB|Wireless|Dock) powered: true/.test(b),
    cargaMicroAh: num(/Charge counter: (\d+)/, b),
    avisoTermico: num(/Thermal Status: (\d+)/, t),
    pielC: max(3),
    cpuC: max(0),
    gpuC: max(1),
  };
}

/** La temperatura mientras se mide: cierra la app y para si el teléfono avisa «severo» o si dejé de verlo. `estadoTermico` a secas, solo sin nada corriendo. */
const vigilarTemperatura = vigilante(estadoTermico, () => sh(`am force-stop ${PAQUETE}`));

const huella = (datos) => createHash('sha256').update(datos).digest('hex');

/** Qué compilación está midiendo: la huella del APK instalado y lo que la página dice de sí misma. */
async function identidad(p) {
  const ruta = /package:(\S+)/.exec(sh(`pm path ${PAQUETE}`))?.[1];
  const apk = ruta ? /^[0-9a-f]{64}/.exec(sh(`sha256sum ${ruta}`))?.[0] ?? null : null;
  const web = await p.evaluar(`async () => { const guion = document.querySelector('script[type=module][src]')?.src.split('/').pop() ?? null; let ficha = null; try { const r = await fetch('./compilacion.json'); if (r.ok) ficha = await r.json(); } catch { /* una compilación anterior a M21 no la trae */ } return { guion, ficha }; }`);
  const quien = { etiqueta: web.ficha?.etiqueta ?? 'sin-etiqueta', apkSha256: apk, guion: web.guion, ficha: web.ficha };
  console.log(`[medirAndroid] Compilación «${quien.etiqueta}», APK ${apk?.slice(0, 12) ?? '¿?'}…, ${web.guion}`);
  return quien;
}

/**
 * De qué sesión y de qué teléfono es una corrida (CX-47): solo se comparan las de una misma `tanda`. El teléfono es una huella con sal que
 * no se guarda, así que distingue uno de otro dentro de la sesión y no lo identifica fuera de ella (ni a él ni su número de serie).
 */
let sesion = null;
function abrirSesion() {
  sesion = { id: `${new Date().toISOString().slice(0, 19)}-${randomBytes(3).toString('hex')}`, sal: randomBytes(16).toString('hex') };
}
const deLaSesion = () => ({ sesion: sesion?.id ?? null, dispositivoSesion: sesion && huella([sesion.sal, sh('getprop ro.serialno') || serie[1], sh('getprop ro.build.fingerprint')].join('|')).slice(0, 12) });

/** Un archivo nuevo para cada corrida: los registros anteriores se conservan. */
const archivoNuevo = (carpeta, ...partes) => join(carpeta, `${[...partes, new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)].join('-')}.json`);

/** Memoria (MB) de la app y del proceso aparte donde corre la página (el «renderer» de la WebView). */
function memoria() {
  const pss = (pid) => {
    const m = sh(`dumpsys meminfo ${pid}`);
    // Lo que no se pudo leer es `null`, no cero.
    const n = (re) => { const kB = re.exec(m)?.[1]; return kB ? Math.round(Number(kB) / 102.4) / 10 : null; };
    return { total: n(/TOTAL PSS:\s+(\d+)/), graficos: n(/Graphics:\s+(\d+)/) };
  };
  const app = sh(`pidof ${PAQUETE}`).split(/\s+/)[0];
  const uid = /userId=(\d+)|appId=(\d+)/.exec(sh(`dumpsys package ${PAQUETE}`));
  // El renderer aislado figura en los servicios de la app con el nombre del paquete de la WebView.
  const render = /(\d+):[\w.]*(?:webview|chrome)[\w.]*:sandboxed_process/.exec(sh(`dumpsys activity services ${PAQUETE}`) + sh('dumpsys activity processes | grep sandboxed'))?.[1];
  const a = app ? pss(app) : { total: null, graficos: null };
  const r = render ? pss(render) : null;
  // Sin una de las dos partes no hay total: sumar solo la otra diría que gasta la mitad (R17).
  const completa = a.total !== null && (r?.total ?? null) !== null;
  return { appMB: a.total, graficosMB: a.graficos, renderizadorMB: r?.total ?? null, totalMB: completa ? Math.round((a.total + r.total) * 10) / 10 : null, uid: uid ? undefined : 'sin app' };
}

/** El depurador de la página: evaluar código dentro del juego. */
async function conectar(limiteMs = 60_000) {
  const fin = Date.now() + limiteMs;
  while (Date.now() < fin) {
    const pid = sh(`pidof ${PAQUETE}`).split(/\s+/)[0];
    if (pid) {
      adb('forward', `tcp:${PUERTO}`, `localabstract:webview_devtools_remote_${pid}`);
      try {
        const paginas = await (await fetch(`http://127.0.0.1:${PUERTO}/json`)).json();
        const pagina = paginas.find((p) => p.type === 'page');
        if (pagina) return await abrir(pagina.webSocketDebuggerUrl);
      } catch {
        // La página todavía no está: sigo esperando.
      }
    }
    await dormir(250);
  }
  parar('La app no abrió su página en un minuto. ¿Está desbloqueado el teléfono?');
}

function abrir(url) {
  return new Promise((listo, mal) => {
    const ws = new WebSocket(url);
    const pendientes = new Map();
    let n = 0;
    ws.onerror = () => mal(new Error('sin depurador'));
    ws.onclose = () => {
      for (const p of pendientes.values()) p.mal(new Error('La página se cerró'));
      pendientes.clear();
    };
    ws.onmessage = (m) => {
      const d = JSON.parse(m.data);
      const p = pendientes.get(d.id);
      if (!p) return;
      pendientes.delete(d.id);
      const falla = d.error?.message ?? d.result?.exceptionDetails?.exception?.description ?? d.result?.exceptionDetails?.text;
      if (falla) p.mal(new Error(falla));
      else p.ok(d.result.result?.value);
    };
    const evaluar = (fn, ...args) =>
      new Promise((ok, mal2) => {
        const id = ++n;
        const t = setTimeout(() => pendientes.delete(id) && mal2(new Error('La página no respondió en 60 s')), 60_000);
        pendientes.set(id, { ok: (v) => (clearTimeout(t), ok(v)), mal: (e) => (clearTimeout(t), mal2(e)) });
        ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true } }));
      });
    ws.onopen = () => listo({ evaluar, cerrar: () => ws.close() });
  });
}

/** Toco la pantalla de verdad (con ADB) en el centro de lo que encuentre `fn` en la página. */
async function tocar(p, fn, ...args) {
  const c = await p.evaluar(fn, ...args);
  if (!c) return false;
  sh(`input tap ${Math.round(c.x)} ${Math.round(c.y)}`);
  await dormir(500);
  return true;
}
const BOTON = `(texto) => { const b = [...document.querySelectorAll('button')].find((e) => { const r = e.getBoundingClientRect(); return r.width && e.textContent.trim().toLowerCase() === texto.toLowerCase() && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
  if (!b) return null; const r = b.getBoundingClientRect(), d = devicePixelRatio; return { x: (r.x + r.width / 2) * d, y: (r.y + r.height / 2) * d }; }`;
const SELECTOR = `(s) => { const b = document.querySelector(s); if (!b) return null; const r = b.getBoundingClientRect(), d = devicePixelRatio; return r.width ? { x: (r.x + r.width / 2) * d, y: (r.y + r.height / 2) * d } : null; }`;

/** Enciendo la pantalla y quito el bloqueo. Si pide PIN, espero a quien tenga el teléfono: con él puesto no se dibuja nada. */
async function desbloquear() {
  const bloqueado = () => /(?:mDreamingLockscreen|mShowingLockscreen|isKeyguardShowing)=true/.test(sh('dumpsys window'));
  sh('input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard');
  await dormir(1200);
  for (let i = 0; bloqueado(); i++) {
    if (i === 0) console.log('[medirAndroid] El teléfono está bloqueado: desbloquéalo (espero cinco minutos).');
    if (i > 100) parar('Sigue bloqueado.');
    await dormir(3000);
  }
}

/** ¿Nunca se ha abierto desde que se instaló? Lo sabe Android: así un «primer arranque» no depende de lo que yo recuerde. */
const sinEstrenar = () => /notLaunched=true/.test(sh(`dumpsys package ${PAQUETE}`));

/**
 * Abro la app de cero y espero a que el juego cargue. Devuelve la página y cuánto tardó. Los tiempos los anota la página: lo que yo
 * tarde en preguntar por el cable no cuenta (CX-47).
 */
async function abrirJuego() {
  const estreno = sinEstrenar();
  sh(`am force-stop ${PAQUETE}`);
  await dormir(1500);
  await desbloquear();
  const inicio = Date.now();
  // La hora del teléfono justo antes de abrirla: la página lleva el mismo reloj.
  const am = sh(`date +%s%N; am start -W -n ${ACTIVIDAD}`);
  const alAbrir = Number(/^(\d{13})\d{6}/.exec(am)?.[1] ?? NaN);
  // Recién abierta, la WebView cambia de página y deja sin respuesta lo que se le preguntó antes: pregunto con plazo
  // corto y me vuelvo a conectar si calla.
  let p = null;
  for (;;) {
    if (Date.now() - inicio > 180_000) {
      const visto = p ? await Promise.race([p.evaluar(`() => [window.__juego?.estado, document.visibilityState, Math.round(performance.now())].join(' · ')`).catch(() => 'error'), dormir(5000).then(() => 'la página no responde')]) : 'sin página';
      parar(`El juego no terminó de cargar en 3 minutos (${visto}). En pantalla: ${/mCurrentFocus=.*? (\S+)}/.exec(sh('dumpsys window'))?.[1] ?? '?'}`);
    }
    p ??= await conectar();
    const estado = await Promise.race([p.evaluar(SONDA).catch(() => 'sin respuesta'), dormir(5000).then(() => 'sin respuesta')]);
    if (estado === 'inicio') break;
    if (estado === 'sin respuesta') {
      p.cerrar();
      p = null;
    }
    await dormir(200);
  }
  await dormir(300);
  const { origen, inicio: aInicio } = await p.evaluar(LEER_SONDA);
  // Las etapas que mide el propio juego (EtapasCarga.ts).
  const etapas = await p.evaluar(`() => Object.fromEntries(performance.getEntriesByType('measure').filter((m) => m.name.startsWith('carga:')).map((m) => [m.name.slice(6), Math.round(m.duration)]))`);
  const desdeElIcono = aInicio === null || !Number.isFinite(alAbrir) ? null : Math.round(origen + aInicio - alAbrir);
  return { p, carga: { estreno, ventanaMs: Number(/TotalTime: (\d+)/.exec(am)?.[1] ?? NaN), paginaHastaInicioMs: aInicio, desdeElIconoMs: desdeElIcono, etapas } };
}

/** La primera vez que una app usa la pantalla completa, Android la tapa con un aviso: lo cierro con su propio botón. */
function cerrarAvisoPantallaCompleta() {
  sh('uiautomator dump /sdcard/lpo-ventana.xml >/dev/null 2>&1; true');
  const nodo = /<node[^>]*com\.android\.systemui:id\/ok"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(sh('cat /sdcard/lpo-ventana.xml 2>/dev/null; rm -f /sdcard/lpo-ventana.xml'));
  if (!nodo) return;
  const [x1, y1, x2, y2] = nodo.slice(1).map(Number);
  sh(`input tap ${(x1 + x2) / 2} ${(y1 + y2) / 2}`);
}

/** Del aviso de audífonos a estar jugando, tocando como un jugador (y sin la introducción). */
async function empezarPartida(p, pedida) {
  // «baja30»: calidad Baja con el límite de 30 cuadros del jugador.
  const limite = pedida.endsWith('30');
  const calidad = limite ? pedida.slice(0, -2) : pedida;
  cerrarAvisoPantallaCompleta();
  await dormir(800);
  // Sin partida guardada (de una medición anterior): así «Nueva partida» no pregunta si la borra.
  await p.evaluar(`(q, l) => { for (const k of Object.keys(localStorage)) if (k.endsWith('partida')) localStorage.removeItem(k); const a = window.__juego.ctx.ajustes; a.cambiar('introVista', true); a.cambiar('telemetria', false); a.cambiar('calidad', q); if ('limitarFps' in a.valores) a.cambiar('limitarFps', l); else if (l) throw new Error('Esta compilación no tiene el límite de 30 cuadros'); }`, calidad, limite);
  const { w, h } = await p.evaluar(`() => ({ w: innerWidth * devicePixelRatio, h: innerHeight * devicePixelRatio })`);
  sh(`input tap ${Math.round(w / 2)} ${Math.round(h / 2)}`);
  for (let i = 0; i < 40; i++) {
    const estado = await p.evaluar(`() => window.__juego.estado`);
    if (estado === 'jugando') return;
    // El aviso de pantalla completa puede salir también con el primer toque, y se come los siguientes.
    if (i % 8 === 7) cerrarAvisoPantallaCompleta();
    (await tocar(p, BOTON, 'Empezar')) || (await tocar(p, BOTON, 'Start')) || (await tocar(p, BOTON, 'Nueva partida')) || (await tocar(p, BOTON, 'New game')) || (await dormir(500));
  }
  throw new Error('No logré empezar la partida tocando los botones');
}

async function ficha(p) {
  return {
    modelo: `${sh('getprop ro.product.brand')} ${sh('getprop ro.product.model')}`,
    android: sh('getprop ro.build.version.release'),
    procesador: sh('getprop ro.soc.model') || sh('getprop ro.board.platform'),
    memoriaTotalGB: Math.round(Number(/MemTotal:\s+(\d+)/.exec(sh('cat /proc/meminfo'))?.[1] ?? 0) / 104857.6) / 10,
    refrescoHz: Number(/(?:mActiveRenderFrameRate|renderFrameRate)[= ]+([\d.]+)/.exec(sh('dumpsys display'))?.[1] ?? NaN),
    ahorroDeBateria: sh('settings get global low_power') === '1',
    ...(p ? await p.evaluar(`() => { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'), r = { gpu: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : null, navegador: /Chrome\\/[\\d.]+/.exec(navigator.userAgent)?.[0], pantalla: innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio.toFixed(2), lienzo: (() => { const c = document.getElementById('lienzo'); return c.width + 'x' + c.height; })() }; g.getExtension('WEBGL_lose_context')?.loseContext(); return r; }`) : {}),
  };
}
const caidas = () => adb('logcat', '-d', '-b', 'crash').split('\n').filter((l) => l.includes(PAQUETE)).length;

/** Lo que tardan en aparecer las manos, a lo más (s). Si no llegan, la corrida no sirve y no la termino. */
const ESPERA_MANOS = 25;

/** Espero a que se pinten las manos (si esta compilación las lleva) y leo la sonda. */
async function leerArranque(p, conManos) {
  const fin = Date.now() + ESPERA_MANOS * 1000;
  let l = await p.evaluar(LEER_SONDA);
  while (Date.now() < fin && !(l.jugable && (!conManos || l.manos))) {
    await dormir(250);
    l = await p.evaluar(LEER_SONDA);
  }
  return l;
}

/** Abre el juego varias veces, hasta poder jugar: la primera (si está recién instalado) aparte de las demás. */
async function arranques(carpeta, calidad, veces) {
  mkdirSync(carpeta, { recursive: true });
  const r = { fecha: new Date().toISOString(), ...deLaSesion(), compilacion: null, calidad, vecesPedidas: veces, termicoAntes: vigilarTemperatura(), aperturas: [] };
  let archivo = null;
  try {
    for (let i = 0; i < veces; i++) {
      const termico = vigilarTemperatura();
      const { p, carga } = await abrirJuego();
      r.compilacion ??= await identidad(p);
      archivo ??= archivoNuevo(carpeta, 'arranque', r.compilacion.etiqueta, calidad);
      await empezarPartida(p, calidad);
      const { conManos } = r.compilacion.ficha ?? {};
      const a = { ...carga, ...juzgarArranque(await leerArranque(p, conManos), conManos), termico };
      r.aperturas.push(a);
      console.log(`${a.estreno ? 'PRIMERA' : 'otra vez'}  desde el icono ${a.desdeElIconoMs} ms (página ${a.hastaInicioMs})  gesto→menú ${a.gestoAMenuMs}  empezar→jugable ${a.empezarAJugableMs}  manos ${a.manos ? `${a.manos.trasElPrimerCuadroMs} ms tras el primer cuadro, «${a.variante}»` : 'no lleva'}  ${a.valido ? 'VÁLIDA' : `NO VÁLIDA: ${a.motivo}`}`);
      writeFileSync(archivo, JSON.stringify(r, null, 1) + '\n');
      sh(`am force-stop ${PAQUETE}`);
      p.cerrar();
      await dormir(4000);
    }
    r.termino = true;
  } catch (e) {
    r.interrumpida = String(e.message ?? e);
    console.error(`[medirAndroid] INTERRUMPIDA: ${r.interrumpida}`);
    sh(`am force-stop ${PAQUETE}`);
  }
  if (archivo) writeFileSync(archivo, JSON.stringify(r, null, 1) + '\n');
  return !r.interrumpida;
}

async function medir(carpeta, calidad, minutos, lugar = '401') {
  const paseo = PASEOS[lugar] ?? parar(`No tengo un paseo «${lugar}»: ${Object.keys(PASEOS).join(', ')}`);
  mkdirSync(carpeta, { recursive: true });
  adb('logcat', '-b', 'crash', '-c');
  const antes = vigilarTemperatura();
  const { p, carga } = await abrirJuego();
  const compilacion = await identidad(p);
  const archivo = archivoNuevo(carpeta, 'medir', compilacion.etiqueta, calidad, lugar);
  const r = { fecha: new Date().toISOString(), ...deLaSesion(), compilacion, calidad, minutosPedidos: minutos, lugar, carga, termicoAntes: antes, muestras: [], cierres: 0 };
  const guardar = () => writeFileSync(archivo, JSON.stringify(r, null, 1) + '\n');
  guardar();
  const todos = [];
  let atascos = [];
  try {
    await empezarPartida(p, calidad);
    await dormir(3000);
    r.dispositivo = await ficha(p);
    console.log(JSON.stringify(r.dispositivo), JSON.stringify(carga));
    // Sin las manos que tocan (o con ellas donde no van), no hay nada que medir: paro aquí y no a los cinco minutos.
    const { conManos } = compilacion.ficha ?? {};
    r.arranque = juzgarArranque(await leerArranque(p, conManos), conManos);
    if (conManos !== undefined && (r.arranque.variante !== null) !== conManos) throw new Error(conManos ? 'esta compilación lleva las manos y no se pintaron' : 'aparecieron las manos en la compilación que no las lleva');
    if (paseo.piso) await p.evaluar(AL_PISO, paseo.piso, paseo.banderas ?? []);
    await p.evaluar(PASEO, paseo);
    await dormir(1000);
    await p.evaluar(LEER); // los primeros cuadros, fuera
    const inicio = Date.now();
    while (Date.now() - inicio < minutos * 60_000) {
      for (let i = 0; i < 3; i++) {
        await dormir(9_000);
        vigilarTemperatura();
      }
      const { dts, ...x } = await p.evaluar(LEER);
      atascos = await p.evaluar(`() => window.__medida.atascos`);
      todos.push(...dts);
      const m = { seg: Math.round((Date.now() - inicio) / 1000), ...resumir(dts), ...x };
      r.muestras.push(m);
      r.total = resumir(todos);
      r.recorrido = juzgarRecorrido(r.muestras, atascos, paseo.ruta.length);
      r.manos = juzgarManos(r.muestras.map((x) => x.manos), conManos, m.calidadEfectiva);
      // Queda anotada en la muestra aunque sea la que obliga a parar (CX-50).
      vigilarTemperatura((t) => Object.assign(m, t));
      Object.assign(m, memoria());
      console.log(`${String(m.seg).padStart(4)} s  ${m.fps} FPS  p95 ${m.msP95} ms  p99 ${m.msP99}  >50 ms ${m['pct>50ms']} %  ${m.calidadEfectiva}${m.limiteFps ? ' (30)' : ''} ${m.lienzo}  vuelta ${m.vuelta}, punto ${m.haciaPunto}, ${m.metros} m${m.atascos ? `, ATASCOS ${m.atascos}` : ''}  batería ${m.bateriaC} °C ${m.bateriaPct} % (aviso ${m.avisoTermico})  ${m.totalMB === null ? 'memoria a medias' : `${m.totalMB} MB`}`);
      guardar();
      if (m.estado !== 'jugando') throw new Error(`El juego pasó a «${m.estado}» a mitad de la medición`);
    }
    r.termino = true;
  } catch (e) {
    r.interrumpida = String(e.message ?? e);
    console.error(`[medirAndroid] INTERRUMPIDA: ${r.interrumpida}`);
  }
  r.cierres = caidas();
  r.recorrido ??= juzgarRecorrido(r.muestras, atascos, paseo.ruta.length);
  r.manos ??= juzgarManos([], compilacion.ficha?.conManos, calidad);
  r.valida = !r.interrumpida && r.recorrido.valido && r.manos.valido;
  guardar();
  if (todos.length) writeFileSync(archivo.replace(/\.json$/, '-cuadros.json'), JSON.stringify(todos));
  if (r.muestras.length) console.log('TOTAL', JSON.stringify(r.total), 'cierres', r.cierres);
  console.log(r.recorrido.valido ? 'RECORRIDO VÁLIDO' : `RECORRIDO NO VÁLIDO: ${r.recorrido.motivo}`, JSON.stringify(r.recorrido));
  console.log(r.manos.valido ? `MANOS: ${r.manos.llevaManos ? `«${r.manos.variante}», en el ${r.manos.pctCuadrosConManos} % de los cuadros` : 'no las lleva, y no aparecieron'}` : `MANOS NO VÁLIDAS: ${r.manos.motivo}`);
  sh(`am force-stop ${PAQUETE}`);
  p.cerrar();
  return !r.interrumpida;
}

/** Los resultados de una carpeta. Con uno dañado no se compara nada: no se sabe de qué bloque era. */
function leerResultados(carpeta) {
  return readdirSync(carpeta).filter((f) => /^(medir|arranque)-.*\.json$/.test(f) && !f.endsWith('-cuadros.json')).sort().map((f) => {
    try {
      return JSON.parse(readFileSync(join(carpeta, f), 'utf8'));
    } catch {
      return parar(`${f} está dañado o a medias: así no comparo esa carpeta.`);
    }
  });
}

/** Sin manos contra con manos, en palabras. */
function mostrarComparacion(carpeta) {
  const archivos = leerResultados(carpeta);
  const resultado = comparar(archivos.flatMap(corridasDe));
  for (const { que, sesion: s, orden: o, concluye, reparos, inconcluyentes, valores } of resultado) {
    console.log(`\n${que}   [${o}]${s ? `   tanda ${s}` : ''}${concluye ? '' : '   NO CONCLUYE'}`);
    for (const x of reparos) console.log(`   ! ${x}`);
    for (const [k, porque] of Object.entries(inconcluyentes)) console.log(`   ? «${k}» no concluye: ${porque}`);
    if (valores) console.table(valores);
  }
  // Lo que tardan las manos en cargar, solo de las tandas cuyos arranques concluyen.
  const arranca = (r) => r.que.includes('arranque');
  for (const r of archivos.filter((r) => r.aperturas && resultado.some((x) => x.sesion === r.sesion && arranca(x)) && resultado.every((x) => x.sesion !== r.sesion || !arranca(x) || x.concluye))) {
    const manos = r.aperturas.flatMap((a) => a.manos ?? []);
    if (manos.length) console.log(`   ${r.fecha.slice(11, 16)}: las manos cargan en ${mediana(manos.map((m) => m.cargaMs))} ms y se pintan ${mediana(manos.map((m) => m.trasElPrimerCuadroMs))} ms después del primer cuadro jugable`);
  }
  if (!resultado.length) console.log('No hay corridas en esa carpeta.');
  else writeFileSync(join(carpeta, 'comparacion.json'), JSON.stringify(resultado, null, 1) + '\n');
}

/** Cómo está la app del jugador (versión y fechas). Nada de esto la abre ni la toca. */
const appNormal = () => {
  const d = sh(`dumpsys package ${NORMAL}`);
  return sh(`pm path ${NORMAL}`).startsWith('package:') ? ['versionName', 'firstInstallTime', 'lastUpdateTime'].map((k) => new RegExp(`${k}=(.+)`).exec(d)?.[1]?.trim() ?? '?').join(' · ') : 'no está instalada';
};

function instalar(apk, limpio) {
  if (!apk || !existsSync(apk)) parar('Falta el APK: corre antes `node herramientas/android/compilarPrueba.mjs`.');
  const antes = appNormal();
  // Se quita SOLO la de prueba, con sus datos de prueba. Es la única forma de repetir un primer arranque: el Realme no deja borrar datos por ADB.
  if (limpio) adb('uninstall', PAQUETE);
  console.log(adb('install', '-r', apk).trim());
  // No me fío de «Success»: comparo lo que quedó en el teléfono con el archivo.
  const local = huella(readFileSync(apk));
  const puesto = /^[0-9a-f]{64}/.exec(sh(`sha256sum ${/package:(\S+)/.exec(sh(`pm path ${PAQUETE}`))?.[1]}`))?.[0];
  if (puesto !== local) parar(`Lo instalado (${puesto?.slice(0, 12)}…) no es este APK (${local.slice(0, 12)}…).`);
  if (limpio && !sinEstrenar()) console.warn('[medirAndroid] Android no la da por recién instalada: el primer arranque no contará como tal.');
  if (appNormal() !== antes) parar(`La app normal cambió (antes: ${antes}; ahora: ${appNormal()}). Me detengo.`);
  console.log(`Instalado y comprobado: SHA-256 ${local}. La app normal sigue igual (${antes}).`);
}

/** Entre bloque y bloque: pantalla apagada hasta volver a la temperatura del primero, tres minutos como poco y quince como mucho. */
async function reposar(meta) {
  sh(`am force-stop ${PAQUETE}; input keyevent KEYCODE_HOME; input keyevent KEYCODE_SLEEP`);
  const empezo = Date.now();
  const van = () => (Date.now() - empezo) / 60_000;
  for (let t = vigilarTemperatura(); van() < 15; t = vigilarTemperatura()) {
    if (van() >= (process.env.LPO_DESCANSO ? Number(process.env.LPO_DESCANSO) : 3) && t.bateriaC <= meta.bateriaC + 0.5 && t.avisoTermico <= meta.avisoTermico) break;
    await dormir(20_000);
  }
  const t = estadoTermico();
  console.log(`[medirAndroid] Descansó ${van().toFixed(1)} min: batería ${t.bateriaC} °C (al empezar, ${meta.bateriaC}), aviso ${t.avisoTermico}`);
  return t;
}

/**
 * La comparación entera (CX-47): A-B-B-A, donde A no lleva las manos y B sí. En cada bloque, lo mismo y en el mismo orden: instalar de
 * cero, abrir el juego tres veces y pasear. Si algo se interrumpe (calor, cable), para ahí: lo hecho queda guardado. Y si después de
 * descansar sigue a más grados del primer bloque de los que se pueden comparar, también: seguir solo gastaría la batería (M35).
 */
async function tanda(carpeta, sin, con, calidad, minutos, lugar) {
  for (const f of [sin, con]) if (!f || !existsSync(f)) parar(`No encuentro el APK ${f}`);
  if (!PASEOS[lugar]) parar(`No tengo un paseo «${lugar}»`);
  // Pruebo ahora si la pantalla se puede encender sola: dentro de media hora puede no haber nadie.
  sh('input keyevent KEYCODE_SLEEP');
  await dormir(2000);
  await desbloquear();
  abrirSesion();
  const meta = estadoTermico();
  console.log(`[medirAndroid] Tanda A-B-B-A, ${calidad}, ${lugar}: ~${Math.round(4 * (Number(minutos) + 4) + 3 * 8)} min. La app normal: ${appNormal()}`);
  for (const [i, apk] of [sin, con, con, sin].entries()) {
    if (i) {
      const t = await reposar(meta);
      const salto = Math.abs(t.bateriaC - meta.bateriaC);
      const malo = juzgarCalor(t) ?? (salto > GRADOS ? `está a ${salto.toFixed(1)} °C de como empezó, y para comparar son ${GRADOS} como mucho` : null);
      if (malo && !process.env.LPO_AUNQUE_CALIENTE) {
        console.error(`[medirAndroid] No sigo con el bloque ${i + 1}: ${malo}. Repite la tanda completa con el teléfono frío.`);
        break;
      }
    }
    await desbloquear();
    console.log(`\n===== Bloque ${i + 1} de 4: ${'ABBA'[i]} =====`);
    instalar(apk, true);
    const bien = (await arranques(carpeta, calidad, 3)) && (await medir(carpeta, calidad, Number(minutos), lugar));
    if (!bien) break;
  }
  mostrarComparacion(carpeta);
}

/** El eco al cambiar de cuarto: cuánto bloquea el hilo principal (M20). */
const medirEco = (p) =>
  p.evaluar(`async () => { const a = window.__juego.ctx.audio, t = []; for (let k = 0; k < 3; k++) for (const s of ['escalera', 'bano', 'pasillo', 'sala', 'ducto', 'habitacion']) { const i = performance.now(); a.fijarReverb(s); t.push(performance.now() - i); await new Promise((r) => setTimeout(r, 250)); } t.sort((x, y) => x - y); return { medianaMs: Math.round(t[9] * 10) / 10, maximoMs: Math.round(t[17] * 10) / 10 }; }`);

/** Cambios de piso: cuánto duran, todos los cuadros largos (y cuándo) y lo que esperó a que la GPU enlazara programas. */
async function medirViajes(p, veces = 2) {
  await p.evaluar(`() => { if (window.__enlace) return; const gl = window.__juego.ctx.renderizador.webgl.getContext(), E = (window.__enlace = { ms: 0, n: 0 }), o = gl.getProgramInfoLog.bind(gl); gl.getProgramInfoLog = (x) => { const t = performance.now(), r = o(x); E.ms += performance.now() - t; E.n++; return r; }; }`);
  const viajes = [];
  for (let k = 0; k < veces; k++)
    for (const hacia of ['piso3', 'piso4']) {
      vigilarTemperatura();
      const v = await p.evaluar(
        `async (hacia) => { const J = window.__juego, t0 = performance.now(), largos = []; let peor = 0, u = t0, sigue = true; window.__enlace.ms = 0; window.__enlace.n = 0;
          const f = (t) => { const d = t - u; peor = Math.max(peor, d); if (d > 60) largos.push([Math.round(u - t0), Math.round(d)]); u = t; if (sigue) requestAnimationFrame(f); }; requestAnimationFrame(f);
          J.ctx.viaje.cambiarDePiso(hacia, 'escalera');
          while (!(J.estado === 'jugando' && J.ctx.piso.id === hacia) && performance.now() - t0 < 40000) await new Promise((r) => setTimeout(r, 30));
          const ms = Math.round(performance.now() - t0); await new Promise((r) => setTimeout(r, 1500)); sigue = false; const i = J.ctx.renderizador.webgl.info.memory;
          return { hacia, llego: J.ctx.piso.id === hacia, ms, peorCuadroMs: Math.round(peor), largos, enlaceMs: Math.round(window.__enlace.ms), programas: window.__enlace.n, geometrias: i.geometries, texturas: i.textures }; }`,
        hacia,
      );
      viajes.push(v);
      console.log(JSON.stringify(v));
      await dormir(1500);
    }
  return viajes;
}

/** Solo el eco y los cambios de piso: corto, para alternar compilaciones con el teléfono frío. */
async function soloViajes(carpeta) {
  mkdirSync(carpeta, { recursive: true });
  const antes = vigilarTemperatura();
  const { p, carga } = await abrirJuego();
  const compilacion = await identidad(p);
  const archivo = archivoNuevo(carpeta, 'viajes', compilacion.etiqueta);
  const r = { fecha: new Date().toISOString(), compilacion, carga, termicoAntes: antes };
  try {
    await empezarPartida(p, 'baja');
    await dormir(4000);
    r.lienzo = (await p.evaluar(LEER.replace('M.dts.splice(0)', '[]').replace('const M = window.__medida', 'const M = { atascos: [], metros: 0 }'))).lienzo;
    r.eco = await medirEco(p);
    console.log('eco', JSON.stringify(r.eco));
    vigilarTemperatura();
    r.viajes = await medirViajes(p);
  } catch (e) {
    r.interrumpida = String(e.message ?? e);
    console.error(`[medirAndroid] INTERRUMPIDA: ${r.interrumpida}`);
  }
  r.termicoDespues = estadoTermico();
  writeFileSync(archivo, JSON.stringify(r, null, 1) + '\n');
  sh(`am force-stop ${PAQUETE}`);
  p.cerrar();
}

async function funciones(carpeta) {
  mkdirSync(carpeta, { recursive: true });
  adb('logcat', '-b', 'crash', '-c');
  const { p, carga } = await abrirJuego();
  const compilacion = await identidad(p);
  const archivo = archivoNuevo(carpeta, 'funciones', compilacion.etiqueta);
  const r = { fecha: new Date().toISOString(), compilacion };
  const anotar = (clave, valor) => {
    r[clave] = valor;
    console.log(clave, JSON.stringify(valor));
    writeFileSync(archivo, JSON.stringify(r, null, 1) + '\n');
    // Entre comprobación y comprobación, también aquí (CX-50).
    vigilarTemperatura();
  };
  anotar('carga', carga);
  await empezarPartida(p, 'baja');
  await dormir(2500);
  anotar('dispositivo', await ficha(p));
  anotar('audio', await p.evaluar(`() => { const c = window.__juego.ctx.audio.contexto; return { estado: c.state, latenciaMs: Math.round(((c.outputLatency || 0) + (c.baseLatency || 0)) * 1000), tasa: c.sampleRate }; }`));

  // Los controles, con toques de verdad: palanca (mover), la otra mitad (mirar), linterna y E.
  const estado = `() => { const { jugador: j, linterna: l } = window.__juego.ctx; return { x: j.posicion.x, z: j.posicion.z, yaw: j.yaw, linterna: l.encendida, enfocado: window.__juego.interaccion.enfocado?.id ?? null, modo: document.documentElement.dataset.modoEntrada }; }`;
  const { w, h } = await p.evaluar(`() => ({ w: innerWidth * devicePixelRatio, h: innerHeight * devicePixelRatio })`);
  const en = (x, y) => `${Math.round(w * x)} ${Math.round(h * y)}`;
  await p.evaluar(`() => window.__juego.ctx.jugador.teletransportar(9, 10.5, -90)`);
  await dormir(400);
  const a = await p.evaluar(estado);
  sh(`input swipe ${en(0.2, 0.7)} ${en(0.2, 0.45)} 1500`);
  const b = await p.evaluar(estado);
  sh(`input swipe ${en(0.6, 0.4)} ${en(0.75, 0.4)} 500`);
  await dormir(200);
  const c = await p.evaluar(estado);
  await tocar(p, SELECTOR, '.tactil__boton--linterna');
  const d = await p.evaluar(estado);
  anotar('tactil', { modo: c.modo, moverM: Math.round(Math.hypot(b.x - a.x, b.z - a.z) * 100) / 100, girarGrados: Math.round(((c.yaw - b.yaw) * 180) / Math.PI), linternaCambia: d.linterna !== c.linterna });
  await p.evaluar(`() => { const { ctx } = window.__juego, d = ctx.nivel.puertas.find((x) => x.id === 'p401'); ctx.jugador.teletransportar(7.5, 10.35, 0); d.fijarInstantaneo?.(false); }`);
  await dormir(700);
  const antesE = await p.evaluar(estado);
  await tocar(p, SELECTOR, '.tactil__boton--interactuar');
  await dormir(1200);
  anotar('interaccion', { enfocado: antesE.enfocado, puertaAbierta: await p.evaluar(`() => window.__juego.ctx.nivel.puertas.find((x) => x.id === 'p401').abierta`) });

  anotar('eco', await medirEco(p));

  // Cambios de piso: 4 → 3 → 4, dos veces (la segunda ya no estrena nada).
  anotar('viajes', await medirViajes(p));

  // Minimizar 10 s y volver.
  const memoriaAntes = memoria();
  const pidAntes = sh(`pidof ${PAQUETE}`);
  await p.evaluar(`() => { window.__perdio = 0; document.getElementById('lienzo').addEventListener('webglcontextlost', () => window.__perdio++); }`);
  sh('input keyevent KEYCODE_HOME');
  await dormir(10_000);
  const fuera = { audio: await p.evaluar(`() => window.__juego.ctx.audio.contexto.state`).catch(() => 'página congelada') };
  sh(`am start -n ${ACTIVIDAD}`);
  await dormir(2500);
  const mismoProceso = sh(`pidof ${PAQUETE}`) === pidAntes;
  const vuelta = await p.evaluar(`() => ({ estado: window.__juego.estado, contextosPerdidos: window.__perdio })`).catch((e) => ({ error: e.message }));
  (await tocar(p, BOTON, 'Reanudar')) || (await tocar(p, BOTON, 'Continuar')) || (await tocar(p, BOTON, 'Continue'));
  await dormir(1500);
  anotar('minimizar', { mismoProceso, fuera, vuelta, alReanudar: await p.evaluar(`() => ({ estado: window.__juego.estado, audio: window.__juego.ctx.audio.contexto.state })`), memoriaAntes });

  // El botón «atrás» del sistema: en juego, pausa (no cierra la app).
  sh('input keyevent KEYCODE_BACK');
  await dormir(1000);
  anotar('atras', await p.evaluar(`() => window.__juego.estado`).catch(() => 'se cerró'));
  anotar('cierres', caidas());
  p.cerrar();
}

const [orden, ...mas] = process.argv.slice(2);
const carpeta = mas[0] ?? '.';
if (orden === 'comparar') {
  mostrarComparacion(carpeta);
  process.exit(0);
}
elegirDispositivo();
/** Una parada que nadie atendió (la térmica, por ejemplo, mientras descansa o en `funciones`): lo digo y cierro la app. */
const alFallar = (e) => parar(String(e?.message ?? e));
if (['medir', 'primera', 'viajes', 'tanda'].includes(orden)) exigirFrio();
if (orden === 'revisar') console.log({ ...(await ficha(null)), ...estadoTermico(), instalada: sh(`pm path ${PAQUETE}`).startsWith('package:'), appNormal: appNormal() });
else if (orden === 'instalar' || orden === 'instalar-limpio') {
  // Sin ruta, el último que armó compilarPrueba.mjs.
  const lista = join(tmpdir(), 'lpo-android-prueba', 'apk.txt');
  instalar(mas[0] ?? (existsSync(lista) ? readFileSync(lista, 'utf8') : null), orden === 'instalar-limpio');
} else if (orden === 'medir') await medir(carpeta, mas[1] ?? 'baja', Number(mas[2] ?? 12), mas[3] ?? '401');
else if (orden === 'primera') await arranques(carpeta, mas[1] ?? 'baja', Number(mas[2] ?? 4));
else if (orden === 'tanda') await tanda(carpeta, mas[1], mas[2], mas[3] ?? 'baja', Number(mas[4] ?? 5), mas[5] ?? 'piso1').catch(alFallar);
else if (orden === 'viajes') await soloViajes(carpeta).catch(alFallar);
else if (orden === 'funciones') await funciones(carpeta).catch(alFallar);
else parar('Órdenes: revisar, tanda <carpeta> <apk sin manos> <apk con manos> [calidad] [minutos] [lugar], comparar <carpeta>, instalar [apk], instalar-limpio [apk], primera <carpeta> [calidad] [veces], viajes <carpeta>, funciones <carpeta>, medir <carpeta> [baja|media|auto|baja30|media30] [minutos] [401|402|piso1|piso2|piso3]');
adb('forward', '--remove', `tcp:${PUERTO}`);
process.exit(0);
