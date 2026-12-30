# Android M31: el Realme C55, sin manos y con manos

> Para el creador, que tiene el teléfono, y para Claude Code, que corre las herramientas. **En el teléfono no se ha ejecutado nada de
> esto**; la herramienta se ensayó completa en un emulador. Reemplaza al [plan de M30](plan-android-M30.md) (sus APK llevaban los errores
> que Codex encontró en R13). La sesión sin cable y los criterios del juego solo siguen en el [plan de M29](plan-android-M29.md).

> **Suspendido (D-060, D-061).** Y estos APK ya son viejos: no traen la calle de M32 ni la corrección de las manos de M33. Si se retoma, primero
> hay que compilar otros dos. La herramienta de M34 ya no acepta las corridas hechas antes.

## Los dos APK

Salen del **mismo código** (misma `fuenteSha256` dentro de cada uno: `b88ecdcf877d…`). Lo único que cambia es que uno lleva las manos.
Se instalan como «Paredes PRUEBA», al lado de la app normal; la herramienta comprueba antes y después que la normal siga igual.

| Etiqueta | SHA-256 del APK |
|---|---|
| `M31b-sin-manos` (A) | `7bac4ad9f1041c9db1a2331169ad9334fbe284485bcf315a4350ea594f9f3173` |
| `M31b-con-manos` (B) | `79998a70b72358e1f33169651f0197675925411e2826b75766574d4173b88ece` |

Están en la carpeta de respaldos del creador, en `2026-12-29-APK-M31-final`. Los `M31-…` a secas (`a16a9cc9…` y `a69b7ff9…`) se compilaron horas antes,
sin la mano que acompaña ni el arreglo de D-059: ya no se usan. Los resultados de APK distintos no se mezclan: la herramienta no los compara.

## Lo que tiene que hacer el creador

1. Conectar el cable con el teléfono desbloqueado y aceptar «¿Permitir depuración por USB?».
2. **Quitar el bloqueo de pantalla mientras dure** (Ajustes → Contraseña y seguridad → Ninguno). Entre bloques la pantalla se apaga para
   enfriar, y con PIN no puede volver sola. Al terminar se pone otra vez.
3. Batería por encima del 50 %, brillo a la mitad, sin ahorro de batería, sin funda, a la sombra y ojalá con ventilador.
4. No tocarlo hasta que avise.

## Qué se corre

| Sesión | Orden de `medirAndroid.mjs` | Dura |
|---|---|---|
| 1. Lo que decide lo de las manos | `tanda <carpeta> <A> <B> baja 5 piso1` | 45 a 75 min |
| 2. Media, si el teléfono aguanta | `tanda <carpeta 2> <A> <B> media 3 piso1` | 40 a 70 min |
| 2. El juego solo (A) | `medir` en Baja: `402`, `piso2` y `piso3`, 3 min cada uno; `baja30 5 piso1`; `viajes`; `funciones` | 30 min |

`tanda` hace sola el orden **A-B-B-A**. En cada bloque, lo mismo: quita la app de prueba y la instala de cero, abre el juego tres veces
(la primera es de verdad la primera: lo confirma Android) y pasea. Entre bloques descansa con la pantalla apagada hasta volver a la
temperatura del primero, quince minutos a lo más. **Si Android da un aviso térmico severo, cierra la app y para.**
Las sesiones pueden ir en días distintos: cada `tanda` se compara solo consigo misma.

## Qué mide cada número

| | Desde | Hasta |
|---|---|---|
| Pantalla inicial | que se abre la app | que el juego espera el primer toque |
| Del primer toque a jugar | el toque, y el de «Empezar» | el primer cuadro con el control en la mano. Lo que tarda la persona en el menú no cuenta |
| Las manos | que se piden | que se cargan, y el primer cuadro que las dibuja |

En los paseos, además de los cuadros por segundo, la memoria y la temperatura, cuenta en cuántos cuadros se dibujaron las manos y cuál de
los dos modelos fue. **Sin el modelo que toca en el 95 % de los cuadros, la corrida no vale**; tampoco si se mezclan los dos. Si faltan desde el principio, ni empieza.

**El calor se mira en cada apertura y en cada paseo** (M34), no solo en la primera. Todos tienen que empezar por debajo de 34 °C, sin aviso térmico y
con 2 °C de diferencia como mucho. Una sola apertura sin temperatura, caliente o a medias basta para no concluir. Por eso conviene empezar bien frío: si
la primera arranca a 33 °C, las siguientes se pasan.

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
