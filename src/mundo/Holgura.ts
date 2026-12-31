// Aquí sé por dónde cabe ella entre los muebles (B7). Sus caminos van de celda en celda y pasaban por el centro de cada una, hubiera
// lo que hubiera: por la mitad de un sofá, por encima de una mesa. Ahora cada celda tiene su punto de paso, que es donde más
// espacio queda, y la que está ocupada cuesta más: si hay por dónde rodear, rodea.
// Nunca le cierra un camino: donde no cabe, pasa como antes. Un mueble no es una pared, y esconderse detrás de una silla no salva.
import { CONFIG } from '../config/ConfiguracionJuego';
import type { CajaColision } from './Colisiones';
import type { Rejilla } from './Rejilla';

/** Lo que ocupa su cuerpo hacia cada lado, de pie (m). */
const CUERPO = 0.3;
/** Cuánto se arrima a un muro, y al borde de la celda si del otro lado se puede pasar (m, desde el borde). */
const AL_MURO = 0.32;
const AL_BORDE = 0.2;
/** En cuántos puntos por lado busco el sitio de cada celda. */
const FINURA = 9;
/** Lo que pesa apartarse del centro: con el mismo espacio, el punto más centrado. */
const DESVIO = 0.12;
/** Lo que cuesta, en celdas, atravesar un mueble de lado a lado; y con cuánto espacio ya no cuesta nada (m). */
const RODEO = 7;
const ROCE = 0.24;
/** En cuántas partes miro el tramo entre dos celdas, y qué muebles miro (m). */
const EN_EL_TRAMO = 6;
const CERCA = 1.2;

interface Paso {
  readonly x: number;
  readonly z: number;
  /** Espacio libre hasta el mueble más cercano (m); negativo, adentro. */
  readonly libre: number;
}

export class Holgura {
  private readonly pasos = new Map<number, Paso>();
  /** Lo que cuesta cada tramo entre dos celdas vecinas, por la celda a la que llega y el lado por donde entra. */
  private readonly tramos = new Map<number, number>();

  constructor(
    private readonly rejilla: Rejilla,
    private readonly cajas: () => ReadonlyArray<CajaColision | null>,
  ) {}

  /** Alguien movió un mueble: lo vuelvo a mirar. */
  olvidar(): void {
    this.pasos.clear();
    this.tramos.clear();
  }

  /** Por dónde se pasa por esa celda (y dónde se queda uno de pie en ella). */
  paso(gx: number, gy: number): Paso {
    const clave = gy * this.rejilla.ancho + gx;
    let p = this.pasos.get(clave);
    if (!p) this.pasos.set(clave, (p = this.buscar(gx, gy)));
    return p;
  }

  /** Lo que cuesta de más entrar a ella (viniendo de su vecina (ax, ay), si la hay): 0 si cabe en todo el tramo. */
  costo(gx: number, gy: number, ax = gx, ay = gy): number {
    const clave = (gy * this.rejilla.ancho + gx) * 9 + (gx - ax + 1) * 3 + (gy - ay + 1);
    let c = this.tramos.get(clave);
    if (c === undefined) {
      const [a, b] = [this.paso(ax, ay), this.paso(gx, gy)];
      let { libre } = b;
      const cajas = this.junto((a.x + b.x) / 2, (a.z + b.z) / 2);
      if (cajas.length > 0) for (let k = 1; k < EN_EL_TRAMO; k++) libre = Math.min(libre, espacio(cajas, a.x + ((b.x - a.x) * k) / EN_EL_TRAMO, a.z + ((b.z - a.z) * k) / EN_EL_TRAMO));
      c = libre >= ROCE ? 0 : (RODEO * (ROCE - Math.max(-CUERPO, libre))) / (ROCE + CUERPO);
      this.tramos.set(clave, c);
    }
    return c;
  }

  /** Los muebles que podrían estorbar cerca de ese punto. */
  private junto(x: number, z: number): CajaColision[] {
    return this.cajas().filter((c): c is CajaColision => c !== null && c.minX < x + CERCA && c.maxX > x - CERCA && c.minZ < z + CERCA && c.maxZ > z - CERCA);
  }

  /** ¿Cabe de pie ahí, sin quedar metida en un mueble? */
  cabe(gx: number, gy: number): boolean {
    return this.paso(gx, gy).libre >= CUERPO / 2;
  }

  private buscar(gx: number, gy: number): Paso {
    const r = this.rejilla;
    const [x, z] = [r.centro(gx), r.centro(gy)];
    const medio = CONFIG.celda / 2;
    const cerca = this.junto(x, z);
    const libre = espacio(cerca, x, z);
    // En el vano de una puerta se pasa por el medio.
    if (libre >= CUERPO || r.esPuerta(gx, gy)) return { x, z, libre };
    const limite = (dx: number, dy: number) => medio - (r.esTransitable(gx + dx, gy + dy) ? AL_BORDE : AL_MURO);
    const [x0, x1, z0, z1] = [-limite(-1, 0), limite(1, 0), -limite(0, -1), limite(0, 1)];
    let mejor: Paso = { x, z, libre };
    let puntaje = Math.min(libre, CUERPO);
    for (let i = 0; i < FINURA; i++) {
      for (let k = 0; k < FINURA; k++) {
        const [ox, oz] = [x0 + ((x1 - x0) * i) / (FINURA - 1), z0 + ((z1 - z0) * k) / (FINURA - 1)];
        const d = espacio(cerca, x + ox, z + oz);
        const p = Math.min(d, CUERPO) - DESVIO * Math.hypot(ox, oz);
        if (p <= puntaje) continue;
        puntaje = p;
        mejor = { x: x + ox, z: z + oz, libre: d };
      }
    }
    return mejor;
  }
}

/** A cuánto está el mueble más cercano (m); negativo, lo hondo que quedo dentro de él. */
function espacio(cajas: readonly CajaColision[], x: number, z: number): number {
  let menor = Infinity;
  for (const c of cajas) {
    const dentro = Math.min(x - c.minX, c.maxX - x, z - c.minZ, c.maxZ - z);
    menor = Math.min(menor, dentro > 0 ? -dentro : Math.hypot(Math.max(c.minX - x, 0, x - c.maxX), Math.max(c.minZ - z, 0, z - c.maxZ)));
  }
  return menor;
}
