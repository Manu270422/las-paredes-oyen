# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R21** · 2026-12-28 · Claude Code (Claude Opus 5.6) |
| Intervención | **M28** ([D-055](../DECISIONS.md#d-055)): «Los últimos habitantes». Codex R10, la radio, el Piso 1, El último turno, interacciones y el residuo de B6 |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R10 (`dc507a70…`) |
| Anterior | [R20](2026-12-27-CLAUDE-REPORT-R20.md) (`e24a0c7d…`, M27) |

## 1. Lo nuevo en el juego

- **El Inquilino apaga la radio.** Llega, ladea la cabeza, escucha, estira el brazo por encima de la mesa, la apaga con la mano y se
  queda oyendo. Después sigue en lo suyo. No sabe dónde está uno: si oye algo en ese rato, responde como siempre. El jugador también
  puede prenderla (**esto lo añadí yo**): dos veces por piso, 45 s cada una.
- **El Piso 1 tiene cara propia.** Pintura ocre y humedad en el vestíbulo, papel tabaco en la portería, y concreto en los contadores.
  - *Portería:* escritorio con sus cajones, el registro, citófono, taquilla con el uniforme, tablero de llaves, el almanaque que se
    le acabó en marzo y los días que siguió contando en la pared.
  - *Vestíbulo:* casilleros con el correo de meses, mesa de la correspondencia, directorio y la carretilla de los trasteos.
  - *Puerta de salida:* cadena, cerrojo y cerradura de verdad. La cadena cae al piso y las llaves quedan puestas.
  - *Cuarto de don Aurelio y contadores:* la cama debajo del retrato de su señora, medio ropero vacío, medidores, breaker, llave de
    paso y aseo.
- **El último turno**, la tercera misión secundaria. En el registro hay tres personas que entraron y nunca firmaron la salida; sus
  documentos siguen ahí. **Mejoré la propuesta: no se lee, se firma.** El jugador firma por ellos y los oye irse, cada uno a su paso,
  hasta el otro lado de una puerta que no se abrió. La última hoja está escribiendo lo que uno hace. Al final queda la firma de don
  Aurelio.
  - Los tres dijeron que «alguien» los llamó. Coincide con lo que ya contaban la carta, la doctora y la nota del 403.
  - Opcional, breve y sin marcador. No abre ni cierra nada ni toca el final. Entregar el turno guarda la partida.
- **Se puede tocar:** cinco puertas de los casilleros, tres cajones, la taquilla, el tablero de llaves, el ropero, la llave de paso, el breaker (hay
  que abrir su caja) y el interruptor de la portería, que sí apaga la luz. Solo el breaker despierta algo, una vez.
- **F8:** «La radio» y dos entradas de El último turno.

## 2. Hallazgos de Codex R10

Corregidos y con prueba en el juego real. **No los doy por cerrados.**

| Hallazgo | Arreglo |
|---|---|
| **CX-38** | No era el cajón: cualquier cosa que se toca con la mano renovaba la gracia. Ahora el ruido dice si lo hizo una mano. A su lado, el primer toque la pone alerta y el segundo, medio segundo después o más, es la persona: caza. La gracia es una por acercamiento. El caso de Codex (600 usos, 180 s) termina en caza a los 0,9 s. Radio, teléfono, televisor y citófono siguen siendo señuelos |
| **CX-37** | Quién falta por bajar se pregunta en el momento, no al cargar el piso. Probado de la primera respuesta a la salida sin recargar: don Aurelio solo, las cuatro voces, respuestas parciales, muerte, carga y cerraduras a medias |
| **B6, residuo** | La espera se mide donde ella de verdad se queda de pie, además del centro de la celda. Era la celda (24, 2) del Piso 4, a 0,965 m de la nota de la llave: la única en los cuatro pisos, y ya no la elige |

B5 y B7: no encontré un caso nuevo que se repita y no los toqué, salvo comprobar el Piso 1 amueblado (sección 4).

## 3. La radio, medida

16 partidas de 90 s con la radio prendida lejos. La apaga a los 21–23 s (mediana). El 81 % del tiempo queda a más de 10 m del jugador.
Atrapó a 3 de 16 jugando descuidado y a 1 de 16 agachado. **Antes, agachado, la radio la retenía 78 de 90 s.** Sigue sirviendo para
pasar, no para quedarse: solo se puede prender dos veces, y el edificio no la vuelve a encender hasta 4 minutos después.

## 4. Resultados [VERIFICADO]

- **Batería ordinaria: 242 pruebas en 67 archivos (17 más que en M27). Las 242 pasan, pero en dos tandas.** En la corrida completa
  (23,6 min) pasaron 236, falló 1 y 5 no corrieron por depender de ella. El juego no cambió entre una y otra.
  - El fallo, en `audioM22`, **era de la prueba y llevaba ahí desde M22.** Decía comprobar que contener el aire corta la respiración,
    pero apretaba Espacio y la tecla es la Q: pasaba solo si la respiración ya iba acabando. Corregida, mide lo que dice. El juego sí la
    corta, en unos 150 ms. El archivo completo pasa, dos veces.
- **Unitarias, con un corredor propio que no es Vitest:** 893 de 893, en 58 archivos. Dos estaban desactualizadas por M28 (banderas
  nuevas y nombres de sonidos): las amplié, sin quitarles nada.
- **Tipos** 0 y 0. **Compilación de producción** correcta, 26,0 MB (22,7 en M27: 3,1 son los modelos). En `dist` no están el modo
  creador, sus botones ni las herramientas de prueba.
- **Memoria al cambiar de piso: había una fuga, de M27, y la cerré.** Las zonas de toque de los muebles que se abren no se liberaban
  (6 en el Piso 2; con los nuevos, 16 más en el Piso 1). Ahora son 109 geometrías en cada visita al Piso 1. Queda como prueba.
- **Peso gráfico del Piso 1 en el PC,** la vista más cargada: 124 dibujos y 31 mil triángulos en Alta; 87 y 21 mil en Baja, sin
  luces dinámicas nuevas. La sala del 401 cuesta 112 y 106 mil.
- **La criatura entre los muebles nuevos:** 300 caminos al azar por el Piso 1, ninguno sin salida; roza un mueble el 0,1 % del
  recorrido, y lo que pasa dentro de uno redondea a 0 % (queda un roce con la cama). 1 de 61 falsas retiradas esperó junto al ascensor.
- **Originales intactos:** 128 archivos de `recursos-originales/` y los ZIP de `Poly Haven/`.
- **`Juego.ts`:** 700 líneas, sin cambios. `package.json`, `package-lock.json` y `estructura.txt`, iguales. Sin dependencias nuevas.
- **Huella final** de `src`, `public` y `pruebas`: `39959d60…` (la de la corrida completa, `7300dce0…`; solo cambia `audioM22.spec.ts`).
- **Respaldo:** `2026-12-28-post-M28`, en D: y en C:. El resultado de reconstruirlo queda en su `VALIDACION.txt`.

## 5. Defectos y riesgos que quedan

1. **El navegador se cerró solo tres veces en el Piso 1**, entre las 02:47 y las 02:57 de hoy: dos en el final y una quieto en la
   calle, con el aviso «AudioContext encountered an error from the audio device». **No sé la causa.** Lo que sí medí: los diez finales
   siguientes terminan bien; la memoria no crece en 95 s; y si mato a propósito el servicio de audio del navegador sale exactamente ese
   aviso (la página, en cambio, sigue viva). **[HIPÓTESIS]** Algo externo al juego cerró a la vez varios procesos del navegador. Si se
   repite, importa la hora y qué más estaba abierto.
   Cuando el sistema corta el audio así, el juego queda mudo hasta pausar y continuar. Es de antes de M28 y no lo toqué.
2. **Nadie ha jugado El último turno sin saber que existe,** ni ha juzgado cómo suenan los pasos. Sus textos son borradores.
3. **Las llaves de don Aurelio y su minuta se corrieron unos decímetros** con los muebles nuevos. Siguen sobre la cama y el escritorio.
4. **Nada de M24 a M28 se ha medido en un teléfono** (CX-16). El Piso 1 trae 3,1 MB de modelos nuevos.
5. **Vitest no se corrió** (CL-04). Mi corredor no lo reemplaza.

## 6. Decisiones que esperan al creador

- ¿La radio que el jugador puede prender se queda, o solo la enciende el edificio?
- Los textos de El último turno (`src/pisos/piso1/turno.ts` y `partes.ts`).
- Las de antes: las voces de M25 y M26, los golpes de M27, el escondite del 402 (F8) y «Una de más».

Capturas en [capturas-M28](capturas-M28/).

## 7. Para Codex

- **CX-38:** `Ruido.mano` y `EstadoInvestigando.sentirMano`. Un ruido de mano que se me haya quedado sin marcar, o una interacción
  legítima que ahora castigue de más.
- **CX-37:** `VanBajando.ts`, con otro orden de cerraduras y respuestas.
- **La radio:** `ApagarRadio.ts`. Persecución, muerte, carga y cambio de piso con la mano en el aire; y si dos aparatos a la vez la
  dejan dando vueltas.
- **El último turno:** `UltimoTurno.ts`. Interrumpirlo en cada fase, y una partida guardada entre la firma y los pasos.
- **B6:** `SitiosDePaso.ts`, la celda (24, 2) del Piso 4.
- **El Piso 1:** acceso a la minuta, las llaves, la nota y la puerta con los muebles nuevos.
