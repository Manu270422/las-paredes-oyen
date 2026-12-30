// Aquí están las cosas de la calle (M32): lo que hay en cualquier cuadra y lo que dejó la obra. Todas se arman con piezas sueltas que
// terminan en las mismas dos mallas (una mate y una lisa), sin texturas. Lo que estorba devuelve la caja con la que choca.
import { Quaternion, Vector3 } from 'three';
import { GRADOS } from '../../utilidades/Matematicas';
import type { CajaColision } from '../Colisiones';
import type { DefCosaCalle } from '../datos/TiposMapa';
import { hash, type Piezas } from './Piezas';

/** Lo mate (madera, concreto, tela) y lo que brilla mojado (hierro, plástico). */
export interface Utileria {
  mate: Piezas;
  liso: Piezas;
}

const X = new Vector3(1, 0, 0);
const Z = new Vector3(0, 0, 1);
const inclinado = (eje: Vector3, ang: number) => new Quaternion().setFromAxisAngle(eje, ang);

/**
 * Un almendro que nadie regó: el tronco se abre en ramas, cada una en otras, y quedan unas pocas hojas. `alto` en metros.
 * Sin `alcorque`, nace del suelo (los del lote, detrás del muro).
 */
export function almendro(p: Piezas, x: number, z: number, alto: number, semilla: number, hojas: number, alcorque = true): void {
  p.en(x, 0, z, semilla * 1.7);
  if (alcorque) {
    for (const [dx, dz, sx, sz] of [[0, 0.6, 1.3, 0.1], [0, -0.6, 1.3, 0.1], [0.6, 0, 0.1, 1.1], [-0.6, 0, 0.1, 1.1]] as const) p.caja(dx, 0.05, dz, sx, 0.14, sz, 0x6f6b62);
    p.caja(0, 0.02, 0, 1.12, 0.05, 1.12, 0x2a2019);
  }
  const puntas: Vector3[] = [];
  let n = 0;
  const rama = (desde: Vector3, rumbo: Vector3, largo: number, grueso: number, nivel: number): void => {
    // Dos tramos por rama, con su codo: una rama recta parece un palo.
    const h = (k: number) => hash(semilla * 31 + n * 7.3, k) - 0.5;
    n++;
    const codo = desde.clone().addScaledVector(rumbo, largo * 0.55);
    const sigue = rumbo.clone().add(new Vector3(h(1), h(2) * 0.4 + 0.12, h(3)).multiplyScalar(0.7)).normalize();
    const punta = codo.clone().addScaledVector(sigue, largo * 0.5);
    const lados = nivel === 0 ? 8 : nivel === 1 ? 6 : 4;
    p.tubo(desde, codo, grueso, grueso * 0.8, lados, 0x4a4138);
    p.tubo(codo, punta, grueso * 0.8, grueso * 0.58, lados, 0x463c34);
    if (nivel >= 4 || grueso < 0.008) {
      puntas.push(punta);
      return;
    }
    const hijas = nivel === 0 ? 3 : 2 + (hash(semilla + n, 9) < 0.35 ? 1 : 0);
    for (let i = 0; i < hijas; i++) {
      // Se abren alrededor de la rama de la que salen, y buscan la luz.
      const vuelta = (i / hijas) * Math.PI * 2 + h(10 + i) * 1.6 + nivel;
      const lado = new Vector3(Math.cos(vuelta), 0, Math.sin(vuelta));
      const abre = nivel === 0 ? 0.62 : 0.75;
      const hacia = sigue.clone().add(lado.multiplyScalar(abre)).add(new Vector3(0, 0.16, 0)).normalize();
      rama(i === 0 && nivel > 0 ? punta : codo.clone().lerp(punta, 0.55 + 0.45 * (i / hijas)), hacia, largo * (0.6 + 0.2 * hash(semilla, n + i)), grueso * 0.56, nivel + 1);
    }
  };
  rama(new Vector3(0, 0, 0), new Vector3(0.05, 1, 0.03).normalize(), alto * 0.36, alto * 0.026, 0);
  // Las hojas que quedan, secas y dobladas, en las puntas.
  for (let i = 0; i < hojas && puntas.length; i++) {
    const c = puntas[Math.floor(hash(i, semilla) * puntas.length)].clone().add(new Vector3(hash(i, 1) - 0.5, -hash(i, 2) * 0.5, hash(i, 3) - 0.5).multiplyScalar(0.24));
    const a = hash(i, 4) * 6.3;
    const u = new Vector3(Math.cos(a), hash(i, 5) - 0.7, Math.sin(a)).multiplyScalar(0.055 + hash(i, 6) * 0.05);
    const v = new Vector3(-Math.sin(a), hash(i, 7) - 0.5, Math.cos(a)).multiplyScalar(0.035);
    p.lamina([c.clone().sub(u), c.clone().add(v), c.clone().add(u), c.clone().sub(v)], hash(i, 8) < 0.5 ? 0x5a4522 : 0x4a2c18);
  }
  p.en();
}

