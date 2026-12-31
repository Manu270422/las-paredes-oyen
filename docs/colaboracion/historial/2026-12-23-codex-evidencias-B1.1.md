# Evidencias de Codex para B1.1 · 2026-12-23 · R2

Registros de [CODEX-REPORT R2](../CODEX-REPORT.md). Las horas ISO con Z están en UTC. Las horas de Vitest son de Bogotá. Rutas personales sustituidas y finales convertidos a LF. Las salidas de las pruebas incluyen el primer intento y los avisos. Las muestras de procesos se limitan a los árboles observados, sus puertos y las líneas de Vite.

## 1. Estado de partida

SHA-256 de los bytes por ruta y de JSON.stringify del objeto ruta → huella, con claves ordenadas por JavaScript, rutas con / y sin espacios de formato. files usa git ls-files --cached --others --exclude-standard -z. deps separa .vite y .vite-temp de node_modules. El índice se compara por git ls-files --stage -z y las referencias por git show-ref. Git del proyecto usó -c safe.directory=D:/JuegoDeTerror. Git 2.56.1.windows.2. PowerShell, Node local del entorno y npm 11.21.3 en modo offline. script-shell devolvió null.

### pre.txt

~~~~text
2026-12-23T13:19:08.299Z D:\JuegoDeTerror v26.14.0 x64 10.0.26300 24 CPU disponibles
git branch --show-current
sprint-5
git rev-parse HEAD origin/sprint-5 origin/main
83864b60dc000f644f720ac9b0c7e645712ebf24
83864b60dc000f644f720ac9b0c7e645712ebf24
c3e6392ee5f39a961dec8a4e0d343c7db339eb8f
git status -sb -uall
## sprint-5...origin/sprint-5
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
?? docs/auditorias/2026-12-22-auditoria-integral.md
?? docs/colaboracion/CHATGPT-REVIEW.md
?? docs/colaboracion/CLAUDE-REPORT.md
?? docs/colaboracion/CODEX-REPORT.md
?? docs/colaboracion/DECISIONS.md
?? docs/colaboracion/README.md
?? docs/colaboracion/historial/2026-12-22-CHATGPT-REVIEW-R1.md
?? docs/colaboracion/historial/2026-12-22-CLAUDE-REPORT-R1.md
?? docs/colaboracion/historial/2026-12-22-CODEX-REPORT-R0.md
?? docs/colaboracion/historial/2026-12-22-claude-informe-B0-B1.md
?? docs/colaboracion/historial/2026-12-23-CHATGPT-REVIEW-R2.md
?? docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R2.md
?? docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R3.md
?? docs/colaboracion/historial/2026-12-23-claude-evidencias-B1.1.md
?? docs/colaboracion/historial/README.md
?? estructura.txt
?? herramientas/comprobarViteParaRed.mjs
?? pruebas/unitarias/comprobarViteParaRed.test.ts
?? pruebas/unitarias/puertaConLlaveForzada.test.ts
?? pruebas/unitarias/retiradaSinSalida.test.ts
?? pruebas/unitarias/servidorLocal.test.ts
git diff --cached --name-status

git diff --stat HEAD
 CLAUDE.md                                 |  4 +-
 README.md                                 | 19 +++++--
 docs/04-PROTOCOLO-PLAYTESTING.md          |  7 ++-
 docs/05-ESTADO-DEL-PROYECTO.md            | 26 +++++++++-
 package.json                              |  6 ++-
 pruebas/playwright.config.ts              |  9 ++--
 pruebas/recorridos/directorNormal.spec.ts |  6 ++-
 src/ia/Entidad.ts                         | 83 ++++++++++++++++++++++++++++---
 src/ia/Navegacion.ts                      | 71 ++++++++++++++++++++++++++
 src/ia/estados/EstadoRetirada.ts          | 31 +++++++++++-
 vite.config.ts                            | 11 +++-
 11 files changed, 247 insertions(+), 26 deletions(-)
git stash list --format=%gd %H
stash@{0} b230cdbc1415041a29630491c4748861838fcb1f
index lógico 5e07350a73a4d7e3ab07b4a945a449c3f4c1b4a6f47bb779ae8513c009f1a124 refs 34a6f1f3ce5e44370132a150fdfa61e98cc6a71d065179bdf354c82c7aff53ad
files 574 1d6278d834615407f3164e3b04402da7f124cd0233379ecff97ac62cf5a8f1c8
Juego.ts LF 700 líneas 700
vite 8.3.1
vitest 5.0.2
typescript 7.0.2
@playwright/test 1.63.0
rolldown 1.2.11
@capacitor-community/text-to-speech 8.0.2
@capacitor/app 8.1.2
@capacitor/core 8.5.3
@capacitor/filesystem 8.1.4
@capacitor/share 8.0.3
@capacitor/splash-screen 8.0.2
three 0.186.1
0d9f9b93de1e869e6c5f48c5540cd30bd7a953a3287ed707fc1c1279c014a281 AGENTS.md
5387a199cca0877611be5ab60b0cb3f941b201bfcbc16a10abd89ccd1dfd9135 CLAUDE.md
3a96c72ff2e28bd0c7fd3f214e58314b58462e25f19aa78ac620eaf1177356e3 docs/05-ESTADO-DEL-PROYECTO.md
cca3b467499cc32a92c77acc1ad6cb8c5026b5d2c03bbcc6ad2afcd14eb16c95 docs/colaboracion/CHATGPT-REVIEW.md
1c999ddd85737446181cf1fa1e12c7809cdd61edbe5c1ce2c7ed6c7b76fc422a docs/colaboracion/CLAUDE-REPORT.md
8c0179c150bc5b8f57652d93fe77cb9d00592c31788bd973a3269be5b0d7d62b docs/colaboracion/CODEX-REPORT.md
a2b6e99ba187d89adf8f28f062074e12b04e876dc27a01d8cfcebaea64724568 docs/colaboracion/DECISIONS.md
2c1f1af9d5a3ffe8dcddf2b49b5d4c40c16d5113a93260eaf6b86b7540f45fd2 docs/colaboracion/README.md
053c2a0518a8f9e5cf3f1737c15d11b42ebf5c891104576c71e4497f264cfc88 docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R2.md
097080fbdb5a1353c562625171e8cf5c8c4149348d45c4f6d6caba972de96ecd docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R3.md
21c3edb44ad24a4a19cc74905fe7a0aa5a96bd01c463ea39ed8917427a3f4839 docs/colaboracion/historial/2026-12-23-claude-evidencias-B1.1.md
0f16c4520c766a38796e6a34ca6134684d40b223e0f9d14649511872c7e565b3 herramientas/comprobarViteParaRed.mjs
d2ea48ae73a3ae49863e91eff1c465e7949f8565d61bbb38cb82ab0acf4a4227 package-lock.json
aee548aa009caf75e041dbc66aee76208dd056a115e6282784c34bb9effee6dc package.json
564ec262a9658eb98cb7aec0772fdc012de72fad2956e64dfc4e272c7b177a4e pruebas/playwright.config.ts
42795f18c55328597a5b6dbe5e5a2aac3c33684cbe2bc3a1962f3b8c35c052f1 pruebas/recorridos/ratonLibre.spec.ts
bc570ee614552f26cc0aacfdfb34fdf254bee9d3fcac5c0df6a2fbdf3291f646 pruebas/unitarias/comprobarViteParaRed.test.ts
1e951fba09a311f0a5211623859d160eea8ca1d6179731057e2c4a9f56e2fcc6 pruebas/unitarias/servidorLocal.test.ts
c446fa74384497ea032028410ea70e1509009a10b59d35837b236305b8e670ae pruebas/vitest.config.ts
58a9121e36a2217ea86bcdc75ae1db77303630b6d528e532490fb713f62f2a8c src/ia/Entidad.ts
11371c041df62d7266068c3c0d9bdbf533020ce220a816f3f000aee79fdb66b4 src/ia/Navegacion.ts
c4654fa3f0cabfafdd6a553a5d7593251adffa9d3ac8e8faf2b8c761bbf5262e src/ia/estados/EstadoRetirada.ts
d66d34a02c02904d047cc9f4c277ccdba253fec544e17189063378b6f82cc8e8 src/nucleo/Juego.ts
cb53ac340f7243ddf883eaa70c717c214672afb136324eda05987c62256b7a4e vite.config.ts
e08b8a2a97f8975d9d86a7bd41e966254eb3daf5643e65fd01e9a276046ba0f4 estructura.txt
e865893c8f57ff153c66cf80aac687f436b457922d9585495becee81c927e910 node_modules/.bin/vite.cmd
fd3af4eaf4eecb2069f3e2715d6aaa2137d084a8a95097389523f52213c08094 node_modules/vite/package.json
de5833362e640673962f16e255bf8738d4380a68601b9af26217eee4e1bac36d node_modules/vite/bin/vite.js
d3f954a1c751fa9df9a9a12cd8797012228335493bc480f2a21605cdb32a13a1 dist/index.html
cache 28 b7acdfc83e8af02bf6fc1f67880b59fe47624677f5e5c0d1a657282e92dce69f
deps 8626 ba97431f07bbe8695241154652225bd45902221899ad8d3ee72ff7dc9c62218c
~~~~

