// El inglés no se queda atrás: cada texto que el jugador puede ver u oír tiene su traducción, y la traducción
// respeta lo que el juego necesita de ella (las teclas {…}, las comillas de las voces, nada de signos españoles).
//
// Si esta prueba falla porque se agregó o cambió un texto español, hay que agregarlo al catálogo
// (src/i18n/catalogo/). Si lo que encontró no es para el jugador, va a IGNORADOS con su razón.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { textosDelJuego } from './textosDelJuego';
import { CATALOGO_EN, PLANTILLAS_EN } from '../../src/i18n/catalogo';
// El catálogo de pisos registra al cargarse el inglés de cada piso y el de la intro (como en el juego).
import { PISOS } from '../../src/pisos/catalogo';
import { INGLES_INTRO } from '../../src/pisos/inglesIntro';
import { tieneTraduccion } from '../../src/i18n/Idioma';
import { separarCita } from '../../src/voz/Hablantes';

/** Textos con forma de frase que el jugador nunca lee, o que se quedan en español a propósito. */
const IGNORADOS: ReadonlyArray<{ patron: RegExp; razon: string }> = [
  { patron: /^(Key[A-Z]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)?|Control(Left|Right)|Escape|Enter|NumpadEnter|Space|Tab)$/, razon: 'códigos de tecla del navegador' },
  { patron: /^(Esc|RB|LB|L3|Start)$/, razon: 'nombres de teclas y botones del mando: iguales en inglés' },
  { patron: /^\(pointer: coarse\)$|^\[data-navegable\]/, razon: 'consultas CSS y selectores' },
  { patron: /(sans-serif|monospace|cursive)$/, razon: 'familias tipográficas' },
  { patron: /^EXT_|^YXZ$|^HRTF$|^TextToSpeech$/, razon: 'extensiones de WebGL, órdenes de rotación y nombres de API' },
  { patron: /\b(uniform|varying|gl_FragColor|gl_Position|diffuseColor|vec[234]|vQue|NUM_SPOT_LIGHTS)\b/, razon: 'código GLSL' },
  { patron: /^radial-gradient\(/, razon: 'un fondo CSS (el del lector, con las manos puestas)' },
  { patron: /^niño$/, razon: 'palabra que se busca en la descripción española de una voz (Hablantes.hablanteDe)' },
  { patron: /^[a-z-]+:[^;]+(;[a-z-]+:[^;]+)+$/, razon: 'estilos CSS en línea (las pantallas de emergencia no dependen de la hoja de estilos)' },
  { patron: /^(el obrero no arrancó|no contestó a tiempo)$/, razon: 'motivos del taller de texturas: van a la consola, para quien programa' },
  {
    patron: /^(página cerrada|cerrada en segundo plano|cortada de golpe|último latido: |lo último en la partida: |la sesión anterior se cortó|última señal a las|el audio (se cortó|dice que suena|no vuelve solo|volvió)|error del dispositivo de audio|cambiaron los dispositivos de audio|memoria \(MB\)|la página (se congeló|se ocultó|volvió a verse)|la tarjeta gráfica (perdió|recuperó) el contexto|el contexto gráfico no volvió)|^reloj \{0\} s$/,
    razon: 'el registro técnico (M29): solo se lee en el modo creador, en español',
  },
  {
    patron: /^(EL TE OYE|NO LE|CONTESTE|HUYE|ESCAPA|VIENE|POR TI|QUE NADIE|SALGA|MENTIROSO|Andrés 4 años|\d años|4 PERSONAS|300 KG|MARZO|Dios bendiga|este hogar|Cierre siempre\.|Si tocan,|no abra\.|Y no mire\.|EL OÍDO|hoy mi mamá me midió|EDIFICIO ALMENDROS|ADMINISTRACION|CERRADO|CLAUSURA|NO PASE|EDIFICIO ALM_NDROS|PELIGRO|EDIFICIO EN DEMOLICIÓN|Constructora Horizonte S\.A\.S\.|las paredes oyen|DROGUERÍA|MISCELÁNEA|SE ARRIENDA)$/,
    razon:
      'texto pintado en las texturas del edificio (pintadas, estaturas, la placa del ascensor, los papeles pegados en las paredes, los letreros de la calle): es parte del mundo, que está en Bucaramanga, y se pinta una sola vez al cargar. Su sentido lo repiten en inglés los documentos y subtítulos',
  },
];

function ignorado(texto: string): boolean {
  return IGNORADOS.some((i) => i.patron.test(texto));
}

const encontrados = textosDelJuego(process.cwd());

/** Todas las traducciones: las del motor, las de cada piso y las de la intro. */
const TODO_EL_CATALOGO: Record<string, string> = Object.assign({}, CATALOGO_EN, INGLES_INTRO, ...PISOS.map((p) => p.ingles ?? {}));

