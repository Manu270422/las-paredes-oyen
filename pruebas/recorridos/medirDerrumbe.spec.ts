// Medición del final del Piso 1 (C4): el derrumbe en las tres calidades. No corre con `npm test`; se pide así:
//   MEDIR_DERRUMBE=1 npx playwright test --config pruebas/playwright.config.ts medirDerrumbe
// Llega caminando una vez hasta las llaves (como cerraduras.spec) y, por cada calidad, recarga el juego con esa
// calidad, retoma ESE guardado, abre la puerta (sus banderas), se para junto al farol mirando el edificio y deja que
// el final corra solo. Guarda capturas (cayendo, polvo, asentado) y anota el tiempo entre fotogramas y las llamadas
// de dibujo durante la caída.
// OJO: el navegador de las pruebas dibuja sin GPU (SwiftShader, en la CPU): los milisegundos sirven para comparar
// calidades entre sí, NO dicen cómo corre en un celular. Eso se mide en un teléfono de verdad.
import { expect, test } from '@playwright/test';
import { esperarJugando, PREFIJO } from './acciones';
import { calmar, instalarAyudas } from './ayudasPiso2';
import { llegarALasLlaves } from './ayudasFinal';

const MEDIR = process.env.MEDIR_DERRUMBE;

test.describe('Medir el derrumbe en las tres calidades', () => {
  test.skip(!MEDIR, 'Solo con MEDIR_DERRUMBE=1');
  test.setTimeout(900_000);

  test('baja, media y alta: capturas y tiempos de fotograma durante la caída', async ({ page }, info) => {
    const guardado = await llegarALasLlaves(page);
    const filas: string[] = [];
    for (const calidad of ['baja', 'media', 'alta'] as const) {
      await page.evaluate(
        ({ prefijo, calidad, guardado }) => {
          const ajustes = JSON.parse(localStorage.getItem(prefijo + 'ajustes') ?? '{}');
          localStorage.setItem(prefijo + 'ajustes', JSON.stringify({ ...ajustes, calidad }));
          localStorage.setItem(prefijo + 'partida', guardado);
        },
        { prefijo: PREFIJO, calidad, guardado },
      );
      // Recargo: la calidad se aplica al armar el piso (el detalle del derrumbe sale de ahí).
      await page.reload();
      await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
      await page.keyboard.press('Space');
      await page.locator('.menu__opciones').getByRole('button', { name: 'Continuar', exact: true }).click();
      await page.waitForFunction(() => window.__juego?.estado === 'jugando' && window.__juego.ctx.piso.id === 'piso1', null, { timeout: 120_000 });
      await esperarJugando(page);
      await instalarAyudas(page);
      await calmar(page);
      // La puerta abierta (sus tres cerraduras) y yo junto al farol, mirando el edificio.
      await page.evaluate(async () => {
        const { ctx } = window.__juego!;
        for (let i = 1; i <= 3; i++) ctx.progreso.marcar(`cerradura:${i}`);
        ctx.progreso.marcar('puerta:abierta');
        await window.__piloto!.esperarJuego(1.5);
        const pie = ctx.nivel.lampara('poste')!.pie!;
        ctx.jugador.teletransportar(pie.x / 1.3, pie.z / 1.3 - 1.3, 0);
      });
      const tiempo = (t: number) =>
        page.waitForFunction((t) => (window.__juego!.ctx.nivel.exterior?.derrumbe.tiempo ?? 0) >= t, t, { timeout: 120_000, polling: 50 });
      // Los fotogramas, desde que empieza a caer hasta que el polvo se asienta.
      await tiempo(0.01);
      await page.evaluate(() => {
        const marcas: number[] = [];
        const llamadas: number[] = [];
        const r = window.__juego!.ctx.renderizador as unknown as { webgl?: { info: { render: { calls: number } } } };
        const paso = (t: number) => {
          marcas.push(t);
          if (r.webgl) llamadas.push(r.webgl.info.render.calls);
          if (marcas.length < 4000) requestAnimationFrame(paso);
        };
        requestAnimationFrame(paso);
        (window as unknown as { __medida: { marcas: number[]; llamadas: number[] } }).__medida = { marcas, llamadas };
      });
      await tiempo(2.6);
      await page.screenshot({ path: info.outputPath(`${calidad}-1-cayendo.png`) });
      await tiempo(4.6);
      await page.screenshot({ path: info.outputPath(`${calidad}-2-abajo.png`) });
      await tiempo(7.5);
      await page.screenshot({ path: info.outputPath(`${calidad}-3-polvo.png`) });
      await tiempo(12);
      await page.screenshot({ path: info.outputPath(`${calidad}-4-asentado.png`) });
      const m = await page.evaluate(() => {
        const { marcas, llamadas } = (window as unknown as { __medida: { marcas: number[]; llamadas: number[] } }).__medida;
        const d = marcas.slice(1).map((t, i) => t - marcas[i]).sort((a, b) => a - b);
        const p = (q: number) => d[Math.min(d.length - 1, Math.floor(d.length * q))] ?? 0;
        return { fotogramas: d.length, p50: p(0.5), p95: p(0.95), max: d[d.length - 1] ?? 0, llamadas: Math.max(0, ...llamadas) };
      });
      filas.push(`${calidad}: ${m.fotogramas} fotogramas, p50 ${m.p50.toFixed(1)} ms, p95 ${m.p95.toFixed(1)} ms, máx ${m.max.toFixed(1)} ms, hasta ${m.llamadas} llamadas de dibujo`);
      expect(m.fotogramas).toBeGreaterThan(10);
    }
    console.log(['', 'El derrumbe (SwiftShader, sin GPU):', ...filas].join('\n'));
  });
});
