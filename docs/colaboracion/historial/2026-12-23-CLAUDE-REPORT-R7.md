# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R7** · 2026-12-23 11:40 (UTC−05:00) · Claude Code (Claude Opus 5.5) |
| Intervención | **M14** ([D-040](DECISIONS.md#d-040)): Poly Haven fuera de Git, una corrida directa de Vitest con Node, instrucciones de pruebas, preparación de B2 y propuesta del primer sprint visual |
| Git | `sprint-5`, HEAD `83864b6`, índice vacío, stash `b230cdbc`: igual al empezar y al terminar. Sin commit, push, merge ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R2, `b5286543…a1b1`, sin cambios |
| Anteriores | [R6](historial/2026-12-23-CLAUDE-REPORT-R6.md) (`b5258801…9a0a`, M13: suite en serie y build) y [R5](historial/2026-12-23-CLAUDE-REPORT-R5.md) (`63ba7df8…0d846`, B1.2) |
| Evidencias | [M14](historial/2026-12-23-claude-evidencias-M14.md) y [M13](historial/2026-12-23-claude-evidencias-M13.md) |

## 1. Cambios

| Archivo | Cambio |
|---|---|
| `.gitignore` | `/Poly Haven/`, con un comentario de dos líneas |
| `CLAUDE.md` §4, `AGENTS.md`, `README.md` (Pruebas), `docs/05-ESTADO-DEL-PROYECTO.md` («Cómo se trabaja») | El **estado real** de las pruebas: hoy las unitarias no validan nada en el portátil, y `npm test` se detiene en ellas. Qué sí verifica |
| `docs/colaboracion/DECISIONS.md` | Fila M14 y D-040 |
| `docs/colaboracion/historial/` | La R6 archivada, las evidencias de M14 y 2 filas en el índice |
| `docs/05-ESTADO-DEL-PROYECTO.md` | Una fila en la bitácora |

No toqué `src/`, `Juego.ts`, `estructura.txt`, las pruebas, sus configuraciones, los scripts, las dependencias, las
cachés ni los respaldos. Ningún archivo tiene CR.

## 2. Resultados

**Poly Haven [VERIFICADO].**
- `git check-ignore -v` da `.gitignore:14:/Poly Haven/`.
- `git ls-files --others --exclude-standard` ya no la lista, y los archivos sin seguimiento bajaron de 83 a 36.
- La receta de respaldo toma los nuevos con esa misma orden, así que la instantánea post-B1.2 ya no la arrastraría.
- Los 47 archivos (2.700.977.476 bytes) siguen en su sitio, sin tocar.
- Límite: un `git add -f` sí la subiría.

**La corrida directa con Node FALLÓ [VERIFICADO].**
- Comando: `node node_modules/vitest/vitest.mjs run --config pruebas/vitest.config.ts --no-file-parallelism`, desde
  `D:\JuegoDeTerror`, a las 11:16:29–11:17:06.
- Código 1. Los **54 archivos fallaron, con 0 pruebas** recogidas. Vitest midió 33,6 s; fueron 54 trabajadores, uno a
  la vez.
- Las firmas son las mismas que en M13 en los 54 archivos: 45 «config», 6 «suite» y 3 «runner».
- Las cachés no cambiaron, salvo la fecha de `results.json`, que mantiene el mismo contenido.
- No la repetí.
- No hay, por ahora, una forma práctica de validar las unitarias en este equipo.

**Corrección de la R6 [VERIFICADO].**
- En la R6 §5 escribí que «npm cambia la letra» y diseñé el lanzamiento de B8-A sobre esa base. Es falso. Sin npm,
  los 37 trabajadores captados también llevan `d:\JuegoDeTerror\node_modules\vitest\dist\workers\forks.js` en
  minúscula, aunque el `--require` va con `D:`.
- Diagnóstico de solo lectura: Node da `D:` en mayúscula al módulo principal, tanto por el intermediario de nvm como
  con el `node.exe` real (registro 04).
- Para hacerlo creé y borré enseguida un archivo de una línea, `pruebas/.tmp-main-url.mjs`. No coincide con el patrón
  de las pruebas.

**Pista para Codex [HIPÓTESIS].**
- Vitest calcula la ruta de sus trabajadores y resuelve el `vitest` que importan los archivos de prueba a partir de su
  propio `dist/path.js`:
  - `distDir = resolve(fileURLToPath(import.meta.url), "../../dist")`;
  - `id === "vitest"` → `resolve(distDir, "index.js")`, en `chunks/index.C-uw7tH9.js:9362`.
- Esa ubicación salió con `d:`, mientras la raíz y el `--require` salen con `D:`.
- Es compatible con dos instancias del ejecutor, y las firmas encajan: la API del archivo no encuentra el estado del
  ejecutor. No está demostrado, y tampoco por qué la `d:` aparece aquí y no en el módulo principal.
- La última suite completa que pasó en `D:` fue la de B1.1, de madrugada. Desde las 09:24 de B1.2, las tres corridas
  de la suite completa fallaron; los archivos sueltos y algunos grupos pequeños sí pasaron (R5 §6).
- B8 está aplazado (D-040), así que no lo investigué más.

## 3. B2 preparado, sin instalar [PROPUESTA]

**Avisos de seguridad.** Leí los 10 avisos de Vite publicados en 2026 en el repositorio oficial:
- GHSA-p4f5-76q4-ffq7, el crítico, afecta a 8.3.0 – <8.3.7; está corregido en **8.3.7**.
- GHSA-rq7h, GHSA-vfpm y GHSA-9jrq afectan a ≤8.3.2.
- GHSA-qppr afecta solo a 8.4.0-beta.1.
- Los otros cuatro afectan a 8.0.x, y uno más solo a 6.4.4.
- **Ninguno afecta a 8.3.8 ni a 8.4.5.**
- La página de avisos de Rolldown no tiene ninguno publicado.
- Límites: no leí los avisos de 2023 a 2025 ni los de otras dependencias transitivas. Hay que revisarlos antes de
  instalar.
- No usé `npm audit`, porque envía el árbol de dependencias al registro.

| | 8.3.1, instalada | **8.3.8, recomendada** | 8.4.5 (`latest`) |
|---|---|---|---|
| Avisos | GHSA-p4f5 (crítico) y 3 moderados o bajos | Ninguno de los leídos | Ninguno de los leídos |
| Rolldown | 1.2.11 | `~1.2.18` → hoy 1.2.19 | `~1.5.1`, un salto de versión menor |
| postcss | 8.5.28 | 8.5.35 | 8.5.35 |
| lightningcss, picomatch, tinyglobby | — | Sin cambios | Sin cambios |
| Vitest 5.0.2 | Ya instalado | Compatible: `peer` `^8.0.0`; la misma copia, sin tocar Vitest | Compatible |
| Guardián de la red | — | Ya está aprobada (D-020) | Habría que aprobarla |

**Recomiendo 8.3.8**, que es el cambio mínimo dentro de la rama 8.3 y ya está aprobada. Pasar a 8.4.x sería otro paso,
más adelante.

**Pasos, en una sola intervención autorizada:**
1. La instantánea post-B1.2, que sirve de S2, y la copia de `node_modules` según D-022/CX-04 (≈ 5 min por sentido).
2. `npm install --save-dev --save-exact vite@8.3.8`. Fijar la versión exacta en lugar de `^` evita que una instalación
   limpia derive a 8.4.x, que el guardián no aprueba.
3. Verificar:
   - `npm ls vite rolldown`;
   - que el diff del bloqueo se limite a Vite, Rolldown, sus binarios y postcss;
   - `typecheck`, `typecheck:tests` y `build`;
   - las escuchas solo en `127.0.0.1` (dev, preview y Playwright);
   - el recorrido `ratonLibre`;
   - el diagnóstico de la red, que debe dar código 0 (versión aprobada), mientras **`dev:lan` sigue saliendo con 3**
     porque `RED_AUTORIZADA = false`;
   - una corrida de la suite unitaria, como dato para CL-04.
4. Si algo falla: restaurar `node_modules`, `package.json` y el bloqueo desde S2.

## 4. Primer sprint jugable: «Un apartamento amueblado de verdad» [PROPUESTA]

**Qué vas a ver al abrir el juego.** Entras al 401 (o vas con **F8 → Ir a**). En lugar de los muebles hechos con cajas
hay piezas reales de Poly Haven con materiales PBR:
- el sofá, la cama gótica y la mesa de comedor;
- un reloj de pie;
- un televisor viejo;
- una silla de ruedas en un rincón;
- una grabadora de casete.

Cambian con la linterna: la madera, el metal oxidado y la tela reflejan distinto y proyectan sombras reales. El
televisor da un parpadeo frío que ilumina el cuarto a intervalos irregulares. Es el primer detalle de terror nuevo.

En calidad Baja se ve más simple, pero no pierde lo que da miedo (la regla de `PerfilesCalidad`).

**Cómo se construye, en entregas pequeñas:**
1. **Un convertidor local:** un guion en `herramientas/` que usa el Blender 5.3 ya instalado, en modo sin ventana. Lleva
   cada `.blend.zip` elegido a un GLB optimizado: texturas de 4K a 1K o 512, polígonos reducidos y un presupuesto de
   unos 6 a 8 MB para todo el sprint, con su nota de licencia CC0. Los originales siguen fuera del repositorio.
2. **Un cargador común,** que reutiliza el `GLTFLoader` que ya usa `Camioneta.ts`, sin dependencias nuevas. Comparte
   la caché entre piezas y saca la colisión de la caja de cada modelo. Si un modelo falla, queda el mueble procedural
   de hoy.
3. **El 401 amueblado:** se cambian las definiciones de muebles de ese apartamento, sin tocar `Juego.ts` (está en
   700/700).
4. **El televisor que parpadea:** una luz del grupo existente (`PoolLuces`) con un patrón irregular.

**Cómo lo verifico, aunque CL-04 siga abierto:**
- `typecheck` y `build`;
- un recorrido nuevo de Playwright que **camine** hasta el 401;
- los FPS en Media y Baja, comparados con hoy;
- el tamaño de `dist/`.

En Android queda pendiente una prueba en un teléfono real.

**Fuera del sprint:**
- las armas del lote, que siguen en cuarentena desde la Fase 0;
- los otros apartamentos;
- las animaciones de El Inquilino, que corresponden a B3–B7.

## 5. Para la revisión breve de Codex (R5, R6 y R7)

1. **B1.2 (R5):** el lanzador, la segunda capa y el diagnóstico. Es lo que quedó pendiente de su revisión focalizada.
2. **La R6, corregida por esta R7:** el resultado de la suite en serie y la compilación. Ojo, que la R6 §5 se apoyaba en
   «npm cambia la letra», y eso es falso.
3. **La R7:**
   - la exclusión de `Poly Haven/`;
   - las evidencias de la corrida directa;
   - la pista de `distDir` con `d:` (§2);
   - que las instrucciones de pruebas ya no prometan una validación que hoy no existe;
   - el plan de B2 (§3), en especial fijar `8.3.8` exacta y los avisos que quedaron sin leer.

## 6. Riesgos

- **Las unitarias no validan nada en este equipo.** Hasta resolver CL-04, el desarrollo se verifica con los tipos, la
  compilación y los recorridos. Las regresiones de lógica pura pueden pasar desapercibidas. Se podría ejecutar la suite
  en otro equipo, como el PC en `F:`, si lo autorizas.
- **H-01 sigue crítico** hasta B2. La red sigue cerrada.
- **`Poly Haven/`** queda protegida solo por `.gitignore`.
- Siguen los de la R5 §9 y la R6 §9.

## 7. Decisiones pendientes

1. Autorizar B2 tal como está en §3, con 8.3.8 exacta.
2. Aprobar el sprint visual del §4 y su orden respecto de B3–B7.
3. La instantánea post-B1.2, tras Codex.
4. El commit, que haces tú, ahora que la documentación ya avisa del estado de las pruebas.

**Me detengo aquí** y espero tu autorización.
