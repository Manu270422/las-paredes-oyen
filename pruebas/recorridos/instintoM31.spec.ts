// EL INSTINTO DE SUPERVIVENCIA (M31), todavía solo en F8. Lo que vigilo:
// 1) la mano va con lo que mueve: con la hoja que abro despacio y con el cajón que sale; lo suelta sola, y nada la espera;
// 2) cambiar de una mano a otra no da un salto: la nueva sale de donde estaba la vieja;
// 3) la botella: de pie se cae y él la oye donde está ELLA; agachado, casi nada; si él la tumba, lo oigo yo y él no se persigue;
//    no cierra el paso, no atraviesa muros, rueda igual a 30 que a 120 cuadros y al quitarla no queda nada.
import { expect, test, type Page } from '@playwright/test';
import { abrir, panel, puestas, type Interno, type V3 } from './ayudasManos';

test('abro despacio y la mano va con la hoja hasta que se me va; de pie, la suelto antes; y con el cajón igual', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await abrir(page, errores);
  await panel(page, 'ver', true);
  await puestas(page);
  const puerta = (despacio: boolean) => page.evaluate((despacio) => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const m = window.__man;
    J.bucle.detener();
    const p = ctx.nivel.puertas.find((q) => q.id === 'p401')!;
    p.restablecer();
    m.ante(p.centro.x, p.centro.z, 0, -1, 0.9);
    if (despacio) m.tecla('KeyC');
    for (let k = 0; k < 40; k++) m.paso();
    m.mirar(p.puntoInteraccion(ctx.camara.position.clone()));
    for (let k = 0; k < 6; k++) m.paso();
    m.tecla('KeyE');
    m.tecla('KeyE', false);
    const pomo = ctx.camara.position.clone();
    const caja = p.hoja.geometry.boundingBox ?? (p.hoja.geometry.computeBoundingBox(), p.hoja.geometry.boundingBox!);
    const cuadros: Array<{ se: boolean; mano: number; hoja: number; x: number; angulo: number }> = [];
    for (let k = 0; k < 200; k++) {
      m.paso();
      const l = m.manos()![3];
      // A qué lado de la pantalla queda cada una (x por metro al frente).
      p.hoja.updateWorldMatrix(true, false);
      p.hoja.localToWorld(pomo.set(caja.max.x - 0.2, 0, 0)).sub(ctx.camara.position).applyQuaternion(ctx.camara.quaternion.clone().invert());
      cuadros.push({ se: l.visible, mano: l.position.x / -l.position.z, hoja: pomo.x / -pomo.z, x: l.position.x, angulo: (p as unknown as { angulo: number }).angulo });
    }
    if (despacio) m.tecla('KeyC', false);
    J.bucle.iniciar();
    return { agachado: ctx.jugador.agachado, cuadros };
  }, despacio);
  const lenta = (await puerta(true)).cuadros;
  const normal = (await puerta(false)).cuadros;
  const vista = (c: typeof lenta) => c.filter((q) => q.se).length;

  // De pie, un empujón; con cuidado, la llevo.
  expect(vista(lenta)).toBeGreaterThan(vista(normal) + 20);
  // Mientras la llevo y me queda a la izquierda, la mano va donde va la hoja.
  const llevo = lenta.slice(0, 70).filter((q) => q.hoja < 0.05);
  expect(llevo.length).toBeGreaterThan(5);
  for (const q of llevo) expect(Math.abs(q.mano - q.hoja), JSON.stringify(q)).toBeLessThan(0.16);
  // De un cuadro a otro no salta.
  for (const c of [lenta, normal]) expect(Math.max(...c.slice(1).map((q, i) => (q.se && c[i].se ? Math.abs(q.x - c[i].x) : 0)))).toBeLessThan(0.05);

  // Un cajón, en el Piso 2.
  await page.evaluate(() => (window.__juego as unknown as { cargarDesdePunto(p: unknown): void }).cargarDesdePunto({
    piso: 'piso2', dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas: ['llego:piso2'], inventario: [], documentos: [] },
    otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
  }));
  await page.waitForFunction(() => (window.__juego!.ctx.nivel.interactuables as unknown as Array<{ modelo?: { clase: string }; nodo?: unknown }>).some((i) => i.modelo?.clase === 'cajon' && i.nodo), null, { timeout: 60_000 });
  const cajon = await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const m = window.__man;
    J.bucle.detener();
    type Parte = { id: string; modelo?: { clase: string }; def: { cerrada?: string }; nodo?: { getWorldDirection(v: V3): V3 }; puntoInteraccion(v: V3): V3; abierta: number };
    const c = (ctx.nivel.interactuables as unknown as Parte[]).find((i) => i.modelo?.clase === 'cajon' && i.nodo && !i.def.cerrada)!;
    const p = c.puntoInteraccion(ctx.camara.position.clone());
    const frente = c.nodo!.getWorldDirection(ctx.camara.position.clone());
    m.ante(p.x, p.z, -frente.x, -frente.z, 0.95);
    for (let k = 0; k < 20; k++) m.paso();
    m.mirar(p);
    for (let k = 0; k < 6; k++) m.paso();
    const enfocado = (J as unknown as { interaccion: { enfocado: { id: string } | null } }).interaccion.enfocado?.id;
    m.tecla('KeyE');
    m.tecla('KeyE', false);
    const q = p as unknown as { sub(v: V3): typeof q; applyQuaternion(r: unknown): typeof q; z: number };
    const cuadros: Array<{ se: boolean; mano: number; cajon: number; abierta: number }> = [];
    for (let k = 0; k < 90; k++) {
      m.paso();
      c.puntoInteraccion(p);
      q.sub(ctx.camara.position).applyQuaternion(ctx.camara.quaternion.clone().invert());
      cuadros.push({ se: m.manos()![3].visible, mano: m.manos()![3].position.z, cajon: q.z, abierta: c.abierta });
    }
    J.bucle.iniciar();
    return { id: c.id, enfocado, cuadros };
  });
  expect(cajon.enfocado).toBe(cajon.id);
  // La mano está mientras sale, se viene con él y se queda siempre del lado de acá del frente.
  const sale = cajon.cuadros.filter((q) => q.abierta > 0.05 && q.abierta < 0.95);
  expect(sale.length).toBeGreaterThan(10);
  expect(sale.every((q) => q.se && q.mano > q.cajon)).toBe(true);
  expect(sale.at(-1)!.mano).toBeGreaterThan(sale[0].mano);
  expect(cajon.cuadros.at(-1)!.se, 'y la suelta sola').toBe(false);
  expect(errores).toEqual([]);
});

