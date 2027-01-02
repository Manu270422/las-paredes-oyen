# Registro de decisiones del creador

Solo decisiones reales de **Carlos Manuel Turizo Hernández** (creador y propietario). Las recomendaciones de ChatGPT,
Claude o Codex no son decisiones hasta que el creador las adopta. Ver el protocolo en [README.md](README.md).

**Origen de las referencias.** Las decisiones las dio el creador en mensajes de la sesión de Claude Code (numerados
aquí M1 a M19, en orden; M1–M8 del 2026-12-22, M9 a M19 del 2026-12-23). Claude las transcribió con citas literales
cortas; el texto completo de cada mensaje está en esa conversación (el creador también lo compartió con ChatGPT).
Las recomendaciones de ChatGPT que el creador citó en M9 y M10 solo figuran aquí donde el creador las **adoptó**
expresamente («Estoy de acuerdo con su dictamen y con las siguientes decisiones», M10).

| Mensaje | Contenido |
|---|---|
| M1 | Pedido de auditoría integral ("Nueva etapa de desarrollo") |
| M2 | "Revisión de auditoría y autorización de Fase 0" |
| M3 | Dejar terminar la batería y entregar los 12 puntos |
| M4 | Pruebas omitidas: `medirCerraduras` y `medirDerrumbe` |
| M5 | Decisiones sobre cerraduras, dependencias, revisión de Codex y pendientes |
| M6 | Resultado de la revisión de Codex (H-01 a H-09) y autorización de solo análisis |
| M7 | Plan B0–B9 aprobado como hoja de ruta; autorización de B0 y B1 |
| M8 | Sistema de colaboración (este directorio) y actualización del contexto tras B0 y B1 |
| M9 | (2026-12-23) Codex R1 y revisión de ChatGPT: autorización de solo revisión, planificación e informes |
| M10 | (2026-12-23) Autorización de B1.1 y decisiones sobre el guardián, pruebas, respaldos, B3, B4, B8, severidades y documentación |
| M11 | (2026-12-23) Revisión de ChatGPT de los R3 y autorización exclusiva de una instantánea de respaldo posterior a B1.1 |
| M12 | (2026-12-23) Codex R2: decisiones sobre CX-06/07/08, segunda copia independiente, autorización condicionada de B1.2, aclaraciones del protocolo y diseño de B8 |
| M13 | (2026-12-23) Revisión de ChatGPT de la R5: una corrida de la suite unitaria en serie, una compilación de producción, CL-04 abierto y propuesta de B8-A, documentación y propuesta de instantánea post-B1.2 |
| M14 | (2026-12-23) Revisión de ChatGPT de la R6: Poly Haven en `.gitignore`, una corrida directa con Node, cierre de B1.2, preparación de B2, prioridades del juego y nueva metodología |
| M15 | (2026-12-23) Fin de la estabilización y comienzo del desarrollo: instantánea post-B1.2, B2 condicionado y el sprint «Un apartamento amueblado de verdad» |
| M16 | (2026-12-23) Valida el 401 de M15 y autoriza completarlo: los cinco modelos restantes, el reloj de pie como dinámica, el televisor ambiguo, la estática del televisor en la grabadora y medir el tirón |
| M17 | (2026-12-23) Valida M16 y autoriza el realismo ambiental del 401: corregir CX-09, CX-10, CX-11 y el sonido del televisor en el menú; paredes, pisos, techos, arquitectura y luz de un apartamento antiguo y abandonado de Colombia |
| M18 | (2026-12-23) Valida M17 y autoriza la consolidación del 401: CX-12, CX-13 y CX-14; optimización sin sacrificar calidad; baño, arquitectura, decoración y luz; el equilibrio de los pasos en granito |
| M19 | (2026-12-23) Acepta M18 como implementación terminada, pendiente de validación integral e independiente, y autoriza: preparar y hacer la medición en su Realme C55, terminar el 401 (sábanas y claridad), empezar el 402 si el rendimiento sirve, y dos interacciones pequeñas |

**Estados:** vigente · ejecutada · cumplida · pendiente de autorización · en curso · sustituida.

---

### D-001

- **Fecha:** 2026-12-22 · **Referencia:** M1
- **Decisión:** hacer una auditoría integral del proyecto y una propuesta por fases, sin implementar nada.
- **Alcance autorizado:** leer y analizar; entregar la auditoría y la propuesta.
- **Restricciones:** "No reescribas el juego desde cero. No migres a otro motor gráfico. No elimines funcionalidades
  existentes. No sobrescribas cambios locales. No descargues ni instales recursos o dependencias sin autorización. No
  realices commits, push, despliegues ni publicaciones. No modifiques archivos durante esta primera auditoría. […] No
  inventes resultados de pruebas. Conserva mi autoría y no agregues coautorías automáticas a futuros commits."
- **Estado:** cumplida (auditoría entregada en el chat; guardada después por D-002 en
  `docs/auditorias/2026-12-22-auditoria-integral.md`).

### D-002

- **Fecha:** 2026-12-22 · **Referencia:** M2
- **Decisión:** autorizar la Fase 0 inicial.
- **Alcance autorizado:**
  1. Volver a verificar Git (rama, árbol, último commit, `origin/sprint-5`, diferencia con `origin/main`) y el
     resultado de los 91 recorridos; confirmar el respaldo remoto (si no existía, detenerse).
  2. Guardar el informe de la auditoría dentro de la documentación existente; actualizar la bitácora de 05-ESTADO;
     conservar la documentación histórica; **proponer** `AGENTS.md` (no crearlo).
  3. Corregir la retirada de El Inquilino en espacios abiertos (vestíbulo del Piso 1) con TDD: prueba que falle
     primero, causa raíz, sin rutas viejas hacia el jugador, comportamiento seguro sin salida, respetar las reglas
     narrativas, acústicas y de justicia, distinguir la retirada real de la falsa, sin teletransportes visibles, correr
     unitarias y recorridos, sin regresiones en otros pisos, documentar los resultados reales.
  4. Investigar el salto de secuencia por puertas con llave (`Entidad.ts`): "documenta y reproduce ese segundo problema
     si es posible, pero no mezcles su corrección con la primera implementación sin consultarme."
  5. Preparar una propuesta de actualización de dependencias; preparar una metodología de medición de rendimiento
     (PC y Android). "No inventes mediciones."
- **Restricciones:** "No ejecutes `npm audit fix --force`. No actualices dependencias todavía." "evita exponer
  innecesariamente el servidor de desarrollo a redes compartidas". "No elimines ramas, stashes ni archivos locales. No
  utilices force push ni realices merge a main." Más las de D-003.
- **Estado:** ejecutada por Claude el 2026-12-22 (ver `CLAUDE-REPORT.md`). La revisión de Codex (M6) abrió los
  hallazgos H-01 a H-09 sobre ese trabajo.

### D-003

- **Fecha:** 2026-12-22 · **Referencia:** M2 (reiterada en M5, M6, M7 y M8)
- **Decisión:** restricciones de sesión.
- **Restricciones:** "No realizar commits. No realizar push. No fusionar ramas. No publicar en Google Play. No
  desplegar en producción. No instalar dependencias sin autorización. No incorporar todavía los 47 recursos. No
  modificar funcionalidades ajenas a la corrección autorizada. No romper partidas guardadas. No superar los límites
  arquitectónicos establecidos. No agregar coautorías automáticas." Desde M6/M7 también: sin stash, reset ni cambio de
  rama; no modificar `estructura.txt`; no modificar `Juego.ts`.
- **Estado:** vigente.

### D-004

- **Fecha:** 2026-12-22 · **Referencia:** M2 (reiterada en M6, M7 y M8)
- **Decisión:** los 47 recursos de Poly Haven que descargó el creador (materiales, objetos y armas) quedan fuera del
  repositorio.
- **Restricciones:** "No integres ni conviertas estos recursos por ahora. Tampoco los copies al repositorio hasta que
  establezcamos la infraestructura de recursos y verifiquemos sus licencias. Los modelos de armas deberán quedar en
  cuarentena hasta revisar específicamente su procedencia y posibles derechos de terceros."
- **Estado:** vigente.

### D-005

- **Fecha:** 2026-12-22 · **Referencia:** M2
- **Decisión:** dirección del proyecto. Se mantiene la historia del Piso 4 a la calle, con el derrumbe y la escena tras
  los créditos. Más adelante: realismo, PBR, grabaciones, voces colombianas, El Inquilino animado, más interacción,
  escondites, acertijos acústicos. **No debe convertirse en un shooter.**
- **Alcance autorizado:** ninguno de implementación; es dirección.
- **Estado:** vigente.

### D-006

- **Fecha:** 2026-12-22 · **Referencia:** M2
- **Decisión:** a futuro, un gestor central de recursos (GLTF, KTX2, Meshopt, manifiestos, caché, conteo de
  referencias, liberación, carga por piso, niveles de calidad, respaldo procedural obligatorio, registro de licencias,
  pruebas de archivos faltantes o dañados), con la camioneta como primer cliente; después, un piloto visual en el 401
  (1 material PBR y 3 muebles) sin tocar colisiones, navegación, pistas, guardado ni narrativa.
- **Alcance autorizado:** ninguno todavía ("Future (not now)").
- **Estado:** vigente como dirección; pendiente de autorización.

### D-007

- **Fecha:** 2026-12-22 · **Referencia:** M4
- **Decisión:** "No ejecutes todavía las mediciones opcionales mediante MEDIR_CERRADURAS=1 ni MEDIR_DERRUMBE=1."
  "Registra medirCerraduras.spec como una verificación complementaria prioritaria, debido a su relación directa con el
  comportamiento de retirada de El Inquilino en el vestíbulo." "Para medirDerrumbe.spec, conservaremos la prueba
  automatizada como referencia controlada, pero complementaremos sus resultados con mediciones reales en PC y Android."
- **Estado:** vigente (ninguna de las dos se ha corrido).

### D-008

- **Fecha:** 2026-12-22 · **Referencia:** M5 (aprobación conceptual) y M6 (ratificación y alcance)
- **Decisión (regla de las cerraduras):** "El Inquilino no puede atravesar ni desbloquear puertas protegidas por una
  cerradura de progresión. Tampoco puede aparecer físicamente dentro de habitaciones cuyo acceso legítimo todavía no
  haya sido desbloqueado." General y centralizada, no específica de `p402`. Debe cubrir: apariciones aleatorias y
  programadas; A* y búsquedas alternativas; investigación, acecho, caza y retirada; movimiento físico y cambios
  dinámicos de accesibilidad; puertas abiertas, cerradas sin llave y con llave; cabinas, portales y demás zonas
  protegidas; guardado, carga, muerte y puntos de control. Se conservan las manifestaciones acústicas, golpes,
  rasguños y el comportamiento dentro de las paredes cuando la historia lo permita, y las excepciones narrativas
  legítimas, con compatibilidad con las partidas existentes. "La criatura nunca debe resolver un acertijo por el
  jugador, eliminar una cerradura ni permitir un acceso narrativo prematuro."
- **Ajustes (M7, bloque B3):** aplicar en desarrollo y en producción; una aparición inválida se rechaza de forma
  segura (no basta una advertencia); revisar la invalidación de regiones ante cambios de cerraduras, de región del
  jugador, de piso, carga, muerte y puntos de control, y cambios narrativos; diferenciar aparición, tránsito y destino;
  sin excepciones generales que permitan vulnerar la progresión.
