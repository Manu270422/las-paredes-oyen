# Android M30: sin manos y con manos

> Para el creador, que tiene el teléfono, y para Claude Code, que corre las herramientas. **Nada de esto se ha ejecutado.** Completa el
> [plan de M29](plan-android-M29.md) (preparación, sesión sin cable y criterios), que sigue valiendo.

## Los dos APK

Salen del **mismo código**: lo único que cambia es que uno lleva las manos puestas. Se instalan como «Paredes PRUEBA», al lado de la app
normal, sin tocarla ni tocar su partida. La herramienta lee en el teléfono cuál quedó instalado y lo escribe en cada resultado.

| Etiqueta | Qué lleva | SHA-256 del APK |
|---|---|---|
| `M30-sin-manos` | El juego como saldría hoy | `b744096dfe3333f23545ac19e5c43577485a0c3256974b3acf6da534647861d4` |
| `M30-con-manos` | Lo mismo, con las manos siempre a la vista: modelo liviano en Baja, el otro en Media | `a476d907a18051bd259107583f4a41b56b1d80d782fcfb9d7fefe115949b1587` |

## Cómo se comparan

Un teléfono se calienta con el uso, así que el que va segundo sale perdiendo. Por eso van **en orden A-B-B-A**: sin manos, con manos,
con manos, sin manos. Cada par se promedia y el calor queda repartido.

- 10 minutos de pantalla apagada entre una corrida y otra, y **2 °C de diferencia como mucho** al empezar. Si no, esa corrida no compara.
- La herramienta no arranca con el teléfono caliente y se detiene sola ante un aviso térmico severo.

| # | Qué | APK | Orden de `medirAndroid.mjs` | Dura |
|---|---|---|---|---|
| 1 | Arranque en frío y en caliente | sin | `primera <carpeta>` | 3 min |
| 2 | Paseo por el Piso 1, Baja | sin | `medir <carpeta> baja 5 piso1` | 6 min |
| 3 | El mismo | con | igual | 6 min |
| 4 | El mismo | con | igual | 6 min |
| 5 | El mismo | sin | igual | 6 min |
| 6 | Media | sin y con | `medir <carpeta> media 3 piso1` | 8 min |
| 7 | Baja con límite de 30 | sin | `medir <carpeta> baja30 5 piso1` | 6 min |
| 8 | El cuarto más cargado, y los pisos 2 y 3 | sin | `medir <carpeta> baja 3 402`, `piso2`, `piso3` | 12 min |
| 9 | Cambios de piso | sin | `viajes <carpeta>` | 2 min |
| 10 | Táctil, audio, minimizar y volver | con | `funciones <carpeta>` | 3 min |

Con los descansos, unas dos horas y media. **Se puede partir en dos días:** 1 a 5 el primero (lo que decide lo de las manos) y el resto el segundo.

Lo que la herramienta no puede comprobar, a mano y sin cable: que el audio vuelva después de una llamada, guardar, cerrar del todo y
continuar, y si las manos se sienten bien con el dedo. La lista está en el plan de M29.

## Con qué decidimos

| Pregunta | Las manos pasan | Hay que trabajarlas |
|---|---|---|
| FPS medios en Baja | Pierden menos de 2 frente a la otra | Pierden 2 o más en los dos pares |
| Cuadros de más de 50 ms | Suben menos de un punto | Más que eso |
| Memoria | La misma tendencia | Crece vuelta tras vuelta |
| Arranque | Medio segundo de más, como mucho | Más que eso |

Son metas que propongo, no umbrales comprobados. De consumo de batería no se saca conclusión. Un solo teléfono no habla por los demás.
Y aunque pasen, **entran a producción cuando el creador las apruebe**.
