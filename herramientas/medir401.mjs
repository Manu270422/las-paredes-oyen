// Medición comparable del 401 (antes y después de cambiar sus muebles): capturas y rendimiento en Baja y Media.
// Uso (desde la raíz del proyecto, con el servidor de pruebas ya corriendo: node herramientas/lanzarVite.mjs pruebas):
//   node herramientas/medir401.mjs <etiqueta> <carpeta-de-salida-fuera-del-repo> [gpu|swiftshader]
// Deja <etiqueta>-<calidad>-<vista>.png y <etiqueta>.json. Lo usó el sprint del 401 (CLAUDE-REPORT R8).
// Lectura de los números: el FPS es el promedio sin vsync ni límite (margen, no lo que ve el jugador); los percentiles
// de Chrome sin ventana y sin límite salen a ráfagas, así que se comparan promedios, dibujos y triángulos por cuadro.
// Mismas condiciones siempre: 1280x720, Chrome, sin límite de FPS ni vsync, lámpara del 401 fija encendida,
// el jugador colocado en tres puntos fijos (solo para medir el dibujo, no la jugabilidad).
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(new URL('../package.json', import.meta.url));
const { chromium } = require('@playwright/test');

const [, , etiqueta = 'antes', salida = '.', modo = 'gpu'] = process.argv;
mkdirSync(salida, { recursive: true });
const URL_JUEGO = 'http://127.0.0.1:5174/';

const args = ['--autoplay-policy=no-user-gesture-required', '--disable-gpu-vsync', '--disable-frame-rate-limit'];
if (modo === 'gpu') args.push('--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist');
else args.push('--enable-unsafe-swiftshader');

// Puntos de vista, en celdas del mapa: [x, y] del jugador y [x, altura en m, y] a dónde mira.
const VISTAS = {
  entrada: { en: [7.5, 8.3], mira: [10, 0.9, 5.5] },
  sofa: { en: [7.0, 7.2], mira: [9.4, 0.45, 8.5] },
  tele: { en: [9.6, 7.7], mira: [9.9, 0.75, 5.2] },
  // Desde el sprint del 401 completo (M16): la pared oeste de la sala (mesa y reloj) y el dormitorio.
  oeste: { en: [10.4, 8.2], mira: [5.3, 1.0, 6.6] },
  dormitorio: { en: [8.6, 4.3], mira: [6.6, 0.5, 2.0] },
  // Solo para las capturas de después de M16 (antes no había qué ver ahí): el reloj de cerca y la mesa.
  reloj: { en: [6.7, 7.5], mira: [5.17, 1.25, 7.3] },
  mesa: { en: [8.7, 7.5], mira: [7.4, 0.75, 6.1] },
  // La vista «dormitorio» de arriba queda dentro del muro (sale negra, también la de antes): esta es la de verdad,
  // con la linterna encendida (el dormitorio no tiene lámpara).
  cuarto: { en: [7.9, 3.6], mira: [6.0, 0.7, 1.9], linterna: true },
  // Desde el realismo ambiental (M17): el techo con la lámpara, la puerta de entrada con su marco y el baño.
  techo: { en: [10.2, 7.6], mira: [8.5, 2.6, 6.5] },
  puerta: { en: [8.6, 6.4], mira: [7.5, 0.9, 9.0] },
  bano: { en: [11.5, 3.4], mira: [11.6, 0.6, 1.4], linterna: true },
};

