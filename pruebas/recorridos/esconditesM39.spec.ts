// LOS ESCONDITES (M39), en el juego real y con lo nuevo prendido: debajo de la mesa del 402, debajo de la cama del 203 y dentro de su
// ropero. (Lo que ya valía para la mesa sigue en escondite402.spec.ts.) Lo que vigilo:
// 1) entrar y salir muchas veces: nada atravesado, nada cambiado; al ropero se entra con una hoja abierta, y las hojas quedan como hojas;
// 2) ella se acerca y tantea, sin meterse en ningún mueble, y le dura la paciencia de siempre: en silencio se va; si respiro fuerte, no;
// 3) no salvan de una caza, y descubierto hay el tiempo justo de salir: quedarse es morir, salir y correr no;
// 4) aprende dónde me escondo; al cargar lo olvida; y con lo nuevo apagado no hay ningún escondite.
import { expect, test, type Page } from '@playwright/test';
import { abrir, type Interno } from './ayudasManos';

type P2 = { x: number; z: number };
interface Visto {
  id: string;
  fase: 'fuera' | 'entrando' | 'dentro' | 'saliendo';
  activo: boolean;
  usos: number;
  descansoHasta: number;
  descubierto: boolean;
  centro: P2;
  caja: { minX: number; maxX: number; minZ: number; maxZ: number };
  forma: { lados: ReadonlyArray<{ nx: number; nz: number }>; interior: { visible: boolean } | null };
  enfocable(ctx: unknown): boolean;
  interactuar(ctx: unknown): void;
  constructor: { sospechoso(p: P2, ctx: unknown): P2 | null };
}
interface Hoja {
  id: string;
  valor: number;
  hacia: number;
  avance: number;
  activo: boolean;
  interactuar(ctx: unknown): void;
}
type Conducido = Interno & { cargarDesdePunto(p: unknown): void };

declare global {
  interface Window {
    __e: {
      e(): Visto;
      hojas(): Hoja[];
      /** Un cuadro, con ella donde esté. */
      paso(): void;
      pasos(s: number): void;
      /** Frente al mueble, mirándolo, con lo que haga falta abierto. */
      ante(): void;
      hasta(fase: Visto['fase'], s?: number): boolean;
      /** Ella, de pie a unos metros de su frente, buscando un ruido de aquí. */
      ella(lejos: number): void;
      /** Dentro de qué mueble está un punto (con el ancho de un cuerpo). */
      metido(p: P2, radio: number): boolean;
    };
  }
}

const CUALES = [
  { id: 'escondite402', piso: 'piso4', lejos: 2.2 },
  { id: 'cama203', piso: 'piso2', lejos: 1.9 },
  { id: 'dentro203', piso: 'piso2', lejos: 2.2 },
] as const;

