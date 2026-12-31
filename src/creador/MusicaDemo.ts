// Aquí está «Una de más»: una pieza instrumental original, de prueba, SOLO en el modo creador. No hay grabaciones ni
// muestras de nadie: la melodía está escrita abajo y cada sonido se calcula aquí mismo (un piano con sordina, un arco muy
// grave y una cinta vieja). La versión publicada no la trae.
//
// La idea es la del juego: un piano toca una canción de cuna y se queda sin la última nota. Alguien la repite desde el
// otro lado del muro, y él sí la termina. Pero no sabe contar: le sobra una.
//
// En la partida nunca puede tapar lo que hay que oír: va muy baja, y se calla si ella no está en las paredes, si mido,
// si suena el teléfono, si me detengo a escuchar o si contengo el aire.
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { crearGenerador } from '../utilidades/Aleatorio';

const HZ = 44100;
/** Un compás de cuatro tiempos (s), a 52 por minuto. */
const COMPAS = (60 / 52) * 4;
const COMPASES = 23;
const DURACION = COMPASES * COMPAS + 5;
const EN_PARTIDA = 0.16;

/** [compás, tiempo, nota MIDI, fuerza]. En re menor; la última es la sensible: pide un re que no llega. */
type Nota = readonly [number, number, number, number];
const CUNA: readonly Nota[] = [
  [0, 0, 69, 0.8], [0, 1.5, 65, 0.55], [0, 2, 64, 0.6], [1, 0, 62, 0.7], [1, 2, 64, 0.45],
  [2, 0, 65, 0.7], [2, 1.5, 74, 0.85], [2, 2, 72, 0.6], [3, 0, 70, 0.7], [3, 2, 69, 0.5],
  [4, 0, 67, 0.7], [4, 1.5, 70, 0.7], [4, 2, 69, 0.55], [5, 0, 65, 0.6], [5, 2, 64, 0.45],
  [6, 0, 62, 0.6], [6, 1.5, 63, 0.6], [6, 2, 65, 0.6], [7, 0, 61, 0.7],
];
/** Los bajos del piano y las notas del arco, compás por compás: re, do, si♭, sol, sol/mi, la, mi♭, la. */
const ACORDES: ReadonlyArray<{ bajo: readonly [number, number]; arco: readonly number[] }> = [
  { bajo: [38, 45], arco: [50, 57, 65] },
  { bajo: [36, 45], arco: [48, 57, 65] },
  { bajo: [34, 41], arco: [46, 58, 62] },
  { bajo: [43, 50], arco: [43, 58, 62] },
  { bajo: [40, 46], arco: [43, 55, 58] },
  { bajo: [45, 50], arco: [45, 57, 62] },
  { bajo: [39, 46], arco: [51, 58, 67] },
  { bajo: [33, 45], arco: [45, 52, 61] },
];

