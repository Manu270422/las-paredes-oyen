// LAS MANOS EN PRIMERA PERSONA (M29): un prototipo que solo existe en F8. Lo que vigilo:
// 1) sin prenderlas no hay nada; prendidas, no cambian dónde nace la luz, ni los sonidos, ni lo que ella oye;
// 2) el golpe de siempre (E frente a una pared) lleva la mano hasta la pared, y varios seguidos no la dejan atrás;
// 3) la grabadora sube al medir y baja después; metido en un refugio no estorban; en pausa se quedan quietas;
// 4) no dejan nada roto en el dibujo (la franja de profundidad vuelve a su sitio) y se apagan.
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

type V3 = { x: number; y: number; z: number };
interface Parte { visible: boolean; children: Array<{ name: string; morphTargetInfluences?: number[]; castShadow: boolean }>; position: V3 }
type Interno = { ctx: NonNullable<Window['__juego']>['ctx']; estado: string; bucle: { detener(): void; iniciar(): void }; actualizarJuego(dt: number): void; dibujar(a: number, b: number): void };

async function abrir(page: Page, errores: string[]): Promise<void> {
  page.on('console', (m) => {
    if (m.type() === 'error') errores.push(m.text());
  });
  page.on('pageerror', (e) => errores.push(String(e)));
  await page.goto('/');
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  await instalarPiloto(page);
  await page.evaluate(() => {
    const { ctx } = window.__juego!;
    ctx.entidad.puedeManifestarse = false;
    window.setInterval(() => ctx.director.bloquear(5), 300);
  });
}

/** Marco una casilla del panel y sigo jugando. */
async function panel(page: Page, cual: string, si: boolean): Promise<void> {
  await page.keyboard.press('F8');
  await page.locator(`input[data-manos="${cual}"]`).setChecked(si);
  await page.keyboard.press('F8');
  await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForFunction(() => window.__juego!.estado === 'jugando');
}

