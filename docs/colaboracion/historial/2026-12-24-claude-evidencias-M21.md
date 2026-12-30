# Evidencias de M21 — primera parte: medición, correcciones y cambio de piso (Claude Code, 2026-12-24)

Respaldo de [`CLAUDE-REPORT.md`](../CLAUDE-REPORT.md) R14 ([D-047](../DECISIONS.md#d-047)). Las secciones 1 a 6 son
anteriores al teléfono; lo medido en el Realme C55 está en la **sección 7**, que matiza la 2. El escondite no está empezado.

## 1. La medición de M19 no fue un recorrido completo (CX-16)

- La sesión «Baja, 12,4 min, 43,8 FPS» del Realme se quedó en la vuelta 3 desde el segundo 127 hasta el 743.
- Reproducido en el PC con el mismo paseo: el robot se queda en (14,95; 6,75), en el vano del baño del 401. El director
  cierra esa puerta y el robot la empuja sin parar.
- **Los 43,8 FPS valen como tiempo de juego sin cierres, no como recorrido.** La meta de 30 FPS paseando queda por medir.

| Error de la herramienta | Arreglo |
|---|---|
| La batería se guardaba como `nivel` y pisaba la calidad | `bateriaPct`, `calidadPedida`, `calidadEfectiva`, `limiteFps`, `lienzo` |
| El paseo podía trabarse sin avisar | Cuenta vueltas, puntos y metros; reabre las puertas; a los 9 s sin llegar anota el atasco. La sesión dice si es válida |
| No se sabía qué APK se medía | Huella del APK leída del teléfono, y `compilacion.json` dentro del APK |
| El APK mezclaba la web de medir con la de producción | Lleva solo la suya |
| Cada corrida pisaba la anterior | Archivos con fecha y hora; los interrumpidos también quedan |
| Contaba refrescos de pantalla, no dibujos del juego | Cuenta dibujos. Con el límite de 30 daba 59,8 FPS; ahora 29,7 |
| Si se soltaba el cable, seguía sin vigilar la temperatura | Se detiene |

Con el arreglo, 7 minutos seguidos en el PC: 401, 11 vueltas y 652 m; 402, 13 vueltas y 640 m; 0 atascos.

**Los FPS con límite de R13 (30,3) y los de la tercera batería (25,96)** son dos corridas distintas de la misma prueba; la
segunda, con tres navegadores a la vez y sin GPU. No miden rendimiento.

## 2. El cambio de piso lento en el emulador: causa encontrada

**Ojo:** en el Realme C55 esta lentitud no apareció (sección 7). Lo que sigue vale para el emulador.

Emulador, APK limpios, el mismo teléfono virtual. Lo que tarda en enlazar seis programas (ms), sin recargar la página:

| Compilación | 1.ª ronda | 2.ª ronda (otro orden) |
|---|---|---|
| M19 | 169–193 | 177–183 |
| M20 | 954–989 | 1015–1069 |
| M20 sin *workers* | 929–962 | 1088–1140 |
| **M20 con los lienzos por software** | **136–141** | **153–160** |

**Causa:** los lienzos 2D de la carga se pintaban acelerados y se leían de vuelta uno por uno. En la WebView de Android eso
dejaba lento el proceso gráfico para toda la sesión. **Arreglo:** `LienzoSuelto.ts` los pide siempre por software.

| Peor cuadro (ms) | M19 | M20 | Corregida (dos corridas) |
|---|---|---|---|
| 4 → 3 | 533 / 500 | 1200 / 1867 | **267 / 183 · 250 / 150** |
| 3 → 4 | 833 / 733 | 1767 / 2283 | **333 / 317 · 267 / 267** |

La duración vuelve a 2,1–2,2 s (M20: 3,9–5,6). La carga en el emulador: 5,7–6,1 s (M19), 4,8–5,2 (M20), **4,5–4,7**.

**Corrección a R13:** dije que los *workers* y la caché estaban descartados. La prueba de los *workers* era inválida:
recargaba la página sin reiniciar el proceso, que ya venía lento. El resultado (no son los *workers*) se confirmó ahora con
un APK que arranca sin ellos.

**PC:** hoy Chrome usó la gráfica Intel integrada, con otro emulador abierto, y se cerró varias veces. Los tiempos no se
comparan con los de R13. En relativo, M20 y la corregida son parecidas y las dos mejores que M19 (4 → 3: 2583, 1764 y
1664 ms). Falta repetirlo con el equipo libre.

## 3. Hallazgos de Codex R4

| Hallazgo | Qué cambió | Prueba (`robustezM21`) |
|---|---|---|
| CX-18 | Ocho fallos seguidos detienen el bucle, pausan, callan el audio y muestran una pantalla HTML con el primer error, «Intentar seguir» y «Volver a cargar». Si falló el dibujo, no se simula hasta dibujar bien | Fallo permanente al dibujar y al simular; uno de cada tres no detiene |
| CX-19 | Al vencer el plazo se pide el piso entero; el control vuelve solo tras un dibujo correcto | Sin dibujos hasta 7,5 s, por escalera y por ascensor |
| CX-20 | Si falla el envío, el trabajo se hace al momento en el hilo principal; se ignoran respuestas con otro número | `postMessage` siempre falla: la carga termina, sin promesas rechazadas |
| CX-17 | Se compara la posición exacta de cada mueble movible, sin redondear | El caso de Codex: 4 cm |
| CX-21 | El muro pide la grabadora si quedó en el piso, y la escucha se corta si la dejo a mitad | Incluida |
| CX-14 | La foto y los interruptores usan azar decorativo | 0 llamadas a `Math.random` |
| Figura | El director también mira sus bordes antes de esconderla o mostrarla | `muro402`, `directorNormal` |

## 4. Complementos de Android

`capacitor.settings.gradle` (+6 líneas) y `app/capacitor.build.gradle` (+2). Nada quitado ni cambiado, ningún otro archivo de
`android/`. El APK compila desde el repositorio.

## 5. Pruebas

Tipos 0/0, compilación de producción 0, `__juego` y modo creador 0 veces en `dist/`.

Recorridos relacionados con lo que cambió, en dos tandas:

| Tanda | Resultado |
|---|---|
| 1.ª: hallazgos de Codex, piso, ascensor, director, 402 y consolidación | 29 pasaron, **1 falló** (`ampliacion401`). Repetido con la prueba corregida: 4 de 4 |
| 2.ª, sobre el código actual: texturas, letreros, rastros, 401, 402, piso, robustez y `directorNormal` | **38 pasaron, 0 fallaron** |

`directorNormal` pasa en las dos sin modificar su referencia.

**La batería completa no se ha corrido:** le toca al código final, con el escondite.

| Falla | Causa | Arreglo |
|---|---|---|
| `robustezM21`, simulación rota | El último tropiezo de la prueba abría la misma racha | La prueba |
| `ampliacion401`, `seEntera` | Leía un detalle interno que CX-17 reemplazó | La prueba: ahora exige que se note un cambio de 4 cm |

## 6. Los números de E1, contra las fórmulas reales

Con la tela (× 0,55), en Normal, sin muros. Ella oye desde 0,05 y caza desde 0,30.

| Mi estado | A 2,6 m | A 1,2 m |
|---|---|---|
| Calma | 0,007 | 0,009 |
| Miedo medio | 0,059, me oye | 0,074, me oye |
| Miedo máximo | 0,112, me oye | 0,139, me oye |
| Jadeo | 0,245, me oye | 0,305, **me caza** |

Coherente como punto de partida. A menos de 1,2 m ella me siente aunque no respire (`EstadoAcechando`), y eso no se toca.

## 7. En el Realme C55 (2026-12-25, 02:14–02:51)

RMX3710, Android 15, por cable (cargando), Baja, lienzo 867 × 390, 7,4 GB libres. Un recorrido de cambio de piso son
cuatro viajes por la escalera (4 → 3 → 4 → 3 → 4). Los registros originales están en
[`mediciones-M21-realme/`](mediciones-M21-realme/).

**Condición térmica.** Lo acordado era empezar en frío. Con el cable puesto y sin usarlo, el teléfono se estabilizó entre
35 y 37 °C, y el creador autorizó medir en tibio y después sin esperas. No son medidas en frío.

| Hora | Compilación | Batería y aviso, antes → después | Duración (ms) | Peor cuadro 4 → 3 (ms) | Peor cuadro 3 → 4 (ms) | Enlace (ms) | Eco, mediana (ms) |
|---|---|---|---|---|---|---|---|
| 02:14 | M19 | 35,2 °C (1) → 35,9 (2) | 2269–2469 | 516 / 416 | 733 / 866 | 135–381 | 35,4 |
| 02:19 | M20 | 36,2 (1) → 36,7 (2) | 2227–2309 | 333 / 183 | 266 / 216 | 161–177 | 0,2 |
| 02:48 | Corregida | 36,5 (1) → 36,9 (2) | 2245–2361 | 266 / 200 | 350 / 283 | 87–158 | 0,2 |
| 02:50 | M20 | 37,6 (2) → 38,2 (2) | 2226–2394 | 266 / 183 | 383 / 233 | 161–242 | 0,2 |

**Qué dicen:**

- **M20 no empeoró el cambio de piso en este teléfono.** Sus peores cuadros (183–383 ms) quedan por debajo de los de M19
  (416–866) aun empezando más caliente. La regresión del emulador (1200–2283 ms) no se reproduce.
- **El arreglo de los lienzos no se nota aquí:** la corregida (200–350 ms) y M20 (183–383) se solapan. Se conserva porque
  no empeora y arregla el emulador, pero no es una mejora demostrada en un teléfono real.
- **El eco** baja de 35 ms (máximo 88) a 0,2 ms (máximo 1,1).

**Límites:** M19 y la corregida tienen una sola corrida, y M20 dos. Es un solo teléfono, caliente y cargando.

**Carga, solo como dato suelto** (abrir la app tras instalar cada APK, una vez): M19 19,3 s; M20 15,0 y 21,8; corregida
23,1. M20 varía casi 7 s entre sus dos corridas, así que **no permite comparar versiones**.

**Parada por calor.** A las 02:50, después de M20, Android dio el aviso **severo (3)**: 45 °C en el sensor de carcasa y
38,3 °C en la batería. El control no abrió la siguiente prueba y la app quedó cerrada. La repetición de M19 y de la
corregida, la carga, los recorridos del 401 y del 402, y Baja contra Baja con límite de 30 **no se hicieron**.

**Error de la herramienta:** este Realme no deja que ADB borre los datos de una app (`pm clear`), y la orden `primera` no lo
avisaba. Sus cifras de «recién instalada» en este teléfono no son de verdad desde cero. Ahora lo comprueba y lo dice.
