# Evidencias de M35 (2026-12-30, Claude Code)

Salidas reales, resumidas en `CLAUDE-REPORT.md` R28. Las rutas personales están quitadas. **Nada de esto se midió en un teléfono.**

## CX-47: los casos de Codex R16

Sobre una tanda inventada y completa (ocho archivos, con los mismos campos que escribe la herramienta). «no»: no concluye.

| Caso | M34: arranques / paseo | M35: arranques / paseo |
|---|---|---|
| La tanda buena | concluye / concluye | concluye / concluye |
| Estrenos a 27 °C y las demás a 31 °C | **concluye** / – | no: «empezaron con 4 °C de diferencia (máximo 2)» / – |
| El estreno del primer B, en la tercera apertura | **concluye** / – | no: «las aperturas fueron «otra, otra, primera»…» / – |
| `conManos = null` en el primer A | **concluye** / **concluye** | no / no: «esta compilación no dice si lleva manos» |
| Los paseos sin `recorrido` | – / **concluye** | – / no: «no se comprobó el recorrido» |

**Los 132 controles anteriores** (11 daños en cada una de las 12 aperturas) están ahora escritos en `medicionAndroid.spec.ts`. Los 132 pasan, y más estrictos: con una
apertura mala no concluye ninguna de las dos filas de arranques.

**El barrido.** Cada dato de los archivos, borrado, nulo y de otro tipo; en un bloque y en los cuatro a la vez:

```text
m34: 1716 daños; siguen concluyendo con 41 datos que importan; se cae con 9
m35: 1716 daños; siguen concluyendo con 0 datos que importan; se cae con 0
```

Entre los 41 de M34, además de los de Codex: el total que no sale de sus muestras, `conManos` con un texto, la calidad distinta de la pedida, las manos o el recorrido «no
válidos» sin motivo escrito, y faltar lo mismo en los cuatro bloques. Aparte, una corrida cortada por un error **sin mensaje** contaba como buena.

## CL-09: los diez `smoothstep`, antes y ahora

El juego real, el mismo cuadro con el reloj parado, dibujado con las expresiones de antes y con las de ahora. Píxeles distintos y, entre paréntesis, cuánto cambia el que más
(de 255). Chrome con la gráfica Intel UHD del computador del creador.

| Escena | Baja | Media | Alta |
|---|---|---|---|
| La lluvia y el asfalto mojado | 0 | 0 | 1 (1) |
| La camioneta | 0 | 0 | 0 |
| El derrumbe, cayendo | 0 | 0 | 0 |
| El derrumbe, con el polvo encima | 0 | 0 | 0 |
| El derrumbe, asentado | 0 | 0 | 1 (1) |
| La mirilla | no usa sombreador | 0 | 1 (1) |
| La mirilla, 20 veces más clara | no usa sombreador | 3 (1) | 6 (1) |

El mismo cuadro dos veces da 0 en las 21 mediciones. Un nivel de 255 en un píxel suelto es redondeo (1 − x) y no se ve; esos píxeles sueltos cambian de una corrida a otra.

**La comparación sí los ve.** Píxeles que cambian al apagar cada efecto:

| Efecto | Dónde | Baja | Media | Alta |
|---|---|---|---|---|
| Rayas de la cebra | `SueloMojado.ts:162` | 36 505 | 62 266 | 68 685 |
| Desgaste de la línea | `SueloMojado.ts:167` | 3 153 | 5 500 | 6 011 |
| Desgaste de la cebra | `SueloMojado.ts:168` | 36 505 | 62 266 | 68 685 |
| Salpicaduras | `SalpicadurasLluvia.ts:61` | no lleva | 482 | 1 415 |
| Gotas en la camioneta | `Camioneta.ts:192` | no lleva | 5 814 | 6 299 |
| Un dedo en el vidrio | `postproceso.frag.glsl:123` | no lleva | 31 543 | 31 383 |
| Otro dedo | `postproceso.frag.glsl:124` | no lleva | 14 517 | 14 508 |
| El rayón | `postproceso.frag.glsl:125` | no lleva | 1 743 | 1 743 |
| El tubo | `postproceso.frag.glsl:131` | no lleva | 688 444 | 688 019 |
| El filo de latón | `postproceso.frag.glsl:132` | no lleva | 37 875 | 37 818 |

Los cinco de la mirilla, con el cuadro 20 veces más claro.

