# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R23** · 2026-12-29 · Claude Code (Claude Opus 5.6) |
| Intervención | **M30** ([D-057](../DECISIONS.md#d-057)): «La última noche en Los Almendros». Codex R12, manos livianas y animadas (F8), final del Capítulo I y los dos APK |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R12 (`28227a0f…`) |
| Anterior | [R22](2026-12-29-CLAUDE-REPORT-R22.md) (`a172c31b…`, M29) |

## 1. Falta lo más importante: el teléfono

**No hay ninguna medición en el Realme C55.** No estuvo conectado en toda la intervención. Quedan listos los dos APK, que salen del mismo
código, y el orden para compararlos sin que el calor engañe ([plan](../../pruebas/plan-android-M30.md)). Mientras tanto, CX-16 sigue abierto y
**las manos no van a producción**.

## 2. Lo nuevo en el juego

- **La escena tras los créditos ya se lee.** El fundido negro tapaba los subtítulos: quien jugaba leyendo veía 30 segundos de pantalla
  vacía y se perdía «¿Sigues ahí?» y los tres golpes. Estaba así desde el 2026-12-11.
- **El derrumbe, más limpio y más oscuro.** Cada sonido se escribe una vez (salía dos veces y tapaba la escena). El farol titila con
  cada piso que cae y se apaga con el último; el polvo tapa los oídos y la lluvia vuelve despacio. Mientras solo se puede mirar, se apartan
  el punto del centro y los botones táctiles que no harían nada. **La historia, los tiempos y el orden no cambian.** Con «reducir destellos»,
  el farol no titila.
- **Tres modelos con piezas al revés, rehechos** (el escritorio de don Hernando, los legajos y el reloj de pared). Se nota en la carpeta del
  escritorio, que se veía casi negra; en los otros dos, apenas. La jaula, que también parecía mala, estaba bien.
- **La gotera calla en los descansos del ambiente** (CX-44).

## 3. Solo en F8: las manos

- **Más livianas:** 5 042 triángulos a la vista en Baja y 12 236 en Media (antes 28 668), y 4 llamadas de dibujo en vez de 7. El original se
  conserva.
- **Se mueven con el cuerpo:** paso, carrera, agachado, respiración, un temblor leve con mucho miedo; se recogen junto a muros y muebles
  altos. La linterna baja al apagarla. Con «movimiento de cabeza» apagado, casi nada.
- **Tocan lo que toco:** empujar y cerrar puertas, forcejear una cerrada, la llave, cajones, objetos y las cerraduras de la calle.
- **Nada las espera.** Llegan en cuatro cuadros como mucho y siguen al sonido. Hay una sola izquierda: un gesto nuevo quita el anterior.
- **Leer un documento no tiene mano:** se lee a pantalla completa y no se vería.
- Qué probar: F8 → «Mostrar las manos», y los dos botones de muestra.

## 4. Hallazgos de Codex R12

Corregidos y con prueba en el juego real. **Siguen abiertos hasta que el creador los cierre.**

| Hallazgo | Arreglo |
|---|---|
| **CX-41** | Si el audio se pierde donde no se puede pausar (viaje, documento, secuencia), queda pendiente. Al volver el control se mira otra vez: si sigue perdido, una pausa; si volvió, nada |
| **CX-42** | El escondite del 402 está apagado de fábrica. Se prende con una casilla de F8 y al recargar vuelve a apagarse |
| **CX-43** | Apagar las manos cancela la carga y las muestras, quita las suscripciones, devuelve el dibujo a como estaba y libera la memoria. Seis ciclos, apagado a media carga y cambio de piso: sin sobras |
| **CX-44** | La gotera calla igual en un descanso del ambiente que en un silencio del director. Su reloj sigue corriendo y no emite nada para ella |

**Uno parecido que encontré y no toqué:** si se pierde la tarjeta gráfica durante un viaje o un documento, el aviso dice «Puse la pausa» y no la
puso. Es raro y no deja el juego roto.

## 5. Resultados [VERIFICADO]

- **Batería ordinaria completa:** 256 pruebas en 72 archivos, en 45 minutos, desde una copia idéntica en `C:` y con la misma huella antes y después:
  **255 pasan y 1 falla.** La que falló (`escaleraCaminada`, el pozo) es un **defecto de la prueba**: dejaba de mirar a El Inquilino un instante antes
  de que me alcanzara y se quedaba con el penúltimo escalón. Medido, me alcanza siempre entre −1,01 y −1,18 m, y la prueba pide −1. Corregida, pasa 3 de 3.
  **No repetí la batería entera** por ese cambio de una línea en una prueba; el juego no se tocó.
- **Hubo un intento anterior, cortado:** a las 152 pruebas Windows no pudo leer una voz de la USB y se cayó el servidor (§6). Ya había 4 fallos. **Tres eran
  defectos de las pruebas,** corregidos antes de repetir: *las manos* (un redondeo del reloj, y una puerta lejana del ambiente que suena al azar), *una voz en pausa*
  (contaba una palabra ya dicha) y *algo contesta* (dependía de por dónde paseara ella: M29 y M30 contestan igual, 350–356 y 348–355 de 400; ahora la
  prueba la sostiene a 14 distancias y exige la regla exacta). **El cuarto depende de la carga:** el cambio de piso por la escalera tarda 0,56 s con el equipo libre
  y más de 2,2 s, el límite es 2, con otros navegadores a la vez. No la toqué: en la batería completa pasó.
- **Unitarias, con un corredor propio que no es Vitest:** 893 de 893, en 58 archivos. En `derrumbe` cambié lo que pedía la línea duplicada y
  añadí que haya una sola por sonido, que el farol acabe apagado y que la lluvia vuelva entera.
- **Las manos no cambian el juego:** 470 cuadros con puertas, llave, muro, medición y linterna, con ellas y sin ellas: mismos ruidos, sonidos,
  puertas, posición y luz, cuadro por cuadro.
- **El Inquilino, como en M29.** `src/ia` y `src/jugador` son idénticos, archivo por archivo. **B3** pasa en la batería (`zonasCerradas`). **B4:** 2 400 retiradas, 0,301 m
  por su cuenta como mucho y ninguna caza. **B5:** 1 040 encuentros y ninguna desaparición a la vista.
- **Tipos** 0 y 0. **Compilación de producción** correcta, 26,6 MB; en `dist` no están el modo creador, el escondite ni las manos.
- **Coste en este PC** (no dice nada de un teléfono): 4 dibujos, 4 texturas y 0,02 ms de cálculo por cuadro.
- **`Juego.ts`:** 700 líneas. `package.json`, `package-lock.json` y `estructura.txt`, iguales. Guardado en la v8. Sin dependencias nuevas.
- **Originales intactos:** los 128 archivos de `recursos-originales/` y `src/creador/manos.glb`. De `Poly Haven/` no se usó nada.
- **Huella de lo entregado** (`src`, `public`, `pruebas` y la configuración): `7367fa99…`. La de la batería era `f2769fc1…`; las separa solo la línea de esa prueba.

### Los dos APK

| Etiqueta | Bytes | SHA-256 |
|---|---:|---|
| `M30-sin-manos` | 27 074 476 | `b744096dfe3333f23545ac19e5c43577485a0c3256974b3acf6da534647861d4` |
| `M30-con-manos` | 28 284 948 | `a476d907a18051bd259107583f4a41b56b1d80d782fcfb9d7fefe115949b1587` |

Comparados por dentro: el segundo solo añade las manos y sus dos modelos. Hay copia en `C:\ElMundoDeManu_GameStudio\Respaldos\LasParedesOyen\2026-12-29-APK-M30`.

Se instalan como «Paredes PRUEBA», al lado de la app normal. El que mandé primero (`M30-referencia-sin-manos`, `c62966dc…`) queda reemplazado por
`M30-sin-manos`: el código cambió después y ya no servía para comparar.

## 6. Defectos y riesgos que quedan

1. **La memoria USB (D:) puede estar fallando.** Dos veces hoy Windows no pudo abrir una voz (`intro-04.mp3` y `intro-06.mp3`) y se cayó el
   servidor de pruebas; los dos archivos están bien. Windows pide «reparación completa» del volumen, pero no hay errores de disco en su registro:
   la causa no está demostrada. **No la reparé: es decisión del creador.** La batería final corrió desde una copia idéntica en `C:`.
2. **Nada de M24 a M30 se ha medido en un teléfono** (CX-16).
3. **No puedo oír.** Lo del polvo que tapa los oídos solo lo puede juzgar una persona.
4. **Las puertas empujan siempre igual:** la mano no sigue la hoja mientras gira, la acompaña un momento.
5. **Vitest no se corrió** (CL-04).

## 7. Decisiones que esperan al creador

- **Conectar el Realme,** cuando le quede bien.
- **La USB:** ¿la reparamos, o se pasa el proyecto al disco?
- ¿Se cierran CX-41 a CX-44?
- **Más escondites:** quedó [preparado, sin programar](../../propuestas/E1-escondites-respiracion-muebles.md) (§11). Depende de que pruebe el del 402.
- Las de antes: los textos de El último turno, las voces de M25 y M26, los golpes de M27 y «Una de más».

Capturas en [capturas-M30](capturas-M30/).

## 8. Para Codex

- **CX-41:** `Vigilancia.pausaPendiente`. Perder el audio dos veces en el mismo viaje, y recuperarlo entre las dos miradas.
- **CX-43 y las manos nuevas:** `Manos.ts` y `ModeloManos.ts`. Cambiar de calidad mientras cargan, y apagarlas en medio de un gesto.
- **Que las manos no emitan nada:** solo el golpe de muestra de F8 suena, por el bus de la interfaz.
- **El final:** `HUD.fundir` con `seLee` y `data-solo-mirar`. Pausar, morir o salir al menú con la pantalla a negro.
- **El APK con manos:** que `VITE_MANOS` no pueda llegar a la compilación publicada.
