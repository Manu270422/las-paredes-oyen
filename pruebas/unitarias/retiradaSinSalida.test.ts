// La retirada no vuelve hacia el jugador (hallazgo del 2026-10-18, partida de un probador en el vestíbulo del Piso 1).
// Después de un encuentro superado ella se retira. Si no encontraba un rincón fuera de la vista (el vestíbulo es
// abierto y él la miraba), seguía el camino que traía desde Investigando, el que iba hacia el ruido, o sea, hacia él:
// las retiradas terminaban a 0.17–0.79 m y, en retirada, cualquier ruido suyo de 0.3 o más la hace cazar.
//
// Aquí todo es de verdad salvo la escena: la rejilla del piso, la Entidad con su A* y sus estados, la cámara con
// su campo de visión (lo que decide "fuera de la vista"). Las puertas no se dibujan: cuentan como cerradas para la
// vista y ella las cruza sin abrirlas (el abrir lo prueban los recorridos).
import { PerspectiveCamera, Scene } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONFIG } from '../../src/config/ConfiguracionJuego';
import { puntoEnVista } from '../../src/director/Visibilidad';
import { Entidad } from '../../src/ia/Entidad';
import { Rejilla } from '../../src/mundo/Rejilla';
import { PISO_1 } from '../../src/pisos/piso1';
import { PISOS } from '../../src/pisos/catalogo';
import type { DefMapa } from '../../src/mundo/datos/TiposMapa';
import { crearContextoFalso, sinMuebles, sitiosDePasoDe, zonasCerradasDe } from './contextoFalso';
import type { PuntoObligado } from '../../src/mundo/SitiosDePaso';

const C = CONFIG.celda;
const PASO = 0.05;

interface Escena {
  filas: readonly string[];
  /** El mapa al empezar: sus puertas con llave siguen con ella y sus zonas, cerradas (B3). Sin él, todo abierto. */
  cerrado?: DefMapa;
  /** Celdas (pueden tener decimales): dónde está el jugador y hacia dónde mira; dónde está ella. */
  jugador: { x: number; y: number };
  mira: { x: number; y: number };
  ella: { x: number; y: number };
  /** Lo que hay que poder usar ahí (m): la marca de la grabación, el botón del ascensor. */
  obligado?: readonly PuntoObligado[];
}

/** El límite aprobado (B4): 0,3 m en toda la retirada, y 1 mm por redondeos, una sola vez. */
const LIMITE = 0.301;

/** Cuánto se acercó ella caminando recto de (x, z) a `hasta`: la distancia menor de todo el tramo, no la del final. Aparte, a mano. */
function loQueSeAcerco(x: number, z: number, hasta: { x: number; z: number }, j: { x: number; z: number }): number {
  let menor = Infinity;
  for (let k = 0; k <= 200; k++) menor = Math.min(menor, Math.hypot(x + ((hasta.x - x) * k) / 200 - j.x, z + ((hasta.z - z) * k) / 200 - j.z));
  return Math.hypot(x - j.x, z - j.z) - menor;
}

function armar(e: Escena, exigirCamino?: true): NonNullable<ReturnType<typeof armarSiHay>>;
function armar(e: Escena, exigirCamino: false): ReturnType<typeof armarSiHay>;
function armar(e: Escena, exigirCamino = true) {
  const m = armarSiHay(e);
  if (exigirCamino) expect(m, 'hay camino hacia el ruido').not.toBeNull();
  return m!;
}

