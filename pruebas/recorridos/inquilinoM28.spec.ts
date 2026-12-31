// LO QUE TOCO CON LA MANO Y LA RADIO (M28), en el juego real. Lo que vigilo:
// 1) CX-38: agitar un cajón trabado (o una puerta, o cualquier cosa a mi lado) mientras me escucha no me salva: la primera vez
//    gira la cabeza, la segunda me caza. Respirar me delata igual con el cajón que sin él. Quedarse quieto sigue salvando;
// 2) un señuelo de verdad, lejos, la aleja como siempre; y en una caza nada de esto cambia;
// 3) la radio: llega, la escucha, alarga la mano (sin atravesar la mesa), la apaga, se queda oyendo y sigue con lo suyo, sin
//    haber aprendido dónde estoy;
// 4) cualquier cosa va primero: un ruido mío la hace soltarla a medio camino, y al volver sigue por donde iba;
// 5) no hay ciclo: la que ella calló no vuelve a encender, la mía se ahoga sola, y son dos veces por piso;
// 6) desde el muro también sale a callarla, si el director no está dando un respiro;
// 7) con el teclado y con el dedo; en inglés; y F8 la trae.
import { expect, test, type Browser, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

declare global {
  interface Window {
    __m28: {
      correr(segundos: number, cada?: (t: number) => boolean | void): number;
      /** La dejo escuchándome: yo en (jx, jz), ella en (ex, ez), en metros. */
      encuentro(jx: number, jz: number, ex: number, ez: number): void;
      /** Enciendo la radio y la traigo desde (ex, ey), conmigo en (jx, jy), en celdas. */
      traer(jx: number, jy: number, ex: number, ey: number): void;
      oidos: string[];
      encuentros: string[];
    };
  }
}

const BASE: Record<string, string[]> = { piso4: ['leyo:orden_trabajo', 'medido:401', 'encuentro_pasillo'], piso2: ['llego:piso2'] };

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

async function cargar(page: Page, piso: 'piso4' | 'piso2'): Promise<void> {
  await page.evaluate(
    ([piso, banderas]) => {
      const J = window.__juego as unknown as { cargarDesdePunto(p: unknown): void; ctx: NonNullable<Window['__juego']>['ctx'] };
      J.cargarDesdePunto({
        piso, dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas, inventario: [], documentos: [] },
        otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
      });
    },
    [piso, BASE[piso]] as const,
  );
  await page.waitForFunction((piso) => window.__juego!.ctx.piso.id === piso && window.__juego!.estado === 'jugando', piso);
  // Los modelos llegan aparte, con el juego andando: sin el archivador, sus cajones no existen todavía.
  if (piso === 'piso2') await page.waitForFunction(() => (window.__juego!.ctx.nivel.interactuables.find((o) => o.id === 'archivador201:cajon4') as unknown as { nodo: unknown }).nodo);
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    const J = window.__juego as unknown as { ctx: NonNullable<Window['__juego']>['ctx']; bucle: { detener(): void }; actualizarJuego(dt: number): void; atrapado(): void };
    J.bucle.detener();
    J.atrapado = () => {};
    const { ctx } = J;
    const E = ctx.entidad;
    if (window.__m28 === undefined) {
      const oidos: string[] = [];
      const encuentros: string[] = [];
      ctx.bus.on('sonido-relevante', (s) => void oidos.push(s.descripcion));
      ctx.bus.on('encuentro', (x) => void encuentros.push(x.estado));
      window.__m28 = {
        oidos,
        encuentros,
        correr(segundos, cada) {
          const { ctx } = J;
          let t = 0;
          while (t < segundos) {
            ctx.director.bloquear(5);
            J.actualizarJuego(1 / 60);
            t += 1 / 60;
            if (cada?.(t)) break;
          }
          return +t.toFixed(2);
        },
        encuentro(jx, jz, ex, ez) {
          oidos.length = encuentros.length = 0;
          E.reiniciar(ex, ez, ctx);
          ctx.jugador.respiracion.reiniciar();
          ctx.jugador.estres = 0.2;
          ctx.jugador.teletransportar(jx / 1.3, jz / 1.3, (Math.atan2(jx - ex, jz - ez) * 180) / Math.PI);
          E.puedeManifestarse = true;
          E.manifestar(ex, ez, ctx);
          const r = { x: jx, z: jz, intensidad: 0.4, origen: 'jugador', causa: 'otro' } as const;
          E.memoria.registrarRuido(jx, jz, 0.4, ctx.programador.ahora, r, r);
          E.cambiarEstado('investigando', ctx);
        },
        traer(jx, jy, ex, ey) {
          oidos.length = encuentros.length = 0;
          const radio = ctx.nivel.radio!;
          const p = radio.objeto.position;
          E.reiniciar(ex * 1.3, ey * 1.3, ctx);
          ctx.jugador.respiracion.reiniciar();
          ctx.jugador.teletransportar(jx, jy, 0);
          radio.encender(ctx);
          E.puedeManifestarse = true;
          E.manifestar(ex * 1.3, ey * 1.3, ctx);
          E.memoria.registrarRuido(p.x, p.z, 0.3, ctx.programador.ahora, null, { origen: 'radio', causa: 'radio' });
          E.cambiarEstado('investigando', ctx);
        },
      };
    }
    window.__m28.correr(0.5);
  });
}

