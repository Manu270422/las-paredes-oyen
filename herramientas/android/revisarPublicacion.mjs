// Lo que reviso antes de firmar el paquete de Google Play: que la versión sea la misma en todas partes, que el código sea nuevo y que
// lo que va adentro sea el juego publicado, sin prototipos. No toca nada: solo lee. Lo usa .github/workflows/android-release.yml.
//   npm run android                                      (compila y copia el juego a android/)
//   node herramientas/android/revisarPublicacion.mjs     (sale con 1 si algo no está bien)
import { appendFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** El código más alto que ya se subió a Google Play. Al publicar uno nuevo, se pone aquí. */
const ULTIMO_EN_PLAY = 3;
/** Rastros de lo que no se publica: el modo creador, la puerta de las pruebas, las manos y el escondite. */
const PROTOTIPOS = ['Creador (F8)', '__juego', 'creador:manos', 'Escondite (prototipo)', 'manos_media', 'manos_baja'];

const raiz = fileURLToPath(new URL('../..', import.meta.url));
const leer = (...ruta) => readFileSync(join(raiz, ...ruta), 'utf8');
const archivos = (carpeta) => (existsSync(carpeta) ? readdirSync(carpeta, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => join(d.parentPath, d.name)) : []);

const paquete = JSON.parse(leer('package.json'));
const candado = JSON.parse(leer('package-lock.json'));
const gradle = leer('android', 'app', 'build.gradle');
const nombre = /versionName "([^"]+)"/.exec(gradle)?.[1];
const codigo = Number(/versionCode (\d+)/.exec(gradle)?.[1]);
const dist = join(raiz, 'dist');
const web = join(raiz, 'android', 'app', 'src', 'main', 'assets', 'public');
const enDist = archivos(dist);
const enWeb = archivos(web);
const codigoJuego = enWeb.filter((f) => f.endsWith('.js')).map((f) => readFileSync(f, 'utf8')).join('\n');
const menu = new RegExp(`${paquete.version.replaceAll('.', '\\.')}\\+\\w+`).exec(codigoJuego)?.[0];
const distintos = enDist.filter((f) => {
  const copia = join(web, f.slice(dist.length));
  return !existsSync(copia) || !readFileSync(f).equals(readFileSync(copia));
});
const colados = [...PROTOTIPOS.filter((p) => codigoJuego.includes(p)), ...enWeb.filter((f) => /manos.*\.glb$|\.map$/.test(f)).map((f) => f.slice(web.length + 1))];

const revisiones = [
  [`package.json, package-lock.json y versionName dicen lo mismo (${paquete.version}, ${candado.version}, ${nombre})`, paquete.version === candado.version && paquete.version === candado.packages[''].version && paquete.version === nombre],
  [`el código ${codigo} es mayor que el último de Google Play (${ULTIMO_EN_PLAY})`, codigo > ULTIMO_EN_PLAY],
  ['el manifiesto lo declara como juego', leer('android', 'app', 'src', 'main', 'AndroidManifest.xml').includes('android:appCategory="game"')],
  [`el menú dirá «Versión ${menu ?? '¿?'}»`, menu !== undefined],
  [`lo que va en Android es lo recién compilado (${enDist.length} archivos)`, enDist.length > 0 && distintos.length === 0],
  [`sin prototipos ni herramientas${colados.length ? `: ${colados.join(', ')}` : ''}`, enWeb.length > 0 && colados.length === 0],
];

const lineas = revisiones.map(([que, bien]) => `${bien ? '✔' : '✘'} ${que}`);
const bien = revisiones.every(([, ok]) => ok);
console.log(lineas.join('\n'));
console.log(bien ? `\nListo para firmar: ${nombre} (${codigo}).` : '\nNo se firma: corrige lo marcado con ✘.');
// En GitHub, lo mismo en la página de la corrida: así se ve qué versión es sin descargar el paquete.
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${bien ? 'Paquete' : 'No se firmó'}: ${nombre} (código ${codigo})\n\n${lineas.map((l) => `- ${l}`).join('\n')}\n`);
process.exitCode = bien ? 0 : 1;
