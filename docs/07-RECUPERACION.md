# Recuperar el proyecto desde GitHub

Para comprobar que lo que está en GitHub alcanza para seguir trabajando si el computador falla. Se hace en una carpeta aparte y **no toca el proyecto**
ni la partida guardada. Conviene repetirlo después de cada subida grande.

## Qué guarda GitHub y qué no

| Está en GitHub | Hay que guardarlo aparte, **fuera de este computador** |
|---|---|
| El código, los modelos, las voces y los sonidos que usa el juego | `Poly Haven/` y `recursos-originales/` (los originales) |
| Las pruebas y las herramientas | Los cuatro `Las_paredes_oyen_*.zip` |
| Los documentos y las capturas | `estructura.txt` y `docs/PROMPT_SPRINT_3_…` |
| Lo que ya tiene commit **y** push | Lo que haya en `git stash`, y lo que no tenga commit: `git push` no los envía |
| | **Las llaves de firma y sus contraseñas.** Sin ellas puede que no se pueda volver a actualizar la app |

Lo que ignora `.gitignore` tampoco está. Para verlo: `git status --ignored --short` (sobran `node_modules`, `dist` y lo que compila Android: se vuelven a crear).

Hoy, los respaldos recientes están en el mismo disco que el proyecto. Si ese disco falla, de la columna derecha no queda nada.

## Los pasos

Todo en la **misma ventana** de PowerShell, después de subir `sprint-5`. Si la carpeta de `$copia` ya existe, cambia el nombre.

```powershell
$proyecto = "C:\ElMundoDeManu_GameStudio\Proyectos\LasParedesOyen"
$copia = "C:\ElMundoDeManu_GameStudio\Recuperacion\LasParedesOyen"
```

**1. ¿GitHub tiene exactamente lo que envié?** Los dos códigos tienen que ser iguales, letra por letra.

```powershell
git -C $proyecto rev-parse HEAD
git -C $proyecto ls-remote origin refs/heads/sprint-5
```

**2. Clonar, y ¿el clon está limpio?** La primera línea repite el mismo código. Después de ella no debe salir nada más.

```powershell
git clone --branch sprint-5 https://github.com/Manu270422/las-paredes-oyen.git $copia
git -C $copia rev-parse HEAD
git -C $copia status --short
git -C $copia fsck --no-dangling --no-progress
```

**3. ¿Quedó algo sin subir en el proyecto?** Solo puede salir `?? estructura.txt`.

```powershell
git -C $proyecto status --short
```

**4. ¿Los archivos son los mismos?** Compara el contenido de todos: raíz, `src`, `public`, `pruebas`, `docs`, `android`, `.github`… No le importan los
finales de línea. Primero dice cuántos hay por carpeta; después solo debe decir «Iguales».

```powershell
function Get-Huellas($raiz) {
  Push-Location $raiz
  $f = @(git ls-files)
  $h = @($f | git -c core.safecrlf=false hash-object --stdin-paths)
  Pop-Location
  for ($i = 0; $i -lt $f.Count; $i++) { "$($h[$i]) $($f[$i])" }
}
$a = Get-Huellas $proyecto
$b = Get-Huellas $copia
$b | ForEach-Object { $_.Substring(41) } | Group-Object { if ($_ -match '/') { $_.Split('/')[0] } else { '(raíz)' } } | Select-Object Count, Name
$distintos = @(Compare-Object $a $b)
if ($a.Count -and $distintos.Count -eq 0) { "Iguales: $($a.Count) archivos" } else { $distintos }
```

**5. ¿Está todo lo que hace falta para compilar?** Tiene que decir `True` en todas.

```powershell
"package.json", "package-lock.json", "tsconfig.json", "vite.config.ts", "index.html", "capacitor.config.ts", "herramientas\politicaVite.mjs",
"public\audio\manifiesto.json", "public\voces\manifiesto.json", "public\modelos", "public\licencias.html", "public\privacidad.html", "assets\icon.png",
"android\gradlew.bat", "android\gradle\wrapper\gradle-wrapper.jar", "android\app\build.gradle", ".github\workflows\android-release.yml" |
  ForEach-Object { "$(Test-Path "$copia\$_")  $_" }
```

**6. ¿Compila desde cero?** `npm ci` descarga las dependencias dentro de la copia (hace falta internet).

```powershell
Set-Location $copia
npm ci
npm run typecheck
npm run typecheck:tests
npm run build
```

**7. ¿Se juega?** En un puerto distinto al de siempre: el navegador guarda cada partida según la dirección, así que en la 4199 empieza vacía y **la partida
de `127.0.0.1:4173` queda como estaba**.

```powershell
npx vite preview --host 127.0.0.1 --port 4199 --strictPort
```

Abre `http://127.0.0.1:4199`, empieza una partida y camina un minuto. Cierra con `Ctrl + C`. No uses aquí `npm run preview`: abre el puerto de siempre.

## Si algo no cuadra

No borres nada, ni del proyecto ni de la copia. Anota en qué paso fue y qué salió.

Si todo cuadra, la copia ya cumplió y se puede borrar **esa carpeta** (`Recuperacion`), nunca la de `Proyectos`.
