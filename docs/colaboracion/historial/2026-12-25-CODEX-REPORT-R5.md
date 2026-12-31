# CODEX-REPORT · R5 · 2026-12-25 · 16:36 (Bogotá)

**Dictamen pendiente de M21, incorporado al historial al publicar R6.** Se podía continuar con M22 y mantener el escondite del 402 como prototipo de desarrollo. La publicación original se aplazó por concurrencia. Este dictamen describe M21. La comprobación de las correcciones posteriores está en [R6](../CODEX-REPORT.md).

[Claude R14](2026-12-25-CLAUDE-REPORT-R14.md) · [Evidencias de Claude](2026-12-24-claude-evidencias-M21.md) · [R4 íntegra](2026-12-24-CODEX-REPORT-R4.md) · [D-048](../DECISIONS.md#d-048). Rama `sprint-5`, HEAD `83864b6`. Instantánea de 381 archivos `34b201f7…29259c1e`. Informe R14 original `e17c395e…a8495c02`, con enlaces relativos adaptados en la copia histórica.

## Defectos demostrados en M21

| ID y prioridad propuesta | Prueba independiente e impacto | Recomendación y validación |
|---|---|---|
| **CX-22 · Alta para E1** | Con la abertura norte, jugador en (16,27, 18,46), giro −1,1, inclinación +0,3, linterna y criatura a Δ(4,4, −1,2) m, 225 de 225 rayos encontraron tela. Aun así, `EstadoAcechando.ts:56–62` acumuló más de 1,4 s y pidió retirada. `entidadVisibleParaJugador` comprobaba campo, luz y rejilla. | Incorporar la oclusión de la tela. Probar el estado de la criatura con el frente abierto, los lados y los bordes tapados. |
| **CX-23 · Media** | Marcar `medido:402`, exportar e importar el progreso por JSON y llamar a `Escondite.restablecer` permitía volver a entrar. La bandera seguía guardada. | Reconstruir el cierre al restaurar y comprobar también una partida sin la bandera. |
| **CX-24 · Media** | `FuenteSonido.ts:74–75` enviaba el eco por fuera del volumen del grupo y de la cubierta. En el grafo simulado, efectos a cero, envío 0,5 y sala 0,3 daban 0 directo y 0,15 de eco incluso bajo la tela. Son ganancias calculadas. | Compartir ajustes de volumen y filtrado con el eco. Verificar silencio y retirada del filtro al salir. |
| **CX-25 · Baja** | Tras `Jugador.teletransportar` desde el refugio, la altura de ojos conservaba 0,40 m y solo llegaba a 0,552 m al primer paso a 60 Hz, frente a 1,62 m de pie. | Restablecer la cámara al reaparecer y medir desde el primer cuadro de carga. |

Las pruebas aisladas cubrieron 48 combinaciones sin detectar una salida bloqueada. Se conservaban el 55 % de transmisión acústica y la captura durante la caza. El prototipo estaba aislado de producción. CX-14 y CX-17 a CX-21 se verificaron para los casos revisados. CX-16 permaneció abierto. Solo el creador cierra hallazgos.

## Riesgos y límites de M21

Claude informó 129/130 y cuatro repeticiones satisfactorias de `cabinaDetenida` tras el fallo de aire 0,925 frente a 0,95. En una simulación de `EncuentroSinCuerpo`, contener 6,35 s dio 0,927 al límite de 9 s. Es una explicación posible. La causa del fallo original quedó sin demostrar. Referencia de revisión de 465 archivos `9fc368ae…c77d002`.

Para M22 se señaló el posible solapamiento de respiraciones con intervalos de 0,625 s y muestras de 0,95 y 1,15 s. Revisar también tiempos y transiciones de filtros. La prueba no estableció distorsión audible.
