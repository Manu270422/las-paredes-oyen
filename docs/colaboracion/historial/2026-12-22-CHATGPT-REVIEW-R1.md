# CHATGPT-REVIEW — informe consolidado para la revisión de ChatGPT

> Archivo autocontenido para adjuntar en ChatGPT: no hace falta ver capturas ni mensajes anteriores. Lo consolidó
> **Claude Code** el 2026-12-22 a las 22:59 (UTC−05:00), a pedido del creador (decisión D-017).
>
> **Informes usados:** `CLAUDE-REPORT.md` revisión **R1** (2026-12-22 22:59) y `CODEX-REPORT.md` revisión **R0**.
> **Advertencia: Codex todavía no incorporó su informe.** `CODEX-REPORT.md` R0 es una plantilla vacía que creó Claude.
> Todo lo que aquí se dice de Codex viene del **resumen que el creador le transmitió a Claude**, no del informe
> original de Codex, que Claude no ha leído. Las coincidencias y discrepancias de la sección 6 deben volver a
> revisarse cuando Codex lo incorpore.

## 1. Estado general del proyecto

**Las Paredes Oyen** es un juego de terror en primera persona hecho sin motor comercial (TypeScript estricto,
Three.js r186 con WebGL 2, Web Audio con HRTF y oclusión, Vite, Vitest, Playwright, Capacitor 8 para Android). Es un
proyecto propio de Carlos Manuel Turizo Hernández (estudio "El Mundo de Manu"). Está publicado en la web
(`almendros.elmundodemanu.com`, que sirve `origin/main` = `0.1.0+c3e6392`) y en Google Play. Se juega de principio a
fin: del Piso 4 a la calle, con el derrumbe y una escena tras los créditos. El enemigo, **El Inquilino**, vive dentro
de las paredes y oye: es una máquina de estados (paredes, investigando, cazando, acechando, retirada; el 35 % de las
retiradas son falsas) con A* sobre una rejilla de celdas de 1,3 m.

El 2026-12-22 empezó la **Fase 0 (estabilizar)**: auditoría integral, corrección de un error de la IA (la retirada
iba hacia el jugador), revisión independiente de Codex, plan de correcciones B0–B9 y este sistema de colaboración.

**Papeles:** el creador autoriza todo; Claude Code desarrolla; Codex audita; ChatGPT revisa y aconseja. Ninguna IA
aprueba por sí misma un cambio que requiera al creador.

## 2. Estado actual de Git

- Rama `sprint-5`, HEAD `83864b6` = `origin/sprint-5` (respaldado en GitHub). Frente a `origin/main`: 0 detrás, 3 delante.
- **Nada del trabajo de la Fase 0 tiene commit**: el creador hace los commits a mano. Nada preparado; sin push, merge,
  stash, reset ni cambio de rama en toda la sesión.
- Pendiente en el directorio de trabajo:
  - **Corrección de la retirada** (revisada por Codex): `src/ia/Entidad.ts`, `src/ia/Navegacion.ts`,
    `src/ia/estados/EstadoRetirada.ts`, `pruebas/unitarias/retiradaSinSalida.test.ts`,
    `pruebas/unitarias/puertaConLlaveForzada.test.ts`.
  - **B1** (sin revisar por Codex): `vite.config.ts`, `package.json`, `pruebas/playwright.config.ts`,
    `pruebas/unitarias/servidorLocal.test.ts`, `README.md`, `docs/04-PROTOCOLO-PLAYTESTING.md`.
  - **Documentación:** `docs/auditorias/2026-12-22-auditoria-integral.md`, `docs/05-ESTADO-DEL-PROYECTO.md`,
    `docs/colaboracion/` (este sistema), `AGENTS.md`, `CLAUDE.md` (solo la referencia al protocolo).
  - `estructura.txt` (del creador; sin tocar).
