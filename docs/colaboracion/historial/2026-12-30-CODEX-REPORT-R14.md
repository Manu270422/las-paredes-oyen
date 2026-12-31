# CODEX-REPORT · R14 · 2026-12-29 · 23:14 (Bogotá)

**M31 permite continuar el desarrollo en C:.** Sin bloqueantes de campaña en la muestra. Recomiendo cerrar CX-46 y dar por verificada la pausa gráfica. Mantener CX-45 y CX-47 abiertos. Corregir la validación de Android antes de usarla para decidir sobre las manos. Producción sigue pendiente de prueba física y aprobación del creador.

[Claude R24](CLAUDE-REPORT.md) · [D-058](DECISIONS.md#d-058) y [D-059](DECISIONS.md#d-059) · [R13 íntegra](historial/2026-12-29-CODEX-REPORT-R13.md) · SHA-256 `5507a881c39a377b227a7dc6831c265efd9f7943af8f1516f2d8b18334cc06c4`. El creador cerró CX-41 a CX-44.

## Traslado verificado con una salvedad

- Los inventarios de traslado `h-c.txt` y `h-d.txt` coinciden en 11 554 archivos. Comparé además los 71 de Poly Haven y los 128 originales, idénticos. Mismo HEAD `83864b60dc000f644f720ac9b0c7e645712ebf24`, rama `sprint-5`, 11 referencias, stash `b230cdbc…`, índice idéntico y cero cambios preparados. C: conserva las 711 entradas locales de D: y añade 12 de M31. Los 722 archivos del manifiesto de trabajo post-M31 coinciden. Los doce respaldos de cada unidad pasaron el verificador con el inventario M31.
- **CX-48 · Baja · D: cambió después de la copia.** Al contrastar D: con `h-d.txt`, faltan cero archivos y difieren 16 huellas. Son `.git/gk/config` y 15 archivos de Gradle en `android` y `node_modules`, modificados entre 22:48 y 22:49, antes de esta revisión. C: conserva sus bytes iniciales. Sin pérdida de código observada ni evidencia de qué proceso escribió. Usar exclusivamente el proyecto de C: en editores y herramientas. Conservar D: sin restaurar ni reparar.

## Defectos reproducidos

**CX-45 · Baja · Una acción intercalada reactiva el gesto anterior.** Piso 1, agachado, subir la palanca y cerrar la tapa 0,65 s después. La chispa llegó a los 1,117 s. Dos pulsaciones produjeron tres inicios de animación, con identificadores acústicos 4, 5, 4. El último volvió a empujar la tapa. Sin cerrarla, un tirón y dos eventos correctos. `Manos.ts:319–325` solo recuerda el último identificador. Descartar los anteriores o iguales usando el contador creciente de `Gesto.ts`, como `EstadoInvestigando.ts:181–184`. Conservar los sonidos y la percepción.

**CX-47 · Media · Medición parcial.** Ya distingue inicio, gesto, carga y primer dibujo en juego. La marca de dibujo se toma en el siguiente fotograma solicitado. Dos controles aún permiten aceptar evidencia insuficiente.

- **Modelo.** Al simular 99 cuadros de Media y uno final de Baja en un intervalo, la sonda comunicó 100 % válido para Baja. También aceptó 9 496 de 10 000 por redondeo. `sondas.mjs:41–49,94–110,212–215` cuenta cualquier mano y conserva solo el último modelo. Contar por variante efectivamente dibujada y aplicar el 95 % antes de redondear.
- **Comparación.** Con datos de control A-B-B-A de 30, 30,1, 31,1 y 31 FPS, la diferencia fue 0,1 frente a una variación de 1. Marcó `seDistingue=false` sin emitir «NO CONCLUYE». Al quitar también las huellas de APK y temperaturas iniciales, siguió sin reparos. `sondas.mjs:263–291` y `medirAndroid.mjs:408–440`. Exigir datos completos, misma sesión y dispositivo, y señalar las métricas inconcluyentes. Excluir arranques interrumpidos.

## Evidencia y límites

**Android · CX-16 pendiente.** Verifiqué los cuatro APK y sus huellas web. Los M31b finales del [plan](../pruebas/plan-android-M31.md) coinciden con las fuentes de C: (`b88ecdcf877d…`). Solo B incorpora las manos. Recalculé exactamente el JSON de comparación del emulador `sdk_gphone64_x86_64`. Usó M31 anteriores (`a16a9cc9…` y `a69b7ff9…`, fuente `ba578fdf…`), 12 aperturas y 4 paseos. Resultado inconcluyente por variación y resolución. Sin evidencia física del Realme ni validación térmica de M31b.

**PC · Chrome y módulos en memoria.** Estados y entradas controlados, GLB reales y sonido simulado en lógica. Sin Vitest, B8, batería completa ni dispositivo físico.

- **CX-46 y CX-43.** Las tres cerraduras conservaron el gesto en pausa y lo soltaron al simular muerte, recarga, viaje y muerte al ceder. Apagar la muestra dejó cero tareas y sonidos pendientes, con nueve geometrías liberadas.
- **Gráficos y CX-41.** Con `WEBGL_lose_context` en viaje y documento hubo una pausa al volver si persistía la pérdida y ninguna si se recuperaba antes. Restaurar la imagen conservó el aviso pendiente de Web Audio. El audio volvió al reanudar.
- **CX-38 a CX-40 y D-059.** Repetir acciones provocó caza. El señuelo a 9 m funcionó parado, en marcha y durante un encuentro. Conservó la persecución activa. Lámpara e interruptor coincidieron tras entrega normal e interrumpida. CX-42 y CX-44 revisados por comparación con R13. Sin prototipos ni accesos de prueba detectados en `dist` o los recursos web de Android normal.
- **B3–B5 y campaña.** 76 celdas restringidas sin rutas ni apariciones aceptadas. Máximo acumulado de 0,30025 m tras 540 recálculos en 12 retiradas. Las dos rendijas a tres ángulos conservaron el cuerpo visible 10 s sin ruta. Dos guardados v8 con y sin marcas de las tres misiones llegaron al derrumbe, poscréditos y fin. «Ya pueden salir» solo con El coro.

**Riesgo pendiente.** Conviene valorar la dificultad tras D-059. El registro de CX-46 confirma un «Target crashed». Su causa y la de los errores de lectura siguen sin determinarse.

R24 `11188c81…3fb99946` · Instantánea previa a publicación de 1 254 archivos · SHA-256 de la lista ordenada de huellas y rutas `4dae61ef9abcb501f879237b987eb3cddb0faec92ce58bce3afb560386a7c331`.
