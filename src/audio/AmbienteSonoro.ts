// Aquí construyo la "cama" sonora permanente del edificio:
// - Tono de sala (el ruido grave de un edificio viejo, nunca hay silencio real).
// - Un dron casi inaudible cuya disonancia crece con la tensión.
// - Acúfeno (pitido en los oídos) cuando el estrés del jugador es alto.
// - Cada cuarto tiene su aire (M29): el tono de sala cambia de color al cruzar una puerta.
// - Sonidos lejanos al azar, cada uno donde tiene sentido: la gotera en un baño, la madera donde hay parqué. Son del
//   edificio y de la calle: ninguno anuncia nada, y los ratos de silencio tampoco.
// - Zumbido 3D de los tubos fluorescentes cuando hay luz.
import type { MotorAudio } from './MotorAudio';
import type { FuenteSonido } from './FuenteSonido';
import type { DefHabitacion, TipoReverb } from '../mundo/datos/TiposMapa';
import type { Rejilla } from '../mundo/Rejilla';
import type { Lampara } from '../mundo/Lampara';
import type { IdSonido } from './TiposAudio';
import { aleatorioDecorado, azarDecorado } from '../utilidades/Aleatorio';

interface SonidoLejano {
  id: IdSonido;
  volumen: number;
  peso: number;
  /** Cuánto le va ese cuarto (1 por defecto). null: un sitio sin cuarto. */
  donde?: (cuarto: DefHabitacion | null) => number;
  /** A qué altura (m). Por defecto, cualquiera. */
  alto?: readonly [number, number];
}

const conAgua = (c: DefHabitacion | null): boolean => c?.pared === 'azulejo' || c?.piso === 'azulejo';

const LEJANOS: SonidoLejano[] = [
  { id: 'crujido_madera', volumen: 0.5, peso: 3, donde: (c) => (c?.piso === 'parque' ? 1.4 : 0.45) },
  { id: 'goteo', volumen: 0.35, peso: 3, donde: (c) => (conAgua(c) ? 2.2 : 0.3) },
  { id: 'tuberia', volumen: 0.25, peso: 1, donde: (c) => (conAgua(c) ? 1.6 : 0.8) },
  { id: 'puerta_lenta', volumen: 0.2, peso: 1 },
  { id: 'agua_baja', volumen: 0.26, peso: 1, donde: (c) => (conAgua(c) ? 2.4 : 0.5), alto: [1.8, 2.6] },
  { id: 'asiento', volumen: 0.3, peso: 1.4, alto: [2.2, 2.7] },
  { id: 'camion_lejos', volumen: 0.5, peso: 0.9, alto: [0.4, 1] },
];

/** El aire de cada espacio: hasta dónde llega el tono de sala (Hz), cuánto suena, y la nota del cuarto (Hz, Q, dB). */
const AIRES: Record<TipoReverb, { corte: number; nivel: number; nota: readonly [number, number, number] }> = {
  pasillo: { corte: 340, nivel: 0.22, nota: [98, 1.1, 5] },
  sala: { corte: 380, nivel: 0.2, nota: [132, 0.9, 3] },
  habitacion: { corte: 300, nivel: 0.17, nota: [176, 1, 3.5] },
  bano: { corte: 560, nivel: 0.18, nota: [262, 1.8, 6.5] },
  escalera: { corte: 260, nivel: 0.27, nota: [58, 1.2, 7] },
  ducto: { corte: 480, nivel: 0.21, nota: [210, 2.4, 7] },
  acolchado: { corte: 150, nivel: 0.12, nota: [70, 0.7, 0] },
  exterior: { corte: 700, nivel: 0.2, nota: [120, 0.7, 0] },
};
/** Al cruzar una puerta el aire cambia en menos de un segundo; al callarse el edificio, tarda más. */
const CRUZA = 0.28;
const CALLA = 1.1;
/** Lo que queda del tono de sala en un rato de silencio. */
const EN_SILENCIO = 0.45;

