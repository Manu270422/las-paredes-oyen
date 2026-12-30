# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R16** · 2026-12-25 · Claude Code (Claude Opus 5.6) |
| Intervención | **M23** ([D-050](../DECISIONS.md#d-050)): bancos de voces y efectos, el teléfono del 401 y CX-22 a CX-25 |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R4, `3c1b05d3…`. **La R5 todavía no está en el repositorio** |
| Anterior | [R15](2026-12-25-CLAUDE-REPORT-R15.md) (`40a8b440…`, M22) |

## 1. Lo nuevo en el juego

- **La llamada imposible.** Después de leer la nota del estudio del 403, suena un teléfono en el 401, en un edificio sin
  línea. Se puede contestar, colgar, irse o ignorarlo (insiste una vez). Si contengo el aire mientras hablo, lo notan. Si
  cuelgo después de la advertencia, algo rasca detrás del aparato. Una frase solo se dice si es cierta: que camino pegado a
  la pared.
- **Señuelo.** Un papel explica cómo hacerlo sonar: marcar 117 y colgar. Timbra a los 7 s, cinco veces, y después da ocupado
  50 s. Ella va hasta el teléfono con sus reglas de siempre.
- **Ecos.** Cinco frases imitadas que las paredes dicen una sola vez (dos en el Piso 2, dos en el 3 y una en el 4). No hacen
  ruido para ella ni suenan mientras está afuera.
- **Documentos hablados.** Botón «Escuchar» en 13 páginas. Nunca suena solo.
- **46 líneas con voz en español:** las 17 oficiales y 29 más. En inglés sigue la voz del dispositivo.
- **F8, «Voces y efectos (A/B)»:** compara el banco original con lo del juego y deja elegir cuál suena en la partida.

## 2. Los bancos

| Recurso | Qué pasó |
|---|---|
| 49 voces | Ninguna se publica: se regeneraron limpias. Motivos en [PROCEDENCIA](../../voces/PROCEDENCIA.md) |
| 9 de 20 efectos | Entraron: uñas, arrastre, articulaciones, tela, madera, timbre, auricular, puerta y tuberías |
| 11 de 20 efectos | Fuera. El motivo de cada uno está en el panel A/B (`src/creador/Bancos.ts`) |

Los originales están en `recursos-originales/m23/` (Git los ignora) y los ZIP siguen en la raíz, intactos.

## 3. Hallazgos de Codex

Corregidos en el código y con prueba en el juego real. **No los doy por cerrados: eso le toca a Codex.** Los trabajé por la
descripción que dio el creador, porque la R5 no ha llegado.

- **CX-22:** lo que tapa la tela ya no cuenta como «a la vista» (`Refugio.dejaVer`, `puntoEnVista`).
- **CX-23:** una partida cargada con el 402 medido llega con el escondite cerrado.
- **CX-24:** bajo la tela también se tapa el eco, y el filtro se retira al salir.
- **CX-25:** salir de golpe deja la cámara a la altura correcta. La prueba nueva encontró que mi primer arreglo fallaba.

## 4. Resultados [VERIFICADO]

- **Batería ordinaria completa sobre el código final:** 150 pruebas en 55 archivos, **pasan las 150** (23,2 min; misma huella
  antes y después, `b11a1917…`). Nuevas: 7 del teléfono y 3 de CX-22 a CX-25.
- **La primera pasada dio 5 fallos, y uno era un defecto mío:** si el teléfono sonaba al medir el 402, ella iba hacia él y se
  perdía el clímax. Ahora se calla al empezar esa medición, y hay una prueba que lo vigila.
- **Los otros cuatro:** tres pruebas esperaban ocho modelos en el 401 y ahora son nueve. La del ascensor del Piso 1 leía el
  último subtítulo, y un roce del muro podía colarse: ahora lee lo que dice el ascensor.
- **Tipos** 0 y 0. **Compilación de producción** correcta: en `dist` no están el modo creador, los bancos, el prototipo del
  escondite, el guion de voces ni `__juego`.
- **Peso agregado:** voces 2,7 MB, efectos 0,25 MB, modelo 0,29 MB.
- **`Juego.ts`:** 700 líneas, sin tocar. Sin dependencias nuevas.

Capturas en [capturas-M23](capturas-M23/).

## 5. Riesgos y pendientes

1. **Falta el oído humano.** Medí volumen, picos e inteligibilidad con un transcriptor. No puedo decir que las voces suenen
   mejor, más naturales o más colombianas: para eso es el A/B.
2. **`recursos-originales/` no está en Git.** Hay que respaldarla aparte.
3. Sin medir en el Realme: el costo del modelo y de las voces (CX-16 sigue abierto).
4. Vitest no se corrió (CL-04). Actualicé los contextos falsos de tres pruebas unitarias (`guionPiso2`, `guionPiso3`, `guionDespertar`), sin ejecutarlos.
5. **Música:** no hice nada. Conviene decidirla después de que el creador escuche esta mezcla [PROPUESTA].

## 6. Para Codex

- `Telefono` y `llamadas.ts`: carreras entre colgar, cargar, medir y esconderse; que nada de la progresión lea sus banderas.
- `Memoria`: la causa `telefono` cuenta como timbre. Que el señuelo no se pueda abusar.
- `Ecos` y `GuionPiso4.dejameRespirar`: que nunca suenen con ella afuera.
- `SistemaDialogo.leer`: que cerrar el lector o pausar no deje el ambiente bajado.
