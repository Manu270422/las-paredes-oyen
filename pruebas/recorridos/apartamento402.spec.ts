// El 402 con identidad propia (M19), en el juego real:
// 1) por dentro sigue siendo el mismo: acabados acústicos, cerradura, pistas, objetos y muebles donde estaban, y nada de
//    lo nuevo tapa un rastro;
// 2) se camina entero, desde la puerta hasta la silla del cuarto pequeño y hasta la carta, y el pasador es solo de mirar;
// 3) el televisor de los vecinos: solo suena adentro, se calla al grabar, no vuelve después de medir y no hace ruido
//    para ella.
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

test.describe.serial('El 402', () => {
  let page: Page;
  const errores: string[] = [];

  test.beforeAll(async ({ browser }, info) => {
    const contexto = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: { width: 1280, height: 720 } });
    page = await contexto.newPage();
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
  });

  test.afterEach(() => {
    expect(errores, 'errores de consola').toEqual([]);
  });

  test.afterAll(async () => {
    await page.context().close();
  });

  test('por dentro es el mismo: acústica, cerradura, pistas y objetos', async () => {
    const r = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const mapa = ctx.piso.mapa;
      const cuartos = mapa.habitaciones.filter((h) => h.apartamento === '402').map((h) => `${h.id}:${h.reverb}:${h.pared}:${h.piso}:${h.ruidoPasos ?? 1}:${h.antiguo}:${h.tono}`);
      const cosas = mapa.interactuables.filter((i) => ['docCarta402', 'llaveEscalera', 'medir402'].includes(i.id)).map((i) => `${i.id}:${i.x}:${i.y}`);
      // Lo que cuelga o se dibuja en el 402, contra los rastros que cuentan la historia (en metros, sobre la misma cara).
      const C = 1.3;
      const adentro = (x: number, y: number) => x >= 8 && x <= 21 && y >= 12 && y <= 19;
      const nuevos = [...(mapa.adornos ?? []), ...(mapa.marcas ?? [])].filter((a) => adentro(a.x, a.y) && a.tipo !== 'gotera');
      const tapados: string[] = [];
      for (const t of ctx.piso.rastros ?? []) {
        if (!adentro(t.x, t.y)) continue;
        const enPiso = t.tipo === 'charco';
        for (const a of nuevos) {
          if ((a.cara === 'piso') !== enPiso || a.cara === 'techo') continue;
          const dx = (a.x - t.x) * C;
          const dz = (a.y - t.y) * C;
          const dy = enPiso ? 0 : (a.altura ?? 0) - ((t as { altura?: number }).altura ?? 0);
          const mio = 'ancho' in a ? Math.max((a as { ancho: number }).ancho, (a as { alto: number }).alto) / 2 : 0.25;
          if (Math.hypot(dx, dy, dz) < mio + 0.3) tapados.push(`${a.tipo} sobre ${t.id}`);
        }
      }
      const p402 = ctx.nivel.puertas.find((p) => p.id === 'p402')!;
      return { cuartos, cosas, tapados, cerrada: p402.hermetica, llave: mapa.puertas.find((p) => p.id === 'p402')!.llave, cuartoSinLlave: mapa.puertas.find((p) => p.id === 'pCuarto402')!.llave ?? null };
    });
    expect(r).toEqual({
      cuartos: ['sala402:sala:papel:parque:1:true:frio', 'dormitorio402:habitacion:papel:parque:1:true:frio', 'cuarto402:habitacion:pintura:parque:1:true:frio'],
      cosas: ['docCarta402:12.6:17.3', 'llaveEscalera:18.2:18.42', 'medir402:14.5:14.3'],
      tapados: [],
      cerrada: true,
      llave: 'llave_402',
      cuartoSinLlave: null,
    });
  });

  test('sin la llave no se abre; con ella se camina entero, y el rumor de los vecinos cumple sus reglas', async () => {
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const P = window.__piloto!;
      const { ctx } = J;
      const { nivel, jugador } = ctx;
      const C = 1.3;
      const rumor = nivel.rumor!;
      let ruidoAmbiente = 0;
      ctx.bus.on('ruido', (n) => {
        if (n.origen === 'entorno') ruidoAmbiente++;
      });
      const abrir = async (id: string, desde: [number, number]) => {
        const p = nivel.puertas.find((x) => x.id === id)!;
        await P.caminar([desde]);
        P.mirarA((p.gx + 0.5) * C, 1.1, (p.gy + 0.5) * C);
        await P.esperarJuego(0.25);
        await P.pulsar('KeyE');
        await P.esperarJuego(1.4);
        return !p.hermetica;
      };
      jugador.teletransportar(14.5, 10.4, 0);
      await P.esperarJuego(0.3);
      const afuera = rumor.suena;
      const sinLlave = await abrir('p402', [14.5, 10.35]);
      ctx.progreso.agregarObjeto('llave_402');
      const conLlave = await abrir('p402', [14.5, 10.35]);
      await P.caminar([[14.5, 12.7]]);
      await P.esperarJuego(0.3);
      const adentro = rumor.suena;
      // Al cuarto pequeño: su puerta se abre como siempre (el pasador es historia, no una cerradura).
      await P.caminar([[15.9, 13.4], [16.2, 15.3]]);
      const cuarto = await abrir('pCuarto402', [18.5, 15.3]);
      await P.caminar([[18.5, 17.4], [17.2, 17.8]]);
      const enCuarto = nivel.habitacionEn(jugador.posicion.x, jugador.posicion.z)?.id;
      await P.caminar([[18.5, 17.4], [18.5, 15.3], [16.2, 15.3], [14.0, 15.4]]);
      const dormitorio = await abrir('pDormitorio402', [10.5, 15.3]);
      await P.caminar([[10.5, 17.4], [12.2, 17.9]]);
      const enDormitorio = nivel.habitacionEn(jugador.posicion.x, jugador.posicion.z)?.id;
      // Al grabar se calla; al terminar de medir no vuelve.
      const grabadora = ctx.grabadora as unknown as Record<string, unknown>;
      const antes = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ctx.grabadora) as object, 'midiendo') ?? Object.getOwnPropertyDescriptor(grabadora, 'midiendo');
      Object.defineProperty(grabadora, 'midiendo', { value: true, configurable: true });
      nivel.rumor!.actualizar(ctx, '402');
      const grabando = rumor.suena;
      Object.defineProperty(grabadora, 'midiendo', { value: false, configurable: true });
      nivel.rumor!.actualizar(ctx, '402');
      const vuelve = rumor.suena;
      delete grabadora.midiendo;
      if (antes && !('midiendo' in grabadora)) Object.defineProperty(grabadora, 'midiendo', antes);
      const tiene = ctx.progreso.tiene.bind(ctx.progreso);
      (ctx.progreso as unknown as { tiene: (b: string) => boolean }).tiene = (b) => b === 'medido:402' || tiene(b);
      nivel.rumor!.actualizar(ctx, '402');
      const medido = rumor.suena;
      delete (ctx.progreso as unknown as { tiene?: unknown }).tiene;
      nivel.rumor!.actualizar(ctx, undefined);
      return { afuera, sinLlave, conLlave, adentro, cuarto, enCuarto, dormitorio, enDormitorio, grabando, vuelve, medido, alSalir: rumor.suena, ruidoAmbiente };
    });
    expect(r).toEqual({
      afuera: false,
      sinLlave: false,
      conLlave: true,
      adentro: true,
      cuarto: true,
      enCuarto: 'cuarto402',
      dormitorio: true,
      enDormitorio: 'dormitorio402',
      grabando: false,
      vuelve: true,
      medido: false,
      alSalir: false,
      ruidoAmbiente: 0,
    });
  });
});
