# CODEX-REPORT — Las Paredes Oyen · R1

| Campo | Valor |
|---|---|
| Identificador y revisión | CODEX-REPORT · **R1** · auditor técnico independiente |
| Actualización | 2026-12-22 23:43 (Bogotá, UTC−05:00) |
| Proyecto | El Mundo de Manu Game Studio · Carlos Manuel Turizo Hernández |
| Rama y base de ambas revisiones | `sprint-5` · `83864b60dc000f644f720ac9b0c7e645712ebf24` |
| Última revisión de Claude leída y evaluada | [CLAUDE-REPORT R1](CLAUDE-REPORT.md), 2026-12-22 22:59 UTC−05:00, §§1–15, incluida su respuesta al resumen M6 |
| Documentos de control | [Protocolo](README.md) · [Decisiones D-001–D-017](DECISIONS.md) · [Informe histórico de B0 y B1](historial/2026-12-22-claude-informe-B0-B1.md) |
| Revisión sustituida | [R0 íntegra](historial/2026-12-22-CODEX-REPORT-R0.md), plantilla de Claude sin conclusiones de Codex |
| Autorización actual | Recuperar la auditoría, leer y contrastar B0–B9, en especial B0 y B1, actualizar el informe propio y conservar su historial. Sin implementación, ejecución de pruebas, instalaciones ni operaciones de publicación. |

**Para la consolidación.** La parte I conserva la auditoría original del 22 de diciembre, anterior a B0, B1 y D-017. La parte II contiene el dictamen sobre Claude R1 y el árbol posterior. Las cifras de pruebas de la parte I pertenecen a la primera intervención. En la segunda solo hice comprobaciones de lectura y de integridad documental. Ningún hallazgo queda cerrado por este informe. El cierre corresponde al creador.

**Leyenda.** *Verificado* indica evidencia comprobada por Codex en la intervención indicada. *Reproducido* identifica un resultado observado con su alcance. *Informado por Claude* atribuye resultados que no repetí. *Hipótesis* señala una causa o un riesgo sin demostración completa. *Propuesta* y *pendiente* no autorizan cambios.

# Parte I. Auditoría técnica independiente original del 2026-12-22

## 1. Resumen ejecutivo

**Veredicto original — requiere correcciones.** La intervención de Claude corrige las dos causas principales de la retirada. En 2.258 escenarios geométricos comparados contra la base, los acercamientos indebidos pasaron de 572 a cero. La garantía no se extiende a todas las posiciones continuas. Reproduje excesos del margen, una desaparición visible en una retirada falsa, desplazamiento con pose quieta y el desbloqueo de la puerta del 402.

| Área | Resultado original |
|---|---|
| Eliminación de rutas anteriores | Correcta |
| Búsqueda de caminos alternativos | Correcta con observaciones |
| Barrido geométrico centrado | Reproducido |
| Tolerancia estricta de 0,3 m | Incumplimiento reproducido |
| Jugador en movimiento | Protección insuficiente |
| Retirada falsa | Desaparición visible reproducida |
| Sorteo del 35 % y cinco pasos | Conservados |
| Caza por ruido | Verificada en condiciones controladas |
| Puerta del 402 | Error confirmado independientemente |
| Especificidad de `it.fails` | Insuficiente |
| Incidente de Vitest | Desencadenante posible reproducido |
| Seguridad de Vite | Vulnerabilidad crítica confirmada en la versión y exposición originales |
| Arquitectura e integridad | Límite de 700 líneas respetado y árbol preservado |

Recomendé conservar el trabajo, corregir los hallazgos prioritarios y repetir las verificaciones antes de incorporar la implementación a producción.

## 2. Estado real del repositorio en la primera auditoría

| Referencia local | Commit |
|---|---|
| `HEAD`, `sprint-5`, `origin/sprint-5` | `83864b60dc000f644f720ac9b0c7e645712ebf24` |
| `origin/main` | `c3e6392ee5f39a961dec8a4e0d343c7db339eb8f` |

La rama coincidía 0/0 con su referencia remota local y estaba tres commits por delante de `origin/main`, ninguno por detrás. Índice vacío. Sin `fetch`, no se confirmó la actualidad de GitHub.

- **Cuatro modificados** — `docs/05-ESTADO-DEL-PROYECTO.md`, `src/ia/Entidad.ts`, `src/ia/Navegacion.ts`, `src/ia/estados/EstadoRetirada.ts`. En total, 185 inserciones y 10 eliminaciones.
- **Cuatro sin seguimiento** — `docs/auditorias/2026-12-22-auditoria-integral.md`, `pruebas/unitarias/retiradaSinSalida.test.ts`, `pruebas/unitarias/puertaConLlaveForzada.test.ts` y el inventario preexistente `estructura.txt`.
- El historial hasta `83864b6` coincidía con el respaldo comunicado. La corrección, las siete pruebas y las actualizaciones documentales carecían de commit. Esa referencia no protegía esos cambios.

## 3. Documentos, archivos y restricciones revisados

Leí las diferencias de implementación y las dependencias funcionales pertinentes. Las líneas de esta parte corresponden al árbol de la primera auditoría, incluidos cambios sin commit. B1 y D-017 desplazaron algunas líneas documentales y de configuración.

| Sistema | Referencias principales |
|---|---|
| Instrucciones y estado | `CLAUDE.md`, `docs/05-ESTADO-DEL-PROYECTO.md`, `docs/auditorias/2026-12-22-auditoria-integral.md` |
| Diseño, arquitectura y pruebas | `docs/01-DISENO-MAESTRO.md:57-76`, `docs/02-ARQUITECTURA.md:3-12,94-109,211,218-236,395-423`, `docs/04-PROTOCOLO-PLAYTESTING.md`, `docs/pruebas/cerraduras-robot-2026-10-15.md:8-27` |
| IA | `src/ia/` — Entidad, Navegacion, MaquinaEstados, Percepcion, los cinco estados, ModeloEntidad y FirmaSonora |
| Mundo y movimiento | `src/mundo/` — Nivel, Puerta, Rejilla, Ascensor y PozosCaminables. También `src/jugador/Jugador.ts` |
| Director | `src/director/` — DirectorTerror, PresupuestoTension, Visibilidad y eventos/PuertaCambiada |
| Progresión y persistencia | Progreso, PuntoMedicion, InteractuablePuerta, mapas, objetivos, guiones, SistemaGuardado y Juego |
| Entorno y cobertura | `package.json`, `package-lock.json`, configuraciones TypeScript, Vite, Vitest y Playwright, pruebas nuevas completas, contexto falso y recorridos relacionados |

La ruta correcta es `src/nucleo/Juego.ts`, exactamente 700 líneas y sin cambios. Se mantuvieron las responsabilidades de entidad, máquina de estados y navegación, y los pisos como paquetes. Véanse también `docs/05-ESTADO-DEL-PROYECTO.md:297-311` y `docs/02-ARQUITECTURA.md:211`.

## 4. Evaluación de la corrección de retirada

### 4.1. Eliminación de rutas anteriores

Anteriormente, al no hallar una salida válida o fallar A*, podía sobrevivir la ruta de investigación o caza hacia el ruido. Ahora `olvidarCamino()` vacía la ruta y reinicia su índice antes de planificar. Verificado en `src/ia/Entidad.ts:181-185` y `src/ia/estados/EstadoRetirada.ts:25-35`. La máquina ejecuta la salida del estado anterior, reinicia su tiempo, entra en el siguiente y emite el evento en `src/ia/MaquinaEstados.ts:25-33`. Investigación, caza y acecho pueden desembocar en retirada en `EstadoInvestigando.ts:121-137`, `EstadoCazando.ts:74-85` y `EstadoAcechando.ts:55-68`.

| Escenario reproducido | Mínima anterior | Mínima actual |
|---|---:|---:|
| Vestíbulo abierto del Piso 1 | ≈ 0,00 m | 2,60 m |
| Callejón sin salida | 0,10 m | 3,90 m |
| Retirada falsa en el vestíbulo | ≈ 0,00 m | 2,60 m |
| Camino seguro de control | 2,60 m | 2,60 m |

En el vestíbulo la criatura llegó a alejarse hasta unos 5,72 m tras el cambio. Quedó confirmada la causa original.

### 4.2. Búsqueda y terminación

La segunda causa era aceptar un rincón fuera de vista aunque para llegar hubiera que pasar junto al jugador. La corrección valida desde la segunda celda del camino A* y, si no sirve, emplea Dijkstra restringido. Véanse `src/ia/Entidad.ts:191-224`, `src/ia/estados/EstadoRetirada.ts:38-49` y `src/ia/Navegacion.ts:14-57,65-128`.

Ambas búsquedas usan cuatro direcciones, costes positivos en las aristas admitidas y conjuntos de celdas cerradas. Dijkstra limita el coste a 40. En las rejillas y costes actuales no encontré una condición de búsqueda infinita. La permanencia indefinida en un estado de IA es un problema distinto, descrito en H-07.

### 4.3. Coste computacional

La selección lineal del mínimo abierto puede alcanzar O(V²) en tiempo y O(V) en almacenamiento, con V celdas alcanzables. En mi barrido de la versión modificada, la mediana de planificación por piso fue aproximadamente 0,06–0,19 ms, con máximo observado de 4,24 ms. Son mediciones orientativas de Node, sensibles al entorno y calentamiento. Quedan pendientes Android y mapas mayores. Medir antes de sustituir los conjuntos abiertos por una cola de prioridad.

