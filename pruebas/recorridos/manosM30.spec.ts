// LAS MANOS QUE LLEGAN (M30): se mueven con el cuerpo y tocan lo que toco. Siguen solo en F8. Lo que vigilo:
// 1) puertas, llave, muro, grabadora y linterna: la mano está ahí en cuatro cuadros, hay una sola izquierda aunque interrumpa un
//    gesto con otro, y el juego queda IGUAL, cuadro por cuadro: mismos ruidos, mismos sonidos, misma puerta, mismo sitio;
// 2) el paso las mece igual a 30 que a 120 cuadros, más al correr y menos agachado; con «movimiento de cabeza» apagado, casi nada;
// 3) en Baja va el modelo liviano (menos de 8.000 triángulos a la vista) y cambiar de calidad no deja dos juegos de manos.
import { expect, test, type Page } from '@playwright/test';
import { abrir, panel, puestas, type Interno } from './ayudasManos';

/** Lo mismo, cuadro por cuadro, con manos o sin ellas. */
const recorrer = (page: Page) => page.evaluate(() => {
  const J = window.__juego as unknown as Interno;
  const { ctx } = J;
  const m = window.__man;
  J.bucle.detener();
  const reloj = ctx.programador as unknown as { tiempo: number };
  reloj.tiempo = Math.ceil(reloj.tiempo); // Las dos vueltas, desde un segundo en punto.
  const pasillo = ctx.nivel.puertas.find((p) => p.id === 'p401')!;
  const cerrada = ctx.nivel.puertas.find((p) => p.id === 'p402')!;
  const progreso = structuredClone(ctx.progreso.exportar());
  pasillo.restablecer();
  cerrada.restablecer();
  ctx.linterna.encendida = true;
  const ruidos: string[] = [];
  const sonidos: string[] = [];
  const deja = ctx.bus.on('ruido', (r) => {
    if (r.mano !== undefined || r.causa === 'golpe') ruidos.push(`${k}:${r.causa}:${r.intensidad.toFixed(3)}`);
  });
  const tocar = ctx.audio.reproducir.bind(ctx.audio);
  // Las puertas lejanas del ambiente salen al azar y no son mías.
  ctx.audio.reproducir = (id, o) => ((o as { bus?: string } | undefined)?.bus !== 'ambiente' && /^(puerta|cerradura|llave|toque|bip|linterna|interruptor)/.test(id) && sonidos.push(`${k}:${id}`), tocar(id, o));
  let k = 0;
  const pulsa = (c: string) => (m.tecla(c), m.tecla(c, false));
  const v = ctx.camara.position.clone();
  const guion: Record<number, () => void> = {
    0: () => m.ante(pasillo.centro.x, pasillo.centro.z, 0, -1, 1),
    5: () => m.mirar(pasillo.puntoInteraccion(v)),
    10: () => pulsa('KeyE'), // abro
    70: () => m.mirar(pasillo.puntoInteraccion(v)),
    75: () => pulsa('KeyE'), // cierro
    140: () => m.ante(cerrada.centro.x, cerrada.centro.z, 0, 1, 1),
    145: () => m.mirar(cerrada.puntoInteraccion(v)),
    150: () => pulsa('KeyE'), // con llave
    154: () => ctx.grabadora.iniciarMedicion({ apartamento: 'prueba', completar: () => undefined } as never, ctx), // y mido enseguida
    220: () => ctx.grabadora.cancelarMedicion(ctx, null),
    224: () => ctx.progreso.agregarObjeto('llave_402'),
    226: () => pulsa('KeyE'), // la llave
    320: () => pulsa('KeyF'),
    340: () => pulsa('KeyF'),
    345: () => m.ante(pasillo.centro.x + 1.3, pasillo.centro.z + 0.65, 0, -1, 0.55),
    350: () => pulsa('KeyE'), // el muro
    358: () => m.ante(pasillo.centro.x, pasillo.centro.z, 0, -1, 1),
    360: () => m.mirar(pasillo.puntoInteraccion(v)),
    364: () => pulsa('KeyE'), // y a los doce cuadros, la puerta
  };
  const cuadros: Array<{ izq: number[]; y: number; agarra: number; pinza: number; llave: boolean; pulgar: number; oprime: number }> = [];
  const juego: string[] = [];
  for (k = 0; k < 470; k++) {
    guion[k]?.();
    m.paso();
    const { x, z } = ctx.jugador.posicion;
    juego.push([x, z, (pasillo as unknown as { angulo: number }).angulo, (cerrada as unknown as { angulo: number }).angulo, ctx.linterna.encendida ? 1 : 0].map((n) => n.toFixed(4)).join());
    const l = m.manos();
    if (!l) continue;
    const izq = [1, 2, 3].filter((i) => l[i].visible);
    const pieza = (i: number, nombre: string) => l[i].children.find((c) => c.name === nombre)!;
    cuadros.push({
      izq,
      y: izq.length ? l[izq[0]].position.y : -9,
      agarra: pieza(3, 'alcanza_mano').morphTargetInfluences![0],
      pinza: pieza(3, 'alcanza_mano').morphTargetInfluences![1],
      llave: l[3].visible && pieza(3, 'alcanza_llave').visible,
      pulgar: pieza(0, 'linterna_mano').morphTargetInfluences![0],
      oprime: pieza(1, 'grabadora_mano').morphTargetInfluences![0],
    });
  }
  ctx.audio.reproducir = tocar;
  deja();
  ctx.progreso.importar(progreso);
  J.bucle.iniciar();
  return { ruidos, sonidos, juego, cuadros, lento: ctx.jugador.agachado };
});

