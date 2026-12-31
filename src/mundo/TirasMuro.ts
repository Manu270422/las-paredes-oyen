// Aquí están los adornos que van a lo largo de un muro (M25): la cenefa del papel de un cuarto de niño, las rayas que alguien
// marcó como una regla, y la cinta de un piso clausurado. Los usa DecoracionCasa.ts, que los une con todo lo demás en la
// misma malla: aquí solo decido dónde va cada pedazo.
import { PlaneGeometry, type BufferGeometry } from 'three';
import { crearGenerador } from '../utilidades/Aleatorio';
import type { Armador } from './DecoracionCasa';

/** Un plano con una sola de las cuatro tiras que trae una celda del atlas. */
function tira(g: BufferGeometry, fila: number, desde = 0, hasta = 1): BufferGeometry {
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, desde + uv.getX(i) * (hasta - desde), 1 - (fila + 0.03 + (1 - uv.getY(i)) * 0.94) / 4);
  return g;
}

const PEDAZO = 0.56;
const ALTO_CENEFA = 0.14;

/** La cenefa: pedazos de 56 cm. Alguno se arrancó, y de alguno cuelga la punta. Siempre los mismos en el mismo muro. */
export function cenefa(a: Armador, largo: number): void {
  const azar = crearGenerador(Math.round(largo * 1000));
  const n = Math.ceil(largo / PEDAZO);
  let antes = -1;
  for (let i = 0; i < n; i++) {
    const ancho = Math.min(PEDAZO, largo - i * PEDAZO);
    const x = -largo / 2 + i * PEDAZO + ancho / 2;
    let fila = Math.floor(azar() * 3);
    if (fila === antes) fila = (fila + 1) % 3;
    antes = fila;
    const suerte = azar();
    if (suerte < 0.16) fila = 3;
    const g = new PlaneGeometry(ancho, ALTO_CENEFA, 8, 1);
    tira(g, fila, 0, ancho / PEDAZO);
    if (suerte > 0.84) {
      // La punta derecha se despegó: se enrolla hacia el cuarto y se vence.
      const p = g.getAttribute('position');
      for (let k = 0; k < p.count; k++) {
        const t = Math.max(0, (p.getX(k) / ancho + 0.5 - 0.55) / 0.45);
        p.setXYZ(k, p.getX(k) - t * t * 0.05, p.getY(k) - t * t * 0.075, Math.sin(t * 2.2) * 0.055);
      }
      g.computeVertexNormals();
    }
    a.dibujo(g.translate(x, 0, 0.0028), 'cenefa');
  }
}

/** Lo que separa dos rayas de la regla (m): a dos pasos y con linterna se alcanzan a contar. */
const PASO_REGLA = 0.026;

/**
 * Las rayas de quien mide: muy seguidas, más largas cada cinco y cada diez, tan parejas como una regla. Van hacia arriba
 * desde y = 0. Cada una son dos tiritas: el surco y, a un lado, el revoque claro que levantó al hundirse.
 */
export function regla(a: Armador, largo: number): void {
  const azar = crearGenerador(302);
  const n = Math.floor(largo / PASO_REGLA);
  for (let i = 0; i <= n; i++) {
    const x = -largo / 2 + i * PASO_REGLA;
    const alto = i % 10 === 0 ? 0.115 : i % 5 === 0 ? 0.078 : 0.045;
    const giro = (azar() - 0.5) * 0.045;
    a.color(new PlaneGeometry(0.0074, alto).rotateZ(giro).translate(x, alto / 2, 0.0019), 'negro');
    a.color(new PlaneGeometry(0.0022, alto * 0.92).rotateZ(giro).translate(x + 0.0042, alto / 2, 0.0024), 'yeso');
  }
}

const TRAMO_CINTA = 0.3;

/** La cinta de «no pase»: pegada en una punta, floja, y rota en la otra, que llega casi al piso. */
export function cintaClausura(a: Armador, largo: number): void {
  const n = Math.max(2, Math.round(largo / TRAMO_CINTA));
  for (let i = 0; i < n; i++) {
    const g = tira(new PlaneGeometry(TRAMO_CINTA, 0.075, 4, 1), i % 4);
    const p = g.getAttribute('position');
    for (let k = 0; k < p.count; k++) {
      const s = Math.max(0, i * TRAMO_CINTA + p.getX(k) + TRAMO_CINTA / 2);
      const t = s / (n * TRAMO_CINTA);
      // Baja como cuelga una cinta, y se tuerce sobre sí misma.
      const cae = 0.12 * t + 0.95 * t ** 2.6;
      const gira = 0.5 * Math.sin(t * 5) * t;
      const y = p.getY(k);
      p.setXYZ(k, s * (1 - 0.42 * t * t) - 0.15, -cae + y * Math.cos(gira) + 0.02 * Math.sin(s * 9), 0.006 + 0.05 * Math.sin(t * 3) * t + Math.abs(y * Math.sin(gira)));
    }
    g.computeVertexNormals();
    a.dibujo(g, 'cintaClausura');
  }
  a.caja(0.05, 0.1, 0.0012, -0.15, 0, 0.0082, 'cera');
}
