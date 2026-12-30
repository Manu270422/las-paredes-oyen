// LA CALLE Y EL TELÉFONO (M32), en el juego real. Lo que vigilo:
// 1) con las manos de F8, la izquierda toma el auricular de la horquilla, lo sostiene en el oído y lo devuelve; sin manos el teléfono
//    hace lo de siempre, y al quitarlas también;
// 2) la calle se arma y se dibuja en Baja y en Media sin errores, con pocos dibujos, y sin calle a la vista no se dibuja nada de ella;
// 3) en el derrumbe el polvo tapa también el cielo (con el color de la niebla: no queda un hueco), el relieve cae con la fachada, la
//    luz de la puerta se va, y al recargar todo vuelve a su sitio;
// 4) las luces de los cerros se pintan en las tres calidades (CX-49, M34).
import { expect, test, type Page } from '@playwright/test';
import { abrir, panel, puestas, type Interno } from './ayudasManos';

type Vec = { x: number; y: number; z: number };
type Cosa = { visible: boolean; name: string; position: Vec; material: { opacity: number; uniforms: Record<string, { value: { r: number; g: number; b: number } & number }> }; children: Cosa[] };

let errores: string[];
test.beforeEach(() => {
  errores = [];
});
test.afterEach(() => {
  expect(errores, 'errores de consola').toEqual([]);
});

test('la mano levanta el auricular, lo sostiene en el oído y lo devuelve; sin manos, el teléfono de siempre', async ({ page }) => {
  test.setTimeout(120_000);
  await abrir(page, errores);
  await page.waitForFunction(() => (window.__juego!.ctx.nivel.telefonos[0] as unknown as { auricular: unknown }).auricular, null, { timeout: 60_000 }); // el modelo llega solo
  const llamar = () => page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const m = window.__man;
    J.bucle.detener();
    const t = ctx.nivel.telefonos[0] as unknown as { objeto: { position: Vec }; oreja: string; enMano: { getWorldPosition(v: Vec): Vec } | null; interactuar(c: unknown): void; colgar(c: unknown): void };
    const o = t.objeto.position;
    m.ante(o.x, o.z, 1, 0, 0.85);
    m.mirar({ x: o.x, y: o.y + 0.08, z: o.z });
    for (let k = 0; k < 40; k++) m.paso();
    const v = ctx.camara.position.clone();
    const mano = () => m.manos()?.find((l, i) => i > 0 && l.visible) ?? null;
    /** Del centro de la mano al auricular, y de qué lado de la cara está (m, en el espacio de la cámara: − es la izquierda). */
    const medir = () => {
      const a = t.enMano;
      if (!a) return null;
      ctx.camara.updateMatrixWorld(true);
      const p = ctx.camara.worldToLocal(a.getWorldPosition(v) as typeof v).clone();
      const h = mano();
      return { x: p.x, y: p.y, z: p.z, lejos: h ? Math.hypot(h.position.x - p.x, h.position.y - p.y, h.position.z - p.z) : null };
    };
    const posicion = [ctx.jugador.posicion.x, ctx.jugador.posicion.z];
    t.interactuar(ctx);
    const camino = [];
    for (let k = 0; k < 90; k++) {
      m.paso();
      camino.push(medir());
    }
    const enElOido = medir();
    const izquierdas = m.manos()?.filter((l, i) => i > 0 && l.visible).length ?? 0;
    t.colgar(ctx);
    for (let k = 0; k < 90; k++) m.paso();
    const alColgar = { auricular: medir(), mano: mano() !== null };
    J.bucle.iniciar();
    return { enElOido, izquierdas, alColgar, oreja: t.oreja, quieto: Math.hypot(ctx.jugador.posicion.x - posicion[0], ctx.jugador.posicion.z - posicion[1]), siguio: camino.filter((c) => c && c.lejos !== null && c.lejos < 0.32).length };
  });

  const sin = await llamar();
  expect(sin.oreja).toBe('derecha');
  expect(sin.enElOido!.x, 'sin manos: en el oído derecho, como siempre').toBeGreaterThan(0.05);
  expect(sin.enElOido!.lejos).toBeNull();
  expect(sin.alColgar.auricular).toBeNull();

  await panel(page, 'ver', true);
  await puestas(page);
  const con = await llamar();
  expect(con.oreja).toBe('izquierda');
  expect(con.enElOido!.x, 'con manos: en el izquierdo, el de esa mano').toBeLessThan(-0.05);
  expect(con.izquierdas, 'una sola mano izquierda').toBe(1);
  expect(con.enElOido!.lejos!, 'la mano está en el auricular').toBeLessThan(0.32);
  expect(con.siguio, 'lo acompaña casi todo el camino').toBeGreaterThan(45);
  expect(con.alColgar, 'al colgar, queda en su sitio y la mano se va').toEqual({ auricular: null, mano: false });
  expect(con.quieto, 'no me mueve').toBeLessThan(0.001);

  await panel(page, 'ver', false);
  const otra = await llamar();
  expect(otra.oreja, 'al quitarlas, como antes').toBe('derecha');
  expect(otra.enElOido!.x).toBeGreaterThan(0.05);
});

