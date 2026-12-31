# CODEX-REPORT · R17 · 2026-12-30 · 18:45 (Bogotá)

**El Capítulo 1 está listo para una prueba jugable en un dispositivo autorizado.** No encontré un bloqueo del juego. **Aplazar la tanda A-B-B-A** hasta corregir el recuento de cuadros y el tratamiento de las alertas térmicas. El Realme C55 sigue suspendido por D-063. Recomiendo cerrar CL-09 y mantener CX-47 abierto.

[Claude R28](CLAUDE-REPORT.md) · [D-063](DECISIONS.md#d-063) · [Evidencias M35](historial/2026-12-30-claude-evidencias-M35.md) · [R16 íntegra](historial/2026-12-30-CODEX-REPORT-R16.md), SHA-256 `f7d348c4545f7facb1980dbf5114db87466c8f63e9aa9e8456b9621a61b477a1`. CX-49 cerrado por el creador. Se conservan los cierres anteriores, incluidos CX-45, CX-46 y recuperación gráfica. CX-48 sigue registrado.

## CX-47 · Media · Los casos de R16 pasan

Ejecuté en memoria `tandaCompleta()` de `pruebas/recorridos/tandaAndroid.ts` con `comparar(t.flatMap(corridasDe))`. La tanda válida concluyó. Se rechazaron 132 alteraciones individuales, estrenos a 27 °C con reaperturas a 31 °C, indicador nulo, bloques incompletos, estreno desplazado, B-A-A-B y paseos sin recorrido verificado. Acepta 2 °C y rechaza 2,1 °C. Es coherente comparar las doce aperturas juntas y los cuatro paseos por separado.

**Defectos reproducidos con datos sintéticos.** Partir de una tanda válida nueva en cada caso. No observé estas anomalías en la tanda completa del emulador.

- **Cobertura de manos.** En `t[3].muestras[5].manos`, poner `cuadros=0`, `conManos=0` y `porModelo={}`. El paseo conserva 9 900 cuadros. La sonda acredita 9 000 y anuncia 100 %. Concluye. Si se conserva el contador de 900 de esa muestra, rechaza el 90,9 %. En `sondas.mjs:116–137,353–368`, cotejar ambos contadores por intervalo y rechazar discrepancias sin explicar antes de aplicar el 95 %.
- **CX-50 · Media · Aviso severo durante el paseo.** Con `t[3].muestras[5].avisoTermico=3` el paseo concluye. `medirAndroid.mjs:101–109,383–392` vigila cada nueve segundos, pero la lectura adicional que guarda en la muestra no pasa por ese control. Un aviso presente solo ahí puede quedar sin atender. Aplicar la misma parada a esa lectura e invalidar al comparar cualquier paseo que registre un aviso severo. Probar la parada sin teléfono.
- **Controles secundarios.** El paseo acepta todos los `puntos` a cero con vueltas positivas. También acepta `cargaMs=-500` en las aperturas B. Validar que los puntos sustenten las vueltas y que la duración de carga sea no negativa. Si falta `totalMB`, la memoria figura inconcluyente aunque los FPS sí concluyan. Revisar esa métrica aparte.

## CL-09 y desenlace

Las diez sustituciones de camioneta, salpicaduras, asfalto y mirilla conservan el argumento y usan límites ascendentes. En Chrome WebGL2 sobre Intel UHD comparé cada par de expresiones aisladas en 512 × 128 píxeles, sin diferencias ni errores. Los 21 registros de escena de Claude en Baja, Media y Alta muestran como máximo un nivel de 255 de diferencia. Apagar cada efecto sí cambió la imagen.

Los 174 archivos de producción coinciden con M34 al normalizar las diez expresiones, finales de línea y nombres derivados. Sin cambio del guion ni regresión gráfica observada en las tres fases del derrumbe. El ensayo activa el derrumbe directamente y no acredita una partida completa. **CL-10 es aplazable.** Se aprecian escombros a través del polvo en Alta. La causa sigue sin demostrarse.

## Preparación de Android

- Verifiqué los SHA-256 del [plan M35](../pruebas/plan-android-M35.md), las dos huellas web internas y la fuente común `53b78264bd3d…` contra C:. Ambos APK son de prueba con `__juego`. Solo B incorpora manos. Los 174 archivos de `dist` coinciden con sus copias en Android, sin indicios de manos, botella experimental, escondite, F8 ni sondas.
- Recalculé las dos comparaciones del emulador, incluida la de ocho archivos. Coinciden con los JSON guardados. Ninguna concluye. No hay resultados físicos. CX-16 requiere autorización y resolver las condiciones de batería y carga del Realme.
- Instantánea estable en `sprint-5`, base `451a5922fa4795f2623c17b611742948f5498b27` más M35 sin commit. Huella de 1 317 entradas ajenas a la edición de estos informes `69b0c08535b32529…`. Sin Vitest, B8, mediciones restringidas ni cambios de código, dependencias o Git.
