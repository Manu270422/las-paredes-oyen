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
| Revisión | **R6** |
| Fecha y hora | 2026-12-23 11:15 (UTC−05:00) |
| Autor | Claude Code (modelo Claude Opus 5.5) |
| Intervención | **Validación de B1.2**: una corrida de la suite unitaria en serie y una compilación de producción ([D-037](DECISIONS.md#d-037)); propuesta de B8-A; documentación ([D-038](DECISIONS.md#d-038)); propuesta de instantánea post-B1.2 ([D-039](DECISIONS.md#d-039)). Mensaje del creador **M13** |
| Rama | `sprint-5` |
| HEAD | `83864b60dc000f644f720ac9b0c7e645712ebf24` (= `origin/sprint-5`; `origin/main` = `c3e6392`; sin `fetch`) |
| Última revisión de `CODEX-REPORT.md` leída | **R2**, SHA-256 `b52865436ca0f30083a0ccba12859e13306f854f81a93771abd8c1ed89daa1b1` (sin cambios) |
| Revisión sustituida | [R5 íntegra](historial/2026-12-23-CLAUDE-REPORT-R5.md) (SHA-256 `63ba7df8786d6a381837f0bf6ae5bde5f95e580fa50ea836088aa28c07f0d846`), la que revisó ChatGPT. B1.2 en sí está descrito allí (§§2–5, 8) y no cambió |
| Evidencias | [historial/2026-12-23-claude-evidencias-M13.md](historial/2026-12-23-claude-evidencias-M13.md): los 20 registros completos, desde el primer intento, y los dos guiones |

## 0. Resumen

- **La suite unitaria en serie FALLÓ [VERIFICADO].**
  - Comando: `npm run test:unit -- --no-file-parallelism`, la única corrida autorizada.
  - Los 54 archivos dieron «Failed Suites», con **0 pruebas recogidas**, y el código fue 1. Hubo un trabajador a la vez,
    54 en total, y la corrida duró 94 s.
  - Es la firma de **CL-04**, idéntica archivo por archivo a la `test:rapido` en paralelo de las 09:29.
  - No la repetí.
- **Esto corrige la R5.** La R5 decía que el fallo aparecía en paralelo con archivos nuevos y no en serie. Con la suite
  completa también falla en serie, y fallan igual los 48 archivos que ya estaban en HEAD.
- **Dos datos nuevos sobre CL-04, sin causa demostrada:**
  - [VERIFICADO] La firma de cada archivo corresponde a la primera función de Vitest que llama en su nivel superior.
  - [VERIFICADO] npm lanzó el proceso principal de Vitest con `d:` en minúscula, y los trabajadores mezclaron `d:` y
    `D:`.
  - Ninguno de los dos demuestra la causa (§4).
- **Posible confusor [VERIFICADO].** Mientras arrancaba la suite, el creador copió a la misma USB la carpeta
  `Poly Haven/` (47 archivos, 2,6 GB). Me detuve a preguntar, y el creador pidió documentar la corrida como afectada. La
  carpeta queda en la raíz del repositorio, **sin seguimiento ni exclusión** (§9).
- **La compilación terminó bien [VERIFICADO].**
  - Comando: `npm run build`, la única autorizada.
  - Código 0, 9,2 s, sin advertencias, 271 módulos y 15 archivos en `dist/`.
  - Durante la compilación no observé ningún puerto en escucha.
- **Propuestas, sin ejecutar:**
  - adaptar B8-A con **un solo factor**, la letra, y el lanzamiento controlado (§5);
  - una instantánea post-B1.2 que **excluya** `Poly Haven/` (§6).
- **Documentación:** DECISIONS (M13, D-037 a D-039), la bitácora, el índice del historial y las dos menciones de
  «portátil prestado».
- No toqué `src/`, `Juego.ts`, `estructura.txt`, las pruebas, sus configuraciones, los scripts, las dependencias, las
  cachés, Git ni los respaldos.

## 1. Estado de Git, al empezar y al terminar [VERIFICADO]

| | Al empezar (10:46) | Al terminar |
|---|---|---|
| Rama, HEAD | `sprint-5`, `83864b6` | Igual |
| Índice | Vacío | Vacío |
| `stash@{0}` | `b230cdbc` | Igual, sin tocar |
| Modificados | 11 | Los mismos 11. Solo cambió el contenido de `docs/05-ESTADO-DEL-PROYECTO.md` (§7) |
| Sin seguimiento (`-uall`) | 34 | **83**: los 34, 2 míos (la R5 archivada y las evidencias de M13) y los **47 de `Poly Haven/`**, que copió el creador |
| `src/` | 3 archivos (Fase 0): 176+/9− | **Idéntico** |
| `src/nucleo/Juego.ts` | 700 líneas, `d66d34a0…` | Igual |
| `estructura.txt` | `e08b8a2a…ba0f4` | Igual |
| De Codex | `CODEX-REPORT.md` `b5286543…`, evidencias `317757bf…`, R1 `8c0179c1…` | Iguales |

No hubo commit, push, merge, stash, reset ni cambio de rama.

## 2. La suite unitaria en serie [VERIFICADO]

### 2.1. Comprobaciones previas (registro 00)

- **El argumento llega a Vitest.**
  - `test:unit` es `vitest run --config pruebas/vitest.config.ts`, y npm añade al final lo que va después de `--`.
  - La salida de la corrida lo confirma: `> vitest run --config pruebas/vitest.config.ts --no-file-parallelism`.
  - Vitest 5.0.2 reconoce la opción, y con `fileParallelism === false` fija `maxWorkers` en 1 (`index.C-uw7tH9.js:13064`).
- **Los 54 archivos.**
  - La configuración incluye `pruebas/unitarias/**/*.test.ts`.
  - `vitest list --filesOnly` busca archivos sin ejecutar pruebas. Listó exactamente esos 54, iguales al glob.
  - Esa consulta no cambió ninguna caché (registro 00-caches-tras-list).
- **Condiciones.**
  - Directorio: `D:\JuegoDeTerror`. La ruta física (`realpathSync.native`) es la misma.
  - Versiones: Node 26.14.0, npm 11.21.3, Vite 8.3.1, Vitest 5.0.2, Rolldown 1.2.11 y TypeScript 7.0.2.
  - Entorno: no hay `.npmrc`, variables `npm_config_*`, `NODE_OPTIONS` ni `CI`.
  - npm: `ignore-scripts=false`, y `script-shell` sin valor, así que npm usa `cmd.exe`.
  - Ni `test:unit` ni `build` tienen pasos `pre` o `post`.
  - Las huellas de `package.json`, de las dos configuraciones, del bloqueo y de los 54 archivos están en el registro 00.

### 2.2. Resultado (registros 01 y 02)

| Campo | Valor |
|---|---|
| Comando | `npm run test:unit -- --no-file-parallelism`, desde Git Bash en `/d/JuegoDeTerror` |
| Hora | npm 10:50:02.733 → 10:51:36.830 (**94,1 s**); Vitest «Start at 10:50:06», «Duration 90.07s» |
| Código | **1** |
| Archivos | 54 recogidos, **54 fallidos** |
| Pruebas | «no tests»: 0 aprobadas, 0 fallidas, 0 omitidas, 0 fallas esperadas |
| Firmas (stderr) | 45 «Cannot read properties of undefined (reading 'config')», 6 «Vitest failed to find the current suite», 3 «Vitest failed to find the runner» |
| Trabajadores | Vitest: «Isolate 54 workers spawned · ~581ms startup each». El muestreo (1 s) vio 41 de los 54 `forks.js`, todos hijos del mismo proceso principal, y nunca más de 3 `node.exe` a la vez (npm, Vitest y un trabajador) |
| Repetición | **Ninguna** (D-037) |

**La misma firma que a las 09:29.** Comparé la firma de cada uno de los 54 archivos con la de la `test:rapido` en
paralelo de B1.2: **coinciden todas**.

### 2.3. Cachés (registros 00, 03 y 06)

| Caché | Antes | Después de la suite | Después del build |
|---|---|---|---|
| `node_modules/.vite/vitest/…/results.json` | 09:29:34, `dd62a4bb…` | 10:51:38, **mismo contenido** | Igual |
| `node_modules/.vite/deps` (27 archivos, del `dev` de las 09:32) | Huellas en el registro | Sin cambios | Sin cambios |
| Caché de compilación de Node (`%TEMP%\node-compile-cache`) | 636 archivos, último a las 09:32:43 | **Sin cambios** | 722 archivos, último a las 10:54:52 (el build) |

### 2.4. Corrección de la R5

En la R5 (§0, §6 y la bitácora) escribí dos cosas que esta corrida **desmiente**:

- «el fallo aparece en cuanto una corrida en paralelo incluye un archivo de prueba nuevo»;
- «el mismo conjunto en serie pasa».

Lo verificado era más estrecho: mis 4 archivos pasaron en serie (174/174). La suite completa en serie falla igual que en
paralelo. Al leer la R5 hay que quedarse con lo que dice la tabla de su §6, no con esa generalización.

### 2.5. El posible confusor (registro 07)

- **A las 10:46:59** había 12 entradas sin seguimiento, y ninguna era `Poly Haven/`.
- La carpeta se creó a las **10:49:50** y se modificó por última vez a las **10:50:08**.
- Tiene 47 archivos y 2.700.977.476 bytes, todos `.blend.zip`. Las fechas de los archivos (22-12) se conservaron de la
  copia.
- Coincide con el arranque de la suite en la misma memoria USB FAT32.
- Me detuve a preguntar, según la aclaración de D-019. El creador respondió «Sí, la copié yo» y «Documenta como
  afectada».

[HIPÓTESIS] Es poco probable que la copia haya decidido el resultado: la corrida de las 09:29 no la tuvo y dio las mismas
54 firmas. Aun así, no puedo descartarla, y por eso la corrida queda **afectada**.

## 3. La compilación de producción [VERIFICADO]

- **Comprobado antes:** `build` es `tsc --noEmit && vite build`, sin `pre` ni `post`.
  - No instala, no publica ni despliega: no hay `cap sync`, Vercel ni red.
  - No inicia servidores. El plugin de `vite.config.ts` solo actúa al servir.
  - `dist/` está ignorado por Git, y guardé su inventario antes de que el build lo reemplazara (registro 00-dist-antes).

| Campo | Valor |
|---|---|
| Hora | 10:54:43.169 → 10:54:52.390 (**9,2 s**; Vite «built in 2.75s») |
| Código | **0** |
| Advertencias | **Ninguna**. stderr vacío. Tampoco el aviso de tamaño: el mayor archivo pesa 1.207,96 kB y el límite es 1500 |
| Módulos | 271 transformados |
| Versión de la compilación | `0.1.0+local` (`VERCEL_GIT_COMMIT_SHA` vacía) |
| Escuchas | 0 en las 4 muestras. El muestreo fue escaso, porque la consulta de escuchas es lenta, así que pudo no captar la fase de Vite. Al terminar: 0 `node.exe` y 0 escuchas |

**Inventario de `dist/` (registros 00-dist-antes y 05):**
- Antes: 15 archivos, 4.396.346 bytes, del 2026-12-11. Después: 15 archivos, 4.398.451 bytes.
- **Cambiaron 8:** `index.html` y los 7 JavaScript de `assets/`, con nombres por huella nuevos. El CSS
  (`index-Cmb1Khv6.css`) conserva el nombre y el contenido.
- Los 6 estáticos de `public/` (audio, ícono, manifiesto, modelo, privacidad y fondo) quedaron idénticos.
- El `dist/` anterior se perdió, salvo su inventario con huellas. Es regenerable y no está versionado.

## 4. CL-04: lo nuevo, sin atribuir causa

**[VERIFICADO] La firma la decide la primera llamada a Vitest de cada archivo** (lectura estática, registro 09):

| Primera llamada de nivel superior | Archivos | Firma |
|---|---|---|
| `describe` (44) o `describe.each` (1, `puerta`) | 45 | «reading 'config'» |
| `beforeEach` | 3 | «failed to find the runner» |
| `afterAll` (3), `afterEach` (2) o `it` (1) | 6 | «failed to find the current suite» |

Así se explica que las firmas coincidan en serie y en paralelo: no dependen del orden ni de la concurrencia, sino de cada
archivo. [HIPÓTESIS] En el trabajador, las funciones de Vitest que importa el archivo de prueba no encuentran inicializado
el estado del ejecutor. Esto es compatible con dos instancias del módulo, una de las hipótesis de Codex R2 §7, pero no
lo demuestra.

**[VERIFICADO] La letra de unidad en los procesos** (registros 01 y 08):

- `npm prefix`, `process.cwd()`, `cmd /c cd`, `INIT_CWD` y `npm_config_local_prefix` dan **`D:`**.
- Pero el proceso principal que lanzó npm fue `"node" "d:\JuegoDeTerror\node_modules\.bin\\..\vitest\vitest.mjs" run …`,
  con **`d:` minúscula**.
- Cada trabajador mezcla las dos letras: `--require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs … d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js`.
- `tsc`, lanzado por npm en el build, también llevó `d:` (registro 04-procesos-build).
- **No sé de dónde sale la minúscula.** El PATH que muestra Git Bash está reconvertido, así que no la revela.
- **No sé si las corridas que pasaron tenían la misma mezcla**, porque en B1.2 no muestreé procesos. La de las 09:22
  (`npx`, en paralelo) recogió las pruebas (D-037), y otras corridas con `npx` fallaron.

**Lo que esto no demuestra.** Ninguno de los dos datos aísla una causa. Siguen abiertas las hipótesis de Codex R2 §7:

- la normalización de rutas o dos instancias;
- FAT32 y la primera ejecución tras escribir;
- Node, Vite, Vitest o las cachés;
- los procesos y trabajadores.

Lo que sí cambia es **qué hay que controlar**. Con npm, la letra que ve Vitest no es la del directorio.

**Consecuencia [PENDIENTE].** La suite unitaria completa **no está validada** con B1.2, ni en serie ni en paralelo. Hoy,
en este equipo, `npm run test:rapido` y `npm test` no sirven como verificación. De los 54 archivos, los únicos que
pasaron alguna vez en B1.2 fueron mis 4 y `ruido` y `respiracion`. Los tipos de las pruebas sí compilan
(`typecheck:tests` 0, R5).

## 5. Propuesta de adaptación de B8-A [PROPUESTA, sin ejecutar]

**Principio.** La etapa A conserva **un solo factor**, la letra (`D:` frente a `d:`, 20 y 20), como dicen D-027 y D-036.
Cada uno de los otros factores pedidos queda en una de dos situaciones:

- **constante** en A, con su motivo;
- **experimento aparte**, de un solo factor, fuera de las 120 y con su propia autorización.

### 5.1. Factores de la etapa A

| Factor | En B8-A | Por qué |
|---|---|---|
| **Conjunto fijo** | Solo `pruebas/unitarias/retiradaSinSalida.test.ts`, idéntico en las 40. Su SHA-256 se registra antes y se comprueba en cada corrida | Es el filtro de Codex R1 §11 y D-036, y el único con un contraste `D:`/`d:` ya observado. Un archivo implica un trabajador, así que cada corrida es corta. Límite: es un archivo **nuevo** (no está en HEAD), cuya primera llamada es `afterEach`, de firma «suite». Lo que se observe vale para él, no para la suite |
| **Letra** | **Único factor**: 20 `D:` y 20 `d:`, en orden alternado y aleatorizado con una semilla fija registrada antes | D-027 y D-036 |
| **Lanzamiento** | **Constante**: `node node_modules/vitest/vitest.mjs run --config pruebas/vitest.config.ts --maxWorkers=1 --no-file-parallelism --no-cache pruebas/unitarias/retiradaSinSalida.test.ts`, con argumentos relativos (los de R1), desde un directorio con la letra asignada. **Nunca npm ni npx** | Hoy npm puso `d:` en el proceso principal estando el directorio en `D:` (§4). Con la entrada relativa, Vitest hereda la letra del directorio |
| **Validez** | En cada corrida, registrar la línea de comandos del proceso principal y de los trabajadores que se capten. Si una ruta del proyecto lleva una letra distinta de la asignada, la corrida es una **condición inválida**: no se cuenta y la etapa se detiene para revisar el método | Codex R2 §7: «Verificar que el proceso hijo realmente conserve la letra asignada» |
| **Serie o paralelo** | **Constante**: `--no-file-parallelism --maxWorkers=1` | Con un archivo no hay paralelismo entre archivos; se fija para ser comparable con R1. Además, hoy la suite falló en serie y en paralelo con las mismas firmas: el paralelismo no es necesario para el fallo, y no hay motivo para cruzarlo en A |
| **Trabajadores** | **Constantes**: el pool por defecto (`forks`), el aislamiento por defecto y `--no-cache` (como R1). Registrar «Isolate … workers spawned», los PID y la jerarquía | No se varían en A, para no mezclar efectos |
| **Antiguos o nuevos** | **Constante** en A: un único archivo. Definiciones para todo B8: *antiguo*, en HEAD y sin cambios (hoy 48); *nuevo*, fuera de HEAD (hoy 6); *recién escrito*, modificado poco antes de la corrida, que es la variable del experimento FAT32 aparte | Hoy fallaron igual los antiguos y los nuevos (§2.4) |
| **Archivos del repositorio** | Durante la etapa no se crea ni se modifica ningún archivo. `git status -uall` y las huellas de la configuración, del bloqueo y del archivo de prueba se registran antes y después de cada bloque | Que la escritura reciente no se cuele en A |
| **Cachés** | Sin limpiar. Se registra el estado de `results.json` y de la caché de compilación de Node antes y después de cada corrida | D-037 |
| **Entorno** | Sin copias ni otra actividad en la USB durante la etapa (hoy pasó, §2.5). La misma carga, el mismo puerto USB y las mismas aplicaciones abiertas; el espacio libre se registra | Controlar el confusor de hoy |
| **Registro por corrida** | Lo de Codex R2 §7: identificador, hora, intervalo desde la última escritura, argumentos, PID y descendientes, rutas, huellas, versiones, cachés, salida íntegra, código, señal, duración y número recogido | — |
| **Clasificación** | Pasa · CL-04 (0 recogidas con firma «config», «suite» o «runner») · fallo real · falla esperada · error de infraestructura · condición inválida. Frecuencias por letra con su incertidumbre. **«0 de 20» no acredita que el problema se haya eliminado** | Codex R2 §7 |

### 5.2. Etapas B y C

- **El mismo protocolo:** el mismo guion, el mismo archivo (con el mismo SHA-256), la misma semilla y el mismo
  lanzamiento.
- **Registrar la diferencia del bloqueo** (Vite, Vitest, Rolldown y dependencias transitivas).
- **Comparar las frecuencias por letra entre etapas**, sin atribuir un cambio a una sola biblioteca (Codex R2 §7).
- Si B2 cambia de objetivo, revisar D-027 antes de interpretar B.

### 5.3. Experimentos aparte, de un solo factor (fuera de las 120, cada uno con su autorización)

| # | Factor | Diseño | Para qué |
|---|---|---|---|
| E1 | **Lanzador**: npm frente a `node` directo | La suite completa en serie, desde `D:`. `npm run test:unit -- --no-file-parallelism` frente a `node node_modules/vitest/vitest.mjs run --config pruebas/vitest.config.ts --no-file-parallelism`, que es lo mismo sin npm. Pocas corridas (por ejemplo 5 y 5), alternadas | Es lo más barato que conecta el dato de hoy con la validación pendiente de B1.2. Si con `node` directo pasa y con npm no, el lanzador queda señalado, **sin demostrar** el mecanismo |
| E2 | **Antiguo o nuevo** | La misma letra y el mismo lanzamiento que A. `retiradaSinSalida` (nuevo) frente a `idiomaYVoz` (antiguo, en HEAD). Los dos empiezan con `afterEach` y tienen la misma firma esperada | Separar «archivo fuera de HEAD» de «tipo de primera llamada» |
| E3 | **Serie o paralelo** | La suite completa desde `D:`, con el lanzador que E1 muestre que pasa | Sin un lanzamiento que pase, medir el paralelismo sobre un fallo del 100 % no informa nada |
| E4 | FAT32 o NTFS | El de Codex R2 §7, ya separado por D-036 | — |

**Mi recomendación:** E1 antes de A. A no depende de E1, pero E1 es la que puede responder hoy si la suite de B1.2 se
puede validar en este equipo. La decisión es tuya.

## 6. Propuesta de instantánea post-B1.2 [PROPUESTA, pendiente de tu autorización tras la revisión de Codex]

- **Destino:**
  - `D:\Respaldos\LasParedesOyen\2026-12-23-post-B1.2\`;
  - después, copia verificada en `C:\ElMundoDeManu_GameStudio\Respaldos\LasParedesOyen\2026-12-23-post-B1.2\`;
  - no se modifica ninguno de los 4 respaldos existentes.
- **Receta:** la misma de post-B1.1, con su guion probado (D-031):
  - el `bundle` de las ramas y etiquetas;
  - `git diff --binary HEAD` (hoy 55.298 bytes);
  - copias de los 11 modificados y de los nuevos, de `package-lock.json` y de `estructura.txt` aparte;
  - los 13 CRLF;
  - `SHA256SUMS`, `estado.txt`, `RECONSTRUCCION.md` y `VALIDACION.txt`.
- **Cambios necesarios en la receta:**
  1. **Excluir `Poly Haven/` expresamente.** La receta toma los nuevos con `git ls-files --others --exclude-standard`, y
     hoy eso incluiría los 2,6 GB. Además, D-034 dice «Sin recursos de Poly Haven». En su lugar, `estado.txt` dejará
     anotada la exclusión con el número de archivos y el tamaño. Una salvaguarda detendría el guion si la lista de nuevos
     pasa de unos pocos MB: hoy son 35 archivos y 801.821 bytes.
  2. Excluir `dist/`, que es regenerable e ignorado. En `estado.txt` quedará solo la huella de su inventario.
  3. No volver a incluir el stash, que no cambió (`b230cdbc`) y ya está en el complemento. Su identificador se anota.
  4. El contenido: las 5 herramientas, las 7 piezas de prueba nuevas, `vite.config.ts`, `package.json`,
     `playwright.config.ts`, los documentos, `docs/colaboracion/` con su historial (las evidencias de B1.2 y M13
     incluidas) y `AGENTS.md`.
- **Inventario:**
  - uno nuevo, `INVENTARIO-con-post-B1.2.txt` (5 respaldos), con su `.sha256`, sin tocar los dos inventarios
    existentes;
  - verificar con `herramientas/verificarRespaldos.mjs`, el de los 4 antes y el de los 5 después, los dos con código 0.
- **Validación:**
  - una reconstrucción en una carpeta desechable desde el `bundle`, el parche y las copias, comparando las huellas;
  - lo mismo desde la copia de `C:`;
  - dejar anotado que el repositorio no cambió (estado, referencias y stash antes y después).
- **Momento:** después de la revisión de Codex. Si esa revisión lleva a cambios, la instantánea se toma después de
  aplicarlos.

## 7. Documentación de esta intervención

| Archivo | Cambio |
|---|---|
| `docs/colaboracion/DECISIONS.md` | Fila M13; D-037 (suite, build, CL-04 y B8-A, con las dos respuestas sobre `Poly Haven/`), D-038 (documentación) y D-039 (respaldos); notas de estado en D-027, D-032, D-033 y D-036 |
| `docs/colaboracion/CLAUDE-REPORT.md` | Esta R6. La R5 está archivada íntegra (`63ba7df8…`) |
| `docs/colaboracion/historial/README.md` | 2 filas: la R5 y las evidencias de M13 |
| `docs/colaboracion/historial/2026-12-23-claude-evidencias-M13.md` | Nuevo, `b88361a8…`, 1607 líneas: los registros con el usuario, la carpeta temporal y las tuberías de VS Code tapados |
| `docs/05-ESTADO-DEL-PROYECTO.md` | Una fila nueva en la bitácora. «Portátil prestado» corregido en sus dos menciones, ambas en «Cómo se trabaja» (líneas 304 y 322) |

- La línea 3 de `05-ESTADO`, «varios computadores (algunos prestados)», habla de los equipos en general, y la dejé.
- La fila de B1.2 de la bitácora enlaza a `CLAUDE-REPORT.md`, que ahora es la R6 (la R5 está en el historial). No
  reescribí esa fila, por la regla de no tocar filas antiguas; la corrección de su «no en serie» está en la fila nueva.
- `CHATGPT-REVIEW.md` no se tocó, porque M13 no lo pide.
- No se tocaron los informes ni las evidencias de Codex.
- Ningún archivo nuevo o modificado tiene CR.

## 8. Cumplimiento del protocolo (D-019, D-035 y D-037)

- **Cada ejecución, una sola vez:** la suite y la compilación. Además hubo consultas de solo lectura que no ejecutan
  pruebas: `vitest list --filesOnly`, `npm prefix`, `npm run env` (no hay un script `env`, así que npm solo imprime su
  entorno) y la lectura de los archivos. Repetí las tres primeras una vez, redirigidas a un archivo, para registrarlas.
- **Todo quedó guardado desde el primer intento:** stdout, stderr, código, horas, procesos y cachés.
- **El guion de muestreo cambió entre la suite y el build:** le añadí el registro de escuchas para el build. El de la
  suite no lo tenía. Está anotado en las evidencias.
- **Al ver `Poly Haven/` me detuve antes de seguir** (D-019), pregunté al creador y seguí con su respuesta.
- No corregí nada tras la falla. No reinicié, no limpié cachés, no trasladé el repositorio y no toqué `Poly Haven/`.

## 9. Riesgos y límites residuales

- **CL-04:** la suite unitaria completa no está validada con B1.2, ni en serie ni en paralelo. Hoy, en este equipo, ni
  `test:rapido` ni `npm test` verifican nada. Cualquier commit del trabajo pendiente se haría sin esa verificación.
- **`Poly Haven/` dentro del repositorio público** (2,6 GB, sin seguimiento y sin `.gitignore`):
  - un `git add -A` o `git add .` la subiría;
  - cualquier receta que copie «los nuevos» la arrastraría (§6);
  - la bitácora de la Fase 0 decía que esos recursos quedaban fuera del repositorio.
  - No la toqué; qué hacer con ella lo decides tú (§10).
- **La corrida de hoy está afectada** por la copia simultánea (§2.5).
- **El `dist/` de hoy sale del árbol de trabajo**, con los cambios de la Fase 0 y B1.2 sin commit. Un `npm run android`
  lo sincronizaría así.
- **Muestreo incompleto:** vio 41 de 54 trabajadores en la suite y 4 muestras en el build.
- **Siguen vigentes los de la R5 §9:**
  - H-01 crítico, con Vite 8.3.1;
  - Vite a mano con otra configuración salta las dos capas;
  - no hay integridad criptográfica de `node_modules`;
  - la lista exacta de scripts;
  - la segunda copia está en el mismo portátil;
  - la restauración del stash no está ensayada.

## 10. Decisiones pendientes del creador

1. **La revisión de Codex** de B1.2 (R5) y de esta R6.
2. **B8-A:** aceptar, cambiar o rechazar la adaptación del §5, y si autorizas E1 (y cuándo) antes de A.
3. **`Poly Haven/`:** sacarla del repositorio o excluirla con `.gitignore` (lo segundo es un cambio en el repositorio
   que necesita tu autorización). Mientras tanto, cuidado con `git add`.
4. **La instantánea post-B1.2** (§6), tras la revisión de Codex.
5. **El commit**, que haces tú, sabiendo que la suite no está validada.
6. **«Cómo se trabaja»** dice «`npm run test:rapido`: tipos y unitarias (~10 s)». En este equipo, hoy no es cierto. ¿Lo
   anoto? No lo cambié, porque M13 limita la bitácora a los resultados de esta intervención.
7. **B2**, después de B8-A, como dice D-036.

## 11. El código del juego está intacto [VERIFICADO]

- `src/` tiene los mismos 3 archivos de la Fase 0 y el mismo `diff`: 176+/9−.
- `src/nucleo/Juego.ts` tiene 700 líneas, con SHA-256 `d66d34a0…`, el mismo que Codex R2.
- `estructura.txt`, las partidas guardadas, las pruebas, sus configuraciones, los scripts y las dependencias están sin
  tocar.

## 12. Para la revisión de Codex

- **Los registros:** los 20, con los 2 guiones, están en las evidencias. Las huellas son las de los originales, que quedan en la carpeta
  temporal de la sesión.
- **Las afirmaciones que más conviene contrastar:**
  - la correspondencia entre la firma y la primera llamada (registro 09: se puede repetir leyendo los archivos);
  - la mezcla de letras en los procesos (registro 01);
  - la corrección de la R5 (§2.4).
- **El diseño del §5:** que cada factor esté justificado y que A conserve un solo factor.

**Me detengo aquí** y espero tu autorización.