## 2. Pruebas unitarias y rápidas

Una ejecución de cada orden. En ambos casos stdout y stderr compartieron el mismo descriptor desde el arranque. El segundo proceso ejecutó el CLI de npm mediante Node.

### foco.txt

~~~~text
2026-12-23T13:19:39.366Z | D:\JuegoDeTerror | v26.14.0 | npm 11.21.3 | offline=true | NODE_OPTIONS ausente | VITEST ausente | CI ausente | NODE_ENV ausente | npm_config_script_shell ausente | PRUEBAS_NAVEGADOR ausente
node node_modules/vitest/vitest.mjs run --config pruebas/vitest.config.ts pruebas/unitarias/comprobarViteParaRed.test.ts pruebas/unitarias/servidorLocal.test.ts --reporter=verbose

 RUN  v5.0.2 D:/JuegoDeTerror

 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > es la que fijó el creador: mínimo 8.3.8 y solo las versiones aprobadas, todas >= el mínimo 3ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > compara como SemVer, número a número (no como texto) 1ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > acepta solo 8.3.8 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.3.1" (menor que la mínima) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.3.6" (menor que la mínima) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.3.7" (menor que la mínima) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "7.9.9" (menor que la mínima) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "0.0.0" (menor que la mínima) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.3.9" (no está en la lista) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.4.5" (no está en la lista) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "9.0.0" (no está en la lista) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.3.8-beta.1" (preliminar) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.3.8-0" (preliminar) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.3.9-rc.1" (preliminar) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.3.8+local" (metadatos de compilación) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "v8.3.8" (no es una versión válida) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.3" (no es una versión válida) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.3.8.1" (no es una versión válida) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "08.3.8" (no es una versión válida) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza " 8.3.8" (no es una versión válida) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "8.3.8\n" (no es una versión válida) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "latest" (no es una versión válida) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza ">=8.3.8" (no es una versión válida) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "99999999999999999999.0.0" (no es una versión válida) 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza undefined: no se pudo determinar 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza null: no se pudo determinar 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "": no se pudo determinar 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza "   ": no se pudo determinar 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza 838: no se pudo determinar 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > La política de versiones del guardián > rechaza {"version":"8.3.8"}: no se pudo determinar 0ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > Leer la Vite instalada > lee la de este proyecto (node_modules/vite) y la resolución de Node apunta al mismo archivo 1ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > Leer la Vite instalada > falla cerrado: sin node_modules/vite 4ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > Leer la Vite instalada > falla cerrado: package.json que no es JSON 7ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > Leer la Vite instalada > falla cerrado: un paquete que no se llama vite 8ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > Leer la Vite instalada > falla cerrado: sin versión 7ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > Leer la Vite instalada > falla cerrado: versión numérica 8ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > Leer la Vite instalada > falla cerrado: JSON nulo 8ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > Leer la Vite instalada > con una Vite de mentira 8.3.8 en un proyecto de mentira, la política la acepta (código 0) y lo dice sin autorizar nada 5ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > Leer la Vite instalada > con una Vite de mentira 8.3.1, código 1 y mensaje en español que remite a npm run dev 3ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > El guion de verdad, como proceso aparte (no arranca Vite) > termina con el código que dice la política para la Vite instalada (hoy 8.3.1: rechazo, código 1) 100ms
 ✓ pruebas/unitarias/comprobarViteParaRed.test.ts > El guion de verdad, como proceso aparte (no arranca Vite) > no depende del directorio desde el que se lance (busca node_modules junto a sí mismo) 67ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > --host 0.0.0.0 3ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > --host=:: 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > --host [::] 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > una IP de la red 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > localhost (puede ser IPv6; se exige 127.0.0.1 explícito) 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > --host sin valor 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > --host= vacío 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > --host sin valor seguido de otra opción 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > local y luego sin valor (Vite usa el último) 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > dos sintaxis repetidas 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > local repetido (se exige uno solo) 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > npx vite --host 1ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > npx --yes vite --host 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > npm exec vite -- --host 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > node …/vite/bin/vite.js --host 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > .bin\vite.cmd --host 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > vite preview --host 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > vite serve --host 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > encadenado tras otro comando 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > encadenado con ; 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > encadenado con || 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > con comillas 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > un nombre que termina en :lan no es oficial 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > un nombre parecido no es oficial 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > args reenviados por npm (`npm run dev -- --host`) 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > args reenviados por npm a dos niveles 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > npm run a un script inexistente 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > --config alternativo 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > -c alternativo 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > otra raíz (otra configuración) 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > variable de entorno delante 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > cross-env 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > set de cmd 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > dev:lan sin guardián 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > dev:lan con el guardián detrás 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > dev:lan con el guardián unido por ; (seguiría aunque falle) 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > dev:lan con el guardián unido por || 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > dev:lan con un host concreto 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > dev:lan que arranca preview 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > preview:lan que arranca dev 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > El analizador detecta cada forma de abrir la red (casos negativos) > y no marca lo que está bien (casos positivos) 2ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > Los scripts oficiales de package.json > ninguno abre la red, salvo dev:lan y preview:lan detrás del guardián 5ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > Los scripts oficiales de package.json > npm run dev y npm run preview van a 127.0.0.1, explícito y una sola vez 1ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > Los scripts oficiales de package.json > dev:lan y preview:lan existen, con el guardián delante unido por && 1ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > La configuración que Vite carga de verdad > solo existe vite.config.ts entre los nombres que Vite busca (un vite.config.js lo taparía) 1ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > La configuración que Vite carga de verdad > vite.config.ts y la config de Playwright solo leen las variables de entorno conocidas 1ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > La configuración que Vite carga de verdad > servidor de desarrollo y preview: 127.0.0.1 en la configuración efectiva, aunque haya variables de entorno tentadoras 210ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > La configuración que Vite carga de verdad > Playwright: levanta Vite en 127.0.0.1 desde la raíz del proyecto, y lo abre ahí 42ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > Las guías no ofrecen la red sin la condición del creador (CX-02) > README.md: cada mención de dev:lan o preview:lan lleva el aviso de D-012 1ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > Las guías no ofrecen la red sin la condición del creador (CX-02) > docs/04-PROTOCOLO-PLAYTESTING.md: cada mención de dev:lan o preview:lan lleva el aviso de D-012 1ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > Las guías no ofrecen la red sin la condición del creador (CX-02) > vite.config.ts: cada mención de dev:lan o preview:lan lleva el aviso de D-012 0ms
 ✓ pruebas/unitarias/servidorLocal.test.ts > Las guías no ofrecen la red sin la condición del creador (CX-02) > AGENTS.md: cada mención de dev:lan o preview:lan lleva el aviso de D-012 0ms

 Test Files  2 passed (2)
      Tests  93 passed (93)
   Start at  08:19:42
   Duration  1.37s (import 46%, tests 43%, transform 10%, worker 1%)

