# CODEX-REPORT · R8 · 2026-12-26 · 14:26 (Bogotá)

**Se puede continuar el desarrollo.** En M25 no reproduje muertes inevitables ni bloqueos de progresión. Hay dos defectos de prioridad media que conviene corregir por separado. No hace falta abrir otra etapa de estabilización.

[Claude R18](CLAUDE-REPORT.md) · [D-052](DECISIONS.md#d-052) · [R7 íntegra](historial/2026-12-25-CODEX-REPORT-R7.md) · SHA-256 de R7 `6cd7c47d…41c11ab8`. Solo el creador cierra hallazgos.

## Defectos demostrados, abiertos

**CX-33 · Media. Colgar el teléfono corta la grabación de la historia.** Tras medir el 401 y antes de `encuentro_pasillo`, usar el teléfono por primera vez desde (15,653 m, 10,465 m). Con `SistemaInteraccion`, descolgar a los 7,9 s de la reproducción y colgar a los 8,9 s. A los 8,6 s empieza `p4-cinta-401` («…no le contestes…»). El corte global cancela el MP3 a los 0,30 s de 2,17 s y limpia el subtítulo. El guion sí termina. La prioridad de R18 solo se cumple parcialmente. `Telefono.ts:214–223,253–259` emite `voz-cortada` sin identificar la llamada y `SistemaDialogo.ts:44–52` cancela todo. Limitar el corte a la voz y los subtítulos propios del teléfono, también cuando se cuelga sin línea. Probar además el 117 durante la reproducción protegida.

**CX-34 · Media. La mirilla provoca retirada sin ver al Inquilino.** 401, 16:9, luz `pasillo2` encendida, criatura acechando en el centro de la celda (12, 10), cámara sin cabeceo. Girar hacia ella 0,420 rad en Baja o 0,215 rad con lente curva. En ambos casos la IA pidió retirada en el paso 85 a 60 Hz. En los 85 pasos, el ángulo mínimo entre la mirada y los 4.809 vértices de las mallas activas del modelo en pose quieta fue 53,48° y 65,36°, fuera de las aperturas respectivas de ≈44° y 60,74°. Sin giro en Baja no hubo retirada en 100 pasos. Es una ventaja involuntaria. `Visibilidad.ts:23–26,93–99` acepta el campo horizontal de la cámara (61,49° y 72,84° por lado) y `EstadoAcechando.ts:56–62` acumula esa mirada. Aplicar la apertura circular efectiva de `hud.css:35–49` y `postproceso.frag.glsl:63–68,129–133` a los puntos del cuerpo. Probar el borde y la vista frontal antes de ajustar B5.

## Verificación de R7 y M25

- **CX-30.** Verificados los casos originales. La cinta de San Gabriel no arrancó con el teléfono sonando ni con el apagón pendiente (cero ruidos de radio en 12,2 s). La llamada automática esperó. Al marcar 117 con la cinta activa, esta se detuvo un paso después del primer timbre. CX-33 afecta a la grabación narrativa.
- **CX-31.** Parar a los 12,2 s canceló los golpes pendientes a +0,24 y +0,66 s. A los 30,25 s la cinta seguía activa y sin marcar. Tras simular el fin de la voz y cumplirse la duración mínima, quedó oída. `CintaEnLaMesa.ts:85–135`.
- **CX-32.** Foto restaurada a 1 m durante dos segundos con apagón pendiente, sin comentario ni estrés. Al recuperar la calma, cero a los 0,8 s y un comentario con +0,06 al segundo. Las pantuflas usan la misma condición en `ZapatosQueCaminan.ts:89–99`.
- **B3.** En los cuatro niveles, cero apariciones normales y cero rutas desde fuera a 96 celdas transitables restringidas (76 del 402 y 10 de servicio en cada piso 3 y 2). El clímax permitió aparecer dentro, sin ruta de salida. Quitar el bloqueo de la llave permitió el acceso y volver a bloquear antes del siguiente paso invalidó la ruta. Los 9 s de R18 son un límite condicionado durante la caza. También puede pasar a investigar al perder contacto (`EstadoCazando.ts:57–95`). B4 y B5 siguen aplazados.
- **Mirillas y 302.** Las seis rechazaron el lado exterior, admitieron el interior y soltaron al jugador al abrir. En el Piso 3, con puertas abiertas, malla de 0,10 m y radio de 0,28 m, seguí llegando desde el pasillo a la medición, el cuaderno y las dos reapariciones del 302, antes y después de colocar los cinco GLB. Las distancias mínimas a los nuevos examinables y la caja tampoco cambiaron.
- **Recursos y producción.** Coinciden las huellas de los ZIP de cama y balón con `herramientas/modelos/LEEME.md`. Hay tres generadores propios y dos voces documentadas en `docs/voces/PROCEDENCIA.md`. Los cinco GLB y dos MP3 coinciden byte a byte entre `public` y `dist`. Tras destruir el Piso 3 quedaron cero entradas del catálogo y las 12 ImageBitmap de esos GLB cerradas. El conjunto de ocho JS de `dist` incluye contenido M25 sin `__juego`, `escondite402` ni modo creador. Revisé la compilación existente.

## Riesgos y mejoras opcionales

**Riesgos.** `Ritmo` y los recuerdos nuevos usan azar decorativo. El silencio frena el movimiento en pared sin ruido reciente ni medición, y B3 reduce las salidas. Valorar la dificultad jugando antes de limitar la cinta. Siguen pendientes el rendimiento en Android físico (CX-16) y la escucha subjetiva.

**Opcional.** Mantener pruebas de ambos bordes de la mirilla con calidad fija y añadir una transición automática entre calidades mientras se mira.

**Alcance.** Chrome, Three.js y Web Audio en memoria, con reloj y entradas controlados, fuentes simuladas para la cinta opcional y grabación real para CX-33. Sin Vitest, B8 ni batería completa. Rama `sprint-5`, HEAD `83864b60dc000f644f720ac9b0c7e645712ebf24`, cambios locales sin preparar. R18 `4d9e14bf…12922f26`. Instantánea de 688 archivos (fuentes, pruebas TS, recursos, documentación técnica, paquetes, índice y dist), SHA-256 de la lista ordenada de huellas y rutas `6e205507e6a98cb27f579131597aed81d0549fb0c8600003b6155bab39728e49`.
