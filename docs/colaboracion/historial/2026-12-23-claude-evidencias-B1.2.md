# Evidencias de B1.2 (Claude Code, 2026-12-23)

Registros completos de la intervención B1.2 ([D-033](../DECISIONS.md#d-033)), en el orden en que se ejecutaron, desde el
primer intento ([D-035](../DECISIONS.md#d-035)): comando, condiciones, salida estándar, salida de errores y código. Los
resume `CLAUDE-REPORT.md` R5. Están tapados: las IP de red del equipo (`<IPv6-global-N>`, `<IPv4-privada>`), el
nombre de usuario en las rutas y la carpeta temporal de la sesión. La huella de cada registro es la del archivo
ORIGINAL (sin tapar), que queda en esa carpeta temporal (la borra un reinicio o una limpieza).

Las fechas son de 2026-12-23, hora de Colombia (UTC−05:00). Entorno: Windows 11, Git Bash (las pruebas) y PowerShell 7
(las escuchas), `D:\JuegoDeTerror` en una memoria USB FAT32, Node 26.14.0, npm 11.21.3, Vite 8.3.1, Vitest 5.0.2.

## 01-humo.log — Humo: tipos y llamadas que no arrancan ningún servidor

SHA-256 del original: `df2671a1341cd28f7ae7acdc6bf6b42fe735b3107fe7d5356dcd51d48d29501f`

```text
### 09:17:41 cwd=/d/JuegoDeTerror cmd: npx tsc --noEmit
exit=0
--stdout--
--stderr--
### 09:17:53 cwd=/d/JuegoDeTerror cmd: npx tsc -p pruebas/tsconfig.json
exit=0
--stdout--
--stderr--
### 09:18:03 cwd=/d/JuegoDeTerror cmd: node herramientas/lanzarVite.mjs
exit=2
--stdout--
--stderr--
[lanzarVite] Modo desconocido: null. Modos: dev, preview, pruebas, dev:lan, preview:lan.
### 09:18:04 cwd=/d/JuegoDeTerror cmd: node herramientas/lanzarVite.mjs dev --host 0.0.0.0
exit=2
--stdout--
--stderr--
[lanzarVite] No acepto argumentos extra (["--host","0.0.0.0"]). La dirección, el puerto y la configuración son fijos: este proyecto solo escucha en 127.0.0.1 (decisión del creador D-012).
### 09:18:06 cwd=/d/JuegoDeTerror cmd: node herramientas/lanzarVite.mjs DEV
exit=2
--stdout--
--stderr--
[lanzarVite] Modo desconocido: "DEV". Modos: dev, preview, pruebas, dev:lan, preview:lan.
### 09:18:07 cwd=/d/JuegoDeTerror cmd: node herramientas/lanzarVite.mjs dev:lan
exit=3
--stdout--
--stderr--
[lanzarVite] npm run dev:lan no está disponible: no abro el servidor a la red. Condiciones: versión: rechazada (Vite 8.3.1 es menor que la mínima de la política (8.3.8): tiene avisos de seguridad conocidos para un servidor abierto a la red) · permiso del creador: NO concedido (D-012: la red no está disponible). Usa "npm run dev" o "npm run preview" (solo este equipo, 127.0.0.1).
### 09:18:08 cwd=/d/JuegoDeTerror cmd: node herramientas/lanzarVite.mjs preview:lan
exit=3
--stdout--
--stderr--
[lanzarVite] npm run preview:lan no está disponible: no abro el servidor a la red. Condiciones: versión: rechazada (Vite 8.3.1 es menor que la mínima de la política (8.3.8): tiene avisos de seguridad conocidos para un servidor abierto a la red) · permiso del creador: NO concedido (D-012: la red no está disponible). Usa "npm run dev" o "npm run preview" (solo este equipo, 127.0.0.1).
### 09:18:10 cwd=/d/JuegoDeTerror cmd: node herramientas/comprobarViteParaRed.mjs
exit=1
--stdout--
--stderr--
[comprobarViteParaRed] No abro el servidor a la red: Vite 8.3.1 es menor que la mínima de la política (8.3.8): tiene avisos de seguridad conocidos para un servidor abierto a la red.
Usa "npm run dev" o "npm run preview", que escuchan solo en este equipo (127.0.0.1). Decisiones del creador D-012 y D-020.
### 09:18:11 cwd=/d/JuegoDeTerror cmd: node herramientas/comprobarViteParaRed.mjs x
exit=2
--stdout--
--stderr--
[comprobarViteParaRed] No acepto argumentos (recibí ["x"]). Uso: node herramientas/comprobarViteParaRed.mjs
```

## 02-enfocadas-intento1.log — Pruebas focalizadas, intento 1 (172/174; 2 fallos reales, corregidos después)

SHA-256 del original: `7cd3e5a300e9eae2436720066d2408f58432bff1cff61951af54e8f163c7a392`

```text
[eval]:1
require(\"./node_modules/vite/package.json\").version
        ^
Expected unicode escape

SyntaxError: Invalid or unexpected token
    at makeContextifyScript (node:internal/vm:194:14)
    at compileScript (node:internal/process/execution:422:10)
    at evalTypeScript (node:internal/process/execution:294:22)
    at node:internal/main/eval_string:71:3

Node.js v26.14.0
[eval]:1
require(\"./node_modules/vitest/package.json\").version
        ^
Expected unicode escape

SyntaxError: Invalid or unexpected token
    at makeContextifyScript (node:internal/vm:194:14)
    at compileScript (node:internal/process/execution:422:10)
    at evalTypeScript (node:internal/process/execution:294:22)
    at node:internal/main/eval_string:71:3

Node.js v26.14.0
### inicio 2026-12-23 09:22:46 cwd=D:/JuegoDeTerror node=v26.14.0 npm=11.21.3 vite= vitest= TEMP=<TEMP>
### cmd: npx tsc -p pruebas/tsconfig.json
exit=1
pruebas/unitarias/servidorLocal.test.ts(175,18): error TS2722: Cannot invoke an object which is possibly 'undefined'.
pruebas/unitarias/servidorLocal.test.ts(175,25): error TS2349: This expression is not callable.
  Not all constituents of type 'ObjectHook<ServerHook>' are callable.
    Type '{ handler: ServerHook; } & ObjectHookMeta' has no call signatures.
pruebas/unitarias/servidorLocal.test.ts(176,18): error TS2722: Cannot invoke an object which is possibly 'undefined'.
pruebas/unitarias/servidorLocal.test.ts(176,25): error TS2349: This expression is not callable.
  Not all constituents of type 'ObjectHook<PreviewServerHook>' are callable.
    Type '{ handler: PreviewServerHook; } & ObjectHookMeta' has no call signatures.
### cmd: npx tsc --noEmit
exit=0
### cmd: npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/comprobarViteParaRed.test.ts pruebas/unitarias/lanzarVite.test.ts pruebas/unitarias/servidorLocal.test.ts pruebas/unitarias/verificarRespaldos.test.ts
exit=1
--stdout--

 RUN  v5.0.2 D:/JuegoDeTerror

 ❯ pruebas/unitarias/servidorLocal.test.ts (54 tests | 1 failed) 1821ms
   ❯ Las guías no ofrecen la red (CX-02) (4)
     × AGENTS.md: cada mención de dev:lan o preview:lan dice que no está disponible y cita D-012 5ms
 ❯ pruebas/unitarias/lanzarVite.test.ts (50 tests | 1 failed) 4405ms
   ❯ Los modos locales: el ejecutable comprobado es el ejecutado, con argumentos fijos (5)
     × lanzado con otras mayúsculas en la ruta (Windows), ejecuta el mismo archivo 97ms

 Test Files  2 failed | 2 passed (4)
      Tests  2 failed | 172 passed (174)
   Start at  09:22:53
   Duration  4.68s (tests 94%, import 4%, transform 2%)

--stderr--

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  pruebas/unitarias/lanzarVite.test.ts > Los modos locales: el ejecutable comprobado es el ejecutado, con argumentos fijos > lanzado con otras mayúsculas en la ruta (Windows), ejecuta el mismo archivo
AssertionError: node:internal/modules/esm/get_format:247
  throw new ERR_UNKNOWN_FILE_EXTENSION(ext, filepath);
  ^

TypeError [ERR_UNKNOWN_FILE_EXTENSION]: Unknown file extension ".MJS" for <TEMP>\LPO VITE FALSO PWMUXW\herramientas\LANZARVITE.MJS
    at Object.getFileProtocolModuleFormat [as file:] (node:internal/modules/esm/get_format:247:9)
    at defaultGetFormat (node:internal/modules/esm/get_format:287:36)
    at defaultLoadSync (node:internal/modules/esm/load:159:16)
    at #loadAndMaybeBlockOnLoaderThread (node:internal/modules/esm/loader:857:12)
    at #loadSync (node:internal/modules/esm/loader:889:53)
    at ModuleLoader.load (node:internal/modules/esm/loader:838:26)
    at ModuleLoader.loadAndTranslate (node:internal/modules/esm/loader:540:31)
    at #getOrCreateModuleJobAfterResolve (node:internal/modules/esm/loader:606:36)
    at afterResolve (node:internal/modules/esm/loader:662:52)
    at ModuleLoader.getOrCreateModuleJob (node:internal/modules/esm/loader:668:12) {
  code: 'ERR_UNKNOWN_FILE_EXTENSION'
}

Node.js v26.14.0
: expected 1 to be 7 // Object.is equality

- Expected
+ Received

- 7
+ 1

 ❯ pruebas/unitarias/lanzarVite.test.ts:67:32
     65|     const proyecto = crearProyectoFalso(VITE('8.3.1'));
     66|     const r = ejecutar({ ...proyecto, raiz: proyecto.raiz.toUpperCase(…
     67|     expect(r.codigo, r.stderr).toBe(7);
       |                                ^
     68|     expect(mismo(proyecto.leerRegistro()!.argv[1], esperado(proyecto, …
     69|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  pruebas/unitarias/servidorLocal.test.ts > Las guías no ofrecen la red (CX-02) > AGENTS.md: cada mención de dev:lan o preview:lan dice que no está disponible y cita D-012
AssertionError: AGENTS.md:
- El repositorio (y los respaldos de `D:\Respaldos`) están en un **pendrive USB con FAT32** (`D:`), no en un disco
  interno.
- Usar la ruta `D:\JuegoDeTerror` con la **D mayúscula**: con `d:\` se reprodujo un fallo intermitente de Vitest
  (posible desencadenante, no causa confirmada: hallazgo CL-04). El 2026-12-23 apareció también con la D mayúscula, en
  la primera ejecución tras crear o cambiar un archivo de prueba: si pasa, guardar el registro completo antes de repetir.
- `npm run dev` y `npm run preview` escuchan solo en `127.0.0.1`. **No usar `npm run dev:lan` ni `preview:lan`**
  mientras haya instalada una Vite vulnerable (decisión D-012). Esos scripts pasan antes por el guardián
  `herramientas/comprobarViteParaRed.mjs` (mínimo 8.3.8 y lista de versiones aprobadas, D-020); pasarlo no autoriza a
  usar la red, y un comando escrito a mano no pasa por él.
- Sin `npm install`, `npm audit fix` ni actualizaciones sin autorización (D-009). Los recursos de Poly Haven del
  creador quedan fuera del repositorio (D-004).
- Git en este equipo tiene `core.autocrlf=true`: cuidado con las herramientas que escriben CRLF.
- `estructura.txt` es del creador: no tocarlo.
: expected '- El repositorio (y los respaldos de …' to match /no\s+(está\s+)?disponible/i

- Expected:
/no\s+(está\s+)?disponible/i

+ Received:
"- El repositorio (y los respaldos de `D:\\Respaldos`) están en un **pendrive USB con FAT32** (`D:`), no en un disco
  interno.
- Usar la ruta `D:\\JuegoDeTerror` con la **D mayúscula**: con `d:\\` se reprodujo un fallo intermitente de Vitest
  (posible desencadenante, no causa confirmada: hallazgo CL-04). El 2026-12-23 apareció también con la D mayúscula, en
  la primera ejecución tras crear o cambiar un archivo de prueba: si pasa, guardar el registro completo antes de repetir.
- `npm run dev` y `npm run preview` escuchan solo en `127.0.0.1`. **No usar `npm run dev:lan` ni `preview:lan`**
  mientras haya instalada una Vite vulnerable (decisión D-012). Esos scripts pasan antes por el guardián
  `herramientas/comprobarViteParaRed.mjs` (mínimo 8.3.8 y lista de versiones aprobadas, D-020); pasarlo no autoriza a
  usar la red, y un comando escrito a mano no pasa por él.
- Sin `npm install`, `npm audit fix` ni actualizaciones sin autorización (D-009). Los recursos de Poly Haven del
  creador quedan fuera del repositorio (D-004).
- Git en este equipo tiene `core.autocrlf=true`: cuidado con las herramientas que escriben CRLF.
- `estructura.txt` es del creador: no tocarlo.
"

 ❯ pruebas/unitarias/servidorLocal.test.ts:229:38
    227|     for (const b of conLan) {
    228|       expect(b, `${archivo}:\n${b}`).toContain('D-012');
    229|       expect(b, `${archivo}:\n${b}`).toMatch(/no\s+(está\s+)?disponibl…
       |                                      ^
    230|     }
    231|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯

### fin 09:22:58
```

## 03-enfocadas-intento2.log — Intento 2: CL-04 (0 pruebas recogidas en los 4 archivos)

SHA-256 del original: `bc0421a911ecbdaacae3777349d4d58cb1168d77b656e582a30d4eca74982e87`

```text
### inicio 2026-12-23 09:24:02 cwd=D:/JuegoDeTerror node=v26.14.0 npm=11.21.3 vite=8.3.1 vitest=5.0.2
### cambios desde el intento 1: tipos del gancho en servidorLocal.test.ts; prueba de mayúsculas con extensión .mjs; README, 04-PROTOCOLO y AGENTS.md actualizados
### cmd: npx tsc -p pruebas/tsconfig.json
exit=0
### cmd: npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/comprobarViteParaRed.test.ts pruebas/unitarias/lanzarVite.test.ts pruebas/unitarias/servidorLocal.test.ts pruebas/unitarias/verificarRespaldos.test.ts
exit=1
--stdout--

 RUN  v5.0.2 D:/JuegoDeTerror

 ❯ pruebas/unitarias/lanzarVite.test.ts (0 test)
 ❯ pruebas/unitarias/comprobarViteParaRed.test.ts (0 test)
 ❯ pruebas/unitarias/verificarRespaldos.test.ts (0 test)
 ❯ pruebas/unitarias/servidorLocal.test.ts (0 test)

 Test Files  4 failed (4)
      Tests  no tests
   Start at  09:24:06
   Duration  645ms (worker 96%, environment 4%)

--stderr--

⎯⎯⎯⎯⎯⎯ Failed Suites 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  pruebas/unitarias/comprobarViteParaRed.test.ts [ pruebas/unitarias/comprobarViteParaRed.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/comprobarViteParaRed.test.ts:17:1
     15| import { RAIZ_REAL, borrarProyectosFalsos, crearProyectoFalso, ejecuta…
     16|
     17| afterAll(borrarProyectosFalsos);
       | ^
     18|
     19| describe('La política de versiones', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  pruebas/unitarias/lanzarVite.test.ts [ pruebas/unitarias/lanzarVite.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/lanzarVite.test.ts:15:1
     13| import { RAIZ_REAL, borrarProyectosFalsos, crearProyectoFalso, ejecuta…
     14|
     15| afterAll(borrarProyectosFalsos);
       | ^
     16|
     17| const VITE = (version: string, extra: Record<string, unknown> = {}) =>…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  pruebas/unitarias/servidorLocal.test.ts [ pruebas/unitarias/servidorLocal.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/servidorLocal.test.ts:57:1
     55| }
     56|
     57| describe('Los scripts de package.json son exactamente los revisados', …
       | ^
     58|   it('ni uno más, ni uno menos, ni uno cambiado', () => {
     59|     expect(diferencias(scriptsReales)).toEqual([]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  pruebas/unitarias/verificarRespaldos.test.ts [ pruebas/unitarias/verificarRespaldos.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/verificarRespaldos.test.ts:18:1
     16| const HERRAMIENTA = fileURLToPath(new URL('../../herramientas/verifica…
     17| const temporales: string[] = [];
     18| afterAll(() => { for (const d of temporales) rmSync(d, { recursive: tr…
       | ^
     19|
     20| const sha = (b: Buffer | string) => createHash('sha256').update(b).dig…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯

### fin 09:24:06
```

## 04-enfocadas-intento3.log — Intento 3, la única repetición sin cambios: CL-04 otra vez

SHA-256 del original: `ea58f58c96b8570b6b0a57a885095478da86047957fb36f49b8dc3712adad866`

```text
### inicio 2026-12-23 09:24:25 cwd=D:/JuegoDeTerror node=v26.14.0 vite=8.3.1 vitest=5.0.2 · reintento ÚNICO sin cambios tras el fallo CL-04 del intento 2 (registro 03, SHA-256 bc0421a9…)
### cmd: npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/comprobarViteParaRed.test.ts pruebas/unitarias/lanzarVite.test.ts pruebas/unitarias/servidorLocal.test.ts pruebas/unitarias/verificarRespaldos.test.ts
exit=1
--stdout--

 RUN  v5.0.2 D:/JuegoDeTerror

 ❯ pruebas/unitarias/comprobarViteParaRed.test.ts (0 test)
 ❯ pruebas/unitarias/lanzarVite.test.ts (0 test)
 ❯ pruebas/unitarias/verificarRespaldos.test.ts (0 test)
 ❯ pruebas/unitarias/servidorLocal.test.ts (0 test)

 Test Files  4 failed (4)
      Tests  no tests
   Start at  09:24:27
   Duration  525ms (worker 95%, environment 5%)

--stderr--

⎯⎯⎯⎯⎯⎯ Failed Suites 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  pruebas/unitarias/comprobarViteParaRed.test.ts [ pruebas/unitarias/comprobarViteParaRed.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/comprobarViteParaRed.test.ts:17:1
     15| import { RAIZ_REAL, borrarProyectosFalsos, crearProyectoFalso, ejecuta…
     16|
     17| afterAll(borrarProyectosFalsos);
       | ^
     18|
     19| describe('La política de versiones', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  pruebas/unitarias/lanzarVite.test.ts [ pruebas/unitarias/lanzarVite.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/lanzarVite.test.ts:15:1
     13| import { RAIZ_REAL, borrarProyectosFalsos, crearProyectoFalso, ejecuta…
     14|
     15| afterAll(borrarProyectosFalsos);
       | ^
     16|
     17| const VITE = (version: string, extra: Record<string, unknown> = {}) =>…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  pruebas/unitarias/servidorLocal.test.ts [ pruebas/unitarias/servidorLocal.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/servidorLocal.test.ts:57:1
     55| }
     56|
     57| describe('Los scripts de package.json son exactamente los revisados', …
       | ^
     58|   it('ni uno más, ni uno menos, ni uno cambiado', () => {
     59|     expect(diferencias(scriptsReales)).toEqual([]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  pruebas/unitarias/verificarRespaldos.test.ts [ pruebas/unitarias/verificarRespaldos.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/verificarRespaldos.test.ts:18:1
     16| const HERRAMIENTA = fileURLToPath(new URL('../../herramientas/verifica…
     17| const temporales: string[] = [];
     18| afterAll(() => { for (const d of temporales) rmSync(d, { recursive: tr…
       | ^
     19|
     20| const sha = (b: Buffer | string) => createHash('sha256').update(b).dig…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯

### fin 09:24:27
```

## 05-diagnostico-ruido.log — Diagnóstico: un archivo sin modificar, solo

SHA-256 del original: `41620ca20d03a9b60544b846751b9ab12f9e189beb3ebc62e027562e6277e468`

```text
### 09:25:06 diagnóstico CL-04: un archivo NO modificado · cwd=D:/JuegoDeTerror
### cmd: npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/ruido.test.ts

 RUN  v5.0.2 D:/JuegoDeTerror


 Test Files  1 passed (1)
      Tests  6 passed (6)
   Start at  09:25:07
   Duration  160ms (transform 49%, tests 27%, import 19%, worker 5%)

exit=0
```

## 06-diagnostico-solo.log — Diagnóstico: un archivo nuevo, solo

SHA-256 del original: `788bf2aa70a048c05ee187980a6dcce03b8c55befc6a56d5e31a63acfe897d3a`

```text
### 09:25:30 diagnóstico CL-04: un archivo NUEVO, solo · cwd=D:/JuegoDeTerror
### cmd: npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/verificarRespaldos.test.ts

 RUN  v5.0.2 D:/JuegoDeTerror


 Test Files  1 passed (1)
      Tests  21 passed (21)
   Start at  09:25:31
   Duration  2.78s (tests 99%, transform 1%)

exit=0
```

## 07-diagnostico-dos-sin-tocar.log — Diagnóstico: dos archivos sin modificar, en paralelo

SHA-256 del original: `bfe1ffe10d6c6da0beea386b2220ccc4b1ee2bab1445ab75f5817049d9859f4a`

```text
### 09:26:09 diagnóstico CL-04: dos archivos NO modificados juntos · cwd=D:/JuegoDeTerror
### cmd: npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/ruido.test.ts pruebas/unitarias/respiracion.test.ts

 RUN  v5.0.2 D:/JuegoDeTerror


 Test Files  2 passed (2)
      Tests  13 passed (13)
   Start at  09:26:11
   Duration  216ms (transform 64%, import 18%, tests 14%, worker 4%)

exit=0
```

## 08-solo-servidorLocal.log — Cada archivo nuevo, solo: servidorLocal (1 fallo real: la expresión no aceptaba «no están disponibles»)

SHA-256 del original: `7929f9e7ab729c9869a2a0475c2574f7c1e27264c78220de52f5ca6af5c91482`

```text
### 09:26:19 archivo solo · cwd=D:/JuegoDeTerror
### cmd: npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/servidorLocal.test.ts

 RUN  v5.0.2 D:/JuegoDeTerror

 ❯ pruebas/unitarias/servidorLocal.test.ts (54 tests | 1 failed) 1375ms
   ❯ Las guías no ofrecen la red (CX-02) (4)
     × AGENTS.md: cada mención de dev:lan o preview:lan dice que no está disponible y cita D-012 3ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  pruebas/unitarias/servidorLocal.test.ts > Las guías no ofrecen la red (CX-02) > AGENTS.md: cada mención de dev:lan o preview:lan dice que no está disponible y cita D-012
AssertionError: AGENTS.md:
- El repositorio (y los respaldos de `D:\Respaldos`) están en un **pendrive USB con FAT32** (`D:`), no en un disco
  interno. Desde el 2026-12-23 hay una segunda copia verificada de los respaldos en el disco interno del portátil del
  creador (D-032); se comprueba con `herramientas/verificarRespaldos.mjs`.
- Usar la ruta `D:\JuegoDeTerror` con la **D mayúscula**: con `d:\` se reprodujo un fallo intermitente de Vitest
  (posible desencadenante, no causa confirmada: hallazgo CL-04). El 2026-12-23 apareció también con la D mayúscula, en
  la primera ejecución tras crear o cambiar un archivo de prueba: si pasa, guardar el registro completo antes de repetir.
- `npm run dev` y `npm run preview` escuchan solo en `127.0.0.1`, a través de `herramientas/lanzarVite.mjs` (modo
  fijo, sin argumentos extra, configuración explícita) y del plugin de `vite.config.ts`. `npm run dev:lan` y
  `preview:lan` **no están disponibles** (decisión D-012): exigen una Vite aprobada (mínimo 8.3.8, D-020) y el permiso
  del creador, dos condiciones independientes, y hoy se niegan siempre (D-033). No abrir la red a mano.
- Sin `npm install`, `npm audit fix` ni actualizaciones sin autorización (D-009). Los recursos de Poly Haven del
  creador quedan fuera del repositorio (D-004).
- Git en este equipo tiene `core.autocrlf=true`: cuidado con las herramientas que escriben CRLF.
- `estructura.txt` es del creador: no tocarlo.
: expected '- El repositorio (y los respaldos de …' to match /no\s+(está\s+)?disponible/i

- Expected:
/no\s+(está\s+)?disponible/i

+ Received:
"- El repositorio (y los respaldos de `D:\\Respaldos`) están en un **pendrive USB con FAT32** (`D:`), no en un disco
  interno. Desde el 2026-12-23 hay una segunda copia verificada de los respaldos en el disco interno del portátil del
  creador (D-032); se comprueba con `herramientas/verificarRespaldos.mjs`.
- Usar la ruta `D:\\JuegoDeTerror` con la **D mayúscula**: con `d:\\` se reprodujo un fallo intermitente de Vitest
  (posible desencadenante, no causa confirmada: hallazgo CL-04). El 2026-12-23 apareció también con la D mayúscula, en
  la primera ejecución tras crear o cambiar un archivo de prueba: si pasa, guardar el registro completo antes de repetir.
- `npm run dev` y `npm run preview` escuchan solo en `127.0.0.1`, a través de `herramientas/lanzarVite.mjs` (modo
  fijo, sin argumentos extra, configuración explícita) y del plugin de `vite.config.ts`. `npm run dev:lan` y
  `preview:lan` **no están disponibles** (decisión D-012): exigen una Vite aprobada (mínimo 8.3.8, D-020) y el permiso
  del creador, dos condiciones independientes, y hoy se niegan siempre (D-033). No abrir la red a mano.
- Sin `npm install`, `npm audit fix` ni actualizaciones sin autorización (D-009). Los recursos de Poly Haven del
  creador quedan fuera del repositorio (D-004).
- Git en este equipo tiene `core.autocrlf=true`: cuidado con las herramientas que escriben CRLF.
- `estructura.txt` es del creador: no tocarlo.
"

 ❯ pruebas/unitarias/servidorLocal.test.ts:229:38
    227|     for (const b of conLan) {
    228|       expect(b, `${archivo}:\n${b}`).toContain('D-012');
    229|       expect(b, `${archivo}:\n${b}`).toMatch(/no\s+(está\s+)?disponibl…
       |                                      ^
    230|     }
    231|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 53 passed (54)
   Start at  09:26:20
   Duration  1.81s (tests 81%, import 16%, transform 2%)

exit=1
```

## 08-solo-comprobarViteParaRed.log — Cada archivo nuevo, solo: comprobarViteParaRed

SHA-256 del original: `bd9666f085cad82f17bbd8b518e6a13268325787cac0962a8a85fd9c12daf0f5`

```text
### 09:26:22 archivo solo · cwd=D:/JuegoDeTerror
### cmd: npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/comprobarViteParaRed.test.ts

 RUN  v5.0.2 D:/JuegoDeTerror


 Test Files  1 passed (1)
      Tests  49 passed (49)
   Start at  09:26:23
   Duration  1.14s (tests 94%, transform 4%, import 2%)

exit=0
```

## 08-solo-lanzarVite.log — Cada archivo nuevo, solo: lanzarVite

SHA-256 del original: `31592e9d61cdc20f5c9555165908c9f35688984dee699ae0c5d0ccb7359e9542`

```text
### 09:26:24 archivo solo · cwd=D:/JuegoDeTerror
### cmd: npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/lanzarVite.test.ts

 RUN  v5.0.2 D:/JuegoDeTerror


 Test Files  1 passed (1)
      Tests  50 passed (50)
   Start at  09:26:25
   Duration  3.57s (tests 98%, transform 1%)

exit=0
```

## 09-cuatro-juntos-intento4.log — Los cuatro juntos tras corregir la expresión: CL-04

SHA-256 del original: `03db20414efbe2440105d6ad5f38624eacc9a66dccbd018ecb8a2ccde51c0b73`

```text
### 09:26:57 los cuatro juntos (tras corregir la expresión de servidorLocal.test.ts a las ~09:27) · cwd=D:/JuegoDeTerror
### cmd: npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/comprobarViteParaRed.test.ts pruebas/unitarias/lanzarVite.test.ts pruebas/unitarias/servidorLocal.test.ts pruebas/unitarias/verificarRespaldos.test.ts

 RUN  v5.0.2 D:/JuegoDeTerror

 ❯ pruebas/unitarias/verificarRespaldos.test.ts (0 test)
 ❯ pruebas/unitarias/lanzarVite.test.ts (0 test)
 ❯ pruebas/unitarias/comprobarViteParaRed.test.ts (0 test)
 ❯ pruebas/unitarias/servidorLocal.test.ts (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  pruebas/unitarias/comprobarViteParaRed.test.ts [ pruebas/unitarias/comprobarViteParaRed.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/comprobarViteParaRed.test.ts:17:1
     15| import { RAIZ_REAL, borrarProyectosFalsos, crearProyectoFalso, ejecuta…
     16|
     17| afterAll(borrarProyectosFalsos);
       | ^
     18|
     19| describe('La política de versiones', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  pruebas/unitarias/lanzarVite.test.ts [ pruebas/unitarias/lanzarVite.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/lanzarVite.test.ts:15:1
     13| import { RAIZ_REAL, borrarProyectosFalsos, crearProyectoFalso, ejecuta…
     14|
     15| afterAll(borrarProyectosFalsos);
       | ^
     16|
     17| const VITE = (version: string, extra: Record<string, unknown> = {}) =>…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  pruebas/unitarias/verificarRespaldos.test.ts [ pruebas/unitarias/verificarRespaldos.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/verificarRespaldos.test.ts:18:1
     16| const HERRAMIENTA = fileURLToPath(new URL('../../herramientas/verifica…
     17| const temporales: string[] = [];
     18| afterAll(() => { for (const d of temporales) rmSync(d, { recursive: tr…
       | ^
     19|
     20| const sha = (b: Buffer | string) => createHash('sha256').update(b).dig…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  pruebas/unitarias/servidorLocal.test.ts [ pruebas/unitarias/servidorLocal.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/servidorLocal.test.ts:57:1
     55| }
     56|
     57| describe('Los scripts de package.json son exactamente los revisados', …
       | ^
     58|   it('ni uno más, ni uno menos, ni uno cambiado', () => {
     59|     expect(diferencias(scriptsReales)).toEqual([]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  4 failed (4)
      Tests  no tests
   Start at  09:26:58
   Duration  491ms (worker 96%, environment 4%)

exit=1
```

## 10-cuatro-sin-paralelo.log — Diagnóstico: los cuatro, sin paralelismo de archivos (174/174)

SHA-256 del original: `3a2ccded5a061d621fd809c6ea71d2f6fa318d1b3d4b89c463f233279dc330db`

```text
### 09:27:18 diagnóstico: los cuatro, SIN paralelismo de archivos · cwd=D:/JuegoDeTerror
### cmd: npx vitest run --config pruebas/vitest.config.ts --no-file-parallelism <los cuatro>

 RUN  v5.0.2 D:/JuegoDeTerror


 Test Files  4 passed (4)
      Tests  174 passed (174)
   Start at  09:27:19
   Duration  9.19s (tests 95%, import 4%, transform 1%)

exit=0
```

## 11-mio-mas-ruido-paralelo.log — Diagnóstico: un archivo nuevo + uno sin modificar, en paralelo: CL-04 en los dos

SHA-256 del original: `828bce325288797be17f2e4d885cabe914ba12dceb348e43491a1d1d55f8e46a`

```text
### 09:27:44 diagnóstico: verificarRespaldos + ruido EN PARALELO · cwd=D:/JuegoDeTerror
### cmd: npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/verificarRespaldos.test.ts pruebas/unitarias/ruido.test.ts

 RUN  v5.0.2 D:/JuegoDeTerror

 ❯ pruebas/unitarias/verificarRespaldos.test.ts (0 test)
 ❯ pruebas/unitarias/ruido.test.ts (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  pruebas/unitarias/ruido.test.ts [ pruebas/unitarias/ruido.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/ruido.test.ts:37:1
     35| }
     36|
     37| describe('El ruido de valor', () => {
       | ^
     38|   const ruido = new Ruido2D(7);
     39|   const tabla = (ruido as unknown as { tabla: Float32Array }).tabla;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  pruebas/unitarias/verificarRespaldos.test.ts [ pruebas/unitarias/verificarRespaldos.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/verificarRespaldos.test.ts:18:1
     16| const HERRAMIENTA = fileURLToPath(new URL('../../herramientas/verifica…
     17| const temporales: string[] = [];
     18| afterAll(() => { for (const d of temporales) rmSync(d, { recursive: tr…
       | ^
     19|
     20| const sha = (b: Buffer | string) => createHash('sha256').update(b).dig…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed (2)
      Tests  no tests
   Start at  09:27:45
   Duration  196ms (worker 95%, environment 5%)

exit=1
```

## 12-test-rapido.log — La ÚNICA corrida autorizada de npm run test:rapido: tipos OK; CL-04 en los 54 archivos

SHA-256 del original: `811594c7d5dcb1cccde55d3b5f9adb3c0f7cf0dd7d2015e2bbe7910c00c97dee`

```text
### inicio 2026-12-23 09:29:26 -0500 · ÚNICA corrida autorizada (M12 §6)
### cwd=D:/JuegoDeTerror (Git Bash; PWD=/d/JuegoDeTerror) node=v26.14.0 npm=11.21.3 vite=8.3.1 vitest=5.0.2 · NODE_OPTIONS=<vacía> · CI=<vacía>
### cmd: npm run test:rapido
exit=1
--stdout--

> las-paredes-oyen@0.1.0 test:rapido
> npm run typecheck && npm run typecheck:tests && npm run test:unit


> las-paredes-oyen@0.1.0 typecheck
> tsc --noEmit


> las-paredes-oyen@0.1.0 typecheck:tests
> tsc -p pruebas/tsconfig.json


> las-paredes-oyen@0.1.0 test:unit
> vitest run --config pruebas/vitest.config.ts


 RUN  v5.0.2 D:/JuegoDeTerror

 ❯ pruebas/unitarias/verificarRespaldos.test.ts (0 test)
 ❯ pruebas/unitarias/ruido.test.ts (0 test)
 ❯ pruebas/unitarias/lanzarVite.test.ts (0 test)
 ❯ pruebas/unitarias/comprobarViteParaRed.test.ts (0 test)
 ❯ pruebas/unitarias/motorSinPisos.test.ts (0 test)
 ❯ pruebas/unitarias/modeloEntidad.test.ts (0 test)
 ❯ pruebas/unitarias/camioneta.test.ts (0 test)
 ❯ pruebas/unitarias/guardado.test.ts (0 test)
 ❯ pruebas/unitarias/puerta.test.ts (0 test)
 ❯ pruebas/unitarias/puertaLaLlama.test.ts (0 test)
 ❯ pruebas/unitarias/cabinaDetenida.test.ts (0 test)
 ❯ pruebas/unitarias/puertaPrincipal.test.ts (0 test)
 ❯ pruebas/unitarias/examinable.test.ts (0 test)
 ❯ pruebas/unitarias/servidorLocal.test.ts (0 test)
 ❯ pruebas/unitarias/derrumbe.test.ts (0 test)
 ❯ pruebas/unitarias/citofono.test.ts (0 test)
 ❯ pruebas/unitarias/rendimiento.test.ts (0 test)
 ❯ pruebas/unitarias/guionPiso3.test.ts (0 test)
 ❯ pruebas/unitarias/puntosSinEncierro.test.ts (0 test)
 ❯ pruebas/unitarias/puertaConLlaveForzada.test.ts (0 test)
 ❯ pruebas/unitarias/idiomaYVoz.test.ts (0 test)
 ❯ pruebas/unitarias/motorSinContenido.test.ts (0 test)
 ❯ pruebas/unitarias/paquetesDePiso.test.ts (0 test)
 ❯ pruebas/unitarias/creador.test.ts (0 test)
 ❯ pruebas/unitarias/retiradaSinSalida.test.ts (0 test)
 ❯ pruebas/unitarias/catalogoIngles.test.ts (0 test)
 ❯ pruebas/unitarias/rejaEscalera.test.ts (0 test)
 ❯ pruebas/unitarias/rastros.test.ts (0 test)
 ❯ pruebas/unitarias/documento.test.ts (0 test)
 ❯ pruebas/unitarias/recogible.test.ts (0 test)
 ❯ pruebas/unitarias/huecoEscalera.test.ts (0 test)
 ❯ pruebas/unitarias/calle.test.ts (0 test)
 ❯ pruebas/unitarias/progresoYMemoria.test.ts (0 test)
 ❯ pruebas/unitarias/explicacionesMuerte.test.ts (0 test)
 ❯ pruebas/unitarias/ascensor.test.ts (0 test)
 ❯ pruebas/unitarias/finDePiso.test.ts (0 test)
 ❯ pruebas/unitarias/guionDespertar.test.ts (0 test)
 ❯ pruebas/unitarias/escaleras.test.ts (0 test)
 ❯ pruebas/unitarias/capturaGrabadora.test.ts (0 test)
 ❯ pruebas/unitarias/dificultadPartida.test.ts (0 test)
 ❯ pruebas/unitarias/aislamiento.test.ts (0 test)
 ❯ pruebas/unitarias/escaleraCaminable.test.ts (0 test)
 ❯ pruebas/unitarias/cazaUltimoPaso.test.ts (0 test)
 ❯ pruebas/unitarias/programador.test.ts (0 test)
 ❯ pruebas/unitarias/puntoMedicion.test.ts (0 test)
 ❯ pruebas/unitarias/pozosCaminables.test.ts (0 test)
 ❯ pruebas/unitarias/topeComplejidad.test.ts (0 test)
 ❯ pruebas/unitarias/telemetria.test.ts (0 test)
 ❯ pruebas/unitarias/guionPiso2.test.ts (0 test)
 ❯ pruebas/unitarias/respiracion.test.ts (0 test)
 ❯ pruebas/unitarias/director.test.ts (0 test)
 ❯ pruebas/unitarias/dificultad.test.ts (0 test)
 ❯ pruebas/unitarias/direccionSubtitulos.test.ts (0 test)
 ❯ pruebas/unitarias/anuncioLugares.test.ts (0 test)

 Test Files  54 failed (54)
      Tests  no tests
   Start at  09:29:29
   Duration  3.97s (worker 98%, environment 2%)

    Isolate  54 workers spawned · ~529ms startup each (spawn + environment, per file)
             at least ~713ms faster with isolate: false — reuses workers across files instead of one per file

--stderr--

⎯⎯⎯⎯⎯⎯ Failed Suites 54 ⎯⎯⎯⎯⎯⎯

 FAIL  pruebas/unitarias/programador.test.ts [ pruebas/unitarias/programador.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/programador.test.ts:7:1
      5| import { Programador } from '../../src/nucleo/Programador';
      6|
      7| describe('Programador', () => {
       | ^
      8|   it('ejecuta las tareas cuando pasa el tiempo de juego, en orden', ()…
      9|     const p = new Programador();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/54]⎯

 FAIL  pruebas/unitarias/anuncioLugares.test.ts [ pruebas/unitarias/anuncioLugares.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/anuncioLugares.test.ts:22:1
     20| }
     21|
     22| describe('Anuncio de lugar al entrar a un apartamento', () => {
       | ^
     23|   it('al cruzar del pasillo a la sala del 401 sale "Apartamento 401", …
     24|     const { tarjetas, cruzar, progreso } = armar();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/54]⎯

 FAIL  pruebas/unitarias/capturaGrabadora.test.ts [ pruebas/unitarias/capturaGrabadora.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/capturaGrabadora.test.ts:21:1
     19| }
     20|
     21| describe('CapturaGrabadora', () => {
       | ^
     22|   it('capta los sonidos del mundo cercanos y agrupa los repetidos en u…
     23|     const { captura, sonar, reloj } = preparar();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/54]⎯

 FAIL  pruebas/unitarias/dificultad.test.ts [ pruebas/unitarias/dificultad.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/dificultad.test.ts:16:1
     14| import { PERDIDA_AIRE_POR_MIEDO } from '../../src/jugador/Respiracion';
     15|
     16| describe('Normal es el juego de gate1-congelado', () => {
       | ^
     17|   it('valor por valor', () => {
     18|     expect(TABLA_DIFICULTAD.normal).toEqual({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/54]⎯

 FAIL  pruebas/unitarias/director.test.ts [ pruebas/unitarias/director.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/director.test.ts:14:1
     12| const NORMAL = TABLA_DIFICULTAD.normal;
     13|
     14| describe('PresupuestoTension', () => {
       | ^
     15|   it('la carga se reduce a la mitad cada 40 s de juego', () => {
     16|     const p = new PresupuestoTension();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/54]⎯

 FAIL  pruebas/unitarias/motorSinPisos.test.ts [ pruebas/unitarias/motorSinPisos.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/motorSinPisos.test.ts:36:1
     34| const delMotor = archivosDe(SRC).filter((r) => !relativa(r).startsWith…
     35|
     36| describe('El motor no conoce el contenido de un piso', () => {
       | ^
     37|   it('ningún archivo del motor nombra 401, 402 o 403 en su código', ()…
     38|     const menciones = delMotor

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/54]⎯

 FAIL  pruebas/unitarias/puerta.test.ts [ pruebas/unitarias/puerta.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/puerta.test.ts:37:21
     35| const HACIA: Record<Direccion, Vector3> = { n: new Vector3(0, 0, -1), …
     36|
     37| describe.each(CASOS)('Puerta que abre hacia $abreHacia', ({ abreHacia,…
       |                     ^
     38|   it('lo colgado en la cara de empuje (la placa) queda fuera de la hoj…
     39|     const p = crear(abreHacia, pasoEnZ);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/54]⎯

 FAIL  pruebas/unitarias/respiracion.test.ts [ pruebas/unitarias/respiracion.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/respiracion.test.ts:17:1
     15| }
     16|
     17| describe('Respiracion', () => {
       | ^
     18|   it('con la tecla apretada 20 s solo hay UN jadeo (antes: uno cada ~4…
     19|     const { ctx, ruidos } = crearContextoFalso();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/54]⎯

 FAIL  pruebas/unitarias/telemetria.test.ts [ pruebas/unitarias/telemetria.test.ts ]
Error: Vitest failed to find the runner. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/telemetria.test.ts:8:1
      6|
      7| let memoria: Map<string, string>;
      8| beforeEach(() => {
       | ^
      9|   memoria = new Map();
     10|   vi.stubGlobal('window', {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/54]⎯

 FAIL  pruebas/unitarias/dificultadPartida.test.ts [ pruebas/unitarias/dificultadPartida.test.ts ]
Error: Vitest failed to find the runner. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/dificultadPartida.test.ts:12:1
     10|
     11| let memoria: Map<string, string>;
     12| beforeEach(() => {
       | ^
     13|   memoria = new Map();
     14|   vi.stubGlobal('window', {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/54]⎯

 FAIL  pruebas/unitarias/direccionSubtitulos.test.ts [ pruebas/unitarias/direccionSubtitulos.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/direccionSubtitulos.test.ts:6:1
      4| import { Jugador } from '../../src/jugador/Jugador';
      5|
      6| describe('Hacia dónde queda un punto, para los subtítulos', () => {
       | ^
      7|   const jugador = new Jugador(1);
      8|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/54]⎯

 FAIL  pruebas/unitarias/documento.test.ts [ pruebas/unitarias/documento.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/documento.test.ts:19:1
     17| const poner = (documento: string) => new Documento({ tipo: 'documento'…
     18|
     19| describe('Documento', () => {
       | ^
     20|   it('el indicador dice lo que el documento declara', () => {
     21|     expect(poner('libreta').texto()).toBe('Leer el cuaderno');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/54]⎯

 FAIL  pruebas/unitarias/examinable.test.ts [ pruebas/unitarias/examinable.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/examinable.test.ts:33:1
     31| }
     32|
     33| describe('Examinable', () => {
       | ^
     34|   it('al examinarlo flota su línea como nota (sin título aparte) y que…
     35|     const { examinable, ctx, progreso, tarjetas } = colocar('regla');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/54]⎯

 FAIL  pruebas/unitarias/huecoEscalera.test.ts [ pruebas/unitarias/huecoEscalera.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/huecoEscalera.test.ts:15:1
     13| const m = (indice: number) => (indice + 0.5) * C;
     14|
     15| describe('Una celda de hueco en la rejilla', () => {
       | ^
     16|   const rejilla = new Rejilla(['#####', '#.E.#', '#####']);
     17|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/54]⎯

 FAIL  pruebas/unitarias/paquetesDePiso.test.ts [ pruebas/unitarias/paquetesDePiso.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/paquetesDePiso.test.ts:9:1
      7| import { PISOS } from '../../src/pisos/catalogo';
      8|
      9| describe('El catálogo de pisos', () => {
       | ^
     10|   it('no repite ids', () => {
     11|     const ids = PISOS.map((p) => p.id);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/54]⎯

 FAIL  pruebas/unitarias/rastros.test.ts [ pruebas/unitarias/rastros.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/rastros.test.ts:45:52
     43| const pintar = (def: DefRastro, escala: number) => pintarRastro(def, e…
     44|
     45| describe.each(PISOS.map((p) => [p.id, p] as const))('Rastros de %s', (…
       |                                                    ^
     46|   const rejilla = new Rejilla(piso.mapa.rejilla);
     47|   const rastros = piso.rastros ?? [];

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/54]⎯

 FAIL  pruebas/unitarias/ruido.test.ts [ pruebas/unitarias/ruido.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/ruido.test.ts:37:1
     35| }
     36|
     37| describe('El ruido de valor', () => {
       | ^
     38|   const ruido = new Ruido2D(7);
     39|   const tabla = (ruido as unknown as { tabla: Float32Array }).tabla;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[17/54]⎯

 FAIL  pruebas/unitarias/topeComplejidad.test.ts [ pruebas/unitarias/topeComplejidad.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/topeComplejidad.test.ts:9:1
      7| const TOPE = 700;
      8|
      9| it(`Juego.ts no pasa de ${TOPE} líneas`, () => {
       | ^
     10|   const lineas = readFileSync(new URL('../../src/nucleo/Juego.ts', imp…
     11|   expect(lineas, `Juego.ts tiene ${lineas} líneas: saca algo a su prop…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[18/54]⎯

 FAIL  pruebas/unitarias/recogible.test.ts [ pruebas/unitarias/recogible.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/recogible.test.ts:27:1
     25| }
     26|
     27| describe('Recogible', () => {
       | ^
     28|   it('uno que aparece con una bandera no existe antes (ni se ve ni se …
     29|     const { recogible, ctx, progreso } = colocar('tarjeta_azul', 'fina…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[19/54]⎯

 FAIL  pruebas/unitarias/aislamiento.test.ts [ pruebas/unitarias/aislamiento.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/aislamiento.test.ts:14:1
     12| const cuarto = (id: string) => PISO_2.mapa.habitaciones.find((h) => h.…
     13|
     14| describe('Los cuartos acolchados del Piso 2', () => {
       | ^
     15|   it('el 202 entero y el archivo del 201 están forrados; el pasillo, l…
     16|     const forrados = PISO_2.mapa.habitaciones.filter(esAcolchado).map(…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[20/54]⎯

 FAIL  pruebas/unitarias/ascensor.test.ts [ pruebas/unitarias/ascensor.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/ascensor.test.ts:23:1
     21| const PISO_1 = pisoPorId('piso1')!;
     22|
     23| describe('Los ascensores del catálogo', () => {
       | ^
     24|   it('están bien puestos y enlazados (misma celda, mismo panel, ida y …
     25|     const problemas = PISOS.flatMap((p) => problemasDeAscensor(p, PISO…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[21/54]⎯

 FAIL  pruebas/unitarias/cabinaDetenida.test.ts [ pruebas/unitarias/cabinaDetenida.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/cabinaDetenida.test.ts:35:1
     33| }
     34|
     35| describe('El encuentro sin cuerpo (ella sobre el techo)', () => {
       | ^
     36|   it('mientras se arrastra, su ruido tapa mi respiración y hasta mi ja…
     37|     const m = armar();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[22/54]⎯

 FAIL  pruebas/unitarias/cazaUltimoPaso.test.ts [ pruebas/unitarias/cazaUltimoPaso.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/cazaUltimoPaso.test.ts:59:1
     57| }
     58|
     59| describe('La caza: el último paso', () => {
       | ^
     60|   it('en la celda del jugador, quieto en la esquina, ella llega a alca…
     61|     const m = armar('llego');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[23/54]⎯

 FAIL  pruebas/unitarias/citofono.test.ts [ pruebas/unitarias/citofono.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/citofono.test.ts:69:1
     67| }
     68|
     69| describe('El citófono de la portería', () => {
       | ^
     70|   it('un botón por timbre, cada uno con lo que dice el mapa', () => {
     71|     const m = armar();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[24/54]⎯

 FAIL  pruebas/unitarias/escaleraCaminable.test.ts [ pruebas/unitarias/escaleraCaminable.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/escaleraCaminable.test.ts:29:1
     27| }
     28|
     29| describe('Escalera que se camina', () => {
       | ^
     30|   it('tiene las medidas de la que se dibuja: tramos de 1.3 m, 8 contra…
     31|     expect(m.ancho).toBeCloseTo(3.9, 5);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[25/54]⎯

 FAIL  pruebas/unitarias/escaleras.test.ts [ pruebas/unitarias/escaleras.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/escaleras.test.ts:34:1
     32| }
     33|
     34| describe('TramoEscalera (con fundido: E viaja)', () => {
       | ^
     35|   it('dice su texto y queda a la altura de la cintura sobre su punto (…
     36|     const { t, ctx } = tramo(BAJADA);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[26/54]⎯

 FAIL  pruebas/unitarias/explicacionesMuerte.test.ts [ pruebas/unitarias/explicacionesMuerte.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/explicacionesMuerte.test.ts:12:1
     10| const MOTIVOS_POSIBLES: MotivoCaza[] = ['paso', 'carrera', 'respiracio…
     11|
     12| describe('explicarMuerte', () => {
       | ^
     13|   it.each(MOTIVOS_POSIBLES)('"%s" tiene explicación, consejo y no es l…
     14|     const e = explicarMuerte(motivo, false);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[27/54]⎯

 FAIL  pruebas/unitarias/finDePiso.test.ts [ pruebas/unitarias/finDePiso.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/finDePiso.test.ts:42:1
     40| }
     41|
     42| describe('El fin de un piso', () => {
       | ^
     43|   it('despertar anota lo que dejó el piso, lo avisa, dice su mensaje y…
     44|     const { f, ctx, reloj, memoria, eventos, piezas } = armar();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[28/54]⎯

 FAIL  pruebas/unitarias/guardado.test.ts [ pruebas/unitarias/guardado.test.ts ]
Error: Vitest failed to find the runner. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/guardado.test.ts:16:1
     14| let memoria: Map<string, string>;
     15|
     16| beforeEach(() => {
       | ^
     17|   memoria = new Map();
     18|   vi.stubGlobal('window', {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[29/54]⎯

 FAIL  pruebas/unitarias/guionDespertar.test.ts [ pruebas/unitarias/guionDespertar.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/guionDespertar.test.ts:45:1
     43| }
     44|
     45| describe('Partidas guardadas antes de la nota del estudio', () => {
       | ^
     46|   it('con la llave del 402 y sin la nota leída, al cargar la marco en …
     47|     const { progreso } = armar(['leyo:orden_trabajo', 'medido:401', 'm…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[30/54]⎯

 FAIL  pruebas/unitarias/guionPiso2.test.ts [ pruebas/unitarias/guionPiso2.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/guionPiso2.test.ts:51:1
     49| }
     50|
     51| describe('El guion del Piso 2 (P2-guion, tanda 1)', () => {
       | ^
     52|   it('el orden de los objetivos: el libro, grabar, la llave (que trae …
     53|     expect(PISO_2.objetivos.map((o) => o.id)).toEqual(['llegar', 'aver…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[31/54]⎯

 FAIL  pruebas/unitarias/guionPiso3.test.ts [ pruebas/unitarias/guionPiso3.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/guionPiso3.test.ts:104:1
    102| }
    103|
    104| describe('La libreta de Andrés (guion del Piso 3)', () => {
       | ^
    105|   it.each(ordenes(PARTES_LIBRETA).map((o) => [o.join(' → '), o] as con…
    106|     const { progreso } = armar();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[32/54]⎯

 FAIL  pruebas/unitarias/modeloEntidad.test.ts [ pruebas/unitarias/modeloEntidad.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/modeloEntidad.test.ts:8:1
      6| import { ModeloEntidad } from '../../src/ia/ModeloEntidad';
      7|
      8| describe('ModeloEntidad', () => {
       | ^
      9|   it('empieza invisible: solo se ve cuando sale de la pared', () => {
     10|     expect(new ModeloEntidad().raiz.visible).toBe(false);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[33/54]⎯

 FAIL  pruebas/unitarias/motorSinContenido.test.ts [ pruebas/unitarias/motorSinContenido.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/motorSinContenido.test.ts:80:1
     78| }
     79|
     80| describe('El motor no escribe a mano nombres del contenido de un piso'…
       | ^
     81|   const nombres = nombresDelContenido();
     82|   const motor = archivosDe(join(RAIZ, 'src'))

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[34/54]⎯

 FAIL  pruebas/unitarias/pozosCaminables.test.ts [ pruebas/unitarias/pozosCaminables.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/pozosCaminables.test.ts:23:1
     21| const en = (x: number, y: number) => ({ x: x * C, z: y * C });
     22|
     23| describe('Escaleras que se caminan del Piso 4', () => {
       | ^
     24|   const rejilla = new Rejilla(PISO_4.mapa.rejilla);
     25|   const reja = rejaFalsa(false);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[35/54]⎯

 FAIL  pruebas/unitarias/progresoYMemoria.test.ts [ pruebas/unitarias/progresoYMemoria.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/progresoYMemoria.test.ts:19:1
     17| const REGLAS_FALSAS = { directorDesde: 'hizo:a', despiertaCon: 'hizo:a…
     18|
     19| describe('Progreso con las reglas de un piso', () => {
       | ^
     20|   it('la criatura despierta y la imitación se completa con las bandera…
     21|     const p = new Progreso(new BusEventos<MapaEventos>(), OBJETIVOS_FA…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[36/54]⎯

 FAIL  pruebas/unitarias/puertaLaLlama.test.ts [ pruebas/unitarias/puertaLaLlama.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/puertaLaLlama.test.ts:99:1
     97| const cerradura = (intensidad = 0.45): Ruido => ({ x: 20.8, z: 18.17, …
     98|
     99| describe('La puerta la llama', () => {
       | ^
    100|   it('una cerradura la trae rápido por los muros: llega en LLEGADA_PUE…
    101|     const m = armar();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[37/54]⎯

 FAIL  pruebas/unitarias/puertaPrincipal.test.ts [ pruebas/unitarias/puertaPrincipal.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/puertaPrincipal.test.ts:35:1
     33| }
     34|
     35| describe('La puerta principal y sus tres cerraduras', () => {
       | ^
     36|   it('abrir una es un momento: bajito al empezar, fuerte al ceder (rui…
     37|     const m = armar([], ['llaves']);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[38/54]⎯

 FAIL  pruebas/unitarias/puntoMedicion.test.ts [ pruebas/unitarias/puntoMedicion.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/puntoMedicion.test.ts:29:1
     27| }
     28|
     29| describe('PuntoMedicion', () => {
       | ^
     30|   it('si no le toca, no graba y dice el objetivo que va primero', () =…
     31|     const { punto, ctx, subtitulos, iniciadas } = colocar();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[39/54]⎯

 FAIL  pruebas/unitarias/puntosSinEncierro.test.ts [ pruebas/unitarias/puntosSinEncierro.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/puntosSinEncierro.test.ts:35:1
     33| }
     34|
     35| describe('Ningún punto de control deja a nadie encerrado', () => {
       | ^
     36|   for (const piso of PISOS) {
     37|     it(`${piso.id}: todo punto detrás de una puerta con llave pide esa…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[40/54]⎯

 FAIL  pruebas/unitarias/rejaEscalera.test.ts [ pruebas/unitarias/rejaEscalera.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/rejaEscalera.test.ts:26:1
     24| const malla = (g: Group, nombre: string) => g.getObjectByName(nombre)!…
     25|
     26| describe('RejaEscalera', () => {
       | ^
     27|   it('se abre en orden (llave, cede, candado al caer, cadena, chirrido…
     28|     const falso = crearContextoFalso();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[41/54]⎯

 FAIL  pruebas/unitarias/rendimiento.test.ts [ pruebas/unitarias/rendimiento.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/rendimiento.test.ts:10:1
      8| const PASO = 1 / 20;
      9|
     10| describe('El bucle reparte cada fotograma en pasos de simulación', () …
       | ^
     11|   it('a 60 y a 30 FPS simula un solo paso del largo del fotograma (com…
     12|     expect(repartirPasos(1 / 60, PASO)).toEqual({ pasos: 1, dt: 1 / 60…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[42/54]⎯

 FAIL  pruebas/unitarias/idiomaYVoz.test.ts [ pruebas/unitarias/idiomaYVoz.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/idiomaYVoz.test.ts:13:1
     11| import '../../src/pisos/catalogo';
     12|
     13| afterEach(() => {
       | ^
     14|   fijarIdioma('es');
     15|   vi.unstubAllGlobals();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[43/54]⎯

 FAIL  pruebas/unitarias/catalogoIngles.test.ts [ pruebas/unitarias/catalogoIngles.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/catalogoIngles.test.ts:42:1
     40| const TODO_EL_CATALOGO: Record<string, string> = Object.assign({}, CAT…
     41|
     42| describe('El catálogo inglés cubre todos los textos del juego', () => {
       | ^
     43|   it('encuentra los textos (si no, el extractor se rompió y la prueba …
     44|     expect(encontrados.length).toBeGreaterThan(400);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[44/54]⎯

 FAIL  pruebas/unitarias/calle.test.ts [ pruebas/unitarias/calle.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/calle.test.ts:17:1
     15| const C = CONFIG.celda;
     16|
     17| describe('Las celdas de la calle en la rejilla', () => {
       | ^
     18|   // Un vestíbulo (fila 1), el portal en medio de su muro (fila 2) y l…
     19|   const r = new Rejilla(['#####', '#...#', '##S##', '#,,,#', '#####']);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[45/54]⎯

 FAIL  pruebas/unitarias/derrumbe.test.ts [ pruebas/unitarias/derrumbe.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/derrumbe.test.ts:40:1
     38| const piezasDe = (d: Derrumbe) => (d as unknown as { piezas: PiezaVist…
     39|
     40| describe('Los tiempos del derrumbe', () => {
       | ^
     41|   const alto = altoEdificio(def);
     42|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[46/54]⎯

 FAIL  pruebas/unitarias/creador.test.ts [ pruebas/unitarias/creador.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/creador.test.ts:15:1
     13| const escenas = escenasCreador(PISOS);
     14|
     15| describe('Las escenas del modo creador', () => {
       | ^
     16|   let memoria: Map<string, string>;
     17|   beforeEach(() => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[47/54]⎯

 FAIL  pruebas/unitarias/camioneta.test.ts [ pruebas/unitarias/camioneta.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/camioneta.test.ts:33:1
     31| }
     32|
     33| describe('La camioneta', () => {
       | ^
     34|   const geo = leerGlb('public/modelos/camioneta.glb');
     35|   const forma = prepararCamioneta(geo);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[48/54]⎯

 FAIL  pruebas/unitarias/retiradaSinSalida.test.ts [ pruebas/unitarias/retiradaSinSalida.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/retiradaSinSalida.test.ts:112:1
    110| };
    111|
    112| afterEach(() => vi.restoreAllMocks());
       | ^
    113|
    114| describe('La retirada no vuelve hacia el jugador', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[49/54]⎯

 FAIL  pruebas/unitarias/puertaConLlaveForzada.test.ts [ pruebas/unitarias/puertaConLlaveForzada.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/puertaConLlaveForzada.test.ts:64:1
     62| }
     63|
     64| describe('Problema conocido: ella fuerza la puerta del 402 (sin correg…
       | ^
     65|   it('para salir del muro hacia un ruido en el 401, elige una celda ad…
     66|     const m = armar();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[50/54]⎯

 FAIL  pruebas/unitarias/comprobarViteParaRed.test.ts [ pruebas/unitarias/comprobarViteParaRed.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/comprobarViteParaRed.test.ts:17:1
     15| import { RAIZ_REAL, borrarProyectosFalsos, crearProyectoFalso, ejecuta…
     16|
     17| afterAll(borrarProyectosFalsos);
       | ^
     18|
     19| describe('La política de versiones', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[51/54]⎯

 FAIL  pruebas/unitarias/lanzarVite.test.ts [ pruebas/unitarias/lanzarVite.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/lanzarVite.test.ts:15:1
     13| import { RAIZ_REAL, borrarProyectosFalsos, crearProyectoFalso, ejecuta…
     14|
     15| afterAll(borrarProyectosFalsos);
       | ^
     16|
     17| const VITE = (version: string, extra: Record<string, unknown> = {}) =>…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[52/54]⎯

 FAIL  pruebas/unitarias/verificarRespaldos.test.ts [ pruebas/unitarias/verificarRespaldos.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/verificarRespaldos.test.ts:18:1
     16| const HERRAMIENTA = fileURLToPath(new URL('../../herramientas/verifica…
     17| const temporales: string[] = [];
     18| afterAll(() => { for (const d of temporales) rmSync(d, { recursive: tr…
       | ^
     19|
     20| const sha = (b: Buffer | string) => createHash('sha256').update(b).dig…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[53/54]⎯

 FAIL  pruebas/unitarias/servidorLocal.test.ts [ pruebas/unitarias/servidorLocal.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/servidorLocal.test.ts:57:1
     55| }
     56|
     57| describe('Los scripts de package.json son exactamente los revisados', …
       | ^
     58|   it('ni uno más, ni uno menos, ni uno cambiado', () => {
     59|     expect(diferencias(scriptsReales)).toEqual([]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[54/54]⎯

### fin 09:29:34
```

## 13-diagnostico-sin-cache.log — Diagnóstico: el par que falla, con --no-cache: CL-04

SHA-256 del original: `70c62c524153d429c144279d9c61c54c87546fd3421cead8e1f5a4d0bcad5cb5`

```text
### 09:30:55 diagnóstico: el mismo par que falló (verificarRespaldos + ruido) con --no-cache · cwd=D:/JuegoDeTerror
### cmd: npx vitest run --config pruebas/vitest.config.ts --no-cache pruebas/unitarias/verificarRespaldos.test.ts pruebas/unitarias/ruido.test.ts

 RUN  v5.0.2 D:/JuegoDeTerror

 ❯ pruebas/unitarias/verificarRespaldos.test.ts (0 test)
 ❯ pruebas/unitarias/ruido.test.ts (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  pruebas/unitarias/ruido.test.ts [ pruebas/unitarias/ruido.test.ts ]
TypeError: Cannot read properties of undefined (reading 'config')
 ❯ pruebas/unitarias/ruido.test.ts:37:1
     35| }
     36|
     37| describe('El ruido de valor', () => {
       | ^
     38|   const ruido = new Ruido2D(7);
     39|   const tabla = (ruido as unknown as { tabla: Float32Array }).tabla;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  pruebas/unitarias/verificarRespaldos.test.ts [ pruebas/unitarias/verificarRespaldos.test.ts ]
Error: Vitest failed to find the current suite. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/verificarRespaldos.test.ts:18:1
     16| const HERRAMIENTA = fileURLToPath(new URL('../../herramientas/verifica…
     17| const temporales: string[] = [];
     18| afterAll(() => { for (const d of temporales) rmSync(d, { recursive: tr…
       | ^
     19|
     20| const sha = (b: Buffer | string) => createHash('sha256').update(b).dig…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed (2)
      Tests  no tests
   Start at  09:30:56
   Duration  191ms (worker 96%, environment 4%)

exit=1
```

## 14-escuchas.log — Escuchas reales (dev, preview, Playwright con ratonLibre) y dos rechazos por npm

SHA-256 del original: `9efdf52c2f4d43ac995f867159e0032ddaa7869f403333f1d4f91b52ad9972e8`

```text
== Escuchas reales (B1.2), 2026-12-23 09:31:59 -05:00 ==
Vite instalada: 8.3.1 · node v26.14.0
IPs de red de este equipo (para intentar conectar desde fuera de 127.0.0.1): <IPv6-global-1>, <IPv6-global-2>, <IPv6-global-3>, <IPv4-privada>
antes: escuchas en 5173/5174/5175/4173/4174/24678: 0
--- npm run dev -- --host 0.0.0.0 (debe rechazarse): código 2; escuchas en 5173/5174/5175/4173/4174/24678: 0
salida: > node herramientas/lanzarVite.mjs dev --host 0.0.0.0 | [lanzarVite] No acepto argumentos extra (["--host","0.0.0.0"]). La dirección, el puerto y la configuración son fijos: este proyecto solo escucha en 127.0.0.1 (decisión del creador D-012).
--- npm run dev:lan (debe rechazarse): código 3; escuchas en 5173/5174/5175/4173/4174/24678: 0
salida: > node herramientas/lanzarVite.mjs dev:lan | [lanzarVite] npm run dev:lan no está disponible: no abro el servidor a la red. Condiciones: versión: rechazada (Vite 8.3.1 es menor que la mínima de la política (8.3.8): tiene avisos de seguridad conocidos para un servidor abierto a la red) · permiso del creador: NO concedido (D-012: la red no está disponible). Usa "npm run dev" o "npm run preview" (solo este equipo, 127.0.0.1).
--- npm run dev (PID raíz 31404) ---
listo en 2.3 s
árbol de procesos: 31404:cmd.exe → 31548:conhost.exe → 10624:npm.exe → 32652:node.exe → 20180:cmd.exe → 2956:node.exe
línea de comandos del proceso que escucha (PID 2956): node  herramientas/lanzarVite.mjs dev
escuchas TCP de ese árbol (todas, IPv4 e IPv6, cualquier puerto):
  127.0.0.1:5173  PID 2956
escuchas de OTROS procesos en 5173/5174/5175/4173/4174/24678: 0
en 0.0.0.0 o :: : 0 · en otra dirección que 127.0.0.1: 0 · número de escuchas: 1
HTTP 127.0.0.1:5173 → 200
conexión a [::1]:5173 → no conecta
conexión a la IP de red <IPv6-global-1>:5173 → no conecta
conexión a la IP de red <IPv6-global-2>:5173 → no conecta
conexión a la IP de red <IPv6-global-3>:5173 → no conecta
conexión a la IP de red <IPv4-privada>:5173 → no conecta
detenido npm run dev (taskkill /T del PID 31404): procesos del árbol vivos: 0; escuchas en 5173/5174/5175/4173/4174/24678: 0
salida del servidor:   ➜  Local:   http://127.0.0.1:5173/
--- npm run preview (PID raíz 16836) ---
listo en 2.1 s
árbol de procesos: 16836:cmd.exe → 21380:conhost.exe → 10904:npm.exe → 20292:node.exe → 3784:cmd.exe → 22256:node.exe
línea de comandos del proceso que escucha (PID 22256): node  herramientas/lanzarVite.mjs preview
escuchas TCP de ese árbol (todas, IPv4 e IPv6, cualquier puerto):
  127.0.0.1:4173  PID 22256
escuchas de OTROS procesos en 5173/5174/5175/4173/4174/24678: 0
en 0.0.0.0 o :: : 0 · en otra dirección que 127.0.0.1: 0 · número de escuchas: 1
HTTP 127.0.0.1:4173 → 200
conexión a [::1]:4173 → no conecta
conexión a la IP de red <IPv6-global-1>:4173 → no conecta
conexión a la IP de red <IPv6-global-2>:4173 → no conecta
conexión a la IP de red <IPv6-global-3>:4173 → no conecta
conexión a la IP de red <IPv4-privada>:4173 → no conecta
detenido npm run preview (taskkill /T del PID 16836): procesos del árbol vivos: 0; escuchas en 5173/5174/5175/4173/4174/24678: 0
salida del servidor:   ➜  Local:   http://127.0.0.1:4173/
--- Playwright: recorrido corto ratonLibre (su webServer levanta Vite en 5174 con el lanzador) ---
--- Playwright webServer (PID raíz 29840) ---
listo en 2.3 s
árbol de procesos: 29840:cmd.exe → 31988:conhost.exe → 26988:npx.exe → 9568:node.exe → 16924:cmd.exe → 30840:node.exe → 32444:cmd.exe → 2624:node.exe
línea de comandos del proceso que escucha (PID 2624): node  herramientas/lanzarVite.mjs pruebas
escuchas TCP de ese árbol (todas, IPv4 e IPv6, cualquier puerto):
  127.0.0.1:5174  PID 2624
escuchas de OTROS procesos en 5173/5174/5175/4173/4174/24678: 0
en 0.0.0.0 o :: : 0 · en otra dirección que 127.0.0.1: 0 · número de escuchas: 1
HTTP 127.0.0.1:5174 → 200
conexión a [::1]:5174 → no conecta
conexión a la IP de red <IPv6-global-1>:5174 → no conecta
conexión a la IP de red <IPv6-global-2>:5174 → no conecta
conexión a la IP de red <IPv6-global-3>:5174 → no conecta
conexión a la IP de red <IPv4-privada>:5174 → no conecta
Playwright terminó con código 0
tras terminar: procesos del árbol vivos: 0; escuchas en 5173/5174/5175/4173/4174/24678: 0
resultado del recorrido:   1 passed (11.1s)
== fin 09:32:47 ==
exit=0
```

## Guion de las escuchas (escuchas-B1.2.ps1)

SHA-256 del original: `15fab8c361b7e99b1c9bd7d38a27087d0188fbcbb8c4392b9fb53d91c8210035`

```powershell
# Observación de escuchas reales (CX-03, parte dinámica; B1.2, D-033). Solo arranques LOCALES a través del lanzador:
# npm run dev, npm run preview y el webServer de Playwright (recorrido corto ratonLibre, el único autorizado).
# Además, dos rechazos por npm que no deben arrancar nada: `npm run dev -- --host 0.0.0.0` y `npm run dev:lan`.
# Nunca abre la red. Detiene solo los procesos que él arrancó (taskkill /T sobre su propio PID raíz).
$ErrorActionPreference = 'Stop'
$S = '<carpeta-de-la-sesión>\evidencias-B1.2\escuchas'
New-Item -ItemType Directory -Force $S | Out-Null
$REPO = 'D:\JuegoDeTerror'
$PUERTOS = 5173, 5174, 5175, 4173, 4174, 24678

function Arbol([int]$raiz) {
  $todos = Get-CimInstance Win32_Process | Select-Object ProcessId, ParentProcessId, Name, CommandLine
  $set = @($raiz); $cambio = $true
  while ($cambio) { $cambio = $false; foreach ($p in $todos) { if ($set -contains $p.ParentProcessId -and -not ($set -contains $p.ProcessId)) { $set += $p.ProcessId; $cambio = $true } } }
  $todos | Where-Object { $set -contains $_.ProcessId }
}
function EscuchasEn($puertos) { @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $puertos -contains $_.LocalPort }) }
function IPsDeRed { @(Get-NetIPAddress -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -notmatch '^(127\.|::1$|fe80:|169\.254\.)' -and $_.AddressState -eq 'Preferred' } | ForEach-Object IPAddress) }
function Conecta([string]$ip, [int]$puerto) {
  $c = [System.Net.Sockets.TcpClient]::new([System.Net.Sockets.AddressFamily]$(if ($ip.Contains(':')) { 'InterNetworkV6' } else { 'InterNetwork' }))
  try { $t = $c.ConnectAsync($ip, $puerto); if ($t.Wait(1500) -and $c.Connected) { 'CONECTA' } else { 'no conecta' } } catch { 'rechazada' } finally { $c.Dispose() }
}

function Observar([string]$nombre, [System.Diagnostics.Process]$proc, [int]$puerto, [int]$espera) {
  "--- $nombre (PID raíz $($proc.Id)) ---"
  $t0 = Get-Date; $mias = @(); $arbol = @()
  while (((Get-Date) - $t0).TotalSeconds -lt $espera) {
    $arbol = Arbol $proc.Id
    $mias = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { ($arbol.ProcessId) -contains $_.OwningProcess })
    if ($mias | Where-Object LocalPort -eq $puerto) { break }
    Start-Sleep -Milliseconds 500
  }
  "listo en $([math]::Round(((Get-Date) - $t0).TotalSeconds,1)) s"
  "árbol de procesos: " + (($arbol | ForEach-Object { "$($_.ProcessId):$($_.Name)" }) -join ' → ')
  $escucha = $mias | Select-Object -First 1
  if ($escucha) { "línea de comandos del proceso que escucha (PID $($escucha.OwningProcess)): " + (($arbol | Where-Object ProcessId -eq $escucha.OwningProcess).CommandLine) }
  "escuchas TCP de ese árbol (todas, IPv4 e IPv6, cualquier puerto):"
  $mias | ForEach-Object { "  $($_.LocalAddress):$($_.LocalPort)  PID $($_.OwningProcess)" }
  $otras = @(EscuchasEn $PUERTOS | Where-Object { -not (($arbol.ProcessId) -contains $_.OwningProcess) })
  "escuchas de OTROS procesos en $($PUERTOS -join '/'): $($otras.Count)"
  $comodin = @($mias | Where-Object { $_.LocalAddress -in '0.0.0.0', '::' })
  $noLocal = @($mias | Where-Object { $_.LocalAddress -ne '127.0.0.1' })
  "en 0.0.0.0 o :: : $($comodin.Count) · en otra dirección que 127.0.0.1: $($noLocal.Count) · número de escuchas: $($mias.Count)"
  try { $r = Invoke-WebRequest "http://127.0.0.1:$puerto/" -UseBasicParsing -TimeoutSec 20; "HTTP 127.0.0.1:${puerto} → $($r.StatusCode)" } catch { "HTTP 127.0.0.1:${puerto} → ERROR $($_.Exception.Message)" }
  "conexión a [::1]:${puerto} → $(Conecta '::1' $puerto)"
  foreach ($ip in IPsDeRed) { "conexión a la IP de red ${ip}:${puerto} → $(Conecta $ip $puerto)" }
  $arbol
}
function Detener([string]$nombre, $arbol, [int]$raiz) {
  & taskkill /PID $raiz /T /F 2>&1 | Out-Null
  Start-Sleep -Seconds 2
  $vivos = @(Get-Process -Id ($arbol.ProcessId) -ErrorAction SilentlyContinue)
  "detenido $nombre (taskkill /T del PID $raiz): procesos del árbol vivos: $($vivos.Count); escuchas en $($PUERTOS -join '/'): $((EscuchasEn $PUERTOS).Count)"
}

"== Escuchas reales (B1.2), $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz') =="
"Vite instalada: $(node -p "require('D:/JuegoDeTerror/node_modules/vite/package.json').version") · node $(node -v)"
"IPs de red de este equipo (para intentar conectar desde fuera de 127.0.0.1): $((IPsDeRed) -join ', ')"
"antes: escuchas en $($PUERTOS -join '/'): $((EscuchasEn $PUERTOS).Count)"

foreach ($caso in @(@{ n = 'npm run dev -- --host 0.0.0.0 (debe rechazarse)'; a = 'run dev -- --host 0.0.0.0'; f = 'rechazo-host' }, @{ n = 'npm run dev:lan (debe rechazarse)'; a = 'run dev:lan'; f = 'rechazo-lan' })) {
  $proc = Start-Process -FilePath 'cmd.exe' -ArgumentList "/c npm $($caso.a) > `"$S\salida-$($caso.f).txt`" 2>&1" -WorkingDirectory $REPO -PassThru -WindowStyle Hidden
  $proc.WaitForExit(60000) | Out-Null
  "--- $($caso.n): código $($proc.ExitCode); escuchas en $($PUERTOS -join '/'): $((EscuchasEn $PUERTOS).Count)"
  "salida: " + ((Get-Content "$S\salida-$($caso.f).txt" -ErrorAction SilentlyContinue | Where-Object { $_ -match 'lanzarVite' }) -join ' | ')
}

foreach ($caso in @(@{ n = 'npm run dev'; a = 'run dev'; p = 5173 }, @{ n = 'npm run preview'; a = 'run preview'; p = 4173 })) {
  $proc = Start-Process -FilePath 'cmd.exe' -ArgumentList "/c npm $($caso.a) > `"$S\salida-$($caso.p).txt`" 2>&1" -WorkingDirectory $REPO -PassThru -WindowStyle Hidden
  $res = @()
  try {
    $res = Observar $caso.n $proc $caso.p 60
    $res | Where-Object { $_ -is [string] }
  } finally {
    Detener $caso.n (Arbol $proc.Id) $proc.Id
  }
  "salida del servidor: " + ((Get-Content "$S\salida-$($caso.p).txt" -ErrorAction SilentlyContinue | Where-Object { $_ -match 'Local|Network|http|error|Error' }) -join ' | ')
}

"--- Playwright: recorrido corto ratonLibre (su webServer levanta Vite en 5174 con el lanzador) ---"
$pw = Start-Process -FilePath 'cmd.exe' -ArgumentList "/c npx playwright test --config pruebas/playwright.config.ts ratonLibre > `"$S\salida-playwright.txt`" 2>&1" -WorkingDirectory $REPO -PassThru -WindowStyle Hidden
$arbolPw = @()
try {
  $res = Observar 'Playwright webServer' $pw 5174 180
  $res | Where-Object { $_ -is [string] }
  $arbolPw = $res | Where-Object { $_ -isnot [string] }
} catch { "ERROR observando Playwright: $($_.Exception.Message)"; $arbolPw = Arbol $pw.Id }
$pw.WaitForExit(600000) | Out-Null
"Playwright terminó con código $($pw.ExitCode)"
Start-Sleep -Seconds 2
"tras terminar: procesos del árbol vivos: $(@(Get-Process -Id ($arbolPw.ProcessId) -ErrorAction SilentlyContinue).Count); escuchas en $($PUERTOS -join '/'): $((EscuchasEn $PUERTOS).Count)"
$restos = @(Get-Process -Id ($arbolPw.ProcessId) -ErrorAction SilentlyContinue)
if ($restos.Count) { $restos | ForEach-Object { & taskkill /PID $_.Id /T /F 2>&1 | Out-Null }; "limpieza: detenidos $($restos.Count) procesos restantes del árbol de Playwright (solo esos PID)" }
"resultado del recorrido: " + ((Get-Content "$S\salida-playwright.txt" | Where-Object { $_ -match 'passed|failed|skipped|✓|✘' }) -join ' | ')
"== fin $(Get-Date -Format 'HH:mm:ss') =="
```