/** El zumbido de una lámpara: baja y sube con su luz. */
interface Zumbido {
  readonly lampara: Lampara;
  readonly fuente: FuenteSonido;
  readonly volumen: number;
  factor: number;
}

/** Cada cuánto suena algo lejano (s); y, de vez en cuando, un rato en que no suena nada (M25). */
const CADA_LEJANO: [number, number] = [9, 24];
const DESCANSO: [number, number] = [48, 100];
const DESCANSA = 0.17;

const SEGUNDOS_TONO = 9;
/** Segundos del final que se funden con el principio. */
const COSTURA_TONO = 1;

/**
 * Ruido marrón que se puede repetir sin que se note. El ruido marrón deriva: el final no coincide con el principio, y al
 * repetirse daba un golpe sordo cada 4 s. Genero un poco de más y ese sobrante se funde con el comienzo.
 */
function tonoDeSala(tasa: number): Float32Array<ArrayBuffer> {
  const largo = tasa * SEGUNDOS_TONO;
  const costura = tasa * COSTURA_TONO;
  const crudo = new Float32Array(largo + costura);
  let ultimo = 0;
  for (let i = 0; i < crudo.length; i++) {
    ultimo = (ultimo + 0.02 * (azarDecorado() * 2 - 1)) / 1.02;
    crudo[i] = ultimo * 3.5;
  }
  const datos = crudo.slice(0, largo);
  for (let i = 0; i < costura; i++) {
    const p = (i / costura) * (Math.PI / 2);
    datos[i] = crudo[i] * Math.sin(p) + crudo[largo + i] * Math.cos(p);
  }
  return datos;
}

export class AmbienteSonoro {
  private tonoSala: AudioBufferSourceNode | null = null;
  private aire: { corte: BiquadFilterNode; nota: BiquadFilterNode; nivel: GainNode; calma: GainNode } | null = null;
  private cuarto: TipoReverb = 'pasillo';
  /** El rato de silencio propio (nadie lo pidió), y el que pide el edificio. */
  private descansa = false;
  private calla = false;
  private readonly ganDron: GainNode;
  private readonly filtroDron: BiquadFilterNode;
  private readonly osciladores: OscillatorNode[] = [];
  private readonly ganAcufeno: GainNode;
  private acufeno: OscillatorNode | null = null;
  private viento: FuenteSonido | null = null;
  private iniciado = false;
  private temporizador = 8;
  private readonly zumbidos = new Map<string, Zumbido>();

  constructor(private readonly motor: MotorAudio) {
    const ctx = motor.contexto;
    this.ganDron = ctx.createGain();
    this.ganDron.gain.value = 0;
    this.filtroDron = ctx.createBiquadFilter();
    this.filtroDron.type = 'lowpass';
    this.filtroDron.frequency.value = 140;
    this.filtroDron.connect(this.ganDron);
    this.ganDron.connect(motor.bus('ambiente'));
    this.ganAcufeno = ctx.createGain();
    this.ganAcufeno.gain.value = 0;
    this.ganAcufeno.connect(motor.bus('voz'));
  }

