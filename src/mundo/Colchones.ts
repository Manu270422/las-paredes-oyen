// Aquí levanto los colchones clavados a las paredes (M27): de pie, uno junto al otro, con sus botones hundidos, su tela sucia y las
// tablas que los sostienen; y la espuma del techo. Antes eran un dibujo sobre el muro liso.
//
// - Solo es lo que se ve. El cuarto aísla igual (Aislamiento.ts) y la colisión sigue siendo la del muro: sobresalen menos de lo que
//   una persona se separa de él.
// - Donde el mapa dice que falta uno (`huecos`), queda el muro a la vista, y si está `roto`, el ladrillo.
// - Un cuarto son dos mallas: los colchones con la espuma, y las tablas. Su azar es el decorativo: siempre salen iguales.
import { BufferGeometry, Color, Float32BufferAttribute, Mesh, Vector3, type MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import type { TramoMuro } from './ConstructorGeometria';
import type { DefColchones, DefHabitacion, DefMuroRoto } from './datos/TiposMapa';
import { ejesCara } from './Desgaste';
import { piezaLisa } from './Lasca';

/** Lo que sobresale uno (m), lo que mide de ancho más o menos, y de alto. */
const GRUESO = 0.115;
const ANCHO = 1.02;
const ALTO = 1.9;
/** En la textura, un colchón es la mitad del ancho y esto del alto; de ahí para arriba es espuma. Sus botones: 3 por 5. */
const V_COLCHON = 0.72;
const BOTONES: [number, number] = [3, 5];
/** Lo que se percudió cada tela: cruda, azulosa, rosada, tabaco. */
const TELAS = [0xfff6e4, 0xdfe7ee, 0xf2d9cf, 0xe4d0a4, 0xf4efe0];

/** Un número fijo entre 0 y 1 para cada colchón. */
function azar(a: number, b: number, c = 0): number {
  const v = Math.sin(a * 91.7 + b * 47.3 + c * 13.9) * 43758.5453;
  return v - Math.floor(v);
}

class Tela {
  private readonly pos: number[] = [];
  private readonly uv: number[] = [];
  private readonly color: number[] = [];
  private readonly indices: number[] = [];

  /** Una malla de (cols + 1) × (filas + 1) puntos; `punto` dice dónde va cada uno, su textura y cuánta luz le llega. */
  paño(cols: number, filas: number, color: Color, punto: (s: number, t: number) => { p: Vector3; u: number; v: number; luz: number }): void {
    const base = this.pos.length / 3;
    for (let j = 0; j <= filas; j++)
      for (let i = 0; i <= cols; i++) {
        const { p, u, v, luz } = punto(i / cols, j / filas);
        this.pos.push(p.x, p.y, p.z);
        this.uv.push(u, v);
        this.color.push(color.r * luz, color.g * luz, color.b * luz);
      }
    for (let j = 0; j < filas; j++)
      for (let i = 0; i < cols; i++) {
        const a = base + j * (cols + 1) + i;
        const c = a + cols + 1;
        this.indices.push(a, a + 1, c + 1, a, c + 1, c);
      }
  }

  malla(material: MeshStandardMaterial): Mesh | null {
    if (this.pos.length === 0) return null;
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new Float32BufferAttribute(this.color, 3));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const malla = new Mesh(g, material);
    malla.receiveShadow = true;
    return malla;
  }
}

/** Un pedazo de pared seguido, visto de frente: dónde empieza, hacia dónde va, hacia dónde mira y cuánto mide (m). */
interface Pared {
  readonly origen: Vector3;
  readonly lado: Vector3;
  readonly n: Vector3;
  largo: number;
}

