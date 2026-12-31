// Aquí cuelgo las sábanas que tapan los muebles (M19). Antes cada una era una caja abombada con ruido: se leía como un
// bulto, no como tela. Ahora la tela cae sobre el mueble que hay debajo: arriba sigue sus partes altas (el espaldar y
// los brazos del sofá, el asiento, la caja del televisor) tensa entre una y otra; en el borde dobla y cuelga hasta el
// piso, con pliegues que nacen arriba casi lisos y se abren al bajar, más hondos en las esquinas, donde sobra tela.
// Lo viejo (polvo arriba, humedad con su cerco, el ruedo sucio, la sombra dentro del pliegue) va en el color de cada
// vértice: ni una textura más, y todas las sábanas del juego comparten un solo material.
// La huella en el piso es EXACTAMENTE la de antes (HUELLAS): de ella salen las colisiones, y ninguna ruta cambia.
import { BufferGeometry, Color, Float32BufferAttribute, type MeshStandardMaterial } from 'three';
import type { BibliotecaMateriales } from '../render/Materiales';
import { Ruido2D } from '../utilidades/Ruido';
import { interpolar, limitar, suavizar } from '../utilidades/Matematicas';

const ruido = new Ruido2D(727);
/** Metros de tela por repetición de la textura. */
const REPITE = 1.5;

/** Una parte alta de lo que hay debajo: centro (x, z), medias medidas y altura. */
interface Bulto {
  readonly x: number;
  readonly z: number;
  readonly a: number;
  readonly b: number;
  readonly alto: number;
}

interface FormaCubierta {
  /** Medio ancho y medio fondo de donde la tela dobla y empieza a colgar. */
  readonly a: number;
  readonly b: number;
  readonly bultos: readonly Bulto[];
  /** Cuánto baja la tela por cada metro que se aleja de un bulto (más = más floja). */
  readonly caida: number;
}

const b = (x: number, z: number, a: number, bb: number, alto: number): Bulto => ({ x, z, a, b: bb, alto });

/** Lo que hay debajo de cada sábana. El espaldar y la cabecera quedan hacia -z, como en los muebles sin tapar. */
const FORMAS = {
  sofa: { a: 0.99, b: 0.44, caida: 1.5, bultos: [b(0, -0.31, 0.9, 0.1, 0.845), b(-0.88, 0.02, 0.08, 0.36, 0.6), b(0.88, 0.02, 0.08, 0.36, 0.6), b(0, 0.08, 0.85, 0.32, 0.43)] },
  sillon: { a: 0.47, b: 0.44, caida: 1.7, bultos: [b(0, -0.31, 0.36, 0.09, 0.895), b(-0.38, 0.02, 0.06, 0.36, 0.61), b(0.38, 0.02, 0.06, 0.36, 0.61), b(0, 0.08, 0.36, 0.32, 0.44)] },
  mesa: { a: 0.62, b: 0.42, caida: 1.2, bultos: [b(0, 0, 0.6, 0.4, 0.775)] },
  silla: { a: 0.25, b: 0.25, caida: 1.9, bultos: [b(0, -0.2, 0.2, 0.015, 0.945), b(0, 0.02, 0.21, 0.2, 0.48)] },
  // La almohada se marca en la cabecera.
  cama: { a: 0.54, b: 1.02, caida: 1.1, bultos: [b(0, 0, 0.5, 0.98, 0.5), b(0.02, -0.7, 0.3, 0.16, 0.595)] },
  armario: { a: 0.52, b: 0.29, caida: 1.2, bultos: [b(0, 0, 0.5, 0.27, 1.995)] },
  televisor: { a: 0.42, b: 0.27, caida: 2.2, bultos: [b(0, 0.02, 0.27, 0.13, 0.99), b(0, -0.12, 0.2, 0.08, 0.93), b(0, 0, 0.4, 0.24, 0.47)] },
} satisfies Record<string, FormaCubierta>;

export type TipoCubierto = keyof typeof FORMAS | 'figura';

