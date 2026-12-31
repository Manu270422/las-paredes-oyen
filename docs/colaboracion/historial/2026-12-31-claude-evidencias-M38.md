# Evidencias de M38 · 2026-12-31

> Claude Code. Las resume [`CLAUDE-REPORT.md`](../CLAUDE-REPORT.md) R31. Verificación directa del paquete firmado de la 1.1.0. No se cambió el juego, el flujo de GitHub ni la firma. Sin Realme, sin Vitest, sin B8.

## 1. De dónde sale el archivo

| Qué | Valor |
|---|---|
| Descarga | `app-release-aab.zip`, 22 841 979 bytes. SHA-256 `930c7b1a5061ff5f0458f2494b312ad88f2401f64761745f89a216d8225d32cf` |
| Lo que publica GitHub | La misma huella y el mismo tamaño para el artefacto `app-release-aab` de la corrida [52920800150](https://github.com/Manu270422/las-paredes-oyen/actions/runs/52920800150), rama `main`, commit `a3ec6e64bc816bbbc72aabbfd6fd071ba39913c8` |
| Contenido del ZIP | Un solo archivo, `app-release.aab`, sin errores de lectura |
| **`app-release.aab`** | 23 057 568 bytes. SHA-256 **`f559771af2eb1cd4301022d80faa5d3035af209d93d9cf45070adca9ed30b196`** |

El ZIP original sigue en Descargas. La copia del AAB está en `Respaldos\LasParedesOyen\Play-1.1.0-codigo-4`. Al terminar, las dos huellas eran las mismas.

## 2. La firma

- `jarsigner -verify -verbose -certs`: «jar verified», salida 0. De las 650 entradas, 647 están firmadas y las otras 3 son la propia firma.
- Avisos esperables: certificado autofirmado, sin marca de tiempo, y el orden del manifiesto de firma dentro del archivo. No señalan ninguna entrada alterada.
- `keytool -printcert -jarfile`: RSA de 2048 bits, válido del 2026-10-23 al 2051-10-17.

| Huella | Certificado con el que está firmado el paquete |
|---|---|
| SHA-1 | `FE:79:5E:85:49:C6:87:87:68:CB:23:DF:1B:13:F9:CE:33:0B:8A:C1` |
| SHA-256 | `4B:44:04:F1:0B:7F:31:0B:98:55:58:65:79:0E:F3:5D:A1:51:69:C4:B2:40:BF:DB:F3:ED:CE:9A:D3:95:0A:DB` |

**Falta** compararlas con el certificado de la clave de subida, que solo se ve en Play Console.

## 3. El manifiesto

Leído del AAB con `bundletool` 1.18.1 (`validate`, salida 0, y `dump manifest`), que ya estaba en la caché de Gradle:

| Campo | Valor |
|---|---|
| Identificador | `com.elmundodemanu.lasparedesoyen`, también en la configuración de Capacitor |
| `versionName` y `versionCode` | `1.1.0` y `4` |
| `appCategory` | `0`, que es juego |
| Android | Desde la API 24, dirigido a la 36 |
| Permisos | Internet y el interno de AndroidX. Ninguno más |
| `debuggable` y `testOnly` | No aparecen. En el emulador, `run-as` responde «package not debuggable» |
| Código nativo | Ninguno |

## 4. Los recursos

Se clonó el repositorio en una carpeta temporal, se compiló `a3ec6e6` y se comparó en los dos sentidos:

- **Los 175 archivos de la compilación están en el AAB, idénticos byte a byte.** No falta ninguno.
- Sobran dos, `cordova.js` y `cordova_plugins.js`: vacíos (0 bytes), los agrega Capacitor.
- `index.html` carga un solo JS, `assets/index-gwyq6yp4.js`. En todo el paquete hay una única versión completa: `1.1.0+a3ec6e6`.
- `index.html`, ese JS y la portada son también idénticos a los que sirve `almendros.elmundodemanu.com`.

## 5. Sin prototipos ni herramientas

Las marcas salen del código: los textos que solo existen en los archivos de cada prototipo. Antes de buscarlas en el AAB se comprobó que **sí aparecen** en dos compilaciones de control, una de desarrollo y otra de medición con las manos.

| Qué | Textos hallados en los controles | En el AAB |
|---|---|---|
| Manos | 24 | Ninguno propio |
| Botella | 8 | Ninguno |
| Escondite del 402 | 10 | Ninguno |
| F8 y sus paneles | 226 | Ninguno propio |

- «Ninguno propio»: coinciden ocho textos genéricos, como `checkbox`, `text/plain` o `onBeforeRender`, que vienen de la interfaz, de las bibliotecas o de Three.js.
- Tampoco están `__juego`, `creador:manos`, `manos:pido`, `escondite402`, los modelos de las manos, mapas de código, direcciones locales del servidor de Vite, llaves ni contraseñas.
- «Botellas» sí aparece: es un mueble del escenario. `webdriver`, también: con un navegador automatizado, el juego no captura el ratón. Quien juega no lo nota.

## 6. Los casos de CX-52, sobre el paquete real

Cada caso se provocó en una copia en memoria del AAB, para saber que el control lo ve:

| Caso | En la copia alterada | En el paquete real |
|---|---|---|
| Versión `1.1.0+77b2fa7` | Detectado | No está |
| Versión `11.1.0+local` | Detectado | No está |
| Sin `index.html` | Detectado | Está |
| Un JS viejo de más | Detectado | No hay |
| El módulo de la botella, `Roce.js` | Detectado | No está |
| Otro identificador, en Capacitor o en el manifiesto | Detectado | Es el correcto |

Esto valida **este** archivo. `revisarPublicacion.mjs` sigue aceptando esos casos: CX-52 queda abierto.

## 7. El mismo contenido, en el emulador

De ese AAB se sacó un APK de prueba, firmado con la llave de depuración, y se abrió en el emulador (sin sonido):

- Carga, muestra la introducción y el menú dice **«Version 1.1.0+a3ec6e6»**.
- «New game» abre la elección de dificultad. F8 no abre nada. Sin cierres.
- No se jugó una partida, ni se probó la actualización desde la 1.0.2: la firma de Google no se puede imitar aquí. **Eso solo lo dice la prueba interna en un teléfono.**

El APK no sirve para publicar. Se desinstaló y el emulador se apagó.

## 8. El aviso de Node.js 20

La corrida terminó bien con un aviso: `actions/checkout@v4`, `actions/setup-node@v4` y `actions/upload-artifact@v4` están hechas para Node.js 20 y GitHub ya las ejecuta con Node.js 24. No tiene que ver con el Node 22 que compila el juego.

- GitHub usa Node 24 por defecto desde el 16 de junio de 2026 y retiraba Node 20 el 23 de septiembre ([GitHub](https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/)). Recomienda pasar a las versiones nuevas de cada acción.
- La versión mayor más reciente de las tres es la 7. Antes de cambiarlas hay que leer sus notas y verificar el paquete que salga.