- Respaldo local verificado del trabajo de la Fase 0 en `D:\Respaldos\LasParedesOyen\2026-12-22-fase0\`.

## 3. Resumen ejecutivo

1. **La retirada de El Inquilino volvía hacia el jugador** (un probador murió así en el vestíbulo del Piso 1). Claude la
   corrigió con TDD: en un barrido de 2258 casos geométricos pasó de 572 casos en que ella terminaba más cerca a 0.
   La batería completa caminando dio lo mismo antes y después (89 pasaron, 2 se saltaron a propósito, 0 fallaron).
2. **Codex confirmó esos números**, pero abrió 9 hallazgos (H-01 a H-09): veredicto conjunto con ChatGPT,
   "requiere correcciones adicionales". Claude está de acuerdo con los 9 en el fondo, con matices de magnitud y de
   origen (sección 6).
3. **Seguridad:** Vite 8.3.1 tiene un aviso crítico de ejecución remota de código cuando el servidor de desarrollo está
   abierto a la red, y el proyecto lo abría por defecto (también durante la batería de pruebas). **B1** lo cerró: todo
   escucha solo en `127.0.0.1`, verificado con las escuchas reales. Falta **B2** (Vite 8.3.8), ya preparado y sin
   instalar.
4. **Problema de progresión abierto (H-02):** la criatura puede cruzar y desbloquear la puerta con llave del 402. El
   creador ya decidió la regla (D-008); falta autorizar su implementación (B3).
5. **B0 y B1 están implementados y verificados por Claude, pendientes de revisión de Codex.**

## 4. Hallazgos

Severidades propuestas por Claude (Codex no las ha registrado en el repositorio).

| Id | Sev. | Hallazgo | Evidencia principal | Estado |
|---|---|---|---|---|
| H-01 | crítica → media tras B1 | Vite 8.3.1 vulnerable con el servidor abierto a la red (`vite --host`, `host: true`; Playwright lo heredaba) | GHSA-p4f5-76q4-ffq7 (`>=8.3.0 <8.3.7`); config antes de B1 | Mitigado por B1 (verificado por Claude, sin revisar por Codex); abierto hasta B2 |
| H-02 | alta | Puede aparecer detrás de cerraduras, atravesarlas y desbloquearlas | `Entidad.ts:276-278` desbloquea; `Nivel.ts:82-86` costo 3; reproducido: 23/1368 apariciones en el 402; 25/444 retiradas cruzan `p402` (22 antes de la corrección) | Abierto (B3) |
| H-03 | baja-media | El margen de 0,3 m se mide en centros de celda, no en el movimiento continuo | `Entidad.ts:231-236`; peor caso ≈ 0,40–0,45 m | Abierto (B4) |
| H-04 | media | Una retirada falsa puede terminar desapareciendo a la vista | `EstadoRetirada.ts:59-62` hunde sin mirar la visibilidad; `Entidad.ts:166` desaparece al instante | Abierto (B5); ya pasaba antes |
| H-05 | media | La ruta no se revisa si el jugador se mueve | `Entidad.ts:234` mínimo calculado una vez | Abierto (B4) |
| H-06 | baja/media | El margen se reinicia en cada replanificación | `Entidad.ts:234` | Abierto (B4) |
| H-07 | media | Puede quedarse indefinidamente a la vista; el destino de respaldo puede ser una puerta, escalera o punto obligatorio | `EstadoRetirada.ts:70-77`; `Navegacion.ts:65` | Abierto (B6) |
| H-08 | baja-media | Cruza puertas a medio moverse; no choca con muebles | `Entidad.ts:276`; cajas de muebles solo para el jugador (`Colisiones.ts`) | Abierto (B7: medir primero) |
| H-09 | baja | Reanuda la marcha con la pose de quieta (se desliza con las piernas quietas) | `EstadoRetirada.ts:71`; `ModeloEntidad.ts:303` | Abierto (B4); lo introdujo la corrección |
| CL-01 | baja | 13 archivos de `src/` en CRLF en el directorio de trabajo (mismo contenido que el commit) | `git ls-files --eol` | Abierto |
| CL-02 | media | La visibilidad se mira en un solo punto del cuerpo, a 1,2 m fijos | `Visibilidad.ts:44`; `EstadoRetirada.ts:67` | Abierto (B5) |
| CL-03 | media | A la vista en la retirada no hay regla de presencia: el jugador puede acercarse en silencio | `EstadoRetirada.ts:55` (solo en la falsa), `:108` | Abierto (B6) |
| CL-04 | media | Incidente intermitente de Vitest ("failed to find the current suite"), 3 veces; siempre pasa al repetir | Sección 7 | Abierto (B8); causa sin confirmar |
| CL-05 | baja | La regrabación manual de `directorNormal` usa una config vieja con `host: true` | `directorNormal.spec.ts:7-9` | Abierto |
| CL-06 | info | Vite 8.4.5 (de un día) cambia Rolldown 1.2 → 1.5; por eso B2 usa 8.3.8 | `npm view` | Registrado |
| CL-07 | baja | `git apply` fuera de un repo con `core.autocrlf=true` escribe CRLF | Reconstrucción de B0 | Registrado |
| CL-08 | info | Un `AGENTS.md` vacío apareció solo (22:34:48, origen desconocido) | `stat` | Inicializado (D-017) |

## 5. Evidencias técnicas clave

- **Causa de la retirada (corregida):** `EstadoRetirada.entrar` conservaba el camino viejo hacia el ruido cuando no
  había salida; y el rincón "fuera de la vista" podía estar detrás del jugador, con un camino que pasaba a su lado.
- **Corrección:** `Entidad.irSinAcercarme` (rechaza rutas con celdas que la acercan > 0,3 m), `Navegacion.buscarDonde`
  (Dijkstra solo por celdas permitidas), `Entidad.retirarseSinAcercarme` (destino a ≥ 5 m fuera de la vista; si no,
  lo más lejos; si no, quieta), `EstadoRetirada` olvida el camino viejo y replanea cada 1,5 s mientras la ven.
- **Margen continuo (H-03):** con centros a 1,3 m, si ambos extremos de un tramo están a ≥ *m* del jugador, el punto
  medio puede quedar a `√(m² − 0,65²)`: 0,094 m más cerca a 2,3 m; 0,148 m a 1,5 m.
- **Piso de H-06:** con el jugador quieto, ella solo replanea detenida y a la vista, y el destino exige ≥ 5 m: la
  pérdida acumulada no la baja de ≈ 4,6–4,7 m. Si el jugador se mueve (H-05), no hay piso.
- **Cerraduras (H-02):** la única puerta con llave es `p402` (`pisos/piso4/mapa.ts:68`). Al morir o recargar,
  `Nivel.restablecer` (`Nivel.ts:401`) devuelve la llave salvo la bandera `abierta:p402`: el guardado no se daña, pero
  hasta entonces el 402 queda abierto sin la llave. El director ya respeta las cerraduras (`PuertaCambiada.ts:14`).
  Un caso especial para B3: el jugador puede reaparecer **dentro** del 402 con la llave y la puerta aún cerrada (punto
  de control `sala402`, `mapa.ts:182`); el clímax del 402 hace salir a la criatura dentro.
- **Vite:** el aviso crítico solo afecta con `--host`/`server.host`; corregido en 8.3.7 (depende de Rolldown 1.2.17).
  Los otros 6 avisos de 8.3.1 (hasta 8.3.2, launch-editor en Windows, uno alto) no todos exigen `--host`. Base de avisos
  de npm: 8.3.8 → 0 avisos. `vite@8.3.8` pide `rolldown ~1.2.18` (se espera 1.2.19); Node pedido ≥ 22.12 (hay
  v26.14.0); Vitest 5.0.2 acepta Vite 8.

## 6. Claude frente a Codex

**Coincidencias (Codex confirmó, según el creador):** los 2258 casos centrados (572 → 0); 662 pruebas + 1 falla
esperada + 0 fallas inesperadas; la existencia de H-01 a H-09.

**Matices de Claude (no son rechazos):**

| Id | Matiz | Evidencia |
|---|---|---|
| H-01 | Más amplio: Playwright también abría la red | `playwright.config.ts` antes de B1 |
| H-03 | El exceso es pequeño (≈ 0,1–0,15 m), aunque la garantía estaba mal declarada | Cálculo de la sección 5 |
| H-04 | Ya pasaba antes de la corrección; Claude añade CL-02 | `EstadoRetirada.ts:59-62` igual en `83864b6` |
| H-06 | Con el jugador quieto la pérdida tiene piso | Sección 5 |
| H-07 | En parte ya pasaba; la corrección lo vuelve más frecuente; Claude añade CL-03 | Barrido: 34–83 casos a la vista tras 30 s |
| H-08 | Es de todos los estados y visual; medir antes de cambiar rutas | `Entidad.ts:276`; `Colisiones.ts` |
| CL-04 | La minúscula `d:` que encontró Codex es un posible desencadenante, no la causa: en una corrida fallida Vitest imprimía `D:/JuegoDeTerror` | Registro del 2026-12-22 20:36 |

**Sin discrepancias de fondo conocidas.** No se sabe si hay otras hasta que Codex incorpore su informe original.

## 7. Resultados de pruebas

| Momento | Prueba | Resultado |
|---|---|---|
| Auditoría | `npm run test:rapido` | 656/656 (48 archivos) |
| Auditoría | Batería caminando (91) | 89 pasaron, 2 se saltaron, 0 fallaron (58,8 min) |
| Auditoría | `npm audit --omit=dev` / completo | 0 / 20 (2 críticas, 10 altas, 8 moderadas; todas de desarrollo) |
| Antes de corregir | `retiradaSinSalida.test.ts` (5) | 4 fallaron, 1 (control) pasó |
| Después | `retiradaSinSalida.test.ts` | 5/5 |
| Después | `npm run test:rapido` | 662 + 1 falla esperada (50 archivos) |
| Después | Batería caminando (91) | 89 pasaron, 2 se saltaron, 0 fallaron (1,1 h, sin reintentos) |
| Después | Barrido geométrico | 0/2258 la acercan; 0 desapariciones a la vista; decidir p95 < 0,1 ms, máx. 3,24 ms |
| B1 | `npm run test:rapido` | 667 + 1 falla esperada (51 archivos), 5 corridas seguidas; la 1.ª tras los cambios falló en masa sin mensaje guardado (CL-04) |
| B1 | Recorridos `ratonLibre`, `tarjetaLugar` | 2/2 |
| B1 | Escuchas reales | dev `127.0.0.1:5173`, preview `127.0.0.1:4173`, Playwright `127.0.0.1:5174`; nada en `0.0.0.0` ni IPv6 |

Las 2 que se saltan son mediciones a pedido: `medirCerraduras.spec` (robot que juega el final con ella activa; la
**verificación complementaria prioritaria** de la retirada en el vestíbulo, D-007) y `medirDerrumbe.spec` (referencia
controlada en un navegador sin GPU; hay que sumarle mediciones reales en PC y Android). Ninguna se corrió.

**Incidente de Vitest (CL-04):** (1) con un archivo de prueba nuevo; (2) tras la batería caminando: 50 archivos
fallidos y 0 pruebas, luego 1 archivo, luego 4 corridas bien; (3) la 1.ª corrida tras los cambios de B1. Siempre pasó
al repetir sin cambiar nada.

**Nunca se midió nada en un celular real.**

## 8. Cambios realizados

- **Retirada** (sección 5), con las pruebas `retiradaSinSalida.test.ts` (5) y `puertaConLlaveForzada.test.ts` (fija
  el problema del 402 con `it.fails`; B3 la reemplazará por afirmaciones explícitas).
- **B0:** respaldo en `D:\Respaldos\LasParedesOyen\2026-12-22-fase0\` (parche binario, copias íntegras, estado, SHA-256,
  procedimiento). Reconstruido fuera del repo: 7 de 7 hashes iguales (al segundo intento; el primero falló por CRLF,
  CL-07). Detalle: `docs/colaboracion/historial/2026-12-22-claude-informe-B0-B1.md`.
- **B1:** `npm run dev` → `vite --host 127.0.0.1`; `npm run preview` → `vite preview --host 127.0.0.1`; nuevos
  `dev:lan` y `preview:lan` (opt-in); `vite.config.ts` con `server.host` y `preview.host` en `127.0.0.1`; Playwright
  con `--host 127.0.0.1` y `http://127.0.0.1:5174`; prueba `servidorLocal.test.ts`; README y protocolo de pruebas.
