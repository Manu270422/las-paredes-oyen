// Aquí convierto la rejilla de texto en geometría 3D real.
// Solo genero las caras visibles (piso, techo y muros que dan a un espacio),
// agrupadas por material: pocas llamadas de dibujo = buen rendimiento en móvil.
//
// Detalle de calidad: las puertas no son un hueco de 1.3 m. Creo un vano
// de 0.95 x 2.1 m con dintel y jambas, como una puerta de verdad en un muro grueso.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh, Vector3 } from 'three';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { BibliotecaMateriales, IdMaterial } from '../render/Materiales';
import type { Rejilla } from './Rejilla';
import type { AcabadoPared, AcabadoPiso, DefHabitacion } from './datos/TiposMapa';
import type { CajaColision } from './Colisiones';

const MATERIAL_PARED: Record<AcabadoPared, IdMaterial> = {
  pintura: 'paredPintura',
  papel: 'paredPapel',
  azulejo: 'paredAzulejo',
  concreto: 'paredConcreto',
  acolchado: 'paredAcolchada',
};

const MATERIAL_PISO: Record<AcabadoPiso, IdMaterial> = {
  granito: 'pisoGranito',
  parque: 'pisoParque',
  azulejo: 'pisoAzulejo',
  concreto: 'pisoConcreto',
};

/** Los cuartos `antiguo` (M17): los acabados con texturas reales; lo que no tiene versión vieja queda igual. */
const MATERIAL_PARED_ANTIGUO: Partial<Record<AcabadoPared, IdMaterial>> = {
  papel: 'paredPapelViejo',
  azulejo: 'paredAzulejoRoto',
  // Detrás de los colchones (M27, Colchones.ts) sigue el papel que había.
  acolchado: 'paredPapelViejo',
};
const MATERIAL_PISO_ANTIGUO: Partial<Record<AcabadoPiso, IdMaterial>> = { granito: 'pisoBaldosa', azulejo: 'paredAzulejoRoto' };
/** Los de un cuarto `antiguo` con `tono` (M19, M24). Solo cambia cómo se ve: suenan igual. */
const MATERIAL_PARED_TONO: Record<NonNullable<DefHabitacion['tono']>, Partial<Record<AcabadoPared, IdMaterial>>> = {
  frio: { papel: 'paredPapelFrio', pintura: 'paredPinturaVieja' },
  humo: { papel: 'paredPapelHumo', pintura: 'paredPinturaVieja' },
  menta: { papel: 'paredPapelMenta', pintura: 'paredPinturaVieja' },
  rosa: { papel: 'paredPapelRosa', pintura: 'paredPapelRosa' },
  salvia: { papel: 'paredPapelSalvia', pintura: 'paredPinturaVieja' },
  ocre: { papel: 'paredPapelTabaco', pintura: 'paredPinturaOcre' },
};
const MATERIAL_PISO_TONO: Record<NonNullable<DefHabitacion['tono']>, Partial<Record<AcabadoPiso, IdMaterial>>> = {
  frio: { parque: 'pisoParqueViejo' },
  humo: { parque: 'pisoParqueViejo' },
  menta: { parque: 'pisoParqueViejo', azulejo: 'pisoBaldosa' },
  rosa: { parque: 'pisoParqueViejo', azulejo: 'pisoBaldosa' },
  salvia: { parque: 'pisoParqueViejo' },
  ocre: { parque: 'pisoParqueViejo' },
};

/**
 * Un tramo de muro de un cuarto `antiguo`, tal como lo levanté (en metros): de ahí salen las tiras de desgaste de los
 * bordes y los rincones (ver Desgaste.ts). `nx`, `nz`: hacia dónde mira (hacia el cuarto).
 */
export interface TramoMuro {
  readonly x0: number;
  readonly z0: number;
  readonly x1: number;
  readonly z1: number;
  readonly y0: number;
  readonly y1: number;
  readonly nx: number;
  readonly nz: number;
}

/** Un número entre 0 y 1 fijo para cada plano de muro: corre la textura para que dos paredes no muestren lo mismo. */
function azarDelPlano(plano: number, nx: number, nz: number, semilla: number): number {
  const v = Math.sin(plano * 12.9898 + nx * 78.233 + nz * 37.719 + semilla * 4.1414) * 43758.5453;
  return v - Math.floor(v);
}

/** Acumulo vértices de un material antes de crear su malla. (También lo usa lo de afuera: ModeloExterior.) */
export class Acumulador {
  readonly posiciones: number[] = [];
  readonly normales: number[] = [];
  readonly uvs: number[] = [];
  readonly indices: number[] = [];

