# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R30** · 2026-12-31 · Claude Code (Claude Opus 5.6) |
| Intervención | **M37** ([D-065](../DECISIONS.md#d-065)): versión oficial, Google Play y prueba de los prototipos |
| Git | `sprint-5`, HEAD `77b2fa7`, igual que `origin/sprint-5` y `origin/main`; stash `b230cdbc`. Lo de M37 está sin commit |
| Codex leído | `CODEX-REPORT.md` **R18** (`ca75e7e0…`), sobre M36 |
| Anterior | [R29](2026-12-31-CLAUDE-REPORT-R29.md) (`84e25f9e…`, M36) |

**La 1.1.0 está lista para guardar y publicar. Para Google Play falta que el creador confirme el código 4** y pruebe el paquete en un teléfono. El juego (`src`) no cambió.

## 1. Estado de los hallazgos

| Hallazgo | Estado |
|---|---|
| **CX-47** y **CX-50** · la herramienta de Android | **Cerrados** por el creador |
| **CX-51** · la web publicada dice «0.1.0» y Android, 1.0.2 (3) | **Corregido en C:, sin commit.** Falta el `versionCode` y publicarlo |
| **CL-10** y **CL-11** | Aplazados |
| **CX-16** y **CX-48** | Suspendido; registrado |

**Un error mío de M36.** Escribí que el paquete se firmaba en Android Studio y no vi que `.github/workflows/android-release.yml` ya lo firma con cada envío a `main`. Por eso la publicación de la web generó un paquete con
código 3, que no sirve. Lo señaló Codex. Los documentos quedaron corregidos.

## 2. La versión [VERIFICADO]

- `package.json`, `package-lock.json` y `versionName`: **1.1.0**. El manifiesto declara la app como juego.
- **`versionCode` sigue en 3 a propósito,** hasta que el creador confirme el 4. El comando está en [LANZAMIENTO §3](../../lanzamiento/LANZAMIENTO-1.1.0.md).
- El menú dice «Versión 1.1.0+77b2fa7» en la web de producción y en Android, visto en el emulador.

## 3. GitHub Actions y Google Play

**Dos cambios en el flujo, sin tocar llaves, secretos ni identificador:**

- **El menú de Android dirá el commit de verdad.** Antes habría dicho «+local».
- **Una revisión antes de firmar** (`herramientas/android/revisarPublicacion.mjs`): la versión, el código, que lo de adentro sea lo recién compilado y que no haya prototipos. Si algo falla, no hay paquete: con el código 3, ya no
  sale otro. Se probó con cinco casos, uno bueno y cuatro malos.

**[HIPÓTESIS]** La corrida completa en GitHub saldrá bien: se ensayó aquí todo menos la firma, y la firma ya funcionó en cuatro corridas. Se confirma con el próximo envío.

**No cambié,** aunque convendría después: el flujo usa `npm install` y no `npm ci`.

## 4. Los prototipos [VERIFICADO]

La [guía](../../pruebas/GUIA-PROTOTIPOS.md) dice cómo abrirlos en local, dónde ir, los controles y cómo volver a lo normal. La seguí paso a paso: manos con sus dos variantes, grabadora, golpe, gestos, botella y escondite funcionan sin
errores. **Siguen fuera de producción:** no hizo falta cambiar ninguna configuración.

## 5. Al compartir el enlace [VERIFICADO en la compilación]

`index.html` lleva las etiquetas Open Graph y de X, y `public/portada.jpg`, una imagen de 1200 × 630 y 86 KB. Es una escena real del Piso 4 con el Inquilino a contraluz, sin prototipos ni nada del final. No usé la imagen de carga:
muestra una criatura que no está en el juego y no se sabe de dónde salió. **La vista previa solo se verá después de publicar.**

## 6. Lo que decide o confirma el creador

1. **El código más alto en Play Console.** Si es 3, se usa el 4.
2. **La portada,** `public/portada.jpg`: si le gusta.
3. **Guardar y publicar** con los comandos de [LANZAMIENTO §3](../../lanzamiento/LANZAMIENTO-1.1.0.md). Un solo envío a `main` publica la web y genera el paquete.
4. **El certificado de subida:** que coincida con el del paquete (§6 B).
5. **En qué teléfono** se valida. El Realme sigue suspendido.
6. **Qué prototipos entran** al juego, después de probarlos.

**Riesgos que quedan**

- Ningún teléfono real ha corrido esta versión, y Safari en iPhone no se ha probado.
- Al publicar, la 1.0.2 deja de estar a un paso en Vercel. La vuelta atrás con Git se ensayó y la deja idéntica.
- La nota «tu partida se conserva» se quitó de las novedades de Google Play hasta verla en un teléfono.

## 7. Pruebas

| Qué | Resultado |
|---|---|
| Tipos, del juego y de las pruebas | 0 y 0 errores |
| Unitarias, con el corredor propio (no es Vitest) | 905 de 905 |
| Recorridos de los prototipos | 23 de 23 (se sabe por el código de salida: el registro se perdió) |
| Recorridos de la interfaz, con el `index.html` nuevo | 11 de 11 |
| Producción: versión, etiquetas, F8, `__juego` y errores | Correcto |

No se corrió la batería completa: nada de `src` cambió desde la de M36. El detalle está en las [evidencias de M37](2026-12-31-claude-evidencias-M37.md).

**Observación menor, sin tocar:** la bolsa de basura del pasillo del Piso 4 es una esfera negra perfecta. Está así desde la primera versión.

## 8. Para Codex: revisión focalizada

- **`revisarPublicacion.mjs`** y los dos cambios de `android-release.yml`: que no haya forma de firmar un código repetido ni un prototipo, y que ningún secreto quede a la vista.
- **[LANZAMIENTO-1.1.0](../../lanzamiento/LANZAMIENTO-1.1.0.md):** los comandos de §3 y §4, y los pasos de §6.
- **`index.html`:** las etiquetas y la imagen.
- **[GUIA-PROTOTIPOS](../../pruebas/GUIA-PROTOTIPOS.md):** que lo que promete sea lo que hace el código.
