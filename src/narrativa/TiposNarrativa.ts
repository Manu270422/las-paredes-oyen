// Aquí están las FORMAS de lo que cuenta un piso: documentos, objetivos y líneas de transcripción.
// Los textos de cada piso viven en su paquete (src/pisos/<piso>/); el motor solo conoce estas formas.
import type { IdSonido } from '../audio/TiposAudio';

/**
 * Forma de papel (cambia el modelo 3D y cómo se lee). 'nota' es un papel de pie (pegado en una puerta); 'hoja',
 * una hoja suelta acostada sobre una superficie. Las dos se leen con letra a mano.
 */
export type TipoDocumento = 'orden' | 'diario' | 'nota' | 'hoja' | 'cinta' | 'carta';

export interface Documento {
  id: string;
  titulo: string;
  tipo: TipoDocumento;
  paginas: string[];
  /** Lo que dice el indicador al mirarlo ("Leer el cuaderno"). Sin él, el de su tipo ("Leer", "Leer el diario"). */
  accion?: string;
  /** Ya está dibujado en un mueble (un libro abierto sobre un escritorio): aquí solo va dónde mirarlo. */
  dibujado?: boolean;
  /** Lo que se sigue escribiendo solo, según lo que va pasando (M26; narrativa/Renglones.ts). */
  renglones?: readonly Renglon[];
}

/** Un renglón que aparece al final de una página (contada desde 0) cuando pasó `si`, mientras no haya pasado `sin`. */
export interface Renglon {
  readonly pagina: number;
  readonly si?: string;
  readonly sin?: string;
  readonly texto: string;
  /** Va al final, en el orden en que está escrito. Los demás, en el orden en que ocurrieron. */
  readonly alFinal?: boolean;
  /** No se corre: va en el sitio en que está escrito aquí, antes que los demás (un renglón que cambia). */
  readonly fijo?: boolean;
}

/** Un objetivo se completa con una bandera de progreso. */
export interface Objetivo {
  id: string;
  texto: string;
  /** Bandera que lo completa. */
  bandera: string;
}

/** Una línea de lo que suena al reproducir una medición. */
export interface LineaTranscripcion {
  /** Segundos desde que empieza la reproducción. */
  t: number;
  texto: string;
  /** Sonido que acompaña a la línea (reproducido "desde la grabadora"). */
  sonido?: IdSonido;
  volumen?: number;
  /** Cuántas veces suena, separadas 0.36 s (los tres golpes). */
  repeticiones?: number;
  /** Captado a través del muro: suena apagado. */
  dentroPared?: boolean;
}
