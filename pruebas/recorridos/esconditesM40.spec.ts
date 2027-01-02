// LOS ESCONDITES, CON ELLA DE CUERPO ENTERO (M40), en el juego real y con lo nuevo prendido. Los casos de Codex R20 y sus vecinos:
// 1) CX-54: en TODO su recorrido (acercarse, tocar, irse) no pisa ni un mueble ni se teletransporta, empiece donde empiece en el cuarto.
//    Y la mano que se oye es la que se ve: cuando suena, la yema está en el mueble;
// 2) CX-55: si me descubre, hay por dónde salir, reaccione ya o a medio segundo, en las cuatro dificultades; salgo por donde a ella le
//    queda más lejos, y nunca a través de ella. Quedarse sigue siendo morir, y no tarda más por eso.
import { expect, test, type Page } from '@playwright/test';
import { abrir, type Interno } from './ayudasManos';

type P2 = { x: number; z: number };
type Caja = { minX: number; maxX: number; minZ: number; maxZ: number };
interface Visto {
  id: string;
  fase: 'fuera' | 'entrando' | 'dentro' | 'saliendo';
  descansoHasta: number;
  centro: P2;
  caja: Caja;
  forma: { lados: ReadonlyArray<{ nx: number; nz: number }>; mano: { sale: number }; puesto: { lejos: number } };
  ronda: { toco: boolean; mano: unknown };
  alBorde(p: P2): number;
  interactuar(ctx: unknown): void;
}
type Conducido = Interno & { cargarDesdePunto(p: unknown): void; atrapado(): void };
interface Salida {
  fase: string;
  descubre: number;
  sale: number;
  fuera: number;
  /** Lo que nos separa cuando se acaba el aviso y se lanza, y lo más cerca que estuvimos desde que salí. */
  alLanzarse: number;
  cerca: number;
  atrapa: number;
  lado: number;
}
declare global {
  interface Window {
    __x: {
      e(): Visto;
      paso(): void;
      pasos(s: number): void;
      meter(): string;
      ella(x: number, z: number): void;
      fuera(): void;
      /** A cuánto está de lo más cercano que estorba; dentro de algo, negativo. */
      hueco(p: P2): number;
      descubierto(x: number, z: number, cuando: number, reacciono: number): Salida;
    };
  }
}

const CUALES = [
  // Los sitios: pegada, a un lado, lejos, y los rincones de donde el camino recto pasa por dentro del mueble (en celdas).
  { id: 'cama203', piso: 'piso2', celdas: [[25, 1], [24, 1], [26, 1], [24, 2], [25, 3]], descubre: [[33.15, 1.72], [33.15, 3.5], [31.5, 1.95]] },
  { id: 'dentro203', piso: 'piso2', celdas: [[22, 1], [22, 2], [22, 3], [23, 2]], descubre: [[29.505, 3.25], [29.805, 3.41]] },
  { id: 'escondite402', piso: 'piso4', celdas: [[12, 13], [11, 14], [12, 15], [13, 13], [12, 12]], descubre: [[16.25, 17.5], [15, 18.4]] },
] as const;