- **Documentación:** auditoría, bitácora, este sistema de colaboración, `AGENTS.md`, referencia en `CLAUDE.md`.

## 9. Riesgos y bloqueos

- Vite 8.3.1 sigue instalado (sin `dev:lan` hasta B2).
- El trabajo de la Fase 0 no tiene commit: existe en este computador y en el respaldo local.
- El informe original de Codex no está en el repositorio: la comparación de la sección 6 es provisional.
- Riesgos de regresión de B3–B6: la prueba comparativa del director (`directorNormal`), el ritmo del Piso 4, más
  esperas a la vista con un margen estricto, el rendimiento de revisar cada paso.
- CL-04 puede hacer pasar por fallo del código un fallo del entorno.

## 10. Decisiones autorizadas por el creador (resumen de `DECISIONS.md`)

| Id | Decisión | Estado |
|---|---|---|
| D-001 | Auditoría integral sin cambios | Cumplida |
| D-002 | Fase 0 inicial: corrección de la retirada con TDD; reproducir el 402 sin corregirlo; propuestas | Ejecutada |
| D-003 | Restricciones: sin commit, push, merge, stash, reset, rama, despliegue; sin instalar; no tocar `estructura.txt` ni `Juego.ts` | Vigente |
| D-004 | 47 recursos de Poly Haven fuera del repo; armas en cuarentena | Vigente |
| D-005 | Dirección: la historia del Piso 4 a la calle; nunca un shooter | Vigente |
| D-006 | Gestor de recursos y piloto en el 401: futuro, no autorizado | Vigente |
| D-007 | No correr `MEDIR_*`; `medirCerraduras` prioritaria; `medirDerrumbe` + mediciones reales | Vigente |
| D-008 | Regla de las cerraduras (general y centralizada) | Diseño aprobado; B3 no autorizado |
| D-009 | Vite 8.3.8 provisional; Vitest aparte; revisar `npm audit fix --dry-run --json` antes de cualquier `audit fix` | Instalación no autorizada |
| D-010 | Congelar archivos durante la revisión de Codex | Cumplida |
| D-011 | Pendientes conservados (402, 22→25, inmovilidad, Vitest, mediciones, `AGENTS.md`, dependencias, recursos) | Vigente |
| D-012 | Servidor solo local; LAN explícita; nada de LAN con Vite vulnerable | Implementado en B1 |
| D-013 | Plan B0–B9 como hoja de ruta, con ajustes obligatorios por bloque | Vigente; autorizados B0 y B1 |
| D-014 | Opción A: se queda mientras la miran, sin volverse inofensiva; opción B (fallo de luz) para el futuro | Vigente |
| D-015 / D-016 | B0 y B1, pruebas cortas, preparar B2, documentación de B0/B1 | Ejecutadas; pendientes de revisión de Codex |
| D-017 | Este sistema de colaboración | En curso |