- **Alcance autorizado:** diseño aprobado; **implementación (B3) no autorizada todavía**.
- **Estado:** vigente; pendiente de autorización de B3. Las zonas protegidas declaradas en los datos de cada piso y el caso del punto de control `sala402` se aprobaron conceptualmente en [D-025](#d-025).

### D-009

- **Fecha:** 2026-12-22 · **Referencia:** M5 y M7
- **Decisión (dependencias):** M5: aprobada conceptualmente la actualización de Vite y Vitest "previa verificación de
  disponibilidad, compatibilidad y avisos de seguridad"; "Antes de aplicar npm audit fix, quiero revisar el resultado
  de npm audit fix --dry-run --json."; "se realizará por separado de las correcciones de inteligencia artificial". M7:
  "Elijo provisionalmente Vite 8.3.8"; si 8.3.8 no cumple, detenerse y proponer otra; Vitest se actualizará por
  separado.
- **Restricciones:** "No autorizo todavía la instalación de Vite ni la actualización de Vitest." Sin `npm audit fix`.
- **Estado:** pendiente de autorización (B2 preparado por Claude, sin instalar). Política del guardián de la red: [D-020](#d-020); reversión de B2: [D-022](#d-022); investigación de Vitest en tres etapas: [D-027](#d-027).

### D-010

- **Fecha:** 2026-12-22 · **Referencia:** M5
- **Decisión:** revisión independiente de Codex. "Necesito que dejes todos los archivos exactamente como están. No
  hagas commits, push, merge, stash, instalaciones, correcciones adicionales ni cambios de documentación durante la
  revisión."
- **Estado:** cumplida (Codex terminó; M6).

### D-011

- **Fecha:** 2026-12-22 · **Referencia:** M5
- **Decisión:** se conservan como pendientes: el problema de la puerta del 402; el aumento de 22 a 25 de cada 444
  retiradas que la cruzan; la inmovilidad prolongada cuando el jugador la mira ("podría convertirse posteriormente en
  una mecánica de acecho psicológico, pero no forma parte de la corrección actual"); el incidente intermitente de
  Vitest; las mediciones en dispositivos reales; la creación de `AGENTS.md`; la actualización de dependencias; la
  infraestructura de recursos externos.
- **Estado:** vigente (`AGENTS.md` se inicializa con D-017).

### D-012

- **Fecha:** 2026-12-22 · **Referencia:** M6
- **Decisión (seguridad inmediata):** "Mientras no se actualice, utiliza exclusivamente la interfaz local para ejecutar
  el servidor de desarrollo. Revisa también la configuración de Playwright y del servidor preview." "Quiero que las
  pruebas por LAN sean una opción explícita, no la configuración predeterminada." M7: usar `127.0.0.1` explícito en
  desarrollo, preview y Playwright; comprobar escuchas IPv4 e IPv6; "No ejecutes el servidor expuesto a la LAN
  mientras permanezca instalada una versión vulnerable de Vite."
- **Estado:** vigente; implementado en B1 (D-016).

### D-013

- **Fecha:** 2026-12-22 · **Referencia:** M7
- **Decisión:** el plan B0–B9 queda aprobado **como hoja de ruta**, con autorización por etapas y estos ajustes
  obligatorios:
  - **B4:** presupuesto de acercamiento propio de 0,3 m durante toda la retirada; no se reinicia por replanificación,
    cambios de mirada, pausas ni reanudación; distancia mínima del segmento completo, incluido el desplazamiento real
    de cada fotograma; tolerancia de 1 mm global, no acumulable; pruebas con distintas frecuencias de actualización,
    desplazamientos largos, posiciones decimales y movimientos del jugador; rendimiento medido en condiciones
    reproducibles y separado de las pruebas funcionales deterministas.
  - **B5:** varios puntos del cuerpo, sin dar por hecho que cinco garantizan la invisibilidad; evaluar una
    comprobación conservadora del volumen corporal, el campo visual, las oclusiones y los bordes de pantalla;
    conservar el 35 % de falsas, los cinco pasos y la espera de 10 a 18 s; ninguna transición ordinaria la hace
    desaparecer a la vista.
  - **B6:** diferenciar celdas transitables de destinos válidos; lo transitable no anula la política de cerraduras
    ni las restricciones narrativas o de seguridad; sin destino válido, un comportamiento seguro y coherente, sin
    teletransportes visibles ni romper el presupuesto.
  - **B7:** medir primero, sin cambiar el comportamiento. H-08 solo se aplaza si la evidencia demuestra que no
    afecta a la progresión, las cerraduras, las zonas de seguridad ni las interacciones obligatorias; si se aplaza,
    queda como hallazgo abierto.
  - **B8:** la hipótesis de mayúsculas y minúsculas es un posible desencadenante, no la causa; las 40 ejecuciones
    comparativas, después y con autorización expresa.
  - **B9:** bitácora por bloque; conservar los informes históricos; `AGENTS.md` y `CLAUDE.md` compatibles, con una
    fuente de verdad clara.
  - (B1 y B3: ver D-012 y D-008.)
- **Estado:** vigente. Autorizados hasta ahora: B0 y B1 (D-016) y B1.1 ([D-019](#d-019)). El número de corridas de B8 lo fija ahora [D-027](#d-027) (120 ejecuciones focalizadas en tres etapas, en lugar de 40).

### D-014

- **Fecha:** 2026-12-22 · **Referencia:** M7
- **Decisión:** cuando el jugador mira a El Inquilino, **opción A**: "permanece visible mientras el jugador lo observa,
  conservando las reglas de presencia, amenaza y caza correspondientes. No debe convertirse en una entidad inofensiva
  ni bloquear indefinidamente una interacción obligatoria." La opción B (fallos de luz y desaparecer en la oscuridad)
  queda para una futura fase de terror psicológico.
- **Estado:** vigente (se aplica en B6).

### D-015

- **Fecha:** 2026-12-22 · **Referencia:** M7
- **Decisión:** respaldo B0 en `D:\Respaldos\LasParedesOyen\2026-12-22-fase0\`, con copias íntegras de los 4
  modificados (con su ruta), los 3 nuevos, el parche binario, estado y HEAD, SHA-256, informe de reconstrucción y una
  copia aparte de `estructura.txt`. Sin sobrescribir respaldos, sin credenciales, firmas de Android ni ignorados
  innecesarios; verificar la reconstrucción fuera del repositorio.
- **Estado:** ejecutada por Claude; revisada por Codex (`CODEX-REPORT.md` R1 §17): aprobada con observaciones (CX-01). Sigue con observaciones hasta que Codex revise las correcciones ([D-024](#d-024)).

### D-016

- **Fecha:** 2026-12-22 · **Referencia:** M7
- **Decisión:** autorización inmediata, exclusivamente: (1) ejecutar B0 y verificarlo; (2) si B0 sale bien,
  implementar B1; (3) pruebas rápidas y recorridos cortos estrictamente necesarios para B1; (4) consultar los avisos
  oficiales y preparar B2 sin instalar; (5) documentación de B0 y B1. "Si B0 falla, no continúes con B1." "No continúes
  automáticamente con B2."
- **Estado:** ejecutada por Claude el 2026-12-22; revisada por Codex (R1 §§17–18): B0 y B1 aprobados con observaciones (CX-01 a CX-04). Siguen con observaciones hasta que Codex revise B1.1 ([D-024](#d-024)).

### D-017

- **Fecha:** 2026-12-22 · **Referencia:** M8
- **Decisión:** crear este sistema de colaboración (`docs/colaboracion/`: `README.md`, `CLAUDE-REPORT.md`,
  `CODEX-REPORT.md` como plantilla, `DECISIONS.md`, `CHATGPT-REVIEW.md`, `historial/`). Papeles: Claude Code
  desarrollador principal (`CLAUDE-REPORT.md`); Codex auditor independiente (`CODEX-REPORT.md`); ChatGPT revisor
  técnico, coordinador y asesor externo; el creador autoriza. Inicializar `AGENTS.md` si sigue vacío, compatible con
  `CLAUDE.md`, y referenciar el protocolo en ambos. Conservar H-01 a H-09; los nuevos hallazgos, con identificadores
  únicos. B0 y B1 figuran como implementados y verificados por Claude, pendientes de revisión de Codex.
- **Alcance autorizado:** "exclusivamente la creación y actualización de la infraestructura documental descrita en
  este mensaje y las referencias necesarias en CLAUDE.md y AGENTS.md".
- **Restricciones:** no implementar B0–B9 (B2 incluido), no modificar código del juego, no instalar dependencias ni
  ejecutar `npm audit fix`, sin pruebas prolongadas, no modificar `estructura.txt`, no incorporar recursos externos,
  sin commit, push, merge, stash, reset, cambio de rama ni despliegue; preservar los cambios pendientes de la Fase 0.
- **Estado:** ejecutada (2026-12-22); registrada como tal por decisión del creador en M10 ([D-029](#d-029)), sin que implique el cierre de ningún hallazgo técnico.

### D-018

- **Fecha:** 2026-12-23 · **Referencia:** M9
- **Decisión:** «Autorizo exclusivamente esta revisión, planificación y actualización de los informes propios y del
  consolidado.» Contrastar `CODEX-REPORT.md` R1 con los resultados de Claude, responder a H-01…H-09 y CX-01…CX-05,
  preparar una propuesta acotada para CX-01…CX-05 y CL-05, y actualizar `CLAUDE-REPORT.md` (R2) y `CHATGPT-REVIEW.md`.
- **Restricciones:** «No implementes todavía las correcciones. No instales Vite ni Vitest. No ejecutes npm audit fix.
  No ejecutes servidores por LAN. No ejecutes baterías prolongadas.» Sin commit, push, merge, stash, reset, cambio de
  rama ni despliegue; no modificar `Juego.ts`, `estructura.txt` ni `CODEX-REPORT.md`; «No registres las
  recomendaciones de ChatGPT como decisiones mías ni como autorizaciones de implementación.»
- **Estado:** ejecutada por Claude el 2026-12-23 (CLAUDE-REPORT R2, CHATGPT-REVIEW R2). Transcrita aquí por
  autorización de M10 ([D-029](#d-029)), conservando su alcance original.

### D-019

- **Fecha:** 2026-12-23 · **Referencia:** M10 §1 y §12
- **Decisión:** «Autorizo la implementación completa de B1.1, incluyendo las partes (a) a (j) de tu propuesta,
  exclusivamente dentro del alcance de seguridad, respaldo, pruebas y documentación». Resolver CX-01 a CX-05 y CL-05
  «sin modificar el código del videojuego». Orden obligatorio: (1) verificar el estado del repositorio; (2) crear y
  verificar S1; (3) implementar B1.1; (4) pruebas autorizadas; (5) informes y documentación; (6) detenerse para la
  revisión de Codex. «La instantánea S2 definitiva se creará inmediatamente antes de B2, cuando este sea autorizado.»
- **Restricciones (§12):** no modificar `src/` ni la lógica del videojuego, `Juego.ts` ni `estructura.txt`; no instalar
  ni actualizar dependencias; no `npm audit fix`; no servidores por LAN; no baterías prolongadas; sin commit, push,
  merge, stash, reset ni cambio de rama; no desplegar ni publicar; sin los 47 recursos; no modificar `CODEX-REPORT.md`;
  «No iniciar B2, B3 ni bloques posteriores automáticamente»; sin coautorías. «Si detectas cambios inesperados, riesgos
  nuevos o necesidades fuera del alcance autorizado, detente y consúltame.»
- **Estado:** ejecutada por Claude el 2026-12-23 (ver `CLAUDE-REPORT.md` R3); revisada por Codex (`CODEX-REPORT.md`
  R2: favorable con observaciones).
- **Aclaración del creador (M12 §4, [D-035](#d-035)):** ante un riesgo nuevo que pueda comprometer el proyecto, su
  recuperación o la seguridad del equipo, detenerse **antes** de seguir actuando y consultar.

### D-020

- **Fecha:** 2026-12-23 · **Referencia:** M10 §2
- **Decisión (guardián de la red):** autorizada la creación de `herramientas/comprobarViteParaRed.mjs` y los cambios
  necesarios en `package.json`. «Establece Vite 8.3.8 como versión mínima de la política de seguridad del proyecto para
  los scripts `dev:lan` y `preview:lan`.» Requisitos: comprobar la versión realmente instalada; comparación semántica
  correcta; rechazar versiones desconocidas, inválidas, inferiores al mínimo y preliminares no autorizadas; fallar de
  forma segura si no puede determinarse; mensaje en español; código de salida distinto de cero; no iniciar Vite si
  rechaza; «No considerar que cualquier versión superior es automáticamente segura»; sin consultas de red al iniciar.
- **Restricciones:** «Superar el guardián no constituye una autorización para ejecutar servidores por LAN.» «Mientras
  permanezca instalada la versión vulnerable, queda prohibido ejecutar servidores expuestos a la red.»
- **Estado:** vigente; implementada en B1.1 (D-019).

### D-021

- **Fecha:** 2026-12-23 · **Referencia:** M10 §3
- **Decisión (pruebas de seguridad, CX-03):** contemplar `--host` adicionales y repetidos, argumentos transmitidos a
  través de npm, ambas sintaxis, configuraciones alternativas con `--config`, variables de entorno, scripts encadenados,
  configuración efectiva en desarrollo, preview y Playwright, excepciones solo para los nombres oficiales, escuchas IPv4
  e IPv6, procesos por PID y árbol de procesos, y casos negativos del guardián. «Distingue las garantías de los scripts
  oficiales del proyecto de las posibilidades de ejecución manual fuera de dichos scripts. No afirmes que el guardián
  impide absolutamente cualquier exposición del servidor.»
- **Estado:** vigente; aplicada en B1.1.

### D-022

- **Fecha:** 2026-12-23 · **Referencia:** M10 §4
- **Decisión (respaldos y reversión):** autorizada la creación de S1 y la corrección de la receta de reconstrucción,
  probada «ejecutando las instrucciones extraídas del propio documento, en una ubicación nueva y vacía, sin modificar el
  repositorio original», con huellas, contenido e integridad del árbol. Autorizado «añadir una fe de erratas al respaldo
  original de la Fase 0, sin sobrescribir ni modificar los archivos existentes». «Quiero conservar una segunda copia de
  los respaldos en un dispositivo de almacenamiento independiente. No selecciones ni escribas en un dispositivo externo
  sin que yo confirme su ubicación.» Reversión preferida de B2: (1) `package.json` y `package-lock.json` desde S2;
  (2) una copia íntegra y verificada de `node_modules` preparada antes de instalar; (3) `npm ci` como alternativa si la
  copia no es viable y está autorizado; (4) verificar versiones, huellas, configuración, pruebas y escuchas locales.
  Comprobar antes el espacio y la viabilidad de copiar y restaurar `node_modules`, incluidos enlaces y archivos
  especiales.
- **Restricciones:** «Nunca utilices Git para restaurar los archivos de B2 desde HEAD, porque se perderían las
  protecciones de B1.» «No ejecutes todavía la instalación ni la reversión de B2.»
- **Estado:** vigente. S1, receta corregida, fe de erratas y prueba de viabilidad hechas en B1.1; la segunda copia,
  hecha y verificada el 2026-12-23 en el disco interno del portátil del creador ([D-032](#d-032)); S2 y la copia de
  `node_modules`, al empezar B2.

### D-023

- **Fecha:** 2026-12-23 · **Referencia:** M10 §5
- **Decisión (pruebas de B1.1):** autorizadas las pruebas unitarias nuevas y modificadas de B1.1, `npm run
  test:rapido`, verificaciones locales de desarrollo, preview y Playwright, un recorrido automatizado corto, la
  verificación de escuchas reales y cierre de procesos, y las pruebas de reconstrucción en carpetas independientes.
- **Restricciones:** «No autorizo todavía la batería completa de recorridos, las mediciones opcionales ni los
  servidores por LAN.» «Si aparece el incidente intermitente de Vitest, conserva el registro completo del fallo, la ruta
  de ejecución, las versiones y las condiciones del entorno. No ocultes el fallo repitiendo las pruebas hasta obtener
  únicamente resultados satisfactorios.»
- **Estado:** cumplida en B1.1 (D-019), **parcialmente** según el creador (M12 §4): de los dos episodios de Vitest no
  se conservó completa la salida del primer intento.
- **Aclaración del creador (M12 §4, [D-035](#d-035)):** el cumplimiento fue parcial; no reconstruir ni inventar los
  registros perdidos. En adelante, conservar desde el primer intento la salida estándar, la de errores, el código de
  salida, los argumentos y las condiciones de ejecución.

### D-024

- **Fecha:** 2026-12-23 · **Referencia:** M10 §6
- **Decisión:** «Codex revisará B1.1 antes de B2.» «Cuando termines, no continúes automáticamente con la actualización
  de Vite.» «B0 y B1 permanecerán con observaciones hasta que se revisen las correcciones correspondientes.» «CX-04 no se
  considerará definitivamente resuelto únicamente por haber escrito el procedimiento de reversión: deberá validarse su
  preparación y, cuando corresponda, su funcionamiento durante B2.»
- **Estado:** vigente.

### D-025

- **Fecha:** 2026-12-23 · **Referencia:** M10 §7
- **Decisión (diseño de B3):** «Apruebo conceptualmente el sistema de zonas protegidas declaradas en los datos de cada
  piso.» Punto de control `sala402`, con el jugador dentro, la llave en el inventario y la puerta aún protegida: El
  Inquilino puede producir manifestaciones acústicas desde las paredes, golpes, rasguños y otros efectos narrativos
  permitidos; «No puede aparecer físicamente de forma aleatoria. No puede atravesar ni desbloquear la puerta. No puede
  utilizar la presencia del jugador como autorización general de acceso. El clímax narrativo podrá autorizar una
  aparición física específica, sin conceder permisos generales de tránsito ni desbloqueo.» Conservar la compatibilidad
  con partidas guardadas y puntos de control existentes.
- **Alcance:** «Esta decisión aprueba el diseño, no la implementación de B3.»
- **Estado:** vigente; B3 pendiente de autorización.

### D-026

- **Fecha:** 2026-12-23 · **Referencia:** M10 §8
- **Decisión (diseño de B4):** aprobada conceptualmente la fórmula de consumo propuesta, con estas condiciones:
  distancia mínima de cada segmento completo; varios segmentos en un fotograma se contabilizan secuencialmente; no
  perder acercamientos intermedios al resumir una trayectoria; el movimiento exclusivo del jugador no consume; la
  planificación simula el consumo sin modificar el presupuesto persistente; solo el desplazamiento ejecutado consume;
  alejarse no devuelve presupuesto; no se reinicia en replanificaciones, pausas ni cambios de mirada; tolerancia de
  1 mm global y no acumulable; definir explícitamente el orden de actualización y las posiciones de referencia del
  jugador y la criatura.
- **Alcance:** «La implementación de B4 continúa pendiente de autorización.»
- **Estado:** vigente.

### D-027

- **Fecha:** 2026-12-23 · **Referencia:** M10 §9
- **Decisión (metodología de B8):** seis grupos de 20 ejecuciones focalizadas. Etapa A: Vite 8.3.1 + Vitest 5.0.2, 20
  con D mayúscula y 20 con d minúscula, **antes de B2**. Etapa B: Vite 8.3.8 + Vitest 5.0.2, 20 y 20, después de B2.
  Etapa C: Vite 8.3.8 + la versión de Vitest que se apruebe, 20 y 20, después de esa actualización. «Total: 120
  ejecuciones focalizadas, no 120 baterías completas.» Mantener constantes las demás condiciones y conservar registros,
  comandos, versiones, rutas y resultados individuales.
- **Restricciones:** «No ejecutes todavía estos grupos. Requerirán autorización específica.»
- **Estado:** vigente; sustituye el número de 40 corridas de D-013 (B8). Precisada por [D-036](#d-036) (M12 §5).
  Pendiente de autorización. Propuesta de adaptación de la etapa A, sin ejecutar, en `CLAUDE-REPORT.md` R6 §5
  ([D-037](#d-037)).

### D-028

- **Fecha:** 2026-12-23 · **Referencia:** M10 §10
- **Decisión:** «Adopto las severidades originales de Codex como clasificación oficial inicial de los hallazgos.
  Podrán modificarse posteriormente con evidencia suficiente y mi autorización.» (H-01 crítica; H-02, H-03, H-04
  altas; H-05 media-alta; H-06, H-07, H-08 medias; H-09 baja; y las de CX-01…CX-05 que les dio Codex.)
- **Estado:** vigente.

### D-029

- **Fecha:** 2026-12-23 · **Referencia:** M10 §10
- **Decisión (documentación):** autorizado registrar M9 como D-018 «conservando su alcance original»; actualizar D-017
  como ejecutada «sin implicar el cierre de hallazgos técnicos»; registrar las decisiones de M10 con los identificadores
  siguientes; actualizar la bitácora del proyecto; resolver CX-05 «delimitando claramente las responsabilidades de
  Claude, Codex y ChatGPT»; conservar las revisiones anteriores y sus huellas.
- **Restricciones:** «No registres decisiones que no haya tomado ni amplíes el alcance de autorizaciones anteriores.»
- **Estado:** cumplida en B1.1.

### D-030

- **Fecha:** 2026-12-23 · **Referencia:** M10 §11
- **Decisión (pendientes):** CL-01: aplazar la normalización de los 13 archivos en CRLF, sin mezclarla con B1.1.
  `medirCerraduras`: verificación prioritaria para después de B3–B6, con autorización específica. `medirDerrumbe`:
  pendiente. CL-08: «conservar el origen desconocido de AGENTS.md como tal, sin atribuir responsabilidades sin
  evidencia». Los scripts de futuros barridos deberán conservarse en el repositorio, con sus definiciones, semillas
  cuando correspondan y condiciones de reproducción. «Los commits los realizaré personalmente.»
- **Estado:** vigente.

### D-031

- **Fecha:** 2026-12-23 · **Referencia:** M11
- **Contexto que dio el creador:** «ChatGPT ha revisado `CHATGPT-REVIEW.md` R3 y `CLAUDE-REPORT.md` R3. La revisión
  documental de B1.1 es favorable, pero ningún hallazgo queda cerrado hasta la auditoría independiente de Codex.» «El
  descubrimiento de que el repositorio y todos los respaldos están en la misma USB FAT32 constituye un riesgo
  prioritario.»
- **Decisión:** «Autorizo exclusivamente una intervención de respaldo del estado actual, posterior a B1.1.» Una
  instantánea nueva con todos los cambios legítimos de la Fase 0, B1 y B1.1, «No denominarla S2, porque S2 se creará
  inmediatamente antes de B2». Conservar intactos los respaldos anteriores. Incluir archivos nuevos y modificados,
  informes, decisiones, evidencias y configuraciones. Conservar lo necesario para reconstruir, «incluyendo la base de
  Git requerida». Excluir secretos, credenciales y archivos ajenos al proyecto. `estructura.txt` aparte y sin
  modificar. Verificar SHA-256. Probar la reconstrucción en una ubicación independiente del directorio de trabajo.
  Documentar las diferencias de los 13 archivos CRLF. Informar tamaño, ubicación y contenido exacto. Preparar
  instrucciones para copiarla a otro dispositivo y verificarla allí.
- **Restricciones:** «No escribas en otro dispositivo ni subas información a servicios externos sin mi autorización.»
  «No modifiques el código, las pruebas, las dependencias ni las configuraciones existentes.» «No ejecutes servidores,
  baterías de pruebas, instalaciones ni operaciones de Git que modifiquen el repositorio.» «No inicies B2, B3 ni B8.»
  «Registra únicamente esta autorización y su resultado en los documentos de colaboración correspondientes,
  conservando las revisiones anteriores.» «Cuando termines, detente. El siguiente paso será la auditoría independiente
  de Codex.»
- **Estado:** ejecutada por Claude el 2026-12-23: `D:\Respaldos\LasParedesOyen\2026-12-23-post-B1.1\` (ver
  `CLAUDE-REPORT.md` R4). La segunda copia se hizo después, con M12 ([D-032](#d-032)).

### D-032

- **Fecha:** 2026-12-23 · **Referencia:** M12 §2 y respuestas del creador a las preguntas de Claude en M12
- **Decisión (segunda copia independiente, CX-08):** establecer una segunda copia permanente de los respaldos, antes
  de modificar código o configuraciones, en `C:\ElMundoDeManu_GameStudio\Respaldos\LasParedesOyen\`. El creador
  pidió confirmar el equipo antes de escribir en otro dispositivo («No asumas que el equipo actual es mi portátil
  personal. Confírmalo conmigo antes de escribir en otro dispositivo.») y confirmó: «Sí, es mi portátil». Inventario
  complementario de los tres respaldos sin modificar los archivos históricos: todas las rutas relativas, el número
  exacto de archivos, tamaños, SHA-256, huellas de los propios manifiestos y detección de faltantes, sobrantes y
  duplicados; cualquier error, con un código de salida distinto de cero. Validarlo con copias desechables, incluidas
  una incompleta y una alterada, conservando intactas las tres instantáneas. Proponer un respaldo complementario de
  los documentos posteriores a las 07:59 y del stash; el creador respondió «Sí, créala» (documentos) y «Sí,
  inclúyelo» (el stash, como `bundle` y parche de solo lectura).
- **Restricciones:** «No apliques, elimines ni modifiques el stash. No lo incorpores a un respaldo externo sin mi
  autorización específica.» «No subas información a servicios externos.» «Si todavía no puedo disponer de una segunda
  copia independiente, detente antes de implementar los cambios de B1.2.»
- **Estado:** ejecutada por Claude el 2026-12-23 (ver `CLAUDE-REPORT.md` R5): inventario y verificador, complemento
  de documentos y stash, copia a `C:` verificada y reconstruida desde allí. El verificador quedó también en
  `herramientas/verificarRespaldos.mjs` (CX-08, [D-033](#d-033)). El creador reconoce la segunda copia y la protección
  del stash (M13 §5, [D-039](#d-039)).

### D-033

- **Fecha:** 2026-12-23 · **Referencia:** M12 §3, §6 y §7
- **Decisión (B1.2):** «Una vez asegurada y verificada la segunda copia independiente, autorizo exclusivamente las
  siguientes correcciones»:
  - **CX-06:** eliminar la dependencia de la marca global; separar las funciones puras de validación del punto de
    entrada ejecutable; que la línea de comandos siempre ejecute la comprobación y nunca devuelva éxito sin haberla
    hecho; pruebas independientes de los códigos 0, 1 y 2, sin calcular el resultado esperado con la función bajo
    prueba; sustitutos inofensivos que muestren que, ante un rechazo o un error, no se alcanza el segundo paso.
  - **CX-07:** un lanzador que resuelva y compruebe la ruta física del ejecutable de la instalación aprobada; el
    ejecutable comprobado y el ejecutado deben ser el mismo; cubrir instalaciones incompletas, binario ausente, rutas
    con espacios, otro directorio de trabajo, resoluciones discordantes, lanzadores alternativos, enlaces y
    ambigüedades. «No afirmes que esto demuestra la integridad criptográfica de toda la instalación.»
  - **CX-02/CX-03:** mantener deshabilitadas las entradas de red; la versión aprobada y el permiso de exposición a la
    red, condiciones independientes. «Durante B1.2 no autorizo ninguna ejecución por LAN, incluso si las pruebas
    utilizan una versión ficticia aprobada.» Reforzar los lanzadores con argumentos controlados y configuración
    explícita. «No quiero construir un analizador universal de comandos de Windows»: una arquitectura simple,
    mantenible y restrictiva ante lo desconocido. Incorporar los casos negativos de Codex (argumentos duplicados,
    scripts indirectos, `.cmd`, diferencias de mayúsculas, comandos encadenados, configuraciones alternativas).
    Revisar `webServer.env`, puerto único y `strictPort`, configuración efectiva de desarrollo y preview,
    WebSocket/HMR, variables heredadas y los pasos `pre`/`post` de npm. Si es viable, la segunda capa en la
    configuración de Vite (evaluando `configResolved`, `configureServer` y `configurePreviewServer`), sin bloquear
    las compilaciones normales y conservando el comportamiento de preview sin compilación previa. Documentar los
    límites reales, sin presentar el sistema como invulnerable.
  - **CX-08:** completar el verificador de respaldos con los requisitos de D-032; la falta de un manifiesto o de un
    archivo de reconstrucción debe dar un fallo inequívoco. No sobrescribir respaldos históricos.
- **Pruebas autorizadas (§6):** unitarias focalizadas; negativas con sustitutos inofensivos; comprobaciones de
  respaldos en copias desechables; **una** `npm run test:rapido`; **un** recorrido `ratonLibre`; comprobaciones de
  escucha local de desarrollo, preview y Playwright limitadas a `127.0.0.1` (IPv4/IPv6, PID, descendientes y cierre
  completo). «Si una prueba falla, conserva su evidencia. Puedes corregir defectos directamente relacionados con B1.2,
  pero no repetir pruebas indiscriminadamente ni ampliar el alcance sin consultarme.»
- **Restricciones (§7):** no modificar `src/`, `Juego.ts`, `estructura.txt` ni las partidas guardadas; no
  modificar ni instalar dependencias; no actualizar Vite ni Vitest; no `npm audit fix`; no iniciar servidores LAN;
  no iniciar B2, B3, B4 ni B8; no ejecutar las mediciones opcionales; no incorporar recursos externos; no realizar
  commits, push, merge, stash, reset ni cambios de rama; no publicar ni desplegar; no agregar coautorías automáticas;
  no cerrar hallazgos adicionales sin aprobación del creador. «Cuando termines B1.2, detente y espera mi
  autorización. Codex realizará una revisión focalizada.»
- **Bitácora:** el creador respondió «Sí, actualízala» a la pregunta de Claude sobre `05-ESTADO-DEL-PROYECTO.md`
  (una fila nueva, la fecha y la nota de «Cómo se trabaja» sobre los lanzadores, sin reescribir filas antiguas).
- **Estado:** ejecutada por Claude el 2026-12-23 (ver `CLAUDE-REPORT.md` R5); pendiente de la revisión focalizada de
  Codex. El creador la reconoce como **implementada, pero todavía no completamente validada** (M13): no revertirla ni
  actualizar dependencias para intentar resolver CL-04 sin evidencia suficiente ([D-037](#d-037)).

### D-034

- **Fecha:** 2026-12-23 · **Referencia:** M12 §1
- **Decisión (hallazgos):** aceptar CX-06, CX-07 y CX-08 como hallazgos abiertos de severidad media. CX-03 sigue
  abierto. CX-04 sigue preparado, pendiente de validarse en B2. H-01 sigue crítico y abierto. CL-04 sigue abierto. Se
  reconoce la corrección verificada de CX-01, CX-05, CL-05 y CL-07, conservando sus antecedentes y limitaciones. No
  habilitar la red solo porque esté instalada una Vite aprobada. Sin recursos de Poly Haven. Sin funciones nuevas del
  juego.
- **Estado:** vigente.

### D-035

- **Fecha:** 2026-12-23 · **Referencia:** M12 §4
- **Decisión (protocolo):** registrar en este archivo las autorizaciones de M12; aclarar [D-019](#d-019) (detenerse
  ante un riesgo nuevo antes de seguir actuando y consultar) y [D-023](#d-023) (cumplimiento parcial; no reconstruir
  ni inventar registros perdidos). En las pruebas futuras, conservar desde el primer intento la salida estándar, la de
  errores, el código de salida, los argumentos y las condiciones de ejecución. `CLAUDE-REPORT.md` pasa a R5,
  conservando R4 intacta en el historial; `CHATGPT-REVIEW.md` pasa a R4, consolidando las recomendaciones adoptadas
  con su atribución correcta y conservando R3. No modificar `CODEX-REPORT.md` ni sus evidencias.
- **Estado:** cumplida por Claude en B1.2 (D-033).

### D-036

- **Fecha:** 2026-12-23 · **Referencia:** M12 §5
- **Decisión (diseño de B8, aceptado conceptualmente):** etapa A, 40 ejecuciones antes de B2; etapa B, 40 tras la
  actualización de Vite; etapa C, 40 tras una actualización separada de Vitest. Condiciones constantes, procesos
  nuevos, la misma semilla y el orden `D:`/`d:` alternado. Registrar los fallos sin sustituirlos. La comparación
  FAT32 frente a NTFS es un experimento aparte.
- **Restricciones:** no ejecutar todavía ninguna de las 120.
- **Estado:** vigente; precisa [D-027](#d-027). Pendiente de autorización. Propuesta de adaptación de la etapa A en
  `CLAUDE-REPORT.md` R6 §5 ([D-037](#d-037)).

### D-037

- **Fecha:** 2026-12-23 · **Referencia:** M13 §1, §2 y §3
- **Contexto:** «Acepto los resultados de la segunda copia independiente y reconozco que B1.2 está implementado, pero
  todavía no completamente validado.» «No quiero revertir B1.2 ni actualizar dependencias para intentar solucionar
  CL-04 sin evidencia suficiente.»
- **Decisión (suite unitaria en serie, opción A de R5 §10):** «una única ejecución de la suite unitaria completa en
  serie: `npm run test:unit -- --no-file-parallelism`». Antes, verificar que el script transmite el argumento a Vitest
  y que incluye los 54 archivos. Conservar la versión de Node.js, Vite 8.3.1, Vitest 5.0.2, la ubicación en `D:`, la
  configuración, los archivos de prueba y las condiciones del entorno, salvo el paralelismo entre archivos. No
  modificar permanentemente la configuración de Vitest ni los scripts. Registrar desde el primer momento el comando, el
  directorio y su ruta física, las versiones, las horas, los procesos y trabajadores cuando sea posible, las salidas
  completas, el código, los archivos recogidos y ejecutados, los resultados por tipo, la duración y el estado de las
  cachés antes y después. «Si falla, conserva toda la evidencia y no repitas la ejecución sin autorización.»
- **Decisión (compilación, §2):** «una única ejecución de `npm run build`», comprobando antes que el script no instala
  dependencias, no publica, no despliega y no inicia servidores; conservar la salida íntegra, el código, la duración,
  las advertencias y el inventario de lo generado. Si la suite falla, no corregir nada sin consultar; la compilación
  puede completarse como comprobación independiente, salvo un riesgo nuevo. No modificar archivos fuente para eliminar
  advertencias.
- **Decisión (CL-04 y B8-A, §3):** mantener CL-04 abierto, sin atribuir todavía su causa exclusivamente al paralelismo,
  a los archivos nuevos, a Vitest, a Vite, a Node.js, a FAT32 ni a la normalización de rutas; «la primera ejecución
  paralela consiguió recoger las pruebas», dato que se conserva. Preparar **solo** una propuesta documental para adaptar
  B8-A que distinga el conjunto fijo, `D:` frente a `d:`, serie frente a paralelo, la configuración de trabajadores,
  archivos antiguos frente a nuevos y la comparación tras las actualizaciones, sin mezclar variables sin justificar el
  diseño. No ejecutar ninguna de las 120 corridas. No reiniciar el equipo, no limpiar las cachés y no trasladar el
  repositorio a `C:`.
- **Restricciones (§6):** no modificar `src/`, `Juego.ts`, `estructura.txt`, las partidas guardadas, las pruebas ni sus
  expectativas, ni las dependencias; no actualizar Vite ni Vitest; no `npm audit fix`; no limpiar cachés; no iniciar
  servidores LAN; no iniciar B2, B3 ni B8; no incorporar recursos externos; no realizar commits, push, merge, stash,
  reset ni cambios de rama; no publicar ni desplegar; no cerrar hallazgos sin aprobación. «Cuando termines, detente y
  espera mi autorización.»
- **Respuestas del creador durante la intervención:** a la pregunta de Claude sobre la carpeta `Poly Haven/` (47
  archivos, 2,6 GB) que apareció en la raíz del repositorio mientras arrancaba la suite, «Sí, la copié yo»; a cómo seguir,
  «Documenta como afectada» (la corrida queda como fallida, con esa copia simultánea a la misma memoria como posible
  confusor, y no se repite).
- **Estado:** ejecutada por Claude el 2026-12-23 (ver `CLAUDE-REPORT.md` R6): la suite en serie **falló** (54 de 54
  archivos sin pruebas recogidas, firma de CL-04) y no se repitió; la compilación terminó con código 0. Propuesta de
  B8-A en R6 §5, pendiente de autorización.

### D-038

- **Fecha:** 2026-12-23 · **Referencia:** M13 §4
- **Decisión (documentación):** corregir las dos referencias a «portátil prestado» de `docs/05-ESTADO-DEL-PROYECTO.md`,
  «puesto que el equipo actual es mi portátil personal». Registrar en este archivo las autorizaciones de M13.
  `CLAUDE-REPORT.md` pasa a R6, conservando R5 íntegra en el historial. Actualizar la bitácora y el índice del
  historial exclusivamente con los resultados de esta intervención. Conservar los informes y las evidencias de Codex
  sin modificarlos. Dejar R6 preparado para la revisión independiente de Codex.
- **Estado:** cumplida por Claude el 2026-12-23 (ver `CLAUDE-REPORT.md` R6).

### D-039

- **Fecha:** 2026-12-23 · **Referencia:** M13 §5
- **Decisión (respaldos):** el creador reconoce la segunda copia independiente en `C:` y la protección del stash. No
  modificar los cuatro respaldos existentes. Preparar una propuesta de instantánea posterior a B1.2 (herramientas,
  pruebas, configuraciones y documentos nuevos); «La creación de esa instantánea quedará pendiente de mi autorización
  tras la revisión de Codex.»
- **Estado:** propuesta en `CLAUDE-REPORT.md` R6 §6; creación pendiente de autorización tras la revisión de Codex.

### D-040

- **Fecha:** 2026-12-23 · **Referencia:** M14 (revisión de ChatGPT de la R6)
- **Decisiones:**
  - **Poly Haven:** añadir `/Poly Haven/` al `.gitignore`; conservar los 47 archivos originales en su ubicación; no
    eliminarlos, moverlos, extraerlos ni incorporarlos todavía al juego; comprobar que quedan fuera de Git y de los
    respaldos del repositorio.
  - **CL-04:** «una única ejecución directa desde la ruta canónica D:, sin npm ni npx»:
    `node node_modules/vitest/vitest.mjs run --config pruebas/vitest.config.ts --no-file-parallelism`. «Si falla,
    conserva la evidencia y no repitas indefinidamente las pruebas.» Se **aplazan** las 120 corridas de B8 y los
    experimentos adicionales; CL-04 sigue abierto; «Esta investigación no debe bloquear indefinidamente el desarrollo.»
  - **Cierre de B1.2:** actualizar las instrucciones de pruebas para reflejar su estado real; preparar una revisión
    breve y focalizada de Codex sobre R5, R6 y esta intervención; después, la instantánea post-B1.2 en `D:` y `C:` con
    las herramientas existentes («No quiero crear más sistemas de respaldo ni ampliar innecesariamente el protocolo»).
  - **B2:** preparar la actualización aislada de Vite a una versión segura y compatible, comprobando los avisos vigentes
    y las dependencias transitivas. «No instales todavía hasta recibir mi autorización.» La LAN sigue bloqueada.
  - **Desarrollo:** empezar B3–B7 justo después de B2 y preparar un primer sprint de mejoras visuales aislado, aunque
    CL-04 siga abierto. Prioridades: la IA de El Inquilino (navegación, animaciones, comportamiento), aprovechar los 47
    recursos de Poly Haven, modelos GLB y materiales PBR optimizados, realismo arquitectónico, mobiliario y objetos
    interactivos, iluminación y sombras, terror psicológico, sonido, rendimiento en PC y Android, narrativa y
    jugabilidad. Entregas pequeñas, funcionales y jugables.
  - **Metodología:** orientativamente, 70 % desarrollo, 20 % pruebas y correcciones, 10 % documentación y auditorías.
    Informes concisos (cambios, resultados, riesgos y decisiones). Codex revisa los cambios relevantes sin repetir
    auditorías integrales innecesarias. No cerrar hallazgos sin evidencia ni ocultar errores.
- **Restricciones de esta entrega:** solo Poly Haven, la corrida directa y la documentación; sin commits, push,
  despliegues, actualizaciones de dependencias ni modificaciones funcionales.
- **Relación con D-034:** «Sin recursos de Poly Haven» queda superado como dirección (los recursos son ahora una
  prioridad), pero incorporarlos sigue pendiente de autorización.
- **Estado:** ejecutada por Claude el 2026-12-23 (ver `CLAUDE-REPORT.md` R7). La corrida directa **falló** (CL-04).
  B2 y el sprint visual, propuestos; los autorizó M15 (D-041).

### D-041

- **Fecha:** 2026-12-23 · **Referencia:** M15
- **Decisiones:** «Autorizo finalizar la estabilización y comenzar inmediatamente el desarrollo activo… No quiero otra
  intervención dedicada exclusivamente a planificación o documentación.»
  - **Instantánea post-B1.2** en `D:` y `C:` con la receta existente y las recomendaciones de Codex R3; documentos y
    evidencias actuales; sin Poly Haven, `dist/`, generados ni credenciales; verificar los cinco respaldos y la
    reconstrucción. «No crees nuevas herramientas ni sistemas de respaldo.»
  - **B2:** Vite 8.3.8 exacta, condicionada a S2 (estado actual y copia completa de `node_modules`), Vitest 5.0.2,
    transitivas reales, `npm audit` sin `fix`, tipos, build, servidores locales y bloqueo LAN, diagnóstico en 0,
    `ratonLibre` y los recorridos pertinentes. «Si aparece una regresión atribuible a B2, utiliza la reversión
    preparada y detente.» CL-04 sigue abierto; no repetir Vitest ni las 120 corridas de B8.
  - **Sprint «Un apartamento amueblado de verdad»**, sin volver a preguntar tras validar B2: empezar por el sofá y el
    televisor del 401; originales de Poly Haven con licencia y procedencia comprobadas, conversión con Blender a GLB
    PBR, originales intactos, texturas de 512 o 1024, sin armas ni dependencias nuevas; carga bajo demanda,
    reutilización y liberación; el mueble provisional como respaldo; colisiones estables antes, durante y después de la
    carga. Comprobar la entrada y salida del 401, la medición, la radio y las pilas, el diario, la llave del 402, las
    colisiones y rutas, las interacciones y la compatibilidad de las partidas. Primera dinámica: un televisor viejo con
    interferencias, sonido y variaciones de luz irregulares, al servicio del terror psicológico, con emisivos para las
    calidades bajas, sin parpadeos rápidos ni intensos y con la opción de reducir efectos. Ampliar (cama gótica, mesa,
    reloj de pie, silla de ruedas, grabadora) solo si funciona y rinde, con coherencia: «No incorpores todos los
    modelos indiscriminadamente.»
  - **Rendimiento:** medir antes y después en condiciones comparables; 60 FPS en PC, 30 estables en Android, 6–8 MB de
    recursos para el apartamento, compatibilidad con Baja y Media; si Android no se prueba en un equipo, decirlo.
  - **Autonomía:** código, recursos, herramientas de conversión y pruebas del sprint; corregir sin preguntar los
    defectos propios; detenerse solo ante un problema crítico de seguridad, pérdida de datos, incompatibilidad grave,
    regresión sin solución o una ampliación considerable del alcance.
- **Restricciones:** «Mantener Juego.ts en un máximo de 700 líneas. No modificar estructura.txt. No desbloquear LAN. No
  actualizar Vitest. No ejecutar npm audit fix. No modificar los respaldos históricos. No realizar commits, push, merge,
  stash, reset ni cambios de rama. No publicar ni desplegar. No agregar coautorías automáticas. No modificar los
  informes de Codex. No mezclar todavía las correcciones B3–B7 con este sprint visual.»
- **Relación con D-034 y D-040:** los recursos de Poly Haven ya se incorporan (convertidos; los originales no se tocan).
- **Estado:** ejecutada por Claude el 2026-12-23 (ver `CLAUDE-REPORT.md` R8): instantánea hecha y verificada; B2
  aceptado; sofá y televisor del 401 con su dinámica, probados caminando (3/3 nuevas y 18/18 relacionadas) y medidos
  (0,48 MB). Pendiente: Android en un equipo físico, la ampliación a otros muebles y la validación del creador.
  La validó en M16 (D-042).

### D-042

- **Fecha:** 2026-12-23 · **Referencia:** M16
- **Validación de M15:** el sofá queda descubierto, con su modelo; la silueta del televisor se queda como terror
  psicológico sutil; se mantiene «Reducir destellos».
- **Decisiones:**
  - El televisor puede reaccionar también a la actividad de El Inquilino dentro de las paredes, «pero de manera ambigua
    e irregular. No debe revelar su posición exacta ni convertirse en un detector infalible».
  - Completar el 401 con la cama gótica, la mesa, el reloj de pie, la silla de ruedas y la grabadora, adaptando
    medidas, materiales, orientación y colisiones. «No deformes los modelos para obligarlos a encajar. Si alguno no
    resulta adecuado, busca una solución coherente o reserva ese recurso para otro apartamento.» Originales de Poly
    Haven intactos y solo derivados optimizados; carga bajo demanda, PBR, liberación y respaldo visual.
  - Realismo progresivo: materiales, humedad, desgaste, luz, disposición, detalles, sonido y abandono. «Quiero que
    transmita la sensación de que allí vivieron personas.»
  - El reloj de pie como siguiente dinámica, «siempre que el recurso sea adecuado»: «un péndulo animado, sonido
    espacial y algún comportamiento paranormal sutil, como detenerse inexplicablemente».
  - Preparar los muebles para eventos futuros, «pero no introduzcas todavía desplazamientos que puedan bloquear al
    jugador».
  - Distinguir en la grabadora la estática del televisor de la de la radio.
  - Medir el tirón del primer vistazo. Web y Android, Baja y Media. Comprobar las colisiones, la medición, la radio,
    las pilas, el diario y la llave del 402. Tipos, build y los recorridos pertinentes. «No repitas Vitest ni B8
    durante esta intervención.»
  - **Autonomía:** los cambios del sprint y la corrección de los defectos propios, sin preguntar por cada modelo,
    material o ajuste visual.
  - **Entrega:** versión jugable, capturas comparativas, rendimiento medido e informe breve. «No quiero regresar a una
    etapa de documentación interminable.»
- **Restricciones:** las de D-041 sobre Git, dependencias, respaldos, LAN, publicación, `estructura.txt` y `Juego.ts`.
  «No mezcles todavía las correcciones generales de IA B3–B7 con esta renovación.»
- **Estado:** ejecutada por Claude el 2026-12-23 (ver `CLAUDE-REPORT.md` R9):
  - los seis modelos (los cinco y una ratonera), a escala 1;
  - el reloj, con péndulo visible por una ventanita que se agregó (el tronco del modelo es macizo);
  - el televisor ambiguo y la estática del televisor;
  - el tirón corregido en su causa.

  Probado con `apartamento401` (4/4, dos veces) y con 21/21 recorridos relacionados. Pendiente:
  - Android en un equipo físico;
  - el realismo de paredes, pisos y luz;
  - la validación del creador.

  La validó en M17 (D-043).

### D-043

- **Fecha:** 2026-12-23 · **Referencia:** M17
- **Validación de M16:** aprueba la ventanita del péndulo, el televisor ambiguo, la silla de ruedas vacía de cara a
  la pared, la ratonera y la distribución de los muebles.
- **Decisiones:**
  - Primero, «si todavía están presentes», corregir CX-09 (cerrar los ImageBitmap al irse el último dueño, sin
    cierres prematuros ni repetidos), CX-10 (validar la carga y decodificación de texturas antes de reemplazar el
    mueble provisional), CX-11 (la orientación vertical de la silueta del televisor) y que el sonido del televisor
    no empiece al preparar el fondo del menú.
  - Renovar el 401 «como un apartamento antiguo y abandonado de Colombia, sin perder su identidad narrativa»:
    - paredes con PBR, papel envejecido, humedad, descascarado, grietas, sin repetición visible y con normales;
    - pisos de baldosa realista con juntas, desgaste, suciedad, variación de rugosidad y polvo en las esquinas;
    - techos con goteras, pintura descascarada y detalles alrededor de lo eléctrico;
    - marcos, zócalos, interruptores, tomas, cables y otros detalles pequeños.
  - Luz mejorada de forma progresiva: sombras de contacto, respuesta a la linterna, bombillos, contraste y
    exposición, profundidad, el televisor integrado. «No quiero oscuridad excesiva utilizada para ocultar defectos
    gráficos.» Escalable por calidad, con «Reducir destellos» y la precompilación de M16, sin tirones nuevos.
  - Recursos al estilo de Poly Haven (CC0), originales intactos, procedencia y licencia verificadas, derivados
    optimizados y reutilizables. Sin dependencias nuevas sin autorización. 512 en Baja y 1024 en Media, cuidando la
    memoria de la GPU.
  - Medir el rendimiento (tiempo por cuadro, tirones, dibujos, triángulos, texturas, memoria), la liberación al
    cambiar de piso y la estabilidad al entrar varias veces. 60 FPS en PC y 30 en Android; no afirmar lo de Android
    sin probarlo en un equipo físico.
  - Validar con tipos, build y los recorridos pertinentes: colisiones, interacciones, guardado y narrativa. «No
    repitas Vitest ni B8.»
  - **Autonomía:** los cambios de M17 y la corrección de los defectos propios.
  - **Entrega:** actualización jugable, capturas comparativas desde las mismas posiciones, rendimiento medido e
    informe conciso; el 401 queda como referencia visual y técnica. «Continúa desarrollando. No quiero una
    intervención dedicada exclusivamente a documentación.»
- **Restricciones:** las de D-041 y D-042 (Git, `Juego.ts` ≤ 700, `estructura.txt`, LAN, Vitest, `npm audit fix`,
  respaldos, publicación, coautorías, informes de Codex). «No modifiques todavía la lógica general de El Inquilino
  correspondiente a B3–B7.»
- **Estado:** ejecutada por Claude el 2026-12-23 (ver `CLAUDE-REPORT.md` R10):
  - CX-09, CX-10, CX-11 y el televisor callado en el menú;
  - el 401 antiguo, con texturas de ambientCG (CC0; la carpeta se llama `Poly Haven/` pero los zips son de
    ambientCG), desgaste, detalles eléctricos y rosetas;
  - dos defectos de liberación de memoria encontrados al validar, corregidos.

  Probado con `realismo401` (5/5) y con 32/32 recorridos relacionados. Pendiente:
  - Android en un equipo físico;
  - el tirón del primer vistazo a la sala (32–37 ms) y un costo por cuadro de hasta unos 2 ms en Media;
  - la exposición y el contraste, que no se tocaron;
  - la validación del creador.

  La validó en M18 (D-044).

### D-044

- **Fecha:** 2026-12-23 · **Referencia:** M18
- **Decisiones:**
  - **Correcciones primero:** CX-12 («manejo seguro de excepciones y `try/finally`»; el mobiliario provisional se queda
    si falla una carga o una precompilación), CX-13 (una sola preparación costosa por fotograma dibujado) y CX-14
    («conservando las transformaciones originales de los modelos» y aislando lo aleatorio en las pruebas). Conservar
    CX-09, CX-10 y CX-11.
  - **Optimización:** bajar el tirón de la sala, agrupar y reutilizar, evitar dibujos y memoria innecesarios, con los
    perfiles de PC y Android. «No sacrifiques la calidad visual indiscriminadamente para aumentar los FPS.»
  - **401:** reemplazar el objeto blanco del baño; sanitarios, espejo y tuberías; marcos; decoración de un apartamento
    colombiano antiguo; grietas y humedad naturales; aclarar lo demasiado oscuro. «La oscuridad debe generar terror,
    pero no impedir que el jugador distinga el entorno.» Sin iluminarlo en exceso.
  - **Los pasos en granito, aprobados,** pero «conserva el equilibrio de dificultad y evita que el cambio reduzca
    injustificadamente la capacidad de detección de El Inquilino».
  - **Autonomía:** decisiones artísticas y técnicas razonables dentro del alcance, «sin solicitar autorización para cada
    pequeño detalle».
- **Restricciones:** «No modifiques todavía las reglas centrales de persecución ni la progresión narrativa.» «No
  ejecutes Vitest ni B8 por ahora.» Sin commits, push, merge, despliegues ni cambios de dependencias; se conservan el
  stash, la narrativa, las partidas guardadas y los controles. Siguen las de D-041 a D-043.
- **Estado:** ejecutada por Claude el 2026-12-23 (ver `CLAUDE-REPORT.md` R11). Pendiente:
  - un Android físico;
  - la revisión de Codex (su R3 no contiene CX-12, CX-13 ni CX-14);
  - la validación del creador.

  La aceptó en M19 (D-045) «como implementación terminada, pendiente de validación integral e independiente».

### D-045

- **Fecha:** 2026-12-23 · **Referencia:** M19
- **Decisiones:**
  - **Estado de M18:** aceptado «como implementación terminada, pendiente de validación integral e independiente». CX-09 a
    CX-14 quedan «corregidos por Claude, pendientes de revisión de Codex». «No registres 104/104 pruebas superadas sobre
    el código final de M18.»
  - **Pruebas:** «A partir de M19, ejecutaremos todos los recorridos ordinarios al cierre de cada sprint» (todos menos
    `medirCerraduras` y `medirDerrumbe`). Si algo falla y se cambia el código, se repite la batería completa; se conservan
    los dos resultados.
  - **Android:** medir en su Realme C55 (Android 15) con una copia de prueba por ADB. Meta: 30 FPS sostenidos en Baja, sin
    cierres ni degradación excesiva. Sin publicar en Google Play, sin servidores por LAN y sin tocar dependencias ni firma.
    El 2026-12-24 confirmó que conectó el teléfono.
  - **401:** sábanas con pliegues y siluetas coherentes; revisar la claridad del baño y del dormitorio sin subir la
    iluminación global.
  - **402:** trasladar el estándar visual «una vez obtenida una referencia de rendimiento aceptable», con identidad
    propia, respetando «las cerraduras, las pistas, el encierro, las manifestaciones acústicas y los acontecimientos
    narrativos».
  - **Interacciones:** dos como máximo, pequeñas, sin efecto en la progresión, las pistas, las rutas ni las partidas.
  - **Autonomía:** «No necesitas consultarme por cada detalle decorativo o decisión técnica menor.»
- **Restricciones:** «No implementes todavía B3–B7 ni modifiques las reglas centrales de El Inquilino.» Sin Vitest ni B8.
  Sin commits, push, merge, stash, reset, cambios de rama, despliegues ni publicaciones. No modificar `CODEX-REPORT.md`,
  `estructura.txt`, las dependencias ni `Juego.ts`. Sin coautorías automáticas. Ningún recurso externo sin comprobar su
  licencia y procedencia.
- **Estado:** ejecutada por Claude el 2026-12-24 (ver `CLAUDE-REPORT.md` R12). Pendiente: la revisión de Codex y la
  validación del creador.

### D-046

- **Fecha:** 2026-12-24 · **Referencia:** M20
- **Decisiones:**
  - **Revisión de Codex, según el creador** (instantánea de 337 archivos, SHA-256 `85b22876…42befc5a`, anterior al final
    de M19): CX-09, CX-10, CX-11 y CX-13 verificados; CX-12 y CX-14 parciales; **CX-15 nuevo, prioridad alta** (una
    excepción en `initTexture` puede detener el bucle). Corregir CX-15 y completar CX-14 separando «el azar decorativo del
    azar del director», sin desactivar «acontecimientos legítimos del juego únicamente para conseguir pruebas verdes».
  - **Android:** explicar y bajar la carga, sin esperas indefinidas ni «una pantalla de carga artificial»; quitar el
    bloqueo del eco; repartir el cambio de piso sin que se entre a un nivel incompleto; mejorar la nitidez; evaluar un
    límite de 30 FPS **opcional**. «No declares satisfactorio el comportamiento térmico.» Las próximas pruebas, con el
    teléfono frío, preferiblemente sin cargar, y parando ante advertencias térmicas importantes.
  - **Enigma acústico del 402: autorizado,** con alternativa para quien no oye. «Prefiero que sea una experiencia
    complementaria, no un nuevo requisito obligatorio.»
  - **La figura cubierta que cambia de sitio: autorizada,** poco frecuente, nunca a la vista, sin estorbar y con azar
    independiente del director.
  - **402 sin linterna:** que se reconozca mínimamente la habitación, sin subir la luz global.
  - **Escondites, respiración y muebles ruidosos: solo propuesta.** «Todavía no autorizo modificar las reglas centrales de
    la criatura ni implementar los escondites funcionales.»
  - **Complementos de Android** (voz y pantalla de inicio): preparar y verificar en una copia aislada; cambiar lo
    versionado requiere otra autorización.
- **Restricciones:** Sin Vitest ni B8. Sin `medirCerraduras` ni `medirDerrumbe`. Si el código cambia tras la batería, se
  repite. No modificar `CODEX-REPORT.md`, `estructura.txt`, `Juego.ts` ni las dependencias. Sin commits, push, merge,
  stash, reset, cambios de rama, publicaciones ni despliegues. Sin coautorías automáticas.
- **Estado:** ejecutada por Claude el 2026-12-24 (ver `CLAUDE-REPORT.md` R13). Pendiente: la sesión con el teléfono frío,
  la revisión de Codex, la decisión sobre los complementos y sobre la propuesta de escondites, y la validación del creador.

### D-047

- **Fecha:** 2026-12-24 · **Referencia:** M21
- **Decisiones:**
  - **Orden:** leer primero el informe de Codex. Medir M20 en el Realme C55 «antes de incorporar las nuevas mecánicas», y
    corregir antes la instrumentación (CX-16). Comparar M19 con M20 y Baja con Baja a 30 FPS.
  - **Cambio de piso:** si empeora en el teléfono, identificar la causa o revertir solo esa modificación.
  - **Consumo:** «No declares una mejora de consumo energético únicamente a partir de los FPS o la temperatura.»
  - **Android: autorizado** actualizar «exclusivamente» `android/capacitor.settings.gradle` y
    `android/app/capacitor.build.gradle` para la voz y la pantalla de inicio.
  - **Correcciones:** CX-17 y las que justifique la revisión de Codex, sin refactorización general.
  - **E1: autorizado «exclusivamente el primer prototipo»:** debajo de la sábana de la mesa del 402, solo en desarrollo y
    desactivado en producción, con una atenuación acústica opcional y un modo escondido. Sin invulnerabilidad, sin cancelar
    la persecución, sin guardarse adentro, prohibido en escenas protegidas, con salida segura y sin teletransporte.
  - **No autorizado todavía:** que la criatura aprenda los escondites, más escondites, muebles ruidosos, señuelos nuevos,
    cambios de dificultad y cambios en la persecución. «Primero quiero probar personalmente si esconderse aporta tensión
    real.»
- **Restricciones:** Sin Vitest ni B8, `medirCerraduras` ni `medirDerrumbe`. Conservar `directorNormal`, `Juego.ts`,
  `estructura.txt`, `package.json` y `package-lock.json`. No modificar `CODEX-REPORT.md`. Sin commits, push, merge, stash,
  reset, cambios de rama, publicaciones ni despliegues. Sin coautorías automáticas.
- **Estado:** la primera parte, hecha; la medición en el teléfono quedó suspendida y el orden cambió (D-048).

### D-048

- **Fecha:** 2026-12-25 · **Referencia:** M21, cambio de orden
- **Decisiones:**
  - **Realme C55:** suspender las pruebas físicas por hoy, por la advertencia térmica severa. Conservar las evidencias.
    **CX-16 sigue abierto.** «No hagas más pruebas físicas en el Realme por ahora.»
  - **Escondite del 402:** «Autorizo el desarrollo del primer prototipo funcional», siguiendo E1. Un solo escondite debajo
    de una mesa, con vista limitada, miedo, sonido espacial, detección con las reglas vigentes de la criatura, PC y táctil,
    accesibilidad, y compatible con guardar, morir, perseguir y las escenas. «No quiero un escondite que garantice la
    supervivencia.»
  - **Autonomía** para los detalles técnicos, visuales y sonoros dentro de ese alcance.
  - **Todavía no:** varios escondites, aprendizaje de la criatura ni un sistema de muebles desplazables.
  - «Prioriza el desarrollo jugable sobre la documentación extensa.»
- **Restricciones:** las de D-047.
- **Estado:** prototipo hecho, solo en desarrollo (ver `CLAUDE-REPORT.md` R14). Falta que el creador lo juegue y decida.

### D-049

- **Fecha:** 2026-12-25 · **Referencia:** M22, terror sonoro e inmersión acústica
- **Decisiones:**
  - **Sonido: autorizado** investigar y corregir la sincronía, la saturación, la posición, los muros, el eco, la propagación
    entre cuartos, las transiciones y la mezcla. Las distorsiones sobrenaturales con sentido narrativo se conservan. «No
    cambies las reglas de percepción acústica de la criatura sin justificarlo y probarlo.»
  - **Voces: autorizada** una estructura reutilizable para voces grabadas, un catálogo inicial y la guía de qué generar. «No
    contrates servicios ni descargues recursos de pago sin mi autorización.»
  - **Expansión: solo evaluar.** Escondites, muebles, teléfonos, reflejos, animaciones, secretos y otros edificios «son
    propuestas para desarrollar conjuntamente, no autorizaciones para construir todos esos escenarios ahora». Se conservan
    el final, el derrumbe, los personajes y la historia.
  - **Forma:** resultados jugables y perceptibles, sin refactorización general ni documentación interminable. El prototipo del
    escondite sigue aislado de producción.
- **Restricciones:** las anteriores de Git, dependencias, Vitest, B8 y publicación. Sin pruebas físicas en el Realme.
- **Estado:** hecho lo autorizado, sin grabaciones todavía (ver `CLAUDE-REPORT.md` R15).

### D-050

- **Fecha:** 2026-12-25 · **Referencia:** M23, bancos de voces y efectos y «La llamada imposible»
- **Decisiones:**
  - **Bancos (69 audios): autorizado** integrarlos, editarlos, regenerarlos, combinarlos o descartarlos. «No estás obligado a
    utilizar todos los recursos.» Los originales se conservan fuera de producción, sin sobrescribirlos.
  - **M23: autorizado** el teléfono antiguo del 401: timbra sin línea, se oye desde otros cuartos, se contesta, se cuelga y
    sirve de señuelo con las reglas de percepción existentes. Sin muertes inevitables ni bloqueos de progresión.
  - **Después de validar M23: autorizadas** mejoras jugables pequeñas (documentos narrados optativos, imitaciones de voz,
    objetos, eventos ambientales, animaciones) y evaluar música original adaptativa.
  - **Todavía no:** un segundo edificio completo ni cambios a las reglas principales. Interés especial por la Clínica San
    Gabriel.
  - El escondite sigue solo en desarrollo hasta que el creador lo apruebe.
  - **Forma:** avances jugables, pruebas relacionadas y documentación concisa.
- **Restricciones:** sin Git de escritura, dependencias nuevas, Vitest, B8, publicación ni pruebas en el Realme. `Juego.ts`
  hasta 700 líneas.
- **Estado:** hecho; falta que el creador lo escuche y lo juegue (ver `CLAUDE-REPORT.md` R16).

### D-051

- **Fecha:** 2026-12-25 · **Referencia:** M24, «El edificio recuerda»
- **Decisiones:**
  - **Prioridad:** avances jugables, visuales y sonoros; ni una etapa general de estabilización ni días de documentación.
    Autonomía en decisiones creativas y técnicas menores.
  - **Autorizadas** las correcciones de Codex R6 (CX-22 y CX-25 a CX-29), conservando CX-23 y CX-24.
  - **Autorizados** de tres a cinco acontecimientos ambientales de calidad, con azar decorativo aparte del director, sin abrir
    puertas con llave, alterar objetivos ni bloquear rutas.
  - **Criatura:** animaciones compatibles con el modelo actual. **No** se sustituye el modelo ni se cambian persecución, captura,
    retirada o percepción.
  - **Apartamentos:** modelos propios o de Poly Haven, objetos cotidianos y desgaste, sin comprometer Android.
  - **Clínica San Gabriel:** primera expansión futura, **solo propuesta** y una pista optativa. Otros edificios y el «Proyecto
    Umbral», a evaluar. Nada de eso es canon.
  - **Voces:** se conservan las regeneradas y el A/B; sin sustitución masiva. **Música:** una pieza original corta, en el modo
    creador.
  - **El escondite sigue solo en desarrollo** hasta resolver sus defectos y que el creador lo apruebe después de probarlo.
- **Restricciones:** sin Git de escritura, dependencias nuevas, publicación, Vitest, B8 ni pruebas en el Realme. `Juego.ts` hasta
  700 líneas. No debilitar pruebas.
- **Estado:** hecho; falta que el creador lo juegue y lo escuche (ver `CLAUDE-REPORT.md` R17).

### D-052

- **Fecha:** 2026-12-26 · **Referencia:** M25, «No estás solo»
- **Decisiones:**
  - **Autorizadas** las correcciones de Codex R7 (CX-30 a CX-32), focalizadas: «No quiero otra etapa general de estabilización».
    Con la cinta como distracción, ninguna restricción sin comprobar antes que haya un problema.
  - **La mirilla** («No mire por la mirilla»): primera versión jugable, con la voz regenerada de procedencia comercial. Mirar y no
    encontrar nada tiene que ser posible. Se sale al instante, también con los dedos. «No teletransportes a El Inquilino para
    provocar un susto».
  - **B3 autorizado:** no atraviesa ni abre puertas con llave, ni aparece donde la historia no la deja, salvo las excepciones
    legítimas. B4 y B5, solo si B3 queda validado y caben; si no, en la siguiente intervención. No se cambian a la vez la
    persecución, la percepción y la retirada.
  - **Escondite del 402:** solo en desarrollo hasta que el creador lo pruebe y lo autorice. Se puede mejorar su presentación, no
    sus reglas. Todavía no: varios escondites, aprendizaje de hábitos ni muebles que se empujan.
  - **Piso 3:** renovación visual con prioridad en el 302 y los recuerdos de Andrés. «Prefiero una habitación excelente antes que
    cinco habitaciones mediocres».
  - **Uno o dos acontecimientos nuevos** y revisar el ritmo global: «Quiero períodos de silencio auténtico». «Una de más» sigue en
    F8 hasta que el creador la oiga.
  - **Clínica San Gabriel:** se insinúa que la doctora Mantilla podría ser «M.», **sin confirmarlo**. El compás se probará en un
    prototipo aparte, solo en desarrollo, cuando Los Almendros esté más avanzado. Preferencia inicial: un juego independiente del
    mismo universo, sin decisión comercial definitiva. *(Sustituida por D-053: un solo videojuego.)* Umbral es una conexión discreta, no una explicación. La clínica no se
    construye todavía. Se autorizó la manilla de Andrés como pista optativa.
  - **El final y la escena después de los créditos no se tocan** sin autorización.
  - **Créditos:** atribución a Kokoro-82M con su licencia. **Respaldo** verificable en C: y D:, sin sobrescribir ni usar Git.
- **Restricciones:** sin commits, push, merge, reset, stash ni ramas; sin dependencias nuevas, publicación, Vitest, B8 ni pruebas en
  el Realme. `Juego.ts` en su límite. Se conservan la historia, los guardados y las escenas protegidas. No debilitar pruebas.
- **Orden si no cabe todo:** CX-30 a CX-32, B3, la mirilla, el 302 y los acontecimientos.
- **Estado:** hecho, con B4 y B5 aplazados; falta que el creador lo juegue y lo oiga (ver `CLAUDE-REPORT.md` R18).

### D-053

- **Fecha:** 2026-12-26 · **Referencia:** M26, «Los secretos de Los Almendros»
- **Decisión definitiva: un solo videojuego.** Todos los escenarios forman parte de **Las Paredes Oyen**, de El Mundo de Manu Game
  Studio. No habrá un videojuego por escenario. Sustituye la preferencia inicial de D-052, que se conserva como historia.
  - Misma aplicación web y Android, con menú principal, progresión narrativa, guardados y configuración compartidos.
  - **Propuesta de estructura, todavía modificable:** I, Los Almendros; II, Clínica San Gabriel; III, Residencias Santa Lucía;
    IV, Archivo Municipal; V, los túneles y las conexiones con Proyecto Umbral. Argumentos, nombres, distribución y mecánicas
    siguen siendo propuestas.
  - Orden: terminar Los Almendros y después comenzar San Gabriel.
- **Otras decisiones:**
  - **Arquitectura por capítulos:** solo una evaluación breve. Ni gestor completo, ni refactorización masiva, ni escenarios nuevos.
  - **Autorizadas** las correcciones de Codex R8 (CX-33 y CX-34) y, por separado y con mediciones propias, **B4** y después **B5**
    (D-025, D-026 y D-013). Sin compensar velocidad, alcance ni percepción sin demostrar antes un problema.
  - **Misiones secundarias:** «Las cuentas de doña Inés», primera versión jugable. «El coro», solo si la primera queda bien y cabe.
    Sin marcadores constantes, coleccionables ni relleno.
  - **Piso 3:** renovación visual del 301 con autonomía artística. «Prefiero calidad y coherencia antes que cantidad».
  - **Silencio:** «debe generar incertidumbre, no convertirse en una zona segura temporal que el jugador pueda explotar».
  - **El escondite del 402** sigue solo en desarrollo hasta la validación personal del creador.
  - **Clínica San Gabriel:** le interesa también la megafonía como recurso narrativo y sonoro. No se construye todavía. El final y
    la escena después de los créditos no se tocan; la transición entre capítulos se diseñará conservando el desenlace original.
- **Restricciones:** sin commits, push, merge, reset, stash ni ramas; sin dependencias nuevas, publicación, Vitest, B8 ni pruebas en
  el Realme. `Juego.ts` en su límite. Se conservan partidas guardadas y escenas protegidas. El corredor unitario alternativo no
  sustituye a Vitest.
- **Prioridad si no cabe todo:** CX-33 y CX-34, B4, el 301, doña Inés, B5, el coro y la evaluación por capítulos.
- **Estado:** ver `CLAUDE-REPORT.md` R19.

### D-054

- **Fecha:** 2026-12-27 · **Referencia:** M27, «El edificio responde»
- **Autorizado,** después de revisar R19, el dictamen R9 de Codex, las capturas y la propuesta de El coro:
  - **CX-35, CX-36 y completar B5**, con sus casos como regresiones fijas. «No resuelvas el problema haciendo desaparecer a la criatura
    delante del jugador ni mediante teletransportes visibles».
  - **El coro**, segunda misión secundaria: que se descubra sola, sin marcadores ni listas, accesible y sin bloquear la campaña ni
    modificar el desenlace. Con libertad para mejorar la propuesta.
  - **Golpear superficies** es una **mecánica de todo el videojuego**, no solo de El coro. Con sonido propio por material y la
    percepción de siempre. No puede ser un señuelo gratuito ni pedir una tecla más si no hace falta.
  - **B6 y B7**, progresivos y por separado: «No debilites la IA para resolver problemas de navegación».
  - **Piso 2:** renovación visual, con identidad propia para cada residente. Rutas, objetivos, colisiones y acontecimientos, iguales.
  - **Uno o dos muebles que se abren**, sin físicas complejas. El escondite del 402 sigue solo en desarrollo hasta su validación.
  - **Capítulos:** solo la infraestructura reutilizable que El coro necesite; el resto, propuesta breve. Migración v8 → v9 únicamente
    si resulta necesaria. San Gabriel no se construye todavía.
  - **Terror:** «momentos de calma, incertidumbre, sonidos distantes y acontecimientos difíciles de predecir, no sustos constantes».
    Evaluar los señuelos; no cambiar velocidad, alcance, oído ni dificultad sin evidencia. Las voces actuales se conservan hasta que
    las escuche.
- **Restricciones:** sin commits, push, merge, reset, stash ni ramas; sin dependencias nuevas, publicación, Vitest, B8 ni pruebas en
  el Realme. `Juego.ts` en su límite. Se conservan originales y respaldos. Lo experimental, fuera de producción.
- **Prioridad si no cabe todo:** CX-35, CX-36 y B5; El coro y su persistencia; golpear; el Piso 2; B6; los muebles; B7.
- **Estado:** ver `CLAUDE-REPORT.md` R20.

### D-055

- **Fecha:** 2026-12-28 · **Referencia:** M28, «Los últimos habitantes»
- **Autorizado,** después de revisar R20, el dictamen R10 de Codex y las tres láminas comparativas:
  - **CX-38 y CX-37 primero.** CX-38 en su causa, no en un cajón: «Un intento repetido de abrir un mueble cerrado no debe neutralizar
    la respiración ni la detección». CX-37: que el tubo termine con las respuestas de ese momento, sin recargar.
  - **Que El Inquilino apague la radio**, con el brazo y la mano, sin cancelar persecuciones, cruzar cerraduras ni revelar dónde está
    el jugador. Sigue siendo una distracción temporal; no puede dejarla en un ciclo.
  - **Renovación visual del Piso 1**, con identidad propia y sin tocar la secuencia, el derrumbe, la salida, la camioneta ni la escena
    poscréditos.
  - **El último turno**, tercera misión secundaria (don Aurelio): breve, opcional, con una interacción que no sea solo leer, y con
    libertad para mejorar la propuesta. Sin otro sistema de coleccionables.
  - **Interacciones ambientales** reutilizables donde tengan sentido. «Evita convertir cada interacción en un susto».
  - **B5, B6 y B7:** solo riesgos residuales reproducibles. «No quiero otra intervención completa de estabilización».
- **Restricciones:** sin commits, push, merge, reset, stash ni ramas; sin dependencias nuevas, publicación, Vitest, B8 ni pruebas en
  el Realme. `Juego.ts` en su límite. Respaldos y originales intactos. El escondite del 402, solo en F8. San Gabriel no se construye.
- **Prioridad:** CX-38 y CX-37; la radio; el Piso 1; El último turno; las interacciones; los residuos de B5, B6 y B7.
- **Estado:** ver `CLAUDE-REPORT.md` R21.

### D-056

- **Fecha:** 2026-12-29 · **Referencia:** M29, «El sonido del miedo»
- **Decidido** sobre M28, después del dictamen R11 de Codex:
  - **CX-37 y CX-38, cerrados.**
  - **La radio que se prende con la mano se queda, provisionalmente:** dos veces, 45 s cada una, y 240 s de descanso. «No modifiques
    todavía el formato de guardado únicamente para persistir ese contador».
  - **El último turno se conserva.** Sus textos esperan la valoración personal del creador.
- **Autorizado:**
  - **CX-39 y CX-40 primero.** «Una interacción manual debe identificarse como una acción única, aunque produzca varios sonidos». Se
    conservan el sonido y la percepción de la chispa.
  - **Recuperación del audio y registro de los cierres.** «No atribuyas los cierres al sistema operativo, al navegador ni al juego sin
    evidencia». Sin otra fase extensa de estabilización.
  - **Animaciones de El Inquilino:** sin tocar percepción, velocidad, alcance, rutas ni restricciones narrativas, y sin cambiar su diseño.
  - **Manos en primera persona, como prototipo de F8:** «Quiero probarlo y aprobar su apariencia antes de incorporarlo a producción».
  - **Identidad sonora,** selectiva: «No hagas que todos los sonidos ambientales anuncien la presencia de la criatura». Se conservan las
    voces, las grabaciones y «Una de más».
  - **Pulido ambiental pequeño,** sobre todo en el vestíbulo y la portería.
  - **Un plan corto para Android,** sin ejecutar pruebas físicas hasta coordinarlas.
- **Restricciones:** sin commits, push, merge, reset, stash ni ramas; sin dependencias nuevas, publicación, Vitest, B8 ni pruebas en
  el Realme. `Juego.ts` en su límite. Respaldos y originales intactos. El escondite del 402, solo en F8 y sin ampliarlo. San Gabriel no
  se construye.
- **Prioridad:** CX-39 y CX-40; el audio; las animaciones; las manos; el sonido; el pulido; Android.
- **Estado:** ver `CLAUDE-REPORT.md` R22.

### D-057

- **Fecha:** 2026-12-29 · **Referencia:** M30, «La última noche en Los Almendros»
- **Decidido** sobre M29, después del dictamen R12 de Codex:
  - **CX-39 y CX-40, cerrados.**
  - **Las manos en primera persona quedan aprobadas como dirección artística y funcional:** «Quiero que lleguen a producción cuando
    estén optimizadas, suficientemente animadas y validadas». Con opción para desactivarlas. Siguen en F8 hasta las pruebas físicas y la
    aprobación de la versión resultante.
  - Se conservan las animaciones de El Inquilino y las mejoras acústicas de M29. «No cambies el diseño general de la criatura ni la
    historia».
- **Autorizado:**
  - **CX-41 a CX-44 primero.** El audio perdido queda pendiente y pausa una sola vez al devolver el control; el escondite del 402, apagado
    hasta prenderlo en F8; las manos se retiran del todo; la gotera no distingue el descanso ambiental del silencio del director.
  - **Las manos:** agarre, postura, muñeca y manga, paso, carrera, agachado, linterna, grabadora, golpes, muros y cambios de
    instrumento; después, puertas, cajones, llaves y documentos. «No quiero animaciones que bloqueen artificialmente el movimiento ni que
    obliguen a esperar innecesariamente».
  - **Una variante liviana para Baja:** meta orientativa de 4.000 a 8.000 triángulos a la vista.
  - **La validación en el Realme C55,** prioritaria: una versión sin manos y otra equivalente con ellas, con sus huellas y en condiciones
    térmicas equivalentes. «Avísame cuando necesites que conecte el teléfono. No simules resultados físicos».
  - **Preparar** (sin cambios masivos) más escondites, objetos que suenan al rozarlos y reacciones físicas de El Inquilino.
  - **Pulido selectivo del Capítulo I:** salida, calle, derrumbe, créditos y escena posterior, «sin alterar el desenlace original»; y las caras
    invertidas de los modelos de M26 a M28.
- **Restricciones:** sin commits, push, merge, reset, stash ni ramas; sin dependencias nuevas, publicación, Vitest ni B8. `Juego.ts` en su
  límite. Respaldos y originales intactos. No se reemplaza la instalación normal del teléfono ni sus datos. La Clínica San Gabriel no se
  construye.
- **Prioridad:** CX-41 a CX-44; el Realme sin manos; las manos; el Realme con manos; el Capítulo I; las dinámicas nuevas solo si hay margen.
- **Estado:** ver `CLAUDE-REPORT.md` R23.

### D-058

- **Fecha:** 2026-12-29 · **Referencia:** M31, «El instinto de supervivencia»
- **Decidido** sobre M30, después del dictamen R13 de Codex:
  - **CX-41, CX-42, CX-43 y CX-44, cerrados.**
  - **Se sigue con las manos optimizadas.** «Su incorporación definitiva a producción sigue condicionada a la validación física y mi
    aprobación».
  - Se conservan el desenlace, las misiones secundarias y las reglas actuales de El Inquilino.
  - **El proyecto se trabaja desde `C:\ElMundoDeManu_GameStudio\Proyectos\LasParedesOyen`.** La copia de `D:` queda sin tocar: «No repares,
    formatees ni borres D:. Primero debo respaldar mis archivos personales».
- **Autorizado:**
  - **CX-45, CX-46 y CX-47.** Una pulsación de la palanca, una sola animación, con los dos sonidos y su gesto intactos; la mano suelta la
    cerradura al morir, reiniciar, cargar, cambiar de nivel o salir, y la conserva en pausa; la medición distingue cada tiempo y no vale sin
    las manos que tocan. Y no se anuncia una pausa que no se aplicó.
  - **El Realme C55,** con la herramienta y los APK corregidos: A-B-B-A en Baja y, si se puede, en Media; el rendimiento del juego solo y lo
    que añaden las manos. «Podemos dividir las pruebas en dos sesiones o días».
  - **Prototipos pequeños fuera de producción:** mejores transiciones de las manos, acompañar puertas y cajones, un objeto que suena al
    rozarlo, y el estudio de las reacciones físicas de El Inquilino.
- **Restricciones:** el escondite del 402, en F8 hasta que el creador lo pruebe; nada de escondites en todos los pisos ni sistemas masivos de
  física, «lugares invulnerables, cancelaciones de persecuciones, bloqueos de rutas obligatorias ni cambios arbitrarios de la percepción».
  Sin dependencias nuevas, commits, push, merge, reset, stash, ramas, publicación, Vitest ni B8. `Juego.ts` en su límite. Respaldos y
  originales intactos. No se reemplaza la app normal del teléfono ni sus datos.
- **Prioridad:** la copia en `C:`; CX-45 a CX-47; los APK y las herramientas; el Realme; lo jugable; las pruebas y el respaldo.
- **Estado:** ver `CLAUDE-REPORT.md` R24.

### D-059

- **Fecha:** 2026-12-29 · **Referencia:** M31, respuesta a la pregunta de Claude Code sobre lo que hace El Inquilino con un ruido
- **Decidido:** corregir que, parado escuchando, olvide hacia dónde sonó algo. «dale Bro, corrígelo y avísame cuando termine la batería».
- **Lo que se le explicó antes:** con el arreglo los señuelos sirven siempre, y él también va directo a los ruidos del jugador que no
  alcancen para una caza. Es la única excepción a «conserva las reglas actuales de El Inquilino» (D-058).
- **Alcance:** solo eso. No cambian lo que oye, a qué distancia, su velocidad, el umbral de caza, el encuentro ni la retirada.
- **Estado:** ver `CLAUDE-REPORT.md` R24.

### D-060

- **Fecha:** 2026-12-30 · **Referencia:** M32, después de que el creador jugó por su cuenta en el celular
- **Decidido:**
  - **La medición del Realme C55 queda suspendida.** La batería del teléfono está gastada y no hay cargador original. CX-16 sigue abierto.
  - **Todo el trabajo pasa a `C:\ElMundoDeManu_GameStudio\Proyectos\LasParedesOyen`,** también el editor: el creador abrirá VS Code desde ahí para
    hablar con Claude Code y con Codex.
  - **La meta es terminar el Capítulo 1** para subir estas actualizaciones a la Play Store.
- **Autorizado:** «dale Bro, corrígelos»: el auricular del 401 con las manos de F8, el muro rojo y el hueco del polvo. Y las mejoras que falten por
  fuera o por dentro del Piso 1: edificios, vehículos, calle, postes de luz.
- **No autorizado todavía:** publicar, firmar, subir la versión, hacer commits ni pasar a producción las manos, la botella o el escondite del 402.
- **Estado:** ver `CLAUDE-REPORT.md` R25.

### D-061

- **Fecha:** 2026-12-30 · **Referencia:** M33, «Preparación del Capítulo 1 para producción», después de la revisión de Codex sobre M32
- **Decidido:**
  - **Cerrar CX-46 y la recuperación gráfica,** según la recomendación de Codex.
  - **CX-16 sigue abierto.** Ninguna prueba en el Realme hasta que el creador la autorice. Se conserva el registro de CX-48.
  - **Las manos, la botella y el escondite del 402 se conservan, fuera de producción,** hasta su aprobación definitiva.
  - **Se trabaja solo desde `C:`.** `D:` no se modifica, no se repara y no se borra.
- **Autorizado:** averiguar por qué Vite apareció en `0.0.0.0:5173`; corregir CX-45 y CX-47 de forma focalizada; corregir la referencia a Codex R13;
  revisar lo acumulado y proponer los commits, **que hace el creador**; preparar la recuperación con un clon aparte y la lista de lo que él debe jugar.
- **No autorizado:** commits, push, merge, reset, stash, ramas, instalaciones, firma, publicar ni subir la versión de Android. Tampoco otra etapa larga
  de estabilización ni contenido masivo.
- **Estado:** ver `CLAUDE-REPORT.md` R26. CX-45 y CX-47, corregidos y abiertos hasta que los revise Codex.

### D-062

- **Fecha:** 2026-12-30 · **Referencia:** M34, «Cierre técnico y preparación definitiva del respaldo remoto», con Codex R15 y ChatGPT
- **Decidido:**
  - **Cerrar CX-45,** tras la verificación independiente de Codex. CX-46 y la recuperación gráfica siguen cerrados.
  - **CX-48 se conserva registrado y CX-16 sigue suspendido.** Las manos, la botella y el escondite, fuera de producción.
  - Se trabaja solo desde `C:`. No se modifica ni se elimina nada de `D:`.
- **Autorizado:** CX-47 (mirar cada apertura antes de la mediana, rechazar temperaturas y avisos que no sirvan, los tres casos de Codex R15 y el orden
  A-B-B-A); CX-49 (los límites de `smoothstep` **en `CieloExterior.ts`**, con la expresión de Codex); reforzar `.gitignore`; completar
  [07-RECUPERACION](../07-RECUPERACION.md); revisar qué implica hacer privado el repositorio, **sin cambiar nada remoto**; y dejar listos los comandos.
- **Restricciones:** sin tocar la narrativa, la dificultad ni las colisiones. Pruebas focalizadas, tipos y compilación. Sin batería completa, Vitest, B8,
  mediciones restringidas ni Realme. Sin commits, push, merge, reset, stash, ramas, instalaciones, firma, publicación ni versión de Android. «No quiero
  otra etapa general de estabilización.»
- **Pendiente de él:** si las capturas y los documentos internos siguen públicos, o si el repositorio pasa a privado.
- **Estado:** ver `CLAUDE-REPORT.md` R27. El mensaje daba por hacer los cinco commits de M33; el creador ya los había subido ese día (`bbe15ee`).

### D-063

- **Fecha:** 2026-12-30 · **Referencia:** M35, «Compatibilidad gráfica y preparación de la validación móvil del Capítulo 1», con Codex R16 y ChatGPT
- **Decidido:**
  - **Cerrar CX-49,** tras la verificación independiente de Codex. CX-45, CX-46 y la recuperación gráfica siguen cerrados.
  - **CX-47 sigue abierto** hasta resolver los casos que quedaron en R16. CX-16 sigue suspendido y CX-48, registrado.
  - **Las manos, la botella y el escondite del 402 siguen experimentales,** fuera de producción, hasta su aprobación definitiva.
- **Autorizado:** corregir todos los casos de R16 (las doce aperturas juntas, 2 °C como mucho entre todas, `conManos` sí o no, dos bloques válidos de cada
  uno en A-B-B-A, un estreno y dos reaperturas por bloque, el recorrido verificado) conservando los 132 controles; corregir los diez casos de CL-09
  sin cambiar cómo se ven, comparando antes y después en las tres calidades; y dejar lista la herramienta para medir en el teléfono.
- **Restricciones:** solo desde `C:`; nada en `D:`. Sin tocar la dirección artística, la dificultad ni la historia. «No simules resultados físicos ni
  presentes las mediciones del emulador como resultados del Realme C55.» Pruebas focalizadas, tipos y compilación. Sin Vitest, B8, mediciones
  restringidas, dependencias nuevas, commits, push, merge, publicación, versión de Android ni llaves. Se conservan el stash y `estructura.txt`.
- **Estado:** ver `CLAUDE-REPORT.md` R28.

### D-064

- **Fecha:** 2026-12-30 · **Referencia:** M36, «Preparación del lanzamiento oficial», con Codex R17 y ChatGPT
- **Decidido:**
  - **Cerrar CL-09,** según la recomendación de Codex. Se conservan los cierres anteriores.
  - **CL-10 se aplaza.** CX-16 sigue suspendido y CX-48, registrado.
  - **Las manos, la botella y el escondite del 402, fuera de producción.** «No quiero que las funcionalidades experimentales retrasen el lanzamiento.»
  - **La prioridad es publicar** una versión estable, segura, jugable y profesional del Capítulo 1, en la web y en Google Play.
- **Autorizado:** corregir CX-47, CX-50 y los controles secundarios de Codex R17, sin usar el Realme; congelar el contenido y revisar la versión de producción; correr
  la batería completa final sobre una instantánea estable; preparar los comandos para respaldar, fusionar `sprint-5` con `main` y volver atrás; proponer la 1.1.0
  (código 4), un plan breve de validación física sin prototipos y el material promocional, sin revelar el desenlace.
- **Restricciones:** solo desde `C:`; nada en `D:`. Sin mecánicas nuevas, dependencias, Vitest, B8 ni mediciones restringidas. Sin commits, push, merge ni publicaciones.
  «No modifiques todavía la versión, las llaves ni la firma hasta que revisemos tu propuesta.» «No ejecutes todavía la fusión ni el despliegue.» Los APK
  experimentales no se publican. Se conservan el stash, los respaldos y `estructura.txt`. Sin coautorías automáticas.
- **Pendiente de él:** lo de la sección 6 de `CLAUDE-REPORT.md` R29.
- **Estado:** ver `CLAUDE-REPORT.md` R29 y [LANZAMIENTO-1.1.0](../lanzamiento/LANZAMIENTO-1.1.0.md).

### D-065

- **Fecha:** 2026-12-31 · **Referencia:** M37, «Versionado oficial, Google Play y prueba de nuevas mecánicas», con Codex R18 y ChatGPT
- **Decidido:**
  - **La web está publicada** por el creador (`77b2fa7`) y se mantiene. No se repite la fusión.
  - **Cerrar CX-47 y CX-50.** Se conservan los cierres anteriores. CL-10 y CL-11 siguen aplazados.
  - **La versión oficial es la 1.1.0:** `package.json`, `package-lock.json` y `versionName`. También `android:appCategory="game"`.
  - **`versionCode`:** «primero debo confirmar en Play Console cuál es el mayor código utilizado. Si el 4 está disponible y es superior al anterior, utilizaremos ese».
- **Autorizado:** corregir CX-51; preparar el paquete 1.1.0 para la prueba interna y verificar GitHub Actions; preparar cómo probar las manos, la botella y el escondite en local; la imagen, el título y la
  descripción al compartir el enlace, sin el desenlace ni lo experimental.
- **Restricciones:** solo desde `C:`. Sin commits, push, merge ni despliegues; sin tocar las llaves de firma; sin instalar dependencias; sin Vitest, B8 ni mediciones restringidas; sin otra etapa general de
  estabilización; sin usar el Realme. «No habilites todavía los prototipos en producción ni modifiques permanentemente la configuración de lanzamiento.» «No utilizar el AAB anterior con código 3.»
  Se conservan `estructura.txt`, el stash y los respaldos.
- **Pendiente de él:** lo de la sección 6 de `CLAUDE-REPORT.md` R30.
- **Estado:** ver `CLAUDE-REPORT.md` R30 y [LANZAMIENTO-1.1.0](../lanzamiento/LANZAMIENTO-1.1.0.md).

### D-066

- **Fecha:** 2026-12-31 · **Referencia:** M38, verificación directa del AAB 1.1.0 (código 4), con Codex R19 y ChatGPT
- **Decidido:**
  - **La portada para compartir está aprobada.** La web 1.1.0 (`a3ec6e6`) se mantiene publicada.
  - **Se aprovecha el AAB que ya existe,** el de la corrida 52920800150, si pasa la verificación directa. «Si el AAB es correcto, no generes otro.»
  - **CX-52 queda abierto** para corregir el verificador después. El aviso de Node.js 20 en GitHub Actions queda como mantenimiento futuro, sin tocar ahora el flujo.
  - **Camino:** subir ese AAB a la prueba interna, probarlo en un teléfono y promover **ese mismo paquete** a producción.
- **Autorizado:** localizar el ZIP en Descargas y conservarlo; extraer el AAB en los respaldos; verificar huella, firma, manifiesto, recursos y los casos de CX-52.
- **Restricciones:** «No hagas commits, push, publicaciones, cambios de firma ni intervenciones en D:.»
- **Pendiente de él:** confirmar que el código 4 está libre (en Play Console ve 1, 2 y 3; la publicada es la 3), comparar el certificado y decir en qué teléfono se prueba.
- **Estado:** el AAB pasó la verificación. Ver `CLAUDE-REPORT.md` R31 y [LANZAMIENTO-1.1.0](../lanzamiento/LANZAMIENTO-1.1.0.md).

### D-067

- **Fecha:** 2026-12-31 · **Referencia:** mensaje del creador tras la verificación del AAB (M38)
- **Decidido:**
  - **Google Play queda en pausa.** El creador quiere disfrutar del lanzamiento web, recibir comentarios de los jugadores y promocionar el juego en redes.
  - **Las pruebas físicas en Android están suspendidas, en cualquier teléfono,** hasta que él lo autorice expresamente. Él avisará cuándo y con qué dispositivo.
  - **Se conserva el AAB verificado** de la 1.1.0, código 4. No se genera otro.
  - **La web 1.1.0 sigue publicada y operativa.**
  - **CX-52 y el aviso de Node.js 20 (CL-12)** quedan para una intervención futura.
- **Restricciones:** «No hagas cambios en main, la firma, las llaves, las versiones ni Google Play.» Sin otra etapa de estabilización ni repetir las baterías de pruebas.
- **Autorizado:** solo la documentación necesaria para registrar estas decisiones.
- **Al retomar:** confirmar que el código 4 está libre, comparar el certificado de subida y seguir [LANZAMIENTO-1.1.0](../lanzamiento/LANZAMIENTO-1.1.0.md) §6 y §7.
- **Estado:** en pausa, a la espera del aviso del creador.

### D-068

- **Fecha:** 2026-12-31 · **Referencia:** M39, hacia una futura actualización 1.2.0 «centrada en la inmersión, el realismo y la supervivencia»
- **Decidido:**
  - **La 1.1.0 no se toca:** ni la web publicada, ni el AAB código 4, ni su huella. D-067 sigue vigente.
  - **Las manos** pasan del prototipo a «una implementación definitiva, profesional y optimizada», con variante liviana y una opción en los ajustes normales para mostrarlas u ocultarlas.
  - **Los escondites** serán «una mecánica sólida»: oírlo acercarse, controlar la respiración y arriesgarse a que me descubra. «No permitas que los escondites otorguen invulnerabilidad, cancelen
    persecuciones injustificadamente, rompan la narrativa o permitan atravesar obstáculos.»
  - **Los objetos** pueden generar ruido y distraer, «sin armas ni combate».
- **Autorizado:** trabajar por fases dentro de M39 sin pedir permiso para cada ajuste ordinario; evaluar escondites debajo de camas y mesas y dentro de armarios con los modelos que ya existen; pruebas
  focalizadas y una batería final.
- **Restricciones:** solo desde `C:`, en `sprint-5`. «No hagas commits, push, fusiones, publicaciones ni cambios de versión sin mi autorización.» «Mantén los prototipos fuera de producción hasta que yo
  los apruebe.» «No incorpores dependencias innecesarias.» Se conservan la historia, los guardados, las dificultades y el desenlace. «No abras otra etapa general de estabilización.»
- **Pendiente de él:** jugarlo con la [guía](../pruebas/GUIA-PROTOTIPOS.md) y decir qué entra en la 1.2.0.
- **Estado:** hecho y guardado en `sprint-5` (`06d48ff`), sin publicar. Ver [R32](historial/2027-01-01-CLAUDE-REPORT-R32.md). Sigue en D-069.

### D-069

- **Fecha:** 2027-01-01 · **Referencia:** M40, perfeccionamiento jugable de la 1.2.0, sobre Codex R20 y con ChatGPT
- **Decidido:**
  - **No es otra etapa de estabilización ni de documentación:** debe terminar «con mejoras reales que pueda jugar, sentir y evaluar».
  - **Las distracciones son herramientas de supervivencia.** «No quiero convertir el videojuego en un juego de acción.» El Inquilino sigue siendo una amenaza.
  - **Primero se perfeccionan los escondites que hay.** Ninguno nuevo en los pisos 1 y 3 todavía.
  - **CX-52 es requisito** antes de preparar el siguiente paquete de Android.
- **Autorizado:** corregir CX-53 (lanzamientos), CX-54 (inspección), CX-55 (salida del ropero) y CX-56 (audio); limitar `creador:manos.ver` a desarrollo; estudiar CL-13 y el abuso de las latas; ajustes focalizados
  de animación, sonido y jugabilidad.
- **Restricciones:**
  - Ella no atraviesa muebles ni se teletransporta; si no hay ruta, investiga desde donde sí alcanza.
  - La salida del escondite, «sin invulnerabilidad, cancelación de persecuciones ni teletransportes»; quedarse descubierto sigue siendo la captura.
  - Nada de penalizaciones artificiales a las latas sin evidencia de que hagan falta.
  - Solo desde `C:`. Sin commits, push, fusiones ni publicaciones; sin tocar `main`, versiones, firma ni el AAB 1.1.0. Sin Vitest, B8, mediciones restringidas ni dependencias nuevas. D-067 sigue vigente.
  - Pruebas focalizadas; ampliar solo si se justifica.
- **Pendiente de él:** jugarlo con la [guía](../pruebas/GUIA-PROTOTIPOS.md) y decidir qué entra en la 1.2.0. **De Codex:** verificar lo corregido.
- **Estado:** hecho, sin publicar ni guardar en Git. Ver `CLAUDE-REPORT.md` R33.
