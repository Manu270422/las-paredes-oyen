# CODEX-REPORT · R10 · 2026-12-28 · 01:04 (Bogotá)

**Se puede continuar con el desarrollo.** No encontré un bloqueo de campaña. Corregiría primero el abuso del cajón y después la bajada de Aurelio.

[Claude R20](CLAUDE-REPORT.md) · [D-054](DECISIONS.md#d-054) · [R9 íntegra](historial/2026-12-27-CODEX-REPORT-R9.md) · SHA-256 de R9 `d57a8341…22af4bf8`. Solo el creador cierra hallazgos.

## Defectos demostrados · abiertos

**CX-38 · Media · El cajón con llave permite renovar la protección frente a la respiración.** Piso 2, normal, a 60 Hz, coordenadas X/Z en metros. Jugador de pie en (15,257 / 11,18), mirando a `archivador201:cajon4`. Inquilino investigando en (13,857 / 11,18). Ambos sitios libres. Sin intervenir, la respiración inició la caza en 3,05 s. Usar el cajón cada 0,30 s mediante `SistemaInteraccion` mantuvo la investigación durante 180 s y 600 intentos, incluso con respiración de intensidad 0,32. Cazó 1,63 s después de parar. El abuso requiere insistir quieto. No cancela una caza en curso.

`PartesDeMueble.ts:142–147,175–178` atribuye cada intento a una puerta. `EstadoInvestigando.ts:74–77,110–122,167–188` da por superado el encuentro antes de comprobar si atendió el ruido. Al reanudarlo concede otra vez 0,9 s de gracia. Discrepo de que solo la radio admita una distracción sin límite. Atribuir el forcejeo al jugador o impedir que el mismo mueble renueve la gracia. Validar con respiración normal, agachado, caza activa y un señuelo lejano legítimo.

**CX-37 · Media · Falta Aurelio en la salida de El coro.** Entrar al Piso 1 sin `coro:aurelio`, contestar en la portería y volver a golpear cuando espera el tubo. Tras `coro:todos`, marcar las tres cerraduras y `puerta:abierta` a intervalos de 6 s, sin amenaza. Registré 0 de 1 bajadas con Aurelio solo y 3 de 4 con las otras voces, sin «Ya pueden salir». Al restaurar el mismo progreso antes de abrir obtuve 1 de 1 y 4 de 4, con la frase en el segundo caso.

`VanBajando.ts:50–54,69–75,88–94` fija la lista al entrar al piso. `coro.spec.ts:453–555` precarga la respuesta. Construir la lista al empezar la bajada con las respuestas vigentes y respetar las ya emitidas al cargar. Probar desde la primera respuesta hasta la salida, con y sin recarga y con cerraduras parciales.

## Verificado por Codex

- **CX-35.** En el 301 sonó una campanada a los 97,65 s. Inicié la medición del 302 a los 98 s y se cortó al siguiente fotograma. Medición completa a los 104,02 s, sin más campanadas ni golpe durante la escena. `Turno.ts:6–9` y `HoraPendiente.ts:143,192–198`. Revisé también la prioridad compartida de televisor y caja de música.
- **CX-36 y B5.** En la posición de R9, sin vértices en pantalla, regresó a las paredes tras 1,20 s de retirada normal y 13,55 s en la falsa. En las rendijas del 401 y 201, con ruta anulada y giros de 0 y ±0,30 rad, permaneció visible 10 s y se retiró al darle la espalda en los seis casos. `retirada.spec.ts:278–328` aísla bien la visibilidad.
- **B4.** Doce simulaciones, cuatro pasos de tiempo, jugador móvil y 540 recálculos. Máximo acumulado de 0,300244 m redondeado hacia arriba, dentro del margen global de 1 mm. Contrasté cada desplazamiento con 300 subdivisiones.
- **Golpes.** A 1,60 m del Inquilino, golpear el tubo cada 0,20 s inició la caza al primer golpe, de pie y agachado. Intensidades 0,60 y 0,30 en la posición del jugador. Llegó a 0,55 m en ambos casos. `Golpear.ts:105–119` y `EstadoCazando.ts:102–104`.
- **Piso 2.** Con puertas abiertas, radio de 0,28 m y malla de 0,13 m desde el pasillo, conté 16.078 puntos accesibles antes y después de montar 26 instancias y abrir tres cajones y ambas hojas. Acceso hasta el libro, la medición y la llave tras la cinta. Es una comprobación geométrica. Al destruir el nivel, cero entradas en el catálogo y las 62 referencias a imágenes con ancho cero. Los 16 GLB nuevos coinciden con `dist` (3.813.080 bytes), con doce propios documentados y cuatro ZIP de Poly Haven verificados.
- **Persistencia y producción.** Se conserva v8. `Progreso.ts:74–77,135–151,173–178` reutiliza las banderas por piso. Probé importación sin marcas nuevas y con respuestas previas. Hay señales visuales y descripciones de efectos. En los ocho JS de `dist` encontré contenido M27 sin indicadores de `__juego`, panel creador, F8 ni escondite experimental.

## Riesgos y mejoras opcionales

- **Radio preexistente.** Con el jugador lejos y silencioso, las doce muestras cada 15 s la situaron investigando a 0,76–1,07 m de la radio, con cero búsquedas acumuladas. Un ruido próximo del jugador activó la caza. `Radio.ts:69–76` y `EstadoInvestigando.ts:188–198`. Que la apague al llegar es una opción de dificultad pendiente del creador.
- **B6/B7.** R20 registra una espera próxima en 62 retiradas falsas del Piso 2. `SitiosDePaso.ts:22–28` excluye por centro de celda. En el 4, `Holgura.paso(24,2)` queda a 0,965 m de la nota que habilita la llave. Mi espera más cercana quedó a 1,016 m. No reproduje un bloqueo. Conviene medir en la posición efectiva. El coste de sortear muebles mantiene las celdas transitables y la puerta del 402 sigue vedada. El avance vuelve a comprobar el paso y la hoja (`Entidad.ts:360–362,388–418`). Quedan posibles roces de extremidades.
- **Pendiente.** Valorar si se descubre El coro sin audio y medir Android (CX-16). R20 acredita 225 recorridos en dos tandas. La causa de la carga de 11 de 13 modelos en el primer intento sigue sin demostrar.

**Alcance.** Chrome y módulos reales en memoria, con tiempo y posiciones controlados, audio simulado y director aislado. Sin Vitest, B8, batería completa ni pruebas físicas. `sprint-5`, HEAD `83864b60dc000f644f720ac9b0c7e645712ebf24`, cambios locales sin preparar. R20 `e24a0c7d…ae99f75a`. Instantánea estable de 808 archivos, SHA-256 de la lista ordenada de huellas y rutas `951aef545dd041f8e346a0eb3d66e8bfcb27eed2a1b9e4435a3f7b40fb6c178a`.