async function empezar(page: Page, errores: string[], cual: (typeof CUALES)[number], dificultad = 'normal'): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('las-paredes-oyen:creador:novedades', 'true'));
  await abrir(page, errores);
  await page.evaluate(({ id, piso, dificultad }) => {
    const J = window.__juego as unknown as Conducido;
    const { ctx } = J;
    J.cargarDesdePunto({
      piso, dificultad, dificultadInicial: dificultad, dificultadMasBaja: dificultad, puntoControl: 'nada', progreso: { banderas: [`llego:${piso}`], inventario: [], documentos: [] },
      otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
    });
    ctx.nivel.puertas.find((p) => p.id === 'p402')?.desbloquear();
    ctx.progreso.marcarSilencioso('abierta:p402');
    const e = () => (ctx.nivel as unknown as { interactuables: Array<{ id: string }> }).interactuables.find((i) => i.id === id) as unknown as Visto;
    const paso = (): void => {
      ctx.director.bloquear(5);
      J.actualizarJuego(1 / 64);
      (ctx.escena.onBeforeRender as () => void)();
    };
    const pasos = (s: number): void => {
      for (let k = 0; k < s * 64; k++) paso();
    };
    const { entidad, jugador } = ctx;
    const hojas = () => (ctx.nivel as unknown as { interactuables: Array<{ id: string; activo: boolean; valor: number; interactuar(c: unknown): void }> }).interactuables.filter((i) => i.id.startsWith('ropero203:') && i.activo);
    // Lo que me atrapa lo anoto y sigo: la pantalla de muerte ya la prueban otros recorridos.
    let atrapada = false;
    J.atrapado = () => void (atrapada = true);
    window.__x = {
      e, paso, pasos,
      hueco(p) {
        let menor = 99;
        for (const c of ctx.nivel.cajasCercanas(p.x, p.z)) {
          const d = Math.hypot(Math.max(c.minX - p.x, 0, p.x - c.maxX), Math.max(c.minZ - p.z, 0, p.z - c.maxZ));
          menor = Math.min(menor, d > 0 ? d : -Math.min(p.x - c.minX, c.maxX - p.x, p.z - c.minZ, c.maxZ - p.z));
        }
        return menor;
      },
      meter() {
        const { centro, caja, forma } = e();
        const [l] = forma.lados;
        const n = (l.nx ? caja.maxX - caja.minX : caja.maxZ - caja.minZ) / 2 + 0.6;
        const mira = { x: centro.x, y: id === 'dentro203' ? 1.1 : 0.4, z: centro.z };
        window.__man.ante(centro.x + l.nx * n, centro.z + l.nz * n, -l.nx, -l.nz, 0);
        pasos(0.1);
        window.__man.mirar(mira);
        e().descansoHasta = 0;
        for (let v = 0; id === 'dentro203' && v < 3 && !hojas().some((h) => h.valor > 0.6); v++) {
          hojas()[1].interactuar(ctx);
          pasos(1.2);
        }
        pasos(1.2);
        window.__man.mirar(mira);
        paso();
        e().interactuar(ctx);
        for (let k = 0; k < 64 * 4 && e().fase !== 'dentro'; k++) paso();
        return e().fase;
      },
      ella(x, z) {
        entidad.puedeManifestarse = true;
        if (entidad.estado !== 'paredes') entidad.cambiarEstado('paredes', ctx);
        entidad.manifestar(x, z, ctx);
        entidad.memoria.registrarRuido(e().centro.x, e().centro.z, 0.4, ctx.programador.ahora, null);
        entidad.cambiarEstado('investigando', ctx);
      },
      fuera() {
        for (const t of ['KeyQ', 'KeyW', 'ShiftLeft']) window.__man.tecla(t, false);
        entidad.cambiarEstado('paredes', ctx);
        entidad.puedeManifestarse = false;
        if (jugador.refugio) jugador.teletransportar(30, 4.6, 0);
        pasos(0.2);
      },
      descubierto(x, z, cuando, reacciono) {
        atrapada = false;
        const r: Salida = { fase: window.__x.meter(), descubre: -1, sale: -1, fuera: -1, alLanzarse: -1, cerca: 99, atrapa: -1, lado: 0 };
        jugador.estres = 0;
        jugador.respiracion.aire = 1;
        window.__man.tecla('KeyQ');
        window.__x.ella(x, z);
        const { centro } = e();
        for (let t = 0; t < 9 && !atrapada; t += 1 / 64) {
          // Aguanto hasta que se me acaba el aire: suelto un jadeo, y me oye.
          if (r.descubre < 0) jugador.respiracion.aire = t >= cuando ? Math.min(jugador.respiracion.aire, 0.014) : 1;
          paso();
          const d = entidad.distanciaAlJugador(ctx);
          if (r.descubre < 0 && entidad.estado === 'cazando') r.descubre = t;
          if (r.descubre >= 0 && r.sale < 0 && t - r.descubre >= reacciono && e().fase === 'dentro') {
            window.__man.tecla('KeyQ', false);
            e().interactuar(ctx);
          }
          if (r.sale < 0 && e().fase === 'saliendo') r.sale = t - r.descubre;
          if (r.sale >= 0) r.cerca = Math.min(r.cerca, d);
          if (r.sale >= 0 && r.fuera < 0 && e().fase === 'fuera') {
            r.fuera = t - r.descubre;
            r.lado = (jugador.posicion.z - centro.z) * (entidad.posicion.z - centro.z);
            // Afuera, corro: derecho, por donde haya trecho y sin pasarle por encima. Es lo mínimo que haría cualquiera.
            const { x: px, z: pz } = jugador.posicion;
            const ella = entidad.posicion;
            let mejor = -1;
            for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
              let trecho = 0;
              for (let q = { x: px, z: pz }; trecho < 3; trecho += 0.15) {
                q = { x: px + Math.sin(a) * (trecho + 0.15), z: pz + Math.cos(a) * (trecho + 0.15) };
                if (window.__x.hueco(q) < 0.28 || Math.hypot(q.x - ella.x, q.z - ella.z) < 0.5) break;
              }
              const nota = trecho + 0.5 * Math.hypot(px + Math.sin(a) * trecho - ella.x, pz + Math.cos(a) * trecho - ella.z);
              if (nota <= mejor) continue;
              mejor = nota;
              jugador.yaw = Math.atan2(-Math.sin(a), -Math.cos(a));
            }
            window.__man.tecla('KeyW');
            window.__man.tecla('ShiftLeft');
          }
          if (r.descubre >= 0 && !entidad.avisando) {
            if (r.alLanzarse < 0) r.alLanzarse = d;
            // Con ventaja al lanzarse, lo que sigue es correr: eso ya depende de por dónde.
            if (r.fuera >= 0) break;
          }
          if (atrapada) r.atrapa = t - r.descubre;
        }
        window.__x.fuera();
        return r;
      },
    };
  }, { id: cual.id, piso: cual.piso, dificultad });
  if (cual.id === 'dentro203')
    await page.waitForFunction(() => {
      const { ctx } = window.__juego!;
      ctx.jugador.posicion.x = 24.3 * 1.3;
      ctx.jugador.posicion.z = 2.9 * 1.3;
      return (ctx.nivel as unknown as { interactuables: Array<{ id: string; activo: boolean }> }).interactuables.filter((i) => i.id.startsWith('ropero203:') && i.activo).length === 2;
    }, null, { timeout: 60_000, polling: 200 });
  await page.evaluate(() => (window.__juego as unknown as Conducido).bucle.detener());
}