/** El piso de abajo con la puerta abierta, y las herramientas para mirar la calle a mis cuadros. */
async function calle(page: Page, calidad: string): Promise<void> {
  await abrir(page, errores);
  // La calidad de las texturas se elige al cargar: la cambio y entro de nuevo.
  await page.evaluate((c) => window.__juego!.ctx.ajustes.cambiar('calidad', c as never), calidad);
  await page.waitForTimeout(300);
  await abrir(page, errores);
  await cargar(page, ['cerradura:1', 'cerradura:2', 'cerradura:3', 'puerta:abierta']);
  // Cada mueble recién llegado se dibuja una vez aunque no se vea (PreparadorModelos): espero a que acaben, y a la camioneta, para
  // contar solo lo de la calle.
  await page.waitForFunction(() => {
    const { nivel, piso, escena } = window.__juego!.ctx;
    const conModelo = piso.mapa.muebles.filter((m) => m.modelo).length;
    return nivel.preparador.pendientes === 0 && nivel.acabados.pendientes === 0 && nivel.muebles.filter((m) => m.modelo).length === conModelo && !!escena.getObjectByName('exterior-camioneta');
  }, null, { timeout: 40_000 });
  await page.waitForTimeout(500);
}
async function cargar(page: Page, banderas: string[]): Promise<void> {
  await page.evaluate((banderas) => {
    const J = window.__juego as unknown as Interno & { cargarDesdePunto(p: unknown): void };
    J.bucle.iniciar();
    J.cargarDesdePunto({
      piso: 'piso1', dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas: ['llego:piso1', 'ascensor:sin_corriente', ...banderas], inventario: [], documentos: [] },
      otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
    });
    J.ctx.entidad.puedeManifestarse = false;
  }, banderas);
  await page.waitForFunction(() => window.__juego!.ctx.piso.id === 'piso1' && window.__juego!.estado === 'jugando');
  await page.waitForTimeout(1500);
}
const mirar = (page: Page, v: number[], cuadros: number) => page.evaluate(([v, cuadros]) => {
  const J = window.__juego as unknown as Interno & { dibujar(a: number, b: number): void };
  const { ctx } = J;
  J.bucle.detener();
  const info = (ctx.renderizador as unknown as { webgl: { info: { autoReset: boolean; reset(): void; render: { calls: number } } } }).webgl.info;
  const cam = ctx.camara;
  const linterna = ctx.linterna as unknown as { actualizar(dt: number, luz: number, c: unknown): void };
  const [x, z, tx, ty, tz] = v as number[];
  for (let k = 0; k < (cuadros as number); k++) {
    ctx.jugador.posicion.x = x;
    ctx.jugador.posicion.z = z;
    cam.position.set(x, 1.62, z);
    cam.rotation.set(0, 0, 0);
    cam.lookAt(tx, ty, tz);
    cam.updateMatrixWorld(true);
    // La linterna mira a donde miro, como en el juego. Congelada, se quedaba apuntando al vestíbulo y contaba sus sombras.
    linterna.actualizar(1 / 30, Infinity, ctx);
    ctx.nivel.actualizar(1 / 30, ctx, x, z);
  }
  info.autoReset = false;
  J.dibujar(1 / 60, 1 / 60);
  info.reset();
  J.dibujar(1 / 60, 1 / 60);
  const dibujos = info.render.calls;
  info.autoReset = true;
  const afuera = ctx.escena.getObjectByName('exterior') as unknown as Cosa;
  const cosa = (n: string) => ctx.escena.getObjectByName(n) as unknown as Cosa;
  const cielo = cosa('cielo-exterior').material.uniforms;
  const niebla = ctx.escena.fog as unknown as { color: { r: number; g: number; b: number } };
  const { r, g, b } = cielo.polvo.value;
  return {
    dibujos, visible: afuera.visible, velo: cielo.velo.value as number, polvo: [r, g, b], niebla: [niebla.color.r, niebla.color.g, niebla.color.b],
    relieve: { visible: cosa('exterior-relieve').visible, y: cosa('exterior-relieve').position.y }, luz: { visible: cosa('exterior-luz-puerta').visible, cuanto: cosa('exterior-luz-puerta').material.opacity },
    salpica: !!ctx.escena.getObjectByName('exterior-salpicaduras'), mallas: afuera.children.length,
  };
}, [v, cuadros] as const);

