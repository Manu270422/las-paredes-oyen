// El servidor de desarrollo, el de la versión final y el de las pruebas caminando escuchan SOLO en este equipo
// (127.0.0.1). Abrirlos a la red (`npm run dev:lan` / `preview:lan`) NO está disponible: el lanzador se niega siempre
// (D-012), y exigiría dos condiciones independientes, una Vite aprobada (D-020) y el permiso del creador.
// Historia: hasta el 2026-12-22 `npm run dev` era `vite --host` (H-01; B1). En B1.1 esta prueba analizaba los
// comandos de package.json con un pequeño intérprete (CX-03). En B1.2 (D-033) el creador pidió no construir un
// analizador universal: ahora la defensa es más simple y más restrictiva:
//   1. LISTA EXACTA de scripts: cualquier script nuevo, cambiado, encadenado, con pre/post, con `.cmd`, con otras
//      mayúsculas o con otra configuración hace fallar esta prueba, y hay que revisarlo a propósito;
//   2. el lanzador (herramientas/lanzarVite.mjs): modo fijo, sin argumentos extra, configuración explícita;
//   3. la segunda capa (plugin de vite.config.ts): la configuración EFECTIVA de un servidor tiene que ser solo-local.
//
// QUÉ NO GARANTIZA: lo que alguien escriba a mano con otra configuración (`npx vite --config otra.js --host`) o
// editando estos archivos; la configuración de npm del usuario (fuera del proyecto). La parte dinámica (qué escucha
// de verdad cada proceso) se comprueba aparte, observando los sockets.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { preview, resolveConfig, type InlineConfig } from 'vite';
import { describe, expect, it } from 'vitest';
import { problemasDeExposicion, protegerServidorLocal } from '../../herramientas/politicaVite.mjs';
import configPlaywright from '../playwright.config';

const RAIZ = fileURLToPath(new URL('../..', import.meta.url));
const CONFIG = join(RAIZ, 'vite.config.ts');
const LOCAL = '127.0.0.1';
const leer = (ruta: string) => readFileSync(join(RAIZ, ruta), 'utf8');
const scriptsReales = (JSON.parse(leer('package.json')) as { scripts: Record<string, string> }).scripts;

/** TODOS los scripts de package.json, exactamente. Cambiar uno exige revisar esto a propósito. */
const SCRIPTS_ESPERADOS: Record<string, string> = {
  dev: 'node herramientas/lanzarVite.mjs dev',
  'dev:lan': 'node herramientas/lanzarVite.mjs dev:lan',
  build: 'tsc --noEmit && vite build',
  preview: 'node herramientas/lanzarVite.mjs preview',
  'preview:lan': 'node herramientas/lanzarVite.mjs preview:lan',
  typecheck: 'tsc --noEmit',
  test: 'npm run typecheck:tests && npm run test:unit && npm run test:e2e',
  'test:rapido': 'npm run typecheck && npm run typecheck:tests && npm run test:unit',
  'typecheck:tests': 'tsc -p pruebas/tsconfig.json',
  'test:unit': 'vitest run --config pruebas/vitest.config.ts',
  'test:e2e': 'playwright test --config pruebas/playwright.config.ts',
  android: 'npm run build && npx cap sync android',
  'android:apk': 'npm run android && cd android && gradlew.bat assembleDebug',
};

/** Las diferencias con la lista exacta ([] = idénticos). Sin interpretar comandos: comparo texto. */
function diferencias(scripts: Record<string, string>): string[] {
  const d: string[] = [];
  for (const [n, c] of Object.entries(scripts)) {
    if (!Object.hasOwn(SCRIPTS_ESPERADOS, n)) d.push(`script no revisado: ${n} = ${c}`);
    else if (SCRIPTS_ESPERADOS[n] !== c) d.push(`script cambiado: ${n} = ${c}`);
  }
  for (const n of Object.keys(SCRIPTS_ESPERADOS)) if (!Object.hasOwn(scripts, n)) d.push(`falta el script ${n}`);
  return d;
}

