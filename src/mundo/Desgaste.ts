// Aquí armo el DESGASTE de los cuartos antiguos (M17; el 401 es la referencia): lo que los años dejan donde se
// juntan las superficies y donde hubo agua. Una sola malla, un solo material, una sola llamada de dibujo:
// - polvo y sombra en las uniones del piso y del techo con los muros, y en los rincones (también hace de oclusión
//   de contacto en las calidades sin SSAO);
// - una sombra difusa bajo cada mueble fijo (que no flote sobre el piso);
// - hollín en el techo sobre cada bombillo;
// - las marcas que pide el mapa: goteras, chorreos, humedad que sube del piso, grietas, moho, y los
//   desprendimientos (papel arrancado que deja ver el revoque y el ladrillo; pintura caída del techo).
// Todo se MULTIPLICA sobre lo ya dibujado (ver BibliotecaMateriales.suciedad): solo oscurece. Las texturas salen de
// un atlas de 4 x 3 celdas (herramientas/texturas/derivarTexturas.py, función atlas).
import { Mesh, Vector3 } from 'three';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import { Acumulador, type TramoMuro } from './ConstructorGeometria';
import type { CajaColision } from './Colisiones';
import type { CaraSuperficie, DefMarca } from './datos/TiposMapa';
import { GRADOS } from '../utilidades/Matematicas';

/** Las celdas del atlas: [fila, columna]. La fila 0 es la de arriba de la imagen. */
const CELDA = {
  borde: [0, 0],
  humedad: [0, 1],
  gotera: [0, 2],
  grieta: [0, 3],
  hollin: [1, 0],
  sombra: [1, 1],
  chorreo: [1, 2],
  moho: [1, 3],
  descascaradoPapel: [2, 0],
  descascaradoTecho: [2, 1],
  grieta2: [2, 2],
  gotera2: [2, 3],
} as const;
/** Filas del atlas. */
const FILAS = 3;
type IdCelda = keyof typeof CELDA;

/** Separación de la superficie (la capa también se corre con polygonOffset). */
const SEPARACION = 0.003;
/** Cuánto entra el polvo al piso desde el muro, y la sombra del techo desde el muro (m). */
const BORDE_PISO = 0.34;
const BORDE_TECHO = 0.42;
/** Cuánto sube la sombra por el muro desde el piso, y cuánto baja desde el techo (m). */
const BORDE_MURO_ABAJO = 0.3;
const BORDE_MURO_ARRIBA = 0.38;
/** Ancho de la sombra de un rincón, a cada lado (m). */
const RINCON = 0.32;
/** Cuánto sobresale la sombra de contacto de la huella del mueble (m). */
const MARGEN_SOMBRA = 0.14;
/** Recorte dentro de cada celda (para que el filtro no traiga la celda vecina). */
const RECORTE = 0.012;

/**
 * La coordenada de textura de un punto de una celda: `s` de izquierda a derecha y `t` de abajo arriba de la celda
 * tal como se ve la imagen (la textura se volteó al decodificar: arriba de la imagen es v = 1).
 */
function uvCelda(celda: IdCelda, s: number, t: number): [number, number] {
  const [fila, columna] = CELDA[celda];
  const ss = RECORTE + Math.min(1, Math.max(0, s)) * (1 - 2 * RECORTE);
  const tt = RECORTE + Math.min(1, Math.max(0, t)) * (1 - 2 * RECORTE);
  return [(columna + ss) / 4, 1 - (fila + 1) / FILAS + tt / FILAS];
}

/** Lo que necesito de un mueble: dónde está su huella y si se queda quieto. */
export interface HuellaMueble {
  readonly caja: CajaColision | null;
  readonly movible: boolean;
}

export interface EntradaDesgaste {
  readonly tramos: readonly TramoMuro[];
  readonly marcas: readonly DefMarca[];
  /** Los bombillos de los cuartos antiguos (posición del foco, en metros). */
  readonly bombillos: readonly Vector3[];
  readonly muebles: readonly HuellaMueble[];
}

