# CHATGPT-REVIEW — informe consolidado para la revisión de ChatGPT · R2

> Archivo autocontenido para adjuntar en ChatGPT: no hace falta ver capturas ni mensajes anteriores. Lo consolidó
> **Claude Code** el 2026-12-23 a las 00:45 (UTC−05:00), a pedido del creador (mensaje del 2026-12-23, aquí **M9**).
>
> **Informes usados:**
>
> - `CODEX-REPORT.md` **R1** (2026-12-22 23:43). Es la primera revisión con la auditoría original de Codex (parte I) y su
>   dictamen sobre Claude R1, B0 y B1 (parte II).
> - `CLAUDE-REPORT.md` **R2** (2026-12-23 00:45), con las respuestas de Claude.
> - La revisión técnica que hizo ChatGPT del consolidado R1, tal como la transmitió el creador en M9.
>
> **Revisión anterior:** `historial/2026-12-22-CHATGPT-REVIEW-R1.md`. En ella, lo que se decía de Codex venía de un
> resumen del creador. Esta R2 se basa en el informe de Codex en el repositorio.
>
> **Aviso de autoridad.** Las recomendaciones de ChatGPT y de las otras IA **no son decisiones del creador** ni
> autorizan nada. Solo el creador decide (ver §10). Ningún hallazgo está cerrado.

## 1. Estado general del proyecto

**Las Paredes Oyen** es un juego de terror en primera persona hecho sin motor comercial: TypeScript estricto, Three.js
r186 con WebGL 2, Web Audio con HRTF y oclusión, Vite, Vitest, Playwright y Capacitor 8 para Android. Es un proyecto
propio de Carlos Manuel Turizo Hernández (estudio «El Mundo de Manu»). Está publicado en la web
(`almendros.elmundodemanu.com`, que sirve `origin/main` = `0.1.0+c3e6392`) y en Google Play. Se juega de principio a
fin, del Piso 4 a la calle.

El enemigo, **El Inquilino**, vive dentro de las paredes y oye. Es una máquina de estados (paredes, investigando,
cazando, acechando, retirada; el 35 % de las retiradas son falsas) con A* sobre una rejilla de celdas de 1,3 m.

El 2026-12-22 empezó la **Fase 0 (estabilizar)**:

- auditoría integral;
- corrección de un error de la IA: la retirada iba hacia el jugador;
- auditoría independiente de Codex: hallazgos H-01 a H-09;
- plan B0–B9, aprobado por el creador como hoja de ruta;
- B0 (respaldo) y B1 (servidor solo local);
- este sistema de colaboración.

**Papeles:** el creador autoriza todo; Claude Code desarrolla; Codex audita; ChatGPT revisa y aconseja.

## 2. Estado actual de Git

- Rama `sprint-5`, HEAD `83864b6` = `origin/sprint-5`. Frente a `origin/main` (`c3e6392`): 0 detrás, 3 delante.
- **Nada del trabajo de la Fase 0 tiene commit**: los hace el creador a mano. Nada preparado; sin push, merge, stash,
  reset ni cambio de rama.
- **Pendiente: 10 archivos modificados.**
  - IA (Fase 0): `src/ia/Entidad.ts`, `src/ia/Navegacion.ts`, `src/ia/estados/EstadoRetirada.ts`.
  - B1: `package.json`, `vite.config.ts`, `pruebas/playwright.config.ts`, `README.md`, `docs/04-PROTOCOLO-PLAYTESTING.md`.
  - Documentación: `docs/05-ESTADO-DEL-PROYECTO.md` y `CLAUDE.md`.
- **Pendiente: archivos nuevos sin seguimiento.**
  - Pruebas: `retiradaSinSalida.test.ts`, `puertaConLlaveForzada.test.ts` y `servidorLocal.test.ts`.
  - Documentación: la auditoría integral, `AGENTS.md`, `docs/colaboracion/` (5 archivos y 5 en el historial).
  - `estructura.txt`, del creador.
