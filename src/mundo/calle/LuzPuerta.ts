// Aquí está la luz del farol que entra por la puerta principal cuando se abre (M32): una franja tibia sobre el piso, torcida como de
// verdad vendría (el farol está al otro lado de la calle, a un lado), más ancha y más borrosa cuanto más adentro. No es una luz: es
// una lámina que suma color sobre el piso, un dibujo. No alumbra a nadie ni cambia lo que se ve en lo oscuro.
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, type Vector3 } from 'three';

/** Pasos de la lámina: a lo ancho y a lo largo. */
const PASOS = { ancho: 10, largo: 16 } as const;
/** Lo que se deja entrar (m): más allá, la oscuridad del vestíbulo se la come. */
const LARGO_MAXIMO = 6.4;
const ALTURA = 0.02;

const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Hacia dónde y hasta dónde entra la luz de `farol` por un vano de `alto` m en la línea z: el paso de un lado al otro (m). */
export function entradaDeLuz(farol: Vector3, xCentro: number, z: number, alto: number): { dx: number; dz: number } {
  const [hx, hz] = [xCentro - farol.x, z - farol.z];
  // El rayo que roza el dintel: cuánto avanza mientras baja del dintel al piso.
  const k = alto / Math.max(0.5, farol.y - alto);
  const largo = Math.hypot(hx, hz) * k;
  const f = Math.min(1, LARGO_MAXIMO / Math.max(0.01, largo));
  return { dx: hx * k * f, dz: hz * k * f };
}

/** La lámina de luz, del color `color`, desde el vano [izq, der] en la línea z hacia adentro. Empieza apagada. */
export function luzPorLaPuerta(farol: Vector3, izq: number, der: number, z: number, alto: number, color: number): Mesh<BufferGeometry, MeshBasicMaterial> {
  const { dx, dz } = entradaDeLuz(farol, (izq + der) / 2, z, alto);
  const posiciones: number[] = [];
  const tonos: number[] = [];
  const indices: number[] = [];
  const { ancho: nx, largo: nz } = PASOS;
  for (let j = 0; j <= nz; j++) {
    const t = j / nz;
    // Se abre un poco al alejarse, y su borde se desvanece cada vez más.
    const abre = 0.12 + 0.5 * t;
    const borde = 0.1 + 0.34 * t;
    for (let i = 0; i <= nx; i++) {
      const s = i / nx;
      posiciones.push(izq - abre + (der - izq + abre * 2) * s + dx * t, ALTURA, z + dz * t);
      const lado = suave(0, borde, s) * suave(0, borde, 1 - s);
      // La junta de las dos hojas parte la luz en dos; adentro ya no se nota.
      const junta = 1 - 0.55 * Math.exp(-(((s - 0.5) / (0.05 + 0.12 * t)) ** 2)) * (1 - t);
      const k = lado * junta * (1 - t) ** 1.4;
      tonos.push(k, k, k);
    }
  }
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      indices.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(posiciones, 3));
  g.setAttribute('color', new Float32BufferAttribute(tonos, 3));
  g.setIndex(indices);
  const malla = new Mesh(g, new MeshBasicMaterial({ color, vertexColors: true, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false, name: 'exterior-luz-puerta' }));
  malla.name = 'exterior-luz-puerta';
  return malla;
}
