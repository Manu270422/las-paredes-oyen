// Aquí doy forma a la hoja de una puerta de madera de los años sesenta (M18): bastidor y seis tableros hundidos con su
// bisel, en las dos caras. Antes era una tabla lisa. Las medidas de afuera son las mismas (y `parameters` de la caja
// también): la colisión, el foco y la placa colgada no cambian. Los tableros se hunden, nunca sobresalen: abierta, la
// hoja queda a 1 mm de la jamba.
import { BoxGeometry, Vector3 } from 'three';
import { Acumulador } from './ConstructorGeometria';

/** Cuánto se hunde el tablero, y cuánto miden el bisel y el borde plano antes de que vuelva a subir (m). */
const HONDO = 0.009;
const BISEL = 0.012;
const FONDO_PLANO = 0.022;
const SUBIDA = 0.028;
/** Lo que queda hundido el centro del tablero. */
const CENTRO = 0.003;
/** Los largueros de los lados y el del medio. */
const LARGUERO = 0.115;
const MEDIO = 0.09;
/** Las filas de tableros, en metros desde el piso: la cerradura va entre las dos de abajo, la placa entre las de arriba. */
const FILAS: ReadonlyArray<readonly [number, number]> = [
  [0.2, 0.86],
  [1.09, 1.44],
  [1.67, 1.95],
];

export function geometriaHoja(ancho: number, alto: number, grosor: number): BoxGeometry {
  const caja = new BoxGeometry(ancho, alto, grosor);
  const acc = new Acumulador();
  const w = ancho / 2;
  const h = alto / 2;
  const uv = (p: Vector3) => [p.x + w, p.y + h];
  const cara = (vertices: Vector3[], normal: Vector3) => acc.cuadro(vertices, normal, vertices.flatMap(uv));

  const columnas: ReadonlyArray<readonly [number, number]> = [
    [-w + LARGUERO, -MEDIO / 2],
    [MEDIO / 2, w - LARGUERO],
  ];
  const filas = FILAS.map(([a, b]) => [a - h, b - h] as const);
  for (const s of [1, -1]) {
    const n = new Vector3(0, 0, s);
    const p = (x: number, y: number, hondo: number) => new Vector3(x, y, s * (grosor / 2 - hondo));
    const plano = (x0: number, y0: number, x1: number, y1: number, hondo: number) =>
      cara([p(x0, y0, hondo), p(x1, y0, hondo), p(x1, y1, hondo), p(x0, y1, hondo)], n);
    // El bastidor, a ras: los largueros y, entre ellos, los peinazos.
    plano(-w, -h, columnas[0][0], h, 0);
    plano(columnas[0][1], -h, columnas[1][0], h, 0);
    plano(columnas[1][1], -h, w, h, 0);
    for (const [x0, x1] of columnas) {
      let y = -h;
      for (const [y0, y1] of filas) {
        plano(x0, y, x1, y0, 0);
        y = y1;
        // El tablero: un bisel que baja, un borde plano y el centro que vuelve a subir.
        const anillo = (m0: number, m1: number, h0: number, h1: number) => {
          const e0 = [p(x0 + m0, y0 + m0, h0), p(x1 - m0, y0 + m0, h0), p(x1 - m0, y1 - m0, h0), p(x0 + m0, y1 - m0, h0)];
          const e1 = [p(x0 + m1, y0 + m1, h1), p(x1 - m1, y0 + m1, h1), p(x1 - m1, y1 - m1, h1), p(x0 + m1, y1 - m1, h1)];
          for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            const v = [e0[i], e0[j], e1[j], e1[i]];
            const normal = new Vector3().subVectors(v[1], v[0]).cross(new Vector3().subVectors(v[2], v[0])).normalize();
            if (normal.dot(n) < 0) normal.negate();
            cara(v, normal);
          }
        };
        anillo(0, BISEL, 0, HONDO);
        anillo(BISEL, BISEL + FONDO_PLANO, HONDO, HONDO);
        anillo(BISEL + FONDO_PLANO, BISEL + FONDO_PLANO + SUBIDA, HONDO, CENTRO);
        const m = BISEL + FONDO_PLANO + SUBIDA;
        plano(x0 + m, y0 + m, x1 - m, y1 - m, CENTRO);
      }
      plano(x0, y, x1, h, 0);
    }
  }
  // Los cantos.
  const g = grosor / 2;
  for (const s of [1, -1]) {
    const lado = [new Vector3(s * w, -h, -g), new Vector3(s * w, -h, g), new Vector3(s * w, h, g), new Vector3(s * w, h, -g)];
    acc.cuadro(lado, new Vector3(s, 0, 0), [0, 0, grosor, 0, grosor, alto, 0, alto]);
    const tapa = [new Vector3(-w, s * h, -g), new Vector3(w, s * h, -g), new Vector3(w, s * h, g), new Vector3(-w, s * h, g)];
    acc.cuadro(tapa, new Vector3(0, s, 0), [0, 0, ancho, 0, ancho, grosor, 0, grosor]);
  }

  // Cambio los vértices de la caja por los de la hoja (sus medidas, `parameters`, siguen siendo las de afuera).
  const hecha = acc.crearGeometria();
  caja.clearGroups();
  caja.setIndex(hecha.index);
  for (const nombre of ['position', 'normal', 'uv'] as const) caja.setAttribute(nombre, hecha.getAttribute(nombre));
  caja.computeBoundingBox();
  caja.computeBoundingSphere();
  return caja;
}
