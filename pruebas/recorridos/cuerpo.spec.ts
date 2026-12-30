// SU CUERPO ENTRE LAS COSAS (B7), en el juego real. Lo que vigilo:
// 1) en caminos de punta a punta de cada piso casi no atraviesa muebles (antes, hasta el 10 % de lo que caminaba), sin dar más
//    vuelta que eso y sin quedarse nunca sin camino: esconderse detrás de una silla no salva a nadie;
// 2) no cruza una cerradura ni sale a la calle, ni aparece metida en un mueble;
// 3) si le cierro una puerta en la cara, para ella es una puerta cerrada: la abre, no la atraviesa; y si está en el vano, la hoja
//    le da y vuelve.
// Las cuentas (qué tan adentro de un mueble queda) están hechas aquí aparte, sin usar las del juego.
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ mode: 'parallel' });

type Juego = NonNullable<Window['__juego']> & { actualizarJuego(dt: number): void; bucle: { detener(): void }; cargarDesdePunto(d: unknown): void };

async function abrir(page: Page, piso: string): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  if (piso !== 'piso4')
    await page.evaluate((id) => {
      (window.__juego as unknown as Juego).cargarDesdePunto({
        piso: id, dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada',
        progreso: { banderas: [`llego:${id}`], inventario: [], documentos: [] }, otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0,
        estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
      });
    }, piso);
  await page.waitForFunction((id) => window.__juego!.ctx.piso.id === id, piso);
  await page.evaluate(() => (window.__juego as unknown as Juego).bucle.detener());
}

