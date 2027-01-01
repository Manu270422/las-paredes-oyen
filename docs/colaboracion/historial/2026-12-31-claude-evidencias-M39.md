# Evidencias de M39 · 2026-12-31 y 2027-01-01

> Claude Code. Las resume [`CLAUDE-REPORT.md`](../CLAUDE-REPORT.md) R32. Todo desde `C:`, sobre `67fa40d` con los cambios de M39 sin commit. Sin teléfonos, sin Vitest, sin B8 ni mediciones restringidas.
> Capturas: [las manos y la botella](capturas-M39/1-manos-y-botella.jpg) y [los escondites](capturas-M39/2-escondites-aclarados.jpg), estas últimas aclaradas para poder verlas: el juego es más oscuro.

## 1. La versión publicada no cambió

- `vite build` con el commit de la web (`VERCEL_GIT_COMMIT_SHA=a3ec6e6…`) da **175 archivos, idénticos en SHA-256** a una compilación limpia de `a3ec6e6`. Repetido después del último cambio del código.
- Al principio no era así: una variable intermedia en `Susto.ts` sumaba 12 bytes. Por eso las condiciones van en línea.
- **La candidata** (`vite build --mode candidata`) es la prueba de que la comparación sirve: lleva `Manos-*.js`, los dos modelos de las manos y los textos nuevos; en la publicada, la misma búsqueda da cero. Pesa 1,8 MB
  más, y de los dos modelos solo se descarga el de la calidad que se usa. Ninguna de las dos trae F8 ni `__juego`.

## 2. La candidata, jugada

En Chrome con la tarjeta gráfica, con teclas:

| Qué | Visto |
|---|---|
| Menú, Ajustes → Video y partida nueva | «Manos en primera persona», encendido. Las manos salen al empezar. Se pide un solo modelo |
| F8 | No abre nada; `__juego` no existe |
| Mesa del 402, con E | Adentro, y afuera otra vez |
| Botella: E y G | En la mano; lanzada, rota |
| Consola | Sin errores ni avisos |

Para llegar a la mesa y a la botella moví al jugador desde fuera del juego; no caminé hasta allí.

**En táctil** (emulado, 800 × 360): al tomar una botella, el botón de la grabadora pasa a «Lanzar» y vuelve a «Señuelo» al soltarla.

## 3. Los escondites (`esconditesM39.spec.ts`, 8 pruebas)

| Qué se comprueba | Dónde | Resultado |
|---|---|---|
| Entrar y salir muchas veces | Los tres | No atravieso ningún muro ni mueble y todo queda como estaba. En la cama y el ropero, ningún salto de cámara de más de 5 cm por cuadro (la mesa tiene su propia prueba) |
| Ella viene a escuchar y yo contengo el aire | Los tres | Se acerca, toca y se va. Su cuerpo no se mete en el mueble; en el ropero, tampoco su cabeza |
| Respiro fuerte | Los tres | «[Sabe que estás aquí. Sal]». Si salgo y corro, al lanzarse ya no me alcanza. **Si me quedo, muero** |
| Entro cuando ya me caza | El ropero, el que más tapa. La mesa, en su prueba | La caza sigue y muero |
| Lo uso varias veces | La cama | Con una sola vez no lo mira nunca. Desde la segunda, a veces; más cada vez, y nunca siempre. Al cargar se olvida |
| Lo nuevo apagado | Cama y ropero | No existen |

La mesa del 402 conserva además sus 10 pruebas de antes, y CX-42.

**Defectos encontrados y corregidos en el camino:** una percha a 5 cm de los ojos dentro del ropero; la cabeza de ella atravesaba la puerta del ropero; un hueco visible junto a las patas de la cama; y desde el ropero no
había tiempo de salir al ser descubierto.

**La guía, seguida con el teclado y los botones del panel** el 2027-01-01: las manos salen solas; mesa, cama y ropero, entrar y salir; ella viene al ropero; botella y lata, recoger y soltar. Sin errores en la consola. Encontró un
defecto del atajo «Ir al ropero» de F8: dejaba la mira en la rendija entre las dos hojas y E no ofrecía nada. Corregido; en el juego no pasa.

## 4. Botellas y latas (`sueltosM39.spec.ts`, 4 pruebas)

