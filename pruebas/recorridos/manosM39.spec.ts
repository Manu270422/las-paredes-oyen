// LAS MANOS (M39), en el juego real y con lo nuevo prendido. (Lo de antes sigue en manosM29, manosM30 e instintoM31.) Lo que vigilo:
// 1) se quitan y se ponen en Ajustes → Video, sin F8, y con lo nuevo apagado ni la opción ni las manos existen;
// 2) al leer, la izquierda sostiene la hoja por su borde y la derecha acerca la linterna; al cerrar, todo como estaba;
// 3) la grabadora se queda en la mano mientras suena la cinta, y si echo a correr la guardo;
// 4) frente a una pared se recogen; metido en un escondite no están; en calidad Baja son las livianas.
import { expect, test, type Page } from '@playwright/test';
import { abrir, puestas, type Interno, type V3 } from './ayudasManos';

const empezar = async (page: Page, errores: string[], novedades = true): Promise<void> => {
  await page.addInitScript((si) => localStorage.setItem('las-paredes-oyen:creador:novedades', String(si)), novedades);
  await abrir(page, errores);
};
const hayManos = (page: Page) => page.evaluate(() => window.__juego!.ctx.escena.getObjectByName('manos') !== undefined);
const aVideo = async (page: Page): Promise<void> => {
  await page.keyboard.press('Escape');
  await page.locator('.pausa').getByRole('button', { name: 'Ajustes', exact: true }).click();
  await page.getByRole('dialog', { name: 'Ajustes' }).getByRole('tab', { name: 'Video' }).click();
};
const volver = async (page: Page): Promise<void> => {
  await page.getByRole('dialog', { name: 'Ajustes' }).getByRole('button', { name: 'Volver', exact: true }).click();
  await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForFunction(() => window.__juego!.estado === 'jugando');
};

