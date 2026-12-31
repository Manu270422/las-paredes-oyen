# Android y Play Store

> El juego web (la carpeta `dist/`) va dentro de una app de Android con **Capacitor 8**. Es el mismo juego:
> WebGL 2, Web Audio y la interfaz HTML, servidos desde dentro del APK (funciona sin internet).
> Creado el 2026-10-09. **El juego ya está en Google Play (1.0.2, código 3).** Para la próxima versión, los requisitos, el paquete firmado y cómo probarlo están en
> [LANZAMIENTO-1.1.0](lanzamiento/LANZAMIENTO-1.1.0.md).

## Qué tiene la app (además del juego web)

| Qué | Dónde | Por qué |
|---|---|---|
| Identidad `com.elmundodemanu.lasparedesoyen` | `capacitor.config.ts` | **Fija para siempre:** con ella se publicó. Cambiarla sería otra app, y las partidas no pasarían |
| Solo horizontal (`sensorLandscape`) | `android/app/src/main/AndroidManifest.xml` | El juego se juega acostado; gira solo entre los dos lados |
| Pantalla completa inmersiva y pantalla siempre encendida | `MainActivity.java` | Medir son 6 s sin tocar: la pantalla no se puede dormir |
| Arranque en negro | `res/values/styles.xml`, `colores_juego.xml` | Sin destello blanco al abrir |
| Botón "atrás": en juego pausa, en menús vuelve | `src/plataforma/AppNativa.ts`, `Juego.atras()` | Antes cerraba la app en plena partida. No finge un Escape: el juego creería que hay teclado y escondería los controles táctiles |
| "Exportar registro" abre el menú Compartir | `src/plataforma/CompartirArchivo.ts` | Dentro de la app, descargar un archivo no hace nada; así el tester lo manda por WhatsApp |
| Las llaves de firma nunca van a git | `android/.gitignore` | Quien tenga la llave puede publicar actualizaciones a nombre del juego |

## Medir en un celular por cable (M19)

Para probar sin publicar ni tocar la app instalada desde la Play Store hay herramientas propias en
[`herramientas/android/`](../herramientas/android/LEEME.md): arman una copia aparte («Paredes PRUEBA», con otro
identificador), la instalan por USB y miden carga, FPS, memoria, temperatura, táctil, audio, viajes y minimizar. Los pasos
para preparar el teléfono están ahí. Los resultados de cada medición van en el informe del sprint correspondiente.

**Antes de la próxima publicación hay que correr `npm run android`** (copia la web al proyecto). Hasta M21, `android/`
no incluía los complementos de voz (`text-to-speech`) y de pantalla de arranque (`splash-screen`), aunque los dos
ya están en `package.json`: los agrega `cap sync`, que corre dentro de `npm run android` y reescribe
`android/app/capacitor.build.gradle` y `android/capacitor.settings.gradle`. En M19 se comprobó y se dejaron como estaban,
porque ese cambio le corresponde al creador. La herramienta de prueba sí los incluye, en su copia.

En M20 se verificó en una copia aislada del proyecto: `cap sync` encuentra los 5 complementos, solo cambia esos dos
archivos y el APK de depuración compila. Son dos bloques `include`/`projectDir` en `capacitor.settings.gradle` y dos líneas
`implementation` en `capacitor.build.gradle`. **El creador lo autorizó en M21 (D-047) y ya está en `android/`.**

**La carga (M20)** se reparte en Web Workers y se mide por etapas (`carga:*`; la herramienta las anota). La medición no
arranca con el teléfono caliente y se detiene sola ante un aviso térmico severo.

**La medición con y sin manos** está en [`pruebas/plan-android-M35.md`](pruebas/plan-android-M35.md): el mismo juego sin manos y con manos,
en orden A-B-B-A para que el calor no engañe. En el teléfono no se ha ejecutado; la herramienta se ensayó completa en un emulador.

## Compilar el APK de prueba

Requisitos (en el PC prestado del 2026-10-09 ya estaban): Android Studio (trae su JDK 21) y el SDK de Android.
El JDK tiene que ser de la versión 17 a la 24 (Gradle 8.14 no acepta el 25). El que trae Android Studio cambia con cada
actualización: en el portátil del creador ya es el 25 y no sirve; ahí se usa el 21 que Android Studio dejó en `~/.jdks`.

```bash
npm run android          # compila el juego y lo copia a android/
cd android
# Git Bash:
JAVA_HOME="/c/Program Files/Android/Android Studio/jbr" ./gradlew assembleDebug
# PowerShell:
#   $env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"; .\gradlew.bat assembleDebug
```

Sale en `android/app/build/outputs/apk/debug/app-debug.apk` (unos 26 MB desde que hay modelos y voces). Para instalarlo en un celular: mandarlo
por WhatsApp o Drive y abrirlo (Android pide permitir "instalar apps de origen desconocido"), o por USB con
`adb install -r app-debug.apk`.

Para abrirlo en Android Studio: `npx cap open android`.

**El paquete para Google Play lo firma GitHub Actions** ([`android-release.yml`](../.github/workflows/android-release.yml)) con cada envío a `main`, con la llave de subida guardada como secreto.
Antes de firmar revisa la versión, que el código no esté usado y que no vaya ningún prototipo (`herramientas/android/revisarPublicacion.mjs`). No sube nada a Google Play:
los pasos están en [LANZAMIENTO-1.1.0 §6](lanzamiento/LANZAMIENTO-1.1.0.md).

## Lo que faltaba para la Play Store (octubre)

> Lista histórica, de antes de publicar. Se conserva como registro; lo vigente está en [LANZAMIENTO-1.1.0](lanzamiento/LANZAMIENTO-1.1.0.md).

1. **Probar el APK en celulares reales** (no se ha visto correr en Android todavía: el PC no tenía emulador ni
   celular conectado). Revisar: arranca, se oye, los controles táctiles, el botón atrás, Exportar → Compartir,
   que la pantalla no se apague, FPS.
2. **Ícono propio** (hoy es el de Capacitor) y pantalla de la tienda (capturas, ícono 512×512, banner 1024×500).
3. **Llave de firma de publicación** (`keytool`), guardada FUERA del repo y con copia de seguridad. Si se pierde,
   no se puede actualizar la app nunca más (salvo con Play App Signing, que conviene activar).
4. **Cuenta de Google Play Console** (pago único de 25 USD, verificación de identidad: puede tardar días).
5. **AAB firmado**: `./gradlew bundleRelease` con la configuración de firma.
6. Ficha: política de privacidad (la telemetría es local y opcional: decirlo), clasificación de contenido
   (terror, violencia implícita), formulario de seguridad de datos, público objetivo (no menores).
7. **Prueba cerrada: ≥ 12 testers durante 14 días seguidos** (requisito de cuentas personales nuevas, según
   fuentes de desarrolladores; confirmarlo en la Play Console). Después, pedir acceso a producción y la revisión.

## Pendiente técnico conocido

- El texto del botón dice "Registro descargado" también en la app, donde en realidad se abre Compartir.
- La calidad "baja" apaga el HRTF (audio binaural): medirlo en celulares reales antes de decidir.
- `npm audit`: quedan 3 alertas moderadas de `uuid` dentro de la CLI de Capacitor (herramienta de desarrollo, no va
  en el juego). Su arreglo forzado bajaría de versión la CLI: no se aplicó.
