// Aquí está quien cuida que el audio siga vivo (M29). El navegador se lo puede quitar al juego en cualquier momento: se cae el
// servicio de audio, desconectan los audífonos, entra una llamada. En Chrome, medido: avisa con un `error`, deja el contexto
// suspendido y no vuelve solo; el juego seguía andando mudo hasta la siguiente pausa.
//
// - Solo le pido al MISMO contexto que siga: no creo otro, ni fuentes, ni nodos. Lo que sonaba (los bucles, una voz a la mitad)
//   sigue por donde iba, porque su reloj también se detuvo.
// - Solo si el juego quiere oírse: en pausa o en segundo plano no lo despierto.
// - Si el navegador exige un gesto, lo espero (MotorAudio escucha el siguiente). Si no vuelve, lo digo una vez, no en cada intento.
// - Los ruidos que oye la criatura no pasan por aquí: van por el bus, suene o no el parlante.

/** 'perdido': ya no es un tropiezo, llevamos un rato en silencio. Se avisa una vez por corte. */
export type SucesoAudio = 'error' | 'cortado' | 'reloj quieto' | 'dispositivos' | 'perdido' | 'recuperado';

let oyente: ((que: SucesoAudio, detalle: string) => void) | null = null;
/** Quién se entera de lo que le pasa al audio (nucleo/Vigilancia.ts). */
export function atenderAudio(atender: typeof oyente): void {
  oyente = atender;
}

/** Cuándo lo intento (ms desde el corte, y luego cada tanto): una pausa que se cruza con una reanudación no llega ni al primero. */
const INTENTOS = [250, 900, 2000, 4500, 9000];
const CADA = 9000;
/** Con esto en silencio (ms), se perdió: se lo digo al jugador, que juega de oído. */
const PERDIDO = 2500;
/** El contexto dice que anda, pero su reloj no se mueve (ms): el dispositivo se quedó colgado. */
const QUIETO = 1500;
/** Un fotograma más largo que esto (ms) es un tirón del juego, no del audio. */
const TIRON = 500;

export class VigiaAudio {
  /** ¿El juego quiere oírse ahora? */
  quiere = false;
  /** Ya sonó alguna vez: antes del primer gesto, el silencio es lo normal. */
  private sono = false;
  private corte: number | null = null;
  private intento = 0;
  private espera: number | null = null;
  private perdido = false;
  private reloj = -1;
  private seMovio = 0;
  private latido = 0;

  constructor(
    private readonly contexto: AudioContext,
    private readonly reanudar: () => void,
  ) {
    this.sono = contexto.state === 'running';
    contexto.addEventListener('statechange', () => this.revisar());
    // `error` es del dispositivo o del motor de audio del navegador; el cambio de estado llega aparte, justo después.
    contexto.addEventListener('error', () => this.decir('error'));
    globalThis.navigator?.mediaDevices?.addEventListener?.('devicechange', () => this.decir('dispositivos'));
  }

  private decir(que: SucesoAudio, detalle = ''): void {
    oyente?.(que, [this.contexto.state, `reloj ${this.contexto.currentTime.toFixed(1)} s`, detalle].filter(Boolean).join(', '));
  }

  /** El juego empieza a querer oírse, o deja de quererlo (la pausa). */
  querer(si: boolean): void {
    this.quiere = si;
    this.seMovio = performance.now();
    if (!si) this.dejar();
    else if (this.sono && this.contexto.state !== 'running') this.programar(INTENTOS[1]);
  }

  private revisar(): void {
    if (this.contexto.state === 'running') {
      this.sono = true;
      this.dejar();
      if (this.corte !== null) this.decir('recuperado', `${Math.round(performance.now() - this.corte)} ms sin sonido`);
      this.corte = null;
      this.perdido = false;
      this.seMovio = performance.now();
    } else if (this.quiere && this.sono && this.espera === null) this.programar(INTENTOS[0]);
  }

  private programar(ms: number): void {
    this.dejar();
    this.espera = window.setTimeout(() => this.intentar(), ms);
  }

  private dejar(): void {
    if (this.espera !== null) window.clearTimeout(this.espera);
    this.espera = null;
  }

  private intentar(): void {
    this.espera = null;
    const { state } = this.contexto;
    if (!this.quiere || state === 'running') return;
    // Con la pestaña tapada no insisto: al volver a verse, sí.
    if (document.hidden) return this.programar(CADA);
    const ahora = performance.now();
    if (this.corte === null) {
      this.corte = ahora;
      this.intento = 0;
      this.decir('cortado');
    } else if (!this.perdido && ahora - this.corte >= PERDIDO) {
      this.perdido = true;
      this.decir('perdido');
      // Quien escucha pudo poner la pausa: ya no lo quiere.
      if (!this.quiere) return;
    }
    // Cerrado no vuelve: solo queda decirlo.
    if (state !== 'closed') this.reanudar();
    this.programar(INTENTOS[++this.intento] !== undefined ? INTENTOS[this.intento] - INTENTOS[this.intento - 1] : CADA);
  }

  /** En cada fotograma de juego: ¿el reloj del audio se mueve? */
  latir(): void {
    const ahora = performance.now();
    const tiron = ahora - this.latido > TIRON;
    this.latido = ahora;
    if (!this.quiere || this.contexto.state !== 'running') return;
    const t = this.contexto.currentTime;
    if (tiron || t !== this.reloj) {
      this.reloj = t;
      this.seMovio = ahora;
    } else if (ahora - this.seMovio > QUIETO) {
      this.seMovio = ahora + PERDIDO;
      this.decir('reloj quieto');
      // Suspenderlo es un corte como cualquiera: `revisar` lo levanta enseguida.
      void this.contexto.suspend().catch(() => undefined);
    }
  }
}