/** Junto los tramos de una celda en paredes seguidas (sin los dinteles, que empiezan arriba). */
function paredes(tramos: readonly TramoMuro[]): Pared[] {
  const salida: Pared[] = [];
  for (const t of tramos) {
    if (t.y0 > 0) continue;
    const n = new Vector3(t.nx, 0, t.nz);
    // Mirando el muro de frente, hacia la derecha (como en ejesCara).
    const lado = new Vector3(t.nz, 0, -t.nx);
    const [a, b] = [new Vector3(t.x0, 0, t.z0), new Vector3(t.x1, 0, t.z1)];
    const [de, hasta] = a.dot(lado) < b.dot(lado) ? [a, b] : [b, a];
    salida.push({ origen: de, lado, n, largo: hasta.distanceTo(de) });
  }
  for (let i = 0; i < salida.length; i++)
    for (let j = 0; j < salida.length; j++) {
      const [p, q] = [salida[i], salida[j]];
      if (i === j || p.n.dot(q.n) < 0.99) continue;
      if (p.origen.clone().addScaledVector(p.lado, p.largo).distanceTo(q.origen) > 0.01) continue;
      p.largo += q.largo;
      salida.splice(j, 1);
      i = -1;
      break;
    }
  return salida;
}

/** Un colchón de pie contra la pared: se hunde en los botones, se redondea en las orillas y pesa hacia abajo. */
function colchon(tela: Tela, pared: Pared, desde: number, ancho: number, detalle: number): void {
  const { origen, lado, n } = pared;
  const s0 = azar(origen.x + desde, origen.z, 1);
  const s1 = azar(origen.x, origen.z + desde, 2);
  const alto = ALTO + (s0 - 0.5) * 0.12;
  const torcido = (s1 - 0.5) * 0.045;
  const grueso = GRUESO * (0.86 + s0 * 0.24);
  const color = new Color(TELAS[Math.floor(s1 * TELAS.length)]).multiplyScalar(0.82 + s0 * 0.2);
  const [cols, filas] = [Math.round(BOTONES[0] * 4 * detalle), Math.round(BOTONES[1] * 4 * detalle)];
  const media = Math.floor(s0 * 2) * 0.5;
  const poner = (a: number, h: number, fuera: number): Vector3 =>
    origen
      .clone()
      .addScaledVector(lado, desde + ancho / 2 + a * Math.cos(torcido) - (h - alto / 2) * Math.sin(torcido))
      .addScaledVector(n, fuera)
      .setY(Math.max(0.004, alto / 2 + (h - alto / 2) * Math.cos(torcido) + a * Math.sin(torcido) + 0.012));
  tela.paño(cols + 2, filas + 2, color, (s, t) => {
    // Las orillas de la malla dan la vuelta hasta el muro: son los costados.
    const [i, j] = [s * (cols + 2) - 1, t * (filas + 2) - 1];
    const costado = i < -0.5 || i > cols + 0.5 || j < -0.5 || j > filas + 0.5;
    const [a, b] = [Math.min(1, Math.max(0, i / cols)), Math.min(1, Math.max(0, j / filas))];
    const orilla = Math.min(a * ancho, (1 - a) * ancho, b * alto, (1 - b) * alto);
    const redondo = Math.sqrt(1 - (1 - Math.min(1, orilla / 0.07)) ** 2);
    const [ca, cb] = [(Math.floor(Math.min(0.999, a) * BOTONES[0]) + 0.5) / BOTONES[0], (Math.floor(Math.min(0.999, b) * BOTONES[1]) + 0.5) / BOTONES[1]];
    const boton = Math.exp(-(((a - ca) * ancho) ** 2 + ((b - cb) * alto) ** 2) / 0.0075);
    const panza = 0.014 * Math.sin(Math.PI * a) * (1 - b) + 0.008 * Math.sin(a * 9 + s0 * 6 + b * 7);
    const fuera = costado ? 0.002 : grueso * (0.42 + 0.58 * redondo) + panza - boton * 0.04;
    return {
      p: poner((a - 0.5) * ancho, b * alto, fuera),
      u: media + (0.025 + a * 0.95) * 0.5,
      v: (0.018 + b * 0.964) * V_COLCHON,
      luz: costado ? 0.16 : (0.5 + 0.5 * redondo) * (1 - boton * 0.42) * (0.72 + 0.28 * Math.min(1, b * 3)),
    };
  });
}

