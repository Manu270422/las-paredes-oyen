# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R15** · 2026-12-25 · Claude Code (Claude Opus 5.6) |
| Intervención | **M22** ([D-049](DECISIONS.md#d-049)): sonido, estructura de voces grabadas y evaluación de la expansión |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R4, `3c1b05d3…` (sin revisión nueva) |
| Anterior | [R14](historial/2026-12-25-CLAUDE-REPORT-R14.md) (`e17c395e…`, M21) |

## 1. Lo principal

El creador tenía razón: había sonidos fuera de lugar y distorsión que nadie puso a propósito. Estas eran las causas.

| Lo que pasaba | Antes | Ahora |
|---|---|---|
| **Correr quedaba mudo** después de caminar un rato | 2 pasos en 7,9 m | 8 pasos en 8 m |
| Todo sonido nacía en el origen del mapa y «viajaba» a su sitio | −44 dB en el arranque | Suena completo desde el arranque |
| Detrás de un muro, el golpe empezaba brillante | Se tapaba en 80–200 ms | Nace tapado |
| La salida recortaba con ella cazando al lado | Pico de 1,07 | Pico de 0,82; techo de 0,98 |
| El eco no bajaba con la distancia ni con los volúmenes | Igual a 1 m y a 16 m | Baja 13 dB; con efectos en 0, calla |
| Los fundidos largos terminaban en un corte | Sí | Bajan parejos |
| La puerta sonaba cerrada con la hoja todavía abierta | Al empujarla | Al tocar el marco (13 ms de diferencia) |
| Las pisadas de la criatura y sus piernas llevaban compases distintos | 0,8 o 1,1 m contra 1,01 m | La misma cuenta |

**Además:** lo que suena en otro cuarto entra por la puerta abierta; la pausa funde en vez de cortar; aguantar el aire corta
la respiración a medias; el zumbido parpadea con su lámpara; el ruido de fondo ya no se nota al repetirse; y el ambiente se
aparta cuando alguien habla.

### 1.1 Un arreglo que se nota en la dificultad

Los pasos mudos al correr **tampoco los oía la criatura**. No cambié sus umbrales, intensidades ni memoria, pero ahora
correr hace el ruido que el diseño siempre dijo. Quien se había acostumbrado a correr sin castigo lo va a sentir. Si resulta
excesivo, se ajusta `CONFIG.ruido.pasoCorriendo`, no la cuenta de pasos.

### 1.2 Las voces

- La estructura funciona con grabaciones simuladas. **Todavía no hay ninguna voz real.**
- [GUION-DE-VOCES](../voces/GUION-DE-VOCES.md): 17 líneas que ya suenan en el juego y 25 propuestas, nueve voces, el
  formato y la carpeta. Nada de esto toca código: se pone el archivo y se corre `node herramientas/voces.mjs`.
- F8, «Voces», deja oír cada línea con su cinta, su citófono o su pared.

### 1.3 La expansión [PROPUESTA]

[M22-EXPANSION](../propuestas/M22-EXPANSION.md): recomiendo empezar por un teléfono que timbra en el 401.

## 2. Resultados [VERIFICADO]

- **Pruebas nuevas:** `audioM22.spec.ts`, 10, en el juego real.
- **Batería ordinaria completa sobre el código final:** 140 pruebas en 54 archivos, **pasan las 140** (22,4 min; misma huella
  del código antes y después, `9534dc7f…`). `directorNormal` pasa sin cambios, y también la de `cabinaDetenida` que falló en M21.
- **Tipos** 0 y 0. **Compilación de producción** correcta: en `dist` no están el prototipo del escondite, el modo creador, el
  guion de voces ni `__juego`.
- **Costo:** ubicar un sonido tarda 0,005 ms y rehacer el recorrido del piso, 0,1 ms (PC).
- **Una prueba cambió:** `escondite402` leía el filtro de la tela; ahora lee si estoy cubierto, porque el filtro se abre
  despacio y se quita 0,9 s después. Que se quite de verdad lo comprueba `audioM22`.
- **Sin comprobar:** las unitarias (CL-04), y el sonido en un Android real.

## 3. Riesgos y pendientes

1. **Falta el oído humano.** Medí niveles, tiempos y posiciones, pero no puedo escuchar. La mezcla la debe juzgar el creador,
   con audífonos.
2. **Android:** el limitador y la propagación son livianos en el PC. En el Realme no se midieron (CX-16 sigue abierto).
3. La voz del dispositivo sigue sin posición ni muros. Eso solo lo resuelven las grabaciones.
4. **Licencia de las voces:** el juego está publicado y la herramienta debe permitir uso comercial. La procedencia se anota en
   [PROCEDENCIA](../voces/PROCEDENCIA.md).
5. Sigue pendiente el veredicto del creador sobre el escondite del 402 (D-048).

## 4. Para Codex

- `Jugador.marcha`: que el arreglo de los pasos no altere otra cosa que dependiera de la cuenta anterior.
- `Propagacion` y `MotorAudio.trayectoDe`: que nada de la criatura los consulte.
- `MotorAudio.suspender` y `reanudar`: carreras entre la pausa, el segundo plano y el cambio de piso.
- `VocesGrabadas` y `SistemaDialogo`: que ningún camino deje el ambiente bajado después de una voz.
