// Compila la app de medición para Android (M19): node herramientas/android/compilarPrueba.mjs
//   1. compila el juego en modo `medicion` (el de producción, más window.__juego: lo que medirAndroid.mjs necesita);
//   2. corre `cap sync`, para que entren los complementos nativos de package.json (la voz, la pantalla de arranque), y al
//      terminar devuelve los dos .gradle versionados que ese comando reescribe;
//   3. arma el APK de depuración con otro identificador (ver prueba.init.gradle).
// El APK lleva dentro `compilacion.json` (M21, CX-16): etiqueta (LPO_ETIQUETA), commit de base y huella de la web. Sin
// eso, dos APK distintos no se distinguen en el teléfono.
// Con VITE_MANOS=1 lleva además las manos en primera persona, siempre puestas (M30); sin eso, ni una línea de ellas.
// Todo queda en la carpeta temporal del PC. No cambia dist/, las dependencias, la firma ni lo versionado, y no publica.
// Este APK NO se debe subir a la Play Store: va firmado con la llave de depuración y expone el juego por dentro.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', '..');
const SALIDA = join(tmpdir(), 'lpo-android-prueba');
const ANDROID = join(RAIZ, 'android');

const parar = (mensaje) => {
  console.error(`[compilarPrueba] ${mensaje}`);
  process.exit(1);
};

/** Gradle 8.14 no corre sobre Java 25: busco un JDK 17 a 24 (los que baja Android Studio quedan en ~/.jdks). */
function buscarJDK() {
  const candidatos = [process.env.LPO_JDK, process.env.JAVA_HOME, 'C:/Program Files/Android/Android Studio/jbr'];
  const jdks = join(homedir(), '.jdks');
  if (existsSync(jdks)) candidatos.push(...readdirSync(jdks).map((d) => join(jdks, d)));
  for (const c of candidatos.filter(Boolean)) {
    const java = join(c, 'bin', process.platform === 'win32' ? 'java.exe' : 'java');
    if (!existsSync(java)) continue;
    const version = Number(/version "(\d+)/.exec(spawnSync(java, ['-version'], { encoding: 'utf8' }).stderr)?.[1]);
    if (version >= 17 && version <= 24) return c;
  }
  return null;
}

const jdk = buscarJDK();
if (!jdk) parar('No encontré un JDK 17 a 24. Instala uno desde Android Studio o indícalo en LPO_JDK.');
const sdk = process.env.ANDROID_HOME ?? join(process.env.LOCALAPPDATA ?? '', 'Android', 'Sdk');
if (!existsSync(sdk)) parar('No encontré el SDK de Android. Indícalo en ANDROID_HOME.');
const generados = join(ANDROID, 'app', 'src', 'main', 'assets');
if (!existsSync(join(RAIZ, 'dist', 'index.html'))) parar('Falta dist/ (lo pide `cap sync`): corre antes `npm run build`.');

const recursos = join(SALIDA, 'recursos');
const web = join(recursos, 'public');
mkdirSync(web, { recursive: true });
console.log('[compilarPrueba] Juego en modo medición…');
const vite = spawnSync(process.execPath, [join(RAIZ, 'node_modules/vite/bin/vite.js'), 'build', '--mode', 'medicion', '--outDir', web, '--emptyOutDir'], { cwd: RAIZ, stdio: 'inherit' });
if (vite.status !== 0) parar('Falló la compilación del juego.');

// `cap sync` reescribe estos dos archivos versionados: guardo sus bytes (y una copia, por si algo corta el proceso).
const versionados = ['app/capacitor.build.gradle', 'capacitor.settings.gradle'].map((f) => join(ANDROID, f));
const originales = versionados.map((f) => readFileSync(f));
versionados.forEach((f, i) => copyFileSync(f, join(SALIDA, `original-${i}.gradle`)));
process.on('exit', () => versionados.forEach((f, i) => writeFileSync(f, originales[i])));
const sync = spawnSync(process.execPath, [join(RAIZ, 'node_modules/@capacitor/cli/bin/capacitor'), 'sync', 'android'], { cwd: RAIZ, stdio: 'inherit' });
if (sync.status !== 0) parar('Falló cap sync.');
for (const f of ['cordova.js', 'cordova_plugins.js']) if (existsSync(join(generados, 'public', f))) copyFileSync(join(generados, 'public', f), join(web, f));

// Lo único que hace falta de los recursos que genera `cap sync`: la configuración y la lista de complementos.
const nativos = join(SALIDA, 'nativos');
rmSync(nativos, { recursive: true, force: true });
mkdirSync(nativos, { recursive: true });
for (const f of ['capacitor.config.json', 'capacitor.plugins.json']) copyFileSync(join(generados, f), join(nativos, f));

// Quién es esta compilación. La huella sale de los archivos: si cambia un byte de la web, cambia.
const suma = createHash('sha256');
for (const f of readdirSync(web, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name)).sort()) suma.update(f.slice(web.length).replaceAll('\\', '/')).update(readFileSync(f));
// De qué código sale, lleve o no las manos: dos APK con la misma huella son comparables (CX-47).
const fuente = createHash('sha256');
const conDatos = (d) => readdirSync(join(RAIZ, d), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name));
for (const f of [...['src', 'public'].flatMap(conDatos), ...['index.html', 'package-lock.json', 'vite.config.ts', 'capacitor.config.ts'].map((f) => join(RAIZ, f))].sort()) fuente.update(f.slice(RAIZ.length).replaceAll('\\', '/')).update(readFileSync(f));
const git = (...a) => spawnSync('git', ['-c', `safe.directory=${RAIZ.replaceAll('\\', '/').replace(/\/$/, '')}`, ...a], { cwd: RAIZ, encoding: 'utf8' }).stdout?.trim() ?? '';
const quien = { etiqueta: process.env.LPO_ETIQUETA ?? 'desarrollo', conManos: process.env.VITE_MANOS === '1', fecha: new Date().toISOString(), base: git('rev-parse', '--short', 'HEAD'), conCambiosSinCommit: git('status', '--porcelain', '--', 'src', 'public', 'index.html') !== '', webSha256: suma.digest('hex'), fuenteSha256: fuente.digest('hex') };
writeFileSync(join(web, 'compilacion.json'), JSON.stringify(quien, null, 1) + '\n');
// Gradle conserva los archivos de compilaciones anteriores al reunir la web: los quito para que el APK lleve solo esta.
rmSync(join(SALIDA, 'gradle/app/intermediates/assets'), { recursive: true, force: true });

