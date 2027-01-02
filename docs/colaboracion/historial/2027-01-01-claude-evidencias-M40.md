# Evidencias de M40 · 2027-01-01

> Claude Code. Las resume [`CLAUDE-REPORT.md`](../CLAUDE-REPORT.md) R33. Todo desde `C:`, sobre `06d48ff` con los cambios de M40 sin commit. Sin teléfonos, sin Vitest, sin B8 ni mediciones restringidas.
> Capturas: [lanzar, cuadro a cuadro](capturas-M40/1-lanzar.jpg) y [ella inspeccionando](capturas-M40/2-inspeccion-aclarada.jpg), esta aclarada para poder verla: el juego es más oscuro.
> «Antes» es el código de M39 (`06d48ff`), medido con el mismo guion.

## 1. CX-53 · Botellas y latas

**La causa:** el objeto nacía donde estaba la mano, 40 cm delante de los ojos. Pegado a una puerta, eso es el otro lado. Al patearlo pasaba algo parecido: un solo empujón largo saltaba una hoja de 7 cm.

| Caso | Antes | Ahora |
|---|---|---|
| El de Codex: `p402` con llave, (18,85 / 14,0195) m hacia +Z | Sonaba en Z 19,24, dentro del apartamento (0,58 la lata y 0,8 la botella) | Choca con la hoja y suena de este lado |
| 168 lanzamientos contra la 402: con llave, cerrada y abierta; dos lados, siete ángulos, lata y botella, toque y mantenido | — | **0 cruzan cerrada.** Abierta, pasan |
| 48 patadas contra la puerta cerrada | Cruzaba (Z 14,65 y 14,94) | **0 cruzan** |
| 600 lanzamientos al azar, 150 por piso, con las puertas como caigan | — | **0 atraviesan nada,** todos caen y todos suenan |

Las reglas del 402 no se tocaron: la puerta sigue con llave y nada la abre.

## 2. CX-54 · La inspección

**La causa:** la ronda movía a El Inquilino en línea recta hasta el lado elegido, y solo miraba si ese destino estaba libre.

| Qué | Antes | Ahora |
|---|---|---|
| El caso de Codex: cama del 203, paso (25, 1) | 59 cuadros con el centro dentro de la cama | **0** |
| 43 recorridos en los tres escondites, mirando cada cuadro | — | 0 cuadros dentro de un mueble; ningún salto mayor de 4 cm |
| El cuerpo entero (los huesos del modelo), lo más hondo que entra | Cama 0,46 m · mesa 0,55 m · ropero 0,24 m | Cama 0,18 · mesa 0,10 a 0,14 · ropero 0,07: la mano o el brazo apoyados |

Rodea el mueble si hay por dónde; si no, se queda en su lado o se arrima hasta donde cabe. Se agacha solo cuando llegó y tiene sitio.

**Lo que no quedó perfecto:**
- **En el pasillito entre la cama y la pared** (paso 25, 1) no cabe más atrás: un antebrazo entra unos 40 cm en el colchón. Desde debajo de la cama no se ve. Ahí no se agacha.
- **Si aparece ya pegada al mueble,** su cuerpo lo toca un instante y retrocede enseguida.

## 3. CX-55 · La salida

**La causa:** ella se paraba tan cerca que las tres salidas del ropero daban «ocupado» y el aviso se agotaba esperando. En la cama había otra: el juego sacaba al jugador por donde miraba, aunque fuera hacia ella.

**Lo que cambió,** sin alargar el aviso ni hacerla más lenta: al descubrirme se echa atrás para lanzarse y deja un paso; y salgo por el lado al que ella tarda más en llegar.

- **El caso de Codex** (ropero, paso 22, 2, Normal): antes moría en `saliendo` a los 2,31 s. Ahora sobrevive saliendo de inmediato y a los 0,5 s.
- **36 situaciones por dificultad** (tres escondites, desde varios sitios, recién llegada o ya tocando, reaccionando de inmediato y a 0,5 s): **en las 36 hay una huida que funciona,** en Historia, Normal, Difícil y Pesadilla.
- «Una huida que funciona» la corre un robot que sabe hacia dónde ir. **Correr a ciegas hacia la puerta todavía mata en varios casos,** y se dejó así: es un juego de terror.

