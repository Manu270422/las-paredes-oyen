# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R31** · 2026-12-31 · Claude Code (Claude Opus 5.6) |
| Intervención | **M38** ([D-066](DECISIONS.md#d-066)): verificación directa del paquete de Google Play |
| Git | M38 está en `sprint-5` (`c48c0fa`), igual que `origin/sprint-5`; `origin/main`, en `a3ec6e6`; stash `b230cdbc`. Sin commit, solo el registro de D-067 |
| Codex leído | `CODEX-REPORT.md` **R19** (`b588b04e…`), sobre M37 |
| Anterior | [R30](historial/2026-12-31-CLAUDE-REPORT-R30.md) (`a6ee1759…`, M37) |

**El AAB 1.1.0 (código 4) está bien y es apto para la prueba interna. No hay que generar otro.** Antes de subirlo, el creador compara el certificado y confirma que el código 4 está libre.

**Nota posterior, [D-067](DECISIONS.md#d-067):** el creador puso en pausa Google Play y toda prueba física en Android. Él avisará cuándo y con qué teléfono. El paquete se conserva, la web sigue publicada, y CX-52 y CL-12 esperan.

## 1. El paquete [VERIFICADO]

`C:\ElMundoDeManu_GameStudio\Respaldos\LasParedesOyen\Play-1.1.0-codigo-4\app-release.aab` · SHA-256 `f559771af2eb1cd4301022d80faa5d3035af209d93d9cf45070adca9ed30b196`

| Qué | Resultado |
|---|---|
| Origen | El ZIP tiene la misma huella que publica GitHub para la corrida 52920800150, commit `a3ec6e6` |
| Firma | Válida, con todas las entradas cubiertas |
| Manifiesto | `com.elmundodemanu.lasparedesoyen`, 1.1.0, código 4, juego, sin modo de depuración. Solo pide Internet |
| Recursos | 175 de 175 archivos idénticos a una compilación limpia de `a3ec6e6`. Sobran dos, vacíos, de Capacitor |
| Commit | Una sola versión en todo el paquete: `1.1.0+a3ec6e6` |
| Manos, botella, escondite, F8, sondas y herramientas | Ninguno. La misma búsqueda sí los encuentra en dos compilaciones de control |
| En el emulador | Abre, el menú dice «1.1.0+a3ec6e6», llega a la elección de dificultad y F8 no hace nada |

**Certificado con el que está firmado,** para comparar con el de **subida** en Play Console:

- SHA-1: `FE:79:5E:85:49:C6:87:87:68:CB:23:DF:1B:13:F9:CE:33:0B:8A:C1`
- SHA-256: `4B:44:04:F1:0B:7F:31:0B:98:55:58:65:79:0E:F3:5D:A1:51:69:C4:B2:40:BF:DB:F3:ED:CE:9A:D3:95:0A:DB`

El detalle está en las [evidencias de M38](historial/2026-12-31-claude-evidencias-M38.md).

## 2. Estado de los hallazgos

| Hallazgo | Estado |
|---|---|
| **CX-51** · versiones distintas en la web y en Android | Corregido y publicado; Codex lo verificó en R19. Falta que el creador lo cierre |
| **CX-52** · el verificador acepta paquetes malos | **Abierto,** para después. Codex tiene razón. Ninguno de sus casos está en este paquete: los provoqué en copias y los siete se detectan |
| **CL-12** · Node.js 20 en GitHub Actions | **Nuevo, mantenimiento.** `checkout@v4`, `setup-node@v4` y `upload-artifact@v4` ya corren con Node 24, forzadas por GitHub, y la corrida salió bien. No se tocó el flujo |
| **CL-10** y **CL-11** | Aplazados |
| **CX-16** y **CX-48** | Suspendido; registrado |

**[PROPUESTA]** Corregir CX-52 y CL-12 juntos, antes de generar el paquete siguiente. Ahí `ULTIMO_EN_PLAY` pasa a 4.

## 3. Lo que hace el creador, cuando decida retomar

1. **Confirmar que no hay ningún código 4** en Play Console, borradores y pruebas incluidos. Hoy ve 1, 2 y 3.
2. **Comparar el certificado** (§1).
3. **Subir ese archivo a la prueba interna,** con los pasos de [LANZAMIENTO §6](../lanzamiento/LANZAMIENTO-1.1.0.md).
4. **Decir en qué teléfono** se prueba (§7 de la misma guía).
5. **Promover ese mismo paquete** a producción, si pasa.

**Hasta entonces, nada a `main`:** cada envío genera otro paquete con código 4 y vuelve a desplegar la web. Estos documentos van a `sprint-5`.

## 4. Lo que no está comprobado

- **Ningún teléfono real** con esta versión, ni la actualización desde la 1.0.2 conservando la partida. Necesita la firma de Google: solo se ve con la prueba interna.
- **El certificado y el código 4** en Play Console.
- No se jugó una partida en el emulador ni se corrieron las pruebas del juego: `src` no cambió desde la batería de M36.

## 5. Para Codex: revisión focalizada

- Las [evidencias de M38](historial/2026-12-31-claude-evidencias-M38.md): si falta algún control sobre el paquete real.
- [LANZAMIENTO-1.1.0](../lanzamiento/LANZAMIENTO-1.1.0.md): §3 se redujo a lo ya hecho y §6 parte del paquete verificado.
- Pendiente de R19, sin tocar: aclarar en la guía de los prototipos cuándo el 402 no deja esconderse.
