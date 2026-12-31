# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R17** · 2026-12-25 · Claude Code (Claude Opus 5.6) |
| Intervención | **M24** ([D-051](../DECISIONS.md#d-051)): «El edificio recuerda», gestos de la criatura, el 403 y Codex R6 |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R6 (`03195043…`) |
| Anterior | [R16](2026-12-25-CLAUDE-REPORT-R16.md) (`fe90da03…`, M23) |

## 1. Lo nuevo en el juego

Seis acontecimientos en el Piso 4. Ocurren solo en calma, con 40 a 80 s entre uno y otro, y cada uno se agota:

- **La foto que cambia** (401). Eran cinco. Al volver son cuatro, y después hay alguien detrás.
- **Las pantuflas.** Dan un paso cada vez que uno se va, siguiendo un camino que doña Rosalba no terminó.
- **El espejo que respira.** El aliento lo empaña; al rato hay otro vaho, a destiempo. Contener el aire lo descubre.
- **La luz que contesta.** Repite los golpes que uno le dio al interruptor muerto. La segunda vez sobra uno.
- **Algo se cae** en el estudio del 403, donde no hay nadie. Es una cinta.
- **La cinta de San Gabriel.** Misión optativa: se oye en la grabadora del 401. Hace ruido de verdad y se puede parar.

**La criatura** tiene siete gestos nuevos sobre el mismo modelo: tantea el aire, oye por el piso, apoya la mano en el muro, acerca
la cara, acecha, se yergue antes de cazar y se va cojeando. Sus reglas no cambiaron.

**El 403** dejó de ser un apartamento gris: papel amarillento de fumador, el escritorio donde grababa, cubetas de huevo para
apagar el sonido, vasos pegados al muro para oír, un plano con el espacio que sobra tachado en rojo, y cables. Cuatro modelos CC0.

**F8:** botones para cada acontecimiento, un maniquí que muestra los gestos y la pieza original «Una de más».

## 2. Hallazgos de Codex R6

Corregidos y con prueba en el juego real. **No los doy por cerrados.**

| Hallazgo | Arreglo |
|---|---|
| **CX-22** | Se comprueba la línea de los ojos contra la tela tal como está dibujada, sin rectángulo ni margen. Ella solo se retira si de verdad asoma algo de su cuerpo |
| **CX-25** | También se aparece de pie en el orden real de la carga |
| **CX-26** | La espera de una grabación se corta al segundo, aunque la respuesta no llegue nunca. Si llega tarde, no habla |
| **CX-27** | En pausa no empieza a hablar nadie. Al morir o cambiar de piso tampoco habla después lo que venía en camino |
| **CX-28** | Colgar detiene las respiraciones que todavía no habían sonado |
| **CX-29** | Otra partida no recuerda por dónde caminó la anterior |

## 3. Resultados [VERIFICADO]

- **Batería ordinaria completa: 161 pruebas en 57 archivos, pasan las 161**, todas sobre el mismo código (misma huella antes y
  después, `19e5a41f…`). **No fue de una sola pasada:** la sesión se cerró cuando iban 148, todas en verde, y corrí
  aparte las 13 que faltaban. Una de esas falló porque la lancé sola y depende de las anteriores de su archivo (`ritmoPiso4`); con
  el archivo completo pasa.
- **Pruebas nuevas:** seis de los acontecimientos y gestos, y una del 403.
- **Conteos actualizados:** cinco archivos esperaban nueve modelos en el Piso 4 y ahora son trece; `ampliacion401` cuenta además el
  interruptor nuevo del 403. Ninguna comprobación se quitó.
- **Tipos** 0 y 0. **Compilación de producción** correcta: en `dist` no están el modo creador, los bancos, el escondite, el
  guion de voces, la música ni el maniquí.
- **`Juego.ts`:** 700 líneas, sin tocar. Sin dependencias nuevas.

## 4. Defectos y riesgos que quedan

1. **Nadie ha oído la música ni las voces nuevas.** Solo las medí. No puedo decir que suenen bien.
2. **Nada de M24 se midió en un teléfono.** El 403 suma 1,1 MB de descarga y unos 29 MB de memoria de video, estimados. CX-16
   sigue abierto.
3. **Vitest no se corrió** (CL-04, instrucción del creador). `modeloEntidad.test.ts` se revisó solo leyéndola.
4. **El ritmo es una apuesta mía.** En dos paseos simulados de unos cinco minutos se dieron cuatro o cinco acontecimientos. Hay que
   ver si a una persona le parecen pocos, muchos o si no los nota.
5. **`recursos-originales/` y `Poly Haven/` no están en Git.** Hay que respaldarlas aparte.
6. Siguen pendientes B3 a B7 y el veredicto del creador sobre el escondite, que no va en producción.

## 5. Decisiones que esperan al creador

- Las tres de la [propuesta de San Gabriel](../../propuestas/M24-SAN-GABRIEL.md): si «M.» es la doctora, el prototipo del compás y si es
  expansión o juego aparte.
- Una línea de créditos para Kokoro-82M. La licencia no la exige; [recomendada](../../voces/PROCEDENCIA.md).
- **[PROPUESTA]** Lo siguiente: la mirilla («No mire por la mirilla») y personalidad para el Piso 3, después de jugar esto.

Capturas en [capturas-M24](capturas-M24/).

## 6. Para Codex

- `Recuerdos.ts` (`Calma`): que ninguno ocurra con ella afuera, midiendo, en el teléfono, escondido o en escena.
- `Mirada.ts`: que la foto y las pantuflas nunca cambien a la vista, tampoco por el borde de una puerta.
- Banderas `recuerdo:…`: que nada de la progresión las lea. Cargar a la mitad de cada uno.
- `CintaEnLaMesa.ts`: que la cinta no sea un señuelo gratis ni quede sonando al morir o cambiar de piso.
- `GestosEntidad.ts` con `Entidad.ts`: que ningún gesto retrase la caza ni el alcance.
- La tela (`TelaEscondite.ts`): la reproducción de R6 con los 861 rayos.
