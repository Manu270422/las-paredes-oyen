# E1 — Escondites, respiración y muebles que hacen ruido

> **[PROPUESTA] Solo está programado el primer prototipo:** debajo de la mesa cubierta del 402, únicamente en desarrollo
> (D-048, 2026-12-25). Cambia una cosa de §3: **sí se puede entrar mientras ella caza**, porque así lo pidió el creador
> (entrar no cancela la caza). Desde M31 hay otro, la botella de §12, también solo en F8. Lo demás sigue siendo propuesta.
>
> Contexto original: el creador pidió solo el diseño (M20, D-046): «Todavía no autorizo
> modificar las reglas centrales de la criatura ni implementar los escondites funcionales». Los números son puntos de
> partida para probar, no valores medidos.

## 1. La idea en una frase

Ella es ciega: esconderse no es que no me vea, es que **la tela y la madera tapen lo que se me oye**. Un escondite no es
un botón de invulnerabilidad: cambia un riesgo (moverme) por otro (quedarme sin aire y sin salida).

## 2. Lo que ya existe y se reutiliza

| Pieza | Qué hace hoy | Para qué sirve aquí |
|---|---|---|
| `Percepcion` | Oye intensidad ÷ distancia, con pérdida por cada muro (× 0,82 desde dentro de la pared, × 0,45 fuera) | El escondite es una pérdida más |
| `Respiracion` | Cada exhalación es un ruido (0,02 en calma, hasta 0,32 con miedo); contenerla lo quita; sin aire, jadeo | El reloj del escondite. No hace falta otro sistema |
| Encuentro de presencia (`EstadoInvestigando`) | A menos de 2,6 m de alguien quieto, se detiene y escucha de 2,8 a 4,6 s (Normal) | Es el momento tenso del escondite: ya está equilibrado |
| `EncuentroSinCuerpo` | El mismo encuentro con ella fuera de la vista (cabina del Piso 2) | La cámara debajo de la sábana |
| `Memoria.habitos` | Aprende en qué cuartos paso más tiempo | Que aprenda mis escondites |

**La respiración detectable ya existe.** Lo nuevo sería solo cuánto la tapa cada escondite.

## 3. Escondites

**Cuáles.** Tres tipos, en pocos sitios puestos a mano (2 o 3 por piso; nunca junto a la salida ni en cada cuarto):

| Tipo | Dónde | Tapa mi respiración | Al entrar o salir |
|---|---|---|---|
| Debajo de una sábana | Mesa o sofá cubiertos | × 0,55 | Poco ruido (0,10) |
| Armario | Dormitorios | × 0,40 | La puerta cruje (0,22) |
| Debajo de la cama | Dormitorios | × 0,65 | Arrastre (0,14); tarda más |

**Entrar.** Con E, mirándolo, a menos de 1,2 m. Tarda de 0,8 a 1,4 s, y en ese tiempo todavía me puede atrapar. No se
puede entrar mientras ella me está cazando y tiene mi rastro (menos de 2,5 s desde el último contacto), al medir ni
durante una escena del guion.

**Adentro.** No camino. Miro con un ángulo reducido por la rendija o la tela. La linterna se apaga al entrar (su zumbido
delata). Puedo contener el aire. La grabadora no mide.

**Salir.** Con E o cualquier tecla de movimiento, siempre, sin condiciones. El juego me pone en el punto desde donde
entré; si está ocupado, en el siguiente punto libre de una lista escrita en el mapa. Si no hay ninguno libre (ella
encima), la salida espera y avisa.

**Cómo me encuentra ella:**

1. **Me oyó entrar cazándome:** va directo y me saca. Esconderse no corta una caza que ya sabe dónde estoy.
2. **Llega investigando:** se detiene a escuchar, igual que hoy. Si aguanto, se va. Si respiro con miedo o jadeo, me
   encuentra. El tapado reduce lo que oye, pero no lo anula. La
   cuenta con las fórmulas de hoy, en un armario y con ella a 2,6 m: con miedo medio mi respiración le llega en 0,04 (no
   la oye) y con miedo máximo en 0,08 (me delata). Con miedo hay que contener el aire.
3. **Aprende:** si uso el mismo escondite tres veces en un piso, sube la probabilidad de que lo revise. Lo avisa un
   indicio antes (la sábana corrida, la puerta entreabierta), nunca un castigo sin explicación.
4. **Presencia** (sentirme al moverme cerca): adentro no aplica, porque no me muevo. Es el cambio más delicado.

**Justicia.** Se mantienen las reglas de hoy: siempre hay aviso antes de la caza, el encuentro cabe en el aire
disponible y la pantalla de muerte explica qué me delató.

## 4. Muebles que hacen ruido

| Acción | Intensidad | Referencia de hoy |
|---|---|---|
| Rozar un mueble corriendo | 0,15 | Paso agachado 0,12; caminando 0,38; corriendo 0,9 |
| Cajón despacio (mantener E) / de golpe (pulsar E) | 0,08 / 0,30 | Puerta despacio 0,12; normal 0,4 |
| Arrastrar una silla medio metro | 0,45 | Jadeo 0,7; señuelo de la grabadora 0,85 |
| Botella que se cae | 0,55, una sola vez | |