{"end":"2026-12-23T13:19:43.744Z","exit":0,"signal":null}
~~~~

### rapido.txt

~~~~text
2026-12-23T13:19:43.813Z | D:\JuegoDeTerror | v26.14.0 | npm 11.21.3 | offline=true | NODE_OPTIONS ausente | VITEST ausente | CI ausente | NODE_ENV ausente | npm_config_script_shell ausente | PRUEBAS_NAVEGADOR ausente
node <npm-cli.js> run test:rapido

> las-paredes-oyen@0.1.0 test:rapido
> npm run typecheck && npm run typecheck:tests && npm run test:unit


> las-paredes-oyen@0.1.0 typecheck
> tsc --noEmit


> las-paredes-oyen@0.1.0 typecheck:tests
> tsc -p pruebas/tsconfig.json


> las-paredes-oyen@0.1.0 test:unit
> vitest run --config pruebas/vitest.config.ts


 RUN  v5.0.2 D:/JuegoDeTerror


 Test Files  52 passed (52)
      Tests  755 passed | 1 expected fail (756)
   Start at  08:19:46
   Duration  35.42s (transform 48%, tests 28%, import 22%, worker 2%)

  Transform  transforming modules took 98.09s · 48% of tracked time, re-done on every run
             persist transforms across runs with fsModuleCache: true
             learn more: https://vitest.dev/guide/improving-performance#caching-between-reruns

{"end":"2026-12-23T13:20:22.520Z","exit":0,"signal":null}
~~~~

## 3. Servidores locales y recorrido

La consulta preliminar Get-CimInstance Win32_Process dio Acceso denegado (HRESULT 0x80041003) en el entorno aislado. Se realizó con permiso externo antes de arrancar los procesos. Node ejecutó npm-cli.js run dev, npm-cli.js run preview y node_modules/@playwright/test/cli.js test --config pruebas/playwright.config.ts ratonLibre.spec.ts --output <temporal>/salida. Sin descargas de npm. Muestras de CIM y netstat -ano con pausas de 400 ms, comprobación de puerto libre antes, búsqueda de descendientes por padre y hora de creación, lectura de todas sus escuchas TCP en ambas familias, revisión final tras 2 s. El monitor detuvo los dos Vite persistentes después de observarlos. Los bloques vacíos indican cero bytes.

### dev.out

~~~~text

> las-paredes-oyen@0.1.0 dev
> vite --host 127.0.0.1


  VITE v8.3.1  ready in 977 ms

  ➜  Local:   http://127.0.0.1:5173/
  ➜  press h + enter to show help
~~~~

### dev.err

~~~~text

~~~~

### preview.out

~~~~text

> las-paredes-oyen@0.1.0 preview
> vite preview --host 127.0.0.1

  ➜  Local:   http://127.0.0.1:4173/
  ➜  press h + enter to show help
~~~~

### preview.err

~~~~text

~~~~

### raton.out

~~~~text

Running 1 test using 1 worker

  ok 1 pruebas\recorridos\ratonLibre.spec.ts:8:1 › jugando en una prueba, el ratón del sistema queda libre (y el juego se comporta como capturado) (11.4s)

  1 passed (16.7s)
~~~~

### raton.err

~~~~text
[WebServer] (node:16744) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
[WebServer] (node:20736) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)
(node:22944) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
~~~~

### tcp.txt