describe('Los scripts de package.json son exactamente los revisados', () => {
  it('ni uno más, ni uno menos, ni uno cambiado', () => {
    expect(diferencias(scriptsReales)).toEqual([]);
  });

  // Los casos negativos de Codex (CX-03), contra la lista exacta: todos se detectan sin interpretar nada.
  const base = SCRIPTS_ESPERADOS;
  it.each<[string, Record<string, string>]>([
    ['un script pre (npm lo ejecuta antes de dev)', { ...base, predev: 'vite --host' }],
    ['un script post', { ...base, postpreview: 'vite preview --host' }],
    ['prepare / prestart / start', { ...base, start: 'vite --host' }],
    ['argumentos repetidos', { ...base, dev: 'node herramientas/lanzarVite.mjs dev dev' }],
    ['--host añadido al lanzador', { ...base, dev: 'node herramientas/lanzarVite.mjs dev --host 0.0.0.0' }],
    ['vite directo con --host 127.0.0.1 (sin el lanzador)', { ...base, dev: 'vite --host 127.0.0.1' }],
    ['un script indirecto', { ...base, dev: 'npm run otro', otro: 'vite --host' }],
    ['un .cmd', { ...base, dev: 'node_modules\\.bin\\vite.cmd --host 127.0.0.1' }],
    ['npx', { ...base, dev: 'npx vite --host 127.0.0.1' }],
    ['otras mayúsculas en el modo', { ...base, dev: 'node herramientas/lanzarVite.mjs DEV' }],
    ['otras mayúsculas en la ruta', { ...base, dev: 'node herramientas/LanzarVite.mjs dev' }],
    ['barras de Windows', { ...base, dev: 'node herramientas\\lanzarVite.mjs dev' }],
    ['un nombre de script con otras mayúsculas', { ...base, 'dev:LAN': 'vite --host' }],
    ['otro nombre :lan', { ...base, 'x:lan': 'vite --host' }],
    ['comando encadenado con &&', { ...base, dev: 'node herramientas/lanzarVite.mjs dev && vite --host' }],
    ['comando encadenado con ;', { ...base, build: 'tsc --noEmit ; vite --host' }],
    ['comando encadenado con |', { ...base, typecheck: 'tsc --noEmit | vite --host' }],
    ['configuración alternativa', { ...base, preview: 'vite preview --config otra.config.js' }],
    ['variable de entorno delante', { ...base, dev: 'HOST=0.0.0.0 node herramientas/lanzarVite.mjs dev' }],
    ['dev:lan llevado a vite directo', { ...base, 'dev:lan': 'node herramientas/comprobarViteParaRed.mjs && vite --host' }],
    ['falta un script', Object.fromEntries(Object.entries(base).filter(([n]) => n !== 'preview'))],
    ['un espacio de más', { ...base, dev: 'node  herramientas/lanzarVite.mjs dev' }],
  ])('%s', (_caso, scripts) => {
    expect(diferencias(scripts).length, JSON.stringify(scripts)).toBeGreaterThan(0);
  });

  it('no hay .npmrc en el proyecto (podría cambiar el intérprete de los scripts u otras opciones de npm)', () => {
    expect(existsSync(join(RAIZ, '.npmrc'))).toBe(false);
  });
});