test.describe('Manos (M39)', () => {
  test.describe.configure({ mode: 'parallel', timeout: 180_000 });

  test('se quitan y se ponen en Ajustes → Video; en Baja son las livianas; y con lo nuevo apagado no existen', async ({ page, browser }) => {
    const errores: string[] = [];
    await empezar(page, errores);
    await puestas(page);
    const interruptor = page.getByRole('switch', { name: 'Manos en primera persona' });
    await aVideo(page);
    await expect(interruptor).toHaveAttribute('aria-checked', 'true');
    await interruptor.click();
    await volver(page);
    expect(await hayManos(page), 'apagadas').toBe(false);
    // Se recuerda, y no toca lo demás.
    expect(await page.evaluate(() => (JSON.parse(localStorage.getItem('las-paredes-oyen:ajustes') ?? '{}') as { valores?: { manos?: boolean } }).valores?.manos)).toBe(false);
    await aVideo(page);
    await interruptor.click();
    await volver(page);
    await puestas(page);
    // La liviana, al bajar la calidad: menos de la mitad de los triángulos. (Mientras se cambia una por otra no hay ninguna: null.)
    const triangulos = () => page.evaluate(() => window.__man.manos()?.reduce((s, l) => s + l.children.reduce((t, c) => t + (c.geometry?.index?.count ?? 0) / 3, 0), 0) ?? null);
    await page.evaluate(() => window.__juego!.ctx.ajustes.cambiar('calidad', 'alta'));
    await page.waitForTimeout(1500);
    await puestas(page);
    const media = (await triangulos())!;
    await page.evaluate(() => window.__juego!.ctx.ajustes.cambiar('calidad', 'baja'));
    await expect.poll(async () => ((await triangulos()) ?? media) / media, { timeout: 20_000 }).toBeLessThan(0.6);
    expect(errores).toEqual([]);

    const otra = await browser.newPage();
    await empezar(otra, errores, false);
    await aVideo(otra);
    await expect(otra.getByRole('switch', { name: 'Mostrar FPS' })).toBeVisible();
    await expect(otra.getByRole('switch', { name: 'Manos en primera persona' })).toHaveCount(0);
    expect(await hayManos(otra)).toBe(false);
    await otra.close();
    expect(errores).toEqual([]);
  });

  test('al leer sostienen la hoja; al medir, la grabadora se queda mientras suena la cinta', async ({ page }) => {
    const errores: string[] = [];
    await empezar(page, errores);
    await puestas(page);
    // Leo la orden de trabajo.
    const antes = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const p = window.__man.manos()![0].position;
      const fondo = getComputedStyle(document.querySelector('.lector')!).backgroundImage;
      (ctx.nivel.interactuables as unknown as Array<{ id: string; interactuar(c: unknown): void }>).find((i) => i.id === 'docOrden')!.interactuar(ctx);
      return { linterna: { x: p.x, y: p.y, z: p.z }, fondo };
    });
    await page.waitForFunction(() => window.__juego!.estado === 'documento');
    await page.waitForTimeout(1200);
    const leyendo = await page.evaluate(() => {
      const hoja = document.querySelector('.lector__hoja')!.getBoundingClientRect();
      const { camara } = window.__juego!.ctx;
      const lados = window.__man.manos()!;
      const en = (p: V3) => {
        const v = camara.position.clone().set(p.x, p.y, p.z).applyMatrix4(camara.projectionMatrix);
        return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight };
      };
      const p = lados[0].position;
      return { hoja: { izq: hoja.left, der: hoja.right, arriba: hoja.top, abajo: hoja.bottom }, izquierda: { ve: lados[3].visible, ...en(lados[3].position) }, linterna: { ve: lados[0].visible, x: p.x, y: p.y, z: p.z }, fondo: getComputedStyle(document.querySelector('.lector')!).backgroundImage };
    });
    expect(leyendo.izquierda.ve).toBe(true);
    expect(Math.abs(leyendo.izquierda.x - leyendo.hoja.izq), JSON.stringify(leyendo)).toBeLessThan(190);
    expect(leyendo.izquierda.y).toBeGreaterThan(leyendo.hoja.arriba);
    expect(leyendo.linterna.ve).toBe(true);
    expect(Math.hypot(leyendo.linterna.x - antes.linterna.x, leyendo.linterna.y - antes.linterna.y, leyendo.linterna.z - antes.linterna.z)).toBeGreaterThan(0.02);
    expect(leyendo.fondo).not.toBe(antes.fondo);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => window.__juego!.estado === 'jugando');
    await expect.poll(() => page.evaluate(() => window.__man.manos()![3].visible)).toBe(false);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.lector')!).backgroundImage)).toBe(antes.fondo);

    // Mido el 401: la cinta dura más que la medición, y la mano no la suelta hasta el final.
    const r = await page.evaluate(() => {
      const J = window.__juego as unknown as Interno;
      const { ctx } = J;
      const m = window.__man;
      J.bucle.detener();
      const punto = (ctx.nivel.interactuables as unknown as Array<{ id: string; objeto: { position: V3 }; interactuar(c: unknown): void }>).find((i) => i.id === 'medir401')!;
      const medir = (corro: boolean) => {
        m.ante(punto.objeto.position.x, punto.objeto.position.z, 0, -1, 0.9);
        for (let k = 0; k < 64; k++) m.paso();
        ctx.grabadora.iniciarMedicion({ apartamento: '401', completar: () => undefined } as never, ctx);
        let termino = -1;
        let baja = -1;
        for (let k = 0; k < 64 * 40 && baja < 0; k++) {
          m.paso();
          if (termino < 0 && !ctx.grabadora.midiendo) {
            termino = k;
            if (corro) {
              m.tecla('KeyW');
              m.tecla('ShiftLeft');
            }
          }
          if (termino >= 0 && !m.manos()![1].visible) baja = k;
        }
        m.tecla('KeyW', false);
        m.tecla('ShiftLeft', false);
        return { mide: termino / 64, sigue: (baja - termino) / 64 };
      };
      const cinta = ctx.piso.transcripciones['401'];
      return { quieto: medir(false), corriendo: medir(true), ultima: cinta[cinta.length - 1].t };
    });
    expect(r.quieto.mide).toBeGreaterThan(1);
    expect(r.quieto.sigue, JSON.stringify(r)).toBeGreaterThan(r.ultima);
    expect(r.quieto.sigue).toBeLessThan(r.ultima + 4);
    expect(r.corriendo.sigue, 'corriendo la guardo').toBeLessThan(2.6);
    expect(errores).toEqual([]);
  });

  test('frente a una pared se recogen, y metido en un escondite no están', async ({ page }) => {
    const errores: string[] = [];
    await empezar(page, errores);
    await puestas(page);
    const r = await page.evaluate(() => {
      const J = window.__juego as unknown as Interno;
      const { ctx } = J;
      const m = window.__man;
      J.bucle.detener();
      const quieta = (): V3 => {
        for (let k = 0; k < 90; k++) m.paso();
        const p = m.manos()![0].position;
        return { x: p.x, y: p.y, z: p.z };
      };
      // En el pasillo: a lo largo, y contra el muro de enfrente de una puerta (al que me acerco caminando).
      const p = ctx.nivel.puertas.find((q) => q.id === 'p401')!;
      m.ante(p.centro.x, p.centro.z + 1, -1, 0, 0);
      const libre = quieta();
      m.ante(p.centro.x, p.centro.z + 1, 0, 1, 0);
      m.tecla('KeyW');
      for (let k = 0; k < 90; k++) m.paso();
      m.tecla('KeyW', false);
      const pared = quieta();
      const muro = ctx.nivel.rejilla.distanciaAPared(ctx.jugador.posicion.x, ctx.jugador.posicion.z);
      // Y debajo de la mesa del 402.
      const e = (ctx.nivel.interactuables as unknown as Array<{ id: string; centro: { x: number; z: number }; interactuar(c: unknown): void }>).find((i) => i.id === 'escondite402')!;
      m.ante(e.centro.x, e.centro.z - 1.1, 0, 1, 0);
      for (let k = 0; k < 20; k++) m.paso();
      e.interactuar(ctx);
      for (let k = 0; k < 64 * 2; k++) m.paso();
      const escondido = { refugio: ctx.jugador.refugio !== null, visibles: m.manos()!.filter((l) => l.visible && l.children.length > 0).length };
      e.interactuar(ctx);
      for (let k = 0; k < 64 * 3; k++) m.paso();
      return { libre, pared, muro, escondido, afuera: m.manos()!.filter((l) => l.visible && l.children.length > 0).length };
    });
    expect(r.muro).toBeLessThan(0.45);
    // Más cerca del cuerpo (z hacia mí) y no más adelante que lo que hay hasta el muro.
    expect(r.pared.z, JSON.stringify(r)).toBeGreaterThan(r.libre.z + 0.04);
    expect(r.escondido).toEqual({ refugio: true, visibles: 0 });
    expect(r.afuera).toBe(1);
    expect(errores).toEqual([]);
  });
});
