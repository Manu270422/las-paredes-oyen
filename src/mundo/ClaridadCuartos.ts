// Aquí está la claridad propia de un cuarto (M18): lo que los ojos distinguen sin ninguna lámpara. La luz ambiente del
// juego es una sola y muy tenue; en los cuartos sin lámpara (el dormitorio y el baño del 401) no se distinguía ni el
// borde de la cama y se caminaba a ciegas. Donde el mapa pide más (`claridad`), la subo despacio al entrar y la bajo al
// salir, como se acostumbra la vista. Solo multiplica: la oscuridad sigue siendo oscuridad, con las siluetas visibles.
// El cambio va parejo para el OJO (M19): por proporciones, no por cantidades. Sumando cantidades iguales, al entrar casi
// todo el cambio se notaba en el primer instante (de 1 a 2 se ve tanto como de 8 a 16) y parecía un salto.
import type { HemisphereLight, Scene } from 'three';
import { amortiguar } from '../utilidades/Matematicas';

/** Qué tan rápido se acostumbra la vista (por segundo). */
const RAPIDEZ = 1.1;

export class ClaridadCuartos {
  private luz: HemisphereLight | null = null;
  private original = 0;
  private factor = 1;

  get actual(): number {
    return this.factor;
  }

  /** Mientras no haya nada que cambiar no toco la luz: en la calle (Piso 1) es de Exterior. */
  actualizar(dt: number, escena: Scene, claridad: number): void {
    if (!this.luz) {
      if (claridad === 1) return;
      this.luz = (escena.children.find((o) => (o as HemisphereLight).isHemisphereLight) as HemisphereLight | undefined) ?? null;
      if (!this.luz) return;
      this.original = this.luz.intensity;
    }
    this.factor = Math.exp(amortiguar(Math.log(this.factor), Math.log(claridad), RAPIDEZ, dt));
    if (claridad === 1 && Math.abs(this.factor - 1) < 0.01) {
      this.restablecer();
      return;
    }
    this.luz.intensity = this.original * this.factor;
  }

  /** La luz es de la escena: la devuelvo como estaba (al salir del cuarto y al destruir el nivel). */
  restablecer(): void {
    if (this.luz) this.luz.intensity = this.original;
    this.luz = null;
    this.factor = 1;
  }
}
