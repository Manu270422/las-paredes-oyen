// Aquí está el idioma del juego. El texto fuente es el español (así se escribió todo: guiones, documentos, menús);
// el inglés es un catálogo que traduce cada texto español a su versión inglesa (catalogo/).
//
// Traduzco donde el texto se MUESTRA, no donde se escribe:
// - t(texto) para lo que no pasa por la pantalla o se arma por partes (la voz, los subtítulos palabra por palabra,
//   las pistas con teclas);
// - TraductorDOM para todo lo demás: cualquier texto que entre a la interfaz se traduce solo, y al cambiar de
//   idioma se retraduce lo que ya está en pantalla. Así un piso nuevo no tiene que acordarse de traducir nada:
//   basta con agregar sus textos al catálogo (la prueba catalogoIngles.test.ts avisa de los que falten).
// Las plantillas cubren los textos con partes variables ("Faltan {n} hojas"): lo capturado se traduce también.
import { CATALOGO_EN, PLANTILLAS_EN } from './catalogo';

export type Idioma = 'es' | 'en';

export const IDIOMAS: readonly Idioma[] = ['es', 'en'];

/** Cómo se llama cada idioma en su propio idioma (para el selector: quien no lee español debe encontrar el suyo). */
export const NOMBRE_IDIOMA: Record<Idioma, string> = { es: 'Español', en: 'English' };

export function esIdioma(valor: unknown): valor is Idioma {
  return typeof valor === 'string' && (IDIOMAS as readonly string[]).includes(valor);
}

/** El idioma del sistema, si es uno de los del juego; si no, inglés (el más entendido de los dos fuera de casa). */
export function idiomaDelSistema(): Idioma {
  if (typeof navigator === 'undefined') return 'es';
  const lista = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const etiqueta of lista) {
    const base = (etiqueta ?? '').toLowerCase().split('-')[0];
    if (esIdioma(base)) return base;
  }
  return 'en';
}

let actual: Idioma = 'es';
const oyentes = new Set<(idioma: Idioma) => void>();

export function idiomaActual(): Idioma {
  return actual;
}

export function fijarIdioma(idioma: Idioma): void {
  if (idioma === actual) return;
  actual = idioma;
  cache.clear();
  if (typeof document !== 'undefined') document.documentElement.lang = idioma;
  for (const oyente of oyentes) oyente(idioma);
}

/** Me suscribo a los cambios de idioma. Devuelvo la función para desuscribirme. */
export function alCambiarIdioma(oyente: (idioma: Idioma) => void): () => void {
  oyentes.add(oyente);
  return () => oyentes.delete(oyente);
}

interface PlantillaCompilada {
  patron: RegExp;
  nombres: string[];
  destino: string;
}

/** "Faltan {n} hojas" → /^Faltan (.+?) hojas$/ con sus nombres, para reemplazar en el destino inglés. */
export function compilarPlantilla(origen: string, destino: string): PlantillaCompilada {
  const nombres: string[] = [];
  const partes = origen.split(/(\{[a-zA-Z0-9_]+\})/);
  let fuente = '^';
  for (const parte of partes) {
    const marca = /^\{([a-zA-Z0-9_]+)\}$/.exec(parte);
    if (marca) {
      nombres.push(marca[1]);
      fuente += '([\\s\\S]+?)';
    } else {
      fuente += parte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
  }
  return { patron: new RegExp(fuente + '$'), nombres, destino };
}

let plantillas: PlantillaCompilada[] | null = null;
const cache = new Map<string, string>();
/** El catálogo en un Map (un objeto respondería a "constructor" o "toString"), más lo que registran los pisos. */
const catalogo = new Map<string, string>(Object.entries(CATALOGO_EN));

/**
 * Sumo traducciones al catálogo. Lo usan los pisos (su inglés vive en su carpeta: el motor no conoce su contenido) y
 * la intro. Si una clave ya estaba, gana la nueva.
 */
export function registrarCatalogo(entradas: Readonly<Record<string, string>>): void {
  for (const [es, en] of Object.entries(entradas)) catalogo.set(es, en);
  cache.clear();
}
const TOPE_CACHE = 4000;

/** Traduzco conservando los espacios de los bordes (un trozo capturado o unido puede traerlos). */
function traducirConBordes(texto: string, profundidad: number): string | null {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(texto)!;
  if (!m[2]) return texto;
  const traducido = traducirIngles(m[2], profundidad);
  return traducido === null ? null : m[1] + traducido + m[3];
}

function traducirIngles(texto: string, profundidad: number): string | null {
  const exacta = catalogo.get(texto);
  if (exacta !== undefined) return exacta;
  // Un objetivo metido a mitad de frase va en minúscula ("Antes: lee la orden..."): lo busco con mayúscula.
  const primera = texto.charAt(0);
  if (primera !== primera.toUpperCase()) {
    const conMayuscula = catalogo.get(primera.toUpperCase() + texto.slice(1));
    if (conMayuscula !== undefined) return conMayuscula.charAt(0).toLowerCase() + conMayuscula.slice(1);
  }
  if (profundidad > 3) return null;
  // Las más largas primero: "Ahora juegas en {0}. La partida se guarda..." antes que "Ahora juegas en {0}.".
  plantillas ??= PLANTILLAS_EN.map(([es, en]) => compilarPlantilla(es, en)).sort((a, b) => b.patron.source.length - a.patron.source.length);
  for (const p of plantillas) {
    const m = p.patron.exec(texto);
    if (!m) continue;
    let resultado = p.destino;
    p.nombres.forEach((nombre, i) => {
      const capturado = m[i + 1];
      resultado = resultado.split(`{${nombre}}`).join(traducirConBordes(capturado, profundidad + 1) ?? capturado);
    });
    return resultado;
  }
  // Las líneas armadas con " · " (el resumen de un piso): traduzco cada parte.
  if (texto.includes(' · ')) {
    const partes = texto.split(' · ');
    const traducidas = partes.map((parte) => traducirConBordes(parte, profundidad + 1));
    if (traducidas.some((x) => x !== null)) return traducidas.map((x, i) => x ?? partes[i]).join(' · ');
  }
  return null;
}

/** ¿Hay traducción inglesa para este texto español? (para las pruebas y para avisar en desarrollo). */
export function tieneTraduccion(texto: string): boolean {
  return traducirIngles(texto.trim(), 0) !== null;
}

/**
 * Traduzco un texto escrito en español al idioma actual. Conservo los espacios de los bordes (el DOM los usa).
 * Si no hay traducción, devuelvo el original: un texto en español es mejor que un hueco.
 */
export function t(texto: string): string {
  if (actual === 'es' || !texto) return texto;
  const enCache = cache.get(texto);
  if (enCache !== undefined) return enCache;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(texto)!;
  const nucleo = m[2];
  let resultado = texto;
  if (nucleo && /[A-Za-zÁÉÍÓÚÑáéíóúñ¿¡]/.test(nucleo)) {
    const traducido = traducirIngles(nucleo, 0);
    if (traducido !== null) resultado = m[1] + traducido + m[3];
  }
  if (cache.size > TOPE_CACHE) cache.clear();
  cache.set(texto, resultado);
  return resultado;
}
