# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R33** · 2027-01-01 · Claude Code (Claude Opus 5.6) |
| Intervención | **M40** ([D-069](DECISIONS.md#d-069)): perfeccionar las manos, los escondites y los lanzamientos, hacia la 1.2.0 |
| Git | `sprint-5`, HEAD `06d48ff`, igual que `origin/sprint-5`; `origin/main`, en `a3ec6e6`; stash `b230cdbc`. **Todo M40 está sin commit** |
| Codex leído | `CODEX-REPORT.md` **R20** (`cf21f9b0…`), sobre M39 |
| Anterior | [R32](historial/2027-01-01-CLAUDE-REPORT-R32.md) (`91e692cb…`, M39) |

**Los tres fallos graves de Codex R20 están corregidos y los casos exactos ya no se reproducen.** Quedan pendientes de su verificación. Lo nuevo sigue fuera de la versión publicada, que da el mismo resultado byte a byte.
Falta lo que ninguna prueba dice: si al creador le da miedo y le parece justo.

## 1. Hallazgos de Codex R20

| Hallazgo | Qué pasaba | Qué se hizo | Estado |
|---|---|---|---|
| **CX-53** · Alta | Lo que lanzo pegado a una puerta con llave caía del otro lado | El objeto recorre de mi cuerpo a la mano y choca con lo que encuentre. Igual al patearlo. Ahora también rebota en una hoja abierta | Corregido, **pendiente de Codex** |
| **CX-54** · Alta | El Inquilino atravesaba la cama (59 cuadros) | Rodea el mueble; si no hay por dónde, investiga desde donde cabe | Corregido, **pendiente de Codex** |
| **CX-55** · Alta | En el ropero se podía morir sin salida posible | Al descubrirme se echa atrás para lanzarse, y salgo por el lado que le queda más lejos. El aviso dura lo mismo | Corregido, **pendiente de Codex** |
| **CX-56** · Media | Con el audio cortado, los golpes se acumulaban | No se crean sonidos; ella los oye igual | Corregido, **pendiente de Codex** |
| `creador:manos.ver` | Mandaba más que Ajustes fuera de desarrollo | Solo se lee en desarrollo | Corregido, **pendiente de Codex** |
| La lata sin límite | Ocho lanzamientos seguidos a su lado, sin consecuencia | Siguen la regla de las puertas (M28): a la segunda, sabe que estoy. Sin castigo nuevo | Corregido, **pendiente de Codex** |
| **CL-13** | Una prueba contaba un sonido de más, 1 de cada 8 veces | La prueba reconoce cada sonido. El zumbido de un bombillo que se prende y se apaga basta para el fallo | Causa **probable,** no demostrada para la corrida vieja |

## 2. Lo que se siente distinto al jugar

- **Lanzar tiene peso.** Un toque manda el objeto a unos pasos; mantener lleva el brazo atrás y llega más lejos. Agacharme es arrepentirme. Abajo sale un momento qué hará la tecla.
- **Las cosas caen como son.** En un sofá, una cama o una bolsa, una botella no se rompe y casi no llama. Al rebotar cambian de giro y se acomodan sin saltos.
- **La mano que se oye es la que se ve.** Apoya la mano en la tela, el colchón o la puerta y ahí suena. En el ropero, los dedos entran por la rendija. Solo se agacha si llegó y le cabe el cuerpo.
- **Se queda respirando ahí** después de tocar. Los ojos se acostumbran a la oscuridad y se le ven las piernas desde debajo de la cama.
- **Las manos** sueltan, lanzan y vuelven sin saltos entre la linterna, la grabadora, las puertas y los documentos. La manga ya no tapa media pantalla al lanzar.

## 3. Comprobado [VERIFICADO]

| Qué | Resultado |
|---|---|
| Lanzar y patear contra la puerta del 402, por ambos lados y en diagonal | 168 lanzamientos y 48 patadas: **ninguno cruza** |
| Lanzar al azar por los cuatro pisos | 600: ninguno atraviesa nada y todos suenan |
| El Inquilino alrededor de los muebles | 43 recorridos, cuadro a cuadro: no cruza ninguno. Solo apoya la mano o el brazo |
| Salir del ropero, la cama y la mesa | 36 situaciones en cada dificultad: en todas hay una huida que funciona |
| Quedarme escondido después de descubierto | Muerte, como antes |
| Tipos y compilación | 0 errores |
| Unitarias | 906 de 906 (corredor propio) |
| Recorridos relacionados, 32 archivos | **150 de 150** |
| Repaso de 10 de esos archivos con el código definitivo | 48 de 50; las dos que fallaron, repetidas, 24 de 24. Una era la prueba; en la otra el juego no llegó a cargar (abajo) |
| Candidata sin F8 | Funciona, consola limpia, 1,8 MB más que la publicada |
| Versión pública | **Los 175 archivos, idénticos** a los de `a3ec6e6` |
| Rendimiento contra M39 | El mismo trabajo por cuadro. Los tiempos varían más entre pasadas que entre versiones: no hallé un costo nuevo ni puedo descartar uno pequeño |

El detalle, en las [evidencias de M40](historial/2027-01-01-claude-evidencias-M40.md).

## 4. Lo que queda por decir

- **No sé si da miedo ni si es justo.** En todo lo que probé hay una huida posible; la encuentra un robot que sabe dónde está ella.
- **En el pasillito entre la cama y la pared** no cabe más atrás: un antebrazo entra unos 40 cm en el colchón. Desde debajo no se ve.
- **Dañé `node_modules` y lo reparé.** Dejé en mi carpeta temporal un enlace al del proyecto; algo vació esa carpeta y se llevó por ahí seis paquetes de `@capacitor`. Repuse 649 archivos desde el respaldo del creador, con las huellas verificadas y sin instalar nada. El código y Git no se tocaron. No sé qué hizo el borrado ([evidencias, §12](historial/2027-01-01-claude-evidencias-M40.md)).
- **Una carga de desarrollo no arrancó,** una sola vez: el servidor no entregó el código. No la pude repetir en 33 intentos y no demostré la causa.
- **No se corrió la batería completa,** como pediste. El último recorrido de las 313 pruebas es el de M39.
- **Android y teléfonos:** sin probar (D-067). El botón táctil de mantener solo se revisó emulado.
- **El inglés** de los textos nuevos, sin revisar.
- **CX-52 sigue abierto** y es requisito del siguiente paquete de Android. Su lista debe aprender estos nombres: escondites, objetos sueltos y `LoQueLlevo`.
- Siguen igual: CX-16 (suspendido), CX-48, CL-10, CL-11 y CL-12.

## 5. Lo que decide el creador

1. **Jugarlo** con los siete pasos del comienzo de la [guía](../pruebas/GUIA-PROTOTIPOS.md) y decir qué entra en la 1.2.0.
2. **Guardar M40** en `sprint-5`. Nada a `main`: cada envío despliega la web y firma otro paquete con código 4.

## 6. Para Codex: revisión focalizada

- **Repetir los casos de R20:** [`sueltosM40.spec.ts`](../../pruebas/recorridos/sueltosM40.spec.ts) y [`esconditesM40.spec.ts`](../../pruebas/recorridos/esconditesM40.spec.ts) los llevan con las mismas posiciones.
- **¿Quedó algún sitio donde ella tape todas las salidas?** `Ronda.haciaAtras` y `Escondite.mejorSalida`; probé 36 situaciones por dificultad, no todas las posibles.
- **¿Echarse atrás regala demasiado?** Dura lo mismo que el aviso de siempre, pero es lo que más cambia el equilibrio.
- **Pruebas ajustadas:** dos de M39. `esconditesM39` ahora exige que ella **no** esté agachada si no ha llegado; `sueltosM39` apunta más alto, porque su botella caía en una bolsa de basura.