/** Una lámina de espuma pegada al techo, con alguna esquina despegada. */
function espuma(tela: Tela, x: number, z: number, ancho: number, fondo: number): void {
  const s = azar(x, z, 5);
  const cae = s > 0.72 ? 0.05 + (s - 0.72) * 0.5 : 0;
  const esquina = Math.floor(azar(z, x, 6) * 4);
  const color = new Color(0xffffff).multiplyScalar(0.62 + 0.26 * azar(x, z, 7));
  tela.paño(4, 3, color, (a, b) => {
    const [ea, eb] = [esquina & 1 ? a : 1 - a, esquina & 2 ? b : 1 - b];
    const baja = 0.022 + cae * Math.max(0, ea + eb - 1.05) ** 1.6 + 0.006 * Math.sin(a * 7 + s * 9);
    return { p: new Vector3(x + a * ancho, CONFIG.alturaTecho - baja, z + b * fondo), u: Math.floor(s * 2) * 0.5 + a * 0.5, v: 0.745 + b * 0.245, luz: 0.75 + 0.25 * Math.sin(Math.PI * a) * Math.sin(Math.PI * b) };
  });
}

/** Las tablas que los aprietan contra el muro, y sus clavos. */
function tabla(pared: Pared, desde: number, largo: number, altura: number, s: number): BufferGeometry[] {
  const { origen, lado, n } = pared;
  const giro = Math.atan2(n.x, n.z);
  const centro = origen.clone().addScaledVector(lado, desde + largo / 2).addScaledVector(n, GRUESO + 0.018).setY(altura);
  const caida = (s - 0.5) * 0.03;
  const listo = (g: BufferGeometry, dx: number, dy: number, dz: number) => g.translate(dx, dy, dz).rotateZ(caida).rotateY(giro).translate(centro.x, centro.y, centro.z);
  const salida = [listo(piezaLisa(largo, 0.07, 0.016, s > 0.5 ? 0x3a2a1c : 0x4a3827), 0, 0, 0)];
  for (let a = 0.12; a < largo; a += 0.42 + s * 0.2) salida.push(listo(piezaLisa(0.013, 0.013, 0.006, 0x1a1512), a - largo / 2, 0.012 * Math.sin(a * 40), 0.01));
  return salida;
}

/** Donde se cayó el pañete: el ladrillo, con la orilla desmoronada y tiznada. */
function ladrilloVisto(cara: Parameters<typeof ejesCara>[0], x: number, z: number, roto: DefMuroRoto, materiales: BibliotecaMateriales): Mesh {
  const { n, derecha } = ejesCara(cara);
  const material = materiales.conservado('ladrilloVisto', () => {
    const m = materiales.obtener('ladrillo').clone();
    m.vertexColors = true;
    return m;
  });
  const g = new BufferGeometry();
  const [pos, uv, color, indices]: number[][] = [[], [], [], []];
  const VUELTA = 40;
  // Tres anillos: el centro, el ladrillo limpio y la orilla, a donde el muro ya casi lo tapa.
  for (const [k, luz] of [[0, 0.9], [0.72, 0.8], [0.93, 0.5], [1, 0.12]] as const)
    for (let i = 0; i < VUELTA; i++) {
      const a = (i / VUELTA) * Math.PI * 2;
      const r = k * (0.8 + 0.2 * azar(i, 1, 8) + 0.12 * Math.sin(a * 3 + 1));
      const [s, h] = [Math.cos(a) * r * (roto.ancho / 2), Math.sin(a) * r * (roto.alto / 2)];
      pos.push(x + derecha.x * s + n.x * 0.004, roto.altura + h, z + derecha.z * s + n.z * 0.004);
      uv.push(s / 1.2, (roto.altura + h) / 1.2);
      color.push(luz * 0.48, luz * 0.76, luz * 0.8);
    }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < VUELTA; i++) {
      const [a, b] = [j * VUELTA + i, j * VUELTA + ((i + 1) % VUELTA)];
      indices.push(a, a + VUELTA, b + VUELTA, a, b + VUELTA, b);
    }
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new Float32BufferAttribute(color, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const malla = new Mesh(g, material);
  malla.receiveShadow = true;
  return malla;
}

function materialColchon(materiales: BibliotecaMateriales): MeshStandardMaterial {
  return materiales.conservado('colchones', () => {
    const m = (materiales.obtener('paredAcolchada') as MeshStandardMaterial).clone();
    m.vertexColors = true;
    return m;
  });
}

