// GOLPEAR Y EL CORO (M27), en el juego real, con teclas, clics y toques de verdad. Lo que vigilo:
// 1) golpear: con la misma tecla de interactuar y solo cuando no hay nada que usar; un golpe por pulsación; cada superficie suena
//    a lo suyo; el ruido sale de donde estoy; con el oído pegado se le golpea a una puerta en vez de abrirla; midiendo, no;
// 2) en pantalla táctil, el botón de la mano sale tenue frente a un muro, no se enciende si voy de paso, y golpea;
// 3) no salva de nadie: en una persecución la mantiene encima, y fuera de ella la trae a donde estoy;
// 4) cada voz golpea en calma, se calla si algo va primero, y contesta una sola vez a quien le golpea en su muro;
// 5) lo contestado cruza de un piso a otro y sobrevive a guardar, recargar la página y continuar, sin cambiar de versión;
// 6) el tubo: solo los que alguien contestó; con uno solo también termina; morir a la mitad deja repetirlo;
// 7) bajan con cada cerradura, no mientras ella caza, y la salida y el final siguen igual.
import { expect, test, type Browser, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

declare global {
  interface Window {
    __coro: {
      quieta: boolean;
      t(): number;
      correr(segundos: number, hasta?: () => boolean): boolean;
      /** Me paro frente a un punto del mapa (celdas), a esa distancia (m) de la cara del muro. */
      frente(cara: string, x: number, y: number, altura: number, lejos: number): void;
      /** Frente a la voz o al tubo del piso. */
      anteVoz(cual: 'voz' | 'tubo', lejos?: number): void;
      letrero(): string | null;
      golpes(): string[];
      dichos: string[];
      oidos: string[];
      ruidos: Array<{ causa: string; origen: string; intensidad: number; x: number; z: number }>;
      sonidos: string[];
    };
  }
}

const BASE: Record<string, string[]> = {
  piso4: ['medido:401', 'encuentro_pasillo'],
  piso3: ['llego:piso3', 'golpe:llegada'],
  piso2: ['llego:piso2'],
  piso1: ['llego:piso1', 'ascensor:sin_corriente', 'leyo:minuta_aurelio', 'citofono:visto', 'citofono:llamo'],
};

async function abrir(browser: Browser, baseURL: string | undefined, errores: string[], opciones: { hasTouch?: boolean; isMobile?: boolean; viewport?: { width: number; height: number } } = {}): Promise<Page> {
  const contexto = await browser.newContext({ baseURL, viewport: { width: 1280, height: 720 }, ...opciones });
  const page = await contexto.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') errores.push(m.text());
  });
  page.on('pageerror', (e) => errores.push(String(e)));
  await page.goto('/');
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  if (opciones.hasTouch) await page.touchscreen.tap(400, 100);
  else await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  await instalarPiloto(page);
  return page;
}

/** Cargo una partida en ese piso y dejo el tiempo en mis manos (el bucle, detenido). */
async function cargar(page: Page, piso: string, banderas: string[] = [], otros: Record<string, { banderas: string[]; documentos: string[] }> = {}, inventario: string[] = []): Promise<void> {
  await page.evaluate(
    ([piso, banderas, otros, inventario]) => {
      const J = window.__juego as unknown as { cargarDesdePunto(p: unknown): void; ctx: NonNullable<Window['__juego']>['ctx']; bucle: { iniciar(): void } };
      J.cargarDesdePunto({
        piso, dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas, inventario, documentos: [] },
        otrosPisos: otros, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
      });
      J.ctx.entidad.puedeManifestarse = false;
    },
    [piso, [...BASE[piso], ...banderas], otros, inventario] as const,
  );
  await page.waitForFunction((piso) => window.__juego!.ctx.piso.id === piso && window.__juego!.estado === 'jugando', piso);
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    const J = window.__juego as unknown as { ctx: NonNullable<Window['__juego']>['ctx']; bucle: { detener(): void }; actualizarJuego(dt: number): void; interaccion: { enfocado: { id: string } | null } };
    const { ctx } = J;
    J.bucle.detener();
    const nuevo = window.__coro === undefined;
    const listas = nuevo ? { dichos: [] as string[], oidos: [] as string[], ruidos: [] as Window['__coro']['ruidos'], sonidos: [] as string[] } : window.__coro;
    for (const l of [listas.dichos, listas.oidos, listas.ruidos, listas.sonidos]) l.length = 0;
    if (nuevo) {
      ctx.bus.on('subtitulo', (s) => void listas.dichos.push(s.texto));
      ctx.bus.on('sonido-relevante', (s) => void listas.oidos.push(s.descripcion));
      ctx.bus.on('ruido', (r) => void listas.ruidos.push({ causa: r.causa, origen: r.origen, intensidad: r.intensidad, x: r.x, z: r.z }));
      const audio = ctx.audio as unknown as { reproducir(id: string, o?: unknown): unknown };
      const reproducir = audio.reproducir.bind(audio);
      audio.reproducir = (id, o) => {
        listas.sonidos.push(id);
        return reproducir(id, o);
      };
    }
    let t = 0;
    const C = 1.3;
    const NORMAL: Record<string, [number, number]> = { '+x': [1, 0], '-x': [-1, 0], '+z': [0, 1], '-z': [0, -1] };
    const frente: Window['__coro']['frente'] = (cara, x, y, altura, lejos) => {
      const [nx, nz] = NORMAL[cara];
      const c = window.__juego!.ctx;
      c.jugador.teletransportar(x + (nx * lejos) / C, y + (nz * lejos) / C, (Math.atan2(nx, nz) * 180) / Math.PI);
      c.jugador.pitch = Math.atan2(altura - 1.62, lejos);
    };
    window.__coro = {
      quieta: true,
      t: () => t,
      correr(segundos, hasta) {
        const c = window.__juego!.ctx;
        for (const fin = t + segundos; t < fin; ) {
          c.director.bloquear(5);
          if (window.__coro.quieta) {
            c.entidad.puedeManifestarse = false;
            if (c.entidad.estado !== 'paredes') c.entidad.cambiarEstado('paredes', c);
          }
          J.actualizarJuego(0.05);
          t += 0.05;
          if (hasta?.()) return true;
        }
        return false;
      },
      frente,
      anteVoz(cual, lejos = 0.75) {
        const d = window.__juego!.ctx.piso.mapa.recuerdos![cual]!;
        frente(d.cara, d.x, d.y, d.altura, lejos);
      },
      letrero: () => (document.querySelector('.interaccion--visible') ? document.querySelector('.interaccion')!.lastElementChild!.textContent : null),
      golpes: () => listas.ruidos.filter((r) => r.causa === 'golpe').map((r) => `${r.origen} ${r.intensidad.toFixed(2)}`),
      ...listas,
    };
    ctx.linterna.encendida = true;
    window.__coro.correr(1);
  });
}

