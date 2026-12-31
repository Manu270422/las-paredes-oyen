# Evidencias de M36: preparación del lanzamiento

> Anexo de [`CLAUDE-REPORT.md`](../CLAUDE-REPORT.md) R29. Salidas reales, recortadas donde se indica. Computador del creador (Windows 11, Node 26, Chrome).

## Los casos de Codex R17, antes y después

La misma tanda inventada, dañada de una forma cada vez y comparada con la herramienta de M35 y con la de M36. Las tres primeras respuestas son arranque, primera vez y cuadros por segundo.
Recortado a 230 caracteres por línea.

```text
M35 | la tanda buena | concluye / concluye / concluye · memoria: 500 / 500 concluye
M36 | la tanda buena | concluye / concluye / concluye · memoria: 500 / 500 concluye
M35 | muestra con la sonda en 0 cuadros | concluye / concluye / concluye · memoria: 500 / 500 concluye
M36 | muestra con la sonda en 0 cuadros | concluye / concluye / no (no cuenta con de 10:14: en la muestra 6 se cronometraron 900 cuadros y la sonda de las manos contó 0) · memoria: 500 / 500 concluye
M35 | aviso severo (3) en una muestra | concluye / concluye / concluye · memoria: 500 / 500 concluye
M36 | aviso severo (3) en una muestra | concluye / concluye / no (no cuenta con de 10:14: el teléfono dio aviso térmico severo (3) durante el paseo) · memoria: 500 / 500 concluye
M35 | todos los puntos en cero | concluye / concluye / concluye · memoria: 500 / 500 concluye
M36 | todos los puntos en cero | concluye / concluye / no (no cuenta con de 10:14: los puntos no cuadran con las vueltas) · memoria: 500 / 500 concluye
M35 | cargaMs = -500 en las aperturas B | concluye / concluye / concluye · memoria: 500 / 500 concluye
M36 | cargaMs = -500 en las aperturas B | no (no cuenta con de 10:10: apertura 1: dan negativo cargaMs; apertura 2: dan negativo cargaMs; apertura 3: dan negativo cargaMs) / no (no cuenta con de 10:10: apertura 1: dan negativo car
M35 | falta totalMB en una muestra | concluye / concluye / concluye · memoria: falta en alguna corrida
M36 | falta totalMB en una muestra | concluye / concluye / concluye · memoria: medida a medias en 1 de 11 muestras
M35 | el total de memoria sin la página | concluye / concluye / concluye · memoria: 500 / 350 ? las manos la cambian -150 y el mismo APK varía 300
M36 | el total de memoria sin la página | concluye / concluye / concluye · memoria: medida a medias en 11 de 11 muestras
```

## Las partidas, en los dos sentidos

El propio juego escribe la partida en cada punto de control, con lo anterior ya hecho; la otra versión la abre con «Continuar». Se comprueban piso, punto, banderas, objetos, documentos, otros pisos, dificultad,
tiempo, perfil y ajustes, que no haya errores y que se pueda caminar. La versión publicada es `c3e6392`.

| | Piso 4 | Piso 3 | Piso 2 | Piso 1 | Total |
|---|---|---|---|---|---|
| Publicada → nueva | 7 de 7 | 4 de 4 | 5 de 5 | 3 de 3 | **19 de 19** |
| Nueva → publicada | 7 de 7 | 4 de 4 | 5 de 5 | 4 de 4 | **20 de 20** |

En el segundo sentido, los dos últimos casos del Piso 1 (`turno:entrega` y `leyo:minuta_aurelio`) no dieron resultado la primera vez («Target crashed»). Los cortó el límite de tiempo del propio guion.
Repetidos solos, bien los dos.

## Un cierre del navegador que no era del juego

Tres guiones de M36 terminaron con «Target crashed», y parecía que el juego tumbaba la pestaña a la quinta recarga. **No era el juego:** al vencer `timeout` en Git Bash caen a la vez todos los procesos de Chrome.

- Los volcados: página, tarjeta gráfica, sonido y red de los dos navegadores abiertos, en los mismos cinco segundos y con la misma dirección (`0xc0000005`, `chrome.dll+0x647f290`).
- Una **página vacía**, sin el juego, cae igual cuando vence el límite.
- Sin límite, una sola pestaña recargando y entrando a jugar, un piso distinto cada vez:

```text
gpu carga 1 página 1008 MB, gráficos 878 MB
gpu carga 2 página 1122 MB, gráficos 739 MB
gpu carga 3 página 1058 MB, gráficos 923 MB
gpu carga 4 página 1093 MB, gráficos 757 MB
gpu carga 5 página 994 MB, gráficos 840 MB
gpu carga 6 página 1098 MB, gráficos 780 MB
gpu carga 7 página 1055 MB, gráficos 1009 MB
gpu carga 8 página 1115 MB, gráficos 894 MB
gpu carga 9 página 1086 MB, gráficos 1299 MB
gpu carga 10 página 1090 MB, gráficos 797 MB
gpu carga 11 página 1062 MB, gráficos 1283 MB
gpu carga 12 página 1144 MB, gráficos 819 MB
```