- En los cuatro pisos, cada una está donde no estorba: fuera del paso, a más de un metro de cualquier puerta y separada de lo que se usa.
- La botella se rompe y no vuelve; la lata rebota y se puede recoger otra vez. Ninguna cruza un muro, tampoco lanzada a quemarropa. Los vidrios crujen al pisarlos: 0,46 de pie y 0,14 agachado.
- **Él va a donde se rompió,** no me caza por eso y no se delata mi posición. Si se la tiro a él, no le pasa nada y sabe dónde estoy.
- Agachado se deja sin ruido. Funciona igual con las manos ocultas. No se guarda.

## 5. Las manos (`manosM39.spec.ts`, 3 pruebas, y las de antes)

- Se quitan y se ponen en Ajustes → Video, y se recuerda. En Baja, la liviana. Con lo nuevo apagado, no existen.
- Al leer sostienen la hoja. Al medir, la grabadora se queda hasta que termina la cinta; si corro, se guarda. Frente a una pared se recogen. En un escondite no están.
- Siguen pasando `manosM29`, `manosM30`, `instintoM31` y `correccionesM31` (CX-45 y CX-46): el juego queda igual cuadro por cuadro con ellas y sin ellas.
- **Un defecto que encontraron esas pruebas:** el grupo de «lo que recojo» quedaba siempre marcado como visible, aunque vacío. Corregido.

## 6. Rendimiento, en este computador (Intel UHD, 1280 × 720)

El mismo cuadro del pasillo del Piso 4, sin lo nuevo y con las manos y los objetos, alternando ocho veces en la misma pestaña:

| Calidad | Sin | Con | Diferencia |
|---|---:|---:|---:|
| Baja (modelo liviano) | 2,16 ms | 2,25 ms | +4 % |
| Media | 7,00 ms | 7,18 ms | +3 % |
| Ultra | 13,36 ms | 13,74 ms | +3 % |

**No dice nada de un celular:** eso sigue sin medir (D-067). Una primera medición con dos pestañas a la vez se descartó: se quitaban la tarjeta gráfica entre ellas.

## 7. Pruebas

| Qué | Resultado |
|---|---|
| Tipos, del juego y de las pruebas | 0 y 0 errores |
| Unitarias, con el corredor propio (no es Vitest) | 906 de 906, en 59 archivos |
| Batería completa de recorridos, 313 pruebas | **309 pasan, 2 fallan y 2 se saltan** (mediciones que solo corren a pedido). Repetidas solas con la configuración oficial, las dos pasan |

**Cómo se corrió la batería:** el 2027-01-01, de 00:51 a 01:48, en cuatro tandas y con tres archivos a la vez; las mismas opciones que la configuración oficial, que usa uno. El código no cambió durante la corrida (misma huella de
`src`, `pruebas` y `public` antes y después). Un primer intento, el día anterior, se perdió al reiniciarse el portátil.

**Las dos que fallaron, comparadas con el código publicado (`a3ec6e6`), en el mismo equipo:**

| Prueba | Qué pasó | Con M39 | Sin M39 |
|---|---|---|---|
| `escaleraCaminada`: bajar del Piso 4 al 3 | El parpadeo negro duró 2 149 ms; acepta hasta 2 000 | Sola, seis veces: 447 a 543 ms | Sola, seis veces: 456 a 510 ms |
| `vigilanciaM29`: el audio que se corta vuelve solo | Contó un sonido continuo de más (5 en vez de 4) | Falla 1 de 8 | **Falla 1 de 8, igual** |

La primera fue la carga de tres juegos a la vez, sin tarjeta gráfica. La segunda es una prueba inestable desde antes de M39 (CL-13): qué sonido empieza en ese instante no se investigó.

**Pruebas que se ajustaron, y por qué:** `escondite402` mira la tela dentro de su forma, que ahora es una pieza aparte; `correccionesM30` cuenta un oyente más por las manos; `correccionesM31` importa las manos de su carpeta
nueva; `catalogoIngles` ignora dos trozos de código que no son texto. En `creador.test.ts` hay una prueba nueva: lo nuevo solo se carga desde `main.ts` y solo en desarrollo o en la candidata. Ninguna se debilitó.