const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** Compongo la pieza entera fuera del tiempo real. Siempre sale igual. */
export async function componer(): Promise<AudioBuffer> {
  const ac = new OfflineAudioContext(2, Math.ceil(DURACION * HZ), HZ);
  const azar = crearGenerador(1987);
  const salida = ac.createDynamicsCompressor();
  salida.threshold.value = -14;
  salida.ratio.value = 2.5;
  salida.attack.value = 0.03;
  salida.release.value = 0.4;
  const final = ac.createGain();
  final.gain.setValueAtTime(0.9, 0);
  final.gain.setValueAtTime(0.9, DURACION - 4);
  final.gain.linearRampToValueAtTime(0, DURACION - 0.1);
  salida.connect(final).connect(ac.destination);

  // Una sala vacía de tres segundos y medio.
  const sala = ac.createConvolver();
  const eco = ac.createBuffer(2, Math.ceil(3.6 * HZ), HZ);
  for (let canal = 0; canal < 2; canal++) {
    const d = eco.getChannelData(canal);
    let suave = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / HZ;
      // Los agudos mueren primero.
      const corte = 0.5 * Math.exp(-t * 1.1) + 0.04;
      suave += (azar() * 2 - 1 - suave) * corte;
      d[i] = suave * Math.exp(-t * 1.75) * Math.min(1, t / 0.018);
    }
  }
  sala.buffer = eco;
  const retorno = ac.createGain();
  retorno.gain.value = 0.85;
  sala.connect(retorno).connect(salida);

  // La cinta: nada queda del todo afinado.
  const cinta = ac.createGain();
  cinta.gain.value = 1;
  for (const [frecuencia, centesimas] of [[0.13, 7], [0.71, 4], [5.3, 1.1]] as const) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.frequency.value = frecuencia;
    g.gain.value = centesimas;
    o.connect(g).connect(cinta);
    o.start();
  }

  const canal = (volumen: number, corte: number, seco: number, mojado: number): GainNode => {
    const entrada = ac.createGain();
    const filtro = ac.createBiquadFilter();
    const directo = ac.createGain();
    const enSala = ac.createGain();
    entrada.gain.value = volumen;
    filtro.type = 'lowpass';
    filtro.frequency.value = corte;
    directo.gain.value = seco;
    enSala.gain.value = mojado;
    entrada.connect(filtro);
    filtro.connect(directo).connect(salida);
    filtro.connect(enSala).connect(sala);
    return entrada;
  };
  const piano = canal(0.34, 3400, 0.8, 0.42);
  // Detrás del muro no llegan los agudos: casi todo es sala.
  const muro = canal(0.62, 430, 0.22, 1);
  const arco = canal(0.1, 1300, 0.5, 0.75);

  /** Una cuerda con sordina: los parciales agudos se apagan antes y no son exactos (como en un piano de verdad). */
  const cuerda = (destino: AudioNode, cuando: number, midi: number, fuerza: number, desafina = 0): void => {
    const f = hz(midi);
    const largo = Math.min(4.6, 3.7 * (220 / f) ** 0.4);
    for (let n = 1; n <= 7; n++) {
      const parcial = f * n * Math.sqrt(1 + 0.0004 * n * n);
      if (parcial > 7000) break;
      // La sordina: con poca fuerza, casi solo el fundamental.
      const nivel = fuerza * n ** -(2.05 - fuerza * 0.9) * (0.85 + azar() * 0.3);
      for (const lado of n < 3 ? [-1, 1] : [1]) {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.frequency.value = parcial;
        o.detune.value = desafina + lado * 2.2;
        cinta.connect(o.detune);
        const dura = largo / (0.55 + n * 0.45);
        g.gain.setValueAtTime(0, cuando);
        g.gain.linearRampToValueAtTime(nivel * (n < 3 ? 0.5 : 1), cuando + 0.006 + 0.01 * (1 - fuerza));
        g.gain.setTargetAtTime(0, cuando + 0.012, dura / 3.2);
        o.connect(g).connect(destino);
        o.start(cuando);
        o.stop(Math.min(DURACION, cuando + dura * 2));
      }
    }
    // El fieltro contra la cuerda.
    const golpe = ac.createBufferSource();
    const b = ac.createBuffer(1, Math.ceil(0.05 * HZ), HZ);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (azar() * 2 - 1) * Math.exp(-i / HZ / 0.009);
    golpe.buffer = b;
    const pasa = ac.createBiquadFilter();
    pasa.type = 'bandpass';
    pasa.frequency.value = 380;
    const g = ac.createGain();
    g.gain.value = 0.32 * fuerza;
    golpe.connect(pasa).connect(g).connect(destino);
    golpe.start(cuando);
  };

  /** Un arco que entra y sale despacio: tres ondas apenas distintas, con el filtro abriéndose. */
  const frotar = (cuando: number, dura: number, midi: number, nivel: number, lado: number): void => {
    const filtro = ac.createBiquadFilter();
    const g = ac.createGain();
    const pan = ac.createStereoPanner();
    filtro.type = 'lowpass';
    filtro.Q.value = 0.4;
    filtro.frequency.setValueAtTime(hz(midi) * 1.5, cuando);
    filtro.frequency.linearRampToValueAtTime(hz(midi) * 3.6, cuando + dura * 0.55);
    filtro.frequency.linearRampToValueAtTime(hz(midi) * 1.4, cuando + dura + 1.6);
    g.gain.setValueAtTime(0, cuando);
    g.gain.linearRampToValueAtTime(nivel, cuando + dura * 0.45);
    g.gain.setValueAtTime(nivel, cuando + dura * 0.75);
    g.gain.linearRampToValueAtTime(0, cuando + dura + 1.8);
    pan.pan.value = lado;
    for (const desafina of [-7, 0.5, 6]) {
      const o = ac.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = hz(midi);
      o.detune.value = desafina + azar() * 2;
      cinta.connect(o.detune);
      o.connect(filtro);
      o.start(cuando);
      o.stop(cuando + dura + 2);
    }
    filtro.connect(g).connect(pan).connect(arco);
  };

  const t = (compas: number, tiempo = 0): number => compas * COMPAS + (tiempo * COMPAS) / 4;
  /** Las manos no son un reloj. */
  const mano = (): number => azar() * 0.035;

  // El soplo de la cinta, de principio a fin.
  const soplo = ac.createBufferSource();
  const ruido = ac.createBuffer(2, Math.ceil(DURACION * HZ), HZ);
  for (let c = 0; c < 2; c++) {
    const d = ruido.getChannelData(c);
    let bajo = 0;
    for (let i = 0; i < d.length; i++) {
      const blanco = azar() * 2 - 1;
      bajo += (blanco - bajo) * 0.35;
      d[i] = bajo * 0.0045 + (azar() < 0.00006 ? (azar() - 0.5) * 0.05 : 0);
    }
  }
  soplo.buffer = ruido;
  soplo.connect(final);
  soplo.start();

  // Un re muy grave, con sus octavas para que un parlante pequeño también lo sienta.
  for (const [midi, nivel] of [[38, 0.9], [50, 0.4], [57, 0.16]] as const) {
    frotar(0.2, t(3), midi, nivel, 0);
    frotar(t(10), t(5), midi, nivel * 0.8, 0);
  }

  const acompanar = (desde: number, conArco: number): void => {
    ACORDES.forEach(({ bajo, arco: notas }, i) => {
      cuerda(piano, t(desde + i) + mano(), bajo[0], 0.3);
      cuerda(piano, t(desde + i, 2) + mano(), bajo[1], 0.2);
      if (conArco > 0) notas.forEach((n, k) => frotar(t(desde + i) - 0.4, COMPAS, n, conArco * [1, 0.7, 0.55][k], [0, -0.45, 0.45][k]));
    });
  };

  // 1. La canción de cuna, sola. Se queda sin la última nota.
  acompanar(1.5, 0);
  for (const [c, b, n, f] of CUNA) cuerda(piano, t(1.5 + c, b) + mano(), n, f);
  // 2. El otro lado del muro: el principio y el final, un poco tarde y un poco bajo. Él sí la termina... y le sobra una.
  for (const [c, b, n, f] of CUNA) {
    const donde = c < 2 ? c : c >= 6 ? c - 4 : -1;
    if (donde >= 0) cuerda(muro, t(10 + donde, b) + 0.06 + azar() * 0.05, n, f, -16);
  }
  cuerda(muro, t(13, 2.4), 62, 0.7, -16);
  cuerda(muro, t(13, 3.9), 62, 0.62, -19);
  // 3. Otra vez, con el arco. Y ahora contesta encima: ya se la sabe.
  acompanar(14.5, 0.62);
  CUNA.forEach(([c, b, n, f], i) => {
    cuerda(piano, t(14.5 + c, b) + mano(), n, f * 0.92);
    if (c >= 4) cuerda(muro, t(14.5 + c, b) + 0.32 + i * 0.006, n, f * 0.7, -14);
  });
  cuerda(muro, t(22.5, 1), 62, 0.6, -18);
  cuerda(muro, t(22.5, 2.6), 62, 0.5, -24);

  return ac.startRendering();
}

