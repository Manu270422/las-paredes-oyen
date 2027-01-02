// Aquí están los sonidos de los objetos sueltos (M31 y M39): vidrio que tintinea, rueda y se rompe, y una lata. Hechos con números,
// nada grabado, y tocados por el motor de siempre, con su sitio y su eco. Se preparan de a uno por cuadro: en un teléfono, armarlos
// todos de golpe se notaría.
import type { FuenteSonido } from '../../audio/FuenteSonido';
import type { OpcionesSonido } from '../../audio/TiposAudio';
import { crearMuestras, envolvente, fundidos, normalizar, ruido } from '../../audio/sintesis/Sintetizador';

/**
 * Lo que hace falta del motor para tocar un sonido propio: lo reproduce como a los suyos. Pero `sonar` viene DESPUÉS de las reglas de
 * `reproducir`, así que las repito aquí (CX-56, ver `tocar`).
 */
type Motor = { contexto: BaseAudioContext; sonar(b: AudioBuffer, o: OpcionesSonido): FuenteSonido };
interface Punto {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const DOS_PI = Math.PI * 2;

/** Vidrio hueco: tres modos de la pared, que no son armónicos, y el aire de adentro que contesta grave. */
function vidrio(tasa: number, f: number, dura: number, aire: number): Float32Array {
  const modos = [[1, 1, 1], [2.32, 0.6, 0.62], [4.25, 0.3, 0.34], [6.63, 0.16, 0.2]] as const;
  return fundidos(normalizar(crearMuestras(dura, tasa, (t) => {
    let s = ruido() * envolvente(t, 0.0001, 0.0012) * 0.7 + Math.sin(DOS_PI * 176 * t) * envolvente(t, 0.002, 0.07) * aire;
    for (const [k, a, d] of modos) s += Math.sin(DOS_PI * f * k * t + k) * a * envolvente(t, 0.0002, d * dura * 0.3);
    return s;
  }), 0.8), tasa, 0.0002, 0.05);
}

/** Rueda sobre baldosa: el roce, y la costura del molde que pega una vez por vuelta. */
function rodando(tasa: number): Float32Array {
  let grave = 0;
  return fundidos(normalizar(crearMuestras(1.6, tasa, (t) => {
    grave += (ruido() - grave) * 0.09;
    const costura = Math.exp(-((t * 5.5) % 1) * 26);
    return grave * (0.55 + 0.45 * Math.sin(DOS_PI * 5.5 * t)) + Math.sin(DOS_PI * 1740 * t) * costura * 0.13 + Math.sin(DOS_PI * 176 * t) * costura * 0.25;
  }), 0.6), tasa, 0.02, 0.3);
}

/** Unos cuantos pedacitos que tintinean, cada uno a su hora: `[cuándo, qué tan agudo, qué tan fuerte, cuánto dura]`. */
type Pedazo = readonly [number, number, number, number];
const pedazos = (n: number, desde: number, hasta: number, fuerza: number): Pedazo[] =>
  Array.from({ length: n }, () => [desde + Math.random() ** 1.7 * (hasta - desde), 2600 + Math.random() * 5200, fuerza * (0.35 + 0.65 * Math.random()), 0.012 + Math.random() * 0.05] as const);
const tintineo = (t: number, lista: readonly Pedazo[]): number => {
  let s = 0;
  for (const [t0, f, a, d] of lista) if (t >= t0 && t < t0 + d * 7) s += (Math.sin(DOS_PI * f * (t - t0)) + 0.5 * Math.sin(DOS_PI * f * 2.76 * (t - t0))) * a * Math.exp(-(t - t0) / d);
  return s;
};

/** Se rompe: el estallido, la pared que se abre en dos golpes, y los pedazos que caen y resbalan. */
function rotura(tasa: number): Float32Array {
  const lluvia = pedazos(34, 0.015, 0.75, 0.5);
  let grave = 0;
  return fundidos(normalizar(crearMuestras(1.15, tasa, (t) => {
    const r = ruido();
    grave += (r - grave) * 0.22;
    const golpe = (r - grave) * (envolvente(t, 0.0003, 0.022) * 1.5 + envolvente(t - 0.031, 0.0004, 0.05) * 0.7);
    return golpe + grave * envolvente(t, 0.0006, 0.035) * 0.9 + Math.sin(DOS_PI * 1930 * t) * envolvente(t, 0.0003, 0.05) * 0.35 + tintineo(t, lluvia) * 0.42;
  }), 0.92), tasa, 0.0002, 0.12);
}

/** Vidrio molido bajo una suela. */
function crujido(tasa: number): Float32Array {
  const roces = pedazos(16, 0, 0.17, 0.6);
  return fundidos(normalizar(crearMuestras(0.32, tasa, (t) => ruido() * envolvente(t, 0.01, 0.045) * 0.28 * (0.5 + 0.5 * Math.sin(t * 910)) + tintineo(t, roces)), 0.7), tasa, 0.001, 0.05);
}

/** Lata vacía: chapa delgada, seca, con un zumbido corto. */
function lata(tasa: number, f: number): Float32Array {
  const modos = [[1, 1, 0.05], [1.63, 0.8, 0.04], [2.41, 0.7, 0.03], [3.9, 0.45, 0.02], [5.7, 0.3, 0.014]] as const;
  return fundidos(normalizar(crearMuestras(0.34, tasa, (t) => {
    let s = ruido() * envolvente(t, 0.0002, 0.004) * 0.9;
    for (const [k, a, d] of modos) s += Math.sin(DOS_PI * f * k * t + k * 2) * a * envolvente(t, 0.0003, d);
    return Math.tanh(s * 1.6);
  }), 0.8), tasa, 0.0002, 0.04);
}

export type Toque = 'vidrio' | 'lata';

export class SonidosSueltos {
  private readonly toques: Record<Toque, AudioBuffer[]> = { vidrio: [], lata: [] };
  private roce!: AudioBuffer;
  private rompe!: AudioBuffer;
  private cruje!: AudioBuffer;
  private readonly faltan: Array<() => void>;

