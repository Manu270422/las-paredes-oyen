// Aquí junto piezas sueltas (cajas, tubos, cables, bolas) en UNA sola malla con un color por vértice (M32). La calle tiene cientos:
// postes, cables, tanques, bolsas, ramas. Cada una por su cuenta serían cientos de llamadas de dibujo; así son una o dos.
import { BufferGeometry, Color, Float32BufferAttribute, IcosahedronGeometry, Matrix4, Mesh, Quaternion, Vector3, type Material } from 'three';
import { Acumulador } from '../ConstructorGeometria';

/** Hash determinista: la misma calle siempre, en cualquier dispositivo. */
export function hash(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const ARRIBA = new Vector3(0, 1, 0);
/** Las caras de una caja: normal y sus cuatro esquinas (en medias medidas). */
const CARAS: ReadonlyArray<readonly [readonly [number, number, number], ReadonlyArray<readonly [number, number, number]>]> = [
  [[1, 0, 0], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]]],
  [[-1, 0, 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]]],
  [[0, 1, 0], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]],
  [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]],
  [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]],
  [[0, 0, -1], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]],
];

export class Piezas {
  private readonly posiciones: number[] = [];
  private readonly normales: number[] = [];
  private readonly colores: number[] = [];
  private readonly indices: number[] = [];
  private readonly c = new Color();
  private readonly q = new Quaternion();
  private readonly v = new Vector3();
  private readonly n = new Vector3();
  /** Dónde pongo lo que sigue (un poste, una excavadora): se arma en su sitio propio y aquí se lleva al del mundo. */
  private readonly marco = new Matrix4();
  private giro = new Quaternion();

  get vertices(): number {
    return this.posiciones.length / 3;
  }

  /** Lo que sigue va en este sitio, girado `rot` (rad). Sin nada, el mundo. */
  en(x = 0, y = 0, z = 0, rot = 0, escala = 1): this {
    this.giro.setFromAxisAngle(ARRIBA, rot);
    this.marco.compose(new Vector3(x, y, z), this.giro, new Vector3(escala, escala, escala));
    return this;
  }

  private vertice(p: Vector3, n: Vector3, tono: number): void {
    p.applyMatrix4(this.marco);
    n.applyQuaternion(this.giro);
    this.posiciones.push(p.x, p.y, p.z);
    this.normales.push(n.x, n.y, n.z);
    this.colores.push(this.c.r * tono, this.c.g * tono, this.c.b * tono);
  }

