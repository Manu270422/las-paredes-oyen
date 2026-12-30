// Aquí está la lente de una mirilla (M25): lo que le hace a la imagen. mundo/Mirilla.ts dice si tengo el ojo en ella y qué
// pasa pegado al vidrio; lo dibuja el posprocesado o, sin él (Baja), una máscara encima del lienzo. Las medidas son las mismas.

import { Vector3, type PerspectiveCamera } from 'three';

/** Radio del círculo que se ve (en altos de pantalla) y hasta qué ángulo del centro llega su borde (radianes). */
export const LENTE = { radio: 0.47, angulo: 1.06 } as const;
/** Hasta dónde se distingue algo (0 el centro, 1 el borde del círculo): los últimos milímetros del vidrio son negros. */
export const SE_DISTINGUE = 0.94;

const punto = new Vector3();

/**
 * Dónde queda un punto del mundo en la lente: 0 en el centro, 1 en el borde del círculo, más de 1 afuera; Infinity si ni
 * siquiera entra en la pantalla. Es la misma cuenta del posprocesado (`curva`) o, sin él, la de la máscara de CSS. La cámara
 * abarca bastante más que el círculo: preguntarle a ella daba por visto lo que tapa el tubo (CX-34).
 */
export function radioEnLente(camara: PerspectiveCamera, curva: boolean, x: number, y: number, z: number): number {
  const v = punto.set(x, y, z).applyMatrix4(camara.matrixWorldInverse);
  if (v.z > -1e-4) return Infinity;
  const px = Math.abs(v.x / v.z);
  const py = Math.abs(v.y / v.z);
  const alto = 1 / camara.projectionMatrix.elements[5];
  const ancho = 1 / camara.projectionMatrix.elements[0];
  if (px > ancho || py > alto) return Infinity;
  const lejos = Math.hypot(px, py);
  if (!curva) return lejos / (2 * LENTE.radio * alto);
  const r = Math.atan(lejos) / LENTE.angulo;
  // En una ventana angosta, el círculo se sale por los lados.
  return r * (px / Math.max(lejos, 1e-9)) * LENTE.radio > ancho / alto / 2 ? Infinity : r;
}

export interface Lente {
  /** 1: tengo el ojo en ella. */
  mira: number;
  /** Lo negro que se cierra al acercar el ojo y se abre al apartarlo (0..1). */
  velo: number;
  /** Algo pegado al vidrio, por fuera: dónde (en radios de la lente), qué tan grande y cuánto tapa. No tiene forma. */
  readonly mancha: { x: number; y: number; radio: number; fuerza: number };
}

export function crearLente(): Lente {
  return { mira: 0, velo: 0, mancha: { x: 0, y: 0, radio: 1, fuerza: 0 } };
}

/** La lente sin posprocesado: un círculo de CSS encima del lienzo (estilos/hud.css). No curva la imagen; lo demás, sí. */
export class MascaraLente {
  private elemento: HTMLDivElement | null = null;
  private antes = '';

  constructor(private readonly lienzo: HTMLCanvasElement) {}

  /** `lente` null: la dibuja el posprocesado. */
  actualizar(lente: Lente | null): void {
    const visible = lente !== null && (lente.mira > 0 || lente.velo > 0.01);
    if (!visible) {
      if (this.elemento && this.antes) this.elemento.hidden = true;
      this.antes = '';
      return;
    }
    if (!this.elemento) {
      this.elemento = document.createElement('div');
      this.elemento.className = 'lente';
      this.elemento.setAttribute('aria-hidden', 'true');
      this.elemento.append(document.createElement('i'), document.createElement('b'));
      this.lienzo.after(this.elemento);
    }
    const { mira, velo, mancha: m } = lente;
    const clave = [mira, velo, m.x, m.y, m.radio, m.fuerza].map((n) => n.toFixed(3)).join('|');
    if (clave === this.antes) return;
    this.antes = clave;
    const s = this.elemento.style;
    this.elemento.hidden = false;
    s.setProperty('--mira', String(mira));
    s.setProperty('--velo', String(velo));
    s.setProperty('--mx', String(m.x));
    s.setProperty('--my', String(-m.y));
    s.setProperty('--mr', String(m.radio));
    s.setProperty('--mf', String(m.fuerza));
  }

  destruir(): void {
    this.elemento?.remove();
    this.elemento = null;
  }
}