describe('La configuración que Vite carga de verdad', () => {
  it('solo existe vite.config.ts entre los nombres que Vite busca (un vite.config.js lo taparía)', () => {
    const nombres = ['vite.config.js', 'vite.config.mjs', 'vite.config.ts', 'vite.config.cjs', 'vite.config.mts', 'vite.config.cts'];
    expect(nombres.filter((f) => existsSync(join(RAIZ, f)))).toEqual(['vite.config.ts']);
  });

  it('las configuraciones y las herramientas solo leen las variables de entorno conocidas', () => {
    const casos: [string, string[]][] = [
      ['vite.config.ts', ['VERCEL_GIT_COMMIT_SHA']],
      ['pruebas/playwright.config.ts', ['PRUEBAS_NAVEGADOR']],
      ['herramientas/politicaVite.mjs', []],
      ['herramientas/lanzarVite.mjs', []],
      ['herramientas/comprobarViteParaRed.mjs', []],
    ];
    for (const [archivo, permitidas] of casos) {
      const texto = leer(archivo);
      expect(texto, `${archivo}: acceso dinámico a process.env`).not.toMatch(/process\.env\s*\[/);
      expect(texto, `${archivo}: process.env entero`).not.toMatch(/process\.env(?![\s?]*\.)/);
      const leidas = [...texto.matchAll(/process\.env\??\.([A-Za-z_][A-Za-z0-9_]*)/g)].map((m) => m[1]);
      expect(new Set(leidas), archivo).toEqual(new Set(permitidas));
    }
  });

  it('desarrollo y preview: 127.0.0.1, puerto fijo y strictPort en la configuración efectiva, aunque haya variables de entorno tentadoras', async () => {
    const tentadoras = ['HOST', 'VITE_HOST', 'VITE_SERVER_HOST', 'VITE_PREVIEW_HOST', 'SERVER_HOST', 'PORT'];
    const antes = Object.fromEntries(tentadoras.map((v) => [v, process.env[v]]));
    try {
      for (const ronda of ['sin variables', 'con variables']) {
        if (ronda === 'con variables') for (const v of tentadoras) process.env[v] = v === 'PORT' ? '80' : '0.0.0.0';
        const dev = await resolveConfig({ root: RAIZ, logLevel: 'silent' }, 'serve');
        const vista = await resolveConfig({ root: RAIZ, logLevel: 'silent' }, 'serve', 'production', 'production', true);
        expect(resolve(dev.configFile ?? ''), ronda).toBe(resolve(CONFIG));
        expect([dev.server.host, dev.server.port, dev.server.strictPort], ronda).toEqual([LOCAL, 5173, true]);
        expect([vista.preview.host, vista.preview.port, vista.preview.strictPort], ronda).toEqual([LOCAL, 4173, true]);
        expect(dev.server.ws === false || dev.server.ws?.port === undefined, 'sin WebSocket aparte').toBe(true);
        expect(dev.plugins.map((p) => p.name)).toContain('las-paredes-oyen:servidor-local');
        expect(problemasDeExposicion(dev, 'dev')).toEqual([]);
        expect(problemasDeExposicion(vista, 'preview')).toEqual([]);
      }
    } finally {
      for (const v of tentadoras) {
        if (antes[v] === undefined) delete process.env[v];
        else process.env[v] = antes[v];
      }
    }
  }, 60_000);
});

describe('La segunda capa (plugin de vite.config.ts) detiene a Vite antes de escuchar', () => {
  // Lo que pasaría con `npx vite --host`, `vite preview --host 0.0.0.0`, etc.: las opciones de la línea de comandos
  // llegan a Vite como configuración en línea, que se mezcla ENCIMA de vite.config.ts. resolveConfig no abre puertos.
  const dev = (inline: InlineConfig) => resolveConfig({ root: RAIZ, configFile: CONFIG, logLevel: 'silent', ...inline }, 'serve');
  const vista = (inline: InlineConfig) => resolveConfig({ root: RAIZ, configFile: CONFIG, logLevel: 'silent', ...inline }, 'serve', 'production', 'production', true);
  it.each<[string, () => Promise<unknown>, string]>([
    ['dev --host (todas las interfaces)', () => dev({ server: { host: true } }), 'server.host es true'],
    ['dev --host 0.0.0.0', () => dev({ server: { host: '0.0.0.0' } }), 'server.host es "0.0.0.0"'],
    ['dev --host ::', () => dev({ server: { host: '::' } }), 'server.host es "::"'],
    ['dev --host localhost (puede ser IPv6)', () => dev({ server: { host: 'localhost' } }), 'server.host es "localhost"'],
    ['dev --host 192.168.1.10', () => dev({ server: { host: '192.168.1.10' } }), '192.168.1.10'],
    ['dev sin strictPort', () => dev({ server: { strictPort: false } }), 'server.strictPort no es true'],
    ['WebSocket de recarga en otro puerto', () => dev({ server: { ws: { port: 24678 } } }), 'server.ws.port (24678)'],
    ['WebSocket de recarga en todas las interfaces', () => dev({ server: { ws: { host: '0.0.0.0' } } }), 'server.ws.host es "0.0.0.0"'],
    ['el alias antiguo server.hmr.port', () => dev({ server: { hmr: { port: 24679 } } }), 'server.ws.port (24679)'],
    ['preview --host', () => vista({ preview: { host: true } }), 'preview.host es true'],
    ['preview --host 0.0.0.0', () => vista({ preview: { host: '0.0.0.0' } }), 'preview.host es "0.0.0.0"'],
    ['preview sin strictPort', () => vista({ preview: { strictPort: false } }), 'preview.strictPort no es true'],
  ])('%s', async (_caso, resolver, motivo) => {
    await expect(resolver()).rejects.toThrow(motivo);
    await expect(resolver()).rejects.toThrow('[servidor-local]');
  }, 60_000);

  it('no bloquea las compilaciones (vite build), aunque traigan un host de red', async () => {
    const c = await resolveConfig({ root: RAIZ, configFile: CONFIG, logLevel: 'silent', server: { host: '0.0.0.0' } }, 'build');
    expect(c.command).toBe('build');
  }, 60_000);

  it('los ganchos configureServer y configurePreviewServer revalidan (por si otro plugin cambió la configuración)', () => {
    const plugin = protegerServidorLocal() as unknown as Record<'configureServer' | 'configurePreviewServer', (servidor: unknown) => unknown>;
    const malo = { server: { host: '0.0.0.0', strictPort: true, port: 5173 }, preview: { host: true, strictPort: true }, root: RAIZ, build: { outDir: 'dist' } };
    expect(() => plugin.configureServer({ config: malo })).toThrow('[servidor-local]');
    expect(() => plugin.configurePreviewServer({ config: malo })).toThrow('[servidor-local]');
  });

  it('preview sin compilar: conserva el error de Vite "Did you build your project?" (y no escucha)', async () => {
    let servidor: Awaited<ReturnType<typeof preview>> | null = null;
    try {
      servidor = await preview({ root: RAIZ, configFile: CONFIG, logLevel: 'silent', build: { outDir: 'no-existe-b1-2' } });
    } catch (e) {
      expect((e as Error).message).toBe('The directory "no-existe-b1-2" does not exist. Did you build your project?');
      return;
    } finally {
      await servidor?.close();
    }
    throw new Error('preview arrancó sin la carpeta compilada');
  }, 60_000);

  it.each<[string, Record<string, unknown>, 'dev' | 'preview', boolean]>([
    ['ws: false', { server: { host: LOCAL, strictPort: true, port: 5173, ws: false } }, 'dev', true],
    ['ws en el mismo puerto', { server: { host: LOCAL, strictPort: true, port: 5173, ws: { port: 5173 } } }, 'dev', true],
    ['ws.host 127.0.0.1 sin puerto', { server: { host: LOCAL, strictPort: true, port: 5173, ws: { host: LOCAL } } }, 'dev', true],
    ['ws.server propio', { server: { host: LOCAL, strictPort: true, port: 5173, ws: { server: {} } } }, 'dev', false],
    ['ws con un valor raro', { server: { host: LOCAL, strictPort: true, port: 5173, ws: 'sí' } }, 'dev', false],
    ['sin host', { server: { strictPort: true } }, 'dev', false],
    ['sin configuración de preview', {}, 'preview', false],
  ])('problemasDeExposicion: %s', (_caso, config, tipo, bien) => {
    expect(problemasDeExposicion(config, tipo).length === 0).toBe(bien);
  });
});

describe('Playwright', () => {
  it('levanta el servidor con el lanzador (modo pruebas), desde la raíz, sin variables propias, y lo abre en 127.0.0.1:5174', () => {
    const ws = configPlaywright.webServer;
    expect(Array.isArray(ws), 'un solo servidor').toBe(false);
    const servidor = ws as Exclude<typeof ws, unknown[] | undefined>;
    expect(servidor.command).toBe('node herramientas/lanzarVite.mjs pruebas');
    expect(resolve(servidor.cwd ?? '')).toBe(resolve(RAIZ));
    expect(servidor.env).toBeUndefined();
    expect(servidor.reuseExistingServer).toBe(false);
    for (const u of [servidor.url ?? '', configPlaywright.use?.baseURL ?? '']) {
      const url = new URL(u);
      expect([url.hostname, url.port], u).toEqual([LOCAL, '5174']);
    }
  });
});

describe('Las guías no ofrecen la red (CX-02)', () => {
  it.each(['README.md', 'docs/04-PROTOCOLO-PLAYTESTING.md', 'vite.config.ts', 'AGENTS.md'])('%s: cada mención de dev:lan o preview:lan dice que no está disponible y cita D-012', (archivo) => {
    // Bloques: párrafos separados por una línea en blanco (y cada fila de tabla por separado).
    const bloques = leer(archivo).split(/\n\s*\n/).flatMap((b) => (b.trimStart().startsWith('|') ? b.split('\n') : [b]));
    const conLan = bloques.filter((b) => /(dev|preview):lan/.test(b));
    expect(conLan.length, `${archivo} menciona la red`).toBeGreaterThan(0);
    for (const b of conLan) {
      expect(b, `${archivo}:\n${b}`).toContain('D-012');
      expect(b, `${archivo}:\n${b}`).toMatch(/no\s+(?:están?\s+)?disponibles?/i);
    }
  });
});