for (const piso of ['piso4', 'piso3', 'piso2', 'piso1']) {
  test(`${piso}: camina entre los muebles, no a través de ellos, y siempre llega`, async ({ page }) => {
    await abrir(page, piso);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const { entidad, jugador, nivel } = ctx;
      const r = nivel.rejilla;
      let semilla = 7;
      const azar = () => (semilla = (semilla * 48271) % 2147483647) / 2147483647;
      ctx.audio.reproducir = () => null;
      const CUERPO = 0.25;
      const cajas = nivel.muebles.filter((m) => m.caja && m.objeto.visible).map((m) => m.caja!);
      /** Cuánto se le mete el mueble más metido (m): de CUERPO en adelante, su centro va por dentro. */
      const metido = (x: number, z: number) => {
        let peor = 0;
        for (const c of cajas) {
          const d = Math.min(x - c.minX, c.maxX - x, z - c.minZ, c.maxZ - z);
          peor = Math.max(peor, d > 0 ? d + CUERPO : CUERPO - Math.hypot(Math.max(c.minX - x, 0, x - c.maxX), Math.max(c.minZ - z, 0, z - c.maxZ)));
        }
        return peor;
      };
      const libres: Array<[number, number]> = [];
      for (let gy = 0; gy < r.alto; gy++) for (let gx = 0; gx < r.ancho; gx++) if (r.esTransitable(gx, gy) && !r.esPuerta(gx, gy) && !r.esCabina(gx, gy) && !r.esPortal(gx, gy) && !nivel.zonaCerradaEn(gx, gy)) libres.push([gx, gy]);
      for (const p of nivel.puertas) if (!p.cerradaConLlave) p.fijarInstantaneo(true);
      /** El camino más corto que habría sin muebles (celdas). */
      const corto = ([ax, ay]: [number, number], [bx, by]: [number, number]) => {
        const lejos = new Map([[ay * r.ancho + ax, 0]]);
        for (const [c, d] of lejos) {
          const [x, y] = [c % r.ancho, Math.floor(c / r.ancho)];
          if (x === bx && y === by) return d;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const n = (y + dy) * r.ancho + x + dx;
            if (!lejos.has(n) && r.esTransitable(x + dx, y + dy) && !r.esPortal(x + dx, y + dy) && !nivel.puertaEn(x + dx, y + dy)?.cerradaConLlave && !nivel.ascensor?.tapa(x + dx, y + dy)) lejos.set(n, d + 1);
          }
        }
        return Infinity;
      };
      jugador.posicion.set(-50, 0, -50);
      const malas: string[] = [];
      const t = { caminos: 0, metros: 0, corto: 0, roza: 0, adentro: 0 };
      while (t.caminos < 160) {
        const [a, b] = [libres[Math.floor(azar() * libres.length)], libres[Math.floor(azar() * libres.length)]];
        const derecho = corto(a, b);
        const p = nivel.holgura.paso(a[0], a[1]);
        entidad.reiniciar(p.x, p.z, ctx);
        entidad.fisica = true;
        const hay = entidad.irHacia(r.centro(b[0]), r.centro(b[1]), ctx);
        if (hay !== Number.isFinite(derecho)) malas.push(`de (${a}) a (${b}): ${hay ? 'llega a donde no podía' : 'se quedó sin camino'}`);
        if (!hay) continue;
        t.caminos++;
        t.corto += derecho * 1.3;
        for (let k = 0; k < 4000; k++) {
          const { x, z } = entidad.posicion.clone();
          const que = entidad.avanzar(0.05, 1.15, ctx);
          const e = entidad.posicion;
          const m = Math.hypot(e.x - x, e.z - z);
          const h = metido(e.x, e.z);
          t.metros += m;
          if (h > 0.05) t.roza += m;
          if (h > CUERPO) t.adentro += m;
          const [gx, gy] = [r.aCelda(e.x), r.aCelda(e.z)];
          if (!r.esTransitable(gx, gy) || r.esPortal(gx, gy) || nivel.puertaEn(gx, gy)?.cerradaConLlave || nivel.zonaCerradaEn(gx, gy)) malas.push(`pisó (${gx}, ${gy})`);
          if (que === 'llego' || que === 'sin-camino') break;
        }
        if (r.aCelda(entidad.posicion.x) !== b[0] || r.aCelda(entidad.posicion.z) !== b[1]) malas.push(`no llegó a (${b})`);
      }
      // Y al salir de una pared: de pie donde cabe.
      let salidas = 0;
      let encajada = 0;
      for (let i = 0; i < 400; i++) {
        const [gx, gy] = libres[Math.floor(azar() * libres.length)];
        const [jx, jy] = libres[Math.floor(azar() * libres.length)];
        jugador.posicion.set(r.centro(jx), 0, r.centro(jy));
        entidad.fisica = false;
        const s = entidad.buscarPuntoSalida(r.centro(gx), r.centro(gy), ctx, 4, 6);
        if (!s) continue;
        salidas++;
        if (metido(s.x, s.z) > CUERPO) encajada++;
        if (nivel.zonaCerradaEn(r.aCelda(s.x), r.aCelda(s.z)) || r.esPuerta(r.aCelda(s.x), r.aCelda(s.z))) malas.push('salió donde no puede');
      }
      return { malas: malas.slice(0, 8), roza: (100 * t.roza) / t.metros, adentro: (100 * t.adentro) / t.metros, deMas: t.metros / t.corto, salidas, encajada };
    });
    const caso = JSON.stringify(v);
    expect(v.malas, caso).toEqual([]);
    expect(v.roza, `% de lo que camina rozando un mueble: ${caso}`).toBeLessThan(3);
    expect(v.adentro, `% por dentro de uno: ${caso}`).toBeLessThan(0.7);
    expect(v.deMas, `lo que camina frente al camino más corto: ${caso}`).toBeLessThan(1.08);
    expect(v.salidas, caso).toBeGreaterThan(200);
    expect(v.encajada, caso).toBe(0);
  });
}