function armarSiHay(e: Escena) {
  const rejilla = new Rejilla(e.filas);
  const conLlave = (gx: number, gy: number) => e.cerrado?.puertas.some((p) => p.x === gx && p.y === gy && p.llave !== undefined) ?? false;
  const nivel = {
    rejilla,
    costoCriatura: (gx: number, gy: number) => (rejilla.esPortal(gx, gy) || conLlave(gx, gy) ? Infinity : rejilla.esPuerta(gx, gy) ? 3 : 0),
    zonaCerradaEn: e.cerrado ? zonasCerradasDe(e.cerrado, () => true) : () => null,
    consultaPuertaCerrada: (gx: number, gy: number) => rejilla.esPuerta(gx, gy),
    puertaEn: () => undefined,
    acolchadoEn: () => false,
    dePaso: sitiosDePasoDe(rejilla, e.obligado),
    holgura: sinMuebles(rejilla),
    escaleras: { pisableCriatura: () => false },
  };
  const camara = new PerspectiveCamera(72, 16 / 9, 0.05, 60);
  const falso = crearContextoFalso({ nivel, camara });
  const jugador = falso.ctx.jugador as unknown as { posicion: { x: number; y: number; z: number }; rapidez: number; pie: string };
  jugador.posicion.x = e.jugador.x * C;
  jugador.posicion.z = e.jugador.y * C;
  jugador.rapidez = 0;
  jugador.pie = 'piso';
  const mirar = (x: number, y: number) => {
    camara.position.set(jugador.posicion.x, 1.6, jugador.posicion.z);
    camara.lookAt(x * C, 1.6, y * C);
    camara.updateMatrixWorld();
  };
  mirar(e.mira.x, e.mira.y);

  const ella = new Entidad(new Scene(), rejilla);
  ella.posicion.set(e.ella.x * C, 0, e.ella.y * C);
  ella.fisica = true;
  // Antes de hundirse pregunta por su cuerpo de verdad (CX-36): el mismo modelo del juego, donde ella está.
  Object.assign(falso.ctx, { entidad: ella });
  ella.modelo.fijarVisible(true);
  const ponerCuerpo = (dt: number) => {
    ella.modelo.raiz.position.copy(ella.posicion);
    ella.modelo.raiz.rotation.y = ella.rumbo;
    ella.modelo.actualizar(dt, 0, ella.pose);
  };
  ponerCuerpo(PASO);
  // Viene de Investigando: su camino iba hacia el último ruido, que hizo el jugador donde está.
  if (!ella.irHacia(jugador.posicion.x, jugador.posicion.z, falso.ctx)) return null;

  const distancia = () => ella.distanciaAlJugador(falso.ctx);
  const inicial = distancia();
  let minima = inicial;
  let maxima = inicial;
  let propio = 0;
  /**
   * Corre la retirada hasta `segundos` o hasta que se hunda. Anota si alguna vez desapareció a la vista. `alPaso` mueve al
   * jugador antes de cada paso de ella.
   */
  const correr = (segundos: number, dt = PASO, alPaso?: (t: number) => void) => {
    let desaparecioALaVista = false;
    for (let t = 0; t < segundos && ella.estado === 'retirada'; t += dt) {
      falso.reloj.ahora += dt;
      alPaso?.(t);
      const antes = ella.fisica;
      const { x, z } = ella.posicion;
      ella.maquina.actualizar(ella, falso.ctx, dt);
      ponerCuerpo(dt);
      propio += loQueSeAcerco(x, z, ella.posicion, jugador.posicion);
      // Donde se hundió, ¿él la veía? (se mide después del paso: doblar una esquina sí la saca de la vista).
      if (antes && !ella.fisica && enVista()) desaparecioALaVista = true;
      minima = Math.min(minima, distancia());
      maxima = Math.max(maxima, distancia());
    }
    return { desaparecioALaVista };
  };
  // La misma pregunta que se hace el juego (sin margen: lo que de verdad cae dentro del campo de visión).
  const enVista = () => puntoEnVista(falso.ctx, ella.posicion.x, 1.5, ella.posicion.z, 0);
  const retirarse = () => ella.cambiarEstado('retirada', falso.ctx);
  return { ella, falso, jugador, distancia, inicial, correr, retirarse, mirar, propio: () => propio, minimas: () => minima, maximas: () => maxima, enVista };
}

/**
 * El vestíbulo del Piso 1, un caso que encontró el barrido de abajo: el jugador en el borde este, mirando al norte;
 * ella a 2.6 m, frente a él. El rincón fuera de la vista que elegía quedaba detrás de él: el camino pasaba por su
 * celda (antes del arreglo llegaba a 0.00 m).
 */
const VESTIBULO_ABIERTO: Escena = {
  filas: PISO_1.mapa.rejilla,
  jugador: { x: 22.5, y: 7.5 },
  mira: { x: 22.5, y: 0 },
  ella: { x: 22.5, y: 7.5 - 2.6 / C },
};

