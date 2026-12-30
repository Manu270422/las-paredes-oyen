// Aquí decido la resolución dinámica: baja sola si el equipo no mantiene los fotogramas y vuelve a subir si le sobra.
// Cambios de M20, después de medir en el teléfono (en Baja caía a 520 × 234 y se quedaba ahí):
// - Mido con la MEDIANA de la ventana, no con el promedio: un tirón suelto (una puerta que estrena un cuarto) no es que
//   el equipo no pueda, y ya no cuesta nitidez.
// - Si bajar no mejora nada, el problema no son los píxeles (es el procesador): devuelvo la nitidez y espero antes de
//   volver a probar.
// - Si subir la dañó, no lo repito enseguida: cada fracaso alarga la espera. Así no respira arriba y abajo.
// Es pura cuenta (sin navegador) para poder probarla.

export const RESOLUCION = {
  minima: 0.5,
  /** Segundos de cada ventana. */
  ventana: 2,
  /** Sin límite de fotogramas: por debajo de ~40 baja; por encima de ~57 sube. */
  lento: 1 / 40,
  rapido: 1 / 57,
  /** Con límite, en proporción a él: 27 y 29 de 30. */
  lentoConLimite: 0.9,
  rapidoConLimite: 0.965,
  bajar: 0.1,
  subir: 0.05,
  /** Bajar un paso tiene que ahorrar al menos esto del fotograma para que valga la pena. */
  mejoraMinima: 0.04,
  /** Ventanas de espera después de un intento que no sirvió (se duplica cada vez, hasta el máximo). */
  espera: 8,
  esperaMaxima: 64,
} as const;

export class ResolucionDinamica {
  private escala = 1;
  private tiempo = 0;
  private muestras: number[] = [];
  /** El último cambio, mientras no sé si sirvió. */
  private prueba: { antes: number; mediana: number; sube: boolean } | null = null;
  private esperaSubir = 0;
  private esperaBajar = 0;
  private castigo: number = RESOLUCION.espera;

  /** Entre 0.5 y 1. */
  get actual(): number {
    return this.escala;
  }

  /**
   * Cuánto queda por bajar, para quien decide el nivel de calidad: si ya sé que bajar no ayuda, no queda nada (y lo que
   * toca es quitar trabajo: un nivel menos).
   */
  get margen(): number {
    return this.esperaBajar > 0 ? RESOLUCION.minima : this.escala;
  }

  reiniciar(): void {
    this.escala = 1;
    this.tiempo = 0;
    this.muestras = [];
    this.prueba = null;
    this.esperaSubir = 0;
    this.esperaBajar = 0;
    this.castigo = RESOLUCION.espera;
  }

  /** Cuento un fotograma. Devuelvo true si la escala cambió. `limite`: fotogramas por segundo pedidos (0 = sin límite). */
  medir(dtReal: number, limite: number): boolean {
    // Un salto enorme (la pestaña oculta, el sistema que congela la app) no es el rendimiento del juego.
    if (dtReal <= 0 || dtReal > 0.25) return false;
    this.tiempo += dtReal;
    this.muestras.push(dtReal);
    if (this.tiempo < RESOLUCION.ventana) return false;
    const orden = this.muestras.sort((a, b) => a - b);
    const mediana = orden[Math.floor(orden.length / 2)];
    this.tiempo = 0;
    this.muestras = [];
    const antes = this.escala;
    this.decidir(mediana, limite);
    return Math.abs(this.escala - antes) > 0.001;
  }

  private decidir(mediana: number, limite: number): void {
    const lento = limite > 0 ? 1 / (limite * RESOLUCION.lentoConLimite) : RESOLUCION.lento;
    const rapido = limite > 0 ? 1 / (limite * RESOLUCION.rapidoConLimite) : RESOLUCION.rapido;
    this.esperaSubir = Math.max(0, this.esperaSubir - 1);
    this.esperaBajar = Math.max(0, this.esperaBajar - 1);
    const p = this.prueba;
    this.prueba = null;
    if (p?.sube && mediana > lento) {
      // Subir lo dañó: vuelvo a donde estaba y tardo más en reintentarlo.
      this.escala = p.antes;
      this.esperaSubir = this.castigar();
      return;
    }
    if (p && !p.sube && mediana > lento && mediana > p.mediana * (1 - RESOLUCION.mejoraMinima)) {
      // Bajar no ahorró nada: no son los píxeles. Devuelvo la nitidez.
      this.escala = p.antes;
      this.esperaBajar = this.castigar();
      this.esperaSubir = this.esperaBajar;
      return;
    }
    if (mediana > lento) {
      if (this.esperaBajar === 0) this.mover(-RESOLUCION.bajar, mediana);
    } else if (mediana < rapido && this.esperaSubir === 0) this.mover(RESOLUCION.subir, mediana);
  }

  private mover(cuanto: number, mediana: number): void {
    const nueva = Math.min(1, Math.max(RESOLUCION.minima, Math.round((this.escala + cuanto) * 100) / 100));
    if (nueva === this.escala) return;
    this.prueba = { antes: this.escala, mediana, sube: cuanto > 0 };
    this.escala = nueva;
  }

  private castigar(): number {
    const espera = this.castigo;
    this.castigo = Math.min(RESOLUCION.esperaMaxima, this.castigo * 2);
    return espera;
  }
}