/** Un montón de bolsas de basura contra algo, con una caja de cartón que se deshizo en la lluvia. */
function bolsas({ mate, liso }: Utileria): void {
  const lista: ReadonlyArray<readonly [number, number, number, number, number]> = [
    [-0.42, 0, 0.36, 0.34, 0x15161a],
    [0.12, 0.08, 0.4, 0.38, 0x191a1e],
    [0.62, -0.04, 0.3, 0.27, 0x1d2126],
    [0.3, 0.46, 0.27, 0.22, 0x17181b],
  ];
  for (const [x, z, r, alto, color] of lista) {
    liso.bola(x, alto * 0.82, z, r, alto, r * 0.92, color, 0.2, 2);
    // El nudo.
    liso.tubo(new Vector3(x, alto * 1.62, z), new Vector3(x + 0.03, alto * 1.95, z), 0.035, 0.06, 5, color);
  }
  mate.caja(-0.86, 0.13, 0.12, 0.42, 0.26, 0.36, 0x6a543a, inclinado(Z, 0.12));
  mate.caja(-0.8, 0.27, 0.33, 0.4, 0.015, 0.2, 0x6f5a3f, inclinado(X, -0.5));
}

function hidrante({ liso }: Utileria): void {
  const a = new Vector3();
  const b = new Vector3();
  const [rojo, tapa] = [0x7d1f16, 0x8d8a7c];
  liso.tubo(a.set(0, 0, 0), b.set(0, 0.06, 0), 0.17, 0.17, 10, rojo, true);
  liso.tubo(a.set(0, 0.06, 0), b.set(0, 0.56, 0), 0.105, 0.1, 10, rojo);
  liso.tubo(a.set(0, 0.56, 0), b.set(0, 0.62, 0), 0.14, 0.14, 10, rojo, true);
  liso.tubo(a.set(0, 0.62, 0), b.set(0, 0.74, 0), 0.115, 0.05, 10, rojo, true);
  liso.tubo(a.set(0, 0.74, 0), b.set(0, 0.79, 0), 0.03, 0.03, 5, tapa, true);
  for (const lado of [-1, 1]) liso.tubo(a.set(0, 0.43, 0), b.set(lado * 0.17, 0.43, 0), 0.055, 0.055, 8, tapa, true);
  liso.tubo(a.set(0, 0.36, 0), b.set(0, 0.36, -0.18), 0.075, 0.075, 8, tapa, true);
}

/** Un armario de teléfonos: lámina gris verdosa, sus dos puertas, y una entreabierta. */
function armario({ mate, liso }: Utileria): void {
  mate.caja(0, 0.08, 0, 1.12, 0.16, 0.48, 0x65625a);
  liso.caja(0, 0.78, 0, 1, 1.24, 0.38, 0x59655e);
  liso.caja(0, 1.42, 0, 1.08, 0.05, 0.46, 0x4d5852);
  for (const x of [-0.25, 0.25]) for (let i = 0; i < 4; i++) liso.caja(x, 1.16 + i * 0.045, -0.193, 0.3, 0.016, 0.012, 0x2c332f);
  liso.caja(0, 0.78, -0.193, 0.014, 1.2, 0.012, 0x1c211e);
  liso.caja(0.06, 0.8, -0.2, 0.025, 0.14, 0.03, 0x8b897d);
  for (const [x, y] of [[-0.3, 0.6], [-0.18, 0.72], [0.31, 0.5]] as const) mate.caja(x, y, -0.195, 0.16, 0.22, 0.004, 0x8b836c);
}

