# Recuperar el proyecto desde GitHub

Para comprobar que lo que está en GitHub alcanza para seguir trabajando si el computador falla. Se hace en una carpeta aparte y **no toca el proyecto**.
Conviene repetirlo después de cada subida grande.

## Qué guarda GitHub y qué no

| Está en GitHub | Hay que guardarlo aparte |
|---|---|
| El código, los modelos, las voces y los sonidos que usa el juego | `Poly Haven/` y `recursos-originales/` (los originales) |
| Las pruebas y las herramientas | Los cuatro `Las_paredes_oyen_*.zip` |
| Los documentos y las capturas | `estructura.txt`, el `docs/PROMPT_SPRINT_3_…` y lo que haya en `git stash` |
| | **Las llaves de firma.** Sin ellas puede que no se pueda volver a actualizar la app |

Lo de la derecha necesita una copia **fuera de este computador**: hoy, los respaldos recientes están en el mismo disco que el proyecto.

## Los pasos

En PowerShell, después de subir `sprint-5`. Si la carpeta de `$copia` ya existe, cambia el nombre.

```powershell
$proyecto = "C:\ElMundoDeManu_GameStudio\Proyectos\LasParedesOyen"
$copia = "C:\ElMundoDeManu_GameStudio\Recuperacion\LasParedesOyen"
git clone --branch sprint-5 https://github.com/Manu270422/las-paredes-oyen.git $copia
```

**1. ¿Es el mismo commit?** Las dos líneas tienen que ser iguales.

```powershell
git -C $proyecto rev-parse HEAD
git -C $copia rev-parse HEAD
```

**2. ¿Se quedó algo sin subir?** Solo puede salir `?? estructura.txt`.

```powershell
git -C $proyecto status --short
```

**3. ¿Los archivos son los mismos?** Compara las carpetas una por una. No debe salir nada debajo de cada nombre, salvo en `docs`.

```powershell
foreach ($c in "src", "public", "pruebas", "herramientas", "docs", "assets") {
  "== $c"
  git --no-pager -c core.safecrlf=false diff --no-index --ignore-cr-at-eol --stat "$proyecto\$c" "$copia\$c"
}
```

En `docs` sale «1 file changed, 112 deletions»: es `PROMPT_SPRINT_3_ESCALAR_LAS_PAREDES_OYEN.md`, que Git ignora a propósito.

**4. ¿Compila desde cero?** Instala lo suyo en la copia, sin tocar el proyecto.

```powershell
Set-Location $copia
npm ci
npm run typecheck
npm run typecheck:tests
npm run build
npm run preview
```

Abre `http://127.0.0.1:4173`, empieza una partida y camina un minuto. Cierra con `Ctrl + C`. La partida guardada no viaja con el código: vive en el navegador.

## Si algo no cuadra

No borres nada ni del proyecto ni de la copia. Anota en qué paso fue y qué salió.

Si todo cuadra, la copia ya cumplió y se puede borrar **esa carpeta** (`Recuperacion`), nunca la de `Proyectos`.