test.describe('Escondites (M40)', () => {
  test.describe.configure({ mode: 'parallel', timeout: 240_000 });

  for (const cual of CUALES) {
    test(`${cual.id}: en todo su recorrido no pisa un mueble ni salta, y suena donde pone la mano`, async ({ page }) => {
      const errores: string[] = [];
      await empezar(page, errores, cual);
      const r = await page.evaluate((celdas) => {
        const { ctx } = window.__juego as unknown as Conducido;
        const X = window.__x;
        const { entidad, jugador } = ctx;
        return celdas.map(([gx, gy]) => {
          const fase = X.meter();
          window.__man.tecla('KeyQ');
          const p = ctx.nivel.holgura.paso(gx, gy);
          X.ella(p.x, p.z);
          const caso = { celda: `${gx},${gy}`, fase, metida: 0, salto: 0, menos: 9, toco: false, yema: -1, seFue: false, dura: 0, agachada: ctx.jugador.refugio?.abajo, alTocar: false as boolean | undefined, cabe: false };
          const antes = { ...entidad.posicion };
          const arranca = X.hueco(p);
          for (let k = 0; k < 64 * 9 && entidad.fisica; k++) {
            jugador.respiracion.aire = 1;
            X.paso();
            const q = entidad.posicion;
            const hueco = X.hueco(q);
            if (hueco < 0) caso.metida++;
            caso.menos = Math.min(caso.menos, hueco);
            caso.salto = Math.max(caso.salto, Math.hypot(q.x - antes.x, q.z - antes.z));
            Object.assign(antes, { x: q.x, z: q.z });
            if (X.e().ronda.toco && !caso.toco) {
              caso.toco = true;
              const { yema } = entidad.modelo as unknown as { yema: P2 & { y: number } };
              caso.yema = X.e().alBorde(yema);
              caso.alTocar = ctx.jugador.refugio?.abajo;
              caso.cabe = X.e().alBorde(q) > X.e().forma.puesto.lejos - 0.12;
            }
            if (entidad.estado === 'investigando') caso.dura += 1 / 64;
            if (entidad.estado === 'retirada') caso.seFue = true;
          }
          X.fuera();
          return { ...caso, arranca };
        });
      }, cual.celdas as unknown as Array<[number, number]>);
      for (const c of r) {
        expect(c, JSON.stringify(c)).toMatchObject({ fase: 'dentro', metida: 0, seFue: true });
        // A lo que camina al irse o al acercarse (1 m/s) le sobra con esto por cuadro: un salto sería mucho más.
        expect(c.salto, JSON.stringify(c)).toBeLessThan(0.04);
        // La paciencia de siempre: ni más por rodear, ni más por tocar.
        expect(c.dura, JSON.stringify(c)).toBeLessThan(4.75);
        // Cuando suena, la mano está ahí (o a un palmo, bajando hacia él), no en el aire.
        if (c.toco) expect(c.yema, JSON.stringify(c)).toBeLessThan(0.3);
      }
      expect(r.filter((c) => c.toco).length, JSON.stringify(r)).toBeGreaterThanOrEqual(r.length - 1);
      // Se agacha cuando llega y si le cabe el cuerpo; nunca desde lejos. Al ropero se queda de pie.
      expect(r.filter((c) => c.agachada)).toEqual([]);
      // Cuántas veces depende de su paciencia, que es al azar (2,8 a 4,6 s): con poca no alcanza a acomodarse. Por eso miro caso por caso.
      for (const c of r) if (c.toco) expect(c.alTocar, JSON.stringify(c)).toBe(cual.id !== 'dentro203' && c.cabe);
      if (cual.id !== 'dentro203') expect(r.filter((c) => c.alTocar).length, JSON.stringify(r)).toBeGreaterThan(0);
      expect(errores).toEqual([]);
    });

    test(`${cual.id}: descubierto, se sale reaccionando ya o a medio segundo; quedarse es morir`, async ({ page }) => {
      const errores: string[] = [];
      await empezar(page, errores, cual);
      const r = await page.evaluate((donde) => {
        const X = window.__x;
        const casos = [];
        for (const [x, z] of donde) for (const cuando of [0, 2.4]) for (const reacciono of [2 / 64, 0.5]) casos.push({ x, z, cuando, reacciono, ...X.descubierto(x, z, cuando, reacciono) });
        return { casos, quedo: X.descubierto(donde[0][0], donde[0][1], 2.4, 99) };
      }, cual.descubre as unknown as Array<[number, number]>);
      for (const c of r.casos) {
        const que = JSON.stringify(c);
        expect(c, que).toMatchObject({ fase: 'dentro', atrapa: -1 });
        // Salgo cuando lo pido: no hay que esperar a que se quite.
        expect(c.sale - c.reacciono, que).toBeLessThan(0.35);
        // Y cuando ella se lanza, yo ya estoy afuera, corriendo, y no me tiene a mano (atrapa a 0,85 m).
        expect(c.fuera, que).toBeGreaterThan(0);
        expect(c.alLanzarse, que).toBeGreaterThan(1.3);
        // Apretándome a su lado, sí; a través de ella, no.
        expect(c.cerca, que).toBeGreaterThan(0.45);
      }
      expect(r.quedo, JSON.stringify(r.quedo)).toMatchObject({ fase: 'dentro', sale: -1 });
      expect(r.quedo.atrapa, 'quedarse es morir').toBeGreaterThan(0);
      expect(r.quedo.atrapa).toBeLessThan(4.2);
      expect(errores).toEqual([]);
    });
  }

  test('debajo de la cama salgo por el lado que a ella le queda más lejos, no por donde miro', async ({ page }) => {
    const errores: string[] = [];
    await empezar(page, errores, CUALES[0]);
    // En el pasillito entre la cama y la pared, y en su boca: yo miro hacia allá. Y del otro lado: salgo por el pasillito.
    const r = await page.evaluate(() => [[33.15, 1.72], [31.5, 1.95], [33.15, 3.5]].map(([x, z]) => window.__x.descubierto(x, z, 0, 2 / 64).lado));
    for (const lado of r) expect(lado, JSON.stringify(r)).toBeLessThan(0);
    expect(errores).toEqual([]);
  });

  for (const dificultad of ['historia', 'dificil', 'pesadilla'] as const)
    test(`el ropero en ${dificultad}: el caso de Codex (ella a 0,60 m de la puerta) tiene salida, y quedarse no`, async ({ page }) => {
      const errores: string[] = [];
      await empezar(page, errores, CUALES[1], dificultad);
      const r = await page.evaluate(() => {
        const X = window.__x;
        return { ya: X.descubierto(29.505, 3.25, 0, 2 / 64), medio: X.descubierto(29.505, 3.25, 0, 0.5), quedo: X.descubierto(29.505, 3.25, 0, 99) };
      });
      for (const c of [r.ya, r.medio]) {
        expect(c, JSON.stringify(r)).toMatchObject({ fase: 'dentro', atrapa: -1 });
        expect(c.fuera, JSON.stringify(r)).toBeGreaterThan(0);
        expect(c.alLanzarse, JSON.stringify(r)).toBeGreaterThan(1.3);
      }
      expect(r.quedo.atrapa, JSON.stringify(r)).toBeGreaterThan(0);
      expect(errores).toEqual([]);
    });
});
