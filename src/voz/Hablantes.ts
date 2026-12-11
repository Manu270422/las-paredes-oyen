// Aquí están las voces del juego: quién habla, con qué color sale su nombre en los subtítulos y cómo suena la voz
// sintetizada (tono, velocidad, volumen). Casi todas las voces del edificio son ELLA imitando a alguien (la mujer
// del 401, el hombre del 403, el niño del 302, Hernando por el citófono): suenan un poco mal a propósito, más lentas
// y graves que una persona. El narrador es la voz de la introducción. El locutor es la radio de la escena tras los
// créditos: una persona de verdad (hasta que la misma voz pregunta si sigues ahí).
//
// Las líneas con voz se reconocen por su forma en el guion: "Una voz de mujer, muy despacio: «...no le contestes...»".
// Lo de antes de las comillas dice quién habla; lo de adentro es lo que se dice (y lo único que se pronuncia).

export type IdHablante = 'narrador' | 'mujer' | 'hombre' | 'nino' | 'ninoGrave' | 'hernando' | 'locutor';

export interface DefHablante {
  readonly id: IdHablante;
  /** El nombre que sale en el subtítulo (en español: pasa por t() al mostrarse). */
  readonly nombre: string;
  /** Color del nombre en el subtítulo (cada voz se reconoce de un vistazo). */
  readonly color: string;
  /** Tono de la voz sintetizada (1 = normal; 0..2). */
  readonly tono: number;
  /** Velocidad (1 = normal). */
  readonly velocidad: number;
  /** Volumen relativo (0..1); se multiplica por el volumen de efectos del jugador. */
  readonly volumen: number;
  /** Qué tipo de voz del sistema prefiero, si se puede elegir. */
  readonly genero: 'femenino' | 'masculino';
}

export const HABLANTES: Record<IdHablante, DefHablante> = {
  narrador: { id: 'narrador', nombre: 'Narración', color: '#e6dccd', tono: 0.82, velocidad: 0.9, volumen: 0.95, genero: 'masculino' },
  mujer: { id: 'mujer', nombre: 'Voz de mujer', color: '#c8a2d8', tono: 0.95, velocidad: 0.62, volumen: 0.6, genero: 'femenino' },
  hombre: { id: 'hombre', nombre: 'Voz de hombre', color: '#8fb3c9', tono: 0.55, velocidad: 0.75, volumen: 0.7, genero: 'masculino' },
  nino: { id: 'nino', nombre: 'Voz de niño', color: '#e8c46a', tono: 1.75, velocidad: 0.92, volumen: 0.6, genero: 'femenino' },
  ninoGrave: { id: 'ninoGrave', nombre: 'La misma voz', color: '#d24a3c', tono: 0.35, velocidad: 0.68, volumen: 0.75, genero: 'masculino' },
  hernando: { id: 'hernando', nombre: 'Hernando (citófono)', color: '#a9b98c', tono: 0.7, velocidad: 0.82, volumen: 0.75, genero: 'masculino' },
  locutor: { id: 'locutor', nombre: 'Radio', color: '#b9c3cc', tono: 1, velocidad: 1.02, volumen: 0.6, genero: 'masculino' },
};

export interface LineaConVoz {
  hablante: DefHablante;
  /** Lo que va antes de la cita ("Una voz de mujer, muy despacio:"). */
  descripcion: string;
  /** Lo que se dice: lo único que se pronuncia. */
  cita: string;
  /** Lo que sigue a la cita, si hay. */
  resto: string;
}

/** Reconozco quién habla por la descripción (en español, el texto fuente del guion). */
export function hablanteDe(descripcionEs: string): DefHablante | null {
  const d = descripcionEs.toLowerCase();
  if (!d.includes('voz')) return null;
  if (d.includes('la misma voz')) return HABLANTES.ninoGrave;
  if (d.includes('niño')) return HABLANTES.nino;
  if (d.includes('mujer')) return HABLANTES.mujer;
  if (d.includes('hernando')) return HABLANTES.hernando;
  if (d.includes('locutor')) return HABLANTES.locutor;
  if (d.includes('hombre')) return HABLANTES.hombre;
  return null;
}

/** Separo descripción, cita y resto. Acepto «...» (español) y “...” (inglés). */
export function separarCita(texto: string): { descripcion: string; cita: string; resto: string } | null {
  const m = /^([\s\S]*?)[«“]([\s\S]+?)[»”]([\s\S]*)$/.exec(texto);
  if (!m) return null;
  return { descripcion: m[1].trim(), cita: m[2].trim(), resto: m[3].trim() };
}

/**
 * ¿Esta línea del guion tiene voz? La reconozco en el texto ESPAÑOL (la fuente) y la separo en el texto ya
 * traducido (el que se muestra y se dice).
 */
export function lineaConVoz(textoEs: string, textoMostrado: string): LineaConVoz | null {
  const fuente = separarCita(textoEs);
  if (!fuente) return null;
  const hablante = hablanteDe(fuente.descripcion);
  if (!hablante) return null;
  const mostrada = separarCita(textoMostrado) ?? fuente;
  return { hablante, ...mostrada };
}
