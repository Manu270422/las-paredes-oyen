# Lanzamiento del Capítulo 1 · versión 1.1.0

> Para el creador, que ejecuta cada paso, y para Codex, que lo revisa. Actualizado el 2026-12-31 ([D-067](../colaboracion/DECISIONS.md#d-067)).
> Los textos para la tienda y las redes están en [MATERIAL-1.1.0.md](MATERIAL-1.1.0.md).

## 1. Dónde va

**La web está publicada. Google Play está en pausa por decisión del creador:** él avisa cuándo se retoma y con qué teléfono. El paquete verificado se conserva y no se genera otro.

| Paso | Estado |
|---|---|
| Web 1.1.0 | **Publicada** el 2026-12-31 (`a3ec6e6`). La etiqueta `web-1.0.2` guarda la anterior |
| Portada, título y descripción al compartir el enlace | **Publicados y aprobados** por el creador |
| Paquete para Google Play: 1.1.0, código 4 | **Generado y verificado** (§6). No hace falta otro |
| Certificado y código 4 en Play Console | En pausa. Los confirma el creador al retomar (§2 y §6 A) |
| Prueba interna, teléfono y producción | En pausa (§6 y §7) |

**Hasta publicar en Google Play, no enviar nada a `main`:** cada envío genera otro paquete con código 4 y vuelve a desplegar la web. Los documentos se guardan en `sprint-5`.

## 2. La versión

`package.json`, `package-lock.json` y `versionName` dicen **1.1.0**; `versionCode`, **4**. La app se declara como juego: con Android 16, en pantallas grandes el sistema deja de respetar la orientación fija, salvo en los juegos
([Android](https://developer.android.com/about/versions/16/behavior-changes-16)).

**Confirmar el código.** En [Play Console](https://play.google.com/console), con la app abierta: **Probar y publicar → Últimas versiones y app bundles → Todas las versiones de la aplicación**
([Google](https://support.google.com/googleplay/android-developer/answer/9844279?hl=es)). El creador ve allí 1, 2 y 3, y la publicada es la 1.0.2 (3). Falta terminar de mirar la lista, borradores y pruebas incluidos.

- Si no hay ningún **4**, se sube el paquete de §6.
- Si ya hay un **4** o más, este paquete no sirve: avisar antes de seguir. Hay que subir el número en Android y en `ULTIMO_EN_PLAY`, de `herramientas/android/revisarPublicacion.mjs`, y generar otro.

## 3. La web y la portada

**Ya se hizo:** cuatro commits (`f38d671` a `a3ec6e6`) y el envío a `main`. No hay que repetirlo.

**La portada al compartir.** Escribe el enlace en un chat de WhatsApp, sin enviarlo: la vista previa aparece en unos segundos. Si sale la vieja, sin imagen, es la copia que guardó cada aplicación:

- Facebook y WhatsApp: pega el enlace en el [Depurador de Facebook](https://developers.facebook.com/tools/debug/) y pulsa «Volver a extraer».
- Mientras tanto, compartir `https://almendros.elmundodemanu.com/?v=2` obliga a leerla de nuevo. Abre el mismo juego.

## 4. Si algo sale mal en la web

**Primero, Vercel** (menos de un minuto): proyecto → Deployments → el despliegue de Producción anterior → **Instant Rollback**.

- En el plan gratuito solo se puede volver **al inmediatamente anterior**. Hoy, ese debería ser `77b2fa7`; compruébalo en la lista: el mismo juego, con el rótulo «0.1.0» y sin portada. **La 1.0.2 ya no queda a un paso en Vercel:** se recupera con Git.
- Después de volver atrás, **los envíos nuevos a `main` no se publican solos**: hay que promover el despliegue nuevo ([Vercel](https://vercel.com/docs/instant-rollback)).

**Para volver a la 1.0.2 con Git,** con `main` en `a3ec6e6`:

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
| Tamaño ([Google](https://support.google.com/googleplay/android-developer/answer/9859372?hl=es)) | **Cumple:** el paquete firmado pesa 23,1 MB, muy por debajo del límite |
| Permisos | Solo Internet, que ya estaba. Ninguno nuevo |
| Actualizar sin perder la partida | Mismo identificador, misma dirección interna y mismo formato de guardado. **Falta verlo en un teléfono** con la 1.0.2 instalada |
| Firma | Play App Signing: Google firma lo que se reparte. El paquete lo firma **GitHub Actions** con la llave de subida del creador, guardada como secreto de GitHub: la misma de siempre. En el código no hay llaves ni contraseñas |
| Seguridad de los datos | Sigue siendo cierto «no se recopilan ni se comparten datos»: el registro queda en el teléfono y solo sale si la persona lo exporta |
| Política de privacidad | **Versión 1.2, por revisar:** ahora cuenta el registro técnico local y que las frases sin grabar las lee la voz del dispositivo |
| Clasificación de contenido | Hoy, «Adolescentes · Violencia». Hay voces y escenas nuevas: conviene releer el cuestionario y responderlo otra vez si alguna respuesta cambió |

## 6. Google Play: el paquete y la prueba interna

**El paquete es este, y es el único que se sube:**

`C:\ElMundoDeManu_GameStudio\Respaldos\LasParedesOyen\Play-1.1.0-codigo-4\app-release.aab`

| Verificado el 2026-12-31 | Resultado |
|---|---|
| Origen | Corrida [52920800150](https://github.com/Manu270422/las-paredes-oyen/actions/runs/52920800150), commit `a3ec6e6`. La huella del ZIP es la que publica GitHub |
| Firma | Válida |
| Identificador y versión | `com.elmundodemanu.lasparedesoyen`, 1.1.0, código 4, declarado como juego |
| Contenido | Los 175 archivos del juego, idénticos byte a byte a una compilación limpia de `a3ec6e6` |
| Manos, botella, escondite, F8, sondas y herramientas | Ninguno |
| En el emulador | Abre y el menú dice «1.1.0+a3ec6e6» |

El detalle está en las [evidencias de M38](../colaboracion/historial/2026-12-31-claude-evidencias-M38.md). Para saber que el archivo sigue siendo el mismo antes de subirlo:

```powershell
Get-FileHash "C:\ElMundoDeManu_GameStudio\Respaldos\LasParedesOyen\Play-1.1.0-codigo-4\app-release.aab"
# F559771AF2EB1CD4301022D80FAA5D3035AF209D93D9CF45070ADCA9ED30B196
```

**A. Comparar el certificado.** En Play Console: **Protegida con Play → Protección de Play Store → Gestiona la firma de aplicaciones de Play**
([Google](https://support.google.com/googleplay/android-developer/answer/9842756?hl=es)). Mira el **certificado de la clave de subida**, no el de la clave de firma de la aplicación, que es otro. Tiene que decir:

- SHA-1: `FE:79:5E:85:49:C6:87:87:68:CB:23:DF:1B:13:F9:CE:33:0B:8A:C1`
- SHA-256: `4B:44:04:F1:0B:7F:31:0B:98:55:58:65:79:0E:F3:5D:A1:51:69:C4:B2:40:BF:DB:F3:ED:CE:9A:D3:95:0A:DB`

Si no coincide, no lo subas. **No toques «Cambiar clave»:** quien ya tiene el juego dejaría de recibir actualizaciones.

**B. Confirmar el código 4** (§2).

**C. Subirlo a la prueba interna** ([Google](https://support.google.com/googleplay/android-developer/answer/9859348?hl=es))

1. **Probar y publicar → Pruebas → Prueba interna → Crear nueva versión.**
2. Sube ese `app-release.aab`. Tiene que decir **4 (1.1.0)**. Si dice 3, es el paquete viejo: quítalo.
3. Pega las notas de [MATERIAL-1.1.0.md](MATERIAL-1.1.0.md) → **Siguiente** → lee los avisos → guarda y publica en la prueba interna.
4. Pestaña **Testers:** una lista con tu correo de Google y los de quienes vayan a probar (hasta 100). Copia el enlace para participar.
5. Cada quien abre ese enlace en el teléfono, acepta y actualiza desde Google Play. No instales un APK aparte: la firma es otra.

**D. Mientras se prueba, en Play Console**

- **Seguridad de los datos:** «no se recopilan datos» sigue siendo cierto.
- **Clasificación de contenido:** relee el cuestionario; hay voces y escenas nuevas.
- **Ficha:** la descripción y las capturas de [MATERIAL-1.1.0.md](MATERIAL-1.1.0.md).

**E. A Producción,** solo si pasa §7: en la versión de la prueba interna, **promover a Producción**. Es el mismo archivo que se probó. Si se puede, por etapas: empezar con un 20 %.

Si algo sale mal en Google Play no se vuelve a un código menor: se detiene el lanzamiento y se sube una corrección con el código 5. Después de subir el 4, `ULTIMO_EN_PLAY` pasa a 4, junto con CX-52 (§9).

**No sirven para publicar:** el paquete de la corrida 5 (código 3) ni los APK de `2026-12-30-APK-M35`, que llevan la llave de depuración y herramientas de medición.

## 7. Validación en un teléfono (unos 30 minutos)

Sin prototipos y sin la comparación A-B-B-A: solo saber si se puede jugar. **Suspendida en cualquier teléfono hasta que el creador la autorice y diga con cuál.** Todavía no se ha hecho.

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

- **Ningún teléfono real** con esta versión. En el emulador, el paquete verificado abre, muestra la introducción y llega a la elección de dificultad. Sirve para eso, no para medir fluidez.
- **iPhone y Safari:** aquí no hay con qué. En un iPhone el navegador no permite pantalla completa ni fijar la orientación.
- **Actualizar desde la 1.0.2 conservando la partida:** hace falta la firma de Google, así que solo se ve con la prueba interna.
- **El certificado de subida y el código 4:** solo los puede confirmar el creador.
- **La vista previa en WhatsApp y Facebook:** Codex comprobó las etiquetas y la imagen publicadas, no lo que cada red tiene guardado.

## 9. Después del lanzamiento

Nada de esto lo retrasa:

- **La primera descarga** hasta la pantalla de audífonos pesa 8,2 MB: 2,9 son la imagen de carga y 3,3, las voces. Se puede bajar.
- CL-10, CL-11, las manos, la botella y el escondite del 402 ([cómo probarlos](../pruebas/GUIA-PROTOTIPOS.md)).
- **CX-52, el verificador de GitHub** (`revisarPublicacion.mjs`): deja pasar una versión parecida pero equivocada, un paquete sin `index.html`, archivos de más, la botella y otro identificador. **El paquete de §6 no tiene ninguno
  de esos problemas:** se revisó a mano. Hay que corregirlo antes de generar el siguiente.
- **CL-12, Node.js 20 en GitHub Actions:** `checkout@v4`, `setup-node@v4` y `upload-artifact@v4` están hechas para una versión retirada. GitHub las ejecuta hoy con Node 24 y funcionan. Mantenimiento: pasarlas a su versión nueva y
  verificar el paquete que salga ([GitHub](https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/)).
