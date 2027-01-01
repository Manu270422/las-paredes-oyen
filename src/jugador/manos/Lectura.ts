// Aquí está lo que hacen las manos mientras leo (M39): la izquierda sostiene la hoja por su borde y la derecha acerca la linterna. La hoja
// es la del lector (ui/pantallas/LectorDocumento.ts), que va por encima del dibujo: la mano queda detrás del papel, que es donde van los
// dedos. Solo miro dónde está; no la muevo, no la tapo y no cambio cómo se lee.
import { MathUtils, Vector3, type PerspectiveCamera } from 'three';

/** A qué distancia sostengo la hoja (m). */
const LEJOS = 0.42;
/** Lo que el lector oscurece detrás de la hoja, con y sin manos: con ellas, menos por los lados, para que se vean. */
const FONDO = 'radial-gradient(ellipse 58% 62% at 50% 42%, rgba(0,0,0,0.88) 55%, rgba(0,0,0,0.42) 100%)';

export class Lectura {
  private lector: HTMLElement | null = null;

  /** Aclaro un poco el fondo del lector para que las manos se vean. Al quitarlas, como estaba. */
  poner(): void {
    this.lector = document.querySelector<HTMLElement>('.lector');
    if (this.lector) this.lector.style.background = FONDO;
  }

  quitar(): void {
    if (this.lector) this.lector.style.background = '';
    this.lector = null;
  }

  /** Dónde va la mano que sostiene (marco de la cámara, sin corregir por el campo de visión). */
  borde(lado: 'izquierdo' | 'derecho', camara: PerspectiveCamera, v: Vector3): Vector3 {
    const hoja = this.lector?.querySelector('.lector__hoja')?.getBoundingClientRect();
    const ancho = window.innerWidth || 1;
    const alto = window.innerHeight || 1;
    // Sin hoja a la vista (se está cerrando), donde suele estar.
    const izq = hoja && hoja.width > 0 ? hoja.left : ancho * 0.24;
    const der = hoja && hoja.width > 0 ? hoja.right : ancho * 0.76;
    const abajo = hoja && hoja.width > 0 ? hoja.bottom : alto * 0.9;
    const arriba = hoja && hoja.width > 0 ? hoja.top : alto * 0.1;
    const px = lado === 'izquierdo' ? izq : der;
    const py = MathUtils.clamp(arriba + (abajo - arriba) * 0.74, alto * 0.45, alto * 0.86);
    const k = Math.tan((camara.fov * Math.PI) / 360) * LEJOS;
    return v.set(((px / ancho) * 2 - 1) * k * camara.aspect, (1 - (py / alto) * 2) * k, -LEJOS);
  }
}