test('una puerta que le cierro en la cara es una puerta cerrada, también persiguiéndome; y en el vano, la hoja le da y vuelve', async ({ page }) => {
  await abrir(page, 'piso3');
  const v = await page.evaluate(() => {
    const { ctx } = window.__juego!;
    const { entidad, nivel, jugador } = ctx;
    const r = nivel.rejilla;
    const sonidos: string[] = [];
    ctx.audio.reproducir = (id) => (sonidos.push(id), null);
    jugador.posicion.set(-50, 0, -50);
    const cruces: string[] = [];
    const angulo = (p: unknown) => (p as { angulo: number }).angulo;
    const total = { puertas: 0, abrio: 0, cruzo: 0 };
    for (const puerta of nivel.puertas) {
      if (puerta.cerradaConLlave) continue;
      const [dx, dy] = puerta.pasoEnZ ? [0, 1] : [1, 0];
      if (!r.esTransitable(puerta.gx - dx, puerta.gy - dy) || !r.esTransitable(puerta.gx + dx, puerta.gy + dy)) continue;
      for (const violento of [false, true]) {
        // Él la cierra cuando ella está a punto de entrar.
        for (const cuando of [0.1, 0.35, 0.6, 0.95]) {
          puerta.fijarInstantaneo(true);
          const a = nivel.holgura.paso(puerta.gx - dx, puerta.gy - dy);
          entidad.reiniciar(a.x, a.z, ctx);
          entidad.fisica = true;
          entidad.irHacia(r.centro(puerta.gx + dx), r.centro(puerta.gy + dy), ctx);
          total.puertas++;
          let cerro = false;
          sonidos.length = 0;
          for (let t = 0; t < 8; t += 1 / 60) {
            const adentro = () => r.aCelda(entidad.posicion.x) === puerta.gx && r.aCelda(entidad.posicion.z) === puerta.gy;
            const falta = Math.hypot(entidad.posicion.x - puerta.centro.x, entidad.posicion.z - puerta.centro.z) - 0.65;
            if (!cerro && falta < cuando * 0.6 && !adentro()) {
              puerta.cerrar('normal');
              cerro = true;
            }
            const antes = adentro();
            entidad.avanzar(1 / 60, violento ? 3.4 : 1.15, ctx, violento);
            puerta.actualizar(1 / 60);
            if (!antes && adentro()) {
              total.cruzo++;
            }
            // Mientras está en el vano, la hoja nunca lo barre: ni la que él le cierra.
            if (adentro() && angulo(puerta) < 0.85) cruces.push(`${puerta.id}: con ella en el vano, la hoja a ${angulo(puerta).toFixed(2)} rad`);
            if (!entidad.tieneCamino) break;
          }
          if (sonidos.includes('portazo') || sonidos.includes('puerta_lenta')) total.abrio++;
        }
      }
    }
    // En el vano: el jugador empuja la puerta para cerrarla.
    const puerta = nivel.puertas.find((p) => !p.cerradaConLlave)!;
    const mano = nivel.interactuables.find((i) => i.id === puerta.id)!;
    puerta.fijarInstantaneo(true);
    entidad.reiniciar(puerta.centro.x, puerta.centro.z, ctx);
    entidad.fisica = true;
    const ruidos: number[] = [];
    ctx.bus.on('ruido', (q) => void (q.origen === 'puerta' && ruidos.push(q.intensidad)));
    mano.interactuar(ctx);
    let menor = 9;
    for (let t = 0; t < 1.5; t += 1 / 60) {
      ctx.programador.actualizar(1 / 60);
      puerta.actualizar(1 / 60);
      menor = Math.min(menor, angulo(puerta));
    }
    const rebote = { menor, abierta: puerta.despejada, ruidos: ruidos.length };
    // Y sin ella, se cierra como siempre.
    entidad.fisica = false;
    mano.interactuar(ctx);
    for (let t = 0; t < 1.5; t += 1 / 60) puerta.actualizar(1 / 60);
    return { cruces: cruces.slice(0, 8), ...total, rebote, cierra: puerta.hermetica };
  });
  const caso = JSON.stringify(v);
  expect(v.cruces, caso).toEqual([]);
  expect(v.puertas, caso).toBeGreaterThan(30);
  expect(v.cruzo, 'y pasa: ninguna la detiene').toBe(v.puertas);
  expect(v.abrio, 'algunas las encontró cerradas y las abrió').toBeGreaterThan(5);
  expect(v.rebote.menor, 'la hoja se detiene en ella (rad)').toBeGreaterThan(0.9);
  expect(v.rebote).toMatchObject({ abierta: true, ruidos: 1 });
  expect(v.cierra).toBe(true);
});
