// Aquí está el latido del juego: el bucle que se ejecuta cada fotograma.
//
// El TIEMPO DEL JUEGO tiene que ir al paso del tiempo real, porque el audio (Web Audio) y la voz corren en tiempo
// real: si el juego se atrasa, los pasos, los guiones y los subtítulos se desincronizan de lo que suena.
// Antes limitaba cada fotograma a 1/20 s: un celular a 12 FPS jugaba en cámara lenta (al 60 %) mientras el audio
// seguía a velocidad normal. Ahora separo SIMULAR de DIBUJAR: si un fotograma tardó más que el paso máximo, simulo
// varios pasos cortos (así nunca hay un salto enorme que atraviese paredes) y dibujo una sola vez.
// Solo un tirón de más de ATRASO_MAXIMO (cambio de pestaña, el sistema que congela la app) se pierde: eso no se
// recupera, se descarta.

export type FuncionSimular = (dt: number) => void;
export type FuncionDibujar = (dt: number, dtReal: number) => void;

/** Lo más que recupero de un fotograma lento (segundos). Por encima es un tirón: se descarta. */
export const ATRASO_MAXIMO = 0.25;
/** Lo más que simulo por fotograma, para que un equipo lento no entre en espiral (más pasos → más lento). */
export const PASOS_MAXIMOS = 5;

/** Reparto un fotograma real en pasos de simulación iguales y no más largos que pasoMaximo. */
export function repartirPasos(dtReal: number, pasoMaximo: number): { pasos: number; dt: number } {
  const total = Math.min(Math.max(0, dtReal), ATRASO_MAXIMO, pasoMaximo * PASOS_MAXIMOS);
  const pasos = Math.max(1, Math.ceil(total / pasoMaximo - 1e-9));
  return { pasos, dt: total / pasos };
}

export class BucleJuego {
  private idAnimacion = 0;
  private ultimo = 0;
  private corriendo = false;
  /** Duración del último fotograma real (para medir rendimiento). */
  dtReal = 0;

  constructor(
    private readonly alSimular: FuncionSimular,
    private readonly alDibujar: FuncionDibujar,
    private readonly pasoMaximo = 1 / 20,
  ) {}

  iniciar(): void {
    if (this.corriendo) return;
    this.corriendo = true;
    this.ultimo = performance.now();
    const paso = (ahora: number) => {
      if (!this.corriendo) return;
      this.dtReal = Math.max(0, (ahora - this.ultimo) / 1000);
      this.ultimo = ahora;
      const { pasos, dt } = repartirPasos(this.dtReal, this.pasoMaximo);
      for (let i = 0; i < pasos; i++) this.alSimular(dt);
      this.alDibujar(dt * pasos, this.dtReal);
      this.idAnimacion = requestAnimationFrame(paso);
    };
    this.idAnimacion = requestAnimationFrame(paso);
  }

  detener(): void {
    this.corriendo = false;
    cancelAnimationFrame(this.idAnimacion);
  }
}