test('las manos solo se ven: el golpe llega a la pared, la grabadora sube al medir, y nada del juego cambia', async ({ page }) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
  await abrir(page, errores);
  // Frente a un muro, a medio metro.
  await page.evaluate(() => {
    const { ctx } = window.__juego!;
    const r = ctx.nivel.rejilla;
    const { x, z } = ctx.jugador.posicion;
    let mejor = [0, 9];
    for (let i = 0; i < 360; i += 90) {
      const a = (i * Math.PI) / 180;
      let d = 0.2;
      while (d < 6 && !r.esMuro(r.aCelda(x - Math.sin(a) * d), r.aCelda(z - Math.cos(a) * d))) d += 0.05;
      if (d < mejor[1]) mejor = [a, d];
    }
    ctx.jugador.yaw = mejor[0];
    ctx.jugador.posicion.x -= Math.sin(mejor[0]) * (mejor[1] - 0.6);
    ctx.jugador.posicion.z -= Math.cos(mejor[0]) * (mejor[1] - 0.6);
    ctx.linterna.encendida = true;
  });
  await page.waitForTimeout(400);
  /** Tres golpes a mano, contando lo que oyen todos; y dónde está la luz. */
  const golpear = () => page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    J.bucle.detener();
    const ruidos: string[] = [];
    const sonidos: string[] = [];
    const deja = ctx.bus.on('ruido', (r) => void (r.causa === 'golpe' && ruidos.push(r.intensidad.toFixed(3))));
    const tocar = ctx.audio.reproducir.bind(ctx.audio);
    ctx.audio.reproducir = (id, o) => (id.startsWith('toque') && sonidos.push(id), tocar(id, o));
    const manos = ctx.escena.getObjectByName('manos') as unknown as { children: Parte[] } | undefined;
    const nudillos = manos?.children[2];
    const cerca: number[] = [];
    for (let k = 0; k < 80; k++) {
      if (k === 2 || k === 14 || k === 26) {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }));
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyE' }));
      }
      J.actualizarJuego(1 / 60);
      J.dibujar(1 / 60, 1 / 60);
      if (!nudillos) continue;
      cerca.push(nudillos.visible ? -nudillos.position.z : 0);
    }
    ctx.audio.reproducir = tocar;
    deja();
    const gl = ctx.renderizador.webgl.getContext();
    const l = ctx.linterna;
    const franja = [...(gl.getParameter(gl.DEPTH_RANGE) as Float32Array)];
    const donde = [l.luz.position.x - ctx.camara.position.x, l.luz.position.y - ctx.camara.position.y, l.luz.position.z - ctx.camara.position.z].map((v) => Math.round(v * 200) / 200);
    J.bucle.iniciar();
    return { ruidos, sonidos, cerca, donde, franja, error: gl.getError(), hay: manos !== undefined };
  });
  const sin = await golpear();
  expect(sin.hay, 'sin prenderlas, nada').toBe(false);
  expect(sin.ruidos).toHaveLength(3);
  await panel(page, 'ver', true);
  await page.waitForFunction(() => window.__juego!.ctx.escena.getObjectByName('manos'), null, { timeout: 30_000 });
  await page.waitForTimeout(1200);
  const con = await golpear();
  expect(con.ruidos, 'lo que ella oye').toEqual(sin.ruidos);
  expect(con.sonidos, 'lo que suena').toEqual(sin.sonidos);
  expect(con.donde, 'de dónde sale la luz').toEqual(sin.donde);
  expect(con.franja).toEqual([0, 1]);
  expect(con.error).toBe(0);
  // Cada golpe toca (a la pared, 0.6 m) en menos de seis cuadros, y entre uno y otro se despega.
  for (const k of [2, 14, 26]) {
    expect(Math.max(...con.cerca.slice(k, k + 7)), `golpe del cuadro ${k}`).toBeGreaterThan(0.545);
    expect(Math.max(...con.cerca.slice(k, k + 7))).toBeLessThan(0.68);
  }
  expect(Math.min(...con.cerca.slice(20, 26)), 'se despega').toBeLessThan(0.54);
  expect(con.cerca[0], 'antes de golpear no se ve').toBe(0);

  // La grabadora: abajo mientras no mido; al medir sube; después, baja.
  const estado = () => page.evaluate(() => {
    const m = window.__juego!.ctx.escena.getObjectByName('manos') as unknown as { visible: boolean; children: Parte[] };
    return { visible: m.visible, linterna: m.children[0].visible, grabadora: m.children[1].visible, golpe: m.children[2].visible, sombra: m.children.some((l) => l.children.some((c) => c.castShadow)), piezas: m.children.reduce((s, l) => s + l.children.length, 0) };
  });
  /** Hasta que la mano de la izquierda esté como digo: las manos van con el reloj del juego, no con el mío. */
  const hasta = (cual: 1 | 2, visible: boolean) => page.waitForFunction(([cual, visible]) => (window.__juego!.ctx.escena.getObjectByName('manos') as unknown as { children: Array<{ visible: boolean }> }).children[cual].visible === visible, [cual, visible] as const, { timeout: 20_000 });
  await hasta(2, false);
  expect(await estado()).toEqual({ visible: true, linterna: true, grabadora: false, golpe: false, sombra: false, piezas: 9 });
  await page.evaluate(() => {
    const { ctx } = window.__juego!;
    ctx.grabadora.iniciarMedicion({ apartamento: 'prueba', completar: () => undefined } as never, ctx);
  });
  await hasta(1, true);
  expect(await estado()).toMatchObject({ linterna: true, grabadora: true });
  await page.evaluate(() => window.__juego!.ctx.grabadora.cancelarMedicion(window.__juego!.ctx, null));
  await hasta(1, false);
  expect(await estado()).toMatchObject({ linterna: true, grabadora: false });

  // La linterna: el pulgar oprime, y vuelve.
  const pulgar = () => page.evaluate(() => (window.__juego!.ctx.escena.getObjectByName('manos') as unknown as { children: Parte[] }).children[0].children.find((c) => c.name === 'linterna_mano')!.morphTargetInfluences![0]);
  await page.keyboard.press('KeyF');
  await page.waitForFunction(() => (window.__juego!.ctx.escena.getObjectByName('manos') as unknown as { children: Parte[] }).children[0].children.find((c) => c.name === 'linterna_mano')!.morphTargetInfluences![0] > 0.3, null, { timeout: 3000, polling: 'raf' });
  await expect.poll(pulgar, { timeout: 10_000 }).toBeLessThan(0.02);

  // En pausa, quietas; al apagarlas, no están.
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__juego!.estado === 'pausa');
  const sitio = () => page.evaluate(() => { const p = (window.__juego!.ctx.escena.getObjectByName('manos') as unknown as { children: Parte[] }).children[0].position; return [p.x, p.y, p.z]; });
  const a = await sitio();
  await page.waitForTimeout(500);
  expect(await sitio()).toEqual(a);
  await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
  await panel(page, 'ver', false);
  expect(await page.evaluate(() => window.__juego!.ctx.escena.getObjectByName('manos') === undefined), 'apagadas, no están').toBe(true);
  expect(errores).toEqual([]);
});
