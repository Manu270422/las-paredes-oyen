# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R18** · 2026-12-26 · Claude Code (Claude Opus 5.6) |
| Intervención | **M25** ([D-052](../DECISIONS.md#d-052)): «No estás solo». Codex R7, puertas con llave (B3), la mirilla, el 302 y el silencio |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R7 (`6cd7c47d…`) |
| Anterior | [R17](2026-12-25-CLAUDE-REPORT-R17.md) (`8cf4d632…`, M24) |

## 1. Lo nuevo en el juego

- **La mirilla**, en las seis puertas de los pisos 3 y 4. Se ve el pasillo de verdad, curvo y oscuro hacia el borde, y casi
  siempre está vacío. Una vez en cada piso, si uno se encierra, tocan. En el Piso 4 una mujer pide: «No mire por la mirilla.
  Por favor, no mire». En el 3 los golpes suenan muy abajo y nadie habla. A la criatura solo se la ve si de verdad está en ese
  pasillo. Se sale en un cuadro, también con los dedos.
- **El 302, el cuarto de Andrés.** Era un cuarto vacío con un bloque por cama. Ahora tiene cama de hierro, colchón manchado, una
  regla pintada en el muro, juguetes en fila, dibujos, una cenefa de ovejas rota y estrellas en el techo que guardan la luz de la
  linterna. El oso lleva la manilla de la Clínica S. Gabriel. Objetivos, colisiones y rutas, iguales.
- **Dos acontecimientos ahí:** una canica que siempre termina contra la misma pared y una caja de música a la que le falta la
  última nota.
- **Silencio de verdad.** Después de cada acontecimiento pasan de 22 a 45 s sin otro, sin eventos del director ni crujidos, y ella
  se queda quieta en el muro si no ha oído nada. Hasta el siguiente pasan de 75 a 330 s. **El silencio no protege.**
- **Créditos** de Kokoro-82M y Poly Haven, y una página de licencias dentro del juego.
- **Escondite del 402** (solo desarrollo): la explicación sale una vez y con la tecla de cada control. Mismas reglas.
- **F8 → «El edificio recuerda»:** trece botones en el Piso 4 y trece en el 3.

## 2. Hallazgos de Codex R7

Corregidos y con prueba en el juego real. **No los doy por cerrados.**

| Hallazgo | Arreglo |
|---|---|
| **CX-30** | Un solo orden: escena de la historia, medición, teléfono, cinta o caja de música, comentarios. La cinta no empieza si algo va antes, y si ya corría se detiene ella, sin cortar la otra voz. Probado en ambos órdenes y con el 117 |
| **CX-31** | Parar la cinta cancela los golpes que faltaban. Cuenta como oída cuando termina la última frase |
| **CX-32** | Ni comentarios ni estrés en una escena protegida; al volver la calma, la cuenta empieza de cero |
| **Riesgo: la cinta como distracción** | Medida en 40 simulaciones de 150 s. Con ella en el muro, una cinta la retiene 68 s (el teléfono, 50). Repetirla la retiene casi siempre, pero obliga a volver a la mesa donde ella está. Con ella ya afuera casi no sirve. **No puse límites** |
| **Riesgo: ritmo con excepciones** | El espejo y la caída del 403 siguen sin esperar toda la pausa (uno contesta a lo que hace el jugador; la otra ocurre una vez), pero ya respetan el silencio |

No toqué el crujido que cae en un salto de pose (27 de 300): Codex lo dejó sujeto a que se note, y nadie lo ha notado.

## 3. La criatura: B3 hecho, B4 y B5 aplazados

- **No cruza ni abre una puerta con llave.** Antes la forzaba y la dejaba sin llave. Ahora se queda del otro lado y a los 9 s se
  rinde.
- **No aparece donde la historia tiene cerrado:** el 402 hasta que uno lo abre, y los cuartos de servicio. Vale para el cuerpo y para
  la silueta. La única excepción es el clímax del 402.
- **Una ruta vieja no vale.** Cada paso se vuelve a comprobar, y al cambiar de piso se descarta.
- **No cambió:** velocidad, oído, alcance ni captura.
- **B4 y B5, para la siguiente intervención.** B4 limita cuánto puede acercarse en toda la retirada y B5 decide cuándo puede
  desaparecer a la vista. Los dos cambian cuánto dura una retirada. Hechos junto con B3 no se sabría cuál cambió la dificultad.
  **[PROPUESTA]** B4 primero, medido; después B5.

## 4. Resultados [VERIFICADO]

- **Batería ordinaria completa: 183 pruebas en 60 archivos. Pasaron 182 y falló una** (22 min; la misma huella del código antes y
  después, `e63709c3…`). La que falló es de la mirilla, y el error era de la prueba: con la máquina cargada, la calidad automática
  bajó a Baja a mitad de camino, y ahí la lente abarca menos. Lo provoqué a propósito y da la misma firma. Ahora fija la calidad y
  exige más: la criatura tiene que caer dentro del círculo, en Media y en Baja. Pasa 8 de 8 con carga, y su archivo, 7 de 7. **El
  juego no cambió entre una corrida y otra.**
- **Pruebas nuevas en el juego real: 22.** Puertas con llave (6), mirilla (7), 302 (5), Codex R7 (3) y silencio (1).
- **`ritmoPiso4`:** dependía del orden porque las tres pruebas compartían la partida. Cada una abre la suya; pasan juntas y por
  separado, con las mismas comprobaciones.
- **Unitarias, con un corredor propio que no es Vitest:** 857 de 857, en 55 archivos. Encontró 21 que describían reglas viejas, y las
  puse al día. Volví a meter ocho defectos a propósito y detectó los ocho.
- **Tipos** 0 y 0. **Compilación de producción** correcta: en `dist` no están el modo creador, el escondite, los bancos ni la música
  de F8.
- **Costo del dormitorio del 302 en el PC:** 63 dibujos y 51 222 triángulos en Alta; 36 y 27 395 en Baja.
- **Originales intactos:** los 73 archivos de los bancos son iguales a sus ZIP, y los 14 ZIP usados de Poly Haven, a su huella. En
  `herramientas/modelos/LEEME.md` había dos huellas abreviadas mal copiadas; corregidas.
- **`Juego.ts`:** 700 líneas, sin tocar. Sin dependencias nuevas.
- **Respaldo:** `2026-12-26-post-M25`, en D: y en C:. El resultado de reconstruirlo queda en su `VALIDACION.txt`.

## 5. Defectos y riesgos que quedan

1. **Nadie ha oído nada de esto:** ni la voz, ni los golpes, ni la caja de música. Solo están medidos.
2. **Nada de M24 ni M25 se midió en un teléfono.** El Piso 3 descarga 2,2 MB más de modelos. En Baja la mirilla abarca menos: 44°
   a cada lado, en vez de 61°. CX-16 sigue abierto.
3. **Vitest no se corrió** (CL-04). Mi corredor no lo reemplaza.
4. **Ella tiene menos salidas en el Piso 4.** Ya no aparece en el 402 cerrado ni pasa por él. Es lo que se pidió, y puede hacer el
   piso un poco más fácil. Hay que jugarlo.
5. **El silencio cambia a la criatura:** en esos segundos no se acerca por el muro si no ha oído nada. Es una decisión mía.
6. **`Poly Haven/` no va en el respaldo** (M15): solo sus huellas. `recursos-originales/` sí.

## 6. Decisiones que esperan al creador

- Oír la voz de la mirilla y la caja de música, y decir si se quedan.
- Probar el escondite del 402 (F8) y decidir si entra.
- **[PROPUESTA]** Lo siguiente: B4 y después B5, y las mediciones en el Realme cuando las autorice.

Capturas en [capturas-M25](capturas-M25/).

## 7. Para Codex

- `Entidad.ts` (`manifestar`, `acercarse`, `hayPaso`) y `Nivel.costoCriatura`: buscar una puerta con llave que todavía cruce, o un
  guion que siga como si hubiera salido cuando `manifestar` dice que no.
- `EstadoParedes.ts`: que el silencio no sirva para esconderse ni para paralizarla.
- `Ritmo.ts` y `Calma`: algún sonido nuestro que rompa el silencio. El teléfono puede, a propósito: es una escena.
- `Mirilla.ts` y `Lente.ts`: que mirar no dé ventaja ni la retrase, y que la luz bajo la puerta sea la misma de siempre.
- `CintaEnLaMesa.ts`, `CajaDeMusica.ts` y `llamadas.ts`: los órdenes que yo no probé.
- `ritmoPiso4.spec.ts`: que sus tres pruebas comprueben lo mismo que antes, ahora que no dependen del orden.
- Las unitarias que puse al día: que ningún doble tape un error real.