/** La malla del desgaste, o null si no hay nada que gastar (los pisos sin cuartos antiguos). */
export function construirDesgaste(entrada: EntradaDesgaste, materiales: BibliotecaMateriales): Mesh | null {
  const H = CONFIG.alturaTecho;
  const C = CONFIG.celda;
  const acc = new Acumulador();
  const arriba = new Vector3(0, 1, 0);
  const abajo = new Vector3(0, -1, 0);

  /**
   * Un cuadro: origen `o`, ejes `a` (s de 0 a 1) y `b` (t de 0 a 1), normal `n`. Las s y t de las esquinas en la
   * celda vienen en `s0..s1`, `t0..t1`.
   */
  const cuadro = (celda: IdCelda, o: Vector3, a: Vector3, b: Vector3, n: Vector3, s0 = 0, s1 = 1, t0 = 0, t1 = 1) => {
    const p = o.clone().addScaledVector(n, SEPARACION);
    const esquinas = [p.clone(), p.clone().add(a), p.clone().add(a).add(b), p.clone().add(b)];
    acc.cuadro(esquinas, n, [...uvCelda(celda, s0, t0), ...uvCelda(celda, s1, t0), ...uvCelda(celda, s1, t1), ...uvCelda(celda, s0, t1)]);
  };

  // 1) Las uniones de cada tramo de muro: piso y muro abajo; techo y muro arriba. La s de la celda sigue la posición
  // a lo largo del muro (el ruido del atlas se repite cada celda del mapa: tramos vecinos empalman sin costura).
  for (const t of entrada.tramos) {
    const p0 = new Vector3(t.x0, 0, t.z0);
    const p1 = new Vector3(t.x1, 0, t.z1);
    const n = new Vector3(t.nx, 0, t.nz);
    const largo = p0.distanceTo(p1);
    if (largo < 0.01) continue;
    // Siempre recorro el tramo en el sentido en que crece su coordenada (así la s es la misma para el vecino).
    const enX = Math.abs(t.x1 - t.x0) > Math.abs(t.z1 - t.z0);
    const ini = (enX ? t.x0 <= t.x1 : t.z0 <= t.z1) ? p0 : p1;
    const fin = ini === p0 ? p1 : p0;
    const coord = enX ? ini.x : ini.z;
    let s0 = coord / C - Math.floor(coord / C + 1e-6);
    let s1 = s0 + largo / C;
    if (s1 > 1 + 1e-6) {
      s0 = 0;
      s1 = Math.min(1, largo / C);
    }
    const a = fin.clone().sub(ini);
    if (t.y0 === 0) {
      // En el piso: el borde de la celda (t = 0) junto al muro, y el polvo entra al cuarto.
      cuadro('borde', ini.clone().setY(0), a, n.clone().multiplyScalar(BORDE_PISO), arriba, s0, s1, 0, 1);
      // En el muro, desde el piso hacia arriba.
      cuadro('borde', ini.clone().setY(0), a, arriba.clone().multiplyScalar(BORDE_MURO_ABAJO), n, s0, s1, 0, 1);
    }
    if (t.y1 >= H - 1e-3) {
      // En el techo, desde el muro hacia el cuarto, y en el muro, desde el techo hacia abajo.
      cuadro('borde', ini.clone().setY(H), a, n.clone().multiplyScalar(BORDE_TECHO), abajo, s0, s1, 0, 1);
      cuadro('borde', ini.clone().setY(H), a, arriba.clone().multiplyScalar(-BORDE_MURO_ARRIBA), n, s0, s1, 0, 1);
    }
  }

  // 2) Los rincones: donde un tramo de altura completa toca otro que lo mira (rincón hacia adentro, no una esquina
  // que sobresale), una franja vertical a cada lado.
  const completos = entrada.tramos.filter((t) => t.y0 === 0 && t.y1 >= H - 1e-3);
  for (const t of completos) {
    for (const [ex, ez, ox, oz] of [
      [t.x0, t.z0, t.x1, t.z1],
      [t.x1, t.z1, t.x0, t.z0],
    ]) {
      const haciaAdentro = new Vector3(ox - ex, 0, oz - ez).normalize();
      const otro = completos.find(
        (u) =>
          u !== t &&
          Math.abs(u.nx * t.nx + u.nz * t.nz) < 0.5 &&
          ((Math.abs(u.x0 - ex) < 1e-3 && Math.abs(u.z0 - ez) < 1e-3) || (Math.abs(u.x1 - ex) < 1e-3 && Math.abs(u.z1 - ez) < 1e-3)) &&
          u.nx * haciaAdentro.x + u.nz * haciaAdentro.z > 0.5,
      );
      if (!otro) continue;
      const n = new Vector3(t.nx, 0, t.nz);
      // La celda va de lado: su borde (t = 0) es la línea del rincón y la s sube por el muro.
      const o = new Vector3(ex, 0, ez);
      const alto = new Vector3(0, H, 0);
      const ancho = haciaAdentro.clone().multiplyScalar(RINCON);
      // a = hacia arriba (s), b = hacia el cuarto (t).
      cuadro('borde', o, alto, ancho, n, 0, 1, 0, 1);
    }
  }

  // 3) Sombras de contacto bajo los muebles fijos.
  for (const m of entrada.muebles) {
    if (!m.caja || m.movible) continue;
    const c = m.caja;
    const o = new Vector3(c.minX - MARGEN_SOMBRA, 0.001, c.minZ - MARGEN_SOMBRA);
    const a = new Vector3(c.maxX - c.minX + 2 * MARGEN_SOMBRA, 0, 0);
    const b = new Vector3(0, 0, c.maxZ - c.minZ + 2 * MARGEN_SOMBRA);
    cuadro('sombra', o, a, b, arriba);
  }

  // 4) Hollín sobre cada bombillo (el calor ensucia el techo justo encima).
  for (const p of entrada.bombillos) {
    const o = new Vector3(p.x - 0.55, H, p.z - 0.55);
    cuadro('hollin', o, new Vector3(1.1, 0, 0), new Vector3(0, 0, 1.1), abajo);
  }

  // 5) Las marcas del mapa.
  for (const m of entrada.marcas) ponerMarca(m, cuadro);

  if (acc.indices.length === 0) return null;
  const malla = new Mesh(acc.crearGeometria(), materiales.suciedad);
  malla.name = 'desgaste';
  malla.renderOrder = 1;
  malla.castShadow = false;
  malla.receiveShadow = false;
  malla.matrixAutoUpdate = false;
  malla.updateMatrix();
  return malla;
}