describe('El catálogo inglés cubre todos los textos del juego', () => {
  it('encuentra los textos (si no, el extractor se rompió y la prueba no prueba nada)', () => {
    expect(encontrados.length).toBeGreaterThan(400);
  });

  it('cada texto para el jugador tiene traducción', () => {
    const faltan = new Set<string>();
    for (const { texto, archivo, linea } of encontrados) {
      if (ignorado(texto.trim())) continue;
      // Un pedazo que se pega a otro con " · " (la línea de un piso en el final) se traduce por partes.
      const limpio = texto.replace(/^\s*·\s*/, '');
      if (!tieneTraduccion(texto) && !tieneTraduccion(limpio)) faltan.add(`${archivo}:${linea}  ${JSON.stringify(texto)}`);
    }
    expect([...faltan]).toEqual([]);
  });

  it('cada ignorado sigue existiendo (si un texto se fue, su excepción también)', () => {
    const textos = encontrados.map((e) => e.texto.trim());
    for (const i of IGNORADOS) expect(textos.some((t) => i.patron.test(t)), i.razon).toBe(true);
  });

  it('cada piso trae su inglés', () => {
    for (const piso of PISOS) expect(Object.keys(piso.ingles ?? {}).length, piso.id).toBeGreaterThan(20);
  });

  it('el catálogo no guarda textos que ya no existen (salvo los que se arman en tiempo de juego)', () => {
    const textos = new Set(encontrados.map((e) => e.texto.trim()));
    // Lo que no aparece literal en el código: partes de frases compuestas y textos de index.html.
    const ARMADOS = new Set([
      'Las Paredes Oyen', 'Las paredes', 'oyen', 'LAS PAREDES OYEN', 'Vista del juego',
      '🎧 Usa audífonos · Lo que ocurre en el 402 sigue escuchando...',
      'La partida se guarda desde el próximo punto de control.', 'Tu partida guardada no se toca.', 'nunca lo pasaste tan rápido',
    ]);
    const huerfanos = Object.keys(TODO_EL_CATALOGO).filter((es) => !textos.has(es) && !ARMADOS.has(es) && !aparecePorPartes(es));
    // Una clave que ya no existe es una traducción que nunca se usa: se borra, o se corrige su español.
    expect(huerfanos).toEqual([]);
  });
});

/** El código fuente crudo de src/ (menos los catálogos) e index.html: ahí están los fragmentos de los textos en HTML. */
function fuenteCruda(carpeta: string): string {
  return readdirSync(carpeta)
    .map((nombre) => {
      const ruta = join(carpeta, nombre);
      if (statSync(ruta).isDirectory()) return nombre === 'i18n' ? '' : fuenteCruda(ruta);
      return ruta.endsWith('.ts') && !/^ingles/.test(nombre) ? readFileSync(ruta, 'utf8') : '';
    })
    .join('\n');
}
const FUENTE = fuenteCruda(join(process.cwd(), 'src')) + readFileSync(join(process.cwd(), 'index.html'), 'utf8');

/** ¿Este texto sale del código partido o dentro de otro? (los HTML de ajustes y créditos llegan como fragmentos). */
function aparecePorPartes(es: string): boolean {
  return FUENTE.includes(es) || FUENTE.includes(es.replace(/'/g, "\\'"));
}

describe('El inglés del catálogo está bien formado', () => {
  it('las partes variables {0}, {1}… solo van en las plantillas (en el catálogo exacto nunca calzarían)', () => {
    const malos = Object.keys(TODO_EL_CATALOGO).filter((es) => /\{\d+\}/.test(es));
    expect(malos).toEqual([]);
  });

  const pares = [...Object.entries(TODO_EL_CATALOGO), ...PLANTILLAS_EN];

  it('no tiene signos españoles (¿ ¡ « ») ni comillas rectas para las voces', () => {
    const malos = pares.filter(([, en]) => /[¿¡«»]/.test(en)).map(([es]) => es);
    expect(malos).toEqual([]);
  });

  it('conserva las teclas {…} y las partes variables de cada texto', () => {
    const marcas = (s: string): string[] => (s.match(/\{[a-zA-Z0-9_]+\}/g) ?? []).sort();
    const malos = pares.filter(([es, en]) => marcas(es).join() !== marcas(en).join()).map(([es]) => es);
    expect(malos).toEqual([]);
  });

  it('cada línea con voz tiene su cita entre “comillas inglesas” (el diálogo separa así lo que se pronuncia)', () => {
    const malos = pares.filter(([es, en]) => separarCita(es) !== null && separarCita(en) === null).map(([es]) => es);
    expect(malos).toEqual([]);
  });

  it('no se cuelan palabras españolas comunes en el inglés (salvo nombres propios)', () => {
    const ESPANOL = /\b(el|la|los|las|del|que|una|por|con|para|piso|llave|puerta|pared)\b/i;
    const NOMBRES = /Las Paredes Oyen|LAS PAREDES OYEN|Las Paredes|El Mundo de Manu|EL MUNDO DE MANU|Calle|Carrera|Constructora|CONSTRUCTORA/g;
    const malos = pares.filter(([, en]) => ESPANOL.test(en.replace(NOMBRES, ''))).map(([es, en]) => `${es} → ${en}`);
    expect(malos).toEqual([]);
  });

  it('respeta el cierre de cada texto: lo que termina en punto, en inglés también', () => {
    const cierre = (s: string): string => {
      const fin = s.trimEnd().replace(/[”»\])]+$/, '');
      return /[.…]$/.test(fin) ? 'punto' : /[?!]$/.test(fin) ? 'signo' : 'nada';
    };
    // Las abreviaturas españolas ("Clic der.") terminan en punto sin cerrar una frase.
    const ABREVIATURAS = new Set(['Clic der.']);
    const malos = pares.filter(([es, en]) => !ABREVIATURAS.has(es) && cierre(es) !== cierre(en)).map(([es, en]) => `${es} → ${en}`);
    expect(malos).toEqual([]);
  });
});