/** minX, maxX, minZ, maxZ de la tela de antes de M19, medidas en el juego: la colisión sale de aquí. */
const HUELLAS: Record<TipoCubierto, readonly [number, number, number, number]> = {
  sofa: [-1.18111, 1.17891, -0.60904, 0.62342],
  sillon: [-0.61505, 0.66671, -0.61995, 0.62664],
  mesa: [-0.77988, 0.82048, -0.59067, 0.59933],
  silla: [-0.41685, 0.41577, -0.42268, 0.40744],
  cama: [-0.6944, 0.74623, -1.19765, 1.22006],
  armario: [-0.66756, 0.7207, -0.47336, 0.46047],
  televisor: [-0.5641, 0.6102, -0.44811, 0.43108],
  figura: [-0.49987, 0.54823, -0.38101, 0.36422],
};

export function esTipoCubierto(tipo: string): tipo is TipoCubierto {
  return tipo in HUELLAS;
}

/** La tela de todas las sábanas: la de siempre, con lo viejo por vértice. */
export function materialSabana(materiales: BibliotecaMateriales): MeshStandardMaterial {
  return materiales.conservado('sabana', () => {
    const m = (materiales.obtener('tela') as MeshStandardMaterial).clone();
    m.vertexColors = true;
    return m;
  });
}

/** Acumulo los vértices de la tela: posición, textura y qué tan percudida está. */
class Tela {
  readonly pos: number[] = [];
  readonly uv: number[] = [];
  readonly color: number[] = [];
  readonly indices: number[] = [];
  private readonly tono = new Color();

  constructor(private readonly semilla: number) {}

  /**
   * @param u @param v el punto en la tela extendida (metros)
   * @param hondo 0 en la cresta de un pliegue, 1 en el fondo
   * @param cae 0 en el borde de arriba, 1 en el piso; negativo sobre el mueble (ahí se posa el polvo)
   */
  punto(x: number, y: number, z: number, u: number, v: number, hondo: number, cae: number): number {
    const { semilla: s, tono } = this;
    const nube = ruido.fractal(u * 1.7 + s * 3.1, v * 1.7 + s * 7.7, 3, 256);
    // Tela percudida: ni blanca ni pareja.
    tono.setRGB(0.66 + nube * 0.3, 0.63 + nube * 0.28, 0.56 + nube * 0.27);
    // Goteras viejas: adentro amarillento, y el cerco oscuro donde el agua se detuvo.
    const agua = ruido.fractal(u * 1.1 + s * 5.3 + 40, v * 1.1 + s * 2.9, 2, 256);
    const adentro = suavizar((agua - 0.6) / 0.05);
    const cerco = 1 - Math.min(1, Math.abs(agua - 0.61) / 0.022);
    tono.r *= 1 - adentro * 0.1 - Math.max(0, cerco) * 0.34;
    tono.g *= 1 - adentro * 0.18 - Math.max(0, cerco) * 0.44;
    tono.b *= 1 - adentro * 0.36 - Math.max(0, cerco) * 0.56;
    if (cae < 0) {
      // El polvo de años: gris, y apaga la mancha.
      const polvo = 0.35 + nube * 0.3;
      tono.r = interpolar(tono.r, 0.58, polvo);
      tono.g = interpolar(tono.g, 0.57, polvo);
      tono.b = interpolar(tono.b, 0.54, polvo);
    } else {
      // El ruedo arrastró el piso, y la mugre sube a trechos.
      const sube = 0.1 + ruido.valor(u * 3.3 + s, v * 3.3 + 90) * 0.28;
      const mugre = suavizar((cae - (1 - sube)) / sube) * 0.62;
      tono.r *= 1 - mugre * 0.82;
      tono.g *= 1 - mugre * 0.88;
      tono.b *= 1 - mugre * 0.94;
    }
    const sombra = 1 - hondo * 0.5;
    this.color.push(tono.r * sombra, tono.g * sombra, tono.b * sombra);
    this.pos.push(x, y, z);
    this.uv.push(u / REPITE + s * 0.37, v / REPITE + s * 0.61);
    return this.pos.length / 3 - 1;
  }

  cuadro(a: number, b1: number, c: number, d: number): void {
    this.indices.push(a, b1, c, a, c, d);
  }

