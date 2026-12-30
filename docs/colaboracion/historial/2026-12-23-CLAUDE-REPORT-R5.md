# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md).
>
> **Leyenda.** **[VERIFICADO]**: con evidencia que se puede repetir (comando, salida, archivo y línea).
> **[HIPÓTESIS]**: explicación plausible sin demostrar. **[PROPUESTA]**: lo que Claude recomienda; no es una
> autorización. **[PENDIENTE]**: por hacer.

## Cabecera

| Campo | Valor |
|---|---|
| Identificador | CLAUDE-REPORT |
| Revisión | **R5** |
| Fecha y hora | 2026-12-23 09:50 (UTC−05:00) |
| Autor | Claude Code (modelo Claude Opus 5.5) |
| Intervención | **Segunda copia independiente** ([D-032](DECISIONS.md#d-032)) y **B1.2** ([D-033](DECISIONS.md#d-033)): CX-06, CX-07, CX-02/CX-03 y CX-08. Mensaje del creador **M12** |
| Rama | `sprint-5` |
| HEAD | `83864b60dc000f644f720ac9b0c7e645712ebf24` (= `origin/sprint-5`; `origin/main` = `c3e6392`; sin `fetch`) |
| Última revisión de `CODEX-REPORT.md` leída | **R2**, SHA-256 `b52865436ca0f30083a0ccba12859e13306f854f81a93771abd8c1ed89daa1b1` (sin cambios) |
| Revisión sustituida | [R4 íntegra](historial/2026-12-23-CLAUDE-REPORT-R4.md) (SHA-256 `1c999ddd85737446181cf1fa1e12c7809cdd61edbe5c1ce2c7ed6c7b76fc422a`) |
| Evidencias | [historial/2026-12-23-claude-evidencias-B1.2.md](historial/2026-12-23-claude-evidencias-B1.2.md): los 16 registros completos, desde el primer intento, y el guion de escuchas |

## 0. Resumen

- **Segunda copia [VERIFICADO]:** los respaldos están ahora también en el disco interno del portátil del creador,
  `C:\ElMundoDeManu_GameStudio\Respaldos\LasParedesOyen\` (142 archivos, 24.064.941 bytes). Allí se verificó archivo
  por archivo con el inventario nuevo (código 0) y se **reconstruyó** el proyecto desde esa copia.
- **Inventario y verificador (CX-08) [VERIFICADO]:** un inventario de los respaldos con rutas, tamaños, SHA-256,
  recuentos y manifiestos, y su huella aparte. El verificador falla con un código distinto de cero ante cualquier
  faltante, sobrante, alteración, duplicado o inventario dañado. Lo validé con 14 casos en copias desechables.
- **B1.2 [VERIFICADO, salvo lo marcado]:**
  - CX-06: el diagnóstico de la versión siempre comprueba, sin marca global. Las funciones puras están en una
    biblioteca aparte, y las pruebas fijan a mano los códigos 0, 1 y 2.
  - CX-07: un lanzador (`herramientas/lanzarVite.mjs`) resuelve y comprueba el ejecutable físico de Vite y ejecuta
    ese mismo archivo.
  - CX-02/CX-03: los modos de red se niegan siempre. La versión y el permiso del creador son condiciones separadas.
    Los scripts están en una lista exacta, y una segunda capa en `vite.config.ts` detiene a Vite antes de escuchar.
- **Escuchas reales [VERIFICADO]:** dev, preview y Playwright, con el único recorrido `ratonLibre` autorizado (pasó),
  escuchan solo en `127.0.0.1`, una vez cada uno y en su puerto. No conectan por `::1` ni por las IP de red. Al cerrar
  quedan 0 procesos y 0 escuchas.
- **Lo que NO salió bien:** la **única** `npm run test:rapido` autorizada **falló**. Pasaron los dos `tsc`, pero los 54
  archivos de Vitest no recogieron ninguna prueba, con la firma de **CL-04**. Mis cuatro archivos de prueba pasan
  **solos** y **sin paralelismo** (174/174). El fallo aparece en cuanto una corrida en paralelo incluye un archivo de
  prueba nuevo, y entonces arrastra a los demás. La causa no está demostrada. No repetí `test:rapido` (§7).
- No toqué `src/`, `Juego.ts`, `estructura.txt`, las partidas guardadas, las dependencias ni Git, ni nada por la red.

## 1. Estado de Git, al empezar y al terminar [VERIFICADO]

| | Al empezar M12 | Al terminar |
|---|---|---|
| Rama, HEAD | `sprint-5`, `83864b6` | Igual |
| Índice | Vacío | Vacío |
| `stash@{0}` | `b230cdbc` («respaldo: arreglo de arranque Android…») | Igual, sin tocar |
| Modificados | 11 | Los mismos 11 (en 5 de ellos cambió el contenido, §4) |
| Sin seguimiento | 24 (2 los añadió Codex: su R1 archivada y sus evidencias de B1.1) | 34: los 24 + 10 nuevos (§4) |
| `src/` | 3 archivos (IA, Fase 0): 176+/9− | **Idéntico**: 176+/9− |
| `src/nucleo/Juego.ts` | 700 líneas, sin cambios respecto de HEAD | Igual |
| `estructura.txt` | `e08b8a2a…ba0f4` | Igual |
| `CODEX-REPORT.md` | R2, `b5286543…a1b1` | Igual; tampoco toqué sus evidencias (`317757bf…`) ni su R1 archivada (`8c0179c1…`) |

No hubo commit, push, merge, stash, reset ni cambio de rama.

## 2. Segunda copia (D-032) [VERIFICADO]

1. **Confirmación:** antes de escribir en `C:` pregunté si el equipo era el portátil del creador. La respuesta fue
   «Sí, es mi portátil». Esto **corrige** lo que dijeron la R3 de este informe y la R3 de `CHATGPT-REVIEW`: que el
   equipo era prestado.
2. **Inventario** en `D:\Respaldos\LasParedesOyen\inventario-2026-12-23\`, sin tocar ningún archivo histórico:
   - `INVENTARIO.txt` cubre los 3 respaldos: 118 archivos, 17.220.885 bytes. SHA-256
     `caff9c374943134b5d23ab7f21ad3e00ebcad46edd0e620038207d22c15163d7`.
   - `INVENTARIO-con-complemento.txt` cubre 4: 136 archivos, 24.005.242 bytes. SHA-256
     `4ae7ca305b075aa6e177d78a398b1520936bebd223081ee48e871dd99a857b96`.
   - Cada inventario tiene su `.sha256` al lado. También están el verificador (`66e54b0b…8ec7a`, idéntico a
     `herramientas/verificarRespaldos.mjs`) y un `LEEME.md`.
   - El LEEME sustituye el §2 de `COPIAR-A-OTRO-DISPOSITIVO.md` de post-B1.1 (CX-08), que se conserva como histórico.

   | Respaldo | Archivos | Bytes |
   |---|---|---|
   | `2026-12-22-fase0` | 15 | 224.043 |
   | `2026-12-23-post-B1` | 36 | 680.449 |
   | `2026-12-23-post-B1.1` | 67 | 16.316.393 |
   | `2026-12-23-complemento-docs` (nuevo) | 18 | 6.784.357 |

3. **Validación del verificador**, con copias desechables en `D:\Respaldos\_prueba-copias-085133` (ya borradas).
   Fueron 14 casos, todos con el código esperado:
   - **0:** la copia completa.
   - **1:** falta `SHA256SUMS-repositorio.txt` de la Fase 0 (sale como «necesario»); 1 byte cambiado en el bundle; el
     parche de S1 recortado 10 bytes; un archivo de más; falta el `SHA256SUMS-respaldo.txt` de post-B1.1; falta S1
     entero; el inventario alterado con su huella intacta; falta la huella; un duplicado por mayúsculas con la huella
     recalculada; el inventario en CRLF.
   - **2:** uso incorrecto e inventario inexistente.

   Los originales quedaron idénticos a sus huellas previas.
   - **Tropiezo:** la primera verificación de los originales dio 1 con 10 errores. El manifiesto de la Fase 0 usa
     rutas `./ruta`, que el verificador rechazaba; acepté el `./` inicial y la nueva verificación dio 0. Las dos salidas
     se conservan.
4. **Complemento** en `D:\Respaldos\LasParedesOyen\2026-12-23-complemento-docs\`, autorizado con «Sí, créala» y
   «Sí, inclúyelo». Incluye los 7 documentos que cambiaron después de la instantánea de las 07:59 y el **stash** de
   solo lectura:
   - `stash.bundle` (`refs/stash` `b230cdbc`, historia completa, `verify` OK), `stash.patch` y su información.
   - El stash **no se aplicó, eliminó ni modificó**.
5. **Copia a `C:`** con el `robocopy` del LEEME, sin `/MIR`: código 1 (éxito), 142 archivos. La carpeta de destino ya
   existía, con 3 subcarpetas vacías (0 archivos) creadas entre las 08:44 y las 08:45, no por mí; no borré nada.
   Resultados en `C:`:
   - Verificador con el inventario de 4: código 0, 136/136. Con el de 3: código 0, más un AVISO por el complemento.
   - `sha256sum` de los 4 manifiestos internos: OK.
6. **Reconstrucción desde la copia de `C:`**, en una carpeta temporal en `C:`, ya borrada:
   - La receta extraída de `RECONSTRUCCION.md` tiene la misma huella que la probada en M11 (`536d20e1…`) y dio
     «RECONSTRUCCION CORRECTA».
   - Con los 7 documentos del complemento: 576 archivos, el mismo conjunto que el directorio de trabajo; 563
     idénticos, 13 distintos solo en finales de línea (CL-01) y 0 distintos.
   - `git status` idéntico, 35 líneas; `fsck` limpio.
   - El stash, recuperado del bundle de `C:` en un repositorio temporal: `b230cdbc`, con un `diff` igual a
     `stash.patch`.
7. **Al cerrar B1.2** volví a verificar los dos destinos (`D:` y `C:`) con el inventario de 4: código 0 en ambos.

**Detalle menor:** un inventario en CRLF se rechaza bien (código 1), pero con 155 errores en lugar de uno claro. No lo
cambié.

## 3. Correcciones por hallazgo

### CX-06 — el guion podía salir con 0 sin comprobar

- **Antes:** con `globalThis.__politicaViteSoloBiblioteca = true`, importar el guion no hacía nada, y las pruebas
  calculaban el código esperado con la misma función que probaban.
- **Ahora:**
  - `herramientas/politicaVite.mjs` es una **biblioteca pura**: importarla no ejecuta nada.
  - `herramientas/comprobarViteParaRed.mjs` es solo el punto de entrada. Siempre comprueba; si recibe cualquier
    argumento, sale con 2. No tiene ninguna marca ni variable de entorno; una prueba lo exige.
- **Pruebas:** proyectos de mentira con un `node_modules/vite` falso y los códigos esperados escritos a mano:

  | Caso | Código esperado |
  |---|---|
  | 8.3.8 | 0, y el mensaje dice que el permiso no está concedido |
  | 8.3.1, 8.3.9, `8.3.8-beta.1` | 1 |
  | Sin paquete, JSON roto, otro nombre, sin versión, sin `bin`, `node_modules/vite` como unión | 2 |

  En todos los casos, el sustituto de Vite **no se ejecutó**.
- En este proyecto, con 8.3.1 instalada, el diagnóstico sale con 1.

### CX-07 — que el ejecutable comprobado sea el ejecutado

- `resolverViteInstalada(raíz)` resuelve el ejecutable así:
  1. Lee `node_modules/vite/package.json` una sola vez.
  2. Exige `name: "vite"`, la versión y `bin: { "vite": … }` como objeto, no como texto ambiguo.
  3. Rechaza un `bin` absoluto o fuera del paquete, que no exista o que sea una carpeta.
  4. Rechaza enlaces y uniones en `node_modules`, en la carpeta del paquete y en cada carpeta entre el paquete y el
     ejecutable.
  5. Exige que `realpath` no cambie la ruta y que Node resuelva `vite/package.json` al mismo archivo. Si no, son
     «resoluciones discordantes».
- El lanzador **importa ese mismo archivo en su propio proceso**. No pasa por `.bin`, `npx`, el PATH ni un
  intérprete de comandos. Lo confirman las escuchas: el PID que escucha es el del propio
  `node herramientas/lanzarVite.mjs <modo>`.
- **Pruebas:** con un sustituto que anota `process.argv` y el directorio de trabajo, en carpetas con espacios y
  lanzado desde otro directorio de trabajo:
  - los argumentos son exactamente los fijos;
  - `argv[1]` es el ejecutable del paquete;
  - el directorio de trabajo es la raíz del proyecto;
  - el código del sustituto (7) se propaga;
  - en Windows, también lanzado con otras mayúsculas en la ruta;
  - los señuelos de `node_modules/.bin` no se usan.
- Estos casos dan 2 sin ejecutar nada: 12 instalaciones dudosas y 3 con uniones (el paquete, `node_modules` entera y
  la carpeta `bin`).
- **Límite:** esto **no** demuestra la integridad criptográfica de la instalación de Vite. Solo comprueba qué archivo
  se ejecuta y de qué paquete sale. Entre la comprobación y la importación pasan milisegundos; quien pueda reescribir
  `node_modules` en ese instante ya controla el equipo.

### CX-02 / CX-03 — la red y los servidores locales

- **Scripts:**
  - `dev`, `preview`, `dev:lan` y `preview:lan` son `node herramientas/lanzarVite.mjs <modo>`.
  - El `webServer` de Playwright es `node herramientas/lanzarVite.mjs pruebas`, sin `env`.
  - Su puerto sale de la tabla del lanzador.
- **Lanzador:**
  - Acepta un modo exacto (`dev` 5173, `preview` 4173, `pruebas` 5174) y **ningún argumento más**. Por eso
    `npm run dev -- --host 0.0.0.0` sale con 2.
  - Ejecuta Vite con `--config <ruta absoluta de vite.config.ts> --host 127.0.0.1 --port N --strictPort`.
  - Rechaza 22 variantes: mayúsculas, `dev ` con espacio, `serve`, `build`, `toString`, `dev&&calc`, `--`, `-c`,
    `--strictPort=false`, otra raíz…
- **Red:**
  - `dev:lan` y `preview:lan` evalúan las **dos condiciones por separado**: la versión aprobada (D-020) y
    `RED_AUTORIZADA`, que hoy es `false` (D-012).
  - Salen **siempre con 3**: también con una Vite de mentira 8.3.8 aprobada, y también sin Vite instalada.
  - El lanzador **no tiene ningún camino que abra la red**. Habilitarla exigiría un cambio revisado y una decisión del
    creador.
  - No ejecuté nada por la red. Los casos de red solo comprueban la negativa, que no arranca nada.
- **Lista exacta de scripts** (`servidorLocal.test.ts`):
  - Sustituye al pequeño intérprete de comandos de B1.1, como pidió el creador («No quiero construir un analizador
    universal de comandos de Windows»).
  - Cualquier script nuevo, cambiado, `pre`/`post`, indirecto, con `.cmd`, `npx`, `&&`, `;` o `|`, otras mayúsculas,
    otra configuración o variables delante hace fallar la prueba. Hay 22 casos negativos, entre ellos los de Codex.
  - Además: no hay `.npmrc` en el proyecto, y la configuración y las herramientas solo leen variables conocidas.
- **Segunda capa** (plugin `protegerServidorLocal` en `vite.config.ts`):
  - `configResolved` (solo en `serve`), `configureServer` y `configurePreviewServer` exigen exactamente `127.0.0.1` y
    `strictPort: true`.
  - En desarrollo exigen, además, que el WebSocket de recarga no abra un servidor propio. Vite lo abre en todas las
    interfaces si `server.ws.port` es distinto del puerto o si hay `ws.server`; el alias `server.hmr` también cuenta.
  - `vite build` **no se bloquea**. Lo probé con un host de red en la configuración.
  - Como un plugin con `configurePreviewServer` desactiva el error de Vite «Did you build your project?», lo reproduzco
    con el mismo texto; una prueba lo comprueba con `preview()`.
  - `vite.config.ts` fija ahora también `strictPort` y el puerto 4173 de preview.
  - 12 casos con la Vite real (`resolveConfig`, sin abrir puertos) se rechazan: `--host`, `0.0.0.0`, `::`,
    `localhost`, una IP de la red, sin `strictPort`, WS en otro puerto o en `0.0.0.0`, `hmr.port`, y preview con
    `--host`, `0.0.0.0` o sin `strictPort`.
- **Variables heredadas:** en el código de Vite 8.3.1 no hay ninguna variable de entorno que fije el host o el puerto.
  Revisé las de `node_modules/vite/dist/node/chunks/node.js`: `BROWSER`, `EDITOR`, `NODE_ENV`, las de depuración,
  `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS` (hosts permitidos, no la dirección de escucha). La prueba de configuración
  efectiva pone `HOST`, `VITE_HOST`, `PORT` y otras con valores de red, y el resultado sigue siendo `127.0.0.1` y 5173.
- **Límites (no es invulnerable):**
  - quien ejecute Vite a mano con **otra configuración** (`npx vite --config otra.js --host`, `configFile: false`)
    salta las dos capas;
  - lo mismo quien edite estos archivos;
  - la configuración de npm **del usuario**, fuera del proyecto, no se revisa;
  - la lista exacta obliga a actualizar la prueba cada vez que se cambie un script; es intencional.

### CX-08 — verificación completa de la segunda copia

`herramientas/verificarRespaldos.mjs`, el mismo archivo que acompaña al inventario (§2), con 21 pruebas propias:
- inventaría con huella aparte y no sobrescribe;
- da 0 si la copia está intacta;
- da 1 si falta un archivo necesario, el manifiesto interno o la receta; si cambió un byte; si un archivo está
  truncado o sobra; si falta una carpeta vacía o un respaldo; si falta la huella; si el inventario está alterado, en
  CRLF o con duplicados por mayúsculas; o si el manifiesto interno no cuadra;
- da 2 con 6 usos incorrectos, sin cambiar el inventario.

**Límite:** la huella del inventario va junto a la copia y no protege contra quien cambie las dos. Por eso las
huellas también están en este informe (§2).

## 4. Archivos modificados y nuevos

**Modificados en B1.2** (ya estaban modificados respecto de HEAD por B1/B1.1):

| Archivo | Qué |
|---|---|
| `package.json` | Los 4 scripts de servidor, por el lanzador |
| `vite.config.ts` | El plugin de la segunda capa, `strictPort` y el puerto de preview; comentarios |
| `pruebas/playwright.config.ts` | `webServer` por el lanzador; el puerto, de `MODOS.pruebas` |
| `README.md`, `docs/04-PROTOCOLO-PLAYTESTING.md` | El lanzador, la red «no disponible», las dos condiciones y los límites |
| `docs/05-ESTADO-DEL-PROYECTO.md` | Fecha, una fila nueva de la bitácora y la nota de «Cómo se trabaja» (autorizado: «Sí, actualízala») |

**Modificados en B1.2, sin seguimiento de Git:**

| Archivo | Qué |
|---|---|
| `AGENTS.md` | Ídem, y la segunda copia |
| `herramientas/comprobarViteParaRed.mjs` | Reescrito como punto de entrada |
| `pruebas/unitarias/comprobarViteParaRed.test.ts`, `servidorLocal.test.ts` | Reescritos |
| `docs/colaboracion/DECISIONS.md` | M12; aclaraciones de D-019 y D-023; estados de D-022, D-027 y D-031; D-032 a D-036 |
| `docs/colaboracion/CLAUDE-REPORT.md` | Esta R5 |
| `docs/colaboracion/CHATGPT-REVIEW.md` | R4 |
| `docs/colaboracion/historial/README.md` | 4 filas nuevas |

**Nuevos, sin seguimiento** (SHA-256 de los primeros 16 caracteres):

| Archivo | Líneas | SHA-256 |
|---|---|---|
| `herramientas/politicaVite.mjs` | 263 | `f0adee616fcf3dc2` |
| `herramientas/politicaVite.d.mts` | 27 | `3b44ed3dfd47789b` |
| `herramientas/lanzarVite.mjs` | 70 | `d86dcd06f0ce0d38` |
| `herramientas/verificarRespaldos.mjs` | 256 | `66e54b0b592a9d79` |
| `pruebas/unitarias/lanzarVite.test.ts` | 195 | `fbd64ed4b05e7ed7` |
| `pruebas/unitarias/proyectoViteFalso.ts` (ayuda, no es prueba) | 76 | `238044cf2c796553` |
| `pruebas/unitarias/verificarRespaldos.test.ts` | 124 | `0d625a0a7dd36a2a` |
| `docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R4.md` | — | `1c999ddd85737446` (copia exacta) |
| `docs/colaboracion/historial/2026-12-23-CHATGPT-REVIEW-R3.md` | — | `cca3b467499cc32a` (copia exacta) |
| `docs/colaboracion/historial/2026-12-23-claude-evidencias-B1.2.md` | 1742 | los registros |

Las huellas finales de los modificados son:
- `comprobarViteParaRed.mjs` `a58a8d04…`
- `comprobarViteParaRed.test.ts` `df383b8f…`
- `servidorLocal.test.ts` `0b8fbbb7…`
- `vite.config.ts` `528e8c0e…`
- `package.json` `4d8f9341…`
- `playwright.config.ts` `e16909ca…`

Ningún archivo nuevo ni modificado tiene CR (contado byte a byte).

**Fuera del repositorio:** `D:\Respaldos\LasParedesOyen\inventario-2026-12-23\`, `…\2026-12-23-complemento-docs\` y la
copia completa en `C:\ElMundoDeManu_GameStudio\Respaldos\LasParedesOyen\`.

## 5. Pruebas añadidas

| Archivo | Pruebas | Qué cubre |
|---|---|---|
| `comprobarViteParaRed.test.ts` | 49 | Política de versiones, las dos condiciones de la red (6 combinaciones), y el diagnóstico como proceso con códigos 0/1/2 fijados a mano |
| `lanzarVite.test.ts` | 50 | Argumentos exactos, ejecutable y directorio de trabajo; tabla de modos; 22 rechazos de uso; los modos de red (código 3, también con una Vite aprobada); 15 instalaciones dudosas, uniones incluidas |
| `servidorLocal.test.ts` | 54 | Lista exacta de scripts y 22 casos negativos; `.npmrc`; variables leídas; configuración efectiva; 12 rechazos de la segunda capa con la Vite real; build no bloqueado; preview sin compilar; Playwright; guías (CX-02) |
| `verificarRespaldos.test.ts` | 21 | §3, CX-08 |

Total: **174** en 4 archivos. Ninguna arranca la Vite real ni abre un puerto. La de preview llama a `preview()`, que se
detiene antes de escuchar.

## 6. Resultados reales de las ejecuciones

Todos los registros están completos en las [evidencias](historial/2026-12-23-claude-evidencias-B1.2.md), con la
salida estándar, la de errores, el código, los argumentos y las condiciones de cada uno.

| # | Hora | Qué | Resultado |
|---|---|---|---|
| 01 | 09:17 | `tsc` y llamadas al lanzador y al diagnóstico que no arrancan nada | `tsc` 0 y 0. Sin modo 2; `dev --host 0.0.0.0` 2; `DEV` 2; `dev:lan` 3; `preview:lan` 3; diagnóstico 1; con argumento 2 |
| 02 | 09:22 | Los 4 archivos, en paralelo (intento 1) | `tsc` de pruebas con 4 errores de tipos, míos. Vitest: **172/174**. Fallaron 2 por defectos de las pruebas: AGENTS.md aún sin actualizar, y la prueba de mayúsculas, porque Node no acepta `.MJS` (`ERR_UNKNOWN_FILE_EXTENSION`). Corregí los dos y los tipos |
| 03 | 09:24 | Ídem (intento 2) | `tsc` 0. Vitest: **0 pruebas, 4 archivos fallidos**, con «Vitest failed to find the current suite» y «reading 'config'» (**CL-04**) |
| 04 | 09:24 | La única repetición sin cambios | Igual que 03 |
| 05–07 | 09:25–09:26 | Diagnóstico | `ruido` solo: 6/6. `verificarRespaldos` solo: 21/21. `ruido` + `respiracion` en paralelo: 13/13 |
| 08 | 09:26 | Cada archivo nuevo, solo | `comprobarViteParaRed` 49/49 y `lanzarVite` 50/50. `servidorLocal` 53/54: un defecto real, la expresión no aceptaba «no están disponibles». Corregido |
| 09 | 09:26 | Los 4 juntos | CL-04 otra vez |
| 10 | 09:27 | Los 4 con `--no-file-parallelism` | **174/174, código 0** |
| 11 | 09:27 | `verificarRespaldos` + `ruido`, en paralelo | **CL-04 en los dos**, también en `ruido`, que no se modificó |
| 12 | 09:29 | **`npm run test:rapido`, la única autorizada** | `typecheck` 0 y `typecheck:tests` 0. `test:unit`: **54 archivos fallidos, 0 pruebas**: 45 «reading 'config'», 6 «current suite» y 3 «runner». Código 1. **No se repitió** |
| 13 | 09:30 | El par de 11 con `--no-cache` | CL-04. `results.json` no cambió (`dd62a4bb…`) |
| 14 | 09:32 | Escuchas y `ratonLibre` | §8. Recorrido **1 passed (11,1 s)**; código 0 |

**Sobre CL-04 [HIPÓTESIS, sin demostrar].** Esta vez el patrón es reproducible:

| Corrida | Resultado |
|---|---|
| En paralelo, con al menos un archivo de prueba nuevo | Falla en la carga, en todos los archivos |
| El mismo conjunto en serie | Pasa |
| Cada archivo nuevo, solo | Pasa |
| Dos archivos viejos en paralelo | Pasa |

- El intento 1, en paralelo y con los mismos 4 archivos, sí pasó: en algo cambió la situación entre las 09:23 y las
  09:24.
- Busqué cambios en disco desde las 09:15: solo cambió `node_modules/.vite/vitest/…/results.json`. `--no-cache` no
  cambia el resultado.
- El caché de compilación de Node no tiene escrituras de esas horas.
- `fsModuleCache` está desactivado por defecto.
- **No sé si mis archivos son la causa o solo el desencadenante.** Lo que sí está demostrado es que mis 174 pruebas
  pasan, y que la falla arrastra también a archivos que no toqué.
- No seguí investigando: más corridas serían el estudio de B8 (D-036), que no está autorizado, y M12 §6 pide no
  repetir pruebas indiscriminadamente.

**[PENDIENTE] Consecuencia:** **no puedo afirmar** que `npm run test:rapido` pase con B1.2. De los otros 50 archivos de
pruebas unitarias del proyecto, **solo** `ruido` y `respiracion` se ejecutaron (y pasaron), en las corridas de
diagnóstico; los 48 restantes no llegaron a ejecutarse en esta intervención. Ver §10.

**No ejecuté:** `npm run build`, que no estaba en la lista de §6 (el build no bloqueado se probó con `resolveConfig`);
la batería completa; las mediciones `MEDIR_*`; B8; nada por la red.

## 7. Cumplimiento del protocolo (D-019, D-023 y D-035)

- Cada registro se conservó desde el primer intento.
- La única repetición «a ciegas» fue la 04. Las demás corridas fueron diagnósticos distintos, cada uno con su propósito
  anotado en el registro.
- Tras la falla de 12, no repetí `test:rapido`.
- Al ver que CL-04 se volvía reproducible, me detuve en la investigación. No lo considero un riesgo para el proyecto,
  su recuperación ni la seguridad del equipo (D-019): afecta a la **verificación**. Por eso seguí con lo autorizado que
  no depende de Vitest (escuchas y `ratonLibre`) y lo dejo para que decidas.

## 8. Escuchas [VERIFICADO]

Guion y salida completos en las evidencias (registro 14). Las IP del equipo están tapadas.

| Caso | Árbol | Escuchas del árbol | HTTP | `::1` e IP de red | Cierre |
|---|---|---|---|---|---|
| `npm run dev -- --host 0.0.0.0` | — | ninguna | — | — | código **2**; 0 escuchas |
| `npm run dev:lan` | — | ninguna | — | — | código **3**; 0 escuchas |
| `npm run dev` | cmd → npm → node → cmd → **node `lanzarVite.mjs dev`** | solo `127.0.0.1:5173` (1) | 200 | no conecta (3 IPv6 globales + IPv4) | 0 procesos, 0 escuchas |
| `npm run preview` | ídem, `preview` | solo `127.0.0.1:4173` (1) | 200 | no conecta | 0 y 0 |
| Playwright, `ratonLibre` | npx → … → **node `lanzarVite.mjs pruebas`** | solo `127.0.0.1:5174` (1) | 200 | no conecta | Playwright salió con 0; 0 y 0 |

- Se vigilaron los puertos 5173, 5174, 5175, 4173, 4174 y 24678 (el WebSocket por defecto). Antes de empezar no había
  ninguna escucha en ellos, y ningún proceso ajeno los usó.
- Detuve solo los PID de mis propios árboles.

## 9. Riesgos y límites residuales

- **H-01 sigue crítico y abierto:** está instalada Vite 8.3.1. La red sigue bloqueada, por dos capas y por la falta de
  permiso. B2 sigue pendiente.
- **Ejecución manual:** quien ejecute Vite a mano con otra configuración puede abrir la red. Esta versión es más
  restrictiva, no invulnerable.
- **La integridad de `node_modules` no se comprueba** criptográficamente (CX-07, por decisión).
- **CL-04, ahora reproducible en paralelo:** la suite unitaria completa no pudo verificarse; ver §6.
- **La lista exacta de scripts** hay que actualizarla a propósito con cada cambio de script; si no, `test:rapido`
  falla.
- **`preview:lan` y `dev:lan` siguen en `package.json`**, pero solo para negarse. Quitarlos sería otra decisión.
- **La segunda copia está en el mismo portátil**, en otro disco interno. Protege de una avería de la USB, no de perder
  o dañar el equipo. Una tercera copia fuera del equipo sería otra decisión, sin servicios externos salvo
  autorización.
- **El stash, en el complemento:** se recuperó en un repositorio temporal. Restaurarlo en el repositorio real **no se
  ensayó**; los comandos están documentados en el LEEME.

## 10. Decisiones pendientes del creador

1. **CL-04 y `test:rapido`.** Hoy no hay evidencia de que la suite completa pase con B1.2. [PROPUESTA] Opciones, de
   menor a mayor alcance; tú eliges:
   - (a) una corrida de `npm run test:unit -- --no-file-parallelism` como evidencia alternativa de las 54 suites;
   - (b) repetir `test:rapido` tras reiniciar el equipo;
   - (c) el mismo `test:rapido` en una copia del proyecto en `C:` (NTFS). Sería solo una comprobación práctica, **no**
     el experimento FAT32/NTFS de D-036: Codex advierte (R2 §5) que comparar la USB `D:` con el SSD `C:` mezcla el
     sistema de archivos, el dispositivo y la ruta;
   - (d) adelantar la etapa A de B8.
2. La **revisión focalizada de Codex** de B1.2.
3. Si autorizas `npm run build`, para confirmar en real que el build no se bloquea.
4. El commit del trabajo pendiente, que haces tú.
5. Cuándo autorizar B8-A y B2.
6. `05-ESTADO-DEL-PROYECTO.md` dice en dos lugares, en la cabecera y en «Cómo se trabaja», que D: está «en el
   portátil prestado». En M12 confirmaste que este equipo es tu portátil. No lo cambié, porque la autorización de la
   bitácora se limitaba a la fila nueva, la fecha y la nota de los lanzadores. ¿Lo corrijo?

## 11. El código del juego está intacto [VERIFICADO]

- `src/` sigue con los mismos 3 archivos de la Fase 0 y el mismo `diff`: 176+/9−.
- `src/nucleo/Juego.ts` tiene 700 líneas y ningún cambio respecto de HEAD.
- `estructura.txt` y las partidas guardadas, sin tocar.
- No instalé ni actualicé dependencias.

## 12. Recomendación para B8-A y B2 [PROPUESTA]

1. **Primero, resolver la duda de §10.1.** Hasta tener una corrida completa de las unitarias, B1.2 no está
   verificado contra regresiones en el resto de la suite.
2. **B8-A antes de B2**, como dice D-036. El hallazgo de hoy es un dato útil para su diseño: «paralelo con archivos
   nuevos frente a en serie».
   - Propongo registrarlo como variable controlada.
   - Propongo fijar el conjunto de archivos (el de `test:unit` completo) y no crear ni cambiar pruebas durante las
     40 corridas.
3. **B2 solo después:**
   - con S2 justo antes, la copia de `node_modules` y la reversión de D-022;
   - con la nueva segunda capa como prueba previa: con 8.3.8 instalada, la red **seguirá** cerrada hasta que cambies
     `RED_AUTORIZADA`.

**Me detengo aquí** y espero tu autorización. Codex hará la revisión focalizada.
