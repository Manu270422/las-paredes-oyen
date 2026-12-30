# Evidencias de B1.1 — Claude Code, 2026-12-23

Registros reales de la intervención B1.1 (autorizada por el creador en M10; decisiones D-019 a D-024 en
[../DECISIONS.md](../DECISIONS.md)), copiados de la carpeta temporal de la sesión para que Codex los pueda revisar.
El informe que los resume es [../CLAUDE-REPORT.md](../CLAUDE-REPORT.md) R3.

**Qué se tapó (el repositorio es público):** las 5 direcciones de red del equipo (4 IPv6 globales y 1 IPv4 privada)
van como `<IPv6-global-n>` y `<IPv4-privada>`, y la ruta de la carpeta temporal como `<carpeta-temporal>`. No se
cambió nada más: ni resultados, ni tiempos, ni PID. La dirección `192.168.1.10` que aparece en el incidente 2 es el
ejemplo que traía el README, no una dirección del equipo.

**Lo que no está aquí:** la salida completa del primer intento fallido de cada incidente de Vitest (del 1 solo se
conservaron las últimas 25 líneas de la terminal; del 2, solo la firma del error). Los guiones `crear-s1.sh` y
`validar-recetas.sh` están íntegros dentro de `VALIDACION.txt` en S1 (fuera del repositorio).

## 1. Respaldo S1 y validación de las recetas (CX-01)

Ubicación: `D:\Respaldos\LasParedesOyen\2026-12-23-post-B1\` (memoria USB FAT32, el mismo dispositivo que el
repositorio). Contenido: `cambios-versionados.patch` (`git diff --binary HEAD`, 10 archivos), `lista-modificados.txt`,
`lista-nuevos.txt` (15), `lista-sin-cambios.txt` (`package-lock.json`), `archivos/{modificados,nuevos,sin-cambios}/`,
`aparte/estructura.txt`, `estado.txt`, `SHA256SUMS-repositorio.txt` (27), `RECONSTRUCCION.md`, `VALIDACION.txt` y
`SHA256SUMS-respaldo.txt` (35 archivos: todos menos él mismo). SHA-256 de `SHA256SUMS-respaldo.txt`:
`edfed9a1799bfc6d3d006f6356d2fa7495070ec905f9bbdd55087ab052d8f1a0`.

En `D:\Respaldos\LasParedesOyen\2026-12-22-fase0\` se agregó `FE-DE-ERRATAS.md`; sus 10 archivos originales se
comprobaron intactos antes y después (`RECONSTRUCCION.md` sigue en `d98e3c1a…cddc88`).

Salida de `validar-recetas.sh` (los bloques se extrajeron del propio documento y se ejecutaron en carpetas nuevas
fuera del repositorio):

```text
== Validación de recetas, 2026-12-23 01:03:55 -05:00 ==

-- 1. Extracción literal de los bloques --
  18 receta-s1-010354.sh
  18 receta-fase0-010354.sh
  18 receta-fase0-erratas-010354.sh
  54 total
963f01f639c1b729ea438f26e60f3ba749b0ba40183c111c13f091da6c7e3fff *receta-s1-010354.sh
059fe588d0e91b9689706e2c4a53ec18280140838da0fe7f761398f37cd0fdab *receta-fase0-010354.sh
059fe588d0e91b9689706e2c4a53ec18280140838da0fe7f761398f37cd0fdab *receta-fase0-erratas-010354.sh
Bloque Fase 0: idéntico en RECONSTRUCCION.md de S1 y en FE-DE-ERRATAS.md

-- 2. Receta S1 en carpeta nueva --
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
código de salida: 0

-- 3. Receta de la Fase 0 (corregida, extraída de FE-DE-ERRATAS.md) en carpeta nueva --
docs/05-ESTADO-DEL-PROYECTO.md: OK
src/ia/Entidad.ts: OK
src/ia/Navegacion.ts: OK
src/ia/estados/EstadoRetirada.ts: OK
docs/auditorias/2026-12-22-auditoria-integral.md: OK
pruebas/unitarias/puertaConLlaveForzada.test.ts: OK
pruebas/unitarias/retiradaSinSalida.test.ts: OK
estructura.txt: OK
RECONSTRUCCION FASE 0 CORRECTA: 7 archivos + estructura.txt aparte
código de salida: 0

-- 4. La receta destino debe negarse a escribir en una carpeta existente --
código de salida: 1 · ERROR: la carpeta destino ya existe: <carpeta-temporal>/val-s1-010354