/** Una pulsación de verdad y el fotograma que la lee. */
async function golpear(page: Page, veces = 1, tecla = 'e'): Promise<void> {
  for (let i = 0; i < veces; i++) {
    await page.keyboard.press(tecla);
    await page.evaluate(() => window.__coro.correr(0.4));
  }
}

const tiene = (page: Page, bandera: string) => page.evaluate((b) => window.__juego!.ctx.progreso.tiene(b), bandera);

test.describe('Golpear lo que tengo enfrente', () => {
  test.describe.configure({ mode: 'serial' });
  let page: Page;
  const errores: string[] = [];
  test.beforeAll(async ({ browser }, info) => {
    test.setTimeout(240_000);
    page = await abrir(browser, info.project.use.baseURL, errores);
  });
  test.afterAll(async () => {
    await page.context().close();
    expect(errores).toEqual([]);
  });

  test('cada superficie suena a lo suyo, con teclado y con ratón; con algo que usar enfrente, no', async () => {
    await cargar(page, 'piso4');
    // Tres muros del mismo apartamento: el que da al hueco del edificio, el que da a la calle y el azulejo del baño.
    const probar = async (cara: string, x: number, y: number, tecla = 'e') => {
      await page.evaluate(([cara, x, y]) => {
        window.__coro.frente(cara as string, x as number, y as number, 1.4, 0.7);
        window.__coro.correr(0.2);
        window.__coro.sonidos.length = window.__coro.ruidos.length = 0;
      }, [cara, x, y] as const);
      const letrero = await page.evaluate(() => window.__coro.letrero());
      if (tecla === 'clic') {
        await page.mouse.click(640, 360);
        await page.evaluate(() => window.__coro.correr(0.4));
      } else await golpear(page, 1, tecla);
      return page.evaluate((letrero) => {
        const { ctx } = window.__juego!;
        const g = window.__coro.ruidos.find((r) => r.causa === 'golpe');
        const j = ctx.jugador.posicion;
        return { letrero, suena: window.__coro.sonidos.filter((s) => s.startsWith('toque_')), donde: g ? Math.hypot(g.x - j.x, g.z - j.z) : -1, n: window.__coro.golpes().length };
      }, letrero);
    };
    expect(await probar('-x', 13, 5.8), 'hueco').toEqual({ letrero: null, suena: ['toque_hueco'], donde: 0, n: 1 });
    expect(await probar('+x', 16, 7.0), 'el mismo hueco, desde el otro lado').toMatchObject({ suena: ['toque_hueco'], n: 1 });
    expect(await probar('+z', 9.4, 5), 'ladrillo').toMatchObject({ suena: ['toque_muro'], n: 1 });
    expect(await probar('+z', 9.4, 5, 'clic'), 'con el clic izquierdo, lo mismo').toMatchObject({ suena: ['toque_muro'], n: 1 });
    expect(await probar('+x', 10, 3.5), 'azulejo').toMatchObject({ suena: ['toque_azulejo'], n: 1 });
    // Mirando al piso, o lejos: nada.
    const lejos = await page.evaluate(() => {
      window.__coro.frente('+z', 9.4, 5, 1.4, 1.5);
      window.__coro.correr(0.2);
      return (window.__juego as unknown as { interaccion: { enfocado: unknown } }).interaccion.enfocado;
    });
    expect(lejos).toBeNull();
    // La bajante de hierro del baño, y un colchón.
    expect(await probar('+z', 12.85, 1), 'la bajante').toMatchObject({ suena: ['toque_tubo'], n: 1 });
    await cargar(page, 'piso2');
    expect(await probar('+x', 8, 13.6), 'un colchón se lo traga').toMatchObject({ suena: ['toque_blando'], n: 1 });
    expect(await page.evaluate(() => window.__coro.golpes()), 'y casi no se oye').toEqual(['jugador 0.10']);
  });

  test('a una puerta cerrada se le toca con el oído pegado; sin eso, se abre. Midiendo, la mano quieta', async () => {
    await cargar(page, 'piso2');
    const puerta = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const p = ctx.nivel.puertas.find((x) => x.id === 'pBano201')!;
      p.cerrar('normal');
      window.__coro.correr(2);
      ctx.jugador.teletransportar(p.gx + 0.5, p.gy + 1.35, 0);
      ctx.jugador.pitch = -0.1;
      window.__coro.correr(0.3);
      window.__coro.ruidos.length = window.__coro.sonidos.length = 0;
      return window.__coro.letrero();
    });
    expect(puerta).toBe('Abrir la puerta');
    await page.keyboard.down('Tab');
    await page.evaluate(() => window.__coro.correr(0.3));
    expect(await page.evaluate(() => window.__coro.letrero())).toBe('Tocar la puerta');
    await golpear(page, 3);
    const tocada = await page.evaluate(() => ({ golpes: window.__coro.golpes(), abierta: window.__juego!.ctx.nivel.puertas.find((x) => x.id === 'pBano201')!.abierta, suena: window.__coro.sonidos.filter((s) => s === 'toque_puerta').length }));
    expect(tocada).toEqual({ golpes: ['jugador 0.44', 'jugador 0.44', 'jugador 0.44'], abierta: false, suena: 3 });
    await page.keyboard.up('Tab');
    await page.evaluate(() => window.__coro.correr(0.3));
    await golpear(page);
    expect(await page.evaluate(() => window.__juego!.ctx.nivel.puertas.find((x) => x.id === 'pBano201')!.abierta), 'sin escuchar, E abre').toBe(true);
    // Agachado, la mitad.
    const agachado = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      window.__coro.frente('+z', 9.5, 5, 1.2, 0.7);
      ctx.jugador.agachado = true;
      window.__coro.correr(0.2);
      window.__coro.ruidos.length = 0;
      const J = window.__juego as unknown as { interaccion: { enfocado: { id: string; interactuar(c: unknown): void } | null } };
      J.interaccion.enfocado!.interactuar(ctx);
      const g = window.__coro.golpes();
      ctx.jugador.agachado = false;
      // Con la grabadora midiendo no se golpea: arruinaría la cinta por una pulsación de más.
      const punto = ctx.nivel.puntosMedicion[0];
      (ctx.grabadora as unknown as { midiendo: unknown }).midiendo = punto;
      J.interaccion.enfocado = null;
      (J.interaccion as unknown as { actualizar(c: unknown, q: boolean): void }).actualizar(ctx, true);
      const midiendo = J.interaccion.enfocado;
      (ctx.grabadora as unknown as { midiendo: unknown }).midiendo = null;
      return { g, midiendo };
    });
    expect(agachado).toEqual({ g: ['jugador 0.20'], midiendo: null });
  });

  test('no salva de nadie: cazando la mantiene encima, y en calma la trae a donde estoy', async () => {
    await cargar(page, 'piso1');
    const r = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const J = window.__juego as unknown as { atrapado(): void };
      const C = 1.3;
      const e = ctx.entidad;
      const golpe = () => ctx.bus.emit('ruido', { x: ctx.jugador.posicion.x, z: ctx.jugador.posicion.z, intensidad: 0.4, origen: 'jugador', causa: 'golpe', pared: true });
      const atrapado = J.atrapado;
      let atrapo = 0;
      J.atrapado = () => void atrapo++;
      window.__coro.quieta = false;
      ctx.jugador.teletransportar(10.4, 6.2, 0);
      const cazar = (golpeo: boolean) => {
        e.reiniciar(21 * C, 12 * C, ctx);
        e.puedeManifestarse = true;
        e.manifestar(21 * C, 12 * C, ctx);
        e.cazar('paso', ctx);
        atrapo = 0;
        let suelta = -1;
        const desde = window.__coro.t();
        window.__coro.correr(14, () => {
          const t = window.__coro.t() - desde;
          // Contengo el aire de mentiras: quieto y mudo, para que lo único que se oiga sean los golpes.
          ctx.jugador.respiracion.reiniciar();
          if (golpeo && Math.round(t * 20) % 20 === 0) golpe();
          if (atrapo > 0) return true;
          if (suelta < 0 && e.estado !== 'cazando') suelta = t;
          return suelta >= 0;
        });
        return { suelta: suelta >= 0, atrapo: atrapo > 0 };
      };
      const conGolpes = [cazar(true), cazar(true), cazar(true)];
      // Fuera de una persecución, tres golpes: va hacia mí.
      e.reiniciar(24 * C, 10 * C, ctx);
      e.puedeManifestarse = false;
      ctx.jugador.teletransportar(10.4, 6.2, 0);
      const lejos = Math.hypot(e.posicion.x - ctx.jugador.posicion.x, e.posicion.z - ctx.jugador.posicion.z);
      for (let i = 0; i < 3; i++) {
        golpe();
        window.__coro.correr(0.5);
      }
      window.__coro.correr(7);
      const cerca = Math.hypot(e.posicion.x - ctx.jugador.posicion.x, e.posicion.z - ctx.jugador.posicion.z);
      J.atrapado = atrapado;
      window.__coro.quieta = true;
      return { conGolpes, acerco: lejos - cerca };
    });
    for (const c of r.conGolpes) expect(c, 'golpear no corta la persecución').toEqual({ suelta: false, atrapo: true });
    expect(r.acerco, 'se acerca a los golpes (m)').toBeGreaterThan(5);
  });
});