console.log(`[compilarPrueba] APK con el JDK de ${jdk}…`);
const gradle = spawnSync(
  join(jdk, 'bin', process.platform === 'win32' ? 'java.exe' : 'java'),
  ['-cp', join(ANDROID, 'gradle/wrapper/gradle-wrapper.jar'), 'org.gradle.wrapper.GradleWrapperMain', '--init-script', join(AQUI, 'prueba.init.gradle'), '--no-daemon', '--console=plain', '--project-cache-dir', join(SALIDA, 'cache'), ':app:assembleDebug', ...process.argv.slice(2)],
  { cwd: ANDROID, stdio: 'inherit', env: { ...process.env, JAVA_HOME: jdk, ANDROID_HOME: sdk, LPO_COMPILACION: SALIDA, LPO_HERRAMIENTA: AQUI } },
);
if (gradle.status !== 0) parar('Falló Gradle (mira el mensaje de arriba).');
const apk = join(SALIDA, 'gradle/app/outputs/apk/debug/app-debug.apk');
if (!existsSync(apk)) parar(`Gradle terminó, pero no encuentro ${apk}`);
writeFileSync(join(SALIDA, 'apk.txt'), apk);
console.log(`[compilarPrueba] Listo: «${quien.etiqueta}» ${apk} (${(statSync(apk).size / 1e6).toFixed(1)} MB, SHA-256 ${createHash('sha256').update(readFileSync(apk)).digest('hex')})`);
