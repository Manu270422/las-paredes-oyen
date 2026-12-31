# Plan corto de validación en Android (M29)

> Para el creador, que tiene el teléfono, y para Claude Code, que corre las herramientas. **No se ha ejecutado nada de esto.**
> Se hace cuando el creador lo coordine. Lo medido en el PC no dice nada de cómo corre en un teléfono.

## Qué hay que averiguar

Desde M24 no se mide nada en un teléfono (CX-16 abierto). Lo último, en el Realme C55, fue de antes de casi todo lo nuevo: Baja a 43,8 FPS
de media y Media a 27,5 (M19), y ese paseo se había quedado trabado contra una puerta, así que no cuenta como recorrido.

## Antes de empezar

1. `npm run build` y `node herramientas/android/compilarPrueba.mjs`. Instala «Paredes PRUEBA» al lado de la app: no la reemplaza ni
   toca su partida.
2. Teléfono como dice [`herramientas/android/LEEME.md`](../../herramientas/android/LEEME.md): batería por encima del 50 %, brillo a la
   mitad, sin funda, sin ahorro de batería. En clima cálido, a la sombra y con ventilador. La herramienta anota la temperatura al
   empezar, no arranca caliente y se detiene ante un aviso térmico severo.
3. **Entre una corrida y la siguiente, 10 minutos con la pantalla apagada.** Dos corridas solo se comparan si empezaron a la misma
   temperatura (2 °C de diferencia como mucho).

## Sesión 1: por cable (la herramienta la hace sola)

| # | Orden de `medirAndroid.mjs` | Qué responde |
|---|---|---|
| 1 | `primera <carpeta>` | Cuánto tarda en arrancar recién instalada, y la segunda y la tercera vez |
| 2 | `medir <carpeta> baja 5 piso1` | FPS y tiempos de cuadro en el Piso 1 renovado (**paseo nuevo de M29**) |
| 3 | `medir <carpeta> media 3 piso1` | Lo mismo en Media |
| 4 | `medir <carpeta> baja 5 402` | El cuarto más cargado del Piso 4 |
| 5 | `medir <carpeta> baja30 5 piso1` | Con el límite de 30 cuadros: ¿más parejo?, ¿sube menos la temperatura? |
| 6 | `viajes <carpeta>` | Cuánto tarda un cambio de piso y cuál es su peor cuadro |
| 7 | `funciones <carpeta>` | Táctil, audio, linterna, minimizar y volver |

Cada corrida deja la memoria, la temperatura y si el paseo valió. **Un paseo «no válido» se repite, no se promedia.**

## Sesión 2: jugando, sin cable (una persona, con audífonos)

Con el cable puesto el teléfono carga y se calienta, así que esto va suelto. En Baja, sin límite; anotar la hora y la batería al
empezar y al terminar.

- [ ] De la portería a la calle y hasta el final, con los créditos y la escena de después.
- [ ] Guardar, cerrar la app del todo, abrirla y continuar: mismo piso, mismos objetos, misiones secundarias como estaban.
- [ ] Una llamada o cambiar de app a mitad de partida: al volver, ¿sigue sonando? Si no, ¿vuelve al tocar la pantalla?
- [ ] Controles táctiles: caminar y mirar a la vez, agacharse, contener el aire, linterna, golpear, abrir un cajón.
- [ ] Sonido: ¿se distinguen los pasos en granito, parqué, baldosa y concreto?, ¿se ubica la gotera del vestíbulo?, ¿algo se corta?
- [ ] ¿Se cierra sola en algún momento? Anotar la hora y qué se hacía.

## Con qué decidimos

| Pregunta | Bien | Hay que trabajar |
|---|---|---|
| Baja, paseando | 30 FPS o más en el peor medio minuto; menos del 3 % de cuadros por encima de 50 ms | Menos que eso en cualquiera de los dos paseos |
| Media | 30 FPS de media | Menos: el modo automático debe seguir eligiendo Baja |
| Límite de 30 | Cuadros más parejos sin sentirse peor | Si se siente peor, queda como opción y nada más |
| Memoria | Estable de la primera a la última vuelta | Crece vuelta tras vuelta |
| Cambio de piso | Peor cuadro por debajo de 400 ms (lo de M21) | Por encima |
| Cierres | Ninguno | Uno solo ya se investiga |

Son metas que propongo, no umbrales comprobados. **De consumo de batería no se saca conclusión:** ni los FPS ni la temperatura lo miden.
Un solo teléfono tampoco habla por los demás.

## Qué queda por preparar

- La herramienta recorre los pisos 1 y 4. En el 2 y el 3 solo mide el cambio de piso; si hiciera falta, se les escribe un paseo igual.
- Las manos en primera persona no entran: están solo en F8. Si se aprueban, se mide otra vez con ellas.
