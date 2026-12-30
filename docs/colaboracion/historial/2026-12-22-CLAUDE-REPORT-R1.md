# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md).
>
> **Leyenda.** **[VERIFICADO]**: con evidencia que se puede repetir (comando, salida, archivo y línea).
> **[HIPÓTESIS]**: explicación plausible sin demostrar. **[PROPUESTA]**: lo que Claude recomienda; no es una
> autorización. **[PENDIENTE]**: por hacer.

## Cabecera

| Campo | Valor |
|---|---|
| Identificador | CLAUDE-REPORT |
| Revisión | **R1** (primera; reúne todo lo del 2026-12-22) |
| Fecha y hora | 2026-12-22 22:59 (UTC−05:00) |
| Autor | Claude Code (modelo Claude Opus 5.5) |
| Intervención | Documental: creación del sistema de colaboración ([D-017](DECISIONS.md#d-017)). Sin cambios de código |
| Rama | `sprint-5` |
| HEAD | `83864b60dc000f644f720ac9b0c7e645712ebf24` (= `origin/sprint-5`; `origin/main...HEAD`: 0 detrás, 3 delante) |
| Última revisión de `CODEX-REPORT.md` leída | **R0, la plantilla que creó Claude**: no contiene nada de Codex. Claude nunca recibió el informe original de Codex; lo que sabe de él es el resumen del creador (M6) |

## 1. Estado del directorio de trabajo

**[VERIFICADO]** `git status` a las 22:53 y al cierre de esta intervención. Nada preparado (staged), sin commits nuevos,
stash sin cambios (uno antiguo en `main`). Ninguna escritura en referencias de Git en toda la sesión.

| Archivo | Estado Git | Origen | Revisado por Codex |
|---|---|---|---|
| `src/ia/Entidad.ts` | modificado | Corrección de la retirada (D-002) | Sí (M6: H-03…H-09 sobre esto) |
| `src/ia/Navegacion.ts` | modificado | Corrección de la retirada | Sí |
| `src/ia/estados/EstadoRetirada.ts` | modificado | Corrección de la retirada | Sí |
| `pruebas/unitarias/retiradaSinSalida.test.ts` | nuevo | Corrección de la retirada | Sí |
| `pruebas/unitarias/puertaConLlaveForzada.test.ts` | nuevo | Reproducción del 402 (sin corregir) | Sí |
| `docs/auditorias/2026-12-22-auditoria-integral.md` | nuevo | Auditoría (D-002) + seguimiento | Parcial (el seguimiento de B0/B1 es posterior) |
| `docs/05-ESTADO-DEL-PROYECTO.md` | modificado | Bitácora de la Fase 0, B0 y B1 | Parcial |
| `vite.config.ts`, `package.json`, `pruebas/playwright.config.ts` | modificados | B1 | **No: pendiente** |
| `pruebas/unitarias/servidorLocal.test.ts` | nuevo | B1 | **No: pendiente** |
| `README.md`, `docs/04-PROTOCOLO-PLAYTESTING.md` | modificados | Documentación de B1 | **No: pendiente** |
| `docs/colaboracion/` (6 archivos) | nuevos | Esta intervención (D-017) | No |
| `AGENTS.md` | nuevo (estaba vacío, 0 bytes; inicializado en esta intervención) | D-017; ver CL-08 | No |
| `CLAUDE.md` | modificado (solo la referencia al protocolo) | D-017 | No |
| `estructura.txt` | sin seguimiento | Del creador; **sin tocar** (SHA-256 `e08b8a2a…ba0f4`) | — |

`src/nucleo/Juego.ts` sin tocar (700/700 líneas). Ninguna dependencia instalada ni actualizada.

## 2. Trabajo realizado (cronológico, 2026-12-22)

1. **Auditoría integral** (D-001), sin cambios de archivos. Guardada después en
   [`docs/auditorias/2026-12-22-auditoria-integral.md`](../auditorias/2026-12-22-auditoria-integral.md) (D-002).
2. **Verificación de Git y respaldo remoto** (D-002): `origin/sprint-5` = `sprint-5` = `83864b6`, 0/0. **[VERIFICADO]**
3. **Corrección de la retirada de El Inquilino con TDD** (D-002): prueba que fallaba primero, causa raíz, corrección,
   barridos, batería completa. Sección 3.
4. **Reproducción del problema del 402** sin corregirlo (D-002). Hallazgo H-02.
5. **Propuestas** (sin aplicar): dependencias por fases, metodología de rendimiento en PC y Android, `AGENTS.md`.
6. **Evaluación de los 9 hallazgos de Codex** (M6, solo análisis) y plan B0–B9 (aprobado como hoja de ruta, D-013).
7. **B0 — respaldo verificable** (D-015, D-016). Sección 5.
8. **B1 — servidor solo en `127.0.0.1`** (D-012, D-016). Sección 6.
9. **Preparación de B2** (Vite 8.3.8), sin instalar. Sección 7.
10. **Esta intervención:** sistema de colaboración, `AGENTS.md` y referencia en `CLAUDE.md` (D-017).

## 3. La corrección de la retirada

**Causa raíz [VERIFICADO por lectura del código y por las pruebas]:**

1. `EstadoRetirada.entrar` solo cambiaba el camino si `buscarPuntoSalida` hallaba salida y el A* llegaba; si no, seguía
   el camino de Investigando o Cazando, que iba hacia el ruido, es decir, hacia el jugador.
2. La principal: "fuera de la vista" incluye detrás del jugador y el otro lado de la única puerta de un cuarto, y nadie
   revisaba si el camino al rincón elegido pasaba junto a él.

**Cambios (sin commit):**

- `src/ia/Entidad.ts:36` `MARGEN_RETIRADA = 0.3`; `:182` `olvidarCamino()`; `:191` `irSinAcercarme()` (A* que rechaza
  la ruta si alguna celda desde la segunda no cumple `noMeAcerca`); `:206` `retirarseSinAcercarme()` (Dijkstra por
  celdas que no la acercan: destino "salible" a ≥ 5 m y fuera de la vista; si no hay, la celda más lejana; si no,
  quieta); `:231` `noMeAcerca()` (centro de la celda ≥ distancia actual − 0,3 m). `irHacia` refactorizado a
  `celdaActual`, `pisableExtra` y `seguir`, con el mismo comportamiento.
- `src/ia/Navegacion.ts:65` `buscarDonde()` (Dijkstra con `permitida`, `meta`, `puntaje`; `costoMaximo` 40, `:78`).
- `src/ia/estados/EstadoRetirada.ts:25` `entrar` olvida el camino y planea (el sorteo de la falsa, `:26`, queda primero,
  como antes); `:38` `planear`; `:70-77` si llegó o no tiene camino y la ven: pose `quieto` y vuelve a planear cada
  1,5 s; `:78-98` hundirse o falsa (sin cambios, solo cuando está oculta).

**Límites conocidos de esta corrección** (los señaló Codex como H-03…H-09; ver sección 8): el margen se mide en
centros de celda; la ruta no se revisa al moverse el jugador; el margen se recalcula en cada replanificación; la pose
`quieto` puede seguir al reanudar la marcha.

## 4. Resultados de pruebas (exactos)

| Fecha y hora | Prueba | Resultado | Notas |
|---|---|---|---|
| 2026-12-22 (auditoría) | `npm run test:rapido` | **656/656**, 48 archivos | Antes de cualquier cambio |
| 2026-12-22 (auditoría) | `npm run build` (a carpeta temporal) | Bien: 271 módulos, JS 1,21 MB (348 KB comprimido), sin modo creador | |
| 2026-12-22 (auditoría) | `npm audit --omit=dev` / `npm audit` | 0 / 20 (2 críticas, 10 altas, 8 moderadas), todas de desarrollo | |
| 2026-12-22 (auditoría) | Batería caminando (91) | **89 pasaron, 2 se saltaron, 0 fallaron**, 58,8 min | Se saltan `medirCerraduras` y `medirDerrumbe` (solo con `MEDIR_*=1`, D-007) |
| Antes de la corrección | `retiradaSinSalida.test.ts` (5) | **4 de 5 fallaron** (vestíbulo: llegó a 0,00 m; callejón: se movió 3,8 m; falsa: llegó a 0 m; barrido: 287 de 1099). El control pasó | La prueba falla primero (TDD) |
| Después | `retiradaSinSalida.test.ts` | **5/5** | |
| Después | `npm run test:rapido` | **662 pasaron + 1 falla esperada** (663), 50 archivos | La falla esperada es `puertaConLlaveForzada.test.ts` (`it.fails`: el 402, sin corregir) |
| Después (19:26–20:33) | Batería caminando (91) | **89 pasaron, 2 se saltaron, 0 fallaron**, 1,1 h, sin reintentos | Igual que antes |
| 20:35 | `npm run test:rapido` | **50 archivos fallidos, 0 pruebas** ("Vitest failed to find the current suite") | CL-04 |
| 20:36 | Un archivo con `vitest run` | 1 fallido (mismo error); raíz impresa `D:/JuegoDeTerror` | CL-04 |
| 20:37–20:40 | `vitest run` y `npm run test:rapido` ×3 | Todo pasa (662 + 1 falla esperada) | Sin cambiar nada |
| 22:3x (B1) | 1.ª `npm run test:rapido` tras los cambios | **Falló en masa; no se guardó el mensaje** | CL-04 |
| 22:3x (B1) | `vitest run` directo; `test:rapido` ×3 con registro; `test:rapido` final | **51 archivos, 667 + 1 falla esperada** (668), las 5 veces; 0 errores de "suite" en los registros | 667 = 662 + 5 de `servidorLocal.test.ts` |
| 22:38 (B1) | Recorridos `ratonLibre` y `tarjetaLugar` | **2/2**, 2,0 min | Playwright contra `127.0.0.1:5174` |

**Barridos geométricos [VERIFICADO; scripts temporales fuera del repositorio]** (cada celda transitable × 4
direcciones de mirada, criatura y jugador en centros de celda; geometría, no frecuencia de juego real):

| | Piso 4 | Piso 3 | Piso 2 | Piso 1 | Total |
|---|---|---|---|---|---|
| Antes: termina más cerca de lo que empezó | 161/548 | 173/546 | 173/546 | 65/618 | **572/2258** |
| Después | 0 | 0 | 0 | 0 | **0/2258** |
| Después: sigue a la vista tras 30 s, jugador quieto mirando | 72 (67 visibles, mín. 2,86 m) | 83 (78) | 83 (78) | 34 (32) | |

Después: 0 desapariciones a la vista; decidir la retirada cuesta p50 ≈ 0,02–0,03 ms, p95 < 0,1 ms, máximo 3,24 ms
(medición no reproducible todavía: B4 la convierte en prueba del repositorio). Los scripts estaban en la carpeta
temporal de la sesión, que el sistema puede borrar: **[PENDIENTE]** llevarlos al repositorio (B4,
`barridoRetirada.test.ts`).

## 5. B0 — respaldo (implementado y verificado por Claude; pendiente de revisión de Codex)

**[VERIFICADO]** Ubicación `D:\Respaldos\LasParedesOyen\2026-12-22-fase0\` (no existía). Contenido: parche binario
(`git diff --binary HEAD`), copias íntegras de los 4 modificados y los 3 nuevos con su ruta, `aparte/estructura.txt`,
`estado.txt`, `SHA256SUMS-repositorio.txt`, `SHA256SUMS-respaldo.txt`, `RECONSTRUCCION.md`, `INFORME-B0-B1.md`. Sin
credenciales, firmas de Android ni ignorados.

Reconstrucción fuera del repositorio desde `83864b6`: el primer intento falló en los 4 archivos del parche por CRLF
(CL-07); el segundo, con `git -c core.autocrlf=false apply`, dio **7 de 7 SHA-256 iguales**; 0 archivos versionados con
contenido distinto; 13 que solo difieren en finales de línea (CL-01). Detalle:
[`historial/2026-12-22-claude-informe-B0-B1.md`](historial/2026-12-22-claude-informe-B0-B1.md).

## 6. B1 — servidor solo local (implementado y verificado por Claude; pendiente de revisión de Codex)

**[VERIFICADO]**

| Archivo:línea | Antes | Ahora |
|---|---|---|
| `package.json:8-12` | `dev`: `vite --host`; `preview`: `vite preview --host` | `dev`: `vite --host 127.0.0.1`; `dev:lan`: `vite --host`; `preview`: `vite preview --host 127.0.0.1`; `preview:lan`: `vite preview --host` |
| `vite.config.ts:19`, `:26` | `server.host: true` | `server.host: '127.0.0.1'`; `preview: { host: '127.0.0.1' }` |
| `pruebas/playwright.config.ts:22`, `:36`, `:38` | `npx vite --port 5174 --strictPort` (heredaba `host: true`), `http://localhost:5174` | `npx vite --host 127.0.0.1 --port 5174 --strictPort`, `http://127.0.0.1:5174` |
| `pruebas/unitarias/servidorLocal.test.ts` | — | 5 pruebas (config de Vite, scripts por defecto en `127.0.0.1`, `:lan` explícitos, ningún otro script abre la red, Playwright en `127.0.0.1`) |
| `README.md`, `docs/04-PROTOCOLO-PLAYTESTING.md` | El celular con `npm run dev` | Con `npm run dev:lan`, solo en red de confianza |

Escuchas medidas con `Get-NetTCPConnection -State Listen`: antes, nada en 5173/5174/5175/4173; Playwright solo
`127.0.0.1:5174` (única escucha de su proceso); `npm run dev` solo `127.0.0.1:5173` (Vite sin línea "Network");
`npm run preview` solo `127.0.0.1:4173`; nada en `0.0.0.0` ni `::`; 0 escuchas tras detener (solo los procesos que
inició Claude, por pid). `dev:lan` y `preview:lan` **no se ejecutaron** (Vite 8.3.1 instalado, D-012).

## 7. B2 — preparación (sin instalar)

**[VERIFICADO]** con fuentes oficiales el 2026-12-22:

- GHSA-p4f5-76q4-ffq7 / CVE-2026-140097, crítico (CVSS 4.0 9.1): RCE y lectura fuera de `server.fs.allow` **solo con
  el servidor de desarrollo expuesto a la red** (`--host` o `server.host`). Afectadas `>=8.3.0 <8.3.7`; corregida en
  8.3.7, que depende del arreglo de Rolldown 1.2.17 (https://github.com/advisories/GHSA-p4f5-76q4-ffq7).
- Los otros 6 avisos de 8.3.1 (`>=8.3.0 <=8.3.2`: launch-editor en Windows, uno alto; middleware entre orígenes;
  archivos fuera de `server.fs`) no todos exigen `--host`: **B1 mitiga, no reemplaza a B2**.
- Base de avisos de npm (`/-/npm/v1/security/advisories/bulk`): vite 8.3.8 → 0 avisos; 8.4.5 → 0; rolldown 1.2.19 → 0.
- CHANGELOG de la etiqueta `v8.3.8`: 8.3.7 (2026-11-09) "update Rolldown to v1.2.18"; 8.3.8 (2026-11-11) correcciones
  menores, sin cambios incompatibles anunciados.
- `vite@8.3.8` pide `rolldown ~1.2.18` → hoy se instalaría 1.2.19 (**verificar con `npm ls` al instalar**). Hoy:
  vite 8.3.1 con rolldown 1.2.11. Node pedido `^20.19.0 || >=22.12.0`; este equipo: v26.14.0 (npm 11.21.3).
- `vitest@5.0.2` acepta `vite ^6.4.0 || ^7.0.0 || ^8.0.0`; `@vitest/mocker@5.0.2`, `^6 || ^7 || ^8`.

**[PROPUESTA]** procedimiento: `npm install --save-dev --save-exact vite@8.3.8` → `npm ls vite rolldown` (una sola vite;
rolldown ≥ 1.2.18) → `npm audit --json` (sin avisos de vite; sin `audit fix`) → compilación a carpeta temporal y
comparación de tamaño → `test:rapido`, recorridos cortos y, con autorización, la batería completa → probar `dev:lan` una
vez → vuelta atrás: restaurar `package.json` y `package-lock.json` y `npm ci`.

## 8. Hallazgos

Severidades **propuestas por Claude** (Codex puede asignar otras). Para H-01…H-09 la "Reproducción" dice si Claude la
hizo o si depende de Codex.

### H-01 — Vite vulnerable con el servidor abierto a la red

- **Severidad:** crítica antes de B1; con B1, el riesgo que queda es medio hasta B2.
- **Descripción:** Vite 8.3.1 con el aviso crítico GHSA-p4f5-76q4-ffq7 y el servidor abierto a la red por defecto.
- **Evidencia:** antes de B1, `package.json` (`dev: vite --host`, `preview: vite preview --host`), `vite.config.ts`
  (`host: true`) y Playwright (heredaba `host: true`: la batería de 1 h quedaba en la red). Sección 7.
- **Reproducción:** configuración leída y escuchas medidas (sección 6). No se intentó explotar.
- **Impacto:** cualquiera en la misma red podía ejecutar código en el equipo con el servidor abierto.
- **Propuesta:** B1 (hecho) + B2 (Vite 8.3.8).
- **Estado:** **mitigado por B1, verificado por Claude; pendiente de revisión de Codex**. Abierto hasta B2.
- **Pruebas:** `servidorLocal.test.ts`; escuchas medidas; después de B2, `npm audit` y `dev:lan` una vez.
- **Veredicto de Codex:** —

### H-02 — Puede aparecer detrás de cerraduras, atravesarlas y desbloquearlas

- **Severidad:** alta (puede saltarse la progresión del 402).
- **Evidencia:** `src/ia/Entidad.ts:276-278` (`avanzar` llama a `puerta.desbloquear()` en cualquier puerta cerrada);
  `src/mundo/Nivel.ts:82-86` (una puerta cerrada le cuesta 3, también con llave); `src/mundo/Puerta.ts:153`
  (`desbloquear` borra la llave); `Puerta.ts:135` (`abrir` no hace nada con llave, por eso se desbloquea antes);
  `src/pisos/piso4/mapa.ts:68` (`p402`, la única puerta con llave hoy). El director sí las respeta
  (`src/director/eventos/PuertaCambiada.ts:14`). Al recargar o morir, `Nivel.ts:401` restablece la llave salvo la
  bandera `abierta:p402`: el guardado no se daña.
- **Reproducción [VERIFICADO]:** con el jugador en la sala del 401 (fila 8, x 8–11), ella aparece dentro del 402 en 23
  de 1368 búsquedas y su camino cruza `p402`; el 7,9 % de los destinos de investigar (±5 m) cae dentro del 402;
  `pruebas/unitarias/puertaConLlaveForzada.test.ts` lo fija con `it.fails`. La corrección de la retirada lo sube un
  poco: 25 de 444 retiradas cruzan `p402`, contra 22 antes.
- **Impacto:** el jugador entra al 402 sin la llave hasta morir o recargar; se salta un acertijo.
- **Propuesta:** B3 con la regla D-008 (zona vedada = lo separado de la región del jugador por cerraduras activas,
  en los dos sentidos; tránsito, aparición y destino por separado).
- **Estado:** abierto. **Pruebas:** las de B3 (llave intacta, puerta cerrada, aparición rechazada, A* sin cruzar,
  movimiento físico detenido, progresión y guardado legítimos), sin `it.fails`.
- **Veredicto de Codex:** —

### H-03 — El margen de 0,3 m no vale en el movimiento continuo

- **Severidad:** baja-media.
- **Evidencia:** `src/ia/Entidad.ts:231-236` revisa solo centros de celda; `:191-199` y `:206-224` no revisan los tramos
  entre centros ni el primer tramo desde su posición decimal.
- **Reproducción:** cálculo, no ejecutada: si los extremos de un tramo de 1,3 m están a ≥ *m*, el punto medio puede
  quedar a `√(m² − 0,65²)`: 0,094 m más cerca a 2,3 m; 0,148 m a 1,5 m. Peor caso estimado ≈ 0,40–0,45 m en vez de
  0,3. La prueba propia ya toleraba 0,35.
- **Impacto:** pequeño en distancia; rompe la garantía declarada.
- **Propuesta:** B4: presupuesto de acercamiento propio de 0,3 m por retirada; distancia mínima del segmento completo,
  incluido el desplazamiento real de cada fotograma; 1 mm de tolerancia global (D-013).
- **Estado:** abierto. **Veredicto de Codex:** —

### H-04 — Una retirada falsa puede terminar desapareciendo a la vista

- **Severidad:** media. Ya pasaba antes de la corrección.
- **Evidencia:** `src/ia/estados/EstadoRetirada.ts:59-62` (termina la espera → `hundirse` sin mirar la visibilidad);
  `src/ia/Entidad.ts:166` (`desvanecer` es instantáneo).
- **Reproducción:** por lectura del código; no ejecutada por Claude.
- **Propuesta:** B5 (comprobación conservadora del cuerpo; si termina la espera y la ven, se queda con la regla de
  presencia y se hunde cuando ya no la ven; 35 %, 5 pasos y 10–18 s intactos). Ver también CL-02.
- **Estado:** abierto. **Veredicto de Codex:** —

### H-05 — La ruta pierde validez cuando el jugador se mueve

- **Severidad:** media.
- **Evidencia:** `src/ia/Entidad.ts:234`: el mínimo se calcula una vez al planear; `EstadoRetirada.ts:70-77` solo
  replanea detenida.
- **Reproducción:** por lectura del código; no ejecutada.
- **Propuesta:** B4: restricción revisada en cada paso con la posición actual del jugador; separar el acercamiento
  propio del provocado por el jugador: `d(nueva, jugador ahora) − d(anterior, jugador ahora)`.
- **Estado:** abierto. **Veredicto de Codex:** —

### H-06 — El margen se reinicia entre planificaciones

- **Severidad:** baja con el jugador quieto; media con el jugador en movimiento.
- **Evidencia:** `src/ia/Entidad.ts:234` usa la distancia actual en cada planificación.
- **Reproducción:** por análisis: con el jugador quieto la pérdida tiene piso (replanea solo detenida y a la vista;
  el destino exige ≥ 5 m) ≈ 4,6–4,7 m; con H-05, sin piso.
- **Propuesta:** B4 (presupuesto único por retirada).
- **Estado:** abierto. **Veredicto de Codex:** —

### H-07 — Permanencia indefinida y destinos protegidos

- **Severidad:** media. En parte ya pasaba; la corrección la hace más frecuente.
- **Evidencia:** `EstadoRetirada.ts:70-77` (se queda mientras la ven); el destino de respaldo de `buscarDonde`
  (`Navegacion.ts:65`, `Entidad.ts:206`) puede ser una puerta, una escalera o junto a un objeto obligatorio. La cabina y
  el portal quedan fuera (costo infinito > `costoMaximo`). Ver CL-03.
- **Reproducción:** barrido (sección 4: 34–83 casos a la vista tras 30 s); destinos, por lectura del código.
- **Propuesta:** B6 con la opción A (D-014): destinos válidos ≠ celdas transitables; regla de presencia mientras la
  ven; apartarse de umbrales y puntos obligatorios sin acercarse.
- **Estado:** abierto. **Veredicto de Codex:** —

### H-08 — Puertas en movimiento y muebles

- **Severidad:** baja-media, por medir.
- **Evidencia:** `Entidad.ts:276` deja pasar una puerta `enMovimiento` (`Puerta.ts:131`); ella no choca con muebles: sus
  cajas (`Muebles.ts:123`) solo las usa el jugador (`Colisiones.ts:2`, `:21`). Afecta a todos los estados, no solo a
  la retirada.
- **Reproducción:** por lectura del código; no medida.
- **Propuesta:** B7: medir primero (tramos que atraviesan muebles que bloquean y cruces de puertas a medio moverse);
  aplazar solo con la evidencia que pide D-013.
- **Estado:** abierto. **Veredicto de Codex:** —

### H-09 — Reanuda la marcha con la pose de quieta

- **Severidad:** baja (visual). La introdujo la corrección.
- **Evidencia:** `EstadoRetirada.ts:71` pone `quieto` y solo `entrar` (`:30`) pone `caminar`;
  `src/ia/ModeloEntidad.ts:303` mueve las piernas según la pose; `Entidad.ts:391` pasa la pose al modelo y `:394-399`
  hace sonar los pasos por la velocidad: al replanear se desliza con las piernas quietas mientras suenan los pasos.
- **Propuesta:** B4: pose según el movimiento de cada fotograma.
- **Estado:** abierto. **Veredicto de Codex:** —

### Hallazgos nuevos de Claude

| Id | Severidad | Descripción y evidencia | Estado |
|---|---|---|---|
| **CL-01** | baja | 13 archivos versionados en CRLF en el directorio de trabajo desde el 2026-12-08 (`git ls-files --eol`: `i/lf w/crlf`; mismo contenido que el commit; Git los da por sin cambios): `src/audio/MotorAudio.ts`, `src/config/Ajustes.ts`, `src/entrada/GestorEntrada.ts`, `src/entrada/Glifos.ts`, `src/mundo/Muebles.ts`, `src/render/Renderizador.ts`, `src/render/shaders/postproceso.frag.glsl`, `src/ui/GestorUI.ts`, `src/ui/hud/HUD.ts`, `src/ui/pantallas/MenuPausa.ts`, `src/ui/pantallas/MenuPrincipal.ts`, `src/ui/pantallas/PantallaAjustes.ts`, `src/voz/SistemaDialogo.ts`. **[HIPÓTESIS]** de las ediciones con Python del 2026-12-08 | abierto; normalizar solo con autorización |
| **CL-02** | media | La visibilidad se mira en un solo punto: `src/director/Visibilidad.ts:44` (ángulo horizontal + línea de visión 2D, margen 0,12 rad) con `y = 1.2` fijo (`EstadoRetirada.ts:67`). A corta distancia o en el borde de la pantalla un hombro puede verse con el centro oculto; en escaleras no cuenta su altura real | abierto; B5 |
| **CL-03** | media | Mientras se queda a la vista en la retirada no hay regla de presencia (sí en la falsa, `EstadoRetirada.ts:55`, y en el acecho, `EstadoAcechando.ts`): el jugador puede acercarse en silencio; solo un ruido ≥ 0,3 la hace cazar (`EstadoRetirada.ts:108`). Choca con D-014 ("no debe convertirse en una entidad inofensiva") | abierto; B6 |
| **CL-04** | media (flujo de trabajo) | Incidente intermitente de Vitest ("failed to find the current suite"), visto 3 veces: con un archivo de prueba nuevo; tras la batería caminando (50 archivos y luego 1); la 1.ª corrida tras los cambios de B1 (sin mensaje guardado). Siempre pasó al repetir. Codex lo reprodujo con `d:\JuegoDeTerror` (minúscula), según el creador. **[HIPÓTESIS, no causa]**: la minúscula es un posible desencadenante; en la corrida fallida de las 20:36 Vitest imprimía `D:/JuegoDeTerror`. VS Code tiene el proyecto abierto como `d:\JuegoDeTerror` | abierto; B8 (40 corridas comparativas, con autorización) |
| **CL-05** | baja | La regrabación manual de `directorNormal` (comentario de `pruebas/recorridos/directorNormal.spec.ts:7-9`) levanta Vite con la configuración de una etiqueta vieja (`host: true`): al hacerla, pasar `--host 127.0.0.1` | abierto; documentar |
| **CL-06** | informativo | Vite 8.4.5 (publicada el 2026-12-21) cambia Rolldown de 1.2 a 1.5; por eso B2 usa 8.3.8 (D-009) | registrado |
| **CL-07** | baja (procedimiento) | `core.autocrlf=true` global en este equipo: `git apply` fuera de un repositorio escribe CRLF. Para reconstruir: `git -c core.autocrlf=false apply` | registrado en `RECONSTRUCCION.md` |
| **CL-08** | informativo | `AGENTS.md` vacío (0 bytes) apareció en la raíz el 2026-12-22 a las 22:34:48, durante B1. Ningún comando de Claude lo crea; origen sin determinar (¿extensión del editor?). Sigue vacío a las 22:53; inicializado en esta intervención (D-017) | resuelto por D-017 |

Los problemas 1–15 de la auditoría original siguen en
[`docs/auditorias/2026-12-22-auditoria-integral.md`](../auditorias/2026-12-22-auditoria-integral.md) (sección 6).

## 9. Respuestas a las observaciones de Codex

Basadas en el resumen del creador (M6); **se revisarán cuando Codex incorpore su auditoría original** a `CODEX-REPORT.md`.

| Id | Respuesta de Claude |
|---|---|
| H-01 | De acuerdo. Además, Playwright heredaba `host: true`. Mitigado con B1; falta B2 |
| H-02 | De acuerdo (Claude lo había reproducido). Solución general en B3, no solo `p402` |
| H-03 | De acuerdo. Matiz: el exceso es pequeño (≈ 0,1–0,15 m a distancias de encuentro), pero la garantía estaba mal declarada |
| H-04 | De acuerdo. Ya existía antes de la corrección. Se suma CL-02 |
| H-05 | De acuerdo |
| H-06 | De acuerdo. Matiz: con el jugador quieto, la pérdida tiene piso (≈ 4,6–4,7 m); sin piso si el jugador se mueve |
| H-07 | De acuerdo. En parte ya existía; la corrección lo hace más frecuente. Se suma CL-03 |
| H-08 | De acuerdo en que existe. Matiz: es de todos los estados y visual; medir antes de decidir (B7) |
| H-09 | De acuerdo; la introdujo la corrección |

**Coincidencia confirmada por Codex (M6):** los 2258 casos centrados (572 → 0) y 662 pruebas + 1 falla esperada.

## 10. Bloques B0–B9

| Bloque | Qué | Estado |
|---|---|---|
| B0 | Respaldo verificable | **Implementado y verificado por Claude**; pendiente de revisión de Codex |
| B1 | Servidor solo en `127.0.0.1` | **Implementado y verificado por Claude**; pendiente de revisión de Codex |
| B2 | Vite 8.3.8 | Preparado; **instalación no autorizada** (D-009) |
| B3 | Regla de las cerraduras (H-02) | Diseño aprobado (D-008); implementación no autorizada |
| B4 | Presupuesto de acercamiento y pose (H-03, H-05, H-06, H-09) | Aprobado como hoja de ruta (D-013); no autorizado |
| B5 | Hundirse y falsas, visibilidad (H-04, CL-02) | Ídem |
| B6 | Destinos protegidos y espera a la vista (H-07, CL-03; opción A) | Ídem |
| B7 | Puertas en movimiento y muebles (H-08): medir | Ídem |
| B8 | Incidente de Vitest (CL-04) y actualización de Vitest | Ídem; 40 corridas con autorización expresa |
| B9 | Documentación y `AGENTS.md` | `AGENTS.md` y este sistema, en esta intervención; el resto, por bloque |

## 11. Riesgos

- **Vite 8.3.1 sigue instalado**: nada de `dev:lan` ni `preview:lan` hasta B2.
- **El trabajo de la Fase 0 solo existe en este computador** (sin commit; respaldo local en `D:\Respaldos`). **[PROPUESTA]**
  copiar la carpeta del respaldo a otro medio.
- **CL-04** puede hacer pasar por fallo del código un fallo del entorno: repetir y guardar el registro completo antes de
  concluir.
- **Regresiones de B3–B6:** prueba comparativa del director (`directorNormal`), ritmo del Piso 4, más esperas a la vista
  con un margen estricto, rendimiento de la revisión por paso. Detalle del plan en la evaluación entregada al creador
  (M6) y en D-013.
- **La bitácora de `docs/05-ESTADO-DEL-PROYECTO.md` no se tocó en esta intervención** (D-017 autoriza solo este
  directorio, `CLAUDE.md` y `AGENTS.md`).

## 12. Decisiones pendientes del creador

1. ¿Autoriza B2 (instalar Vite 8.3.8 con versión fija y validarlo)? ¿Y la batería completa caminando después?
2. ¿Cuándo pasa Codex a revisar B0 y B1 e incorporar su auditoría original a `CODEX-REPORT.md`?
3. ¿Normalizar los 13 archivos en CRLF (CL-01), y en qué commit?
4. ¿Cuándo autoriza B3 (cerraduras)? Es lo que puede romper la progresión.
5. ¿Cuándo correr `medirCerraduras` (D-007)?
6. ¿Registrar esta intervención en la bitácora de `05-ESTADO`?
7. El commit del trabajo de la Fase 0 lo hace el creador a mano, cuando decida (CLAUDE.md).

## 13. Próximos pasos [PROPUESTA]

1. Codex: incorporar su auditoría a `CODEX-REPORT.md` y revisar B0 y B1.
2. ChatGPT: revisar [`CHATGPT-REVIEW.md`](CHATGPT-REVIEW.md).
3. Con autorización: B2 → B3 → B4 → B5 → B6 → batería completa → B7 → B8 → B9 (orden aprobado como hoja de ruta, D-013).

## 14. Autorizaciones recibidas

D-001 (auditoría), D-002 (Fase 0 inicial), D-010 (congelar durante la revisión de Codex), D-015 y D-016 (B0, B1,
pruebas cortas, preparar B2, documentación de B0/B1), D-017 (esta intervención documental). Todas en
[`DECISIONS.md`](DECISIONS.md), con su alcance y sus citas.

## 15. Restricciones vigentes

D-003 (sin commit, push, merge, stash, reset, cambio de rama, despliegue ni publicación; sin instalar dependencias; no
romper guardados; límites de arquitectura; sin coautorías; no tocar `estructura.txt` ni `Juego.ts`), D-004 (recursos de
Poly Haven fuera; armas en cuarentena), D-007 (sin `MEDIR_*`), D-009 (sin instalar Vite ni Vitest; sin
`npm audit fix`), D-012 (sin `dev:lan` con Vite vulnerable), D-013 (autorización por bloque), y las reglas de
[`CLAUDE.md`](../../CLAUDE.md).
