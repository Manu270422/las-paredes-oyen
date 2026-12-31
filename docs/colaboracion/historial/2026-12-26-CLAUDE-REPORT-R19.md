# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R19** · 2026-12-26 · Claude Code (Claude Opus 5.6) |
| Intervención | **M26** ([D-053](../DECISIONS.md#d-053)): «Los secretos de Los Almendros». Codex R8, B4, B5, el 301 y Las cuentas de doña Inés |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R8 (`de74fbf6…`) |
| Anterior | [R18](2026-12-26-CLAUDE-REPORT-R18.md) (`4d9e14bf…`, M25) |

## 1. Lo nuevo en el juego

- **El 301 es la casa de doña Inés**, la modista que subía el televisor para no oír llorar al niño. Papel rosa viejo y una veladora
  encendida que alguien tuvo que prender. Máquina de coser con una manga que no acaba, maniquí a la medida de un niño, mesa puesta
  para dos, el vestido que la mamá de Andrés no recogió y una maleta hecha para el quinto piso. Ocho modelos propios y un diván
  de Poly Haven. Objetivos, documentos y rutas, iguales.
- **Las cuentas de doña Inés.** Un cuaderno con las horas en que oía cada cosa. La última página se escribe sola con lo que hizo el
  jugador esa noche, y trae una hora que todavía no ha pasado: «3:00 — Le da cuerda a mi reloj y se queda a oír».
  - El reloj está parado a las 2:58. Si se le da cuerda, minuto y medio después da las tres. **Las campanadas la atraen a ella.** Suena
    una de más, dentro del muro, y si uno sigue ahí, alguien habla.
  - Si uno no se queda, la hora se pierde sin castigo y se puede intentar otra vez.
  - **Consecuencia:** la respuesta que nunca terminó de escribirle a Andrés se completa. Y una sola vez, cuando la criatura busca al
    jugador de cerca, el televisor del 301 se prende a todo volumen y la aleja.
  - Sin marcador, sin lista y sin tocar la historia principal. Todo está también en inglés.
- **F8 → «El edificio recuerda», en el Piso 3:** «Las tres: quédate a oír» y «El televisor: lo que se debe».

## 2. Hallazgos de Codex R8

Corregidos y con prueba en el juego real. **No los doy por cerrados.**

| Hallazgo | Arreglo |
|---|---|
| **CX-33** | Las cuatro grabaciones de la historia tienen prioridad máxima. El teléfono, también con el 117, espera a que terminen; colgar no las corta. Si algo corta una voz, se avisa, y nadie queda esperando una frase que no va a sonar |
| **CX-34** | La criatura se siente mirada solo si su cuerpo cae dentro del círculo que se ve, no en las esquinas negras. Vale para Media, Alta, Baja, ventanas angostas y cambios de calidad mientras se mira |

## 3. La retirada: B4 y B5, por separado

2 400 retiradas simuladas en cada medición, en los cuatro pisos, con el nivel real y un tope de 60 s.

| Jugador | Lo que mide | Antes | Con B4 | Con B4 y B5 |
|---|---|---|---|---|
| Todos | Lo más que se acercó ella; veces que pasó de 0,301 m | 11,47 m; 665 | 0,301 m; 0 | 0,301 m; 0 |
| Se aleja | Duración típica | 7,8 s | 5,7 s | 6,3 s |
| De espaldas | Duración típica | 5,0 s | 4,6 s | 4,5 s |
| Quieto, mirándola | Duración típica; sigue ahí a los 60 s | 11,1 s; 21 % | 9,6 s; 37 % | 12,0 s; 39 % |
| Se le acerca, mirándola | Duración típica; sigue ahí a los 60 s | 12,0 s; 3 % | 12,0 s; 16 % | 16,5 s; 27 % |

- **B5:** antes desaparecía a la vista en 341 de 913 casos. Ahora, en 2 de unos 3 400: una franja de dos centímetros entre dos puertas.
- **El costo, sin adornos:** si uno la mira fijamente en un callejón sin salida, se queda acorralada más a menudo. Se va en cuanto uno
  deja de mirarla. No cambié velocidad, oído ni alcance para compensar: falta jugarlo para saber si es un problema.

## 4. Un defecto que encontré: distraerla en un encuentro la dejaba pegada

La regla escrita dice que un ruido ajeno en medio de un encuentro la aleja. No era así: empezaba otro encuentro en el mismo instante.
Medido con el jugador aguantando el aire, 24 veces cada caso:

| Suena, lejos | Me atrapa, antes | Me atrapa, ahora |
|---|---:|---:|
| Nada | 0 de 24 | 0 de 24 |
| El señuelo | 7 de 24 | 0 de 24 |
| Una radio | 24 de 24 | 0 de 24 |
| Un teléfono | 24 de 24 | 0 de 24 |

Si el jugador respira o se mueve, lo atrapa igual que antes. **Hace más útiles los señuelos de cerca:** es un cambio de dificultad, y
lo hice porque la distracción hacía lo contrario de lo que el juego promete.

## 5. El silencio, medido

Seis horas simuladas en el Piso 3, con B3 puesto y tres formas de jugar. **No es un refugio:** con silencio permanente, el peor abuso
posible, ella salió 19 veces en dos horas; sin ningún silencio, 22. Son pocas salidas para afirmar una diferencia así de pequeña.
No cambié nada.

## 6. Resultados [VERIFICADO]

- **Batería ordinaria completa, 196 pruebas en 62 archivos (13 más que en M25): las 196 pasan con el código final, pero en dos
  tandas y no en una sola corrida limpia.** Hubo tres corridas:
  1. **195 de 196. El fallo era mío y era del juego:** el televisor de doña Inés tapaba un paso del 301. Lo corrí 95 cm, junto con el
     reloj; la prueba no se tocó.
  2. **196 de 196**, en 23,9 min. Después, una unitaria encontró que el vestido del dormitorio estaba centrado en el plano del muro.
     Lo moví 1,3 cm: es la única diferencia con el código final.
  3. **Código final (`b0bf72e7…`, igual antes y después): 190 pasaron, 4 fallaron y 2 no corrieron**, en 31,7 min. A los dos tercios se
     abrió el juego en el mismo computador. Hasta ahí los tiempos eran los de la corrida 2; desde ahí, entre 1,5 y 3 veces más largos,
     y los cuatro fallos son plazos vencidos (modelos y texturas sin cargar, un ascensor que no abrió a tiempo). Repetí completos sus
     dos archivos, `realismo401` y `rastrosPiso1`, con el computador libre y el mismo código: **8 de 8**. La causa más probable es la
     carga; no la provoqué a propósito para demostrarlo.
- **Unitarias, con un corredor propio que no es Vitest:** 877 de 877, en 56 archivos.
- **Tipos** 0 y 0. **Compilación de producción** correcta, 18,8 MB: en `dist` no están el modo creador, sus botones ni las
  herramientas de prueba.
- **Las pruebas detectan el defecto:** quité a propósito dos condiciones (que la distracción no reinicie el encuentro, y que el
  televisor solo suene si ella lo va a oír) y fallaron las que debían.
- **`mirilla.spec.ts` fallaba a veces** según el instante en que ella prendía una luz. Era de la prueba y quedó corregida. Otra de
  ese archivo falló una vez con las unitarias corriendo a la vez; sola y en las tres baterías pasa. Lo atribuyo a la carga, sin
  haberlo demostrado.
- **Originales intactos:** 125 archivos de `recursos-originales/` y 71 de `Poly Haven/`, iguales a sus huellas de M25.
- **`Juego.ts`:** 700 líneas. Cambió un solo renglón, para que el lector muestre el cuaderno con lo que ya se escribió.
  `package.json`, `package-lock.json` y `estructura.txt`, iguales. Sin dependencias nuevas.
- **Respaldo:** `2026-12-26-post-M26`, en D: y en C:. El resultado de reconstruirlo queda en su `VALIDACION.txt`.

## 7. Defectos y riesgos que quedan

1. **Nadie ha oído las tres voces nuevas**, ni las campanadas. Un transcriptor automático entiende dos sin error, y en la tercera
   oye «mijos».
2. **Nada de M24 a M26 se ha medido en un teléfono** (CX-16). El Piso 3 descarga 2,7 MB más de modelos. En el PC, la sala del 301
   cuesta lo mismo que la del 401: 112 dibujos y 106 mil triángulos en Alta; 75 y 58 mil en Baja.
3. **Vitest no se corrió** (CL-04). Mi corredor no lo reemplaza.
4. **La criatura acorralada** (sección 3) y **los señuelos más útiles** (sección 4) cambian la dificultad en sentidos opuestos. Solo
   jugar dice cuánto.
5. **El televisor de doña Inés no salva a quien sigue corriendo.** En persecución no se prende: espera a que ella lo pierda.

## 8. Decisiones que esperan al creador

- Jugar el 301 sin leer antes cómo se resuelve, y decir si la misión se entiende sola.
- Oír las voces de doña Inés, y las pendientes de M25.
- Probar el escondite del 402 (F8).
- **[PROPUESTA]** [El coro](../../propuestas/M26-EL-CORO.md): **no lo construí.** Toca los cuatro pisos y conviene saber antes si este tipo
  de misión funciona.
- **[PROPUESTA]** [Un solo juego por capítulos](../../propuestas/M26-CAPITULOS.md): el motor está cerca y falta una pieza. San Gabriel ya
  dice que es el capítulo II.

Capturas en [capturas-M26](capturas-M26/).

## 9. Para Codex

- `EstadoInvestigando.ts` (`distraida`): alguna forma de alejarla gratis y sin riesgo repitiendo señuelos.
- `Acercamiento.ts` y `EstadoRetirada.ts`: un rodeo que gaste más de 0,30 m, o una retirada que no termine nunca sin que nadie la mire.
- `Visibilidad.podriaVerse`: un sitio desde donde se la vea desaparecer. Y las excepciones del guion que dejé escritas.
- `HoraPendiente.ts`: un orden de escena, teléfono, medición, muerte o carga que deje el reloj o el televisor a medias.
- `Memoria.ts` (`televisor`): si la regla del timbre debe valer para él.
- `SistemaDialogo.ts` y `Telefono.ts` (CX-33): los órdenes que yo no probé.
- `mirilla.spec.ts`: le agregué un fotograma después de apartarse de la puerta. Que siga comprobando lo mismo.