  constructor(private readonly motor: Motor) {
    const tasa = motor.contexto.sampleRate;
    const buffer = (m: Float32Array): AudioBuffer => {
      const b = motor.contexto.createBuffer(1, m.length, tasa);
      b.getChannelData(0).set(m);
      return b;
    };
    this.faltan = [
      ...[0, 1, 2].map((v) => () => void this.toques.vidrio.push(buffer(vidrio(tasa, 2050 + v * 130, 0.55 + v * 0.05, 0.35)))),
      ...[0, 1].map((v) => () => void this.toques.lata.push(buffer(lata(tasa, 940 + v * 170)))),
      () => (this.roce = buffer(rodando(tasa))),
      () => (this.cruje = buffer(crujido(tasa))),
      () => (this.rompe = buffer(rotura(tasa))),
    ];
  }

  /** Uno por cuadro, desde que hay algo suelto en el piso. Si se necesitan antes, todos ya. */
  preparar(todos = false): void {
    do this.faltan.shift()?.();
    while (todos && this.faltan.length > 0);
  }

  toque(cual: Toque, p: Punto, volumen: number, tono: number, retraso = 0): void {
    this.preparar(true);
    const lista = this.toques[cual];
    this.sonar(lista[Math.floor(Math.random() * lista.length)], p, volumen, tono, retraso);
  }

  /**
   * Con el reloj del audio detenido (sin gesto todavía, la aplicación en segundo plano, el sistema me lo quitó), lo que pida ahora sonaría
   * al volver, tarde y todo junto: lo descarto, como el motor. Lo que oye ella es otra cosa (el evento `ruido`) y ese no se pierde.
   */
  private tocar(b: AudioBuffer, o: OpcionesSonido): FuenteSonido | null {
    return this.motor.contexto.state === 'running' ? this.motor.sonar(b, o) : null;
  }

  rotura(p: Punto): void {
    this.preparar(true);
    this.tocar(this.rompe, { posicion: { x: p.x, y: p.y + 0.05, z: p.z }, volumen: 1, variacion: 0.04, reverb: 0.55, distanciaReferencia: 2.4 });
  }

  crujido(p: Punto, volumen: number): void {
    this.preparar(true);
    this.sonar(this.cruje, p, volumen, 1, 0);
  }

  rueda(p: Punto, volumen: number, tono: number): FuenteSonido | null {
    this.preparar(true);
    return this.tocar(this.roce, { posicion: { x: p.x, y: p.y + 0.05, z: p.z }, volumen, tono, reverb: 0.3, distanciaReferencia: 1.2 });
  }

  private sonar(b: AudioBuffer, p: Punto, volumen: number, tono: number, retraso: number): void {
    this.tocar(b, { posicion: { x: p.x, y: p.y + 0.05, z: p.z }, volumen, tono, variacion: 0.03, reverb: 0.35, retraso, distanciaReferencia: 1.2 });
  }
}