Ella ignora lo que le llega por debajo de 0,05 y caza con 0,3 o más (después de restar la distancia y los muros).

- Es ruido **del entorno en el lugar del mueble**, no «del jugador»: la atrae hacia ese punto, pero por sí solo no inicia
  una caza. Sirve también de señuelo, y por eso cada objeto suena fuerte una sola vez o necesita un descanso.
- Ningún mueble movible en puertas, pasillos ni junto a pistas. Nunca cambia la rejilla por donde ella camina: solo se
  mueven cosas que hoy no la estorban.

## 5. Cómo se integraría

- `mundo/Escondite.ts` (nuevo): un `Interactuable` con su punto de cámara, su salida y su factor. Los sitios, en el mapa.
- `Jugador`: un modo «escondido» sin desplazamiento. La cápsula se queda en el punto de entrada, no dentro del mueble,
  para no tocar las colisiones.
- `Ruido.tapado?: number` (opcional; sin él, todo queda como hoy). `Percepcion` lo multiplica. **Es la única línea que
  cambia lo que ella oye.**
- `EstadoInvestigando`: al revisar un cuarto con escondites usados, puede escoger ese punto. No hay estados nuevos.
- Guardado: el escondite **no** se guarda. Los puntos de control siguen siendo los de siempre; cargar me deja afuera.
- `Juego.ts` está en su tope de 700 líneas: el modo va en su propio archivo.

## 6. Riesgos y abusos

| Riesgo | Freno |
|---|---|
| Quedarse adentro hasta que se vaya siempre | El aire, el miedo que sube adentro con ella cerca y el aprendizaje. Tras 40 s sin nada cerca, el director puede seguir con lo suyo |
| Entrar y salir para resetear la caza | No se entra con ella encima del rastro; 6 s de descanso entre usos |
| Usar muebles como señuelo infinito | Descanso por objeto; el mismo sonido repetido la atrae cada vez menos |
| Quedar atascado al salir | Lista de salidas y comprobación de colisión; prueba en cada sitio |
| Que la partida se vuelva fácil | Medir con el robot y con personas antes de ajustar. Difícil y Pesadilla: menos tapado, no menos sitios |
| Romper las escenas escritas | Prohibido durante medición, encierro del 402, cabina y final |
| Alguien que no oye no sabe si ella se fue | Los subtítulos con dirección que ya existen, más un borde visual mientras escucha |

## 7. Android

- Un solo botón: el de interactuar cambia a «Salir». Adentro se esconde la palanca de movimiento y queda el del aire.
- Dibujar desde un escondite es más barato (se ve menos cuarto). El costo nuevo es una malla de tela o puerta cerca de la
  cámara: hay que medir el relleno de pantalla en Baja.
- La mirada con el dedo, en un ángulo reducido, necesita más sensibilidad. Probar en el Realme C55.

## 8. Pruebas que harían falta

1. Sin escondites en el mapa, el juego es idéntico: la referencia del director (`directorNormal`) no cambia.
2. De cada escondite se entra y se sale 20 veces sin atravesar nada, también con ella al lado.
3. Encuentro escondido: conteniendo el aire se supera en todas las dificultades; con miedo máximo y sin contenerlo, no.
4. Entrar mientras me caza no me salva. Repetir el escondite sube la revisión y muestra antes el indicio.
5. Guardar, cargar, morir y cambiar de piso desde adentro. Medir, encierro y final: no deja entrar.
6. Muebles: cada ruido llega a ella donde está el mueble; ninguno tapa una ruta.
7. Solo con subtítulos, y solo con táctil.
8. **Con personas:** ¿lo descubren solas?, ¿da más miedo o menos? Eso no lo contesta ningún recorrido.

## 9. Por dónde empezaría

1. **Prototipo:** un solo escondite, la sábana de la mesa del 402, solo en desarrollo. Mide si el encuentro da miedo desde
   adentro. Si no lo da, se descarta aquí.
2. Muebles ruidosos: un cajón y una silla en el 402.
3. Los demás sitios, el aprendizaje y el ajuste por dificultad.

## 10. Lo que decide el creador

1. ¿Se autoriza el paso 1 (toca `Percepcion` con un campo opcional y añade un modo al jugador)?
2. ¿Entrar mientras ella caza? Recomiendo que **no salve**; la alternativa (perder el rastro si no me oyó en 2,5 s) es más
   amable y más fácil de abusar.
3. ¿Que aprenda los escondites? Recomiendo que sí, siempre con el indicio antes.

## 11. M30 — La extensión, preparada y sin programar (2026-12-29)

El creador pidió preparar, «sin introducir todavía cambios masivos», los roperos, las camas, las mesas, los objetos que
suenan al rozarlos y las reacciones físicas de El Inquilino. **No hay código nuevo de esto.** El escondite del 402 sigue
siendo el único, solo en F8 y apagado hasta que el creador lo prende (CX-42).

**Qué muebles de hoy servirían** (medidas de los modelos del juego; el hueco es lo que queda libre por debajo, al centro):

