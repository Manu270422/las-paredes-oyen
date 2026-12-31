# Probar el juego en un celular, por cable

Estas herramientas instalan una **copia de prueba** en un celular conectado por USB y la miden. No publican nada, no
abren ningún puerto en la red Wi-Fi y no cambian las dependencias ni la firma del proyecto.

La copia se llama **«Paredes PRUEBA»** y tiene otro identificador (`…lasparedesoyen.prueba`): queda **al lado** de la
app de la Play Store, sin reemplazarla ni tocar su partida. Se quita como cualquier app.

## Preparar el teléfono

Una sola vez (Realme con Android 15; en otros cambia el nombre de los menús):

1. **Ajustes → Acerca del dispositivo → Versión** y toca siete veces **Número de compilación**. Pide el PIN y avisa que
   ya eres desarrollador.
2. **Ajustes → Ajustes adicionales → Opciones de desarrollador**: activa **Depuración por USB**.
3. En esa misma pantalla, si aparece, activa **Instalar vía USB** (o **Desactivar la supervisión de permisos**).
4. Conecta el cable. Si pregunta para qué usarlo, elige **Transferir archivos**.
5. Desbloquea la pantalla y acepta **«¿Permitir depuración por USB?»**.

Durante la medición:

- brillo a la mitad, **ahorro de batería apagado**, batería por encima del 50 %, sin funda y fuera del sol;
- no toques la pantalla: la herramienta la toca sola. Para una `tanda`, deja el bloqueo en **Ninguno** mientras dure: la pantalla se
  apaga entre bloques y con PIN no puede volver sola;
- **empieza con el teléfono frío** (unos 20 minutos sin usarlo ni cargarlo). La herramienta no arranca si está caliente, y
  **se detiene sola** y cierra el juego si Android da un aviso térmico severo en cualquier lectura. No la repitas hasta que se enfríe.

Al terminar puedes apagar **Depuración por USB** y desinstalar «Paredes PRUEBA».

## Los pasos, desde el PC

```bash
node herramientas/android/compilarPrueba.mjs                      # el APK (la primera vez tarda unos 5 min)
node herramientas/android/medirAndroid.mjs revisar                # ¿lo ve?, ¿qué celular es?
node herramientas/android/medirAndroid.mjs tanda <carpeta> <apk sin manos> <apk con manos> baja 5 piso1   # la comparación entera (M31)
node herramientas/android/medirAndroid.mjs comparar  <carpeta>    # el resumen de una carpeta (no necesita el celular)
node herramientas/android/medirAndroid.mjs instalar                 # o con la ruta de otro APK
node herramientas/android/medirAndroid.mjs instalar-limpio          # la quita antes: el primer arranque vuelve a ser el primero
node herramientas/android/medirAndroid.mjs viajes    <carpeta>    # solo el eco y los cambios de piso (~1,5 min)
node herramientas/android/medirAndroid.mjs primera   <carpeta> baja 4   # abre el juego cuatro veces, hasta poder jugar
node herramientas/android/medirAndroid.mjs funciones <carpeta>    # táctil, audio, linterna, pisos, minimizar
node herramientas/android/medirAndroid.mjs medir     <carpeta> baja 12
node herramientas/android/medirAndroid.mjs medir     <carpeta> auto 4
node herramientas/android/medirAndroid.mjs medir     <carpeta> baja 3 402    # el mismo recorrido, por el 402
node herramientas/android/medirAndroid.mjs medir     <carpeta> baja30 5      # Baja con el límite de 30 cuadros
node herramientas/android/medirAndroid.mjs medir     <carpeta> baja 5 piso1  # por el vestíbulo, la portería y el cuarto de don Aurelio
node herramientas/android/medirAndroid.mjs medir     <carpeta> baja 5 piso2  # y piso3: la vuelta por esos pisos (M30)
```

`<carpeta>` es donde quedan los resultados (fuera del repositorio). Con varios dispositivos, elige con `LPO_SERIAL`; no
escribas ese número en ningún documento.

Para comparar **con y sin las manos**: `VITE_MANOS=1 LPO_ETIQUETA=M35-con-manos node herramientas/android/compilarPrueba.mjs` las
pone siempre a la vista. Sin `VITE_MANOS`, el APK no lleva ni una línea de ellas. El plan: `docs/pruebas/plan-android-M35.md`.