  /** Encajo la tela en su huella exacta y calculo sus normales. */
  cerrar([minX, maxX, minZ, maxZ]: readonly [number, number, number, number]): BufferGeometry {
    const { pos } = this;
    for (const [eje, de, a] of [[0, minX, maxX], [2, minZ, maxZ]] as const) {
      let menor = Infinity;
      let mayor = -Infinity;
      for (let i = eje; i < pos.length; i += 3) {
        menor = Math.min(menor, pos[i]);
        mayor = Math.max(mayor, pos[i]);
      }
      const escala = (a - de) / (mayor - menor);
      for (let i = eje; i < pos.length; i += 3) pos[i] = de + (pos[i] - menor) * escala;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new Float32BufferAttribute(this.color, 3));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    return g;
  }
}

/**
 * Los pliegues a lo largo del ruedo: crestas redondas con separación y hondura desiguales (nadie acomodó esta tela).
 * Devuelve, para cada punto del contorno, cuánto sale la tela (0 en el fondo, 1 en la cresta) y cuánto se marca ahí.
 */
function pliegues(contorno: readonly number[], semilla: number): { sale: number[]; fuerza: number[] } {
  const largo = contorno[contorno.length - 1];
  const vueltas = Math.max(5, Math.round(largo / 0.24));
  const sale: number[] = [];
  const fuerza: number[] = [];
  for (let i = 0; i < contorno.length - 1; i++) {
    const s = contorno[i] / largo;
    const fase = s * vueltas + (ruido.valor(s * vueltas * 0.5 + semilla * 9, 3, 256) - 0.5) * 1.3 * suavizar(Math.min(s, 1 - s) * 12);
    const onda = 0.5 + 0.5 * Math.cos(fase * Math.PI * 2);
    sale.push(Math.pow(onda, 0.75));
    fuerza.push(0.35 + 0.9 * ruido.valor(Math.round(fase) % vueltas + semilla * 13, 17));
  }
  return { sale, fuerza };
}

/** La altura de la tela sobre el mueble: tensa desde cada bulto, y donde dos se juntan, sin arista. */
function alturaTela(forma: FormaCubierta, x: number, z: number, semilla: number): number {
  let y = 0;
  const K = 16;
  let suma = 0;
  for (const p of forma.bultos) {
    const dx = Math.max(0, Math.abs(x - p.x) - p.a);
    const dz = Math.max(0, Math.abs(z - p.z) - p.b);
    suma += Math.exp(K * (p.alto - Math.hypot(dx, dz) * forma.caida));
  }
  y = Math.log(suma) / K;
  // Lo suelto se hunde y se arruga; lo que apoya, casi nada.
  const tope = Math.max(...forma.bultos.map((p) => p.alto));
  const suelto = 0.4 + limitar((tope - y) / 0.3, 0, 1);
  y -= (ruido.fractal(x * 3.2 + semilla * 5, z * 3.2 + 60, 2, 256) - 0.35) * 0.035 * suelto;
  y -= Math.pow(1 - Math.abs(2 * ruido.valor(x * 2.3 + z * 4.1 + semilla * 3, x * 1.2 - z * 0.8 + 30) - 1), 5) * 0.014 * suelto;
  return Math.min(tope, y);
}

