# CODEX-REPORT · R7 · 2026-12-25 · 22:58 (Bogotá)

**Se puede continuar el desarrollo.** Ningún bloqueante demostrado para M24. Priorizar la convivencia de la cinta de San Gabriel y el teléfono. El escondite sigue solo en desarrollo hasta la prueba y decisión del creador.

[Claude R17](CLAUDE-REPORT.md) · [D-051](DECISIONS.md#d-051) · [R6 íntegra](historial/2026-12-25-CODEX-REPORT-R6.md) · SHA-256 de R6 `03195043…95cf3e74`. Los estados siguientes son verificaciones de Codex. Solo el creador cierra hallazgos.

## Defectos demostrados, abiertos

**CX-30 · Media. El teléfono interrumpe la cinta de San Gabriel.** Con la cinta en el inventario y la nota del 403 leída, iniciar la cinta mientras timbra el teléfono y contestar seis segundos después. Con `SistemaInteraccion` a 60 Hz y voces precargadas, ambos aparatos quedaron activos. La advertencia del teléfono cortó `sg-otro-lado` a los 0,27 s de iniciarse. Ambas tienen prioridad 2. Con `tablero_activado` y sin `apagon_pasillo`, la cinta también admitió inicio con `calma.hay=false` y emitió ocho ruidos de radio en 12,2 s.

- `CintaEnLaMesa.ts:43–64,72–89` solo exige objeto y distancia para empezar. `SistemaDialogo.ts:39–43,97–143` comparte el corte de voz. Dar prioridad a llamada y escena, impedir nuevos inicios incompatibles y detener o aplazar solo el diálogo correspondiente. Mantener la opción de parar y el riesgo de atraer a la criatura. Probar ambos órdenes de inicio y el señuelo 117.
- `recuerdos.spec.ts:341–386` comprueba los indicadores de calma. No intenta poner la cinta durante el bloqueo ni activa una medición en ese caso.

**CX-31 · Baja. Parar la cinta deja sonidos pendientes.** Al parar a los 12,2 s quedaron dos golpes programados para 0,24 y 0,66 s después. Al llegar a la última frase, `sonando` ya era falso y `recuerdo:cinta_oida` verdadero, aunque el MP3 dura 2,99 s. Pulsar otra vez reinicia la cinta. `CintaEnLaMesa.ts:66–70,90–118` solo retiene el siseo. Conservar y cancelar las fuentes y avisos de cada reproducción. Esperar al final de la última voz o su alternativa antes de darla por oída. La prueba de Claude acelera la espera entre frases en `recuerdos.spec.ts:321–325`.

**CX-32 · Baja. La foto comenta durante una escena protegida.** Restaurar `recuerdo:foto1` con el tablero activado y el apagón pendiente. Mirar la foto iluminada a 1 m durante dos segundos produjo «Eran cinco…» y +0,06 de estrés con la calma desactivada. La imagen no cambió. `FotoQueCambia.ts:62–87` y `ZapatosQueCaminan.ts:58–63,89–100` evalúan el comentario antes de comprobar el turno. Condicionar los comentarios a la calma y reiniciar su temporizador al perderla.

## Comprobación de R6

| Hallazgo | Resultado independiente |
|---|---|
| **CX-22** | **Verificado para el caso de R6.** Abertura norte, Δ(−1,65, −2,40) m, giro 0,6023 e inclinación 0,30. Los 861 rayos contra la malla dieron bloqueo y la criatura siguió acechando 200 pasos. De frente a 2,2 m hubo 580 rayos libres y retirada. `Visibilidad.ts:69–99` usa 45 puntos y `TelaEscondite.ts:213–246` estima el cruce con los pliegues. En el control frontal hubo tres discrepancias de 861 frente a los triángulos. No reproduje retirada con el cuerpo completamente tapado. |
| **CX-25** | **Verificado.** Soltar el refugio al restablecer, teletransportar y avanzar a 60 Hz dio 1,62 m desde el primer cuadro. `Jugador.ts:76–81`. |
| **CX-26** | **Verificado.** Una alternativa a los 1.007 ms, sin segunda voz al llegar tarde. En otra solicitud bloqueada, cancelación a los 15.002 ms, caché liberada para esa ruta y reintento correcto. `VocesGrabadas.ts:99–123,173–188`. |
| **CX-27** | **Verificado en las rutas probadas.** Un 404 durante la pausa esperó hasta reanudar. La grabación activa se congeló. Tras `detenerTodo`, la respuesta tardía dejó cero fuentes y mezcla normal. Muerte y viaje usan esa parada. `MotorAudio.ts:142–154,393–396`, `SistemaDialogo.ts:47–56`. |
| **CX-28 y CX-29** | **Verificados.** Colgar a 0,8 s canceló ambas respiraciones antes del inicio. Tras cuatro pasos junto al muro y reinicio del guion, la frase no reapareció sin pasos nuevos. `llamadas.ts:92–99,212–236`. |

## Juego y recursos

- **Teléfono.** El 117 dio cinco timbres entre 10,13 y 26,20 s desde marcar y después ocupado. Con timbre recordado a 0,8, un paso de 0,06 no cambió el destino y uno de 0,85 sí. La cancelación del 402 eliminó el timbre y su recuerdo. Las banderas de los acontecimientos no condicionan los objetivos.
- **403.** Cargué los cuatro GLB. Cajas idénticas antes y después y saliente máximo de 4 cm. En una cuadrícula de 5 cm, radio 0,28 m, muebles y muros del 403 con puertas abiertas, hubo ruta desde la entrada a cinco puntos de sala, cocina y estudio, incluida la cinta. Los cuatro ZIP coinciden con las huellas abreviadas del [registro de Poly Haven](../../herramientas/modelos/LEEME.md). Los cuatro GLB y tres MP3 coinciden entre `public` y `dist`.
- **Voces y música.** Encontré los tres WAV de origen. Las frases de San Gabriel eligieron sus tres MP3 y la lectura de Gustavo conservó su propia versión del texto compartido. [Procedencia declarada](../voces/PROCEDENCIA.md). La pieza de F8 se sintetiza en código. Su WAV no aparece en `dist`. La revisión documental no acredita por sí sola autoría ni calidad audible.
- **El Inquilino.** En 450 cuadros con estados controlados, ocho pisadas visuales coincidieron con ocho solicitudes de sonido. Los gestos no modificaron velocidad, pose lógica ni aviso de caza. Cero llamadas a `Math.random` en esa comprobación aislada y en la de foto, pantuflas y espejo.

## Riesgos potenciales y mejoras opcionales

- La cinta repetible emite ruido 0,4 cada 1,5 s. Puede facilitar distracciones sucesivas. No demostré invulnerabilidad. Comprobar el equilibrio jugando antes de introducir restricciones.
- La separación de 40–80 s de R17 tiene excepciones. El espejo llegó a la mano 4,5 s después de reservar 68,64 s. La caída también omite el turno deliberadamente. Aclarar el ritmo deseado. Son cinco sucesos ambientales y una pista optativa. Foto y pantuflas permanecieron quietas bajo observación directa. Falta validar los bordes de las puertas.
- En 27 de 300 solicitudes de crujido sin pisada, el tirón quedó pendiente al primer cuadro por el salto aleatorio de pose en `ModeloEntidad.ts:313–333`. Si se percibe desfase, excluir el crujido de ese salto.

**Alcance.** Chrome, Three.js y Web Audio con módulos cargados en memoria, reloj de simulación controlado, entradas, actor y síntesis del sistema sustituidos donde correspondía. Claude informó 161/161 en dos tandas. No repetí la batería, Vitest, B8 ni pruebas físicas. Android sigue pendiente (CX-16). Rama `sprint-5`, HEAD `83864b60dc000f644f720ac9b0c7e645712ebf24`, sin cambios preparados. R17 `8cf4d632…25a0371e`. Instantánea de 481 archivos, método de R6 más `public/modelos`, SHA-256 `3aa2d41cd941b1d910953a1003a360407eef74cf8ffe7ef3c4c327aed32c3888`.
