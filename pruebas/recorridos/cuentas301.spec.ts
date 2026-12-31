// LAS CUENTAS DE DOÑA INÉS (301, M26), en el juego real. Lo que vigilo:
// 1) de principio a fin: el cuaderno trae una hora que no ha pasado; le doy cuerda al reloj, dan las tres (y ella las oye),
//    suena una de más dentro del muro, alguien habla, y el cuaderno y la respuesta sin terminar se completan solos, en el
//    orden en que ocurrió todo. La historia no cambia;
// 2) si no estoy a las tres, la hora se pierde sin castigo: el reloj vuelve a parar donde estaba, sin que lo vea;
// 3) una escena, el teléfono, una medición o ella con cuerpo van primero: el reloj espera a un paso de la hora;
// 4) lo que se debe: una vez, el televisor se prende a todo volumen. Solo si ella me busca de cerca y lo va a oír. No la toco:
//    va porque lo oye. Y un ruido ajeno en medio de un encuentro la aleja de verdad (antes empezaba otro en el mismo
//    instante y no se iba nunca);
// 5) y también van primero DESPUÉS de empezar (CX-35): a mitad de las campanadas, de la voz o del televisor, se calla ahí
//    mismo, no lo anota como que no la esperé, y se puede repetir sin perder nada;
// 6) guardar y cargar; todo está al alcance; en inglés no queda nada en español; y F8 lo trae.
import { expect, test, type Browser, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

declare global {
  interface Window {
    __c301: {
      reloj: { fase: string; minutos: number; objeto: { position: { x: number; y: number; z: number } }; interactuar(ctx: unknown): void; enfocable(ctx: unknown): boolean };
      tele: { encendido: boolean; brilloActual: number; objeto: { position: { x: number; z: number } } };
      /** El director y ella no intervienen (salvo que una prueba los necesite). */
      quieta: boolean;
      aguanta: boolean;
      t(): number;
      correr(segundos: number, hasta?: () => boolean): boolean;
      apurar(cual: string): void;
      cuaderno(): string[];
      dichos: string[];
      oidos: string[];
      ruidos: Array<{ origen: string; causa: string; intensidad: number }>;
      sonidos: Array<{ id: string; t: number; dentro: boolean }>;
    };
  }
}

const HORA = 'recuerdo:hora';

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
  await cargar(page, banderas);
  await page.evaluate(() => {
    const J = window.__juego as unknown as { ctx: NonNullable<Window['__juego']>['ctx']; bucle: { detener(): void }; actualizarJuego(dt: number): void };
    const { ctx } = J;
    J.bucle.detener();
    let t = 0;
    const dichos: string[] = [];
    const oidos: string[] = [];
    const ruidos: Window['__c301']['ruidos'] = [];
    const sonidos: Window['__c301']['sonidos'] = [];
    ctx.bus.on('subtitulo', (s) => void dichos.push(s.texto));
    ctx.bus.on('sonido-relevante', (s) => void oidos.push(s.descripcion));
    ctx.bus.on('ruido', (r) => void ruidos.push({ origen: r.origen, causa: r.causa, intensidad: r.intensidad }));
    const audio = ctx.audio as unknown as { reproducir(id: string, o?: { dentroPared?: boolean }): unknown };
    const reproducir = audio.reproducir.bind(audio);
    audio.reproducir = (id, o = {}) => {
      sonidos.push({ id, t, dentro: o.dentroPared === true });
      return reproducir(id, o);
    };
    const { respiracion } = ctx.jugador as unknown as { respiracion: { actualizar(dt: number, quiere: boolean, ...x: unknown[]): void } };
    const respirar = respiracion.actualizar.bind(respiracion);
    respiracion.actualizar = (dt, _quiere, ...x) => respirar(dt, window.__c301.aguanta, ...x);
    window.__c301 = {
      get reloj() {
        return ctx.nivel.recuerdos!.todos.find((r) => r.id === 'hora') as unknown as Window['__c301']['reloj'];
      },
      get tele() {
        return ctx.nivel.televisores[0] as unknown as Window['__c301']['tele'];
      },
      quieta: true,
      aguanta: false,
      t: () => t,
      correr(segundos, hasta) {
        for (const fin = t + segundos; t < fin; ) {
          ctx.director.bloquear(5);
          if (window.__c301.quieta) {
            ctx.entidad.puedeManifestarse = false;
            if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
          }
          J.actualizarJuego(0.05);
          t += 0.05;
          if (hasta?.()) return true;
        }
        return false;
      },
      apurar: (cual) => ctx.nivel.recuerdos!.apurar('hora', ctx, cual),
      cuaderno: () => ctx.progreso.documento(ctx.piso.documentos.cuentas_301)!.paginas[3].split('\u2029').map((x) => x.trim()),
      dichos,
      oidos,
      ruidos,
      sonidos,
    };
    ctx.linterna.encendida = true;
    window.__c301.correr(1);
  });
  return page;
}