test('de los nudillos a la mano abierta, y de vuelta, la izquierda no salta de un sitio a otro', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await abrir(page, errores);
  await panel(page, 'ver', true);
  await puestas(page);
  const saltos = await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const m = window.__man;
    J.bucle.detener();
    const p = ctx.nivel.puertas.find((q) => q.id === 'p401')!;
    p.restablecer();
    m.ante(p.centro.x, p.centro.z, 0, -1, 0.9);
    for (let k = 0; k < 40; k++) m.paso();
    let mano = 9000;
    const { x, z } = ctx.jugador.posicion;
    // Solo el aviso que oyen las manos: el gesto cambia aunque lo que toco sea lo mismo.
    const golpe = () => ctx.bus.emit('ruido', { x, z: z - 0.8, intensidad: 0.01, origen: 'jugador', causa: 'golpe' });
    const toco = (lado: number) => () => ctx.bus.emit('ruido', { x: x + lado, z: z - 0.8, intensidad: 0.01, origen: 'jugador', causa: 'otro', mano: ++mano });
    const visible = () => m.manos()!.slice(1).find((l) => l.visible);
    const saltos: Array<{ cambio: boolean; m: number }> = [];
    let antes: { quien: number; p: V3 } | null = null;
    for (const hacer of [golpe, toco(-0.35), golpe, toco(0.3), toco(-0.35), golpe]) {
      hacer();
      for (let k = 0; k < 14; k++) {
        m.paso();
        const l = visible();
        const ahora = l ? { quien: m.manos()!.indexOf(l), p: { x: l.position.x, y: l.position.y, z: l.position.z } } : null;
        if (ahora && antes) saltos.push({ cambio: ahora.quien !== antes.quien, m: Math.hypot(ahora.p.x - antes.p.x, ahora.p.y - antes.p.y, ahora.p.z - antes.p.z) });
        antes = ahora;
      }
    }
    J.bucle.iniciar();
    return saltos;
  });
  const cambios = saltos.filter((s) => s.cambio).map((s) => s.m);
  expect(cambios.length).toBeGreaterThanOrEqual(4);
  // Medido con el código de M30: de 0,35 a 0,42 m en un solo cuadro. Ahora, de 0,08 a 0,10: va rápido (tiene que llegar con el
  // golpe, que suena al pulsar), pero sale de donde estaba la otra.
  expect(Math.max(...cambios), `${cambios.map((c) => c.toFixed(3))}`).toBeLessThan(0.15);
  expect(errores).toEqual([]);
});

/** Pongo la botella delante, mirando por el pasillo, y sigo jugando. */
async function ponerBotella(page: Page): Promise<void> {
  await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const p = J.ctx.nivel.puertas.find((q) => q.id === 'p401')!;
    J.bucle.detener();
    window.__man.ante(p.centro.x, p.centro.z + 1.3, 1, 0, 0);
    for (let k = 0; k < 30; k++) window.__man.paso();
    J.bucle.iniciar();
  });
  await page.keyboard.press('F8');
  await page.locator('button[data-roce="poner"]').click();
  await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForFunction(() => window.__juego!.estado === 'jugando');
}