const resultado = { etiqueta, modo, fecha: new Date().toISOString(), calidades: {} };
const navegador = await chromium.launch({ channel: 'chrome', headless: true, args });
try {
  const calidades = (process.env.CALIDADES ?? 'baja,media').split(',');
  for (const calidad of calidades) {
    const contexto = await navegador.newContext({ viewport: { width: 1280, height: 720 }, locale: 'es-CO' });
    const page = await contexto.newPage();
    const errores = [];
    page.on('pageerror', (e) => errores.push(String(e)));
    page.on('console', (m) => {
      if (m.type() === 'error') errores.push(m.text());
    });
    // Desde M17: las tareas largas del hilo principal (un bloqueo de JavaScript, no de la GPU) por vista.
    await page.addInitScript(() => {
      window.__tareasLargas = [];
      new PerformanceObserver((lista) => {
        for (const e of lista.getEntries()) window.__tareasLargas.push([e.startTime, e.duration]);
      }).observe({ type: 'longtask', buffered: true });
    });
    await page.goto(URL_JUEGO);
    await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 240_000 });
    await page.evaluate((q) => window.__juego.ctx.ajustes.cambiar('calidad', q), calidad);
    await page.reload();
    await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 240_000 });
    const gpu = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      const info = gl?.getExtension('WEBGL_debug_renderer_info');
      return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'desconocido';
    });
    await page.keyboard.press('Space');
    await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
    await page.getByRole('button', { name: 'Empezar', exact: true }).click();
    await page.waitForFunction(() => window.__juego?.estado === 'jugando', null, { timeout: 60_000 });
    // Tiempo para que carguen los modelos (si los hay) y se asiente el arranque.
    await page.waitForTimeout(4000);
    const porVista = {};
    for (const [nombre, v] of Object.entries(VISTAS)) {
      if (process.env.VISTAS && !process.env.VISTAS.split(',').includes(nombre)) continue;
      console.error(`${calidad} ${nombre}...`);
      await page.evaluate(({ en, mira, linterna }) => {
        const J = window.__juego;
        const C = 1.3;
        const { jugador, camara } = J.ctx;
        jugador.teletransportar(en[0], en[1], 0);
        J.ctx.nivel.lampara('lampara401')?.fijarEstado('encendida');
        J.ctx.linterna.encendida = linterna === true;
        const p = jugador.posicion;
        const x = mira[0] * C;
        const z = mira[2] * C;
        jugador.yaw = Math.atan2(-(x - p.x), -(z - p.z));
        jugador.pitch = Math.atan2(mira[1] - (camara.position.y || 1.6), Math.hypot(x - p.x, z - p.z));
      }, v);
      await page.waitForTimeout(1500);
      // Reaplico la mirada (la cámara ya está a su altura real).
      await page.evaluate(({ mira }) => {
        const J = window.__juego;
        const { jugador, camara } = J.ctx;
        const p = jugador.posicion;
        const x = mira[0] * 1.3;
        const z = mira[2] * 1.3;
        jugador.pitch = Math.atan2(mira[1] - camara.position.y, Math.hypot(x - p.x, z - p.z));
      }, v);
      await page.waitForTimeout(800);
      await page.screenshot({ path: join(salida, `${etiqueta}-${calidad}-${nombre}.png`) });
      const medida = await page.evaluate(
        () =>
          new Promise((resolver) => {
            const tiempos = [];
            const info0 = window.__juego.ctx.renderizador.webgl.info;
            info0.autoReset = false;
            info0.reset();
            let ultimo = performance.now();
            const inicio = ultimo;
            const fin = ultimo + 8000;
            const paso = (t) => {
              tiempos.push(t - ultimo);
              ultimo = t;
              if (t < fin) requestAnimationFrame(paso);
              else {
                const J = window.__juego;
                const info = J.ctx.renderizador.webgl.info;
                const orden = [...tiempos].sort((a, b) => a - b);
                const media = tiempos.reduce((a, b) => a + b, 0) / tiempos.length;
                const n = tiempos.length;
                const res = {
                  fps: +(1000 / media).toFixed(1),
                  msMedio: +media.toFixed(2),
                  msP50: +orden[Math.floor(n * 0.5)].toFixed(2),
                  msP95: +orden[Math.floor(n * 0.95)].toFixed(2),
                  msP99: +orden[Math.floor(n * 0.99)].toFixed(2),
                  sobre50ms: tiempos.filter((t) => t > 50).length,
                  fotogramas: n,
                  dibujosPorCuadro: Math.round(info.render.calls / n),
                  triangulosPorCuadro: Math.round(info.render.triangles / n),
                  geometrias: info.memory.geometries,
                  texturas: info.memory.textures,
                  programas: info.programs?.length ?? null,
                  tareasLargas: window.__tareasLargas.filter(([t]) => t >= inicio).length,
                  tareaMasLarga: Math.round(Math.max(0, ...window.__tareasLargas.filter(([t]) => t >= inicio).map(([, d]) => d))),
                  estado: J.estado,
                };
                info.autoReset = true;
                info.reset();
                resolver(res);
              }
            };
            requestAnimationFrame(paso);
          }),
      );
      porVista[nombre] = medida;
    }
    const red = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .filter((r) => /\.(glb|webp|ktx2)$/.test(r.name))
        .map((r) => ({ archivo: r.name.split('/').slice(-2).join('/'), bytes: r.transferSize || r.encodedBodySize, ms: Math.round(r.duration) })),
    );
    resultado.calidades[calidad] = { gpu, vistas: porVista, modelosDescargados: red, errores };
    await contexto.close();
  }
} finally {
  await navegador.close();
}
writeFileSync(join(salida, `${etiqueta}.json`), JSON.stringify(resultado, null, 2));
console.log(JSON.stringify(resultado, null, 2));
