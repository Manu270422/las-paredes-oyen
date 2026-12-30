// Aquí ensucio una voz grabada para que suene por donde el juego dice que suena: la cinta de la grabadora, el citófono,
// un teléfono, una radio, adentro de la pared... La grabación original se entrega LIMPIA; el carácter lo pone el juego,
// así todas las cintas suenan a la misma cinta y se puede cambiar sin volver a grabar.
//
// Se hace una sola vez, al decodificar (OfflineAudioContext): mientras suena, la voz es un sonido más del motor, con su
// posición, sus muros y su pausa, y no le cuesta nada al celular.

export type Trato = 'natural' | 'cinta' | 'citofono' | 'telefono' | 'radio' | 'pared' | 'imitacion' | 'crecido';

interface Receta {
  /** La banda que deja pasar (Hz). */
  readonly graves: number;
  readonly agudos: number;
  /** Cuánto satura (0 = nada). */
  readonly suciedad: number;
  /** Cuánto nada la velocidad de la cinta (s de vaivén). */
  readonly vaiven?: number;
  /** Una segunda voz casi igual, un poco después y más grave: la misma garganta diciéndolo dos veces. */
  readonly doble?: { readonly retraso: number; readonly velocidad: number; readonly volumen: number };
  /** Más lento y más grave que el original (1 = igual). */
  readonly velocidad?: number;
  /** Resonancia (el parlantico de un aparato). */
  readonly caja?: { readonly hz: number; readonly db: number };
}

const RECETAS: Record<Trato, Receta | null> = {
  natural: null,
  cinta: { graves: 160, agudos: 5200, suciedad: 1.4, vaiven: 0.0011 },
  citofono: { graves: 380, agudos: 3100, suciedad: 3, caja: { hz: 1500, db: 7 } },
  telefono: { graves: 320, agudos: 3400, suciedad: 1.6, caja: { hz: 1900, db: 4 } },
  radio: { graves: 240, agudos: 4300, suciedad: 1.8, caja: { hz: 1100, db: 4 } },
  pared: { graves: 70, agudos: 620, suciedad: 0, doble: { retraso: 0.034, velocidad: 0.97, volumen: 0.5 } },
  imitacion: { graves: 70, agudos: 9000, suciedad: 0.6, doble: { retraso: 0.021, velocidad: 0.955, volumen: 0.42 } },
  crecido: { graves: 60, agudos: 5600, suciedad: 0.9, vaiven: 0.0011, velocidad: 0.76, doble: { retraso: 0.027, velocidad: 0.73, volumen: 0.45 } },
};

export const esTrato = (x: unknown): x is Trato => typeof x === 'string' && x in RECETAS;

function curvaSucia(fuerza: number): Float32Array<ArrayBuffer> {
  const curva = new Float32Array(1025);
  const techo = Math.tanh(1 + fuerza);
  for (let i = 0; i < curva.length; i++) curva[i] = Math.tanh(((i / 512) - 1) * (1 + fuerza)) / techo;
  return curva;
}

/** La misma grabación, pasada por el aparato. `ganancia` empareja unas grabaciones con otras. */
export async function tratarVoz(crudo: AudioBuffer, trato: Trato, ganancia = 1): Promise<AudioBuffer> {
  const receta = RECETAS[trato];
  if (!receta && ganancia === 1 && crudo.numberOfChannels === 1) return crudo;
  const cola = receta?.doble ? 0.25 : 0.05;
  const ctx = new OfflineAudioContext(1, Math.ceil((crudo.duration / (receta?.velocidad ?? 1) + cola) * crudo.sampleRate), crudo.sampleRate);
  const entrada = ctx.createGain();
  entrada.gain.value = ganancia;
  const sonar = (destino: AudioNode, velocidad = 1, cuando = 0): AudioBufferSourceNode => {
    const f = ctx.createBufferSource();
    f.buffer = crudo;
    f.playbackRate.value = velocidad;
    f.connect(destino);
    f.start(cuando);
    return f;
  };
  sonar(entrada, receta?.velocidad);
  if (!receta) {
    entrada.connect(ctx.destination);
    return ctx.startRendering();
  }
  if (receta.doble) {
    const otra = ctx.createGain();
    otra.gain.value = receta.doble.volumen;
    otra.connect(entrada);
    sonar(otra, receta.doble.velocidad, receta.doble.retraso);
  }
  let nodo: AudioNode = entrada;
  const seguir = (siguiente: AudioNode): void => {
    nodo.connect(siguiente);
    nodo = siguiente;
  };
  const filtro = (type: BiquadFilterType, hz: number, db = 0): void => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    f.gain.value = db;
    f.Q.value = type === 'peaking' ? 1.1 : 0.7;
    seguir(f);
  };
  if (receta.vaiven) {
    const cinta = ctx.createDelay(0.05);
    cinta.delayTime.value = 0.006;
    for (const [hz, cuanto] of [[0.7, 1], [6.1, 0.14]]) {
      const lento = ctx.createOscillator();
      lento.frequency.value = hz;
      const fuerza = ctx.createGain();
      fuerza.gain.value = receta.vaiven * cuanto;
      lento.connect(fuerza).connect(cinta.delayTime);
      lento.start();
    }
    seguir(cinta);
  }
  filtro('highpass', receta.graves);
  filtro('lowpass', receta.agudos);
  if (receta.caja) filtro('peaking', receta.caja.hz, receta.caja.db);
  if (receta.suciedad > 0) {
    const sucio = ctx.createWaveShaper();
    sucio.curve = curvaSucia(receta.suciedad);
    seguir(sucio);
    filtro('lowpass', receta.agudos * 1.15);
  }
  nodo.connect(ctx.destination);
  const listo = await ctx.startRendering();
  igualar(crudo, listo, ganancia);
  return listo;
}

const nivel = (d: Float32Array): number => {
  let suma = 0;
  for (let i = 0; i < d.length; i += 4) suma += d[i] * d[i];
  return Math.sqrt((suma * 4) / Math.max(1, d.length));
};

/** El aparato cambia el color, no el volumen: dejo la voz tan fuerte como estaba (sin pasar de 0.95). */
function igualar(crudo: AudioBuffer, listo: AudioBuffer, ganancia: number): void {
  const datos = listo.getChannelData(0);
  const ahora = nivel(datos);
  if (ahora < 1e-5) return;
  let pico = 0;
  for (const v of datos) pico = Math.max(pico, Math.abs(v));
  const factor = Math.min((nivel(crudo.getChannelData(0)) * ganancia) / ahora, 0.95 / pico);
  for (let i = 0; i < datos.length; i++) datos[i] *= factor;
}
