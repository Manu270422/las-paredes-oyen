// Aquí busco caminos con A* sobre la rejilla del mapa. Uso 4 direcciones
// (sin diagonales) para que la criatura nunca corte esquinas atravesando muros.
// Las puertas cerradas cuestan más: prefiere rutas abiertas, pero abre si hace falta.
import type { Rejilla } from '../mundo/Rejilla';
import type { Celda } from './TiposIA';

/** Lo que cuesta de más entrar a (gx, gy) viniendo de su vecina (ax, ay). */
export type CostoExtra = (gx: number, gy: number, ax?: number, ay?: number) => number;
/** Celdas que la rejilla no deja pisar pero esta búsqueda sí (el tramo de una escalera por el que sigo a alguien). */
export type PisableExtra = (gx: number, gy: number) => boolean;

/** Una forma de llegar a una celda: cuánto cuesta, cuánto gasta y por dónde. */
interface Llegada {
  readonly celda: Celda;
  readonly costo: number;
  readonly gastado: number;
  readonly antes: Llegada | null;
}

function caminoDe(llegada: Llegada): Celda[] {
  const camino: Celda[] = [];
  for (let l: Llegada | null = llegada; l; l = l.antes) camino.push(l.celda);
  return camino.reverse();
}

export class Navegacion {
  constructor(private readonly rejilla: Rejilla) {}

  buscar(desde: Celda, hasta: Celda, costoExtra?: CostoExtra, pisableExtra?: PisableExtra): Celda[] | null {
    const r = this.rejilla;
    const pisable = (gx: number, gy: number) => r.esTransitable(gx, gy) || (pisableExtra?.(gx, gy) ?? false);
    if (!pisable(hasta.gx, hasta.gy) || !pisable(desde.gx, desde.gy)) return null;
    const ancho = r.ancho;
    const indice = (gx: number, gy: number) => gy * ancho + gx;
    const inicio = indice(desde.gx, desde.gy);
    const meta = indice(hasta.gx, hasta.gy);
    const g = new Map<number, number>([[inicio, 0]]);
    const padre = new Map<number, number>();
    const abiertos = new Map<number, number>([[inicio, this.heuristica(desde, hasta)]]);
    const cerrados = new Set<number>();

    while (abiertos.size > 0) {
      // Con un mapa pequeño, buscar el mínimo linealmente es más que suficiente.
      let actual = -1;
      let mejor = Infinity;
      for (const [nodo, f] of abiertos) {
        if (f < mejor) {
          mejor = f;
          actual = nodo;
        }
      }
      if (actual === meta) return this.reconstruir(padre, actual, ancho);
      abiertos.delete(actual);
      cerrados.add(actual);
      const cx = actual % ancho;
      const cy = Math.floor(actual / ancho);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (!pisable(nx, ny)) continue;
        const vecino = indice(nx, ny);
        if (cerrados.has(vecino)) continue;
        const costo = (g.get(actual) ?? 0) + 1 + (costoExtra ? costoExtra(nx, ny, cx, cy) : 0);
        if (costo < (g.get(vecino) ?? Infinity)) {
          g.set(vecino, costo);
          padre.set(vecino, actual);
          abiertos.set(vecino, costo + this.heuristica({ gx: nx, gy: ny }, hasta));
        }
      }
    }
    return null;
  }

  /**
   * Recorro desde `desde` por orden de costo (Dijkstra, con los mismos costos y celdas que `buscar`) y devuelvo el camino a
   * la más barata que cumple `meta`. Si ninguna la cumple, el camino a la de mayor `puntaje`, siempre que valga más que la
   * celda de partida. null si no hay nada mejor que quedarse.
   * `gasto`: lo que consume ir de una celda a la vecina; ningún camino suma más que `presupuesto` (lo usa la retirada). A una
   * celda se puede llegar caro y sin gastar, o barato y gastando: por eso guardo las llegadas que ninguna otra mejora.
   */
  buscarDonde(
    desde: Celda,
    opciones: {
      gasto?: (desde: Celda, hasta: Celda) => number;
      presupuesto?: number;
      meta: (gx: number, gy: number) => boolean;
      puntaje: (gx: number, gy: number) => number;
      costoExtra?: CostoExtra;
      pisableExtra?: PisableExtra;
      /** Hasta dónde busco (en costo de celdas): la retirada es local, no cruza el edificio. */
      costoMaximo?: number;
    },
  ): Celda[] | null {
    const r = this.rejilla;
    const { gasto, presupuesto = Infinity, meta, puntaje, costoExtra, pisableExtra, costoMaximo = 40 } = opciones;
    const pisable = (gx: number, gy: number) => r.esTransitable(gx, gy) || (pisableExtra?.(gx, gy) ?? false);
    if (!pisable(desde.gx, desde.gy)) return null;
    const ancho = r.ancho;
    const indice = (gx: number, gy: number) => gy * ancho + gx;
    const inicio: Llegada = { celda: desde, costo: 0, gastado: 0, antes: null };
    const abiertas = [inicio];
    // Lo menos que he gastado en llegar a cada celda, de las llegadas que ya recorrí (todas más baratas que las que faltan).
    const menosGastado = new Map<number, number>();
    let mejor: Llegada | null = null;
    let mejorPuntaje = puntaje(desde.gx, desde.gy);

    while (abiertas.length > 0) {
      let i = 0;
      for (let k = 1; k < abiertas.length; k++) if (abiertas[k].costo < abiertas[i].costo) i = k;
      const [actual] = abiertas.splice(i, 1);
      const { gx: cx, gy: cy } = actual.celda;
      if (actual.gastado >= (menosGastado.get(indice(cx, cy)) ?? Infinity)) continue;
      menosGastado.set(indice(cx, cy), actual.gastado);
      if (actual !== inicio) {
        if (meta(cx, cy)) return caminoDe(actual);
        const p = puntaje(cx, cy);
        if (p > mejorPuntaje) {
          mejorPuntaje = p;
          mejor = actual;
        }
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (!pisable(nx, ny)) continue;
        const costo = actual.costo + 1 + (costoExtra ? costoExtra(nx, ny, cx, cy) : 0);
        if (costo > costoMaximo) continue;
        const celda = { gx: nx, gy: ny };
        const gastado = actual.gastado + (gasto ? gasto(actual.celda, celda) : 0);
        if (gastado > presupuesto || gastado >= (menosGastado.get(indice(nx, ny)) ?? Infinity)) continue;
        abiertas.push({ celda, costo, gastado, antes: actual });
      }
    }
    return mejor ? caminoDe(mejor) : null;
  }

  private heuristica(a: Celda, b: Celda): number {
    return Math.abs(a.gx - b.gx) + Math.abs(a.gy - b.gy);
  }

  private reconstruir(padre: Map<number, number>, final: number, ancho: number): Celda[] {
    const camino: Celda[] = [];
    let actual: number | undefined = final;
    while (actual !== undefined) {
      camino.push({ gx: actual % ancho, gy: Math.floor(actual / ancho) });
      actual = padre.get(actual);
    }
    return camino.reverse();
  }
}