## 11. Decisiones pendientes (del creador)

1. Autorizar B2 (Vite 8.3.8) y, después, la batería completa.
2. Cuándo revisa Codex B0 y B1 e incorpora su auditoría original.
3. Normalizar los 13 archivos en CRLF (CL-01).
4. Autorizar B3 (cerraduras).
5. Cuándo correr `medirCerraduras`.
6. Registrar esta intervención en la bitácora de `05-ESTADO`.
7. El commit de la Fase 0 (lo hace el creador a mano).

## 12. Preguntas concretas para ChatGPT

1. **B4:** ¿es adecuado medir el "acercamiento propio" como `d(nueva posición, jugador ahora) − d(anterior, jugador
   ahora)` sumando solo lo negativo, con un presupuesto de 0,3 m + 1 mm por retirada? ¿O conviene un criterio absoluto
   respecto de la distancia al entrar en la retirada?
2. **B3:** ¿la "zona vedada" definida como lo separado de la región actual del jugador por cerraduras activas, en los
   dos sentidos, respeta la decisión D-008 y el caso del jugador que reaparece dentro del 402 con la llave y la puerta
   cerrada? ¿Ven algún caso narrativo que se escape?
3. **B5:** para no desaparecer a la vista, ¿qué método conservador recomiendan: muestreo de puntos del cuerpo con margen
   angular, o proyectar la caja envolvente de la criatura contra el cono de visión de la cámara con oclusión por la
   rejilla?
