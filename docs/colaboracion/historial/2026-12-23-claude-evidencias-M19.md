# Evidencias de M19 — sábanas, 402 y Android real (Claude Code, 2026-12-23 y 24)

Respaldo de [`CLAUDE-REPORT.md`](../CLAUDE-REPORT.md) R12 ([D-045](../DECISIONS.md#d-045)). Capturas:
[`capturas-M19/`](capturas-M19/).

## 1. El celular: Realme C55

RMX3710, Android 15, MediaTek MT6769H con Mali-G52 MC2, 7,5 GB de RAM útil, 60 Hz, WebView 159. Copia de prueba
(«Paredes PRUEBA», identificador propio, firma de depuración) instalada por ADB y medida por el cable con
`herramientas/android/medirAndroid.mjs`. **El teléfono ya estaba caliente al empezar** (batería a 36,5 °C, aviso
térmico 2), estuvo cargando por el cable y pasó casi toda la prueba con aviso térmico 3, «severo».

| Medición | FPS medio | Peor ventana de 30 s | Memoria | Cierres |
|---|---|---|---|---|
| **Baja, 12,4 min**, 401 y pasillo ¹ | **43,8** | **32,5** | 705–750 MB (gráfica ≈ 216) | 0 |
| **Baja, 3,3 min, 402** (código final) | **43,4** | 39,1 | 660–724 MB | 0 |
| Automática, 4,5 min (eligió Baja) | 44,5 | 40,9 | | 0 |
| Automática, 1 min | 50,9 | | | 0 |
| **Media, 2 min** | **27,5** | 25,8 | | 0 |

¹ Esta corrida es de una compilación anterior al 402 nuevo.

**Cuadros:**

| | p50 | p90 | p95 | p99 | Máximo | > 34 ms | > 50 ms | > 100 ms | Tirones por minuto |
|---|---|---|---|---|---|---|---|---|---|
| Baja, 12,4 min | 16,7 | 33,3 | 33,4 | 66,6 | 249,9 | 3 % | 1,2 % | 0,2 % | 4,1 |
| Media, 2 min | | | 83,2 | | | | 12,8 % | | 23 |

- **Degradación en 12 min:** ninguna progresiva; la última ventana dio 42,9 FPS. Batería de 38,5 a 41,2 °C y carcasa
  de 43 a 49 °C.
- **Resolución:** para sostener esos FPS, el ajuste dinámico movió la escala entre × 0,50 y × 1,00; en lo más bajo, el
  lienzo queda cerca de 520 × 234.
- **Carga inicial:** 27 s recién instalada; 16,6–20,7 s en cinco aperturas seguidas; 18,9–28 s en otras; 43 s una vez,
  recién reinstalada y con el teléfono caliente.
- **Una apertura no terminó de cargar en 3 minutos.** No se repitió en unas 10 aperturas más. **Causa desconocida.**
- **Cambio de piso:** 2,3–2,8 s, con un cuadro de 483 a 1 149 ms. Geometrías y texturas estables.
- **Funciones** (dos corridas): el toque mueve al jugador 3,2 m y gira 47°; la linterna enciende; la puerta del 401
  abre; el audio corre a 48 kHz (latencia de 37 ms).
- **Minimizar 10 s y volver:** el mismo proceso, audio suspendido, vuelve en pausa y continúa; 0 contextos gráficos
  perdidos. El botón atrás pausa.

**No demostrado en el celular:** cómo *suena* y cómo se *siente* el toque (hace falta una persona); el comportamiento
con el teléfono frío y sin cargar; una partida real de 10–15 min con la criatura; otros modelos de teléfono.

## 2. El PC: M18 → M19

Portátil del creador (Intel UHD, ANGLE D3D11), Chrome a 1280 × 720, sin límite, `herramientas/medir401.mjs`.

| Vista | Media, FPS: M18 → M19 (dos corridas) | Dibujos | Triángulos | Baja, FPS |
|---|---|---|---|---|
| entrada | 102,9 → 80,6 / 75,9 | 99 → 109 | 52 666 → 59 124 | 303,5 → 198,9 |
| sofá | 101,7 → 82,0 / 87,5 | 55 → 67 | 25 642 → 31 472 | 319,5 → 296,7 |
| tele | 114,5 → 90,0 / 101,4 | 80 → 83 | 68 151 → 73 219 | 341,5 → 297,9 |
| oeste | 100,5 → 72,4 / 100,7 | 112 → 115 | 74 979 → 79 115 | 294,6 → 235,7 |
| dormitorio | 141,0 → 93,1 / 107,2 | 49 → 47 | 61 922 → 65 688 | 413,1 → 404,5 |
| reloj | 118,9 → 85,5 / 110,9 | 49 → 45 | 30 859 → 34 433 | 349,7 → 332,4 |
| mesa | 108,7 → 81,4 / 103,1 | 90 → 89 | 84 814 → 88 576 | 320,1 → 249,9 |
| cuarto | 110,0 → 88,6 / 110,5 | 46 → 43 | 61 886 → 65 556 | 344,8 → 273,8 |
| techo | 110,9 → 101,6 / 109,0 | 87 → 87 | 88 375 → 92 261 | 330,3 → 275,9 |
| puerta | 94,9 → 96,4 / 91,6 | 64 → 67 | 29 738 → 34 008 | 286,4 → 281,2 |
| baño | 136,2 → 135,2 / 135,1 | 47 → 44 | 23 950 → 27 646 | 374,3 → 321,3 |

La primera corrida salió hasta un 34 % por debajo de M18. En la segunda, la mayoría se recuperó, así que era en buena
parte ruido de la máquina; «entrada» y «dormitorio» siguieron un 25 % por debajo. Para separar el costo real, comparé **en la misma página**, alternando 6 veces lo nuevo visible y
oculto (medianas, en FPS):

| | entrada | tele | dormitorio | cuarto |
|---|---|---|---|---|
| Media, con / sin | 87,5 / 95 | 103,5 / 112,5 | 122 / 120 | 97 / 81 |
| Baja, con / sin | 211,5 / 248 | 300 / 303,5 | 398 / 417 | 326,5 / 356,5 |

**Lectura:** las sábanas y los objetos nuevos cuestan como mucho 0,9 ms por cuadro (0,7 en «entrada» en Baja). «Cuarto»
en Media sale más rápido *con* lo nuevo, lo que da una idea del ruido. Peor vista, Media: unos 76 FPS, por encima de la
meta de 60. No repetí M18 el mismo día: su código no está guardado aparte.

**Memoria gráfica:** geometrías 285 → 295 en Media y 283 → 293 en Baja; texturas iguales (98 y 92); un programa más en
cada calidad. Errores de consola: 0. `index` 1 274,34 → 1 288,27 kB.

**Primer vistazo** (peor cuadro del primero / de la repetición, en ms):

| | sala | sofá | oeste | dormitorio |
|---|---|---|---|---|
| Media, M18 | 27,3 / 21,1 | 18,5 / 17,8 | 21,5 / 24,6 | 19,5 / 21,1 |
| Media, M19, 1.ª | **50,3 / 45,2** | 21,9 / 21,6 | 39,7 / 34,3 | 33,7 / 35,5 |
| Media, M19, 2.ª y 3.ª | 18,3 / 18,8 y 24,8 / 22,4 | 18,1 / 17,9 y 18,8 / 18,2 | 18,7 / 17,9 y 18,4 / 18,0 | 22,1 / 22,1 y 21,9 / 23,9 |
| Media, M19, sin cambio de eco (dos) | 18,0 / 18,5 y 18,5 / 20,2 | 17,9 / 17,6 y 18,8 / 17,9 | 20,8 / 18,0 y 23,7 / 19,6 | **17,8 / 18,3 y 17,8 / 20,3** |
| Baja, M18 | 19,6 / 24,4 | 17,7 / 17,6 | 20,4 / 17,7 | 22,5 / 20,8 |
| Baja, M19, 1.ª | **62,7 / 44,8** | 22,9 / 22,5 | 35,1 / 22,2 | 38,5 / 39,2 |
| Baja, M19, 2.ª y 3.ª | 18,1 / 21,3 y 28,2 / 42,1 | 17,8 / 17,7 y 17,8 / 22,8 | 20,3 / 18,2 y 20,3 / 18,5 | 23,1 / 22,0 y 21,3 / 23,3 |

La primera corrida no se repitió igual, y fallaba también con los modelos bloqueados. Al buscar la causa apareció un
costo **anterior a M19**: `Reverberacion.fijar` cambia el eco al entrar a un cuarto con otra acústica y bloquea el
hilo principal entre 3 y 13 ms; en 28 cambios llegó una vez a 50 y otra a 23. No lo toqué (ver R12 §5).

## 3. Pruebas

| Prueba | Resultado |
|---|---|
| `typecheck` y `typecheck:tests` | 0 errores |
| Compilación de producción | 0 errores, 289 módulos. `window.__juego` no aparece en ella |
| **Todos los recorridos ordinarios, sobre el código final** (49 archivos, 3 en paralelo, 30,2 min) | **110 pasaron, 0 fallaron**, al primer intento. 1 omitido |
| `medirDerrumbe`, `medirCerraduras` | No corridos, por orden de M19. El omitido es `medirCerraduras`: entró por su nombre en el filtro y se saltó solo |
| Vitest, B8 | No corridos (CL-04 abierto). Los archivos de unitarias compilan |

Después de esa batería no cambió nada en `src/`, `public/` ni `pruebas/`.

**Fallas durante el desarrollo** (antes de la batería final), en `ampliacion401`, que falló en tres corridas:

1. **De la prueba:** el umbral de «sin saltos» (10⁻⁶) medía el redondeo final. Quedó en 10⁻³, explicado en el archivo.
2. **De la prueba:** el orden de los pasos.
3. **Del juego:** la foto volteada podía volver a su sitio *mientras el jugador la miraba*. Su punto cae justo sobre la
   línea del muro y se tomaba por oculto. Ahora se comprueba un punto 0,3 m delante.

Después: `ampliacion401` 4/4; `ampliacion401`, `apartamento402` y `encierro402` 8/8; `consolidacion401` 6/6.

**Comprobaciones aparte:** la colisión de los 41 muebles del piso 4 es la misma antes y después (diferencia máxima
4,6 × 10⁻⁶ m). La sábana más grande tiene 2 100 vértices y todas juntas, 12 546. Al cruzar puertas, el mayor cambio de
claridad en un cuadro es de 0,059 pasos de exposición, sin bajones.

## 4. Capturas

28 imágenes. `antes-*` es el código de M18 y `despues-*` el final de M19, desde el mismo punto, en Media. En los pares
«sin linterna», el «antes» es el código de M19 con la `claridad` de M18 (8 y 10). `nuevo-*` no tiene par. `celular-*`
son del Realme en Baja, recortadas: una burbuja de chat del teléfono tapaba una esquina.
