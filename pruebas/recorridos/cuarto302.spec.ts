// EL CUARTO DE ANDRÉS (302) y lo pequeño que ocurre en él (M25), en el juego real. Lo que vigilo:
// 1) la canica rueda sola una vez, solo en calma y sin que la mire; la empuje hacia donde la empuje, no se sale del cuarto
//    y termina contra el mismo muro; me la devuelven una vez; y la última cae por dentro del muro. Solo lo que YO hago
//    hace ruido de verdad;
// 2) a la caja de música le falta siempre la misma nota: la primera vez llega tarde, la segunda a tiempo; si ella anda por
//    ahí, no la tararea nadie; y pararla calla todo lo que tenía programado;
// 3) una escena, una medición y la historia van primero que la caja; y sola solo suena desde otro cuarto, una vez;
// 4) después de algo, SILENCIO: ni director, ni crujidos, ni ella en el muro (que se queda quieta, no muda); un ruido mío lo
//    rompe, y ella puede salir igual;
// 5) las estrellas guardan la luz de la linterna y la sueltan; la mirilla del 302 está a la altura de un niño; mi linterna
//    solo alumbra afuera lo que pasa por debajo de la puerta; y F8 trae todo esto.
import { expect, test, type Browser, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

interface Cosa {
  fase: string;
  activo: boolean;
  objeto: { visible: boolean; position: { x: number; y: number; z: number } };
  interactuar(ctx: unknown): void;
  enfocable(ctx: unknown): boolean;
}

interface Sonido {
  t: number;
  id: string;
  opciones: { dentroPared?: boolean; tono?: number; retraso?: number; posicion?: { x: number; y: number; z: number } };
  /** null: no cabía (el tope de voces va en tiempo real, y aquí un minuto de juego pasa en un segundo). */
  fuente: { terminada: boolean; apagando: boolean } | null;
}

declare global {
  interface Window {
    __c302: {
      canica: Cosa & { empujones: number };
      cajita: Cosa & { veces: number; nadie: boolean };
      /** El director y ella no intervienen (salvo que una prueba los necesite). */
      quieta: boolean;
      t(): number;
      /** Corre el juego sin dibujar, hasta `segundos` o hasta que se cumpla la condición. Devuelve si se cumplió. */
      correr(segundos: number, hasta?: () => boolean): boolean;
      apurar(id: string, cual?: string): void;
      olvidar(bandera: string): void;
      dichos: string[];
      oidos: string[];
      ruidos: Array<{ t: number; origen: string; causa: string; intensidad: number }>;
      sonidos: Sonido[];
      azar: string[];
    };
  }
}

/** Una partida que ya llegó al Piso 3, con el bucle detenido: el tiempo lo pone la prueba. */
async function abrir(browser: Browser, baseURL: string | undefined, errores: string[], banderas: string[] = []): Promise<Page> {
  const contexto = await browser.newContext({ baseURL, viewport: { width: 1280, height: 720 } });
  const page = await contexto.newPage();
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
  await page.evaluate((mias) => {
    (window.__juego as unknown as { cargarDesdePunto(d: unknown): void }).cargarDesdePunto({
      piso: 'piso3',
      dificultad: 'normal',
      dificultadInicial: 'normal',
      dificultadMasBaja: 'normal',
      puntoControl: 'dormitorio302',
      progreso: { banderas: ['llego:piso3', 'golpe:llegada', 'averiguo:piso3', ...mias], inventario: [], documentos: [] },
      otrosPisos: {},
      pisosCompletados: [],
      bateria: 1,
      tiempoJugado: 0,
      estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
    });
  }, banderas);
  await page.waitForFunction(() => window.__juego!.ctx.piso.id === 'piso3' && window.__juego!.estado === 'jugando', null, { timeout: 60_000 });
  await page.evaluate(() => {
    const J = window.__juego as unknown as { ctx: NonNullable<Window['__juego']>['ctx']; bucle: { detener(): void }; actualizarJuego(dt: number): void };
    const { ctx } = J;
    J.bucle.detener();
    let t = 0;
    const azar: string[] = [];
    const original = Math.random;
    Error.stackTraceLimit = 40;
    Math.random = () => {
      const pila = new Error().stack ?? '';
      if (pila.includes('/recuerdos/')) azar.push(pila.split('\n').slice(2, 6).join(' < '));
      return original();
    };
    const dichos: string[] = [];
    const oidos: string[] = [];
    const ruidos: Window['__c302']['ruidos'] = [];
    const sonidos: Sonido[] = [];
    ctx.bus.on('subtitulo', (s) => void dichos.push(s.texto));
    ctx.bus.on('sonido-relevante', (s) => void oidos.push(s.descripcion));
    ctx.bus.on('ruido', (r) => void ruidos.push({ t, origen: r.origen, causa: r.causa, intensidad: r.intensidad }));
    const audio = ctx.audio as unknown as { reproducir(id: string, o?: object): Sonido['fuente'] };
    const reproducir = audio.reproducir.bind(audio);
    audio.reproducir = (id, o = {}) => {
      const fuente = reproducir(id, o);
      sonidos.push({ t, id, opciones: o, fuente });
      return fuente;
    };
    const cosa = (id: string) => ctx.nivel.recuerdos!.todos.find((r) => r.id === id) as unknown;
    window.__c302 = {
      canica: cosa('canica') as Window['__c302']['canica'],
      cajita: cosa('cajita') as Window['__c302']['cajita'],
      quieta: true,
      t: () => t,
      correr(segundos, hasta) {
        for (const fin = t + segundos; t < fin; ) {
          if (window.__c302.quieta) {
            ctx.director.bloquear(5);
            ctx.entidad.puedeManifestarse = false;
            if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
          }
          J.actualizarJuego(0.05);
          t += 0.05;
          if (hasta?.()) return true;
        }
        return false;
      },
      apurar: (id, cual) => ctx.nivel.recuerdos!.apurar(id, ctx, cual),
      olvidar: (bandera) => void (ctx.progreso as unknown as { banderas: Set<string> }).banderas.delete(bandera),
      dichos,
      oidos,
      ruidos,
      sonidos,
      azar,
    };
    ctx.linterna.encendida = true;
    window.__c302.correr(1);
  });
  return page;
}

test.describe('El cuarto de Andrés', () => {
  // Cada una abre su partida: pueden ir a la vez.
  test.describe.configure({ mode: 'parallel' });
  let page: Page;
  let errores: string[];

  test.beforeEach(() => {
    errores = [];
  });

  test.afterEach(async () => {
    const azar = await page.evaluate(() => window.__c302.azar);
    await page.context().close();
    expect(azar, 'ningún acontecimiento gasta el azar de las reglas').toEqual([]);
    expect(errores, 'errores de consola').toEqual([]);
  });

  test('la canica: rueda sola solo en calma, termina siempre contra el mismo muro, me la devuelven una vez y se va por dentro', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const R = window.__c302;
      const { canica } = R;
      const def = ctx.piso.mapa.recuerdos!.canica!;
      const cuarto = ctx.piso.mapa.habitaciones.find((h) => h.id === def.cuarto)!;
      const C = 1.3;
      const sitio = (): [number, number] => [canica.objeto.position.x / C, canica.objeto.position.z / C];
      const alFondo = (): number => Math.hypot((sitio()[0] - def.fondo.x) * C, (sitio()[1] - def.fondo.y) * C);
      const rueda = () => canica.fase === 'rueda';
      const mios = () => R.ruidos.filter((r) => r.origen === 'jugador' && r.causa === 'otro');
      // Quien está en la sala, con el cuarto al lado.
      const sala = () => ctx.jugador.teletransportar(11, 13.4, 0);
      sala();
      R.correr(1);
      const s: Record<string, unknown> = { antes: [canica.activo, canica.fase] };

      const con = (poner: () => void, quitar: () => void, segundos = 7): boolean => {
        R.apurar('canica', 'rueda');
        poner();
        const rodo = R.correr(segundos, rueda);
        quitar();
        R.correr(0.2);
        return rodo;
      };
      s.conElla = con(
        () => {
          R.quieta = false;
          ctx.entidad.manifestar(24 * C, 10.5 * C, ctx);
          ctx.entidad.cambiarEstado('investigando', ctx);
        },
        () => {
          R.quieta = true;
          ctx.entidad.desvanecer();
        },
      );
      const punto = ctx.nivel.interactuables.find((i) => i.id === 'medir302') as unknown as Parameters<typeof ctx.grabadora.iniciarMedicion>[0];
      s.midiendo = con(
        () => ctx.grabadora.iniciarMedicion(punto, ctx),
        () => ctx.grabadora.cancelarMedicion(ctx, null),
        // Dura seis: si la dejo terminar, empieza la cinta y la historia sigue.
        5,
      );
      s.enEscena = con(
        () => ctx.progreso.marcarSilencioso('cinta:302'),
        () => R.olvidar('cinta:302'),
      );
      // Mirando hacia donde está, tampoco.
      s.mirandola = con(
        () => {
          ctx.jugador.teletransportar(11.4, 18.35, 90);
          P.mirarA(def.x * C, 0.02, def.y * C);
        },
        sala,
      );

      // En calma y en cuanto dejo de verla: rueda, se para contra su muro, y no fue un ruido mío.
      s.sola = rueda() || R.correr(3, rueda);
      s.suena = R.correr(3, () => R.sonidos.some((x) => x.id === 'canica_rueda'));
      s.sePara = R.correr(30, () => canica.fase === 'quieta');
      s.solaLlega = alFondo();
      s.solaRuidos = mios().length;
      s.bandera = ctx.progreso.tiene('recuerdo:canica');

      // La empujo hacia todos lados.
      ctx.jugador.teletransportar(12.9, 17.8, 90);
      let fuera = 0;
      const empujones: Array<{ hacia: number; llega: number; ruidos: number; lejos: number }> = [];
      for (const hacia of [180, 128, 232, 96, 264, 205, 150]) {
        ctx.jugador.yaw = (hacia * Math.PI) / 180;
        const antes = mios().length;
        canica.interactuar(ctx);
        let lejos = 0;
        R.correr(45, () => {
          const [x, y] = sitio();
          lejos = Math.max(lejos, alFondo());
          if (x < cuarto.x0 || x > cuarto.x1 + 1 || y < cuarto.y0 || y > cuarto.y1 + 1) fuera++;
          if (def.estorban!.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1)) fuera++;
          return canica.fase === 'quieta';
        });
        empujones.push({ hacia, llega: canica.fase === 'quieta' ? alFondo() : Infinity, ruidos: mios().length - antes, lejos });
      }
      s.empujones = empujones;
      s.fuera = fuera;
      s.intensidades = [...new Set(mios().map((r) => r.intensidad))];
      s.comento = R.dichos.filter((d) => d === def.dice.siempre).length;

      // Me quedo en el cuarto: me la devuelven, hasta mis pies.
      ctx.jugador.teletransportar(11.3, 18.4, 0);
      s.antesDeVolver = mios().length;
      s.vuelve = R.correr(90, () => canica.fase === 'sube');
      s.sube = R.correr(12, () => canica.fase === 'quieta');
      const j = ctx.jugador.posicion;
      s.aMisPies = Math.hypot(canica.objeto.position.x - j.x, canica.objeto.position.z - j.z);
      s.alVolver = mios().length;
      R.correr(3);
      s.devuelta = R.dichos.filter((d) => d === def.dice.devuelta).length;

      // La siguiente ya no se queda contra el muro.
      const desde = R.sonidos.length;
      ctx.jugador.yaw = 0;
      canica.interactuar(ctx);
      s.seVa = R.correr(40, () => canica.fase === 'ida');
      const dentro = R.sonidos.slice(desde).filter((x) => x.id === 'canica_toca' && x.opciones.dentroPared);
      s.caida = dentro.map((x) => [x.opciones.retraso, x.opciones.posicion!.y]);
      s.ida = [canica.activo, canica.objeto.visible, ctx.progreso.tiene('recuerdo:canica_ida')];
      // Al cargar, sigue sin estar.
      ctx.nivel.recuerdos!.restablecer(ctx);
      R.correr(1);
      s.alCargar = [canica.fase, canica.activo, canica.objeto.visible];
      return s;
    });
    expect(v.antes).toEqual([false, 'quieta']);
    expect([v.conElla, v.midiendo, v.enEscena, v.mirandola], 'con ella, midiendo, en una escena o mirándola, no rueda').toEqual([false, false, false, false]);
    expect([v.sola, v.suena, v.sePara, v.bandera]).toEqual([true, true, true, true]);
    expect(v.solaLlega, 'termina contra su muro (m)').toBeLessThan(0.12);
    expect(v.solaRuidos, 'lo que rueda solo no es un ruido mío').toBe(0);
    for (const e of v.empujones as Array<{ hacia: number; llega: number; ruidos: number; lejos: number }>) {
      expect(e.llega, `empujada a ${e.hacia}°: termina contra el mismo muro (m)`).toBeLessThan(0.12);
      expect(e.lejos, `empujada a ${e.hacia}°: sí se fue`).toBeGreaterThan(0.5);
      expect(e.ruidos, 'cada empujón, un ruido de verdad').toBe(1);
    }
    expect(v.fuera, 'ni atraviesa los muros ni los juguetes').toBe(0);
    expect(v.intensidades).toEqual([0.16]);
    expect(v.comento, 'lo piensa una vez').toBe(1);
    expect([v.vuelve, v.sube, v.devuelta]).toEqual([true, true, 1]);
    expect(v.aMisPies as number).toBeGreaterThan(0.28);
    expect(v.aMisPies as number).toBeLessThan(0.45);
    expect(v.alVolver, 'que me la devuelvan no es un ruido mío').toBe(v.antesDeVolver);
    expect(v.seVa).toBe(true);
    const caida = v.caida as Array<[number, number]>;
    expect(caida.length, 'cae rebotando por dentro').toBe(5);
    for (let i = 1; i < caida.length; i++) {
      expect(caida[i][0]).toBeGreaterThan(caida[i - 1][0]);
      expect(caida[i][1]).toBeLessThan(caida[i - 1][1]);
    }
    expect(v.ida).toEqual([false, false, true]);
    expect(v.alCargar).toEqual(['ida', false, false]);
  });

  test('la caja de música: la nota que falta llega tarde, la segunda vez a tiempo; con ella afuera no la canta nadie; pararla calla todo', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores, ['recuerdo:canica']);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const R = window.__c302;
      const { cajita } = R;
      const { dice } = ctx.piso.mapa.recuerdos!.cajita!;
      const s: Record<string, unknown> = {};
      const notas = (desde: number) => R.sonidos.slice(desde).filter((x) => x.id === 'nota_cajita');
      const midi = (x: Sonido) => Math.round(79 + 12 * Math.log2(x.opciones.tono ?? 1));
      const cantos = (desde: number) => R.sonidos.slice(desde).filter((x) => x.id === 'nota_muro');
      const cuando = (x: Sonido) => x.t + (x.opciones.retraso ?? 0);
      ctx.jugador.teletransportar(12.32, 18.25, 180);
      R.correr(0.5);
      s.alAlcance = cajita.enfocable(ctx);

      const oir = (hasta = 40) => {
        const desde = R.sonidos.length;
        const ruidos = R.ruidos.length;
        const t0 = R.t();
        cajita.interactuar(ctx);
        R.correr(hasta, () => cajita.fase === 'resto');
        const enLaCancion = cantos(desde);
        const fin = R.t();
        R.correr(9, () => cajita.fase === 'quieta');
        const n = notas(desde);
        return {
          duro: fin - t0,
          faltante: n.filter((x) => midi(x) === 84).length,
          sonaron: n.length,
          durante: enLaCancion.length,
          despues: cantos(desde).length - enLaCancion.length,
          tardo: cantos(desde).length > enLaCancion.length ? cuando(cantos(desde)[enLaCancion.length]) - fin : null,
          // Lo más cerca que queda una nota de la caja (de la melodía) del momento en que la cantan: si es su hueco, lejos.
          enSuHueco: enLaCancion.every((c) => n.every((x) => midi(x) < 76 || Math.abs(cuando(x) - cuando(c)) > 0.12)),
          deVerdad: R.ruidos.slice(ruidos).filter((r) => r.origen === 'radio').map((r) => r.intensidad),
          enElMuro: cantos(desde).every((x) => x.opciones.dentroPared === true),
        };
      };
      s.primera = oir();
      R.correr(3);
      s.tras1 = [ctx.progreso.tiene('recuerdo:cajita1'), ctx.progreso.tiene('recuerdo:cajita2'), R.dichos.filter((d) => d === dice.nota).length];
      s.silencio = ctx.director.ritmo.callado;
      s.segunda = oir();
      R.correr(3);
      s.tras2 = [ctx.progreso.tiene('recuerdo:cajita2'), R.dichos.filter((d) => d === dice.sabe).length];

      // Otra vez «la segunda», pero con ella caminando por el piso: nadie canta desde el muro.
      R.olvidar('recuerdo:cajita2');
      R.quieta = false;
      const lejos = ctx.entidad.manifestar(24 * 1.3, 10.5 * 1.3, ctx);
      ctx.entidad.cambiarEstado('investigando', ctx);
      const desde = R.sonidos.length;
      cajita.interactuar(ctx);
      R.correr(4);
      s.conElla = [lejos, ctx.entidad.fisica, cantos(desde).length, notas(desde).length > 3];
      cajita.interactuar(ctx);
      ctx.entidad.desvanecer();
      R.quieta = true;
      R.correr(0.5);

      // Pararla a la mitad: nada de lo programado llega a sonar, y se puede volver a empezar. (Primero dejo que se apaguen
      // los sonidos de antes, que son de tiempo real: llenan el tope de voces.)
      await P.esperarReal(3000);
      const antes = R.sonidos.length;
      const vivos = () => R.sonidos.slice(antes).filter((x) => ['nota_cajita', 'nota_muro', 'cuerda_cajita'].includes(x.id) && x.fuente && !x.fuente.terminada && !x.fuente.apagando).length;
      cajita.interactuar(ctx);
      R.correr(5);
      const sonando = vivos();
      cajita.interactuar(ctx);
      s.parar = [sonando > 0, vivos(), cajita.fase];
      const alParar = R.sonidos.length;
      R.correr(6);
      s.despuesDeParar = notas(alParar).length + cantos(alParar).length;
      s.texto = [ctx.nivel.interactuables.find((i) => i.id === 'cajita')!.texto!(ctx)];
      return s;
    });
    expect(v.alAlcance).toBe(true);
    const [a, b] = [v.primera, v.segunda] as Array<{ duro: number; faltante: number; sonaron: number; durante: number; despues: number; tardo: number | null; enSuHueco: boolean; deVerdad: number[]; enElMuro: boolean }>;
    for (const x of [a, b]) {
      expect(x.faltante, 'la caja nunca da esa nota').toBe(0);
      expect(x.sonaron).toBeGreaterThan(15);
      expect(x.enElMuro).toBe(true);
      expect(x.deVerdad.length, 'darle cuerda hace ruido de verdad, mientras suena').toBeGreaterThanOrEqual(8);
      expect(new Set(x.deVerdad)).toEqual(new Set([0.3]));
    }
    expect([a.durante, a.despues], 'la primera vez, nadie; y al rato, la nota').toEqual([0, 1]);
    expect(a.tardo!).toBeGreaterThan(3);
    expect(v.tras1).toEqual([true, false, 1]);
    expect(v.silencio, 'y después, silencio').toBe(true);
    expect([b.durante, b.despues], 'la segunda, en los cuatro huecos').toEqual([4, 0]);
    expect(b.enSuHueco, 'a tiempo: donde la caja calla').toBe(true);
    expect(v.tras2).toEqual([true, 1]);
    expect(v.conElla, 'si ella está caminando, en el muro no hay nadie').toEqual([true, true, 0, true]);
    expect(v.parar, 'pararla calla todo en el acto').toEqual([true, 0, 'quieta']);
    expect(v.despuesDeParar).toBe(0);
    expect(v.texto).toEqual(['Darle cuerda a la caja de música']);
  });

  test('la caja espera su turno: ni en una escena ni midiendo; y sola suena una vez, solo si estoy en otro cuarto', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores, ['recuerdo:canica']);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const R = window.__c302;
      const { cajita } = R;
      const def = ctx.piso.mapa.recuerdos!.cajita!;
      const s: Record<string, unknown> = {};
      const suena = () => cajita.fase !== 'quieta';
      const junto = () => ctx.jugador.teletransportar(12.32, 18.25, 180);
      const punto = ctx.nivel.interactuables.find((i) => i.id === 'medir302') as unknown as Parameters<typeof ctx.grabadora.iniciarMedicion>[0];
      junto();
      R.correr(0.5);

      // En medio de la historia no empieza, y se lo dice; si la historia empieza después, se detiene sola.
      ctx.progreso.marcarSilencioso('medido:302');
      cajita.interactuar(ctx);
      R.correr(0.3);
      s.enEscena = [suena(), R.dichos.includes(def.dice.historia)];
      R.olvidar('medido:302');
      R.correr(0.3);
      cajita.interactuar(ctx);
      R.correr(4);
      const corria = suena();
      ctx.progreso.marcarSilencioso('medido:302');
      R.correr(0.2);
      s.empiezaEscena = [corria, suena(), R.dichos.includes(def.lee.sola)];
      R.olvidar('medido:302');
      R.correr(0.3);

      // Midiendo: ni la alcanzo ni sigue sonando (mediría la caja, no la pared).
      ctx.grabadora.iniciarMedicion(punto, ctx);
      s.midiendo = [cajita.enfocable(ctx)];
      cajita.interactuar(ctx);
      s.midiendoSuena = suena();
      ctx.grabadora.cancelarMedicion(ctx, null);
      cajita.interactuar(ctx);
      R.correr(3);
      ctx.grabadora.iniciarMedicion(punto, ctx);
      R.correr(0.1);
      s.empiezaMedicion = suena();
      ctx.grabadora.cancelarMedicion(ctx, null);
      R.correr(0.3);

      // Sola: conmigo en el cuarto, no; desde la sala, sí: tres pulsos, y se calla justo en el hueco.
      R.apurar('cajita', 'sola');
      s.conmigo = R.correr(9, suena);
      const [desde, ruidos] = [R.sonidos.length, R.ruidos.length];
      ctx.jugador.teletransportar(11, 13.4, 0);
      s.desdeLaSala = R.correr(7, suena);
      const t0 = R.t();
      R.correr(12, () => !suena());
      s.dura = R.t() - t0;
      s.notas = R.sonidos.slice(desde).filter((x) => x.id === 'nota_cajita').map((x) => Math.round(79 + 12 * Math.log2(x.opciones.tono ?? 1)));
      s.nadieCanta = R.sonidos.slice(desde).filter((x) => x.id === 'nota_muro').length;
      s.sinRuido = R.ruidos.slice(ruidos).filter((r) => r.origen === 'radio').length;
      s.leido = R.oidos.includes(def.lee.nadie);
      // Una vez.
      ctx.director.ritmo.soltar();
      R.apurar('cajita', 'sola');
      s.otra = R.correr(9, suena);
      return s;
    });
    expect(v.enEscena).toEqual([false, true]);
    expect(v.empiezaEscena).toEqual([true, false, true]);
    expect([v.midiendo, v.midiendoSuena, v.empiezaMedicion]).toEqual([[false], false, false]);
    expect(v.conmigo, 'en el cuarto conmigo, no suena sola').toBe(false);
    expect(v.desdeLaSala).toBe(true);
    expect(v.dura as number).toBeLessThan(3);
    expect(v.notas, 'sol, mi, re... y el do que falta').toEqual([79, 72, 88, 86]);
    expect([v.nadieCanta, v.sinRuido, v.leido]).toEqual([0, 0, true]);
    expect(v.otra).toBe(false);
  });

  test('después de algo, silencio de verdad: ella se queda quieta en el muro; un ruido mío lo rompe, y puede salir igual', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores, ['recuerdo:canica', 'recuerdo:cajita_sola']);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const R = window.__c302;
      const { director, entidad } = ctx;
      const s: Record<string, unknown> = {};
      R.quieta = false;
      entidad.puedeManifestarse = false;
      ctx.jugador.teletransportar(11, 13.4, 0);
      // Lo mío no cuenta (respiro, el corazón), ni el zumbido de un tubo que titila: es continuo, no algo que ocurre.
      const mio = new Set(['respira_in', 'respira_out', 'latido', 'zumbido']);
      const suenan = (desde: number) => R.sonidos.slice(desde).filter((x) => !mio.has(x.id)).map((x) => x.id);

      // Sin que nada haya pasado, el edificio y ella suenan (si no, el silencio no probaría nada).
      director.forzarFase('acumulacion', ctx);
      let desde = R.sonidos.length;
      R.correr(60);
      s.normal = suenan(desde).length;

      const silencios: Array<{ dura: number; suenan: string[]; seMueve: number; turno: boolean }> = [];
      for (let i = 0; i < 4; i++) {
        director.forzarFase('acumulacion', ctx);
        // Que el director no deje a medias una secuencia suya: lo que ya empezó, termina.
        director.bloquear(9);
        R.correr(8);
        entidad.memoria.ultimoRuido = null;
        director.ocurrio();
        const dura = director.ritmo.silencio;
        const [x, z] = [entidad.posicion.x, entidad.posicion.z];
        R.correr(2.5);
        desde = R.sonidos.length;
        let turno = false;
        R.correr(dura - 2.7, () => {
          turno ||= ctx.nivel.recuerdos!.calma.turno;
          return false;
        });
        silencios.push({ dura, suenan: suenan(desde), seMueve: Math.hypot(entidad.posicion.x - x, entidad.posicion.z - z), turno });
        R.correr(1);
      }
      s.silencios = silencios;
      s.pausa = [director.ritmo.callado, director.ritmo.libre];

      // Callada no es sorda: un ruido mío, y viene.
      entidad.memoria.ultimoRuido = null;
      director.ocurrio();
      R.correr(1);
      const lejos = entidad.distanciaAlJugador(ctx);
      const desdeAqui = [entidad.posicion.x, entidad.posicion.z];
      const j = ctx.jugador.posicion;
      ctx.bus.emit('ruido', { x: j.x, z: j.z, intensidad: 0.9, origen: 'jugador', causa: 'carrera' });
      R.correr(2);
      s.meOye = [director.ritmo.callado, lejos < 1 || Math.hypot(entidad.posicion.x - desdeAqui[0], entidad.posicion.z - desdeAqui[1]) > 0.5];

      // Y tampoco es un permiso: si el director la quiere afuera, sale en pleno silencio.
      ctx.jugador.teletransportar(16.5, 10.5, 90);
      R.correr(6);
      entidad.memoria.ultimoRuido = null;
      director.ocurrio();
      entidad.puedeManifestarse = true;
      entidad.solicitudAcecho = true;
      const salio = R.correr(8, () => entidad.fisica);
      s.sale = [salio, director.ritmo.callado];
      return s;
    });
    expect(v.normal as number, 'sin silencio, algo suena').toBeGreaterThan(3);
    for (const x of v.silencios as Array<{ dura: number; suenan: string[]; seMueve: number; turno: boolean }>) {
      expect(x.dura).toBeGreaterThanOrEqual(22);
      expect(x.suenan, `en ${x.dura.toFixed(0)} s de silencio no suena nada`).toEqual([]);
      expect(x.seMueve, 'no se desliza a escondidas').toBeLessThan(0.05);
      expect(x.turno, 'ni puede ocurrir otra cosa').toBe(false);
    }
    expect(v.pausa, 'terminado el silencio, todavía falta para la próxima').toEqual([false, false]);
    expect(v.meOye).toEqual([true, true]);
    expect(v.sale).toEqual([true, true]);
  });

  test('las estrellas guardan la luz; la mirilla del 302 es de niño y afuera solo llega la luz de la rendija; F8 trae todo', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores, ['recuerdo:canica', 'recuerdo:cajita_sola']);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const R = window.__c302;
      const { linterna, nivel, jugador, camara } = ctx;
      const s: Record<string, unknown> = {};
      const maxima = () => Math.max(...nivel.estrellas!.carga);
      const encendidas = () => [...nivel.estrellas!.carga].filter((c) => c > 0.05).length;
      jugador.teletransportar(11.4, 18.2, 90);
      linterna.encendida = false;
      nivel.estrellas!.restablecer();
      R.correr(2);
      s.deDia = maxima();
      linterna.encendida = true;
      const c = 1.3;
      P.mirarA(9.2 * c, 2.7, 17.8 * c);
      R.correr(3);
      s.cargadas = [maxima(), encendidas()];
      linterna.encendida = false;
      R.correr(0.2);
      const alApagar = maxima();
      R.correr(20);
      s.alRato = [maxima() < alApagar * 0.5, maxima() > 0.01];
      R.correr(200);
      s.alFinal = maxima();

      // La mirilla.
      linterna.encendida = true;
      const mirar = (puerta: string) => {
        const m = nivel.mirillas.find((x) => x.puerta.id === puerta)!;
        m.puerta.fijarInstantaneo(false);
        const q = m.frente(-0.75, 0);
        jugador.teletransportar(q.x / c, q.z / c, 0);
        R.correr(0.3);
        const ojo = m.puntoInteraccion(jugador.posicion.clone());
        P.mirarA(ojo.x, ojo.y, ojo.z);
        R.correr(0.3);
        const enfocada = window.__juego!.interaccion.enfocado?.id;
        const cuerpo = jugador.posicion.clone();
        ctx.nivel.recuerdos!.apurar('mirilla', ctx, 'frente');
        m.interactuar(ctx);
        R.correr(1);
        const vista = {
          enfocada,
          ojos: camara.position.y,
          mirando: m.mirando > 0,
          rendija: linterna.luz.position.y,
          alumbra: linterna.luz.intensity,
          iluminando: linterna.iluminando,
          seMovio: jugador.posicion.distanceTo(cuerpo),
        };
        linterna.encendida = false;
        R.correr(0.3);
        const aOscuras = linterna.luz.intensity;
        linterna.encendida = true;
        jugador.dejarRefugio();
        R.correr(0.3);
        return { ...vista, aOscuras, despues: [linterna.luz.angle, linterna.luz.penumbra, linterna.luz.position.y > 1, linterna.iluminando] };
      };
      s.del302 = mirar('p302');
      s.del301 = mirar('p301');
      // Tocan abajo, y aquí nadie habla.
      const antes = R.sonidos.length;
      jugador.teletransportar(14.4, 14.6, 180);
      nivel.puertas.find((p) => p.id === 'p302')!.fijarInstantaneo(false);
      ctx.director.ritmo.soltar();
      R.apurar('mirilla', 'visita');
      R.correr(12, () => R.sonidos.slice(antes).some((x) => x.id === 'toque_puerta'));
      R.correr(8);
      const golpes = R.sonidos.slice(antes).filter((x) => x.id === 'toque_puerta');
      s.tocan = [golpes.length, golpes.every((x) => x.opciones.posicion!.y < 0.9), R.oidos.includes(ctx.piso.mapa.recuerdos!.mirilla!.visita.golpes), ctx.piso.mapa.recuerdos!.mirilla!.visita.voz ?? null];

      // Lo que se puede tocar en el cuarto se alcanza de verdad.
      const alcanzo: Record<string, string | undefined> = {};
      for (const [id, x, y] of [['exRayas', 9.5, 17.75], ['exJuguetes', 12.75, 18.25], ['exManilla', 13.15, 18.2], ['cajita', 12.32, 18.2]] as const) {
        const o = nivel.interactuables.find((i) => i.id === id)!;
        jugador.teletransportar(x, y, 0);
        R.correr(0.3);
        const p = o.puntoInteraccion ? o.puntoInteraccion(jugador.posicion.clone()) : o.objeto.getWorldPosition(jugador.posicion.clone());
        P.mirarA(p.x, p.y, p.z);
        R.correr(0.3);
        alcanzo[id] = window.__juego!.interaccion.enfocado?.id;
      }
      s.alcanzo = alcanzo;
      return s;
    });
    expect(v.deDia, 'sin cargar, son plástico').toBeLessThan(0.02);
    const [maxima, encendidas] = v.cargadas as number[];
    expect(maxima).toBeGreaterThan(0.5);
    expect(encendidas).toBeGreaterThan(20);
    expect(v.alRato, 'se apagan despacio').toEqual([true, true]);
    expect(v.alFinal as number).toBeLessThan(0.02);
    type Vista = { enfocada?: string; ojos: number; mirando: boolean; rendija: number; alumbra: number; iluminando: boolean; seMovio: number; aOscuras: number; despues: unknown[] };
    const [nino, adulto] = [v.del302, v.del301] as Vista[];
    for (const [m, id] of [[nino, 'mirilla:p302'], [adulto, 'mirilla:p301']] as const) {
      expect([m.enfocada, m.mirando]).toEqual([id, true]);
      expect(m.seMovio, 'mi cuerpo sigue de este lado').toBeLessThan(0.001);
      expect(m.rendija, 'la luz pasa por debajo de la puerta').toBeLessThan(0.15);
      expect(m.alumbra).toBeGreaterThan(0);
      expect(m.iluminando, 'para lo demás, no alumbro el pasillo').toBe(false);
      expect(m.aOscuras).toBe(0);
      expect(m.despues, 'al apartarme, la linterna de siempre').toEqual([0.44, 0.55, true, true]);
    }
    expect(nino.ojos).toBeLessThan(1.1);
    expect(adulto.ojos).toBeGreaterThan(1.35);
    expect(v.tocan).toEqual([3, true, true, null]);
    expect(v.alcanzo).toEqual({ exRayas: 'exRayas', exJuguetes: 'exJuguetes', exManilla: 'exManilla', cajita: 'cajita' });

    // Desde F8, en la pausa.
    await page.evaluate(() => (window.__juego as unknown as { bucle: { iniciar(): void } }).bucle.iniciar());
    await page.keyboard.press('F8');
    const panel = page.getByRole('dialog', { name: 'Modo creador' });
    // Las siete maneras de la mirilla, tres de la canica, tres de la caja, dos del reloj del 301 (M26), y Andrés en el muro y el muro que contesta (M27).
    await expect(panel.locator('[data-recuerdo]')).toHaveCount(17);
    await panel.locator('[data-recuerdo="canica:rueda"]').click();
    await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
    await page.waitForFunction(() => window.__juego!.estado === 'jugando', null, { timeout: 15_000 });
    await page.waitForFunction(() => window.__c302.canica.fase === 'rueda', null, { timeout: 30_000 });
  });
});
