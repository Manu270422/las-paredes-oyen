# Lanzamiento del Capítulo 1 · versión 1.1.0

> Para el creador, que ejecuta cada paso, y para Codex, que lo revisa. Actualizado el 2026-12-31 (M37, [D-065](../colaboracion/DECISIONS.md#d-065)).
> Los textos para la tienda y las redes están en [MATERIAL-1.1.0.md](MATERIAL-1.1.0.md).

## 1. Dónde va

| Paso | Estado |
|---|---|
| Fusionar y publicar la web | **Hecho** el 2026-12-31 por el creador (`77b2fa7`). La etiqueta `web-1.0.2` guarda la anterior |
| Versión 1.1.0 en la web y en Android | **Aplicada en C:, sin commit** (§2). En la web publicada, el menú todavía dice «0.1.0» |
| Código de Google Play | **Falta que el creador confirme el 4** (§2) |
| Portada, título y descripción al compartir el enlace | Listos, sin commit (§3) |
| Paquete para Google Play | Lo genera GitHub al publicar (§6). **El que ya existe, con código 3, no sirve** |
| Prueba interna y validación en un teléfono | Pendientes (§6 y §7) |

## 2. La versión

| Dónde | Antes | Ahora |
|---|---|---|
| `package.json` y `package-lock.json` (lo que muestra el menú) | 0.1.0 | **1.1.0** |
| `android/app/build.gradle`, `versionName` | 1.0.2 | **1.1.0** |
| `AndroidManifest.xml`, en `<application>` | nada | `android:appCategory="game"` |
| `android/app/build.gradle`, `versionCode` | 3 | **3, hasta confirmar el 4** |

**Confirmar el código.** En [Play Console](https://play.google.com/console), con la app abierta: **Probar y publicar → Últimas versiones y app bundles → Todas las versiones de la aplicación**
([Google](https://support.google.com/googleplay/android-developer/answer/9844279?hl=es)). Mira el código más alto de toda la lista, borradores y pruebas incluidos: Google no deja repetir ninguno.

- Si el más alto es **3**, se usa el **4** y los comandos de §3 sirven tal cual.
- Si ya hay un **4** o más, avisa antes de seguir: hay que cambiar el número en §3 y en `ULTIMO_EN_PLAY`, de `herramientas/android/revisarPublicacion.mjs`.

**`appCategory="game"`:** con Android 16, en pantallas grandes el sistema deja de respetar la orientación fija, salvo en lo que se declara como juego
([Android](https://developer.android.com/about/versions/16/behavior-changes-16)).

## 3. Guardar y publicar

**Un solo envío a `main` hace las dos cosas:** publica la web en Vercel y genera el paquete firmado en GitHub. Antes, cerrar el juego y Vite.

**Primero, guardar en `sprint-5`.** El primer bloque pone el código 4: solo después de confirmarlo.

```powershell
cd C:\ElMundoDeManu_GameStudio\Proyectos\LasParedesOyen
$f = "$PWD\android\app\build.gradle"
[IO.File]::WriteAllText($f, [IO.File]::ReadAllText($f).Replace('versionCode 3', 'versionCode 4'))
Select-String -Path $f -Pattern versionCode, versionName | ForEach-Object Line     # 4 y "1.1.0"
```

```powershell
git add package.json package-lock.json android/app/build.gradle android/app/src/main/AndroidManifest.xml
git commit -m "Versión 1.1.0, código 4 de Google Play"

git add index.html public/portada.jpg
git commit -m "Portada, título y descripción al compartir el enlace"

git add .github/workflows/android-release.yml herramientas/android
git commit -m "Android: revisar versión, código y contenido antes de firmar"

git add docs
git commit -m "Documentos: guía de prototipos, pasos de Google Play e informe de M37"

git status --short                 # solo ?? estructura.txt
git push origin sprint-5
```

**Después, publicar.** Si `origin/main` no es `77b2fa7…`, parar ahí.

```powershell
git fetch origin
git rev-parse origin/main          # 77b2fa70483255a92dd7d86392bab93703468bbe
```

```powershell
git switch main
git merge --ff-only sprint-5
git push origin main
git switch sprint-5
```

No es otra fusión: `main` solo avanza hasta `sprint-5`. La secuencia se ensayó en un clon.

**Comprobar a los tres minutos:**

- `https://almendros.elmundodemanu.com/` dice abajo a la derecha «Versión 1.1.0+…», y «Continuar» sigue donde estaba.
- `https://almendros.elmundodemanu.com/portada.jpg` muestra la portada.
- En GitHub → **Actions**, la corrida «Build & Sign Android AAB» termina en verde (tarda unos minutos).

**La portada al compartir.** Escribe el enlace en un chat de WhatsApp, sin enviarlo: la vista previa aparece en unos segundos. Si sale la vieja, sin imagen, es la copia que guardó cada aplicación:

- Facebook y WhatsApp: pega el enlace en el [Depurador de Facebook](https://developers.facebook.com/tools/debug/) y pulsa «Volver a extraer».
- Mientras tanto, compartir `https://almendros.elmundodemanu.com/?v=2` obliga a leerla de nuevo. Abre el mismo juego.

## 4. Si algo sale mal en la web

**Primero, Vercel** (menos de un minuto): proyecto → Deployments → el despliegue de Producción anterior → **Instant Rollback**.

- En el plan gratuito solo se puede volver **al inmediatamente anterior**. Después de publicar §3, ese es `77b2fa7`: el mismo juego, con el rótulo «0.1.0» y sin portada. **La 1.0.2 ya no queda a un paso en Vercel:** se recupera con Git.
- Después de volver atrás, **los envíos nuevos a `main` no se publican solos**: hay que promover el despliegue nuevo ([Vercel](https://vercel.com/docs/instant-rollback)).

**Para volver a la 1.0.2 con Git,** después de publicar §3:

```powershell
git switch main
git pull --ff-only origin main
git revert --no-edit 77b2fa7..HEAD
git revert -m 1 --no-edit 77b2fa7
git --no-pager diff --stat web-1.0.2          # no debe salir nada
git push origin main
git switch sprint-5
```

Se ensayó: queda exactamente lo que publicaba la 1.0.2. Ese envío también genera un paquete de Android con código 3: **no se usa.** Antes de volver a fusionar `sprint-5` hay que revertir esas reversiones.

**Las partidas sobreviven en los dos sentidos.** Se probó en Chrome en cada punto de control de los cuatro pisos: 19 de 19 partidas de la 1.0.2 siguen en la nueva, y 20 de 20 de la nueva siguen en la 1.0.2.

## 5. Google Play: requisitos

| Qué | Estado |
|---|---|
| Nivel de API: las actualizaciones deben apuntar a Android 16, API 36 ([Google](https://support.google.com/googleplay/android-developer/answer/11926878?hl=es)) | **Cumple:** `targetSdk` 36. Desde Android 7 (`minSdk` 24) |
| Páginas de memoria de 16 KB ([Android](https://developer.android.com/guide/practices/page-sizes)) | **No aplica:** el paquete no lleva código nativo |
| Tamaño ([Google](https://support.google.com/googleplay/android-developer/answer/9859372?hl=es)) | **Cumple:** unos 24,7 MB, muy por debajo del límite. Medido en una copia aparte, sin la firma definitiva |
| Permisos | Solo Internet, que ya estaba. Ninguno nuevo |
| Actualizar sin perder la partida | Mismo identificador, misma dirección interna y mismo formato de guardado. **Falta verlo en un teléfono** con la 1.0.2 instalada |
| Firma | Play App Signing: Google firma lo que se reparte. El paquete lo firma **GitHub Actions** con la llave de subida del creador, guardada como secreto de GitHub: la misma de siempre. En el código no hay llaves ni contraseñas |
| Seguridad de los datos | Sigue siendo cierto «no se recopilan ni se comparten datos»: el registro queda en el teléfono y solo sale si la persona lo exporta |
| Política de privacidad | **Versión 1.2, por revisar:** ahora cuenta el registro técnico local y que las frases sin grabar las lee la voz del dispositivo |
| Clasificación de contenido | Hoy, «Adolescentes · Violencia». Hay voces y escenas nuevas: conviene releer el cuestionario y responderlo otra vez si alguna respuesta cambió |

## 6. Google Play: el paquete y la prueba interna

**Lo firma GitHub, no Android Studio.** Con cada envío a `main`, [`android-release.yml`](../../.github/workflows/android-release.yml) compila el juego, lo mete en la app, lo firma con la llave del creador y deja el paquete para
descargar. No sube nada a Google Play. Desde M37, antes de firmar revisa que:

- la versión sea la misma en `package.json`, en el candado y en Android;
- el código sea mayor que el último de Google Play;
- lo que va adentro sea lo recién compilado, **sin prototipos ni herramientas**.

Si algo no cuadra, la corrida sale en rojo y no hay paquete: así no puede salir otro con código 3.

**A. Descargarlo**

1. GitHub → repositorio → **Actions** → «Build & Sign Android AAB» → la corrida del último envío a `main`.
2. El resumen tiene que decir **«Paquete: 1.1.0 (código 4)»** y seis ✔.
3. Abajo, en **Artifacts**, descarga **`app-release-aab`**. Es un ZIP; adentro está `app-release.aab`.

**B. Comprobar la firma y guardar una copia**

```powershell
$zip = "$HOME\Downloads\app-release-aab.zip"
$destino = "C:\ElMundoDeManu_GameStudio\Respaldos\LasParedesOyen\Play-1.1.0-codigo-4"
Expand-Archive $zip $destino
Get-FileHash "$destino\app-release.aab"
& "$HOME\.jdks\jbr-21.0.11\bin\keytool.exe" -printcert -jarfile "$destino\app-release.aab" | Select-String "SHA1:|SHA256:"
```

Ese SHA-1 tiene que ser el del **certificado de la clave de subida** en Play Console: **Protegida con Play → Protección de Play Store → Gestiona la firma de aplicaciones de Play**
([Google](https://support.google.com/googleplay/android-developer/answer/9842756?hl=es)). Si no coincide, no lo subas. **No toques «Cambiar clave»:** quien ya tiene el juego dejaría de recibir actualizaciones.

**C. Subirlo a la prueba interna** ([Google](https://support.google.com/googleplay/android-developer/answer/9859348?hl=es))

1. **Probar y publicar → Pruebas → Prueba interna → Crear nueva versión.**
2. Sube `app-release.aab`. Tiene que decir **4 (1.1.0)**. Si dice 3, es el paquete viejo: quítalo.
3. Pega las notas de [MATERIAL-1.1.0.md](MATERIAL-1.1.0.md) → **Siguiente** → lee los avisos → guarda y publica en la prueba interna.
4. Pestaña **Testers:** una lista con tu correo de Google y los de quienes vayan a probar (hasta 100). Copia el enlace para participar.
5. Cada quien abre ese enlace en el teléfono, acepta y actualiza desde Google Play. No instales un APK aparte: la firma es otra.

**D. Mientras se prueba, en Play Console**

- **Seguridad de los datos:** «no se recopilan datos» sigue siendo cierto.
- **Clasificación de contenido:** relee el cuestionario; hay voces y escenas nuevas.
- **Ficha:** la descripción y las capturas de [MATERIAL-1.1.0.md](MATERIAL-1.1.0.md).

**E. A Producción,** solo si pasa §7: en la versión de la prueba interna, **promover a Producción**. Es el mismo archivo que se probó. Si se puede, por etapas: empezar con un 20 %.

Si algo sale mal en Google Play no se vuelve a un código menor: se detiene el lanzamiento y se sube una corrección con el código 5. Al publicar el 4, se pone `ULTIMO_EN_PLAY = 4`.

**No sirven para publicar:** el paquete de la corrida 5 (código 3) ni los APK de `2026-12-30-APK-M35`, que llevan la llave de depuración y herramientas de medición.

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

- **Ningún teléfono real** con esta versión. En el emulador (Android 16) abre, muestra la introducción y el menú dice «1.1.0». Sirve para eso, no para medir fluidez.
- **iPhone y Safari:** aquí no hay con qué. En un iPhone el navegador no permite pantalla completa ni fijar la orientación.
- **La llave de subida y el código 4:** solo los puede confirmar el creador.
- **El flujo de GitHub con la revisión nueva:** la revisión se probó aquí; la corrida completa se verá con el próximo envío.
- **La vista previa en WhatsApp y Facebook:** solo se ve cuando esté publicada.

## 9. Después del lanzamiento

Nada de esto lo retrasa:

- **La primera descarga** hasta la pantalla de audífonos pesa 8,2 MB: 2,9 son la imagen de carga y 3,3, las voces. Se puede bajar.
- CL-10, CL-11, las manos, la botella y el escondite del 402 ([cómo probarlos](../pruebas/GUIA-PROTOTIPOS.md)).
