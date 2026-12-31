# Android M35: el Realme C55, sin manos y con manos

> Para el creador, que tiene el teléfono, y para Claude Code, que corre las herramientas. Reemplaza al [plan de M31](plan-android-M31.md): sus APK no
> traen la calle de M32 ni las correcciones que vinieron después. La sesión sin cable y los criterios del juego solo siguen en el
> [plan de M29](plan-android-M29.md).

> **Esta medición es para decidir lo de las manos. No hace falta para publicar el Capítulo 1:** para eso está la validación corta de
> [LANZAMIENTO-1.1.0](../lanzamiento/LANZAMIENTO-1.1.0.md), con el paquete de Google Play.

> **Listo, pero sin ejecutar: la medición sigue suspendida (D-060, D-063, D-064).** En el teléfono no se ha medido nada de esto. La herramienta se ensayó
> en un emulador, con la tanda completa, solo para comprobar que funciona: sus números no son del Realme. Antes de empezar, el creador tiene que
> autorizarla y tener con qué cargar el teléfono: la batería está gastada y falta el cargador original.

## Los dos APK

Salen del **mismo código** (misma `fuenteSha256` dentro de cada uno: `53b78264bd3d…`). Lo único que cambia es que uno lleva las manos.
Se instalan como «Paredes PRUEBA», al lado de la app normal; la herramienta comprueba antes y después que la normal siga igual. Van firmados con la
llave de depuración: **no sirven para la Play Store**.

| Etiqueta | SHA-256 del APK |
|---|---|
| `M35-sin-manos` (A) | `7c3c012a2d9816a7e77d49b20294e34b0df06578b8ffdf7cbfb4ff2263d61e8e` |
| `M35-con-manos` (B) | `d46f6d0547b92af7a15b1409ca89abe0754169ef667932a61564b57b901ccbcd` |

Están en la carpeta de respaldos del creador, en `2026-12-30-APK-M35`. Si después cambia algo del juego, hay que compilar otros dos.

## Lo que tiene que hacer el creador

1. **Mirar la batería.** Si la tapa se abomba o el teléfono se calienta cargando sin hacer nada, no se mide: primero se cambia la batería.
2. Conectar el cable con el teléfono desbloqueado y aceptar «¿Permitir depuración por USB?».
3. **Quitar el bloqueo de pantalla mientras dure** (Ajustes → Contraseña y seguridad → Ninguno). Entre bloques la pantalla se apaga para
   enfriar, y con PIN no puede volver sola. Al terminar se pone otra vez.
4. Batería por encima del 50 %, brillo a la mitad, sin ahorro de batería, sin funda, a la sombra y ojalá con ventilador.
5. **Tener el portátil enchufado** durante toda la tanda: dura más de una hora.
6. No tocar el teléfono hasta que avise.

## Qué se corre

| Sesión | Orden de `medirAndroid.mjs` | Dura |
|---|---|---|
| 1. Lo que decide lo de las manos | `tanda <carpeta> <A> <B> baja 5 piso1` | 45 a 75 min |
| 2. Media, si el teléfono aguanta | `tanda <carpeta 2> <A> <B> media 3 piso1` | 40 a 70 min |
| 2. El juego solo (A) | `medir` en Baja: `402`, `piso2` y `piso3`, 3 min cada uno; `baja30 5 piso1`; `viajes`; `funciones` | 30 min |

`tanda` hace sola el orden **A-B-B-A**. En cada bloque, lo mismo: quita la app de prueba y la instala de cero, abre el juego tres veces
(la primera es de verdad la primera: lo confirma Android) y pasea. Entre bloques descansa con la pantalla apagada hasta volver a la
temperatura del primero, quince minutos a lo más. **Si Android da un aviso térmico severo en cualquier lectura, o si algo falla, cierra la app y para.** Un paseo que registre ese aviso no se compara (M36).
Las sesiones pueden ir en días distintos: cada `tanda` se compara solo consigo misma.

## Qué mide cada número

| | Desde | Hasta |
|---|---|---|
| Pantalla inicial | que se abre la app | que el juego espera el primer toque |
| Del primer toque a jugar | el toque, y el de «Empezar» | el primer cuadro con el control en la mano. Lo que tarda la persona en el menú no cuenta |
| Las manos | que se piden | que se cargan, y el primer cuadro que las dibuja |

En los paseos, además de los cuadros por segundo, la memoria y la temperatura, cuenta en cuántos cuadros se dibujaron las manos y cuál de
los dos modelos fue. **Sin el modelo que toca en el 95 % de los cuadros, la corrida no vale**; tampoco si se mezclan los dos, ni si en algún
tramo la cuenta de las manos no coincide con los cuadros dibujados (M36). Si faltan desde el principio, ni empieza.

**El calor.** Cada apertura y cada paseo tienen que empezar por debajo de 34 °C y sin aviso térmico. Además, **las doce aperturas de la tanda no pueden
diferir en más de 2 °C entre sí**, contando juntas las primeras y las siguientes (M35); los cuatro paseos, lo mismo entre ellos. Aperturas y paseos se miran
aparte porque nunca se comparan entre sí, y cada paseo empieza algo más caliente por las tres aperturas que lo preceden: igual en A que en B.
Por eso conviene empezar bien frío, con el teléfono a la temperatura del cuarto. En las mediciones de M21, minuto y medio de juego lo calentaba entre 0,4 y 0,7 °C.
Si después de descansar sigue a más de 2 °C de como empezó, la tanda para ahí en vez de gastar batería.

**Qué tiene que traer.** Dos bloques sin manos y dos con manos, en ese orden; en cada uno, la primera apertura recién instalada y dos más, y su paseo comprobado. Con
un solo dato que falte o se contradiga, no concluye: la herramienta vuelve a juzgar todo con las muestras y no se queda con el resumen.

## Con qué decidimos

Primero, **el juego solo** (columna «sin manos»): 30 cuadros por segundo o más en Baja, y menos del 3 % de cuadros por encima de 50 ms.

| Lo que añaden las manos | Pasan | Hay que trabajarlas |
|---|---|---|
| Cuadros por segundo en Baja | Pierden menos de 2 | 2 o más, y la diferencia supera lo que varía el mismo APK |
| Cuadros de más de 50 ms | Menos de un punto más | Más que eso |
| Arranque | Medio segundo más, como mucho | Más que eso |
| Memoria | Misma tendencia | Crece vuelta tras vuelta |

`comparar <carpeta>` lo resume y **dice «NO CONCLUYE»** si el orden no es A-B-B-A, si la sesión, el teléfono, el código o alguna corrida no cuadran o faltan, si las
manos cambian menos de lo que varía el mismo APK, o si el juego bajó la resolución más en unas corridas que en otras (5 %). Son
metas que propongo, no umbrales comprobados; de consumo de batería no se saca conclusión, y un teléfono no habla por los demás.
Aunque pasen, **las manos entran a producción cuando el creador las pruebe y las apruebe**.
