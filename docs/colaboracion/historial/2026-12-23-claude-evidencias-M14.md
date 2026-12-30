# Evidencias de M14 (Claude Code, 2026-12-23)

La única corrida autorizada de la suite unitaria lanzada directamente con Node, sin npm ni npx ([D-040](../DECISIONS.md#d-040)), y un diagnóstico de solo lectura. Los resume `CLAUDE-REPORT.md` R7. Tapados: usuario, carpeta temporal. Huellas de los originales. Hora de Colombia (UTC−05:00). Mismo entorno que M13; el creador no hizo operaciones en la USB durante la corrida.

## 00-previo.log — Registro previo: rutas, versiones y huellas de los 54 archivos y de la configuración

SHA-256 del original: `91b9de4856be159efa42c433b7f34c168ffa292ca80e9633fd1c23c5e6711603` · 391 bytes

```text
### registro previo 2026-12-23 11:16:11 -0500
PWD=/d/JuegoDeTerror · process.cwd()=D:\JuegoDeTerror · realpath=D:\JuegoDeTerror
node=v26.14.0 vite=8.3.1 vitest=5.0.2
NODE_OPTIONS=<vacía> CI=<vacía>
huella de los 54 archivos de prueba: 459f721860a86dc557ac060b0c9360177365b48f5519168aafc06fe69b0aeb81
sha256 vitest.config: c446fa74384497ea032028410ea70e1509009a10b59d35837b236305b8e670ae
```

## 00-caches-antes.log — Cachés antes

SHA-256 del original: `c3220e3cd7b12826b4d96a47349646e881d3b5ca52c17f2133e1d2ad887ad602` · 2999 bytes

```text
### estado de cachés · antes de la corrida directa · 2026-12-23 11:15:57 -0500
## node_modules/.vite/vitest
2026-12-23 10:51:38 6021 dd62a4bb57484b1f node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json
## node_modules/.vite/deps
2026-12-23 09:32:06 245 e9a50fb0a62776c6 node_modules/.vite/deps/@capacitor_app.js
2026-12-23 09:32:08 470 dee30a42efcd3f1f node_modules/.vite/deps/@capacitor_app.js.map
2026-12-23 09:32:06 18519 6429c6d95e74318d node_modules/.vite/deps/@capacitor_core.js
2026-12-23 09:32:08 35566 8ddd23bbc2c9b5e9 node_modules/.vite/deps/@capacitor_core.js.map
2026-12-23 09:32:08 4952 02546a305bef3c69 node_modules/.vite/deps/@capacitor_filesystem.js
2026-12-23 09:32:08 7465 f450c9d4620ed93f node_modules/.vite/deps/@capacitor_filesystem.js.map
2026-12-23 09:32:08 255 7fa68dbeb4f29f86 node_modules/.vite/deps/@capacitor_share.js
2026-12-23 09:32:08 482 9ff18ff20a7d640e node_modules/.vite/deps/@capacitor_share.js.map
2026-12-23 09:32:08 291 7ef432abc234c87c node_modules/.vite/deps/@capacitor_splash-screen.js
2026-12-23 09:32:08 530 cf62761265a492b5 node_modules/.vite/deps/@capacitor_splash-screen.js.map
2026-12-23 09:32:08 2208 93371ca26c7cca15 node_modules/.vite/deps/_metadata.json
2026-12-23 09:32:06 23 3ca9d4afd2142508 node_modules/.vite/deps/package.json
2026-12-23 09:32:08 17691 c2b7ca280ad412fb node_modules/.vite/deps/three.js
2026-12-23 09:32:08 1898068 b84a217cc164c5a3 node_modules/.vite/deps/three.module-Bj7iJlUn.js
2026-12-23 09:32:08 3050608 3a2e33d92bc4c6b2 node_modules/.vite/deps/three.module-Bj7iJlUn.js.map
2026-12-23 09:32:08 101301 af3d464e7f90f7bf node_modules/.vite/deps/three_addons_loaders_GLTFLoader__js.js
2026-12-23 09:32:08 196329 d9441d71a33c37f0 node_modules/.vite/deps/three_addons_loaders_GLTFLoader__js.js.map
2026-12-23 09:32:08 32367 b22a5cb288461dad node_modules/.vite/deps/three_addons_utils_BufferGeometryUtils__js.js
2026-12-23 09:32:08 59267 16b4ffcb2e38d254 node_modules/.vite/deps/three_addons_utils_BufferGeometryUtils__js.js.map
2026-12-23 09:32:08 1091 6dffd7e92780bd4e node_modules/.vite/deps/web-8YuiPUEH.js
2026-12-23 09:32:08 2126 c43749a93717583c node_modules/.vite/deps/web-8YuiPUEH.js.map
2026-12-23 09:32:08 590 acb6c131db83e0bc node_modules/.vite/deps/web-B9A4fojl.js
2026-12-23 09:32:08 1157 4b0b4c91017b85cd node_modules/.vite/deps/web-B9A4fojl.js.map
2026-12-23 09:32:08 16762 8d1376f473478916 node_modules/.vite/deps/web-B_JAPfM0.js
2026-12-23 09:32:08 34663 4e0aa6263a846456 node_modules/.vite/deps/web-B_JAPfM0.js.map
2026-12-23 09:32:08 256 58c5b89d05737a71 node_modules/.vite/deps/web-WHsRMWP2.js
2026-12-23 09:32:08 486 6f7a0a77fa34ded5 node_modules/.vite/deps/web-WHsRMWP2.js.map
## node-compile-cache: archivos=722 bytes=3744872 más-reciente=2026-12-23 10:54:52
## dist/: archivos=15 bytes=4398451 más-reciente=2026-12-23 10:54:52
## dist/ huella del inventario (sha256sum de cada archivo, ordenado por ruta): 506dc8c26ac816e709d2bbd0a6626d532d3a0a2c3e022d3a9be8c2d74769e03f
```

## 01-suite.meta — La ÚNICA corrida autorizada, directa con Node: comando, horas y código

SHA-256 del original: `62a20d6e0f32a1f4883b9e9a6eb8a0e33c93668e747c620748c422ff8913ba69` · 291 bytes

```text
### ÚNICA corrida autorizada (M14 §2)
### cmd: node node_modules/vitest/vitest.mjs run --config pruebas/vitest.config.ts --no-file-parallelism
### cwd=/d/JuegoDeTerror (Git Bash) · físico D:\JuegoDeTerror
### inicio=2026-12-23 11:16:29.401 -0500 fin=2026-12-23 11:17:06.881 -0500
exit=1
```

## 01-suite.out — Salida estándar completa

SHA-256 del original: `33152c4c74d53f4a5b7ceb05ac44e531caca710dff7a46bf066bdd167ad9f08b` · 3232 bytes

```text

 RUN  v5.0.2 D:/JuegoDeTerror

 ❯ pruebas/unitarias/programador.test.ts (0 test)
 ❯ pruebas/unitarias/anuncioLugares.test.ts (0 test)
 ❯ pruebas/unitarias/capturaGrabadora.test.ts (0 test)
 ❯ pruebas/unitarias/dificultad.test.ts (0 test)
 ❯ pruebas/unitarias/director.test.ts (0 test)
 ❯ pruebas/unitarias/motorSinPisos.test.ts (0 test)
 ❯ pruebas/unitarias/puerta.test.ts (0 test)
 ❯ pruebas/unitarias/respiracion.test.ts (0 test)
 ❯ pruebas/unitarias/telemetria.test.ts (0 test)
 ❯ pruebas/unitarias/dificultadPartida.test.ts (0 test)
 ❯ pruebas/unitarias/direccionSubtitulos.test.ts (0 test)
 ❯ pruebas/unitarias/documento.test.ts (0 test)
 ❯ pruebas/unitarias/examinable.test.ts (0 test)
 ❯ pruebas/unitarias/huecoEscalera.test.ts (0 test)
 ❯ pruebas/unitarias/paquetesDePiso.test.ts (0 test)
 ❯ pruebas/unitarias/rastros.test.ts (0 test)
 ❯ pruebas/unitarias/ruido.test.ts (0 test)
 ❯ pruebas/unitarias/topeComplejidad.test.ts (0 test)
 ❯ pruebas/unitarias/recogible.test.ts (0 test)
 ❯ pruebas/unitarias/aislamiento.test.ts (0 test)
 ❯ pruebas/unitarias/ascensor.test.ts (0 test)
 ❯ pruebas/unitarias/cabinaDetenida.test.ts (0 test)
 ❯ pruebas/unitarias/cazaUltimoPaso.test.ts (0 test)
 ❯ pruebas/unitarias/citofono.test.ts (0 test)
 ❯ pruebas/unitarias/escaleraCaminable.test.ts (0 test)
 ❯ pruebas/unitarias/escaleras.test.ts (0 test)
 ❯ pruebas/unitarias/explicacionesMuerte.test.ts (0 test)
 ❯ pruebas/unitarias/finDePiso.test.ts (0 test)
 ❯ pruebas/unitarias/guardado.test.ts (0 test)
 ❯ pruebas/unitarias/guionDespertar.test.ts (0 test)
 ❯ pruebas/unitarias/guionPiso2.test.ts (0 test)
 ❯ pruebas/unitarias/guionPiso3.test.ts (0 test)
 ❯ pruebas/unitarias/modeloEntidad.test.ts (0 test)
 ❯ pruebas/unitarias/motorSinContenido.test.ts (0 test)
 ❯ pruebas/unitarias/pozosCaminables.test.ts (0 test)
 ❯ pruebas/unitarias/progresoYMemoria.test.ts (0 test)
 ❯ pruebas/unitarias/puertaLaLlama.test.ts (0 test)
 ❯ pruebas/unitarias/puertaPrincipal.test.ts (0 test)
 ❯ pruebas/unitarias/puntoMedicion.test.ts (0 test)
 ❯ pruebas/unitarias/puntosSinEncierro.test.ts (0 test)
 ❯ pruebas/unitarias/rejaEscalera.test.ts (0 test)
 ❯ pruebas/unitarias/rendimiento.test.ts (0 test)
 ❯ pruebas/unitarias/idiomaYVoz.test.ts (0 test)
 ❯ pruebas/unitarias/catalogoIngles.test.ts (0 test)
 ❯ pruebas/unitarias/calle.test.ts (0 test)
 ❯ pruebas/unitarias/derrumbe.test.ts (0 test)
 ❯ pruebas/unitarias/creador.test.ts (0 test)
 ❯ pruebas/unitarias/camioneta.test.ts (0 test)
 ❯ pruebas/unitarias/retiradaSinSalida.test.ts (0 test)
 ❯ pruebas/unitarias/puertaConLlaveForzada.test.ts (0 test)
 ❯ pruebas/unitarias/comprobarViteParaRed.test.ts (0 test)
 ❯ pruebas/unitarias/lanzarVite.test.ts (0 test)
 ❯ pruebas/unitarias/verificarRespaldos.test.ts (0 test)
 ❯ pruebas/unitarias/servidorLocal.test.ts (0 test)

 Test Files  54 failed (54)
      Tests  no tests
   Start at  11:16:32
   Duration  33.61s (worker 96%, environment 4%)

    Isolate  54 workers spawned · ~340ms startup each (spawn + environment, per file)
             at least ~18.05s faster with isolate: false — reuses workers across files instead of one per file
```

## 01-suite.err — Salida de errores completa

SHA-256 del original: `20029a5b63ac1ac5defc56c7be100494b5c283e37a34f288169f7d04c670fed0` · 31902 bytes

```text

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
```

## 01-procesos.log — Muestreo de procesos cada 0,5 s

SHA-256 del original: `e368ec7084726595472d1ecf5f593ca4c346b3e9c10f85c84c64633e18f53c47` · 14907 bytes

```text
# muestreo de node.exe cada 0,5 s · inicio 2026-12-23 11:16:29.142 -05:00
11:16:29.207 node.exe=1
11:16:29.207 NUEVO pid=14704 ppid=27628 cmd.exe :: C:\windows\system32\cmd.exe /d /s /c ""c:\Users\<usuario>\.vscode\extensions\vscjava.vscode-gradle-3.19.0\lib\gradle-server.bat" "--pipe=<tubería-de-VS-Code>" "--parentPid=27628" "--startBuildServer=true" "--languageServerPipePath=<tubería-de-VS-Code>" "--pipeName=<tubería-de-VS-Code>" "--bundleDir=c:\Users\<usuario>\.vscode\extensions\vscjava.vscode-gradle-3.19.0\server""
11:16:29.207 NUEVO pid=31828 ppid=25536 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\.nodejs\node.exe" node_modules/vitest/vitest.mjs run --config pruebas/vitest.config.ts --no-file-parallelism
11:16:30.224 node.exe=2
11:16:30.224 NUEVO pid=6620 ppid=31828 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" node_modules/vitest/vitest.mjs run --config pruebas/vitest.config.ts --no-file-parallelism
11:16:31.079 node.exe=2
11:16:31.897 node.exe=2
11:16:32.676 node.exe=3
11:16:32.676 NUEVO pid=3760 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:33.455 node.exe=3
11:16:33.455 NUEVO pid=13936 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:34.215 node.exe=3
11:16:35.030 node.exe=3
11:16:35.030 NUEVO pid=1096 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:35.901 node.exe=3
11:16:35.901 NUEVO pid=33004 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:36.669 node.exe=3
11:16:36.669 NUEVO pid=23624 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:37.503 node.exe=3
11:16:37.503 NUEVO pid=6632 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:38.272 node.exe=3
11:16:38.272 NUEVO pid=22892 ppid=6620 node.exe :: 
11:16:39.089 node.exe=3
11:16:39.089 NUEVO pid=3784 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:39.915 node.exe=3
11:16:39.915 NUEVO pid=13560 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:40.727 node.exe=3
11:16:40.727 NUEVO pid=27760 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:41.495 node.exe=3
11:16:41.495 NUEVO pid=604 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:42.274 node.exe=3
11:16:42.274 NUEVO pid=31356 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:43.040 node.exe=3
11:16:43.040 NUEVO pid=16052 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:43.848 node.exe=3
11:16:43.848 NUEVO pid=344 ppid=6620 node.exe :: 
11:16:44.692 node.exe=3
11:16:44.692 NUEVO pid=31800 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:45.411 node.exe=3
11:16:45.411 NUEVO pid=23668 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:46.258 node.exe=3
11:16:46.258 NUEVO pid=4036 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:47.040 node.exe=3
11:16:47.040 NUEVO pid=31260 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:47.834 node.exe=3
11:16:47.834 NUEVO pid=32624 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:48.613 node.exe=3
11:16:48.613 NUEVO pid=23248 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:49.471 node.exe=3
11:16:50.238 node.exe=3
11:16:50.238 NUEVO pid=23996 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:51.084 node.exe=3
11:16:51.084 NUEVO pid=14208 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:51.864 node.exe=3
11:16:51.864 NUEVO pid=29964 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:52.712 node.exe=3
11:16:52.712 NUEVO pid=2636 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:53.495 node.exe=3
11:16:53.495 NUEVO pid=31084 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:54.293 node.exe=3
11:16:54.293 NUEVO pid=31716 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:55.106 node.exe=3
11:16:55.106 NUEVO pid=33688 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:55.931 node.exe=3
11:16:55.931 NUEVO pid=30660 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:56.677 node.exe=3
11:16:56.677 NUEVO pid=13052 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:57.476 node.exe=3
11:16:57.476 NUEVO pid=30724 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:58.284 node.exe=3
11:16:58.284 NUEVO pid=32972 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:59.112 node.exe=3
11:16:59.112 NUEVO pid=28776 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:16:59.922 node.exe=3
11:16:59.922 NUEVO pid=7824 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:17:00.755 node.exe=3
11:17:00.755 NUEVO pid=17624 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:17:01.522 node.exe=3
11:17:01.522 NUEVO pid=18436 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:17:02.363 node.exe=3
11:17:02.363 NUEVO pid=24880 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:17:03.160 node.exe=3
11:17:03.160 NUEVO pid=26684 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:17:03.969 node.exe=3
11:17:03.969 NUEVO pid=15636 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:17:04.795 node.exe=4
11:17:04.795 NUEVO pid=18988 ppid=6620 node.exe :: 
11:17:04.795 NUEVO pid=21136 ppid=6620 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
11:17:05.577 node.exe=3
11:17:06.422 node.exe=2
11:17:07.222 node.exe=0
11:17:08.023 node.exe=0
11:17:08.897 node.exe=0
# fin 2026-12-23 11:17:09.740 -05:00 · procesos distintos vistos=43
```

## 02-firmas.txt — Firma por archivo (idéntica a la de M13)

SHA-256 del original: `a8e1b089d8bbe31f3e0570b251e5f5f92c485820d90c755816c7f854f881afcb` · 2492 bytes

```text
pruebas/unitarias/aislamiento.test.ts config
pruebas/unitarias/anuncioLugares.test.ts config
pruebas/unitarias/ascensor.test.ts config
pruebas/unitarias/cabinaDetenida.test.ts config
pruebas/unitarias/calle.test.ts config
pruebas/unitarias/camioneta.test.ts config
pruebas/unitarias/capturaGrabadora.test.ts config
pruebas/unitarias/catalogoIngles.test.ts config
pruebas/unitarias/cazaUltimoPaso.test.ts config
pruebas/unitarias/citofono.test.ts config
pruebas/unitarias/comprobarViteParaRed.test.ts suite
pruebas/unitarias/creador.test.ts config
pruebas/unitarias/derrumbe.test.ts config
pruebas/unitarias/dificultad.test.ts config
pruebas/unitarias/dificultadPartida.test.ts runner
pruebas/unitarias/direccionSubtitulos.test.ts config
pruebas/unitarias/director.test.ts config
pruebas/unitarias/documento.test.ts config
pruebas/unitarias/escaleraCaminable.test.ts config
pruebas/unitarias/escaleras.test.ts config
pruebas/unitarias/examinable.test.ts config
pruebas/unitarias/explicacionesMuerte.test.ts config
pruebas/unitarias/finDePiso.test.ts config
pruebas/unitarias/guardado.test.ts runner
pruebas/unitarias/guionDespertar.test.ts config
pruebas/unitarias/guionPiso2.test.ts config
pruebas/unitarias/guionPiso3.test.ts config
pruebas/unitarias/huecoEscalera.test.ts config
pruebas/unitarias/idiomaYVoz.test.ts suite
pruebas/unitarias/lanzarVite.test.ts suite
pruebas/unitarias/modeloEntidad.test.ts config
pruebas/unitarias/motorSinContenido.test.ts config
pruebas/unitarias/motorSinPisos.test.ts config
pruebas/unitarias/paquetesDePiso.test.ts config
pruebas/unitarias/pozosCaminables.test.ts config
pruebas/unitarias/programador.test.ts config
pruebas/unitarias/progresoYMemoria.test.ts config
pruebas/unitarias/puerta.test.ts config
pruebas/unitarias/puertaConLlaveForzada.test.ts config
pruebas/unitarias/puertaLaLlama.test.ts config
pruebas/unitarias/puertaPrincipal.test.ts config
pruebas/unitarias/puntoMedicion.test.ts config
pruebas/unitarias/puntosSinEncierro.test.ts config
pruebas/unitarias/rastros.test.ts config
pruebas/unitarias/recogible.test.ts config
pruebas/unitarias/rejaEscalera.test.ts config
pruebas/unitarias/rendimiento.test.ts config
pruebas/unitarias/respiracion.test.ts config
pruebas/unitarias/retiradaSinSalida.test.ts suite
pruebas/unitarias/ruido.test.ts config
pruebas/unitarias/servidorLocal.test.ts config
pruebas/unitarias/telemetria.test.ts runner
pruebas/unitarias/topeComplejidad.test.ts suite
pruebas/unitarias/verificarRespaldos.test.ts suite
```

## 03-caches-despues.log — Cachés después

SHA-256 del original: `ba2e4bf73b11a9222e59522d1f5a3167db589b975cd0ea758da3cff4888826f4` · 2995 bytes

```text
### estado de cachés · tras la corrida directa · 2026-12-23 11:17:23 -0500
## node_modules/.vite/vitest
2026-12-23 11:17:08 6021 dd62a4bb57484b1f node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json
## node_modules/.vite/deps
2026-12-23 09:32:06 245 e9a50fb0a62776c6 node_modules/.vite/deps/@capacitor_app.js
2026-12-23 09:32:08 470 dee30a42efcd3f1f node_modules/.vite/deps/@capacitor_app.js.map
2026-12-23 09:32:06 18519 6429c6d95e74318d node_modules/.vite/deps/@capacitor_core.js
2026-12-23 09:32:08 35566 8ddd23bbc2c9b5e9 node_modules/.vite/deps/@capacitor_core.js.map
2026-12-23 09:32:08 4952 02546a305bef3c69 node_modules/.vite/deps/@capacitor_filesystem.js
2026-12-23 09:32:08 7465 f450c9d4620ed93f node_modules/.vite/deps/@capacitor_filesystem.js.map
2026-12-23 09:32:08 255 7fa68dbeb4f29f86 node_modules/.vite/deps/@capacitor_share.js
2026-12-23 09:32:08 482 9ff18ff20a7d640e node_modules/.vite/deps/@capacitor_share.js.map
2026-12-23 09:32:08 291 7ef432abc234c87c node_modules/.vite/deps/@capacitor_splash-screen.js
2026-12-23 09:32:08 530 cf62761265a492b5 node_modules/.vite/deps/@capacitor_splash-screen.js.map
2026-12-23 09:32:08 2208 93371ca26c7cca15 node_modules/.vite/deps/_metadata.json
2026-12-23 09:32:06 23 3ca9d4afd2142508 node_modules/.vite/deps/package.json
2026-12-23 09:32:08 17691 c2b7ca280ad412fb node_modules/.vite/deps/three.js
2026-12-23 09:32:08 1898068 b84a217cc164c5a3 node_modules/.vite/deps/three.module-Bj7iJlUn.js
2026-12-23 09:32:08 3050608 3a2e33d92bc4c6b2 node_modules/.vite/deps/three.module-Bj7iJlUn.js.map
2026-12-23 09:32:08 101301 af3d464e7f90f7bf node_modules/.vite/deps/three_addons_loaders_GLTFLoader__js.js
2026-12-23 09:32:08 196329 d9441d71a33c37f0 node_modules/.vite/deps/three_addons_loaders_GLTFLoader__js.js.map
2026-12-23 09:32:08 32367 b22a5cb288461dad node_modules/.vite/deps/three_addons_utils_BufferGeometryUtils__js.js
2026-12-23 09:32:08 59267 16b4ffcb2e38d254 node_modules/.vite/deps/three_addons_utils_BufferGeometryUtils__js.js.map
2026-12-23 09:32:08 1091 6dffd7e92780bd4e node_modules/.vite/deps/web-8YuiPUEH.js
2026-12-23 09:32:08 2126 c43749a93717583c node_modules/.vite/deps/web-8YuiPUEH.js.map
2026-12-23 09:32:08 590 acb6c131db83e0bc node_modules/.vite/deps/web-B9A4fojl.js
2026-12-23 09:32:08 1157 4b0b4c91017b85cd node_modules/.vite/deps/web-B9A4fojl.js.map
2026-12-23 09:32:08 16762 8d1376f473478916 node_modules/.vite/deps/web-B_JAPfM0.js
2026-12-23 09:32:08 34663 4e0aa6263a846456 node_modules/.vite/deps/web-B_JAPfM0.js.map
2026-12-23 09:32:08 256 58c5b89d05737a71 node_modules/.vite/deps/web-WHsRMWP2.js
2026-12-23 09:32:08 486 6f7a0a77fa34ded5 node_modules/.vite/deps/web-WHsRMWP2.js.map
## node-compile-cache: archivos=722 bytes=3744872 más-reciente=2026-12-23 10:54:52
## dist/: archivos=15 bytes=4398451 más-reciente=2026-12-23 10:54:52
## dist/ huella del inventario (sha256sum de cada archivo, ordenado por ruta): 506dc8c26ac816e709d2bbd0a6626d532d3a0a2c3e022d3a9be8c2d74769e03f
```

## 04-diagnostico-letra.log — Diagnóstico de solo lectura: letra del módulo principal en Node (archivo temporal creado y borrado en pruebas/)

SHA-256 del original: `0830dcec01b3c251c0f3f57219eb39dce19f5719f9de6c869ce18b9971ccd35c` · 659 bytes

```text
### diagnóstico de solo lectura 11:18:32 · cwd=/d/JuegoDeTerror
node en PATH: /c/Users/<u>/AppData/Local/Author Software/nvm/.nodejs/node
process.execPath: C:\Users\<u>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe
-- vía intermediario (node del PATH):
cwd=D:\JuegoDeTerror resolve=D:\JuegoDeTerror\herramientas\politicaVite.mjs
import.meta.url(eval)=file:///D:/JuegoDeTerror/[eval1]
-- argv[1] relativo como módulo principal (archivo .mjs mínimo en la carpeta de la sesión, ejecutado con ruta relativa desde D:):
main=file:///D:/JuegoDeTerror/pruebas/.tmp-main-url.mjs
(node real) main=file:///D:/JuegoDeTerror/pruebas/.tmp-main-url.mjs
```

## muestreo-ligero.ps1 — Guion de muestreo usado (sin consulta de escuchas)

SHA-256 del original: `cc3c82bc8203c16cc755544b6d767d2ad82794f9cddb71d6352b653881fde204` · 930 bytes

```text
param([string]$Salida, [string]$Parada)
"# muestreo de node.exe cada 0,5 s · inicio $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss.fff zzz')" | Out-File -FilePath $Salida -Encoding utf8
$vistos = @{}
while (-not (Test-Path $Parada)) {
  $t = Get-Date -Format 'HH:mm:ss.fff'
  $ps = Get-CimInstance Win32_Process -Filter "Name='node.exe' OR Name='cmd.exe'"
  $n = @($ps | Where-Object Name -eq 'node.exe').Count
  "$t node.exe=$n" | Out-File -FilePath $Salida -Append -Encoding utf8
  foreach ($p in $ps) {
    if (-not $vistos.ContainsKey($p.ProcessId)) {
      $vistos[$p.ProcessId] = 1
      "$t NUEVO pid=$($p.ProcessId) ppid=$($p.ParentProcessId) $($p.Name) :: $($p.CommandLine)" | Out-File -FilePath $Salida -Append -Encoding utf8
    }
  }
  Start-Sleep -Milliseconds 500
}
"# fin $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss.fff zzz') · procesos distintos vistos=$($vistos.Count)" | Out-File -FilePath $Salida -Append -Encoding utf8
```