-- 5. Árbol S1 reconstruido frente al directorio de trabajo --
archivos reconstruidos: 567 · esperados (versionados + nuevos no ignorados, sin estructura.txt): 567
Mismo conjunto de archivos
idénticos byte a byte: 554 · solo finales de línea (de la lista CL-01): 13 · distintos: 0
CR en los 10 archivos del parche reconstruidos: 0

-- 6. Árbol Fase 0 frente a S1 reconstruido (debe diferir solo en lo posterior a B0) --
Files F0/CLAUDE.md and S1/CLAUDE.md differ
Files F0/README.md and S1/README.md differ
Files F0/docs/04-PROTOCOLO-PLAYTESTING.md and S1/docs/04-PROTOCOLO-PLAYTESTING.md differ
Files F0/docs/05-ESTADO-DEL-PROYECTO.md and S1/docs/05-ESTADO-DEL-PROYECTO.md differ
Files F0/docs/auditorias/2026-12-22-auditoria-integral.md and S1/docs/auditorias/2026-12-22-auditoria-integral.md differ
Files F0/package.json and S1/package.json differ
Files F0/pruebas/playwright.config.ts and S1/pruebas/playwright.config.ts differ
Files F0/vite.config.ts and S1/vite.config.ts differ
Only in S1/docs: colaboracion
Only in S1/pruebas/unitarias: servidorLocal.test.ts
Only in S1: AGENTS.md
CR en los 4 archivos del parche de la Fase 0: 0

-- 7. Evidencia de CX-01: la receta original de la Fase 0, ejecutada tal cual (solo se rellena R) --
código de salida: 1
cp: cannot create regular file 'docs/auditorias/': Not a directory

-- 8. El repositorio no cambió --
git status --porcelain=v2 -uall: idéntico antes y después
Los 27 archivos de S1 siguen iguales en el repositorio
```

## 2. Escuchas reales del servidor (CX-03, parte dinámica)

Solo arranques locales: `npm run dev`, `npm run preview` y el `webServer` de Playwright con el recorrido corto
`ratonLibre`. `dev:lan` y `preview:lan` no se ejecutaron. El guion detiene solo los procesos que él arrancó
(`taskkill /T` sobre su propio PID raíz).

Una primera versión del guion se detuvo con un error de PowerShell (sobrecarga ambigua de `TcpClient`) después de
arrancar `npm run dev`: quedó en marcha un Vite en `127.0.0.1:5173` (PID 4572, de mi árbol, raíz 31508), que detuve
con `taskkill /T` sobre ese árbol; luego, 0 escuchas y 0 procesos de Vite. La versión de abajo corrige la llamada y
cierra siempre en un `finally`.

Guion:

```powershell
# Observación de escuchas reales (CX-03, parte dinámica; B1.1). Solo arranques LOCALES: npm run dev, npm run preview y
# el webServer de Playwright (recorrido corto ratonLibre). Nunca dev:lan ni preview:lan. Detiene solo sus propios PID.
$ErrorActionPreference = 'Stop'
$S = '<carpeta-temporal>'
$REPO = 'D:\JuegoDeTerror'
$PUERTOS = 5173, 5174, 5175, 4173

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
  $t0 = Get-Date; $mias = @()
  while (((Get-Date) - $t0).TotalSeconds -lt $espera) {
    $arbol = Arbol $proc.Id
    $mias = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { ($arbol.ProcessId) -contains $_.OwningProcess })
    if ($mias | Where-Object LocalPort -eq $puerto) { break }
    Start-Sleep -Milliseconds 500
  }
  "listo en $([math]::Round(((Get-Date) - $t0).TotalSeconds,1)) s"
  "árbol de procesos: " + (($arbol | ForEach-Object { "$($_.ProcessId):$($_.Name)" }) -join ' → ')
  "escuchas TCP de ese árbol (todas, IPv4 e IPv6):"
  $mias | ForEach-Object { "  $($_.LocalAddress):$($_.LocalPort)  PID $($_.OwningProcess)" }
  $otras = @(EscuchasEn $PUERTOS | Where-Object { -not (($arbol.ProcessId) -contains $_.OwningProcess) })
  "escuchas de OTROS procesos en $($PUERTOS -join '/'): $($otras.Count)"
  $comodin = @($mias | Where-Object { $_.LocalAddress -in '0.0.0.0', '::' })
  $noLocal = @($mias | Where-Object { $_.LocalAddress -ne '127.0.0.1' })
  "en 0.0.0.0 o :: : $($comodin.Count) · en otra dirección que 127.0.0.1: $($noLocal.Count)"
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

