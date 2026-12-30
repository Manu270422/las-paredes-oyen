// Pruebas en el juego REAL: un navegador abre el servidor de desarrollo y un
// piloto camina con W, apunta la mirada y pulsa E, como una persona.
// Por defecto uso el Chrome que ya está instalado (no descargo nada).
// Otro navegador: PRUEBAS_NAVEGADOR=msedge  o  PRUEBAS_NAVEGADOR=chromium
// (este último requiere `npx playwright install chromium`).
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';
import { MODOS } from '../herramientas/politicaVite.mjs';

// El puerto del modo `pruebas` del lanzador (5174), con --strictPort: si está ocupado, falla en vez de usar otro.
const PUERTO = MODOS.pruebas.puerto;
// trim(): en cmd, `set X=msedge && ...` deja un espacio al final del valor.
const navegador = process.env.PRUEBAS_NAVEGADOR?.trim() || 'chrome';

export default defineConfig({
  testDir: './recorridos',
  // El juego tarda en generar sonidos y texturas; el recorrido completo dura ~2 min.
  timeout: 240_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PUERTO}`,
    channel: navegador === 'chromium' ? undefined : navegador,
    headless: true,
    viewport: { width: 1280, height: 720 },
    // El juego elige el idioma del sistema: las pruebas buscan los textos en español, así que el navegador es de aquí.
    locale: 'es-CO',
    launchOptions: {
      // WebGL sin GPU (SwiftShader) y audio sin exigir un clic real.
      args: ['--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
    },
  },
  webServer: {
    // Un puerto distinto al de `npm run dev` para no chocar con una sesión abierta. Solo en este equipo (127.0.0.1):
    // la batería dura una hora y no tiene por qué quedar abierta a la red. Pasa por el lanzador del proyecto (modo
    // fijo, sin argumentos extra, la Vite de node_modules/vite comprobada y vite.config.ts explícito; CX-07, D-033).
    command: 'node herramientas/lanzarVite.mjs pruebas',
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    url: `http://127.0.0.1:${PUERTO}`,
    reuseExistingServer: false,
    // Vite arranca en menos de 1 s, pero con el equipo cargado llegó a tardar 26 s (y una corrida se cayó al minuto).
    timeout: 180_000,
  },
});