~~~~text
2026-12-23T13:26:36.9690379Z dev libre antes 5173 = True, TCP IPv4 + IPv6
2026-12-23T13:26:37.0158287Z PID 27148 raiz dev
2026-12-23T13:26:37.3323297Z PID 17988 PPID 27148 conhost.exe
2026-12-23T13:26:37.3984791Z LISTEN []
2026-12-23T13:26:38.1184310Z PID 25304 PPID 27148 cmd.exe
2026-12-23T13:26:38.1207992Z PID 19540 PPID 25304 node.exe "node"   "D:\JuegoDeTerror\node_modules\.bin\\..\vite\bin\vite.js" --host 127.0.0.1
2026-12-23T13:26:38.1211266Z PID 24392 PPID 19540 cmd.exe
2026-12-23T13:26:38.1213655Z PID 10844 PPID 24392 conhost.exe
2026-12-23T13:26:38.1942931Z LISTEN []
2026-12-23T13:26:38.9659735Z LISTEN [127.0.0.1:5173 PID 19540]
2026-12-23T13:26:39.7508392Z LISTEN [127.0.0.1:5173 PID 19540]
2026-12-23T13:26:40.4883604Z LISTEN [127.0.0.1:5173 PID 19540]
2026-12-23T13:26:40.8063389Z detener Vite propio 19540
2026-12-23T13:26:43.1859563Z fin dev coincidencias 3 vivos 0 [] escuchas 0 exit -1
2026-12-23T13:26:43.2105591Z preview libre antes 4173 = True, TCP IPv4 + IPv6
2026-12-23T13:26:43.2223629Z PID 19280 raiz preview
2026-12-23T13:26:43.5218217Z PID 23376 PPID 19280 conhost.exe
2026-12-23T13:26:43.5629928Z LISTEN []
2026-12-23T13:26:44.2132975Z PID 3200 PPID 19280 cmd.exe
2026-12-23T13:26:44.2136855Z PID 21608 PPID 3200 node.exe "node"   "D:\JuegoDeTerror\node_modules\.bin\\..\vite\bin\vite.js" preview --host 127.0.0.1
2026-12-23T13:26:44.2404739Z LISTEN [127.0.0.1:4173 PID 21608]
2026-12-23T13:26:44.9924721Z LISTEN [127.0.0.1:4173 PID 21608]
2026-12-23T13:26:45.7265170Z LISTEN [127.0.0.1:4173 PID 21608]
2026-12-23T13:26:46.0223783Z detener Vite propio 21608
2026-12-23T13:26:48.1964685Z fin preview coincidencias 3 vivos 0 [] escuchas 0 exit -1
2026-12-23T13:26:48.2189077Z raton libre antes 5174 = True, TCP IPv4 + IPv6
2026-12-23T13:26:48.2284537Z PID 22952 raiz raton
2026-12-23T13:26:48.3570254Z PID 9540 PPID 22952 conhost.exe
2026-12-23T13:26:48.3811304Z LISTEN []
2026-12-23T13:26:48.9163996Z PID 12520 PPID 22952 cmd.exe
2026-12-23T13:26:48.9424400Z LISTEN []
2026-12-23T13:26:49.4842452Z PID 16744 PPID 12520 node.exe
2026-12-23T13:26:49.5089256Z LISTEN []
2026-12-23T13:26:50.0961397Z PID 29988 PPID 16744 cmd.exe
2026-12-23T13:26:50.0967540Z PID 20736 PPID 29988 node.exe "node"   "D:\JuegoDeTerror\node_modules\.bin\\..\vite\bin\vite.js" --host 127.0.0.1 --port 5174 --strictPort
2026-12-23T13:26:50.1392882Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:50.8045609Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:51.5003898Z PID 22944 PPID 22952 node.exe
2026-12-23T13:26:51.5466347Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:52.2819187Z PID 16596 PPID 22944 chrome.exe
2026-12-23T13:26:52.2826926Z PID 26576 PPID 16596 chrome.exe
2026-12-23T13:26:52.2833240Z PID 13160 PPID 16596 chrome.exe
2026-12-23T13:26:52.2839453Z PID 18616 PPID 16596 chrome.exe
2026-12-23T13:26:52.2845306Z PID 1564 PPID 16596 chrome.exe
2026-12-23T13:26:52.2851256Z PID 13084 PPID 16596 chrome.exe
2026-12-23T13:26:52.2858555Z PID 17156 PPID 16596 chrome.exe
2026-12-23T13:26:52.2865839Z PID 28176 PPID 16596 chrome.exe
2026-12-23T13:26:52.2871920Z PID 14068 PPID 16596 chrome.exe
2026-12-23T13:26:52.3584416Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:53.0417406Z PID 24156 PPID 16596 chrome.exe
2026-12-23T13:26:53.1042786Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:53.8320516Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:54.5178935Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:55.1756759Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:55.8663125Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:56.6025520Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:57.3313204Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:58.0297573Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:58.7344766Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:26:59.4404167Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:27:00.1429895Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:27:00.8463324Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:27:01.5749848Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:27:02.3001420Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:27:03.1340729Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:27:03.9253932Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:27:04.6734097Z LISTEN [127.0.0.1:5174 PID 20736]
2026-12-23T13:27:05.3560564Z PID 10132 PPID 22952 cmd.exe
2026-12-23T13:27:05.3570676Z PID 4004 PPID 10132 conhost.exe
2026-12-23T13:27:05.3582129Z PID 18496 PPID 10132 taskkill.exe
2026-12-23T13:27:05.4139843Z LISTEN []
2026-12-23T13:27:05.8277400Z exit natural 0
2026-12-23T13:27:08.1547412Z fin raton coincidencias 21 vivos 0 [] escuchas 0 exit 0
~~~~

## 4. Recetas originales extraídas de los documentos

Git Bash, en directorios nuevos bajo TEMP. B0 usa FE-DE-ERRATAS.md, idéntico al bloque fase0 de S1. S1 y post-B1.1 usan RECONSTRUCCION.md con los marcadores s1, post-b11 y crlf. Cada hash junto al nombre resume el bloque ejecutado. Al primer fallo de permisos se detuvo el proceso antes de extraer el árbol. La segunda ejecución se autorizó fuera del aislamiento. Las filas tree comparan contra la línea base de R2, posterior a la instantánea.

### recetas.txt

~~~~text
B0 == fe erratas
2026-12-23T13:20:28.821Z B0 059fe588d0e91b9689706e2c4a53ec18280140838da0fe7f761398f37cd0fdab
mkdir: cannot create directory ‘<perfil>’: Permission denied
exit=1
~~~~

### recetas2.txt