/** Los de todo el piso: por cuarto, su malla de tela y la de las tablas. `habitacionEn`: de quién es un punto (m). */
export function construirColchones(def: DefColchones, tramos: readonly TramoMuro[], habitacionEn: (x: number, z: number) => DefHabitacion | null, materiales: BibliotecaMateriales): Mesh[] {
  const C = CONFIG.celda;
  const detalle = materiales.detalle.tamano <= 256 ? 0.5 : 1;
  const porCuarto = new Map<DefHabitacion, TramoMuro[]>();
  for (const t of tramos) {
    const h = habitacionEn((t.x0 + t.x1) / 2 + t.nx * 0.1, (t.z0 + t.z1) / 2 + t.nz * 0.1);
    if (h?.pared !== 'acolchado') continue;
    porCuarto.set(h, [...(porCuarto.get(h) ?? []), t]);
  }
  const huecos = def.huecos.map((h) => ({ p: new Vector3(h.x * C, 0, h.y * C), n: ejesCara(h.cara).n, medio: h.ancho / 2 }));
  const salida: Mesh[] = [];
  for (const [cuarto, suyos] of porCuarto) {
    const tela = new Tela();
    const tablas: BufferGeometry[] = [];
    for (const pared of paredes(suyos)) {
      // Lo que queda entre hueco y hueco.
      let libres: [number, number][] = [[0.02, pared.largo - 0.02]];
      for (const h of huecos) {
        const rel = h.p.clone().sub(pared.origen);
        if (h.n.dot(pared.n) < 0.99 || Math.abs(rel.dot(pared.n)) > 0.05) continue;
        const a = rel.dot(pared.lado);
        libres = libres.flatMap(([x0, x1]): [number, number][] => [[x0, Math.min(x1, a - h.medio)], [Math.max(x0, a + h.medio), x1]]).filter(([x0, x1]) => x1 - x0 > 0.55);
      }
      for (const [x0, x1] of libres) {
        const cuantos = Math.max(1, Math.round((x1 - x0) / ANCHO));
        const paso = (x1 - x0) / cuantos;
        for (let i = 0; i < cuantos; i++) colchon(tela, pared, x0 + i * paso + 0.008, paso - 0.016 - 0.02 * azar(x0 + i, pared.origen.z, 3), detalle);
        const s = azar(pared.origen.x + x0, pared.origen.z, 4);
        for (const altura of [0.62 + s * 0.1, 1.42 + s * 0.12]) tablas.push(...tabla(pared, x0 + 0.04, x1 - x0 - 0.08, altura, azar(altura, s)));
      }
    }
    const techo = def.techos.find((t) => t.cuarto === cuarto.id);
    if (techo) laminas(tela, cuarto, techo.libres);
    const malla = tela.malla(materialColchon(materiales));
    if (malla) salida.push(malla);
    if (tablas.length > 0) {
      salida.push(new Mesh(mergeGeometries(tablas), materiales.electricos));
      for (const g of tablas) g.dispose();
    }
  }
  for (const h of def.huecos) if (h.roto) salida.push(ladrilloVisto(h.cara, h.x * C, h.y * C, h.roto, materiales));
  for (const m of salida) m.name = 'colchones';
  return salida;
}

function laminas(tela: Tela, h: DefHabitacion, libres: readonly (readonly [number, number, number, number])[]): void {
  const C = CONFIG.celda;
  const [ancho, fondo] = [((h.x1 + 1 - h.x0) * C) / Math.round(((h.x1 + 1 - h.x0) * C) / 1.3), ((h.y1 + 1 - h.y0) * C) / Math.round(((h.y1 + 1 - h.y0) * C) / 0.66)];
  for (let x = h.x0 * C; x < (h.x1 + 1) * C - 0.1; x += ancho)
    for (let z = h.y0 * C; z < (h.y1 + 1) * C - 0.1; z += fondo) {
      if (libres.some(([x0, y0, x1, y1]) => x + ancho > x0 * C && x < x1 * C && z + fondo > y0 * C && z < y1 * C)) continue;
      espuma(tela, x + 0.012, z + 0.012, ancho - 0.024, fondo - 0.024);
    }
}
