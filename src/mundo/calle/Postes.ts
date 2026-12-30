// Aquí están los faroles y el tendido de la luz (M32): el farol de sodio con su brazo curvo, los postes de concreto y los cables que
// cuelgan entre ellos. Ningún cable llega al edificio que se cae.
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Vector3, type Material } from 'three';
import { hash, Piezas } from './Piezas';

/** El brazo de un farol: del poste a la cabeza (m). */
export const BRAZO_FAROL = 1.4;
/** Los tonos de un farol: el hierro galvanizado, la cabeza y la tapa donde se conecta. */
const HIERRO = 0x565a5c;
const CABEZA = 0x34373a;
const CONCRETO = 0x7d7a72;
const CABLE = 0x08080a;

/**
 * El hierro de un farol visto desde su cabeza (el origen), en las piezas que me den: la cabeza, el brazo que baja en curva hacia
 * el poste, y el poste, detrás (en +Z), hasta el piso, `altura` metros abajo.
 */
function hierroFarol(p: Piezas, altura: number): void {
  const a = new Vector3();
  const b = new Vector3();
  // La cabeza, como un casco: más angosta en la punta y con la tapa de atrás más baja.
  p.caja(0, 0.075, -0.06, 0.24, 0.07, 0.3, CABEZA);
  p.caja(0, 0.095, 0.12, 0.28, 0.11, 0.26, CABEZA);
  p.caja(0, 0.165, 0.12, 0.09, 0.05, 0.09, 0x22272b);
  // El brazo: sale casi horizontal y se dobla hacia abajo al llegar al poste.
  const curva = (t: number, v: Vector3) => v.set(0, 0.1 + 0.24 * t - 0.3 * t ** 6, 0.22 + (BRAZO_FAROL - 0.22) * t);
  for (let i = 0; i < 6; i++) p.tubo(curva(i / 6, a), curva((i + 1) / 6, b), 0.03, 0.032, 6, HIERRO);
  // El poste, con su base, su abrazadera y la tapa de los empalmes.
  p.tubo(a.set(0, -altura, BRAZO_FAROL), b.set(0, 0.12, BRAZO_FAROL), 0.095, 0.055, 9, HIERRO, true);
  p.tubo(a.set(0, -altura, BRAZO_FAROL), b.set(0, -altura + 0.34, BRAZO_FAROL), 0.14, 0.12, 9, 0x3b3d3e, true);
  p.tubo(a.set(0, -0.32, BRAZO_FAROL), b.set(0, -0.14, BRAZO_FAROL), 0.075, 0.075, 9, 0x3b3d3e, true);
  p.caja(0, -altura + 1.15, BRAZO_FAROL - 0.085, 0.11, 0.26, 0.03, 0x474b4d);
}

let hierro: MeshStandardMaterial | null = null;

/** Un farol de la calle que alumbra de verdad: su vidrio brilla con `emisivo` (el de la lámpara). */
export function modeloFarol(altura: number, emisivo: Material): Group {
  hierro ??= new MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.35 });
  const piezas = new Piezas();
  hierroFarol(piezas, altura);
  const vidrio = new Mesh(new BoxGeometry(0.2, 0.05, 0.34), emisivo);
  vidrio.position.set(0, 0.02, 0.02);
  const grupo = new Group();
  grupo.add(piezas.malla(hierro, 'farol-hierro'), vidrio);
  return grupo;
}

/** Un farol que no alumbra de verdad (los lejanos): su hierro y su vidrio van con los de los demás, en una sola malla. */
export function farolLejano(x: number, z: number, rot: number, altura: number, hierros: Piezas, vidrios: Piezas): void {
  hierroFarol(hierros.en(x, altura, z, rot), altura);
  vidrios.en(x, altura, z, rot).caja(0, 0.02, 0.02, 0.2, 0.05, 0.34, 0xffffff);
  hierros.en();
  vidrios.en();
}

/** Lo que mide un poste de la luz (m). */
export const RADIO_TENDIDO = 0.17;
const ALTO = 9.4;