- **Las expresiones «de antes» son exactamente las de `451a592`:** al devolver las diez, los cuatro archivos quedan idénticos a los de ese commit.
- **No queda ninguna al revés:** ni en `src` (`sombreadores.test.ts`, que en `451a592` encuentra las diez) ni en lo que el juego manda a compilar en cada calidad, incluido three.js.
- **En el paquete de producción,** frente al de M34, solo cambian esas diez expresiones, los finales de línea de ese sombreador y los nombres con huella.

## Pruebas

```text
npx playwright test --config pruebas/playwright.config.ts medicionAndroid calleM32 mirilla sombreadoresM35 --workers=3 --fully-parallel
  calleM32.spec.ts          6 pasan   (la calle y los cerros en las tres calidades, el auricular)
  medicionAndroid.spec.ts  12 pasan   (CX-47: 9 de lógica y 3 abriendo el juego)
  mirilla.spec.ts           8 pasan
  sombreadoresM35.spec.ts   6 pasan   (CL-09: antes contra ahora; en esta corrida, como mucho 3 píxeles sueltos, 1 nivel de 255)
  32 passed (4.4m)          0 fallan, 0 repetidas
```

- Tipos del juego y de las pruebas: 0 y 0 errores.
- Unitarias con el corredor propio, que **no es Vitest**: 905 pasan, 0 fallan, 59 archivos.
- Compilación de producción: correcta, 174 archivos, 26 MB. Sin `__juego`, `__sonda`, modo creador, manos, botella ni escondite.

## Los APK de prueba

Compilados con Gradle sin conexión: no pudo bajar ni actualizar nada. Lo versionado de `android/`, `package.json` y `package-lock.json` quedó igual. Firmados con la llave de depuración;
versión 1.0.2, código 3, sin cambios.

```text
7c3c012a2d9816a7e77d49b20294e34b0df06578b8ffdf7cbfb4ff2263d61e8e  M35-sin-manos.apk  (sin ningún modelo de manos dentro)
d46f6d0547b92af7a15b1409ca89abe0754169ef667932a61564b57b901ccbcd  M35-con-manos.apk
fuenteSha256 de los dos: 53b78264bd3da75d0c22fa8b606afc69d179027ac7e1dacf97e39d20fe6700b6
```

## El ensayo de la herramienta, en un emulador

**No son resultados del Realme C55 ni de ningún teléfono.** Sirve para saber si la herramienta corregida lee bien lo que ella misma escribe. Emulador de Android 17 en el
computador del creador, `tanda` con paseos de un minuto y descansos cortos. Se corrió dos veces.

**La segunda, completa.** Los ocho archivos se juzgaron bien, sin un solo reparo falso:

```text
Bloque 1, sin manos    3 aperturas VÁLIDAS · paseo VÁLIDO, 126,9 m, 28 puntos de control · sin manos en pantalla
Bloque 2, con manos    3 aperturas VÁLIDAS · paseo VÁLIDO, 126,5 m, 28 puntos de control · manos en el 100 % de los cuadros
Bloque 3, con manos    3 aperturas VÁLIDAS · paseo VÁLIDO, 129,5 m, 28 puntos de control · manos en el 100 % de los cuadros
Bloque 4, sin manos    3 aperturas VÁLIDAS · paseo VÁLIDO, 128,9 m, 28 puntos de control · sin manos en pantalla
Comparación [ABBA]     NO CONCLUYE: «fps» cambia 4.1 entre corridas del mismo APK, y hay que poder ver 2
                       NO CONCLUYE: «hastaInicioMs» cambia 505 entre corridas del mismo APK, y hay que poder ver 500
```

Que no concluya es lo correcto: en el emulador, el mismo APK varía más que lo que se quiere medir. **De ahí no se saca nada sobre las manos.**

**La primera se cortó en el segundo bloque** porque el juego no cargó en tres minutos. Sirvió para tres cosas:

- **La tanda cortada no concluyó nada:** «la corrida no terminó» y «faltan corridas válidas de los dos APK».
- **No fue el juego ni las manos.** El portátil estaba sin corriente, con el procesador al 19-22 % de su velocidad y menos de 1 GB de memoria libre. El APK sin manos iba igual de lento
  (33 segundos en pedir su primera página), y con el portátil enchufado las doce aperturas cargaron sin problema.
- **Un defecto, corregido:** cuando el juego no cargaba, `medirAndroid.mjs` se iba y dejaba la app abierta, calentando el teléfono. Ahora la cierra siempre que se detiene;
  comprobado con la app abierta antes y cerrada después.
