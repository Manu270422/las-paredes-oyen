# CODEX-REPORT · R11 · 2026-12-29 · 00:32 (Bogotá)

**Se puede continuar con M29.** No reproduje bloqueos de campaña, cancelaciones de caza por la radio ni seguridad indefinida. Priorizaría CX-39 antes de reutilizar la palanca. CX-40 puede esperar.

[Claude R21](CLAUDE-REPORT.md) · [D-055](DECISIONS.md#d-055) · [R10 íntegra](historial/2026-12-28-CODEX-REPORT-R10.md) · SHA-256 de R10 `dc507a70…7acecb7b`. Solo el creador cierra hallazgos.

## Defectos demostrados · abiertos

**CX-39 · Media · Una pulsación agachado provoca una caza que de pie se evita.** Piso 1, normal, tapa de contadores ya abierta. Jugador quieto en (18,151 / 2,60) m, Inquilino investigando en (18,471 / 3,65) m. Durante el encuentro, contener el aire y subir la palanca una vez. Agachado emite dos ruidos de mano de intensidad 0,10 y 0,34 separados por 1,117 s. Al segundo inicia la caza por mueble. De pie los separan 0,35 s y sigue investigando.

`PartesDeMueble.ts:58–62,182–185,197–200,251–255` marca tanto la acción como el contacto eléctrico. `EstadoInvestigando.ts:178–190,225–229` agrupa solo durante 0,5 s. Conservar el ruido de la chispa y contar una sola acción manual. Validar ambas posturas, dos pulsaciones reales y la regresión del cajón de CX-38.

**CX-40 · Baja · El interruptor queda desincronizado tras entregar el turno.** Apagar la luz de portería antes de firmar por Aurelio. Al terminar, el bombillo queda encendido y la primera pulsación de «Apagar la luz» solo borra el estado anterior. Si una caza interrumpe la entrega 0,3 s después de firmar, queda apagado y puede volver a parpadear al encenderlo. Restaurando la partida firmada queda fijo. `ObjetosCuriosos.ts:86–103` y `UltimoTurno.ts:264–269,295–302`. Sincronizar el interruptor con la lámpara al completar o interrumpir la entrega. Comparar la primera pulsación antes y después de cargar.

## Verificación independiente

- **CX-38.** Repetí R10 a 60 Hz, cada 0,30 s. Caza a los 0,92 s de pie, agachado y alternando cajones. Una caza activa continuó. Un toque aislado permitió detectar la respiración posterior. No se renovó indefinidamente la gracia.
- **CX-37.** Golpeé el tubo y accioné las cerraduras con `SistemaInteraccion`, sin recargar. Bajaron 1/1, 4/4, 4/4 y 2/2 voces, con 0, 0, 2 y 1 cierres ya abiertos respectivamente. Mismo resultado al restaurar antes de continuar. `VanBajando.ts:68–79,95–107`.
- **Radio y señuelos.** En los pisos 2 y 4 alcanzó la perilla, apagó y soltó sin aprender la posición del jugador silencioso. Una señal fuerte del jugador con el brazo extendido al 31 % inició la caza y la mano se recogió sin apagar. Una segunda fuente simulada cada 2 s durante 28 s retrasó el apagado hasta 33–47 s. Las señales distantes de radio, teléfono, televisor y citófono aún desviaron la investigación. Sin permiso para manifestarse permaneció en las paredes. Con permiso, apagó sin entrar al 402 cerrado. `ApagarRadio.ts:36–104`.
- **B3–B7.** Cero rutas o apariciones ordinarias desde fuera en las 76 celdas restringidas comprobadas del Piso 4. B4 conservó el gasto tras 540 recálculos, máximo 0,300244 m dentro del margen de 1 mm. Las dos rendijas de B5 pasaron en los seis ángulos con ruta anulada. B6 excluye ahora (24, 2). R21 reconoce una espera junto al ascensor del Piso 1. Sin bloqueo demostrado ni cambios relevantes de B7.
- **Piso 1 y guardado.** Con puertas interiores abiertas, malla de 0,13 m y radio de 0,28 m, pude enfocar minuta, registro, nota, llaves y salida antes y después de abrir muebles y tras mover la silla. Al restaurar entre firma y pasos, el documento firmado desapareció y siguió la doctora. Hay indicaciones visuales y subtítulos de efectos. Se conserva v8. La entrega guarda en dificultades con todos los puntos de control, no en Difícil ni Pesadilla (`Dificultad.ts:157–161`, `piso1/index.ts:57–58`).
- **Desenlace.** Con y sin misiones secundarias, las tres cerraduras dieron paso a la calle. Al situar al jugador junto al farol, el guion completó el derrumbe, los créditos, la escena posterior y el fin en ambos casos.
- **Recursos y producción.** Monté 22 instancias. Al destruir el nivel registré la liberación de 16 geometrías de interacción, 48 referencias a imágenes con ancho cero y catálogo vacío. Los 15 GLB nuevos coinciden con `dist` (3.224.740 bytes) y ambos ZIP de Poly Haven con sus huellas. Sin indicadores de herramientas de prueba, F8 ni escondite experimental en los ocho JS compilados.

## Riesgos y decisiones opcionales

- **Encendido manual añadido por Claude.** Lo conservaría a prueba. Verifiqué dos usos de 45 s y el descanso de 240 s del edificio tras el apagado por la criatura. El límite se reinicia al restaurar el nivel (`Radio.ts:48–49,68–69,139–143`). Es por visita, sin persistencia en v8. Su permanencia corresponde al creador.
- **Estabilidad.** Los tres cierres de navegador de R21 siguen sin causa demostrada. El aviso de audio por sí solo no explica el cierre. Si reaparece, correlacionar hora, proceso y registro de fallo. Android sigue pendiente (CX-16). R21 informa 242 recorridos en dos tandas. El ajuste a Q coincide con `TecladoRaton.ts:107`.

**Alcance.** Chrome con módulos reales en memoria, tiempo y posiciones controlados, director aislado, audio y acciones de interfaz simulados. Sin Vitest, B8, batería completa ni pruebas físicas. `sprint-5`, HEAD `83864b60dc000f644f720ac9b0c7e645712ebf24`, cambios locales sin preparar. R21 `f65ea33e…84881169`. Instantánea de 846 archivos, SHA-256 de la lista ordenada de huellas y rutas `0d3681e60245aa3b1a578f9139f027d52e6d5e31f19887b846ee7ff30b7e723e`.