test.describe('lo que toco con la mano (CX-38)', () => {
  test.setTimeout(240_000);
  let page: Page;
  const errores: string[] = [];
  test.beforeAll(async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    await cargar(page, 'piso2');
  });
  test.afterAll(async () => {
    await page?.close();
    expect(errores).toEqual([]);
  });

  /** El caso de Codex: 180 s junto al archivador de la administración, usándolo cada `cada` segundos (0: nunca). */
  const junto = (cual: string, cada: number, { aire = false, agachado = false, veces = Infinity, azar = -1 } = {}) =>
    page.evaluate(
      ([cual, cada, aire, agachado, veces, azar]) => {
        const deVerdad = Math.random;
        if (azar >= 0) Math.random = () => azar;
        const { ctx } = window.__juego!;
        const E = ctx.entidad;
        const M = window.__m28;
        const i = ctx.nivel.interactuables.find((o) => o.id === cual)!;
        M.encuentro(15.257, 11.18, 13.857, 11.18);
        let proximo = 0;
        let usos = 0;
        const t = M.correr(180, (t) => {
          if (aire) ctx.jugador.respiracion.reiniciar();
          ctx.jugador.agachado = agachado;
          if (cada > 0 && t >= proximo && usos < veces) {
            proximo = t + cada;
            usos++;
            i.interactuar(ctx);
          }
          return E.estado !== 'investigando';
        });
        ctx.jugador.agachado = false;
        Math.random = deVerdad;
        return { estado: E.estado, t, usos, gira: M.oidos.includes('gira la cabeza hacia lo que tocaste'), motivo: E.motivoCaza };
      },
      [cual, cada, aire, agachado, veces === Infinity ? 1e9 : veces, azar] as const,
    );

  test('agitar el cajón trabado no me salva: 600 intentos ya no llegan a tres', async () => {
    const cajon = 'archivador201:cajon4';
    // El encuentro dura entre 2,8 y 4,6 s, al azar, y la primera exhalación puede llegar a los 3,1: en los más cortos se va antes de
    // oírla, y está bien (M29: medido). Lo que comparo aquí es uno corriente, de 3,7 s.
    const quieto = await junto(cajon, 0, { azar: 0.5 });
    expect(quieto.estado, 'sin tocar nada, la respiración ya me delataba').toBe('cazando');
    expect(quieto.motivo).toBe('respiracion');
    for (const agachado of [false, true]) {
      const agita = await junto(cajon, 0.3, { agachado });
      expect(agita.estado).toBe('cazando');
      expect(agita.usos, `agachado: ${agachado}`).toBeLessThanOrEqual(5);
      expect(agita.t).toBeLessThan(3.5);
    }
    // Aguantando el aire: la primera vez gira la cabeza; la segunda, sabe que hay alguien.
    const aguanta = await junto(cajon, 2, { aire: true });
    expect(aguanta).toMatchObject({ estado: 'cazando', usos: 2, gira: true, motivo: 'mueble' });
  });

  test('un solo toque se perdona; quedarse quieto y sin aire sigue salvando', async () => {
    expect(await junto('archivador201:cajon1', 1, { aire: true, veces: 1 })).toMatchObject({ estado: 'retirada', gira: true });
    expect(await junto('archivador201:cajon1', 0, { aire: true })).toMatchObject({ estado: 'retirada', gira: false });
    // Un dedo nervioso (dos toques en un tercio de segundo) es un solo gesto.
    expect(await junto('archivador201:cajon4', 0.3, { aire: true, veces: 2 })).toMatchObject({ estado: 'retirada', gira: true });
  });

  test('una puerta tampoco; un señuelo lejano sí la aleja; y en una caza el cajón no hace nada', async () => {
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const E = ctx.entidad;
      const M = window.__m28;
      const puerta = ctx.nivel.interactuables.find((o) => o.id === 'p201')! as unknown as { interactuar(c: unknown): void; puerta: { centro: { x: number; z: number }; fijarInstantaneo(a: boolean): void; desbloquear(): void } };
      puerta.puerta.desbloquear();
      const { x, z } = puerta.puerta.centro;
      // En el pasillo, frente a la puerta: él la abre y la cierra sin parar.
      const probar = (senuelo: boolean) => {
        puerta.puerta.fijarInstantaneo(false);
        M.encuentro(x, z + 1.1, x + 2.1, z + 1.1);
        let prox = 0.4;
        let usos = 0;
        let lejos = 0;
        M.correr(20, (t) => {
          ctx.jugador.respiracion.reiniciar();
          if (!senuelo && t >= prox) {
            prox = t + 0.8;
            usos++;
            puerta.interactuar(ctx);
          }
          if (senuelo && t >= 0.5 && usos === 0) {
            usos = 1;
            ctx.bus.emit('ruido', { x: x + 14, z: z + 1.1, intensidad: 0.9, origen: 'grabadora', causa: 'senuelo' });
          }
          lejos = Math.max(lejos, E.distanciaAlJugador(ctx));
          return E.estado !== 'investigando' || lejos > 6;
        });
        return { estado: E.estado, usos, lejos: lejos > 6 };
      };
      const conPuerta = probar(false);
      const conSenuelo = probar(true);
      // Cazándome: tocar algo no la distrae.
      const cajon = ctx.nivel.interactuables.find((o) => o.id === 'archivador201:cajon4')!;
      M.encuentro(15.257, 11.18, 11.2, 11.18);
      E.cazar('paso', ctx);
      let cerca = 9;
      M.correr(5, (t) => {
        if (Math.floor(t * 3) !== Math.floor((t - 1 / 60) * 3)) cajon.interactuar(ctx);
        cerca = Math.min(cerca, E.distanciaAlJugador(ctx));
        return cerca < 1;
      });
      return { conPuerta, conSenuelo, caza: [E.estado, cerca < 1] };
    });
    expect(v.conPuerta).toMatchObject({ estado: 'cazando' });
    expect(v.conPuerta.usos).toBeLessThanOrEqual(2);
    expect(v.conSenuelo).toEqual({ estado: 'investigando', usos: 1, lejos: true });
    expect(v.caza).toEqual(['cazando', true]);
  });
});

