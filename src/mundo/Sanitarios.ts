// Aquí están los aparatos de un baño de los años sesenta (M18): la tina de hierro esmaltado, el inodoro de tanque, el
// lavamanos de pedestal y el espejo manchado; y las tuberías a la vista (las usa el mapa: `tuberias`). Antes la tina
// era una caja blanca. No había modelos libres de aparatos sanitarios entre los recursos del proyecto, así que los hago
// yo: superficies de revolución "cuadradas" (anillos de superelipse apilados), con la mugre, el sarro y el óxido
// pintados en los vértices. Sin archivos que descargar ni texturas: dos materiales compartidos para todo.
import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  type Material,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import { Ruido2D } from '../utilidades/Ruido';
import type { DefTuberia } from './datos/TiposMapa';

const ruido = new Ruido2D(1964);
const LOZA = new Color(0xc9c4b4);
const MUGRE = new Color(0x51452f);
const OXIDO = new Color(0x5a2c12);
const AGUA = new Color(0x050605);
const PLASTICO = new Color(0x9c8f72);
const CROMO = new Color(0x8f8c84);
const GALVANIZADO = new Color(0x55564f);

type Tinte = (p: Vector3, c: Color) => void;

/** La loza y el esmalte: brillan bajo la linterna. Un color por vértice. */
export function materialLoza(m: BibliotecaMateriales): MeshStandardMaterial {
  return m.conservado('loza', () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0 }));
}

/** Lo de metal viejo (grifería, tubos, bisagras y perillas). Metal a medias: sin mapa de entorno, uno puro se ve negro. */
export function materialHerraje(m: BibliotecaMateriales): MeshStandardMaterial {
  return m.conservado('herraje', () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.55 }));
}

/** Preparo una geometría para juntarla: sin uv y con su color en cada vértice. */
export function pintada(g: BufferGeometry, tinte: Color | Tinte): BufferGeometry {
  g.deleteAttribute('uv');
  const pos = g.getAttribute('position');
  const colores = new Float32Array(pos.count * 3);
  const p = new Vector3();
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (tinte instanceof Color) c.copy(tinte);
    else tinte(p, c);
    colores.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new Float32BufferAttribute(colores, 3));
  return g;
}

export function unir(piezas: BufferGeometry[]): BufferGeometry {
  const g = mergeGeometries(piezas);
  if (!g) throw new Error('No pude juntar las piezas de un aparato.');
  for (const p of piezas) p.dispose();
  return g;
}

/** Un anillo: a qué altura, medio ancho en x y en z, qué tan cuadrado (2 = elipse) y su centro en z. */
interface Anillo {
  y: number;
  rx: number;
  rz: number;
  n?: number;
  cz?: number;
}