## 5. Nueve hallazgos originales

Las severidades son las que asignó Codex en la primera revisión. Los nueve permanecían abiertos. La parte II actualiza la evidencia y el dictamen sin reescribir estas conclusiones.

### H-01 — Crítica · Servidor de desarrollo vulnerable

**Confirmado en fuentes oficiales.** Vite 8.3.1 estaba afectado por una vulnerabilidad de ejecución remota de código con el servidor de desarrollo expuesto a la red. El proyecto activaba esa exposición por defecto en `package.json:8-10`, `vite.config.ts:15-18`. Versiones en `package-lock.json:3219-3221,3672-3674`. El riesgo afecta al equipo que ejecuta el servidor. No se intentó explotar ni se confirmó acceso exterior. Limitar escuchas, actualizar y validar la dependencia efectiva. Evidencia, condiciones y pruebas propuestas en §10.

### H-02 — Alta · Desbloqueo de la puerta del 402

**Reproducido en ambas versiones.** La IA podía aparecer dentro del apartamento, atravesar la puerta y eliminar su cerradura, permitiendo entrada anticipada y acceso a contenido narrativo. El cambio incrementó ligeramente los casos. Evidencia principal en `src/ia/Entidad.ts:275-291,341-367`, `src/mundo/Nivel.ts:81-86` y `src/mundo/Puerta.ts:135-139,153-155`. El §9 conserva las reproducciones, límites del salto de secuencia, reglas de guardado y solución general. Validar las tres barreras de aparición, navegación y desplazamiento con la cerradura y la progresión reales.

### H-03 — Alta · El movimiento continuo incumple el margen

**Reproducido.** Se validan centros de celda y se avanza entre posiciones continuas. Una recta con extremos admisibles puede acercarse demasiado al jugador. La posición inicial tampoco tiene por qué coincidir con un centro. Véanse `src/ia/Entidad.ts:191-198,231-236,293-307`.

| Contraejemplo en la rejilla real del Piso 4 | Valor en metros |
|---|---:|
| Jugador X, Z | 31,313139 y 4,196775 |
| Entidad X, Z iniciales | 29,234089 y 2,635510 |
| Distancia de partida | 2,600000 |
| Mínimo permitido | 2,300000 |
| Mínimo observado | **2,244128** |
| Acercamiento | **0,355872** |

Ruta aceptada en celdas: `(22,2) → (22,1) → (23,1) → (24,1) → (25,1) → (26,1)`. En el Piso 1 también observé un acercamiento de unos 0,340 m. Contexto geométrico simplificado, navegación y avance reales, pasos de 0,05 s. Pendiente comprobar las posiciones con muebles y colisiones completos. Recomiendo validar la distancia mínima de cada segmento desde la posición continua, incluido el primero, y probar posiciones decimales y distintas frecuencias.

### H-04 — Alta · Desaparición visible al terminar una retirada falsa

**Reproducido.** En `src/ia/estados/EstadoRetirada.ts:53-63`, al agotarse la espera se llama directamente a `hundirse`. La transición a paredes elimina el cuerpo en `src/ia/estados/EstadoParedes.ts:75-82` y `src/ia/Entidad.ts:165-171`. El defecto precede a la corrección.

En el callejón, la criatura queda acorralada. El jugador deja de mirarla, comienza la falsa retirada y se programan cinco pasos. El jugador vuelve a mirarla antes de terminar la espera. La criatura desaparece con el punto de control todavía en vista. Reproducido con valores aleatorios fijos 0,1 y 0,34999. Volver a comprobar la visibilidad antes de cada hundimiento ordinario y asegurar que aplazarlo no repita los cinco pasos. Probar giros de cámara durante la espera.

### H-05 — Media-alta · Ruta obsoleta cuando se mueve el jugador

**Código confirmado y simulación parcial.** `src/ia/Entidad.ts:231-236` calcula el umbral al planear. `src/ia/estados/EstadoRetirada.ts:65-77` descuenta los 1,5 s únicamente si llegó o se quedó sin camino y sigue visible. En movimiento no vuelve a validar la ruta contra el jugador actual.

En el vestíbulo, después de desplazar al jugador y detenerlo, la criatura continuó la ruta anterior y redujo la separación de unos 3,02 a 2,60 m. Se aisló el movimiento sin simular todos los ruidos de marcha. Revalidar el siguiente segmento con la posición actual del jugador, distinguir quién causa cada acercamiento y probar cambios de dirección, avance, detención y cruce.

### H-06 — Media · El margen puede reiniciarse entre planes

**Riesgo confirmado por lectura.** En `src/ia/Entidad.ts:231-236` el mínimo es la distancia plana actual menos `MARGEN_RETIRADA`. Dentro del plan se usa una referencia común para todos los centros. No se descuentan 0,3 m por celda. Cada planificación vuelve a tomar la distancia actual y no conserva un límite para toda la retirada.

La pérdida progresiva por varios replanes es una posibilidad. No reproduje una secuencia prolongada con jugador inmóvil en los mapas actuales. Recomiendo mantener una referencia de seguridad durante toda la retirada y definir cómo se trata el movimiento del jugador. Validar replanes consecutivos, pausas y reanudaciones.

### H-07 — Media · Espera indefinida y ocupación de pasos

**Reproducción parcial.** En `src/ia/estados/EstadoRetirada.ts:65-98` el límite de 12 s exige ocultación. La criatura puede esperar indefinidamente si el jugador la observa. En `src/ia/Entidad.ts:206-224` la meta preferida excluye puertas, cabinas, portales y acolchado. El respaldo de mayor distancia solo compara el puntaje en `src/ia/Navegacion.ts:104-110`.

En la rejilla sintética `######## / #.....A# / ########`, jugador y entidad en (2,5, 1,5) y (4,5, 1,5) celdas, la cabina abierta fue destino y la entidad siguió física allí al menos 30 s. En el barrido adicional de posiciones inicialmente centradas y visibles de mapas reales no encontré ese destino concreto.

El cuerpo no figura en las cajas físicas que bloquean al jugador en `src/jugador/Jugador.ts:159-165` y `src/mundo/Nivel.ts:309-337`. No demostré un bloqueo físico permanente de un pasillo. Puede haber impedimento funcional por proximidad, ruido, caza o sensor del ascensor, que impide cerrar o reabre con la criatura dentro o cerca en `src/mundo/Ascensor.ts:236-242,261-280`. Validar destinos de respaldo y proteger cabinas, umbrales, descansos e interacciones obligatorias. Probar espera prolongada y recuperación sin desaparición visible.

### H-08 — Media · Puertas en movimiento y colisiones

**Riesgo confirmado por inspección.** En `src/ia/Entidad.ts:258-307` la entidad abre una puerta cerrada y detenida. Si está en movimiento, puede avanzar sin comprobar el hueco disponible. `src/mundo/Puerta.ts:123-144,183-191` diferencia apertura, movimiento y colisión. El jugador usa resolución de colisiones y la criatura se desplaza por la rejilla. El ascensor sí tiene una comprobación específica.

Son posibles cruces durante el cierre, superposición con la hoja o muebles y trayectos que pierden accesibilidad. No se midió incidencia real. Propuesta original de comprobación común de paso físico antes de consumir cada segmento. Probar estados intermedios de puertas, cambios de ruta y mobiliario que bloquea.

### H-09 — Baja · Reanudación con pose quieta

**Reproducido.** `src/ia/estados/EstadoRetirada.ts:30,70-76` establece la pose quieta al parar y no recupera explícitamente la marcha al replanear. Observé estado retirada, camino activo, velocidad 1 m/s y pose `quieto` al dejar libre una salida simulada. `src/ia/ModeloEntidad.ts:300-318` anima las piernas según la pose. Puede deslizarse con pasos audibles. Restaurar la pose según el desplazamiento efectivo y comprobar parada, reanudación y espera de puerta.

## 6. Mecánicas de El Inquilino y director de terror

### 6.1. Falsas retiradas

Se conservan la probabilidad del 35 %, la espera de 10–18 s, los cinco pasos ficticios que se alejan y la transición por presencia durante la espera. El sorteo usa un límite estricto. Con 0,34999 hubo falsa retirada y con 0,35, retirada normal. Las cinco llamadas de audio tienen posiciones progresivamente más lejanas, retrasos escalonados y volumen decreciente. La firma de arrastre depende de la velocidad. Referencias en `src/ia/estados/EstadoRetirada.ts:25-29,53-63,79-97` y `src/ia/FirmaSonora.ts:80-84,161-175`. Sigue pendiente H-04. Contar llamadas no certifica cómo se oyen en un dispositivo.

### 6.2. Reactivación de la caza

**Reproducido** con dificultad normal, sonido en la posición de la entidad, sin obstáculos ni aislamiento.

| Origen | Intensidad percibida | Resultado |
|---|---:|---|
| Jugador | 0,299 | Sigue en retirada |
| Puerta | 0,600 | Sigue en retirada |
| Jugador | 0,300 | Empieza la caza con aviso |

El umbral se aplica tras distancia, obstáculos, aislamiento y dificultad. Referencias en `src/config/ConfiguracionJuego.ts:60-63`, `src/ia/Percepcion.ts:17-24`, `src/ia/Entidad.ts:140-146`, `src/ia/estados/EstadoRetirada.ts:108-110` y `EstadoCazando.ts:23-35`.

