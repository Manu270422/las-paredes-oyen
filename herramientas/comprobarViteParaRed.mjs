// Diagnóstico de la versión de Vite para la red (hallazgos CX-02 y CX-06; decisiones del creador D-020 y D-033).
// Solo lee y responde con un código: NUNCA arranca Vite ni abre nada. Siempre hace la comprobación (no hay marca ni
// variable que la salte: las funciones puras están en politicaVite.mjs, y esto es solo el punto de entrada).
//
// La versión es solo UNA de las dos condiciones para abrir la red; la otra es el permiso del creador, que hoy no está
// concedido (D-012). Un 0 aquí NO autoriza a usar la red. `npm run dev:lan` y `preview:lan` ya no pasan por aquí: van
// por herramientas/lanzarVite.mjs, que evalúa las dos condiciones y hoy se niega siempre.
//
// Uso: node herramientas/comprobarViteParaRed.mjs   (sin argumentos; con cualquier argumento, código 2)
// Códigos: 0 versión aprobada · 1 rechazada por la política · 2 no pude determinarla, uso incorrecto o error.
import { fileURLToPath } from 'node:url';
import { comprobarVersionParaRed } from './politicaVite.mjs';

let resultado;
try {
  const argumentos = process.argv.slice(2);
  resultado = argumentos.length > 0
    ? { codigo: 2, mensaje: `No acepto argumentos (recibí ${JSON.stringify(argumentos)}). Uso: node herramientas/comprobarViteParaRed.mjs` }
    : comprobarVersionParaRed(fileURLToPath(new URL('..', import.meta.url)));
} catch (e) {
  resultado = { codigo: 2, mensaje: `No abro el servidor a la red: la comprobación falló (${e instanceof Error ? e.message : String(e)}).` };
}
(resultado.codigo === 0 ? console.log : console.error)(`[comprobarViteParaRed] ${resultado.mensaje}`);
process.exitCode = resultado.codigo;