"== Escuchas reales, $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz') =="
"Vite instalada: $(node -p "require('D:/JuegoDeTerror/node_modules/vite/package.json').version")"
"IPs de red de este equipo (para intentar conectar desde fuera de 127.0.0.1): $((IPsDeRed) -join ', ')"
"antes: escuchas en $($PUERTOS -join '/'): $((EscuchasEn $PUERTOS).Count)"

foreach ($caso in @(@{ n = 'npm run dev'; a = 'run dev'; p = 5173 }, @{ n = 'npm run preview'; a = 'run preview'; p = 4173 })) {
  $proc = Start-Process -FilePath 'cmd.exe' -ArgumentList "/c npm $($caso.a) > `"$S\salida-$($caso.p).txt`" 2>&1" -WorkingDirectory $REPO -PassThru -WindowStyle Hidden
  $res = @()
  try {
    $res = Observar $caso.n $proc $caso.p 60
    $res | Where-Object { $_ -is [string] }
  } finally {
    Detener $caso.n (Arbol $proc.Id) $proc.Id
  }
  "salida del servidor: " + ((Get-Content "$S\salida-$($caso.p).txt" -ErrorAction SilentlyContinue | Where-Object { $_ -match 'Local|Network|http' }) -join ' | ')
}

"--- Playwright: recorrido corto ratonLibre (su webServer levanta Vite en 5174) ---"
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

Salida:

```text
== Escuchas reales, 2026-12-23 01:32:40 -05:00 ==
Vite instalada: 8.3.1
IPs de red de este equipo (para intentar conectar desde fuera de 127.0.0.1): <IPv6-global-1>, <IPv6-global-2>, <IPv6-global-3>, <IPv6-global-4>, <IPv4-privada>
antes: escuchas en 5173/5174/5175/4173: 0
--- npm run dev (PID raíz 21168) ---
listo en 2.1 s
árbol de procesos: 21168:cmd.exe → 8148:conhost.exe → 25824:npm.exe → 25432:node.exe → 38372:cmd.exe → 4756:node.exe
escuchas TCP de ese árbol (todas, IPv4 e IPv6):
  127.0.0.1:5173  PID 4756
escuchas de OTROS procesos en 5173/5174/5175/4173: 0
en 0.0.0.0 o :: : 0 · en otra dirección que 127.0.0.1: 0
HTTP 127.0.0.1:5173 → 200
conexión a [::1]:5173 → no conecta
conexión a la IP de red <IPv6-global-1>:5173 → no conecta
conexión a la IP de red <IPv6-global-2>:5173 → no conecta
conexión a la IP de red <IPv6-global-3>:5173 → no conecta
conexión a la IP de red <IPv6-global-4>:5173 → no conecta
conexión a la IP de red <IPv4-privada>:5173 → no conecta
detenido npm run dev (taskkill /T del PID 21168): procesos del árbol vivos: 0; escuchas en 5173/5174/5175/4173: 0
salida del servidor:   ➜  Local:   http://127.0.0.1:5173/
--- npm run preview (PID raíz 24172) ---
listo en 1.9 s
árbol de procesos: 24172:cmd.exe → 23496:conhost.exe → 23296:npm.exe → 17412:node.exe → 14156:cmd.exe → 37160:node.exe
escuchas TCP de ese árbol (todas, IPv4 e IPv6):
  127.0.0.1:4173  PID 37160
escuchas de OTROS procesos en 5173/5174/5175/4173: 0
en 0.0.0.0 o :: : 0 · en otra dirección que 127.0.0.1: 0
HTTP 127.0.0.1:4173 → 200
conexión a [::1]:4173 → no conecta
conexión a la IP de red <IPv6-global-1>:4173 → no conecta
conexión a la IP de red <IPv6-global-2>:4173 → no conecta
conexión a la IP de red <IPv6-global-3>:4173 → no conecta
conexión a la IP de red <IPv6-global-4>:4173 → no conecta
conexión a la IP de red <IPv4-privada>:4173 → no conecta
detenido npm run preview (taskkill /T del PID 24172): procesos del árbol vivos: 0; escuchas en 5173/5174/5175/4173: 0
salida del servidor:   ➜  Local:   http://127.0.0.1:4173/
--- Playwright: recorrido corto ratonLibre (su webServer levanta Vite en 5174) ---
--- Playwright webServer (PID raíz 34156) ---
listo en 3.3 s
árbol de procesos: 34156:cmd.exe → 33600:conhost.exe → 38784:npx.exe → 34908:node.exe → 34744:cmd.exe → 38548:node.exe → 16220:cmd.exe → 18944:node.exe → 24372:cmd.exe → 36744:node.exe → 36040:node.exe
escuchas TCP de ese árbol (todas, IPv4 e IPv6):
  127.0.0.1:5174  PID 36744
escuchas de OTROS procesos en 5173/5174/5175/4173: 0
en 0.0.0.0 o :: : 0 · en otra dirección que 127.0.0.1: 0
HTTP 127.0.0.1:5174 → 200
conexión a [::1]:5174 → no conecta
conexión a la IP de red <IPv6-global-1>:5174 → no conecta
conexión a la IP de red <IPv6-global-2>:5174 → no conecta
conexión a la IP de red <IPv6-global-3>:5174 → no conecta
conexión a la IP de red <IPv6-global-4>:5174 → no conecta
conexión a la IP de red <IPv4-privada>:5174 → no conecta
Playwright terminó con código 0
tras terminar: procesos del árbol vivos: 0; escuchas en 5173/5174/5175/4173: 0
resultado del recorrido:   1 passed (11.8s)
== fin 01:33:28 ==
```

## 3. Copiar y restaurar `node_modules` (CX-04, preparación de B2; no es la reversión de B2)

Prueba en la misma memoria USB FAT32 donde iría S2. Las copias de prueba se borraron después (eran archivos
temporales míos); quedan los manifiestos y los registros de `robocopy` en la carpeta temporal. Durante la copia de
S2 no hay que correr Vite ni Vitest (pueden cambiar `node_modules/.vite`).

```text
== Viabilidad de copiar y restaurar node_modules (CX-04, preparación de B2) — 2026-12-23 01:15:57 -05:00 ==
Origen: D:\JuegoDeTerror\node_modules (solo lectura). Copias de prueba en D:\Respaldos\LasParedesOyen\prueba-viabilidad-node_modules-2026-12-23 (pendrive FAT32, el mismo destino que tendría S2).
Manifiesto del original: {"archivos":8654,"carpetas":1738,"vacias":114,"enlaces":0,"bytes":202591825} (5.7 s)
robocopy original → copia: código 1 (0-7 = éxito), 320.3 s
Manifiesto de la copia: {"archivos":8654,"carpetas":1738,"vacias":114,"enlaces":0,"bytes":202591825}
robocopy copia → restaurada (/MIR, como se restauraría): código 1, 282.5 s
Manifiesto de la restaurada: {"archivos":8654,"carpetas":1738,"vacias":114,"enlaces":0,"bytes":202591825}
c448712a7f2b9281b8e00b693723e82a5d6eac9db322ab016b55a49918159fb9  man-original.txt
c448712a7f2b9281b8e00b693723e82a5d6eac9db322ab016b55a49918159fb9  man-copia.txt
c448712a7f2b9281b8e00b693723e82a5d6eac9db322ab016b55a49918159fb9  man-restaurada.txt
RESULTADO: los tres manifiestos (ruta, tamaño y SHA-256 de cada archivo; carpetas vacías; enlaces) son idénticos
Vite desde la restaurada (solo --version, no arranca servidor): vite/8.3.1 win32-x64 node-v26.14.0
Binario nativo de Rolldown desde la restaurada: rolldown 1.2.11 carga su .node
Espacio libre en D: tras las dos copias: 87.6 GB
```

Guion del manifiesto:

```js
// Uso: node manifiesto.mjs <carpeta> <salida.txt>  → una línea por archivo: sha256  tamaño  ruta-relativa (ordenado)
// También cuenta carpetas (incluidas las vacías) y puntos de reanálisis (enlaces).
import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const [raiz, salida] = process.argv.slice(2);
const lineas = [];
let carpetas = 0, vacias = 0, enlaces = 0, bytes = 0;
function recorrer(dir) {
  const entradas = readdirSync(dir, { withFileTypes: true });
  carpetas++;
  if (entradas.length === 0) { vacias++; lineas.push(`CARPETA-VACIA  0  ${relative(raiz, dir).replaceAll('\\', '/')}`); }
  for (const e of entradas) {
    const p = join(dir, e.name);
    const st = lstatSync(p);
    if (st.isSymbolicLink()) { enlaces++; lineas.push(`ENLACE  0  ${relative(raiz, p).replaceAll('\\', '/')}`); continue; }
    if (st.isDirectory()) { recorrer(p); continue; }
    const contenido = readFileSync(p);
    bytes += contenido.length;
    lineas.push(`${createHash('sha256').update(contenido).digest('hex')}  ${contenido.length}  ${relative(raiz, p).replaceAll('\\', '/')}`);
  }
}
recorrer(raiz);
lineas.sort((a, b) => (a.slice(a.lastIndexOf('  ') + 2) < b.slice(b.lastIndexOf('  ') + 2) ? -1 : 1));
writeFileSync(salida, lineas.join('\n') + '\n');
console.log(JSON.stringify({ archivos: lineas.filter((l) => !l.startsWith('CARPETA') && !l.startsWith('ENLACE')).length, carpetas, vacias, enlaces, bytes }));
```

## 4. Incidente intermitente de Vitest (CL-04), dos episodios

Ambos con la ruta `D:` en mayúscula y en la primera ejecución tras crear o cambiar un archivo de prueba. No se
repitió hasta obtener verde: se registró cada fallo y una sola repetición.

### Episodio 1

```text
== Incidente Vitest nº1 de B1.1 — 2026-12-23 01:10:21 -05:00 ==
Comando original (01:10:00): cd /d/JuegoDeTerror && npx vitest run --config pruebas/vitest.config.ts pruebas/unitarias/comprobarViteParaRed.test.ts
Shell: Git Bash; PWD=/d/JuegoDeTerror
process.cwd(): D:\JuegoDeTerror
realpath.native(.): D:\JuegoDeTerror
node v26.14.0; vite 8.3.1; vitest 5.0.2

== Repetición del MISMO comando con salida completa (para registrar, no para tapar) ==

 RUN  v5.0.2 D:/JuegoDeTerror


 Test Files  1 passed (1)
      Tests  41 passed (41)
   Start at  01:10:32
   Duration  1.74s (tests 81%, transform 11%, import 6%, worker 2%)

código: 0

== Salida del PRIMER intento (01:10:00), copiada de la terminal: solo se conservaron las últimas 25 líneas (tail -25) ==
⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  pruebas/unitarias/comprobarViteParaRed.test.ts [ pruebas/unitarias/comprobarViteParaRed.test.ts ]
Error: Vitest failed to find the runner. One of the following is possible:
- "vitest" is imported directly without running "vitest" command
- "vitest" is imported inside "globalSetup" (to fix this, use "setupFiles" instead, because "globalSetup" runs in a different context)
- "vitest" is imported inside Vite / Vitest config file
- Otherwise, it might be a Vitest bug. Please report it to https://github.com/vitest-dev/vitest/issues

 ❯ pruebas/unitarias/comprobarViteParaRed.test.ts:31:1
     29| const temporales: string[] = [];
     30|
     31| beforeAll(async () => {
       | ^
     32|   // Sin esta marca, importar el guion ejecuta la comprobación y termi…
     33|   (globalThis as { __politicaViteSoloBiblioteca?: boolean }).__politic…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  01:10:00
   Duration  1.51s (worker 96%, environment 4%)

== Condiciones ==
- Primera ejecución de un archivo de prueba recién creado (comprobarViteParaRed.test.ts, creado ~01:09).
- Mismo shell (Git Bash), mismo PWD /d/JuegoDeTerror y process.cwd() D:\JuegoDeTerror (D MAYÚSCULA) en el fallo y en la repetición.
- Sin cambios entre los dos intentos. La repetición inmediata (01:10:32) pasó: 41/41.
- Mensaje distinto del histórico ("failed to find the runner" en vez de "failed to find the current suite"), misma familia: el módulo de vitest que importa la prueba no es el que tiene el ejecutor activo.
- Interpretación: SOLO HIPÓTESIS. Coincide con el patrón histórico "primera corrida con un archivo nuevo"; contradice que la d minúscula sea necesaria.
```

### Episodio 2

```text
== Fallo nº2 de B1.1 (servidorLocal.test.ts reforzada) — 2026-12-23 01:13:37 -05:00 ==
process.cwd(): D:\JuegoDeTerror
Primer intento 01:13:22: TypeError: Cannot read properties of undefined (reading 'config') en describe, línea 202; 0 pruebas.

== Segundo intento, mismo comando, salida completa ==

 RUN  v5.0.2 D:/JuegoDeTerror

 ❯ pruebas/unitarias/servidorLocal.test.ts (52 tests | 3 failed) 243ms
   ❯ Las guías no ofrecen la red sin la condición del creador (CX-02) (4)
     × README.md: cada mención de dev:lan o preview:lan lleva el aviso de D-012 6ms
     × docs/04-PROTOCOLO-PLAYTESTING.md: cada mención de dev:lan o preview:lan lleva el aviso de D-012 2ms
     × vite.config.ts: cada mención de dev:lan o preview:lan lleva el aviso de D-012 1ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  pruebas/unitarias/servidorLocal.test.ts > Las guías no ofrecen la red sin la condición del creador (CX-02) > README.md: cada mención de dev:lan o preview:lan lleva el aviso de D-012
AssertionError: README.md:
Abre `http://127.0.0.1:5173`. El servidor escucha solo en este equipo. Para jugar en el celular, conéctalo a la
misma red Wi-Fi, arranca `npm run dev:lan` y abre la dirección *Network* que muestra la terminal (por ejemplo
`http://192.168.1.10:5173`). Hazlo solo en una red de confianza: mientras corre, cualquiera en esa red llega al
servidor de desarrollo.: expected 'Abre `http://127.0.0.1:5173`. El serv…' to contain 'D-012'

- Expected
+ Received

- D-012
+ Abre `http://127.0.0.1:5173`. El servidor escucha solo en este equipo. Para jugar en el celular, conéctalo a la
+ misma red Wi-Fi, arranca `npm run dev:lan` y abre la dirección *Network* que muestra la terminal (por ejemplo
+ `http://192.168.1.10:5173`). Hazlo solo en una red de confianza: mientras corre, cualquiera en esa red llega al
+ servidor de desarrollo.

 ❯ pruebas/unitarias/servidorLocal.test.ts:355:60
    353|     const conLan = bloques.filter((b) => /(dev|preview):lan/.test(b));
    354|     expect(conLan.length, `${archivo} menciona la red`).toBeGreaterTha…
    355|     for (const b of conLan) expect(b, `${archivo}:\n${b}`).toContain('…
       |                                                            ^
    356|   });
    357| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  pruebas/unitarias/servidorLocal.test.ts > Las guías no ofrecen la red sin la condición del creador (CX-02) > docs/04-PROTOCOLO-PLAYTESTING.md: cada mención de dev:lan o preview:lan lleva el aviso de D-012
AssertionError: docs/04-PROTOCOLO-PLAYTESTING.md:
**Enlace de prueba**
- El enlace de los probadores es **`https://almendros.elmundodemanu.com/?telemetria=1`**: el mismo juego, con la
  telemetría local encendida en ese dispositivo (queda encendida aunque después entren sin el `?telemetria=1`).
  En una red local sirve igual: `http://192.168.1.10:5173/?telemetria=1`, arrancando el servidor con
  `npm run dev:lan` (`npm run dev` escucha solo en el propio equipo desde el 2026-12-22), y solo en una red de confianza.
- Alternativa: Ajustes → **Pruebas** → "Registrar sesiones de prueba".
- Empezar con **Nueva partida** (no "Continuar").
- **Ronda 2:** el enlace es el preview de `sprint-4` en Vercel con `?telemetria=1`
  (`https://las-paredes-oyen-git-sprint-4-el-mundo-de-manu.vercel.app/?telemetria=1`): trae la escalera que se
  camina, el ascensor y el Piso 3, que todavía no están en `main`. **Antes de mandarlo, ábrelo en una ventana de
  incógnito** (sin tu sesión de Vercel): si pide iniciar sesión, los probadores no van a poder entrar; hay que
  quitar la protección de los previews en Vercel o publicar en `main`. Es otro dominio: las partidas y registros de
  ahí no se mezclan con los del enlace principal. La versión exacta queda en cada registro (`entorno.compilacion`,
  "0.1.0+" y el commit) y en el pie del menú.
- **Ronda 2, versión congelada:** el enlace de arriba sigue a la rama, así que cada push a `sprint-4` cambia lo que
  juegan los probadores. La versión de la ronda es la de la etiqueta `ronda2`. Para que todos jueguen esa, manda la
  URL propia de su despliegue (Vercel → Deployments → el del commit de `ronda2` → su dominio, también probado en
  incógnito) o no hagas push a `sprint-4` mientras dure la ronda. Si se mezclaron versiones, `entorno.compilacion`
  dice cuál jugó cada uno.: expected '**Enlace de prueba**\n- El enlace de …' to contain 'D-012'

- Expected
+ Received

- D-012
+ **Enlace de prueba**
+ - El enlace de los probadores es **`https://almendros.elmundodemanu.com/?telemetria=1`**: el mismo juego, con la
+   telemetría local encendida en ese dispositivo (queda encendida aunque después entren sin el `?telemetria=1`).
+   En una red local sirve igual: `http://192.168.1.10:5173/?telemetria=1`, arrancando el servidor con
+   `npm run dev:lan` (`npm run dev` escucha solo en el propio equipo desde el 2026-12-22), y solo en una red de confianza.
+ - Alternativa: Ajustes → **Pruebas** → "Registrar sesiones de prueba".
+ - Empezar con **Nueva partida** (no "Continuar").
+ - **Ronda 2:** el enlace es el preview de `sprint-4` en Vercel con `?telemetria=1`
+   (`https://las-paredes-oyen-git-sprint-4-el-mundo-de-manu.vercel.app/?telemetria=1`): trae la escalera que se
+   camina, el ascensor y el Piso 3, que todavía no están en `main`. **Antes de mandarlo, ábrelo en una ventana de
+   incógnito** (sin tu sesión de Vercel): si pide iniciar sesión, los probadores no van a poder entrar; hay que
+   quitar la protección de los previews en Vercel o publicar en `main`. Es otro dominio: las partidas y registros de
+   ahí no se mezclan con los del enlace principal. La versión exacta queda en cada registro (`entorno.compilacion`,
+   "0.1.0+" y el commit) y en el pie del menú.
+ - **Ronda 2, versión congelada:** el enlace de arriba sigue a la rama, así que cada push a `sprint-4` cambia lo que
+   juegan los probadores. La versión de la ronda es la de la etiqueta `ronda2`. Para que todos jueguen esa, manda la
+   URL propia de su despliegue (Vercel → Deployments → el del commit de `ronda2` → su dominio, también probado en
+   incógnito) o no hagas push a `sprint-4` mientras dure la ronda. Si se mezclaron versiones, `entorno.compilacion`
+   dice cuál jugó cada uno.

 ❯ pruebas/unitarias/servidorLocal.test.ts:355:60
    353|     const conLan = bloques.filter((b) => /(dev|preview):lan/.test(b));
    354|     expect(conLan.length, `${archivo} menciona la red`).toBeGreaterTha…
    355|     for (const b of conLan) expect(b, `${archivo}:\n${b}`).toContain('…
       |                                                            ^
    356|   });
    357| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  pruebas/unitarias/servidorLocal.test.ts > Las guías no ofrecen la red sin la condición del creador (CX-02) > vite.config.ts: cada mención de dev:lan o preview:lan lleva el aviso de D-012
AssertionError: vite.config.ts:
export default defineConfig({
  define: { __COMPILACION__: JSON.stringify(`${paquete.version}+${commit || 'local'}`) },
  // Uso rutas relativas para poder empaquetar después con Tauri (PC) o Capacitor (móvil).
  base: './',
  server: {
    // Solo este equipo (127.0.0.1, explícito: "localhost" puede resolverse a IPv6). El servidor de desarrollo sirve
    // los archivos del proyecto y Vite 8.3.1 tiene un aviso crítico (GHSA-p4f5-76q4-ffq7) para cuando queda abierto
    // a la red. Abrirlo a la red Wi-Fi (para el celular) es a propósito: `npm run dev:lan`.
    host: '127.0.0.1',
    port: 5173,
    // El proyecto Android (Gradle) escribe y borra miles de archivos al compilar: si el vigilante de Vite entra
    // ahí, un directorio que desaparece a medio leer lo tumba (pasó a mitad de npm test). No hay nada que vigilar.
    watch: { ignored: ['**/android/**', '**/dist/**', '**/docs/**', '**/pruebas/resultados/**', '**/test-results/**'] },
  },
  // `vite preview` (la versión final): igual, solo este equipo; a la red, `npm run preview:lan`.
  preview: { host: '127.0.0.1' },
  build: {
    target: 'es2022',
    outDir: 'dist',
    // Three.js pesa, así que subo el límite del aviso de tamaño.
    chunkSizeWarningLimit: 1500,
  },
});
: expected 'export default defineConfig({\n  defi…' to contain 'D-012'

- Expected
+ Received

- D-012
+ export default defineConfig({
+   define: { __COMPILACION__: JSON.stringify(`${paquete.version}+${commit || 'local'}`) },
+   // Uso rutas relativas para poder empaquetar después con Tauri (PC) o Capacitor (móvil).
+   base: './',
+   server: {
+     // Solo este equipo (127.0.0.1, explícito: "localhost" puede resolverse a IPv6). El servidor de desarrollo sirve
+     // los archivos del proyecto y Vite 8.3.1 tiene un aviso crítico (GHSA-p4f5-76q4-ffq7) para cuando queda abierto
+     // a la red. Abrirlo a la red Wi-Fi (para el celular) es a propósito: `npm run dev:lan`.
+     host: '127.0.0.1',
+     port: 5173,
+     // El proyecto Android (Gradle) escribe y borra miles de archivos al compilar: si el vigilante de Vite entra
+     // ahí, un directorio que desaparece a medio leer lo tumba (pasó a mitad de npm test). No hay nada que vigilar.
+     watch: { ignored: ['**/android/**', '**/dist/**', '**/docs/**', '**/pruebas/resultados/**', '**/test-results/**'] },
+   },
+   // `vite preview` (la versión final): igual, solo este equipo; a la red, `npm run preview:lan`.
+   preview: { host: '127.0.0.1' },
+   build: {
+     target: 'es2022',
+     outDir: 'dist',
+     // Three.js pesa, así que subo el límite del aviso de tamaño.
+     chunkSizeWarningLimit: 1500,
+   },
+ });
+

 ❯ pruebas/unitarias/servidorLocal.test.ts:355:60
    353|     const conLan = bloques.filter((b) => /(dev|preview):lan/.test(b));
    354|     expect(conLan.length, `${archivo} menciona la red`).toBeGreaterTha…
    355|     for (const b of conLan) expect(b, `${archivo}:\n${b}`).toContain('…
       |                                                            ^
    356|   });
    357| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  1 failed (1)
      Tests  3 failed | 49 passed (52)
   Start at  01:13:39
   Duration  823ms (import 56%, tests 36%, transform 7%, worker 1%)

