# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R25** · 2026-12-30 · Claude Code (Claude Opus 5.6) |
| Intervención | **M32** ([D-060](../DECISIONS.md#d-060)): lo que el creador vio jugando en su celular, y la calle del final |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R13 (`da2e3698…`); no hay uno más nuevo |
| Anterior | [R24](2026-12-29-CLAUDE-REPORT-R24.md) (`11188c81…`, M31) |

## 1. Lo que pidió corregir

| Lo que se veía | Arreglo |
|---|---|
| **El teléfono del 401 con las manos de F8:** el auricular flotaba junto a la cara mientras las manos seguían abajo | La mano izquierda lo levanta, lo sostiene en el oído izquierdo y lo devuelve. Sin manos, el teléfono queda como estaba |
| **El muro rojo del final** | Los lotes de al lado son ladrillo viejo, mojado y oscuro, con sobrecimiento, pilares, manchas y remiendos |
| **El hueco rectangular en el polvo** | Era el cielo: el polvo tapaba la calle y a él no. Ahora los cubre a los dos por igual (probado en Baja y en Media) |

## 2. La calle

Solo cambia lo que se ve. No toqué la historia, el desenlace, sus tiempos, las cerraduras ni a El Inquilino.

- **Suelo mojado:** charcos que reflejan las luces, la fachada y el cielo, gotas al caer, marcas de llantas, raya central gastada y cebra.
- **El edificio:** el nombre sobre la entrada, con una letra caída; el aviso de la demolición, afiches y un grafiti.
- **Lo de la obra:** contenedor, conos con luz ámbar que parpadea, valla y, detrás, la excavadora. Nada estorba el paso de la puerta al farol.
- **Los vecinos:** casas con ventanas encendidas, locales cerrados, postes con cables y transformador, árboles, y los cerros con luces al fondo.
- **La camioneta** va mojada y con barro.
- **El montón de escombros** se lee como concreto roto, no como nieve.
- **La luz del farol entra por la puerta** cuando se abre la última cerradura y se tiende en el piso del vestíbulo.

El Piso 1 por dentro lo revisé y, salvo esa luz, no lo cambié: es oscuro a propósito y aclararlo cambia la dificultad.

## 3. Cuánto cuesta, medido solo en el computador

Milisegundos por cuadro, antes → ahora. **No es una medición del teléfono.**

| Dónde | Baja | Media |
|---|---:|---:|
| Al salir por la puerta | 2,02 → 2,41 | 5,11 → 6,17 |
| Mirando la calle de frente | 2,10 → 2,47 | 5,23 → 6,29 |
| Mirando el edificio | 2,88 → 3,08 | 6,66 → 7,36 |
| Derrumbe, a los 8 s (lo más pesado) | 14,05 → 14,14 | 27,96 → 27,09 |
| Derrumbe, a los 16 s | 8,33 → 7,83 | 13,49 → 14,21 |

Al salir cuesta cerca de un 20 % más; en el derrumbe, casi lo mismo. Hay menos órdenes de dibujo (49 → 42 en Baja, 61 → 55 en Media) y unos 33 000
triángulos más. **El derrumbe ya era pesado antes de M32 y lo sigue siendo.**

## 4. Resultados [VERIFICADO]

- **Batería ordinaria completa, desde `C:`: 274 de 275,** en 26 minutos, con el código final. Es todo menos `medirCerraduras` y `medirDerrumbe`.
- **La que falló es un defecto de la prueba nueva** (`calleM32`, la calle en Media): pedía menos de 70 dibujos y contó 70. La linterna de la prueba quedaba congelada
  apuntando al vestíbulo, y además se contaban los muebles que el juego dibuja una sola vez al cargar. Ninguna de las dos cosas es de la calle. Ahora la linterna mira a donde
  mira la cámara y se espera a que termine la carga. **Los topes bajaron:** de 70 a 52 en Media y de 50 a 40 en Baja. **Repetida, 10 de 10.** `src/` no cambió, así que no
  repetí la batería entera.
- **Unitarias, con el corredor propio que no es Vitest:** 903 de 903, en 58 archivos.
- **Tipos** 0 y 0. **Compilación de producción** correcta, 26 MB, sin el modo creador, las manos ni el escondite.
- **`Juego.ts`:** 700 líneas. Sin dependencias nuevas. `package.json`, `package-lock.json` y `estructura.txt`, sin tocar. Guardado en la v8.

## 5. Riesgos que quedan

1. **Nada de M24 a M32 se ha medido en un teléfono** (CX-16). El creador suspendió esa medición: la batería del Realme está gastada y no tiene el cargador
   original. Jugó por su cuenta en ese celular antes de M32 y le gustó, pero la calle nueva no la ha visto ahí.
2. **La actualización saldría sin ese dato.** Si en un celular modesto la calle va lenta, la salida es bajar la calidad desde el menú; Baja ya
   prescinde de lo más caro.
3. **Los letreros son texto nuevo** que nadie ha revisado (están en la [bitácora](../../05-ESTADO-DEL-PROYECTO.md)).
4. **Siguen abiertos** los riesgos 2 a 5 de R24.

## 6. Lo que falta para la actualización de la Play Store

La historia del Capítulo 1 está completa, del Piso 4 a la escena tras los créditos. Lo que falta es decidir y probar:

- **El creador decide:** si las manos, la botella y el escondite del 402 entran en esta versión o quedan para otra. Hoy la compilación no los trae.
- **El creador revisa:** los textos de El último turno, las voces de M25 y M26, los golpes de M27, «Una de más» y los letreros de la calle.
- **El creador cierra** CX-45, CX-46, CX-47 y lo de la tarjeta gráfica, si está de acuerdo.
- **Con permiso:** repetir `medirCerraduras`. La medición del final es de octubre, anterior al arreglo de El Inquilino (D-059).
- **Para publicar:** los commits, que hace el creador; subir la versión de Android (hoy 1.0.2, código 3); el paquete firmado con la llave del creador; y probarlo
  instalado en un celular. **Publicar no está autorizado todavía.**

## 7. Para Codex

- **`render/CieloExterior.ts`:** el cielo se dibuja de último, al fondo, y el polvo se aplica después del tono. Que no se dibuje sobre nada, en las tres calidades.
- **`mundo/calle/Cosas.ts` y `pisos/piso1/mapa.ts`:** que ninguna caja de choque deje atrapado al jugador entre el andén y el farol.
- **`mundo/calle/LuzPuerta.ts`:** es solo dibujo. La visibilidad del jugador para El Inquilino no debe cambiar.
- **`creador/Manos.ts` y `mundo/Telefono.ts`:** cazarlo, o cambiar de piso, con el auricular en la mano.
- **Soltar recursos** al cambiar de piso o reiniciar a mitad del derrumbe.

Capturas, antes y ahora, en [capturas-M32](capturas-M32/).
