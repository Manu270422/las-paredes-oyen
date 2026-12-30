# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R11** · 2026-12-23 · Claude Code (Claude Opus 5.6) |
| Intervención | **M18** ([D-044](DECISIONS.md#d-044)): CX-12, CX-13 y CX-14; menos dibujos y menos tirón; baño, puertas, decoración y luz del 401; el oído de El Inquilino frente al granito |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: igual al empezar y al terminar. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R3, `00955e98…412c65a`, sin cambios. **No contiene CX-12, CX-13 ni CX-14:** trabajé con la descripción que dio el creador en M18 |
| Anterior | [R10](historial/2026-12-23-CLAUDE-REPORT-R10.md) (`189ea640…dfefbd`, M17) |
| Evidencias | [M18](historial/2026-12-23-claude-evidencias-M18.md) y [22 capturas](historial/capturas-M18-401/) |

## 1. Hallazgos

| Hallazgo | Estado | Qué se hizo |
|---|---|---|
| CX-12 | Corregido, con prueba | `Renderizador.compilar` restaura el destino de dibujo con `try/finally`. Si falla la subida, la compilación o el encaje de un modelo, ese modelo se descarta y queda el mueble provisional |
| CX-13 | Corregido, con prueba | `PreparadorModelos` hace un paso por fotograma **dibujado**, aunque el bucle simule varios pasos antes de dibujar |
| CX-14 | Corregido, con prueba | La escala y la posición van en un grupo `encaje`; la raíz del archivo no se toca. `eventosSueltos` apaga lo aleatorio del reloj y del televisor en las pruebas |
| CX-09, CX-10, CX-11 | Se mantienen | Sus pruebas (`realismo401`) pasan |
| CL-04 | Abierto | No corrí Vitest ni B8, por orden de M18 |

Falta la revisión de Codex sobre los seis.

## 2. Mejoras implementadas

- **Optimización:**
  - Lo que está detrás de puertas cerradas no se dibuja (`CuartosConectados`). Una prueba compara la imagen con y sin
    el descarte en 8 casos: 0 píxeles distintos. Vale para todos los pisos.
  - Los modelos se compilan y se dibujan una vez antes de que el jugador los mire.
  - Cada puerta pasa de 8 llamadas de dibujo a 3. Los adornos del 401 son una sola llamada y un solo atlas.
- **Baño:** el objeto blanco era la **tina provisional, una caja**. Ahora hay tina, inodoro, lavamanos, espejo
  manchado, bajante, ducha y toalla. La tina gotea: se cierra con E, calla un rato y vuelve. La gotera no llama a la
  criatura ni se guarda en la partida.
- **Arquitectura:** puertas de seis tableros y marcos con moldura, en todos los pisos y con la misma colisión.
- **Decoración:** Sagrado Corazón, paisaje, fotos de familia, almanaque, bordado, crucifijo, repisa, tapete y
  periódicos. Grietas, goteras y moho redibujados.
- **Luz:** el dormitorio y el baño no tienen lámpara y sin linterna salían casi negros. Suben solo mientras el jugador
  está adentro (× 8 y × 10 sobre una luz ambiente muy baja): se reconocen los bultos y sigue siendo de noche. También
  desaparece la mancha roja que la luz de la escalera pintaba en la sala a través del muro.
- **Pasos:** suenan a granito, pero la criatura los oye con el factor de antes (1,1). El cambio de M17 la hacía
  un poco más sorda; ya no.

Archivos y diseño: [`02-ARQUITECTURA.md`](../02-ARQUITECTURA.md), sección de M18. Todo lo nuevo es código propio: no
entraron modelos ni dependencias.

## 3. Resultados [VERIFICADO]

**Rendimiento** (Intel UHD, 1280 × 720, sin límite; ±10 % entre corridas). M17 → M18:

| Vista | Media, FPS | Media, dibujos | Baja, FPS | Baja, dibujos |
|---|---|---|---|---|
| entrada | 96 → 103 | 191 → 99 | 281 → 304 | 149 → 65 |
| sofá | 95 → 102 | 242 → 55 | 282 → 320 | 207 → 36 |
| oeste | 92 → 101 | 179 → 112 | 250 → 295 | 141 → 78 |
| puerta (la peor) | 81 → 95 | 152 → 64 | 236 → 286 | 122 → 43 |
| **baño** | **156 → 136** | 38 → 47 | **438 → 374** | 18 → 25 |

- **El baño es más lento que antes**, porque dejó de estar vacío (7 000 → 24 000 triángulos en Media). Sigue
  siendo de las vistas más rápidas.
- **Memoria gráfica:** texturas 96 → 98 en Media y 90 → 92 en Baja. Geometrías 287 → 285 y 285 → 283. Un programa más
  en Media. Estable tras entrar y salir del piso.
- **Primer vistazo a la sala** (peor cuadro): Media, 37 ms → 18 y 27 ms en dos corridas; Baja, 32 → 27 y 20. La
  repetición da entre 18 y 24 ms, así que lo que queda está cerca del ruido.
- **Descarga:** `index` 1 243,5 → 1 274,3 kB.

**Pruebas:**

- Tipos: 0 errores en los dos chequeos. Build: 0 errores, 286 módulos.
- **Los 47 archivos de recorridos** (todos menos los dos `medir*`): 98 pasaron, 4 fallaron y 2 no llegaron a correr.
- Corregí los 4 y los volví a correr junto con lo relacionado: pasan todos, incluidos los 2 que faltaban. No
  repetí los 47 después de esos arreglos.

| Falla | Causa | Arreglo |
|---|---|---|
| `directorNormal` | **Del juego, desde M16:** el reloj gastaba del mismo azar que el director y le corría la secuencia | El reloj, el televisor y la gotera tienen su propio azar. Vuelve a coincidir con la referencia, que no toqué |
| `puertas` | De la prueba, desde M16: su ruta atravesaba la mesa de comedor | La ruta rodea la mesa y cruza las 10 puertas |
| `cambioPiso` | La prueba no contaba los cuartos ocultos. Además, el reloj no liberaba sus agujas provisionales | La prueba muestra todo antes de medir; el reloj las libera |
| `consolidacion401`, baño | De la prueba: contaba goteos lejanos del ambiente | Cuenta solo los de esa llave |

**Mi error:** `directorNormal` y `puertas` ya fallaban desde M16. No lo vi porque en M16 y M17 corrí solo los
recorridos que consideré relacionados.

## 4. Riesgos y pendientes

- **Android sin probar en un equipo físico.** Los 30 FPS siguen sin demostrarse.
- **Alcance mayor que el 401:** puertas, marcos y descarte de cuartos afectan a todos los pisos, y los pisos 2 y 3
  tienen la tina nueva. Los recorridos de esos pisos pasan; no hice capturas de ellos.
- **`claridad` es un ajuste a ojo**, sobre capturas en este portátil. En una pantalla de celular puede verse distinto.
- **Las sábanas** del armario y la silla de la sala siguen siendo bultos simples: son lo más provisional que queda.
- **Sin cambios:** exposición y contraste generales, persecución, narrativa, guardado y controles.

## 5. Propuesta de M19 [PROPUESTA]

**«El 401 validado en Android y llevado al 402».** En este orden:

1. **Medir en un celular real** con la calidad automática: FPS, memoria y temperatura en 10 minutos de juego. Si no
   llega a 30 FPS, optimizar antes de agregar nada.
2. **Terminar la sala:** sábanas con pliegues para el armario y la silla, y un solo ajuste de luz según lo que diga el
   creador.
3. **Llevar el estilo antiguo al 402** (`antiguo`, marcas, adornos y sanitarios ya se ponen desde el mapa), con
   identidad propia y las mismas mediciones.
4. **Correr los 47 recorridos al cierre de cada sprint**, no solo los relacionados.

Necesito del creador: un Android con depuración USB o una build de prueba, y su recorrido del 401 (baño sin
linterna, la gotera y los cuadros).

## 6. Para Codex

- `CuartosConectados`: usa `layers`, no `visible`. Conviene buscar algún objeto móvil que quede mal clasificado.
- `PreparadorModelos`: orden de los pasos y descarte cuando el nivel se destruye con una compilación en curso.
- `azarDecorado` (`utilidades/Aleatorio.ts`): ¿queda algún otro objeto decorativo usando `Math.random`?
