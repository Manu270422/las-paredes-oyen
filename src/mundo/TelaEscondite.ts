// Aquí está lo que se ve desde debajo de una mesa cubierta (E1): el revés de la sábana colgando por los
// cuatro lados sin llegar al piso, una abertura por donde asomo los ojos, la tabla y las patas. Y la tela que me pasa
// por la cara al entrar y al salir. Solo se dibuja mientras estoy ahí; la sábana de afuera (Sabanas.ts) no cambia.
import { BoxGeometry, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, Mesh, type MeshStandardMaterial } from 'three';
import type { BibliotecaMateriales } from '../render/Materiales';
import { Ruido2D } from '../utilidades/Ruido';
import { interpolar, limitar, suavizar } from '../utilidades/Matematicas';
import { materialSabana } from './Sabanas';

const ruido = new Ruido2D(0x192);
/** Altura de la tabla (de donde cuelga la tela). */
const TABLA = 0.71;
/** La abertura: medio ancho en el piso y hasta dónde sube. */
const ABERTURA = { medio: 0.2, alto: 0.585 } as const;
/** Lo que tarda en quedarse quieta si la tocan (segundos). */
const DURA_TOCADA = 1.3;

/** Hacia dónde da un lado de la mesa (un eje del mundo). */
export interface Lado {
  readonly nx: number;
  readonly nz: number;
}

export const LADOS: readonly Lado[] = [{ nx: 0, nz: -1 }, { nx: 0, nz: 1 }, { nx: -1, nz: 0 }, { nx: 1, nz: 0 }];

/** La misma tela por el revés: se ve por los dos lados. */
function materialReves(materiales: BibliotecaMateriales): MeshStandardMaterial {
  return materiales.conservado('sabana-reves', () => {
    const m = materialSabana(materiales).clone();
    m.side = DoubleSide;
    return m;
  });
}

/** Cuánto sube el ruedo en este punto: unos centímetros en todas partes, y la abertura en medio del lado por el que miro. */
function ruedo(s: number, abierto: boolean, semilla: number): number {
  const base = 0.035 + ruido.fractal(s * 2.6 + semilla, 11, 2, 256) * 0.07;
  if (!abierto) return base;
  // Corrida un poco y desigual: la sostengo con una mano, no es una ventana.
  const d = Math.abs(s - 0.03 + (ruido.valor(s * 6, 4) - 0.5) * 0.03) / ABERTURA.medio;
  if (d >= 1.25) return base;
  return Math.max(base, ABERTURA.alto * (1 - Math.pow(d / 1.25, 2.4)));
}

/**
 * Cuánto sobresale la tela del borde de la tabla: `t` va de 0 (la tabla) a 1 (el ruedo). Los pliegues, más hondos abajo;
 * junto a la abertura la tela se recoge.
 */
function vuelo(s: number, t: number, abierto: boolean, lado: number): number {
  const cerca = abierto ? recogida(s) : 0;
  return 0.012 + 0.05 * t + Math.sin(faseDePliegue(s, abierto, lado)) * (0.006 + 0.02 * t + 0.014 * cerca * t);
}

const recogida = (s: number): number => Math.exp(-Math.pow((Math.abs(s) - ABERTURA.medio) / 0.09, 2));
const faseDePliegue = (s: number, abierto: boolean, lado: number): number => s * (abierto ? 34 : 27) + ruido.valor(s * 5 + lado * 9, 2) * 5;
/** En las esquinas, las dos caídas se juntan: la de lado sigue a la que sale. Cuánto se estira a lo largo. */
const estira = (t: number, medio: number): number => 1 + (0.07 * t) / medio;

