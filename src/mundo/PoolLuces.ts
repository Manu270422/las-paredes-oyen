// Aquí manejo un "pool" de luces puntuales. En WebGL cada luz extra encarece
// TODOS los shaders, y cambiar la cantidad de luces obliga a recompilarlos
// (tirones). Por eso creo un número fijo de luces según la calidad y se las
// asigno cada fotograma a las lámparas más relevantes para el jugador.
import { PointLight, type Color, type Object3D, type Vector3 } from 'three';
import type { TipoLampara } from './datos/TiposMapa';

/** Lo que el pool necesita de algo que alumbra: una lámpara, o la pantalla de un televisor. */
export interface FuenteLuz {
  readonly posicion: Vector3;
  readonly color: Color;
  readonly intensidad: number;
  readonly brillo: number;
  readonly tipo: TipoLampara | 'pantalla';
}

/** Candelas por unidad de "intensidad" de lámpara (luz física de Three.js). */
const CANDELAS = 4.2;
/** Qué tan rápido aparece o se va la luz de una fuente cuando se abre o se cierra el camino hacia ella (por segundo). */
const RAPIDEZ_PASO = 3;

export class PoolLuces {
  private readonly luces: PointLight[] = [];
  /** Cuánto llega de cada fuente (0 a 1), si alguna vez se tapó. */
  private readonly paso = new Map<FuenteLuz, number>();

  constructor(padre: Object3D, cantidad: number) {
    for (let i = 0; i < cantidad; i++) {
      const luz = new PointLight(0xffffff, 0, 9, 2);
      luz.castShadow = false;
      luz.name = `pool-luz-${i}`;
      padre.add(luz);
      this.luces.push(luz);
    }
  }

  /** Hasta dónde alumbra una fuente (m). */
  static alcance(l: FuenteLuz): number {
    // El farol de la calle está alto y lejos: alcanza más (pero no tanto que entre al vestíbulo por los muros).
    // La pantalla de un televisor alumbra poco: el sofá y un par de metros de piso.
    return l.tipo === 'pantalla' ? 4.5 : l.tipo === 'veladora' ? 6.5 : l.tipo === 'emergencia' ? 6 : l.tipo === 'farol' ? 14 : 9;
  }

  /**
   * @param llega ¿la luz de esa fuente puede llegar hasta aquí? Estas luces no tienen sombras y atraviesan los muros:
   *   la roja de la escalera teñía el rincón del 401 (M18). La que no llega se apaga despacio, no de golpe.
   */
  actualizar(lamparas: readonly FuenteLuz[], x: number, z: number, dt = 0, llega: ((l: FuenteLuz) => boolean) | null = null): void {
    for (const l of lamparas) {
      const objetivo = !llega || llega(l) ? 1 : 0;
      const actual = this.paso.get(l) ?? 1;
      if (actual === objetivo) continue;
      const nuevo = objetivo > actual ? Math.min(1, actual + dt * RAPIDEZ_PASO) : Math.max(0, actual - dt * RAPIDEZ_PASO);
      this.paso.set(l, nuevo);
    }
    const deja = (l: FuenteLuz) => this.paso.get(l) ?? 1;
    // Puntúo cada lámpara: brillante y cercana = más importante.
    const candidatas = lamparas
      .filter((l) => l.brillo * deja(l) > 0.001)
      .map((l) => {
        const dx = l.posicion.x - x;
        const dz = l.posicion.z - z;
        return { l, puntaje: l.intensidad / (1 + (dx * dx + dz * dz) * 0.08) };
      })
      .sort((a, b) => b.puntaje - a.puntaje);

    for (let i = 0; i < this.luces.length; i++) {
      const luz = this.luces[i];
      const candidata = candidatas[i];
      if (!candidata) {
        luz.intensity = 0;
        continue;
      }
      const l = candidata.l;
      luz.position.set(l.posicion.x, l.posicion.y - 0.1, l.posicion.z);
      luz.color.copy(l.color);
      luz.intensity = l.brillo * deja(l) * CANDELAS;
      luz.distance = PoolLuces.alcance(l);
    }
  }
}