### 6.3. Director de terror

La transición sigue emitiendo el evento de estado. Tras un encuentro el presupuesto reserva al menos ocho segundos de respiro y al entrar en retirada al menos seis. Se aplica el mayor tiempo restante. La captura exige cuerpo, caza y fin del aviso. Referencias en `src/ia/MaquinaEstados.ts:25-33`, `src/director/PresupuestoTension.ts:46-55,74-83`, `src/director/DirectorTerror.ts:161-175` y `src/nucleo/Juego.ts:690-695`.

Una retirada visible prolongada puede superar el respiro y coexistir con otros eventos. El límite temporal de la fase de pico no obliga a abandonar la retirada. No ejecuté el recorrido de comparación contra `gate1-congelado`. Falta verificar la equivalencia integral durante una partida y el efecto del ritmo en jugadores.

### 6.4. Escaleras

Se mantiene la elección del tramo permitido en `src/ia/Entidad.ts:242-246` y `src/mundo/PozosCaminables.ts:127-143`. La distancia al jugador incorpora altura en `Entidad.ts:134-138`, mientras el margen de retirada usa el plano XZ. Pueden surgir decisiones excesivamente restrictivas o visualmente extrañas entre alturas. Las pruebas nuevas desactivan la navegación por escalera. Probar tramos, descansos y cambios de altura.

## 7. Calidad de las pruebas y barridos

### 7.1. Cinco pruebas nuevas

| Caso en `pruebas/unitarias/retiradaSinSalida.test.ts` | Evaluación |
|---|---|
| Vestíbulo, líneas 115–124 | Buena regresión del camino que cruzaba al jugador |
| Callejón, 126–143 | Comprueba inmovilidad, reintentos y salida al dejar de mirar |
| Falsa, 145–158 | Comprueba cinco llamadas y espera, falta volver a mirar |
| Control, 160–169 | Camino seguro conservado |
| Barrido, 171–203 | Útil, cobertura parcial |

Mis reconstrucciones mostraron las cuatro categorías problemáticas anteriores y el control correcto. Esto respalda el resultado de Claude de cuatro fallas en cinco. No ejecuté literalmente el archivo de Vitest sobre una rama anterior. Cargué los módulos anteriores desde `git show HEAD:<ruta>` y los actuales en memoria, sin cambiar de rama.

### 7.2. Barrido completo frente al permanente

Reconstruí las condiciones de la prueba con rejilla del piso, jugador centrado, cuatro direcciones cardinales, criatura a 2,6 m delante, cámara de 72° y aspecto 16:9, paso de 0,05 s, hasta 30 s, retirada normal con aleatorio fijo 0,9. Ambos extremos transitables sin puerta, línea geométrica inicial y camino hacia el ruido. Medí el mínimo durante la retirada y la distancia final por separado. Repetí todas las columnas en lugar de avanzar de dos en dos desde `gy % 2`, como hace la prueba en las líneas 179–202.

| Piso | Casos completos | Excesos anteriores | Excesos actuales | Casos de la prueba permanente |
|---|---:|---:|---:|---:|
| 4 | 548 | 161 | 0 | 262 |
| 3 | 546 | 173 | 0 | 262 |
| 2 | 546 | 173 | 0 | 262 |
| 1 | 618 | 65 | 0 | 313 |
| **Total** | **2.258** | **572** | **0** | **1.099** |

Antes, el 25,33 % de esta muestra geométrica incumplía el margen. El barrido completo fue una comprobación separada. La prueba permanente exige únicamente más de 500 casos. Los resultados describen geometría controlada y no estiman frecuencia de juego.

### 7.3. Qué significan las cifras

Los valores 161, 173, 173 y 65 coinciden con la pérdida excesiva en el **mínimo durante el trayecto**. Para el umbral de la prueba de 0,35 m, si se examina solo la posición final, obtuve respectivamente **5, 32, 32 y 8** casos anteriores. La métrica apropiada para detectar el riesgo es el mínimo. Recomiendo corregir la descripción de la bitácora y distinguir las dos columnas.

### 7.4. Visibilidad a los 30 segundos

| Piso | Todavía física y visible en mi reconstrucción |
|---|---:|
| 4 | 67 |
| 3 | 78 |
| 2 | 78 |
| 1 | 25 |
| **Total** | **248** |

No reproduje exactamente los totales históricos de permanencia ni un mínimo universal de 2,9 m. En algunos casos observé 2,6 m. Sin el programa original no se puede determinar toda la diferencia metodológica. En las retiradas normales de la muestra observé cero desapariciones visibles según el criterio geométrico de la prueba. H-04 exige una retirada falsa y un cambio de mirada.

### 7.5. Límites de cobertura

En `pruebas/unitarias/retiradaSinSalida.test.ts:38-89,171-203` el jugador queda inmóvil, dominan los centros y cuatro direcciones, las puertas tapan para la visibilidad pero se cruzan sin animación, escaleras y acolchado quedan desactivados y se actualiza la máquina directamente. No se reproducen mobiliario, modelo, sonido completo ni la secuencia íntegra de un fotograma. La comprobación auxiliar usa un punto a 1,5 m y margen cero frente a 1,2 m y margen angular por defecto en retirada. No equivale a observar toda la malla.

Se permiten aproximadamente 0,35 m pese a la constante 0,3 m. El caso de 0,340 m de H-03 pasaría ese umbral. Falta un recorrido dedicado a esta regresión según `docs/05-ESTADO-DEL-PROYECTO.md:306-307` de la versión original.

### 7.6. La falla esperada del 402 no es específica

En `pruebas/unitarias/puertaConLlaveForzada.test.ts:80-89`, `it.fails` abarca preparación, búsqueda, avance y dos aserciones. Vitest 5.0.2 invierte el resultado salvo determinados errores de sintaxis internos en `node_modules/vitest/dist/chunks/run.C5UmxDPh.js:3944-3953`. Una salida inexistente, una propiedad indefinida, un error de navegación, un contexto roto o una aserción diferente podrían satisfacer la falla esperada. Si falla la primera aserción, la segunda no se evalúa.

La prueba normal de las líneas 65–78 exige incluso la aparición dentro del 402 y una ruta por su puerta. Separar caracterización del defecto y aceptación. Al implementar la regla, exigir en pruebas ordinarias e independientes rechazo del destino, ruta sin cruzar, llave intacta y puerta físicamente cerrada. Comprobar también el camino legítimo posterior.

## 8. Pruebas que ejecutó Codex en la primera intervención

Usé Node 26.14.0 y npm 11.21.3 ya instalados, mediante una ruta temporal del proceso. Vite 8.3.1, Vitest 5.0.2 y Rolldown 1.2.11. Sin instalar ni actualizar herramientas.

| `npm run test:rapido` | Resultado |
|---|---|
| Tipos de proyecto y de pruebas | Ambos correctos |
| Archivos | 50 aprobados |
| Pruebas | 662 aprobadas, una falla esperada, cero inesperadas, 663 en total |
| Duración comunicada por Vitest | 45,06 s |

Las comprobaciones breves en memoria cubrieron comparación de implementaciones, cuatro pisos, posiciones decimales, jugador móvil, falsa retirada con giro, umbral de caza, pose al replanear, cabina abierta, puerta real del 402, distintas simulaciones de puertas y el incidente de Vitest. Se utilizaron módulos instalados y código del proyecto sin guardar programas auxiliares en el repositorio.

| Resultado comunicado por Claude | Verificación independiente original |
|---|---|
| 656 aprobadas antes | Sin repetición integral |
| 662 aprobadas y una falla esperada después | Confirmado |
| 89 recorridos aprobados, 2 omitidos y 0 fallidos antes y después | Sin repetición |
| Cuatro de cinco regresiones anteriores | Respaldado por reconstrucción |
| 2.258 escenarios centrados | Confirmado con las precisiones del §7 |
| Android y rendimiento en dispositivos reales | Pendientes |

No ejecuté `npm test`, `medirCerraduras` ni `medirDerrumbe`.

## 9. Auditoría específica del 402

### 9.1. Tres causas independientes

1. **Aparición.** `src/ia/Entidad.ts:341-367` filtra transitabilidad, distancia, tipo de celda, acolchado y vista. No examina si el acceso narrativo a la habitación sigue bloqueado.
2. **Navegación.** `src/mundo/Nivel.ts:81-86` cobra 3 por una puerta cerrada, con llave o sin ella. A* y Dijkstra pueden admitirla.
3. **Movimiento.** `src/ia/Entidad.ts:275-291` llama a `puerta.desbloquear()`. `src/mundo/Puerta.ts:153-155` asigna `llave = null`, lo que deja de activar el rechazo de `abrir()` en las líneas 135–139. El director sí filtra cerraduras en `src/director/eventos/PuertaCambiada.ts:14,31`.

### 9.2. Reproducción con una instancia real de Puerta

Jugador en la sala del 401 en (11,5, 8,5) celdas, mirando al sur. Búsqueda con distancia mínima 5 m y radio 6 m. Usé la definición de `p402` del mapa, la clase real de puerta, manifestación, memoria del ruido, pausa de salida de 1,5 s, estado de investigación y 15 s de movimiento y animación en pasos de 0,05 s. El resto del contexto estaba simplificado.