~~~~text
B0 == fe erratas
2026-12-23T13:23:15.999Z B0 059fe588d0e91b9689706e2c4a53ec18280140838da0fe7f761398f37cd0fdab
docs/05-ESTADO-DEL-PROYECTO.md: OK
src/ia/Entidad.ts: OK
src/ia/Navegacion.ts: OK
src/ia/estados/EstadoRetirada.ts: OK
docs/auditorias/2026-12-22-auditoria-integral.md: OK
pruebas/unitarias/puertaConLlaveForzada.test.ts: OK
pruebas/unitarias/retiradaSinSalida.test.ts: OK
estructura.txt: OK
RECONSTRUCCION FASE 0 CORRECTA: 7 archivos + estructura.txt aparte
exit=0
2026-12-23T13:23:17.458Z S1 963f01f639c1b729ea438f26e60f3ba749b0ba40183c111c13f091da6c7e3fff
CLAUDE.md: OK
README.md: OK
docs/04-PROTOCOLO-PLAYTESTING.md: OK
docs/05-ESTADO-DEL-PROYECTO.md: OK
package.json: OK
pruebas/playwright.config.ts: OK
src/ia/Entidad.ts: OK
src/ia/Navegacion.ts: OK
src/ia/estados/EstadoRetirada.ts: OK
vite.config.ts: OK
AGENTS.md: OK
docs/auditorias/2026-12-22-auditoria-integral.md: OK
docs/colaboracion/CHATGPT-REVIEW.md: OK
docs/colaboracion/CLAUDE-REPORT.md: OK
docs/colaboracion/CODEX-REPORT.md: OK
docs/colaboracion/DECISIONS.md: OK
docs/colaboracion/README.md: OK
docs/colaboracion/historial/2026-12-22-CHATGPT-REVIEW-R1.md: OK
docs/colaboracion/historial/2026-12-22-CLAUDE-REPORT-R1.md: OK
docs/colaboracion/historial/2026-12-22-CODEX-REPORT-R0.md: OK
docs/colaboracion/historial/2026-12-22-claude-informe-B0-B1.md: OK
docs/colaboracion/historial/README.md: OK
pruebas/unitarias/puertaConLlaveForzada.test.ts: OK
pruebas/unitarias/retiradaSinSalida.test.ts: OK
pruebas/unitarias/servidorLocal.test.ts: OK
package-lock.json: OK
estructura.txt: OK
RECONSTRUCCION S1 CORRECTA: 26 archivos + estructura.txt aparte
exit=0
2026-12-23T13:23:24.655Z post 536d20e19fbaab56a19b6cb949435249ec28ffa5d5c00f4976aa041b97c905f0
RECONSTRUCCION CORRECTA en <temporal>/post: 11 modificados, 20 nuevos, estructura.txt y package-lock.json; los 13 CRLF en LF
exit=0
tree 573 ausentes ["docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R3.md"] distintos ["docs/colaboracion/CLAUDE-REPORT.md","docs/colaboracion/DECISIONS.md","docs/colaboracion/historial/README.md","src/audio/MotorAudio.ts","src/config/Ajustes.ts","src/entrada/GestorEntrada.ts","src/entrada/Glifos.ts","src/mundo/Muebles.ts","src/render/Renderizador.ts","src/render/shaders/postproceso.frag.glsl","src/ui/GestorUI.ts","src/ui/hud/HUD.ts","src/ui/pantallas/MenuPausa.ts","src/ui/pantallas/MenuPrincipal.ts","src/ui/pantallas/PantallaAjustes.ts","src/voz/SistemaDialogo.ts"]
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
?? docs/auditorias/2026-12-22-auditoria-integral.md
?? docs/colaboracion/CHATGPT-REVIEW.md
?? docs/colaboracion/CLAUDE-REPORT.md
?? docs/colaboracion/CODEX-REPORT.md
?? docs/colaboracion/DECISIONS.md
?? docs/colaboracion/README.md
?? docs/colaboracion/historial/2026-12-22-CHATGPT-REVIEW-R1.md
?? docs/colaboracion/historial/2026-12-22-CLAUDE-REPORT-R1.md
?? docs/colaboracion/historial/2026-12-22-CODEX-REPORT-R0.md
?? docs/colaboracion/historial/2026-12-22-claude-informe-B0-B1.md
?? docs/colaboracion/historial/2026-12-23-CHATGPT-REVIEW-R2.md
?? docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R2.md
?? docs/colaboracion/historial/2026-12-23-claude-evidencias-B1.1.md
?? docs/colaboracion/historial/README.md
?? estructura.txt
?? herramientas/comprobarViteParaRed.mjs
?? pruebas/unitarias/comprobarViteParaRed.test.ts
?? pruebas/unitarias/puertaConLlaveForzada.test.ts
?? pruebas/unitarias/retiradaSinSalida.test.ts
?? pruebas/unitarias/servidorLocal.test.ts
status -suall exit=0
diff --cached --name-only exit=0
fsck --full --no-reflogs exit=0
D:/Respaldos/LasParedesOyen/2026-12-23-post-B1.1/base/repositorio.bundle is okay
The bundle contains these 6 refs:
1fb67d64e04df4c94df04a2fd8fcc5dd071fc3a6 refs/heads/main
be7e51666573ec5747aafeba8c79a520caa26c9b refs/heads/sprint-4
83864b60dc000f644f720ac9b0c7e645712ebf24 refs/heads/sprint-5
49d41f134fd594637ad0627fb29bbfada62e580d refs/tags/gate1-congelado
a59941e86666a4f503ee5b07c096b118618d4c19 refs/tags/ronda2
6ae0fec71ee053c5201f2c06cd10796ad0151ecf refs/tags/ronda3
The bundle records a complete history.
The bundle uses this hash algorithm: sha1
bundle verify D:/Respaldos/LasParedesOyen/2026-12-23-post-B1.1/base/repositorio.bundle exit=0
2026-12-23T13:23:29.028Z crlf 30efba5c5b56611ba6fa02a1704a83d47aeac2b22074da9293245cdcc5918626
Los 13 archivos CRLF quedaron como en el directorio de trabajo
exit=0
tree 573 ausentes ["docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R3.md"] distintos ["docs/colaboracion/CLAUDE-REPORT.md","docs/colaboracion/DECISIONS.md","docs/colaboracion/historial/README.md"]
 M CLAUDE.md
 M README.md
 M docs/04-PROTOCOLO-PLAYTESTING.md
 M docs/05-ESTADO-DEL-PROYECTO.md
 M package.json
 M pruebas/playwright.config.ts
 M pruebas/recorridos/directorNormal.spec.ts
 M src/audio/MotorAudio.ts
 M src/config/Ajustes.ts
 M src/entrada/GestorEntrada.ts
 M src/entrada/Glifos.ts
 M src/ia/Entidad.ts
 M src/ia/Navegacion.ts
 M src/ia/estados/EstadoRetirada.ts
 M src/mundo/Muebles.ts
 M src/render/Renderizador.ts
 M src/render/shaders/postproceso.frag.glsl
 M src/ui/GestorUI.ts
 M src/ui/hud/HUD.ts
 M src/ui/pantallas/MenuPausa.ts
 M src/ui/pantallas/MenuPrincipal.ts
 M src/ui/pantallas/PantallaAjustes.ts
 M src/voz/SistemaDialogo.ts
 M vite.config.ts
?? AGENTS.md
?? docs/auditorias/2026-12-22-auditoria-integral.md
?? docs/colaboracion/CHATGPT-REVIEW.md
?? docs/colaboracion/CLAUDE-REPORT.md
?? docs/colaboracion/CODEX-REPORT.md
?? docs/colaboracion/DECISIONS.md
?? docs/colaboracion/README.md
?? docs/colaboracion/historial/2026-12-22-CHATGPT-REVIEW-R1.md
?? docs/colaboracion/historial/2026-12-22-CLAUDE-REPORT-R1.md
?? docs/colaboracion/historial/2026-12-22-CODEX-REPORT-R0.md
?? docs/colaboracion/historial/2026-12-22-claude-informe-B0-B1.md
?? docs/colaboracion/historial/2026-12-23-CHATGPT-REVIEW-R2.md
?? docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R2.md
?? docs/colaboracion/historial/2026-12-23-claude-evidencias-B1.1.md
?? docs/colaboracion/historial/README.md
?? estructura.txt
?? herramientas/comprobarViteParaRed.mjs
?? pruebas/unitarias/comprobarViteParaRed.test.ts
?? pruebas/unitarias/puertaConLlaveForzada.test.ts
?? pruebas/unitarias/retiradaSinSalida.test.ts
?? pruebas/unitarias/servidorLocal.test.ts
status -suall exit=0
diff --cached --name-only exit=0
fsck --full --no-reflogs exit=0
D:/Respaldos/LasParedesOyen/2026-12-23-post-B1.1/base/repositorio.bundle is okay
The bundle contains these 6 refs:
1fb67d64e04df4c94df04a2fd8fcc5dd071fc3a6 refs/heads/main
be7e51666573ec5747aafeba8c79a520caa26c9b refs/heads/sprint-4
83864b60dc000f644f720ac9b0c7e645712ebf24 refs/heads/sprint-5
49d41f134fd594637ad0627fb29bbfada62e580d refs/tags/gate1-congelado
a59941e86666a4f503ee5b07c096b118618d4c19 refs/tags/ronda2
6ae0fec71ee053c5201f2c06cd10796ad0151ecf refs/tags/ronda3
The bundle records a complete history.
The bundle uses this hash algorithm: sha1
bundle verify D:/Respaldos/LasParedesOyen/2026-12-23-post-B1.1/base/repositorio.bundle exit=0
~~~~

## 5. Integridad y procedencia

Contraste de manifiestos y copias, git ls-tree -rz HEAD más las copias de cada fase y comparación de objetos de archivo con los árboles reconstruidos. Para post se admite la conversión CRLF a LF ya cotejada en ambos sentidos. El primer inventario leyó los manifiestos y Git rechazó consultar los objetos del clon temporal por la diferencia de propietario. Se indicó safe.directory únicamente en la invocación que lee ese clon. Se conserva el diagnóstico relevante sin identidades locales.

~~~~text
fatal: detected dubious ownership in repository at '<temporal>/post'
Command failed: git -c safe.directory=D:/JuegoDeTerror -C <temporal>/post rev-list --objects --all
status: 128
~~~~

