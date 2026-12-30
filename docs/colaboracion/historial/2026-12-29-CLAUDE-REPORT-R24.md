# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R24** · 2026-12-29 · Claude Code (Claude Opus 5.6) |
| Intervención | **M31** ([D-058](../DECISIONS.md#d-058)): «El instinto de supervivencia». Proyecto en `C:`, Codex R13, herramienta y APK para el Realme, prototipos en F8 y un defecto viejo de El Inquilino |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R13 (`5507a881…`) |
| Anterior | [R23](2026-12-29-CLAUDE-REPORT-R23.md) (`57a9f184…`, M30) |

## 1. Lo que falta: el teléfono

**No hay ninguna medición en el Realme C55.** No ha estado conectado. La herramienta y los APK corregidos están listos, y la sesión completa se
ensayó en un emulador ([plan](../../pruebas/plan-android-M31.md)). CX-16 sigue abierto y **las manos no van a producción**.

## 2. El proyecto ya se trabaja desde `C:`

Copia completa y verificada: 11 554 archivos idénticos, y Git con el mismo commit, ramas y stash. `D:\JuegoDeTerror` quedó sin tocar. Solo cambié
las rutas de `CLAUDE.md`, `AGENTS.md` y la bitácora. No hubo errores de lectura nuevos.

## 3. Hallazgos de Codex R13

Corregidos y con prueba en el juego real. **Siguen abiertos hasta que el creador los cierre.**

| Hallazgo | Arreglo |
|---|---|
| **CX-45** | Una pulsación de la palanca mueve la mano una vez, mire donde mire. Los dos sonidos salen con el mismo gesto, y él los oye como antes |
| **CX-46** | La mano suelta la cerradura al morir, cargar, cambiar de piso o salir al menú, y la conserva en pausa. Probado en las tres cerraduras de la calle |
| **CX-47** | La medición separa la pantalla inicial, del primer toque al primer cuadro jugable, y la carga y el primer dibujo de las manos. Comprueba en cada cuadro qué modelo se ve; sin el que toca en el 95 %, la corrida no vale. `tanda` hace sola el orden A-B-B-A |
| **Tarjeta gráfica** | En un viaje o un documento ya no dice «Puse la pausa». La pausa queda pendiente hasta recuperar el control, con su propia cuenta, aparte de la del audio |

## 4. Prototipos, solo en F8

- **La mano va con lo que mueve.** Si abro despacio, acompaña la hoja; de pie, un empujón y la suelta. Con los cajones, igual. No los empuja ni
  los espera.
- **Cambiar de gesto ya no es un salto.** La izquierda se movía de 35 a 42 cm en un solo cuadro; ahora, de 8 a 10. Y al girar muy rápido la
  linterna ya no se tuerce hasta 57°, que dejaba el antebrazo suelto: 29° como mucho.
- **Una botella vacía** que suena si la rozo. Caminando se cae, rueda y él la oye. Agachado, casi nada. Si la tumba él, la oigo yo. No me frena ni
  atraviesa paredes.

## 5. Un defecto viejo de El Inquilino, corregido con permiso ([D-059](../DECISIONS.md#d-059)) [VERIFICADO]

**Si estaba parado escuchando y sonaba algo lejos, no iba.** Un ruido a 9 m lo atraía 40 de 40 veces cuando caminaba y **0 de 40** parado:
calculaba el camino, pero a los 0,4 s elegía un punto al azar y lo borraba. Estaba así desde la v0.1, también con mis ruidos medianos y con los
señuelos. **Ahora va 40 de 40 en los dos casos.** Es una condición en `EstadoInvestigando`; no cambia lo que oye, a qué distancia, su velocidad ni
cuándo caza. Si algo suena sin parar donde ya está, no se queda pegado ([estudio](../../propuestas/E1-escondites-respiracion-muebles.md), §12).

**Se va a notar jugando:** los señuelos sirven siempre, y él es más certero. La medición del final con el robot (`medirCerraduras`, de octubre) se
hizo con el defecto. No la repetí porque no está autorizada.

## 6. Resultados [VERIFICADO]

- **Batería ordinaria completa, con el código final: 272 de 272,** en 76 archivos y 26 minutos, desde `C:`. El código tiene la misma huella antes
  y después (`02f8dc02…`). Es todo menos `medirCerraduras` y `medirDerrumbe`.
- **Otra batería, antes del arreglo de §5: 270 de 271.** La que falló es un **defecto de la prueba** (`robustezM20`, un error suelto en un cuadro): miraba
  la lista de errores antes de que llegara el aviso. No la vi repetirse aislada (3 de 3), así que la causa es lo más probable, no algo demostrado. Ahora
  cuenta el error también dentro de la página, y exige lo mismo.
- **Unitarias, con el corredor propio que no es Vitest:** 893 de 893, en 58 archivos.
- **El Inquilino:** salvo `EstadoInvestigando` y una consulta en `Entidad`, `src/ia` y `src/jugador` son idénticos a M30. **B3** pasa en la batería. **B4:**
  2 400 retiradas, 0,301 m por su cuenta como mucho y ninguna caza. **B5:** 1 040 encuentros y ninguna desaparición a la vista. Las dos, con el arreglo puesto.
- **Tipos** 0 y 0. **Compilación de producción** correcta, 26 MB; en `dist` no están el modo creador, el escondite, las manos ni la botella.
- **`Juego.ts`:** 700 líneas. `package.json`, `package-lock.json` y `estructura.txt`, iguales a M30. Guardado en la v8. Sin dependencias nuevas.
- **Originales intactos:** los 128 archivos de `recursos-originales/`.
- **La herramienta del teléfono, ensayada en un emulador:** cuatro bloques A-B-B-A, con las manos en el 100 % de los cuadros en B y en ninguno en A.
  Dijo «NO CONCLUYE», como debía: el emulador varía demasiado. Sus números no dicen nada del teléfono.

### Los dos APK

| Etiqueta | Bytes | SHA-256 |
|---|---:|---|
| `M31b-sin-manos` | 27 074 580 | `7bac4ad9f1041c9db1a2331169ad9334fbe284485bcf315a4350ea594f9f3173` |
| `M31b-con-manos` | 28 285 055 | `79998a70b72358e1f33169651f0197675925411e2826b75766574d4173b88ece` |

Mismo código (`fuenteSha256` `b88ecdcf…`), compilados después de la batería final. Por dentro, el segundo solo añade las manos y sus dos modelos.
Reemplazan a los `M31-…` de la tarde. Se instalan como «Paredes PRUEBA», al lado de la app normal.

## 7. Riesgos que quedan

1. **Nada de M24 a M31 se ha medido en un teléfono** (CX-16).
2. **Un «Target crashed» sin explicar.** Una vez, al empezar, se cerró la página de una prueba de CX-46. No se repitió en ninguna de las corridas
   siguientes y la memoria se mantuvo estable. La causa no está demostrada.
3. **La mano no agarra la perilla exacta:** queda un poco a la izquierda, para no tapar el centro de la mira.
4. **No puedo oír.** El vidrio de la botella es sintético y solo lo puede juzgar una persona.
5. **La USB** sigue sin reparar, por decisión del creador. **Vitest no se corrió** (CL-04).

## 8. Decisiones que esperan al creador

- **Conectar el Realme.**
- **Jugar con el arreglo de §5** y decir si quedó demasiado difícil. ¿Autoriza repetir `medirCerraduras`?
- ¿Se cierran CX-45, CX-46, CX-47 y lo de la tarjeta gráfica?
- **Probar en F8** las manos y la botella. ¿La botella da para ponerla en algún piso?
- Las de antes: el escondite del 402, los textos de El último turno, las voces de M25 y M26, los golpes de M27 y «Una de más».

Capturas en [capturas-M31](capturas-M31/).

## 9. Para Codex

- **CX-46:** `Manos.cerrojo` y su tarea en el programador. Morir justo en el cuadro en que la cerradura cede.
- **`Manos.seguir`:** una puerta que él cierra mientras la llevo, y un cajón que cambia de piso a media apertura.
- **`sondas.mjs`:** que `juzgarManos` y `comparar` no puedan dar por buena una corrida dudosa.
- **`Roce.ts`:** que la botella no llegue nunca a la compilación publicada ni al guardado.
- **§5:** `Entidad.vaAOtraParte`. Si algún guion contaba con que olvidara el ruido, y un encuentro que lo interrumpe a mitad de escuchar.