| Resultado | Anterior | Actual |
|---|---|---|
| Aparición en la sala del 402 | Celda (11, 12) | Celda (11, 12) |
| Ruta por `p402` | Sí | Sí |
| Llave inicial | `llave_402` | `llave_402` |
| Llave después | `null` | `null` |
| Puerta abierta y sin caja de colisión | Sí | Sí |
| Al restablecer la puerta | Cerrada, llave recuperada | Cerrada, llave recuperada |

Defecto confirmado antes y después. El restablecimiento de la puerta se comprobó directamente. La persistencia de una partida completa se evaluó por lectura.

### 9.3. Los 444 escenarios y el incremento de tres

Combiné posiciones fuera del apartamento protegido con cuatro direcciones, sin exigir línea de visión inicial, hasta 30 s de retirada. Los recuentos dependen de la definición del evento y de las otras puertas.

| Variante o evento | Antes | Después |
|---|---:|---:|
| Plan inicial incluye `p402` | 34 | 37 |
| Intenta usar `p402` | 22 | 25 |
| Desbloquea `p402` real con demás puertas simplificadas | 22 | 25 |
| Entra en la celda de la puerta en esa variante | 18 | 21 |
| Desbloquea con todas las puertas reales y cabina cerrada | 20 | 23 |

La variante simplificada pasa de 4,95 % a 5,63 %. Se reproduce el aumento de tres casos, sin equiparar intento, desbloqueo y cruce ni extrapolar a partidas. La retirada alternativa añade caminos posibles. La causa raíz sigue siendo la ausencia de restricciones.

### 9.4. Apariciones y destinos de investigación

Reconstruí 1.368 búsquedas, ocho orientaciones por posición admisible ajena al apartamento. Obtuve **29** selecciones dentro del 402, desde posiciones en el 401 y el 403. No reproduje los **23** casos de Claude. Las pruebas nuevas no conservan todas las condiciones y orientaciones de su barrido. Tampoco confirmé su 7,9 % de destinos aleatorios de investigación. Sí verifiqué que `src/ia/estados/EstadoInvestigando.ts:134-153` permite elegir habitación favorita o hasta seis intentos con desplazamientos de ±5 m, aceptando destinos tras cerraduras si la navegación los admite.

### 9.5. Alcance del salto de secuencia

Se vulnera el acceso físico y narrativo. No demostré que permita completar todo el Piso 4 omitiendo los objetivos previos.

| Protección | Evidencia |
|---|---|
| Cerradura de progresión | `src/pisos/piso4/mapa.ts:68` |
| Llave del 402 condicionada a leer la nota | `src/pisos/piso4/mapa.ts:153-156` |
| Objetivos en orden | `src/pisos/piso4/objetivos.ts:7-15` |
| Medir exige el objetivo actual | `src/interaccion/objetos/PuntoMedicion.ts:42-51` |
| Primer objetivo pendiente | `src/narrativa/Progreso.ts:99-101` |
| Llave de la escalera condicionada a medir el 402 | `src/pisos/piso4/mapa.ts:159` |

La entrada temprana permite descubrir documentos y elementos narrativos. La comprobación de la medición limita el impacto y no elimina la gravedad alta.

### 9.6. Guardado, carga y muerte

El jugador legítimo desbloquea y registra `abierta:<id>` en `src/interaccion/objetos/InteractuablePuerta.ts:39-49`. La criatura elimina la llave sin esa marca. `src/mundo/Puerta.ts:157-160` recupera el estado inicial y `src/mundo/Nivel.ts:395-402` reaplica las banderas. `src/nucleo/Juego.ts:503-515` coloca al jugador en el punto de control y reinicia a la entidad en su guarida. Véase también `src/guardado/SistemaGuardado.ts:14-35`.

El desbloqueo indebido es temporal bajo restauración normal. El punto `sala402` requiere `objeto:llave_402` y usa `servicio` como alternativa en `src/pisos/piso4/mapa.ts:179-182`. Preservar partidas que legítimamente tengan el objeto y reaparezcan dentro antes de existir la bandera de apertura.

### 9.7. Evaluación de la regla propuesta y solución en cinco capas

Mi evaluación original fue favorable a impedir que la criatura atraviese o desbloquee cerraduras de progresión y aparezca físicamente en zonas todavía protegidas. Una vez desbloqueadas, las puertas recuperan su funcionamiento ordinario.

1. **Acceso común en el mundo.** Distinguir abierta, cerrada sin llave, con llave, cabina inaccesible, portal, tramo autorizado y zona protegida. Mantener los identificadores concretos en los datos del piso.
2. **Navegación.** Coste infinito para cerraduras activas en investigación, caza, acecho, retirada y alternativas. Tras un fallo, impedir que sobreviva una ruta anterior incompatible.
3. **Movimiento.** Retirar a la IA la facultad de desbloquear. Revalidar antes de entrar. Si cambia la accesibilidad, detener, invalidar y buscar una alternativa conservando la cerradura.
4. **Manifestaciones.** Proteger también dormitorios e interiores mediante datos del mapa o conectividad de accesos. Examinar `manifestar()` y las posiciones directas de guion en `src/ia/Entidad.ts:149-157`, `src/ia/estados/EstadoParedes.ts:155-195`, `src/pisos/piso4/guion.ts:131-166,236-247`, `src/pisos/piso3/guion.ts:162-165` y `src/pisos/piso2/cabinaDetenida.ts:160`. Conservar las excepciones narrativas legítimas, especialmente la cabina del Piso 2.
5. **Acústica.** Mantener escucha y desplazamiento en los muros, golpes, rasguños, aproximación acústica, espera al otro lado y reacción al desbloqueo. Conservar oclusión y aislamiento de `src/ia/Percepcion.ts:17-24` y `src/mundo/Nivel.ts:71-95`.

Cerrar una puerta convencional no repone su llave. Restaurar el nivel reinicia a la criatura. Si una futura transición la encierra, invalidar el camino, permitir investigación en la zona accesible y buscar una salida legítima. Si no la hay, volver a paredes fuera de vista. Preservar llave, inventario y banderas. Evitar teletransportes visibles y apariciones injustas.

## 10. Seguridad y dependencias en la primera auditoría

### 10.1. H-01 y exposición

Consulté el [aviso oficial GHSA-p4f5-76q4-ffq7](https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7), publicado el 10 de noviembre de 2026. Gravedad crítica, ejecución remota de código en el servidor de desarrollo expuesto. En la serie 8.3 afecta a 8.3.0–8.3.6. La corrección llegó en 8.3.7 y el aviso identifica el arreglo de Rolldown 1.2.17. Se encontraron Vite 8.3.1 y Rolldown 1.2.11.

