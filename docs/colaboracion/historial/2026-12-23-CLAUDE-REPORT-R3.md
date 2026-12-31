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
| Revisión | **R3** |
| Fecha y hora | 2026-12-23 01:45 (UTC−05:00) |
| Autor | Claude Code (modelo Claude Opus 5.5) |
| Intervención | **B1.1** (CX-01 a CX-05 y CL-05), autorizada por el creador el 2026-12-23 (**M10**; [D-019](DECISIONS.md#d-019) a [D-030](DECISIONS.md#d-030)). Sin cambios en el código del juego |
| Rama | `sprint-5` |
| HEAD | `83864b60dc000f644f720ac9b0c7e645712ebf24` (= `origin/sprint-5`; `origin/main` = `c3e6392`; sin `fetch`) |
| Última revisión de `CODEX-REPORT.md` leída | **R1**, 2026-12-22 23:43, SHA-256 `8c0179c150bc5b8f57652d93fe77cb9d00592c31788bd973a3269be5b0d7d62b` (sin cambios durante B1.1) |
| Revisión sustituida | [R2 íntegra](historial/2026-12-23-CLAUDE-REPORT-R2.md) (SHA-256 `053c2a0518a8f9e5cf3f1737c15d11b42ebf5c891104576c71e4497f264cfc88`) |
| Evidencias | [`historial/2026-12-23-claude-evidencias-B1.1.md`](historial/2026-12-23-claude-evidencias-B1.1.md) (SHA-256 `21c3edb4…a3f4839`): registros reales, con las IP del equipo tapadas |

## 0. Resumen

- B1.1 está **implementado y verificado por Claude**. **No está revisado por Codex**, así que nada queda cerrado
  (D-024). B0 y B1 siguen «aprobados con observaciones».
- Se siguió el orden de D-019:
  1. estado del repositorio;
  2. S1;
  3. B1.1;
  4. pruebas;
  5. documentos;
  6. parada.
- **CX-01:** la receta de la Fase 0 fallaba al ejecutarla al pie de la letra. Las recetas corregidas (S1 y Fase 0) se
  probaron extrayendo el bloque del propio documento y corriéndolo en carpetas nuevas.
- **CX-02:** las guías dicen que la red «no está disponible por ahora» (D-012). `dev:lan` y `preview:lan` pasan antes
  por un **guardián de versión** (D-020) que hoy los rechaza.
- **CX-03:** las pruebas de los scripts oficiales cubren lo que pidió D-021. Además se observaron escuchas reales por
  PID. **El guardián y las pruebas no impiden un comando escrito a mano**, como `npm run dev -- --host 0.0.0.0`.
- **CX-04:** **preparado, no validado.** Se comprobó que copiar y restaurar `node_modules` es viable. S2 y la
  reversión real se hacen dentro de B2, que no está autorizado.
- **CX-05:** hay una tabla única de qué lee y qué escribe cada herramienta. CLAUDE.md y AGENTS.md la remiten.
- **CL-05:** el comentario de `directorNormal.spec.ts` pide `--host 127.0.0.1`.
- `test:rapido`: **755 + 1 falla esperada** (52 archivos), dos veces.
- El incidente de Vitest apareció **dos veces**, con `D:` en mayúscula. Está registrado; no se ocultó.
- **Hallazgo nuevo del entorno:** `D:` es una **memoria USB FAT32**. El repositorio y todos los respaldos están en el
  mismo dispositivo.

## 1. Estado del directorio de trabajo

**Al empezar (00:56) [VERIFICADO]:** igual que al cerrar M9.
- 10 modificados y 16 sin seguimiento; índice vacío.
- `stash@{0}` (del creador, «respaldo: arreglo de arranque Android…») sin cambios.
- `CODEX-REPORT.md` `8c0179c1…`.
- `git diff --stat HEAD -- src/`: 3 archivos, 176 inserciones y 9 borrados. `src/nucleo/Juego.ts`: 700 líneas.

**Al terminar [VERIFICADO]:**
- Misma rama y HEAD. Índice vacío (`git diff --cached` = 0). El mismo único stash.
- **11 modificados:** los 10 de antes más `pruebas/recorridos/directorNormal.spec.ts`, solo en un comentario.
- **21 archivos sin seguimiento** (16 de antes y 5 nuevos de esta intervención, listados en §9).
- `src/`:
  - mismo diff (3 archivos, 176/9);
  - las 3 huellas iguales a las de S1 (`sha256sum -c`: OK);
  - ningún archivo nuevo sin seguimiento en `src/`.
- `Juego.ts`: 700 líneas y sin cambios frente a HEAD.
- `estructura.txt`: `e08b8a2a97f8975d9d86…` (sin cambios).
- `CODEX-REPORT.md`: sin cambios.
- `package-lock.json`: `d2ea48ae…` (sin cambios). No se instaló nada.

## 2. Qué leí

- `CLAUDE.md`, `AGENTS.md`, `docs/05-ESTADO-DEL-PROYECTO.md` y `DECISIONS.md` (hasta D-017 al empezar).
- `CODEX-REPORT.md` R1, en especial §§17–21: CX-01 a CX-05, CL-01 a CL-08 y métricas.
- Mi R2 y el consolidado R2.
- El respaldo `2026-12-22-fase0`: `RECONSTRUCCION.md` e `INFORME-B0-B1.md`.
- El código de la CLI de Vite 8.3.1 que trata `--host`, la raíz y `--config` (`node_modules/vite/dist/node/cli.js`).
- `resolveConfig` y la configuración de Playwright.

## 3. Evidencia por hallazgo

Para cada uno: qué se hizo, con qué se comprueba y qué falta. **Ninguno se da por cerrado**: lo decide el creador
después de la revisión de Codex.

### CX-01 — Media · Receta de reconstrucción de B0

**Hecho:**
- Se creó la instantánea **S1** en `D:\Respaldos\LasParedesOyen\2026-12-23-post-B1\`. Contiene:
  - parche binario de los 10 modificados;
  - copia de los 15 nuevos y de `package-lock.json`;
  - `estructura.txt` aparte;
  - `estado.txt`;
  - 27 huellas del repositorio;
  - `RECONSTRUCCION.md` y `VALIDACION.txt`;
  - un manifiesto de 35 archivos, cuyo SHA-256 es `edfed9a1…d8f1a0`.
- Se agregó `FE-DE-ERRATAS.md` (`a1c91dec…baf981`) en la carpeta de la Fase 0 **sin tocar sus 10 archivos**
  (verificados antes y después). Explica los errores de las líneas 41 y 46 de su receta, trae el bloque corregido y
  advierte que no se use el paso 7 (vuelta atrás de B2) de `INFORME-B0-B1.md`.

**Receta corregida.** Para cada bloque:
- `set -euo pipefail`;
- un destino que debe no existir;
- `git archive` de `83864b6`;
- `git -c core.autocrlf=false apply --check` y después `apply`;
- `mkdir -p` de cada carpeta antes de `cp -p`;
- `sha256sum -c --strict`, con `estructura.txt` aparte.

**Evidencia [VERIFICADO]** ([evidencias §1](historial/2026-12-23-claude-evidencias-B1.1.md#1-respaldo-s1-y-validación-de-las-recetas-cx-01)):
- La receta original, ejecutada tal cual: `cp: cannot create regular file 'docs/auditorias/': Not a directory`, código 1.
- Los bloques extraídos de `RECONSTRUCCION.md` (S1) y de `FE-DE-ERRATAS.md`, corridos en carpetas nuevas fuera del
  repositorio:

  | Receta | Resultado | Código |
  |---|---|---|
  | S1 | 26/26 OK + `estructura.txt` | 0 |
  | Fase 0 | 7/7 OK + `estructura.txt` | 0 |

- El bloque de la Fase 0 es idéntico en los dos documentos (`059fe588…`). Con un destino que ya existe, la receta se
  niega (código 1).
- Árbol S1 reconstruido frente al directorio de trabajo:
  - mismo conjunto, 567 archivos;
  - 554 idénticos byte a byte;
  - 13 que difieren solo en fin de línea, que son exactamente los de CL-01;
  - 0 distintos y 0 CR en los archivos del parche.
- Fase 0 frente a S1: solo difieren los archivos posteriores a B0.
- `git status` quedó idéntico antes y después, y las 27 huellas de S1 siguen iguales en el repositorio.

**Falta:** la revisión de Codex. La copia en otro dispositivo, que espera la elección del creador (§5).

### CX-02 — Alta · Las guías ofrecían la red sin la condición de D-012

**Hecho:**
- `README.md:366`: el párrafo del celular dice que no está disponible por ahora (D-012). Nombra el aviso, el guardián
  y que pasarlo no autoriza nada; también, que los comandos manuales se lo saltan y que se use la versión publicada.
- Filas `dev:lan` y `preview:lan` del README (`:379`, `:383`): «**No disponible por ahora** (D-012)…».
- `docs/04-PROTOCOLO-PLAYTESTING.md:67`.
- `vite.config.ts:19`, `:28`: solo comentarios.
- `AGENTS.md:51`.
- La sección «Cómo se trabaja» de `05-ESTADO`.

**Guardián:** `herramientas/comprobarViteParaRed.mjs` (131 líneas; D-020). En `package.json:9`, `:12`:

```
"dev:lan": "node herramientas/comprobarViteParaRed.mjs && vite --host",
"preview:lan": "node herramientas/comprobarViteParaRed.mjs && vite preview --host",
```

- **Política:** `VERSION_MINIMA = '8.3.8'` **y además** `VERSIONES_APROBADAS = ['8.3.8']`. Una versión mayor (8.3.9,
  8.4.5, 9.0.0) se rechaza hasta revisarla y añadirla con autorización: así, una versión superior no se da por segura.
- **SemVer estricto.** Rechaza:
  - `v8.3.8`, `8.3`, `8.3.8.1`, `08.3.8`, espacios, saltos de línea y números enormes;
  - versiones preliminares (`8.3.8-beta.1`, `8.3.8-0`) y metadatos de compilación (`8.3.8+local`).
- **Versión instalada de verdad:**
  - lee `node_modules/vite/package.json` y exige `name === 'vite'` y una `version` de texto;
  - comprueba que `require.resolve('vite/package.json')` desde la raíz llegue al mismo archivo;
  - si algo falla, la versión queda indeterminada y la respuesta es rechazar (código 2).
- **Códigos:** 0 permitida, 1 rechazada, 2 indeterminada o error interno (todo va dentro de `try/catch`).
- Mensaje en español. Sin consultas de red. Si rechaza, `&&` no deja arrancar Vite.
- Importar el archivo **ejecuta** la comprobación, así que falla cerrado. Las pruebas activan antes una marca global.

**Evidencia [VERIFICADO]:**
- Ejecutado solo, con 8.3.1 instalada: código 1 y el mensaje en español. Antes y después, 0 escuchas y ningún proceso
  de Vite.
- `comprobarViteParaRed.test.ts`: **41/41**. Incluyen la CLI real como proceso hijo: con 8.3.1, código 1.
- `servidorLocal.test.ts`, bloque CX-02: en `README.md`, `04-PROTOCOLO`, `vite.config.ts` y `AGENTS.md`, cada párrafo
  o fila que nombra `dev:lan`/`preview:lan` debe contener «D-012».
  - Antes de corregir las guías, esa prueba falló en los 3 archivos que aún no lo tenían. Es el fallo legítimo del
    incidente 2.
  - Después pasa.

**Límites:**
- **No ejecuté `npm run dev:lan` ni `preview:lan`**, ni siquiera para ver el rechazo, porque D-012 y D-019 prohíben los
  servidores por LAN.
- Que `&&` corte la cadena dentro de `npm run`, en `cmd.exe`, se sigue del código de salida 1 comprobado y del
  comportamiento de `&&`. **No se observó ejecutando el script.**
- Con 8.3.8 instalada, el guardián dejaría pasar `vite --host` a **todas** las interfaces: pasarlo no es una
  autorización (D-020).
- La lista de aprobadas es una regla del proyecto; **no sustituye** a `npm audit` ni a revisar los avisos.

### CX-03 — Media · Las pruebas de exclusividad local admitían falsos negativos

**Hecho:** `servidorLocal.test.ts`, reescrita: de 5 pruebas a **52**.
- **Analizador de scripts.**
  - Parte los comandos encadenados (`&&`, `||`, `;`, `|`, `&`) respetando las comillas.
  - Detecta Vite invocado como `vite`, `npx [opciones] vite`, `npm exec -- vite`, `node …/vite/bin/vite.js` y
    `node_modules\.bin\vite(.cmd)`, con o sin prefijos de entorno (`X=…`, `cross-env`, `env`, `set`).
  - Sigue `npm run`, `run-script`, `start` y `test` (hasta 5 niveles), sumando lo que va después de `--`.
  - Recoge **todas** las apariciones de `--host`, en las dos sintaxis (un `--host` suelto cuenta como abierto), y
    también `-c`/`--config`, la raíz posicional y el subcomando.
- **Reglas:**
  - Fuera de exactamente `dev:lan` y `preview:lan`, ningún `--host` o uno solo igual a `127.0.0.1`.
  - Ningún `--config`, raíz ni variable de entorno.
  - Los dos scripts LAN tienen exactamente dos segmentos: el guardián primero, unido con `&&`, y un solo `--host`
    suelto sobre el servidor del tipo correcto.
- **Unos 40 casos negativos sin arrancar nada.** Entre ellos:
  - `--host 0.0.0.0`, `--host=::` y una IP de red;
  - `--host 127.0.0.1 --host 0.0.0.0`;
  - un script que llama a `npm run dev -- --host`;
  - `--config otro.ts` y una raíz posicional;
  - `HOST=… vite`;
  - otro nombre terminado en `:lan`;
  - el guardián después de Vite, o unido con `;` o `||`;
  - un script inexistente.
- **Configuración efectiva:**
  - Solo existe `vite.config.ts` entre los nombres que Vite busca por defecto.
  - `resolveConfig`, en serve y en preview, carga ese archivo y da `server.host` y `preview.host` = `127.0.0.1`,
    también con `HOST`, `VITE_HOST`, `VITE_SERVER_HOST`, `VITE_PREVIEW_HOST` y `SERVER_HOST` = `0.0.0.0` (después se
    restauran).
  - `vite.config.ts` solo lee `VERCEL_GIT_COMMIT_SHA` y la de Playwright solo `PRUEBAS_NAVEGADOR`.
  - Playwright (configuración importada): el comando del `webServer` pasa el analizador; `cwd` es la raíz; `url` y
    `baseURL` usan el nombre `127.0.0.1` con el puerto de `--port`; `reuseExistingServer` es `false`.

**Escuchas reales** ([evidencias §2](historial/2026-12-23-claude-evidencias-B1.1.md#2-escuchas-reales-del-servidor-cx-03-parte-dinámica), 01:32–01:33) [VERIFICADO]:

| Arranque | Listo | Escucha del árbol (PID) | HTTP | `0.0.0.0` / `::` | `[::1]` y 5 IP de red | Al cerrar |
|---|---|---|---|---|---|---|
| `npm run dev` | 2,1 s | `127.0.0.1:5173` (4756) | 200 | 0 | no conecta | 0 procesos, 0 escuchas |
| `npm run preview` | 1,9 s | `127.0.0.1:4173` (37160) | 200 | 0 | no conecta | 0 procesos, 0 escuchas |
| `webServer` de Playwright (`ratonLibre`) | 3,3 s | `127.0.0.1:5174` (36744) | 200 | 0 | no conecta | Playwright salió con 0 («1 passed (11.8s)»); 0 procesos, 0 escuchas |

- Se revisó todo el árbol de cada PID raíz, en IPv4 e IPv6, y no había escuchas de otros procesos en esos puertos.
- El banner de Vite mostró solo «Local».
- Cada arranque se cerró con `taskkill /T` sobre su propio PID raíz.

**Límites (D-021):**
- **Las garantías son de los scripts y configuraciones oficiales.**
- Vite toma el **último** `--host` (`filterDuplicateOptions`), así que `npm run dev -- --host 0.0.0.0` abre la red a
  pesar de todo esto. También quedan fuera `npx vite --host`, un servidor creado desde código y una configuración
  pasada a mano.
- El analizador es un modelo del intérprete de comandos, no el intérprete.
- Las escuchas se observaron una vez, en este equipo y con Vite 8.3.1.

**Falta:** la revisión de Codex. Repetir la observación de escuchas después de B2.

### CX-04 — Alta · La vuelta atrás de B2 podía deshacer B1

**Hecho (preparación, D-022):** el orden de reversión quedó escrito en D-022 y en S1 (`RECONSTRUCCION.md`). Es este:
1. `package.json` y `package-lock.json` **desde S2**, nunca desde HEAD ni con Git.
2. La copia verificada de `node_modules`.
3. `npm ci` solo como alternativa autorizada.
4. Verificar versiones, huellas, scripts locales, pruebas y escuchas.

**Viabilidad de copiar `node_modules`** ([evidencias §3](historial/2026-12-23-claude-evidencias-B1.1.md#3-copiar-y-restaurar-node_modules-cx-04-preparación-de-b2-no-es-la-reversión-de-b2)) [VERIFICADO]:
- **Qué hay:** 8654 archivos y 1738 carpetas (114 vacías); **0 enlaces o puntos de reanálisis**; 202.591.825 bytes;
  ruta más larga, 277 caracteres (`LongPathsEnabled = 1`).
- **Copia de ida:** `robocopy /E /COPY:DAT /DCOPY:DAT /FFT` dio código 1 en 320 s.
- **Restauración:** con `/MIR`, código 1 en 283 s.
- **Resultado:** los tres manifiestos (ruta, tamaño y SHA-256 de cada archivo, más carpetas vacías y enlaces) son
  idénticos: `c448712a…`.
- **Desde la copia restaurada:** `vite --version` da 8.3.1 y el `.node` de Rolldown 1.2.11 carga.
- **Espacio:** quedan 87,6 GB libres. Las copias de prueba eran mías y se borraron; los manifiestos se guardaron.

**Por qué no está resuelto (D-024):** falta crear S2 justo antes de instalar, copiar `node_modules` de verdad,
y probar la reversión dentro de B2. **No se ejecutó ninguna instalación ni reversión.**

**Advertencia:** durante la copia de S2 no hay que correr Vite ni Vitest, porque pueden escribir en `node_modules/.vite`.

### CX-05 — Media · Quién lee y escribe qué

**Hecho (D-029):**
- `docs/colaboracion/README.md:21`: sección «Qué lee y qué escribe cada uno». Una tabla con filas para Claude Code,
  Codex y ChatGPT dice qué lee cada uno antes de empezar y qué escribe siempre, solo con autorización y nunca. También
  qué hace en una auditoría de solo lectura y qué puede aprobar o cerrar: ninguno puede.
- `CLAUDE.md:13`:
  - remite a esa tabla como única respuesta;
  - dice que sus reglas valen para todas las herramientas;
  - marca «Este párrafo y el siguiente son solo para Claude Code»;
  - la bitácora queda «dentro del alcance que el creador autorizó», y Codex no la actualiza sin autorización expresa.
- `AGENTS.md` reescrito:
  - las reglas de CLAUDE.md valen para todos, salvo esos dos párrafos;
  - remite a la tabla;
  - la bitácora, solo con autorización expresa;
  - la sección de entorno incluye USB FAT32, `D:` mayúscula, D-012 y D-020.
- **No se tocaron** la rama `sprint-4` ni los «27 minutos» de `CLAUDE.md`: son de B9.

**Falta:** que Codex compruebe que, para cada herramienta, hay una sola respuesta, también en una auditoría de solo
lectura.

### CL-05 — Baja · Guía de `directorNormal.spec.ts`

**Hecho:** solo cambió el comentario, en `pruebas/recorridos/directorNormal.spec.ts:9-11`.
- El paso 2 dice arrancar Vite **siempre** con `--host 127.0.0.1`, porque la configuración de la etiqueta tiene
  `host: true` (CL-05; D-012).
- El paso 3 usa `http://127.0.0.1:5175`.

**No se ejecutó** la regrabación.

**Observación:** el paso 2 menciona una unión (*junction*), que en FAT32 no se puede crear. Este equipo necesitaría otro
método; no lo cambié porque no era parte de CL-05.

## 4. Pruebas ejecutadas (todas autorizadas en D-023)

| Prueba | Resultado |
|---|---|
| Recetas S1 y Fase 0 en carpetas nuevas | 26 + 1 y 7 + 1 OK; receta original: código 1 (§3, CX-01) |
| `comprobarViteParaRed.test.ts` sola | 1.ª corrida (01:10:00): **falló, incidente 1** (0 pruebas); la siguiente: 41/41 |
| `servidorLocal.test.ts` sola | 1.ª corrida (01:13:22): **falló, incidente 2** (0 pruebas); la siguiente: 49/52, con 3 fallos legítimos (guías aún sin corregir); después de corregirlas, 52/52 |
| Guardián ejecutado solo | Código 1 con 8.3.1; 0 escuchas |
| Escuchas reales de dev, preview y Playwright | §3, CX-03 |
| Recorrido corto `ratonLibre` (Playwright, juego real) | 1 passed (11,8 s) |
| `npm run test:rapido` (01:33:46) | tipos OK; 52 archivos; **755 + 1 falla esperada (756)**; 7,58 s; código 0 |
| `npm run test:rapido` final, con los documentos cerrados (01:40:06) | **755 + 1 falla esperada (756)**; 8,52 s; código 0 |

- La aritmética: 667 de antes − 5 de la vieja `servidorLocal` + 52 + 41 = 755.
- **No se ejecutaron**, por D-023:
  - la batería completa (`npm test`);
  - `MEDIR_CERRADURAS` y `MEDIR_DERRUMBE`;
  - nada por LAN, ni `dev:lan` ni `preview:lan`;
  - `npm run build`.

## 5. Respaldos

| Respaldo | Dónde | Estado |
|---|---|---|
| Fase 0 (B0) | `D:\Respaldos\LasParedesOyen\2026-12-22-fase0\` | 10 archivos intactos + `FE-DE-ERRATAS.md` |
| S1 (post-B1, antes de B1.1) | `D:\Respaldos\LasParedesOyen\2026-12-23-post-B1\` | Creado, verificado y sellado (manifiesto `edfed9a1…`) |
| S2 | — | Se crea justo antes de B2 (D-019) |
| Segunda copia | — | **Pendiente: el creador elige el dispositivo** (D-022). No escribí en ningún otro |

**Hallazgo nuevo [VERIFICADO]:** `D:` es una memoria USB FAT32 de 124 GB (Kingston DataTraveler 3.0).
- Ahí están **el repositorio y todos los respaldos**: si la memoria falla o se pierde, se pierde todo lo que no tiene
  commit.
- `C:` es el disco interno del equipo (NVMe, NTFS, unos 456 GB libres). Es una opción posible, no la elegí: el
  dispositivo lo decide el creador.
- S1 no contiene los cambios de B1.1, porque es anterior. Hoy esos cambios solo existen en el directorio de trabajo.

## 6. Incidente de Vitest (CL-04)

Dos episodios ([evidencias §4](historial/2026-12-23-claude-evidencias-B1.1.md#4-incidente-intermitente-de-vitest-cl-04-dos-episodios)).
Entorno: Node v26.14.0, Vite 8.3.1, Vitest 5.0.2, Git Bash, `process.cwd()` = `D:\JuegoDeTerror` (**D mayúscula**).

| Episodio | Cuándo | Mensaje | Estado previo | La corrida siguiente |
|---|---|---|---|---|
| 1 | 01:10:00 | «Vitest failed to find the runner» en `beforeAll` (línea 31); 0 pruebas | Primera corrida de `comprobarViteParaRed.test.ts`, recién creada | 41/41 |
| 2 | 01:13:22 | «TypeError: Cannot read properties of undefined (reading 'config')» en el primer `describe` (línea 202); 0 pruebas. Es la firma que Codex vio con `d:` minúscula | Primera corrida tras reescribir `servidorLocal.test.ts` | Cargó las 52 pruebas |

- **Lo que no se guardó:** la salida completa del primer intento. Del episodio 1 quedan sus últimas 25 líneas; del
  2, la firma.
- **Lo que se guardó:** la repetición, completa, en los dos casos. Hubo una sola repetición por episodio.
- **Lo que esto debilita:** que la `d` minúscula sea necesaria.
- **[HIPÓTESIS]:** el patrón «primera corrida tras crear o cambiar el archivo» y los 2 s de resolución de FAT32 en la
  hora de modificación. Contra esa hipótesis, Vitest dice que rehace las transformaciones en cada corrida (sin caché en
  disco). **No probado.** B8 (D-027) es el lugar para medirlo.
- El USB añade una variable: D-027 pide mantener constantes las demás condiciones, y las etapas A–C deberían correr en
  el mismo dispositivo.

## 7. Limitaciones

- El guardián y las pruebas protegen los **scripts y configuraciones oficiales**. No protegen un comando manual
  (`npm run dev -- --host 0.0.0.0`, `npx vite --host`) ni un servidor creado desde código. **No impiden
  absolutamente cualquier exposición.**
- `dev:lan` y `preview:lan` nunca se ejecutaron. El rechazo dentro de `npm run` se deduce; no se observó (§3, CX-02).
- CX-04 está solo preparado: la viabilidad se probó, la reversión no.
- Las escuchas se observaron una vez, con Vite 8.3.1, en este equipo.
- El documento de evidencias tapa las IP; el resto de las salidas está igual.
- No tengo los primeros intentos completos de los dos incidentes.
- Codex no ha revisado nada de B1.1.

## 8. Riesgos

- **Vite 8.3.1 sigue instalada** (H-01 crítica, abierta). La red está prohibida (D-012) y se puede abrir a mano.
- **Un solo dispositivo:** el repositorio, S1, la Fase 0 y el trabajo sin commit están en la misma USB FAT32.
- El trabajo de la Fase 0, B1 y B1.1 sigue **sin commit**: solo existe en el directorio de trabajo, más S1 para lo
  anterior a B1.1.
- CL-04 puede dar fallos falsos en la primera corrida tras cambiar una prueba.
- Los 13 archivos de `src/` en CRLF (CL-01) siguen así (aplazado, D-030).

## 9. Archivos de esta intervención

**Nuevos, sin seguimiento:**

| Archivo | SHA-256 |
|---|---|
| `herramientas/comprobarViteParaRed.mjs` | `0f16c4520c766a38796e6a34ca6134684d40b223e0f9d14649511872c7e565b3` |
| `pruebas/unitarias/comprobarViteParaRed.test.ts` | `bc570ee614552f26cc0aacfdfb34fdf254bee9d3fcac5c0df6a2fbdf3291f646` |
| `docs/colaboracion/historial/2026-12-23-claude-evidencias-B1.1.md` | `21c3edb44ad24a4a19cc74905fe7a0aa5a96bd01c463ea39ed8917427a3f4839` |
| `docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R2.md` (copia exacta de R2) | `053c2a0518a8f9e5cf3f1737c15d11b42ebf5c891104576c71e4497f264cfc88` |
| `docs/colaboracion/historial/2026-12-23-CHATGPT-REVIEW-R2.md` (copia exacta de R2) | `3b5b569895d85c93ea2bf8059e55e903e22cc0914348409d1ddf6dadbc38525b` |

**Cambiados en B1.1** (ya estaban modificados o sin seguimiento desde la Fase 0 y B1):

| Archivo | Qué cambió | SHA-256 |
|---|---|---|
| `package.json` | `dev:lan` y `preview:lan` pasan por el guardián | `aee548aa009caf75e041dbc66aee76208dd056a115e6282784c34bb9effee6dc` |
| `pruebas/unitarias/servidorLocal.test.ts` | Reescrita: de 5 a 52 pruebas | `1e951fba09a311f0a5211623859d160eea8ca1d6179731057e2c4a9f56e2fcc6` |
| `README.md` | Red no disponible (D-012) | `0cfe31262737494f9a32a7c538c2f17c038e8513d92831f38a0b95c584537036` |
| `docs/04-PROTOCOLO-PLAYTESTING.md` | Lo mismo | `971fd09ee1d8a56fda364e30ca9c85ff9057ba038e75e10e388458d176d99ea4` |
| `vite.config.ts` | Solo comentarios | `cb53ac340f7243ddf883eaa70c717c214672afb136324eda05987c62256b7a4e` |
| `pruebas/recorridos/directorNormal.spec.ts` | Solo comentario (CL-05) | `746084f3a7cbfc481833bf90f10059236cd7f441f68732f241b85064dd6141a2` |
| `CLAUDE.md` | §1, párrafos de colaboración y bitácora (CX-05) | `5387a199cca0877611be5ab60b0cb3f941b201bfcbc16a10abd89ccd1dfd9135` |
| `AGENTS.md` | Reescrito (CX-05; entorno) | `0d9f9b93de1e869e6c5f48c5540cd30bd7a953a3287ed707fc1c1279c014a281` |
| `docs/colaboracion/README.md` | Tabla «Qué lee y qué escribe cada uno» | `2c1f1af9d5a3ffe8dcddf2b49b5d4c40c16d5113a93260eaf6b86b7540f45fd2` |
| `docs/colaboracion/DECISIONS.md` | D-018 a D-030; estados de D-008, D-009, D-013, D-015, D-016 y D-017 | `ab12eadc78137a56775b5b6beb3bc2f5dbf2fa6cf777ba50fa0781cbf9f1a77a` |
| `docs/05-ESTADO-DEL-PROYECTO.md` | Fecha, «Qué sigue», «Cómo se trabaja» y fila de bitácora del 2026-12-23 | `3a96c72ff2e28bd0c7fd3f214e58314b58462e25f19aa78ac620eaf1177356e3` |
| `docs/colaboracion/historial/README.md` | 3 filas nuevas | `3a9efac2fd80a54a49224da59252c9bda2352cb604f94d4e29d2325ab0bd53a9` |
| `docs/colaboracion/CLAUDE-REPORT.md` | Esta R3 | — |
| `docs/colaboracion/CHATGPT-REVIEW.md` | R3 | — |

**Fuera del repositorio:**
- S1, completa.
- `D:\Respaldos\LasParedesOyen\2026-12-22-fase0\FE-DE-ERRATAS.md` (`a1c91dec9d1c119dda5b6f0770f9170de6a9be08461397854d6160934ebaf981`).

Todos los archivos nuevos o cambiados tienen fin de línea LF (0 CR).

**No tocados:**
- `src/`, `Juego.ts` y `estructura.txt`;
- `CODEX-REPORT.md` y `package-lock.json`;
- `node_modules`, salvo lecturas y la copia de prueba fuera de él, ya borrada;
- `pruebas/playwright.config.ts`, la auditoría integral y los demás informes del historial.

## 10. Estado de los bloques B0–B9

| Bloque | Estado |
|---|---|
| B0 | Implementado; revisado por Codex: aprobado con observaciones. CX-01 atendido en B1.1, sin revisar. No cerrado |
| B1 | Implementado; revisado por Codex: aprobado con observaciones. CX-02 y CX-03 atendidos en B1.1, sin revisar. No cerrado; H-01 abierto |
| **B1.1** | **Implementado y verificado por Claude; pendiente de la revisión de Codex** (D-024) |
| B2 | No autorizado. Vite 8.3.8 provisional (D-009); reversión según D-022; S2 al empezar |
| B3 | Diseño aprobado (D-008, D-025); implementación no autorizada |
| B4 | Diseño aprobado con condiciones (D-026); no autorizado |
| B5–B7 | Hoja de ruta (D-013); no autorizados |
| B8 | Método de 120 corridas (D-027); no autorizado. La etapa A va antes de B2 |
| B9 | CX-05 atendido en B1.1. Pendientes: `sprint-4` y «27 minutos» en `CLAUDE.md`, el guardado v7/v8 y la descripción de «572 → 0» en las filas viejas y en la auditoría |

## 11. Hallazgos: tabla de estado

Severidades: las originales de Codex, oficiales desde D-028.

| Id | Severidad | Estado | Bloque |
|---|---|---|---|
| H-01 | crítica | Abierto; mitigado por B1 y B1.1 (guardián); requiere B2 | B2 |
| H-02 | alta | Abierto | B3 |
| H-03 | alta | Abierto | B4 |
| H-04 | alta | Abierto | B5 |
| H-05 | media-alta | Abierto | B4 |
| H-06 | media | Abierto | B4 |
| H-07 | media | Abierto | B6 |
| H-08 | media | Abierto | B7 (o B3 si toca D-008) |
| H-09 | baja | Abierto | B4 |
| CX-01 | media | Atendido en B1.1; pendiente de revisión | — |
| CX-02 | alta | Atendido en B1.1; pendiente de revisión | — |
| CX-03 | media | Atendido en B1.1; pendiente de revisión; repetir las escuchas tras B2 | B2 |
| CX-04 | alta | **Preparado**; se valida en B2 (D-024) | B2 |
| CX-05 | media | Atendido en B1.1; pendiente de revisión | — |
| CL-01 | baja (propuesta de Claude) | Abierto; aplazado (D-030) | Aparte |
| CL-02 | media | Abierto | B5 |
| CL-03 | media | Abierto | B6 |
| CL-04 | media | Abierto; dos episodios más con `D:` mayúscula | B8 |
| CL-05 | baja | Atendido en B1.1 (comentario); pendiente de revisión | — |
| CL-06 | informativo | Verificar al instalar | B2 |
| CL-07 | baja | Atendido con CX-01 | — |
| CL-08 | informativo | Origen desconocido, se conserva así (D-030) | — |

## 12. Decisiones pendientes del creador

1. **Revisión de Codex de B1.1.** ¿Cuándo, y con qué alcance? Por ejemplo, ¿se le permite repetir las escuchas o
   correr `npm run dev:lan` con 8.3.1 para ver el rechazo? Esto último arranca el guardián, no un servidor, pero toca
   un script de red.
2. **Segunda copia de los respaldos:** ¿en qué dispositivo? (D-022). El disco interno `C:` es una opción, pero no es
   independiente del equipo prestado.
3. **Commit:** el trabajo de la Fase 0, B1 y B1.1 solo vive en la USB. Los commits los hace el creador (D-030).
4. **B8, etapa A** (antes de B2): ¿cuándo se autoriza?
5. **B2:** después de la revisión de Codex y de la etapa A de B8, si así lo decide.
6. La nota de la unión (*junction*) en `directorNormal.spec.ts` no sirve en FAT32: ¿se ajusta en B9?

## 13. Autorizaciones y restricciones

**Recibidas:** las de [`DECISIONS.md`](DECISIONS.md). Para esta intervención: **D-019** (B1.1) con D-020 a D-024,
D-028, D-029 y D-030.

**Restricciones cumplidas (D-019 §12):**
- No se tocaron `src/`, `Juego.ts` ni `estructura.txt`.
- No se instaló nada. No se corrió `npm audit fix`. Nada por LAN. Ninguna batería larga.
- No hubo commit, push, merge, stash, reset ni cambio de rama. No se desplegó nada.
- No se usaron los 47 recursos. `CODEX-REPORT.md` no se tocó.
- No se empezó B2 ni B3. No hay atribuciones.

**Algo que podía ser imprevisto:** que `D:` sea una USB FAT32 no cambió el alcance. Lo registro como riesgo (§8).
Fuera del repositorio solo escribí:
- en `D:\Respaldos\LasParedesOyen\`: S1, la fe de erratas y la prueba de viabilidad (ya borrada), todo según D-022;
- en la carpeta temporal de la sesión, en `C:`: los guiones, los registros y las carpetas de las reconstrucciones de
  prueba.

No escribí en ningún otro dispositivo.

**Me detengo aquí** hasta que el creador autorice el paso siguiente.
