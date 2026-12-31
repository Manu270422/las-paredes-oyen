// Aquí reviso las voces grabadas y armo el manifiesto que lee el juego. Uso (desde la raíz del proyecto):
//   node herramientas/voces.mjs          reviso public/voces/ y escribo public/voces/manifiesto.json
//   node herramientas/voces.mjs --guia   además, reescribo las tablas de docs/voces/GUION-DE-VOCES.md
// El guion (qué se dice, quién y con qué aparato) está en docs/voces/guion.json. Cada archivo se llama como su id:
// public/voces/es/p1-citofono.mp3 y, si hay inglés, public/voces/en/p1-citofono.mp3.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';

const CARPETA = 'public/voces';
const IDIOMAS = ['es', 'en'];
const EXTENSIONES = ['.mp3', '.ogg', '.m4a', '.wav'];
const PESO_MAXIMO = 400 * 1024;
const guion = JSON.parse(readFileSync('docs/voces/guion.json', 'utf8'));
const avisos = [];

/** Lo que dice la cabecera de un MP3 o un WAV: canales, frecuencia, kbps y segundos. */
function leerCabecera(ruta) {
  const b = readFileSync(ruta);
  if (b.toString('latin1', 0, 4) === 'RIFF') {
    let i = 12;
    let formato = null;
    while (i + 8 <= b.length) {
      const id = b.toString('latin1', i, i + 4);
      const largo = b.readUInt32LE(i + 4);
      if (id === 'fmt ') formato = { canales: b.readUInt16LE(i + 10), hz: b.readUInt32LE(i + 12), kbps: Math.round((b.readUInt32LE(i + 16) * 8) / 1000) };
      if (id === 'data' && formato) return { ...formato, segundos: (Math.min(largo, b.length - i - 8) * 8) / 1000 / formato.kbps };
      i += 8 + largo + (largo & 1);
    }
    return formato;
  }
  let i = b.toString('latin1', 0, 3) === 'ID3' ? 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]) : 0;
  for (; i + 4 < b.length; i++) {
    if (b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) continue;
    const version = (b[i + 1] >> 3) & 3;
    const capa = (b[i + 1] >> 1) & 3;
    const tasa = b[i + 2] >> 4;
    const frecuencia = (b[i + 2] >> 2) & 3;
    if (version === 1 || capa !== 1 || tasa === 0 || tasa === 15 || frecuencia === 3) continue;
    const tabla = version === 3 ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
    const kbps = tabla[tasa];
    return { canales: b[i + 3] >> 6 === 3 ? 1 : 2, hz: [44100, 48000, 32000][frecuencia] / (version === 3 ? 1 : version === 2 ? 2 : 4), kbps, segundos: ((b.length - i) * 8) / 1000 / kbps };
  }
  return null;
}

const archivos = {};
for (const idioma of IDIOMAS) {
  const carpeta = join(CARPETA, idioma);
  if (!existsSync(carpeta)) continue;
  for (const nombre of readdirSync(carpeta).sort()) {
    if (nombre.startsWith('.')) continue;
    const extension = extname(nombre).toLowerCase();
    const id = basename(nombre, extname(nombre));
    const ruta = join(carpeta, nombre);
    if (!EXTENSIONES.includes(extension)) {
      avisos.push(`${idioma}/${nombre}: formato que no uso (acepto ${EXTENSIONES.join(', ')}).`);
      continue;
    }
    if (!guion.lineas.some((l) => l.id === id)) {
      avisos.push(`${idioma}/${nombre}: no hay ninguna línea "${id}" en el guion. ¿Está bien escrito el nombre?`);
      continue;
    }
    if (archivos[id]?.[idioma]) avisos.push(`${id}: hay dos archivos en "${idioma}"; uso ${nombre}.`);
    const c = extension === '.mp3' || extension === '.wav' ? leerCabecera(ruta) : { canales: 1, hz: 48000 };
    if (!c) {
      avisos.push(`${idioma}/${nombre}: no parece un audio válido; lo dejo por fuera.`);
      continue;
    }
    if (c.canales > 1) avisos.push(`${idioma}/${nombre}: está en estéreo; en mono pesa la mitad y se ubica mejor en el espacio.`);
    if (c.hz < 32000) avisos.push(`${idioma}/${nombre}: ${c.hz} Hz es poco; usa 44100 o 48000.`);
    if (extension === '.wav') avisos.push(`${idioma}/${nombre}: es WAV; conviértelo a MP3 mono de 128 kbps para el juego y guarda el WAV aparte.`);
    if (statSync(ruta).size > PESO_MAXIMO) avisos.push(`${idioma}/${nombre}: pesa ${Math.round(statSync(ruta).size / 1024)} KB (lo normal es menos de 200).`);
    (archivos[id] ??= {})[idioma] = `${idioma}/${nombre}`;
  }
}

