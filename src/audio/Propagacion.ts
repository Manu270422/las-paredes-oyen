// Aquí decido POR DÓNDE me llega un sonido. En línea recta puede haber dos muros, pero si la puerta del pasillo está
// abierta, el sonido da la vuelta y entra por ahí: se oye en el vano, más lejos y menos apagado que a través de los
// muros. Sin esto, algo que caminaba en el pasillo sonaba "dentro" del muro de enfrente.
// Es solo para MIS oídos. Lo que oye la criatura son sus propias reglas (ia/Percepcion.ts) y no pasan por aquí.
//
// Cómo: desde mi celda recorro el piso (sin cruzar muros ni puertas cerradas) y anoto, para cada celda, cuánto se camina
// hasta ella y de dónde vengo. Con eso, para un sonido, voy de su celda hacia mí hasta la primera que tengo a la vista:
// esa es la abertura por donde entra. El recorrido se rehace pocas veces por segundo y solo si hay algo que ubicar.

/** Lo que necesito del nivel. */
export interface PlanoSonoro {
  readonly ancho: number;
  readonly alto: number;
  readonly celda: number;
  pasa(gx: number, gy: number): boolean;
  /** ¿Nada se interpone entre estos dos puntos (en metros)? */
  libre(ax: number, az: number, bx: number, bz: number): boolean;
}

export interface CaminoSonoro {
  /** Desde dónde lo oigo: en la dirección de la abertura, a la distancia que de verdad recorre. */
  x: number;
  z: number;
  /** Cuánto se apaga por dar la vuelta, en "muros" (menos de uno por esquina: doblar cuesta menos que atravesar). */
  perdida: number;
}

/** Más allá de esta distancia (m) por el camino, dar la vuelta ya no aporta nada. */
const ALCANCE = 18;
/** Lo que se pierde por doblar, y por cada metro de rodeo. */
const PERDIDA_ESQUINA = 0.35;
const PERDIDA_POR_METRO = 0.05;
const VECINAS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]] as const;

export class Propagacion {
  private pasos = new Float32Array(0);
  private vengo = new Int32Array(0);
  private origen = -1;
  private caduca = -1;

  constructor(private readonly plano: PlanoSonoro) {}

  /** Por dónde me llega lo que suena en (x, z), estando yo en (ox, oz). null: en línea recta, o no hay por dónde. */
  camino(ox: number, oz: number, x: number, z: number, ahora: number): CaminoSonoro | null {
    const p = this.plano;
    const celda = (m: number) => Math.floor(m / p.celda);
    const gx = celda(x);
    const gy = celda(z);
    if (!this.dentro(gx, gy) || !this.dentro(celda(ox), celda(oz))) return null;
    this.recorrer(celda(ox), celda(oz), ahora);
    let i = gy * p.ancho + gx;
    const total = this.pasos[i];
    if (!Number.isFinite(total)) return null;
    // Hacia mí, hasta la primera celda que veo: por ahí entra.
    const centro = (g: number) => (g + 0.5) * p.celda;
    let vista = -1;
    for (let k = 0; k < 200 && i !== this.origen; k++) {
      i = this.vengo[i];
      if (i === this.origen) break;
      if (p.libre(ox, oz, centro(i % p.ancho), centro(Math.floor(i / p.ancho)))) {
        vista = i;
        break;
      }
    }
    // Sin una celda a la vista antes de la mía (estoy pegado a la esquina): la mía misma no da dirección.
    if (vista < 0) return null;
    const vx = centro(vista % p.ancho) - ox;
    const vz = centro(Math.floor(vista / p.ancho)) - oz;
    const hasta = Math.hypot(vx, vz);
    if (hasta < 0.3) return null;
    const largo = Math.max(total * p.celda, hasta);
    const directo = Math.hypot(x - ox, z - oz);
    return { x: ox + (vx / hasta) * largo, z: oz + (vz / hasta) * largo, perdida: PERDIDA_ESQUINA + Math.max(0, largo - directo) * PERDIDA_POR_METRO };
  }

  private dentro(gx: number, gy: number): boolean {
    return gx >= 0 && gy >= 0 && gx < this.plano.ancho && gy < this.plano.alto;
  }

  private recorrer(gx: number, gy: number, ahora: number): void {
    const { ancho, alto, celda } = this.plano;
    const inicio = gy * ancho + gx;
    if (inicio === this.origen && ahora < this.caduca) return;
    this.origen = inicio;
    this.caduca = ahora + 0.25;
    if (this.pasos.length !== ancho * alto) {
      this.pasos = new Float32Array(ancho * alto);
      this.vengo = new Int32Array(ancho * alto);
    }
    this.pasos.fill(Infinity);
    this.pasos[inicio] = 0;
    // Una cola que admite revisitas: el plano es chico y las diagonales apenas desordenan las distancias.
    const cola = [inicio];
    for (let c = 0; c < cola.length; c++) {
      const i = cola[c];
      const x = i % ancho;
      const y = Math.floor(i / ancho);
      const d = this.pasos[i];
      if (d * celda > ALCANCE) continue;
      for (const [dx, dy, costo] of VECINAS) {
        const nx = x + dx;
        const ny = y + dy;
        if (!this.dentro(nx, ny) || !this.plano.pasa(nx, ny)) continue;
        // En diagonal, solo si no corto una esquina.
        if (dx && dy && (!this.plano.pasa(x + dx, y) || !this.plano.pasa(x, y + dy))) continue;
        const n = ny * ancho + nx;
        if (d + costo >= this.pasos[n] - 1e-4) continue;
        this.pasos[n] = d + costo;
        this.vengo[n] = i;
        cola.push(n);
      }
    }
  }
}