test('la botella: de pie se cae y suena donde está ella; agachado, casi nada; no me frena, no atraviesa nada y al quitarla no queda', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await abrir(page, errores);
  /** Dos segundos y medio de pasillo, y lo que pasó con ella. */
  const pasar = (teclas: string[], dt = 1 / 64) => page.evaluate(({ teclas, dt }) => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const m = window.__man;
    J.bucle.detener();
    const p = ctx.nivel.puertas.find((q) => q.id === 'p401')!;
    m.ante(p.centro.x, p.centro.z + 1.3, 1, 0, 0);
    const b = ctx.escena.getObjectByName('botella');
    const desde = b ? { x: b.position.x, z: b.position.z } : null;
    const ruidos: Array<{ intensidad: number; origen: string; mano: number | undefined; lejos: number }> = [];
    const deja = ctx.bus.on('ruido', (r) => void (r.causa === 'otro' && b && ruidos.push({ intensidad: r.intensidad, origen: r.origen, mano: r.mano, lejos: Math.hypot(r.x - b.position.x, r.z - b.position.z) })));
    if (teclas.includes('KeyC')) (m.tecla('KeyC'), m.paso(dt));
    for (const t of teclas) if (t !== 'KeyC') m.tecla(t);
    const yo: string[] = [];
    let encima = 9;
    let muro = 0;
    let bajo = 0;
    for (let t = 0; t < 5; t += dt) {
      if (t >= 2.5) for (const c of teclas) if (c !== 'KeyC') m.tecla(c, false);
      m.paso(dt);
      const { x, z } = ctx.jugador.posicion;
      yo.push(`${x.toFixed(4)},${z.toFixed(4)}`);
      if (!b) continue;
      encima = Math.min(encima, Math.hypot(b.position.x - x, b.position.z - z));
      const r = ctx.nivel.rejilla;
      if (r.esMuro(r.aCelda(b.position.x), r.aCelda(b.position.z))) muro++;
      bajo = Math.min(bajo, b.children[0].position.y);
    }
    if (teclas.includes('KeyC')) m.tecla('KeyC', false);
    for (let k = 0; k < 10; k++) m.paso();
    deja();
    J.bucle.iniciar();
    return { yo, ruidos, encima, muro, bajo, inclina: b?.children[0].rotation.x ?? 0, rodo: b && desde ? Math.hypot(b.position.x - desde.x, b.position.z - desde.z) : 0, donde: b ? { x: b.position.x, z: b.position.z } : null };
  }, { teclas, dt });
  /** La quito, y miro que haya soltado lo suyo. (No cuento las geometrías de todo el juego: el pasillo dibuja otras por primera vez.) */
  const quitar = async () => {
    await page.evaluate(() => {
      type Suelta = { addEventListener(e: 'dispose', f: () => void): void };
      const malla = window.__juego!.ctx.escena.getObjectByName('botella')!.children[0] as unknown as { geometry: Suelta; material: Suelta };
      const w = window as unknown as { sueltas: string[] };
      w.sueltas = [];
      malla.geometry.addEventListener('dispose', () => w.sueltas.push('geometria'));
      malla.material.addEventListener('dispose', () => w.sueltas.push('material'));
    });
    await page.keyboard.press('F8');
    await page.locator('button[data-roce="quitar"]').click();
    await page.keyboard.press('F8');
    await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
    await page.waitForFunction(() => window.__juego!.estado === 'jugando');
    expect(await page.evaluate(() => {
      let quedan = 0;
      window.__juego!.ctx.escena.traverse((o) => void (o.name === 'botella' && quedan++));
      return { quedan, sueltas: (window as unknown as { sueltas: string[] }).sueltas };
    }), 'al quitarla no queda nada').toEqual({ quedan: 0, sueltas: ['geometria', 'material'] });
  };
  const sinNada = await pasar(['KeyW']);

  await ponerBotella(page);
  const despacio = await pasar(['KeyC', 'KeyW']);
  await quitar();
  await ponerBotella(page);
  const caminando = await pasar(['KeyW']);
  await quitar();
  const rueda: number[] = [];
  for (const cuadros of [30, 120]) {
    await ponerBotella(page);
    rueda.push((await pasar(['KeyW'], 1 / cuadros)).rodo);
    await quitar();
  }
  // Contra el muro del fondo, agachado y empujando sin parar: se queda en el rincón, no se mete en la pared.
  await ponerBotella(page);
  const rincon = await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const m = window.__man;
    J.bucle.detener();
    const b = ctx.escena.getObjectByName('botella')!;
    const { rejilla: r } = ctx.nivel;
    const p = ctx.nivel.puertas.find((q) => q.id === 'p401')!;
    // El muro de enfrente de la puerta: la pongo casi pegada y yo detrás, andando hacia él.
    let z = p.centro.z + 0.9;
    while (!r.esMuro(r.aCelda(p.centro.x), r.aCelda(z))) z += 0.02;
    b.position.x = p.centro.x;
    b.position.z = z - 0.12;
    m.ante(p.centro.x, z - 0.12, 0, 1, 0.7);
    m.tecla('KeyC');
    m.paso();
    m.tecla('KeyW');
    let muro = 0;
    let cerca = 9;
    for (let k = 0; k < 64 * 3; k++) {
      m.paso();
      if (r.esMuro(r.aCelda(b.position.x), r.aCelda(b.position.z + 0.035))) muro++;
      cerca = Math.min(cerca, Math.hypot(b.position.x - ctx.jugador.posicion.x, b.position.z - ctx.jugador.posicion.z));
    }
    m.tecla('KeyW', false);
    m.tecla('KeyC', false);
    J.bucle.iniciar();
    return { muro, cerca };
  });
  expect(rincon.cerca, 'sí la empujé').toBeLessThan(0.4);
  expect(rincon.muro).toBe(0);
  await quitar();
  // Agachado: tintinea, sigue de pie y se aparta. De pie: se cae, una vez, y rueda.
  expect(despacio.ruidos.length).toBeGreaterThan(0);
  expect(new Set(despacio.ruidos.map((r) => r.intensidad))).toEqual(new Set([0.1]));
  expect(Math.abs(despacio.inclina)).toBeLessThan(0.15);
  expect(caminando.ruidos[0]).toMatchObject({ intensidad: 0.48, origen: 'entorno' });
  expect(caminando.ruidos.filter((r) => r.intensidad === 0.48)).toHaveLength(1);
  expect(Math.abs(caminando.inclina)).toBeCloseTo(Math.PI / 2, 2);
  for (const r of [despacio, caminando]) {
    expect(r.ruidos.every((q) => q.mano === undefined && q.lejos < 0.4), 'suena ella, no mi mano').toBe(true);
    expect(r.encima, 'nunca dentro de mí').toBeGreaterThan(0.27);
    expect(r.muro, 'ni dentro de un muro').toBe(0);
    expect(r.bajo).toBeGreaterThanOrEqual(0);
  }
  expect(caminando.yo, 'no me frena ni me desvía').toEqual(sinNada.yo);
  expect(caminando.rodo).toBeGreaterThan(0.4);
  expect(Math.abs(rueda[0] - rueda[1]), `a 30 y a 120 cuadros: ${rueda}`).toBeLessThan(0.6);
  expect(errores).toEqual([]);
});

