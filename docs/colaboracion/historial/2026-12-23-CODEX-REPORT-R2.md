# CODEX-REPORT · R2 · Auditoría independiente de B1.1

**Las Paredes Oyen · 2026-12-23 · 08:34 (Bogotá, UTC−05:00) · Codex**

Evalué [Claude R3, B1.1, 01:45](historial/2026-12-23-CLAUDE-REPORT-R3.md), sus [evidencias](historial/2026-12-23-claude-evidencias-B1.1.md), [CHATGPT-REVIEW R3](CHATGPT-REVIEW.md) y la última revisión disponible, [Claude R4, 08:11](CLAUDE-REPORT.md), sobre la instantánea de D-031. Mandato directo del creador para esta auditoría y [decisiones D-019 a D-031](DECISIONS.md). Leí también AGENTS, CLAUDE, el protocolo y el estado del proyecto.

- [R1 íntegra, auditoría original H-01 a H-09 y revisión de B0 y B1](historial/2026-12-23-CODEX-REPORT-R1.md). SHA-256 `8c0179c150bc5b8f57652d93fe77cb9d00592c31788bd973a3269be5b0d7d62b`, igual al original y a S1. Mantengo sus conclusiones históricas. Esta revisión actualiza el dictamen sobre B1.1.
- [Evidencias independientes E, §§1–7](historial/2026-12-23-codex-evidencias-B1.1.md). SHA-256 `317757bf494a19e5a79458b6bfe08ce444dd17387dfb795cc39851b8ffc264ec`. Incluyen inventarios, comandos, salidas, errores, procesos y comparaciones. Las referencias de líneas corresponden al árbol auditado.

## 1. Resumen ejecutivo y dictamen

**B1.1 es favorable con observaciones para el uso local verificado. Recomiendo mantener bloqueada la LAN.** En los tres arranques observé exclusivamente `127.0.0.1`. El guardián ordinario rechazó Vite 8.3.1. Las tres recetas corregidas reconstruyeron los estados previstos. El bundle de post-B1.1 permite recuperar el código y su historia local sin el repositorio original si sobrevive una copia íntegra.

**Las prioridades son proteger el trabajo frente a la pérdida de D: y evitar que una comprobación omitida parezca una aprobación.** La USB reúne el original y los tres respaldos permanentes. El analizador aún omite formas comunes de Windows. La marca de biblioteca permite que el proceso de comprobación termine con éxito sin comprobar nada. No observé exposición de red en los arranques oficiales ensayados.

B0 y B1 conservan observaciones. H-01 sigue **crítica y abierta**. CX-04 está **preparado y pendiente de validación en B2**. D-024 cuenta ya con esta revisión independiente. Ningún hallazgo se cierra, ninguna severidad oficial cambia y ningún bloque posterior queda autorizado.

## 2. Estado de partida y alcance de Claude

**Verificado, E §§1, 5 y 7.** `D:\JuegoDeTerror` en FAT32, `sprint-5`, HEAD y referencia local `origin/sprint-5` en `83864b60dc000f644f720ac9b0c7e645712ebf24`. Sin consulta remota. Cero cambios preparados. Única entrada `stash@{0}` en `b230cdbc1415041a29630491c4748861838fcb1f`. Al entrar había **11 modificados** (+247/−26), **22 sin seguimiento** y 574 rutas en total. E §1 enumera las 33 pendientes, incluida `estructura.txt`. Las tres modificaciones en `src/` (+176/−9) proceden de Fase 0.

| Archivo | SHA-256 verificado |
|---|---|
| `src/ia/Entidad.ts` | `58a9121e36a2217ea86bcdc75ae1db77303630b6d528e532490fb713f62f2a8c` |
| `src/ia/Navegacion.ts` | `11371c041df62d7266068c3c0d9bdbf533020ce220a816f3f000aee79fdb66b4` |
| `src/ia/estados/EstadoRetirada.ts` | `c4654fa3f0cabfafdd6a553a5d7593251adffa9d3ac8e8faf2b8c761bbf5262e` |
| `src/nucleo/Juego.ts`, 700 líneas y 700 LF | `d66d34a02c02904d047cc9f4c277ccdba253fec544e17189063378b6f82cc8e8` |
| `estructura.txt` | `e08b8a2a97f8975d9d86a7bd41e966254eb3daf5643e65fd01e9a276046ba0f4` |