### manifest2.txt

~~~~text

 D:/Respaldos/LasParedesOyen/2026-12-22-fase0 15 224043
SHA256SUMS-repositorio.txt dde4b4ec9858a6cf12940e439b70da3039dfe4ab1cf1cdd87a8b1b018fbde14d 8 únicos 8 fallos []
SHA256SUMS-respaldo.txt 99303bb3dc2469e281ebc0ccedaf5f1870dbdd2b567f19be34711a96e98a1913 10 únicos 10 fallos []
Fuera [
  'SHA256SUMS-repositorio.txt',
  'SHA256SUMS-respaldo.txt',
  'RECONSTRUCCION.md',
  'INFORME-B0-B1.md',
  'FE-DE-ERRATAS.md'
]
RECONSTRUCCION.md d98e3c1a24bd27c961c30f3e65f0dd0eb777d0b689176bb58324a1c883cddc88
INFORME-B0-B1.md fd64ef66640bd84d790d0522461211cd88ccadd47c4cebd30d46d944a3ebf2c2
FE-DE-ERRATAS.md a1c91dec9d1c119dda5b6f0770f9170de6a9be08461397854d6160934ebaf981
copias 7 distintas []

 D:/Respaldos/LasParedesOyen/2026-12-23-post-B1 36 680449
SHA256SUMS-repositorio.txt 6bf5c2d769eeea10f916d297f5c09f035966fb646fdb64a581e716b5cd45f8f4 27 únicos 27 fallos []
SHA256SUMS-respaldo.txt edfed9a1799bfc6d3d006f6356d2fa7495070ec905f9bbdd55087ab052d8f1a0 35 únicos 35 fallos []
Fuera [ 'SHA256SUMS-respaldo.txt' ]
copias 26 distintas []

 D:/Respaldos/LasParedesOyen/2026-12-23-post-B1.1 67 16316393
aparte/SHA256SUMS-estructura.txt 881c170066d24f11bb0c45ed7877014d5c34650b708ffb42871fd6b1ce01d7e1 1 únicos 1 fallos []
crlf/SHA256SUMS-lf.txt 76ee8a01e6544d4ea7fcd7717735dd24845a5ba23fca5c0edb8bfe4b7e36fa91 13 únicos 13 fallos []
crlf/SHA256SUMS-crlf.txt 1aee397408f07b9459eaac19967839cb14b28612d295d52a8c22b76f427e4e4d 13 únicos 13 fallos []
SHA256SUMS-repositorio.txt 98771d553ad97117e9bf7e7e7c13a01242b4f03c64f0fa26c0c6624b43972be1 32 únicos 32 fallos []
SHA256SUMS-contenido.txt 7c9e77607567e342a1150aa1c0fe0a96b94607b03d791b4a623d281ef06fcec8 64 únicos 64 fallos []
Fuera [
  'SHA256SUMS-contenido.txt',
  'VALIDACION.txt',
  'SHA256SUMS-respaldo.txt'
]
SHA256SUMS-respaldo.txt 4a4f9c3bcc3c91cb1ef3074474e5598d3993e98c01c4b57b2808e7c5b1c31053 66 únicos 66 fallos []
Fuera [ 'SHA256SUMS-respaldo.txt' ]
copias 32 distintas []
S1->post 567 573 faltan [] cambios tras normalizar EOL [
  'AGENTS.md',
  'CLAUDE.md',
  'docs/04-PROTOCOLO-PLAYTESTING.md',
  'docs/05-ESTADO-DEL-PROYECTO.md',
  'docs/colaboracion/CHATGPT-REVIEW.md',
  'docs/colaboracion/CLAUDE-REPORT.md',
  'docs/colaboracion/DECISIONS.md',
  'docs/colaboracion/historial/2026-12-23-CHATGPT-REVIEW-R2.md',
  'docs/colaboracion/historial/2026-12-23-claude-evidencias-B1.1.md',
  'docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R2.md',
  'docs/colaboracion/historial/README.md',
  'docs/colaboracion/README.md',
  'estructura.txt',
  'herramientas/comprobarViteParaRed.mjs',
  'package.json',
  'pruebas/recorridos/directorNormal.spec.ts',
  'pruebas/unitarias/comprobarViteParaRed.test.ts',
  'pruebas/unitarias/servidorLocal.test.ts',
  'README.md',
  'vite.config.ts'
]
R3 archivada == post true huellas R3 19 ausentes del árbol []
Objetos Git 2544 sin árboles 1533 total examinado con ficheros de respaldos 1650 candidatos []
stash y origin/main en clon [ false, true ]
~~~~

### tree.txt

~~~~text
B0 555 HEAD 552 previstos 555 faltan [] sobran [] diferencias []
S1 567 HEAD 552 previstos 567 faltan [] sobran [] diferencias []
post 573 HEAD 552 previstos 573 faltan [] sobran [] diferencias []
node_modules/vite lock 8.3.1 instalado 8.3.1
node_modules/vitest lock 5.0.2 instalado 5.0.2
node_modules/rolldown lock 1.2.11 instalado 1.2.11
node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json 279e41dec847b8ac6fe8403656f74d06080ad8dee40327c770ba23355a541f7d 75f6f55d14913510924646bdf3b72b37c4e0b6a89b23be3532317061e3ac658f
EOL CRLF 13
gate1-congelado vite.config.ts [
  '    // Con host: true puedo abrir el juego desde mi celular en la misma red Wi-Fi.',
  '    host: true,'
]
R3 tablas
herramientas/comprobarViteParaRed.mjs herramientas/comprobarViteParaRed.mjs
pruebas/unitarias/comprobarViteParaRed.test.ts pruebas/unitarias/comprobarViteParaRed.test.ts
docs/colaboracion/historial/2026-12-23-claude-evidencias-B1.1.md docs/colaboracion/historial/2026-12-23-claude-evidencias-B1.1.md
docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R2.md docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R2.md
docs/colaboracion/historial/2026-12-23-CHATGPT-REVIEW-R2.md docs/colaboracion/historial/2026-12-23-CHATGPT-REVIEW-R2.md
package.json package.json
pruebas/unitarias/servidorLocal.test.ts pruebas/unitarias/servidorLocal.test.ts
README.md README.md
docs/04-PROTOCOLO-PLAYTESTING.md docs/04-PROTOCOLO-PLAYTESTING.md
vite.config.ts vite.config.ts
pruebas/recorridos/directorNormal.spec.ts pruebas/recorridos/directorNormal.spec.ts
CLAUDE.md CLAUDE.md
AGENTS.md AGENTS.md
docs/colaboracion/README.md docs/colaboracion/README.md
docs/colaboracion/DECISIONS.md solo instantánea
docs/05-ESTADO-DEL-PROYECTO.md docs/05-ESTADO-DEL-PROYECTO.md
docs/colaboracion/historial/README.md solo instantánea
~~~~

## 6. Comprobaciones sin servidor

El primer recorte auxiliar acababa en 194 y omitía la llave final. Se corrigió únicamente el intervalo de lectura del auxiliar temporal. Diagnóstico de esa preparación y aviso del segundo intento

~~~~text
:163
  }
  return problemas;