- Instalados: Vite 8.3.1, Vitest 5.0.2, Rolldown 1.2.11.
- **Respaldo local** (B0): `D:\Respaldos\LasParedesOyen\2026-12-22-fase0\`. Está en la misma unidad que el proyecto y
  es anterior a B1.

## 3. Resumen ejecutivo

1. **La retirada volvía hacia el jugador.** Claude la corrigió con TDD. En un barrido de 2258 posiciones geométricas
   centradas, los casos en que ella se acercaba más de lo permitido **durante el trayecto** pasaron de 572 a 0.
   **Codex lo reprodujo** (161/173/173/65 por piso → 0). La batería caminando dio igual antes y después: 89 pasaron, 2
   se saltaron a propósito, 0 fallaron.
2. **La garantía no es completa.** Codex reprodujo cuatro problemas:
   - un acercamiento de **0,356 m** desde una posición decimal, cuando el margen es de 0,3 m (H-03);
   - una **desaparición a la vista** al terminar una retirada falsa (H-04);
   - el **deslizamiento con la pose quieta** (H-09);
   - el **desbloqueo de la puerta del 402** (H-02).

   Veredicto de Codex sobre la Fase 0: **requiere correcciones**.
3. **B0 y B1:** Codex los aprobó **con observaciones**:
   - en B0, los datos están íntegros (10/10 y 8/8 huellas; 7/7 contenidos reconstruidos en memoria), pero la receta
     escrita no funciona tal cual (CX-01);
   - en B1, la configuración local es correcta, pero las guías siguen ofreciendo la LAN (CX-02), la prueba admite
     falsos negativos (CX-03) y la vuelta atrás propuesta para B2 desharía B1 (CX-04).

   ChatGPT coincide: implementados y revisados, **no cerrados**.
4. **Claude acepta los 5 CX y corrige 6 afirmaciones propias** (§6). Adopta las severidades de Codex como referencia
   de trabajo.
5. **Siguiente paso propuesto (no autorizado): B1.1**, un bloque pequeño, sin tocar el juego, que resuelve CX-01 a CX-05
   y CL-05 antes de B2 (§8).

## 4. Hallazgos

Severidad de Codex, la original, que ChatGPT recomienda conservar provisionalmente. Claude la adopta como referencia de
trabajo. Las oficiales las fija el creador.

| Id | Sev. | Hallazgo | Evidencia principal | Estado · bloque |
|---|---|---|---|---|
| H-01 | crítica | Vite 8.3.1 vulnerable (GHSA-p4f5-76q4-ffq7, RCE con el servidor abierto); antes de B1, `dev`, `preview` y Playwright abrían la red | `package.json`, `vite.config.ts`, aviso oficial | Abierto; mitigado por B1 · B1.1, B2 |
| H-02 | alta | La IA puede aparecer dentro del 402, atravesar su puerta y **borrar la cerradura** | `Entidad.ts:276-278` (`desbloquear`), `Nivel.ts:82-86` (coste 3 con llave), `Puerta.ts:153` | Abierto · B3 |
| H-03 | alta | El margen se valida en centros de celda; el movimiento continuo lo incumple (0,356 m en el Piso 4; ≈ 0,340 m en el 1) | `Entidad.ts:191-198,231-236` | Abierto · B4 |
| H-04 | alta | Al vencer la espera de una retirada falsa se hunde sin mirar la visibilidad: desaparece a la vista | `EstadoRetirada.ts:59-62` | Abierto · B5 (ya pasaba antes) |
| H-05 | media-alta | La ruta no se revalida cuando el jugador se mueve (de 3,02 a 2,60 m) | `Entidad.ts:231-236`, `EstadoRetirada.ts:65-77` | Abierto · B4 |
| H-06 | media | El margen se recalcula en cada plan: no hay límite para toda la retirada | `Entidad.ts:234` | Abierto · B4 |
| H-07 | media | Espera indefinida a la vista; el destino de **respaldo** puede ser una cabina abierta, una puerta o un punto obligatorio | `EstadoRetirada.ts:70-77`, `Navegacion.ts:104-110,127`, `Ascensor.ts:143-145` | Abierto · B6 |
| H-08 | media | Cruza puertas a medio moverse; no choca con muebles | `Entidad.ts:276`, `Puerta.ts:131` | Abierto · B7 (o B3 si afecta a cerraduras) |
| H-09 | baja | Reanuda la marcha con pose quieta: se desliza con pasos audibles | `EstadoRetirada.ts:30,70-76`, `ModeloEntidad.ts:300-318` | Abierto · B4 |
| CX-01 | media | La receta de reconstrucción de B0 copia a `docs/auditorias/` sin crear la carpeta (no existe en `HEAD`) | `RECONSTRUCCION.md:41,46` | Abierto · B1.1 |
| CX-02 | alta | README y protocolo de pruebas indican `npm run dev:lan` «en red de confianza», sin decir que la LAN no se usa mientras Vite sea vulnerable (decisión D-012) | `README.md:364-376`, `04-PROTOCOLO:63-67` | Abierto · B1.1 |
| CX-03 | media | La prueba de exclusividad toma solo el primer `--host`, no marca `0.0.0.0`, `::`, IPs de red ni repeticiones, y exceptúa cualquier nombre `*:lan` | `servidorLocal.test.ts:15-18,38-49` | Abierto · B1.1 |
| CX-04 | alta | La vuelta atrás de B2 proponía restaurar `package.json` «de Git», lo que devolvería `vite --host` (B1 no tiene commit) | informe de B0/B1, línea 112 | Abierto · B1.1 + B2 |
| CX-05 | media | `AGENTS.md` generaliza «Claude» como «el agente», y `CLAUDE.md` ordena escribir `CLAUDE-REPORT.md`: Codex recibe instrucciones contradictorias | `AGENTS.md:3-5`, `CLAUDE.md` §1 | Abierto · B1.1 / B9 |
| CL-01 | baja | 13 archivos de `src/` en CRLF en el árbol (mismo contenido que el commit) | `git ls-files --eol` | Abierto, aparte |
| CL-02 | media | La visibilidad se mira en un solo punto a 1,2 m | `Visibilidad.ts:44`, `EstadoRetirada.ts:67` | Abierto · B5 |
| CL-03 | media | Mientras se queda a la vista en la retirada no hay regla de presencia | `EstadoRetirada.ts:55,108` | Abierto · B6 |
| CL-04 | media | Fallo intermitente de Vitest («failed to find the current suite») | Codex lo reprodujo con la ruta `d:\` en minúscula; causa histórica sin confirmar | Abierto · B8 |
| CL-05 | baja | La regrabación manual de `directorNormal` usa la config de la etiqueta `gate1-congelado` (`host: true`) | `directorNormal.spec.ts:7-9` | Abierto · B1.1 |
| CL-06 | info | Vite 8.4.5 pasa a Rolldown 1.5; B2 usa 8.3.8 | — | Registrado |
| CL-07 | baja | Con `core.autocrlf=true`, `git apply` fuera de un repositorio escribe CRLF | — | Registrado; ligado a CX-01 |
| CL-08 | info | `AGENTS.md` vacío apareció sin causa conocida (ya inicializado) | — | Origen abierto |

## 5. Evidencias técnicas clave

- **Métrica del barrido.** La prueba mide `m.minimas() < m.inicial − 0.35`, es decir, la distancia **mínima durante el
  trayecto**. Si solo se mira la posición final, los casos anteriores serían 5/32/32/8 (Codex). La tolerancia de la
  prueba (0,35 m) es más laxa que la constante (0,3 m).
- **Contraejemplo de H-03** (Piso 4, real):

  | Dato | Valor |
  |---|---|
  | Jugador | (31,313139, 4,196775) |
  | Entidad | (29,234089, 2,635510) |
  | Distancia inicial | 2,600000 m |
  | Mínimo permitido | 2,300000 m |
  | Mínimo observado | **2,244128 m** |

  Ruta: `(22,2) → (22,1) → … → (26,1)`.
- **H-04, reproducción de Codex:** callejón; el jugador deja de mirar; empieza la falsa; vuelve a mirar antes de que
  termine la espera; ella desaparece con el punto todavía a la vista. Aleatorios fijos 0,1 y 0,34999.
- **H-02:** con la clase real de `Puerta` y `p402`, la llave pasa de `llave_402` a `null` y la puerta queda abierta y
  sin colisión. Al restablecer el nivel (muerte o carga) vuelve cerrada y con llave. La medición del 402 exige el
  objetivo actual (`PuntoMedicion.ts:42-51`), así que el salto completo del acertijo **no está demostrado**, pero sí la
  entrada temprana a documentos.
- **H-07, cabina:** el coste infinito rige solo mientras sus puertas no están abiertas del todo (`Ascensor.tapa`). El
  destino preferido excluye la cabina, pero el respaldo («la celda más lejana») no.
- **Riesgo de integración de B3** (Codex, confirmado por Claude): `irHacia` falla sin vaciar el camino, y la caza
  (`EstadoCazando.ts:53-72`) sigue el camino viejo y puede dar un último «deslizamiento» hacia el jugador. Con una
  cerradura que cambia a mitad de ruta, el camino viejo podría cruzarla.
- **Incidente de Vitest (Codex):** mismo Node, misma instalación y mismo archivo.

  | Ruta de arranque | Resultado |
  |---|---|
  | `d:\JuegoDeTerror` (minúscula) | «Vitest failed to find the current suite», 0 pruebas |
  | `D:\JuegoDeTerror` (mayúscula) | Las pruebas pasan |

  Mecanismo plausible: dos identidades del mismo módulo, documentado en las incidencias oficiales #10692 y #11011.
  No explica con certeza los fallos históricos.
- **Vite:**
  - el aviso crítico afecta a `>=8.3.0 <8.3.7` con el servidor de desarrollo abierto; está corregido en 8.3.7
    (Rolldown 1.2.17);
  - el proyecto eligió provisionalmente 8.3.8, que pide `rolldown ~1.2.18`;
  - Codex había propuesto originalmente 8.4.5 y considera razonable 8.3.8, condicionada a verificar al instalar.

## 6. Claude frente a Codex

**Acuerdos confirmados en el repositorio:**

- 572 → 0 en posiciones centradas y 662 + 1 falla esperada;
- la causa raíz y la solución de la retirada;
- la regla de cerraduras D-008;
- B2 necesario;
- los 9 H y los 5 CX.

**Correcciones que Claude hace a su R1** (le daban la razón a Codex):

| R1 decía | Corrección |
|---|---|
| 572/2258 «terminan más cerca» | Es el **mínimo durante el trayecto** |
| H-06 tiene un «piso» de ≈ 4,6–4,7 m con el jugador quieto | Falso: el destino de respaldo no exige distancia mínima; Codex vio casos a 2,6 m |
| La cabina siempre tiene coste infinito | Solo cerrada; el respaldo puede elegir una cabina abierta |
| Peor caso de H-03 ≈ 0,40–0,45 m | Solo entre centros; desde una posición decimal no hay cota |
| Severidades más bajas (H-01 media tras B1; H-03 baja-media; H-04 media) | Adopta las de Codex |
| La vuelta atrás de B2 «desde Git» | Desharía B1 (CX-04) |

**Diferencias que quedan** (no de fondo, de medición):

- **Recuentos del 402.** Claude: 23/1368 apariciones (desde el 401) y 7,9 % = 582/7325 destinos sorteados. Codex: 29/1368
  (ocho orientaciones, desde el 401 y el 403), y no reproduce el 7,9 %. El guion de Claude se perdió con la carpeta
  temporal de la sesión: no se puede reconciliar.
- **Permanencia a la vista a los 30 s, Piso 1:** Claude 32, Codex 25, con criterios distintos.
- **Origen de CL-08 y causa histórica de CL-04:** sin evidencia.

**Acordado para lo sucesivo:** los barridos vivirán en el repositorio con su definición escrita. Se registrarán por
separado el mínimo continuo, el mínimo muestreado, la distancia final y cada evento del 402: plan, consulta,
desbloqueo, entrada en la celda, cruce de la hoja y llegada.

## 7. Recomendaciones de ChatGPT (M9) y posición de Claude

Son recomendaciones transmitidas por el creador; **no son decisiones**.

| Tema | ChatGPT recomendó | Claude |
|---|---|---|
| B0/B1 | Implementados y revisados con observaciones, no cerrados | De acuerdo |
| Orden | B2 antes de B3, pero primero respaldo, guías de LAN, pruebas de seguridad y reversión | De acuerdo: B1.1 (§8) |
| B3 | La región del jugador no basta; combinar progresión, cerraduras reales, regiones accesibles y excepciones narrativas explícitas; contemplar el punto de control dentro del 402 | De acuerdo. Propone **zonas protegidas declaradas en los datos del piso** (celdas, puertas, condición de acceso legítimo, como la bandera `abierta:p402`, y excepciones por identificador, como el clímax del 402). Rechazo seguro de apariciones, incluidos los guiones directos; coste infinito en todos los estados; la IA no desbloquea; se invalida el camino viejo al fallar el replanteo. Una barrera temporal, como la cabina cerrada, no es una zona protegida |
| B4 | Presupuesto acumulativo de 0,3 m por retirada, 1 mm global, segmentos completos y desplazamiento efectivo; sin recuperación ni reinicio; el movimiento del jugador no consume | De acuerdo. Consumo por fotograma = `max(0, d(inicio, jugador ahora) − mínimo de d(tramo recorrido, jugador ahora))`. La planificación valida contra el presupuesto restante sin gastarlo; solo la ejecución gasta |
| B5 | Visibilidad híbrida conservadora; ante la duda, no desaparecer | De acuerdo. Varios puntos del modelo renderizado (cabeza, hombros, manos, cadera, rodillas, pies y esquinas de la caja) con margen de campo visual y oclusión en la rejilla, en CPU y determinista |
| B6 | Amenaza, avisos y presencia, sin cazas injustas a través de barreras ni bloqueos indefinidos | De acuerdo (D-014, CL-03) |
| B7 | Tolerancia cero para cruces de cerraduras, saltos de progresión, bloqueos obligatorios y barreras prohibidas; solapamientos visuales aparte | De acuerdo |
| B8 | 4 grupos (D/d × antes/después) de 20 corridas = 80, con autorización | De acuerdo con el diseño. D-013 decía 40: lo decide el creador. Como B2 cambia Vite, que también usa Vitest, propone correr los grupos «antes» **antes de B2** |
| Severidades | Conservar las de Codex provisionalmente | De acuerdo |

## 8. Propuesta B1.1 (Claude; no autorizada)

Sin tocar `src/`, el juego ni la IA.

| Momento | Qué | Hallazgo |
|---|---|---|
| Antes de B2 | **S1**: instantánea nueva del estado posterior a B1, en `D:\Respaldos\LasParedesOyen\2026-12-23-post-B1\`. Incluye el parche, las copias de los 10 modificados, de los nuevos y de `package-lock.json`, `estructura.txt` aparte, el estado, las versiones y un manifiesto con **todos** los archivos. La carpeta de la Fase 0 no se toca | CX-04 |
| Antes de B2 | **Receta corregida** (`set -euo pipefail`, `mkdir -p` de cada destino, `apply --check`, todas las huellas, comparación de todo el árbol salvo los 13 de CL-01) **extraída del propio documento** y ejecutada en carpetas vacías nuevas, con el registro guardado | CX-01 |
| Antes de B2 | Aviso «no disponible mientras Vite sea vulnerable (D-012)» en README, protocolo y comentarios de `vite.config.ts`. **Opción:** un guardián (`herramientas/comprobarViteParaRed.mjs`) que hace fallar `dev:lan` y `preview:lan` si la Vite instalada es menor que 8.3.7 (o 8.3.8). Se prueba solo la función y el guion aislado, nunca `npm run dev:lan` | CX-02 |
| Antes de B2 | Prueba reforzada: todas las apariciones de `--host` en ambas sintaxis, comandos encadenados y `npx`; solo `127.0.0.1` fuera de `dev:lan` y `preview:lan` (nombres exactos). Ejemplos negativos (`0.0.0.0`, `::`, `[::]`, IP de red, `localhost`, repeticiones, `x:lan`). Configuración efectiva con `resolveConfig`. URL de Playwright con `new URL()` | CX-03 |
| Antes de B2 | La reversión de B2 contra **S2** (§9), no contra Git | CX-04 |
| Antes de B2 | Delimitar en `AGENTS.md`, `CLAUDE.md` y el protocolo qué lee y escribe cada agente, y cuándo toca la bitácora | CX-05 |
| Antes de B2 (no bloquea) | Comentario de `directorNormal.spec.ts:7-9` con `--host 127.0.0.1` | CL-05 |
| Al empezar B2 | **S2**: instantánea justo antes de `npm install` | CX-04 |
| Durante B2 | Escuchas IPv4 e IPv6 por árbol de procesos en dev, preview y Playwright (solo `127.0.0.1`; HTTP 200; 0 escuchas al detener); scripts intactos tras `npm install`; CR = 0; el guardián acepta 8.3.8 | CX-03, CX-02 |
| Después de B2 | Revisión de Codex; `dev:lan` una sola vez, con autorización; CL-05 en la próxima regrabación | — |

**Alcance:**

- unos 9 archivos modificados y 2 nuevos (si se adopta el guardián), unas 200–300 líneas, casi todas de la prueba;
- `test:rapido` varias veces y, si se autoriza, tres arranques locales y un recorrido corto;
- una intervención de 1–2 h, sin instalaciones ni red.

**Riesgos:**

- El orden S1 → cambios → pruebas → S2 → B2 es obligatorio.
- El guardián cambia `package.json`.
- `resolveConfig` dentro de Vitest podría interactuar con CL-04.
- Los respaldos están en la misma unidad D:.
- El texto del README es público.

## 9. Reversión segura de B2 (propuesta)

1. Detener solo los procesos de B2, por PID.
2. Copiar `package.json` y `package-lock.json` **desde S2** y comprobar las huellas. Nunca `git checkout`, `restore`,
   `stash` ni `reset`.
3. `npm ci`: reinstala la Vite 8.3.1, solo local, con el guardián bloqueando la LAN. Alternativa sin red: restaurar una
   copia de `node_modules` (690 MB) hecha en S2.
4. Verificar:
   - `npm ls`: 8.3.1, 5.0.2 y 1.2.11;
   - los scripts de B1 intactos y la huella igual a la de S2;
   - `servidorLocal.test.ts` y `test:rapido`;
   - el guardián rechaza la LAN;
   - las escuchas solo en local.
5. Documentar. No reintentar sin autorización. La reversión se autoriza junto con B2.

## 10. Decisiones del creador (resumen de `DECISIONS.md`)

| Id | Decisión | Estado |
|---|---|---|
| D-001 | Auditoría integral sin cambios | Cumplida |
| D-002 | Fase 0 inicial: corregir la retirada con TDD; reproducir el 402 sin corregirlo; propuestas | Ejecutada |
| D-003 | Sin commit, push, merge, stash, reset, rama ni despliegue; sin instalar; no tocar `estructura.txt` ni `Juego.ts` | Vigente |
| D-004 | 47 recursos de Poly Haven fuera del repositorio; armas en cuarentena | Vigente |
| D-005 | Dirección: del Piso 4 a la calle; nunca un shooter | Vigente |
| D-006 | Gestor de recursos y piloto en el 401: futuro | Vigente, no autorizado |
| D-007 | No correr `MEDIR_*`; `medirCerraduras` es prioritaria | Vigente |
| D-008 | Regla de las cerraduras, general y centralizada | Diseño aprobado; B3 no autorizado |
| D-009 | Vite 8.3.8 provisional; Vitest aparte; revisar `npm audit fix --dry-run --json` antes de cualquier `audit fix` | Instalación no autorizada |
| D-010 | Congelar archivos durante la revisión de Codex | Cumplida |
| D-011 | Pendientes conservados (402, 22→25, inmovilidad, Vitest, mediciones, `AGENTS.md`, dependencias, recursos) | Vigente |
| D-012 | Servidor solo local; LAN explícita; nada de LAN con Vite vulnerable | Implementado en B1 |
| D-013 | Plan B0–B9 como hoja de ruta con ajustes obligatorios | Vigente; autorizados B0 y B1 |
| D-014 | Opción A: se queda mientras la miran, sin volverse inofensiva | Vigente |
| D-015 / D-016 | B0, B1, pruebas cortas, preparar B2, documentación | Ejecutadas; revisadas por Codex con observaciones |
| D-017 | Sistema de colaboración | Ejecutada (en `DECISIONS.md` aún figura «en curso») |
| M9, 2026-12-23 (sin transcribir) | «Autorizo exclusivamente esta revisión, planificación y actualización de los informes propios y del consolidado.» No implementar correcciones, no instalar, sin `npm audit fix`, sin LAN, sin baterías largas, sin operaciones de Git | Esta intervención |

## 11. Decisiones pendientes del creador

1. Autorizar B1.1, entero o por partes, y decidir si se adopta el guardián y con qué umbral (8.3.7 u 8.3.8).
2. Si Codex revisa B1.1 antes de B2 (Claude lo recomienda) o ambos juntos.
3. B2: cuándo, y si la reversión es con `npm ci` o con una copia de `node_modules`.
4. Si se copian los respaldos a otro medio y si se añade una fe de erratas a la carpeta de la Fase 0.
5. B3: si la criatura puede manifestarse dentro del 402, fuera del clímax, cuando el jugador reaparece allí con la llave
   y la puerta sigue cerrada.
6. B8: 40 u 80 corridas, y si los grupos «antes» van antes de B2.
7. Si adopta las severidades de Codex como oficiales.
8. Si se transcriben M9 y el estado de D-017 a `DECISIONS.md` y se registra en la bitácora.
9. Siguen pendientes: CL-01 (CRLF), `medirCerraduras` y el commit de la Fase 0 (a mano).

## 12. Preguntas concretas para ChatGPT

1. **B1.1:** ¿el guardián de versión para `dev:lan` aporta lo bastante frente a solo documentar? ¿Umbral 8.3.7 (primera
   sin avisos conocidos) u 8.3.8 (la elegida)?
2. **CX-03:** ¿basta el analizador estático con ejemplos negativos y `resolveConfig`, más la observación de escuchas,
   para considerar verificada la exposición? ¿Falta algún vector, como variables de entorno o un `vite.config` alternativo?
3. **B3, punto de control `sala402`:** con el jugador dentro, la llave en el inventario y la puerta aún cerrada, ¿qué
   debería poder hacer la criatura fuera del clímax: nada dentro (solo desde las paredes) o manifestarse dentro?
4. **B4:** ¿es correcta la fórmula de consumo por fotograma (§7) para un tramo que se acerca y se aleja dentro del mismo
   fotograma? ¿Ven doble contabilidad entre planificación y ejecución?
5. **B8:** ¿correr los grupos «antes» antes de B2 separa bien el efecto de Vite del de Vitest, o conviene un quinto grupo
   (después de B2 y antes de actualizar Vitest)?
6. **Orden:** ¿revisión de Codex entre B1.1 y B2, o una sola revisión de ambos?

## 13. Próximos pasos propuestos

1. El creador decide las pendientes de §11.
2. Con autorización: **B1.1** → (revisión de Codex) → **B2** → B3 → B4 → B5 → B6 → batería completa → B7 → B8 → B9.
3. Codex, en su próxima revisión, responde a las correcciones de Claude R2 y a la propuesta B1.1, por sus
   identificadores.