  /** Una caja: centro, medidas, y si hace falta su giro. Abajo un poco más oscura: es donde se junta la mugre. */
  caja(x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number, giro?: Quaternion): void {
    this.c.set(color);
    for (const [normal, esquinas] of CARAS) {
      const base = this.vertices;
      for (const [ex, ey, ez] of esquinas) {
        this.v.set((ex * sx) / 2, (ey * sy) / 2, (ez * sz) / 2);
        this.n.set(...normal);
        if (giro) {
          this.v.applyQuaternion(giro);
          this.n.applyQuaternion(giro);
        }
        this.v.x += x;
        this.v.y += y;
        this.v.z += z;
        this.vertice(this.v, this.n, ey < 0 ? 0.72 : 1);
      }
      this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }

  /** Un tubo de `a` a `b`, más grueso o más fino en la punta. */
  tubo(a: Vector3, b: Vector3, r0: number, r1: number, lados: number, color: number, tapa = false): void {
    this.c.set(color);
    const eje = b.clone().sub(a);
    const largo = eje.length();
    if (largo < 1e-5) return;
    this.q.setFromUnitVectors(ARRIBA, eje.normalize());
    const base = this.vertices;
    for (let i = 0; i <= lados; i++) {
      const ang = (i / lados) * Math.PI * 2;
      const [cs, sn] = [Math.cos(ang), Math.sin(ang)];
      for (const [r, y] of [[r0, 0], [r1, largo]] as const) {
        this.v.set(cs * r, y, sn * r).applyQuaternion(this.q).add(a);
        this.n.set(cs, 0, sn).applyQuaternion(this.q);
        this.vertice(this.v, this.n, 1);
      }
      if (i < lados) {
        const k = base + i * 2;
        this.indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    if (!tapa) return;
    const centro = this.vertices;
    this.vertice(this.v.copy(b), this.n.copy(eje), 1);
    for (let i = 0; i <= lados; i++) {
      const ang = (i / lados) * Math.PI * 2;
      this.v.set(Math.cos(ang) * r1, largo, Math.sin(ang) * r1).applyQuaternion(this.q).add(a);
      this.vertice(this.v, this.n.copy(eje), 1);
      if (i > 0) this.indices.push(centro, centro + i + 1, centro + i);
    }
  }

  /** Un cable que cuelga entre dos puntos (una parábola: con tan poca comba es igual a la catenaria). */
  cable(a: Vector3, b: Vector3, cuelga: number, radio: number, color: number, tramos = 9): void {
    const p = (t: number) => a.clone().lerp(b, t).setY(a.y + (b.y - a.y) * t - 4 * cuelga * t * (1 - t));
    for (let i = 0; i < tramos; i++) this.tubo(p(i / tramos), p((i + 1) / tramos), radio, radio, 3, color);
  }

  /** Una bola achatada y con bultos: una bolsa, un arbusto, una piedra. */
  bola(x: number, y: number, z: number, rx: number, ry: number, rz: number, color: number, bultos = 0.18, detalle = 1): void {
    this.c.set(color);
    const g = new IcosahedronGeometry(1, detalle);
    const pos = g.getAttribute('position');
    // Los vértices repetidos (el icosaedro viene sin índice) se mueven igual: dependen de dónde están, no de cuál son.
    for (let i = 0; i < pos.count; i++) {
      this.v.fromBufferAttribute(pos, i);
      const k = 1 + (hash(Math.round(this.v.x * 50) + x * 13, Math.round(this.v.y * 50) * 7 + Math.round(this.v.z * 50) + z * 11) - 0.5) * 2 * bultos;
      pos.setXYZ(i, this.v.x * k * rx, Math.max(-0.85, this.v.y * k) * ry, this.v.z * k * rz);
    }
    g.computeVertexNormals();
    const normal = g.getAttribute('normal');
    const base = this.vertices;
    for (let i = 0; i < pos.count; i++) {
      this.v.fromBufferAttribute(pos, i);
      const alto = this.v.y / ry;
      // Entre la cara y la bola: con la cara sola parecía una piedra tallada; con la bola sola, un globo.
      this.n.set(this.v.x / rx, alto, this.v.z / rz).normalize().multiplyScalar(1.3);
      this.n.set(this.n.x + normal.getX(i), this.n.y + normal.getY(i), this.n.z + normal.getZ(i)).normalize();
      this.v.x += x;
      this.v.y += y;
      this.v.z += z;
      this.vertice(this.v, this.n, 0.7 + 0.3 * (alto * 0.5 + 0.5));
      this.indices.push(base + i);
    }
    g.dispose();
  }

  /** Un cuadrado suelto que se ve por los dos lados (una hoja, un vidrio roto). */
  lamina(esquinas: readonly [Vector3, Vector3, Vector3, Vector3], color: number): void {
    this.c.set(color);
    const normal = esquinas[1].clone().sub(esquinas[0]).cross(esquinas[2].clone().sub(esquinas[0])).normalize();
    for (const lado of [1, -1]) {
      const base = this.vertices;
      for (const e of esquinas) this.vertice(this.v.copy(e), this.n.copy(normal).multiplyScalar(lado), 1);
      if (lado > 0) this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      else this.indices.push(base, base + 2, base + 1, base, base + 3, base + 2);
    }
  }

  crearGeometria(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.posiciones, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.normales, 3));
    g.setAttribute('color', new Float32BufferAttribute(this.colores, 3));
    g.setIndex(this.indices);
    g.computeBoundingSphere();
    return g;
  }

  malla(material: Material, nombre: string): Mesh {
    return fija(new Mesh(this.crearGeometria(), material), nombre);
  }
}

/** Un acumulador con textura Y con tono por vértice: para oscurecer un hueco, un rincón, o pintar una casa de otro color. */
export class AcumuladorTono extends Acumulador {
  private readonly tonos: number[] = [];
  /** El tono de lo que sigue (rojo, verde, azul; 1 es el de la textura). */
  tono: readonly [number, number, number] = [1, 1, 1];

  /** Un cuadro; `abajo` y `arriba` lo oscurecen por su borde (1: igual). */
  override cuadro(vertices: Vector3[], normal: Vector3, uv: number[], abajo = 1, arriba = 1): void {
    super.cuadro(vertices, normal, uv);
    const alturas = vertices.map((v) => v.y);
    const [y0, y1] = [Math.min(...alturas), Math.max(...alturas)];
    // El orden puede venir invertido: miro la altura de cada vértice que quedó, no la del que di.
    const p = this.posiciones;
    for (let i = 4; i > 0; i--) {
      const y = p[p.length - i * 3 + 1];
      const k = y1 - y0 < 1e-4 ? arriba : abajo + ((arriba - abajo) * (y - y0)) / (y1 - y0);
      this.tonos.push(this.tono[0] * k, this.tono[1] * k, this.tono[2] * k);
    }
  }

  override crearGeometria(): BufferGeometry {
    const g = super.crearGeometria();
    g.setAttribute('color', new Float32BufferAttribute(this.tonos, 3));
    return g;
  }
}

/** Una malla que no se mueve: calculo su matriz una vez. */
export function fija(malla: Mesh, nombre: string): Mesh {
  malla.name = nombre;
  malla.matrixAutoUpdate = false;
  malla.updateMatrix();
  return malla;
}