test.describe('apaga la radio', () => {
  test.setTimeout(240_000);
  let page: Page;
  const errores: string[] = [];
  test.beforeAll(async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    await cargar(page, 'piso4');
  });
  test.afterAll(async () => {
    await page?.close();
    expect(errores).toEqual([]);
  });

  test('llega, la escucha, alarga la mano, la apaga y sigue; sin saber dónde estoy y sin atravesar la mesa', async () => {
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const E = ctx.entidad;
      const M = window.__m28;
      const radio = ctx.nivel.radio!;
      const V = radio.objeto.position.constructor as new () => typeof radio.objeto.position;
      radio.restablecer();
      // Yo, en la otra punta de la sala, quieto y sin aire.
      M.traer(12.4, 7.6, 6.5, 10.5);
      const cuerpo = E.modelo as unknown as { brazos: Array<{ raiz: typeof radio.objeto; medio: typeof radio.objeto }>; alcanza: { mano: 0 | 1 } | null };
      const r = { llego: -1, alarga: -1, toca: -1, apaga: -1, sigue: -1, dedo: 9, atraviesa: 0, ladeo: 0 };
      const tablero = radio.objeto.position.y;
      M.correr(70, (t) => {
        ctx.jugador.respiracion.reiniciar();
        if (r.llego < 0 && E.atiende) r.llego = t;
        if (E.atiende) r.ladeo = Math.max(r.ladeo, E.modelo.cara.rotation.z);
        const a = E.modelo.alcance;
        if (r.alarga < 0 && a > 0) r.alarga = t;
        if (r.toca < 0 && a === 1) {
          r.toca = t;
          r.dedo = E.modelo.yema!.distanceTo(radio.perilla);
        }
        if (a > 0 && cuerpo.alcanza) {
          // El antebrazo, punto por punto, contra el tablero de la mesa (la madera de abajo del aparato).
          const brazo = cuerpo.brazos[cuerpo.alcanza.mano];
          const codo = brazo.medio.getWorldPosition(new V());
          const yema = E.modelo.yema!;
          const { gx, gy } = { gx: radio.objeto.position.x, gy: radio.objeto.position.z };
          for (let s = 0; s <= 1; s += 0.1) {
            const p = codo.clone().lerp(yema, s);
            if (Math.abs(p.x - gx) < 0.3 && Math.abs(p.z - gy) < 0.12 && p.y < tablero) r.atraviesa++;
          }
        }
        if (r.apaga < 0 && !radio.estaEncendida) r.apaga = t;
        if (r.apaga > 0 && E.pose === 'caminar') {
          r.sigue = t;
          return true;
        }
        return E.estado !== 'investigando';
      });
      return { ...r, estado: E.estado, sabe: E.memoria.ultimaPosicionJugador, oyo: M.oidos.includes('la radio se apaga'), suelta: E.modelo.alcance };
    });
    expect(v.llego).toBeGreaterThan(0);
    expect(v.ladeo, 'la cabeza, ladeada hacia la radio').toBeGreaterThan(0.6);
    expect(v.alarga - v.llego, 'la escucha un rato').toBeGreaterThan(4.9);
    expect(v.alarga - v.llego).toBeLessThan(8.5);
    expect(v.toca - v.alarga, 'la mano no salta').toBeGreaterThan(1.5);
    expect(v.dedo, 'la yema, en la perilla').toBeLessThan(0.03);
    expect(v.apaga).toBeGreaterThan(v.toca);
    expect(v.atraviesa, 'ni la mano ni el antebrazo pasan por la mesa').toBe(0);
    expect(v.oyo).toBe(true);
    expect(v.sigue - v.apaga, 'se queda oyendo el silencio').toBeGreaterThan(3.9);
    expect(v.estado).toBe('investigando');
    expect(v.sabe, 'no aprendió dónde estoy').toBeNull();
    expect(v.suelta).toBe(0);
  });

  test('cualquier cosa va primero: la suelta a medio camino, y al volver sigue por donde iba', async () => {
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const E = ctx.entidad;
      const M = window.__m28;
      const radio = ctx.nivel.radio!;
      const aire = () => ctx.jugador.respiracion.reiniciar();
      const hastaAlargar = () => M.correr(70, () => (aire(), E.modelo.alcance > 0.3 || E.estado !== 'investigando'));
      // 1) Un ruido fuerte mío, con la mano en el aire: me caza, y la radio sigue sonando.
      radio.restablecer();
      M.traer(12.4, 7.6, 6.5, 10.5);
      hastaAlargar();
      const { x, z } = ctx.jugador.posicion;
      ctx.bus.emit('ruido', { x, z, intensidad: 1, origen: 'jugador', causa: 'carrera' });
      const caza = { estado: E.estado, suena: radio.estaEncendida, atiende: E.atiende };
      M.correr(2.2, () => (aire(), false));
      const recogida = E.modelo.alcance;
      // 2) Un ruido débil, lejos: va a ver, y vuelve porque la radio sigue. Le queda poco por escuchar.
      radio.restablecer();
      M.traer(12.4, 7.6, 6.5, 10.5);
      hastaAlargar();
      ctx.bus.emit('ruido', { x: 6.5 * 1.3, z: 10.5 * 1.3, intensidad: 0.6, origen: 'entorno', causa: 'otro' });
      const suelta = { estado: E.estado, atiende: E.atiende !== null, suena: radio.estaEncendida };
      let vuelve = -1;
      let alarga = -1;
      M.correr(40, (t) => {
        aire();
        if (vuelve < 0 && E.atiende) vuelve = t;
        if (vuelve > 0 && alarga < 0 && E.modelo.alcance > 0 && E.atiende && t > vuelve + 0.5) alarga = t;
        return !radio.estaEncendida;
      });
      return { caza, recogida, suelta, tardaAlVolver: +(alarga - vuelve).toFixed(1), apagada: !radio.estaEncendida };
    });
    expect(v.caza).toEqual({ estado: 'cazando', suena: true, atiende: null });
    expect(v.recogida).toBe(0);
    expect(v.suelta).toEqual({ estado: 'investigando', atiende: false, suena: true });
    expect(v.tardaAlVolver, 'no vuelve a empezar la cuenta').toBeLessThan(2.5);
    expect(v.apagada).toBe(true);
  });

  test('sin ciclo: la que ella calló no enciende más, la mía se ahoga sola, y son dos veces', async () => {
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const E = ctx.entidad;
      const M = window.__m28;
      const radio = ctx.nivel.radio!;
      const evento = ctx.director['eventos'].find((e: { id: string }) => e.id === 'radio_encendida')!;
      E.reiniciar(29 * 1.3, 10.5 * 1.3, ctx);
      E.puedeManifestarse = false;
      radio.restablecer();
      const s: Record<string, unknown> = {};
      const sola = () => M.correr(60, () => !radio.estaEncendida);
      s.texto = radio.texto();
      radio.interactuar(ctx);
      s.encendida = [radio.estaEncendida, radio.texto()];
      s.dura = Math.round(sola());
      s.otra = radio.activo;
      radio.interactuar(ctx);
      s.dura2 = Math.round(sola());
      s.yaNo = radio.activo;
      // El edificio, en cambio, sí puede: y esa sí la apago yo.
      ctx.jugador.teletransportar(14, 10.5, 90);
      ctx.memoria.habitacionActual = 'pasillo';
      s.edificio = evento.puedeOcurrir(ctx);
      radio.encender(ctx);
      s.laApago = radio.activo;
      radio.interactuar(ctx);
      // La que calló ella no la enciende nadie en un buen rato.
      radio.restablecer();
      radio.encender(ctx);
      radio.callar(ctx);
      s.callada = [radio.estaEncendida, radio.activo, evento.puedeOcurrir(ctx)];
      radio.restablecer();
      s.alCargar = radio.activo;
      return s;
    });
    expect(v).toEqual({ texto: 'Encender la radio', encendida: [true, 'Apagar la radio'], dura: 45, otra: true, dura2: 45, yaNo: false, edificio: true, laApago: true, callada: [false, false, false], alCargar: true });
  });

  test('desde adentro del muro también sale a callarla, si el director no da un respiro', async () => {
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const E = ctx.entidad;
      const M = window.__m28;
      const radio = ctx.nivel.radio!;
      const p = radio.objeto.position;
      const D = ctx.director;
      const probar = (fase: 'relajacion' | 'calma') => {
        radio.restablecer();
        E.reiniciar(p.x + 1, p.z + 1, ctx);
        E.puedeManifestarse = true;
        ctx.jugador.teletransportar(22, 10.5, 90);
        D.activo = true;
        radio.encender(ctx);
        const t = M.correr(25, () => {
          ctx.jugador.respiracion.reiniciar();
          if (D['fase'] !== fase) D.forzarFase(fase, ctx);
          return E.fisica;
        });
        return { sale: E.fisica, estado: E.estado, lejos: E.fisica ? E.distanciaAlJugador(ctx) > 5 : null, esperó: t > 5 };
      };
      const respiro = probar('relajacion');
      const calma = probar('calma');
      E.reiniciar(29 * 1.3, 10.5 * 1.3, ctx);
      radio.restablecer();
      return { respiro, calma };
    });
    expect(v.respiro.sale).toBe(false);
    expect(v.calma).toEqual({ sale: true, estado: 'investigando', lejos: true, esperó: true });
  });

  test('con la tecla, en inglés, y F8 la trae', async () => {
    const letrero = () => page.evaluate(() => (document.querySelector('.interaccion--visible') ? document.querySelector('.interaccion')!.lastElementChild!.textContent : null));
    await page.evaluate(() => {
      const { ctx } = window.__juego!;
      ctx.entidad.puedeManifestarse = false;
      ctx.nivel.radio!.restablecer();
      const p = ctx.nivel.radio!.objeto.position;
      const x = p.x + 0.8;
      const z = p.z + 0.6;
      ctx.jugador.teletransportar(x / 1.3, z / 1.3, (Math.atan2(x - p.x, z - p.z) * 180) / Math.PI);
      ctx.jugador.pitch = Math.atan2(p.y + 0.08 - 1.62, Math.hypot(x - p.x, z - p.z));
      window.__m28.correr(0.3);
    });
    expect(await letrero()).toBe('Encender la radio');
    await page.keyboard.press('e');
    await page.evaluate(() => window.__m28.correr(0.3));
    expect(await page.evaluate(() => window.__juego!.ctx.nivel.radio!.estaEncendida)).toBe(true);
    expect(await letrero()).toBe('Apagar la radio');
    await page.keyboard.press('e');
    await page.evaluate(() => window.__m28.correr(0.3));
    expect(await page.evaluate(() => window.__juego!.ctx.nivel.radio!.estaEncendida)).toBe(false);
    // F8.
    await page.evaluate(() => (window.__juego as unknown as { bucle: { iniciar(): void } }).bucle.iniciar());
    await page.keyboard.press('F8');
    await page.locator('[data-escena="radio"]').click();
    await page.evaluate(() => {
      const J = window.__juego as unknown as { bucle: { detener(): void }; reanudar?(): void };
      void J;
    });
    const viene = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      return { suena: ctx.nivel.radio!.estaEncendida, ella: [ctx.entidad.fisica, ctx.entidad.estado], lejos: Math.round(ctx.jugador.posicion.distanceTo(ctx.nivel.radio!.objeto.position)) >= 3 };
    });
    expect(viene).toEqual({ suena: true, ella: [true, 'investigando'], lejos: true });
  });
});