/** El contenedor donde la obra iba a botar el edificio: una batea de hierro oxidada, a medio llenar. */
function contenedor({ mate, liso }: Utileria): void {
  const oxido = 0x7a5326;
  for (const lado of [-1, 1]) {
    mate.caja(0, 0.72, lado * 0.88, 3, 1.1, 0.05, oxido);
    // El borde y los refuerzos.
    liso.caja(0, 1.28, lado * 0.9, 3.12, 0.09, 0.1, 0x5e4120);
    for (const x of [-1.2, -0.4, 0.4, 1.2]) mate.caja(x, 0.7, lado * 0.93, 0.08, 1.05, 0.07, 0x684621);
    mate.caja(lado * 1.62, 0.78, 0, 0.05, 1.14, 1.76, oxido, inclinado(Z, lado * -0.32));
    liso.caja(lado * 1.8, 1.29, 0, 0.09, 0.09, 1.86, 0x5e4120);
  }
  mate.caja(0, 0.16, 0, 2.7, 0.06, 1.7, 0x3a2a18);
  // Escombro de adentro: pañete, ladrillo, un marco de ventana.
  for (let i = 0; i < 26; i++) {
    const [x, z] = [(hash(i, 1) - 0.5) * 2.6, (hash(i, 2) - 0.5) * 1.4];
    const s = 0.14 + hash(i, 3) * 0.3;
    const color = [0x77716a, 0x6b4436, 0x8a857a, 0x5b564e][Math.floor(hash(i, 4) * 4)];
    mate.caja(x, 0.86 + hash(i, 5) * 0.24 - Math.abs(x) * 0.12, z, s, s * 0.55, s * 0.8, color, inclinado(new Vector3(hash(i, 6), hash(i, 7), hash(i, 8)).normalize(), hash(i, 9) * 3));
  }
  for (const [dx, largo] of [[0, 1.5], [0.62, 1.4]] as const) mate.caja(0.3 + dx, 1.42, 0.1, 0.06, largo, 0.05, 0x8f8b80, inclinado(Z, 0.7));
  mate.caja(0.2, 1.62, 0.1, 0.66, 0.06, 0.05, 0x8f8b80, inclinado(Z, 0.7));
}

/** Tres conos de obra, uno en el suelo. */
function conos({ mate, liso }: Utileria): void {
  const [naranja, franja] = [0xb2461a, 0xa9a596];
  const uno = (x: number, z: number, caido: boolean) => {
    const giro = caido ? inclinado(new Vector3(0.3, 0, 1).normalize(), 1.42) : new Quaternion();
    const y = caido ? 0.17 : 0;
    const en = (h: number) => new Vector3(0, h, 0).applyQuaternion(giro).add(new Vector3(x, y, z));
    mate.caja(en(0.02).x, en(0.02).y, z, 0.36, 0.04, 0.36, 0x26211d, giro);
    liso.tubo(en(0.04), en(0.28), 0.14, 0.095, 10, naranja);
    liso.tubo(en(0.28), en(0.42), 0.095, 0.07, 10, franja);
    liso.tubo(en(0.42), en(0.66), 0.07, 0.028, 10, naranja, true);
  };
  uno(-0.7, 0.05, false);
  uno(0.35, -0.12, false);
  uno(1.05, 0.4, true);
}

