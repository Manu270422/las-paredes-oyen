# Evidencias de M20 — Android, muro del 402 y figura inquieta (Claude Code, 2026-12-24)

Respaldo de [`CLAUDE-REPORT.md`](../CLAUDE-REPORT.md) R13 ([D-046](../DECISIONS.md#d-046)). Capturas:
[`capturas-M20/`](capturas-M20/). **Todo se midió en el PC (Chrome con GPU) o en un Android emulado. En el teléfono no se ha medido nada de M20.**
La comparación es siempre entre dos compilaciones `medicion`: la de M19 y la de M20, en el mismo equipo.

## 1. Carga

| | M19 | M20 |
|---|---|---|
| Hasta poder tocar la pantalla, 1.ª sesión de medidas | 11,1–11,3 s | **4,7–5,0 s** |
| Lo mismo, 2.ª sesión (equipo menos ocupado), 3 aperturas | 3,20–3,22 s | **1,39–1,43 s** |
| Sin obreros (lo que pasa si el navegador no los tiene), 1.ª sesión | — | 8,0–9,0 s |

Las dos sesiones difieren entre sí por el estado del PC; la proporción es la misma (≈ 2,3 veces menos).

Etapas de M20, 2.ª sesión (ms): arranque 99–148, sonidos 362–419, texturas 347–355, mundo 99–111, sombreadores 37–43.

**Por qué tardaba 17–43 s en el teléfono.** Casi todo era cálculo en un solo hilo: sintetizar los sonidos y pintar las
texturas, uno detrás de otro. Ahora se reparte en hasta 4 hilos y los sonidos de la calle se dejan para después.

**La apertura que no terminó en 3 minutos.** No la pude repetir y la causa sigue **sin demostrar**. Encontré tres esperas sin
límite en el arranque: la respuesta del complemento de la pantalla de inicio, la descarga de las grabaciones y el aviso de
fotograma, que no llega con la app oculta. Las tres tienen límite ahora. Además, si la carga pasa 20 s a la vista sin
avanzar, aparece «Volver a cargar».

## 2. Eco al cruzar una puerta

`fijarReverb`, 36 cambios entre 6 espacios, CPU frenada × 4: lo que bloquea el hilo principal.

| | Mediana | p95 | Máximo |
|---|---|---|---|
| M19 | 60 ms | 101,2 ms | 104,5 ms |
| **M20** | **0,2 ms** | 1 ms | 5,7 ms |

El impulso y la mezcla de cada espacio usan la misma fórmula. Lo que no comprobé es cómo suena a oído.

## 3. Cambio de piso

PC, código final, CPU frenada × 4, dos corridas de cada una, alternadas y con el emulador cerrado. Peor cuadro (ms):

| Viaje | Baja M19 | Baja M20 | Media M19 | Media M20 |
|---|---|---|---|---|
| 4 → 3 (el primero) | 267 / 267 | **150 / 167** | 200 / 183 | **117 / 117** |
| 3 → 4 | 333 / 333 | **183 / 167** | 317 / 317 | **150 / 150** |
| 4 → 3 | 150 / 167 | **83 / 100** | 167 / 183 | **100 / 100** |
| 3 → 2 | 150 / 150 | **83 / 67** | 150 / 150 | **67 / 83** |
| 2 → 1 | 267 / 283 | **134 / 133** | 283 / 283 | **133 / 167** |

La duración total baja un poco (2,17–2,36 s → 2,13–2,25 s; la marca el fundido). Lo que queda es armar el nivel, que sigue
en un cuadro.

**En el Android emulado pasa lo contrario, y no sé por qué.** Tres arranques por instalación, dos instalaciones alternadas:

| Viaje | M19: peor cuadro / total | M20: peor cuadro / total |
|---|---|---|
| 4 → 3 | 517–900 ms / 2,2 s | 867–1017 ms / 3,1–3,3 s |
| 3 → 4 | 717–950 ms / 2,2–2,3 s | 1450–1983 ms / 4,9–5,3 s |

Es repetible. El tiempo se va en enlazar los programas de la GPU. Descartado, midiendo:

| Sospecha | Resultado |
|---|---|
| Caché de sombreadores fría tras instalar | El segundo y el tercer arranque dan lo mismo; con programas únicos, también |
| La resolución dinámica nueva | Igual con la escala fija en 0,5 y en 1, en las dos versiones |
| Los *workers* de la carga | Igual sin ellos |
| Los convolvers del eco | El hilo de audio consume lo mismo (72 % M20, 82 % M19) |
| Más trabajo por cuadro | Las mismas llamadas (111 dibujos, 18 programas) y las mismas 92 texturas |
| Otros sombreadores | Los **mismos textos**, compilados en reposo, tardan unas 4 veces más en el proceso de M20. Una corrida de M19 también los compiló despacio (unas 2 veces más) |
| El dibujo por tandas | Quitarlo lo empeora (hasta 2,8 s) |

El hilo de la GPU también trabaja más en reposo (63 % contra 46 %, una muestra) pidiéndole lo mismo. Puede ser cosa del
emulador, pero **no está demostrado**: lo decide el teléfono.

## 4. Cuadros por segundo

Sin límite, 1280 × 720, linterna encendida, las dos versiones abiertas a la vez y alternadas (4 muestras; mediana).

| Vista | Media M19 / M20 | Baja M19 / M20 |
|---|---|---|
| Sala del 401 | 38,5 / 39 | 92,5 / 97,5 |
| Pasillo | 51 / 49 | 111,5 / 124 |
| Sala del 402 | 55,5 / 60,5 | 133,5 / 133 |
| Muro del 402 | 35,5 / 38,5 | 98 / 88 |

Las muestras sueltas varían hasta un 50 %: solo dicen que **no hay una pérdida clara**. Los valores absolutos son bajos
porque los dos juegos corrían juntos; no se comparan con los de M18 o M19.

**Límite de 30:** en el recorrido, 30,3 cuadros por segundo con el tiempo del juego al paso del real (1,009).
Consumo y temperatura: **sin medir**; hace falta el teléfono.

## 5. Pruebas

Tipos 0/0 y compilación de producción 0. En `dist/`, `__juego` y el modo creador aparecen 0 veces. No corrí Vitest ni B8.

**Recorridos ordinarios** (51 archivos; sin `medirCerraduras` ni `medirDerrumbe`), con tres archivos a la vez:

| Batería | Código | Resultado |
|---|---|---|
| 1.ª | Antes de arreglar tres pruebas | 117 pasaron, **2 fallaron** (`cambioPiso`, `placas`), 1 omitida |
| 2.ª | Pruebas arregladas | 119 pasaron, 0 fallaron, 1 omitida. Dejó de valer: después cambié el dibujo por tandas |
| **3.ª** | **Código final** | **119 pasaron, 0 fallaron**, sin reintentos, 17,1 min |

La omitida era `medirCerraduras`: entró por el patrón del nombre y se saltó sola, sin ejecutarse. En la 3.ª no entró.

Huella de `src`, `public`, `pruebas` y la configuración, igual antes y después de la 3.ª: `484c8e78…e5ddb6ec`.

**Fallas durante el sprint y qué eran:**

| Falla | Causa | Arreglo |
|---|---|---|
| `muro402`: patrón leído distinto | La prueba lo comparaba después de sortear otro | La prueba |
| `robustezM20`: id de textura y orden de las etapas | Error de la prueba nueva | La prueba |
| `realismo401`: 291–298 geometrías | Medía sin mostrar los cuartos con la puerta cerrada; la escena tenía siempre 298 | Mostrarlos antes de contar, como `cambioPiso` |
| `cambioPiso`: 98 texturas en vez de 102 | Con el PC ahogado, la calidad automática bajó de Media a Baja y soltó 4 lienzos del posproceso. Las texturas de la escena eran las mismas en 21 repeticiones | Calidad fija en las dos pruebas de memoria |
| `placas`: el «4» del muro tapado | Falló 1 vez en la primera batería y 2 de 4 al repetirla con otra prueba pesada; después 0 en 41. **Causa no demostrada**: sospecho que lee la cámara antes del primer cuadro de la partida | Espera 0,2 s de juego y anota las posiciones si vuelve |

`directorNormal` (la referencia con semilla del director) pasa sin tocarla.

**Pruebas nuevas:** `robustezM20.spec.ts` (6) y `muro402.spec.ts` (3). **CX-14:** `apartamento401` ya no apaga nada: anota los
ruidos en los muros junto al televisor y mide tras un rato sin ninguno; además comprueba que un ruido cercano sí lo altera
y uno lejano no.

## 6. Android, en copias aisladas

- **Complementos:** `cap sync` en una copia fuera del repositorio encuentra los 5 (`text-to-speech`, `app`, `filesystem`,
  `share`, `splash-screen`) y solo cambia `capacitor.settings.gradle` y `app/capacitor.build.gradle`. El APK de
  depuración compila (15,6 MB). Lo versionado en `android/` no cambió.
- **En el emulador** (`Medium_Phone_API_37.0`) funcionan el toque, la puerta, el audio, minimizar, volver y los *workers*,
  sin cierres. La carga baja poco (4,98 / 5,23 s → 4,56 / 4,70 s). El eco pasa de 22–35 ms (máximo 134) a 0,1–0,2 ms
  (máximo 1). El cambio de piso empeora: ver §3. Sus tiempos no son los del teléfono.

## 7. Integridad

`Juego.ts` (`3b7cc1e2…`, 700 líneas), `estructura.txt` (`e08b8a2a…`), `package.json` (`6ff6a3b5…`), `package-lock.json`
(`2c1f973c…`) y `CODEX-REPORT.md` (`00955e98…`): iguales. HEAD `83864b6` y stash `b230cdbc`: iguales.
