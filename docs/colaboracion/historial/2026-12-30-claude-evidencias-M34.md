# Evidencias de M34 (2026-12-30, Claude Code)

Salidas reales, resumidas en `CLAUDE-REPORT.md` R27. Las rutas personales están quitadas. Nada de esto se midió en un teléfono.

## CX-47: los controles de Codex R15, sobre archivos completos de una tanda

Cuatro bloques, misma sesión, teléfono y código, tres aperturas por bloque a 27 °C y sin aviso. Cambia solo la tercera apertura del primer B.

**Antes** (`sondas.mjs` de M33):

```text
control                      CONCLUYE | ABBA | 
sin temperatura              CONCLUYE | ABBA | 
35 grados                    CONCLUYE | ABBA | 
aviso 2                      CONCLUYE | ABBA | 
B-A-A-B                      CONCLUYE | BAAB | 
falta la tercera             CONCLUYE | ABBA | 
un tiempo ausente            CONCLUYE | ABBA | 
30 grados (3 de salto)       CONCLUYE | ABBA |
```

**Ahora:**

```text
control                      CONCLUYE | ABBA | 
sin temperatura              no concluye | ABA | no cuenta con de 10:10: apertura 3: falta la temperatura al empezar / el orden fue ABA: el plan pide A-B-B-A, para que el calor quede repartido
35 grados                    no concluye | ABA | no cuenta con de 10:10: apertura 3: empezó caliente (35 °C; tiene que ser menos de 34) / el orden fue ABA: el plan pide A-B-B-A, para que el calor quede repartido
aviso 2                      no concluye | ABA | no cuenta con de 10:10: apertura 3: empezó con aviso térmico 2 / el orden fue ABA: el plan pide A-B-B-A, para que el calor quede repartido
B-A-A-B                      no concluye | BAAB | el orden fue BAAB: el plan pide A-B-B-A, para que el calor quede repartido
falta la tercera             no concluye | ABA | no cuenta con de 10:10: se pidieron 3 aperturas y hay 2 / el orden fue ABA: el plan pide A-B-B-A, para que el calor quede repartido
un tiempo ausente            no concluye | ABA | no cuenta con de 10:10: apertura 3: falta medir deMaquinaMs / el orden fue ABA: el plan pide A-B-B-A, para que el calor quede repartido
30 grados (3 de salto)       no concluye | ABBA | empezaron con 3 °C de diferencia (máximo 2)
```

## CX-49: los cerros con la expresión de antes, la de ahora y sin luces

El juego real, desde la calle y mirando hacia los cerros, el mismo cuadro con el reloj parado. Píxeles que cambian más de 3 niveles (de 255) frente al
sombreador de ahora y, entre paréntesis, cuánto cambia el que más. Chrome con la gráfica Intel UHD del computador del creador, a 1280 × 720.

| Calidad | El mismo dos veces | Con la expresión de antes | Sin las luces |
|---|---|---|---|
| Baja | 0 (0) | **0 (0)** | 77 (181) |
| Media | 0 (0) | **0 (0)** | 260 (169) |
| Alta | 0 (0) | **0 (0)** | 306 (168) |

En el código compilado, frente a la versión de M33, solo cambia esa línea y su comentario; además, los nombres con huella y sus referencias.

## Pruebas

`calleM32` y `medicionAndroid`, tres navegadores a la vez:

```text
  ok  2 pruebas/recorridos/calleM32.spec.ts:22:1 › la mano levanta el auricular, lo sostiene en el oído y lo devuelve; sin manos, el teléfono de siempre (45.6s)
  ok  3 pruebas/recorridos/calleM32.spec.ts:154:3 › la calle en baja: se dibuja, cae sin dejar un hueco en el polvo y vuelve entera (1.4m)
  ok  1 pruebas/recorridos/calleM32.spec.ts:154:3 › la calle en media: se dibuja, cae sin dejar un hueco en el polvo y vuelve entera (1.4m)
  ok  4 pruebas/recorridos/calleM32.spec.ts:235:3 › las luces de los cerros, en baja: puntos sueltos que se ven (1.3m)
  ok  5 pruebas/recorridos/calleM32.spec.ts:235:3 › las luces de los cerros, en media: puntos sueltos que se ven (1.4m)
  ok  6 pruebas/recorridos/calleM32.spec.ts:235:3 › las luces de los cerros, en alta: puntos sueltos que se ven (1.5m)
  ok  7 pruebas/recorridos/medicionAndroid.spec.ts:34:3 › con las manos, en baja: cada tiempo en su orden, la variante que toca, y sin ellas la corrida no vale (1.0m)
  ok 10 pruebas/recorridos/medicionAndroid.spec.ts:116:1 › un arranque a medias no se inventa: la sonda tarde, o las manos que no llegaron (36ms)
  ok 11 pruebas/recorridos/medicionAndroid.spec.ts:130:1 › las manos que tocaban, en el 95 % de los cuadros: sin redondear y sin contar las otras (53ms)
  ok 12 pruebas/recorridos/medicionAndroid.spec.ts:140:1 › sin manos contra con manos: solo concluye con A-B-B-A, el mismo código, un APK de cada uno y temperaturas parecidas (635ms)
  ok 13 pruebas/recorridos/medicionAndroid.spec.ts:197:1 › un arranque interrumpido no cuenta, aunque las aperturas que alcanzó a hacer estén bien (134ms)
  ok 14 pruebas/recorridos/medicionAndroid.spec.ts:214:1 › cada apertura se mira por separado, antes de la mediana: una mala entre doce basta para no concluir (CX-47, R15) (280ms)
  ok  9 pruebas/recorridos/medicionAndroid.spec.ts:98:1 › sin las manos: vale como la de referencia, y no como la otra (50.7s)
  ok  8 pruebas/recorridos/medicionAndroid.spec.ts:34:3 › con las manos, en media: cada tiempo en su orden, la variante que toca, y sin ellas la corrida no vale (1.1m)
  14 passed (4.2m)
```

- Tipos del juego y de las pruebas: 0 y 0 errores.
- Unitarias con el corredor propio, que **no es Vitest**: 903 pasan, 0 fallan, 58 archivos.
- Compilación de producción: correcta, 174 archivos, 26 MB. Sin `__juego`, `__sonda`, modo creador, manos, botella ni escondite.

## GitHub y el clon

- `git clone` de `sprint-5`: mismo commit que el proyecto y que `origin/sprint-5` (`bbe15eebe0b21e4406fdb8f796b8d3d578a9648c`), limpio, `git fsck` sin errores, 1 132 archivos.
- Comparación de contenido con el proyecto: iguales 1 124; distintos 8, justo los que M34 había cambiado hasta ese momento.
- Compilado desde el clon: tipos 0 y 0, 174 archivos. **Con las dependencias del proyecto prestadas** (un enlace temporal, ya quitado): no se instaló nada.
  `npm ci --dry-run` termina bien.
- Su versión final, abierta en `127.0.0.1:4199`: menú, partida nueva y primer pasillo, 0 errores de consola.
- Archivos o claves sensibles en lo publicado, en todas las ramas, en todo el historial y en el stash: ninguno.
- La vista previa de Vercel de `bbe15ee`: compilada, y pide iniciar sesión en Vercel (responde 302 hacia su acceso).