  /**
   * Agrego un cuadrilátero. Si el orden de los vértices no coincide con la normal
   * deseada, lo invierto: así nunca me preocupo por el sentido del giro.
   */
  cuadro(vertices: Vector3[], normal: Vector3, uv: number[]): void {
    const [a, b, c] = vertices;
    const cruz = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a));
    let orden = [0, 1, 2, 3];
    if (cruz.dot(normal) < 0) orden = [0, 3, 2, 1];
    const base = this.posiciones.length / 3;
    for (const i of orden) {
      const v = vertices[i];
      this.posiciones.push(v.x, v.y, v.z);
      this.normales.push(normal.x, normal.y, normal.z);
      this.uvs.push(uv[i * 2], uv[i * 2 + 1]);
    }
    this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  crearGeometria(): BufferGeometry {
    const geometria = new BufferGeometry();
    geometria.setAttribute('position', new Float32BufferAttribute(this.posiciones, 3));
    geometria.setAttribute('normal', new Float32BufferAttribute(this.normales, 3));
    geometria.setAttribute('uv', new Float32BufferAttribute(this.uvs, 2));
    geometria.setIndex(this.indices);
    geometria.computeBoundingSphere();
    return geometria;
  }
}

/** Medio grosor (en metros) de las cajas de colisión en el plano de las puertas de una cabina de ascensor. */
export const MEDIO_GROSOR_VANO_CABINA = 0.03;

export interface ResultadoGeometria {
  grupo: Group;
  cajasEstaticas: CajaColision[];
  /** Los tramos de muro de los cuartos `antiguo` (para el desgaste). */
  tramosAntiguos: TramoMuro[];
}

type BuscarHabitacion = (gx: number, gy: number) => DefHabitacion | null;

const DIRECCIONES = [
  { dx: 1, dy: 0 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: 0, dy: -1 },
] as const;