SyntaxError [ERR_INVALID_TYPESCRIPT_SYNTAX]: Expected '}', got '<eof>'
(node:20264) ExperimentalWarning: stripTypeScriptTypes is an experimental feature and might change at any time
(Use `node --trace-warnings ...` to show where the warning was created)
~~~~

Se quitaron los tipos de los fragmentos indicados y se evaluaron las funciones puras. Cada fila JSON contiene una cadena ficticia, el resultado de revisarScripts sobre los scripts reales más una entrada otro con esa cadena y la cantidad de invocaciones detectadas en ella. Las cadenas permanecieron como texto. Solo se ejecutó el comprobador de versión, aislado, con o sin su marca interna, sin encadenar Vite. Los pares de huellas de S1 comparan cada original con la revisión conservada. Los tres pares de listas finales muestran líneas que salen y entran respecto de S1.

### parse2.txt

~~~~text
Analizador extraído L21-24 + 36-195. Solo datos, nada se envía al shell.
["vite --host 0.0.0.0",["otro: --host [\"0.0.0.0\"] en \"vite --host 0.0.0.0\": fuera de dev:lan y preview:lan solo vale un único --host 127.0.0.1"],1]
["npm run dev -- --host",["otro: --host [\"127.0.0.1\",\"\"] en \"vite --host 127.0.0.1 --host\": fuera de dev:lan y preview:lan solo vale un único --host 127.0.0.1"],1]
["vite.cmd --host",[],0]
["VITE --host",[],0]
["call vite --host",[],0]
["cmd /d /c vite --host",[],0]
["npx.cmd vite --host",[],0]
["npm.cmd run dev -- --host",[],0]
["node.exe node_modules/vite/bin/vite.js --host",[],0]
["echo x && vite.cmd --host",[],0]
["cd otra && vite",[],1]
["SET HOST=x&& vite",[],1]
["vite --mode alterno",[],1]
["npx vite@otra --host 127.0.0.1",[],1]
["vite --host 127.0.0.1 --port 5174 --port 5175",[],1]
["vite --host 127.0.0.1 -- --host",["otro: --host [\"127.0.0.1\",\"\"] en \"vite --host 127.0.0.1 -- --host\": fuera de dev:lan y preview:lan solo vale un único --host 127.0.0.1"],1]
["echo hola; vite --host",["otro: --host [\"\"] en \"vite --host\": fuera de dev:lan y preview:lan solo vale un único --host 127.0.0.1"],1]
["set COLOR=1&& vite --host 127.0.0.1",["otro: define variables de entorno al arrancar (COLOR=1)"],2]
resuelto D:\JuegoDeTerror\node_modules\vite\package.json bin { vite: 'bin/vite.js' }
CLI normal {"code":1,"out":"","err":"[comprobarViteParaRed] No abro el servidor a la red: Vite 8.3.1 es menor que la mínima de la política (8.3.8): tiene avisos de seguridad conocidos para un servidor abierto a la red.\nUsa \"npm run dev\" o \"npm run preview\", que escuchan solo en este equipo (127.0.0.1). Decisiones del creador D-012 y D-020.\n"}
CLI en proceso aislado con marca de biblioteca y sin servidor {"code":0,"out":"","err":""}
"8.3.1" false
"8.3.7" false
"8.3.8" true
"8.3.8-rc.2" false
"8.3.8+local" false
"8.3.9" false
"8.3.10" false
"9.0.0" false
"08.3.8" false
"8.3.8\n" false
null false
comparador rc.2 vs final 0
S1 CLAUDE-REPORT 053c2a0518a8f9e5cf3f1737c15d11b42ebf5c891104576c71e4497f264cfc88 053c2a0518a8f9e5cf3f1737c15d11b42ebf5c891104576c71e4497f264cfc88
S1 CHATGPT-REVIEW 3b5b569895d85c93ea2bf8059e55e903e22cc0914348409d1ddf6dadbc38525b 3b5b569895d85c93ea2bf8059e55e903e22cc0914348409d1ddf6dadbc38525b
S1 CODEX-REPORT 8c0179c150bc5b8f57652d93fe77cb9d00592c31788bd973a3269be5b0d7d62b 8c0179c150bc5b8f57652d93fe77cb9d00592c31788bd973a3269be5b0d7d62b
package.json [
  '    "dev:lan": "vite --host",',
  '    "preview:lan": "vite preview --host",'
] [
  '    "dev:lan": "node herramientas/comprobarViteParaRed.mjs && vite --host",',
  '    "preview:lan": "node herramientas/comprobarViteParaRed.mjs && vite preview --host",'
]
pruebas/recorridos/directorNormal.spec.ts [
  '//      importe el vite.config de la etiqueta y le ponga su propio cacheDir (para no pisar la caché del proyecto)',
  '//   3. GRABAR_DIRECTOR_DESDE=http://localhost:5175 npx playwright test --config pruebas/playwright.config.ts directorNormal'
] [
  '//      importe el vite.config de la etiqueta y le ponga su propio cacheDir (para no pisar la caché del proyecto).',
  '//      Arrancarlo SIEMPRE con `--host 127.0.0.1`: el vite.config de la etiqueta dice `host: true` (toda la red) y la',
  '//      Vite instalada puede ser vulnerable (hallazgo CL-05; decisión del creador D-012)',
  '//   3. GRABAR_DIRECTOR_DESDE=http://127.0.0.1:5175 npx playwright test --config pruebas/playwright.config.ts directorNormal'
]
vite.config.ts [
  '    // a la red. Abrirlo a la red Wi-Fi (para el celular) es a propósito: `npm run dev:lan`.',
  '  // `vite preview` (la versión final): igual, solo este equipo; a la red, `npm run preview:lan`.'
] [
  '    // a la red. Abrirlo a la red Wi-Fi (para el celular) es a propósito, `npm run dev:lan`, y hoy NO está disponible',
  '    // (decisión del creador D-012): no se abre a la red con una Vite vulnerable instalada. El script pasa antes por un',
  '    // guardián (herramientas/comprobarViteParaRed.mjs; mínimo 8.3.8, D-020), y pasarlo no autoriza a usar la red.',
  '  // `vite preview` (la versión final): igual, solo este equipo; a la red, `npm run preview:lan`, con el mismo guardián',
  '  // y la misma condición (D-012: no disponible mientras haya una Vite vulnerable instalada).'
]
~~~~

## 7. Estado después de las pruebas y antes de escribir la entrega

### postTest.txt

