// El MODO CREADOR (solo en desarrollo), caminando en el juego de verdad:
// 1) empiezo una partida normal en el Piso 4 y, con F8, elijo la escena "Graba el cuarto sordo" del Piso 2: el juego
//    carga ese piso con los de arriba completos y el objetivo que toca. Camino de la oficina del 201 a la sala del 202
//    abriendo sus puertas como una persona.
// 2) "Ir a…" (con F8, en la pausa) me lleva a una habitación del piso, y vuelvo a jugar desde la pausa.
// 3) la escena "Sal a la calle" del Piso 1: la puerta principal se abre sola (su bandera, en vivo), salgo caminando
//    hasta el farol y el edificio empieza a caer.
// 4) "Recuperar mi partida" me devuelve a la partida del Piso 4 que tenía antes de la primera escena.
// Que el modo creador no exista en la versión publicada lo vigila creador.test (y se revisa en el dist al compilar).
import { expect, test, type Page } from '@playwright/test';
import { abrirEleccion, elegirYEmpezar, esperarJugando, leerLaOrden, partidaGuardada } from './acciones';
import { calmar, instalarAyudas } from './ayudasPiso2';

/** Abro el panel con F8 y pulso la escena por su id (piso#objetivo). Espero a estar jugando en ese piso. */
async function cargarEscena(page: Page, id: string): Promise<void> {
  await page.keyboard.press('F8');
  const panel = page.getByRole('dialog', { name: 'Modo creador' });
  await expect(panel).toBeVisible();
  await panel.locator(`[data-escena="${id}"]`).click();
  await expect(panel).toBeHidden();
  const piso = id.split('#')[0];
  await page.waitForFunction((piso) => window.__juego?.estado === 'jugando' && window.__juego.ctx.piso.id === piso, piso, { timeout: 120_000 });
  await esperarJugando(page);
  await instalarAyudas(page);
}

