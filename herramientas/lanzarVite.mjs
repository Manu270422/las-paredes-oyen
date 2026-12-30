// El lanzador de Vite del proyecto (hallazgos CX-03 y CX-07; decisión del creador D-033). Lo ejecutan `npm run dev`,
// `npm run preview`, `npm run dev:lan`, `npm run preview:lan` y el servidor de Playwright. Hace tres cosas:
//   1. Acepta UN modo fijo (dev, preview, pruebas, dev:lan, preview:lan) y NINGÚN argumento más: así
//      `npm run dev -- --host 0.0.0.0` (npm pega los argumentos al final) se rechaza en vez de abrir la red.
//   2. Resuelve una sola vez la Vite instalada (node_modules/vite): su versión y la ruta física de su ejecutable, sin
//      enlaces (politicaVite.mjs). El archivo que se comprobó es el que se ejecuta: lo importo en este mismo proceso,
//      sin pasar por node_modules/.bin, `npx`, el PATH ni un intérprete de comandos.
//   3. Ejecuta Vite con argumentos fijos: la configuración explícita (vite.config.ts de esta raíz, que añade la segunda
//      capa), --host 127.0.0.1, el puerto del modo y --strictPort.
// Los modos de red evalúan sus dos condiciones (versión aprobada Y permiso del creador) y, en B1.2, se niegan SIEMPRE:
// este lanzador no tiene ningún camino que abra la red (D-012).
//
// Límites: no impide que alguien ejecute Vite a mano con otra configuración, ni comprueba la integridad criptográfica
// de toda la instalación de Vite (ver politicaVite.mjs). Entre la comprobación y la importación pasan milisegundos:
// quien pueda reescribir node_modules en ese instante ya controla el equipo.
//
// Códigos: 2 uso incorrecto o instalación dudosa · 3 la red no está disponible · si Vite arranca, el código es el suyo.
import { existsSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MODOS, RED_AUTORIZADA, argumentosVite, evaluarRed, evaluarVersion, resolverViteInstalada } from './politicaVite.mjs';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));

function planificar(argumentos) {
  const [modo, ...resto] = argumentos;
  const validos = Object.keys(MODOS).join(', ');
  if (typeof modo !== 'string' || !Object.hasOwn(MODOS, modo)) {
    return { codigo: 2, mensaje: `Modo desconocido: ${JSON.stringify(modo ?? null)}. Modos: ${validos}.` };
  }
  if (resto.length > 0) {
    return {
      codigo: 2,
      mensaje: `No acepto argumentos extra (${JSON.stringify(resto)}). La dirección, el puerto y la configuración son fijos: `
        + `este proyecto solo escucha en 127.0.0.1 (decisión del creador D-012).`,
    };
  }
  const raiz = realpathSync(RAIZ);
  const vite = resolverViteInstalada(raiz);
  if (MODOS[modo].red) {
    const version = vite.version === null ? { permitida: false, motivo: vite.error } : evaluarVersion(vite.version);
    const red = evaluarRed(version, RED_AUTORIZADA);
    return {
      codigo: 3,
      mensaje: `npm run ${modo} no está disponible: no abro el servidor a la red. Condiciones: ${red.motivo}.`
        + (red.permitida ? ' Aun así, este lanzador no tiene camino para abrir la red: hace falta un cambio revisado y autorizado.' : '')
        + ' Usa "npm run dev" o "npm run preview" (solo este equipo, 127.0.0.1).',
    };
  }
  if (vite.version === null) return { codigo: 2, mensaje: `No arranco Vite: ${vite.error}.` };
  const config = join(raiz, 'vite.config.ts');
  if (!existsSync(config)) return { codigo: 2, mensaje: `No arranco Vite: falta ${config}.` };
  return { raiz, binario: vite.binario, argumentos: argumentosVite(modo, config) };
}

let plan;
try {
  plan = planificar(process.argv.slice(2));
} catch (e) {
  plan = { codigo: 2, mensaje: `No arranco Vite: la comprobación falló (${e instanceof Error ? e.message : String(e)}).` };
}
if (plan.codigo !== undefined) {
  console.error(`[lanzarVite] ${plan.mensaje}`);
  process.exitCode = plan.codigo;
} else {
  process.chdir(plan.raiz);
  // Vite lee su línea de comandos de process.argv: le dejo exactamente la que habría con `node <su bin> <args>`.
  process.argv = [process.execPath, plan.binario, ...plan.argumentos];
  await import(pathToFileURL(plan.binario).href);
}