test('con el dedo: la radio se enciende y se apaga con el botón de la mano', async ({ browser }, info) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores, { hasTouch: true, isMobile: true, viewport: { width: 860, height: 400 } });
  await cargar(page, 'piso4');
  await page.evaluate(() => {
    const { ctx } = window.__juego!;
    ctx.entidad.puedeManifestarse = false;
    const p = ctx.nivel.radio!.objeto.position;
    const x = p.x + 0.8;
    const z = p.z + 0.6;
    ctx.jugador.teletransportar(x / 1.3, z / 1.3, (Math.atan2(x - p.x, z - p.z) * 180) / Math.PI);
    ctx.jugador.pitch = Math.atan2(p.y + 0.08 - 1.62, Math.hypot(x - p.x, z - p.z));
    window.__m28.correr(0.3);
  });
  for (const suena of [true, false]) {
    const boton = await page.locator('.tactil__boton--interactuar').boundingBox();
    await page.touchscreen.tap(boton!.x + boton!.width / 2, boton!.y + boton!.height / 2);
    await page.evaluate(() => window.__m28.correr(0.4));
    expect(await page.evaluate(() => window.__juego!.ctx.nivel.radio!.estaEncendida)).toBe(suena);
  }
  await page.close();
  expect(errores).toEqual([]);
});