Node 26.14.0 x64, npm 11.21.3, Vite 8.3.1, Vitest 5.0.2, Rolldown 1.2.11, TypeScript 7.0.2 y Playwright 1.63.0. Vite, Vitest y Rolldown coinciden con el bloqueo. E §1 incluye versiones adicionales y huellas de configuración, pruebas, informes, lanzador, ejecutable y dependencias.

**Contraste de las fases.** S1 → post-B1.1, sin bajas ni cambios de contenido en `src/`, bloqueo o R1. En `package.json` solo cambiaron los dos scripts LAN. En `vite.config.ts` y `directorNormal.spec.ts` solo cambiaron comentarios. Las 19 huellas extraídas de filas de R3 están presentes en la instantánea. Las dos R2 archivadas coinciden con S1 y la R3 de Claude archivada coincide con post-B1.1. El estado posterior a R4 explica el archivo adicional y las tres diferencias documentales de §6.

| Decisión | Veredicto sobre lo acreditado |
|---|---|
| D-019 | Alcance material compatible y S1 anterior a las pruebas. La cronología fina depende de los registros de Claude. R3 §13 reconoce la USB FAT32 como imprevisto y decidió continuar. La orden de consultar ante riesgos nuevos merece aclaración del creador. D-031 trata después ese riesgo. Los árboles por sí solos no acreditan todas las acciones históricas. |
| D-020 | Política implementada y rechazo actual verificado. Garantía incompleta de identidad del ejecutable y de comprobación obligatoria, §4. |
| D-021 | Cubre las categorías solicitadas con límites reproducidos en §5. Discrepo de una lectura exhaustiva de la cobertura. |
| D-022 | S1, fe de erratas, reconstrucciones y estudio de viabilidad acreditados. Segunda copia pendiente. S2 y reversión siguen pendientes. |
| D-023 | **Cumplimiento parcial.** Alcance de pruebas compatible. Discrepo del estado «cumplida» en cuanto a conservación íntegra de los dos fallos. Claude reconoce la pérdida en sus evidencias, líneas 12–14 y §4. No hay indicio de que ocultara los episodios. |
| D-024 | Claude se detuvo para revisión y separó preparación de validación. No consta inicio de B2. |
| D-025 y D-026 | Diseños de zonas protegidas, incluida sala402, y presupuesto continuo. Sin cambios de implementación en las instantáneas. |
| D-027 | Diseño documentado. Sin evidencia de ejecución de los seis grupos. |
| D-028 y D-029 | Clasificación de R1 conservada. Tabla de responsabilidades y revisiones históricas comprobadas. D-018 preserva M9. |
| D-030 | Persisten los 13 CRLF, el origen desconocido de AGENTS y las mediciones pendientes. Mismo HEAD. No inferí autoría. |

## 3. Dictamen individual

La reproducción y las condiciones de validación remiten a los apartados indicados. Todos los estados quedan sujetos a la decisión del creador.

| ID y severidad | Evidencia y posición ante Claude | Riesgo residual y recomendación |
|---|---|---|
| **CX-01 · media** | Coincido. Ejecuté la fe de erratas de B0, idéntica al bloque de S1. Crea el directorio omitido y repone los tres nuevos. 555 rutas correctas, E §§4–5. Corrección verificada. | La receta antigua sigue fallando por diseño histórico. Señalar siempre la fe de erratas, adaptar las rutas al recuperar fuera de D: y validar la copia completa, §6. |
| **CX-02 · alta** | Coincido sobre las guías. `README.md:364–383`, `docs/04-PROTOCOLO-PLAYTESTING.md:65–70`, `AGENTS.md:50–53` y `vite.config.ts:16–29` explican D-012. Verificado el bloqueo ordinario. | La prueba comprueba la presencia textual de D-012, incluso una frase contradictoria podría contenerla. Tras una actualización, la autorización seguiría siendo humana. Aplicar las condiciones de §4 antes de habilitar LAN. |
| **CX-03 · media** | Coincido parcialmente. Se detectan los defectos originales y comprobé las escuchas. Persisten falsos negativos en scripts nuevos o segmentos adicionales, §5 y E §6. | Mantener abierto. Fijar las invocaciones completas, revisar cada lanzador y añadir los controles negativos reproducidos. |
| **CX-04 · alta** | Coincido con el estado de preparación de R3. El cambio de origen de la restauración es adecuado. D-022 contiene la secuencia completa. S1 remite a S2 y advierte del peligro de HEAD. | Falta validar la reversión bajo las condiciones reales de B2. No basta el ensayo entre destinos nuevos. Véase §6. |
| **CX-05 · media** | Coincido. `CLAUDE.md:5–16`, `AGENTS.md:1–31` y `docs/colaboracion/README.md:21–35,80–88` delimitan informes, autorizaciones y excepciones. R1 idéntica entre fases. | Verificado documentalmente. El control depende de que los agentes lean la tabla. Mantener revisiones y un único autor por informe. Los enlaces al informe vivo cambian de destino al revisarlo. Preferir enlaces históricos al citar R3. |
| **CL-05 · baja** | Coincido. Verifiqué `host: true` en `gate1-congelado` y el comentario nuevo en `directorNormal.spec.ts:6–11`. Indica host y URL locales. Sin regrabar. | La unión de directorio propuesta requiere un sistema compatible en su punto de creación. El ejemplo de variable es para shell tipo Bash. Documentar un procedimiento portable en B9 y validarlo aparte. |
| **CL-07 · baja** | Coincido. B0 y S1 limitan `core.autocrlf=false` a la aplicación externa. En post se configura el clon nuevo. Los hashes de las recetas coinciden. | Verifiqué el resultado corregido. No reproduje el fallo histórico con otra política. Mantener separados el control de Git, los bytes del disco y CL-01. |

