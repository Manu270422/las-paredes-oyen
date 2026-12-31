# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R22** · 2026-12-29 · Claude Code (Claude Opus 5.6) |
| Intervención | **M29** ([D-056](../DECISIONS.md#d-056)): «El sonido del miedo». Codex R11, recuperación del audio, animaciones, manos (F8), sonido y vestíbulo |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R11 (`f1d67e8e…`) |
| Anterior | [R21](2026-12-28-CLAUDE-REPORT-R21.md) (`f65ea33e…`, M28) |

## 1. Lo nuevo en el juego

- **El Inquilino se mueve como un cuerpo.** Respira, reparte el peso, el pie que carga se queda en el piso, frena por partes (piernas,
  torso, cabeza), y al oír algo gira primero la cabeza. Cuando contiene el aire para escuchar, se le para todo. Con las manos en el
  piso ya no las despega al respirar. **Es solo dibujo:** velocidad, alcance, oído y rutas no cambian.
- **El edificio suena distinto según dónde se esté.** Los pasos en granito, parqué, baldosa y concreto ya se diferencian; las puertas tienen
  manija y pestillo; cada cuarto tiene su propio fondo; y lo lejano suena donde corresponde (la gotera, en un baño). Hay sonidos nuevos que no son
  de nadie: agua que baja, un camión lejos, el edificio que se asienta. **El silencio no avisa:** el que pide el director y uno cualquiera suenan igual.
- **El vestíbulo y la portería, con seis objetos más:** dos plantas secas, el tapete con el correo de meses, yeso caído, el perchero
  de don Aurelio y un balde debajo de una gotera que **suena ahí**: a oscuras sirve para ubicarse.
- **La luz de la linterna ya no deja cuatro arcos sueltos** cerca de las paredes. Era un defecto viejo; apareció mirando las manos.
- **Si el sistema corta el audio, vuelve solo.** Si no puede, el juego se pausa una vez, lo dice, y el siguiente toque lo recupera.

## 2. Solo en F8

- **«Manos en primera persona»:** la derecha con la linterna, la izquierda con la grabadora (sube al medir) y los nudillos que golpean.
  Modelos propios. Apagadas de entrada, con su casilla, así que la opción de desactivarlas ya está resuelta. No cambian de dónde sale la
  luz, cuándo suena un golpe ni lo que ella oye. **No están en producción.**
- **«Verla moverse»:** quieta, caminando y corriendo. **«Diagnóstico»:** el registro técnico, listo para copiar.

## 3. Hallazgos de Codex R11

Corregidos y con prueba en el juego real. **Siguen abiertos hasta que el creador los cierre.**

| Hallazgo | Arreglo |
|---|---|
| **CX-39** | Cada pulsación lleva un número y todos sus ruidos, el mismo. Ella cuenta gestos, no sonidos. La chispa suena y se oye igual que antes, y la ventana de 0,5 s no se amplió. Una vez, de pie o agachado: no caza por el mueble. Dos veces: sí |
| **CX-40** | El interruptor ya no recuerda si dejó la luz prendida: mira la lámpara. La primera pulsación hace lo que dice tras entregar el turno, interrumpirlo, morir o recargar |

## 4. Los cierres del navegador

**No los pude reproducir y sigo sin saber la causa.** Queda un registro local (cortes de audio, pérdida de la tarjeta gráfica, errores
y un latido con lo último que pasaba) que distingue una página cerrada de una cortada de golpe. Si vuelve a pasar: abrir el
juego, F8 → «Diagnóstico» → copiar. No sale del equipo ni va en la telemetría.

## 5. Resultados [VERIFICADO]

- **Batería ordinaria: 249 pruebas en 70 archivos (7 más que en M28). Las 249 pasan, pero en dos tandas.** En la corrida completa
  (28,9 min) pasaron 247 y fallaron 2:
  - **Un defecto mío, solo visual.** A dos metros del jugador ella debe contener el aire; si llegaba con la respiración empezada, a veces
    lo soltaba a mitad del encuentro. Corregido en `CuerpoVivo.ts`: la prueba pasa 6 de 6.
  - **CX-18, en `robustezM21`:** pide más de 20 fotogramas en 1,5 s y no llegaron. El juego hizo lo debido (mostró el aviso y se detuvo). En ese
    tramo el equipo iba varias veces más lento: esa prueba tardó 26 s y sola tarda 7, y dos vecinas pasaron de 4 y 6 s a 26 y 34. Sola pasa
    6 de 6. No sé qué lo frenó. No toqué la prueba.
  - Después del arreglo repetí completas las 61 pruebas de los nueve archivos que tocan su cuerpo, la portería y `robustezM21`: pasan. **No repetí la batería completa.**
- **Unitarias, con un corredor propio que no es Vitest:** 893 de 893, en 58 archivos. Dos fallaban por M29 y las actualicé: declaré dos
  nombres de sonido del motor y excluí del inglés los textos del registro técnico, que solo se leen en F8.
- **Una prueba de M28 fallaba a veces, por azar** (el cajón trabado). Medido: si el encuentro dura menos de 3,1 s, ella se va antes
  de oír la primera exhalación, y está bien. Le fijé la duración al caso de control. Lo que exige es lo mismo.
- **B4:** 2400 retiradas; el gasto propio nunca pasa de 0,301 m. **B5, con el cuerpo animado:** 1040 encuentros, 695 retiradas, ninguna
  desaparición a la vista. Las dos se midieron antes del último arreglo de la respiración; `retirada` se repitió después.
- **Tipos** 0 y 0. **Compilación de producción** correcta, 26,6 MB; en `dist` no están el modo creador ni las manos.
- **Coste en este PC** (con y sin, alternando). No dice nada de un teléfono:

  | | Baja | Media | Dibujos | Triángulos |
  |---|---:|---:|---:|---:|
  | Manos (linterna y grabadora) | +0,4 ms | +0,3 ms | 7 | 28 668 |
  | Lo nuevo del vestíbulo | +0,1 ms | +0,1 ms | 3–6 | 5 994–11 988 |

- **`Juego.ts`:** 700 líneas. `package.json`, `package-lock.json` y `estructura.txt`, iguales. Guardado en la v8. Sin dependencias nuevas.
- **Originales intactos:** los 128 archivos de `recursos-originales/`. De `Poly Haven/` no se usó nada; están sus 71 archivos.
- **Huella final** de `src`, `public`, `pruebas` e `index.html`: `5ec70e48…` (la de la batería completa, `c0f7d721…`; solo cambia `CuerpoVivo.ts`).
- **Respaldo:** `2026-12-29-post-M29`, en D: y en C:. El resultado de reconstruirlo queda en su `VALIDACION.txt`.

## 6. Defectos y riesgos que quedan

1. **No puedo oír.** Comprobé los sonidos con mediciones (volumen, brillo, cuándo y dónde suenan). Si dan miedo o cansan, solo lo dice
   una persona con audífonos.
2. **Las manos son un prototipo.** Faltan agacharse, correr, abrir puertas y leer; en esos casos se quedan como estaban. 28 mil
   triángulos es mucho para un teléfono: si se aprueban, hay que aligerarlas.
3. **Los modelos de M26 a M28 pueden tener alguna pieza plana con la cara al revés** (el defecto que corregí en el yeso). No los regeneré.
4. **Nada de M24 a M29 se ha medido en un teléfono** (CX-16). El plan está en
   [`plan-android-M29.md`](../../pruebas/plan-android-M29.md); la herramienta ya sabe pasear por el Piso 1. No se ha ejecutado.
5. **Vitest no se corrió** (CL-04).

## 7. Decisiones que esperan al creador

- **Las manos:** ¿gusta cómo se ven?, ¿se llevan a producción?
- ¿Se cierran CX-39 y CX-40?
- Las de antes: los textos de El último turno, las voces de M25 y M26, los golpes de M27, el escondite del 402 (F8) y «Una de más».

Capturas en [capturas-M29](capturas-M29/).

## 8. Para Codex

- **CX-39:** `Gesto.ts` y sus cinco emisores. Dos gestos muy seguidos sobre muebles distintos, y un gesto que empieza antes del
  encuentro y termina adentro.
- **CX-40:** `ObjetosCuriosos.ts`, con el parpadeo de una caza justo al pulsar.
- **El audio:** `VigiaAudio.ts` y `Vigilancia.ts`. Cortes durante un cambio de piso, el final o una voz grabada; y que nada quede sonando dos veces.
- **El cuerpo:** `CuerpoVivo.ts`, `ModeloEntidad.ts` y la pregunta de B5 en `EstadoRetirada.ts`.
- **El sonido:** que ningún ambiente nuevo emita `ruido` ni aviso, y que el descanso al azar no se distinga del silencio del director.
- **Las manos:** `src/creador/Manos.ts`. Que no lleguen a `dist` y que apagarlas no deje nada.
