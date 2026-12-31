// Aquí tengo un generador aleatorio con semilla (mulberry32).
// Lo necesito para que las texturas procedurales salgan SIEMPRE iguales:
// si uso Math.random() cada partida tendría paredes distintas.

export type GeneradorAleatorio = () => number;

/** Creo un generador reproducible a partir de una semilla entera. */
export function crearGenerador(semilla: number): GeneradorAleatorio {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * El azar de lo que solo decora (el televisor, el reloj, la llave que gotea; desde M20 también el parpadeo de las
 * lámparas y de la linterna, el ambiente lejano, la pose de la criatura y la figura del 402), aparte del de las reglas:
 * así un objeto nuevo en un cuarto no corre la secuencia con la que el director decide, y `directorNormal` sigue
 * comparando lo suyo. Los sonidos que lanza el director siguen con Math.random A PROPÓSITO: su variación está
 * intercalada en la referencia grabada (gate1-congelado), y separarla cambiaría esa secuencia (CX-14).
 */
let decorado: GeneradorAleatorio = crearGenerador(Math.floor(Math.random() * 2 ** 32));
export const azarDecorado: GeneradorAleatorio = () => decorado();

/** Fijo la semilla de lo decorativo (para las pruebas: la misma semilla, la misma decoración). */
export function sembrarDecorado(semilla: number): void {
  decorado = crearGenerador(semilla);
}

/** Número decimal entre min y max, con el azar de lo que solo decora. */
export function aleatorioDecorado(minimo: number, maximo: number): number {
  return minimo + azarDecorado() * (maximo - minimo);
}