  iniciar(): void {
    if (this.iniciado) return;
    this.iniciado = true;
    const ctx = this.motor.contexto;

    // Tono de sala: ruido marrón (muy grave) en bucle.
    const buffer = ctx.createBuffer(1, ctx.sampleRate * SEGUNDOS_TONO, ctx.sampleRate);
    buffer.copyToChannel(tonoDeSala(ctx.sampleRate), 0);
    this.tonoSala = ctx.createBufferSource();
    this.tonoSala.buffer = buffer;
    this.tonoSala.loop = true;
    const corte = ctx.createBiquadFilter();
    corte.type = 'lowpass';
    const nota = ctx.createBiquadFilter();
    nota.type = 'peaking';
    const nivel = ctx.createGain();
    const calma = ctx.createGain();
    this.aire = { corte, nota, nivel, calma };
    const { corte: hz, nivel: cuanto, nota: [f, q, db] } = AIRES[this.cuarto];
    corte.frequency.value = hz;
    nota.frequency.value = f;
    nota.Q.value = q;
    nota.gain.value = db;
    nivel.gain.value = cuanto;
    this.tonoSala.connect(corte).connect(nota).connect(nivel).connect(calma).connect(this.motor.bus('ambiente'));
    this.tonoSala.start();

    // Dron: dos notas a medio tono de distancia (segunda menor), la disonancia más incómoda.
    for (const [frecuencia, tipo] of [[41.2, 'sine'], [43.65, 'sine'], [82.4, 'triangle']] as const) {
      const osc = ctx.createOscillator();
      osc.type = tipo;
      osc.frequency.value = frecuencia;
      osc.connect(this.filtroDron);
      osc.start();
      this.osciladores.push(osc);
    }
    // LFO lento sobre el filtro: el dron "respira".
    const lfo = ctx.createOscillator();
    const lfoGan = ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoGan.gain.value = 60;
    lfo.connect(lfoGan).connect(this.filtroDron.frequency);
    lfo.start();
    this.osciladores.push(lfo);

    this.acufeno = ctx.createOscillator();
    this.acufeno.frequency.value = 3150;
    this.acufeno.connect(this.ganAcufeno);
    this.acufeno.start();
  }

  /** Estoy en otro espacio: el mismo edificio, con otro aire. */
  fijarCuarto(tipo: TipoReverb): void {
    if (tipo === this.cuarto) return;
    this.cuarto = tipo;
    if (!this.aire) return;
    const t = this.motor.contexto.currentTime;
    const { corte, nivel, nota: [f, q, db] } = AIRES[tipo];
    this.aire.corte.frequency.setTargetAtTime(corte, t, CRUZA);
    this.aire.nivel.gain.setTargetAtTime(nivel, t, CRUZA);
    this.aire.nota.frequency.setTargetAtTime(f, t, CRUZA);
    this.aire.nota.Q.setTargetAtTime(q, t, CRUZA);
    this.aire.nota.gain.setTargetAtTime(db, t, CRUZA);
  }

  /** El edificio se calla (o vuelve). Suena igual que un rato de silencio cualquiera: callarse no quiere decir nada. */
  fijarCallado(si: boolean): void {
    if (si === this.calla) return;
    this.calla = si;
    this.calmar();
  }

  /** ¿Le toca un rato de silencio propio? Lo demás del ambiente lo respeta: si no, se distinguiría del que pide el director. */
  get descansando(): boolean {
    return this.descansa;
  }

  private calmar(): void {
    this.aire?.calma.gain.setTargetAtTime(this.calla || this.descansa ? EN_SILENCIO : 1, this.motor.contexto.currentTime, CALLA);
  }

  /** La tensión del director controla la disonancia y la presencia del dron. */
  fijarTension(tension: number): void {
    const t = this.motor.contexto.currentTime;
    this.ganDron.gain.setTargetAtTime(0.05 + tension * 0.22, t, 1.5);
    this.filtroDron.frequency.setTargetAtTime(110 + tension * 160, t, 2);
    if (this.osciladores[1]) this.osciladores[1].detune.setTargetAtTime(tension * 40, t, 3);
  }

  /** Pitido en los oídos con estrés muy alto (casi imperceptible, pero se siente). */
  fijarEstres(estres: number): void {
    const nivel = Math.max(0, estres - 0.6) / 0.4;
    this.ganAcufeno.gain.setTargetAtTime(nivel * 0.012, this.motor.contexto.currentTime, 0.8);
  }

  /** Viento del hueco de la escalera (solo suena cerca de la escalera). */
  iniciarViento(x: number, z: number): void {
    if (this.viento) return;
    this.viento = this.motor.reproducir('viento', { bus: 'ambiente', posicion: { x, y: 1.5, z }, bucle: true, volumen: 0.35, distanciaReferencia: 2, caida: 1.4, variacion: 0 });
  }