/** La excavadora que iba a empezar el lunes: orugas, torre, cabina oscura y el brazo recogido con el balde en el suelo. */
function excavadora({ mate, liso }: Utileria): void {
  const [amarillo, sucio, negro] = [0xa97a1c, 0x7c5a18, 0x17181a];
  for (const lado of [-1, 1]) {
    mate.caja(0, 0.42, lado * 1.12, 3.1, 0.66, 0.5, negro);
    for (const x of [-1.55, 1.55]) mate.tubo(new Vector3(x, 0.42, lado * 1.12 - 0.25), new Vector3(x, 0.42, lado * 1.12 + 0.25), 0.33, 0.33, 10, negro, true);
    for (let i = 0; i < 11; i++) mate.caja(-1.5 + i * 0.3, 0.77, lado * 1.12, 0.09, 0.05, 0.54, 0x2b2824);
  }
  mate.caja(0, 0.72, 0, 1.5, 0.36, 1.8, 0x2a2a2a);
  liso.caja(-0.45, 1.5, 0, 2.7, 1.05, 2.3, amarillo);
  liso.caja(-1.5, 1.62, 0, 0.75, 1.2, 2.34, sucio);
  // La cabina, con sus vidrios.
  liso.caja(0.45, 2.5, -0.68, 1.35, 1.25, 0.95, 0x0d1013);
  for (const [x, z] of [[-0.2, -1.13], [1.1, -1.13], [-0.2, -0.23], [1.1, -0.23]] as const) liso.caja(x, 2.5, z, 0.08, 1.3, 0.08, amarillo);
  liso.caja(0.45, 3.17, -0.68, 1.5, 0.09, 1.05, amarillo);
  // El brazo: pluma, codo, cucharón.
  const [a, b, c, d] = [new Vector3(0.9, 1.7, 0.35), new Vector3(2.6, 4.3, 0.35), new Vector3(4.2, 3.9, 0.35), new Vector3(4.6, 1.1, 0.35)];
  liso.tubo(a, b, 0.26, 0.24, 4, amarillo, true);
  liso.tubo(b, c, 0.24, 0.2, 4, amarillo, true);
  liso.tubo(c, d, 0.19, 0.14, 4, sucio, true);
  liso.tubo(new Vector3(1.3, 1.6, 0.35), new Vector3(2.5, 3.6, 0.35), 0.06, 0.06, 6, 0x8b8c8c);
  liso.tubo(new Vector3(3.2, 4.6, 0.35), new Vector3(4.25, 3.2, 0.35), 0.05, 0.05, 6, 0x8b8c8c);
  mate.caja(4.5, 0.66, 0.35, 0.7, 0.75, 1.1, 0x3b3325, inclinado(Z, 0.5));
  for (let i = 0; i < 4; i++) mate.caja(4.12, 0.3, -0.05 + i * 0.27, 0.3, 0.08, 0.1, 0x55504a, inclinado(Z, 0.4));
}

/** Medio ancho y medio fondo de lo que choca (m). Lo que no está aquí se puede pisar por encima. */
const OCUPA: Partial<Record<DefCosaCalle['tipo'], readonly [number, number]>> = {
  almendro: [0.24, 0.24],
  bolsas: [0.95, 0.5],
  hidrante: [0.18, 0.18],
  armario: [0.56, 0.25],
  contenedor: [1.85, 0.98],
  excavadora: [2.2, 1.5],
};

/** Pongo una cosa en su sitio (x, z en metros). Devuelvo lo que ocupa, si choca. */
export function ponerCosa(util: Utileria, def: DefCosaCalle, x: number, z: number, suelo: number): CajaColision | null {
  const rot = (def.rot ?? 0) * GRADOS;
  if (def.tipo === 'almendro') almendro(util.mate, x, z, 5.4 + hash(def.x, def.y) * 1.2, Math.round(def.x * 10), 70);
  else {
    util.mate.en(x, suelo, z, rot);
    util.liso.en(x, suelo, z, rot);
    ({ bolsas, hidrante, armario, contenedor, conos, excavadora })[def.tipo](util);
    util.mate.en();
    util.liso.en();
  }
  const ocupa = OCUPA[def.tipo];
  if (!ocupa) return null;
  const [c, s] = [Math.abs(Math.cos(rot)), Math.abs(Math.sin(rot))];
  const mx = c * ocupa[0] + s * ocupa[1];
  const mz = s * ocupa[0] + c * ocupa[1];
  return { minX: x - mx, maxX: x + mx, minZ: z - mz, maxZ: z + mz };
}
