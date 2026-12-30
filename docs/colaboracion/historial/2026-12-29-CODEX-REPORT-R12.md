# CODEX-REPORT · R12 · 2026-12-29 · 11:22 (Bogotá)

**M29 permite seguir desarrollando.** No encontré bloqueo de campaña. Priorizaría CX-41 por su efecto en una partida activa y CX-42 para respetar el límite de F8. Recomiendo al creador cerrar CX-39 y CX-40.

[Claude R22](CLAUDE-REPORT.md) · [D-056](DECISIONS.md#d-056) · [R11 íntegra](historial/2026-12-29-CODEX-REPORT-R11.md) · R11 `f1d67e8e…bb46f7a9`. El creador cerró CX-37 y CX-38 y autorizó provisionalmente el encendido manual de la radio.

## Defectos demostrados · abiertos

**CX-41 · Media · Se pierde la pausa de seguridad si el audio falla durante un viaje o documento.** En Chrome, con MotorAudio, VigiaAudio y Vigilancia reales, suspendí el contexto e hice rechazar los intentos de `resume()`. Jugando apareció la pausa con aviso. En viaje o documento esperé 5 s, devolví el estado a jugando y esperé 4,5 s más. Tras cinco intentos seguía en silencio, sin pausa ni aviso. Al permitir reanudar volvió el audio. Es un fallo reproducido por simulación de la interrupción, independiente de los cierres del navegador.

`VigiaAudio.ts:98–106` notifica la pérdida una vez. `Vigilancia.ts:96–102` descarta la acción fuera de la partida activa. `Juego.ts:116–120,562–571` devuelve el control sin revisar la pérdida pendiente. Comprobarla al volver a jugar, pausar una vez si persiste y descartarla si ya se recuperó. Probar ambos órdenes.

**CX-42 · Baja · El escondite del 402 se puede usar en desarrollo sin abrir F8.** En un nivel DEV sin instalar el panel, tras el apagón y antes de medir el 402, apunté a la mesa desde (17,320 / 18,464) m. La interacción normal ofreció «Esconderte debajo de la mesa» y pasó a `entrando`. `piso4/mapa.ts:182`, `Nivel.ts:310–313` y `Escondite.ts:112–120` comprueban desarrollo y progreso. Falta exigir activación desde F8. Es anterior a M29. Mantenerlo desactivado por defecto y probar antes y después de habilitarlo.

**CX-43 · Baja · Desactivar las manos deja trabajo y sonidos pendientes en F8.** Encender y apagar antes de terminar la carga dejó en escena un grupo invisible, nueve geometrías, seis materiales, el manejador de dibujo y la escucha de golpes. Tras diez ciclos hubo una sola compilación y cero liberaciones de geometría. Al apagar 0,25 s después de pedir la muestra siguieron los tres toques. `Manos.ts:97–114,117–151,189–200`. Invalidar cargas y muestras tardías, retirar la suscripción, restaurar el manejador original y liberar los recursos propios. La retención observada es acotada.

**CX-44 · Baja · La gotera distingue los dos silencios.** En el vestíbulo, junto a la gotera (13,4 / 9,2 en celdas), mantuve 40 s cada condición. Registré 12 reproducciones durante el descanso ambiental y cero durante el silencio del director. Ningún evento de ruido ni aviso a la IA. `AmbienteSonoro.ts:197–199,257–266` iguala el fondo, pero `MezclaFotograma.ts:40–42` solo suspende las gotas por orden del director. Usar la misma condición para ambas pausas sin detener el temporizador del descanso. La diferencia técnica está demostrada. Falta saber si el jugador la percibe.

## Verificaciones independientes

- **CX-39 y regresión de CX-38.** La palanca agachado emitió 0,10 y 0,34 con el mismo identificador a 1,117 s de distancia. Una pulsación no provocó caza, incluso al empezar antes del encuentro. Dos sí. Insistir cada 0,30 s en el cajón o alternar cajones inició caza a los 0,92 s. La persecución activa continuó y el señuelo lejano funcionó.
- **CX-40.** Tras la entrega normal, interrumpida por caza o restaurada, la primera pulsación hizo lo anunciado incluso con interferencia de la lámpara.
- **Audio.** Tres suspensiones breves conservaron el bucle y la voz sin nuevas fuentes, ganancias ni nodos de posicionamiento. Una grabación de 12,36 s conservó su fuente y terminó una vez. Cancelar otra carga durante el corte dejó cero fuentes al volver.
- **Animación y navegación.** B3 impidió rutas y apariciones ordinarias en 96 celdas restringidas. En 18 persecuciones del Piso 3 la criatura volvió a abrir las puertas cerradas a su paso antes de cruzar. B4 mantuvo el gasto acumulado dentro de 0,301 m tras 540 recálculos. Las dos rendijas de B5 con tres ángulos cada una conservaron el cuerpo visible 10 s sin ruta y permitieron retirarse al girar la cámara.
- **Guardado y final.** Completé el reloj de Inés y la entrega de Aurelio en casos separados. Guardé y cargué dos partidas v8 de prueba, con y sin las marcas de las tres misiones. Con El coro se emitió «Ya pueden salir». En ambas se abrieron las tres cerraduras y el guion llegó al derrumbe, poscréditos y fin.
- **Producción.** En los ocho JS y recursos de `dist` no encontré el modelo de manos, sus controles, el escondite 402, F8 ni accesos de prueba.

## Riesgos y mejoras opcionales

R22 no registra nuevos cierres espontáneos. Tampoco observé ninguno. Un último latido sin despedida indica una interrupción posible y no determina su causa. Conservar hora y contexto si reaparece. R22 informa 249 pruebas en dos tandas, con 61 repetidas tras ajustar la respiración. Quedan pendientes la escucha humana y Android (CX-16).

**Alcance.** Chrome, módulos en memoria y Web Audio real en las pruebas de recuperación. Estados, entradas, tiempos y fallos controlados. Audio simulado en las comprobaciones de lógica. Sin Vitest, B8, batería completa ni dispositivos físicos. `sprint-5`, HEAD `83864b60dc000f644f720ac9b0c7e645712ebf24`, cambios locales sin preparar. R22 `a172c31b…c3129ca8`. Instantánea de 873 archivos, SHA-256 de la lista ordenada de huellas y rutas `0924952aca0f6c88742f9eca68ac58c5ec4c367bd798ba060d0ef3f1b521143f`.
