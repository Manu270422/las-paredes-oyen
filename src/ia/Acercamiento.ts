// Aquí está la cuenta de lo que ella se acerca al jugador cuando se está retirando (B4). Irse no siempre es alejarse: hay que
// rodear un mueble o salir por un vano. Eso se le permite, pero poco y una sola vez: 0,3 m en TODA la retirada.
// - Cuenta lo que se acerca ELLA: se compara siempre con el sitio del jugador en ese instante. Si el que camina es él, no gasta.
// - Cuenta el tramo entero, no solo su final: una recta puede pasarle por el lado y volver a alejarse.
// - Alejarse no devuelve nada, y replanear, detenerse o que él mire para otro lado tampoco. Solo empieza de cero otra retirada.
// Planear no gasta: solo lo que de verdad camina (Entidad.avanzar).

/** Lo que puede acercarse por su cuenta en una retirada (m). */
export const ACERCAMIENTO_MAXIMO = 0.3;
/** Lo que se perdona por redondeos, una vez en total (m). */
export const TOLERANCIA = 0.001;

interface Punto {
  readonly x: number;
  readonly z: number;
}

/** Cuánto se acerca a `j` quien camina recto de (x0, z0) a (x1, z1): de donde sale al punto del tramo más cercano a él. */
export function acercamiento(x0: number, z0: number, x1: number, z1: number, j: Punto): number {
  const ux = x1 - x0;
  const uz = z1 - z0;
  const largo = ux * ux + uz * uz;
  if (largo === 0) return 0;
  // Dónde del tramo queda más cerca (0 el comienzo, 1 el final). Si ya de entrada se aleja, el comienzo.
  const k = Math.min(1, ((j.x - x0) * ux + (j.z - z0) * uz) / largo);
  if (k <= 0) return 0;
  return Math.hypot(x0 - j.x, z0 - j.z) - Math.hypot(x0 + ux * k - j.x, z0 + uz * k - j.z);
}
