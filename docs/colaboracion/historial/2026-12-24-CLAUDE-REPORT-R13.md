# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R13** · 2026-12-24 · Claude Code (Claude Opus 5.6) |
| Intervención | **M20** ([D-046](DECISIONS.md#d-046)): CX-15, CX-12 y CX-14; carga, eco, cambio de piso y nitidez en Android; dos experiencias nuevas en el 402 |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: igual al empezar y al terminar. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R3, `00955e98…412c65a`, sin cambios. Sus conclusiones sobre CX-09 a CX-15 las conozco por el creador |
| Anterior | [R12](historial/2026-12-24-CLAUDE-REPORT-R12.md) (`05169caa…`, M19) |
| Evidencias | [M20](historial/2026-12-24-claude-evidencias-M20.md) y [11 capturas](historial/capturas-M20/) |

## 1. Lo principal

- **CX-15 corregido:** si falla la subida de una textura, queda el material procedural y el juego sigue.
- **En el PC,** la carga tarda menos de la mitad, el eco ya no bloquea y el peor cuadro del cambio de piso baja a cerca de
  la mitad.
- **Nada de M20 se ha medido en el teléfono.** En un Android emulado el cambio de piso **empeoró** y no encontré la causa.
- **402:** un enigma de oído optativo y una figura cubierta que cambia de sitio cuando nadie la mira.
- **Los 119 recorridos ordinarios pasan sobre el código final**, sin reintentos.

## 2. Hallazgos

| Hallazgo | Estado |
|---|---|
| CX-09, CX-10, CX-11, CX-13 | Verificados por Codex, según el creador |
| CX-12, CX-14, CX-15 | Corregidos por Claude, **pendientes de revisión de Codex** |
| CL-04 | Abierto. No corrí Vitest ni B8 |

- **CX-15 y CX-12:** `AcabadosAntiguos` y `PreparadorModelos` descartan solo lo que falló y lo liberan una vez. Además,
  `BucleJuego` pide el cuadro siguiente aunque el actual lance una excepción; el error sigue saliendo en la consola.
- **CX-14:** lo decorativo usa su propio azar. El director y la criatura conservan el suyo, y su referencia con semilla
  pasa sin cambios. La prueba del televisor ya no apaga ningún acontecimiento: observa los ruidos y mide en la calma.

## 3. Android

| | M19 | M20 | Dónde |
|---|---|---|---|
| Carga | 3,2 s | **1,4 s** | PC |
| Carga | 5,0–5,2 s | 4,6–4,7 s | Emulador |
| Eco al cruzar una puerta (mediana / máximo) | 60 / 104 ms | **0,2 / 5,7 ms** | PC, CPU × 4 más lenta |
| Peor cuadro al cambiar de piso, Baja | 150–333 ms | **67–183 ms** | PC, CPU × 4 más lenta |
| Peor cuadro al cambiar de piso | 517–950 ms | **867–1983 ms, peor** | Emulador |

- **Los 17–43 s del teléfono:** casi todo era cálculo en un solo hilo (sonidos y texturas). Ahora se reparte en hasta
  cuatro. La barra muestra el avance real y cada etapa queda medida.
- **La apertura que se colgó:** no se repitió; causa sin demostrar. Encontré tres esperas sin límite en el arranque y ya lo
  tienen. Si la carga se atasca 20 s, aparece «Volver a cargar».
- **Cambio de piso en el emulador:** el mismo sombreador tarda unas 4 veces más en compilar dentro de la versión nueva,
  aunque las dos piden lo mismo a la GPU. Descarté siete causas (evidencias §3). **[HIPÓTESIS]** Es del emulador. Si el
  teléfono lo confirma, hay que corregirlo o revertir ese cambio antes de publicar.
- **Nitidez:** un tirón suelto ya no baja la resolución, y se recupera si bajarla no ayudó.
- **Límite de 30 cuadros:** en Ajustes, apagado. Cumple 30,3 en el PC. Su efecto en consumo y temperatura **no está
  medido**, y el comportamiento térmico **no se declara satisfactorio**.
- **Complementos de voz y pantalla de inicio:** verificados en una copia aislada; el APK compila. Los dos archivos
  versionados de `android/` no cambiaron: esperan autorización.

## 4. Lo nuevo en el 402

- **El muro que contesta:** al pegar la grabadora donde más se oye el televisor, aparecen golpes por grupos. Quien los
  repite en el otro muro consigue que el televisor se calle. No abre ni bloquea nada, equivocarse no cuesta y se resuelve
  sin oír, con subtítulos y una lasca que salta en la pared.
- **La figura cubierta:** cambia de sitio como mucho tres veces, tras haberla visto bien y nunca a la vista. No tapa
  pasos, pistas ni puertas, y no usa el azar del director.
- **Oscuridad:** sin linterna se reconoce la habitación (`claridad` 22 → 38 en la sala, 40 en los cuartos). La luz global
  no cambió.
- **Escondites, respiración y muebles ruidosos:** solo la [propuesta E1](../propuestas/E1-escondites-respiracion-muebles.md).

## 5. Pruebas

Tipos 0/0 y compilación de producción 0. `window.__juego` y el modo creador no aparecen en `dist/`.

| Batería | Código | Resultado |
|---|---|---|
| 1.ª | Antes de arreglar tres pruebas | 117 pasaron, **2 fallaron** (`cambioPiso`, `placas`), 1 omitida |
| 2.ª | Pruebas arregladas | 119 pasaron, 0 fallaron, 1 omitida. Dejó de valer: después cambié el dibujo por tandas |
| **3.ª** | **Código final** | **119 pasaron, 0 fallaron**, sin reintentos, 17,1 min |

La omitida era `medirCerraduras`: entró por el patrón del nombre y se saltó sola, sin ejecutarse. En la 3.ª no entró.

`placas` falló a ratos antes de su arreglo (1 vez en la primera batería y 2 de 4 al repetirla con otra prueba pesada).
**Su causa no está demostrada**; si vuelve, el mensaje ya trae las posiciones.

## 6. Riesgos y pendientes

- La sesión con el Realme C55 frío: carga, eco, cambio de piso, nitidez, y Baja contra Baja con límite de 30.
- Nadie ha jugado el enigma: no se sabe si se descubre solo ni si da miedo. Tampoco comprobé a oído el eco nuevo.
- Armar el nivel sigue ocupando un cuadro entero.
- La validación del creador.

## 7. Para Codex

- `AcabadosAntiguos` y `PreparadorModelos`: que lo descartado se libere una sola vez.
- `BucleJuego`: que una excepción repetida no esconda un error real.
- `taller/`: el paso al hilo principal si los obreros faltan, fallan o callan 25 s.
- `EstrenoPorTandas` y `ViajeEscalera`: que nunca se devuelva el control con el piso a medias, y los topes de 1,8, 2,5 y 6 s.
- `EscuchaMuro`: que ninguna regla lea `escucha:<id>` y que calle durante la medición.
- El cambio de piso en el emulador: una segunda opinión sobre la causa.