## 4. Guardián y propuestas de ChatGPT

### Comportamiento observado

- `herramientas/comprobarViteParaRed.mjs:23–70` exige mínimo 8.3.8 y lista exacta congelada con solo 8.3.8. Comprueba la sintaxis y componentes numéricos seguros. Compara números, de modo que 8.3.10 supera el mínimo pero queda fuera de la lista. Rechaza desconocidas, ceros iniciales, preliminares y metadatos. La exclusión de metadatos es una decisión más estricta que la [precedencia SemVer](https://semver.org/spec/v2.0.0.html#spec-item-10). El límite de enteros seguros también es conservador.
- `compararVersiones` compara solo el núcleo. En E §6 una candidata rc.2 y la final dieron igualdad. Es correcto para el dominio estable declarado porque `evaluarVersion` filtra antes. Evitar reutilizar esa función para ordenar preliminares. El mensaje para toda versión inferior generaliza demasiado. El [aviso de H-01](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) afecta a 8.3.1 y señala 8.3.7 como parche de esa rama. D-020 mantiene el umbral 8.3.8. Conviene distinguir incumplimiento de política de aviso confirmado para cada versión.
- Líneas 78–129. Lee nombre y versión junto al proyecto, contrasta `createRequire` con `vite/package.json`, normaliza mayúsculas en Windows y toma la raíz de la URL del módulo. Sin consultas de red. Éxito 0, rechazo de política 1, lectura o resolución indeterminada 2. En el CLI real obtuve 1, aviso en español por stderr y stdout vacío. El `&&` de `package.json:9,12` condiciona el segundo comando a éxito bajo el cmd observado. No lancé esas cadenas.
- Las 41 pruebas usan directorios temporales distintos y procesos CLI separados. `pruebas/unitarias/comprobarViteParaRed.test.ts:31–52,110–164` cubre casos de lectura, política, otra carpeta inicial y rechazo explícito de 8.3.1. Parte del resultado esperado se calcula con la misma función probada. Faltan oráculos independientes del CLI para 0 y 2, resolución discordante, permisos, enlaces y ejecutable ausente.

### CX-06 · propuesta de severidad media · El CLI puede omitir la política

**Verificado, abierto.** La línea 131 omite `principal()` si la marca global de biblioteca vale true. En un proceso Node aislado inicialicé la misma marca que usa la prueba antes de cargar el punto de entrada. Con la instalación real, el proceso terminó en **0 sin salida**, frente a 1 sin marca (E §6). La prueba deja la marca en su contexto tras importar. El `afterAll` limpia carpetas. Un hijo nuevo ordinario no hereda ese objeto global. No encontré la marca activa en el arranque habitual ni demostré exposición remota.

**Impacto y propuesta.** Un invocador que confíe en el código de salida puede interpretar la omisión como aprobación. Separar biblioteca pura y CLI incondicional. Hasta entonces restaurar el estado global en `finally`, considerando la caché de módulos. Validar ambos estados en procesos independientes y usar un segundo paso inerte que solo registre si fue alcanzado. Debe permanecer inactivo con 8.3.1, error o falta de autorización.

### CX-07 · propuesta de severidad media · Identidad del ejecutable

**Verificado en esta instalación, garantía incompleta.** `node_modules/.bin/vite.cmd` remite a `..\vite\bin\vite.js`. Coinciden manifiesto, bin declarado, bloqueo y las líneas reales de los tres procesos locales (E §§1, 3 y 6). En cambio la prueba de proyecto ficticio de las líneas 43–52 y 133–137 consigue 0 únicamente con manifiestos. La resolución del JSON no verifica el lanzador que el intérprete buscará después. Un lanzador ausente, otra ruta de búsqueda o una instalación parcial pueden separar ambas identidades. Un enlace legítimo con resolución física distinta también puede causar rechazo conservador.

**Propuesta, abierta.** Resolver y validar la ruta física del binario dentro del paquete aprobado, y hacer que el lanzador use esa misma ruta con Node y argumentos controlados. Bloquear ambigüedades. Validar con sustitutos inocuos, lanzador ausente, rutas distintas, espacios y resolución desde otra carpeta. Revisar integridad de la instalación por separado. No se demuestra que la instalación actual esté alterada.

### Dos capas propuestas por ChatGPT

**Recomiendo ambas, sin implementarlas.** La versión admisible y el permiso para abrir una interfaz son decisiones independientes. Por defecto denegar LAN aun con 8.3.8. Tras decisión del creador, pedir una confirmación explícita por ejecución, limitada al servidor e interfaz previstos. Rechazar ausencias, ambigüedad, automatización sin permiso y valores persistentes heredados. Una variable que cualquiera puede definir solo previene accidentes. No acredita la identidad del creador. Si se exige autorización verificable, la concesión debe proceder de un mecanismo de confianza externo al propio script. Mientras tanto mantendría deshabilitadas las entradas LAN.

La [API de plugins de Vite](https://vite.dev/guide/api-plugin.html#configresolved) y la implementación instalada permiten una segunda comprobación. Referencias a `node_modules/vite/dist/node/chunks/node.js` 8.3.1.

| Punto | Utilidad y límites |
|---|---|
| `configResolved`, 37242–37267 y 37578 | Preferido para abortar pronto ante una configuración de servicio no permitida. Distinguir desarrollo y preview con el contexto de configuración, ambos usan serve. Revisar `server.host`, `preview.host` y WS efectivo, sin bloquear build por accidente. Se ejecuta en paralelo con otros hooks y no garantiza el valor posterior. |
| `configureServer`, 24648, 24883, 24919–24946 | Revalidar en desarrollo antes del arranque normal de entornos y HTTP. El objeto WS ya se creó. Revisar antes cualquier puerto o servidor WS separado, incluido lo derivado de HMR (2811, 24410–24423, 24546). Un host HTTP local por sí solo no garantiza todas las escuchas. |
| `configurePreviewServer`, 35374, 35428, 35454–35455 | Revalidar preview antes de resolver el host y escuchar. En esta versión añadir el hook también cambia la condición que detecta la ausencia de dist. Mantener una prueba de preview sin compilación. |

Limitar el modo local a `127.0.0.1` explícito. Comprobar opciones duplicadas antes de que el CLI las reduzca y repetir la observación de sockets al cambiar versiones. Otra configuración, un plugin que abra su propio socket o una invocación directa que no cargue el archivo quedan fuera. Estas capas requieren validación en la versión de destino y autorización nueva.

## 5. CX-03 y ejecución real

**52 pruebas.** `pruebas/unitarias/servidorLocal.test.ts:38–195,202–263` modela separadores, comillas, alias de npm, argumentos reenviados, host sin valor, `=` y repeticiones. Líneas 265–284 exigen las dos excepciones LAN literales, el fichero del guardián y un host local por arranque normal. Líneas 286–346 verifican nombres de configuración, variables, resolución de Vite y Playwright. Líneas 349–357 inspeccionan las guías.

**Reproducción sin red, E §6.** Extraje las funciones puras, retiré los tipos y añadí solo en memoria una entrada ficticia `otro` al objeto de scripts. La muestra con host externo explícito y el reenvío por npm dieron alarma. Los siguientes valores son texto de ensayo, nunca se enviaron al intérprete.

- `vite.cmd --host`, `VITE --host`, `call vite --host`, las variantes con `node.exe`, `npx.cmd` o `npm.cmd` y una cadena con `&& vite.cmd` produjeron **cero invocaciones y cero problemas**. El analizador omite comandos desconocidos. Sustituir el único comando dev por uno invisible fallaría por recuento. Añadir otro script o un segmento invisible a uno válido puede pasar.
- `cd otra && vite`, `SET HOST=x&& vite`, modo alternativo y una referencia de npx con versión dan una invocación aceptada sin validar directorio efectivo, entorno o paquete. Esto prueba lagunas de detección. No implica que esa variable por sí sola abra Vite. La gramática de cmd difiere de PowerShell y Bash en mayúsculas, comillas simples, punto y coma, escapes, expansión y cadenas. En sentido inverso, señaló una variable inocua y separó como orden un texto tras punto y coma que cmd puede tratar como parte de echo.
- El análisis de `npm run` no representa por completo los argumentos posicionales, los pasos pre/post, los paquetes externos, los scripts auxiliares ni los cambios de shell. En `node_modules/vite/dist/node/cli.js:653,708–709,807–808` prevalece el último valor duplicado. El control de Playwright compara con el primer `--port`. Dos puertos diferentes pasaron el analizador. Tampoco exige `--strictPort` ni revisa `webServer.env`. Los valores reales actuales son coherentes (`pruebas/playwright.config.ts:22,36–40`).
- La ronda «sin variables» conserva valores heredados. La segunda fija cinco variables y el `finally` las restaura. La búsqueda textual puede omitir alias, módulos importados y cargas externas. `resolveConfig` valida la raíz normal y simula la precedencia del host. No reproduce por sí mismo el CLI, el entorno completo del hijo ni todos los hooks. Se comprueba la ruta de configuración de desarrollo y falta la aserción equivalente de preview.

**Propuesta.** Comparar entradas completas aprobadas para dev, preview y Playwright, incluidos carpeta, versión local, puerto único, modo, argumentos y entorno permitido. Exigir revisión de scripts nuevos y pasos auxiliares desconocidos. Usar sustitutos que registren argumentos y rutas sin iniciar Vite, con positivos y negativos bajo el cmd usado por npm y bajo cada shell alternativo admitido. Mantener controles de ejecución local junto a las pruebas estáticas.

### Resultados de esta intervención

| Ejecución única | Resultado verificado en E §§2–3 |
|---|---|
| Vitest focalizado con salida detallada | 41/41 y 52/52, 93 aprobadas en 1,37 s |
| `npm run test:rapido` | Ambas comprobaciones de tipos correctas. 52 archivos, 755 aprobadas y 1 fallo esperado de 756. Vitest 35,42 s. Salida 0 |
| Desarrollo | npm 27148 → cmd 25304 → Vite 19540. Tres muestras en `127.0.0.1:5173` |
| Preview con dist preexistente | npm 19280 → cmd 3200 → Vite 21608. Tres muestras en `127.0.0.1:4173`. No se validó la actualidad de dist |
| `ratonLibre` | Playwright 22952 → cmd 12520 → nodo 16744 → cmd 29988 → Vite 20736. 21 muestras en `127.0.0.1:5174`. Trabajador 22944 y Chrome 16596. 1/1 en 16,7 s. Avisos de color conservados, salida 0 |

CIM y `netstat -ano` incluyeron descendientes y todos sus puertos TCP IPv4 e IPv6. Ninguna escucha IPv6, comodín o dirección ajena al bucle local observada. Puertos libres al inicio. El monitor detuvo deliberadamente los dos Vite persistentes (salida −1) y Playwright terminó por sí mismo. Tras dos segundos, **cero procesos vivos de cada árbol y cero escuchas**. El muestreo no descarta eventos más breves que el intervalo. No ejecuté entradas LAN, batería larga, instalaciones, regrabaciones, mediciones opcionales ni las corridas de B8.

## 6. Recuperación y reversión

**Verificado, E §§4–5.** En carpetas de prueba independientes ejecuté con Git Bash los bloques extraídos literalmente. El primer intento de B0 se detuvo al crear el destino temporal por permisos. Tras la autorización funcionaron los tres. Para leer los objetos del clon Git pidió reconocer su propietario. Limité la excepción de directorio seguro a ese clon y comando. Las huellas de todas las copias coinciden. Cotejé cada árbol con las 552 rutas de HEAD más las copias de su fase.

| Respaldo en `D:\Respaldos\LasParedesOyen` | Integridad y recuperación |
|---|---|
| `2026-12-22-fase0` · B0 | 15 archivos físicos. Manifiesto 10/10, repositorio 8/8. Cuatro modificados y tres nuevos. Árbol 555/555 más estructura aparte. Usar `FE-DE-ERRATAS.md`. El original omite crear `docs/auditorias` y aplicar únicamente el parche deja fuera los tres nuevos. |
| `2026-12-23-post-B1` · S1 | 36 archivos. 35/35 y 27/27. Diez modificados, quince nuevos, bloqueo y estructura aparte. Árbol 567/567. |
| `2026-12-23-post-B1.1` · 07:59 | 67 archivos y 16.316.393 bytes. 66/66 de respaldo, 64/64 de contenido, 32/32 de proyecto y estructura 1/1. Árbol 573/573. Once modificados, veinte nuevos más estructura, índice sin cambios. Bundle verificado y `git fsck --full --no-reflogs` correcto. |

**Líneas y fechas.** Las trece copias CRLF y sus variantes LF coinciden 13/13 en cada manifiesto. El paso opcional recupera los bytes y añade trece marcas de modificación en el clon. Mantendría LF al reconstruir para trabajar. R4 compara 560 idénticos y 13 diferencias de finales con la foto de entonces. Frente al árbol real de entrada conté 557 idénticos antes del paso opcional y 570 después. Difieren el informe de Claude, DECISIONS y el índice del historial. La R3 archivada aún no existía en esa ruta. La revisión R2 de Codex tampoco forma parte de la foto. Coincido con el límite temporal de R4.

**Portabilidad y pérdida de la USB.** B0 y S1 fijan rutas en D: y extraen el commit original con `git archive`. Sus parches solos no reconstruyen la base. Si se conserva post-B1.1, el clon de su bundle aporta ese commit para adaptar ambas rutas. Post se reconstruyó sin pedir objetos al original. El bundle incluye las tres ramas locales y tres etiquetas. Su main es `1fb67d6`. El objeto `c3e6392` está en la historia del clon, pero la referencia remota original no se preserva como tal. El stash no está incluido. El origen del clon es el bundle.

Sin una copia independiente que sobreviva, una avería de D: puede perder el trabajo sin commit. Las carpetas temporales de prueba en C: no constituyen la segunda copia autorizada. No seleccioné dispositivo. Para una recuperación operativa faltan dependencias y material ignorado excluido a propósito. La restauración desde el bloqueo queda sujeta a disponibilidad y autorización. No se ensayó un arranque desde una máquina limpia.

**Secretos.** Revisé nombres sensibles y patrones de claves privadas, tokens, credenciales en URL y asignaciones de secretos. Cero candidatos en 117 archivos externos al bundle y 1.533 objetos de Git distintos de árboles, de 2.544 objetos alcanzables. Es una búsqueda heurística. No excluye secretos arbitrarios, comprimidos o codificados, ni convierte metadatos personales, historia o `estructura.txt` en material publicable. Mantener la copia privada y las huellas de referencia en lugar independiente.

### CX-08 · propuesta de severidad media · Verificación incompleta de la segunda copia

**Verificado por inventario y lectura, abierto.** En `COPIAR-A-OTRO-DISPOSITIVO.md`, tabla inicial y §2, B0 se resume como diez archivos más erratas. Existen quince. Quedan fuera de su manifiesto el propio manifiesto, `SHA256SUMS-repositorio.txt`, `RECONSTRUCCION.md`, `INFORME-B0-B1.md` y la fe de erratas. La guía comprueba adicionalmente solo esta última. Si falta el manifiesto del repositorio, la verificación de esos diez y la fe aún puede pasar y la receta falla. En Bash se imprime FALLA y se continúa. El último comando puede devolver éxito. En PowerShell los contadores y el booleano final tampoco imponen un código de error global. No atribuyo corrupción a la copia actual.

**Propuesta.** Crear un inventario complementario de las tres carpetas, con recuentos y huellas externas de los propios manifiestos. Verificar rutas relativas, duplicados, faltantes y extras, acumular errores y terminar con código distinto de cero ante cualquiera. Probar en destino nuevo con carpeta del registro ya creada y reconstruir allí. Como prueba negativa futura usar una copia desechable incompleta por construcción. No alterar los originales.

### CX-04 y condiciones para B2

Claude registró 8.654 archivos, 1.738 carpetas, 114 vacías, cero enlaces y 202.591.825 bytes. Las tres huellas de manifiesto coinciden en su [evidencia §3](historial/2026-12-23-claude-evidencias-B1.1.md). Cargó Vite y Rolldown restaurados. Mi inventario inicial también suma 8.654 archivos. No repetí la copia ni la reversión. Los ensayos de Claude fueron a carpetas nuevas y la igualdad de esos manifiestos procede de sus registros.

[Microsoft documenta](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/robocopy) que `/MIR` incluye purga. Un destino invertido o incorrecto puede borrar archivos ajenos. Códigos inferiores a 8 pueden indicar extras o diferencias. Una copia con `/E` sobre una instalación usada también puede dejar residuos.

1. Con autorización de B2, detener escritores, verificar espacio, enlaces, archivos especiales y rutas físicas disjuntas. Crear S2 justo antes de instalar, con ambos manifiestos del proyecto y copia íntegra de dependencias. Verificar archivos, directorios vacíos y huellas antes de cualquier cambio.
2. Preferir una restauración a carpeta nueva, verificarla y conservar la instalación desplazada hasta validar el resultado. Evitar purgar en sitio. Si se contempla un espejo, exigir destino dedicado, revisión previa de las diferencias y confirmación de las rutas. Nunca restaurar desde HEAD.
3. Restaurar `package.json` y `package-lock.json` de S2, luego el árbol comprobado. `npm ci` queda como alternativa solo si se autoriza. Contrastar hashes antes de ejecutar herramientas que escriban cachés, binarios nativos, versiones, configuración, rechazo del guardián, pruebas y escuchas. Solo esa evidencia permitirá reconsiderar CX-04.

## 7. CL-04 · Vitest y diseño experimental

**Hechos.** En [R1 §11](historial/2026-12-23-CODEX-REPORT-R1.md) cambié la letra del directorio inicial con el CLI relativo y `--maxWorkers=1 --no-file-parallelism --no-cache`. Desde d: fallaron `afterEach` en retirada, línea 112, por falta de suite, y `describe` en puerta, línea 64, por `config` indefinido. Ambas recogieron cero pruebas. Desde D: dieron cinco aprobadas y una aprobada más una falla esperada, respectivamente. Incluso al fallar se imprimía D: en el encabezado. El directorio del proceso y su ruta física diferían en la letra.

Los registros de Claude sitúan ambos episodios en D: mayúscula con Git Bash y las mismas versiones. A las 01:10, tras crear la prueba del guardián, faltó el runner en `beforeAll:31`. A las 01:13, tras reescribir la de servidor, `describe:202` falló leyendo `config`. Cero pruebas en ambos. La primera repetición dio 41/41. La segunda recogió las 52, con tres fallos de documentación legítimos y posteriores correcciones. El episodio 1 precede a ejecutar el cuerpo del hook que activa la marca global. Los registros incompletos impiden certificar el entorno exacto de cada trabajador en el momento del error. Mis dos invocaciones actuales desde D: no reprodujeron el incidente.

**Dictamen.** D: mayúscula no basta como prevención. La diferencia entre d: y D: sigue siendo una variable de interés. Las tres firmas son compatibles con un problema de inicialización durante la recogida. No hay prueba de una causa única ni de duplicación efectiva de módulos. No sumo fallos históricos sin firma. La comparación entre R1 y R3 también varía archivos, lanzamiento, paralelismo y caché.

| Hipótesis | Evidencia que falta |
|---|---|
| Normalización de rutas o dos instancias del ejecutor | Comparar cwd real, realpath, URL de módulo, raíz resuelta e identidad de módulos del proceso y trabajadores. Registrar diferencias de mayúsculas, separadores y enlaces. |
| FAT32 y primera ejecución tras escritura | [Microsoft describe una resolución de escritura FAT de dos segundos](https://learn.microsoft.com/en-us/windows/win32/sysinfo/file-times). Un cambio rápido podría conservar la marca temporal. Faltan tiempos reales, tamaño, huellas y un consumidor de esa marca que explique la falla. |
| Node, Vite, Vitest o cachés | Mantener fijo Node. Separar resolución y transformación de Vite de la colección de Vitest. El mensaje de transformación por ejecución reduce la hipótesis de persistencia de esas transformaciones. La caché de resultados sí cambió. Ninguna de las dos observaciones demuestra causalidad. |
| Proceso, concurrencia o trabajador | Comparar PID, tipo de pool, aislamiento, orden, estado inicial y temporización. Una ejecución con un trabajador también puede tener proceso padre y trabajador separados. |

### Propuesta para D-027, sin ejecutar

| Etapa | Vite | Vitest | D: / d: |
|---|---|---|---|
| A, antes de B2 | 8.3.1 | 5.0.2 | 20 / 20 |
| B, después de B2 | 8.3.8 | 5.0.2 | 20 / 20 |
| C, tras autorización y actualización independiente | 8.3.8 | versión aprobada | 20 / 20 |

- Definir una corrida como un proceso nuevo con un filtro fijo, por ejemplo `retiradaSinSalida.test.ts` de R1, idéntico en las 120. Conservar antes el guion, los argumentos relativos de R1, la semilla de orden y el criterio de clasificación. Usar 20 pares por etapa, diez en cada orden, aleatorizados con la misma semilla. Sin repeticiones selectivas ni sustitución de fallos.
- Mantener equipo, puerto USB, carpeta, sistema de archivos, Node, intérprete, configuración, opción de caché, pool, trabajador, carga de fondo y pausa constantes. Verificar que el proceso hijo realmente conserve la letra asignada. Si el lanzador la normaliza, registrar condición inválida y detener para revisar el método. Evitar mezclar procesos iniciados por npx y Node directo.
- Por corrida guardar identificador, hora, intervalo desde escritura, argumentos, PID y descendientes, rutas observadas, hashes del archivo, configuración y bloqueo, versiones resueltas, estado de cachés y salida íntegra desde antes del arranque, código, señal, duración y número recogido. Distinguir cero pruebas por firma, fallo real, fallo esperado y error de infraestructura. Informar frecuencias por grupo, incertidumbre y pares discordantes. Cero en veinte no acredita eliminación del problema.
- Las etapas cambian con el tiempo y pueden arrastrar cambios transitivos, por ejemplo Rolldown. Registrar la diferencia de dependencias y cualquier desviación de versión. Si B2 cambia de objetivo, pedir revisión de D-027 antes de interpretar B. Un cambio de frecuencia entre etapas no aísla por sí solo una biblioteca.
- **Experimento independiente y sujeto a autorización.** En copias desechables equivalentes, cruzar FAT32 y NTFS con letra normalizada, sin reescritura frente a primera ejecución tras escritura controlada, repetición inmediata y espera mayor que dos segundos. Igualar bytes finales y registrar tamaño y tiempos observados. Alternar orden y controlar cachés. Preferir volúmenes de prueba comparables sobre el mismo medio sin reformatear el original. Comparar USB D: con SSD C: confundiría sistema de archivos, dispositivo y ruta. Ensayar cambios de Node, pool o caché por separado. No incorporar esos tratamientos a los 120.

## 8. Decisiones pendientes y control de entrega

1. Elegir dispositivo independiente y autorizar copia privada, verificación integral y reconstrucción desde ese destino. Decidir por separado si proteger el stash y cómo incluir documentos posteriores. No dar por salvado el trabajo con una segunda carpeta en D:.
2. Resolver las observaciones D-019 y D-023 y decidir si autorizar el refuerzo de CX-03 y las propuestas CX-06 a CX-08. Mantener bloqueada la red. La clasificación de los nuevos hallazgos es propuesta de Codex.
3. Autorizar por separado A de B8 antes de B2. Antes de instalar, confirmar objetivo, avisos vigentes, simulación, compatibilidad, S2 y criterios de reversión. No inferir permiso de instalación o LAN de la revisión. Los commits corresponden al creador.

**Integridad.** Antes de escribir la entrega coincidieron las 574 rutas y sus bytes, el índice lógico, referencias, stash y los 8.626 archivos de dependencias fuera de cachés. De 28 archivos de caché cambió únicamente el `results.json` ignorado de Vitest (E §§5 y 7). Las únicas escrituras documentales de esta entrega son este informe, R1 archivada y E. No modifiqué código, pruebas, configuraciones, paquetes, archivos del creador, informes ajenos ni decisiones. No realicé operaciones de publicación ni cambios de Git. Quedo a la espera de autorización.