## La versión de producción, como la abre un jugador

El contenido de `dist`, servido aparte, sin `window.__juego`. Se entra por el menú, se camina o se usa la palanca, se pausa, se abren los Créditos y sus enlaces, y se recarga.

| Pantalla | Entrada | Resultado |
|---|---|---|
| Escritorio, 1366 × 768 | teclado | Bien. F8 no hace nada |
| Escritorio, con una partida de la versión publicada | teclado | Bien. «Continuar» sigue ahí al recargar |
| Celular, 915 × 412 | táctil | Bien. Los siete botones, dentro de la pantalla |
| Celular chico, 640 × 360, con una partida de la publicada | táctil | Bien. Igual |
| Celular en vertical, 412 × 915 | táctil | «Gira tu dispositivo» |
| Tableta, 1180 × 820 | táctil | Bien |

Cero errores del juego y ninguna petición a otro sitio. El único 404 es el `favicon.ico` que Chrome pide por su cuenta al abrir la página de licencias. Hasta la pantalla de audífonos se descargan 8,2 MB; hasta estar
jugando el Piso 4, 13,7.

Cuánto tarda en salir la pantalla de audífonos, dos veces cada una, con una sola pestaña:

```text
sin límite publicada 29.3 s, 28.1 s
sin límite nueva 10.7 s, 9.9 s
a 10 Mbps publicada 30.0 s, 29.7 s
a 10 Mbps nueva 13.5 s, 12.6 s
```

## El paquete para Google Play

Compilado en una copia aparte de `android/`, sin conexión y sin tocar el proyecto, con la versión propuesta (1.1.0, código 4, `appCategory="game"`) y el mismo `dist`:

- **24,7 MB.** Es la variante de depuración: la de publicación pide `core-splashscreen` 1.0.1, que no está descargada en este computador, y no se descargó nada sin autorización. El contenido es el mismo, así que el
  definitivo debe pesar parecido.
- Los 174 archivos web son idénticos a los 174 de `dist`. Sin `__juego`, sin mapas de código y sin bibliotecas nativas (`.so`: 0).
- El manifiesto final: `versionCode="4"`, `versionName="1.1.0"`, `minSdkVersion="24"`, `targetSdkVersion="36"`, `uses-permission android:name="android.permission.INTERNET"`, `uses-permission android:name="com.elmundodemanu.lasparedesoyen.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION"`, `appCategory="game"`.

El primer intento, en la variante de publicación, falló por esa pieza y no por el proyecto. **Falta** verlo compilar en Android Studio, con internet y con la llave del creador.

## La batería completa

Instantánea `55a06f6bd4af6b0b` antes y después: SHA-256 de `src`, `public`, `pruebas`, `herramientas`, `android` y la configuración. Portátil enchufado. Recorridos con cuatro navegadores, de 23:03:43 a 00:01:28.

```text
tipos juego: 0      tipos pruebas: 0      compilación: 0
unitarias (corredor propio, en cuatro partes): 144 + 186 + 274 + 301 = 905 pasan, 0 fallan
recorridos: 2 failed, 2 skipped, 294 passed (57.6m)
  porteriaM28.spec.ts:408  visitas: 114, 109, 114   (tope 113)
  robustezM20.spec.ts:122  { veces: 1, sinCallar: 0, dibuja: true }   (se esperaba sinCallar: 1)
```

**`robustezM20`.** Reproducido en el momento exacto en que la prueba daña el dibujo, ocho veces. En las tres en que el error «se calló», quien dibujaba tenía 327 de 410 mallas sin recorte, que es lo que hace `calentar`, y
en la consola quedó su aviso: «No pude dibujar la escena por adelantado». En las otras cinco dibujaba el bucle, y el error salió. En todas el juego siguió dibujando. Con la prueba ajustada: 6 de 6.

**`porteriaM28`.** Seis visitas al Piso 1, anotando cada geometría que sube a la tarjeta y si sigue en la escena:

```text
[0] en memoria (de ellas, fuera de la escena): 114(0)  114(0)  114(0)  114(0)  114(0)  114(0)
[0] de más en la mayor: []
[0] fuera, en la última: [] errores []
```

## La fusión, ensayada en un clon

```text
git merge --ff-only origin/main           main local, de 1fb67d6 a c3e6392
git merge --no-ff sprint-5                sin conflictos; padres c3e6392 y la punta de sprint-5
git diff --stat sprint-5                  (vacío)
git revert -m 1 --no-edit HEAD
git diff --stat c3e6392                   (vacío: lo publicado hoy)
git revert --no-edit HEAD
git diff --stat sprint-5                  (vacío: vuelve la versión nueva)
```