| Mueble | Dónde | Hueco | Veredicto |
|---|---|---|---|
| Mesa del comedor | 401 | 0,81 m | Cabe. Necesita mantel: destapada no esconde nada |
| Mesas cubiertas | 402 (hecho), 403 | — | La del 403 se arma con lo que ya existe: solo datos en el mapa |
| Cama de hierro | 302, 202 | 0,47 m | Cabe acostado. La primera cama que probaría |
| Cama gótica | 401 | 0,43 m | Cabe acostado, justo |
| Cama del 203 y del 101 | 203, 101 | 0,34 m | No cabe de forma creíble. Descartada |
| Cama diurna | 301 | 0,25 m | No |
| Ropero de dos puertas | 203, 101 | 0,57 m de fondo | Cabe de pie. Sus puertas ya se abren y ya suenan (M27): la rendija es lo nuevo |

**Lo que no cambia**, sea cual sea el mueble: mi posición es real; entrar mientras me caza no me salva; no se apaga nada de
lo que ella percibe; no se cancela una persecución. Un escondite solo multiplica lo que se oye de mi respiración.

**Objetos que suenan al rozarlos.** El camino ya existe: el evento `ruido` con causa `mueble` y el punto del objeto, el
mismo de los cajones. Falta quién lo dispara (mi cuerpo contra su caja, corriendo) y un descanso por objeto. No necesita
nada de `Percepcion`.

**Reacciones físicas de El Inquilino.** Rozar una silla o empujar una puerta entornada al pasar: solo animación y sonido
suyos, en su sitio. No mueve cajas de colisión ni la rejilla: si las moviera, podría encerrar a alguien.

**Orden que propongo**, cada paso con su prueba y su «sí» del creador antes del siguiente:

1. Que el creador pruebe el del 402. Si no da miedo, aquí termina.
2. La mesa del 403 (solo datos) y la cama de hierro del 302 (una postura nueva de cámara).
3. El ropero del 203, con la rendija.
4. Rozar muebles corriendo.
5. Las reacciones de El Inquilino.

**Condición:** primero, las mediciones del Realme C55 (`docs/pruebas/plan-android-M29.md`). Si Baja queda corta de
fotogramas, esto se aplaza.

## 12. M31 — La botella y lo que él hace con un ruido (2026-12-29)

**El primer objeto que suena al rozarlo ya se puede probar**, solo en F8 («Poner una botella delante de mí»). No está en ningún piso, no
se guarda y se quita al cambiar de piso. Es una sola botella, con dos cuentas (cómo cae y hacia dónde rueda): no hay motor de física.

| Cómo paso | Qué hace | Cuánto suena |
|---|---|---|
| Agachado o escuchando | Tambalea, sigue de pie y se aparta | 0,1: como abrir un cajón despacio. Él lo oye solo si está a unos 4 m |
| Caminando o corriendo | Se cae y rueda cerca de medio metro | 0,48: como golpear un tabique hueco. En línea recta lo oye por todo el pasillo |
| Él la pisa | Se cae igual | Para él, nada. Yo la oigo, y sale el aviso «una botella rueda» |

El ruido es **de la botella**, no mío: él viene a ver qué fue, pero no me caza por eso. No me frena, no cierra el paso y no se mete en las
paredes (medido a 30 y a 120 cuadros, y empujándola contra un muro).

### Cómo reacciona a un ruido del edificio

Medido con el juego real (el sobresalto no lo medí: es lo que dice `Expresion.ts`):

| Qué hace él | Suena algo cerca | Qué se ve |
|---|---|---|
| Busca, andando | 4 m y 9 m: va **40 de 40** veces | Un sobresalto, gira la cabeza y camina hasta allá |
| Busca, **parado escuchando** | Antes, a 4 m llegaba 33 de 40 y a 9 m, **0 de 40**. Ahora, **40 de 40** | El sobresalto, y va hacia allá |
| Se va (retirada) | 2 m | Un sobresalto. No mira hacia el ruido y sigue |
| Me acecha | 2 m | Nada |

**La segunda fila era un defecto de la primera versión del juego.** El código decía «un ruido nuevo reinicia la búsqueda hacia allá» y
calculaba el camino, pero a los 0,4 s terminaba de escuchar, elegía un punto al azar y lo borraba. Pasaba igual con un ruido mío que no alcanzara
para que me cazara, y con un señuelo. En 14 de las 40 veces, ese paseo al azar lo trajo justo hasta mí.

**Corregido con autorización del creador (D-059):** al terminar de escuchar sigue el camino que ya tenía. Cambia cómo se juega: los señuelos
sirven siempre, y mis ruidos medianos también lo traen siempre. No cambia lo que oye ni desde dónde. Si algo suena sin parar donde ya está, no se
queda pegado: se aparta a buscar, como antes. **Queda por repetir** la medición del final con el robot (`medirCerraduras`, de octubre), que se
hizo con el defecto: no está autorizada todavía.

**[PROPUESTA]** Las otras dos filas son solo de apariencia: que gire la cabeza hacia lo que sonó, sin dejar lo que estaba haciendo. Mientras me
acecha no lo haría: distraerse ahí parecería una salida que no existe.
