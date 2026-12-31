// Aquí implemento ruido de valor 2D "enlosable" (que se repite sin costuras).
// Lo uso para generar manchas de humedad, grietas, vetas de madera, etc.
// El parámetro "periodo" hace que el patrón se repita exactamente, así las
// texturas no muestran cortes cuando se repiten en una pared.
import { crearGenerador } from './Aleatorio';

export class Ruido2D {
  private readonly tabla = new Float32Array(256 * 256);

  constructor(semilla = 1) {
    // Lleno la tabla de valores aleatorios fijos para esta semilla.
    const aleatorio = crearGenerador(semilla);
    for (let i = 0; i < this.tabla.length; i++) this.tabla[i] = aleatorio();
  }

  /**
   * Ruido de valor suavizado entre 0 y 1. Es la función que más se repite al pintar (millones de veces por textura):
   * envuelvo cada coordenada UNA vez, no una por esquina, y sin módulos cuando el periodo es múltiplo de 256 (envolver
   * por él y luego por la tabla es lo mismo que el `& 255` solo, también con negativos: -1 & 255 = 255).
   */
  valor(x: number, y: number, periodo = 256): number {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    // Suavizo la interpolación para evitar el aspecto "cuadriculado".
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    let x0 = ix;
    let y0 = iy;
    let x1 = ix + 1;
    let y1 = iy + 1;
    if ((periodo & 255) !== 0) {
      if (ix < 0 || x1 >= periodo) {
        x0 = ((ix % periodo) + periodo) % periodo;
        x1 = ((x1 % periodo) + periodo) % periodo;
      }
      if (iy < 0 || y1 >= periodo) {
        y0 = ((iy % periodo) + periodo) % periodo;
        y1 = ((y1 % periodo) + periodo) % periodo;
      }
    }
    const t = this.tabla;
    const fila0 = (y0 & 255) * 256;
    const fila1 = (y1 & 255) * 256;
    const a = t[fila0 + (x0 & 255)];
    const b = t[fila0 + (x1 & 255)];
    const c = t[fila1 + (x0 & 255)];
    const d = t[fila1 + (x1 & 255)];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  /**
   * Ruido fractal (varias capas de detalle). x e y van de 0 a periodoBase
   * para cubrir la textura completa una vez.
   */
  fractal(x: number, y: number, octavas: number, periodoBase: number): number {
    let suma = 0;
    let amplitud = 0.5;
    let frecuencia = 1;
    let normalizador = 0;
    for (let o = 0; o < octavas; o++) {
      suma += amplitud * this.valor(x * frecuencia, y * frecuencia, periodoBase * frecuencia);
      normalizador += amplitud;
      amplitud *= 0.5;
      frecuencia *= 2;
    }
    return suma / normalizador;
  }
}
