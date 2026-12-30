// Aquí sé en qué celdas del piso no se queda ella por su cuenta (B6): los umbrales de las puertas, la boca del ascensor, la escalera,
// la marca donde se graba, la salida, y donde hay algo que hay que leer, recoger o usar. Pasar, pasa: es su casa. Lo que no hace es
// elegirlos para esperar de pie, porque desde ahí no asusta: estorba.
// Cuenta dónde se queda DE VERDAD (M28): junto a un mueble no espera en el centro de la celda, sino en su punto de paso (Holgura), y
// ese puede quedar más cerca de la nota que hay que leer que el centro.
import type { Rejilla } from './Rejilla';

/** Un punto que hay que poder usar, en metros. `radio`: hasta qué distancia del centro de una celda la tomo como suya. */
export interface PuntoObligado {
  readonly x: number;
  readonly z: number;
  readonly radio: number;
}

export class SitiosDePaso {
  private readonly umbrales = new Set<number>();
  /** Lo ya mirado, por celda. Se olvida cuando alguien mueve un mueble. */
  private readonly vistas = new Map<number, boolean>();

  constructor(
    private readonly rejilla: Rejilla,
    puertas: ReadonlyArray<{ readonly gx: number; readonly gy: number }>,
    private readonly puntos: readonly PuntoObligado[],
    /** Dónde se queda ella de pie en esa celda. */
    private readonly paso: (gx: number, gy: number) => { readonly x: number; readonly z: number },
  ) {
    for (const p of puertas) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) this.umbrales.add((p.gy + dy) * rejilla.ancho + p.gx + dx);
  }

  olvidar(): void {
    this.vistas.clear();
  }

  /** ¿Quedarse ahí estorbaría? */
  estorba(gx: number, gy: number): boolean {
    const { rejilla } = this;
    if (!rejilla.esTransitable(gx, gy)) return false;
    const clave = gy * rejilla.ancho + gx;
    if (this.umbrales.has(clave)) return true;
    let si = this.vistas.get(clave);
    if (si === undefined) {
      const [cx, cz, p] = [rejilla.centro(gx), rejilla.centro(gy), this.paso(gx, gy)];
      si = this.puntos.some(({ x, z, radio }) => Math.hypot(cx - x, cz - z) <= radio || Math.hypot(p.x - x, p.z - z) <= radio);
      this.vistas.set(clave, si);
    }
    return si;
  }
}