/** Un callejón: ella al fondo, el jugador tapando la única salida y mirándola. No hay adónde ir sin acercarse. */
const CALLEJON: Escena = {
  filas: ['#########', '#.......#', '#########'],
  jugador: { x: 4.5, y: 1.5 },
  mira: { x: 7.5, y: 1.5 },
  ella: { x: 7.5, y: 1.5 },
};

afterEach(() => vi.restoreAllMocks());

describe('La retirada no vuelve hacia el jugador', () => {
  it('en el vestíbulo, con el rincón fuera de la vista detrás del jugador: nunca se acerca, se aleja y se hunde fuera de la vista', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9); // retirada de verdad (las falsas son < 0.35)
    const m = armar(VESTIBULO_ABIERTO);
    m.retirarse();
    const { desaparecioALaVista } = m.correr(40);
    expect(m.minimas(), `la más cerca que llegó (empezó a ${m.inicial.toFixed(2)} m)`).toBeGreaterThanOrEqual(m.inicial - LIMITE);
    expect(m.maximas(), 'se alejó de verdad').toBeGreaterThan(m.inicial + 3);
    expect(m.ella.estado, 'terminó hundiéndose en la pared').toBe('paredes');
    expect(desaparecioALaVista, 'nunca desaparece delante del jugador').toBe(false);
  });

  it('acorralada en un callejón, sin salida que no la acerque: se queda donde está y no se hunde mientras la miran', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const m = armar(CALLEJON);
    const inicio = m.ella.posicion.clone();
    m.retirarse();
    const replanes = vi.spyOn(m.ella, 'retirarseSinAcercarme');
    m.correr(20);
    // Quieta a la vista, vuelve a mirar cada 1.5 s si ya puede irse (por si él se aparta).
    expect(replanes.mock.calls.length, 'vuelve a planear mientras la miran').toBeGreaterThanOrEqual(12);
    expect(m.ella.posicion.distanceTo(inicio), 'no camina hacia él').toBeLessThan(0.05);
    expect(m.ella.estado, 'sigue ahí: hundirse a la vista sería desaparecer delante de él').toBe('retirada');
    expect(m.ella.fisica).toBe(true);
    // El jugador mira para otro lado: entonces sí se hunde.
    m.mirar(0, 1.5);
    const { desaparecioALaVista } = m.correr(1);
    expect(m.ella.estado).toBe('paredes');
    expect(desaparecioALaVista).toBe(false);
  });

  it('la retirada falsa sigue existiendo: al llegar fuera de la vista se queda quieta, sus pasos se alejan, y luego se hunde', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1); // retirada falsa
    const m = armar(VESTIBULO_ABIERTO);
    m.retirarse();
    // Camina hasta un lugar fuera de la vista y espera ahí (10–18 s): sigue con cuerpo, quieta.
    for (let i = 0; i < 40 * 20 && !(m.ella.velocidadActual === 0 && m.falso.sonidos.includes('paso_entidad')); i++) m.correr(PASO);
    expect(m.falso.sonidos.filter((s) => s === 'paso_entidad').length, 'los cinco pasos que se alejan').toBe(5);
    expect(m.ella.estado).toBe('retirada');
    expect(m.ella.fisica).toBe(true);
    expect(m.enVista(), 'espera donde él no la ve').toBe(false);
    m.correr(20);
    expect(m.ella.estado).toBe('paredes');
    expect(m.minimas()).toBeGreaterThanOrEqual(m.inicial - LIMITE);
  });

  it('con un rincón fuera de la vista y un camino que no pasa junto a él, se va por ahí como siempre', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    // El jugador al sur mirando al norte; detrás de ella, el cuarto de contadores (tras su puerta, fuera de la vista).
    const m = armar({ filas: PISO_1.mapa.rejilla, jugador: { x: 15.5, y: 12.5 }, mira: { x: 15.5, y: 2 }, ella: { x: 15.5, y: 12.5 - 2.6 / C } });
    m.retirarse();
    const { desaparecioALaVista } = m.correr(40);
    expect(m.ella.estado).toBe('paredes');
    expect(m.minimas()).toBeGreaterThanOrEqual(m.inicial - LIMITE);
    expect(desaparecioALaVista).toBe(false);
  });

  // --- B4: lo que se acerca por su cuenta, en toda la retirada y no por tramos ---
  // El contraejemplo de Codex (H-03): desde una posición con decimales, una recta entre dos sitios permitidos pasaba más
  // cerca. Con cualquier ritmo de actualización, de 120 pasos por segundo a uno de un cuarto de segundo.
  it.each([1 / 120, 1 / 60, 1 / 30, 0.05, 0.1, 0.25])('desde una posición con decimales, el tramo entero cabe en 0,3 m (pasos de %f s)', (dt) => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const piso4 = PISOS.find((p) => p.id === 'piso4')!;
    const j = { x: 31.313139 / C, y: 4.196775 / C };
    const e = { x: 29.234089 / C, y: 2.63551 / C };
    const m = armar({ filas: piso4.mapa.rejilla, jugador: j, mira: e, ella: e });
    m.retirarse();
    m.correr(30, dt);
    expect(m.propio()).toBeLessThanOrEqual(LIMITE);
    expect(m.minimas()).toBeGreaterThanOrEqual(m.inicial - LIMITE);
    // Se movió (el cuarto es pequeño y él está junto a la única puerta: solo puede irse al rincón de más allá).
    expect(m.maximas()).toBeGreaterThan(m.inicial + 0.3);
  });

  it('si es él quien camina hacia ella, no gasta nada; si se acercara ella, sí', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const m = armar({ ...CALLEJON, jugador: { x: 2.5, y: 1.5 } });
    m.retirarse();
    // Acorralada al fondo: él camina 4 m hacia ella, mirándola.
    m.correr(4, PASO, () => {
      m.jugador.posicion.x += 1 * PASO;
      m.mirar(7.5, 1.5);
    });
    expect(m.distancia(), 'él sí se acercó').toBeLessThan(m.inicial - 3.5);
    expect(m.ella.acercadoAlRetirarme).toBe(0);
    expect(m.propio()).toBe(0);
  });

  it('él se mueve y ella replanea muchas veces: la cuenta no vuelve a cero ni se le devuelve al alejarse', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    let planes = 0;
    let gastaron = 0;
    // Un salón cerrado, sin un rincón donde esconderse: él le da vueltas, cambia de lado y la mira siempre.
    const salon = ['#########', '#.......#', '#.......#', '#...#...#', '#.......#', '#.......#', '#########'];
    for (const [desde, sentido, dt] of [[0, 1, 1 / 60], [2, -1, 0.05], [4, 1, 0.05], [5, -1, 1 / 30], [1, 1, 0.1], [3, -1, 0.05]] as const) {
      const centro = { x: 4.5, y: 2.5 };
      const en = (a: number) => ({ x: 4.5 + (Math.cos(a) * 3.4) / C, y: 3.5 + (Math.sin(a) * 2.6) / C });
      const m = armar({ filas: salon, jugador: en(desde), mira: centro, ella: centro });
      m.retirarse();
      const planear = vi.spyOn(m.ella, 'buscarPuntoSalida');
      let antes = 0;
      m.correr(25, dt, (t) => {
        expect(m.ella.acercadoAlRetirarme, 'nunca baja').toBeGreaterThanOrEqual(antes);
        antes = m.ella.acercadoAlRetirarme;
        // Camina 2 s, se para 2 s, y cada tanto se devuelve.
        const a = desde + sentido * (Math.floor(t / 4) * 0.9 + Math.min(2, t % 4) * 0.45) * (Math.floor(t / 12) % 2 ? -1 : 1);
        const p = en(a);
        m.jugador.posicion.x = p.x * C;
        m.jugador.posicion.z = p.y * C;
        m.mirar(m.ella.posicion.x / C, m.ella.posicion.z / C);
      });
      planes += planear.mock.calls.length;
      if (m.propio() > 0.05) gastaron++;
      expect(m.propio(), `desde ${desde}`).toBeLessThanOrEqual(LIMITE);
      planear.mockRestore();
    }
    expect(planes, 'replaneó').toBeGreaterThan(10);
    expect(gastaron, 'alguna gastó: la prueba la puso en aprietos').toBeGreaterThan(0);
  });

  // Lo que planeó deja de valer en cuanto él camina: aquí se agota el presupuesto en marcha, y ahí se tiene que detener.
  it('él camina sin rumbo por los cuatro pisos mientras ella se va: ni sumando toda la retirada pasa del límite', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    let semilla = 7;
    const azar = () => (semilla = (semilla * 48271) % 2147483647) / 2147483647;
    const malas: string[] = [];
    let casos = 0;
    let agotaron = 0;
    for (const piso of PISOS) {
      const r = new Rejilla(piso.mapa.rejilla);
      const libre = (x: number, y: number) => r.esTransitable(Math.floor(x), Math.floor(y)) && !r.esPuerta(Math.floor(x), Math.floor(y));
      for (let hechos = 0, intentos = 0; hechos < 90 && intentos < 6000; intentos++) {
        const j = { x: azar() * r.ancho, y: azar() * r.alto };
        const a = azar() * Math.PI * 2;
        const lejos = (1.8 + azar() * 2.6) / C;
        const e = { x: j.x + Math.cos(a) * lejos, y: j.y + Math.sin(a) * lejos };
        if (!libre(j.x, j.y) || !libre(e.x, e.y) || !r.hayLineaDeVision(j.x * C, j.y * C, e.x * C, e.y * C, () => true)) continue;
        const m = armar({ filas: piso.mapa.rejilla, jugador: j, mira: e, ella: e }, false);
        if (!m) continue;
        hechos++;
        casos++;
        m.retirarse();
        let rumbo = azar() * Math.PI * 2;
        const dt = [1 / 60, 0.05, 0.1][hechos % 3];
        m.correr(20, dt, () => {
          if (azar() < dt * 0.6) rumbo = azar() * Math.PI * 2;
          const p = m.jugador.posicion;
          const [x, z] = [p.x + Math.cos(rumbo) * 1.6 * dt, p.z + Math.sin(rumbo) * 1.6 * dt];
          if (libre(x / C, z / C)) Object.assign(p, { x, z });
          else rumbo = azar() * Math.PI * 2;
          m.mirar(m.ella.posicion.x / C, m.ella.posicion.z / C);
        });
        if (m.propio() > 0.28) agotaron++;
        if (m.propio() > LIMITE) malas.push(`${piso.id}: se acercó ${m.propio().toFixed(3)} m`);
      }
    }
    expect(casos).toBeGreaterThan(300);
    expect(agotaron, 'algunas lo gastaron todo').toBeGreaterThan(5);
    expect(malas).toEqual([]);
  }, 60_000);

  // --- B5: nunca desaparece mientras algo de ella pudiera estarse viendo ---
  it('una falsa retirada que termina con él mirándola otra vez no la borra delante de él, ni repite los pasos (H-04)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const m = armar(CALLEJON);
    m.retirarse();
    m.mirar(0, 1.5);
    m.correr(2);
    const pasos = () => m.falso.sonidos.filter((s) => s === 'paso_entidad').length;
    expect(pasos(), 'sus pasos se alejan').toBe(5);
    // Se vuelve a mirarla antes de que se cumpla la espera (10 a 18 s) y no deja de hacerlo.
    m.mirar(7.5, 1.5);
    m.correr(30);
    expect(m.ella.estado).toBe('retirada');
    expect(m.ella.fisica).toBe(true);
    expect(pasos()).toBe(5);
    m.mirar(0, 1.5);
    m.correr(0.2);
    expect(m.ella.estado, 'en cuanto deja de mirar, se va').toBe('paredes');
  });

  it('con el centro tapado por la esquina y un brazo asomando, sigue ahí', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    // Un cuarto sin más salida que el pasillo donde está él: ella, al lado del vano, pegada a la pared.
    const filas = ['##########', '#...#....#', '#...#....#', '#........#', '##########'];
    const ella = { x: 3.35, y: 1.9 };
    const m = armar({ filas, jugador: { x: 8.5, y: 3.5 }, mira: { x: 4, y: 3 }, ella });
    m.retirarse();
    m.ella.olvidarCamino();
    vi.spyOn(m.ella, 'buscarPuntoSalida').mockReturnValue(null);
    vi.spyOn(m.ella, 'retirarseSinAcercarme').mockReturnValue(false);
    // El pasillo de él, su centro: tapado. La punta de un brazo, no.
    let [tapada, asomando] = [0, 0];
    for (let y = 1.9; y < 3.4; y += 0.1) {
      m.ella.posicion.z = y * C;
      const r = new Rejilla(filas);
      const ve = (dx: number, dz: number) => r.hayLineaDeVision(m.jugador.posicion.x, m.jugador.posicion.z, m.ella.posicion.x + dx, m.ella.posicion.z + dz, () => false);
      const brazo = Array.from({ length: 24 }, (_, i) => ve(Math.cos((i * Math.PI) / 12) * 0.8, Math.sin((i * Math.PI) / 12) * 0.8)).some(Boolean);
      if (ve(0, 0)) break;
      tapada++;
      if (!brazo) continue;
      asomando++;
      m.correr(0.2);
      expect(m.ella.fisica, `a ${(3.5 - y).toFixed(1)} celdas del pasillo`).toBe(true);
    }
    expect(tapada).toBeGreaterThan(0);
    expect(asomando, 'hubo sitios así').toBeGreaterThan(2);
  });

  // --- B6: pasar no es quedarse ---------------------------------------------------------------------------------

  /** Un pasillo largo, y al fondo una cabina abierta: lo más lejos de él que hay. */
  const CON_CABINA: Escena = {
    filas: ['###########', '#.........A', '###########'],
    jugador: { x: 1.5, y: 1.5 },
    mira: { x: 9.5, y: 1.5 },
    ella: { x: 4.5, y: 1.5 },
  };

  it('la cabina abierta no es adonde se va a parar, aunque sea lo más lejos de él; ni la marca donde hay que grabar', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const m = armar(CON_CABINA);
    m.retirarse();
    m.correr(20);
    expect(m.ella.fisica, 'él no deja de mirarla').toBe(true);
    expect(Math.floor(m.ella.posicion.x / C), 'la última celda del pasillo, no la cabina').toBe(9);
    // Con la marca en esa última celda, se queda antes: a la vista de él, pero sin pisarla.
    const n = armar({ ...CON_CABINA, obligado: [{ x: 9.5 * C, z: 1.5 * C, radio: 1 }] });
    n.retirarse();
    n.correr(20);
    expect(Math.floor(n.ella.posicion.x / C)).toBe(8);
  });

  it('por una puerta pasa, pero no se queda en el vano ni junto a él si hay otro sitio', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    // Él la mira desde el pasillo; ella puede salir por la puerta a un cuarto de tres celdas.
    const m = armar({ filas: ['###########', '#....P....#', '###########'], jugador: { x: 1.5, y: 1.5 }, mira: { x: 9.5, y: 1.5 }, ella: { x: 3.5, y: 1.5 } });
    m.retirarse();
    m.correr(30);
    expect(Math.floor(m.ella.posicion.x / C), 'cruzó la puerta y siguió').toBeGreaterThanOrEqual(7);
  });

  it('una falsa retirada no espera de pie donde estorba: ahí se va de verdad', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    // Un cuarto donde todo queda junto a la puerta o a la marca, y él de espaldas.
    const m = armar({ filas: ['######', '#..P.#', '######'], jugador: { x: 1.5, y: 1.5 }, mira: { x: 0, y: 1.5 }, ella: { x: 2.5, y: 1.5 }, obligado: [{ x: 1.5 * C, z: 1.5 * C, radio: 1 }] });
    m.retirarse();
    m.correr(12);
    expect(m.ella.estado).toBe('paredes');
    expect(m.falso.sonidos.filter((s) => s === 'paso_entidad'), 'sin fingir que se aleja').toEqual([]);
  });

  it.each([
    ['caminar hacia ella la despierta', -1, 0.5, true],
    ['apartarse de ella en silencio, no', 1, 0.5, false],
    ['quedarse mirándola, tampoco', 0, 0, false],
  ] as const)('quieta a la vista no es un mueble: %s', (_nombre, hacia, rapidez, caza) => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const m = armar(CALLEJON);
    m.retirarse();
    m.correr(2);
    const radio = m.falso.ctx.dificultad.radioPresencia;
    const cazar = vi.spyOn(m.ella, 'cazar').mockImplementation(() => undefined);
    m.jugador.posicion.x = m.ella.posicion.x - radio + 0.25;
    m.mirar(7.5, 1.5);
    m.correr(0.5);
    expect(cazar, 'de pie, cerca, sin moverse').not.toHaveBeenCalled();
    m.jugador.rapidez = rapidez;
    m.correr(1, PASO, () => {
      m.jugador.posicion.x -= hacia * rapidez * PASO;
      m.mirar(7.5, 1.5);
    });
    expect(cazar.mock.calls.length > 0).toBe(caza);
    if (caza) expect(cazar.mock.calls[0][0]).toBe('presencia');
  });

  it('otra retirada empieza de cero', () => {
    const m = armar(CALLEJON);
    m.retirarse();
    (m.ella as unknown as { acercado: number }).acercado = 0.29;
    expect(m.ella.acercadoAlRetirarme).toBe(0.29);
    m.ella.cambiarEstado('paredes', m.falso.ctx);
    m.retirarse();
    expect(m.ella.acercadoAlRetirarme).toBe(0);
  });

  // El barrido: en cada piso, el jugador en una de cada dos celdas, mirando a cada lado; ella a 2.6 m frente a él (a la
  // vista), viniendo hacia el ruido. Antes del arreglo se acercaba en 161 de 548 situaciones del Piso 4, 173 de 546 en
  // el 3 y el 2, y 65 de 618 en el 1 (barrido completo del 2026-12-22): casi siempre porque el camino a su rincón pasaba
  // junto a él. Son posiciones de geometría, no la frecuencia en partidas reales.
  // Con las puertas con llave como al empezar tiene menos por dónde irse (B3): tampoco entonces.
  it.each([
    ['con todo abierto', false],
    ['con lo que la historia tiene cerrado', true],
  ] as const)('en ningún piso, en ninguna posición del barrido, la retirada la acerca al jugador (%s)', (_nombre, cerrado) => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const malas: string[] = [];
    let casos = 0;
    for (const piso of PISOS) {
      const r = new Rejilla(piso.mapa.rejilla);
      for (let gy = 0; gy < r.alto; gy++) {
        for (let gx = (gy % 2); gx < r.ancho; gx += 2) {
          if (!r.esTransitable(gx, gy) || r.esPuerta(gx, gy)) continue;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ex = gx + 0.5 + (dx * 2.6) / C;
            const ey = gy + 0.5 + (dy * 2.6) / C;
            const egx = Math.floor(ex);
            const egy = Math.floor(ey);
            if (!r.esTransitable(egx, egy) || r.esPuerta(egx, egy)) continue;
            if (!r.hayLineaDeVision((gx + 0.5) * C, (gy + 0.5) * C, ex * C, ey * C, () => false)) continue;
            const m = armar({ filas: piso.mapa.rejilla, jugador: { x: gx + 0.5, y: gy + 0.5 }, mira: { x: ex, y: ey }, ella: { x: ex, y: ey }, cerrado: cerrado ? piso.mapa : undefined }, false);
            if (!m) continue;
            casos++;
            m.retirarse();
            m.correr(30);
            const fin = m.ella.posicion;
            // (El vano entre dos cuartos de la misma zona no es de ningún cuarto; la puerta con llave, para ella, es un muro.)
            if (cerrado && !m.ella.fisica && !r.esPuerta(r.aCelda(fin.x), r.aCelda(fin.z)) && m.falso.ctx.nivel.zonaCerradaEn(r.aCelda(fin.x), r.aCelda(fin.z)) !== m.falso.ctx.nivel.zonaCerradaEn(egx, egy)) malas.push(`${piso.id}: jugador (${gx}, ${gy}), cruzó a lo cerrado`);
            if (m.propio() > LIMITE) malas.push(`${piso.id}: jugador (${gx}, ${gy}) mirando (${dx}, ${dy}), se acercó ${m.propio().toFixed(3)} m`);
          }
        }
      }
    }
    expect(casos, 'el barrido probó algo').toBeGreaterThan(500);
    expect(malas.slice(0, 10), `${malas.length} de ${casos} situaciones se acercan`).toEqual([]);
  }, 60_000);
});