/** Un poste de concreto: la cruceta con sus aisladores, los herrajes de la red baja y, si lo lleva, el transformador. */
function unPoste(p: Piezas, liso: Piezas, x: number, z: number, transformador: boolean): void {
  const a = new Vector3();
  const b = new Vector3();
  p.tubo(a.set(x, -0.1, z), b.set(x, ALTO, z), RADIO_TENDIDO, 0.1, 10, CONCRETO, true);
  // Lo que todos los postes tienen a la altura de la mano: restos de afiches y una placa.
  p.tubo(a.set(x, 1.05, z), b.set(x, 1.72, z), RADIO_TENDIDO * 0.99, RADIO_TENDIDO * 0.98, 10, 0x8f8874);
  p.tubo(a.set(x, 1.3, z), b.set(x, 1.52, z), RADIO_TENDIDO * 1.01, RADIO_TENDIDO, 10, 0x5b5348);
  p.caja(x, 8.9, z, 0.1, 0.12, 2.1, 0x4c4238);
  for (const dz of [-0.95, -0.35, 0.95]) liso.tubo(a.set(x, 8.95, z + dz), b.set(x, 9.14, z + dz), 0.045, 0.03, 6, 0x6b4a38, true);
  for (const y of [6.5, 6.75, 7]) liso.tubo(a.set(x, y - 0.05, z - 0.19), b.set(x, y + 0.05, z - 0.19), 0.04, 0.04, 6, 0xa8a59c, true);
  if (!transformador) return;
  liso.tubo(a.set(x, 7.35, z - 0.52), b.set(x, 8.35, z - 0.52), 0.29, 0.29, 12, 0x5c6263, true);
  liso.tubo(a.set(x, 8.35, z - 0.52), b.set(x, 8.42, z - 0.52), 0.31, 0.24, 12, 0x484e4f, true);
  for (let i = 0; i < 8; i++) liso.caja(x + Math.cos(i * 0.785) * 0.32, 7.85, z - 0.52 + Math.sin(i * 0.785) * 0.32, 0.03, 0.7, 0.03, 0x4a5051);
  for (const dx of [-0.13, 0.13]) liso.tubo(a.set(x + dx, 8.4, z - 0.52), b.set(x + dx, 8.66, z - 0.52), 0.04, 0.025, 6, 0x7a4632, true);
  p.caja(x, 7.42, z - 0.28, 0.5, 0.08, 0.5, 0x3a3d3e);
}

/**
 * El tendido: los postes (x en metros, de occidente a oriente) y sus cables, con la comba que coge un cable viejo. Los de los
 * extremos siguen hasta perderse en la niebla. `acometidas`: a dónde bajan los que cruzan la calle hasta una casa vecina.
 */
export function construirTendido(p: Piezas, liso: Piezas, z: number, postes: readonly { x: number; transformador?: boolean }[], acometidas: readonly Vector3[]): void {
  for (const q of postes) unPoste(p, liso, q.x, z, q.transformador ?? false);
  const xs = postes.map((q) => q.x);
  const puntos = xs.length ? [xs[0] - 30, ...xs, xs[xs.length - 1] + 30] : [];
  const lineas: ReadonlyArray<readonly [number, number, number, number]> = [
    [9.14, -0.95, 0.5, 0.011],
    [9.14, -0.35, 0.56, 0.011],
    [9.14, 0.95, 0.48, 0.011],
    [6.5, -0.2, 0.55, 0.014],
    [6.75, -0.2, 0.62, 0.014],
    [7, -0.2, 0.5, 0.014],
    // Los del teléfono y la televisión: más gruesos, más flojos, cada uno por su lado.
    [5.75, -0.18, 0.9, 0.022],
    [5.6, -0.21, 1.15, 0.018],
    [5.68, 0.18, 0.75, 0.016],
  ];
  for (let i = 0; i + 1 < puntos.length; i++) {
    lineas.forEach(([y, dz, comba, radio], k) => {
      const tensa = 0.8 + hash(i, k) * 0.45;
      liso.cable(new Vector3(puntos[i], y, z + dz), new Vector3(puntos[i + 1], y, z + dz), comba * tensa, radio, CABLE);
    });
  }
  // Un par de tenis colgados del cable del teléfono, como en cualquier barrio.
  if (xs.length > 1) {
    const x = xs[0] + (xs[1] - xs[0]) * 0.62;
    for (const [dx, y] of [[-0.05, 4.44], [0.07, 4.36]] as const) {
      liso.tubo(new Vector3(x + dx, y + 0.42, z - 0.2), new Vector3(x + dx, y + 0.1, z - 0.2), 0.004, 0.004, 3, 0x9a968a);
      p.caja(x + dx, y + 0.03, z - 0.2, 0.09, 0.1, 0.1, 0x8a8578);
      p.caja(x + dx, y - 0.02, z - 0.28, 0.09, 0.06, 0.25, 0x8a8578);
    }
  }
  for (const destino of acometidas) {
    const desde = xs.reduce((m, x) => (Math.abs(x - destino.x) < Math.abs(m - destino.x) ? x : m), xs[0] ?? 0);
    liso.cable(new Vector3(desde, 6.75, z - 0.2), destino, 0.5, 0.012, CABLE, 12);
  }
}
