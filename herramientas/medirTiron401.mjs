// ¿Los modelos del 401 dan un tirón la primera vez que se ven? Mide los cuadros del primer vistazo a la sala (y a
// otros puntos) con los modelos y con sus descargas bloqueadas, en Baja y Media.
// Uso (con el servidor de pruebas corriendo: node herramientas/lanzarVite.mjs pruebas):
//   node herramientas/medirTiron401.mjs <etiqueta> <carpeta-de-salida-fuera-del-repo>
// Cómo: partida nueva; espera a que lleguen los modelos (o 8 s si están bloqueados); el jugador, en el pasillo,
// mirando la pared; entonces lo coloco en la sala mirando el televisor y el sofá, y anoto cada cuadro durante 2 s.
// Luego repito el mismo vistazo (ya compilado) como referencia. Lo que importa es el peor cuadro del primer vistazo.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(new URL('../package.json', import.meta.url));
const { chromium } = require('@playwright/test');

const [, , etiqueta = 'tiron', salida = '.'] = process.argv;
mkdirSync(salida, { recursive: true });
const URL_JUEGO = 'http://127.0.0.1:5174/';
const args = ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'];

// Vistazos en celdas: dónde está el jugador y a dónde mira (x, altura en m, y).
const VISTAZOS = [
  { nombre: 'sala', en: [9.6, 7.7], mira: [9.9, 0.75, 5.2] },
  { nombre: 'sofa', en: [7.0, 7.2], mira: [9.4, 0.45, 8.5] },
  { nombre: 'oeste', en: [10.4, 8.2], mira: [5.3, 1.0, 6.6] },
  { nombre: 'dormitorio', en: [8.6, 4.3], mira: [6.6, 0.5, 2.0] },
];

const resultado = { etiqueta, fecha: new Date().toISOString(), casos: {} };
const navegador = await chromium.launch({ channel: 'chrome', headless: true, args });
try {
  for (const calidad of ['baja', 'media']) {
    for (const modelos of [true, false]) {
      const contexto = await navegador.newContext({ viewport: { width: 1280, height: 720 }, locale: 'es-CO' });
      const page = await contexto.newPage();
      if (!modelos) await page.route('**/modelos/muebles/*.glb', (r) => r.abort());
      // Desde M17, «sin modelos» también es sin las texturas reales de los acabados antiguos.
      if (!modelos) await page.route('**/texturas/apartamento/*.webp', (r) => r.abort());
      await page.goto(URL_JUEGO);
      await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 240_000 });
      await page.evaluate((q) => window.__juego.ctx.ajustes.cambiar('calidad', q), calidad);
      await page.reload();
      await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 240_000 });
      await page.keyboard.press('Space');
      await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
      await page.getByRole('button', { name: 'Empezar', exact: true }).click();
      await page.waitForFunction(() => window.__juego?.estado === 'jugando', null, { timeout: 60_000 });
      const datos = await page.evaluate(
        async ({ vistazos, conModelos }) => {
          const J = window.__juego;
          const { ctx } = J;
          const C = 1.3;
          const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
          const cuadro = () => new Promise((r) => requestAnimationFrame(r));
          const limite = performance.now() + 20_000;
          const total = () => ctx.nivel.muebles.filter((m) => m.modelo).length;
          if (conModelos) {
            // Espero a que lleguen todos los que el mapa pide (y no queden más pendientes por 1 s).
            let ultimo = -1;
            let quieto = 0;
            while (performance.now() < limite && quieto < 1000) {
              // Desde M17: también las texturas reales (cuentan como pendientes hasta quedar puestas).
              const n = total() * 100 + (ctx.nivel.acabados?.puestas.length ?? 0);
              quieto = n === ultimo && n > 0 && (ctx.nivel.acabados?.pendientes ?? 0) === 0 ? quieto + 100 : 0;
              ultimo = n;
              await esperar(100);
            }
          } else await esperar(8000);
          const colocar = (v) => {
            const { jugador, camara } = ctx;
            jugador.teletransportar(v.en[0], v.en[1], 0);
            const p = jugador.posicion;
            const x = v.mira[0] * C;
            const z = v.mira[2] * C;
            jugador.yaw = Math.atan2(-(x - p.x), -(z - p.z));
            jugador.pitch = Math.atan2(v.mira[1] - (camara.position.y || 1.6), Math.hypot(x - p.x, z - p.z));
          };
          const medir = async (v) => {
            colocar(v);
            const tiempos = [];
            let antes = performance.now();
            const fin = antes + 2000;
            while (performance.now() < fin) {
              await cuadro();
              const t = performance.now();
              tiempos.push(t - antes);
              antes = t;
            }
            const orden = [...tiempos].sort((a, b) => a - b);
            return { peor: +orden[orden.length - 1].toFixed(1), segundo: +orden[orden.length - 2].toFixed(1), p50: +orden[Math.floor(orden.length / 2)].toFixed(1), cuadros: tiempos.length };
          };
          // Arranco en el pasillo mirando el muro (nada del 401 a la vista) y dejo asentar.
          colocar({ en: [12, 10.5], mira: [12, 1.5, 12] });
          await esperar(1500);
          const primero = {};
          for (const v of vistazos) primero[v.nombre] = await medir(v);
          colocar({ en: [12, 10.5], mira: [12, 1.5, 12] });
          await esperar(800);
          const segundo = {};
          for (const v of vistazos) segundo[v.nombre] = await medir(v);
          return { modelos: total(), programas: ctx.renderizador.webgl.info.programs?.length ?? null, primero, segundo };
        },
        { vistazos: VISTAZOS, conModelos: modelos },
      );
      resultado.casos[`${calidad}-${modelos ? 'con' : 'sin'}`] = datos;
      await contexto.close();
    }
  }
} finally {
  await navegador.close();
}
writeFileSync(join(salida, `${etiqueta}.json`), JSON.stringify(resultado, null, 2));
for (const [caso, d] of Object.entries(resultado.casos)) {
  const fila = Object.keys(d.primero).map((v) => `${v} ${d.primero[v].peor}/${d.segundo[v].peor}ms`);
  console.log(caso, `modelos=${d.modelos}`, `programas=${d.programas}`, fila.join(' · '));
}
