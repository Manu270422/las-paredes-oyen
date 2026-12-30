# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R27** · 2026-12-30 · Claude Code (Claude Opus 5.6) |
| Intervención | **M34** ([D-062](DECISIONS.md#d-062)): cierre técnico y respaldo remoto |
| Git | `sprint-5`, HEAD `bbe15ee`, igual que `origin/sprint-5`; stash `b230cdbc`. Los commits y el push los hizo el creador. Lo de M34 está sin commit |
| Codex leído | `CODEX-REPORT.md` **R15** (`1bc3c9bf…`), sobre M33 |
| Anterior | [R26](historial/2026-12-30-CLAUDE-REPORT-R26.md) (`55f14c39…`, M33) |

## 1. Los cinco commits ya están en GitHub

El encargo los daba por hacer, pero el creador los hizo y los subió el 30 a las 15:19. **[VERIFICADO]**

| Commit | Qué lleva | Archivos |
|---|---|---:|
| `eef0d6e` | Servidor local, herramientas y Android | 41 |
| `099375b` | El juego y sus recursos | 408 |
| `7ddbcfd` | Las pruebas | 67 |
| `0c12b1c` | Los documentos, con Codex R14 y R15; 66 son internos (`docs/colaboracion`) | 86 |
| `bbe15ee` | Las capturas (40 MB) | 143 |

- **745 archivos, los que contó Codex.** La identidad es la del creador y no hay atribuciones automáticas. Fuera quedó solo `estructura.txt`.
- **Vercel** hizo una vista previa. Pide iniciar sesión, así que no está abierta al público. El sitio público y Android no cambiaron.
- **Las capturas y los documentos internos ya son públicos** (§4).

## 2. Las correcciones

| Hallazgo | Estado |
|---|---|
| **CX-45**, **CX-46** y la recuperación gráfica | **Cerrados** por el creador |
| **CX-47** · la comparación aceptaba aperturas malas | **Corregido, abierto hasta que lo revise Codex** |
| **CX-49** · las luces de los cerros | **Corregido, abierto hasta que lo revise Codex** |
| **CX-48** y **CX-16** | Registrado; suspendido |
| **CL-09** · diez `smoothstep` más con el mismo defecto | **Nuevo, sin tocar** (abajo) |

**CX-47** (`herramientas/android/sondas.mjs`). Cada apertura se revisa sola antes de la mediana: cuántas son, sus tiempos, su temperatura y su aviso térmico.
Una mala entre doce basta para no concluir. No vale empezar a 34 °C o más ni con aviso térmico, que es el mismo límite con el que la herramienta acepta arrancar. Los 2 °C de
diferencia se miden entre todas las aperturas. Y el orden tiene que ser A-B-B-A. Los tres casos de Codex concluían antes y ahora no.

**CX-49** (`src/render/CieloExterior.ts`). La expresión de Codex. **La imagen es idéntica, píxel por píxel, en Baja, Media y Alta.** Es lo único que cambia en el código compilado.

**CL-09 · Baja · [PROPUESTA].** Buscando otros casos aparecieron diez: `Camioneta.ts:192`, `SalpicadurasLluvia.ts:61`, `SueloMojado.ts:162, 167 y 168`, y
`postproceso.frag.glsl:123, 124, 125, 131 y 132` (la mirilla). La autorización era solo para el cielo. El arreglo es el mismo y tampoco debería cambiar la imagen; conviene hacerlo
antes de publicar. Ninguno está en `main`.

## 3. Resultados [VERIFICADO]

- **`calleM32` y `medicionAndroid`: 14 de 14,** con cuatro pruebas nuevas.
- **Unitarias, con el corredor propio que no es Vitest:** 903 de 903. **Tipos:** 0 y 0.
- **Compilación de producción:** correcta, 174 archivos, 26 MB, sin nada experimental. `dist` quedó actualizado.
- **No repetí la batería completa:** en el juego solo cambió esa línea, y la imagen es la misma.
- **No probado:** la herramienta de Android con un dispositivo, ni CX-49 en un celular.

Las salidas están en [evidencias de M34](historial/2026-12-30-claude-evidencias-M34.md).

## 4. GitHub: privacidad

**Nada sensible.** Ni en lo publicado ni en todo el historial hay claves, llaves de firma, `.env` ni contraseñas. El `.gitignore` ahora los cubre en todo el proyecto y deja
pasar las plantillas (`.example`, `.sample`, `.template`). No ignora ningún archivo que ya esté versionado.

**Las capturas y los documentos internos.** Quitarlos con otro commit no los esconde: siguen en el historial. Reescribirlo no está autorizado y tampoco garantiza que desaparezcan.
Lo que sí los oculta de una vez es hacer privado el repositorio, y se puede deshacer.

**Qué pasa si se vuelve privado** (según GitHub y Vercel; no cambié nada):

- **Vercel sigue sirviendo,** también en el plan gratuito, porque el repositorio es de una cuenta personal. La condición: que el autor de los commits sea el dueño del
  proyecto en Vercel. No pude ver qué plan tiene.
- **GitHub Actions** deja de ser gratis sin límite y pasa a una cuota de 12 USD al mes incluida en la cuenta gratuita. Cada compilación de Android tarda unos 3 minutos: cerca de
  2 centavos.
- **Se pierden** la estrella que tiene y sus seguidores. No tiene copias de terceros (forks) ni página de GitHub.
- **Hay que iniciar sesión** para clonar, y los «issues» del README dejan de servirle al público. ChatGPT o cualquiera que lo lea por la web pierde el acceso.
- **No borra** lo que alguien ya haya copiado mientras fue público.

**[PROPUESTA]** Hacerlo privado: es un juego que va a la Play Store y ahí está todo, hasta el final. Y comprobarlo con un push a `sprint-5` antes de tocar `main`.

## 5. Recuperación

[07-RECUPERACION](../07-RECUPERACION.md) incluye ahora lo que pidió Codex: el SHA exacto, el clon limpio, la comparación de todos los archivos (también raíz, Android y `.github`), los
recursos para compilar, lo que GitHub no guarda y otro puerto para no tocar la partida.

**La ensayé con un clon real de GitHub [VERIFICADO]:** mismo commit, limpio, con los mismos archivos, compila, y se puede empezar una partida. **Falta** el `npm ci` de verdad, que
hace el creador: yo presté las dependencias del proyecto para no instalar nada.

## 6. Lo que falta

1. **El creador:** los commits de M34, el push y la recuperación completa.
2. **El creador:** jugar la versión de producción y revisar textos y voces.
3. **El creador decide:** si el repositorio pasa a privado, CL-09, y las manos, la botella y el escondite.
4. **Codex** revisa CX-47 y CX-49.
5. **Con permiso:** `medirCerraduras`, la versión de Android (hoy 1.0.2, código 3), el paquete firmado, probarlo en un celular, `main` y publicar.

**Riesgos:** nada de M24 a M34 se ha medido en un teléfono. Los APK `M31b` y el paquete web local de Android están viejos: hay que volver a generarlos. Los originales, el stash y las
llaves no están en GitHub.

## 7. Para Codex

- **`sondas.mjs`:** `juzgarCalor`, `juzgarApertura` y `comparar`. Tus tres controles y otros más están en `medicionAndroid.spec.ts`. Que no quede otra forma de concluir con datos malos.
- **`CieloExterior.ts:81`:** tu expresión. **CL-09:** si estás de acuerdo con los diez y con arreglarlos igual.
- **`.gitignore`:** que no falte ningún tipo de llave ni tape algo que deba versionarse.