  /** Enciendo o apago los zumbidos 3D según el estado de cada tubo fluorescente. */
  sincronizarLamparas(lamparas: readonly Lampara[]): void {
    for (const lampara of lamparas) {
      if (lampara.tipo !== 'tubo' && lampara.tipo !== 'bombillo') continue;
      const suena = lampara.factor > 0.3;
      const actual = this.zumbidos.get(lampara.id);
      if (suena && !actual) {
        const volumen = lampara.tipo === 'tubo' ? 0.1 : 0.04;
        const fuente = this.motor.reproducir('zumbido', {
          bus: 'ambiente',
          posicion: { x: lampara.posicion.x, y: lampara.posicion.y, z: lampara.posicion.z },
          bucle: true,
          volumen: volumen * lampara.factor,
          distanciaReferencia: 0.8,
          caida: 1.6,
          variacion: 0.01,
          reverb: 0.2,
        });
        if (fuente) this.zumbidos.set(lampara.id, { lampara, fuente, volumen, factor: lampara.factor });
      } else if (!suena && actual) {
        actual.fuente.detener(0.05);
        this.zumbidos.delete(lampara.id);
      }
    }
  }

  /** El zumbido parpadea con la luz, en el mismo fotograma: un tubo que falla se oye fallar. */
  seguirParpadeo(): void {
    for (const z of this.zumbidos.values()) {
      if (Math.abs(z.lampara.factor - z.factor) < 0.08) continue;
      z.factor = z.lampara.factor;
      z.fuente.fijarVolumen(z.volumen * z.factor, 0.02);
    }
  }

  /** Cada cierto tiempo suena algo lejano en una parte transitable del edificio. */
  actualizar(dt: number, jugadorX: number, jugadorZ: number, rejilla: Rejilla, cuartoEn?: (x: number, z: number) => DefHabitacion | null): void {
    if (!this.iniciado) return;
    this.temporizador -= dt;
    if (this.temporizador > 0) return;
    this.descansa = azarDecorado() < DESCANSA;
    this.calmar();
    const [a, b] = this.descansa ? DESCANSO : CADA_LEJANO;
    this.temporizador = aleatorioDecorado(a, b);
    // Un rato en que no suena nada empieza sin nada.
    if (this.descansa) return;
    // Busco una celda transitable a 7-16 m del jugador.
    for (let intento = 0; intento < 12; intento++) {
      const angulo = azarDecorado() * Math.PI * 2;
      const distancia = aleatorioDecorado(7, 16);
      const x = jugadorX + Math.cos(angulo) * distancia;
      const z = jugadorZ + Math.sin(angulo) * distancia;
      if (!rejilla.esTransitable(rejilla.aCelda(x), rejilla.aCelda(z))) continue;
      const { id, volumen, alto: [bajo, arriba] = [0.5, 2.4] } = this.elegir(cuartoEn?.(x, z) ?? null);
      this.motor.reproducir(id, { bus: 'ambiente', posicion: { x, y: aleatorioDecorado(bajo, arriba), z }, volumen, variacion: 0.12, reverb: 0.7, decorativo: true });
      return;
    }
  }

  /** Lo que podría sonar ahí. */
  private elegir(cuarto: DefHabitacion | null): SonidoLejano {
    const pesos = LEJANOS.map((s) => s.peso * (s.donde?.(cuarto) ?? 1));
    let r = azarDecorado() * pesos.reduce((s, p) => s + p, 0);
    for (let i = 0; i < pesos.length; i++) {
      r -= pesos[i];
      if (r <= 0) return LEJANOS[i];
    }
    return LEJANOS[0];
  }

  detenerZumbidos(): void {
    for (const z of this.zumbidos.values()) z.fuente.detener(0.05);
    this.zumbidos.clear();
  }

  /** Cuando el motor detiene todo (reinicio), olvido mis referencias para recrearlas. */
  olvidarFuentes(): void {
    this.zumbidos.clear();
    this.viento = null;
  }
}