## Qué necesita el PC

- El SDK de Android (`%LOCALAPPDATA%\Android\Sdk`) y un **JDK de la 17 a la 24**: Gradle 8.14 no acepta el 25.
- `compilarPrueba.mjs` compila en la carpeta temporal del sistema y deja `android/` como estaba. `cap sync` reescribe
  dos archivos versionados (`android/app/capacitor.build.gradle` y `android/capacitor.settings.gradle`): los guarda
  antes y los devuelve siempre.

## Qué mide y qué no

- **De qué compilación es** cada resultado: la huella del APK instalado y su `compilacion.json` (ponle nombre con
  `LPO_ETIQUETA` al compilar). Cada corrida es un archivo nuevo.
- **Si el recorrido vale**: vueltas, puntos de control, metros y atascos. Uno «no válido» no se presenta como paseo.
- **Si las manos estaban** (M31): cuántos cuadros las dibujaron y con cuál modelo. Sin las que tocan, o si se
  mezclan los dos modelos, la corrida no vale.
- **Si se puede comparar** (M33): `comparar` solo mira corridas terminadas de una misma `tanda`, que comparten sesión y teléfono. El teléfono se
  reconoce por una huella que cambia en cada sesión, nunca por su número de serie. Las corridas de antes de M33 no traen esos datos.
- **Si estaba frío, cada vez** (M34): cada apertura y cada paseo tienen que empezar por debajo de 34 °C y sin aviso térmico, el mismo límite con el
  que la herramienta acepta arrancar. Con `LPO_AUNQUE_CALIENTE=1` mide igual, pero lo que salga caliente no se compara.
- **Si toda la tanda cuadra** (M35): las doce aperturas, a 2 °C como mucho entre todas, y los cuatro paseos igual; en cada bloque, la primera apertura
  recién instalada y dos más; y cada paseo se vuelve a juzgar con sus muestras. En calidad `auto` no se compara: el juego podría elegir una distinta cada vez.
  Si después de descansar el teléfono sigue a más de 2 °C de como empezó, la tanda para ahí: ya no podría concluir y solo gastaría batería.
- **Si los datos se sostienen entre sí** (M36): en cada muestra, los cuadros que cuenta la sonda de las manos son los mismos que se cronometraron; los puntos del recorrido
  cuadran con las vueltas; ningún tiempo es negativo; y un paseo con aviso térmico severo no se compara. Si a la memoria le falta la app o la página, dice «medida a medias»
  y no da un total, pero los FPS siguen valiendo.
- **El arranque, por partes** (M31): hasta la pantalla inicial, del primer toque a poder jugar, y hasta el primer cuadro con manos, con el
  reloj de la página. Lo que mira dentro del juego está en `sondas.mjs` y se comprueba en `pruebas/recorridos/medicionAndroid.spec.ts`.
- **FPS**: el tiempo entre dibujos del juego: promedio, percentiles y cuántos pasan de 34, 50 y 100 ms.
- **Memoria**: la de la app y la del proceso aparte donde corre la página, según `dumpsys meminfo`.
- **Temperatura**: la batería y, si el celular los publica, los sensores de piel, CPU y GPU, y el aviso térmico.
- El cable carga la batería y la calienta un poco: la temperatura sale algo **peor** que jugando sin cable. Por lo mismo,
  **no mide consumo**.
- En un **emulador** solo sirve para comprobar que las herramientas funcionan: sus FPS son los de la GPU del PC.
- El sonido y la respuesta táctil se comprueban por dentro (el motor de audio corre, la cámara gira). Si **se oye bien**
  y si **se siente bien** solo lo puede decir una persona.

## Antes de publicar en Google Play

`revisarPublicacion.mjs` es aparte: no mide ni necesita teléfono. Mira, después de `npm run android`, que la versión coincida en todas partes, que el código no esté usado y que
no vaya ningún prototipo. GitHub la corre antes de firmar (ver [LANZAMIENTO-1.1.0 §6](../../docs/lanzamiento/LANZAMIENTO-1.1.0.md)).