código: 1

== Condiciones e interpretación ==
- Primer intento (01:13:22): primera ejecución tras REESCRIBIR servidorLocal.test.ts (editado ~01:12–01:13). 0 pruebas recogidas,
  "TypeError: Cannot read properties of undefined (reading 'config')" en el primer describe (línea 202). Es la misma firma que
  Codex reprodujo con la ruta d: minúscula en puertaConLlaveForzada.test.ts (CODEX-REPORT R1 §11.1).
- Segundo intento (01:13:37), sin cambiar nada: la suite carga (52 pruebas); 3 fallan por una razón real y esperada (las guías
  todavía no tienen el aviso de D-012: esas pruebas se escribieron antes de corregirlas).
- process.cwd() = D:\JuegoDeTerror (D MAYÚSCULA) en ambos.
- Es el 2.º episodio de esta intervención; los dos, en la PRIMERA ejecución tras crear/modificar el archivo de prueba.
- Factor nuevo, no considerado antes: el repositorio está en un pendrive USB con FAT32 (resolución de 2 s en la hora de
  modificación). HIPÓTESIS sin evidencia: alguna caché o vigilancia por fecha de modificación. No se ha probado.
```

## 5. `npm run test:rapido`

### Corrida 1 (después del código y antes de cerrar los documentos)

```text
== test:rapido nº1 de B1.1 — 2026-12-23 01:33:42 -05:00 · cwd D:\JuegoDeTerror · node v26.14.0 · vite 8.3.1 · vitest 5.0.2 ==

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
   Start at  01:33:46
   Duration  7.58s (transform 44%, tests 28%, import 26%, worker 3%)

  Transform  transforming modules took 16.45s · 44% of tracked time, re-done on every run
             persist transforms across runs with fsModuleCache: true
             learn more: https://vitest.dev/guide/improving-performance#caching-between-reruns

código: 0
```

### Corrida final (con todos los documentos ya cerrados)

```text
== test:rapido final de B1.1 — 2026-12-23 01:40:01 -0500 · cwd D:\JuegoDeTerror · node v26.14.0 · vite 8.3.1 · vitest 5.0.2 ==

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
   Start at  01:40:06
   Duration  8.52s (transform 47%, tests 26%, import 25%, worker 2%)

  Transform  transforming modules took 21.17s · 47% of tracked time, re-done on every run
             persist transforms across runs with fsModuleCache: true
             learn more: https://vitest.dev/guide/improving-performance#caching-between-reruns

código: 0
```