test('si él la tumba lo oigo yo, y él no se persigue a sí mismo; al cambiar de piso, se quita', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await abrir(page, errores);
  await ponerBotella(page);
  const r = await page.evaluate(() => {
    const J = window.__juego as unknown as Interno & { cargarDesdePunto(p: unknown): void };
    const { ctx } = J;
    J.bucle.detener();
    const b = ctx.escena.getObjectByName('botella')!;
    const { entidad, jugador } = ctx;
    const ruidos: string[] = [];
    const avisos: string[] = [];
    const deja = [ctx.bus.on('ruido', (q) => void (q.causa === 'otro' && ruidos.push(q.origen))), ctx.bus.on('sonido-relevante', (q) => void avisos.push(q.descripcion))];
    // Yo, lejos y quieto; él camina de verdad por el pasillo, con la botella en medio.
    const { x, z } = b.position;
    jugador.teletransportar(9, 7.4, 0);
    entidad.puedeManifestarse = true;
    entidad.manifestar(x - 2.6, z, ctx);
    entidad.cambiarEstado('investigando', ctx);
    entidad.irHacia(x + 4, z, ctx);
    let paso = 9;
    for (let k = 0; k < 64 * 6; k++) {
      ctx.director.bloquear(5);
      J.actualizarJuego(1 / 64);
      (ctx.escena.onBeforeRender as () => void)();
      paso = Math.min(paso, Math.hypot(entidad.posicion.x - b.position.x, entidad.posicion.z - b.position.z));
    }
    const cayo = Math.abs(b.children[0].rotation.x) > 1.5;
    for (const f of deja) f();
    J.cargarDesdePunto(null);
    let quedan = 0;
    ctx.escena.traverse((o) => void (o.name === 'botella' && quedan++));
    J.bucle.iniciar();
    return { cayo, paso, ruidos, avisos: avisos.filter((a) => a.includes('botella')), quedan };
  });
  expect(r).toMatchObject({ cayo: true, ruidos: [], avisos: ['una botella rueda'], quedan: 0 });
  expect(errores).toEqual([]);
});