test('en pantalla táctil, la mano sale tenue frente a un muro, no se enciende de paso, y golpea', async ({ browser }, info) => {
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores, { hasTouch: true, isMobile: true, viewport: { width: 915, height: 412 } });
  await cargar(page, 'piso4');
  const boton = page.locator('.tactil__boton--interactuar');
  await page.evaluate(() => {
    window.__coro.frente('+z', 9.4, 5, 1.4, 0.7);
    window.__coro.correr(0.3);
  });
  await expect(boton).toHaveClass(/tactil__boton--tenue/);
  await expect(boton).not.toHaveClass(/tactil__boton--oculto/);
  await boton.tap();
  await page.evaluate(() => window.__coro.correr(0.3));
  expect(await page.evaluate(() => window.__coro.golpes())).toEqual(['jugador 0.40']);
  // Frente a quien golpea, el letrero y el botón entero.
  await page.evaluate(() => {
    window.__coro.anteVoz('voz');
    window.__coro.correr(0.3);
  });
  await expect(boton).not.toHaveClass(/tactil__boton--tenue/);
  expect(await page.evaluate(() => window.__coro.letrero())).toBe('Golpear la pared');
  await boton.tap();
  await page.evaluate(() => window.__coro.correr(2));
  expect(await tiene(page, 'coro:rosalba')).toBe(true);
  // De paso, pegado al muro del pasillo: ni se ve.
  const paso = await page.evaluate(() => {
    const { ctx } = window.__juego!;
    window.__coro.frente('+z', 12, 10, 1.5, 0.6);
    const vistos = new Set<boolean>();
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' }));
    window.__coro.correr(1.2, () => {
      if (ctx.jugador.rapidez > 1) vistos.add(!document.querySelector('.tactil__boton--interactuar')!.classList.contains('tactil__boton--oculto'));
      return false;
    });
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyD' }));
    return [...vistos];
  });
  expect(paso).toEqual([false]);
  await page.context().close();
  expect(errores).toEqual([]);
});