4. **B6/D-014:** mientras el jugador la mira, Claude propone aplicar la regla de presencia (si el jugador se mueve
   cerca, caza; a 1,2 m caza aunque esté quieto) y que se aparte de umbrales y puntos obligatorios sin acercarse. ¿Basta
   para que no sea inofensiva ni bloquee una interacción obligatoria?
5. **B7:** ¿qué umbral cuantitativo debería exigir la medición de H-08 para aceptar aplazarlo?
6. **Orden:** ¿B2 antes de B3, como propone Claude (seguridad primero), o B3 primero por ser un problema de progresión
   que llega al jugador?
7. **CL-04:** ¿es suficiente el diseño de 40 corridas comparativas (20 con `D:`, 20 con `d:`, antes y después de
   actualizar Vitest) para separar un desencadenante de una coincidencia?
8. ¿Están de acuerdo con las severidades propuestas en la sección 4?

## 13. Próximos pasos propuestos

1. Codex incorpora su auditoría original a `CODEX-REPORT.md` y revisa B0 y B1 (con el informe de Claude en el
   repositorio, sin que el creador tenga que trasladarlo).
2. ChatGPT responde las preguntas de la sección 12.
3. El creador decide las pendientes de la sección 11.
4. Con autorización, por bloques: B2 → B3 → B4 → B5 → B6 → batería completa → B7 → B8 → B9.