test('las manos llegan con lo que toco, de a una, y el juego queda igual cuadro por cuadro', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await abrir(page, errores);
  const sin = await recorrer(page);
  expect(sin.ruidos, 'el recorrido hace lo que dice').toHaveLength(6);
  expect(sin.cuadros).toHaveLength(0);
  await panel(page, 'ver', true);
  await puestas(page);
  const con = await recorrer(page);
  expect(con.ruidos, 'lo que ella oye').toEqual(sin.ruidos);
  expect(con.sonidos, 'lo que suena').toEqual(sin.sonidos);
  expect(con.juego.findIndex((s, i) => s !== sin.juego[i]), 'sitio, puertas y luz').toBe(-1);

  const c = con.cuadros;
  expect(c.filter((q) => q.izq.length > 1), 'nunca dos izquierdas').toEqual([]);
  /** Desde que pulso: en cuántos cuadros ya está a la vista. */
  const llega = (desde: number, cual: number) => c.slice(desde, desde + 30).findIndex((q) => q.izq[0] === cual && q.y > -0.3) + 1;
  for (const [desde, cual, que] of [[10, 3, 'abro'], [75, 3, 'cierro'], [150, 3, 'cerrada'], [226, 3, 'llave'], [350, 2, 'golpe'], [364, 3, 'puerta tras el golpe']] as const) {
    const n = llega(desde, cual);
    expect(n, que).toBeGreaterThan(0);
    expect(n, que).toBeLessThanOrEqual(4);
  }
  expect(c[9].izq, 'antes de tocar, nada').toEqual([]);
  expect(c[24].agarra, 'empujo con la mano abierta').toBeLessThan(0.1);
  expect(c[90].agarra, 'para cerrar, la agarro').toBeGreaterThan(0.8);
  // Medir le quita la mano al pomo sin esperar a que termine el gesto; y el pulgar oprime.
  expect(c.findIndex((q, i) => i > 154 && q.izq[0] === 1) - 154, 'la grabadora sube').toBeLessThan(20 + DURA_FORCEJEO);
  expect(Math.max(...c.slice(154, 175).map((q) => q.oprime))).toBeGreaterThan(0.8);
  // La llave: en la mano solo cuando abre con ella.
  expect(c[240].llave && c[240].pinza === 1).toBe(true);
  expect(c.slice(0, 226).some((q) => q.llave)).toBe(false);
  // El pulgar de la linterna, en cuatro cuadros, y vuelve.
  for (const f of [320, 340]) expect(Math.max(...c.slice(f, f + 4).map((q) => q.pulgar))).toBeGreaterThan(0.8);
  expect(c[318].pulgar).toBeLessThan(0.02);
  expect(c[469].izq, 'al final, ninguna').toEqual([]);
  expect(errores).toEqual([]);
});
/** Lo que dura el forcejeo (cuadros): medir no lo corta en seco, lo sigue. */
const DURA_FORCEJEO = 36;