test.describe.serial('El modo creador', () => {
  test.setTimeout(300_000);
  let page: Page;
  const errores: string[] = [];

  test.beforeAll(async ({ browser }, info) => {
    const contexto = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: { width: 1280, height: 720 } });
    page = await contexto.newPage();
    page.on('console', (m) => {
      if (m.type() === 'error') errores.push(m.text());
    });
    page.on('pageerror', (e) => errores.push(String(e)));
    await abrirEleccion(page);
    await elegirYEmpezar(page, 'Historia');
    await esperarJugando(page);
  });

  test.afterEach(() => {
    expect(errores, 'errores de consola').toEqual([]);
  });

  test.afterAll(async () => {
    await page.context().close();
  });

  test('la escena del cuarto sordo (Piso 2): los pisos de arriba completos, su objetivo, y camino del 201 al 202', async ({}, info) => {
    // Mi partida de verdad: la del Piso 4, con la orden leída (su primer punto de control). Queda guardada aparte al
    // cargar la escena.
    await leerLaOrden(page);
    await page.waitForFunction((p) => localStorage.getItem(p + 'partida') !== null, 'las-paredes-oyen:', { timeout: 30_000 });
    const mia = JSON.parse((await partidaGuardada(page))!) as { piso: string };
    expect(mia.piso).toBe('piso4');

    await cargarEscena(page, 'piso2#2');
    await calmar(page);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const alLlegar = {
        objetivo: ctx.progreso.objetivoActual()?.id ?? null,
        libro: ctx.progreso.tiene('leyo:libro_quejas'),
        lugar: ctx.nivel.habitacionEn(ctx.jugador.posicion.x, ctx.jugador.posicion.z)?.id ?? null,
      };
      // Su puerta abre hacia adentro: la abro desde el borde de la oficina, pegado a ella.
      await P.caminar([[7.5, 8.0], [7.5, 8.55]], 0.15);
      await window.__abrirPuerta!('p201');
      await P.caminar([[7.5, 9.5], [7.5, 10.5], [13.6, 10.4], [14.5, 10.4]], 0.18);
      await window.__abrirPuerta!('p202');
      await P.caminar([[14.5, 11.5], [14.5, 12.6], [13.5, 12.9]], 0.18);
      return { ...alLlegar, alFinal: ctx.nivel.habitacionEn(ctx.jugador.posicion.x, ctx.jugador.posicion.z)?.id ?? null };
    });
    await page.screenshot({ path: info.outputPath('1-escena-piso2.png') });
    const guardada = JSON.parse((await partidaGuardada(page))!) as { piso: string; pisosCompletados: Array<{ piso: string }> };
    const respaldo = await page.evaluate((p) => localStorage.getItem(p + 'creador:respaldo'), 'las-paredes-oyen:');

    expect(r.lugar, 'empiezo en la oficina del 201 (su punto de control)').toBe('oficina201');
    expect(r.libro, 'el libro de quejas ya está leído').toBe(true);
    expect(r.objetivo).toBe('grabar');
    expect(r.alFinal, 'llegué caminando a la sala del 202').toBe('sala202');
    expect(guardada.piso).toBe('piso2');
    expect(guardada.pisosCompletados.map((p) => p.piso), 'el 4 y el 3, completos').toEqual(['piso4', 'piso3']);
    expect(JSON.parse(respaldo!).piso, 'mi partida del Piso 4 quedó aparte').toBe('piso4');
  });

  test('"Ir a…" en la pausa me lleva a una habitación del piso, y sigo jugando desde la pausa', async () => {
    await page.keyboard.press('F8');
    const panel = page.getByRole('dialog', { name: 'Modo creador' });
    await expect(panel).toBeVisible();
    expect(await page.evaluate(() => window.__juego!.estado), 'abrir el panel jugando pausa el juego').toBe('pausa');
    await panel.getByRole('button', { name: 'Oficina de la administración', exact: true }).click();
    await expect(panel).toBeHidden();
    await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
    await page.waitForFunction(() => window.__juego?.estado === 'jugando');
    await calmar(page);
    const lugar = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      // Unos pasos dentro de la oficina, para ver que no quedé metido en una pared.
      const inicio = { x: ctx.jugador.posicion.x, z: ctx.jugador.posicion.z };
      await window.__piloto!.caminar([[8.5, 7.4], [7.5, 8.0]], 0.2);
      return {
        lugar: ctx.nivel.habitacionEn(ctx.jugador.posicion.x, ctx.jugador.posicion.z)?.id ?? null,
        anduve: Math.hypot(ctx.jugador.posicion.x - inicio.x, ctx.jugador.posicion.z - inicio.z),
      };
    });
    expect(lugar.lugar).toBe('oficina201');
    expect(lugar.anduve).toBeGreaterThan(0.1);
  });

  test('la escena de la calle (Piso 1): la puerta se abre sola, salgo caminando al farol y el edificio cae', async ({}, info) => {
    await cargarEscena(page, 'piso1#4');
    await calmar(page);
    const alAbrir = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const salida = ctx.nivel.salidas[0];
      const abre = performance.now() + 10_000;
      while (!salida.pasable && performance.now() < abre) await P.esperarReal(30);
      await P.esperarJuego(1.2);
      const alAbrir = {
        lugar: ctx.nivel.habitacionEn(ctx.jugador.posicion.x, ctx.jugador.posicion.z)?.id ?? null,
        llaves: ctx.progreso.tieneObjeto('llaves_aurelio'),
        objetivo: ctx.progreso.objetivoActual()?.id ?? null,
        calle: ctx.nivel.exterior?.visible ?? false,
      };
      // En el andén miro la camioneta blanca de la calzada (las de cajas ya cambiaron por el modelo del creador).
      await P.caminar([[16, 12.9], [16, 14.5], [16, 16.2]], 0.25);
      P.mirarA(21.6 * 1.3, 0.9, 22.3 * 1.3);
      await P.esperarJuego(0.5);
      const camionetas: string[] = [];
      ctx.nivel.exterior?.afuera.traverse((o) => {
        if (o.name === 'exterior-camioneta') camionetas.push(o.name);
      });
      return { ...alAbrir, camionetas: camionetas.length, carros: ctx.piso.mapa.exterior?.carros?.length ?? 0 };
    });
    await page.screenshot({ path: info.outputPath('2-las-camionetas.png') });
    const r = await page.evaluate(async (alAbrir) => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      await P.caminar([[13, 19.5], [11.6, 21.9]], 0.25);
      const pie = ctx.nivel.lampara('poste')!.pie!;
      P.sostener('KeyW');
      const llega = performance.now() + 10_000;
      while (!ctx.progreso.tiene('final:a_salvo') && performance.now() < llega) {
        P.mirarA(pie.x, 1.6, pie.z);
        await P.esperarReal(30);
      }
      P.soltar('KeyW');
      P.mirarA(16 * 1.3, 6, 15 * 1.3);
      const cae = performance.now() + 30_000;
      while ((ctx.nivel.exterior?.derrumbe.tiempo ?? 0) < 1.5 && performance.now() < cae) await P.esperarReal(50);
      return { ...alAbrir, aSalvo: ctx.progreso.tiene('final:a_salvo'), cayendo: ctx.nivel.exterior?.derrumbe.tiempo ?? 0 };
    }, alAbrir);
    await page.screenshot({ path: info.outputPath('3-escena-calle.png') });
    expect(r.carros, 'la calle tiene carros').toBeGreaterThan(0);
    expect(r.camionetas, 'cada carro es la camioneta del creador (el modelo cargó)').toBe(r.carros);
    expect(r.lugar, 'empiezo en el vestíbulo').toBe('vestibulo');
    expect(r.llaves, 'con las llaves de don Aurelio').toBe(true);
    expect(r.objetivo).toBe('alejarse');
    expect(r.calle, 'la puerta abierta deja ver la calle').toBe(true);
    expect(r.aSalvo, 'llegué caminando al farol').toBe(true);
    expect(r.cayendo, 'el edificio empezó a caer').toBeGreaterThanOrEqual(1.5);
  });

  test('"Recuperar mi partida" me devuelve a la del Piso 4', async () => {
    await page.keyboard.press('F8');
    const panel = page.getByRole('dialog', { name: 'Modo creador' });
    await expect(panel).toBeVisible();
    await panel.getByRole('button', { name: /^Recuperar mi partida/ }).click();
    await page.waitForFunction(() => window.__juego?.estado === 'jugando' && window.__juego.ctx.piso.id === 'piso4', null, { timeout: 120_000 });
    await esperarJugando(page);
    await calmar(page);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const inicio = { x: ctx.jugador.posicion.x, z: ctx.jugador.posicion.z };
      await window.__piloto!.caminar([[2.2, 9.5]], 0.25);
      return {
        anduve: Math.hypot(ctx.jugador.posicion.x - inicio.x, ctx.jugador.posicion.z - inicio.z),
        respaldo: localStorage.getItem('las-paredes-oyen:creador:respaldo'),
      };
    });
    const guardada = JSON.parse((await partidaGuardada(page))!) as { piso: string; puntoControl: string; pisosCompletados: unknown[] };
    expect(r.respaldo, 'el respaldo se usó: ya no queda').toBeNull();
    expect(r.anduve, 'camino en el Piso 4').toBeGreaterThan(0.1);
    expect(guardada.piso).toBe('piso4');
    expect(guardada.puntoControl, 'donde la dejé: con la orden leída').toBe('escalera');
    expect(guardada.pisosCompletados, 'nada de las escenas se filtró a mi partida').toEqual([]);
  });
});
