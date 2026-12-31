# Lanzamiento del Capítulo 1 · versión 1.1.0

> Para el creador, que ejecuta cada paso, y para Codex, que lo revisa. **Es una propuesta: no se ha fusionado, publicado ni firmado nada, y la versión no
> se ha cambiado.** Preparado el 2026-12-30 (M36, [D-064](../colaboracion/DECISIONS.md#d-064)). Los textos para la tienda y las redes están en
> [MATERIAL-1.1.0.md](MATERIAL-1.1.0.md).

## 1. Orden

1. Guardar en `sprint-5` lo de M36 (los comandos están al final de esta sección).
2. Aprobar la versión y aplicarla (§2).
3. Jugar la vista previa de Vercel en un celular y en el computador.
4. Fusionar y publicar la web (§3). Un solo envío a `main`.
5. Generar el paquete para Google Play, probarlo en la prueba interna y pasarlo a producción (§5 y §6).

La web y Google Play son independientes: la web puede salir primero.

**Paso 1, en tres commits.** La política de privacidad va aparte para leerla antes:

```powershell
cd C:\ElMundoDeManu_GameStudio\Proyectos\LasParedesOyen
git add herramientas/android pruebas/recorridos/medicionAndroid.spec.ts pruebas/recorridos/tandaAndroid.ts pruebas/recorridos/robustezM20.spec.ts
git commit -m "Medición en Android: cuadros cotejados, parada térmica en cada lectura y datos imposibles"

git --no-pager diff public/privacidad.html    # leerla antes de guardarla
git add public/privacidad.html
git commit -m "Política de privacidad 1.2: registro técnico local y voz del dispositivo"

git add docs
git commit -m "Documentos: preparación del lanzamiento 1.1.0 e informe de M36"

git status --short                 # solo ?? estructura.txt
git push origin sprint-5
```

## 2. La versión que propongo

| Dónde | Hoy | Propuesta |
|---|---|---|
| `package.json` y `package-lock.json` (lo que muestra el menú) | 0.1.0 | **1.1.0** |
| `android/app/build.gradle`, `versionName` | 1.0.2 | **1.1.0** |
| `android/app/build.gradle`, `versionCode` | 3 | **4** |
| `AndroidManifest.xml`, en `<application>` | nada | `android:appCategory="game"` |

- **1.1.0 es correcto:** trae contenido nuevo y conserva las partidas.
- **El 4 hay que confirmarlo** en Play Console → Explorador de app bundles. Google no deja repetir un código, ni siquiera el de un borrador que ya se subió. Si el 4 aparece, se usa el siguiente.
- **`appCategory="game"`:** con Android 16, en pantallas grandes el sistema deja de respetar la orientación fija, salvo en lo que se declara como juego
  ([Android](https://developer.android.com/about/versions/16/behavior-changes-16)). Sin esa línea, una tableta puede abrir el juego en vertical y mostrar «Gira tu dispositivo».

Los comandos, cuando se apruebe:

```powershell
npm version 1.1.0 --no-git-tag-version
$f = "$PWD\android\app\build.gradle"
$t = [IO.File]::ReadAllText($f).Replace('versionCode 3', 'versionCode 4').Replace('versionName "1.0.2"', 'versionName "1.1.0"')
[IO.File]::WriteAllText($f, $t)
$f = "$PWD\android\app\src\main\AndroidManifest.xml"
$t = [IO.File]::ReadAllText($f).Replace('android:allowBackup="true"', "android:allowBackup=`"true`"`n        android:appCategory=`"game`"")
[IO.File]::WriteAllText($f, $t)
git --no-pager diff --stat      # cuatro archivos: package.json, package-lock.json, build.gradle y AndroidManifest.xml
git add package.json package-lock.json android/app/build.gradle android/app/src/main/AndroidManifest.xml
git commit -m "Versión 1.1.0"
git push origin sprint-5
```

## 3. Publicar la web

`main` publica en `almendros.elmundodemanu.com` por medio de Vercel: **el `git push origin main` es la publicación.** Antes, cerrar el juego y Vite.

```powershell
cd C:\ElMundoDeManu_GameStudio\Proyectos\LasParedesOyen
git status --short                 # solo ?? estructura.txt
git fetch origin
git rev-parse origin/main          # c3e6392ee5f39a961dec8a4e0d343c7db339eb8f; si es otro, parar

# Respaldo de lo que está publicado
git tag -a web-1.0.2 c3e6392ee5f39a961dec8a4e0d343c7db339eb8f -m "La web publicada antes de la 1.1.0"
git push origin web-1.0.2

# Fusionar
git switch main
git merge --ff-only origin/main
git merge --no-ff sprint-5 -m "Capítulo 1, versión 1.1.0"
git --no-pager diff --stat sprint-5           # no debe salir nada

# Publicar
git push origin main

# Volver a la rama de trabajo
git switch sprint-5
git merge --ff-only main
git push origin sprint-5
```

La secuencia se ensayó en un clon desde `c3e6392`: `main` queda idéntico a `sprint-5`, sin conflictos. También sirve hacerlo con un pull request en GitHub, como las veces anteriores.

**Comprobar después (dos o tres minutos):**

- En Vercel, el despliegue de Producción dice «Ready» y es el commit de la fusión.
- `https://almendros.elmundodemanu.com/` muestra abajo a la derecha «Versión 1.1.0+…», y `/licencias.html` abre. Hoy da 404: sirve para saber que ya es la nueva.
- En el navegador donde ya se había jugado aparece «Continuar», y sigue donde estaba.
- Se oye, y en un celular los controles responden.

No hay que borrar la caché: el sitio no guarda copias propias y el navegador pregunta cada vez si hay algo nuevo. Quien esté jugando en ese momento sigue en la versión vieja hasta recargar. Si
algo no le carga, se arregla recargando.

## 4. Si algo sale mal en la web

**Primero, Vercel** (menos de un minuto): proyecto → Deployments → el despliegue de Producción de `c3e6392` → **Instant Rollback**.

- En el plan gratuito solo se puede volver **al despliegue inmediatamente anterior**. Por eso conviene un solo envío a `main`: con dos, la 1.0.2 ya no queda a un paso.
- Después de volver atrás, **los envíos nuevos a `main` no se publican solos**. Para retomar, en Vercel se promueve el despliegue nuevo
  ([Vercel](https://vercel.com/docs/instant-rollback)).

**Después, Git,** para que `main` diga lo mismo que el sitio:

```powershell
git switch main
git pull --ff-only origin main
git --no-pager log --oneline -1               # la fusión «Capítulo 1, versión 1.1.0»
git revert -m 1 --no-edit HEAD
git --no-pager diff --stat web-1.0.2          # no debe salir nada
git push origin main
git switch sprint-5
```

Cuando esté corregido, hay que revertir esa reversión antes de fusionar otra vez: Git cree que `sprint-5` ya entró. `git revert --no-edit <commit de la reversión>` lo devuelve todo. Las dos cosas se ensayaron.

**Las partidas sobreviven en los dos sentidos.** Se probó en cada punto de control de los cuatro pisos: 19 de 19 partidas de la versión publicada siguen en la nueva, y 20 de 20 de la nueva siguen
en la publicada.

## 5. Google Play: requisitos

| Qué | Estado |
|---|---|
| Nivel de API: las actualizaciones deben apuntar a Android 16, API 36 ([Google](https://support.google.com/googleplay/android-developer/answer/11926878?hl=es)) | **Cumple:** `targetSdk` 36. Desde Android 7 (`minSdk` 24) |
| Páginas de memoria de 16 KB ([Android](https://developer.android.com/guide/practices/page-sizes)) | **No aplica:** el paquete no lleva código nativo |
| Tamaño ([Google](https://support.google.com/googleplay/android-developer/answer/9859372?hl=es)) | **Cumple:** unos 24,7 MB, muy por debajo del límite. Medido en una copia aparte, sin la firma definitiva |
| Permisos | Solo Internet, que ya estaba. Ninguno nuevo |
| Actualizar sin perder la partida | Mismo identificador, misma dirección interna y mismo formato de guardado. **Falta verlo en un teléfono** con la 1.0.2 instalada |
| Firma | Play App Signing: Google firma lo que se reparte. El creador firma el paquete con **su llave de subida, la misma de siempre**. El proyecto no guarda llaves ni contraseñas |
| Seguridad de los datos | Sigue siendo cierto «no se recopilan ni se comparten datos»: el registro queda en el teléfono y solo sale si la persona lo exporta |
| Política de privacidad | **Versión 1.2, por revisar:** ahora cuenta el registro técnico local y que las frases sin grabar las lee la voz del dispositivo |
| Clasificación de contenido | Hoy, «Adolescentes · Violencia». Hay voces y escenas nuevas: conviene releer el cuestionario y responderlo otra vez si alguna respuesta cambió |

## 6. Google Play: generar y probar el paquete

**Los APK de `2026-12-30-APK-M35` no sirven para publicar:** llevan la llave de depuración y herramientas de medición. El paquete se genera de cero, desde `main` o desde el mismo commit de `sprint-5`:

```powershell
git status --short                 # solo ?? estructura.txt
Get-ChildItem Env:VITE_*           # no debe salir nada: esas variables activan prototipos
$env:VERCEL_GIT_COMMIT_SHA = (git rev-parse HEAD)   # para que el menú diga «1.1.0+commit» y no «+local»
npm run android
git status --short                 # igual que antes
npx cap open android
```

En Android Studio:

1. Hace falta internet: la variante de publicación baja una pieza de Android (`core-splashscreen`) que aquí no está. Si se queja de Java 25: Settings → Build Tools → Gradle → Gradle JDK → **jbr-21**.
2. Build → **Generate Signed App Bundle or APK** → **Android App Bundle** → la llave de siempre → **release**.
3. Sale en `android/app/release/app-release.aab`. Git lo ignora; se guarda una copia en Respaldos.

**Probarlo antes de que lo reciba el público:**

1. Play Console → Pruebas → **Prueba interna** → crear versión → subir el `.aab`. Llega en minutos, hasta a cien personas de una lista.
2. En un teléfono **con la 1.0.2 instalada y una partida empezada**, aceptar la invitación y actualizar desde Google Play. No instalar un APK aparte: la firma sería otra.
3. Hacer la validación de §7.
4. Si pasa, **promover esa misma versión a Producción**, con las notas de [MATERIAL-1.1.0.md](MATERIAL-1.1.0.md). Es el mismo archivo que se probó.

**Si algo sale mal en Google Play,** no se puede volver a un código menor: se detiene el lanzamiento y se sube una corrección con el código 5. Por eso vale la pena un lanzamiento por etapas.

## 7. Validación en un teléfono (unos 30 minutos)

Sin prototipos y sin la comparación A-B-B-A: solo saber si se puede jugar. **Sirve cualquier Android que el creador autorice.** El Realme C55 sigue suspendido. Todavía no se ha hecho.

| # | Qué hacer | Pasa si |
|---|---|---|
| 1 | Con la 1.0.2, jugar hasta un punto de control y anotar el objetivo | — |
| 2 | Actualizar desde la prueba interna y abrir | El menú dice 1.1.0 y aparece «Continuar» |
| 3 | Continuar | Mismo piso, objetivo y objetos |
| 4 | Partida nueva en el Piso 4, con audífonos | Se oye de qué lado viene cada cosa, y las voces se entienden |
| 5 | Caminar, correr, agacharse, linterna, medir, grabadora | Todo responde al primer toque |
| 6 | Minimizar, bloquear la pantalla y volver. Botón «atrás» | Queda en pausa y el sonido vuelve |
| 7 | Bajar por la escalera a otro piso | Carga y sigue |
| 8 | Abrir una mirilla, contestar el teléfono del 401 y golpear una pared | Se ve, suena y responde |
| 9 | Ajustes → English | Los textos cambian y las frases las lee la voz del teléfono |
| 10 | Jugar 15 minutos seguidos | No se cierra, no se vuelve lento y se puede sostener en la mano |

**No se publica** si se cierra, se queda en negro, pierde la partida, no suena o los controles no responden. Si solo va lento, se anotan el modelo y la calidad que eligió (Ajustes), y se decide.

## 8. Lo que no se ha comprobado

- **iPhone y Safari:** aquí no hay con qué. En un iPhone el navegador no permite pantalla completa ni fijar la orientación.
- **Ningún teléfono real** con esta versión. El táctil se probó simulado, en Chrome del computador.
- **La llave de subida y el código 4:** solo los puede confirmar el creador.

## 9. Después del lanzamiento

Nada de esto lo retrasa:

- **La imagen al compartir el enlace.** `index.html` no trae etiquetas Open Graph: en WhatsApp o Facebook el enlace sale sin imagen. Son unas seis líneas y una imagen de 1200 × 630.
- **La primera descarga** hasta la pantalla de audífonos pesa 8,2 MB: 2,9 son la imagen de carga y 3,3, las voces. Se puede bajar.
- CL-10, CL-11, las manos, la botella y el escondite del 402.