| Quedarse quieto después de «Sabe que estás aquí»: muerte a los… | Mesa | Cama | Ropero |
|---|---:|---:|---:|
| Historia | 4,02 s | 2,31 s | 2,78 s |
| Normal | 3,59 s | 1,91 s | 2,36 s |
| Pesadilla | sin medir aparte | 1,61 s | 2,05 s |

## 4. CX-56 · El audio cortado

Con el audio detenido, romper una botella y todos los rebotes de una lata crean **0 fuentes** (en M39, Codex contó dos de más con una rotura y un golpe). El aviso para ella sale igual: 0,58 la lata y 0,8 la botella. Al volver el audio suena lo nuevo y nada de lo viejo.

## 5. La lata sin límite de veces

Un robot en el pasillo del Piso 4, ocho intentos de cada forma, en Normal:

| Dónde está él | Qué hace el robot | Qué pasa |
|---|---|---|
| A 2,4 m, escuchando | Se calla y espera | Se va, 8 de 8 |
| A 2,4 m | La lanza a sus propios pies, la recoge y repite (el caso de Codex) | **Lo delata a la segunda y muere, 8 de 8,** a los 2,7 s. En M39 no pasaba nada |
| A 2,4 m | La lanza pasillo abajo, entre los dos, y va detrás de ella | Muere, 8 de 8, a los 9 s: lo hace volver |
| A 7 m, acercándose | Se calla y espera | Muere 2 de 8 |
| A 7 m | La lanza lejos una vez | Muere 2 de 8, unos 5 s más tarde |

Lo de la segunda fila no es un castigo nuevo: es la regla que ya tenían puertas y cajones desde M28, y que los lanzamientos no seguían. **No encontré una ventaja que pida otra penalización:** la lata compra segundos, no seguridad.
Es un robot en un solo pasillo; cómo la usa una persona está por verse.

## 6. CL-13 · La prueba que contaba un sonido de más

Repetí el corte de audio **279 veces,** identificando cada sonido continuo por lo que es y dónde está.

- La cuenta vieja no cuadró en 21, con lo nuevo y sin lo nuevo. **En las 21, la diferencia era el zumbido del bombillo del 401** (`lampara401`), que el juego prende y apaga según la distancia y el parpadeo.
- Ningún sonido se perdió ni se duplicó en las 279.
- **Lo que esto no demuestra:** qué pasó en la corrida vieja que falló. Muestra que el zumbido basta para hacerla fallar; no que fuera eso.

La prueba ahora exige más: qué sonidos faltan, cuáles sobran y cuáles están dobles. Le metí a propósito un sonido doble y uno perdido y detectó los dos.

## 7. La versión pública y la candidata

- **Pública:** 175 archivos, **los 175 idénticos** a los de `a3ec6e6`, comparados por SHA-256. Por el camino dejó de serlo dos veces, por una constante y un `import` nuevos que se colaban en la compilación. Los dos se quitaron y se volvió a comparar con el código final.
- **Candidata** (`--mode candidata`): 178 archivos, 1,8 MB más. F8 no abre nada y no existe `__juego`. Recoger, llevar el brazo atrás, lanzar y romper funcionan; la consola queda limpia.
- **`creador:manos.ver`:** con la preferencia vieja guardada en `true` y las manos ocultas en Ajustes, en la candidata las manos **no** salen.

## 8. Pantalla táctil, emulada

Chrome a 800 × 360 con toques simulados. **No es un teléfono** (D-067).

| Gesto | Resultado |
|---|---|
| Toque de 60 ms | La botella llega a 4,92 m |
| Mantener 900 ms | 7,13 y 7,11 m |
| Agacharme con el brazo atrás | Se cancela y el botón pasa a «Dejar sin ruido» |
| Con algo en la mano / vacía | El botón dice «Lanzar» / «Señuelo» |

## 9. Las manos

Fotografiadas cuadro a cuadro con un objeto en la mano: lanzar, toque corto, recoger, puerta, linterna, grabadora y documento. Sin saltos ni errores de consola.
Al lanzar, la manga tapaba media pantalla: se rehizo el gesto (0,3 s) y el brazo ya no baja de la horizontal.

## 10. Rendimiento contra M39

Mismo computador, misma escena y mismo recorrido, intercalando los dos códigos.