async function empezar(page: Page, errores: string[], cual: (typeof CUALES)[number], novedades = true): Promise<void> {
  await page.addInitScript((si) => localStorage.setItem('las-paredes-oyen:creador:novedades', String(si)), novedades);
  await abrir(page, errores);
  await page.evaluate((cual) => {
    const J = window.__juego as unknown as Conducido;
    const { ctx } = J;
    J.cargarDesdePunto({
      piso: cual.piso, dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas: [`llego:${cual.piso}`], inventario: [], documentos: [] },
      otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
    });
    // Al 402 se llega con su llave: sin eso, ella no entra (zonasCerradas.spec.ts).
    ctx.nivel.puertas.find((p) => p.id === 'p402')?.desbloquear();
    ctx.progreso.marcarSilencioso('abierta:p402');
    const e = () => (ctx.nivel as unknown as { interactuables: Array<{ id: string }> }).interactuables.find((i) => i.id === cual.id) as unknown as Visto;
    const paso = (): void => {
      ctx.director.bloquear(5);
      J.actualizarJuego(1 / 64);
      (ctx.escena.onBeforeRender as () => void)();
    };
    const pasos = (s: number): void => {
      for (let k = 0; k < s * 64; k++) paso();
    };
    const hojas = () => (ctx.nivel as unknown as { interactuables: Hoja[] }).interactuables.filter((i) => i.id.startsWith('ropero203:') && i.activo);
    // El lado por donde se entra: donde de verdad se puede estar de pie.
    const frente = (lejos: number): P2 => {
      const { centro, caja, forma } = e();
      const libres = forma.lados.map((l) => ({ x: centro.x + l.nx * ((caja.maxX - caja.minX) / 2 + lejos), z: centro.z + l.nz * ((caja.maxZ - caja.minZ) / 2 + lejos) }));
      return libres.find((p) => ctx.nivel.rejilla.esTransitable(ctx.nivel.rejilla.aCelda(p.x), ctx.nivel.rejilla.aCelda(p.z)) && !window.__e.metido(p, 0.28)) ?? libres[0];
    };
    window.__e = {
      e, paso, pasos, hojas,
      ante() {
        const { centro } = e();
        const p = frente(0.75);
        window.__man.ante(p.x, p.z, 0, 0, 0);
        // Primero termino de ponerme de pie; después miro.
        pasos(0.1);
        window.__man.mirar({ x: centro.x, y: cual.id === 'dentro203' ? 1.1 : 0.4, z: centro.z });
        e().descansoHasta = 0;
        if (cual.id === 'dentro203' && !hojas().some((h) => h.valor > 0.6)) hojas()[1].interactuar(ctx);
        pasos(1.6);
      },
      hasta(fase, s = 4) {
        for (let k = 0; k < s * 64 && e().fase !== fase && J.estado === 'jugando'; k++) paso();
        return e().fase === fase;
      },
      ella(lejos) {
        const { entidad } = ctx;
        const p = frente(lejos);
        entidad.puedeManifestarse = true;
        entidad.manifestar(p.x, p.z, ctx);
        entidad.memoria.registrarRuido(e().centro.x, e().centro.z, 0.4, ctx.programador.ahora, null);
        entidad.cambiarEstado('investigando', ctx);
      },
      metido: (p, radio) => ctx.nivel.cajasCercanas(p.x, p.z).some((c) => Math.hypot(Math.max(c.minX - p.x, 0, p.x - c.maxX), Math.max(c.minZ - p.z, 0, p.z - c.maxZ)) < radio - 0.005),
    };
  }, cual);
  // El ropero se abre cuando llega su modelo: el juego corre hasta entonces.
  if (cual.id === 'dentro203')
    await page.waitForFunction(() => {
      const { ctx } = window.__juego!;
      ctx.jugador.posicion.x = 24.3 * 1.3;
      ctx.jugador.posicion.z = 2.9 * 1.3;
      return window.__e.hojas().length === 2;
    }, null, { timeout: 60_000, polling: 200 });
  await page.evaluate(() => (window.__juego as unknown as Conducido).bucle.detener());
}

