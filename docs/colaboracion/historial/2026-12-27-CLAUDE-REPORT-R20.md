# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R20** · 2026-12-27 · Claude Code (Claude Opus 5.6) |
| Intervención | **M27** ([D-054](../DECISIONS.md#d-054)): «El edificio responde». Codex R9, golpear, El coro, el Piso 2, muebles que se abren, B6 y B7 |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R9 (`d57a8341…`) |
| Anterior | [R19](2026-12-26-CLAUDE-REPORT-R19.md) (`cc39cfd5…`, M26) |

## 1. Lo nuevo en el juego

- **Golpear.** Con la misma tecla de interactuar, cuando no hay nada que usar enfrente (E, clic, el botón de la mano o A). Contestan
  distinto el muro, el muro hueco, el azulejo, el colchón, la madera y el metal. A una puerta cerrada se le golpea con el oído pegado;
  sin eso, se abre. Agachado suena la mitad. **No es un señuelo:** el ruido es del jugador y la trae a donde él está.
- **El coro**, la segunda misión secundaria. En cada piso alguien golpea un muro a su manera: doña Rosalba (4), Andrés (3), Hernando
  (2) y don Aurelio (1). Mejoré la propuesta: **no se graba, se contesta.** Golpear de vuelta es la respuesta del jugador.
  - En la portería, por el tubo, se oyen solo los que alguien contestó. Con uno basta para terminar.
  - **Consecuencia:** al abrir la salida, con cada cerradura se los oye bajar un piso más por la escalera tapada.
  - Sin marcador, lista ni contador. No pide volver a un piso ni cambia el final. Se puede hacer sin oír nada: el muro está gastado
    ahí, salta una lasca con cada golpe y todo sale escrito.
  - Aparte, muy de vez en cuando un muro cualquiera contesta. Ese golpe viene de donde está ella de verdad.
- **El Piso 2, casa por casa.** La administración, con papeles, llaves y el sello con que contestaban las quejas. El 203, de quien se
  fue con prisa. El 202, forrado: los colchones ya no son un dibujo, tienen volumen, botones y listones clavados, y falta el de su
  propia cama. Doce modelos propios y cuatro de Poly Haven. Objetivos, rutas, documentos y acústica, iguales.
- **Muebles que se abren:** el archivador del 201 y el ropero del 203. De pie suenan; agachado, despacio, casi no.
- **F8 → «El edificio recuerda»:** las cuatro voces, el tubo, la bajada y el muro que contesta.

## 2. Hallazgos de Codex R9

Corregidos y con prueba en el juego real. **No los doy por cerrados.**

| Hallazgo | Arreglo |
|---|---|
| **CX-35** | El reloj, el televisor y la caja de música preguntan en cada fotograma si empezó algo que va primero (medición, escena, teléfono o citófono), no solo al arrancar. Si empezó, se callan ahí mismo, no se cobra nada y la hora se puede repetir entera. Probado en los dos órdenes, y con muerte, carga y cambio de piso a la mitad |
| **CX-36** | Si la duda dura, ya no pregunto por el espacio que ella podría ocupar sino por su cuerpo como está, pieza por pieza: encuadre y oclusión. Tiene que llevar 1,2 s sin asomar nada. El caso exacto de Codex es una prueba |
| **B5** | Las dos rendijas de M26 son pruebas fijas. La vista ya no se mira cada tantos centímetros sino en cada esquina que tapa. La prueba cuenta **todos** los vértices, sin descartar ninguno, y pone al jugador en su sitio antes de empezar |

**Medido con el código final:** 1 640 retiradas al azar en los cuatro pisos y **ninguna desaparición a la vista**. Pegada a la espalda,
15 de 600 siguen ahí al minuto. En los diez casos que miré por dentro (con una versión anterior y otra semilla), su cuerpo sí estaba
dentro del encuadre.

## 3. B6 y B7, por separado

**B6: pasar, pasa; quedarse a esperar, no.** Umbrales, boca del ascensor, escalera, marca de grabación, salida y lo que hay que leer o
recoger dejan de ser sitios donde ella se planta. Si no tiene otro sitio, se queda, y así no se acerca (B4 manda).

| 400 retiradas por piso | P4 | P3 | P2 | P1 |
|---|---:|---:|---:|---:|
| Falsas retiradas que esperaban estorbando, antes | 16 de 71 | 25 de 76 | 23 de 73 | 18 de 60 |
| Con B6 | 0 de 76 | 0 de 77 | 1 de 62 | 0 de 66 |

*(No cuento los objetos que solo se miran: ahí sí puede esperar.)* Además, quieta y a la vista ya no es un mueble: si uno camina hacia
ella, ataca. Apartarse o quedarse quieto sigue siendo seguro.

**B7: rodea los muebles.** Cada celda tiene ahora su punto de paso, donde más espacio hay, y la ocupada cuesta más. **Nunca le cierra un
camino:** esconderse detrás de una silla no salva.

| Del recorrido, en % (antes → ahora) | P4 | P3 | P2 | P1 |
|---|---:|---:|---:|---:|
| Rozando un mueble | 9,9 → 1,5 | 7,2 → 1,7 | 4,0 → 0,6 | 2,9 → 0,1 |
| Metida en un mueble | 6,6 → 0,3 | 3,2 → 0,1 | 2,6 → 0,1 | 1,3 → 0 |

Los caminos miden lo mismo (como mucho, 1,6 % más). También espera a que la puerta abra antes de cruzarla, y si se la cierran en la cara
es una puerta cerrada. Muros y hojas: no los toca (sección 5). **Lo medí desde su centro:** un brazo estirado puede rozar un marco.

## 4. Los señuelos, medidos

**Golpear no ayuda a escapar.** Piso 1, 24 veces cada caso: atrapa 22 sin hacer nada, 23 golpeando el muro, 23 el tubo, 22 corriendo y
12 con el citófono.

En el Piso 4, cuánto se queda ella junto al aparato, en 90 s y con doce pruebas por caso:

| | Teléfono | Televisor | Radio | Un cajón |
|---|---:|---:|---:|---:|
| Jugador caminando | 38 s | 39 s | 22 s | 7 s |
| Jugador agachado | 45 s | 39 s | **78 s** | 14 s |

**La radio es la única sin límite:** mientras esté prendida y uno vaya agachado, la retiene. El teléfono se corta y después descansa;
el televisor, una vez. **No cambié nada**, porque es dificultad: va como propuesta en la sección 7.

## 5. Resultados [VERIFICADO]

- **Batería ordinaria: 225 pruebas en 65 archivos (29 más que en M26). Las 225 pasan, pero en dos tandas, no en una sola corrida
  limpia.** Los tres fallos de la corrida completa:
  1. **Corrida completa** (224 pruebas, 28,9 min): 219 pasaron, 3 fallaron y 2 no corrieron por depender de una de ellas.
     - `muro402`: **por mi cambio.** Esperaba que un muro cualquiera no ofreciera nada, y ahora se puede golpear. El acertijo de los
       golpes funciona igual. Actualicé esa línea: sigue exigiendo que la respuesta no aparezca antes de tiempo.
     - `telefono401`: **por mi cambio.** En el cuarto de Andrés sus golpes suenan antes que el eco de la mamá, que sale unos segundos
       más tarde. No se pierde ni se encima. La prueba ahora mide el eco solo, y una nueva en `coro.spec.ts` vigila los dos juntos.
     - `realismo401`: cargaron 11 de 13 modelos. En ese rato se jugó una partida en el mismo computador, igual que en M26. Repetida
       con el equipo libre pasa. **Causa probable: la carga.** No la provoqué a propósito para demostrarlo.
  2. **Repetición** completa de los archivos `muro402`, `realismo401`, `telefono401` y `coro`: todo pasa. **El juego no cambió entre
     una y otra:** solo tres archivos de prueba. Huella final de `src`, `public` y `pruebas`: `f24d15ab…`.
- **Debí correr `muro402` y `telefono401` al terminar golpear y El coro,** y no al final. Los habría visto antes.
- **Unitarias, con un corredor propio que no es Vitest:** 892 de 892, en 58 archivos.
- **Tipos** 0 y 0. **Compilación de producción** correcta, 22,7 MB: en `dist` no están el modo creador, sus botones ni las
  herramientas de prueba.
- **Su cuerpo, caminando 23,6 km simulados por los cuatro pisos y cruzando 1 601 puertas:** nunca pasó a menos de 32 cm de un muro ni a
  menos de 37 cm de una hoja, medido desde su centro.
- **Peso gráfico del Piso 2 en el PC,** la vista más cargada: 79 dibujos y 66 mil triángulos en Alta; 44 y 52 mil en Baja. La sala del
  401 cuesta 112 y 106 mil.
- **Originales intactos:** 128 archivos de `recursos-originales/`; los 71 de `Poly Haven/`, sin tocar (comprobé las huellas de los
  cuatro que usé).
- **`Juego.ts`:** 700 líneas. `package.json`, `package-lock.json` y `estructura.txt`, iguales. Sin dependencias nuevas.
- **Respaldo:** `2026-12-27-post-M27`, en D: y en C:. El resultado de reconstruirlo queda en su `VALIDACION.txt`.

## 6. Defectos y riesgos que quedan

1. **Nadie ha juzgado los 13 sonidos nuevos.** Las pruebas comprueban que cada cosa use el suyo, no que suene bien. El creador jugó
   el Piso 2 el 2026-12-27, con el código de M27, y le gustó; falta su opinión sobre los golpes.
2. **Nadie ha jugado El coro sin saber que existe.** No sé si se descubre solo.
3. **Nada de M24 a M27 se ha medido en un teléfono** (CX-16). El Piso 2 trae 3,8 MB de modelos nuevos.
4. **Ella es más eficaz caminando** (B7) y ya no estorba (B6). No toqué velocidad, oído ni alcance; falta jugarlo.
5. **Vitest no se corrió** (CL-04). Mi corredor no lo reemplaza.

## 7. Decisiones que esperan al creador

- Jugar El coro con audífonos, y decir si golpear se siente bien.
- **[PROPUESTA] La radio:** que ella la apague al llegar, con la mano, y se quede escuchando un momento. Le pone límite y es una
  escena. Es un cambio de dificultad: no lo hago sin su sí.
- Las de antes: las voces de M25 y M26, el escondite del 402 (F8) y «Una de más».
- **[PROPUESTA]** [Lo que cruza de un capítulo a otro](../../propuestas/M26-CAPITULOS.md#lo-que-dejó-m27): solo hice la pieza que El coro
  necesitaba. **No hubo migración:** el guardado sigue en la v8.

Capturas en [capturas-M27](capturas-M27/).

## 8. Para Codex

- **CX-35 y CX-36:** un orden que yo no haya probado; `Turno.ts`, `HoraPendiente.ts` y `suCuerpoPodriaVerse` (`Visibilidad.ts`).
- **B5:** una pieza cuya caja quede fuera del borde y aun así asome (el miedo estira la imagen; dejo 12 % de margen).
- **B6:** `SitiosDePaso.ts` y `EstadoRetirada.seLeViene`. Una situación en que quede bloqueado algo obligatorio, y si atacar a quien se
  le viene encima contradice alguna regla de D-014 o de CL-03.
- **B7:** `Holgura.ts` y la puerta que se cierra en su cara (`Entidad.ts`, `InteractuablePuerta.ts`). Que no quede oscilando entre dos
  celdas ni cruce una cerradura (B3).
- **Golpear:** alguna forma de usarlo como refugio o distracción gratis.
- **El coro:** guardar, morir, cargar o cambiar de piso a mitad de una voz, y partidas anteriores a M27 (`Progreso.pasoAlgunaVez`).
- **`coro.spec.ts`:** la prueba decía «con ratón» y su clic nunca se ejecutaba. Ya hace un clic de verdad.
