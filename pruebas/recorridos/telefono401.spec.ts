// El teléfono del 401 y la llamada imposible (M23), en el juego real. Lo que vigilo:
// 1) la llamada llega desde otro cuarto, con ruido de verdad donde está el teléfono; se contesta, se oye y se cuelga;
// 2) nada obliga: se puede ignorar (insiste una vez y ya), colgar o irse; no cambia objetivos ni puntos de control;
// 3) sirve de señuelo con las reglas de siempre: ella va al teléfono, no a mí;
// 4) al cargar no queda nada sonando ni descolgado; y con los dedos también se puede;
// 5) las otras voces de M23: oír un documento es opcional, y los ecos suenan una vez y no hacen ruido para ella.
import { expect, test, type Browser, type BrowserContextOptions, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

interface Aparato {
  fase: string;
  libre: boolean;
  sonando: boolean;
  descolgado: boolean;
  quedan: number;
  reloj: number;
  descanso: number;
  objeto: { position: { x: number; y: number; z: number } };
  suelto: { visible: boolean };
}

declare global {
  interface Window {
    __tel: {
      t: Aparato;
      dichos: string[];
      acciones: string[];
      ruidos: Array<{ i: number; origen: string; x: number; z: number }>;
      junto(): Promise<void>;
      hasta(si: () => boolean, segundos: number): Promise<boolean>;
      ella: { quieta: boolean };
    };
  }
}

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
    const t = ctx.nivel.telefonos[0] as unknown as Aparato;
    const tel: Window['__tel'] = {
      t,
      dichos: [],
      acciones: [],
      ruidos: [],
      ella: { quieta: true },
      async junto() {
        const o = t.objeto.position;
        ctx.jugador.teletransportar(o.x / 1.3 - 0.65, o.z / 1.3, -90);
        await P.esperarJuego(0.5);
        P.mirarA(o.x, o.y + 0.06, o.z);
        await P.esperarJuego(0.15);
      },
      async hasta(si, segundos) {
        const fin = ctx.programador.ahora + segundos;
        while (!si() && ctx.programador.ahora < fin && window.__juego!.estado === 'jugando') await P.esperarReal(20);
        return si();
      },
    };
    ctx.bus.on('subtitulo', (s) => tel.dichos.push(s.texto));
    ctx.bus.on('telefono', (x) => tel.acciones.push(x.accion));
    ctx.bus.on('ruido', (r) => {
      if (r.causa === 'telefono') tel.ruidos.push({ i: r.intensidad, origen: r.origen, x: r.x, z: r.z });
    });
    window.setInterval(() => {
      ctx.director.bloquear(5);
      if (!tel.ella.quieta) return;
      ctx.entidad.puedeManifestarse = false;
      if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
    }, 100);
    window.__tel = tel;
  });
  return page;
}

