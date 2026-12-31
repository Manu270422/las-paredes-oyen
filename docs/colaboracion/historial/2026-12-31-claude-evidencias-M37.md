# Evidencias de M37 · 2026-12-31

> Claude Code. Las resume [`CLAUDE-REPORT.md`](../CLAUDE-REPORT.md) R30. Todo desde `C:`, sobre `77b2fa7` con los cambios de M37 sin commit. Sin Realme, sin Vitest, sin B8 ni mediciones restringidas.

## 1. La versión

- `npm version 1.1.0 --no-git-tag-version`: cambia tres líneas, en `package.json` y `package-lock.json`. No crea etiqueta.
- **Web de producción**, compilada con el commit como en Vercel y abierta en Chrome: el menú dice `Versión 1.1.0+77b2fa7`. Sin errores en la consola ni peticiones fallidas. F8 no abre nada y no existe `__juego`.
- **Android**, un APK de depuración compilado en una copia aparte con los archivos reales del proyecto: `aapt2` lee `versionName='1.1.0'`, `versionCode='3'`, `targetSdkVersion:'36'` y `appCategory=0` (juego).
  En el emulador (Android 16), `dumpsys package` dice `versionName=1.1.0` y el menú, `Version 1.1.0+77b2fa7`. Se desinstaló y el emulador se apagó.
- El primer intento del APK falló: compilaba también los módulos sueltos, que piden `core-splashscreen` 1.0.1, sin descargar en este computador. Con `:app:assembleDebug` compila.

## 2. La revisión antes de firmar (`revisarPublicacion.mjs`)

| Caso, en una copia | Resultado |
|---|---|
| Como está hoy, con código 3 | **No se firma:** «el código 3 es mayor que el último de Google Play (3)» sale con ✘ |
| Código 4 | Seis ✔, «Listo para firmar: 1.1.0 (4)» |
| `versionName` 1.0.2 | No se firma |
| Compilación de medición dentro de Android | No se firma: encuentra `__juego` |
| Copia vieja en Android | No se firma: no es lo recién compilado |

Una compilación con `VITE_MANOS=1` trae `creador:manos`, `manos_media` y `manos_baja`: los tres están entre lo que busca. En el clon del §4, con el código 4, `npm run build`, `npx cap sync android` y la revisión terminan en 0.
**No se ha visto correr en GitHub:** será con el próximo envío.

## 3. Los prototipos, con `npm run dev`

La [guía](../../pruebas/GUIA-PROTOTIPOS.md), seguida con el teclado y los botones reales del panel, en Chrome con la tarjeta gráfica:

| Qué | Visto |
|---|---|
| Manos: linterna, grabadora, golpe, empujar, tirar, tomar, forcejear y girar la llave | Una foto de cada gesto |
| Golpear una pared de verdad, con E | La mano llega con los nudillos |
| Variantes | Media y Ultra: la detallada (7.068 triángulos en la mano de la linterna). Baja, o la casilla del modelo liviano: 2.770. Volver atrás funciona |
| Botella | Aparece a un paso; al pasarle por encima deja su sitio |
| Escondite del 402 | «Esconderte debajo de la mesa», adentro, y afuera otra vez con E |
| Errores en la consola | Ninguno, en tres sesiones |

La escalera del comienzo es mal sitio para ver las manos: solo hay luz roja. Por eso la guía manda primero al Pasillo.

**De paso:** la bolsa de basura del pasillo del Piso 4 es una esfera negra perfecta y de cerca no parece una bolsa (`Muebles.ts`, tipo `bolsa`). Está así desde la primera versión.

## 4. Los comandos de Git, en un clon con un remoto falso

- Los cuatro commits, el envío a `sprint-5`, el avance de `main` sin fusión nueva y el envío a `main`: sin errores. Al final solo queda `?? estructura.txt`.
- Autor y responsable, los de siempre; ningún mensaje trae atribuciones.
- **Vuelta atrás:** `git revert 77b2fa7..HEAD` y `git revert -m 1 77b2fa7` dejan 0 archivos distintos de `c3e6392`, la 1.0.2 de la web.

## 5. La portada

- `public/portada.jpg`: 1200 × 630, 86 KB, SHA-256 `ca8eed09…`. Es una captura del juego en calidad Ultra: el pasillo del Piso 4 desde el sitio del menú, con el tubo del pasillo encendido y el Inquilino de pie, al fondo y a
  oscuras. El título va con la letra y los colores del menú. No sale nada experimental ni del final.
- El título mide 636 px y va centrado: se lee también en el recorte cuadrado de las vistas previas pequeñas.
- No usé `splash-bg.jpg`: muestra una criatura que no está en el juego y su procedencia sigue sin documentar.
- En la compilación, las 16 etiquetas salen completas, con direcciones absolutas, y el ancho y el alto declarados son los de la imagen. WhatsApp pide menos de 600 KB, 300 px de ancho o más y direcciones absolutas
  ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/)).
- **Falta** verla en WhatsApp y Facebook: solo se puede cuando esté publicada.

## 6. Pruebas

| Qué | Resultado |
|---|---|
| Tipos, del juego y de las pruebas | 0 y 0 errores |
| Compilación de producción | Correcta, 175 archivos (los 174 de M36 y la portada) |
| Unitarias, con el corredor propio (no es Vitest) | 905 de 905, en 59 archivos |
| Recorridos de los prototipos: `creador`, `manosM29`, `manosM30`, `instintoM31`, `escondite402` y `sonidoM29` | 23 de 23, en 7,3 min |
| Recorridos de la interfaz, con el `index.html` nuevo: `interfaz`, `idiomaEIntro` y `pantallaDificultad` | 11 de 11, en 3,8 min |

**Una salvedad:** a la 1:20 algo ajeno a mí vació los archivos de la carpeta temporal del sistema mientras corrían los 23 recorridos, y se perdió su registro línea a línea. El resultado se sabe por el código de salida de
Playwright, que fue 0. El proyecto y los respaldos no se afectaron. No se corrió la batería completa: el juego (`src`) no cambió desde M36.