/** La pieza como archivo WAV de 16 bits, para oírla en el navegador o guardarla. */
export function enWav(b: AudioBuffer): Blob {
  const n = b.length;
  const v = new DataView(new ArrayBuffer(44 + n * 4));
  const texto = (en: number, s: string): void => [...s].forEach((c, i) => v.setUint8(en + i, c.charCodeAt(0)));
  texto(0, 'RIFF');
  v.setUint32(4, 36 + n * 4, true);
  texto(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 2, true);
  v.setUint32(24, b.sampleRate, true);
  v.setUint32(28, b.sampleRate * 4, true);
  v.setUint16(32, 4, true);
  v.setUint16(34, 16, true);
  texto(36, 'data');
  v.setUint32(40, n * 4, true);
  const [i0, i1] = [b.getChannelData(0), b.getChannelData(1)];
  let pico = 1e-6;
  for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(i0[i]), Math.abs(i1[i]));
  const g = (0.82 / pico) * 32767;
  for (let i = 0; i < n; i++) {
    v.setInt16(44 + i * 4, i0[i] * g, true);
    v.setInt16(46 + i * 4, i1[i] * g, true);
  }
  return new Blob([v], { type: 'audio/wav' });
}

export class MusicaDemo {
  /** Un reproductor propio, fuera del motor del juego: así tampoco le cambia nada. */
  private readonly reproductor = new Audio();
  private lista: Promise<string> | null = null;
  private enPartida = false;

