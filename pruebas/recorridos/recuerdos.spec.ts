// «EL EDIFICIO RECUERDA» (M24), en el juego real. Lo que vigilo de sus acontecimientos:
// 1) nada cambia mientras lo miro: la foto y las pantuflas esperan a que me vaya, y se quedan como estaban al cargar;
// 2) el otro vaho del espejo se descubre conteniendo el aire, y la mano ocurre una sola vez;
// 3) la luz repite MI ritmo, la segunda vez con uno de más, y si ella aparece la luz vuelve a ser suya en el acto;
// 4) lo que cae en el estudio se recoge, se oye en la grabadora, hace ruido de verdad y se puede parar;
// 5) nada de esto ocurre con ella presente, midiendo, con el teléfono ocupado ni en medio de una escena del guion: ni lo
//    que pasa, ni lo que piensa el jugador (CX-32); y entre la cinta, el teléfono, una medición y la historia, cada uno
//    en su lugar y en cualquier orden (CX-30). Parar la cinta calla todo lo que programó (CX-31);
// 6) ninguno toca los objetivos, las colisiones ni el azar de las reglas;
// 7) los gestos de ella son solo gestos: ninguno mete una mano en el piso ni la despega de él, y F8 los muestra;
// 8) cuando el edificio se calla, se calla: el espejo no contesta ni cae nada hasta que el silencio se acaba.
import { expect, test, type Browser, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

interface RecuerdoVisto {
  id: string;
  etapa?: number;
  sitio?: number;
  fase?: string;
  contestando?: boolean;
  sonando?: boolean;
  objetos: ReadonlyArray<{ position: { x: number; y: number; z: number }; visible: boolean }>;
}

declare global {
  interface Window {
    __rec: {
      r(id: string): RecuerdoVisto;
      /** Sin director ni criatura (salvo que una prueba la necesite). */
      quieta: boolean;
      subtitulos: string[];
      ruidos: Array<{ origen: string; intensidad: number }>;
      /** Lo que decide las reglas: usado desde un acontecimiento. */
      azar: string[];
      hasta(condicion: () => boolean, segundos: number): Promise<boolean>;
      apurar(id: string): void;
    };
  }
}

async function abrir(browser: Browser, baseURL: string | undefined, errores: string[]): Promise<Page> {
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
  await page.evaluate(() => {
    const { ctx } = window.__juego!;
    const P = window.__piloto!;
    window.setInterval(() => {
      ctx.director.bloquear(5);
      if (!window.__rec.quieta) return;
      ctx.entidad.puedeManifestarse = false;
      if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
    }, 100);
    const azar: string[] = [];
    const original = Math.random;
    Error.stackTraceLimit = 40;
    Math.random = () => {
      const pila = new Error().stack ?? '';
      if (pila.includes('/recuerdos/')) azar.push(pila.split('\n').slice(2, 6).join(' < '));
      return original();
    };
    const subtitulos: string[] = [];
    const ruidos: Array<{ origen: string; intensidad: number }> = [];
    ctx.bus.on('subtitulo', (s) => void subtitulos.push(s.texto));
    ctx.bus.on('ruido', (r) => void ruidos.push({ origen: r.origen, intensidad: r.intensidad }));
    window.__rec = {
      r: (id) => ctx.nivel.recuerdos!.todos.find((x) => x.id === id) as unknown as RecuerdoVisto,
      quieta: true,
      subtitulos,
      ruidos,
      azar,
      async hasta(condicion, segundos) {
        const fin = ctx.programador.ahora + segundos;
        while (!condicion() && ctx.programador.ahora < fin && window.__juego!.estado === 'jugando') await P.esperarReal(15);
        return condicion();
      },
      apurar: (id) => ctx.nivel.recuerdos!.apurar(id, ctx),
    };
    ctx.linterna.encendida = true;
  });
  return page;
}

test.describe('El edificio recuerda', () => {
  // Cada una abre su partida: pueden ir a la vez.
  test.describe.configure({ mode: 'parallel' });
  let page: Page;
  let errores: string[];

  test.beforeEach(() => {
    errores = [];
  });

  test.afterEach(async () => {
    const azar = await page.evaluate(() => window.__rec.azar);
    await page.context().close();
    expect(azar, 'ningún acontecimiento gasta el azar de las reglas').toEqual([]);
    expect(errores, 'errores de consola').toEqual([]);
  });

  test('la foto y las pantuflas solo cambian cuando no las miro, y al cargar siguen donde quedaron', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const R = window.__rec;
      const objetivo = ctx.progreso.objetivoActual()?.id;
      const colisiones = () => JSON.stringify([[9.35, 8.02], [12.3, 8.05], [7.5, 8.15], [14.5, 10.62]].map(([x, y]) => ctx.nivel.cajasCercanas(x * 1.3, y * 1.3).length));
      const antes = colisiones();
      const foto = ctx.nivel.curiosos.find((c) => c.id === ctx.piso.mapa.recuerdos!.foto!.cual)!.objeto;
      const frente = foto.localToWorld(foto.position.clone().set(0, 0, 1));
      const pasos: Array<{ mirandola: number; sinMirarla: number; penso: boolean }> = [];
      for (let i = 0; i < 3; i++) {
        // Enfrente, mirándola: aunque ya le toque, no cambia.
        ctx.jugador.teletransportar(frente.x / 1.3, frente.z / 1.3, 0);
        P.mirarA(foto.position.x, foto.position.y, foto.position.z);
        R.subtitulos.length = 0;
        R.apurar('foto');
        await P.esperarJuego(2.2);
        const mirandola = R.r('foto').etapa!;
        const penso = R.subtitulos.includes(ctx.piso.mapa.recuerdos!.foto!.dice[i]);
        // Me voy al otro cuarto: ahora sí.
        ctx.jugador.teletransportar(7.4, 3.2, 0);
        ctx.nivel.recuerdos!.calma.apurar();
        await R.hasta(() => R.r('foto').etapa! > mirandola, 6);
        pasos.push({ mirandola, sinMirarla: R.r('foto').etapa!, penso });
      }
      // Las pantuflas: junto a la cama. Las miro, y no se mueven.
      const zapato = () => R.r('zapatos').objetos[0].position;
      const sitios: number[] = [];
      ctx.jugador.teletransportar(6.4, 2.6, 0);
      P.mirarA(zapato().x, 0, zapato().z);
      R.apurar('zapatos');
      await P.esperarJuego(2);
      sitios.push(R.r('zapatos').sitio!);
      // En el pasillo, lejos de ellas y de donde van.
      for (let i = 0; i < 4; i++) {
        ctx.jugador.teletransportar(24, 10.5, -90);
        R.apurar('zapatos');
        const van = R.r('zapatos').sitio!;
        await R.hasta(() => R.r('zapatos').sitio! > van, 6);
        sitios.push(R.r('zapatos').sitio!);
      }
      // El último sitio está dentro del 402: sin su llave no llegan.
      R.apurar('zapatos');
      await P.esperarJuego(2.5);
      sitios.push(R.r('zapatos').sitio!);
      const banderas = ctx.progreso.exportar().banderas.filter((b) => b.startsWith('recuerdo:')).sort();
      // Como al cargar: las banderas mandan.
      ctx.nivel.recuerdos!.restablecer(ctx);
      return { pasos, sitios, banderas, foto: R.r('foto').etapa, zapatos: R.r('zapatos').sitio, objetivo: [objetivo, ctx.progreso.objetivoActual()?.id], colisiones: antes === colisiones(), estres: ctx.jugador.estres };
    });
    expect(v.pasos).toEqual([
      { mirandola: 0, sinMirarla: 1, penso: true },
      { mirandola: 1, sinMirarla: 2, penso: true },
      { mirandola: 2, sinMirarla: 3, penso: true },
    ]);
    expect(v.sitios).toEqual([0, 1, 2, 3, 4, 4]);
    expect(v.banderas).toEqual(['recuerdo:foto1', 'recuerdo:foto2', 'recuerdo:foto3', 'recuerdo:zapatos1', 'recuerdo:zapatos2', 'recuerdo:zapatos3', 'recuerdo:zapatos4']);
    expect([v.foto, v.zapatos]).toEqual([3, 4]);
    expect(v.objetivo[0]).toBe(v.objetivo[1]);
    expect(v.colisiones, 'no agregan ni quitan colisiones').toBe(true);
  });

  test('el espejo: mi vaho, otro que no es mío, y la mano al contener el aire; una sola vez', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const R = window.__rec;
      const espejo = R.r('espejo').objetos[0].position;
      // Lejos no pasa nada, por mucho que respire.
      ctx.jugador.teletransportar(12.3, 2.6, 90);
      P.mirarA(espejo.x, espejo.y, espejo.z);
      await P.esperarJuego(6);
      const lejos = R.r('espejo').fase;
      ctx.jugador.teletransportar(10.72, 2.6, 90);
      P.mirarA(espejo.x, espejo.y, espejo.z);
      const acompanado = await R.hasta(() => R.r('espejo').fase === 'acompanado', 25);
      const ajeno = await R.hasta(() => R.subtitulos.includes(ctx.piso.mapa.recuerdos!.espejo!.dice.ajeno), 15);
      P.sostener('KeyQ');
      const mano = await R.hasta(() => R.r('espejo').fase === 'mano', 8);
      P.soltar('KeyQ');
      const golpes = () => R.subtitulos.filter((s) => s === ctx.piso.mapa.recuerdos!.espejo!.dice.mano).length;
      const una = golpes();
      await P.esperarJuego(2);
      P.sostener('KeyQ');
      await P.esperarJuego(3.5);
      P.soltar('KeyQ');
      const otra = golpes();
      ctx.nivel.recuerdos!.restablecer(ctx);
      return { lejos, acompanado, ajeno, mano, una, otra, alCargar: R.r('espejo').fase, bandera: ctx.progreso.tiene('recuerdo:mano') };
    });
    expect(v).toEqual({ lejos: 'solo', acompanado: true, ajeno: true, mano: true, una: 1, otra: 1, alCargar: 'mano', bandera: true });
  });

  test('la luz repite mi ritmo; la segunda vez le sobra uno; si ella aparece, la suelta en el acto', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const R = window.__rec;
      const def = ctx.piso.mapa.recuerdos!.luz!;
      const lampara = ctx.nivel.lamparas.find((l) => l.id === def.lampara)!;
      const interruptor = ctx.nivel.curiosos.find((c) => c.id === def.interruptor)!;
      ctx.jugador.teletransportar(8.5, 7.4, 0);
      /** Lo que hace la luz mientras contesta: a qué horas cambia. */
      const contesta = async (): Promise<number[]> => {
        const horas: number[] = [];
        await R.hasta(() => R.r('luz').contestando === true, 5);
        let antes = lampara.mando;
        while (R.r('luz').contestando) {
          if (lampara.mando !== null && lampara.mando !== antes) horas.push(ctx.programador.ahora);
          antes = lampara.mando;
          await P.esperarReal(4);
        }
        return horas;
      };
      const teclear = async (tiempos: number[]): Promise<void> => {
        await P.esperarJuego(2.4);
        for (const t of tiempos) {
          if (t > 0) await P.esperarJuego(t);
          interruptor.interactuar(ctx);
        }
      };
      await teclear([0, 0.3, 1]);
      const solo = R.r('luz').contestando;
      R.apurar('luz');
      const primera = await contesta();
      await teclear([0, 0.5]);
      R.apurar('luz');
      const segunda = await contesta();
      const dice = def.dice.map((d) => R.subtitulos.includes(d));
      const libre = lampara.mando;
      // Otra vez, y ella sale a mitad de la respuesta.
      ctx.nivel.recuerdos!.todos.find((r) => r.id === 'luz')!.apurar(ctx);
      R.apurar('luz');
      const empezo = await R.hasta(() => R.r('luz').contestando === true, 5);
      R.quieta = false;
      ctx.entidad.manifestar(24 * 1.3, 10.5 * 1.3, ctx);
      const solto = await R.hasta(() => !R.r('luz').contestando && lampara.mando === null, 0.5);
      R.quieta = true;
      return { solo, primera, segunda, dice, libre, empezo, solto };
    });
    expect(v.solo, 'no contesta enseguida').toBe(false);
    expect(v.primera.length, 'tres teclazos, tres cambios').toBe(3);
    const [a, b] = [v.primera[1] - v.primera[0], v.primera[2] - v.primera[1]];
    expect(b / a, `el mismo ritmo: corto y largo (${a.toFixed(2)}, ${b.toFixed(2)})`).toBeGreaterThan(1.5);
    expect(v.segunda.length, 'dos teclazos, y uno de más').toBe(3);
    expect(v.dice).toEqual([true, true]);
    expect(v.libre).toBeNull();
    expect([v.empezo, v.solto]).toEqual([true, true]);
  });

  test('algo cae en el estudio; es una cinta, se oye en la grabadora, hace ruido y se puede parar', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const J = window.__juego!;
      const P = window.__piloto!;
      const R = window.__rec;
      const { caida, cinta } = ctx.piso.mapa.recuerdos!;
      const objetivo = ctx.progreso.objetivoActual()?.id;
      const recogible = ctx.nivel.interactuables.find((i) => i.id === 'cintaSanGabriel')!;
      ctx.jugador.teletransportar(21.5, 7.2, 0);
      const vacia = recogible.activo;
      // Mirando el sitio donde va a caer, no cae.
      ctx.jugador.teletransportar(24.5, 3.4, 0);
      P.mirarA(caida!.x * 1.3, 0, caida!.y * 1.3);
      R.apurar('caida');
      await P.esperarJuego(2.5);
      const aLaVista = ctx.progreso.tiene(caida!.bandera);
      ctx.jugador.teletransportar(21.5, 7.2, 180);
      R.apurar('caida');
      const cayo = await R.hasta(() => ctx.progreso.tiene(caida!.bandera), 8);
      await P.esperarJuego(0.4);
      // La recojo, como una persona.
      ctx.jugador.teletransportar(caida!.x - 0.75, caida!.y + 0.15, -90);
      P.mirarA(recogible.objeto.position.x, recogible.objeto.position.y, recogible.objeto.position.z);
      const enfocada = await R.hasta(() => J.interaccion.enfocado?.id === 'cintaSanGabriel', 3);
      await P.pulsar('KeyE');
      const tengo = await R.hasta(() => ctx.progreso.tieneObjeto(cinta!.objeto), 3);
      // A la grabadora de doña Rosalba.
      const aparato = R.r('cinta').objetos[0].position;
      const irAlAparato = async (): Promise<boolean> => {
        const m = ctx.piso.mapa.muebles.find((x) => x.id === cinta!.mueble)!;
        for (const [dx, dy] of [[0.9, 0], [0, 0.9], [-0.9, 0], [0, -0.9]]) {
          const [x, y] = [m.x + dx, m.y + dy];
          if (!ctx.nivel.rejilla.esTransitable(Math.floor(x), Math.floor(y))) continue;
          ctx.jugador.teletransportar(x, y, 0);
          await P.esperarJuego(0.25);
          P.mirarA(aparato.x, aparato.y, aparato.z);
          if (await R.hasta(() => J.interaccion.enfocado?.id === 'cinta', 1)) return true;
        }
        return false;
      };
      const frente = await irAlAparato();
      const poner = J.interaccion.enfocado?.texto(ctx);
      R.ruidos.length = 0;
      R.subtitulos.length = 0;
      await P.pulsar('KeyE');
      const suena = await R.hasta(() => R.r('cinta').sonando === true, 2);
      await P.esperarJuego(4);
      const ruidos = R.ruidos.filter((r) => r.origen === 'radio');
      const parar = J.interaccion.enfocado?.texto(ctx);
      const voz = R.subtitulos.includes(cinta!.pasos[0].texto!);
      await P.pulsar('KeyE');
      const paro = await R.hasta(() => R.r('cinta').sonando === false, 2);
      const sinTerminar = ctx.progreso.tiene('recuerdo:cinta_oida');
      // Entera, sin esperar los silencios.
      R.subtitulos.length = 0;
      await P.pulsar('KeyE');
      await R.hasta(() => R.r('cinta').sonando === true, 2);
      const dentro = R.r('cinta') as unknown as { espera: number };
      while (R.r('cinta').sonando) {
        dentro.espera = Math.min(dentro.espera, 0.2);
        await P.esperarReal(15);
      }
      const fin = await R.hasta(() => R.subtitulos.includes(cinta!.dice.fin), 8);
      const dichas = cinta!.pasos.filter((p) => p.texto).map((p) => R.subtitulos.indexOf(p.texto!));
      return { vacia, aLaVista, cayo, enfocada, tengo, frente, poner, parar, suena, ruidos, voz, paro, sinTerminar, fin, dichas, oida: ctx.progreso.tiene('recuerdo:cinta_oida'), objetivo: [objetivo, ctx.progreso.objetivoActual()?.id] };
    });
    expect(v.vacia, 'antes de caer no se puede recoger').toBe(false);
    expect(v.aLaVista, 'no cae delante de mí').toBe(false);
    expect([v.cayo, v.enfocada, v.tengo, v.frente, v.suena, v.voz, v.paro]).toEqual([true, true, true, true, true, true, true]);
    expect(v.poner).not.toBe(v.parar);
    expect(v.ruidos.length, 'la oye ella').toBeGreaterThan(1);
    expect(v.sinTerminar).toBe(false);
    expect(v.fin && v.oida).toBe(true);
    expect(v.dichas.every((n, i) => n >= 0 && (i === 0 || n > v.dichas[i - 1])), `en orden: ${v.dichas}`).toBe(true);
    expect(v.objetivo[0]).toBe(v.objetivo[1]);
  });

  test('nada ocurre con ella presente, midiendo, con el teléfono sonando ni en una escena de la historia', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const R = window.__rec;
      const { calma } = ctx.nivel.recuerdos!;
      ctx.jugador.teletransportar(8.5, 7.4, 0);
      await P.esperarJuego(0.3);
      const normal = calma.hay;
      const con = async (poner: () => void, quitar: () => void): Promise<boolean[]> => {
        calma.apurar();
        poner();
        await P.esperarJuego(0.3);
        const durante = [calma.hay, calma.turno];
        quitar();
        await P.esperarJuego(0.5);
        // Se acabó, pero no enseguida: la calma tiene que asentarse.
        return [...durante, calma.hay, calma.turno];
      };
      const ella = await con(
        () => {
          R.quieta = false;
          ctx.entidad.manifestar(24 * 1.3, 10.5 * 1.3, ctx);
        },
        () => {
          R.quieta = true;
          ctx.entidad.desvanecer();
        },
      );
      const telefono = ctx.nivel.telefonos[0];
      const conTelefono = await con(
        () => void telefono.llamar(ctx, { timbrazos: 4, alContestar: () => undefined }),
        () => telefono.restablecer(),
      );
      const escena = await con(
        () => ctx.progreso.marcarSilencioso('medido:401'),
        () => ctx.progreso.marcarSilencioso('encuentro_pasillo'),
      );
      ctx.progreso.marcarSilencioso('medido:402');
      await P.esperarJuego(0.3);
      return { normal, ella, conTelefono, escena, alFinal: calma.hay };
    });
    expect(v.normal).toBe(true);
    for (const caso of [v.ella, v.conTelefono, v.escena]) expect(caso).toEqual([false, false, true, false]);
    expect(v.alFinal, 'en el final del piso manda la historia').toBe(false);
  });

  test('el silencio es de verdad: ni el espejo contesta ni se cae nada hasta que se acaba', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const R = window.__rec;
      const { ritmo } = ctx.director;
      const caida = ctx.piso.mapa.recuerdos!.caida!;
      // Respiro delante del espejo hasta que ya debería contestar, y tres segundos más.
      const espejo = R.r('espejo') as RecuerdoVisto & { mias: number };
      const { x, y, z } = espejo.objetos[0].position;
      ctx.jugador.teletransportar(10.72, 2.6, 90);
      P.mirarA(x, y, z);
      ritmo.silencio = 90;
      const respire = await R.hasta(() => espejo.mias >= 3, 30);
      await P.esperarJuego(3);
      const espejoCallado = espejo.fase;
      ritmo.silencio = 0;
      const contesta = await R.hasta(() => espejo.fase === 'acompanado', 0.5);
      // Lo del estudio ya podría caerse, y ando cerca.
      ctx.jugador.teletransportar(21.5, 7.2, 180);
      ritmo.silencio = 90;
      ctx.progreso.marcarSilencioso(caida.desde);
      const plazo = R.r('caida') as RecuerdoVisto & { falta: number };
      plazo.falta = Math.min(plazo.falta, 1);
      const listo = await R.hasta(() => plazo.falta <= 0, 5);
      await P.esperarJuego(5);
      const caidaCallada = ctx.progreso.tiene(caida.bandera);
      ritmo.silencio = 0;
      const cae = await R.hasta(() => ctx.progreso.tiene(caida.bandera), 3);
      return { respire, espejoCallado, contesta, listo, caidaCallada, cae, otroSilencio: ritmo.callado };
    });
    expect(v).toEqual({ respire: true, espejoCallado: 'solo', contesta: true, listo: true, caidaCallada: false, cae: true, otroSilencio: true });
  });

  test('lo que se piensa también espera: ni un comentario ni un susto en medio de una escena (CX-32)', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const R = window.__rec;
      const { foto, zapatos } = ctx.piso.mapa.recuerdos!;
      // Como al cargar una partida guardada entre el tablero y el apagón: la foto ya cambió y las pantuflas caminaron.
      for (const b of ['recuerdo:foto1', 'recuerdo:zapatos1', 'tablero_activado']) ctx.progreso.marcarSilencioso(b);
      ctx.nivel.recuerdos!.restablecer(ctx);
      const marco = ctx.nivel.curiosos.find((c) => c.id === foto!.cual)!.objeto;
      const frente = marco.localToWorld(marco.position.clone().set(0, 0, 1));
      const mirarFoto = () => {
        ctx.jugador.teletransportar(frente.x / 1.3, frente.z / 1.3, 0);
        P.mirarA(marco.position.x, marco.position.y, marco.position.z);
      };
      const sitio = zapatos!.sitios[1];
      const mirarZapatos = () => {
        (R.r('zapatos') as unknown as { pensado: boolean }).pensado = false;
        ctx.jugador.teletransportar(sitio.x, sitio.y - 1.1, 180);
        P.mirarA(sitio.x * 1.3, 0, sitio.y * 1.3);
      };
      const estres = () => ctx.jugador.estres;
      const subio = async (mirar: () => void, segundos: number): Promise<boolean> => {
        mirar();
        let maximo = estres();
        const fin = ctx.programador.ahora + segundos;
        let subidas = 0;
        while (ctx.programador.ahora < fin) {
          if (estres() > maximo + 0.03) subidas++;
          maximo = estres();
          await P.esperarReal(15);
        }
        return subidas > 0;
      };
      R.subtitulos.length = 0;
      const enEscena = { foto: await subio(mirarFoto, 2.5), zapatos: await subio(mirarZapatos, 2.5), dicho: [...R.subtitulos] };
      // La escena termina mientras miro: el rato que llevaba no cuenta, y después sí lo piensa.
      ctx.progreso.marcarSilencioso('apagon_pasillo');
      const antes = ctx.programador.ahora;
      const zapatosDespues = await R.hasta(() => R.subtitulos.includes(sitio.dice!), 4);
      const tardo = ctx.programador.ahora - antes;
      mirarFoto();
      const fotoDespues = await R.hasta(() => R.subtitulos.includes(foto!.dice[1]), 4);
      return { enEscena, zapatosDespues, tardo, fotoDespues };
    });
    expect(v.enEscena).toEqual({ foto: false, zapatos: false, dicho: [] });
    expect([v.zapatosDespues, v.fotoDespues]).toEqual([true, true]);
    expect(v.tardo, 'empieza a contar cuando vuelve la calma').toBeGreaterThan(0.6);
  });

  test('la cinta, el teléfono, una medición y la historia: cada uno espera a quien va primero (CX-30)', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const J = window.__juego!;
      const { ctx } = J;
      const P = window.__piloto!;
      const R = window.__rec;
      const { cinta } = ctx.piso.mapa.recuerdos!;
      const t = ctx.nivel.telefonos[0];
      const tel = t as unknown as { fase: string; reloj: number; quedan: number };
      const llamadas = (J as unknown as { guion: { llamadas: { llamaEn: number | null } } }).guion.llamadas;
      const voces = (J as unknown as { ui: { hud: { dialogo: { grabadas: { sonando: { ficha: { id: string } } | null } } } } }).ui.hud.dialogo.grabadas;
      const suena = () => R.r('cinta').sonando === true;
      const aparato = ctx.nivel.interactuables.find((i) => i.id === 'cinta')!;
      const poner = async (): Promise<boolean> => {
        const m = ctx.piso.mapa.muebles.find((x) => x.id === cinta!.mueble)!;
        ctx.jugador.teletransportar(m.x + 0.95, m.y, 90);
        await P.esperarJuego(0.1);
        if (!aparato.enfocable!(ctx)) return false;
        aparato.interactuar(ctx);
        return suena();
      };
      ctx.progreso.agregarObjeto(cinta!.objeto);
      ctx.progreso.marcarSilencioso('telefono:' + t.id);
      const dicho = (texto: string) => R.subtitulos.includes(texto);
      const s: Record<string, unknown> = {};

      // 1. El teléfono ya suena: la cinta no empieza, y dice por qué.
      t.llamar(ctx, { timbrazos: 5, alContestar: () => undefined });
      s.conTelefono = [await poner(), dicho(cinta!.dice.telefono), t.sonando];
      t.callar();

      // 2. Al revés: la cinta corre y me llaman. La llamada espera; llega después de que la paro.
      s.sinTelefono = await poner();
      await P.esperarJuego(4);
      const hablaba = voces.sonando?.ficha.id;
      ctx.jugador.teletransportar(24.5, 10.5, 90);
      llamadas.llamaEn = 0.1;
      let encima = false;
      const fin = ctx.programador.ahora + 5;
      while (ctx.programador.ahora < fin) {
        encima ||= !t.libre;
        await P.esperarReal(20);
      }
      s.laLlamadaEspera = [!encima, suena(), hablaba];
      aparato.interactuar(ctx);
      s.despuesLlega = [suena(), await R.hasta(() => t.sonando, 9)];
      t.callar();
      llamadas.llamaEn = null;

      // 3. El señuelo del 117 con la cinta corriendo: sigue hasta que timbra; ahí se detiene sola y no se oyen dos voces.
      s.otraVez = await poner();
      await P.esperarJuego(1);
      Object.assign(tel, { fase: 'esperando', reloj: 0 });
      await P.esperarJuego(3);
      s.mientrasEspera = suena();
      R.ruidos.length = 0;
      s.timbra = [await R.hasta(() => t.sonando, 8), await R.hasta(() => !suena(), 0.5), dicho(cinta!.dice.sola)];
      await P.esperarJuego(5);
      s.senuelo = R.ruidos.filter((r) => r.intensidad === 0.8).length;
      s.callada = [R.ruidos.filter((r) => r.origen === 'radio').length, voces.sonando?.ficha.id ?? null];
      // Contesto: habla el teléfono, y nadie más.
      t.interactuar(ctx);
      s.habla = await R.hasta(() => (voces.sonando?.ficha.id ?? 'sg') !== 'sg' && !voces.sonando!.ficha.id.startsWith('sg-'), 6);
      s.conElAuricular = await poner();
      t.restablecer();

      // 4. Una medición la calla, y midiendo no se puede poner.
      s.paraMedir = await poner();
      await P.esperarJuego(0.5);
      const medir = ctx.nivel.puntosMedicion.find((p) => p.apartamento === '401')!;
      ctx.grabadora.iniciarMedicion(medir, ctx);
      s.midiendo = [await R.hasta(() => !suena(), 0.5), aparato.enfocable!(ctx)];
      ctx.grabadora.cancelarMedicion(ctx, null);

      // 5. La historia: si corría, se detiene; mientras dure la escena no empieza, ni entra la llamada.
      s.paraLaHistoria = await poner();
      await P.esperarJuego(0.5);
      ctx.progreso.marcarSilencioso('tablero_activado');
      s.seDetiene = await R.hasta(() => !suena(), 0.5);
      R.subtitulos.length = 0;
      R.ruidos.length = 0;
      s.enEscena = [await poner(), dicho(cinta!.dice.historia)];
      ctx.jugador.teletransportar(24.5, 10.5, 90);
      llamadas.llamaEn = 0.1;
      await P.esperarJuego(2.5);
      s.nadieLlama = [t.libre, R.ruidos.filter((r) => r.origen === 'radio').length];
      ctx.progreso.marcarSilencioso('apagon_pasillo');
      s.alTerminar = await R.hasta(() => t.sonando, 2);
      t.callar();
      llamadas.llamaEn = null;
      return s;
    });
    expect(v).toEqual({
      conTelefono: [false, true, true],
      sinTelefono: true,
      laLlamadaEspera: [true, true, 'sg-prueba'],
      despuesLlega: [false, true],
      otraVez: true,
      mientrasEspera: true,
      timbra: [true, true, true],
      senuelo: 2,
      callada: [expect.any(Number), null],
      habla: true,
      conElAuricular: false,
      paraMedir: true,
      midiendo: [true, false],
      paraLaHistoria: true,
      seDetiene: true,
      enEscena: [false, true],
      nadieLlama: [true, 0],
      alTerminar: true,
    });
    expect((v.callada as [number, null])[0], 'la cinta deja de hacer ruido en cuanto suena el teléfono').toBeLessThanOrEqual(6);
  });

  test('parar la cinta calla los golpes que faltaban, y solo está oída cuando termina la última frase (CX-31)', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const J = window.__juego!;
      const { ctx } = J;
      const P = window.__piloto!;
      const R = window.__rec;
      const { cinta } = ctx.piso.mapa.recuerdos!;
      const voces = (J as unknown as { ui: { hud: { dialogo: { grabadas: { hablando: boolean; sonando: { ficha: { id: string } } | null } } } } }).ui.hud.dialogo.grabadas;
      type Fuente = { terminada: boolean; apagando: boolean };
      const golpes: Fuente[] = [];
      const audio = ctx.audio as unknown as { reproducir(id: string, o?: object): Fuente | null };
      const original = audio.reproducir.bind(audio);
      audio.reproducir = (id, o) => {
        const f = original(id, o);
        if (f && id === 'golpe') golpes.push(f);
        return f;
      };
      const aparato = ctx.nivel.interactuables.find((i) => i.id === 'cinta')!;
      const dentro = R.r('cinta') as unknown as { espera: number; paso: number };
      const suena = () => R.r('cinta').sonando === true;
      ctx.progreso.agregarObjeto(cinta!.objeto);
      const m = ctx.piso.mapa.muebles.find((x) => x.id === cinta!.mueble)!;
      ctx.jugador.teletransportar(m.x + 0.95, m.y, 90);
      await P.esperarJuego(0.2);
      const vivos = () => golpes.filter((g) => !g.terminada && !g.apagando).length;

      // La paro con dos golpes por sonar.
      aparato.interactuar(ctx);
      dentro.paso = 1;
      dentro.espera = 0;
      await R.hasta(() => golpes.length === 3, 1);
      const pendientes = vivos();
      aparato.interactuar(ctx);
      const alParar = vivos();

      // La última frase: la cinta sigue corriendo hasta que se termina de decir, y pulsar ahí la para, no la repite.
      const ultima = cinta!.pasos.length - 1;
      const alUltimo = async (): Promise<void> => {
        aparato.interactuar(ctx);
        dentro.paso = ultima;
        dentro.espera = 0;
        await R.hasta(() => voces.hablando, 3);
      };
      await alUltimo();
      const hablando = [suena(), ctx.progreso.tiene('recuerdo:cinta_oida'), aparato.texto(ctx) === cinta!.parar];
      aparato.interactuar(ctx);
      await P.esperarJuego(0.3);
      const cortada = [suena(), voces.hablando, ctx.progreso.tiene('recuerdo:cinta_oida')];
      await P.esperarJuego(4);
      const sinPensar = R.subtitulos.includes(cinta!.dice.fin);

      // Ahora entera: se marca después de que calla la voz, y lo que se piensa llega después.
      await alUltimo();
      let marcadaHablando = false;
      const empezo = ctx.programador.ahora;
      while (suena() && ctx.programador.ahora < empezo + 12) {
        marcadaHablando ||= voces.hablando && ctx.progreso.tiene('recuerdo:cinta_oida');
        await P.esperarReal(10);
      }
      const duro = ctx.programador.ahora - empezo;
      const alAcabar = [voces.hablando, ctx.progreso.tiene('recuerdo:cinta_oida'), R.subtitulos.includes(cinta!.dice.fin)];
      const piensa = await R.hasta(() => R.subtitulos.includes(cinta!.dice.fin), 3);

      // Sin voces, la última frase dura lo que se tarda en leerla.
      const J2 = J as unknown as { ajustes: { cambiar(clave: string, valor: unknown): void } };
      J2.ajustes.cambiar('vocesNarradas', false);
      aparato.interactuar(ctx);
      dentro.paso = ultima;
      dentro.espera = 0;
      const leida = ctx.programador.ahora;
      await R.hasta(() => dentro.paso > ultima, 1);
      await R.hasta(() => !suena(), 12);
      return { pendientes, alParar, hablando, cortada, sinPensar, marcadaHablando, duro, alAcabar, piensa, leer: ctx.programador.ahora - leida };
    });
    expect(v.pendientes).toBeGreaterThanOrEqual(2);
    expect(v.alParar, 'nada queda por sonar').toBe(0);
    expect(v.hablando).toEqual([true, false, true]);
    expect(v.cortada).toEqual([false, false, false]);
    expect(v.sinPensar, 'no piensa lo que no terminó de oír').toBe(false);
    expect(v.marcadaHablando).toBe(false);
    expect(v.duro, 'la voz dura casi tres segundos').toBeGreaterThan(2.5);
    expect(v.alAcabar).toEqual([false, true, false]);
    expect(v.piensa).toBe(true);
    expect(v.leer).toBeGreaterThan(3);
    expect(v.leer).toBeLessThan(9);
  });

  test('sus gestos: ninguna mano atraviesa el piso, los pies se quedan en él, y F8 los muestra', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      ctx.jugador.teletransportar(9.8, 7.6, 0);
      interface Parte {
        medio: { children: Array<{ matrixWorld: { elements: number[] } }>; matrixWorld: { elements: number[] } };
      }
      const m = ctx.entidad.modelo as unknown as {
        raiz: { position: { set(x: number, y: number, z: number): void }; updateMatrixWorld(f: boolean): void };
        gesto: string;
        atencion: number;
        lado: number;
        forzarPose(p: string): void;
        actualizar(dt: number, marcha: number, pose: string): void;
        brazos: Parte[];
        piernas: Parte[];
        dedos: Array<{ punta: { matrixWorld: { elements: number[] } } }>;
      };
      const y = (o: { matrixWorld: { elements: number[] } }) => o.matrixWorld.elements[13];
      const ultimo = (p: Parte) => p.medio.children[p.medio.children.length - 1];
      /** La punta de la pantorrilla: 0.55 m más allá de la rodilla (la altura es la fila 1 de la matriz). */
      const pieDe = (p: Parte) => p.medio.matrixWorld.elements[13] - 0.55 * p.medio.matrixWorld.elements[5];
      m.raiz.position.set(9.6 * 1.3, 0, 5.95 * 1.3);
      m.forzarPose('quieto');
      m.raiz.updateMatrixWorld(true);
      const pie = Math.min(...m.piernas.map(pieDe));
      const salida: Array<{ gesto: string; mano: number; dedo: number; pie: number }> = [];
      for (const [pose, gesto] of [['escuchar', 'ladeo'], ['escuchar', 'mano'], ['escuchar', 'piso'], ['escuchar', 'muro'], ['escuchar', 'cara'], ['quieto', 'acecho'], ['quieto', 'erguida'], ['caminar', 'cojea']]) {
        const fila = { gesto, mano: Infinity, dedo: Infinity, pie: 0 };
        // También mientras pasa de un gesto a otro, y con la cabeza hacia los lados.
        for (const atencion of [0, 1.1, -1.1]) {
          m.gesto = gesto;
          m.atencion = atencion;
          m.lado = gesto === 'muro' ? 0.7 : 0;
          for (let i = 0; i < 40; i++) {
            m.actualizar(0.09, pose === 'caminar' ? 0.9 : 0, pose);
            m.raiz.updateMatrixWorld(true);
            fila.mano = Math.min(fila.mano, ...m.brazos.map((b) => y(ultimo(b))));
            fila.dedo = Math.min(fila.dedo, ...m.dedos.map((d) => y(d.punta)));
            // Acechando se queda a mitad de un paso, y caminando también hay un pie en el aire: ahí basta el que apoya.
            const pies = m.piernas.map((p) => Math.abs(pieDe(p) - pie));
            const enPaso = pose === 'caminar' || gesto === 'acecho';
            if (i === 39) fila.pie = Math.max(fila.pie, enPaso ? Math.min(...pies) : Math.max(...pies));
          }
        }
        salida.push(fila);
      }
      return salida;
    });
    for (const g of v) {
      expect(g.mano, `${g.gesto}: la mano`).toBeGreaterThan(0.02);
      expect(g.dedo, `${g.gesto}: los dedos`).toBeGreaterThan(-0.02);
      expect(g.pie, `${g.gesto}: los pies en el piso`).toBeLessThan(0.05);
    }

    // Desde F8, en la pausa: el maniquí aparece, hace su gesto y se va; nunca es ella.
    await page.keyboard.press('F8');
    const panel = page.getByRole('dialog', { name: 'Modo creador' });
    // Los seis de M24, las siete maneras de la mirilla, y doña Rosalba y el muro que contesta (M27).
    await expect(panel.locator('[data-recuerdo]')).toHaveCount(15);
    await panel.locator('[data-gesto="mano"]').click();
    await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
    await page.waitForFunction(() => window.__juego!.estado === 'jugando', null, { timeout: 15_000 });
    await page.waitForFunction(() => window.__juego!.ctx.entidad.modelo.gesto === 'mano');
    const e = await page.evaluate(() => ({ visible: window.__juego!.ctx.entidad.modelo.raiz.visible, fisica: window.__juego!.ctx.entidad.fisica, estado: window.__juego!.ctx.entidad.estado }));
    expect(e).toEqual({ visible: true, fisica: false, estado: 'paredes' });
  });
});
