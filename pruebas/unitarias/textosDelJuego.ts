// Saco del código fuente los textos que puede ver o escuchar el jugador: toda cadena entre comillas que parece una
// frase en español. Lo usa catalogoIngles.test.ts para exigir que cada uno tenga su traducción inglesa.
//
// Es un filtro por forma, no un analizador de TypeScript: deja fuera ids, rutas, clases CSS y los mensajes para
// desarrolladores (errores, consola, problemas de los catálogos), que el jugador nunca ve. Lo que se cuele y no sea
// para el jugador va a IGNORADOS en la prueba, con su razón.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

/** Archivos que solo producen mensajes para quien programa (validaciones de los catálogos de pisos). */
const ARCHIVOS_DE_DESARROLLO = [
  'src/pisos/EnlacesEscalera.ts',
  'src/pisos/EnlacesAscensor.ts',
  'src/mundo/HuecoEscalera.ts',
  'src/i18n/',
  'src/telemetria/',
  'src/creador/', // el modo creador solo existe en `npm run dev`: el jugador nunca lo ve
];

/** Los catálogos ingleses de los pisos y de la intro: sus valores son la traducción, no textos fuente. */
const CATALOGO_INGLES = /^src\/pisos\/(.+\/)?ingles[A-Za-z]*\.ts$/;

/** Líneas que son para desarrolladores aunque tengan frases. */
const LINEA_DE_DESARROLLO = /throw new Error|new Error\(|console\.(warn|error|log|info)|problemas\.push|fallar\(/;

function archivosDe(carpeta: string): string[] {
  return readdirSync(carpeta).flatMap((nombre) => {
    const ruta = join(carpeta, nombre);
    if (statSync(ruta).isDirectory()) return archivosDe(ruta);
    return ruta.endsWith('.ts') ? [ruta] : [];
  });
}

/** Quito los comentarios sin mover los saltos de línea (y sin romper cadenas que contengan // como URLs). */
function sinComentarios(texto: string): string {
  let salida = '';
  let i = 0;
  let enCadena: string | null = null;
  while (i < texto.length) {
    const c = texto[i];
    const siguiente = texto[i + 1];
    if (enCadena) {
      salida += c;
      if (c === '\\') {
        salida += siguiente ?? '';
        i += 2;
        continue;
      }
      if (c === enCadena) enCadena = null;
      i++;
      continue;
    }
    if (c === '/' && siguiente === '/') {
      while (i < texto.length && texto[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && siguiente === '*') {
      i += 2;
      while (i < texto.length && !(texto[i] === '*' && texto[i + 1] === '/')) {
        if (texto[i] === '\n') salida += '\n';
        i++;
      }
      i += 2;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') enCadena = c;
    salida += c;
    i++;
  }
  return salida;
}

/** Deshago los escapes de una cadena de JavaScript (\n, \', \\, á...). */
function desescapar(cuerpo: string): string {
  return cuerpo.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)/g, (_m, e: string) => {
    if (e === 'n') return '\n';
    if (e === 't') return '\t';
    if (e === 'r') return '\r';
    if (e.startsWith('u{')) return String.fromCodePoint(parseInt(e.slice(2, -1), 16));
    if (e.startsWith('u') && e.length === 5) return String.fromCharCode(parseInt(e.slice(1), 16));
    if (e.startsWith('x') && e.length === 3) return String.fromCharCode(parseInt(e.slice(1), 16));
    return e;
  });
}

/** ¿Parece una frase para una persona? (y no un id, una ruta, una clase CSS o un fragmento de código). */
export function pareceFrase(texto: string): boolean {
  const limpio = texto.trim();
  if (limpio.length < 2) return false;
  if (!/[a-záéíóúñ]/i.test(limpio)) return false;
  if (/^[a-z0-9_:.\/-]+$/.test(limpio)) return false; // ids, rutas, banderas: "leyo:orden", "audio/x.ogg"
  if (/^[a-z][a-zA-Z0-9]*$/.test(limpio)) return false; // identificadores sueltos
  if (/^[.#]?[a-z0-9_-]+(__[a-z0-9-]+)?(--[a-z0-9-]+)?( [.#]?[a-z0-9_-]+(__[a-z0-9-]+)?(--[a-z0-9-]+)?)*$/.test(limpio)) return false; // clases CSS
  if (/[<>]/.test(limpio) && /<\/?[a-z]/.test(limpio)) return false; // HTML (sus textos se miran aparte)
  if (/^(rgba?|hsla?|url|calc|translate|var)\(/.test(limpio)) return false;
  if (/^\[[a-z-]+(=.*)?\]$/.test(limpio)) return false; // selectores de atributo
  // Una frase tiene un espacio, una mayúscula inicial, tilde/ñ o signos de español.
  return /\s/.test(limpio) || /^[A-ZÁÉÍÓÚÑ¿¡«\[(]/.test(limpio) || /[áéíóúñ¿¡]/i.test(limpio);
}

export interface TextoEncontrado {
  archivo: string;
  linea: number;
  texto: string;
  /** Cadena con ${...}: la convierto en plantilla con {0}, {1}... */
  plantilla: boolean;
}

/** Todos los textos con forma de frase de src/, con su archivo y línea. */
export function textosDelJuego(raiz: string): TextoEncontrado[] {
  const encontrados: TextoEncontrado[] = [];
  const archivos = archivosDe(join(raiz, 'src')).map((r) => relative(raiz, r).split(sep).join('/'));
  for (const archivo of archivos) {
    if (ARCHIVOS_DE_DESARROLLO.some((a) => archivo.startsWith(a)) || CATALOGO_INGLES.test(archivo)) continue;
    const codigo = sinComentarios(readFileSync(join(raiz, archivo), 'utf8'));
    const lineas = codigo.split('\n');
    const patron = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
    let m: RegExpExecArray | null;
    while ((m = patron.exec(codigo))) {
      const linea = codigo.slice(0, m.index).split('\n').length;
      if (LINEA_DE_DESARROLLO.test(lineas[linea - 1] ?? '')) continue;
      // Los import y export ... from: rutas.
      if (/^\s*(import|export)\b.*from\s*$/.test((lineas[linea - 1] ?? '').slice(0, (lineas[linea - 1] ?? '').indexOf(m[0])))) continue;
      const cuerpo = m[1] ?? m[2] ?? m[3] ?? '';
      const esPlantilla = m[3] !== undefined && cuerpo.includes('${');
      let texto = desescapar(cuerpo);
      if (esPlantilla) {
        let n = 0;
        texto = texto.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, () => `{${n++}}`);
        // Una plantilla que es solo variables y HTML no es una frase.
        if (!pareceFrase(texto.replace(/\{\d+\}/g, ''))) continue;
      } else if (!pareceFrase(texto)) continue;
      encontrados.push({ archivo, linea, texto, plantilla: esPlantilla });
    }
  }
  return encontrados;
}
