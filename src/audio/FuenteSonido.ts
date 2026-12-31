// Aquí está una instancia de sonido sonando. Su cadena de nodos es:
//   buffer → filtro (oclusión) → ganancia → panner 3D → bus
//                                      └→ envío a la reverberación (la del bus)
// La oclusión es clave: un golpe detrás de dos muros suena apagado y grave,
// así el jugador aprende a "leer" dónde está la criatura sin verla. A través de un cuarto acolchado (el cuarto
// sordo del Piso 2) casi no pasa nada, en ningún sentido.
//
// Un sonido NACE en su sitio y con su oclusión (M22): antes todo arrancaba en el origen del mapa, sin muros, y "viajaba"
// hasta su lugar en 50 ms. Se perdía el golpe inicial de cada paso y se colaba un chasquido brillante a través de los
// muros. Lo que cambia después (algo que se mueve, una puerta que se abre) sí se suaviza.
import { TRANSMISION_ACOLCHADO } from '../mundo/Aislamiento';
import { azarDecorado } from '../utilidades/Aleatorio';
import type { OpcionesSonido, Posicion3D } from './TiposAudio';

/** A través de un cuarto acolchado solo pasa lo más grave (Hz). */
const CORTE_AISLADO = 160;
/** El eco también se pierde con la distancia, pero mucho menos que lo directo: así lo lejano suena "al fondo". */
const CAIDA_DEL_ECO = 0.55;
/** Un bucle no entra de golpe (s): empezar a mitad de una onda es un chasquido. */
const ENTRADA_BUCLE = 0.04;

/** Lo que hay entre la fuente y mis oídos. */
export interface Trayecto {
  /** Muros en medio (con decimales: dar la vuelta por una puerta cuesta menos que uno). */
  readonly obstaculos: number;
  /** 0..1: escuchando con atención, los muros tapan menos. */
  readonly reduccion: number;
  readonly aislado: boolean;
  /** Metros hasta mí. */
  readonly distancia: number;
  /** Desde dónde se oye, si no es desde donde está (entra por una abertura). */
  readonly desde?: { readonly x: number; readonly z: number } | null;
}

export class FuenteSonido {
  /** Dónde está de verdad. */
  readonly posicion: Posicion3D | null;
  readonly dentroPared: boolean;
  terminada = false;
  /** Lo nombro para el tope de voces: lo decorativo cede primero. */
  readonly decorativo: boolean;
  readonly bucle: boolean;
  /** Aviso cuando deja de sonar (sola o porque la detuvieron). */
  alTerminar: (() => void) | null = null;

  private readonly fuente: AudioBufferSourceNode;
  private readonly filtro: BiquadFilterNode;
  private readonly ganancia: GainNode;
  private readonly panner: PannerNode | null;
  private readonly envio: GainNode;
  private volumen: number;
  private atenuacion = 1;
  private readonly envioBase: number;
  /** Desde dónde se oye ahora (distinto de `posicion` si entra por una puerta). */
  private desde: { readonly x: number; readonly z: number } | null = null;
  private apagando = false;
  private colocada = false;

  constructor(
    private readonly contexto: BaseAudioContext,
    buffer: AudioBuffer,
    destino: AudioNode,
    envioReverb: AudioNode,
    opciones: OpcionesSonido,
    hrtf: boolean,
    trayecto: ((fuente: FuenteSonido) => Trayecto | null) | null = null,
  ) {
    this.posicion = opciones.posicion ? { ...opciones.posicion } : null;
    this.dentroPared = opciones.dentroPared ?? false;
    this.decorativo = opciones.decorativo ?? false;
    this.bucle = opciones.bucle ?? false;
    this.volumen = opciones.volumen ?? 1;
    this.envioBase = opciones.reverb ?? (this.posicion ? 0.5 : 0.15);

    this.fuente = contexto.createBufferSource();
    this.fuente.buffer = buffer;
    this.fuente.loop = this.bucle;
    const variacion = opciones.variacion ?? 0.04;
    this.fuente.playbackRate.value = (opciones.tono ?? 1) * (1 + ((opciones.decorativo ? azarDecorado() : Math.random()) * 2 - 1) * variacion);

    this.filtro = contexto.createBiquadFilter();
    this.filtro.type = 'lowpass';
    this.filtro.frequency.value = this.dentroPared ? 520 : 20000;
    this.filtro.Q.value = 0.7;

    this.ganancia = contexto.createGain();
    this.ganancia.gain.value = this.volumen;
    this.envio = contexto.createGain();
    this.envio.gain.value = this.envioBase;

    this.fuente.connect(this.filtro);
    this.filtro.connect(this.ganancia);

    if (this.posicion) {
      this.panner = contexto.createPanner();
      this.panner.panningModel = hrtf ? 'HRTF' : 'equalpower';
      this.panner.distanceModel = 'inverse';
      this.panner.refDistance = opciones.distanciaReferencia ?? 1.2;
      this.panner.maxDistance = 60;
      this.panner.rolloffFactor = opciones.caida ?? 1.1;
      this.ganancia.connect(this.panner);
      this.panner.connect(destino);
    } else {
      this.panner = null;
      this.ganancia.connect(destino);
    }
    this.ganancia.connect(this.envio);
    this.envio.connect(envioReverb);

    // En su sitio y con su oclusión ANTES de sonar.
    const inicial = trayecto?.(this) ?? null;
    if (inicial) this.aplicarTrayecto(inicial);
    else this.ubicar(0);
    this.colocada = true;
    if (this.bucle) {
      const nivel = this.ganancia.gain.value;
      this.ganancia.gain.value = 0;
      this.ganancia.gain.setTargetAtTime(nivel, contexto.currentTime, ENTRADA_BUCLE / 3);
    }

    this.fuente.onended = () => this.liberar();
    this.fuente.start(contexto.currentTime + (opciones.retraso ?? 0));
  }