async function cargar(page: Page, banderas: string[]): Promise<void> {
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
}

test.describe('Las cuentas de doña Inés', () => {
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

  test('de principio a fin: la cuerda, las tres, una de más, la voz, y el cuaderno que se completa solo', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(() => {
      const J = window.__juego!;
      const { ctx } = J;
      const R = window.__c301;
      const s: Record<string, unknown> = {};
      const objetivo = () => document.querySelector('.hud__objetivo')?.textContent ?? '';
      s.objetivo = objetivo();
      s.antes = R.cuaderno();
      ctx.jugador.teletransportar(9.4, 6.1, 5);
      R.correr(0.3);
      const p = R.reloj.objeto.position;
      window.__piloto!.mirarA(p.x, p.y, p.z);
      R.correr(0.3);
      s.enfocado = J.interaccion.enfocado?.id;
      s.parado = [R.reloj.fase, R.reloj.minutos];
      R.reloj.interactuar(ctx);
      R.correr(30);
      const medio = R.sonidos.filter((x) => x.id === 'tictac').length;
      s.anda = [R.reloj.fase, medio > 20, R.reloj.minutos > 178.4 && R.reloj.minutos < 180];
      // Tocarlo otra vez no lo apura.
      R.reloj.interactuar(ctx);
      s.falta = R.dichos.at(-1);
      const antesDeLasTres = R.ruidos.filter((r) => r.causa === 'maquina').length;
      s.da = R.correr(90, () => R.reloj.fase === 'da');
      s.habla = R.correr(12, () => R.reloj.fase === 'habla');
      const campanas = R.sonidos.filter((x) => x.id === 'campanada');
      s.campanadas = campanas.length;
      s.laOyen = R.ruidos.filter((r) => r.causa === 'maquina').length - antesDeLasTres;
      s.fuerza = [...new Set(R.ruidos.filter((r) => r.causa === 'maquina').map((r) => r.intensidad))];
      s.demas = R.sonidos.some((x) => x.id === 'golpe' && x.dentro && x.t > campanas.at(-1)!.t);
      s.cumple = R.correr(12, () => R.reloj.fase === 'cumplida');
      let prendio = false;
      R.correr(1.5, () => (prendio ||= R.tele.brilloActual > 0.1));
      R.correr(4);
      s.tele = [prendio, R.tele.encendido];
      s.voz = R.dichos.filter((d) => d.includes('Ya me metí')).length;
      s.despues = R.cuaderno();
      s.hoja = ctx.progreso.documento(ctx.piso.documentos.hoja_301)!.paginas[1];
      s.final = [R.reloj.minutos, objetivo()];
      return s;
    });
    expect(v.enfocado).toBe('hora');
    expect(v.parado).toEqual(['parado', 178.4]);
    expect(v.anda).toEqual(['anda', true, true]);
    expect(v.falta).toBe('Falta poco para las tres.');
    expect([v.da, v.habla, v.cumple]).toEqual([true, true, true]);
    expect(v.campanadas).toBe(3);
    expect(v.laOyen, 'cada campanada es un ruido de verdad').toBe(3);
    expect(v.fuerza).toEqual([0.55]);
    expect(v.demas, 'la de más suena dentro del muro').toBe(true);
    expect(v.voz).toBe(1);
    expect(v.tele, 'se asoma y se apaga').toEqual([true, false]);
    expect((v.antes as string[]).at(-1)).toContain('Le da cuerda a mi reloj y se queda a oír');
    expect((v.despues as string[]).at(-1)).toBe('3:00 — Me metí.');
    expect((v.despues as string[]).join(' ')).not.toContain('Le da cuerda a mi reloj');
    expect(v.hoja).toContain('Sí podía.');
    expect((v.final as [number, string])[0]).toBe(180);
    expect((v.final as [number, string])[1], 'la historia no cambia').toBe(v.objetivo);
  });

  test('si no estoy a las tres, el reloj vuelve a parar sin que lo vea; y se puede intentar otra vez', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const R = window.__c301;
      const s: Record<string, unknown> = {};
      ctx.jugador.teletransportar(16.5, 10.5, -90);
      R.apurar('da');
      s.pasa = R.correr(60, () => R.reloj.fase === 'vuelve' || R.reloj.fase === 'parado');
      s.voz = R.dichos.filter((d) => d.includes('Ya me metí')).length;
      R.correr(1);
      s.vuelve = [R.reloj.fase, R.reloj.minutos];
      s.anotado = R.cuaderno().slice(-2);
      // Otra vez, ahora mirándolo cuando se pierde: no se mueve mientras lo miro.
      ctx.jugador.teletransportar(9.6, 6.4, 15);
      R.apurar('da');
      R.correr(60, () => R.reloj.fase === 'habla');
      ctx.entidad.fisica = true; // Ella salió justo antes de la voz.
      const p = R.reloj.objeto.position;
      window.__piloto!.mirarA(p.x, p.y, p.z);
      R.quieta = false;
      R.correr(4, () => R.reloj.fase === 'vuelve');
      ctx.entidad.fisica = false;
      R.quieta = true;
      R.correr(3);
      s.mirando = [R.reloj.fase, R.reloj.minutos];
      ctx.jugador.yaw += Math.PI;
      R.correr(1);
      s.deEspaldas = [R.reloj.fase, R.reloj.minutos];
      R.apurar('da');
      s.alFin = R.correr(60, () => R.reloj.fase === 'cumplida');
      s.voces = R.dichos.filter((d) => d.includes('Ya me metí')).length;
      return s;
    });
    expect(v.pasa).toBe(true);
    expect(v.voz, 'sin nadie que oiga, nadie habla').toBe(0);
    expect(v.vuelve).toEqual(['parado', 178.4]);
    expect((v.anotado as string[])[0]).toContain('No me esperó');
    expect((v.anotado as string[])[1]).toContain('Le da cuerda a mi reloj');
    expect(v.mirando).toEqual(['vuelve', 180]);
    expect(v.deEspaldas).toEqual(['parado', 178.4]);
    expect(v.alFin).toBe(true);
    expect(v.voces).toBe(1);
  });

  test('una escena, una medición, el teléfono o ella van primero: el reloj espera a un paso de la hora', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const R = window.__c301;
      const s: Record<string, unknown> = {};
      const olvidar = (b: string) => (ctx.progreso as unknown as { banderas: Set<string> }).banderas.delete(b);
      ctx.jugador.teletransportar(9.6, 6.4, 15);
      R.correr(0.2);
      // Medí el dormitorio del 302 y todavía no he puesto la cinta.
      const [desde] = ctx.piso.mapa.escenas![1];
      ctx.progreso.marcarSilencioso(desde);
      R.reloj.interactuar(ctx);
      s.enEscena = [R.reloj.fase, R.dichos.at(-1)];
      R.apurar('da');
      R.correr(25);
      s.esperaEscena = [R.reloj.fase, R.reloj.minutos < 180];
      olvidar(desde);
      // Ella, con cuerpo, al otro lado del piso.
      R.quieta = false;
      ctx.entidad.fisica = true;
      const { actualizar } = ctx.entidad;
      ctx.entidad.actualizar = () => undefined;
      R.correr(25);
      s.esperaElla = [R.reloj.fase, R.reloj.minutos < 180];
      ctx.entidad.fisica = false;
      ctx.entidad.actualizar = actualizar;
      R.quieta = true;
      ctx.jugador.teletransportar(9.4, 6.1, 5);
      R.correr(0.2);
      s.enfocable = R.reloj.enfocable(ctx);
      const { grabadora } = ctx as unknown as { grabadora: { midiendo: unknown } };
      grabadora.midiendo = { id: 'x' };
      s.midiendo = R.reloj.enfocable(ctx);
      grabadora.midiendo = null;
      s.da = R.correr(60, () => R.reloj.fase === 'da');
      s.ocupado = ctx.nivel.ocupado;
      return s;
    });
    expect(v.enEscena).toEqual(['parado', 'Ahora no. Tengo que salir de aquí.']);
    expect(v.esperaEscena).toEqual(['anda', true]);
    expect(v.esperaElla).toEqual(['anda', true]);
    expect([v.enfocable, v.midiendo]).toEqual([true, false]);
    expect(v.da, 'en cuanto puede, da la hora').toBe(true);
    expect(v.ocupado, 'mientras la da, el teléfono y lo demás esperan').toBe(true);
  });

  test('a mitad de las campanadas empiezo a medir, o empieza una escena: se callan, no me lo cobra y se repite entera (CX-35)', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const R = window.__c301;
      const s: Record<string, unknown> = {};
      const banderas = (ctx.progreso as unknown as { banderas: Set<string> }).banderas;
      const deElla = () => ({ ruidos: R.ruidos.filter((r) => r.causa === 'maquina').length, golpes: R.sonidos.filter((x) => x.id === 'campanada' || (x.id === 'golpe' && x.dentro)).length });
      const enLaX = () => {
        ctx.jugador.teletransportar(11.5, 17.75, 180);
        R.correr(0.3);
      };
      const medir = () => {
        ctx.jugador.respiracion.reiniciar();
        R.aguanta = true;
        R.correr(0.1);
        punto.interactuar(ctx);
      };
      // Con la libreta junta, la X del 302 se puede medir. La puse a andar y me fui a medir: suena la primera y empiezo.
      for (const o of ctx.piso.objetivos) if (o.bandera && o.bandera !== 'medido:302' && !banderas.has('medido:302')) {
        if (ctx.progreso.objetivoActual()?.bandera === 'medido:302') break;
        ctx.progreso.marcarSilencioso(o.bandera);
      }
      s.objetivo = ctx.progreso.objetivoActual()?.bandera;
      const punto = ctx.nivel.interactuables.find((i) => i.id === 'medir302') as unknown as { interactuar(c: unknown): void };
      enLaX();
      R.apurar('da');
      R.correr(60, () => R.sonidos.some((x) => x.id === 'campanada'));
      const antes = deElla();
      medir();
      s.midiendo = ctx.grabadora.midiendo !== null;
      R.correr(12, () => banderas.has('medido:302'));
      s.midio = banderas.has('medido:302');
      // Y ya en la escena de la cinta, tampoco el golpe de más.
      R.correr(8);
      const despues = deElla();
      s.nada = [despues.ruidos - antes.ruidos, R.sonidos.filter((x) => x.id === 'campanada').length, banderas.has('recuerdo:hora_perdida'), banderas.has('recuerdo:hora')];
      s.vuelve = [R.reloj.fase, R.reloj.minutos];
      // Al revés: ya mido cuando le toca dar la hora.
      for (const b of ['medido:302', 'cinta:302', 'pasillo:302']) banderas.delete(b);
      ctx.nivel.interactuables.find((i) => i.id === 'medir302')!.restablecer?.(ctx);
      R.aguanta = false;
      enLaX();
      R.apurar('da');
      R.correr(5.5);
      medir();
      s.alReves = [ctx.grabadora.midiendo !== null, R.correr(5.5, () => R.reloj.fase === 'da'), ctx.grabadora.midiendo !== null, R.reloj.fase];
      ctx.grabadora.cancelarMedicion(ctx, null);
      R.aguanta = false;
      for (const b of ['medido:302', 'cinta:302', 'pasillo:302']) banderas.add(b);
      // El teléfono, a mitad de la voz (aquí no hay ninguno: pongo uno que suena).
      ctx.jugador.teletransportar(9.6, 6.4, 15);
      const voces = () => R.dichos.filter((d) => d.includes('Ya me metí')).length;
      const cortadas: string[] = [];
      ctx.bus.on('voz-cortada', (x) => void cortadas.push(x.texto));
      R.correr(60, () => voces() === 1);
      R.correr(1);
      const telefonos = ctx.nivel.telefonos as unknown as unknown[];
      telefonos.push({ libre: false, actualizar: () => undefined, restablecer: () => undefined });
      R.correr(0.1);
      s.telefono = [R.reloj.fase, cortadas.length, banderas.has('recuerdo:hora')];
      telefonos.pop();
      ctx.jugador.yaw += Math.PI;
      R.correr(1);
      s.listo = [R.reloj.fase, R.cuaderno().at(-1)];
      // Y otra vez, entera: la recompensa sigue ahí.
      R.apurar('da');
      s.entera = [R.correr(60, () => R.reloj.fase === 'cumplida'), voces(), banderas.has('recuerdo:hora'), R.cuaderno().at(-1)];
      return s;
    });
    expect(v.objetivo).toBe('medido:302');
    expect([v.midiendo, v.midio]).toEqual([true, true]);
    expect(v.nada, 'ni un ruido, ni una campanada más; ni perdida ni cobrada').toEqual([0, 1, false, false]);
    expect(v.vuelve).toEqual(['parado', 178.4]);
    expect(v.alReves, 'midiendo, no da la hora').toEqual([true, false, true, 'anda']);
    expect(v.telefono).toEqual(['vuelve', 1, false]);
    expect((v.listo as string[])[0]).toBe('parado');
    expect((v.listo as string[])[1]).toContain('Le da cuerda a mi reloj');
    expect(v.entera).toEqual([true, 2, true, '3:00 — Me metí.']);
  });

  test('morir, cargar o cambiar de piso a mitad de las campanadas las calla; el televisor cede y lo sigue debiendo', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(() => {
      const J = window.__juego as unknown as { ctx: NonNullable<Window['__juego']>['ctx']; actualizarJuego(dt: number): void };
      const { ctx } = J;
      const R = window.__c301;
      const s: Record<string, unknown> = {};
      const C = 1.3;
      const banderas = (ctx.progreso as unknown as { banderas: Set<string> }).banderas;
      const campanas = () => R.sonidos.filter((x) => x.id === 'campanada').length;
      ctx.jugador.teletransportar(9.6, 6.4, 15);
      R.apurar('da');
      R.correr(60, () => campanas() === 1);
      ctx.nivel.recuerdos!.restablecer(ctx);
      R.correr(8);
      s.trasMorir = [R.reloj.fase, campanas(), banderas.has('recuerdo:hora_perdida')];
      // El televisor, y a los dos segundos empieza una escena.
      banderas.add('recuerdo:hora');
      ctx.nivel.recuerdos!.restablecer(ctx);
      const E = ctx.entidad;
      const poner = () => {
        E.reiniciar(2 * C, 9 * C, ctx);
        ctx.jugador.teletransportar(12.5, 10.5, 90);
        ctx.jugador.respiracion.reiniciar();
        R.quieta = false;
        R.aguanta = true;
        ctx.nivel.puertas.find((p) => p.id === 'p301')!.fijarInstantaneo(true);
        E.manifestar(9.5 * C, 10.5 * C, ctx);
        const r = { x: 12.5 * C, z: 10.5 * C, intensidad: 0.4, origen: 'jugador', causa: 'otro' } as const;
        E.memoria.registrarRuido(r.x, r.z, 0.4, ctx.programador.ahora, r, r);
        E.cambiarEstado('investigando', ctx);
      };
      const gritos = () => R.ruidos.filter((r) => r.causa === 'televisor').length;
      const [desde] = ctx.piso.mapa.escenas![1];
      banderas.add(desde);
      poner();
      R.correr(5);
      s.conEscenaNoSePrende = gritos();
      banderas.delete(desde);
      poner();
      R.correr(8, () => gritos() >= 2);
      banderas.add(desde);
      R.correr(3);
      s.cede = [gritos(), banderas.has('recuerdo:hora_tele')];
      banderas.delete(desde);
      R.quieta = true;
      R.correr(1);
      R.quieta = false;
      poner();
      R.correr(14, () => banderas.has('recuerdo:hora_tele'));
      s.alFin = [gritos() >= 4, banderas.has('recuerdo:hora_tele')];
      return s;
    });
    expect(v.trasMorir).toEqual(['parado', 1, false]);
    expect(v.conEscenaNoSePrende).toBe(0);
    expect(v.cede, 'dos gritos y se calla; la deuda sigue').toEqual([2, false]);
    expect(v.alFin).toEqual([true, true]);
    // De verdad: sale del piso con el reloj dando, y al volver está parado y mudo.
    await page.evaluate(() => {
      const { ctx } = window.__juego!;
      (ctx.progreso as unknown as { banderas: Set<string> }).banderas.delete('recuerdo:hora');
      ctx.nivel.recuerdos!.restablecer(ctx);
      ctx.jugador.teletransportar(9.6, 6.4, 15);
      window.__c301.quieta = true;
      window.__c301.apurar('da');
      window.__c301.correr(60, () => window.__c301.reloj.fase === 'da');
    });
    const sonaban = await page.evaluate(() => window.__c301.sonidos.filter((x) => x.id === 'campanada').length);
    await cargar(page, []);
    const luego = await page.evaluate(() => {
      window.__c301.correr(8);
      return [window.__c301.reloj.fase, window.__c301.sonidos.filter((x) => x.id === 'campanada').length];
    });
    expect(luego).toEqual(['parado', sonaban]);
  });

  test('lo que se debe: una vez, solo si me busca de cerca y lo va a oír; ella va porque lo oye', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const R = window.__c301;
      const C = 1.3;
      const s: Record<string, unknown> = {};
      const banderas = (ctx.progreso as unknown as { banderas: Set<string> }).banderas;
      const E = ctx.entidad;
      const lejosDeLaTele = () => Math.hypot(E.posicion.x - R.tele.objeto.position.x, E.posicion.z - R.tele.objeto.position.z);
      const TELE = 'recuerdo:hora_tele';
      /** Yo en el pasillo, con el aire contenido; ella a unos pasos, buscándome (o ya cazando). */
      const poner = (x: number, z: number, ex: number, ez: number, estado: 'investigando' | 'cazando') => {
        E.reiniciar(2 * C, 9 * C, ctx);
        ctx.jugador.teletransportar(x, z, 90);
        ctx.jugador.respiracion.reiniciar();
        R.quieta = false;
        R.aguanta = true;
        ctx.nivel.puertas.find((p) => p.id === 'p301')!.fijarInstantaneo(true);
        const salio = E.manifestar(ex * C, ez * C, ctx);
        const r = { x: x * C, z: z * C, intensidad: 0.4, origen: 'jugador', causa: 'otro' } as const;
        E.memoria.registrarRuido(r.x, r.z, 0.4, ctx.programador.ahora, r, r);
        if (estado === 'cazando') E.cazar('otro', ctx);
        else E.cambiarEstado('investigando', ctx);
        return salio;
      };
      // Sin la deuda no pasa nada.
      poner(12.5, 10.5, 9.5, 10.5, 'investigando');
      R.correr(5);
      s.sinDeuda = banderas.has(TELE);
      banderas.add('recuerdo:hora');
      // Cazándome no sirve de nada: no se gasta.
      poner(26, 10.5, 22.5, 10.5, 'cazando');
      R.correr(1.2);
      s.cazando = [E.estado, banderas.has(TELE)];
      // Lejos, donde no lo oiría, tampoco.
      poner(18, 13.5, 16, 13.5, 'investigando');
      ctx.nivel.puertas.find((p) => p.id === 'p302')!.fijarInstantaneo(false);
      s.noLoOye = E.loOiria({ x: R.tele.objeto.position.x, z: R.tele.objeto.position.z, intensidad: 1, origen: 'radio', causa: 'televisor' }, ctx) < 0.07;
      R.correr(3);
      s.lejos = banderas.has(TELE);
      // En la casa del reloj, tampoco: vendría hacia mí.
      poner(12, 6.5, 12, 8.5, 'investigando');
      R.correr(2.5);
      s.enCasa = banderas.has(TELE);
      // Ahora sí.
      const cambios = E.cambiarEstado;
      const ruidos = R.ruidos.length;
      poner(12.5, 10.5, 9.5, 10.5, 'investigando');
      s.prende = R.correr(8, () => R.tele.encendido) && !banderas.has(TELE);
      const estados: string[] = [];
      E.cambiarEstado = (n, c) => (estados.push(n), cambios.call(E, n, c));
      const antes = lejosDeLaTele();
      s.encendido = R.tele.encendido;
      s.llega = R.correr(14, () => lejosDeLaTele() < 3);
      s.seAcerco = antes - lejosDeLaTele() > 3;
      s.estados = estados;
      s.ruidos = R.ruidos.slice(ruidos).filter((r) => r.causa === 'televisor').length > 3;
      s.cobrada = banderas.has(TELE);
      E.cambiarEstado = cambios;
      R.quieta = true;
      R.correr(16);
      s.alFinal = [R.tele.encendido, (R.tele as unknown as { volumen: number }).volumen];
      s.dicho = R.dichos.filter((d) => d === 'Esta vez lo subió por mí.').length;
      s.cuaderno = R.cuaderno().at(-1);
      // Una sola vez en toda la partida.
      const cuantos = R.ruidos.filter((r) => r.causa === 'televisor').length;
      poner(12.5, 10.5, 9.5, 10.5, 'investigando');
      R.correr(5);
      s.otraVez = R.ruidos.filter((r) => r.causa === 'televisor').length - cuantos;
      return s;
    });
    expect(v.sinDeuda).toBe(false);
    expect(v.cazando).toEqual(['cazando', false]);
    expect(v.noLoOye).toBe(true);
    expect(v.lejos, 'desde ahí no lo oiría: no se gasta').toBe(false);
    expect(v.enCasa).toBe(false);
    expect([v.prende, v.encendido, v.ruidos]).toEqual([true, true, true]);
    expect(v.cobrada, 'se cobra cuando ya sirvió').toBe(true);
    expect([v.llega, v.seAcerco], 'va hacia el televisor').toEqual([true, true]);
    expect(v.estados, 'nadie le cambia el estado: va porque lo oye').toEqual([]);
    expect(v.alFinal, 'se queda prendido, bajito, como cualquier televisor: se puede apagar').toEqual([true, 0.2]);
    expect(v.dicho).toBe(1);
    expect(v.cuaderno).toContain('Prendo el televisor. Duro.');
    expect(v.otraVez).toBe(0);
  });

  test('un ruido ajeno en medio de un encuentro la aleja de verdad; un ruido mío la trae de vuelta', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const R = window.__c301;
      const C = 1.3;
      const E = ctx.entidad;
      const probar = (causa: 'telefono' | 'radio' | 'senuelo', luego?: 'paso') => {
        E.reiniciar(2 * C, 9 * C, ctx);
        ctx.jugador.teletransportar(14, 10.5, 90);
        ctx.jugador.respiracion.reiniciar();
        R.quieta = false;
        R.aguanta = true;
        E.manifestar(11 * C, 10.5 * C, ctx);
        const r = { x: 14 * C, z: 10.5 * C, intensidad: 0.4, origen: 'jugador', causa: 'otro' } as const;
        E.memoria.registrarRuido(r.x, r.z, 0.4, ctx.programador.ahora, r, r);
        E.cambiarEstado('investigando', ctx);
        const hubo = R.correr(6, () => E.enEncuentro);
        // Lejos, a su espalda.
        ctx.bus.emit('ruido', { x: 4.5 * C, z: 10.5 * C, intensidad: 0.8, origen: 'entorno', causa });
        const encuentros: boolean[] = [];
        if (luego) ctx.bus.emit('ruido', { x: 14 * C, z: 10.5 * C, intensidad: 0.9, origen: 'jugador', causa: luego });
        R.correr(4, () => (encuentros.push(E.enEncuentro), false));
        return [hubo, encuentros.includes(true), E.estado, E.distanciaAlJugador(ctx) > 4];
      };
      return { telefono: probar('telefono'), radio: probar('radio'), senuelo: probar('senuelo'), yLuegoYo: probar('telefono', 'paso').slice(0, 3) };
    });
    const seFue = [true, false, 'investigando', true];
    expect(v.telefono).toEqual(seFue);
    expect(v.radio).toEqual(seFue);
    expect(v.senuelo).toEqual(seFue);
    expect(v.yLuegoYo, 'si me delato, me caza igual').toEqual([true, false, 'cazando']);
  });

  test('guardar y cargar; el cuaderno en orden y en inglés; todo al alcance; y F8', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores, ['leyo:hoja_301', 'recuerdo:cajita1', 'recuerdo:hora_perdida', HORA, 'recuerdo:hora_tele']);
    const v = await page.evaluate(() => {
      const J = window.__juego!;
      const { ctx } = J;
      const R = window.__c301;
      const s: Record<string, unknown> = {};
      s.cargado = [R.reloj.fase, R.reloj.minutos, R.tele.encendido];
      s.orden = R.cuaderno().slice(1);
      R.correr(20);
      s.calla = [R.tele.encendido, R.dichos.filter((d) => d.includes('Ya me metí') || d.includes('por mí')).length];
      // Todo lo de la casa, desde el piso, con la mano.
      const alcanzo: Record<string, string | undefined> = {};
      const mirar = (id: string, x: number, y: number, ax: number, altura: number, az: number) => {
        ctx.jugador.teletransportar(x, y, 0);
        R.correr(0.2);
        window.__piloto!.mirarA(ax * 1.3, altura, az * 1.3);
        R.correr(0.2);
        alcanzo[id] = J.interaccion.enfocado?.id;
      };
      mirar('docCuentas', 9.9, 6.2, 10.575, 0.77, 5.2);
      mirar('docCartaAdmin', 7.5, 7.2, 7.6, 0.77, 6);
      mirar('docHoja301', 7.2, 8.4, 7.9, 0.01, 8.55);
      mirar('pilas2', 8.1, 2.4, 8.5, 0.56, 1.3);
      s.alcanzo = alcanzo;
      s.examinables = ['exManiqui', 'exMaquina', 'exPuestos', 'exFoto', 'exPlatos', 'exVestido', 'exMaleta'].map((id) => {
        const def = ctx.piso.mapa.interactuables.find((o) => o.id === id)! as { x: number; y: number; altura?: number };
        for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI) / 12;
          for (const d of [0.7, 1]) {
            const [x, y] = [def.x + Math.sin(a) * d, def.y + Math.cos(a) * d];
            const r = ctx.nivel.rejilla;
            if (!r.esTransitable(Math.floor(x), Math.floor(y))) continue;
            if (ctx.nivel.cajasCercanas(x * 1.3, y * 1.3).some((c) => x * 1.3 > c.minX - 0.3 && x * 1.3 < c.maxX + 0.3 && y * 1.3 > c.minZ - 0.3 && y * 1.3 < c.maxZ + 0.3)) continue;
            mirar(id, x, y, def.x, def.altura ?? 0, def.y);
            if (alcanzo[id] === id) return true;
          }
        }
        return id;
      });
      return s;
    });
    expect(v.cargado).toEqual(['cumplida', 180, false]);
    expect(v.orden).toEqual([
      '— Oye los tres golpes. Se queda quieto.',
      '— Lee la hoja del niño. Ve que no le contesté.',
      '— Le da cuerda a la cajita. Oye la nota que falta.',
      '3:00 — No me esperó. Lo dejo para mañana.',
      '3:00 — Me metí.',
      '— Prendo el televisor. Duro.',
    ]);
    expect(v.calla).toEqual([false, 0]);
    expect(v.alcanzo).toMatchObject({ docCuentas: 'docCuentas', docCartaAdmin: 'docCartaAdmin', docHoja301: 'docHoja301', pilas2: 'pilas2' });
    expect(v.examinables).toEqual([true, true, true, true, true, true, true]);

    // El lector: la última página, traducida renglón por renglón.
    await page.evaluate(() => {
      window.__juego!.ctx.ajustes.cambiar('idioma', 'en');
      window.__juego!.ctx.ui.abrirDocumento('cuentas_301');
    });
    const lector = page.locator('.lector');
    for (let i = 0; i < 3; i++) await lector.getByRole('button', { name: 'Next page', exact: true }).click({ timeout: 8000 });
    const texto = await lector.locator('.lector__texto').innerText();
    expect(texto).toContain('3:00 — I got involved.');
    expect(texto, 'sin renglones en español').not.toMatch(/[áéíóúñ]| el | la | lo /i);
    await page.keyboard.press('Escape');
    await page.evaluate(() => window.__juego!.ctx.ajustes.cambiar('idioma', 'es'));

    // Desde F8, en la pausa: las tres.
    await page.evaluate(() => (window.__juego as unknown as { bucle: { iniciar(): void } }).bucle.iniciar());
    await page.waitForFunction(() => window.__juego!.estado === 'jugando', null, { timeout: 15_000 });
    await page.keyboard.press('F8');
    const panel = page.getByRole('dialog', { name: 'Modo creador' });
    await expect(panel.locator('[data-recuerdo^="hora:"]')).toHaveCount(2);
    await panel.locator('[data-recuerdo="hora:da"]').click();
    await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
    await page.waitForFunction(() => ['da', 'habla', 'cumplida'].includes(window.__c301.reloj.fase), null, { timeout: 40_000 });
  });
});
