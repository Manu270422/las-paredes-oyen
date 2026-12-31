// Aquí configuro Vite, que es solo mi servidor de desarrollo y empaquetador.
// No es un motor de juego: únicamente sirve los archivos y genera la versión final.
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { protegerServidorLocal } from './herramientas/politicaVite.mjs';

// La versión de esta compilación (config/Compilacion.ts): la de package.json + los 7 primeros caracteres del
// commit. Vercel expone VERCEL_GIT_COMMIT_SHA al compilar; si no está (en local), dice "+local".
const paquete = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };
const commit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

export default defineConfig({
  define: { __COMPILACION__: JSON.stringify(`${paquete.version}+${commit || 'local'}`) },
  // Uso rutas relativas para poder empaquetar después con Tauri (PC) o Capacitor (móvil).
  base: './',
  // Segunda capa (CX-03, D-033): si la configuración efectiva de un servidor (dev o preview) no es solo 127.0.0.1 con
  // puerto fijo, o el WebSocket de recarga abriría un servidor aparte, Vite se detiene antes de escuchar. No toca
  // `vite build`. Solo actúa cuando Vite carga este archivo (`vite --config otro` lo salta): no es un candado absoluto.
  plugins: [protegerServidorLocal()],
  server: {
    // Solo este equipo (127.0.0.1, explícito: "localhost" puede resolverse a IPv6). El servidor de desarrollo sirve
    // los archivos del proyecto, y Vite 8.3.1 (la de antes de B2; hoy está la 8.3.8) tenía un aviso crítico
    // (GHSA-p4f5-76q4-ffq7) para cuando queda abierto a la red. Abrirlo a la red Wi-Fi (para el celular) sería `npm run dev:lan`, que hoy NO está disponible
    // (decisión del creador D-012): necesita una Vite aprobada (mínimo 8.3.8, D-020) Y el permiso del creador, dos
    // condiciones independientes; el lanzador (herramientas/lanzarVite.mjs) hoy se niega siempre.
    host: '127.0.0.1',
    port: 5173,
    // Si el puerto está ocupado, fallar en vez de escuchar en otro (los puertos de cada modo están en politicaVite.mjs).
    strictPort: true,
    // El proyecto Android (Gradle) escribe y borra miles de archivos al compilar: si el vigilante de Vite entra
    // ahí, un directorio que desaparece a medio leer lo tumba (pasó a mitad de npm test). No hay nada que vigilar.
    watch: { ignored: ['**/android/**', '**/dist/**', '**/docs/**', '**/pruebas/resultados/**', '**/test-results/**'] },
  },
  // `vite preview` (la versión final): igual, solo este equipo. `npm run preview:lan` no está disponible por ahora
  // (D-012), con las mismas dos condiciones.
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  build: {
    target: 'es2022',
    outDir: 'dist',
    // Three.js pesa, así que subo el límite del aviso de tamaño.
    chunkSizeWarningLimit: 1500,
  },
});