for (const calidad of ['baja', 'media'] as const) {
  test(`la calle en ${calidad}: se dibuja, cae sin dejar un hueco en el polvo y vuelve entera`, async ({ page }, info) => {
    test.setTimeout(150_000);
    await calle(page, calidad);
    const frente = await mirar(page, [20.8, 21, 26, 1.8, 33], 20);
    await page.screenshot({ path: info.outputPath(`calle-${calidad}.png`) });
    expect(frente.visible).toBe(true);
    expect(frente.dibujos, 'dibujos mirando la calle').toBeLessThan(calidad === 'baja' ? 40 : 52);
    expect(frente.velo).toBe(0);
    expect(frente.relieve).toEqual({ visible: true, y: expect.closeTo(0, 5) });
    expect(frente.luz.visible).toBe(true);
    expect(frente.luz.cuanto, 'la luz entra con el farol prendido').toBeGreaterThan(0.01);
    expect(frente.salpica, 'las salpicaduras, solo de Media para arriba').toBe(calidad !== 'baja');

    await page.evaluate(() => {
      const { nivel } = window.__juego!.ctx;
      nivel.exterior!.derrumbe.iniciar();
      nivel.ocultarAdentro();
    });
    const cae = await mirar(page, [13, 31.2, 21, 5, 19.5], 60);
    expect(cae.relieve.visible).toBe(true);
    expect(cae.relieve.y, 'a los 2 s ya baja').toBeLessThan(-0.3);
    expect(cae.luz.visible, 'sin edificio no hay puerta por donde entrar').toBe(false);
    const polvo = await mirar(page, [13, 31.2, 60, 2.6, 27], 195);
    await page.screenshot({ path: info.outputPath(`polvo-${calidad}.png`) });
    expect(polvo.velo, 'a los 8,5 s el polvo tapa el cielo').toBeGreaterThan(0.95);
    polvo.polvo.forEach((c, i) => expect(c, 'del mismo color que la niebla').toBeCloseTo(polvo.niebla[i], 5));
    expect(polvo.relieve.visible).toBe(false);
    expect(polvo.dibujos, 'en plena caída').toBeLessThan(calidad === 'baja' ? 50 : 60);

    await cargar(page, ['cerradura:1', 'cerradura:2', 'cerradura:3', 'puerta:abierta']);
    const otra = await mirar(page, [20.8, 21, 26, 1.8, 33], 5);
    expect([otra.velo, otra.relieve.visible, otra.luz.visible], 'al recargar, entera').toEqual([0, true, true]);
    expect(otra.mallas, 'sin cosas repetidas').toBe(frente.mallas);

    await cargar(page, []);
    const cerrada = await mirar(page, [20.8, 15, 20.8, 1.5, 25], 5);
    expect(cerrada.visible, 'con la puerta cerrada no hay calle').toBe(false);
    expect(cerrada.dibujos).toBeGreaterThan(0);
  });
}