test('el paso las mece igual a 30 que a 120 cuadros; con el movimiento de cabeza apagado, casi nada; y no tapan el muro', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await abrir(page, errores);
  await panel(page, 'ver', true);
  await puestas(page);
  /** Dos segundos de pasillo: cuánto se mueve la linterna en pantalla (m), ya con el paso tomado. */
  const andar = (dt: number, teclas: string[], cabeza = true) => page.evaluate(({ dt, teclas, cabeza }) => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const m = window.__man;
    J.bucle.detener();
    ctx.ajustes.cambiar('movimientoCabeza', cabeza);
    const p = ctx.nivel.puertas.find((q) => q.id === 'p401')!;
    m.ante(p.centro.x, p.centro.z + 1.3, 1, 0, 0);
    for (let t = 0; t < 1; t += dt) m.paso(dt);
    for (const c of teclas) m.tecla(c);
    const x: number[] = [];
    const y: number[] = [];
    for (let t = 0; t < 3; t += dt) {
      m.paso(dt);
      if (t < 1) continue;
      const q = m.manos()![0].position;
      x.push(q.x);
      y.push(q.y);
    }
    for (const c of teclas) m.tecla(c, false);
    for (let t = 0; t < 0.5; t += dt) m.paso(dt);
    ctx.ajustes.cambiar('movimientoCabeza', true);
    J.bucle.iniciar();
    const ancho = (l: number[]) => Math.max(...l) - Math.min(...l);
    return { x: ancho(x), y: ancho(y), alto: y.reduce((a, b) => a + b, 0) / y.length };
  }, { dt, teclas, cabeza });
  const a30 = await andar(1 / 30, ['KeyW']);
  const a120 = await andar(1 / 120, ['KeyW']);
  expect(a120.x).toBeGreaterThan(0.006);
  expect(Math.abs(a30.x - a120.x) / a120.x, `x: ${a30.x} y ${a120.x}`).toBeLessThan(0.2);
  expect(Math.abs(a30.y - a120.y) / a120.y, `y: ${a30.y} y ${a120.y}`).toBeLessThan(0.25);
  const corro = await andar(1 / 60, ['KeyW', 'ShiftLeft']);
  expect(corro.x, 'corriendo, más').toBeGreaterThan(a120.x * 1.2);
  expect(corro.alto, 'y más abajo').toBeLessThan(a120.alto - 0.015);
  const quieta = await andar(1 / 60, ['KeyW'], false);
  expect(quieta.x, 'sin movimiento de cabeza').toBeLessThan(a120.x * 0.4);
  const parado = await andar(1 / 60, []);
  expect(parado.x, 'parado, solo el aire').toBeLessThan(0.002);
  expect(parado.y).toBeGreaterThan(0.0003);
  expect(parado.y).toBeLessThan(0.006);

  // Frente a un muro se recogen; un paso atrás, vuelven.
  const fondo = (lejos: number) => page.evaluate((lejos) => {
    const J = window.__juego as unknown as Interno;
    const m = window.__man;
    J.bucle.detener();
    const p = J.ctx.nivel.puertas.find((q) => q.id === 'p401')!;
    m.ante(p.centro.x + 1.3, p.centro.z + 0.65, 0, -1, lejos);
    for (let k = 0; k < 60; k++) m.paso();
    const z = m.manos()![0].position.z;
    J.bucle.iniciar();
    return z;
  }, lejos);
  expect(await fondo(0.4)).toBeGreaterThan((await fondo(1.3)) + 0.05);
  expect(errores).toEqual([]);
});

test('en Baja, el modelo liviano; al cambiar de calidad, uno solo y sin sobras', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await abrir(page, errores);
  const calidad = (cual: string) => page.evaluate((cual) => window.__juego!.ctx.ajustes.cambiar('calidad', cual as never), cual);
  const cuenta = () => page.evaluate(async () => {
    const { ctx } = window.__juego!;
    await new Promise((f) => setTimeout(f, 700));
    const l = window.__man.manos();
    const de = (i: number) => l?.[i].children.reduce((s, c) => s + c.geometry.index.count / 3, 0) ?? 0;
    return { juegos: ctx.escena.children.filter((h) => h.name === 'manos').length, visibles: de(0) + de(1), dibujos: (l?.[0].children.length ?? 0) + (l?.[1].children.length ?? 0), texturas: ctx.renderizador.webgl.info.memory.textures };
  });
  const hasta = (menos: boolean) => page.waitForFunction((menos) => {
    const l = window.__man.manos();
    return l && l[0].children[0].geometry.index.count / 3 < 2000 === menos;
  }, menos, { timeout: 30_000 });
  await calidad('baja');
  // Una vez prendidas y apagadas, con el piso ya cargado del todo: de ahí parto.
  await panel(page, 'ver', true);
  await hasta(true);
  await cuenta();
  await panel(page, 'ver', false);
  let antes = await cuenta();
  await expect.poll(async () => {
    const otra = await cuenta();
    const igual = otra.texturas === antes.texturas;
    antes = otra;
    return igual;
  }, { timeout: 40_000 }).toBe(true);
  await panel(page, 'ver', true);
  await hasta(true);
  const baja = await cuenta();
  expect(baja).toMatchObject({ juegos: 1, dibujos: 4 });
  expect(baja.visibles, 'linterna y grabadora a la vista').toBeLessThan(8000);
  expect(baja.visibles).toBeGreaterThan(4000);
  await calidad('media');
  await hasta(false);
  const media = await cuenta();
  expect(media).toMatchObject({ juegos: 1, dibujos: 4 });
  expect(media.visibles).toBeLessThan(14_000);
  // El liviano, a pedido; y de vuelta en Baja, lo mismo que la primera vez.
  await panel(page, 'liviano', true);
  await hasta(true);
  await panel(page, 'liviano', false);
  await hasta(false);
  await calidad('baja');
  await hasta(true);
  expect(await cuenta()).toEqual(baja);
  await panel(page, 'ver', false);
  expect((await cuenta()).texturas).toBe(antes.texturas);
  expect(errores).toEqual([]);
});
