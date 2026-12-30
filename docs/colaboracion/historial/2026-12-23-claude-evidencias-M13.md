# Evidencias de M13 (Claude Code, 2026-12-23)

Registros completos de la intervención M13 ([D-037](../DECISIONS.md#d-037)): la única corrida autorizada de la suite
unitaria en serie y la única compilación de producción, en el orden en que se hicieron, desde el primer intento
([D-035](../DECISIONS.md#d-035)). Los resume `CLAUDE-REPORT.md` R6. Están tapados el nombre de usuario en las rutas,
la carpeta temporal de la sesión y los identificadores de las tuberías de VS Code. La huella de cada registro es la del
archivo ORIGINAL (sin tapar), que queda en esa carpeta temporal (la borra un reinicio o una limpieza).

Las fechas son de 2026-12-23, hora de Colombia (UTC−05:00). Entorno: Windows 11, Git Bash, `D:\JuegoDeTerror` en una
memoria USB FAT32, Node 26.14.0, npm 11.21.3, Vite 8.3.1, Vitest 5.0.2, Rolldown 1.2.11, TypeScript 7.0.2. Durante el
arranque de la suite (10:49:50–10:50:08) el creador copió 2,6 GB a la misma memoria (registro 07): la corrida queda
**afectada por ese posible confusor**.

## 00-previo.log — Registro previo: rutas lógica y física, versiones, scripts, configuración y la lista de Vitest (`list --filesOnly`, sin ejecutar pruebas)

SHA-256 del original: `637d0ab7fc52e79662411cd700bcd987844fd42527e59da8b74ee40dbeaad82f` · 3380 bytes

```text
### registro previo · 2026-12-23 10:49:20 -0500
PWD (Git Bash)=/d/JuegoDeTerror · pwd -P=/d/JuegoDeTerror · cygpath -w=D:\JuegoDeTerror
process.cwd()=D:\JuegoDeTerror · realpathSync.native(cwd)=D:\JuegoDeTerror · realpath(vitest.config)=D:\JuegoDeTerror\pruebas\vitest.config.ts
node=v26.14.0 npm=11.21.3 vite=8.3.1 vitest=5.0.2 rolldown=1.2.11 typescript=7.0.2
NODE_OPTIONS=<vacía> CI=<vacía> npm_config_*: 0 · ignore-scripts=false script-shell=null (null ⇒ npm usa cmd.exe en Windows)
nproc=24
script test:unit = vitest run --config pruebas/vitest.config.ts
script build     = tsc --noEmit && vite build
pre/post para test:unit o build: ninguno
sha256: 4d8f934140f0bdf5 *package.json c446fa74384497ea *pruebas/vitest.config.ts 528e8c0e69b512d4 *vite.config.ts d2ea48ae73a3ae49 *package-lock.json 
Vitest 5.0.2 (index.C-uw7tH9.js:13064): fileParallelism === false ? 1 : clonedConfig.maxWorkers
## glob de la configuración (pruebas/unitarias/**/*.test.ts): 54 archivos
## huella de los 54 archivos de prueba (sha256sum ordenado): 459f721860a86dc557ac060b0c9360177365b48f5519168aafc06fe69b0aeb81
## cmd de verificación: node node_modules/vitest/vitest.mjs list --filesOnly --config pruebas/vitest.config.ts
exit=0
--stdout (54 líneas)--
pruebas/unitarias/programador.test.ts
pruebas/unitarias/anuncioLugares.test.ts
pruebas/unitarias/capturaGrabadora.test.ts
pruebas/unitarias/dificultad.test.ts
pruebas/unitarias/director.test.ts
pruebas/unitarias/motorSinPisos.test.ts
pruebas/unitarias/puerta.test.ts
pruebas/unitarias/respiracion.test.ts
pruebas/unitarias/telemetria.test.ts
pruebas/unitarias/dificultadPartida.test.ts
pruebas/unitarias/direccionSubtitulos.test.ts
pruebas/unitarias/documento.test.ts
pruebas/unitarias/examinable.test.ts
pruebas/unitarias/huecoEscalera.test.ts
pruebas/unitarias/paquetesDePiso.test.ts
pruebas/unitarias/rastros.test.ts
pruebas/unitarias/ruido.test.ts
pruebas/unitarias/topeComplejidad.test.ts
pruebas/unitarias/recogible.test.ts
pruebas/unitarias/aislamiento.test.ts
pruebas/unitarias/ascensor.test.ts
pruebas/unitarias/cabinaDetenida.test.ts
pruebas/unitarias/cazaUltimoPaso.test.ts
pruebas/unitarias/citofono.test.ts
pruebas/unitarias/escaleraCaminable.test.ts
pruebas/unitarias/escaleras.test.ts
pruebas/unitarias/explicacionesMuerte.test.ts
pruebas/unitarias/finDePiso.test.ts
pruebas/unitarias/guardado.test.ts
pruebas/unitarias/guionDespertar.test.ts
pruebas/unitarias/guionPiso2.test.ts
pruebas/unitarias/guionPiso3.test.ts
pruebas/unitarias/modeloEntidad.test.ts
pruebas/unitarias/motorSinContenido.test.ts
pruebas/unitarias/pozosCaminables.test.ts
pruebas/unitarias/progresoYMemoria.test.ts
pruebas/unitarias/puertaLaLlama.test.ts
pruebas/unitarias/puertaPrincipal.test.ts
pruebas/unitarias/puntoMedicion.test.ts
pruebas/unitarias/puntosSinEncierro.test.ts
pruebas/unitarias/rejaEscalera.test.ts
pruebas/unitarias/rendimiento.test.ts
pruebas/unitarias/idiomaYVoz.test.ts
pruebas/unitarias/catalogoIngles.test.ts
pruebas/unitarias/calle.test.ts
pruebas/unitarias/derrumbe.test.ts
pruebas/unitarias/creador.test.ts
pruebas/unitarias/camioneta.test.ts
pruebas/unitarias/retiradaSinSalida.test.ts
pruebas/unitarias/puertaConLlaveForzada.test.ts
pruebas/unitarias/comprobarViteParaRed.test.ts
pruebas/unitarias/lanzarVite.test.ts
pruebas/unitarias/verificarRespaldos.test.ts
pruebas/unitarias/servidorLocal.test.ts
--stderr--
```

## 00-caches-antes.log — Cachés y `dist/` antes de todo

SHA-256 del original: `1f445c1518d1ad04994806bc5a7cad778cc8a18842ed346690842eb10578e7ce` · 2985 bytes

```text
### estado de cachés · antes de todo · 2026-12-23 10:48:58 -0500
## node_modules/.vite/vitest
2026-12-23 09:29:34 6021 dd62a4bb57484b1f node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json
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
## node-compile-cache: archivos=636 bytes=2633128 más-reciente=2026-12-23 09:32:43
## dist/: archivos=15 bytes=4396346 más-reciente=2026-12-11 02:21:58
## dist/ huella del inventario (sha256sum de cada archivo, ordenado por ruta): ec859a83b854034b61785852ca32270e7d098a34800e9ec94fd078f7e6327a68
```

## 00-caches-tras-list.log — Cachés tras `vitest list` (solo cambia la hora de la cabecera)

SHA-256 del original: `54d2884653f1466f5ad3ebe23cab7422a5170660c2d0db678e8d24e01e685624` · 2988 bytes

```text
### estado de cachés · tras vitest list · 2026-12-23 10:49:40 -0500
## node_modules/.vite/vitest
2026-12-23 09:29:34 6021 dd62a4bb57484b1f node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json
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
## node-compile-cache: archivos=636 bytes=2633128 más-reciente=2026-12-23 09:32:43
## dist/: archivos=15 bytes=4396346 más-reciente=2026-12-11 02:21:58
## dist/ huella del inventario (sha256sum de cada archivo, ordenado por ruta): ec859a83b854034b61785852ca32270e7d098a34800e9ec94fd078f7e6327a68
```

## 00-dist-antes.txt — Inventario de `dist/` antes de la compilación (la compilación lo reemplaza; `dist/` está ignorado por Git)

SHA-256 del original: `a341ecd82c9327d262c0f8be682ca5fbd5cb9182192f4ca8aa447a18ee713428` · 2081 bytes

```text
2026-12-11 02:21       1375 ./assets/esm-DHPQOSMt.js
2026-12-11 02:21        331 ./assets/esm-eLCydQO2.js
2026-12-11 02:21      31570 ./assets/index-Cmb1Khv6.css
2026-12-11 02:21    1205857 ./assets/index-DWAX095c.js
2026-12-11 02:21        365 ./assets/web-C5H-zRKB.js
2026-12-11 02:21       8476 ./assets/web-CN-1bg56.js
2026-12-11 02:21        123 ./assets/web-CSFHVW8N.js
2026-12-11 02:21        844 ./assets/web-CeS08ff6.js
2026-09-28 22:19         20 ./audio/manifiesto.json
2026-12-08 00:22      26923 ./icono.svg
2026-12-11 02:21       3116 ./index.html
2026-09-27 22:58        423 ./manifest.webmanifest
2026-12-11 01:51     178876 ./modelos/camioneta.glb
2026-12-08 00:22      11407 ./privacidad.html
2026-12-08 00:22    2926640 ./splash-bg.jpg

3568702e2d0ce2b9da69163426620f31606dbcaf8435bef7e79fda4d8f024c93 *./assets/esm-DHPQOSMt.js
b5c1de2404ce11b7e82774847b3aeb53e04d9be7ecc256bf469b5a05db2147c1 *./assets/esm-eLCydQO2.js
a17e12b9ec67cebd1a266ed9feab26706b1c4debd617f4ccd021c3e141cced23 *./assets/index-Cmb1Khv6.css
be58b3bd3a50a93f9afccb599fd329790d9f2833f65669271dcb68505c02b937 *./assets/index-DWAX095c.js
9d1d0a0f10b8f64d697964f5e5662598ebaaed8fc6ffacb24c070bf380d3d875 *./assets/web-C5H-zRKB.js
8af84126b9310f3d018ffa0f76c7e68d2d23f9ce325d74588fde5edab8341933 *./assets/web-CN-1bg56.js
8e6a2177de5fc37e05b15ffcc432a1c6c65be1e99b60fe953454145aad53551d *./assets/web-CSFHVW8N.js
c0a349694b007defa7dd6ef57ba9a8971a3494c5005e410b471a9275b344159d *./assets/web-CeS08ff6.js
7495997aaa966b88224d1a58e7a029e2777ae11a944765459a3a0123f003c3d4 *./audio/manifiesto.json
62d534a9435706aa7bbe62ff36f1f3b326fcec0885fffa4cecb2aaf9bc5d081e *./icono.svg
d3f954a1c751fa9df9a9a12cd8797012228335493bc480f2a21605cdb32a13a1 *./index.html
03525b049ba260d58048dc390aeb8d24385e73a0b12275b5dee315eae8b01f42 *./manifest.webmanifest
67e69a853e814a88b2125f7820d7a5452ecd4d2b070124d54c05357b1327cf9c *./modelos/camioneta.glb
79ad0a70ed0fbd31d982e1218baba77f1cf2507ab6cd62cbb99b0d0499cedcd6 *./privacidad.html
3cb7766f718b372abb402cb3026c48479101a48fd374ad29b965a313551b73f2 *./splash-bg.jpg
```

## 01-suite.meta — La ÚNICA corrida autorizada de la suite en serie: comando, directorio, horas y código

SHA-256 del original: `285ebe4dc8dccf04befe906c50fad53f65b64c8566452032115fde56280d86a0` · 257 bytes

```text
### ÚNICA corrida autorizada (M13 §1)
### cmd: npm run test:unit -- --no-file-parallelism
### cwd=/d/JuegoDeTerror (Git Bash) · físico D:\JuegoDeTerror
### inicio=2026-12-23 10:50:02.733 -0500 fin=2026-12-23 10:51:36.830 -0500 duración_pared= s
exit=1
```

## 01-suite.out — Suite en serie: salida estándar completa

SHA-256 del original: `1fe2f26fd879096f39e2b11367e2c6e99e562cc8771e59d57bcfb0ab3283f518` · 3338 bytes

```text

> las-paredes-oyen@0.1.0 test:unit
> vitest run --config pruebas/vitest.config.ts --no-file-parallelism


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
   Start at  10:50:06
   Duration  90.07s (worker 95%, environment 5%)

    Isolate  54 workers spawned · ~581ms startup each (spawn + environment, per file)
             at least ~30.79s faster with isolate: false — reuses workers across files instead of one per file
```

## 01-suite.err — Suite en serie: salida de errores completa (los 54 fallos de recogida)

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

## 01-procesos.log — Suite en serie: muestreo de procesos `node.exe` y `cmd.exe` cada segundo (versión del guion sin registro de escuchas)

SHA-256 del original: `0d54b1ec4ad18804f6f82ffa6ceb527c571bcdb8e1a1c23fffa26c3a65925ede` · 17112 bytes

```text
# muestreo de node.exe cada 1 s · inicio 2026-12-23 10:50:01.326 -05:00
10:50:01.395 node.exe=0
10:50:01.395 NUEVO pid=14704 ppid=27628 cmd.exe :: C:\windows\system32\cmd.exe /d /s /c ""c:\Users\<usuario>\.vscode\extensions\vscjava.vscode-gradle-3.19.0\lib\gradle-server.bat" "--pipe=<tubería-de-VS-Code>" "--parentPid=27628" "--startBuildServer=true" "--languageServerPipePath=<tubería-de-VS-Code>" "--pipeName=<tubería-de-VS-Code>" "--bundleDir=c:\Users\<usuario>\.vscode\extensions\vscjava.vscode-gradle-3.19.0\server""
10:50:02.998 node.exe=0
10:50:04.295 node.exe=1
10:50:04.295 NUEVO pid=14472 ppid=29024 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node_modules\npm\bin\npm-cli.js" run test:unit -- --no-file-parallelism
10:50:04.295 NUEVO pid=544 ppid=14472 cmd.exe :: C:\windows\system32\cmd.exe /d /s /c vitest run --config pruebas/vitest.config.ts --no-file-parallelism
10:50:05.627 node.exe=2
10:50:05.627 NUEVO pid=10724 ppid=544 node.exe :: "node"   "d:\JuegoDeTerror\node_modules\.bin\\..\vitest\vitest.mjs" run --config pruebas/vitest.config.ts --no-file-parallelism
10:50:05.627 NUEVO pid=19564 ppid=10724 cmd.exe :: 
10:50:06.944 node.exe=3
10:50:06.944 NUEVO pid=3084 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:08.288 node.exe=3
10:50:09.554 node.exe=3
10:50:09.554 NUEVO pid=20148 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:10.823 node.exe=3
10:50:10.823 NUEVO pid=30624 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:12.140 node.exe=3
10:50:12.140 NUEVO pid=29968 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:13.458 node.exe=3
10:50:13.458 NUEVO pid=25128 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:14.776 node.exe=3
10:50:14.776 NUEVO pid=5436 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:16.089 node.exe=3
10:50:16.089 NUEVO pid=21532 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:17.389 node.exe=3
10:50:17.389 NUEVO pid=23956 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:18.718 node.exe=3
10:50:18.718 NUEVO pid=24440 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:20.064 node.exe=3
10:50:20.064 NUEVO pid=9944 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:21.380 node.exe=3
10:50:21.380 NUEVO pid=24992 ppid=10724 node.exe :: 
10:50:22.714 node.exe=3
10:50:22.714 NUEVO pid=11868 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:24.044 node.exe=3
10:50:24.044 NUEVO pid=28588 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:25.379 node.exe=3
10:50:25.379 NUEVO pid=7328 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:26.678 node.exe=3
10:50:26.678 NUEVO pid=14700 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:27.982 node.exe=3
10:50:27.982 NUEVO pid=7316 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:29.320 node.exe=3
10:50:29.320 NUEVO pid=32200 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:30.634 node.exe=3
10:50:30.634 NUEVO pid=22904 ppid=10724 node.exe :: 
10:50:31.961 node.exe=3
10:50:31.961 NUEVO pid=20548 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:33.268 node.exe=3
10:50:34.554 node.exe=3
10:50:35.855 node.exe=3
10:50:37.149 node.exe=3
10:50:37.149 NUEVO pid=9800 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:38.432 node.exe=3
10:50:38.432 NUEVO pid=8224 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:39.762 node.exe=3
10:50:39.762 NUEVO pid=31616 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:41.061 node.exe=3
10:50:42.365 node.exe=3
10:50:43.647 node.exe=3
10:50:44.999 node.exe=3
10:50:46.231 node.exe=3
10:50:46.231 NUEVO pid=27528 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:47.526 node.exe=3
10:50:48.815 node.exe=3
10:50:50.144 node.exe=3
10:50:51.440 node.exe=3
10:50:51.440 NUEVO pid=27228 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:52.742 node.exe=3
10:50:52.742 NUEVO pid=18112 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:54.034 node.exe=3
10:50:54.034 NUEVO pid=16736 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:55.329 node.exe=3
10:50:55.329 NUEVO pid=30296 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:50:56.625 node.exe=3
10:50:57.874 node.exe=3
10:50:59.143 node.exe=3
10:50:59.143 NUEVO pid=7440 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:00.442 node.exe=3
10:51:00.442 NUEVO pid=14760 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:01.729 node.exe=3
10:51:01.729 NUEVO pid=19380 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:03.021 node.exe=3
10:51:03.021 NUEVO pid=30180 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:04.296 node.exe=3
10:51:04.296 NUEVO pid=19772 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:05.592 node.exe=3
10:51:05.592 NUEVO pid=32396 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:06.854 node.exe=3
10:51:06.854 NUEVO pid=16500 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:08.131 node.exe=3
10:51:09.345 node.exe=3
10:51:09.345 NUEVO pid=9692 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:10.637 node.exe=3
10:51:11.891 node.exe=3
10:51:13.169 node.exe=3
10:51:14.418 node.exe=3
10:51:15.683 node.exe=3
10:51:15.683 NUEVO pid=32728 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:16.811 node.exe=3
10:51:18.109 node.exe=3
10:51:18.109 NUEVO pid=11156 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:19.401 node.exe=3
10:51:20.670 node.exe=3
10:51:20.670 NUEVO pid=19128 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:21.954 node.exe=3
10:51:21.954 NUEVO pid=32476 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:23.240 node.exe=3
10:51:23.240 NUEVO pid=31436 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:24.525 node.exe=3
10:51:24.525 NUEVO pid=15184 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:25.775 node.exe=3
10:51:25.775 NUEVO pid=2724 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:27.046 node.exe=3
10:51:28.324 node.exe=3
10:51:28.324 NUEVO pid=344 ppid=10724 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" --experimental-import-meta-resolve --require D:/JuegoDeTerror/node_modules/vitest/suppress-warnings.cjs --conditions node --conditions development d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js
10:51:29.599 node.exe=3
10:51:30.847 node.exe=3
10:51:32.109 node.exe=3
10:51:33.388 node.exe=3
10:51:34.666 node.exe=3
10:51:35.936 node.exe=3
10:51:37.246 node.exe=0
10:51:38.506 node.exe=0
# fin 2026-12-23 10:51:39.784 -05:00 · procesos distintos vistos=48
```

## 02-firmas-serie.txt — Firma de error por archivo, suite en serie (extraída de 01-suite.err)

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

## 02-firmas-rapido-0929.txt — Firma de error por archivo, `test:rapido` de B1.2 a las 09:29 (extraída de su registro 12)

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

## 03-caches-tras-suite.log — Cachés tras la suite

SHA-256 del original: `96340355f7e056953306a80fcaa45fe9fa558357140686bd9c47203d4963fb75` · 2994 bytes

```text
### estado de cachés · tras la suite en serie · 2026-12-23 10:52:13 -0500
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
## node-compile-cache: archivos=636 bytes=2633128 más-reciente=2026-12-23 09:32:43
## dist/: archivos=15 bytes=4396346 más-reciente=2026-12-11 02:21:58
## dist/ huella del inventario (sha256sum de cada archivo, ordenado por ruta): ec859a83b854034b61785852ca32270e7d098a34800e9ec94fd078f7e6327a68
```

## 04-build.meta — La ÚNICA compilación autorizada: comando, horas y código

SHA-256 del original: `45d3543e9079129a7a1909191bcefb45cfffd5871221c1cb50d08000ea2a4b02` · 247 bytes

```text
### ÚNICA compilación autorizada (M13 §2)
### cmd: npm run build · cwd=/d/JuegoDeTerror (Git Bash) · físico D:\JuegoDeTerror · VERCEL_GIT_COMMIT_SHA=<vacía>
### inicio=2026-12-23 10:54:43.169 -0500 fin=2026-12-23 10:54:52.390 -0500
exit=0
```

## 04-build.out — Compilación: salida estándar completa (los códigos de color ANSI de Vite, quitados aquí, siguen en el original)

SHA-256 del original: `a235a9089efb74eb45550930f45dab620b99cccc564edf8035cc2617f7b0a9cd` · 834 bytes

```text

> las-paredes-oyen@0.1.0 build
> tsc --noEmit && vite build

vite v8.3.1 building client environment for production...
transforming...
✓ 271 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                     3.11 kB │ gzip:   1.46 kB
dist/assets/index-Cmb1Khv6.css     31.57 kB │ gzip:   7.39 kB
dist/assets/web-Cg2veQmT.js         0.12 kB │ gzip:   0.12 kB
dist/assets/esm-BgLL-bwX.js         0.33 kB │ gzip:   0.23 kB
dist/assets/web-Lvb-2I6x.js         0.36 kB │ gzip:   0.25 kB
dist/assets/web-CVnz_rbQ.js         0.84 kB │ gzip:   0.40 kB
dist/assets/esm-BBDAKkQk.js         1.37 kB │ gzip:   0.72 kB
dist/assets/web-D87ZRE_s.js         8.47 kB │ gzip:   2.83 kB
dist/assets/index-CM4jgjV7.js   1,207.96 kB │ gzip: 348.71 kB

✓ built in 2.75s
```

## 04-build.err — Compilación: salida de errores (vacía)

SHA-256 del original: `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` · 0 bytes

```text

```

## 04-procesos-build.log — Compilación: muestreo de procesos y escuchas (solo 4 muestras: la consulta de escuchas es lenta)

SHA-256 del original: `cec3b54cf294c629016bf414c946b680b5b95bfb16c90d0323a9f918bcaa2015` · 1227 bytes

```text
# muestreo de node.exe cada 1 s · inicio 2026-12-23 10:54:41.706 -05:00
10:54:41.789 node.exe=0
10:54:41.789 NUEVO pid=14704 ppid=27628 cmd.exe :: C:\windows\system32\cmd.exe /d /s /c ""c:\Users\<usuario>\.vscode\extensions\vscjava.vscode-gradle-3.19.0\lib\gradle-server.bat" "--pipe=<tubería-de-VS-Code>" "--parentPid=27628" "--startBuildServer=true" "--languageServerPipePath=<tubería-de-VS-Code>" "--pipeName=<tubería-de-VS-Code>" "--bundleDir=c:\Users\<usuario>\.vscode\extensions\vscjava.vscode-gradle-3.19.0\server""
10:54:43.249 node.exe=0
10:54:44.557 node.exe=2
10:54:44.557 NUEVO pid=4456 ppid=4680 node.exe :: "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node.exe" "C:\Users\<usuario>\AppData\Local\Author Software\nvm\installs\v26.14.0\node_modules\npm\bin\npm-cli.js" run build
10:54:44.557 NUEVO pid=29732 ppid=4456 cmd.exe :: C:\windows\system32\cmd.exe /d /s /c tsc --noEmit && vite build
10:54:44.557 NUEVO pid=27228 ppid=29732 node.exe :: "node"   "d:\JuegoDeTerror\node_modules\.bin\\..\typescript\bin\tsc" --noEmit
10:54:54.246 node.exe=0
# fin 2026-12-23 10:54:55.553 -05:00 · procesos distintos vistos=4
```

## 05-dist-despues.txt — Inventario de `dist/` después de la compilación

SHA-256 del original: `6818525944f44a8e717c473fef19754408418efc83afd8f9eed84dfb887e4c9e` · 2081 bytes

```text
2026-12-23 10:54       1375 ./assets/esm-BBDAKkQk.js
2026-12-23 10:54        331 ./assets/esm-BgLL-bwX.js
2026-12-23 10:54    1207962 ./assets/index-CM4jgjV7.js
2026-12-23 10:54      31570 ./assets/index-Cmb1Khv6.css
2026-12-23 10:54        844 ./assets/web-CVnz_rbQ.js
2026-12-23 10:54        123 ./assets/web-Cg2veQmT.js
2026-12-23 10:54       8476 ./assets/web-D87ZRE_s.js
2026-12-23 10:54        365 ./assets/web-Lvb-2I6x.js
2026-09-28 22:19         20 ./audio/manifiesto.json
2026-12-08 00:22      26923 ./icono.svg
2026-12-23 10:54       3116 ./index.html
2026-09-27 22:58        423 ./manifest.webmanifest
2026-12-11 01:51     178876 ./modelos/camioneta.glb
2026-12-08 00:22      11407 ./privacidad.html
2026-12-08 00:22    2926640 ./splash-bg.jpg

d9fcef495a772952d62e9a3221c7302f52651796e10bb44f08f460b40b89d43d *./assets/esm-BBDAKkQk.js
c0ae6e90f650b43226c98d96ced47b25b5171335711d57bf43a0f9946be73547 *./assets/esm-BgLL-bwX.js
5d1913734ff0188b29fd175b03cedfc6b63df2135b1d9a8f110f8d6ca79a36d1 *./assets/index-CM4jgjV7.js
a17e12b9ec67cebd1a266ed9feab26706b1c4debd617f4ccd021c3e141cced23 *./assets/index-Cmb1Khv6.css
9753089d102e749dfe6a97a245ed3825095c17b2daf5fffb4a15b1ac36620ee8 *./assets/web-CVnz_rbQ.js
fe502462a215ceaed3e6b98da727647258f797c56e0237c62c234bd66bffbac0 *./assets/web-Cg2veQmT.js
bb014348a4bcd78c94cc827fc672feff52471687e46ecf1dc6d8802a3f3fc92f *./assets/web-D87ZRE_s.js
69a578ced33a08fed734bf4dc89a3db22465ecf97825073007cbabc716730cca *./assets/web-Lvb-2I6x.js
7495997aaa966b88224d1a58e7a029e2777ae11a944765459a3a0123f003c3d4 *./audio/manifiesto.json
62d534a9435706aa7bbe62ff36f1f3b326fcec0885fffa4cecb2aaf9bc5d081e *./icono.svg
768a0551c8efd00b661d191d2658023eb33f886a74aab79307c8d09fced169e1 *./index.html
03525b049ba260d58048dc390aeb8d24385e73a0b12275b5dee315eae8b01f42 *./manifest.webmanifest
67e69a853e814a88b2125f7820d7a5452ecd4d2b070124d54c05357b1327cf9c *./modelos/camioneta.glb
79ad0a70ed0fbd31d982e1218baba77f1cf2507ab6cd62cbb99b0d0499cedcd6 *./privacidad.html
3cb7766f718b372abb402cb3026c48479101a48fd374ad29b965a313551b73f2 *./splash-bg.jpg
```

## 06-caches-final.log — Cachés al final

SHA-256 del original: `e8f6e703e5ceb5c4d58d60a3999db4ed3e9f0e4ffdd1bb101775b73c6baa431c` · 2985 bytes

```text
### estado de cachés · tras el build · 2026-12-23 10:55:08 -0500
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

## 07-carpeta-nueva.log — La carpeta `Poly Haven/` que apareció durante la suite (copiada por el creador; no se tocó)

SHA-256 del original: `bb90ce2220c7349fcc740dfe818192e83d675f4d208fa8d1c111b0498bb0f095` · 1366 bytes

```text
### observación 2026-12-23 10:56:27 -0500 · carpeta sin seguimiento aparecida durante la intervención (no creada por Claude; no se abrió, movió ni borró)
a las 10:46:59: git status --porcelain → 12 entradas '??' (sin 'Poly Haven/')
ahora: 13 entradas; nueva: 'Poly Haven/'
creación=2026-12-23 10:49:50.000000000 -0500 · última modificación=2026-12-23 10:50:08.000000000 -0500 · Poly Haven
archivos=47 bytes=2700977476
fechas de modificación de los archivos (conservadas de la copia): 2026-12-22 18:11 2026-12-22 18:37 
suite en serie: npm inicio 10:50:02.733 · Vitest 'Start at 10:50:06' · fin 10:51:36.830
¿.gitignore la cubre?: no
 M CLAUDE.md
 M README.md
 M docs/04-PROTOCOLO-PLAYTESTING.md
 M docs/05-ESTADO-DEL-PROYECTO.md
 M package.json
 M pruebas/playwright.config.ts
 M pruebas/recorridos/directorNormal.spec.ts
 M src/ia/Entidad.ts
 M src/ia/Navegacion.ts
 M src/ia/estados/EstadoRetirada.ts
 M vite.config.ts
?? AGENTS.md
?? "Poly Haven/"
?? docs/auditorias/
?? docs/colaboracion/
?? estructura.txt
?? herramientas/
?? pruebas/unitarias/comprobarViteParaRed.test.ts
?? pruebas/unitarias/lanzarVite.test.ts
?? pruebas/unitarias/proyectoViteFalso.ts
?? pruebas/unitarias/puertaConLlaveForzada.test.ts
?? pruebas/unitarias/retiradaSinSalida.test.ts
?? pruebas/unitarias/servidorLocal.test.ts
?? pruebas/unitarias/verificarRespaldos.test.ts
```

## 08-consultas-letra.log — Consultas de solo lectura sobre la letra de unidad que ve npm

SHA-256 del original: `8834faae124b5060ab30aff093b745de98f7afe7bd12fcee6bb09981e1987781` · 959 bytes

```text
### consultas de solo lectura sobre la letra de unidad · 2026-12-23 10:59:58 -0500 (repetidas para registrarlas; la primera vez, 10:53, se vieron solo en la terminal)
cmd: type -a npm → npm is /c/Users/<usuario>/AppData/Local/Author Software/nvm/.nodejs/npm
cmd: npm prefix → D:\JuegoDeTerror
cmd: node -e process.cwd() → D:\JuegoDeTerror
cmd: cmd.exe /c cd → D:\JuegoDeTerror
cmd: npm run env (no hay script 'env': npm imprime el entorno de sus scripts) | líneas que nombran el proyecto, sin PATH:
!D:=D:\JuegoDeTerror
INIT_CWD=D:\JuegoDeTerror
npm_config_local_prefix=D:\JuegoDeTerror
npm_package_json=D:\JuegoDeTerror\package.json
OLDPWD=D:/JuegoDeTerror/docs/colaboracion
PWD=D:/JuegoDeTerror
PATH (solo las entradas del proyecto, tal como las muestra Git Bash, que reconvierte las rutas): /d/JuegoDeTerror/node_modules/.bin 
nota: Git Bash reconvierte las rutas de Windows al mostrarlas, así que esta salida no revela la letra que ve cmd.exe.
```

## 09-firma-y-primera-llamada.txt — Lectura estática: firma de cada archivo frente a su primera llamada de nivel superior a Vitest

SHA-256 del original: `c647b99154b3bfb6291406b40fcf638abb2b1060d6e34b71176cf14557e77e60` · 5213 bytes

```text
### correspondencia firma ↔ primera llamada de nivel superior a la API de Vitest (lectura estática de los 54 archivos, 11:01:38)
config | 14:describe('Los cuartos acolchados del Piso 2', ( | pruebas/unitarias/aislamiento.test.ts
config | 22:describe('Anuncio de lugar al entrar a un apart | pruebas/unitarias/anuncioLugares.test.ts
config | 23:describe('Los ascensores del catálogo', () =>  | pruebas/unitarias/ascensor.test.ts
config | 35:describe('El encuentro sin cuerpo (ella sobre e | pruebas/unitarias/cabinaDetenida.test.ts
config | 17:describe('Las celdas de la calle en la rejilla' | pruebas/unitarias/calle.test.ts
config | 33:describe('La camioneta', () => { | pruebas/unitarias/camioneta.test.ts
config | 21:describe('CapturaGrabadora', () => { | pruebas/unitarias/capturaGrabadora.test.ts
config | 42:describe('El catálogo inglés cubre todos los  | pruebas/unitarias/catalogoIngles.test.ts
config | 59:describe('La caza: el último paso', () => { | pruebas/unitarias/cazaUltimoPaso.test.ts
config | 69:describe('El citófono de la portería', () =>  | pruebas/unitarias/citofono.test.ts
suite | 17:afterAll(borrarProyectosFalsos); | pruebas/unitarias/comprobarViteParaRed.test.ts
config | 15:describe('Las escenas del modo creador', () =>  | pruebas/unitarias/creador.test.ts
config | 40:describe('Los tiempos del derrumbe', () => { | pruebas/unitarias/derrumbe.test.ts
config | 16:describe('Normal es el juego de gate1-congelado | pruebas/unitarias/dificultad.test.ts
runner | 12:beforeEach(() => { | pruebas/unitarias/dificultadPartida.test.ts
config | 6:describe('Hacia dónde queda un punto, para los  | pruebas/unitarias/direccionSubtitulos.test.ts
config | 14:describe('PresupuestoTension', () => { | pruebas/unitarias/director.test.ts
config | 19:describe('Documento', () => { | pruebas/unitarias/documento.test.ts
config | 29:describe('Escalera que se camina', () => { | pruebas/unitarias/escaleraCaminable.test.ts
config | 34:describe('TramoEscalera (con fundido: E viaja)' | pruebas/unitarias/escaleras.test.ts
config | 33:describe('Examinable', () => { | pruebas/unitarias/examinable.test.ts
config | 12:describe('explicarMuerte', () => { | pruebas/unitarias/explicacionesMuerte.test.ts
config | 42:describe('El fin de un piso', () => { | pruebas/unitarias/finDePiso.test.ts
runner | 16:beforeEach(() => { | pruebas/unitarias/guardado.test.ts
config | 45:describe('Partidas guardadas antes de la nota d | pruebas/unitarias/guionDespertar.test.ts
config | 51:describe('El guion del Piso 2 (P2-guion, tanda  | pruebas/unitarias/guionPiso2.test.ts
config | 104:describe('La libreta de Andrés (guion del Pis | pruebas/unitarias/guionPiso3.test.ts
config | 15:describe('Una celda de hueco en la rejilla', () | pruebas/unitarias/huecoEscalera.test.ts
suite | 13:afterEach(() => { | pruebas/unitarias/idiomaYVoz.test.ts
suite | 15:afterAll(borrarProyectosFalsos); | pruebas/unitarias/lanzarVite.test.ts
config | 8:describe('ModeloEntidad', () => { | pruebas/unitarias/modeloEntidad.test.ts
config | 80:describe('El motor no escribe a mano nombres de | pruebas/unitarias/motorSinContenido.test.ts
config | 36:describe('El motor no conoce el contenido de un | pruebas/unitarias/motorSinPisos.test.ts
config | 9:describe('El catálogo de pisos', () => { | pruebas/unitarias/paquetesDePiso.test.ts
config | 23:describe('Escaleras que se caminan del Piso 4', | pruebas/unitarias/pozosCaminables.test.ts
config | 7:describe('Programador', () => { | pruebas/unitarias/programador.test.ts
config | 19:describe('Progreso con las reglas de un piso',  | pruebas/unitarias/progresoYMemoria.test.ts
config | 37:describe.each(CASOS)('Puerta que abre hacia $ab | pruebas/unitarias/puerta.test.ts
config | 64:describe('Problema conocido: ella fuerza la pue | pruebas/unitarias/puertaConLlaveForzada.test.ts
config | 99:describe('La puerta la llama', () => { | pruebas/unitarias/puertaLaLlama.test.ts
config | 35:describe('La puerta principal y sus tres cerrad | pruebas/unitarias/puertaPrincipal.test.ts
config | 29:describe('PuntoMedicion', () => { | pruebas/unitarias/puntoMedicion.test.ts
config | 35:describe('Ningún punto de control deja a nadie | pruebas/unitarias/puntosSinEncierro.test.ts
config | 45:describe.each(PISOS.map((p) => [p.id, p] as con | pruebas/unitarias/rastros.test.ts
config | 27:describe('Recogible', () => { | pruebas/unitarias/recogible.test.ts
config | 26:describe('RejaEscalera', () => { | pruebas/unitarias/rejaEscalera.test.ts
config | 10:describe('El bucle reparte cada fotograma en pa | pruebas/unitarias/rendimiento.test.ts
config | 17:describe('Respiracion', () => { | pruebas/unitarias/respiracion.test.ts
suite | 112:afterEach(() => vi.restoreAllMocks()); | pruebas/unitarias/retiradaSinSalida.test.ts
config | 37:describe('El ruido de valor', () => { | pruebas/unitarias/ruido.test.ts
config | 57:describe('Los scripts de package.json son exact | pruebas/unitarias/servidorLocal.test.ts
runner | 8:beforeEach(() => { | pruebas/unitarias/telemetria.test.ts
suite | 9:it(`Juego.ts no pasa de ${TOPE} líneas`, () =>  | pruebas/unitarias/topeComplejidad.test.ts
suite | 18:afterAll(() => { for (const d of temporales) rm | pruebas/unitarias/verificarRespaldos.test.ts
```

## estado-caches.sh — Guion: foto de cachés y `dist/` (solo lee)

SHA-256 del original: `cd788b34c89eb033e992c53b33ec196b3d3910a72c5a40e7ec35133560b6721d` · 1127 bytes

```text
#!/usr/bin/env bash
# Uso: estado-caches.sh <etiqueta>   (solo lee; no modifica nada)
cd /d/JuegoDeTerror || exit 9
echo "### estado de cachés · $1 · $(date '+%Y-%m-%d %H:%M:%S %z')"
for d in node_modules/.vite/vitest node_modules/.vite/deps; do
  echo "## $d"
  find "$d" -type f -printf '%TY-%Tm-%Td %TH:%TM:%.2TS %10s %p\n' 2>/dev/null | sort -k4 | while read -r f1 f2 sz p; do
    echo "$f1 $f2 $sz $(sha256sum "$p" | cut -c1-16) $p"; done
done
cc="<TEMP>/node-compile-cache"
echo "## node-compile-cache: archivos=$(find "$cc" -type f | wc -l) bytes=$(find "$cc" -type f -printf '%s\n' | awk '{s+=$1}END{print s+0}') más-reciente=$(find "$cc" -type f -printf '%TY-%Tm-%Td %TH:%TM:%.2TS\n' | sort | tail -1)"
echo "## dist/: archivos=$(find dist -type f | wc -l) bytes=$(find dist -type f -printf '%s\n' | awk '{s+=$1}END{print s+0}') más-reciente=$(find dist -type f -printf '%TY-%Tm-%Td %TH:%TM:%.2TS\n' | sort | tail -1)"
echo "## dist/ huella del inventario (sha256sum de cada archivo, ordenado por ruta): $( (cd dist && find . -type f -print0 | sort -z | xargs -0 sha256sum) | sha256sum | cut -c1-64)"
```

## muestreo-procesos.ps1 — Guion: muestreo de procesos, versión final (con escuchas; la suite usó la versión anterior, sin las dos líneas de `$pids`/`Get-NetTCPConnection`)

SHA-256 del original: `2d4fe89a2b1547e9414991d0c8f61c316ba5deada6753295aa2ea7976979f4a4` · 1305 bytes

```text
param([string]$Salida, [string]$Parada)
"# muestreo de node.exe cada 1 s · inicio $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss.fff zzz')" | Out-File -FilePath $Salida -Encoding utf8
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
  $pids = @($ps | Where-Object Name -eq 'node.exe' | ForEach-Object ProcessId)
  if ($pids.Count) { $esc = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $pids -contains $_.OwningProcess }; foreach ($c in $esc) { "$t ESCUCHA pid=$($c.OwningProcess) $($c.LocalAddress):$($c.LocalPort)" | Out-File -FilePath $Salida -Append -Encoding utf8 } }
  Start-Sleep -Milliseconds 1000
}
"# fin $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss.fff zzz') · procesos distintos vistos=$($vistos.Count)" | Out-File -FilePath $Salida -Append -Encoding utf8
```