function cubrir(forma: FormaCubierta, huella: readonly [number, number, number, number], semilla: number, detalle: number): BufferGeometry {
  const tela = new Tela(semilla);
  const paso = 0.05 / detalle;
  const nx = Math.max(8, Math.round((forma.a * 2) / paso));
  const nz = Math.max(8, Math.round((forma.b * 2) / paso));
  const filas = Math.round(9 * Math.sqrt(detalle));
  const radio = Math.min(0.09, forma.a * 0.3, forma.b * 0.3);
  // 1. Lo de arriba: una cuadrícula con las esquinas redondeadas.
  const punto = (i: number, j: number): [number, number] => {
    let x = (i / nx) * 2 * forma.a - forma.a;
    let z = (j / nz) * 2 * forma.b - forma.b;
    const dx = Math.abs(x) - (forma.a - radio);
    const dz = Math.abs(z) - (forma.b - radio);
    if (dx > 0 && dz > 0) {
      const k = Math.max(dx, dz) / Math.hypot(dx, dz);
      x = Math.sign(x) * (forma.a - radio + dx * k);
      z = Math.sign(z) * (forma.b - radio + dz * k);
    }
    return [x, z];
  };
  const arriba: number[] = [];
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const [x, z] = punto(i, j);
      const y = alturaTela(forma, x, z, semilla);
      // Un rincón (el asiento contra el espaldar) guarda sombra: ahí la altura es menor que la de sus vecinos.
      const vecinos = (alturaTela(forma, x + 0.12, z, semilla) + alturaTela(forma, x - 0.12, z, semilla) + alturaTela(forma, x, z + 0.12, semilla) + alturaTela(forma, x, z - 0.12, semilla)) / 4;
      arriba.push(tela.punto(x, y, z, x, z, limitar((vecinos - y) * 6, 0, 0.8), -1));
    }
  }
  const en = (i: number, j: number) => arriba[j * (nx + 1) + i];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) tela.cuadro(en(i, j), en(i, j + 1), en(i + 1, j + 1), en(i + 1, j));

  // 2. El contorno, en orden, visto desde arriba: +z, +x, -z, -x (la cara de afuera queda hacia afuera).
  const orilla: number[] = [];
  for (let i = 0; i < nx; i++) orilla.push(en(i, nz));
  for (let j = nz; j > 0; j--) orilla.push(en(nx, j));
  for (let i = nx; i > 0; i--) orilla.push(en(i, 0));
  for (let j = 0; j < nz; j++) orilla.push(en(0, j));
  const n = orilla.length;
  const P = (k: number): [number, number, number] => {
    const v = orilla[((k % n) + n) % n] * 3;
    return [tela.pos[v], tela.pos[v + 1], tela.pos[v + 2]];
  };
  const recorrido = [0];
  for (let k = 0; k < n; k++) {
    const [x0, , z0] = P(k);
    const [x1, , z1] = P(k + 1);
    recorrido.push(recorrido[k] + Math.hypot(x1 - x0, z1 - z0));
  }
  const { sale, fuerza } = pliegues(recorrido, semilla);

  // 3. Lo que cuelga: cada columna baja de la orilla al piso.
  let anterior = orilla;
  for (let f = 1; f <= filas; f++) {
    const t = f / filas;
    const fila: number[] = [];
    for (let k = 0; k < n; k++) {
      const [x, alto, z] = P(k);
      // Hacia afuera: la perpendicular al contorno, promediada (en la esquina gira en abanico).
      const [xa, , za] = P(k - 2);
      const [xd, , zd] = P(k + 2);
      const l = Math.hypot(xd - xa, zd - za) || 1;
      const fx = -(zd - za) / l;
      const fz = (xd - xa) / l;
      const esquina = Math.min(1, Math.max(0, Math.abs(x) - (forma.a - 0.16)) / 0.16) * Math.min(1, Math.max(0, Math.abs(z) - (forma.b - 0.16)) / 0.16);
      // El pliegue nace cerca del borde y crece; el largo de la tela que cuelga también cuenta (una falda corta se abre menos).
      const abre = suavizar(Math.min(1, t * 1.15)) * (0.045 + 0.05 * Math.min(1, alto / 0.8)) * (1 + esquina * 0.9);
      const hondo = (1 - sale[k]) * Math.min(1, t * 1.6);
      let fuera = 0.012 * Math.min(1, t * 6) + t * 0.03 + abre * fuerza[k] * sale[k];
      let y = alto * (1 - t);
      // Lo último se dobla y se arrastra por el piso.
      if (f === filas) {
        fuera += 0.012 + 0.03 * ruido.valor(k * 0.21 + semilla * 4, 8);
        y = 0.004;
      }
      const baja = alto * t;
      fila.push(tela.punto(x + fx * fuera, y, z + fz * fuera, x + fx * baja, z + fz * baja, limitar(hondo * fuerza[k], 0, 1), t));
    }
    for (let k = 0; k < n; k++) {
      const s = (k + 1) % n;
      tela.cuadro(anterior[k], fila[k], fila[s], anterior[s]);
    }
    anterior = fila;
  }
  return tela.cerrar(huella);
}