/** Una superficie que pasa por todos los anillos, en orden; el último se cierra con una tapa. */
function porAnillos(anillos: readonly Anillo[], lados: number, cerrar = true): BufferGeometry {
  const pos: number[] = [];
  const indices: number[] = [];
  for (const a of anillos) {
    const e = 2 / (a.n ?? 2);
    for (let i = 0; i < lados; i++) {
      const t = (i / lados) * Math.PI * 2;
      const c = Math.cos(t);
      const s = Math.sin(t);
      pos.push(Math.sign(c) * Math.abs(c) ** e * a.rx, a.y, Math.sign(s) * Math.abs(s) ** e * a.rz + (a.cz ?? 0));
    }
  }
  for (let k = 0; k + 1 < anillos.length; k++)
    for (let i = 0; i < lados; i++) {
      const j = (i + 1) % lados;
      const a = k * lados + i;
      const b = k * lados + j;
      indices.push(a, a + lados, b, b, a + lados, b + lados);
    }
  if (cerrar) {
    const ultimo = anillos[anillos.length - 1];
    const base = (anillos.length - 1) * lados;
    const centro = pos.length / 3;
    pos.push(0, ultimo.y, ultimo.cz ?? 0);
    for (let i = 0; i < lados; i++) indices.push(base + i, centro, base + ((i + 1) % lados));
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  return g;
}

/** Loza vieja: amarillenta, con mugre que sube desde el piso hasta `hasta` metros. */
const lozaVieja =
  (hasta: number): Tinte =>
  (p, c) => {
    const r = ruido.valor(p.x * 9 + p.z * 7 + 3, p.y * 8 + p.z * 5) * 0.6 + ruido.valor(p.x * 23 + 9, p.z * 21 + p.y * 19) * 0.4;
    const abajo = Math.max(0, 1 - p.y / hasta);
    c.copy(LOZA).multiplyScalar(0.86 + r * 0.16).lerp(MUGRE, Math.min(0.85, abajo * abajo * 0.75 + Math.max(0, r - 0.55) * 0.8));
  };

function caja(ancho: number, alto: number, fondo: number, x: number, y: number, z: number): BufferGeometry {
  return new BoxGeometry(ancho, alto, fondo).translate(x, y, z);
}

/** Un tubo recto entre dos puntos. */
function tubo(a: Vector3, b: Vector3, radio: number, lados = 10): BufferGeometry {
  const largo = a.distanceTo(b);
  const g = new CylinderGeometry(radio, radio, largo, lados);
  const eje = new Vector3().subVectors(b, a).normalize();
  if (Math.abs(eje.x) > 0.5) g.rotateZ(Math.PI / 2);
  else if (Math.abs(eje.z) > 0.5) g.rotateX(Math.PI / 2);
  return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}

/** La manija en cruz de una llave, girada hacia +z. */
function manija(x: number, y: number, z: number): BufferGeometry[] {
  return [
    new CylinderGeometry(0.011, 0.014, 0.045, 10).rotateX(Math.PI / 2).translate(x, y, z),
    caja(0.056, 0.011, 0.011, x, y, z + 0.024),
    caja(0.011, 0.056, 0.011, x, y, z + 0.024),
  ];
}

const malla = (g: BufferGeometry, m: Material, nombre: string): Mesh => {
  const o = new Mesh(g, m);
  o.name = nombre;
  return o;
};

/**
 * La tina: 0,78 × 1,6 m (a lo largo de z), 58 cm de alto, de hierro esmaltado, con el borde enrollado. Tiene agua
 * oscura, quieta, a un palmo del borde. La cabecera (los grifos) queda en -z.
 */
export function crearTina(m: BibliotecaMateriales): Mesh[] {
  const cuerpo = porAnillos(
    [
      { y: 0, rx: 0.3, rz: 0.7, n: 3.6 },
      { y: 0.05, rx: 0.315, rz: 0.715, n: 3.6 },
      { y: 0.3, rx: 0.35, rz: 0.755, n: 3.6 },
      { y: 0.5, rx: 0.36, rz: 0.77, n: 3.8 },
      { y: 0.525, rx: 0.378, rz: 0.788, n: 4 },
      { y: 0.545, rx: 0.39, rz: 0.8, n: 4 },
      { y: 0.566, rx: 0.386, rz: 0.796, n: 4 },
      { y: 0.578, rx: 0.366, rz: 0.776, n: 4 },
      { y: 0.572, rx: 0.342, rz: 0.75, n: 3.8 },
      { y: 0.545, rx: 0.325, rz: 0.73, n: 3.6 },
      { y: 0.46, rx: 0.312, rz: 0.705, n: 3.4 },
      { y: 0.34, rx: 0.3, rz: 0.68, n: 3.2 },
    ],
    48,
    false,
  );
  const lozaTina = lozaVieja(0.34);
  pintada(cuerpo, (p, c) => {
    lozaTina(p, c);
    const adentro = Math.abs(p.x) < 0.335 && Math.abs(p.z) < 0.745;
    if (adentro) {
      // La marca que dejó el agua en el esmalte, y el óxido que baja desde los grifos.
      const marca = Math.exp(-(((p.y - 0.475) / 0.05) ** 2));
      c.lerp(MUGRE, Math.min(0.9, 0.35 + marca * 0.5));
      if (p.z < -0.55 && Math.abs(p.x) < 0.16) c.lerp(OXIDO, 0.6);
    } else if (p.y > 0.5) {
      // El borde descascarado: el hierro asoma donde el esmalte saltó.
      const golpe = ruido.valor(p.x * 17 + 40, p.z * 11 + 8);
      if (golpe > 0.68) c.lerp(OXIDO, 0.75);
    }
  });
  const agua = porAnillos([{ y: 0.468, rx: 0.314, rz: 0.708, n: 3.4 }], 32);
  pintada(agua, AGUA);
  const metal = unir([
    ...[-0.1, 0.1].flatMap((x) => manija(x, 0.64, -0.75)),
    new CylinderGeometry(0.012, 0.012, 0.1, 10).translate(-0.1, 0.61, -0.765),
    new CylinderGeometry(0.012, 0.012, 0.1, 10).translate(0.1, 0.61, -0.765),
    caja(0.24, 0.022, 0.026, 0, 0.625, -0.768),
    tubo(new Vector3(0, 0.625, -0.76), new Vector3(0, 0.625, -0.65), 0.013),
    new CylinderGeometry(0.012, 0.014, 0.035, 10).translate(0, 0.607, -0.65),
  ].map((g) => pintada(g, CROMO)));
  return [malla(unir([cuerpo, agua]), materialLoza(m), 'loza'), malla(metal, materialHerraje(m), 'griferia')];
}

/** El inodoro: 40 × 66 cm; mira a +z, con el tanque atrás. La tapa quedó levantada. */
export function crearInodoro(m: BibliotecaMateriales): Mesh[] {
  const vieja = lozaVieja(0.4);
  const taza = porAnillos(
    [
      { y: 0, rx: 0.115, rz: 0.21, n: 2.6, cz: 0.0 },
      { y: 0.03, rx: 0.115, rz: 0.21, n: 2.6, cz: 0.0 },
      { y: 0.07, rx: 0.095, rz: 0.185, n: 2.4, cz: 0.0 },
      { y: 0.18, rx: 0.098, rz: 0.175, n: 2.2, cz: 0.02 },
      { y: 0.28, rx: 0.145, rz: 0.215, cz: 0.06 },
      { y: 0.35, rx: 0.175, rz: 0.24, cz: 0.08 },
      { y: 0.385, rx: 0.183, rz: 0.248, cz: 0.082 },
      { y: 0.397, rx: 0.176, rz: 0.24, cz: 0.082 },
      { y: 0.395, rx: 0.135, rz: 0.195, cz: 0.085 },
      { y: 0.36, rx: 0.125, rz: 0.18, cz: 0.08 },
      { y: 0.27, rx: 0.085, rz: 0.12, cz: 0.05 },
      { y: 0.225, rx: 0.06, rz: 0.085, cz: 0.03 },
    ],
    30,
  );
  pintada(taza, (p, c) => {
    vieja(p, c);
    const adentro = Math.abs(p.x) < 0.137 && Math.hypot(p.x, (p.z - 0.07) * 0.7) < 0.14 && p.y < 0.396 && p.y > 0.2;
    if (adentro) c.lerp(p.y < 0.24 ? AGUA : MUGRE, p.y < 0.24 ? 0.95 : 0.3 + (0.39 - p.y) * 3);
  });
  const tanque = porAnillos(
    [
      { y: 0.4, rx: 0.185, rz: 0.082, n: 7, cz: -0.235 },
      { y: 0.42, rx: 0.192, rz: 0.088, n: 7, cz: -0.235 },
      { y: 0.755, rx: 0.2, rz: 0.092, n: 7, cz: -0.235 },
      { y: 0.758, rx: 0.2, rz: 0.095, n: 7, cz: -0.235 },
      { y: 0.785, rx: 0.2, rz: 0.095, n: 7, cz: -0.235 },
      { y: 0.795, rx: 0.19, rz: 0.086, n: 7, cz: -0.235 },
    ],
    32,
  );
  const union = caja(0.23, 0.13, 0.2, 0, 0.335, -0.215);
  const asiento = porAnillos(
    [
      { y: 0.399, rx: 0.186, rz: 0.252, cz: 0.082 },
      { y: 0.418, rx: 0.186, rz: 0.252, cz: 0.082 },
      { y: 0.423, rx: 0.172, rz: 0.238, cz: 0.082 },
      { y: 0.421, rx: 0.13, rz: 0.19, cz: 0.085 },
      { y: 0.404, rx: 0.124, rz: 0.184, cz: 0.085 },
    ],
    30,
    false,
  );
  const plastico: Tinte = (p, c) => c.copy(PLASTICO).multiplyScalar(0.8 + ruido.valor(p.x * 20 + 5, p.z * 18 + p.y * 12) * 0.3);
  // La tapa, levantada y recostada en el tanque.
  const tapa = new CylinderGeometry(0.184, 0.184, 0.016, 30)
    .scale(1, 1, 1.32)
    .rotateX(-Math.PI / 2 + 0.16)
    .translate(0, 0.66, -0.105);
  const loza = unir([taza, pintada(tanque, vieja), pintada(union, vieja), pintada(asiento, plastico), pintada(tapa, plastico)]);
  const metal = unir([
    caja(0.055, 0.012, 0.012, -0.125, 0.7, -0.132),
    new CylinderGeometry(0.012, 0.012, 0.016, 10).rotateX(Math.PI / 2).translate(-0.15, 0.7, -0.138),
    // El tubo del agua, del muro al tanque.
    new CylinderGeometry(0.008, 0.008, 0.24, 8).translate(-0.15, 0.29, -0.28),
    new CylinderGeometry(0.008, 0.008, 0.05, 8).rotateX(Math.PI / 2).translate(-0.15, 0.17, -0.305),
  ].map((g) => pintada(g, CROMO)));
  return [malla(loza, materialLoza(m), 'loza'), malla(metal, materialHerraje(m), 'griferia')];
}

/** El lavamanos de pedestal: 54 × 44 cm, 86 cm de alto; mira a +z (la pared atrás). */
export function crearLavamanos(m: BibliotecaMateriales): Mesh[] {
  const vieja = lozaVieja(0.45);
  const pie = porAnillos(
    [
      { y: 0, rx: 0.12, rz: 0.115, n: 2.6, cz: -0.05 },
      { y: 0.04, rx: 0.115, rz: 0.11, n: 2.6, cz: -0.05 },
      { y: 0.09, rx: 0.085, rz: 0.08, n: 2.4, cz: -0.05 },
      { y: 0.45, rx: 0.075, rz: 0.072, n: 2.4, cz: -0.05 },
      { y: 0.68, rx: 0.1, rz: 0.095, n: 2.4, cz: -0.05 },
    ],
    20,
    false,
  );
  const poceta = porAnillos(
    [
      { y: 0.66, rx: 0.1, rz: 0.09, n: 2.4, cz: -0.04 },
      { y: 0.73, rx: 0.21, rz: 0.165, n: 2.8, cz: -0.01 },
      { y: 0.8, rx: 0.262, rz: 0.212, n: 3.4 },
      { y: 0.83, rx: 0.27, rz: 0.22, n: 3.8 },
      { y: 0.846, rx: 0.264, rz: 0.214, n: 3.8 },
      { y: 0.846, rx: 0.215, rz: 0.145, n: 2.6, cz: 0.045 },
      { y: 0.83, rx: 0.2, rz: 0.13, n: 2.4, cz: 0.045 },
      { y: 0.75, rx: 0.14, rz: 0.09, cz: 0.04 },
      { y: 0.715, rx: 0.05, rz: 0.035, cz: 0.03 },
    ],
    36,
  );
  pintada(poceta, (p, c) => {
    vieja(p, c);
    const adentro = p.y < 0.84 && Math.abs(p.x) < 0.205 && Math.abs(p.z - 0.045) < 0.135 && p.y > 0.7 && Math.hypot(p.x / 0.21, (p.z - 0.045) / 0.14) < 1.02;
    if (adentro) c.lerp(MUGRE, 0.25 + (0.84 - p.y) * 3.2);
    if (adentro && p.z < 0.03 && Math.abs(p.x) < 0.07) c.lerp(OXIDO, 0.65);
  });
  const loza = unir([pintada(pie, vieja), poceta]);
  const metal = unir([
    ...[-0.14, 0.14].flatMap((x) => [
      new CylinderGeometry(0.014, 0.018, 0.05, 10).translate(x, 0.868, -0.155),
      caja(0.05, 0.01, 0.012, x, 0.896, -0.155),
      caja(0.012, 0.01, 0.05, x, 0.896, -0.155),
    ]),
    new CylinderGeometry(0.013, 0.017, 0.07, 10).translate(0, 0.878, -0.155),
    tubo(new Vector3(0, 0.908, -0.155), new Vector3(0, 0.908, -0.055), 0.011),
    new CylinderGeometry(0.01, 0.011, 0.025, 10).translate(0, 0.896, -0.055),
    new CylinderGeometry(0.018, 0.018, 0.004, 12).translate(0, 0.72, 0.03),
  ].map((g) => pintada(g, CROMO)));
  return [malla(loza, materialLoza(m), 'loza'), malla(metal, materialHerraje(m), 'griferia')];
}

/**
 * El espejo sobre el lavamanos: 46 × 60 cm. Perdió el azogue: ya no refleja, apenas brilla. (Un reflejo de verdad
 * costaría dibujar el cuarto dos veces.)
 */
export function crearEspejo(m: BibliotecaMateriales): Mesh[] {
  const vidrio = m.conservado('espejoViejo', () => new MeshStandardMaterial({ map: pintarEspejo(m.detalle.tamano), roughness: 0.13, metalness: 0.1 }));
  const marco = unir([
    caja(0.46, 0.022, 0.024, 0, 0.289, 0.012),
    caja(0.46, 0.022, 0.024, 0, -0.289, 0.012),
    caja(0.022, 0.6, 0.024, -0.219, 0, 0.012),
    caja(0.022, 0.6, 0.024, 0.219, 0, 0.012),
    // La repisa de abajo, con su vaso.
    caja(0.42, 0.012, 0.1, 0, -0.345, 0.05),
  ].map((g) => pintada(g, CROMO)));
  const luna = malla(new BoxGeometry(0.42, 0.56, 0.012), vidrio, 'luna');
  luna.position.z = 0.008;
  const vaso = unir([
    pintada(new CylinderGeometry(0.032, 0.027, 0.09, 14, 1, true).translate(0.12, -0.294, 0.055), LOZA.clone().multiplyScalar(0.6)),
    pintada(caja(0.008, 0.13, 0.006, 0.0, 0, 0).rotateZ(-0.22).translate(0.13, -0.26, 0.055), new Color(0x6d2a26)),
    pintada(caja(0.07, 0.016, 0.045, -0.12, -0.331, 0.055), PLASTICO),
  ]);
  return [malla(marco, materialHerraje(m), 'marco'), luna, malla(vaso, materialLoza(m), 'loza')];
}

/** La luna del espejo: gris verdoso, con el azogue caído por los bordes y manchas negras. */
function pintarEspejo(detalle: number): CanvasTexture {
  const w = detalle <= 256 ? 128 : 256;
  const h = Math.round((w * 4) / 3);
  const lienzo = document.createElement('canvas');
  lienzo.width = w;
  lienzo.height = h;
  const g = lienzo.getContext('2d')!;
  const img = g.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const v = y / h;
      const r = ruido.valor(u * 7 + 2, v * 9 + 5) * 0.55 + ruido.valor(u * 19 + 8, v * 25 + 1) * 0.3 + ruido.valor(u * 60, v * 80) * 0.15;
      const borde = Math.min(u, 1 - u, v * 0.8, (1 - v) * 1.3);
      // Donde el azogue se cayó se ve el fondo oscuro; más cerca del borde y abajo.
      const caido = Math.min(1, Math.max(0, (r - 0.3 - borde * 1.6) * 6));
      // Un vidrio con azogue no devuelve la luz hacia mí: de frente se ve oscuro (y lo que lo empaña, no: M24).
      const velo = 0.045 + r * 0.075 + (1 - v) * 0.02;
      const mancha = Math.min(1, Math.max(0, (ruido.valor(u * 34 + 70, v * 44 + 20) - 0.78) * 9));
      const claro = velo * (1 - Math.max(caido, mancha * 0.8)) + 0.012;
      const i = (y * w + x) * 4;
      img.data[i] = claro * 235;
      img.data[i + 1] = claro * 250;
      img.data[i + 2] = claro * 238;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const t = new CanvasTexture(lienzo);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Las tuberías por fuera del muro, con sus codos, la regadera y las llaves de paso: una sola malla. */
export function construirTuberias(defs: readonly DefTuberia[], m: BibliotecaMateriales): Mesh | null {
  const C = CONFIG.celda;
  const piezas: BufferGeometry[] = [];
  const viejo =
    (base: Color): Tinte =>
    (p, c) => {
      const r = ruido.valor(p.x * 6 + p.z * 6 + 30, p.y * 7) * 0.6 + ruido.valor(p.x * 31, p.y * 29 + p.z * 27) * 0.4;
      c.copy(base).multiplyScalar(0.75 + r * 0.4).lerp(OXIDO, Math.min(0.9, Math.max(0, (r - 0.42) * 2.6)));
    };
  for (const d of defs) {
    const base = d.cromado ? CROMO : GALVANIZADO;
    const radio = d.radio ?? 0.014;
    const puntos = d.puntos.map(([x, y, h]) => new Vector3(x * C, h, y * C));
    for (let i = 1; i < puntos.length; i++) {
      // Con vértices intermedios, para que el óxido (un color por vértice) no sea un degradado de punta a punta.
      const largo = puntos[i].distanceTo(puntos[i - 1]);
      const partes = Math.max(1, Math.round(largo / 0.25));
      for (let k = 0; k < partes; k++) {
        const a = puntos[i - 1].clone().lerp(puntos[i], k / partes);
        const b = puntos[i - 1].clone().lerp(puntos[i], (k + 1) / partes);
        piezas.push(pintada(tubo(a, b, radio, 8), viejo(base)));
      }
      if (i < puntos.length - 1) piezas.push(pintada(new SphereGeometry(radio * 1.45, 10, 7).translate(puntos[i].x, puntos[i].y, puntos[i].z), viejo(base)));
    }
    const fin = puntos[puntos.length - 1];
    if (d.remate === 'regadera') {
      piezas.push(pintada(new CylinderGeometry(0.018, 0.052, 0.05, 14).translate(fin.x, fin.y - 0.03, fin.z), viejo(base)));
      piezas.push(pintada(new CylinderGeometry(0.052, 0.05, 0.008, 14).translate(fin.x, fin.y - 0.058, fin.z), viejo(GALVANIZADO)));
    } else if (d.remate === 'grifo') {
      piezas.push(pintada(new TorusGeometry(0.028, 0.006, 6, 14).translate(fin.x, fin.y, fin.z), viejo(OXIDO)));
    }
  }
  if (piezas.length === 0) return null;
  const o = malla(unir(piezas), materialHerraje(m), 'tuberias');
  o.castShadow = true;
  o.receiveShadow = true;
  o.matrixAutoUpdate = false;
  o.updateMatrix();
  return o;
}