test.describe('Escondites (M39)', () => {
  test.describe.configure({ mode: 'parallel', timeout: 240_000 });

  for (const cual of CUALES) {
    test(`${cual.id}: entro y salgo muchas veces, sin atravesar nada y sin que quede nada cambiado`, async ({ page }) => {
      const errores: string[] = [];
      await empezar(page, errores, cual);
      const r = await page.evaluate((id) => {
        const J = window.__juego as unknown as Conducido;
        const { ctx } = J;
        const E = window.__e;
        const ropero = id === 'dentro203';
        const limpio = () => ({
          fase: E.e().fase, refugio: ctx.jugador.refugio !== null, interior: E.e().forma.interior?.visible ?? false, cubierta: (ctx.audio as unknown as { cubierto: boolean }).cubierto,
          cercania: ctx.jugador.respiracion.cercania, adaptacion: ctx.renderizador.adaptacion, metido: E.metido(ctx.jugador.posicion, 0.28),
          hojas: E.hojas().map((h) => [h.valor > 0.6 || h.valor === 0, h.hacia === (h.valor > 0.6 ? 1 : 0), h.avance]),
        });
        // Cerrado, el ropero es un ropero.
        const cerrado = ropero ? E.e().enfocable(ctx) : null;
        const vueltas: unknown[] = [];
        let salto = 0;
        let alto = 0;
        for (let v = 0; v < 4; v++) {
          E.ante();
          const antes = { ...ctx.camara.position };
          window.__man.tecla('KeyE');
          E.paso();
          window.__man.tecla('KeyE', false);
          const ultimo = { x: antes.x, y: antes.y, z: antes.z };
          const vigila = (fase: Visto['fase']): void => {
            for (let k = 0; k < 64 * 4 && E.e().fase !== fase; k++) {
              E.paso();
              const c = ctx.camara.position;
              if (id !== 'escondite402') salto = Math.max(salto, Math.hypot(c.x - ultimo.x, c.y - ultimo.y, c.z - ultimo.z));
              Object.assign(ultimo, { x: c.x, y: c.y, z: c.z });
            }
          };
          vigila('dentro');
          const adentro = { fase: E.e().fase, usos: E.e().usos, tapado: ctx.jugador.refugio?.tapado, abajo: ctx.jugador.refugio?.abajo, hojas: E.hojas().map((h) => h.valor) };
          E.pasos(0.5);
          alto = ctx.camara.position.y;
          window.__man.tecla('KeyE');
          E.paso();
          window.__man.tecla('KeyE', false);
          vigila('fuera');
          E.pasos(1.5);
          vueltas.push({ adentro, afuera: limpio() });
        }
        // Las hojas siguen siendo hojas: se cierran con la mano.
        let cierran: number[] | null = null;
        if (ropero) {
          window.__man.ante(31.4, 3.41, -1, 0, 0);
          for (const h of E.hojas()) if (h.valor > 0.6) h.interactuar(ctx);
          E.pasos(2.5);
          cierran = E.hojas().map((h) => h.valor);
        }
        return { cerrado, vueltas, salto, alto, cierran };
      }, cual.id);
      if (cual.id === 'dentro203') {
        expect(r.cerrado, 'cerrado no se entra').toBe(false);
        expect(r.cierran).toEqual([0, 0]);
      }
      const hojas = cual.id === 'dentro203' ? [[true, true, 1], [true, true, 1]] : [];
      r.vueltas.forEach((v, i) => {
        expect(v, `vuelta ${i + 1}`).toMatchObject({
          // `abajo` es ella poniendo las manos en el piso: sin ella ahí, no (M40). Que lo haga al llegar lo prueba esconditesM40.
          adentro: { fase: 'dentro', usos: i + 1, tapado: { escondite402: 0.55, cama203: 0.8, dentro203: 0.45 }[cual.id], abajo: false },
          afuera: { fase: 'fuera', refugio: false, interior: false, cubierta: false, cercania: 1, metido: false, hojas: cual.piso === 'piso2' ? (cual.id === 'dentro203' ? hojas : expect.anything()) : [] },
        });
      });
      // Los ojos van, no saltan (la mesa sí cambia de golpe: detrás del paño).
      expect(r.salto).toBeLessThan(0.05);
      expect(r.alto).toBeCloseTo({ escondite402: 0.4, cama203: 0.17, dentro203: 1.36 }[cual.id], 1);
      expect(errores).toEqual([]);
    });

    test(`${cual.id}: ella se acerca y tantea; callado se va, y si respiro fuerte me descubre; quedarse es morir, salir y correr no`, async ({ page }) => {
      const errores: string[] = [];
      await empezar(page, errores, cual);
      const probar = (como: 'callado' | 'me quedo' | 'huyo') => page.evaluate(({ como, lejos }) => {
        const J = window.__juego as unknown as Conducido;
        const { ctx } = J;
        const E = window.__e;
        const { entidad, jugador } = ctx;
        const oido: string[] = [];
        const encuentros: string[] = [];
        const quitar = [ctx.bus.on('sonido-relevante', (s) => void oido.push(s.descripcion)), ctx.bus.on('encuentro', (x) => void encuentros.push(x.estado)), ctx.bus.on('subtitulo', (s) => void oido.push(s.texto))];
        E.ante();
        E.e().interactuar(ctx);
        const adentro = E.hasta('dentro');
        E.pasos(0.5);
        if (como === 'callado') window.__man.tecla('KeyQ');
        E.ella(lejos);
        const llega = entidad.distanciaAlJugador(ctx);
        let cerca = llega;
        let metida = 0;
        let dura = 0;
        let descubre = -1;
        let sale = -1;
        let final = 0;
        let alAcabar = 0;
        const desde = { ...entidad.posicion };
        for (let k = 0; k < 64 * 9 && J.estado === 'jugando'; k++) {
          // El miedo, el de siempre en un encuentro; «fuerte» es respirar aterrado.
          jugador.estres = como === 'callado' ? Math.min(jugador.estres, 0.6) : 1;
          E.paso();
          if (entidad.enEncuentro) {
            dura += 1 / 64;
            cerca = Math.min(cerca, entidad.distanciaAlJugador(ctx));
            if (E.metido(entidad.posicion, 0.2)) metida++;
            // Ni la cabeza, que le cuelga por delante: un ropero tiene puertas, y ella no las atraviesa.
            const { cara } = entidad.modelo as unknown as { cara: { getWorldPosition(v: object): P2 } };
            if (E.e().id === 'dentro203' && E.metido(cara.getWorldPosition(ctx.camara.position.clone()), 0.12)) metida++;
          }
          if (como === 'callado' && encuentros.includes('superado')) break;
          if (entidad.estado === 'cazando' && descubre < 0) descubre = k / 64;
          if (como === 'huyo' && descubre >= 0) {
            // Medio segundo para reaccionar, y salgo. Afuera corro por donde ella no está.
            if (sale < 0 && k / 64 - descubre > 0.5) {
              E.e().interactuar(ctx);
              sale = k / 64;
            }
            if (sale >= 0 && E.e().fase === 'fuera') {
              // Corro por donde haya más trecho libre (como cualquiera: hacia el largo del cuarto). Tiene que alcanzar para sacarle ventaja.
              if (!final) {
                const p = jugador.posicion;
                let mejor = -1;
                for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
                  const en = (d: number) => ({ x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d });
                  let trecho = 0;
                  while (trecho < 4 && !E.metido(en(trecho + 0.2), 0.29)) trecho += 0.2;
                  const nota = trecho + 0.3 * Math.hypot(en(trecho).x - entidad.posicion.x, en(trecho).z - entidad.posicion.z);
                  if (nota <= mejor) continue;
                  mejor = nota;
                  jugador.yaw = Math.atan2(-Math.sin(a), -Math.cos(a));
                }
                final = k / 64;
                window.__man.tecla('KeyW');
                window.__man.tecla('ShiftLeft');
              }
              if (!alAcabar && !entidad.avisando) alAcabar = entidad.distanciaAlJugador(ctx);
              if (alAcabar && k / 64 - final > 1.3) break;
            }
          }
        }
        for (const t of ['KeyQ', 'KeyW', 'ShiftLeft']) window.__man.tecla(t, false);
        const r = { adentro, llega, cerca, metida, dura, descubre, sale, alAcabar, encuentros: [...encuentros], estado: J.estado, caza: entidad.estado, avisando: entidad.avisando, camino: Math.hypot(entidad.posicion.x - desde.x, entidad.posicion.z - desde.z), oido: [...new Set(oido)], motivo: entidad.motivoCaza };
        for (const q of quitar) q();
        if (J.estado === 'jugando') {
          jugador.estres = 0;
          entidad.cambiarEstado('paredes', ctx);
          entidad.puedeManifestarse = false;
          if (jugador.refugio) {
            E.e().interactuar(ctx);
            E.hasta('fuera');
          }
          E.pasos(1);
        }
        return r;
      }, { como, lejos: cual.lejos });
      const toca = { escondite402: 'una mano recorre la tela', cama203: 'el colchón se hunde encima de ti', dentro203: 'unas uñas bajan por la puerta' }[cual.id];
      // Callado, tres veces: se acerca, toca al menos una, y se va.
      const callado = [];
      for (let i = 0; i < 3; i++) callado.push(await probar('callado'));
      for (const c of callado) {
        expect(c, JSON.stringify(c)).toMatchObject({ adentro: true, encuentros: ['inicio', 'superado'], metida: 0, estado: 'jugando', caza: 'retirada' });
        expect(c.cerca, 'se acerca').toBeLessThan(c.llega - 0.4);
        // La paciencia de siempre (normal: 2.8 a 4.6 s): tiene que caber en el aire.
        expect(c.dura).toBeLessThan(4.7);
      }
      expect(callado.some((c) => c.oido.includes(toca)), JSON.stringify(callado)).toBe(true);
      const huyo = await probar('huyo');
      expect(huyo, JSON.stringify(huyo)).toMatchObject({ encuentros: ['inicio', 'fallido'], motivo: 'respiracion', estado: 'jugando', caza: 'cazando' });
      expect(huyo.oido).toContain('[Sabe que estás aquí. Sal]');
      expect(huyo.alAcabar, `cuando se lanza ya no me alcanza: ${JSON.stringify(huyo)}`).toBeGreaterThan(1.1);
      const quedo = await probar('me quedo');
      expect(quedo, JSON.stringify(quedo)).toMatchObject({ encuentros: ['inicio', 'fallido'], estado: 'muerte' });
      expect(errores).toEqual([]);
    });
  }

  test('entrar no cancela una caza', async ({ page }) => {
    const errores: string[] = [];
    await empezar(page, errores, CUALES[2]);
    const r = await page.evaluate(() => {
      const J = window.__juego as unknown as Conducido;
      const { ctx } = J;
      const E = window.__e;
      E.ante();
      E.ella(2.6);
      ctx.entidad.cazar('carrera', ctx);
      E.paso();
      E.e().interactuar(ctx);
      let s = 0;
      for (; s < 8 && J.estado === 'jugando'; s += 1 / 64) E.paso();
      return { estado: J.estado, s };
    });
    expect(r.estado, JSON.stringify(r)).toBe('muerte');
    expect(r.s).toBeLessThan(6);
    expect(errores).toEqual([]);
  });

  test('aprende dónde me escondo y a veces va a mirar; al cargar lo olvida; apagado, no hay escondites', async ({ page, browser }) => {
    const errores: string[] = [];
    await empezar(page, errores, CUALES[1]);
    const r = await page.evaluate(() => {
      const J = window.__juego as unknown as Conducido;
      const { ctx } = J;
      const E = window.__e;
      const veces = (n: number): number => {
        E.e().usos = n;
        let si = 0;
        for (let k = 0; k < 400; k++) if (E.e().constructor.sospechoso({ x: 30, z: 4 }, ctx)) si++;
        return si / 400;
      };
      const donde = (() => {
        E.e().usos = 30;
        for (let k = 0; k < 60; k++) {
          const p = E.e().constructor.sospechoso({ x: 30, z: 4 }, ctx);
          if (p) return p;
        }
        return null;
      })();
      const cuenta = [0, 1, 2, 4, 30].map(veces);
      E.e().usos = 30;
      const lejos = E.e().constructor.sospechoso({ x: 5, z: 20 }, ctx);
      // Y va: buscando en ese cuarto, sin que yo esté, acaba parada junto a la cama.
      const { entidad, jugador } = ctx;
      let fue = 99;
      for (let v = 0; v < 6 && fue > 1.6; v++) {
        jugador.teletransportar(6, 10.5, 0);
        entidad.puedeManifestarse = true;
        entidad.manifestar(30.2, 4.4, ctx);
        entidad.cambiarEstado('investigando', ctx);
        for (let k = 0; k < 64 * 14 && entidad.estado === 'investigando'; k++) {
          E.paso();
          fue = Math.min(fue, Math.hypot(entidad.posicion.x - E.e().centro.x, entidad.posicion.z - E.e().centro.z));
        }
      }
      E.e().usos = 5;
      ctx.nivel.restablecer(ctx);
      return { cuenta, donde, metido: donde && E.metido(donde, 0.28), lejos, fue, olvida: E.e().usos };
    });
    expect(r.cuenta.slice(0, 2)).toEqual([0, 0]);
    expect(r.cuenta[2]).toBeGreaterThan(0.08);
    expect(r.cuenta[3]).toBeGreaterThan(r.cuenta[2]);
    expect(r.cuenta[4], 'nunca siempre').toBeLessThan(0.68);
    expect(r).toMatchObject({ metido: false, lejos: null, olvida: 0 });
    expect(r.fue).toBeLessThan(1.6);
    expect(errores).toEqual([]);
    // Con lo nuevo apagado, los muebles son muebles.
    const otra = await browser.newPage();
    await empezar(otra, errores, CUALES[1], false);
    expect(await otra.evaluate(() => (window.__juego!.ctx.nivel.interactuables as unknown as Visto[]).filter((i) => ['cama203', 'dentro203'].includes(i.id) && i.activo).length)).toBe(0);
    await otra.close();
    expect(errores).toEqual([]);
  });
});