| | M39 | M40 |
|---|---:|---:|
| Llamadas de dibujo (Baja) | 105 | 105 |
| Triángulos (Baja) | 32 058 | 32 058 |
| Cuentas de las manos, por cuadro | 22 a 24 µs | 22 a 24 µs |
| Simulación, por paso | 0,07 a 0,1 ms | 0,07 a 0,1 ms |

**El tiempo por cuadro no separa una versión de la otra:** cambia más entre dos pasadas iguales que entre M39 y M40. Lo nuevo entero, sobre lo publicado, costó de 2 a 14 % en Baja y de 3 a 9 % en Media y Alta, con cualquiera de los dos códigos.
En unas pasadas de Baja, M40 salió más alto que M39 (10 a 14 % contra 2 a 7 %); al medir por partes, M39 dio igual o más. **No encontré un costo nuevo, y tampoco puedo descartar uno pequeño.** En un teléfono, sin medir.

## 11. Pruebas

| Qué | Resultado |
|---|---|
| `typecheck` y `typecheck:tests` | 0 errores |
| Unitarias, 59 archivos (corredor propio; Vitest sigue sin usarse) | 906 de 906 |
| Recorridos relacionados, 32 archivos | 150 de 150, 0 saltados |
| Repaso de 10 de esos archivos con el código definitivo | 48 de 50. Las dos que fallaron, repetidas: 24 de 24 |

- **Nuevas:** 8 en `sueltosM40` y 10 en `esconditesM40`. Llevan los casos exactos de R20.
- **Por qué no toda la batería:** lo cambiado vive en las manos, los escondites, los objetos sueltos y una línea de la persecución. Se corrieron esos y todo lo que los toca: guardado, dificultad, cambios de piso, encierros, audio, muebles, puertas y el final.
- **La tanda se hizo en dos partes:** el portátil se reinició a las 22:29 con 75 pasadas y se corrieron las que faltaban.
- **Dos fallos en el camino, los dos explicados.** `instintoM31` falló porque un filtro mío de las manos era demasiado ancho; se corrigió el código, no la prueba. `finalPiso3` falla si se corre una línea suelta, porque depende de la anterior: completo, pasa.
- **Otros dos fallos en el repaso final:**
  - `esconditesM40`, la cama: la prueba pedía que ella se agachara al menos tres veces de cinco. Su paciencia es al azar (2,8 a 4,6 s) y con poca no alcanza a acomodarse. Ahora se comprueba en cada caso que se agache si le cabe el cuerpo, y solo entonces. **Cambió la prueba, no el juego.**
  - `manosM30`: una carga no arrancó en 2 minutos. La página se quedó con el texto que trae antes de ejecutar el juego y sin el aviso de los 20 s, así que el código no llegó desde el servidor de desarrollo. Después cargó bien las 33 veces siguientes. **Causa probable, no demostrada.** La versión publicada va empaquetada y no usa ese servidor.
- **Con los botones de F8 y el teclado,** como dice la guía: la cama, el ropero y la lata funcionan de principio a fin.

## 12. Un daño en `node_modules`, causado por un enlace mío y reparado

**Qué pasó.** Para comparar compilaciones, puse en mi carpeta temporal un enlace al `node_modules` del proyecto. El 2027-01-01, hacia las 23:23, algo vació parte de esa carpeta temporal y, a través del enlace, borró archivos del `node_modules` verdadero: seis paquetes de `@capacitor`, la carpeta `.bin` y `.package-lock.json`. El juego dejó de abrir con `npm run dev`.

**Qué no sé:** qué hizo el borrado. No lancé ninguno a esa hora y los registros de Windows no lo dicen. **El enlace sí fue mío:** sin él, el proyecto no se habría tocado.

**Cómo quedó.**

- Repuse **649 archivos** desde el respaldo `2026-12-23-S2-node_modules`, que tiene las mismas versiones que `package-lock.json`. Todos coinciden con las huellas del respaldo. No sobrescribí ninguno, ni usé internet ni `npm install`.
- No repuse `.package-lock.json`, que npm vuelve a crear, ni la caché de Vite.
- Después: no falta ninguno de los 278 paquetes, los tipos dan 0 errores, la compilación pública sigue idéntica y el juego abre.
- El código, los documentos, Git, los respaldos y el AAB **no se afectaron:** `node_modules` no está en el repositorio.
- Quité los enlaces de la carpeta temporal. No volveré a crearlos.
