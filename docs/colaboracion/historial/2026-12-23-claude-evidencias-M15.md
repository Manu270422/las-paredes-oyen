# Evidencias de M15 (Claude Code, 2026-12-23)

Resumen de los registros reales de M15 (D-041). Los registros completos quedaron fuera del repositorio porque llevan
rutas locales del equipo; aquí van los datos que los sostienen. Los resume `CLAUDE-REPORT.md` R8.

## 1. Instantánea post-B1.2

| Comprobación | Resultado |
|---|---|
| Carpeta | `D:\Respaldos\LasParedesOyen\2026-12-23-post-B1.2\`, 85 archivos: 12 modificados, 38 nuevos, `package-lock.json`, `estructura.txt` aparte, los 13 archivos con CRLF, el bundle, el parche, `RECONSTRUCCION.md`, `VALIDACION.txt`, `SHA256SUMS-*` |
| Exclusiones | `Poly Haven/`, `dist/`, `node_modules/`. Búsqueda de credenciales: solo menciones de las palabras |
| Reconstrucción en carpeta nueva (desde `D:`) | 591 archivos: 578 idénticos y 13 que solo difieren en el fin de línea; `git status` idéntico (51 líneas); `fsck` limpio |
| Los 4 respaldos anteriores | Intactos (verificador, código 0) |
| Inventario nuevo | `inventario-2026-12-23/INVENTARIO-con-post-B1.2.txt` (278 líneas, SHA-256 `5d343cbd…3e081c89`) con su `.sha256`; verificado en `D:` → 0 |
| Copia en `C:` | `robocopy` (código 1 = copia correcta); verificado en `C:` → 0; reconstrucción desde `C:`: 591 archivos, 0 distintos sin contar CR |
| Pendiente | El `LEEME.md` de la carpeta de inventarios sigue nombrando `INVENTARIO-con-complemento`; la nota nueva está en el `RECONSTRUCCION.md` de post-B1.2 (no se tocaron respaldos históricos) |

## 2. B2: Vite 8.3.8 exacta

| Comprobación | Resultado |
|---|---|
| S2 | La instantánea post-B1.2 (vigente) y una copia completa de `node_modules` en `C:\ElMundoDeManu_GameStudio\Respaldos\LasParedesOyen\2026-12-23-S2-node_modules\` (8654 archivos, 0 enlaces, verificada contra su `SHA256SUMS-node_modules.txt`), con `package.json` y `package-lock.json` |
| Instalación | `npm install --save-dev --save-exact vite@8.3.8`: código 0, «changed 8 packages». `package.json`: `"vite": "8.3.8"` |
| Transitivas resueltas | `npm ls`: una sola vite@8.3.8 (vitest y @vitest/mocker la deduplican). Rolldown y sus binarios 1.2.11 → 1.2.19, @rolldown/pluginutils 1.0.1 → 1.1.2, postcss 8.5.28 → 8.5.35, nanoid 3.3.19 → 3.3.20, source-map-js 1.2.2 → 1.3.0, @oxc-project/types 0.151 → 0.156; entradas opcionales nuevas del binario wasm32-wasi (@emnapi/*, @napi-rs/wasm-runtime, @tybys/wasm-util). Vitest 5.0.2 sin tocar |
| `npm audit` (sin `fix`) | 20 avisos antes (2 críticos) → 19 después (8 moderados, 10 altos, 1 crítico): solo desapareció el de vite. Los 19 ya estaban: herramientas de Capacitor (cross-spawn crítico, tar, plist, xcode, uuid, css-select/what, domutils, node-html-parser, glob, minimatch, semver) y vitest/@vitest/mocker (GHSA-qxg6-89mg-rqv8 y una ruta con barra invertida en Windows; corregidos en 5.0.3+, que no se instala por la restricción) |
| Tipos | `typecheck` 0; `typecheck:tests` 0 |
| Compilación | `build` 0: 271 módulos, `index-BiSTw7qo.js` 1.207,85 kB |
| Diagnóstico de versión | `comprobarViteParaRed.mjs` → 0 |
| Red bloqueada | `dev:lan` → 3 y `preview:lan` → 3 («permiso del creador: NO concedido»); `dev -- --host 0.0.0.0` → 2; 0 escuchas |
| Escuchas | dev solo en 127.0.0.1:5173, preview en 127.0.0.1:4173, Playwright en 127.0.0.1:5174 (HTTP 200 cada uno); nada en `[::1]` ni en las IP de la red; 0 procesos al cerrar |
| Recorridos | `ratonLibre` 1/1. Después, 13 recorridos pertinentes (dificultadGuardado 2, encierro402 2, guardado 2, llave 1, piso4 3, ritmoPiso4 3): 10 pasaron y 1 falló con «Execution context was destroyed… navigation» (2 no corrieron, modo en serie) porque **edité `src/mundo/Muebles.ts` mientras corría** y Vite recargó la página. Repetido solo `ritmoPiso4`, sin tocar `src/`: 3/3. B2 aceptado |

## 3. Sprint: recursos

| Archivo | Origen (Poly Haven, CC0) | Zip original (SHA-256) | GLB | Triángulos | Texturas | Ancho × alto × fondo del original (m) |
|---|---|---|---:|---:|---|---|
| `public/modelos/muebles/sofa_01.glb` | Sofa_01, Kirill Sannikov | `5f2bacb6…7673dc8` | 296 216 B | 4 101 | 3 × 1024² WebP (4096² en el original) | 1,571 × 0,797 × 0,658 |
| `public/modelos/muebles/television_02.glb` | television_02, Benny Weimer | `a5f84bb6…dc53f1a3` | 208 568 B | 2 310 | 3 × 1024² WebP | 0,400 × 0,411 × 0,350 |

Conversión: Blender 5.3.1, `herramientas/modelos/exportarGLB.py` con lado 1024, sin reducir triángulos. Los GLB no
llevan rutas locales. Total de recursos nuevos: **504 784 B (0,48 MB)**. Vidrio del televisor medido con rayos sobre el
modelo original (centro a 0,258 m de altura, 0,30 × 0,22 m, curvatura 0,95·x² y 1,1·y²).

## 4. Rendimiento del 401 (antes y después)

`herramientas/medir401.mjs`: Chrome sin ventana, GPU real (ANGLE Direct3D 11 sobre Intel UHD Graphics), 1280 × 720,
sin vsync ni límite de cuadros, lámpara del 401 fija encendida, el jugador colocado en tres vistas fijas, 8 s por vista.
El FPS es el promedio sin límite (margen); los percentiles de este modo salen a ráfagas en las dos corridas y no se usan.

| Calidad | Vista | FPS antes → después | Dibujos por cuadro | Triángulos por cuadro | Geometrías | Texturas | Programas |
|---|---|---|---|---|---|---|---|
| Baja | entrada | 381,5 → 389,0 | 132 → 136 | 10 798 → 16 637 | 236 → 243 | 47 → 54 | 12 → 14 |
| Baja | sofá | 358,1 → 359,0 | 196 → 196 | 17 256 → 20 477 | 236 → 243 | 47 → 54 | 12 → 14 |
| Baja | tele | 404,0 → 377,2 | 45 → 49 | 5 396 → 8 014 | 238 → 245 | 47 → 54 | 12 → 14 |
| Media | entrada | 120,0 → 121,6 | 167 → 172 | 16 608 → 23 889 | 243 → 250 | 53 → 60 | 26 → 27 |
| Media | sofá | 113,5 → 112,9 | 230 → 230 | 25 318 → 31 760 | 243 → 250 | 53 → 60 | 26 → 27 |
| Media | tele | 120,9 → 118,4 | 72 → 78 | 9 374 → 14 314 | 244 → 251 | 53 → 60 | 26 → 27 |

0 errores de consola en las dos corridas. Las capturas (JPEG de las PNG originales) están en
[`capturas-M15-401/`](capturas-M15-401/). **Android no se midió** (no hay dispositivo conectado).

## 5. Pruebas después del cambio

| Prueba | Resultado |
|---|---|
| `typecheck`, `typecheck:tests` | 0 y 0 |
| `apartamento401.spec.ts` (nueva) | 3/3 a la primera (1,2 min) |
| Relacionados sobre el código final: creador 4, dificultadGuardado 2, encierro402 2, guardado 2, llave 1, piso4 3, ratonLibre 1, ritmoPiso4 3 | **18/18** (7,5 min) |
| `build` | 0: 273 módulos, `index-BPlpIrkl.js` 1.216,67 kB (+8,8 kB); `dist/modelos/muebles/` con los 2 GLB |
| Vitest | No se corrió (CL-04 abierto; D-041) |