~~~~text
2026-12-23T13:28:31.391Z D:\JuegoDeTerror v26.14.0 x64 10.0.26300 24 CPU disponibles
git branch --show-current
sprint-5
git rev-parse HEAD origin/sprint-5 origin/main
83864b60dc000f644f720ac9b0c7e645712ebf24
83864b60dc000f644f720ac9b0c7e645712ebf24
c3e6392ee5f39a961dec8a4e0d343c7db339eb8f
git status -sb -uall
## sprint-5...origin/sprint-5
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
?? docs/auditorias/2026-12-22-auditoria-integral.md
?? docs/colaboracion/CHATGPT-REVIEW.md
?? docs/colaboracion/CLAUDE-REPORT.md
?? docs/colaboracion/CODEX-REPORT.md
?? docs/colaboracion/DECISIONS.md
?? docs/colaboracion/README.md
?? docs/colaboracion/historial/2026-12-22-CHATGPT-REVIEW-R1.md
?? docs/colaboracion/historial/2026-12-22-CLAUDE-REPORT-R1.md
?? docs/colaboracion/historial/2026-12-22-CODEX-REPORT-R0.md
?? docs/colaboracion/historial/2026-12-22-claude-informe-B0-B1.md
?? docs/colaboracion/historial/2026-12-23-CHATGPT-REVIEW-R2.md
?? docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R2.md
?? docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R3.md
?? docs/colaboracion/historial/2026-12-23-claude-evidencias-B1.1.md
?? docs/colaboracion/historial/README.md
?? estructura.txt
?? herramientas/comprobarViteParaRed.mjs
?? pruebas/unitarias/comprobarViteParaRed.test.ts
?? pruebas/unitarias/puertaConLlaveForzada.test.ts
?? pruebas/unitarias/retiradaSinSalida.test.ts
?? pruebas/unitarias/servidorLocal.test.ts
git diff --cached --name-status

git diff --stat HEAD
 CLAUDE.md                                 |  4 +-
 README.md                                 | 19 +++++--
 docs/04-PROTOCOLO-PLAYTESTING.md          |  7 ++-
 docs/05-ESTADO-DEL-PROYECTO.md            | 26 +++++++++-
 package.json                              |  6 ++-
 pruebas/playwright.config.ts              |  9 ++--
 pruebas/recorridos/directorNormal.spec.ts |  6 ++-
 src/ia/Entidad.ts                         | 83 ++++++++++++++++++++++++++++---
 src/ia/Navegacion.ts                      | 71 ++++++++++++++++++++++++++
 src/ia/estados/EstadoRetirada.ts          | 31 +++++++++++-
 vite.config.ts                            | 11 +++-
 11 files changed, 247 insertions(+), 26 deletions(-)
git stash list --format=%gd %H
stash@{0} b230cdbc1415041a29630491c4748861838fcb1f
index lógico 5e07350a73a4d7e3ab07b4a945a449c3f4c1b4a6f47bb779ae8513c009f1a124 refs 34a6f1f3ce5e44370132a150fdfa61e98cc6a71d065179bdf354c82c7aff53ad
files 574 1d6278d834615407f3164e3b04402da7f124cd0233379ecff97ac62cf5a8f1c8
Δ []
Juego.ts LF 700 líneas 700
vite 8.3.1
vitest 5.0.2
typescript 7.0.2
@playwright/test 1.63.0
rolldown 1.2.11
@capacitor-community/text-to-speech 8.0.2
@capacitor/app 8.1.2
@capacitor/core 8.5.3
@capacitor/filesystem 8.1.4
@capacitor/share 8.0.3
@capacitor/splash-screen 8.0.2
three 0.186.1
0d9f9b93de1e869e6c5f48c5540cd30bd7a953a3287ed707fc1c1279c014a281 AGENTS.md
5387a199cca0877611be5ab60b0cb3f941b201bfcbc16a10abd89ccd1dfd9135 CLAUDE.md
3a96c72ff2e28bd0c7fd3f214e58314b58462e25f19aa78ac620eaf1177356e3 docs/05-ESTADO-DEL-PROYECTO.md
cca3b467499cc32a92c77acc1ad6cb8c5026b5d2c03bbcc6ad2afcd14eb16c95 docs/colaboracion/CHATGPT-REVIEW.md
1c999ddd85737446181cf1fa1e12c7809cdd61edbe5c1ce2c7ed6c7b76fc422a docs/colaboracion/CLAUDE-REPORT.md
8c0179c150bc5b8f57652d93fe77cb9d00592c31788bd973a3269be5b0d7d62b docs/colaboracion/CODEX-REPORT.md
a2b6e99ba187d89adf8f28f062074e12b04e876dc27a01d8cfcebaea64724568 docs/colaboracion/DECISIONS.md
2c1f1af9d5a3ffe8dcddf2b49b5d4c40c16d5113a93260eaf6b86b7540f45fd2 docs/colaboracion/README.md
053c2a0518a8f9e5cf3f1737c15d11b42ebf5c891104576c71e4497f264cfc88 docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R2.md
097080fbdb5a1353c562625171e8cf5c8c4149348d45c4f6d6caba972de96ecd docs/colaboracion/historial/2026-12-23-CLAUDE-REPORT-R3.md
21c3edb44ad24a4a19cc74905fe7a0aa5a96bd01c463ea39ed8917427a3f4839 docs/colaboracion/historial/2026-12-23-claude-evidencias-B1.1.md
0f16c4520c766a38796e6a34ca6134684d40b223e0f9d14649511872c7e565b3 herramientas/comprobarViteParaRed.mjs
d2ea48ae73a3ae49863e91eff1c465e7949f8565d61bbb38cb82ab0acf4a4227 package-lock.json
aee548aa009caf75e041dbc66aee76208dd056a115e6282784c34bb9effee6dc package.json
564ec262a9658eb98cb7aec0772fdc012de72fad2956e64dfc4e272c7b177a4e pruebas/playwright.config.ts
42795f18c55328597a5b6dbe5e5a2aac3c33684cbe2bc3a1962f3b8c35c052f1 pruebas/recorridos/ratonLibre.spec.ts
bc570ee614552f26cc0aacfdfb34fdf254bee9d3fcac5c0df6a2fbdf3291f646 pruebas/unitarias/comprobarViteParaRed.test.ts
1e951fba09a311f0a5211623859d160eea8ca1d6179731057e2c4a9f56e2fcc6 pruebas/unitarias/servidorLocal.test.ts
c446fa74384497ea032028410ea70e1509009a10b59d35837b236305b8e670ae pruebas/vitest.config.ts
58a9121e36a2217ea86bcdc75ae1db77303630b6d528e532490fb713f62f2a8c src/ia/Entidad.ts
11371c041df62d7266068c3c0d9bdbf533020ce220a816f3f000aee79fdb66b4 src/ia/Navegacion.ts
c4654fa3f0cabfafdd6a553a5d7593251adffa9d3ac8e8faf2b8c761bbf5262e src/ia/estados/EstadoRetirada.ts
d66d34a02c02904d047cc9f4c277ccdba253fec544e17189063378b6f82cc8e8 src/nucleo/Juego.ts
cb53ac340f7243ddf883eaa70c717c214672afb136324eda05987c62256b7a4e vite.config.ts
e08b8a2a97f8975d9d86a7bd41e966254eb3daf5643e65fd01e9a276046ba0f4 estructura.txt
e865893c8f57ff153c66cf80aac687f436b457922d9585495becee81c927e910 node_modules/.bin/vite.cmd
fd3af4eaf4eecb2069f3e2715d6aaa2137d084a8a95097389523f52213c08094 node_modules/vite/package.json
de5833362e640673962f16e255bf8738d4380a68601b9af26217eee4e1bac36d node_modules/vite/bin/vite.js
d3f954a1c751fa9df9a9a12cd8797012228335493bc480f2a21605cdb32a13a1 dist/index.html
cache 28 65c379ceef2150df0d34b3204ce98e1d7956537e014d7c2a3cf5ba48f0a72f04
Δ ["node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json"]
deps 8626 ba97431f07bbe8695241154652225bd45902221899ad8d3ee72ff7dc9c62218c
Δ []
~~~~