/**
 * Una sábana sobre alguien de pie: la cabeza apenas inclinada, los hombros que la sostienen y la tela colgando de
 * ellos en pliegues largos. De lejos es un perchero; de cerca, no.
 */
function cubrirFigura(huella: readonly [number, number, number, number], semilla: number, detalle: number): BufferGeometry {
  const tela = new Tela(semilla);
  const lados = Math.round(72 * detalle);
  // [altura, medio ancho, medio fondo, cuánto se adelanta]: de la coronilla al piso.
  const cortes: readonly (readonly [number, number, number, number])[] = [
    [1.815, 0.035, 0.04, 0.045], [1.8, 0.07, 0.08, 0.045], [1.755, 0.1, 0.118, 0.045], [1.68, 0.112, 0.13, 0.043], [1.6, 0.112, 0.125, 0.038],
    [1.54, 0.125, 0.122, 0.028], [1.49, 0.17, 0.128, 0.014], [1.45, 0.225, 0.138, 0.004], [1.4, 0.258, 0.148, 0], [1.31, 0.272, 0.156, 0],
    [1.15, 0.28, 0.166, 0], [0.95, 0.288, 0.178, 0], [0.72, 0.298, 0.194, 0], [0.48, 0.31, 0.212, 0], [0.25, 0.324, 0.23, 0], [0.08, 0.338, 0.246, 0], [0.004, 0.375, 0.28, 0],
  ];
  const contorno = Array.from({ length: lados + 1 }, (_, k) => (k / lados) * 2.6);
  const { sale, fuerza } = pliegues(contorno, semilla);
  const cima = tela.punto(0, 1.82, 0.045, 0, 0, 0, -1);
  let anterior: number[] = [];
  let bajado = 0;
  cortes.forEach(([y, a, c, adelante], f) => {
    if (f > 0) bajado += Math.hypot(cortes[f - 1][0] - y, cortes[f - 1][1] - a);
    const t = limitar((1.5 - y) / 1.5, 0, 1);
    const fila: number[] = [];
    for (let k = 0; k < lados; k++) {
      const ang = (k / lados) * Math.PI * 2;
      const cos = Math.cos(ang);
      const sen = Math.sin(ang);
      const cuelga = suavizar(t * 1.6) * 0.085 + suavizar((1.62 - y) / 0.15) * 0.012;
      const pliegue = cuelga * fuerza[k] * (sale[k] - 0.35);
      const x = cos * (a + pliegue);
      const z = sen * (c + pliegue) + adelante;
      fila.push(tela.punto(x, y, z, cos * bajado, sen * bajado, limitar((1 - sale[k]) * suavizar(t * 2.5) * fuerza[k], 0, 1), y > 1.42 ? -1 : t));
    }
    for (let k = 0; k < lados; k++) {
      const s = (k + 1) % lados;
      if (f === 0) tela.indices.push(cima, fila[s], fila[k]);
      else tela.cuadro(anterior[s], fila[s], fila[k], anterior[k]);
    }
    anterior = fila;
  });
  return tela.cerrar(huella);
}

/** Las ya calculadas: la misma sábana sale siempre igual, y calcularla al volver a un piso alargaba el cambio (M20). */
const sabanas = new Map<string, BufferGeometry>();

/**
 * La sábana de un mueble. `semilla` cambia los pliegues y las manchas de una a otra (nunca la huella). Se comparte: el
 * nivel la libera de la GPU al destruirse, y si vuelve a armarse, three la sube otra vez.
 * @param detalle 1 en Media y más; en Baja, menos vértices.
 */
export function crearSabana(tipo: TipoCubierto, semilla: number, detalle: number): BufferGeometry {
  const clave = `${tipo}:${semilla}:${detalle}`;
  let sabana = sabanas.get(clave);
  if (!sabana) {
    const huella = HUELLAS[tipo];
    sabana = tipo === 'figura' ? cubrirFigura(huella, semilla, detalle) : cubrir(FORMAS[tipo], huella, semilla, detalle);
    sabanas.set(clave, sabana);
  }
  return sabana;
}
