# CODEX-REPORT · R13 · 2026-12-29 · 14:56 (Bogotá)

**M30 permite continuar el desarrollo.** Sin bloqueantes de campaña en los casos revisados. Recomiendo al creador cerrar CX-41 a CX-44. Corregir los dos gestos antes de aprobar las manos para producción y ajustar la medición antes de comparar los APK.

[Claude R23](CLAUDE-REPORT.md) · [D-057](DECISIONS.md#d-057) · [R12 íntegra](historial/2026-12-29-CODEX-REPORT-R12.md) · R12 `28227a0f…ac66cedc`. El creador cerró CX-39 y CX-40. Las manos siguen en F8 y en el APK de medición autorizado.

## Defectos demostrados · abiertos

**CX-45 · Baja · Dos tirones con una sola pulsación.** Piso 1, abrir la tapa de contadores, agacharse y accionar la palanca una vez. A 60 Hz la mano superó la mitad de su elevación a los 0,017 s, bajó de ese umbral a los 0,617 s y volvió a superarlo a los 1,117 s, al saltar la chispa. Los dos ruidos comparten `mano`. La IA siguió investigando. `PartesDeMueble.ts:176–189,201–204,242,259` y `Manos.ts:259–265,283–289`. Animar solo el inicio de cada gesto. Conservar ambos eventos acústicos y probar también apartando la mirada.

**CX-46 · Media · El forcejeo sobrevive a la recarga.** En la salida del Piso 1 inicié la cadena, interrumpí a los 0,2 s y simulé menú y restauración del mismo punto con el nivel real. Diez segundos después, lejos de la puerta, `momento=0` y `retiene=true`. La mano seguía forcejeando y ocultaba la grabadora incluso con «siempre a la vista». `Juego.ts:447–455,505–507`, `PuertaPrincipal.ts:204–228,246–252` y `Manos.ts:277–280,331,449–458`. Cancelar la retención al reiniciar o sustituir la partida. Probar reintento y muerte en cada cerradura, conservando la pausa ordinaria.

**CX-47 · Media · El cronómetro de Android termina antes de cargar las manos.** El [plan](../pruebas/plan-android-M30.md) fija 0,5 s de margen y programa `primera` solo sin manos. Incluso repitiéndola en ambos APK, `medirAndroid.mjs:217–228,592–603` termina en `inicio`. `Juego.ts:256–264` espera el gesto y `main.ts:166–172` importa las manos después. Las muestras del paseo tampoco confirman que el modelo se dibuje. Medir ambos arranques en condiciones equivalentes, separar tiempo hasta inicio y desde el gesto hasta el primer cuadro jugable, y registrar presencia, variante y primer dibujo de las manos. Invalidar la comparación si falta el modelo previsto.

## Verificación independiente

- **CX-41.** Web Audio real con suspensiones y rechazos simulados de `resume()` durante 5 s. Hubo pausa y aviso jugando o al regresar de viaje y documento. Dos pérdidas en un viaje con recuperación, la segunda entre las dos comprobaciones, dejaron cero pausas. Una pérdida persistente posterior produjo una. `Vigilancia.ts:57–80,130–136`.
- **CX-42.** En DEV, mesa del 402 desde (17,320 / 18,464) m tras el apagón. Sin permiso quedó fuera y sin foco. Al activar el indicador de F8 pasó a `entrando`. Comprobé el enlace de la casilla por código en `ModoCreador.ts:209–224`.
- **CX-43.** Apagar durante la carga descartó el resultado y cerró dos imágenes. Cambiar Media a Baja dejó un grupo. Al apagar se liberaron 18/18 geometrías de ambas versiones, sin grupo ni suscripciones de manos y con el dibujo previo restaurado. Cancelar la muestra a 0,25 y 0,95 s dio 0 y 1 toques frente a 3 completos, sin tareas pendientes. La descarga iniciada puede terminar. No medí memoria de GPU.
- **CX-44.** Junto a la gotera del vestíbulo, 40 s por condición dieron cero gotas en ambos silencios y 12 en el control audible. El temporizador del descanso bajó de 60 a 20 s. El de la gotera se suspende en ambos casos (`MezclaFotograma.ts:39–43`).
- **CX-38 a CX-40.** Repetir cajones inició caza en 0,92 s. Se conservaron persecución y señuelo lejano. Dos acciones de palanca sí provocaron caza. Interruptor y lámpara coincidieron tras entrega, interrupción y restauración. Abrir y cerrar 401, probar 402 y usar la llave generó las mismas siete llamadas de audio y cuatro intensidades con y sin manos, con una izquierda visible como máximo.
- **B3–B5.** Cero apariciones o rutas aceptadas en 76 celdas restringidas del Piso 4. B4 acumuló como máximo 0,30025 m en 12 retiradas con 540 recálculos. En las dos rendijas de B5, tres ángulos cada una, la criatura permaneció visible 10 s sin ruta y se retiró al girar la cámara.
- **Campaña.** Reloj de Inés y entrega de Aurelio probados por separado. Dos guardados v8 controlados con y sin marcas de las tres misiones llegaron a las tres cerraduras, derrumbe, poscréditos y fin. «Ya pueden salir» solo con El coro. En la prueba aislada del HUD los subtítulos quedaron encima del fundido y el estilo se retiró al volver al menú o sustituir el fundido.

## Riesgos y alcance

**Android físico pendiente (CX-16).** Verifiqué los SHA-256 del plan y el contenido de los dos APK. Ambos exponen `__juego` para medición. Solo el experimental incluye los dos GLB de manos. En los ocho JS y recursos de `dist` no detecté manos, escondite 402, modo creador ni acceso de prueba. Mantener A-B-B-A en Baja y los controles térmicos. Como mejora, repetir ese orden en Media. La aprobación final sigue en manos del creador.

**PC.** Chrome y módulos en memoria, GLB reales, tiempos, estados y entradas controlados, audio simulado salvo recuperación. Sin dispositivo ni emulación Android, Vitest, B8 ni batería completa. R23 informa 255/256 y una repetición parcial tras corregir la prueba de escalera. Los errores de lectura de la USB merecen seguimiento separado. La causa de los cierres anteriores del navegador sigue sin demostrarse.

`sprint-5` · HEAD `83864b60dc000f644f720ac9b0c7e645712ebf24` · cambios locales sin preparar · R23 `57a9f184…67608b3a` · 881 archivos, SHA-256 de la lista ordenada de huellas y rutas `bc3b4baa3ec47aebcab82c59fce6a1aa4d05898e4840d18c7634de77e63a8e20`.