test.describe('El teléfono del 401 (M23)', () => {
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

  test('suena en otro cuarto, contesto, me hablan, contengo el aire y cuelgo cuando quiero', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const { t, dichos, acciones, ruidos, junto, hasta } = window.__tel;
      // En el estudio del 403, donde se lee la nota: no hay forma de que pase al lado del teléfono.
      ctx.jugador.teletransportar(24.5, 3, 180);
      const sonados: Array<{ id: string; x?: number }> = [];
      ctx.audio.observar((id, o) => {
        if (id === 'timbre_telefono') sonados.push({ id, x: o.posicion?.x });
      });
      await P.esperarJuego(0.3);
      ctx.progreso.marcar('leyo:nota_escritorio');
      const objetivo = ctx.progreso.objetivoActual()?.id;
      const llamo = await hasta(() => t.sonando, 12);
      await P.esperarJuego(4.6);
      const timbres = { cuantos: sonados.length, enSuSitio: sonados.every((s) => s.x === t.objeto.position.x), ruidos: ruidos.map((n) => [n.i, n.origen]), aviso: dichos[0] };
      await junto();
      await P.pulsar('KeyE');
      const contesto = await hasta(() => t.descolgado, 1);
      const alContestar = ruidos.length;
      await hasta(() => dichos.some((d) => d.includes('No cuelgue')), 20);
      const cordon = t.suelto.visible;
      const calladoMientrasHablo = ruidos.length === alContestar;
      // Terminó de hablar y yo contengo el aire: del otro lado lo notan.
      await P.esperarJuego(5.4);
      P.sostener('KeyQ');
      const loNotan = await hasta(() => dichos.some((d) => d.includes('¿Por qué dejaste de respirar?')), 4);
      P.soltar('KeyQ');
      await P.esperarJuego(0.5);
      const antes = dichos.length;
      await P.pulsar('KeyE');
      const colgo = await hasta(() => t.libre, 1);
      await P.esperarJuego(9);
      return { llamo, timbres, contesto, cordon, calladoMientrasHablo, loNotan, colgo, cordonDespues: t.suelto.visible, vocesDespues: dichos.slice(antes).filter((d) => d.includes('«')), acciones: [...acciones], objetivoIgual: ctx.progreso.objetivoActual()?.id === objetivo, vivo: window.__juego!.estado };
    });
    expect(r.timbres).toMatchObject({ enSuSitio: true, aviso: '[Un teléfono suena en el 401. En este edificio no hay línea desde marzo]' });
    expect(r.timbres.cuantos).toBeGreaterThanOrEqual(2);
    for (const n of r.timbres.ruidos) expect(n).toEqual([0.8, 'entorno']);
    expect(r).toMatchObject({ llamo: true, contesto: true, cordon: true, calladoMientrasHablo: true, loNotan: true, colgo: true, cordonDespues: false, vocesDespues: [], acciones: ['llamada', 'contestada', 'colgada'], objetivoIgual: true, vivo: 'jugando' });
  });

  test('colgar calla lo que respiraba, aunque todavía no sonara; y otra partida no recuerda por dónde caminé (CX-28, CX-29)', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const { t, junto, hasta } = window.__tel;
      type Fuente = { terminada: boolean; apagando: boolean };
      const alientos: Fuente[] = [];
      const rasgunos: string[] = [];
      const audio = ctx.audio as unknown as { reproducir(id: string, o?: { retraso?: number }): Fuente | null };
      const original = audio.reproducir.bind(audio);
      audio.reproducir = (id, o) => {
        const f = original(id, o);
        if (f && o?.retraso && id.startsWith('respira_')) alientos.push(f);
        if (id === 'rasguno') rasgunos.push(id);
        return f;
      };
      const juego = window.__juego as unknown as { guion: { llamadas: { enPared: number; alPasoEnPared(): void } }; cargarDesdePunto(d: unknown): void };
      const { llamadas } = juego.guion;
      ctx.jugador.teletransportar(24.5, 3, 180);
      await P.esperarJuego(0.3);
      ctx.progreso.marcar('leyo:nota_escritorio');
      await hasta(() => t.sonando, 12);
      await junto();
      await P.pulsar('KeyE');
      await hasta(() => alientos.length >= 2, 4);
      const pendientes = alientos.map((f) => !f.terminada && !f.apagando);
      await P.pulsar('KeyE');
      await hasta(() => t.libre, 1);
      const alColgar = alientos.map((f) => f.terminada || f.apagando);
      // Segunda parte: camino pegado a la pared, y empiezo de cero.
      for (let i = 0; i < 6; i++) llamadas.alPasoEnPared();
      const antes = llamadas.enPared;
      juego.cargarDesdePunto(null);
      return { pendientes, alColgar, antes, despues: juego.guion.llamadas.enPared, rasgunos: rasgunos.length };
    });
    expect(r).toEqual({ pendientes: [true, true], alColgar: [true, true], antes: expect.any(Number), despues: 0, rasgunos: 0 });
    expect(r.antes).toBeGreaterThanOrEqual(6);
  });

  test('colgar no calla la voz de la medición, ni al probarlo sin línea ni con el 117; la suya, sí (CX-33)', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      type Turno = { ficha: { id: string }; fuente: { terminada: boolean; apagando: boolean } | null };
      const J = window.__juego as unknown as { ctx: NonNullable<Window['__juego']>['ctx']; ui: { hud: { dialogo: { grabadas: { sonando: Turno | null } } } } };
      const { ctx } = J;
      const P = window.__piloto!;
      const { t, dichos, junto, hasta } = window.__tel;
      const { grabadas } = J.ui.hud.dialogo;
      const suena = () => (grabadas.sonando?.fuente ? grabadas.sonando : null);
      const escrito = (parte: string) => [...document.querySelectorAll('.subtitulo__texto')].some((e) => e.textContent!.includes(parte));
      /** Cuelgo con esa voz sonando: ¿sigue, y sigue escrita? ¿Y llegó hasta el final? */
      const colgarCon = async () => {
        const turno = suena();
        const { fuente } = turno ?? {};
        await P.pulsar('KeyE');
        const colgado = await hasta(() => t.libre, 1);
        await P.esperarJuego(0.35);
        const r = { id: turno?.ficha.id, colgado, sigue: suena() === turno && turno !== null && !fuente!.apagando, escrita: escrito('le contestes') };
        await hasta(() => suena() !== turno, 4);
        return { ...r, cortada: fuente?.apagando ?? null };
      };
      await junto();
      // La primera vez que lo levanto no hay línea. Lo levanto justo cuando la medición del 401 llega a la voz.
      ctx.progreso.marcar('medido:401');
      const inicio = ctx.programador.ahora;
      await hasta(() => ctx.programador.ahora - inicio > 7.9, 10);
      await P.pulsar('KeyE');
      await hasta(() => t.descolgado, 1);
      await hasta(() => suena()?.ficha.id === 'p4-cinta-401', 4);
      const sinLinea = await colgarCon();
      // El 117: timbra, contesto mientras habla la cinta y cuelgo encima de ella.
      ctx.progreso.marcarSilencioso('telefono:telefono401');
      const sabe = ctx.progreso.tiene('telefono:' + (t as unknown as { id: string }).id);
      await P.esperarJuego(0.6);
      const alSonar = async () => {
        t.descanso = 0;
        await P.pulsar('KeyE');
        await hasta(() => t.fase === 'esperando', 6);
        t.reloj = 6.9;
        return hasta(() => t.sonando, 2);
      };
      const timbra = await alSonar();
      (ctx.progreso as unknown as { banderas: Set<string> }).banderas.delete('medido:401');
      ctx.progreso.marcar('medido:401');
      const otra = ctx.programador.ahora;
      await hasta(() => ctx.programador.ahora - otra > 7.2, 10);
      const antes = dichos.length;
      await P.pulsar('KeyE');
      // Del otro lado hablarían a los 1,6 s, con la cinta a la mitad: esperan a que termine.
      await hasta(() => suena()?.ficha.id === 'p4-cinta-401', 4);
      const contesto = ctx.programador.ahora;
      await P.esperarJuego(1);
      const encima = { suena: suena()?.ficha.id, descolgado: t.descolgado, hablaron: dichos.slice(antes).some((d) => d.includes('Ingeniero')) };
      const con117 = await colgarCon();
      // Si no cuelgo, hablan cuando la cinta calla; y ahí sí, colgar calla al que hablaba por el auricular.
      await P.esperarJuego(2);
      await alSonar();
      (ctx.progreso as unknown as { banderas: Set<string> }).banderas.delete('medido:401');
      ctx.progreso.marcar('medido:401');
      const tercera = ctx.programador.ahora;
      await hasta(() => ctx.programador.ahora - tercera > 7.2, 10);
      await P.pulsar('KeyE');
      const orden: string[] = [];
      await hasta(() => {
        const id = suena()?.ficha.id;
        if (id && orden.at(-1) !== id) orden.push(id);
        return orden.length >= 2;
      }, 9);
      const suya = await colgarCon();
      return { sinLinea, sabe, timbra, encima, contesto: contesto - otra, con117, orden, suya, quedoEscrita: escrito('Portería') };
    });
    const caso = JSON.stringify(r);
    expect(r.sinLinea, caso).toEqual({ id: 'p4-cinta-401', colgado: true, sigue: true, escrita: true, cortada: false });
    expect(r, caso).toMatchObject({ sabe: true, timbra: true, encima: { suena: 'p4-cinta-401', descolgado: true, hablaron: false }, orden: ['p4-cinta-401', 'aurelio-citofono'], quedoEscrita: false });
    expect(r.con117, caso).toEqual({ id: 'p4-cinta-401', colgado: true, sigue: true, escrita: true, cortada: false });
    expect(r.suya, caso).toMatchObject({ id: 'aurelio-citofono', colgado: true, sigue: false, cortada: true });
  });

  test('si no contesto insiste una sola vez, y no hace falta para nada', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const { ctx } = J;
      const P = window.__piloto!;
      const { t, acciones, hasta } = window.__tel;
      const llamadas = (J as unknown as { guion: { llamadas: { llamaEn: number | null } } }).guion.llamadas;
      ctx.jugador.teletransportar(24.5, 3, 180);
      await P.esperarJuego(0.2);
      ctx.progreso.marcar('leyo:nota_escritorio');
      const vueltas: Array<number | null> = [];
      for (let i = 0; i < 2; i++) {
        await hasta(() => t.sonando, 12);
        t.quedan = Math.min(t.quedan, 1);
        await hasta(() => t.libre, 12);
        vueltas.push(llamadas.llamaEn === null ? null : Math.round(llamadas.llamaEn));
        if (llamadas.llamaEn !== null) llamadas.llamaEn = 1;
      }
      await P.esperarJuego(3);
      return { acciones: [...acciones], vueltas, libre: t.libre, banderas: ['telefono401:llamaron', 'telefono401:conteste'].map((b) => ctx.progreso.tiene(b)), objetivo: ctx.progreso.objetivoActual()?.id };
    });
    expect(r).toMatchObject({ acciones: ['llamada', 'ignorada', 'llamada', 'ignorada'], vueltas: [45, null], libre: true, banderas: [true, false] });
    // El objetivo es el del piso, no el teléfono.
    expect(r.objetivo).not.toContain('telefono');
  });

  test('lo hago sonar yo, da ocupado, irme lo tumba, y al volver al punto de control queda colgado', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const { t, dichos, acciones, ruidos, junto, hasta } = window.__tel;
      await junto();
      // La primera vez: no hay línea, y el papel cuenta el truco.
      await P.pulsar('KeyE');
      await hasta(() => t.descolgado, 1);
      await hasta(() => dichos.some((d) => d.includes('117')), 4);
      const sinLinea = [...dichos];
      const soloCuelga = await hasta(() => t.libre, 5);
      // Marco: gira el disco, y al rato timbra solo. Me da tiempo de irme.
      await P.pulsar('KeyE');
      const marcado = ctx.programador.ahora;
      await hasta(() => t.sonando, 16);
      const tardo = ctx.programador.ahora - marcado;
      await P.pulsar('KeyE');
      await hasta(() => t.descolgado, 1);
      const hernando = await hasta(() => dichos.some((d) => d.includes('¿Quién lo llamó?')), 4);
      const o = t.objeto.position;
      P.mirarA(o.x - 4, 1.5, o.z);
      P.sostener('KeyW');
      const cayo = await hasta(() => acciones.includes('caida'), 5);
      P.soltar('KeyW');
      const lejos = Math.hypot(ctx.jugador.posicion.x - o.x, ctx.jugador.posicion.z - o.z);
      await junto();
      await P.pulsar('KeyE');
      await P.esperarJuego(0.2);
      const ocupado = dichos.at(-1);
      return { sinLinea, soloCuelga, tardo, hernando, cayo, lejos, ocupado, descanso: t.descanso, mios: ruidos.filter((n) => n.origen === 'jugador').map((n) => n.i) };
    });
    expect(r.sinLinea).toEqual(['[No hay tono. Ni siquiera el soplo de la línea]', 'En el papel, con letra temblorosa: «117 y colgar. Suena solo. Él viene a contestar.»']);
    expect(r).toMatchObject({ soloCuelga: true, hernando: true, cayo: true, ocupado: '[Da ocupado]', mios: [0.15, 0.22] });
    expect(r.tardo).toBeGreaterThan(9);
    expect(r.lejos).toBeLessThan(2.1);
    // Con el auricular en la mano vuelvo al último punto de control: colgado, callado y sin cordón suelto.
    await page.evaluate(async () => {
      const { t, junto, hasta } = window.__tel;
      t.descanso = 0;
      await junto();
      await window.__piloto!.pulsar('KeyE');
      await hasta(() => t.sonando, 16);
      await window.__piloto!.pulsar('KeyE');
      await hasta(() => t.descolgado, 1);
      (window.__juego as unknown as { comenzar(d: null, o: string): void }).comenzar(null, 'continuar');
    });
    await page.waitForFunction(() => window.__juego?.estado === 'jugando');
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => ({ fase: window.__tel.t.fase, cordon: window.__tel.t.suelto.visible, voz: (window.__juego as unknown as { ui: { hud: { dialogo: { grabadas: { hablando: boolean } } } } }).ui.hud.dialogo.grabadas.hablando }))).toEqual({ fase: 'reposo', cordon: false, voz: false });
  });

  test('de señuelo: ella camina hasta el teléfono, no hacia mí', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const { t, hasta, ella } = window.__tel;
      const { entidad, jugador } = ctx;
      const o = t.objeto.position;
      // Yo, lejos (la cocina del 403) y quieto. Ella, de pie en el pasillo, a mitad de camino.
      jugador.teletransportar(18, 2.5, 180);
      await P.esperarJuego(0.3);
      ella.quieta = false;
      entidad.puedeManifestarse = true;
      entidad.manifestar(15.5 * 1.3, 10.5 * 1.3, ctx);
      entidad.memoria.registrarRuido(15.5 * 1.3, 10.5 * 1.3, 0.2, ctx.programador.ahora, null);
      entidad.cambiarEstado('investigando', ctx);
      ctx.progreso.marcarSilencioso('telefono:telefono401');
      const inicio = entidad.distanciaAlJugador(ctx);
      const salio = { x: entidad.posicion.x, z: entidad.posicion.z };
      Object.assign(t, { fase: 'esperando', reloj: 99 });
      const lejosAntes = Math.hypot(salio.x - o.x, salio.z - o.z);
      let cerca = Infinity;
      await hasta(() => {
        cerca = Math.min(cerca, Math.hypot(entidad.posicion.x - o.x, entidad.posicion.z - o.z));
        return cerca < 1.6;
      }, 50);
      return { inicio, lejosAntes, cerca, estado: String(entidad.estado), aMi: entidad.distanciaAlJugador(ctx), vivo: window.__juego!.estado };
    });
    expect(r.lejosAntes).toBeGreaterThan(4);
    expect(r.cerca, JSON.stringify(r)).toBeLessThan(1.6);
    expect(r.estado).not.toBe('cazando');
    expect(r.vivo).toBe('jugando');
  });

  test('al medir el 402 el teléfono se calla, y ella viene a escucharme a mí', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const { t, hasta, ella, ruidos, acciones } = window.__tel;
      const { entidad } = ctx;
      for (const b of ['leyo:orden_trabajo', 'medido:401', 'medido:403', 'encuentro_pasillo', 'leyo:nota_escritorio', 'objeto:llave_402', 'tablero_activado', 'apagon_pasillo']) ctx.progreso.marcarSilencioso(b);
      const x = ctx.nivel.interactuables.find((i) => i.id === 'medir402')!.objeto.position;
      ctx.jugador.teletransportar(14.5, 13.8, 0);
      await P.esperarJuego(0.4);
      P.mirarA(x.x, 0, x.z);
      ctx.jugador.pitch = -1.2;
      Object.assign(t, { fase: 'esperando', reloj: 99 });
      const sonaba = await hasta(() => t.sonando && ruidos.length > 0, 2);
      let llego = false;
      ctx.bus.on('encuentro', (e) => (llego ||= e.estado === 'inicio'));
      await P.esperarJuego(0.3);
      entidad.memoria.registrarRuido(t.objeto.position.x, t.objeto.position.z, 0.5, ctx.programador.ahora, null, { origen: 'entorno', causa: 'telefono' });
      ella.quieta = false;
      P.sostener('KeyQ');
      await P.pulsar('KeyE');
      const midiendo = await hasta(() => ctx.grabadora.midiendo !== null, 2);
      const callado = t.libre;
      const antes = ruidos.length;
      await hasta(() => llego, 6);
      P.soltar('KeyQ');
      return { sonaba, midiendo, callado, llego, masTimbres: ruidos.length - antes, acciones };
    });
    expect(r).toMatchObject({ sonaba: true, midiendo: true, callado: true, llego: true, masTimbres: 0 });
  });

  test('con los dedos: contestar y colgar son botones que se tocan', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores, { hasTouch: true, isMobile: true, viewport: { width: 915, height: 412 } });
    await page.evaluate(async () => {
      const { t, junto } = window.__tel;
      window.__juego!.ctx.progreso.marcarSilencioso('telefono:telefono401');
      await junto();
      Object.assign(t, { fase: 'esperando', reloj: 99 });
    });
    await page.getByRole('button', { name: 'Contestar el teléfono' }).tap();
    const colgar = page.getByRole('button', { name: 'Colgar', exact: true });
    await expect(colgar).toBeVisible();
    expect(await page.evaluate(() => window.__tel.t.descolgado)).toBe(true);
    await colgar.tap();
    expect(await page.evaluate(() => window.__tel.hasta(() => window.__tel.t.libre, 1))).toBe(true);
  });

  test('oír un documento es opcional, y los ecos suenan una vez sin hacer ruido para ella', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    // Piso 3, con la escena del modo creador (sin caminar los tres pisos).
    await page.keyboard.press('F8');
    await page.getByRole('button', { name: 'Junta las hojas del cuaderno de Andrés, el niño del 302' }).click();
    await page.waitForFunction(() => window.__juego?.estado === 'jugando' && window.__juego.ctx.piso.id === 'piso3');
    const eco = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const oidos: Array<{ texto: string; posicion: boolean }> = [];
      let ruidos = 0;
      ctx.bus.on('subtitulo', (s) => oidos.push({ texto: s.texto, posicion: !!s.posicion }));
      ctx.bus.on('ruido', (r) => {
        if (r.causa !== 'respiracion' && r.causa !== 'paso') ruidos++;
      });
      const calma = window.setInterval(() => {
        ctx.director.bloquear(5);
        ctx.entidad.puedeManifestarse = false;
        if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
      }, 100);
      ctx.progreso.marcarSilencioso('golpe:llegada');
      ctx.progreso.marcarSilencioso('leyo:libreta_302');
      // Aquí mido el eco solo. Con Andrés golpeando en ese cuarto, el eco espera a que termine: coro.spec.ts (M27).
      ctx.progreso.marcarSilencioso('coro:andres');
      const cuantos = () => oidos.filter((o) => o.texto.includes('derechito')).length;
      ctx.jugador.teletransportar(10.5, 17.6, 0);
      await P.esperarJuego(4);
      const antesDeTiempo = cuantos();
      await P.esperarJuego(2.2);
      const suena = cuantos();
      ctx.jugador.teletransportar(14.5, 14, 0);
      await P.esperarJuego(0.5);
      ctx.jugador.teletransportar(10.5, 17.6, 0);
      await P.esperarJuego(6);
      window.clearInterval(calma);
      return { antesDeTiempo, suena, otraVez: cuantos(), conLugar: oidos.find((o) => o.texto.includes('derechito'))?.posicion, ruidos };
    });
    expect(eco).toEqual({ antesDeTiempo: 0, suena: 1, otraVez: 1, conLugar: true, ruidos: 0 });
    // «Son las tuberías» también se dice en una cinta: eso no hace que la orden de trabajo se pueda oír.
    const paginas = await page.evaluate(() => {
      const d = (window.__juego as unknown as { ui: { hud: { dialogo: { leido(t: string): ReadonlyArray<{ id: string }> } } } }).ui.hud.dialogo;
      return { orden: d.leido('Si oye golpes, son las tuberías.\n\nSon las tuberías.').length };
    });
    expect(paginas).toEqual({ orden: 0 });
    // El documento no habla solo; el botón lo dice, y cerrar lo calla.
    const hablando = () => page.evaluate(() => (window.__juego as unknown as { ui: { hud: { dialogo: { grabadas: { hablando: boolean } } } } }).ui.hud.dialogo.grabadas.hablando);
    const escuchar = page.locator('.lector__escuchar');
    await page.evaluate(() => (window.__juego as unknown as { ui: { mostrarDocumento(id: string, f: () => void): void } }).ui.mostrarDocumento('hoja_301', () => undefined));
    await expect(escuchar).toBeVisible();
    await expect(escuchar).toHaveText('Escuchar');
    expect(await hablando()).toBe(false);
    await escuchar.click();
    await expect.poll(hablando).toBe(true);
    await expect(escuchar).toHaveText('Callar');
    await page.getByRole('button', { name: 'Cerrar documento' }).click();
    expect(await hablando()).toBe(false);
  });
});