  /** Lo llevo a un punto nuevo (la próxima vez que se revise el trayecto, su oclusión también). */
  moverA(x: number, y: number, z: number): void {
    if (!this.panner || !this.posicion) return;
    this.posicion.x = x;
    this.posicion.y = y;
    this.posicion.z = z;
    // Si entra por una abertura, de dónde se oye lo decide el trayecto.
    if (!this.desde) this.ubicar(0.02);
  }

  /** Pongo el panner donde se oye: enseguida (0) o suavizado. */
  private ubicar(suavizado: number): void {
    const { panner, posicion } = this;
    if (!panner || !posicion) return;
    const x = this.desde?.x ?? posicion.x;
    const z = this.desde?.z ?? posicion.z;
    if (panner.positionX) {
      this.fijar(panner.positionX, x, suavizado);
      this.fijar(panner.positionY, posicion.y, suavizado);
      this.fijar(panner.positionZ, z, suavizado);
    } else {
      // Navegadores antiguos.
      (panner as PannerNode & { setPosition(x: number, y: number, z: number): void }).setPosition(x, posicion.y, z);
    }
  }

  private fijar(parametro: AudioParam, valor: number, suavizado: number): void {
    if (suavizado > 0 && this.colocada) parametro.setTargetAtTime(valor, this.contexto.currentTime, suavizado);
    else parametro.value = valor;
  }

  /**
   * Aplico lo que hay entre la fuente y yo: muros, distancia y por dónde entra. Mientras se apaga, no: el trayecto
   * volvería a subir lo que se está yendo (los fundidos largos terminaban en un corte).
   */
  aplicarTrayecto(t: Trayecto): void {
    if (!this.posicion || !this.panner || this.apagando) return;
    const n = t.obstaculos * (1 - t.reduccion) + (this.dentroPared ? 1.2 * (1 - t.reduccion * 0.6) : 0);
    // A través de un cuarto acolchado casi no llega nada, ni escuchando con atención: un golpe sordo, muy lejos.
    const corte = t.aislado ? CORTE_AISLADO : Math.max(220, 18000 / (1 + n * 6));
    this.atenuacion = Math.pow(0.6, n) * (t.aislado ? TRANSMISION_ACOLCHADO : 1);
    this.fijar(this.filtro.frequency, corte, 0.08);
    this.fijar(this.ganancia.gain, this.volumen * this.atenuacion, 0.08);
    // Detrás de muros, el sonido llega más "reverberado" que directo. Y con la distancia, el eco también se pierde.
    const { refDistance, rolloffFactor } = this.panner;
    const lejos = refDistance / (refDistance + rolloffFactor * Math.max(0, t.distancia - refDistance));
    this.fijar(this.envio.gain, this.envioBase * (1 + Math.min(n, 2) * 0.3) * Math.pow(lejos, CAIDA_DEL_ECO), 0.1);
    const antes = this.desde;
    this.desde = t.desde ?? null;
    if (this.desde || antes) this.ubicar(0.09);
    else if (!this.colocada) this.ubicar(0);
  }

  /** Cambio el volumen (los muros siguen contando). */
  fijarVolumen(volumen: number, transicion = 0.1): void {
    this.volumen = volumen;
    if (this.apagando) return;
    this.ganancia.gain.setTargetAtTime(volumen * this.atenuacion, this.contexto.currentTime, transicion / 3);
  }

  /** Cambio la velocidad de algo que ya suena (una canica que se frena). */
  fijarTono(tono: number, transicion = 0.06): void {
    if (this.terminada) return;
    this.fuente.playbackRate.setTargetAtTime(tono, this.contexto.currentTime, transicion / 3);
  }

  /** Lo fuerte que llega, a ojo (para el tope de voces). */
  get presencia(): number {
    return this.volumen * this.atenuacion;
  }

  detener(fundido = 0.08): void {
    if (this.terminada || this.apagando) return;
    this.apagando = true;
    const t = this.contexto.currentTime;
    const g = this.ganancia.gain;
    // Fijo a mano el nivel de ahora: con `cancelAndHoldAtTime`, Chrome corta en seco si venía suavizándose.
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + fundido);
    try {
      this.fuente.stop(t + fundido + 0.02);
    } catch {
      // Ya estaba detenida.
    }
  }

  private liberar(): void {
    if (this.terminada) return;
    this.terminada = true;
    this.fuente.disconnect();
    this.filtro.disconnect();
    this.ganancia.disconnect();
    this.envio.disconnect();
    this.panner?.disconnect();
    this.alTerminar?.();
  }
}