test.describe('El coro', () => {
  test.describe.configure({ mode: 'serial' });
  let page: Page;
  const errores: string[] = [];
  test.beforeAll(async ({ browser }, info) => {
    test.setTimeout(240_000);
    page = await abrir(browser, info.project.use.baseURL, errores);
  });
  test.afterAll(async () => {
    await page.context().close();
    expect(errores).toEqual([]);
  });

  const VOCES: Array<[piso: string, bandera: string, suena: string, sonido: string]> = [
    ['piso4', 'coro:rosalba', 'tres golpes pasito, con los nudillos, detrás de la pared', 'toque_muro'],
    ['piso3', 'coro:andres', 'dos golpes muy abajo, y al rato otro, detrás de la pared', 'toque_muro'],
    ['piso2', 'coro:hernando', 'alguien golpea con el puño, sin parar, detrás de los colchones', 'puno_muro'],
    ['piso1', 'coro:aurelio', 'una llave golpea el tubo: dos, y dos', 'llave_tubo'],
  ];

  for (const [piso, bandera, suena, sonido] of VOCES) {
    test(`${bandera}: golpea en calma, cede ante lo que va primero, y contesta una vez`, async () => {
      await cargar(page, piso);
      // Con ella con cuerpo no se oye nada, por mucho que espere.
      const conElla = await page.evaluate((suena) => {
        const { ctx } = window.__juego!;
        window.__coro.anteVoz('voz', 1.6);
        window.__coro.quieta = false;
        const lejos = ctx.piso.mapa.puntosControl[ctx.piso.puntoInicial];
        ctx.entidad.manifestar(lejos.x * 1.3, lejos.y * 1.3, ctx);
        ctx.entidad.cambiarEstado('retirada', ctx);
        const estado = ctx.entidad.estado;
        window.__coro.correr(4, () => window.__coro.oidos.includes(suena));
        window.__coro.quieta = true;
        return { estado, oyo: window.__coro.oidos.includes(suena) };
      }, suena);
      expect(conElla).toEqual({ estado: 'retirada', oyo: false });
      // En calma, sola.
      const sola = await page.evaluate((suena) => {
        window.__coro.anteVoz('voz', 1.6);
        window.__juego!.ctx.director.ritmo.soltar();
        window.__coro.sonidos.length = 0;
        return window.__coro.correr(25, () => window.__coro.oidos.includes(suena));
      }, suena);
      expect(sola, 'se oye sin tocar nada').toBe(true);
      expect(await page.evaluate(() => window.__coro.sonidos)).toContain(sonido);
      expect(await tiene(page, bandera)).toBe(false);
      // Algo va primero (una medición): se calla; y contestarle entonces no vale.
      const cede = await page.evaluate(() => {
        const { ctx } = window.__juego!;
        const voz = ctx.nivel.recuerdos!.todos.find((r) => r.id === 'voz')!;
        const antes = voz.sonando;
        const midiendo = Object.getOwnPropertyDescriptor(ctx.grabadora, 'midiendo');
        Object.defineProperty(ctx.grabadora, 'midiendo', { configurable: true, get: () => ({ id: 'x' }) });
        ctx.nivel.recuerdos!.actualizar(0.05, ctx);
        const despues = voz.sonando;
        if (midiendo) Object.defineProperty(ctx.grabadora, 'midiendo', midiendo);
        else delete (ctx.grabadora as unknown as Record<string, unknown>).midiendo;
        return { antes, despues };
      });
      expect(cede).toEqual({ antes: true, despues: false });
      // Le golpeo: contesta.
      await page.evaluate(() => {
        window.__coro.anteVoz('voz');
        window.__coro.correr(0.3);
        window.__coro.oidos.length = 0;
      });
      expect(await page.evaluate(() => window.__coro.letrero())).toMatch(/^Golpear/);
      await golpear(page, 2);
      await page.evaluate(() => window.__coro.correr(4.5));
      expect(await tiene(page, bandera)).toBe(true);
      const def = await page.evaluate(() => window.__juego!.ctx.piso.mapa.recuerdos!.voz!);
      expect(await page.evaluate(() => window.__coro.oidos)).toContain(def.lee.contesta);
      expect(await page.evaluate(() => window.__coro.dichos)).toContain(def.dice.contesta);
      // Y ya: ni letrero, ni otra respuesta.
      expect(await page.evaluate(() => window.__coro.letrero())).toBeNull();
      const otra = await page.evaluate((contesta) => {
        window.__coro.oidos.length = 0;
        return contesta;
      }, def.lee.contesta);
      await golpear(page, 2);
      await page.evaluate(() => window.__coro.correr(4));
      expect(await page.evaluate(() => window.__coro.oidos)).not.toContain(otra);
      // No toca la historia.
      expect(await page.evaluate(() => window.__juego!.ctx.progreso.exportar().banderas.filter((b) => b.startsWith('coro:')))).toEqual([bandera]);
    });
  }

  test('lo contestado cruza de piso, y sobrevive a recargar la página y continuar', async () => {
    await cargar(page, 'piso4', ['coro:rosalba']);
    // Bajo de verdad: el viaje guarda al llegar.
    await page.evaluate(() => {
      const J = window.__juego as unknown as { bucle: { iniciar(): void }; ctx: NonNullable<Window['__juego']>['ctx']; viajeEscalera: { cambiarDePiso(h: string, l: string, c: unknown): void } };
      J.bucle.iniciar();
      J.viajeEscalera.cambiarDePiso('piso3', 'escalera', J.ctx);
    });
    await page.waitForFunction(() => window.__juego!.ctx.piso.id === 'piso3' && window.__juego!.estado === 'jugando', null, { timeout: 60_000 });
    const guardada = await page.evaluate(() => {
      const clave = Object.keys(localStorage).find((k) => k.endsWith(':partida') || k.endsWith('partida'))!;
      return JSON.parse(localStorage.getItem(clave)!) as { version: number; piso: string; progreso: { banderas: string[] }; otrosPisos: Record<string, { banderas: string[] }> };
    });
    expect(guardada.piso).toBe('piso3');
    expect(guardada.version, 'sin versión nueva').toBe(8);
    expect(guardada.otrosPisos.piso4.banderas).toContain('coro:rosalba');
    expect(guardada.progreso.banderas).not.toContain('coro:rosalba');
    await page.reload();
    await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
    await page.keyboard.press('Space');
    await page.locator('.menu').getByRole('button', { name: 'Continuar', exact: true }).click();
    await page.waitForFunction(() => window.__juego?.estado === 'jugando', null, { timeout: 60_000 });
    const sigue = await page.evaluate(() => {
      const p = window.__juego!.ctx.progreso;
      return { piso: window.__juego!.ctx.piso.id, aqui: p.tiene('coro:rosalba'), alguna: p.pasoAlgunaVez('coro:rosalba'), otra: p.pasoAlgunaVez('coro:hernando') };
    });
    expect(sigue).toEqual({ piso: 'piso3', aqui: false, alguna: true, otra: false });
  });

  test('el tubo: solo los que alguien contestó; morir a la mitad deja repetirlo; con uno solo también termina', async () => {
    const arriba = { piso4: { banderas: ['coro:rosalba'], documentos: [] }, piso2: { banderas: ['coro:hernando'], documentos: [] } };
    await cargar(page, 'piso1', ['coro:aurelio'], arriba);
    const subir = () =>
      page.evaluate(() => {
        window.__coro.anteVoz('tubo');
        window.__coro.oidos.length = window.__coro.dichos.length = 0;
        const { ctx } = window.__juego!;
        const { tubo } = ctx.piso.mapa.recuerdos!;
        const espero = window.__coro.correr(40, () => window.__coro.dichos.includes(tubo!.dice.espera));
        return { espero, oidos: window.__coro.oidos.filter((o) => o.includes('tubo')), letrero: window.__coro.letrero() };
      });
    const tres = await subir();
    expect(tres.espero).toBe(true);
    expect(tres.oidos).toEqual(['por el tubo, desde el cuarto piso: tres golpes, pasito', 'por el tubo, desde el segundo: un puño, sin parar', 'el tubo, aquí mismo: dos, y dos']);
    expect(tres.letrero).toBe('Golpear el tubo');
    // Ella aparece antes de que yo conteste: se callan, y no queda nada hecho.
    const corte = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      window.__coro.quieta = false;
      ctx.entidad.manifestar(12 * 1.3, 7 * 1.3, ctx);
      ctx.entidad.cambiarEstado('retirada', ctx);
      window.__coro.correr(1);
      const tubo = ctx.nivel.recuerdos!.todos.find((r) => r.id === 'tubo')!;
      const r = { sonando: tubo.sonando, letrero: window.__coro.letrero(), hecho: ctx.progreso.tiene('coro:todos') };
      window.__coro.quieta = true;
      return r;
    });
    expect(corte).toEqual({ sonando: false, letrero: null, hecho: false });
    // Muero: como al recargar desde el punto de control. Se repite entero, y esta vez contesto.
    await cargar(page, 'piso1', ['coro:aurelio'], arriba);
    expect((await subir()).espero).toBe(true);
    await golpear(page, 1);
    const todos = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const { tubo } = ctx.piso.mapa.recuerdos!;
      window.__coro.sonidos.length = 0;
      window.__coro.correr(12, () => window.__coro.dichos.includes(tubo!.dice.fin));
      return { hecho: ctx.progreso.tiene('coro:todos'), oyo: window.__coro.oidos.includes(tubo!.lee.todas), sonidos: [...new Set(window.__coro.sonidos)].filter((s) => /toque_muro|puno_muro|llave_tubo/.test(s)).sort(), callado: ctx.director.ritmo.callado };
    });
    expect(todos).toEqual({ hecho: true, oyo: true, sonidos: ['llave_tubo', 'puno_muro', 'toque_muro'], callado: true });
    // Quien no contestó a nadie arriba también lo termina.
    await cargar(page, 'piso1', ['coro:aurelio']);
    const uno = await subir();
    expect(uno.oidos).toEqual(['el tubo, aquí mismo: dos, y dos']);
    await golpear(page, 1);
    const solo = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      window.__coro.correr(8);
      return [ctx.progreso.tiene('coro:todos'), window.__coro.oidos.includes(ctx.piso.mapa.recuerdos!.tubo!.lee.una)];
    });
    expect(solo).toEqual([true, true]);
  });

  test('CX-37: le contesto ya abajo, en la misma partida, y bajan los que son; también a mitad de las cerraduras', async () => {
    const abrir = () =>
      page.evaluate(() => {
        const { ctx } = window.__juego!;
        const puerta = ctx.nivel.salidas[0];
        const p = puerta.objeto.position;
        ctx.jugador.teletransportar(p.x / 1.3, p.z / 1.3 - 0.7, 180);
        window.__coro.oidos.length = window.__coro.dichos.length = 0;
        const antes = puerta.cerradurasAbiertas;
        puerta.interactuar(ctx);
        window.__coro.correr(5, () => puerta.cerradurasAbiertas > antes);
        window.__coro.correr(7);
        return window.__coro.oidos.filter((o) => o.startsWith('en la '));
      });
    /** De verdad: le golpeo a don Aurelio en su muro y después les contesto a todos por el tubo. */
    const contestar = async () => {
      await page.evaluate(() => {
        const { ctx } = window.__juego!;
        window.__coro.anteVoz('voz');
        ctx.nivel.recuerdos!.apurar('voz', ctx);
        window.__coro.correr(6, () => window.__coro.oidos.includes(ctx.piso.mapa.recuerdos!.voz!.lee.suena));
        window.__coro.correr(1.5);
      });
      await golpear(page, 2);
      await page.evaluate(() => window.__coro.correr(5));
      expect(await tiene(page, 'coro:aurelio')).toBe(true);
      await page.evaluate(() => {
        const { ctx } = window.__juego!;
        window.__coro.anteVoz('tubo');
        window.__coro.correr(45, () => window.__coro.dichos.includes(ctx.piso.mapa.recuerdos!.tubo!.dice.espera));
      });
      await golpear(page, 1);
      await page.evaluate(() => window.__coro.correr(10));
      expect(await tiene(page, 'coro:todos')).toBe(true);
    };
    const [ROSALBA, ANDRES, HERNANDO, AURELIO] = ['en la escalera, muy arriba: tres golpes, pasito', 'en la escalera, en el tercero: dos golpes, y otro', 'en la escalera, un piso arriba: un puño contra el muro', 'en la portería: la llave contra el tubo'];
    const LLAVE = ['objeto:llaves_aurelio'];
    // Solo Aurelio, contestado aquí mismo.
    await cargar(page, 'piso1', LLAVE, {}, ['llaves_aurelio']);
    await contestar();
    expect([await abrir(), await abrir(), await abrir()]).toEqual([[AURELIO], [], []]);
    // Las cuatro, y a Aurelio después de haber quitado ya la cadena: con la última bajan los que faltan, y lo dicen.
    const arriba = { piso4: { banderas: ['coro:rosalba'], documentos: [] }, piso3: { banderas: ['coro:andres'], documentos: [] }, piso2: { banderas: ['coro:hernando'], documentos: [] } };
    await cargar(page, 'piso1', LLAVE, arriba, ['llaves_aurelio']);
    expect(await abrir(), 'sin haberles contestado a todos, nadie baja').toEqual([]);
    await contestar();
    expect(await abrir()).toEqual([ROSALBA]);
    // Muero y cargo aquí: Rosalba ya bajó, la cadena no hizo bajar a nadie, y siguen por donde iban.
    const guardada = await page.evaluate(() => window.__juego!.ctx.progreso.exportar().banderas);
    await page.evaluate(
      ([banderas, otros]) => {
        const J = window.__juego as unknown as { cargarDesdePunto(p: unknown): void };
        J.cargarDesdePunto({
          piso: 'piso1', dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas, inventario: ['llaves_aurelio'], documentos: [] },
          otrosPisos: otros, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
        });
      },
      [guardada, arriba] as const,
    );
    await page.waitForFunction(() => window.__juego!.estado === 'jugando' && window.__juego!.ctx.nivel.salidas[0].cerradurasAbiertas === 2);
    const alCargar = await page.evaluate(() => {
      window.__coro.oidos.length = 0;
      window.__coro.correr(5);
      return window.__coro.oidos.filter((o) => o.startsWith('en la '));
    });
    expect(alCargar).toEqual([]);
    expect(await abrir()).toEqual([ANDRES, HERNANDO, AURELIO]);
    expect(await page.evaluate(() => window.__coro.dichos)).toContain('Ya pueden salir.');
    expect(await page.evaluate(() => window.__juego!.ctx.nivel.salidas[0].pasable)).toBe(true);
    // A nadie: la puerta se abre igual, en silencio.
    await cargar(page, 'piso1', LLAVE, {}, ['llaves_aurelio']);
    expect([await abrir(), await abrir(), await abrir()]).toEqual([[], [], []]);
    expect(await tiene(page, 'puerta:abierta')).toBe(true);
  });

  test('bajan con cada cerradura, no mientras ella caza; la puerta y el final siguen igual', async () => {
    const arriba = { piso4: { banderas: ['coro:rosalba'], documentos: [] }, piso3: { banderas: ['coro:andres'], documentos: [] }, piso2: { banderas: ['coro:hernando'], documentos: [] } };
    await cargar(page, 'piso1', ['coro:aurelio', 'coro:todos', 'objeto:llaves_aurelio'], arriba, ['llaves_aurelio']);
    const abrirUna = () =>
      page.evaluate(() => {
        const { ctx } = window.__juego!;
        const puerta = ctx.nivel.salidas[0];
        const p = puerta.objeto.position;
        ctx.jugador.teletransportar(p.x / 1.3, p.z / 1.3 - 0.7, 180);
        window.__coro.oidos.length = window.__coro.dichos.length = 0;
        const antes = puerta.cerradurasAbiertas;
        puerta.interactuar(ctx);
        window.__coro.correr(5, () => puerta.cerradurasAbiertas > antes);
        window.__coro.correr(6);
        return { abiertas: puerta.cerradurasAbiertas, oidos: window.__coro.oidos.filter((o) => o.startsWith('en la ')) };
      });
    expect(await abrirUna()).toEqual({ abiertas: 1, oidos: ['en la escalera, muy arriba: tres golpes, pasito'] });
    // Con ella cazando, nadie más suena.
    const caza = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const J = window.__juego as unknown as { atrapado(): void };
      const atrapado = J.atrapado;
      J.atrapado = () => {};
      window.__coro.quieta = false;
      window.__coro.oidos.length = 0;
      ctx.progreso.marcar('cerradura:2');
      ctx.entidad.manifestar(6 * 1.3, 10.5 * 1.3, ctx);
      ctx.entidad.cazar('cerradura', ctx);
      window.__coro.correr(3.5, () => {
        ctx.entidad.memoria.registrarRuido(ctx.jugador.posicion.x, ctx.jugador.posicion.z, 0.6, ctx.programador.ahora, { x: 0, z: 0, intensidad: 0.6, origen: 'jugador', causa: 'paso' });
        return false;
      });
      const durante = window.__coro.oidos.filter((o) => o.startsWith('en la '));
      window.__coro.quieta = true;
      window.__coro.correr(4);
      J.atrapado = atrapado;
      return { durante, despues: window.__coro.oidos.filter((o) => o.startsWith('en la ')) };
    });
    expect(caza).toEqual({ durante: [], despues: ['en la escalera, en el tercero: dos golpes, y otro'] });
    // Cargar no los repite: siguen por donde iban.
    await cargar(page, 'piso1', ['coro:aurelio', 'coro:todos', 'objeto:llaves_aurelio', 'cerradura:1', 'cerradura:2'], arriba, ['llaves_aurelio']);
    expect(await page.evaluate(() => (window.__coro.correr(5), window.__coro.oidos.filter((o) => o.startsWith('en la '))))).toEqual([]);
    const fin = await abrirUna();
    expect(fin.abiertas).toBe(3);
    expect(fin.oidos).toEqual(['en la escalera, un piso arriba: un puño contra el muro', 'en la portería: la llave contra el tubo']);
    expect(await page.evaluate(() => window.__coro.dichos)).toContain('Ya pueden salir.');
    expect(await tiene(page, 'puerta:abierta')).toBe(true);
    // La salida se abre del todo, como siempre.
    expect(await page.evaluate(() => window.__juego!.ctx.nivel.salidas[0].pasable)).toBe(true);
  });

  test('en el cuarto de Andrés, sus golpes no le quitan la voz a la mamá: primero él, después ella, una vez', async () => {
    for (const responder of [false, true]) {
      await cargar(page, 'piso3', ['leyo:libreta_302']);
      const r = await page.evaluate((responder) => {
        const { ctx } = window.__juego!;
        const { dichos, oidos } = window.__coro;
        ctx.jugador.teletransportar(10.5, 17.6, 0);
        const mama = () => dichos.filter((s) => s.includes('derechito')).length;
        const golpeo = window.__coro.correr(8, () => oidos.some((s) => s.startsWith('dos golpes muy abajo')));
        const antes = mama();
        if (responder) {
          const voz = ctx.nivel.recuerdos!.todos.find((x) => x.id === 'voz')!;
          const d = ctx.piso.mapa.recuerdos!.voz!;
          voz.alGolpear!({ x: d.x * 1.3, y: d.altura, z: d.y * 1.3, material: 'muro', cuando: ctx.programador.ahora }, ctx);
        }
        const t0 = window.__coro.t();
        // Si le contesté, después viene el silencio de siempre: hasta 45 s.
        const hablo = window.__coro.correr(responder ? 60 : 12, () => mama() > 0);
        const tardo = window.__coro.t() - t0;
        const pienso = dichos.findIndex((s) => s === (responder ? d2().contesta : d2().oye));
        const orden = pienso >= 0 && pienso < dichos.findIndex((s) => s.includes('derechito'));
        window.__coro.correr(20);
        return { golpeo, antes, hablo, orden, veces: mama(), tardo: +tardo.toFixed(1) };
        function d2() {
          return ctx.piso.mapa.recuerdos!.voz!.dice as { oye: string; contesta: string };
        }
      }, responder);
      expect({ ...r, tardo: 0 }, `${responder ? 'contestándole' : 'sin contestarle'}: ${JSON.stringify(r)}`).toEqual({ golpeo: true, antes: 0, hablo: true, orden: true, veces: 1, tardo: 0 });
    }
  });

  test('un muro cualquiera casi nunca contesta; cuando lo hace, un golpe, desde donde ella está', async () => {
    await cargar(page, 'piso4');
    const r = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const e = ctx.entidad;
      const contesta = ctx.nivel.recuerdos!.todos.find((x) => x.id === 'contesta')!;
      const fuentes: Array<{ x: number; z: number }> = [];
      const audio = ctx.audio as unknown as { reproducir(id: string, o?: { posicion?: { x: number; z: number } }): unknown };
      const reproducir = audio.reproducir;
      audio.reproducir = (id, o) => {
        if (id === 'puno_muro' && o?.posicion) fuentes.push({ x: o.posicion.x - e.posicion.x, z: o.posicion.z - e.posicion.z });
        return reproducir(id, o);
      };
      const dos = () => {
        for (let i = 0; i < 2; i++) {
          contesta.alGolpear!({ x: 0, y: 1, z: 0, material: 'muro', cuando: ctx.programador.ahora }, ctx);
          window.__coro.correr(0.4);
        }
      };
      window.__coro.frente('+z', 9.4, 5, 1.4, 0.7);
      e.posicion.set(14.5 * 1.3, 0, 6.5 * 1.3);
      // Un golpe suelto no es una llamada.
      contesta.apurar(ctx);
      contesta.alGolpear!({ x: 0, y: 1, z: 0, material: 'muro', cuando: ctx.programador.ahora }, ctx);
      window.__coro.correr(10);
      const suelto = fuentes.length;
      // Contesta si está a la distancia de la regla (2,5 a 16 m), y si no, no. La sostengo ahí: suelta, camina por las paredes
      // y a veces quedaba encima de mí, así que antes la prueba dependía de la suerte.
      const intentos: Array<{ d: number; contesto: boolean }> = [];
      const j = ctx.jugador.posicion;
      for (const d of [7, 3, 15, 5, 1.5, 12, 4, 18, 9, 3, 15, 1, 6, 20]) {
        ctx.director.ritmo.soltar();
        contesta.apurar(ctx);
        dos();
        const antes = fuentes.length;
        const sostener = () => void e.posicion.set(j.x + d, 0, j.z);
        sostener();
        window.__coro.correr(10, () => (sostener(), false));
        intentos.push({ d, contesto: fuentes.length > antes });
      }
      audio.reproducir = reproducir;
      return { suelto, intentos, lejos: Math.max(...fuentes.map((f) => Math.hypot(f.x, f.z))) };
    });
    expect(r.suelto).toBe(0);
    for (const { d, contesto } of r.intentos) expect(contesto, `apurado, a ${d} m`).toBe(d > 2.5 && d < 16);
    expect(r.lejos, 'sale exactamente de donde está').toBeLessThan(0.2);
  });
});
