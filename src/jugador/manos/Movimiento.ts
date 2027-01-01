// Aquí están las cuentas con que se mueven las manos: acercarse a un valor, suavizar y un resorte con peso. Iguales a 30 que a 144
// cuadros por segundo.
import { MathUtils, type Mesh } from 'three';

/** Hacia un valor, sin pasarse, igual a 30 que a 144 cuadros. */
export const hacia = (a: number, b: number, prisa: number, dt: number): number => a + (b - a) * (1 - Math.exp(-prisa * dt));
export const suave = (t: number): number => {
  const x = MathUtils.clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

/** Un resorte: llega con peso, se pasa un poco y se asienta. En pasos cortos, para que no dependa de los cuadros. */
export class Resorte {
  x = 0;
  private v = 0;
  constructor(private readonly fuerza: number, private readonly freno: number) {}
  a(meta: number, dt: number): number {
    const n = Math.ceil(dt * 240);
    for (let i = 0; i < n; i++) {
      this.v += ((meta - this.x) * this.fuerza - this.v * this.freno) * (dt / n);
      this.x += (this.v * dt) / n;
    }
    return this.x;
  }
  quieto(): void {
    this.x = this.v = 0;
  }
}

/** Cuánto se cierra la mano (0: el puño o el pulgar; 1: la pinza de la llave). */
export function influir(m: Mesh, cual: number, cuanto: number): void {
  if (m.morphTargetInfluences) m.morphTargetInfluences[cual] = cuanto;
}
