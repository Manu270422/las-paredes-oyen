// Aquí está el final de la cadena: lo último por donde pasa todo antes del parlante.
//   buses y eco → maestro → compresor → limitador → techo → compuerta → parlante
// - El compresor junta lo bajo y lo fuerte (que un susurro se oiga y un portazo no reviente).
// - El limitador frena los picos que al compresor se le escapan: con ella cazando al lado, la salida pasaba de 1 y
//   el parlante recortaba la onda (M22, medido).
// - El techo es la red de seguridad: por encima de 0.8 dobla con suavidad en vez de cortar. Por debajo no toca nada.
// - La compuerta es para callar y volver sin chasquido (la pausa, la app en segundo plano).
const TECHO_LINEAL = 0.8;
const TECHO = 0.98;
/** La curva cubre entradas de hasta ±2 (los moldeadores solo aceptan ±1: por eso entra a la mitad). */
const MARGEN = 2;
/** El compresor del navegador sube solo el nivel general; este valor deshace lo que sube el limitador. */
const COMPENSACION_LIMITADOR = 0.87;
/** Segundos de fundido al callar y al volver. */
export const FUNDIDO_COMPUERTA = 0.05;

function curvaTecho(): Float32Array<ArrayBuffer> {
  const n = 4097;
  const curva = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = ((i / (n - 1)) * 2 - 1) * MARGEN;
    const a = Math.abs(x);
    const y = a <= TECHO_LINEAL ? a : TECHO_LINEAL + (TECHO - TECHO_LINEAL) * Math.tanh((a - TECHO_LINEAL) / (TECHO - TECHO_LINEAL));
    curva[i] = Math.sign(x) * y;
  }
  return curva;
}

export class Salida {
  readonly entrada: DynamicsCompressorNode;
  /** El último nodo antes del parlante (las pruebas miden aquí). */
  readonly fin: GainNode;

  constructor(private readonly contexto: BaseAudioContext) {
    this.entrada = contexto.createDynamicsCompressor();
    this.entrada.threshold.value = -14;
    this.entrada.knee.value = 12;
    this.entrada.ratio.value = 4;
    this.entrada.attack.value = 0.004;
    this.entrada.release.value = 0.25;

    const limitador = contexto.createDynamicsCompressor();
    limitador.threshold.value = -3;
    limitador.knee.value = 0;
    limitador.ratio.value = 20;
    limitador.attack.value = 0.001;
    limitador.release.value = 0.08;
    const alTecho = contexto.createGain();
    alTecho.gain.value = COMPENSACION_LIMITADOR / MARGEN;
    const techo = contexto.createWaveShaper();
    techo.curve = curvaTecho();
    this.fin = contexto.createGain();
    this.entrada.connect(limitador).connect(alTecho).connect(techo).connect(this.fin).connect(contexto.destination);
  }

  /** Callo o vuelvo, sin chasquido. */
  abrir(si: boolean): void {
    const g = this.fin.gain;
    const t = this.contexto.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(si ? 1 : 0, t + FUNDIDO_COMPUERTA);
  }
}