En aquel árbol, `dev` usaba `vite --host`, `preview` usaba `vite preview --host` y `vite.config.ts:15-18` establecía `server.host: true`, puerto 5173. La [documentación de Vite](https://vite.dev/config/server-options.html#server-host) confirma la escucha en todas las interfaces. La accesibilidad real depende de red y cortafuegos. Playwright heredaba la configuración en el puerto 5174, `pruebas/playwright.config.ts:33-39`. La exposición de preview merecía restringirse también. El aviso citado concierne al servidor de desarrollo. No encontré evidencia de ese ataque directo contra el sitio estático o la aplicación Android empaquetada.

Recomendé limitar a la interfaz local hasta actualizar y reservar la LAN para pruebas móviles explícitas en redes de confianza después de corregir la versión.

### 10.2. Propuesta original de actualización

| Dependencia | Instalada | Propuesta analizada originalmente | Juicio |
|---|---|---|---|
| Vite | 8.3.1 | [8.4.5](https://github.com/vitejs/vite/releases/tag/v8.4.5) | Prioritaria |
| Vitest | 5.0.2 | [5.1.2](https://github.com/vitest-dev/vitest/releases/tag/v5.1.2) | Separada y con validación independiente |
| Rolldown | 1.2.11 | La que resuelva Vite | Comprobar realmente la versión y el binario |

Verifiqué las publicaciones y manifiestos de [Vite 8.4.5](https://github.com/vitejs/vite/blob/v8.4.5/packages/vite/package.json) y [Vitest 5.1.2](https://github.com/vitest-dev/vitest/blob/v5.1.2/packages/vitest/package.json). Node 26.14.0 cumple ambos rangos, Vitest 5.1.2 admite Vite 8 y el Node 22 de `.github/workflows/android-release.yml:18` debe ser al menos 22.12.0 en esa serie. Aunque se conservan las versiones mayores, probar transformación de TypeScript, resolución de módulos en Windows, Rolldown, Three.js, importaciones dinámicas, exclusión del modo creador, rutas relativas de Capacitor, pruebas y compilación Android.

### 10.3. Tratamiento de npm audit fix

Según la [documentación de npm](https://docs.npmjs.com/cli/v11/commands/npm-audit/), la corrección automática ejecuta una instalación completa. Aun sin `--force`, puede cambiar transitivas y el archivo de bloqueo. Separarla de IA y de la actualización inicial de Vite.

Secuencia original propuesta para una intervención autorizada: registrar avisos e identificadores, actualizar Vite y comprobar Rolldown, revisar el bloqueo, comprobar compilación y pruebas rápidas, actualizar Vitest aparte, repetir los escenarios del incidente, evaluar avisos residuales y revisar individualmente los cambios transitivos. Validar recorridos y Android.

No ejecuté un nuevo `npm audit`, `npm audit fix` ni instalaciones. Los 20 avisos y cero en producción son datos históricos de Claude. Confirmé de forma independiente el aviso crítico de Vite.

## 11. Incidente de Vitest

### 11.1. Reproducción controlada

Reproduje el mensaje exacto `Vitest failed to find the current suite`. Consulté las incidencias oficiales [#10692](https://github.com/vitest-dev/vitest/issues/10692) y [#11011](https://github.com/vitest-dev/vitest/issues/11011) sobre diferencias en la capitalización de la unidad en Windows.

Usé procesos con el mismo Node, la misma instalación y configuración de Vitest y los mismos archivos. Cambié la letra de unidad del directorio inicial del proceso. Ejecuté el CLI local relativo `node_modules/vitest/vitest.mjs run --config pruebas/vitest.config.ts` con cada archivo y `--maxWorkers=1 --no-file-parallelism --no-cache`.

| Directorio inicial | Archivo | Resultado |
|---|---|---|
| `D:\JuegoDeTerror` | `puertaConLlaveForzada.test.ts` | 1 aprobada y 1 falla esperada |
| `d:\JuegoDeTerror` | `puertaConLlaveForzada.test.ts` | Error al leer `config` de un valor indefinido en `describe`, línea 64, 0 pruebas |
| `d:\JuegoDeTerror` | `retiradaSinSalida.test.ts` | **Vitest failed to find the current suite**, línea 112 en `afterEach(() => vi.restoreAllMocks())`, 0 pruebas |
| `D:\JuegoDeTerror` | `retiradaSinSalida.test.ts` | 5 aprobadas |

Con la letra minúscula, `process.cwd()` devolvió `d:\JuegoDeTerror` y `realpathSync.native('.')` devolvió `D:\JuegoDeTerror`. Incluso en ese fallo, el encabezado de Vitest mostraba `D:/JuegoDeTerror`.

### 11.2. Mecanismo y límites

Dos identificadores de módulo que difieren en la letra pueden cargar instancias distintas del ejecutor. Una inicializa el contexto y otra intenta registrar las pruebas sin suite activa. Es un mecanismo documentado compatible con mis resultados. No instrumenté la caché de módulos de los procesos históricos.

Referencias de la instalación 5.0.2 en `node_modules/vitest/dist/chunks/`: `run.C5UmxDPh.js:2535-2543,2562-2575,2793-2804` e `index.hTNFpC24.js:629-652,739-749`. La configuración en `pruebas/vitest.config.ts:7-13` establece raíz, patrón de pruebas y entorno Node sin `globalSetup` personalizado ni desactivación del aislamiento. No encontré importaciones del ejecutor de pruebas en la configuración general de Vite.

| Hipótesis | Juicio original |
|---|---|
| Capitalización de la unidad | Desencadenante reproducido localmente |
| Doble identidad de módulos | Respaldada por la incidencia oficial |
| Error general causado por las pruebas nuevas | Poco probable |
| Paralelismo entre archivos o caché de Vitest imprescindibles | Descartados para esta reproducción |
| Presión de memoria | Posible, sin confirmar. Véase `docs/05-ESTADO-DEL-PROYECTO.md:310-311` original |
| Solución garantizada por Vitest 5.1.2 | Sin verificar |

Faltan registros originales para atribuir las dos corridas históricas. Usar `D:\JuegoDeTerror` como ruta canónica, registrar directorio efectivo, resolución de Vitest, versión de Node y errores completos, y repetir la comparación tras la actualización.

## 12. Documentación original

La auditoría de Claude organiza los riesgos y facilita la planificación. Dejé estas precisiones para una intervención posterior.

| Referencia original | Observación |
|---|---|
| `CLAUDE.md:40,78` | Rama habitual todavía `sprint-4` y duración antigua de la batería |
| `docs/05-ESTADO-DEL-PROYECTO.md:33-36,78-83,322` | Publicación histórica desactualizada, retirada descrita de manera absoluta y métrica por precisar |
| `docs/02-ARQUITECTURA.md:101` | Guardado v7 mientras `src/guardado/SistemaGuardado.ts:14` usa v8 |
| `docs/auditorias/2026-12-22-auditoria-integral.md:189-197` | La retirada requiere una segunda ronda de correcciones |

Conservar el registro histórico fechado y añadir seguimiento con evidencia de la revisión.

## 13. Propuesta original de AGENTS.md

Recomendé crearlo antes de nuevas ampliaciones y centralizar reglas para evitar divergencias. Mi propuesta original asignaba reglas comunes a `AGENTS.md`, particularidades de Claude y referencia a ellas en `CLAUDE.md`, estado y prioridades en `docs/05-ESTADO-DEL-PROYECTO.md`, arquitectura en `docs/02-ARQUITECTURA.md`, mecánicas en `docs/01-DISENO-MAESTRO.md` y revisiones históricas en `docs/auditorias/`. La decisión posterior D-017 eligió otra distribución, evaluada en la parte II.

| Sección que propuse | Contenido |
|---|---|
| Identidad | Las Paredes Oyen, El Mundo de Manu Game Studio, Carlos Manuel Turizo Hernández como responsable, español |
| Inicio | Leer estado, instrucciones y decisiones. Comprobar rama, commit y cambios. Distinguir referencias locales y remotas |
| Modalidades | Auditoría, implementación autorizada, investigación y preparación de publicación, siempre dentro del alcance |
| Git | Preservar trabajo e identidad, sin coautorías, publicación o reescritura sin autorización. Distinguir commits de archivos pendientes |
| Arquitectura | 700 líneas en Juego, pisos como paquetes, motor separado del contenido, eventos, contexto, guardados compatibles y tiempo de juego |
| Diseño | Acústica, aviso y justicia de la caza, cerraduras, progresión, visibilidad, accesibilidad y traducción |
| Pruebas | Verificaciones rápidas, regresiones y recorridos reales. Autorizar las largas, acotar fallas esperadas y registrar versión, duración y resultados |
| Seguridad | Revisar actualizaciones, exposición del servidor e inventario, procedencia y licencias de recursos |
| Finalización | Archivos, pruebas ejecutadas y omitidas, riesgos, bitácora cuando esté permitida y separación de hechos, hipótesis y propuestas |

Evitar fijar permanentemente rama o commit en las reglas estables. En la intervención original no creé `AGENTS.md` ni modifiqué `CLAUDE.md`.

## 14. Recomendaciones originales priorizadas

1. **P0, seguridad.** Restringir Vite a la interfaz local, actualizar y verificar Rolldown por separado de la IA.
2. **P1, estabilidad.** Formalizar la regla de cerraduras, impedir apariciones y cruces indebidos en todas las búsquedas, retirar el desbloqueo por IA, corregir falsa retirada visible, geometría continua, cambios de jugador y puertas y pose al reanudar.
3. **P2, cobertura.** Conservar los 2.258 escenarios reproducibles y añadir posiciones decimales deterministas, margen estricto, jugador móvil, replanes sucesivos, giro durante la falsa, umbrales de ruido y aviso, puertas que se cierran, cerraduras en investigación, caza y retirada, apariciones, guardado, muerte, restauración, escaleras, altura, cabina, puntos obligatorios y recuperación de animación.
4. **P3, entorno.** Normalizar la ruta de ejecución en Windows, documentar el incidente, actualizar Vitest aparte, comprobar ambas capitalizaciones y crear instrucciones compartidas.
5. **P4, validación integral autorizada.** Pruebas rápidas, compilación temporal, recorridos completos, `medirCerraduras`, director y mediciones reales en Android y PC. Mantener recursos externos fuera de la estabilización.

## 15. Integridad y veredicto originales

Al iniciar y terminar comprobé las mismas referencias, rama, HEAD, cuatro modificados y cuatro sin seguimiento, índice vacío, coincidencia de las ocho huellas SHA-256 y de la huella de las diferencias, y `git diff --check` sin errores. No modifiqué archivos versionados ni los archivos nuevos pendientes. No cambié código, pruebas, documentación, instrucciones, configuración de Git, ramas o dependencias. Sin borrados, activos externos, commits, publicaciones, despliegues ni baterías prolongadas.

| Componente | Veredicto original |
|---|---|
| Diagnóstico y eliminación de rutas anteriores | Aprobados |
| Dijkstra y pruebas de regresión | Aprobados con observaciones |
| Retirada y prueba de falla esperada del 402 | Requieren correcciones |
| Regla del creador sobre cerraduras | Favorable como decisión de diseño |
| Actualizaciones | Vite prioritaria, Vitest con verificación |
| Creación posterior de AGENTS.md | Recomendada |
| Preparación para producción | **Requiere correcciones** |

Conservar el avance de 572 a 0 y completar una segunda intervención acotada. Prioridades originales de seguridad del entorno, integridad de la progresión y garantías de la retirada.

---

# Parte II. Evaluación independiente de CLAUDE-REPORT R1 y de B0–B9

## 16. Alcance y estado comprobado en esta intervención

Leí [AGENTS.md](../../AGENTS.md), [CLAUDE.md](../../CLAUDE.md), el [protocolo](README.md), [DECISIONS.md](DECISIONS.md), [Claude R1](CLAUDE-REPORT.md), la plantilla R0, el informe histórico de B0/B1 y las secciones pertinentes de estado y bitácora, incluidas `docs/05-ESTADO-DEL-PROYECTO.md:78-85,303-317,328-329`. Claude R1 respondió a un resumen del creador. Esta es la primera revisión que deja la auditoría de Codex disponible en el repositorio. Huella SHA-256 de Claude R1 leída: `63a80db080e4a4c9796d75d57d820db2fe779a0be52edd52ad22c593c3726b10`.

**Git al iniciar.** `git status -sb -uall`, `git rev-parse HEAD origin/sprint-5 origin/main`, `git rev-list --left-right --count origin/main...HEAD` y `git diff --cached --stat` confirman la rama y los tres hashes del §2, 0 detrás, 3 delante de la referencia local de main, índice vacío. Sin actualizar referencias. Hay **10 archivos modificados y 13 sin seguimiento** antes de archivar R0.

| Estado | Inventario al iniciar |
|---|---|
| Modificados, Fase 0 | `src/ia/Entidad.ts`, `src/ia/Navegacion.ts`, `src/ia/estados/EstadoRetirada.ts`, `docs/05-ESTADO-DEL-PROYECTO.md` |
| Modificados, B1 y protocolo | `package.json`, `vite.config.ts`, `pruebas/playwright.config.ts`, `README.md`, `docs/04-PROTOCOLO-PLAYTESTING.md`, `CLAUDE.md` |
| Nuevos, Fase 0 y B1 | Auditoría integral, `retiradaSinSalida.test.ts`, `puertaConLlaveForzada.test.ts` y `servidorLocal.test.ts` |
| Otros sin seguimiento | `AGENTS.md`, `estructura.txt` y siete archivos en `docs/colaboracion/` — cinco en la raíz y dos en historial |

La tabla del §1 de Claude cuenta seis archivos de colaboración. Hay siete al inicio, incluidos el informe histórico y su README. El inventario corresponde al protocolo anunciado. Los tres archivos de IA, las dos pruebas originales y `estructura.txt` conservan las huellas de la primera auditoría. `src/nucleo/Juego.ts` sigue en 700 líneas. Versiones leídas en `node_modules`: Vite 8.3.1, Vitest 5.0.2, Rolldown 1.2.11.

**Alcance de la evidencia.** Revisé diffs, archivos, manifiestos y contenido del parche en memoria. No ejecuté Vitest, Playwright, compilaciones, restauraciones en disco, servidores, mediciones de red ni instalaciones. Las referencias externas del §10 se consultaron en la primera intervención. Las consultas de Claude a registros para B2 quedan atribuidas a Claude. D-016 autorizó acciones anteriores de Claude y no amplía el encargo actual de Codex.

## 17. B0 — dictamen sobre el respaldo previo a B1

**Aprobado con observaciones en cuanto a integridad del contenido. La receta de recuperación necesita corrección y validación de principio a fin.** El respaldo verificado cubre D-015. No cubre B1, la infraestructura documental ni este informe.

Ruta examinada en lectura: `D:\Respaldos\LasParedesOyen\2026-12-22-fase0\`. El registro `estado.txt` sitúa la captura a las 22:30:06 UTC−05:00, en el HEAD indicado, con cuatro modificados, tres archivos nuevos de la fase y `estructura.txt` aparte. Coincide con el inventario y las huellas obtenidas por Codex antes de B0.

| Comprobación independiente | Resultado |
|---|---|
| Inventario físico | 14 archivos. Cuatro copias modificadas, tres nuevas, inventario separado, parche, estado, dos manifiestos y dos documentos. Sin archivos adicionales de credenciales, firmas, dependencias o compilación en la lista |
| `SHA256SUMS-respaldo.txt` | **10/10** entradas recalculadas coinciden, incluidas las ocho copias, parche y estado |
| `SHA256SUMS-repositorio.txt` | **8/8** copias coinciden con las huellas del momento del respaldo y las de la primera auditoría |
| Reconstrucción lógica independiente | Leí los cuatro blobs de `HEAD` con `git cat-file blob`, comprobé contexto y eliminaciones de cada bloque del parche y recompuse el texto en memoria. **4/4** idénticos a las copias completas. Sumados los tres nuevos comprobados, están los **7/7** contenidos de Fase 0 |
| Comparación con el árbol posterior | Los seis archivos sin cambios coinciden. La bitácora y la auditoría integral tienen seguimiento posterior, por lo que correctamente difieren de B0 |
| Documento de Claude | `INFORME-B0-B1.md` y su copia en historial coinciden. SHA-256 `fd64ef66640bd84d790d0522461211cd88ccadd47c4cebd30d46d944a3ebf2c2` |
| Parche | SHA-256 `4c9764e72a4ed3f8f8bd598c395ddd36dccae3cb277cef2bc5646978db0c9274` |

**Límites.** El manifiesto de diez entradas excluye ambos manifiestos, `RECONSTRUCCION.md` e `INFORME-B0-B1.md`. No acredita la integridad de todos los documentos auxiliares. No puedo verificar retrospectivamente la inexistencia previa de la carpeta, el orden exacto de cada operación ni el primer fallo CRLF comunicado. Claude informa del segundo intento en disco con 7/7 y cero diferencias de contenido en los versionados. Mi comprobación abarca los archivos de la fase y sus huellas, sin repetir la extracción completa. El respaldo comparte unidad con el proyecto. Una avería de D: podría afectar a ambos. Recomiendo otra copia protegida en un medio independiente cuando el creador lo disponga.

### CX-01 — Media · La receta de B0 omite un directorio necesario

**Abierto, verificado por lectura.** `RECONSTRUCCION.md:33-47` del respaldo copia el informe a `docs/auditorias/` en la línea 41. `git ls-tree -d HEAD:docs` solo contiene `media`, `propuestas` y `pruebas` como directorios. El parche modifica cuatro archivos existentes y tampoco crea esa carpeta. Una extracción limpia carece del destino. El comando de copia tal como está escrito no puede depositar allí el séptimo archivo. Además, la alternativa que menciona aplicar solo el parche dentro del repositorio omite los tres nuevos. Esto no invalida los contenidos comprobados ni demuestra que Claude no efectuara el paso manualmente.

**Propuesta y aceptación.** En una futura guía corregida, especificar un directorio vacío real y crear las rutas de destino antes de copiar. Incluir siempre los tres archivos nuevos, exigir éxito de cada paso, mantener `core.autocrlf=false` limitado al comando externo y comprobar los siete hashes y el octavo por separado. Validar literalmente las instrucciones en otra ubicación vacía y preservar la instantánea original. Falta esa repetición autorizada.

## 18. B1 — dictamen sobre la escucha local

**Aprobado con observaciones para los valores predeterminados revisados. H-01 sigue abierto.** La configuración implementada cumple la parte estática de D-012. Falta validación dinámica independiente, subsanar CX-02 y CX-03 y resolver la dependencia en B2.

| Evidencia actual | Comprobación de Codex |
|---|---|
| `package.json:8-12` | `dev` y `preview` fijan `--host 127.0.0.1`. Solo los dos scripts LAN usan `--host` sin valor. El diff no cambia dependencias |
| `vite.config.ts:15-26` | `server.host` y `preview.host` fijan explícitamente IPv4 local. Se conserva 5173 en desarrollo |
| `pruebas/playwright.config.ts:9,22,36-39` | Comando, URL de disponibilidad y URL base coinciden en 127.0.0.1 y 5174. Puerto estricto y sin reutilizar otro servidor |
| `pruebas/unitarias/servidorLocal.test.ts:14-50` | Cinco pruebas estáticas. Leen la configuración importada de Vite y cadenas de scripts y Playwright. No abren sockets. Véase CX-03 |
| `docs/05-ESTADO-DEL-PROYECTO.md:306-309` | Documenta el bloqueo temporal de LAN. La guía pública de arranque y el protocolo de pruebas no repiten esa condición, véase CX-02 |

**Resultados de Claude, no repetidos por Codex.** El [informe de B0/B1](historial/2026-12-22-claude-informe-B0-B1.md) §§5–6 registra una primera falla masiva sin mensaje preservado, una ejecución directa de Vitest y cuatro rápidas posteriores satisfactorias, con 51 archivos, 667 aprobadas y una falla esperada. Dos recorridos cortos, `ratonLibre` y `tarjetaLugar`, pasaron en 2 min. Claude documentó escuchas 127.0.0.1 en 5173, 4173 y 5174, sin 0.0.0.0 ni ::, y cierre de los procesos. No ejecutó los scripts LAN. Las cinco pruebas añadidas explican la diferencia frente a las 662 aprobadas originales. La primera falla sigue sin diagnóstico.

**Validación independiente pendiente.** Si se autoriza, contrastar cada PID y sus descendientes con todas las escuchas IPv4 e IPv6 durante los tres arranques locales, comprobar conexión local, puerto efectivo, ausencia de direcciones comodín o de interfaces externas y cierre posterior. Repetir las pruebas específicas y conservar salidas. Evitar LAN con la instalación actual. La evidencia escrita de Claude es consistente con el código y no sustituye esa observación directa.

### CX-02 — Alta · Las guías móviles omiten la restricción de D-012

**Abierto, verificado.** `README.md:364-376` y `docs/04-PROTOCOLO-PLAYTESTING.md:63-67` indican al lector que active LAN en una red de confianza. `package.json:9,12` mantiene ambos accesos disponibles. La red de confianza por sí sola no satisface D-012 mientras siga Vite 8.3.1. El lector podría reactivar la exposición que B1 elimina por defecto. No observé ejecución LAN. H-01 concierne específicamente al servidor de desarrollo. La restricción del creador abarca también preview.

**Propuesta y aceptación.** Señalar la indisponibilidad temporal junto a cada instrucción móvil, incluido el comentario de configuración. Remitir al arranque local hasta que exista una versión corregida y validada. Considerar una comprobación que rechace los comandos LAN en versiones afectadas. Revisar las guías, comprobar la negativa sin abrir red y verificar después la activación explícita solo bajo autorización. Mantener separadas la condición técnica del aviso y la política del proyecto.

### CX-03 — Media · La prueba de exclusividad LAN admite falsos negativos

**Abierto, verificado por lectura.** `pruebas/unitarias/servidorLocal.test.ts:14-18,38-49` devuelve la primera coincidencia y solo marca como abierto un host vacío fuera de nombres terminados en `:lan`. Por inspección, un script adicional con `--host 0.0.0.0`, `--host=::` o una IP de red devuelve una cadena no vacía y no se marca. Cualquier nombre con ese sufijo se exceptúa. Las comprobaciones textuales de Playwright no prueban la configuración resultante. Los scripts existentes sí tienen los valores requeridos.

**Propuesta y aceptación.** Exceptuar solo los dos nombres autorizados. Exigir un único valor local cuando el comando declara host, comprobar opciones repetidas y ambas sintaxis, incluir ejemplos negativos sin iniciar servidores y comprobar la configuración efectiva. Complementar con la observación de sockets anterior. No atribuir a una expresión regular la garantía de exposición de un proceso.

### CX-04 — Alta · La vuelta atrás propuesta para B2 puede deshacer B1

**Abierto, riesgo verificado por comparación documental.** El informe histórico de Claude, línea 112, propone recuperar desde Git los dos archivos de paquetes. `CLAUDE-REPORT.md:165-168` resume esa reversión. Actualmente `git diff HEAD -- package.json` demuestra que las cuatro entradas de scripts de B1 siguen sin commit. Recuperar ese archivo desde `83864b6` devolvería `--host` sin valor a los arranques ordinarios junto con la versión vulnerable. B0 es anterior a B1. No se ejecutó ninguna reversión.

**Propuesta y aceptación.** Conservar antes de B2 una copia exacta verificable de ambos archivos tal como estén tras B1 y de cualquier trabajo pendiente afectado. Revertir únicamente los cambios de B2 contra esa base. Comprobar hashes, scripts locales, versiones, bloqueo y escuchas tras la vuelta atrás. No asumir que HEAD equivale al estado previo a B2. Una reinstalación, un ensayo de reversión y cualquier prueba de red necesitan autorización.

## 19. Respuesta a Claude R1, §§8–9, por hallazgo original

**Todos abiertos.** Conservo la severidad inicial de Codex. La concordancia en el diagnóstico no implica aceptación de la gravedad, de una cifra o de una futura implementación. La última columna identifica evidencia necesaria antes de proponer el cierre al creador.

| Id y gravedad original | Dictamen frente a Claude | Evaluación de la solución, riesgo y validación pendiente |
|---|---|---|
| **H-01 · crítica** | Coincido parcialmente. B1 reduce la exposición por defecto. El aviso mantiene su gravedad. No doy por acreditada una clasificación residual media para cualquier forma de arranque | B1 adecuado como mitigación y B2 necesario. Ver §§18 y 21, CX-02 a CX-04. Validar versiones, avisos, interfaces, reversión y permanencia del valor local |
| **H-02 · alta** | Coincido en la causa y en D-008. Discrepo de equiparar desbloqueo con cruce completo y de inferir salto íntegro del acertijo. Persisten 29 frente a 23 apariciones y el 7,9 % sin réplica | B3 adecuado con condiciones. La región del jugador por sí sola puede legitimar el interior protegido al reaparecer allí. Exigir autorización narrativa, puerta real y regiones válidas, controles en ambos sentidos, carga y trayecto legítimo. Retirar la dependencia de `it.fails` al validar |
| **H-03 · alta** | Coincido en la causa y discrepo de rebajarla a baja-media solo por el tamaño del exceso. Hay dos contraejemplos. La estimación para una arista centrada no acota el primer tramo decimal ni cualquier trayectoria | B4 adecuado si cubre segmento y avance efectivo. Repetir §5, frecuencias y pasos largos. Medir incidencia en partidas antes de reconsiderar gravedad |
| **H-04 · alta** | Coincido en causa y antigüedad. Mantengo alta frente a media por la desaparición visible reproducible de una amenaza que el jugador vuelve a mirar | B5 adecuado con CL-02. Validar espera agotada, mirada recuperada, cuerpo parcial, presencia y ausencia de repetición de pasos o sorteos |
| **H-05 · media-alta** | Coincido en revalidar con jugador actual. Mantengo el riesgo de aproximación propia tras detenerse el jugador | B4 requiere algo más que restar distancias entre extremos. Probar un segmento que se acerca y vuelve a alejarse en un solo fotograma, y otro en que solo se mueve el jugador |
| **H-06 · media** | Coincido en el reinicio. Discrepo del supuesto límite universal de 4,6–4,7 m con jugador quieto. Los 5 m solo se exigen a la meta preferida. El respaldo compara puntaje contra el centro inicial y puede quedarse sin ruta | B4 adecuado con presupuesto persistente. Mis casos a 2,6 m refutan un mínimo general de permanencia, sin demostrar una cadena acumulativa. Hace falta una cota demostrada bajo condiciones explícitas o una secuencia instrumentada |
| **H-07 · media** | Coincido parcialmente. D-014 admite esperar visible. Discrepo de excluir siempre la cabina por coste infinito. El portal sí se excluye, la cabina solo mientras `tapa` es verdadera | B6 adecuado con CL-03. `src/mundo/Nivel.ts:82-86` y `Ascensor.ts:142-145` permiten una cabina abierta. Probarla con sensor activo, zona obligatoria, escalera, destino de respaldo y falta total de salida |
| **H-08 · media** | Coincido en que atraviesa estados y en medir primero. Discrepo de considerarlo exclusivamente visual sin medir colisión, paso y progreso | B7 adecuado como medición. Separar solapamiento visual de cruce de un límite prohibido y de pérdida de interacción. Si compromete D-008, tratarlo en B3 sin esperar a B7. Aplazar únicamente con evidencia y decisión del creador |
| **H-09 · baja** | Coincido. La pose quieta al volver a avanzar es una regresión reproducida | B4 adecuado. Verificar pose, desplazamiento y pasos durante espera, puerta, replanificación, avance y llegada. Una velocidad residual sin desplazamiento puede generar un paso falso |

### Diferencias de medición que debe conservar la consolidación

- **572 → 0.** Acuerdo en los recuentos centrados. Claude R1 §4 denomina al criterio «termina más cerca». Mi reproducción lo asocia a la distancia mínima durante el trayecto. Pedir que B4 registre mínimo continuo, mínimo muestreado y distancia final por separado.
- **Permanencia a 30 s.** Claude presenta 72/83/83/34 y entre paréntesis 67/78/78/32 visibles. Mi criterio de cuerpo y punto visible da 67/78/78/25. Las tres primeras cifras interiores coinciden. En el Piso 1 quedan siete de diferencia. Registrar estado, cuerpo, punto, volumen, margen visual, altura, puertas, ángulo, instante y denominador. No sumar columnas de distinta definición.
- **402.** Separar plan, consulta, desbloqueo, entrada en celda, cruce del plano de la hoja y llegada al otro lado. Preservar orientación inicial, puertas simuladas o reales y línea de visión. Conservar el denominador y los casos concretos para las 1.368 búsquedas y las 444 retiradas.
- **Coste.** Las medianas de Claude y Codex proceden de ejecuciones distintas. No hay base para inferir una regresión de rendimiento. Conservar guion, versión, equipo, semilla, calentamiento, tamaño de muestra y percentiles. Separar coste de planificar del coste por fotograma.

## 20. Hallazgos CL-01 a CL-08 de Claude

| Id | Dictamen de Codex y evidencia | Solución y estado |
|---|---|---|
| **CL-01** | Coincido con el inventario. `git ls-files --eol` confirma los 13 casos `i/lf w/crlf` listados por Claude R1, línea 285. El origen en Python y la fecha de creación de cada diferencia no quedan demostrados por esa consulta | Abierto. Tratar aparte con autorización. Comparar contenido normalizado y evitar mezclarlo con B2 o IA |
| **CL-02** | Coincido. `src/director/Visibilidad.ts:14-27,44-47` usa ángulo y oclusión 2D. `EstadoRetirada.ts:67` consulta altura absoluta 1,2 m y `Entidad.ts:384-391` suaviza el modelo respecto a la posición lógica | Abierto. B5 debe contemplar cuerpo renderizado, altura real, bordes y oclusión parcial. Cinco muestras no demuestran invisibilidad |
| **CL-03** | Coincido con la ausencia de presencia en espera ordinaria. `EstadoRetirada.ts:53-63,70-77,108-110` distingue la espera falsa y el ruido del jugador. No se demostró que toda aproximación real resulte silenciosa | Abierto. B6 debe conservar amenaza y aviso, respetar el encuentro recién superado y no disparar por mera cercanía a través de una barrera |
| **CL-04** | Coincido en que la causa histórica necesita evidencia adicional. La raíz impresa con D mayúscula no descarta la hipótesis. En §11 también se imprimió así al fallar desde d minúscula. La falla masiva de B1 carece de mensaje | Abierto. B8 con autorización específica, registros por proceso y comparación controlada. No sumar fallos de origen desconocido como confirmaciones del mismo defecto |
| **CL-05** | Coincido. `pruebas/recorridos/directorNormal.spec.ts:7-9` usa una etiqueta antigua. Leí `git show gate1-congelado:vite.config.ts` y confirma `host: true` | Abierto. Exigir interfaz local explícita también en esa guía y comprobar el proceso al regrabar con autorización |
| **CL-06** | Coincido en evitar cambios transitivos innecesarios. La justificación del salto de Rolldown a la serie 1.5 y la resolución prevista de 1.2.19 proceden de Claude. En este árbol solo confirmé 1.2.11 | Informativo. D-009 prioriza 8.3.8 provisionalmente. Verificar al autorizar B2 la resolución efectiva y los avisos, sin presumir la versión final |
| **CL-07** | Coincido en preservar LF y limitar la opción a la operación externa. La reconstrucción lógica exacta respalda el parche. No repetí el primer intento con CRLF | Procedimiento documentado, con CX-01 pendiente. Repetir la receta íntegra en carpeta vacía y comparar bytes |
| **CL-08** | Verifiqué `AGENTS.md` poblado y sin seguimiento. El origen del archivo vacío y la posible participación del editor son desconocidos | D-017 cubre su inicialización. La atribución sigue sin evidencia. No declaro cierre. Véase CX-05 |

### CX-05 — Media · Ambigüedad en el propietario de los informes

**Abierto, verificado.** `AGENTS.md:3-5` generaliza las referencias a Claude para todos los agentes. `CLAUDE.md:13,15` dirige la escritura a CLAUDE-REPORT, prohíbe escribir en el informe de Codex y pide actualizar la bitácora. Una lectura literal aplicada a Codex contradice `AGENTS.md:17-24` y la titularidad del [protocolo](README.md). La instrucción explícita actual prevalece y autoriza exclusivamente mi informe e historial. No cambié los demás documentos.

**Propuesta y aceptación.** En B9, delimitar ese párrafo como propio de Claude Code o referir cada agente al informe que le corresponde. Condicionar la bitácora al papel y alcance autorizado. Validar que para cada agente exista una sola respuesta sobre qué debe leer y qué puede escribir, también durante una auditoría de solo lectura.

## 21. Evaluación de la hoja de ruta B0–B9

La hoja de ruta y sus ajustes son decisiones del creador. Esta evaluación no concede autorización de ejecución.

| Bloque | Veredicto y criterio técnico |
|---|---|
| **B0** | **Aprobado con observaciones para los datos.** D-015. Integridad comprobada en §17. Corregir la receta CX-01 antes de confiar en una recuperación literal. Preservar las fases posteriores por separado |
| **B1** | **Aprobado con observaciones para la configuración local predeterminada.** D-012. Evidencia estática independiente en §18. CX-02 y CX-03 pendientes. No cerrar H-01 ni aprobar LAN |
| **B2** | **Coincido parcialmente.** D-009 eligió provisionalmente Vite 8.3.8. Es razonable evaluar el parche dentro de 8.3 para minimizar cambios frente a mi propuesta original 8.4.5. Condicionar a disponibilidad, avisos vigentes, compatibilidad, árbol y binario resueltos y reversión segura CX-04. No asumir cero avisos actuales por un resultado histórico. Verificar una sola Vite, Rolldown esperado y rango compatible, diff del bloqueo, compilación temporal, tamaño, ausencia del modo creador y pruebas. Si incumple, detener y proponer alternativa. Vitest y cualquier corrección automática van aparte. D-009 requiere revisar antes el resultado de la simulación de npm |
| **B3** | **Adecuado con condiciones.** D-008. Separar aparición, tránsito y destino. La conectividad relativa al jugador es insuficiente si el jugador llega dentro por un punto de control o si una barrera temporal corta el grafo sin ser cerradura narrativa. Combinar progreso y accesos legítimos con el estado físico. Invalidar al cambiar cerraduras, región, piso, guion, carga, muerte o punto de control. Rechazar en producción y desarrollo, incluidos guiones directos, sin dejar estado físico ni iniciar caza por una aparición rechazada. Conservar paredes, oclusión y excepciones concretas |
| **B4** | **Adecuado con precisión sobre el consumo.** D-013. Un presupuesto de 0,3 m por retirada y 1 mm de tolerancia global. Comparar el mismo jugador actual contra inicio y punto más cercano del segmento efectivamente recorrido, no solo el extremo final. No volver a gastar la tolerancia ni reiniciar al cambiar ruta, mirada, pausa o pose. Evitar contabilizar dos veces el plan y su ejecución. Verificar diversas frecuencias, tramos largos, posiciones decimales, desplazamientos del jugador y pose. Separar rendimiento de resultados deterministas |
| **B5** | **Adecuado con CL-02.** Antes de perder el cuerpo por una transición ordinaria, usar una comprobación conservadora de volumen, cámara y oclusiones, incluyendo altura real y bordes. Si hay duda, mantener el cuerpo. Comprobar que una espera falsa vencida y aún visible no programe otra serie de pasos y conserve presencia. Mantener 35 %, cinco pasos y 10–18 s |
| **B6** | **Adecuado según D-014, opción A.** Evitar puntos obligatorios tanto en meta como en respaldo. La condición de transitable nunca invalida una cerradura ni una restricción narrativa. Si no hay salida, conservar presencia y caza justa, sin teletransporte visible. Verificar que se pueda recuperar la interacción en cabina, escalera, cerradura y salida final incluso si no queda presupuesto de acercamiento |
| **B7** | **Coincido con medir primero.** Registrar intersección del trayecto con puerta, ángulo, animación, caja de colisión, mueble, estado y efecto en progreso. D-013 solo permite plantear aplazamiento con evidencia de ausencia de daño a progresión, cerraduras, seguridad e interacciones. Un aplazamiento conserva H-08 abierto |
| **B8** | **Coincido, con diagnóstico separado de la actualización.** Las 40 corridas requieren autorización expresa. Proponer grupos equilibrados y orden alternado, mismo ejecutable, archivo, trabajadores, caché y versión por comparación. Guardar proceso lanzador, directorio real y declarado, resolución de módulos, registros, código de salida y número de pruebas. Comparar versiones después por separado. Cero pruebas recogidas es fallo de recolección |
| **B9** | **Parcial.** Adoptar la decisión D-017 de una fuente común en CLAUDE.md con AGENTS.md como adaptación. Mi preferencia original queda preservada en §13. Resolver CX-05, rama `sprint-4` en `CLAUDE.md:42` frente a `sprint-5` en bitácora y Git, duración de 27 min en `CLAUDE.md:80` y `docs/05-ESTADO-DEL-PROYECTO.md:311`, versión de guardado y precisión de métricas. Conservar informes históricos y actualizar por bloque solo dentro del alcance autorizado |

**Riesgo de integración de B3.** `src/ia/Entidad.ts:174-178` devuelve falso ante una búsqueda fallida sin limpiar el camino por sí sola. `src/ia/estados/EstadoCazando.ts:53-72` intenta recalcular, avanza y permite un último deslizamiento si recibe `llego` y conoce la posición. Al introducir zonas inaccesibles, validar que un camino agotado o previo no active ese deslizamiento fuera de la celda legítima. Probar el caso con una cerradura que cambia a mitad de ruta. Es un riesgo de la propuesta, sin cruce nuevo demostrado.

## 22. Dictamen para el creador y la próxima consolidación

- **Fase 0 inicial** — requiere correcciones. Mantener H-01 a H-09 abiertos y los matices de las métricas. B1 mitiga H-01. La implementación de la retirada permanece igual que en la primera auditoría.
- **B0** — el respaldo contiene los siete archivos de la fase y la copia separada de `estructura.txt`. La guía publicada dentro del respaldo necesita la precisión CX-01. El respaldo es local y anterior a B1.
- **B1** — los valores locales son correctos en el árbol leído. Los resultados de ejecución pertenecen a Claude. Priorizar CX-02 y CX-04 antes de activar LAN o adoptar la vuelta atrás propuesta. Incluir CX-03 en las pruebas de protección.
- **Discrepancias pendientes** — definición de cruce y recuentos del 402, distancia mínima frente a final, visibilidad del Piso 1, ausencia de una cota universal en H-06, cabina abierta en H-07, impacto aún desconocido de H-08, diferencias de gravedad, causa histórica de CL-04 y titularidad documental CX-05.
- **Registro de esta intervención** — únicos destinos autorizados de escritura: `docs/colaboracion/CODEX-REPORT.md` y su copia histórica R0. Sin modificar el respaldo, código, configuración, pruebas, informes ajenos, decisiones, bitácora ni consolidación. Sin intervenciones posteriores hasta nueva autorización. En cada revisión futura, leer primero la última revisión de Claude y registrar su identificador.