  /** @param jugando el contexto, solo mientras se juega (en los menús, null). */
  constructor(private readonly jugando: () => ContextoJuego | null) {
    window.setInterval(() => this.acomodar(), 50);
  }

  seccion(boton: (texto: string, alPulsar: () => void) => HTMLButtonElement): HTMLElement[] {
    const h = document.createElement('h3');
    h.textContent = 'Música (demo original)';
    const lista = document.createElement('div');
    lista.className = 'creador__lista';
    const oir = boton('♪ «Una de más»: oírla', () => void this.alternar(oir));
    oir.dataset.musica = 'oir';
    const guardar = boton('Guardarla como WAV', () => void this.guardar());
    const etiqueta = document.createElement('label');
    const casilla = document.createElement('input');
    casilla.type = 'checkbox';
    casilla.checked = this.enPartida;
    casilla.dataset.musica = 'partida';
    casilla.addEventListener('change', () => void this.ponerEnPartida(casilla.checked));
    etiqueta.append(casilla, document.createTextNode('Que suene muy baja mientras juego (se calla cuando hay que oír)'));
    lista.append(oir, guardar, etiqueta);
    const nota = document.createElement('p');
    nota.className = 'creador__vivas';
    nota.textContent = 'Es una prueba: no está en el juego. Se compone al vuelo: la primera vez tarda unos 15 s.';
    return [h, lista, nota];
  }

  private preparar(): Promise<string> {
    this.lista ??= componer().then((b) => URL.createObjectURL(enWav(b)));
    return this.lista;
  }

  private async alternar(boton: HTMLButtonElement): Promise<void> {
    if (!this.reproductor.paused) {
      this.reproductor.pause();
      boton.textContent = '♪ «Una de más»: oírla';
      return;
    }
    boton.textContent = 'Componiendo…';
    this.reproductor.src = await this.preparar();
    this.reproductor.loop = false;
    this.reproductor.volume = 0.8;
    await this.reproductor.play();
    boton.textContent = '■ Parar';
    this.reproductor.onended = () => (boton.textContent = '♪ «Una de más»: oírla');
  }

  private async guardar(): Promise<void> {
    const a = document.createElement('a');
    a.href = await this.preparar();
    a.download = 'una-de-mas.wav';
    a.click();
  }

  private async ponerEnPartida(si: boolean): Promise<void> {
    this.enPartida = si;
    this.reproductor.pause();
    if (!si) return;
    this.reproductor.src = await this.preparar();
    this.reproductor.loop = true;
    this.reproductor.volume = 0;
  }

  /** En la partida: sube despacio y baja de golpe. Lo que hay que oír siempre gana. */
  private acomodar(): void {
    if (!this.enPartida) return;
    const ctx = this.jugando();
    const r = this.reproductor;
    if (!ctx) {
      if (!r.paused && r.loop) r.pause();
      return;
    }
    if (r.paused && r.src) void r.play().catch(() => undefined);
    const callar =
      ctx.entidad.fisica ||
      ctx.entidad.estado !== 'paredes' ||
      ctx.grabadora.midiendo ||
      ctx.jugador.escuchando ||
      ctx.jugador.respiracion.aguantando ||
      ctx.nivel.telefonos.some((t) => !t.libre);
    r.volume = callar ? Math.max(0, r.volume - 0.02) : Math.min(EN_PARTIDA, r.volume + 0.0008);
  }
}