type Cuadro = (celda: IdCelda, o: Vector3, a: Vector3, b: Vector3, n: Vector3, s0?: number, s1?: number, t0?: number, t1?: number) => void;

/** La normal y los ejes (derecha y arriba, vistos de frente) de una superficie. */
export function ejesCara(cara: CaraSuperficie): { n: Vector3; derecha: Vector3; arriba: Vector3 } {
  switch (cara) {
    case 'techo':
      return { n: new Vector3(0, -1, 0), derecha: new Vector3(1, 0, 0), arriba: new Vector3(0, 0, 1) };
    case 'piso':
      return { n: new Vector3(0, 1, 0), derecha: new Vector3(1, 0, 0), arriba: new Vector3(0, 0, -1) };
    default: {
      const n = cara === '+x' ? new Vector3(1, 0, 0) : cara === '-x' ? new Vector3(-1, 0, 0) : cara === '+z' ? new Vector3(0, 0, 1) : new Vector3(0, 0, -1);
      // A la derecha de quien mira el muro desde el cuarto.
      return { n, derecha: new Vector3(n.z, 0, -n.x), arriba: new Vector3(0, 1, 0) };
    }
  }
}

/** El punto (en metros) de una marca o de un detalle sobre su superficie. */
export function puntoEnCara(cara: CaraSuperficie, x: number, y: number, altura = 0): Vector3 {
  const C = CONFIG.celda;
  if (cara === 'techo') return new Vector3(x * C, CONFIG.alturaTecho, y * C);
  if (cara === 'piso') return new Vector3(x * C, 0, y * C);
  return new Vector3(x * C, altura, y * C);
}

function ponerMarca(m: DefMarca, cuadro: Cuadro): void {
  const { n, derecha, arriba } = ejesCara(m.cara);
  const giro = (m.giro ?? 0) * GRADOS;
  const d = derecha.clone().multiplyScalar(Math.cos(giro)).addScaledVector(arriba, Math.sin(giro));
  const u = arriba.clone().multiplyScalar(Math.cos(giro)).addScaledVector(derecha, -Math.sin(giro));
  const centro = puntoEnCara(m.cara, m.x, m.y, m.altura ?? 1.35);
  const a = d.multiplyScalar(m.ancho);
  const b = u.multiplyScalar(m.alto);
  const o = centro.clone().addScaledVector(a, -0.5).addScaledVector(b, -0.5);
  // Un desprendimiento muestra lo de debajo: revoque y ladrillo en un muro, yeso gris en el techo.
  let celda: IdCelda = m.tipo === 'descascarado' ? (m.cara === 'techo' ? 'descascaradoTecho' : 'descascaradoPapel') : m.tipo;
  // Que dos marcas del mismo tipo no se vean iguales (M18): según dónde está, uso el otro dibujo y lo pongo en espejo.
  // (El chorreo y la humedad tienen arriba y abajo: solo se espejan de lado.)
  const azar = Math.abs(Math.sin(m.x * 127.1 + m.y * 311.7) * 43758.5453) % 1;
  if (azar > 0.5 && (m.tipo === 'grieta' || m.tipo === 'gotera')) celda = `${m.tipo}2`;
  const [s0, s1] = azar * 4 - Math.floor(azar * 4) > 0.5 ? [1, 0] : [0, 1];
  const voltear = m.tipo !== 'chorreo' && m.tipo !== 'humedad' && azar * 8 - Math.floor(azar * 8) > 0.5;
  cuadro(celda, o, a, b, n, s0, s1, voltear ? 1 : 0, voltear ? 0 : 1);
}
