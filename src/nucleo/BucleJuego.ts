// Aquí está el latido del juego: el bucle que se ejecuta cada fotograma.
//
// El TIEMPO DEL JUEGO tiene que ir al paso del tiempo real, porque el audio (Web Audio) y la voz corren en tiempo
// real: si el juego se atrasa, los pasos, los guiones y los subtítulos se desincronizan de lo que suena.
// Antes limitaba cada fotograma a 1/20 s: un celular a 12 FPS jugaba en cámara lenta (al 60 %) mientras el audio
// seguía a velocidad normal. Ahora separo SIMULAR de DIBUJAR: si un fotograma tardó más que el paso máximo, simulo
// varios pasos cortos (así nunca hay un salto enorme que atraviese paredes) y dibujo una sola vez.
// Solo un tirón de más de ATRASO_MAXIMO (cambio de pestaña, el sistema que congela la app) se pierde: eso no se
// recupera, se descarta.

import { saltarFotograma } from '../render/RitmoFotogramas';
import { cerrarEtapa } from './EtapasCarga';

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

/**
 * Fallos seguidos (sin un solo fotograma completo entre ellos) con los que me rindo: un tropiezo suelto no detiene el
 * juego (CX-15), pero un fallo permanente no puede quedarse dando vueltas en silencio (CX-18).
 */
export const FALLOS_SEGUIDOS_MAXIMOS = 8;

export interface FalloBucle {
  /** El primero de la racha: los siguientes suelen ser consecuencia suya. */
  readonly primero: unknown;
  readonly donde: 'simular' | 'dibujar';
  readonly cuantos: number;
}

let alRendirse: ((fallo: FalloBucle, seguir: () => void) => void) | null = null;
/** Quién atiende el fallo permanente (la pantalla de rescate, desde main.ts). */
export function atenderFalloDelBucle(atender: typeof alRendirse): void {
  alRendirse = atender;
}

export class BucleJuego {
  private idAnimacion = 0;
  private ultimo = 0;
  private corriendo = false;
  private fallos = 0;
  private primero: { causa: unknown; donde: FalloBucle['donde'] } | null = null;
  /** El último dibujo falló: hasta que uno salga bien no simulo, para que el mundo no avance a ciegas. */
  private sinDibujar = false;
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
    cerrarEtapa('sombreadores');
    this.ultimo = performance.now();
    const paso = (ahora: number) => {
      if (!this.corriendo) return;
      if (saltarFotograma(ahora - this.ultimo)) {
        this.idAnimacion = requestAnimationFrame(paso);
        return;
      }
      this.dtReal = Math.max(0, (ahora - this.ultimo) / 1000);
      this.ultimo = ahora;
      // Una excepción suelta no deja el juego congelado para siempre (CX-15): el error sale igual en la consola y sigo.
      // Si se repite sin un solo fotograma completo en medio, me detengo y lo digo (CX-18).
      let donde: FalloBucle['donde'] = 'simular';
      try {
        const { pasos, dt } = repartirPasos(this.dtReal, this.pasoMaximo);
        if (!this.sinDibujar) for (let i = 0; i < pasos; i++) this.alSimular(dt);
        donde = 'dibujar';
        const simulado = this.sinDibujar ? 0 : dt * pasos;
        this.sinDibujar = true;
        this.alDibujar(simulado, this.dtReal);
        this.sinDibujar = false;
        this.fallos = 0;
        this.primero = null;
      } catch (causa) {
        this.primero ??= { causa, donde };
        if (++this.fallos >= FALLOS_SEGUIDOS_MAXIMOS) this.rendirme();
        throw causa;
      } finally {
        if (this.corriendo) this.idAnimacion = requestAnimationFrame(paso);
      }
    };
    this.idAnimacion = requestAnimationFrame(paso);
  }

  private rendirme(): void {
    const fallo: FalloBucle = { primero: this.primero?.causa, donde: this.primero?.donde ?? 'simular', cuantos: this.fallos };
    this.fallos = 0;
    this.primero = null;
    if (!alRendirse) return;
    this.detener();
    alRendirse(fallo, () => this.iniciar());
  }

  detener(): void {
    this.corriendo = false;
    cancelAnimationFrame(this.idAnimacion);
  }
}