/** Las cuatro caídas por dentro, con la abertura en el lado `mira`. `a` y `b`: medias medidas de la tabla. */
function caidas(a: number, b: number, mira: Lado): BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const color: number[] = [];
  const indices: number[] = [];
  const tono = new Color();
  const FILAS = 9;
  LADOS.forEach((lado, i) => {
    const medio = lado.nx ? b : a;
    const lejos = lado.nx ? a : b;
    const columnas = Math.round((medio * 2) / 0.022);
    const inicio = pos.length / 3;
    const abierto = lado === mira;
    for (let c = 0; c <= columnas; c++) {
      const s = (c / columnas) * 2 * medio - medio;
      const abajo = ruedo(s, abierto, i * 7.3);
      const cerca = abierto ? recogida(s) : 0;
      const fase = faseDePliegue(s, abierto, i);
      for (let f = 0; f <= FILAS; f++) {
        const t = f / FILAS;
        const y = TABLA + (abajo - TABLA) * t;
        const sale = lejos + vuelo(s, t, abierto, i);
        const largo = s * estira(t, medio);
        pos.push(lado.nx ? lado.nx * sale : largo, y, lado.nx ? largo : lado.nz * sale);
        uv.push((s + i * 0.7) / 1.5, y / 1.5);
        // Adentro no hay luz: solo la que se cuela por el ruedo y por la abertura, y un poco a través de la tela.
        const baja = suavizar(limitar((t - 0.45) / 0.55, 0, 1));
        const nube = ruido.fractal(s * 3 + i * 5, y * 3, 3, 256);
        const luz = (0.2 + 0.28 * baja + 0.16 * cerca * t) * (0.75 + 0.5 * nube) * (1 - 0.45 * Math.max(0, -Math.sin(fase)) * t);
        tono.setRGB(luz, luz * 0.95, luz * 0.86);
        color.push(tono.r, tono.g, tono.b);
      }
    }
    for (let c = 0; c < columnas; c++)
      for (let f = 0; f < FILAS; f++) {
        const p = inicio + c * (FILAS + 1) + f;
        const q = p + FILAS + 1;
        indices.push(p, q, p + 1, q, q + 1, p + 1);
      }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new Float32BufferAttribute(color, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

/** Una caja pintada de un solo tono (el material usa el color de cada vértice). */
function madera(ancho: number, alto: number, fondo: number, x: number, y: number, z: number, material: MeshStandardMaterial): Mesh {
  const m = new Mesh(new BoxGeometry(ancho, alto, fondo), material);
  m.position.set(x, y, z);
  return m;
}

export class TelaEscondite {
  /** Por dentro de la mesa, centrado en ella. */
  readonly interior = new Group();
  /** Lo que me pasa por la cara: cuelga de la cámara. */
  readonly roce: Mesh;
  private readonly caidasPorLado = new Map<Lado, Mesh>();
  /** Cuánto le queda de moverse porque la tocaron (1 a 0). */
  private tocada = 0;

  constructor(
    readonly a: number,
    readonly b: number,
    materiales: BibliotecaMateriales,
  ) {
    const reves = materialReves(materiales);
    // La tabla y las patas, en sombra: la misma madera del edificio, más oscura.
    const tabla = materiales.conservado('madera-debajo', () => {
      const m = materiales.obtener('madera').clone();
      m.color.multiplyScalar(0.3);
      return m;
    });
    this.interior.add(madera(a * 2, 0.03, b * 2, 0, TABLA + 0.02, 0, tabla));
    for (const lado of [-1, 1]) {
      this.interior.add(madera(a * 2 - 0.1, 0.06, 0.02, 0, TABLA - 0.03, lado * (b - 0.05), tabla), madera(0.02, 0.06, b * 2 - 0.1, lado * (a - 0.05), TABLA - 0.03, 0, tabla));
      for (const z of [-1, 1]) this.interior.add(madera(0.05, TABLA, 0.05, lado * (a - 0.06), TABLA / 2, z * (b - 0.06), tabla));
    }
    for (const lado of LADOS) {
      const malla = new Mesh(caidas(a, b, lado), reves);
      malla.visible = false;
      malla.castShadow = true;
      this.caidasPorLado.set(lado, malla);
      this.interior.add(malla);
    }
    this.interior.visible = false;
    this.roce = new Mesh(TelaEscondite.pano(), reves);
    this.roce.visible = false;
    this.roce.frustumCulled = false;
    this.roce.renderOrder = 5;
  }

  /** Un paño más grande que la vista, con arrugas y el borde de abajo desparejo. */
  private static pano(): BufferGeometry {
    const pos: number[] = [];
    const uv: number[] = [];
    const color: number[] = [];
    const indices: number[] = [];
    const N = 28;
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const x = (i / N - 0.5) * 0.8;
        const borde = j === 0 ? ruido.valor(i * 0.5, 7) * 0.03 : 0;
        const y = (j / N - 0.5) * 0.44 + borde;
        pos.push(x, y, Math.sin(x * 38 + ruido.valor(x * 9, y * 9) * 5) * 0.006);
        uv.push(x * 1.6, y * 1.6);
        const l = 0.55 + 0.35 * ruido.fractal(x * 9 + 3, y * 9, 3, 256) + 0.14 * Math.sin(x * 38);
        color.push(l, l * 0.95, l * 0.86);
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const p = j * (N + 1) + i;
        indices.push(p, p + 1, p + N + 1, p + 1, p + N + 2, p + N + 1);
      }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new Float32BufferAttribute(color, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }

  /** Muestro el interior con la abertura hacia ese lado (null: nada, estoy afuera). */
  mostrar(mira: Lado | null): void {
    this.tocada = 0;
    this.interior.visible = mira !== null;
    for (const [lado, malla] of this.caidasPorLado) {
      malla.visible = lado === mira;
      malla.rotation.set(0, 0, 0);
      malla.scale.setScalar(1);
    }
  }

  /**
   * ¿Se ve por la abertura algo de lo que hay de pie en (x, z), del piso a la altura `y`? Todo en el mundo; `centro`: la
   * mesa. Sigo la línea de mis ojos hasta el plano de la tela y miro si pasa por el hueco, con un poco de margen: ante
   * la duda, se ve (lo que cambia a mis espaldas no debe cambiar delante de mí). Para saber si de verdad veo algo, `pasa`.
   */
  dejaVer(mira: Lado, centro: { x: number; z: number }, ojos: { x: number; y: number; z: number }, x: number, y: number, z: number): boolean {
    const plano = (mira.nx ? this.a : this.b) + 0.03;
    const avance = (px: number, pz: number) => (px - centro.x) * mira.nx + (pz - centro.z) * mira.nz;
    const deLado = (px: number, pz: number) => (mira.nx ? pz - centro.z : px - centro.x);
    const desde = avance(ojos.x, ojos.z);
    const hasta = avance(x, z);
    // Debajo de la mesa, conmigo.
    if (hasta <= plano && Math.abs(deLado(x, z)) < (mira.nx ? this.b : this.a) && hasta > -plano) return true;
    if (hasta <= plano) return false;
    const t = (plano - desde) / (hasta - desde);
    const s = interpolar(deLado(ojos.x, ojos.z), deLado(x, z), t);
    const alto = interpolar(ojos.y, Math.min(y, 0.3), t);
    return Math.abs(s - 0.03) < ABERTURA.medio * 1.25 + 0.04 && alto < ABERTURA.alto + 0.03;
  }

  /**
   * ¿La línea de mis ojos a ese punto exacto pasa por debajo de la tela, tal como está dibujada? Sin margen (CX-22):
   * sigo la línea hasta la caída que cruza (cualquiera de las cuatro) y miro si ahí ya no hay tela.
   */
  pasa(mira: Lado, centro: { x: number; z: number }, ojos: { x: number; y: number; z: number }, x: number, y: number, z: number): boolean {
    const o = { x: ojos.x - centro.x, z: ojos.z - centro.z };
    const d = { x: x - ojos.x, y: y - ojos.y, z: z - ojos.z };
    // Por cuál de las cuatro sale: la primera que alcanza.
    let cruce = Infinity;
    let cual = -1;
    LADOS.forEach((l, i) => {
      const sale = d.x * l.nx + d.z * l.nz;
      if (sale <= 1e-6) return;
      const k = ((l.nx ? this.a : this.b) + 0.04 - (o.x * l.nx + o.z * l.nz)) / sale;
      if (k < cruce) {
        cruce = k;
        cual = i;
      }
    });
    // No llega a la tela: está aquí debajo, conmigo.
    if (cual < 0 || cruce >= 1) return true;
    const lado = LADOS[cual];
    const abierto = lado === mira;
    const [medio, lejos] = lado.nx ? [this.b, this.a] : [this.a, this.b];
    const avanza = d.x * lado.nx + d.z * lado.nz;
    // La tela no es plana: la busco acercándome (con tres vueltas sobra; los pliegues miden menos de 4 cm).
    let abajo = 0;
    let alto = 0;
    for (let i = 0; i < 4; i++) {
      alto = ojos.y + d.y * cruce;
      const largo = lado.nx ? o.z + d.z * cruce : o.x + d.x * cruce;
      let t = limitar((TABLA - alto) / (TABLA - Math.max(0.035, abajo)), 0, 1);
      const s = limitar(largo / estira(t, medio), -medio, medio);
      abajo = ruedo(s, abierto, cual * 7.3);
      t = limitar((TABLA - alto) / (TABLA - abajo), 0, 1);
      cruce = (lejos + vuelo(s, t, abierto, cual) - (o.x * lado.nx + o.z * lado.nz)) / avanza;
    }
    return alto < abajo;
  }

  /** Una mano la recorre por fuera: se mete un poco hacia mí y ondea hasta quedarse quieta. */
  empujar(): void {
    this.tocada = 1;
  }

  vivir(dt: number): void {
    if (this.tocada <= 0) return;
    this.tocada = Math.max(0, this.tocada - dt / DURA_TOCADA);
    const { tocada } = this;
    const onda = Math.sin(tocada * 17) * tocada * tocada;
    for (const malla of this.caidasPorLado.values()) {
      malla.rotation.set(onda * 0.03, 0, onda * 0.035);
      malla.scale.set(1 - tocada * 0.05, 1, 1 - tocada * 0.05);
    }
  }

  /** La arrancaron: queda la mesa, sin tela. */
  arrancar(): void {
    for (const malla of this.caidasPorLado.values()) malla.visible = false;
  }

  /**
   * El paño frente a mis ojos. `t` de 0 a 1: cae desde arriba (hasta 0.4), me tapa (hasta 0.6) y sube. Entre 0.4 y 0.6
   * no se ve nada más: ahí cambio la vista de afuera por la de adentro.
   */
  rozar(t: number): void {
    this.roce.visible = t > 0 && t < 1;
    const y = t < 0.4 ? 0.36 * (1 - suavizar(t / 0.4)) : t > 0.6 ? 0.36 * suavizar((t - 0.6) / 0.4) : 0;
    this.roce.position.set(0, y, -0.1);
    this.roce.rotation.x = y * 0.9;
  }
}
