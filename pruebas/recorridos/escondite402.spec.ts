// El PROTOTIPO del escondite (E1): debajo de la mesa cubierta del 402, en el juego real. Lo que vigilo:
// 1) entrar y salir, muchas veces y por los lados libres, sin atravesar nada y sin que quede nada cambiado;
// 2) que NO sea un seguro: ella me oye, me siente y me alcanza ahí con sus reglas; entrar no cancela una caza;
// 3) que contener el aire siga siendo la forma de pasar el encuentro, y que la tela tape algo, no todo;
// 4) que morir, pausar, cargar y cambiar de punto me dejen afuera y limpio; que no se pueda usar en escenas protegidas;
// 5) que se pueda con los dedos, y que lo que se oye también se lea.
// (Que no exista en la versión publicada se comprueba en `dist`: aquí siempre es desarrollo.)
import { expect, test, type Browser, type BrowserContextOptions, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

interface EsconditeVisto {
  id: string;
  fase: 'fuera' | 'entrando' | 'dentro' | 'saliendo';
  activo: boolean;
  tapado: number;
  descansoHasta: number;
  caja: { minX: number; maxX: number; minZ: number; maxZ: number };
  enfocable(ctx: unknown): boolean;
}

declare global {
  interface Window {
    __esc: {
      e: EsconditeVisto;
      /** Me paro junto a la mesa (en metros desde su centro), mirándola. */
      junto(dx: number, dz: number): Promise<void>;
      fase(f: EsconditeVisto['fase'], segundos?: number): Promise<boolean>;
      entrar(dx?: number, dz?: number): Promise<boolean>;
      /** La pongo a ella de pie en un punto, con cuerpo. */
      ella(x: number, z: number): void;
      quieta(si: boolean): void;
    };
  }
}

/** Todo lo que cambia al meterme: afuera tiene que ser siempre lo mismo. */
const LIMPIO = { fase: 'fuera', refugio: false, sabana: true, interior: false, roce: false, cubierta: false, cercania: 1, adaptacion: 1, giroModelo: 0 };

async function abrir(browser: Browser, baseURL: string | undefined, errores: string[], opciones: BrowserContextOptions = {}): Promise<Page> {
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
  await page.evaluate(() => {
    const { ctx } = window.__juego!;
    const P = window.__piloto!;
    const e = ctx.nivel.interactuables.find((i) => i.id === 'escondite402') as unknown as EsconditeVisto;
    // Viene apagado (CX-42): lo prendo como la casilla de F8. Que apagado no se pueda usar lo mira correccionesM30.
    (e.constructor as unknown as { habilitado: boolean }).habilitado = true;
    // Aquí se llega con la llave del 402: la abro como el juego. Con ella puesta, la criatura no entra (zonasCerradas.spec.ts).
    ctx.nivel.puertas.find((p) => p.id === 'p402')!.desbloquear();
    ctx.progreso.marcarSilencioso('abierta:p402');
    const cx = (e.caja.minX + e.caja.maxX) / 2;
    const cz = (e.caja.minZ + e.caja.maxZ) / 2;
    let quieta = true;
    window.setInterval(() => {
      ctx.director.bloquear(5);
      ctx.entidad.puedeManifestarse = false;
      if (quieta && ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
    }, 100);
    window.__esc = {
      e,
      async junto(dx, dz) {
        ctx.jugador.teletransportar((cx + dx) / 1.3, (cz + dz) / 1.3, 0);
        e.descansoHasta = 0;
        // Primero termino de ponerme de pie (vengo de salir agachado); después miro.
        await P.esperarJuego(0.5);
        P.mirarA(cx, 0.5, cz);
        await P.esperarJuego(0.1);
      },
      async fase(f, segundos = 4) {
        const fin = ctx.programador.ahora + segundos;
        while (e.fase !== f && ctx.programador.ahora < fin && window.__juego!.estado === 'jugando') await P.esperarReal(15);
        return e.fase === f;
      },
      async entrar(dx = 0, dz = -1.1) {
        await window.__esc.junto(dx, dz);
        await P.pulsar('KeyE');
        return window.__esc.fase('dentro');
      },
      ella(x, z) {
        quieta = false;
        if (ctx.entidad.fisica) ctx.entidad.desvanecer();
        ctx.entidad.manifestar(x, z, ctx);
      },
      quieta: (si) => void (quieta = si),
    };
  });
  return page;
}

const estado = (page: Page) =>
  page.evaluate(() => {
    const { ctx } = window.__juego!;
    const e = window.__esc.e as unknown as { fase: string; forma: { sabana: { visible: boolean }; tela: { interior: { visible: boolean }; roce: { visible: boolean; parent: unknown } } } };
    return {
      fase: e.fase,
      refugio: ctx.jugador.refugio !== null,
      sabana: e.forma.sabana.visible,
      interior: e.forma.tela.interior.visible,
      roce: e.forma.tela.roce.visible || e.forma.tela.roce.parent !== null,
      // (El filtro se abre despacio y se quita solo: eso lo mira audioM22.)
      cubierta: (ctx.audio as unknown as { cubierto: boolean }).cubierto,
      cercania: ctx.jugador.respiracion.cercania,
      adaptacion: ctx.renderizador.adaptacion,
      giroModelo: ctx.entidad.modelo.raiz.rotation.x,
    };
  });

test.describe('Escondite del 402 (prototipo E1)', () => {
  // Cada una abre su partida: pueden ir a la vez.
  test.describe.configure({ mode: 'parallel' });
  let page: Page;
  let errores: string[];

  test.beforeEach(() => {
    errores = [];
  });

  test.afterEach(async () => {
    await page.context().close();
    expect(errores, 'errores de consola').toEqual([]);
  });

  test('entro y salgo muchas veces, sin atravesar nada y sin que quede nada cambiado', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    expect(await estado(page)).toEqual(LIMPIO);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const { e, entrar, fase } = window.__esc;
      const { jugador, camara } = ctx;
      const radio = 0.28;
      const ruidos: Array<{ i: number; causa: string }> = [];
      ctx.bus.on('ruido', (n) => {
        if (n.origen === 'jugador' && n.causa !== 'respiracion') ruidos.push({ i: n.intensidad, causa: n.causa });
      });
      // En todos los fotogramas: la cámara a una altura posible, y mi cuerpo nunca dentro de un muro o de otro mueble.
      const raros: string[] = [];
      let vigilando = true;
      const vigilar = () => {
        const p = jugador.posicion;
        if (jugador.refugio) {
          if (camara.position.y < 0.3 || camara.position.y > 1.7) raros.push(`cámara a ${camara.position.y.toFixed(2)}`);
          for (const c of ctx.nivel.cajasCercanas(p.x, p.z)) {
            if (c.minX === e.caja.minX && c.minZ === e.caja.minZ) continue;
            const d = Math.hypot(Math.max(c.minX - p.x, 0, p.x - c.maxX), Math.max(c.minZ - p.z, 0, p.z - c.maxZ));
            if (d < radio - 0.01) raros.push(`${e.fase}: dentro de otra cosa (${d.toFixed(2)})`);
          }
        }
        if (vigilando) requestAnimationFrame(vigilar);
      };
      vigilar();
      const lados: Record<string, [number, number]> = { norte: [0.1, -1.1], sur: [-0.1, 1.05], oeste: [-1.25, 0], este: [1.25, 0] };
      const vueltas = [];
      for (const [nombre, [dx, dz]] of [...Object.entries(lados), ...Object.entries(lados)]) {
        ctx.linterna.encendida = true;
        await window.__esc.junto(dx, dz);
        if (!e.enfocable(ctx)) {
          vueltas.push({ nombre, sePuede: false });
          continue;
        }
        ruidos.length = 0;
        const adentro = await entrar(dx, dz);
        const sinLuz = !ctx.linterna.encendida;
        // Adentro no camino, no corro, no me paro, y la mirada tiene tope.
        const antes = { x: jugador.posicion.x, z: jugador.posicion.z };
        for (const k of ['KeyW', 'ShiftLeft']) P.sostener(k);
        await P.pulsar('KeyC');
        jugador.yaw += 3;
        jugador.pitch = 1.4;
        await P.esperarJuego(0.4);
        for (const k of ['KeyW', 'ShiftLeft']) P.soltar(k);
        const quieto = jugador.posicion.x === antes.x && jugador.posicion.z === antes.z;
        const pitch = jugador.pitch;
        await P.pulsar('KeyE');
        const afuera = await fase('fuera');
        const p = jugador.posicion;
        const d = Math.hypot(Math.max(e.caja.minX - p.x, 0, p.x - e.caja.maxX), Math.max(e.caja.minZ - p.z, 0, p.z - e.caja.maxZ));
        // Recién salido no puedo volver a entrar enseguida.
        const otraVez = e.enfocable(ctx);
        vueltas.push({ nombre, sePuede: true, adentro, sinLuz, quieto, tope: pitch < 0.5, afuera, libre: d >= radio - 0.01 && d < 0.6, otraVez, ruidos: ruidos.filter((n) => n.causa === 'otro').map((n) => n.i), fuertes: ruidos.filter((n) => n.i > 0.2).length });
      }
      vigilando = false;
      return { vueltas, raros: [...new Set(raros)] };
    });
    expect(r.raros).toEqual([]);
    const usados = r.vueltas.filter((v) => v.sePuede);
    // Al menos por el lado de la sala y otro más; las dos rondas dicen lo mismo.
    expect(new Set(usados.map((v) => v.nombre)).size, JSON.stringify(r.vueltas)).toBeGreaterThanOrEqual(2);
    expect(usados.some((v) => v.nombre === 'norte')).toBe(true);
    for (const v of usados) expect(v).toEqual({ nombre: v.nombre, sePuede: true, adentro: true, sinLuz: true, quieto: true, tope: true, afuera: true, libre: true, otraVez: false, ruidos: [0.1, 0.1], fuertes: 0 });
    expect(await estado(page)).toEqual(LIMPIO);
  });

  test('no es un seguro: con el aire contenido ella se va; respirando con miedo, me caza y me alcanza ahí', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const { ctx } = J;
      const P = window.__piloto!;
      const { e, entrar, ella } = window.__esc;
      const { entidad, jugador } = ctx;
      const encuentros: string[] = [];
      ctx.bus.on('encuentro', (x) => encuentros.push(x.estado));
      const venir = () => {
        const { x, z } = jugador.posicion;
        ella(x, z - 2.4);
        entidad.memoria.registrarRuido(x, z, 0.4, ctx.programador.ahora, null);
        entidad.cambiarEstado('investigando', ctx);
      };
      // La tela tapa algo: el mismo ruido le llega más débil, pero le llega.
      const adentro = await entrar();
      const { x, z } = jugador.posicion;
      const oido = (origen: 'jugador' | 'entorno') => entidad.percepcion.percibir({ x, z, intensidad: 0.2, origen, causa: 'otro' }, x, z - 2, false, ctx);
      const tapa = oido('jugador') / oido('entorno');
      // 1) Contengo el aire: escucha y se va.
      P.sostener('KeyQ');
      await P.esperarJuego(0.3);
      venir();
      const limite = ctx.programador.ahora + 7;
      while (!encuentros.includes('superado') && !encuentros.includes('fallido') && ctx.programador.ahora < limite) await P.esperarReal(20);
      const conAire = [...encuentros];
      const trasAire = entidad.estado;
      P.soltar('KeyQ');
      window.__esc.quieta(true);
      await P.esperarJuego(5);
      // 2) Respiro con miedo: me oye, y estar ahí abajo no me salva.
      encuentros.length = 0;
      jugador.estres = 1;
      venir();
      const inicio = ctx.programador.ahora;
      let cazo = false;
      while (J.estado === 'jugando' && ctx.programador.ahora < inicio + 20) {
        jugador.estres = 1;
        cazo ||= entidad.estado === 'cazando';
        await P.esperarReal(20);
      }
      return { adentro, fase: e.fase, tapa, conAire, trasAire, conMiedo: [...encuentros], cazo, estado: J.estado, motivo: entidad.motivoCaza };
    });
    expect(r.tapa).toBeCloseTo(0.55, 5);
    expect(r).toMatchObject({ adentro: true, conAire: ['inicio', 'superado'], trasAire: 'retirada', conMiedo: ['inicio', 'fallido'], cazo: true, estado: 'muerte', motivo: 'respiracion' });
    // La pantalla de muerte, y al reintentar no queda nada del escondite.
    await page.waitForFunction(() => window.__juego?.estado === 'muerte' && [...document.querySelectorAll('button')].some((b) => b.offsetParent !== null), null, { timeout: 15_000 });
    await page.evaluate(() => window.__esc.quieta(true));
    await page.getByRole('button', { name: /Reintentar|Intentar|Continuar/ }).first().click();
    await page.waitForFunction(() => window.__juego?.estado === 'jugando');
    await page.waitForTimeout(300);
    expect(await estado(page)).toEqual(LIMPIO);
  });

  test('entrar no cancela una caza, y salir a su lado me delata', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const { ctx } = J;
      const P = window.__piloto!;
      const { e, entrar, ella, junto, fase } = window.__esc;
      const { entidad, jugador } = ctx;
      // 1) Salir con ella a menos de dos metros, escuchando: moverme me delata.
      await entrar();
      const { x, z } = jugador.posicion;
      P.sostener('KeyQ');
      await P.esperarJuego(0.3);
      ella(x, z - 1.7);
      entidad.memoria.registrarRuido(x, z, 0.4, ctx.programador.ahora, null);
      entidad.cambiarEstado('investigando', ctx);
      await P.esperarJuego(0.5);
      const escuchaba = entidad.enEncuentro;
      await P.pulsar('KeyE');
      let motivo = '';
      const fin = ctx.programador.ahora + 3;
      while (ctx.programador.ahora < fin && J.estado === 'jugando' && !motivo) {
        if (entidad.estado === 'cazando') motivo = entidad.motivoCaza;
        await P.esperarReal(15);
      }
      P.soltar('KeyQ');
      window.__esc.quieta(true);
      await fase('fuera');
      // 2) Ya me está cazando: me meto igual, pero sigue cazando y me alcanza.
      await P.esperarJuego(0.5);
      await junto(0, -1.1);
      ella(jugador.posicion.x - 3.2, jugador.posicion.z - 0.9);
      entidad.cazar('paso', ctx);
      await P.pulsar('KeyE');
      const vistos = new Set<string>();
      const inicio = ctx.programador.ahora;
      let llegoAEntrar = false;
      while (J.estado === 'jugando' && ctx.programador.ahora < inicio + 15) {
        vistos.add(String(entidad.estado));
        llegoAEntrar ||= e.fase === 'dentro';
        await P.esperarReal(15);
      }
      return { escuchaba, motivo, vistos: [...vistos], llegoAEntrar, estado: J.estado, tardo: ctx.programador.ahora - inicio };
    });
    expect(r).toMatchObject({ escuchaba: true, motivo: 'presencia', vistos: ['cazando'], estado: 'muerte' });
    expect(r.tardo).toBeLessThan(8);
  });

  test('si ella tapa la salida lo dice, sale por otro lado o espera; nunca encierra', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const { e, entrar, ella, fase } = window.__esc;
      const { entidad, jugador } = ctx;
      const dichos: string[] = [];
      ctx.bus.on('subtitulo', (s) => dichos.push(s.texto));
      await entrar();
      const { x, z } = jugador.posicion;
      // Ella, clavada donde salgo mirando de frente: elijo otro lado.
      ella(x, z - 0.95);
      const maquina = entidad.maquina as unknown as { actualizar?: unknown };
      maquina.actualizar = () => undefined;
      await P.pulsar('KeyE');
      const porOtroLado = await fase('fuera', 3);
      const lejos = Math.hypot(jugador.posicion.x - x, jugador.posicion.z - (z - 0.95));
      // Todas tapadas (ninguna salida cómoda): lo dice, espera y al final sale igual.
      entidad.desvanecer();
      await entrar();
      ella(x, z - 0.95);
      const interno = e as unknown as { mejorSalida?: (yaw: number, c: unknown, igual: boolean) => unknown };
      const original = interno.mejorSalida!.bind(e);
      interno.mejorSalida = (yaw, c, igual) => (igual ? original(yaw, c, true) : null);
      dichos.length = 0;
      await P.pulsar('KeyE');
      await P.esperarJuego(0.4);
      const esperando = e.fase;
      const salio = await fase('fuera', 5);
      delete interno.mejorSalida;
      delete maquina.actualizar;
      return { porOtroLado, lejos, esperando, avisos: dichos.filter((d) => d.includes('No puedes salir')).length, salio };
    });
    expect(r).toMatchObject({ porOtroLado: true, esperando: 'dentro', avisos: 1, salio: true });
    expect(r.lejos).toBeGreaterThan(0.74);
  });

  test('pausar, minimizar, cargar y las escenas protegidas', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    // Pausa adentro: todo quieto, y al volver sigo adentro y puedo salir.
    expect(await page.evaluate(() => window.__esc.entrar())).toBe(true);
    const guardado = await page.evaluate(() => JSON.stringify({ ...localStorage }));
    expect(guardado).not.toContain('escondite');
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(() => window.__juego?.estado === 'pausa');
    const enPausa = await page.evaluate(async () => {
      const y = window.__juego!.ctx.camara.position.y;
      await window.__piloto!.esperarReal(400);
      return { quieta: window.__juego!.ctx.camara.position.y === y, fase: window.__esc.e.fase };
    });
    expect(enPausa).toEqual({ quieta: true, fase: 'dentro' });
    await page.evaluate(() => {
      delete (document as unknown as { hidden?: unknown }).hidden;
      delete (document as unknown as { visibilityState?: unknown }).visibilityState;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.getByRole('button', { name: 'Continuar', exact: true }).or(page.getByRole('button', { name: 'Reanudar', exact: true })).click();
    await page.waitForFunction(() => window.__juego?.estado === 'jugando');
    const sigue = await page.evaluate(async () => {
      const dentro = window.__esc.e.fase;
      await window.__piloto!.pulsar('KeyE');
      return { dentro, salio: await window.__esc.fase('fuera') };
    });
    expect(sigue).toEqual({ dentro: 'dentro', salio: true });
    // En mitad de cada parte me llevan a otro lado (cargar, un final, un cambio de piso): afuera y limpio.
    for (const fase of ['entrando', 'dentro', 'saliendo'] as const) {
      await page.evaluate(async (f) => {
        const { junto, fase: esperar } = window.__esc;
        await junto(0, -1.1);
        await window.__piloto!.pulsar('KeyE');
        if (f === 'saliendo') {
          await esperar('dentro');
          await window.__piloto!.pulsar('KeyE');
        }
        await esperar(f);
        window.__juego!.ctx.jugador.teletransportar(14.5, 10.4, 0);
        await window.__piloto!.esperarJuego(0.2);
      }, fase);
      expect(await estado(page), `soltado ${fase}`).toEqual(LIMPIO);
    }
    // Escenas protegidas: midiendo, durante el apagón, y desde que se mide el 402.
    const protegidas = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const { e, junto } = window.__esc;
      await junto(0, -1.1);
      const se = () => e.activo && e.enfocable(ctx);
      const normal = se();
      Object.defineProperty(ctx.grabadora, 'midiendo', { value: true, configurable: true });
      const midiendo = se();
      delete (ctx.grabadora as unknown as { midiendo?: unknown }).midiendo;
      const tiene = ctx.progreso.tiene.bind(ctx.progreso);
      const falso = ctx.progreso as unknown as { tiene?: (b: string) => boolean };
      falso.tiene = (b) => b === 'tablero_activado' || tiene(b);
      const apagon = se();
      falso.tiene = (b) => b === 'tablero_activado' || b === 'apagon_pasillo' || tiene(b);
      const despues = se();
      delete falso.tiene;
      (e as unknown as { alBandera(b: string): void }).alBandera('medido:402');
      const encierro = se();
      (e as unknown as { restablecer(c: unknown): void }).restablecer(ctx);
      return { normal, midiendo, apagon, despues, encierro, otraPartida: se() };
    });
    expect(protegidas).toEqual({ normal: true, midiendo: false, apagon: false, despues: true, encierro: false, otraPartida: true });
  });

  test('con los dedos, sin vaivén y leyendo sus pasos', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores, { hasTouch: true, isMobile: true, viewport: { width: 915, height: 412 } });
    await page.evaluate(async () => {
      window.__juego!.ctx.ajustes.cambiar('movimientoCabeza', false);
      await window.__esc.junto(0, -1.1);
    });
    await page.getByRole('button', { name: 'Esconderte debajo de la mesa' }).tap();
    expect(await page.evaluate(() => window.__esc.fase('dentro'))).toBe(true);
    const salir = page.getByRole('button', { name: 'Salir de debajo' });
    await expect(salir).toBeVisible();
    // Miro con el dedo: la vista gira y se detiene en su tope.
    const cdp = await page.context().newCDPSession(page);
    const dedo = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 120 }] });
    const yaw = () => page.evaluate(() => window.__juego!.ctx.jugador.yaw);
    const antes = await yaw();
    await dedo('touchStart', 620);
    for (let i = 1; i <= 14; i++) await dedo('touchMove', 620 - i * 10);
    await page.waitForTimeout(200);
    await dedo('touchEnd', 0);
    const vaiven = await page.evaluate(async () => {
      const { camara } = window.__juego!.ctx;
      await window.__piloto!.esperarJuego(0.3);
      const y = camara.position.y;
      await window.__piloto!.esperarJuego(0.5);
      return Math.abs(camara.position.y - y);
    });
    const giro = { giro: Math.abs((await yaw()) - antes), vaiven };
    expect(giro.giro).toBeGreaterThan(0.2);
    expect(giro.giro).toBeLessThanOrEqual(1.11);
    expect(giro.vaiven).toBeLessThan(0.0005);
    // Sus pasos cerca se leen, con su dirección.
    const pasos = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const oidos: string[] = [];
      ctx.bus.on('sonido-relevante', (s) => oidos.push(s.descripcion));
      const { x, z } = ctx.jugador.posicion;
      window.__esc.ella(x - 3.6, z - 1.5);
      ctx.entidad.memoria.registrarRuido(x, z, 0.4, ctx.programador.ahora, null);
      ctx.entidad.cambiarEstado('investigando', ctx);
      await window.__piloto!.esperarJuego(2.4);
      window.__esc.quieta(true);
      await window.__piloto!.esperarJuego(0.3);
      return oidos.filter((o) => o.startsWith('pasos pesados')).length;
    });
    expect(pasos).toBeGreaterThanOrEqual(1);
    await salir.tap();
    expect(await page.evaluate(() => window.__esc.fase('fuera'))).toBe(true);
    expect(await estado(page)).toEqual(LIMPIO);
  });

  test('CX-22: lo que tapa la tela no está a la vista; lo que se ve por la abertura, sí', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const { entrar, fase, quieta } = window.__esc;
      const { puntoEnVista } = (await import(/* @vite-ignore */ '/src/director/Visibilidad.ts' as string)) as { puntoEnVista(c: unknown, x: number, y: number, z: number, m?: number): boolean };
      quieta(true);
      await entrar();
      const { x, z } = ctx.jugador.posicion;
      const mirar = (dx: number, y: number, dz: number) => puntoEnVista(ctx, x + dx, y, z + dz);
      // De frente y a ras de piso (sus pies) se ve; a los lados y arriba está la tela.
      const dentro = { pies: mirar(0, 0.05, -2.2), alLado: mirar(1.6, 1.2, -1.6), alOtro: mirar(-1.6, 1.2, -1.6) };
      await window.__piloto!.pulsar('KeyE');
      await fase('fuera');
      window.__piloto!.mirarA(x, 1.2, z - 2.4);
      await window.__piloto!.esperarJuego(0.3);
      const p = ctx.jugador.posicion;
      const afuera = puntoEnVista(ctx, p.x + 0.4, 1.2, p.z - 1.4);
      return { dentro, afuera };
    });
    expect(r).toEqual({ dentro: { pies: true, alLado: false, alOtro: false }, afuera: true });
  });

  test('CX-22: ella solo se siente mirada si de verdad asoma algo de su cuerpo por la tela', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const { entrar, e } = window.__esc;
      const { entidadVisibleParaJugador } = (await import(/* @vite-ignore */ '/src/director/Visibilidad.ts' as string)) as { entidadVisibleParaJugador(c: unknown): boolean };
      await entrar();
      const { x, z } = ctx.jugador.posicion;
      const j = ctx.jugador;
      // La verdad es la malla dibujada: cruzo sus triángulos, sin pasar por las cuentas del juego.
      const tela = (e as unknown as { forma: { tela: { a: number; b: number; caidasPorLado: Map<unknown, { visible: boolean; geometry: { index: { array: ArrayLike<number> }; attributes: { position: { array: ArrayLike<number> } } } }> } } }).forma.tela;
      const malla = [...tela.caidasPorLado.values()].find((m) => m.visible)!.geometry;
      const pos = malla.attributes.position.array;
      const ind = malla.index.array;
      const cx = (e.caja.minX + e.caja.maxX) / 2;
      const cz = (e.caja.minZ + e.caja.maxZ) / 2;
      const tapa = (px: number, py: number, pz: number): boolean => {
        const o = [ctx.camara.position.x - cx, ctx.camara.position.y, ctx.camara.position.z - cz];
        const d = [px - cx - o[0], py - o[1], pz - cz - o[2]];
        const cruz = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const punto = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        // Hacia arriba está la tabla.
        const techo = (0.71 - o[1]) / d[1];
        if (techo > 0 && techo < 1 && Math.abs(o[0] + d[0] * techo) < tela.a + 0.02 && Math.abs(o[2] + d[2] * techo) < tela.b + 0.02) return true;
        const v = (i: number) => [pos[ind[i] * 3], pos[ind[i] * 3 + 1], pos[ind[i] * 3 + 2]];
        for (let i = 0; i < ind.length; i += 3) {
          const a = v(i);
          const b = v(i + 1);
          const c = v(i + 2);
          const e1 = b.map((n, k) => n - a[k]);
          const e2 = c.map((n, k) => n - a[k]);
          const h = cruz(d, e2);
          const det = punto(e1, h);
          if (Math.abs(det) < 1e-12) continue;
          const s = o.map((n, k) => n - a[k]);
          const u = punto(s, h) / det;
          if (u < 0 || u > 1) continue;
          const q = cruz(s, e1);
          const w = punto(d, q) / det;
          if (w < 0 || u + w > 1) continue;
          const t = punto(e2, q) / det;
          if (t > 0 && t < 1) return true;
        }
        return false;
      };
      const seVe = (px: number, py: number, pz: number) => j.refugio!.deVerdadSeVe!(ctx.camara.position, px, py, pz);
      // 1) Muchos puntos alrededor: lo que digo y lo que está dibujado.
      let puntos = 0;
      let distintos = 0;
      let libres = 0;
      for (let g = -80; g <= 80; g += 4)
        for (const lejos of [0.9, 1.6, 2.6])
          for (let y = 0.02; y < 2.2; y += 0.12) {
            const a = (g * Math.PI) / 180;
            const p = [x + Math.sin(a) * lejos, y, z - Math.cos(a) * lejos] as const;
            const libre = !tapa(...p);
            puntos++;
            if (libre) libres++;
            if (libre !== seVe(...p)) distintos++;
          }
      // 2) Ella acechando, de verdad, con la linterna encendida: detrás de la tela, por la abertura y con solo los pies.
      const caso = async (dx: number, dz: number, yaw: number, pitch: number, segundos: number) => {
        window.__esc.ella(x + dx, z + dz);
        ctx.entidad.cambiarEstado('acechando', ctx);
        ctx.linterna.encendida = true;
        let visto = 0;
        let muestras = 0;
        const fin = ctx.programador.ahora + segundos;
        while (ctx.programador.ahora < fin && ctx.entidad.estado === 'acechando') {
          j.yaw = yaw;
          j.pitch = pitch;
          ctx.entidad.posicion.x = x + dx;
          ctx.entidad.posicion.z = z + dz;
          await P.esperarReal(30);
          muestras++;
          if (entidadVisibleParaJugador(ctx)) visto++;
        }
        const rayos = [];
        for (let k = -0.4; k <= 0.4; k += 0.1) for (let y = 0.02; y < 2.2; y += 0.1) rayos.push(!tapa(x + dx + k, y, z + dz));
        return { estado: ctx.entidad.estado, visto: visto / muestras, asoma: rayos.filter(Boolean).length };
      };
      const tapada = await caso(-1.65, -2.4, 0.6023, 0.3, 2.4);
      const frente = await caso(0, -2.2, 0, 0, 3);
      return { puntos, distintos, libres, tapada, frente };
    });
    // El borde dibujado va a saltos de 2 cm: unos pocos puntos caen justo en él.
    expect(r.libres).toBeGreaterThan(60);
    expect(r.distintos / r.puntos).toBeLessThan(0.02);
    expect(r.tapada).toEqual({ estado: 'acechando', visto: 0, asoma: 0 });
    expect(r.frente.asoma).toBeGreaterThan(20);
    expect(r.frente.visto).toBeGreaterThan(0.5);
    expect(r.frente.estado).toBe('retirada');
  });

  test('CX-23: con el 402 ya medido, la partida cargada llega con el escondite cerrado', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    await page.keyboard.press('F8');
    await page.getByRole('button', { name: 'Encuentra cómo bajar' }).click();
    await page.waitForFunction(() => window.__juego?.estado === 'jugando' && window.__juego.ctx.progreso.tiene('medido:402'));
    const cerrado = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const e = ctx.nivel.interactuables.find((i) => i.id === 'escondite402') as unknown as EsconditeVisto;
      ctx.entidad.puedeManifestarse = false;
      await window.__piloto!.esperarJuego(0.5);
      return e.activo && e.enfocable(ctx);
    });
    expect(cerrado).toBe(false);
  });

  test('CX-24 y CX-25: el eco también se tapa y se destapa, y salir de golpe me deja con los ojos a mi altura', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const { entrar } = window.__esc;
      const audio = ctx.audio as unknown as { cubierta: BiquadFilterNode | null; cubiertaEco: BiquadFilterNode | null };
      const hz = () => [audio.cubierta?.frequency.value ?? null, audio.cubiertaEco?.frequency.value ?? null];
      const antes = hz();
      await entrar();
      await P.esperarJuego(0.8);
      const dentro = hz();
      const ojosDentro = ctx.camara.position.y;
      // Me sacan sin transición (cargar, un final): en el primer fotograma ya miro desde mi altura, y derecho.
      ctx.jugador.teletransportar(14.5, 10.4, 0);
      const alturas: number[] = [];
      for (let i = 0; i < 6; i++) {
        await new Promise((f) => requestAnimationFrame(f));
        alturas.push(ctx.camara.position.y);
      }
      const giro = Math.abs(ctx.camara.rotation.z);
      await P.esperarReal(1300);
      const despues = hz();
      // Cargar la partida estando adentro: el nivel me suelta antes de que me coloquen, conmigo todavía agachado.
      await entrar();
      const juego = window.__juego as unknown as { cargarDesdePunto(d: unknown): void };
      juego.cargarDesdePunto(null);
      const alCargar: number[] = [];
      for (let i = 0; i < 8; i++) {
        await new Promise((f) => requestAnimationFrame(f));
        alCargar.push(ctx.camara.position.y);
      }
      // Y sin ningún refugio: agachado, me llevan a otro punto.
      ctx.jugador.agachado = true;
      await P.esperarJuego(1);
      const agachado = ctx.camara.position.y;
      ctx.jugador.teletransportar(14.5, 10.4, 0);
      await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
      const dePie = ctx.camara.position.y;
      return { antes, dentro, ojosDentro, bajos: alturas.filter((y) => y < 1.4).length, alCargar: alCargar.filter((y) => y < 1.4).length, agachado, dePie, giro, despues };
    });
    expect(r.alCargar).toBe(0);
    expect(r.agachado).toBeLessThan(1.2);
    expect(r.dePie).toBeGreaterThan(1.4);
    expect(r.antes).toEqual([null, null]);
    expect(r.dentro[0]!).toBeLessThan(5000);
    expect(r.dentro[1]!).toBeLessThan(5000);
    expect(r.ojosDentro).toBeLessThan(0.9);
    expect(r.bajos, 'fotogramas mirando desde el piso').toBeLessThanOrEqual(1);
    expect(r.giro).toBeLessThan(0.02);
    expect(r.despues).toEqual([null, null]);
  });
});