export function construirGeometria(
  rejilla: Rejilla,
  habitacionDe: BuscarHabitacion,
  materiales: BibliotecaMateriales,
): ResultadoGeometria {
  const C = CONFIG.celda;
  const H = CONFIG.alturaTecho;
  const HP = CONFIG.alturaPuerta;
  const relleno = (C - CONFIG.anchoVano) / 2;
  const acumuladores = new Map<IdMaterial, Acumulador>();
  const cajasEstaticas: CajaColision[] = [];
  const tramosAntiguos: TramoMuro[] = [];

  const acumulador = (id: IdMaterial): Acumulador => {
    let a = acumuladores.get(id);
    if (!a) {
      a = new Acumulador();
      acumuladores.set(id, a);
    }
    return a;
  };

  /** Para celdas de puerta busco la habitación de algún vecino. */
  const habitacionCercana = (gx: number, gy: number): DefHabitacion | null => {
    const propia = habitacionDe(gx, gy);
    if (propia) return propia;
    for (const d of DIRECCIONES) {
      const vecina = habitacionDe(gx + d.dx, gy + d.dy);
      if (vecina) return vecina;
    }
    return null;
  };

  const materialPared = (h: DefHabitacion | null): IdMaterial =>
    h ? ((h.antiguo ? ((h.tono ? MATERIAL_PARED_TONO[h.tono][h.pared] : undefined) ?? MATERIAL_PARED_ANTIGUO[h.pared]) : undefined) ?? MATERIAL_PARED[h.pared]) : 'paredPintura';
  const materialPiso = (h: DefHabitacion | null): IdMaterial =>
    h ? ((h.antiguo ? ((h.tono ? MATERIAL_PISO_TONO[h.tono][h.piso] : undefined) ?? MATERIAL_PISO_ANTIGUO[h.piso]) : undefined) ?? MATERIAL_PISO[h.piso]) : 'pisoConcreto';
  const materialTecho = (h: DefHabitacion | null): IdMaterial => (h?.antiguo ? 'techoViejo' : 'techo');
  const llevaGuardaescoba = (h: DefHabitacion | null) => !h || h.pared === 'papel' || h.pared === 'pintura';

  /**
   * Agrego un muro vertical en el plano definido por dos puntos del piso (p0 → p1),
   * entre las alturas y0 e y1, mirando en la dirección "normal".
   */
  const muro = (id: IdMaterial, p0: Vector3, p1: Vector3, y0: number, y1: number, normal: Vector3, guardaescoba: boolean) => {
    const escala = materiales.escala(id);
    // Con una textura real (M17), cada plano de muro muestra otra parte de ella: corro u y v según el plano.
    let du = 0;
    let dv = 0;
    if (materiales.fotoDe(id)) {
      const plano = normal.x !== 0 ? p0.x : p0.z;
      du = azarDelPlano(plano, normal.x, normal.z, 1);
      dv = azarDelPlano(plano, normal.x, normal.z, 2);
    }
    // La coordenada u avanza a lo largo del muro; v es la altura (así el zócalo queda siempre a la misma altura).
    const u0 = (p0.x + p0.z) / escala + du;
    const u1 = (p1.x + p1.z) / escala + du;
    const v0 = y0 / escala + dv;
    const v1 = y1 / escala + dv;
    acumulador(id).cuadro(
      [new Vector3(p0.x, y0, p0.z), new Vector3(p1.x, y0, p1.z), new Vector3(p1.x, y1, p1.z), new Vector3(p0.x, y1, p0.z)],
      normal,
      [u0, v0, u1, v0, u1, v1, u0, v1],
    );
    if (guardaescoba && y0 === 0) {
      // Guardaescoba: una franja de madera oscura de 9 cm, separada 1.2 cm del muro.
      const off = normal.clone().multiplyScalar(0.012);
      const a = p0.clone().add(off);
      const b = p1.clone().add(off);
      const g = acumulador('guardaescoba');
      g.cuadro([new Vector3(a.x, 0, a.z), new Vector3(b.x, 0, b.z), new Vector3(b.x, 0.09, b.z), new Vector3(a.x, 0.09, a.z)], normal, [0, 0, 1, 0, 1, 1, 0, 1]);
      g.cuadro(
        [new Vector3(p0.x, 0.09, p0.z), new Vector3(p1.x, 0.09, p1.z), new Vector3(b.x, 0.09, b.z), new Vector3(a.x, 0.09, a.z)],
        new Vector3(0, 1, 0),
        [0, 0, 1, 0, 1, 1, 0, 1],
      );
    }
  };

  const suelo = (id: IdMaterial, x0: number, z0: number, x1: number, z1: number, y: number, haciaArriba: boolean) => {
    const e = materiales.escala(id);
    acumulador(id).cuadro(
      [new Vector3(x0, y, z0), new Vector3(x1, y, z0), new Vector3(x1, y, z1), new Vector3(x0, y, z1)],
      new Vector3(0, haciaArriba ? 1 : -1, 0),
      [x0 / e, z0 / e, x1 / e, z0 / e, x1 / e, z1 / e, x0 / e, z1 / e],
    );
  };

  /**
   * El marco del vano, SOLO VISUAL (no agrega colisiones; el vano sigue midiendo 95 cm). Desde M18 es una moldura de
   * verdad, de tres cuerpos: el tapajuntas (6 cm, 1.6 cm de salida), un cordón más saliente por fuera, y arriba una
   * cornisa; abajo, un taco donde muere el guardaescoba. Son cajas sin su cara de atrás: nada flota ni deja luz.
   */
  const ANCHO_MARCO = 0.06;
  const SALIDA_MARCO = 0.016;
  const CORDON = 0.024;
  const SALIDA_CORDON = 0.027;
  const marco = (centro: Vector3, normal: Vector3) => {
    const mitad = CONFIG.anchoVano / 2;
    const lado = new Vector3(normal.z, 0, -normal.x);
    const acc = acumulador('madera');
    const p = (t: number, y: number, fondo: number) => centro.clone().addScaledVector(lado, t).addScaledVector(normal, fondo).setY(y);
    /** Un listón entre t0..t1 (a lo ancho) y0..y1 (a lo alto), que sale `f` del muro. La veta va a lo largo. */
    const liston = (t0: number, t1: number, y0: number, y1: number, f: number) => {
      const vertical = y1 - y0 > t1 - t0;
      const uv = (t: number, y: number) => (vertical ? [t + centro.x + centro.z, y] : [y, t + centro.x + centro.z]);
      acc.cuadro([p(t0, y0, f), p(t1, y0, f), p(t1, y1, f), p(t0, y1, f)], normal, [...uv(t0, y0), ...uv(t1, y0), ...uv(t1, y1), ...uv(t0, y1)]);
      for (const [t, s] of [[t0, -1], [t1, 1]] as const)
        acc.cuadro([p(t, y0, 0), p(t, y0, f), p(t, y1, f), p(t, y1, 0)], lado.clone().multiplyScalar(s), [0, y0, f, y0, f, y1, 0, y1]);
      for (const [y, s] of [[y0, -1], [y1, 1]] as const) {
        if (y === 0) continue;
        acc.cuadro([p(t0, y, 0), p(t1, y, 0), p(t1, y, f), p(t0, y, f)], new Vector3(0, s, 0), [0, t0, 0, t1, f, t1, f, t0]);
      }
    };
    const fuera = mitad + ANCHO_MARCO;
    const tope = HP + ANCHO_MARCO;
    for (const s of [-1, 1]) {
      const liga = (a: number, b: number, y0: number, y1: number, f: number) => liston(Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, f);
      liga(mitad, fuera, 0, tope, SALIDA_MARCO);
      liga(fuera, fuera + CORDON, 0, tope + CORDON, SALIDA_CORDON);
      liga(mitad, fuera + CORDON + 0.004, 0, 0.13, SALIDA_CORDON + 0.005);
    }
    liston(-mitad, mitad, HP, tope, SALIDA_MARCO);
    liston(-fuera, fuera, tope, tope + CORDON, SALIDA_CORDON);
    liston(-fuera - CORDON - 0.015, fuera + CORDON + 0.015, tope + CORDON, tope + CORDON + 0.02, SALIDA_CORDON + 0.018);
  };

  for (let gy = 0; gy < rejilla.alto; gy++) {
    for (let gx = 0; gx < rejilla.ancho; gx++) {
      if (!rejilla.esTransitable(gx, gy)) continue;
      const x0 = gx * C;
      const x1 = x0 + C;
      const z0 = gy * C;
      const z1 = z0 + C;
      const esPuerta = rejilla.esPuerta(gx, gy);
      const habitacion = habitacionCercana(gx, gy);

      suelo(materialPiso(habitacion), x0, z0, x1, z1, 0, true);
      // En las puertas el "techo" es la cara inferior del dintel.
      suelo(esPuerta ? 'techo' : materialTecho(habitacion), x0, z0, x1, z1, esPuerta ? HP : H, false);

      if (esPuerta) {
        construirVano(gx, gy, x0, x1, z0, z1);
        continue;
      }

      const idPared = materialPared(habitacion);
      const guarda = llevaGuardaescoba(habitacion);
      // Un muro de este cuarto: lo levanto y, si el cuarto es antiguo, anoto el tramo para su desgaste.
      const muroCuarto = (p0: Vector3, p1: Vector3, y0: number, y1: number, n: Vector3, g: boolean) => {
        muro(idPared, p0, p1, y0, y1, n, g);
        if (habitacion?.antiguo) tramosAntiguos.push({ x0: p0.x, z0: p0.z, x1: p1.x, z1: p1.z, y0, y1, nx: n.x, nz: n.z });
      };
      const esCabina = rejilla.esCabina(gx, gy);
      // Cada lado: si el vecino es muro, levanto el muro; si es puerta, levanto el dintel sobre ella. Entre una
      // cabina de ascensor y el pasillo, el muro tiene el vano de sus puertas (sin grosor: van en el mismo plano),
      // y lo levanto desde los dos lados como si el otro fuera una puerta.
      const lados = [
        { dx: 1, dy: 0, p0: new Vector3(x1, 0, z0), p1: new Vector3(x1, 0, z1), n: new Vector3(-1, 0, 0) },
        { dx: -1, dy: 0, p0: new Vector3(x0, 0, z1), p1: new Vector3(x0, 0, z0), n: new Vector3(1, 0, 0) },
        { dx: 0, dy: 1, p0: new Vector3(x1, 0, z1), p1: new Vector3(x0, 0, z1), n: new Vector3(0, 0, -1) },
        { dx: 0, dy: -1, p0: new Vector3(x0, 0, z0), p1: new Vector3(x1, 0, z0), n: new Vector3(0, 0, 1) },
      ];
      for (const lado of lados) {
        const nx = gx + lado.dx;
        const ny = gy + lado.dy;
        const bocaCabina = esCabina !== rejilla.esCabina(nx, ny) && rejilla.esTransitable(nx, ny);
        if (bocaCabina && esCabina) cajasEstaticas.push(...jambasCabina(lado.p0, lado.p1));
        if (rejilla.esMuro(nx, ny)) muroCuarto(lado.p0, lado.p1, 0, H, lado.n, guarda);
        else if (rejilla.esPuerta(nx, ny) || bocaCabina) {
          // Sobre la puerta: el muro del dintel, de 2.1 m hasta el techo.
          muroCuarto(lado.p0, lado.p1, HP, H, lado.n, false);
          // Y a los lados del vano: la cara de las jambas que da a esta habitación.
          const haciaX = lado.dx !== 0;
          const a = lado.p0;
          const b = lado.p1;
          if (haciaX) {
            const zMin = Math.min(a.z, b.z);
            const zMax = Math.max(a.z, b.z);
            muroCuarto(new Vector3(a.x, 0, zMin), new Vector3(a.x, 0, zMin + relleno), 0, HP, lado.n, guarda);
            muroCuarto(new Vector3(a.x, 0, zMax - relleno), new Vector3(a.x, 0, zMax), 0, HP, lado.n, guarda);
          } else {
            const xMin = Math.min(a.x, b.x);
            const xMax = Math.max(a.x, b.x);
            muroCuarto(new Vector3(xMin, 0, a.z), new Vector3(xMin + relleno, 0, a.z), 0, HP, lado.n, guarda);
            muroCuarto(new Vector3(xMax - relleno, 0, a.z), new Vector3(xMax, 0, a.z), 0, HP, lado.n, guarda);
          }
        }
      }
    }
  }

  /**
   * Las colisiones de los dos pedazos de muro a los lados del vano de una cabina: el muro no tiene grosor (sus caras
   * están en el mismo plano), así que cada uno es una caja delgada de MEDIO_GROSOR_VANO_CABINA a cada lado del plano.
   */
  function jambasCabina(p0: Vector3, p1: Vector3): CajaColision[] {
    const g = MEDIO_GROSOR_VANO_CABINA;
    const caja = (ax: number, az: number, bx: number, bz: number): CajaColision => ({
      minX: Math.min(ax, bx) - (ax === bx ? g : 0),
      maxX: Math.max(ax, bx) + (ax === bx ? g : 0),
      minZ: Math.min(az, bz) - (az === bz ? g : 0),
      maxZ: Math.max(az, bz) + (az === bz ? g : 0),
    });
    const t = relleno / C;
    const a = p0.clone().lerp(p1, t);
    const b = p1.clone().lerp(p0, t);
    return [caja(p0.x, p0.z, a.x, a.z), caja(b.x, b.z, p1.x, p1.z)];
  }

  /** Construyo las caras interiores del vano (las jambas) y sus colisiones. */
  function construirVano(gx: number, gy: number, x0: number, x1: number, z0: number, z1: number): void {
    const pasoEnZ = rejilla.esMuro(gx - 1, gy) && rejilla.esMuro(gx + 1, gy);
    const id = materialPared(habitacionCercana(gx, gy));
    if (pasoEnZ) {
      // Paso norte-sur: las jambas están a los lados en X.
      muro(id, new Vector3(x0 + relleno, 0, z1), new Vector3(x0 + relleno, 0, z0), 0, HP, new Vector3(1, 0, 0), false);
      muro(id, new Vector3(x1 - relleno, 0, z0), new Vector3(x1 - relleno, 0, z1), 0, HP, new Vector3(-1, 0, 0), false);
      cajasEstaticas.push({ minX: x0, maxX: x0 + relleno, minZ: z0, maxZ: z1 });
      cajasEstaticas.push({ minX: x1 - relleno, maxX: x1, minZ: z0, maxZ: z1 });
      marco(new Vector3((x0 + x1) / 2, 0, z0), new Vector3(0, 0, -1));
      marco(new Vector3((x0 + x1) / 2, 0, z1), new Vector3(0, 0, 1));
    } else {
      // Paso este-oeste: las jambas están arriba y abajo en Z.
      muro(id, new Vector3(x0, 0, z0 + relleno), new Vector3(x1, 0, z0 + relleno), 0, HP, new Vector3(0, 0, 1), false);
      muro(id, new Vector3(x1, 0, z1 - relleno), new Vector3(x0, 0, z1 - relleno), 0, HP, new Vector3(0, 0, -1), false);
      cajasEstaticas.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z0 + relleno });
      cajasEstaticas.push({ minX: x0, maxX: x1, minZ: z1 - relleno, maxZ: z1 });
      marco(new Vector3(x0, 0, (z0 + z1) / 2), new Vector3(-1, 0, 0));
      marco(new Vector3(x1, 0, (z0 + z1) / 2), new Vector3(1, 0, 0));
    }
  }

  const grupo = new Group();
  grupo.name = 'geometria-estatica';
  for (const [id, acc] of acumuladores) {
    const malla = new Mesh(acc.crearGeometria(), materiales.obtener(id));
    malla.name = `estatica-${id}`;
    malla.receiveShadow = true;
    malla.castShadow = true;
    malla.matrixAutoUpdate = false;
    malla.updateMatrix();
    grupo.add(malla);
  }
  return { grupo, cajasEstaticas, tramosAntiguos };
}