const voces = guion.lineas
  .filter((l) => archivos[l.id])
  .map((l) => ({ id: l.id, es: l.es, trato: l.trato, prioridad: l.prioridad, ...(l.donde.includes('Escuchar') ? { lectura: true } : {}), ...(l.ganancia ? { ganancia: l.ganancia } : {}), ...(l.hablante ? { hablante: l.hablante } : {}), archivos: archivos[l.id] }));
writeFileSync(join(CARPETA, 'manifiesto.json'), JSON.stringify({ version: 1, voces }, null, 2) + '\n');

// ¿El guion sigue diciendo lo mismo que el juego? (Si cambia una coma, la grabación ya no se encontraría.)
const fuentes = readdirSync('src/pisos', { recursive: true }).filter((r) => String(r).endsWith('.ts')).map((r) => readFileSync(join('src/pisos', String(r)), 'utf8')).join('\n');
// Una cita va entre «»; lo que se oye al leer un documento está escrito en su página, con sus saltos de línea.
const plano = (t) => t.replace(/\\n/g, ' ').replace(/[«»“”"]/g, '').replace(/\s+/g, ' ').toLowerCase();
const paginas = plano(fuentes);
const esta = (l) => {
  if (l.donde.startsWith('Al leer') || l.donde.includes('Escuchar')) return paginas.includes(plano(l.es));
  return fuentes.includes(l.id.startsWith('intro-0') && l.voz === 'narrador' ? `'${l.es}'` : `«${l.es}»`);
};
for (const l of guion.lineas) if (l.uso === 'juego' && !esta(l)) avisos.push(`${l.id}: su texto ya no está en el juego: "${l.es}"`);
const repetidos = guion.lineas.map((l) => l.id).filter((id, i, a) => a.indexOf(id) !== i);
if (repetidos.length) avisos.push(`Ids repetidos en el guion: ${repetidos.join(', ')}`);

const enUso = guion.lineas.filter((l) => l.uso === 'juego');
console.log(`Voces en el manifiesto: ${voces.length}`);
for (const idioma of IDIOMAS) {
  const faltan = enUso.filter((l) => !archivos[l.id]?.[idioma]);
  console.log(`\nDel juego, sin grabar en "${idioma}": ${faltan.length} de ${enUso.length}${faltan.length ? ' (las dice la voz del dispositivo)' : ''}`);
  if (idioma === 'es') for (const l of faltan) console.log(`  ${CARPETA}/es/${l.id}.mp3   ${guion.voces[l.voz].nombre}: ${l.es}`);
}
if (avisos.length) console.log(`\nPara revisar:\n${avisos.map((a) => `  - ${a}`).join('\n')}`);

if (process.argv.includes('--guia')) {
  const TRATO = { natural: 'ninguno', cinta: 'cinta de la grabadora', citofono: 'citófono', telefono: 'teléfono', radio: 'radio', pared: 'dentro de la pared', imitacion: 'Ella imitando', crecido: 'más grave, Ella imitando' };
  const tabla = (uso) =>
    Object.entries(guion.voces)
      .map(([clave, voz]) => {
        const lineas = guion.lineas.filter((l) => l.uso === uso && l.voz === clave);
        if (!lineas.length) return '';
        const filas = lineas.map((l) => `| \`${l.id}.mp3\` | ${l.es} | ${l.como} | ${l.donde} | ${TRATO[l.trato]} |`);
        return `### ${voz.nombre}\n\n| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |\n|---|---|---|---|---|\n${filas.join('\n')}\n`;
      })
      .filter(Boolean)
      .join('\n');
  const perfiles = `| Voz | Tipo y edad | Acento | Carácter | Ritmo |\n|---|---|---|---|---|\n${Object.values(guion.voces).map((v) => `| **${v.nombre}** | ${v.genero}, ${v.edad} | ${v.acento} | ${v.caracter} | ${v.ritmo} |`).join('\n')}\n`;
  const RUTA = 'docs/voces/GUION-DE-VOCES.md';
  let texto = readFileSync(RUTA, 'utf8');
  for (const [marca, contenido] of [['perfiles', perfiles], ['juego', tabla('juego')], ['propuestas', tabla('propuesta')]]) {
    texto = texto.replace(new RegExp(`(<!-- ${marca} -->\n)[\\s\\S]*?(<!-- /${marca} -->)`), (_t, a, b) => `${a}\n${contenido}\n${b}`);
  }
  writeFileSync(RUTA, texto);
  console.log(`\nTablas de ${RUTA} al día.`);
}