/**
 * La calle hacia los cerros, dibujada con el sombreador del cielo tal como está y con el que devuelva cada `cambio` (buscar → poner), en
 * el mismo cuadro y con el reloj parado: lo que cambie entre dos es solo eso. De cada uno, contra el de siempre: cuántos píxeles
 * cambian (más de 3 niveles de 255) y cuánto el que más.
 */
const cerros = (page: Page, cambios: Record<string, [string, string]>) => page.evaluate((cambios) => {
  const J = window.__juego as unknown as Interno & { dibujar(a: number, b: number): void };
  const { ctx } = J;
  J.bucle.detener();
  const material = (ctx.escena.getObjectByName('cielo-exterior') as unknown as { material: { fragmentShader: string; needsUpdate: boolean } }).material;
  const gl = (ctx.renderizador as unknown as { webgl: { getContext(): WebGL2RenderingContext } }).webgl.getContext();
  const deSiempre = material.fragmentShader;
  const pintar = (fragmento: string) => {
    material.fragmentShader = fragmento;
    material.needsUpdate = true;
    for (let k = 0; k < 2; k++) J.dibujar(0, 0);
    const px = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return px;
  };
  const base = pintar(deSiempre);
  const contra = (otro: Uint8Array) => {
    let cambian = 0, maximo = 0;
    for (let i = 0; i < base.length; i += 4) {
      const d = Math.max(Math.abs(base[i] - otro[i]), Math.abs(base[i + 1] - otro[i + 1]), Math.abs(base[i + 2] - otro[i + 2]));
      if (d > 3) cambian++;
      maximo = Math.max(maximo, d);
    }
    return { cambian, maximo };
  };
  const r: Record<string, { cambian: number; maximo: number }> = { otraVez: contra(pintar(deSiempre)) };
  for (const [nombre, [busco, pongo]] of Object.entries(cambios)) {
    if (!deSiempre.includes(busco)) throw new Error(`el cielo ya no dice «${busco}»`);
    r[nombre] = contra(pintar(deSiempre.replace(busco, pongo)));
  }
  pintar(deSiempre);
  return r;
}, cambios);

for (const calidad of ['baja', 'media', 'alta'] as const) {
  test(`las luces de los cerros, en ${calidad}: puntos sueltos que se ven`, async ({ page }, info) => {
    test.setTimeout(150_000);
    await calle(page, calidad);
    await mirar(page, [13, 27, 60, 9, 27], 5);
    const r = await cerros(page, { sinLuces: ['* punto *', '* 0.0 *'] });
    await page.screenshot({ path: info.outputPath(`cerros-${calidad}.png`) });
    expect(r.otraVez, 'el mismo cuadro dos veces es el mismo').toEqual({ cambian: 0, maximo: 0 });
    // Medido en M34: 77, 260 y 306 píxeles, y el que más, de 168 a 181 niveles.
    expect(r.sinLuces.maximo, 'se notan').toBeGreaterThan(100);
    expect(r.sinLuces.cambian, 'hay luces').toBeGreaterThan(40);
    expect(r.sinLuces.cambian, 'y son puntos, no una mancha').toBeLessThan(1500);
  });
}
