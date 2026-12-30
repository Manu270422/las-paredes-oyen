# Colaboración entre Claude Code, Codex y ChatGPT

Este directorio sirve para que las tres herramientas trabajen sobre **Las Paredes Oyen** sin que el creador tenga que
copiar informes largos, tomar capturas ni repetir el contexto. Cada herramienta deja aquí lo que hizo y lo que
encontró; la siguiente lo lee antes de empezar.

Creado el 2026-12-22 a pedido del creador (decisión [D-017](DECISIONS.md#d-017)).

## Quién es quién

| Papel | Quién | Qué hace |
|---|---|---|
| Creador, propietario y único que autoriza | **Carlos Manuel Turizo Hernández** | Decide qué se hace, autoriza cada intervención y cierra los hallazgos |
| Desarrollador principal | **Claude Code** | Implementa lo autorizado; mantiene `CLAUDE-REPORT.md` |
| Auditor independiente | **Codex** | Revisa lo que hace Claude y el repositorio; mantiene `CODEX-REPORT.md` |
| Revisor técnico, coordinador y asesor externo | **ChatGPT** | Lee `CHATGPT-REVIEW.md` (adjunto por el creador) y aconseja; no escribe en el repositorio |

**Ninguna IA aprueba por sí misma una modificación que requiera la autorización del creador.** Una recomendación de
ChatGPT, Claude o Codex no es una autorización.

## Qué lee y qué escribe cada uno

Esta tabla es la **única respuesta** para cada herramienta (hallazgo CX-05, decisión D-029). `CLAUDE.md` y `AGENTS.md`
remiten aquí. Las instrucciones explícitas del creador para una intervención pueden restringirla más (por ejemplo, una
auditoría de solo lectura), nunca ampliarla sin decirlo.

| | Claude Code | Codex | ChatGPT |
|---|---|---|---|
| **Lee antes de empezar** | `CLAUDE.md`, `05-ESTADO`, este protocolo, `DECISIONS.md`, la última revisión de `CODEX-REPORT.md` | `AGENTS.md` (y `CLAUDE.md`), `05-ESTADO`, este protocolo, `DECISIONS.md`, la última revisión de `CLAUDE-REPORT.md` | El `CHATGPT-REVIEW.md` que le adjunta el creador |
| **Escribe siempre (su informe)** | `CLAUDE-REPORT.md` y sus archivos de `historial/` | `CODEX-REPORT.md` y sus archivos de `historial/` | Nada en el repositorio |
| **Escribe solo si el creador lo autoriza para esa intervención** | Código, pruebas, configuración y documentación del proyecto; la bitácora de `05-ESTADO`; `CHATGPT-REVIEW.md` (cuando el creador pide consolidar); `DECISIONS.md` (para transcribir, con su cita, una decisión que el creador le dio); este protocolo | Lo mismo, si el creador se lo encarga expresamente; si no, nada fuera de su informe | — |
| **No escribe nunca** | `CODEX-REPORT.md` ni los archivos de historial de Codex | `CLAUDE-REPORT.md` ni los archivos de historial de Claude | — |
| **En una auditoría de solo lectura** | — | Solo su informe y su historial | — |
| **Puede aprobar o cerrar** | Nada | Nada (da su veredicto) | Nada (aconseja) |

## Archivos

| Archivo | Responsable (único que lo escribe) | Contenido |
|---|---|---|
| `README.md` | Solo con autorización del creador | Este protocolo |
| [`CLAUDE-REPORT.md`](CLAUDE-REPORT.md) | Claude Code | Informe vivo de Claude: estado, trabajo, evidencia, pruebas, hallazgos, respuestas a Codex |
| [`CODEX-REPORT.md`](CODEX-REPORT.md) | Codex | Informe vivo de Codex: su auditoría y sus veredictos. **Claude solo lo lee** (Claude creó únicamente la plantilla inicial) |
| [`DECISIONS.md`](DECISIONS.md) | El creador (lo transcribe la herramienta que recibió la decisión, con su cita) | Solo decisiones reales del creador |
| [`CHATGPT-REVIEW.md`](CHATGPT-REVIEW.md) | La herramienta a la que el creador le pida consolidar (por defecto, Claude) | Informe autocontenido para adjuntar en ChatGPT |
| [`historial/`](historial/) | Cada uno, con sus propios archivos | Revisiones anteriores de los informes y documentos de apoyo |

## Jerarquía de fuentes

1. Las instrucciones explícitas del creador para la intervención en curso.
2. [`CLAUDE.md`](../../CLAUDE.md): las reglas del proyecto (Git, autoría, pruebas, idioma). [`AGENTS.md`](../../AGENTS.md)
   remite a él y no lo contradice.
3. [`DECISIONS.md`](DECISIONS.md): lo que el creador decidió y autorizó, con su alcance.
4. [`docs/05-ESTADO-DEL-PROYECTO.md`](../05-ESTADO-DEL-PROYECTO.md): el estado del proyecto y la bitácora.
5. Los informes (`CLAUDE-REPORT.md`, `CODEX-REPORT.md`, `CHATGPT-REVIEW.md`): evidencia y opinión, no autoridad.

Si dos fuentes se contradicen, gana la de número menor, y la contradicción se anota en el informe propio para que el
creador la resuelva.

## Protocolo de cada intervención

**Antes de empezar:**

1. Leer `CLAUDE.md` (o `AGENTS.md`, que remite a él) y las instrucciones aplicables.
2. Leer este `README.md`.
3. Leer `DECISIONS.md`.
4. Leer la última revisión de `CODEX-REPORT.md` (Codex: la de `CLAUDE-REPORT.md`).
5. Comprobar el estado real del repositorio: rama, HEAD, `git status`, cambios preparados. Si hay cambios
   inesperados en archivos que no son tuyos, detente y avísale al creador.
6. Verificar qué trabajo está autorizado (en `DECISIONS.md` y en el mensaje del creador). Sin autorización, solo leer.

**Al terminar:**

1. Actualizar solo el informe propio, con una revisión nueva (ver "Revisiones").
2. Registrar los resultados reales y sus limitaciones. Distinguir siempre: **verificado** (con evidencia que se puede
   repetir), **hipótesis**, **propuesta** y **pendiente**.
3. Responder a los hallazgos de la otra herramienta por su identificador (`H-03`, `CX-02`…).
4. Actualizar `CHATGPT-REVIEW.md` cuando el creador lo pida.
5. Conservar en `historial/` las revisiones anteriores que se vayan a reemplazar.

## Reglas para no pisarse

- **Nadie escribe en el informe de otro.** Claude no modifica `CODEX-REPORT.md`; Codex no modifica `CLAUDE-REPORT.md`.
- **Una herramienta a la vez.** Claude y Codex no modifican al mismo tiempo los mismos archivos. Mientras una revisa,
  la otra no cambia el árbol de trabajo (como se hizo durante la revisión de Codex del 2026-12-22, [D-010](DECISIONS.md#d-010)).
- **Sin ciclos autónomos.** Ninguna herramienta lanza a la otra ni encadena correcciones por su cuenta: cada
  intervención tiene un alcance definido y autorizado por el creador.
- Las reglas de Git de `CLAUDE.md` valen para todas: sin commit, push, merge, stash, reset ni cambio de rama sin
  autorización expresa del creador; sin líneas de atribución de IA en commits ni PR.

## Hallazgos

**Identificadores.** `H-01` a `H-09` son los de la auditoría de Codex del 2026-12-22 (se conservan). Los nuevos:
`CL-NN` si los abre Claude y `CX-NN` si los abre Codex. Un identificador no se reutiliza nunca, aunque el hallazgo se
descarte. Las decisiones del creador: `D-NNN`.

**Cada hallazgo registra:** severidad (crítica, alta, media, baja, informativa; quien la propone lo dice), descripción,
evidencia (archivo y línea, comandos, salidas), reproducción, impacto, propuesta de solución, estado, pruebas de
validación y veredicto independiente de la otra herramienta cuando exista.

**Estados:**

| Estado | Significa |
|---|---|
| abierto | Confirmado o pendiente de confirmar; nada hecho |
| en curso | Alguien lo está corrigiendo con autorización |
| implementado | Hay un cambio, sin verificar |
| verificado por Claude / verificado por Codex | Con evidencia de quien lo dice |
| cerrado | Solo cuando el creador lo decide, normalmente con el veredicto de Codex |
| aplazado | Decidido por el creador, con motivo; sigue abierto |
| descartado | Decidido por el creador, con motivo |

**Una corrección implementada no es un hallazgo cerrado.**

## Revisiones e historial

- Cada informe empieza con su identificador, su revisión (`R1`, `R2`…) y la fecha y hora de la actualización.
- Antes de reemplazar una revisión de forma que se pierda contenido, se copia entera a
  `historial/AAAA-MM-DD-<informe>-R<n>.md` (por ejemplo `historial/2026-12-22-CLAUDE-REPORT-R1.md`).
- Los documentos de apoyo (informes de un bloque, mediciones) van a `historial/` con fecha y autor en el nombre.

## Formato

Español, Markdown, UTF-8 y finales de línea LF (lo exige `.gitattributes`; en Windows, cuidado con las herramientas que
escriben CRLF). El repositorio es **público**: nada de credenciales, correos, datos de los probadores ni archivos
personales.

## Para ChatGPT

El creador adjunta [`CHATGPT-REVIEW.md`](CHATGPT-REVIEW.md): está escrito para leerse solo, sin capturas ni mensajes
anteriores. Lo que ChatGPT recomiende vuelve al repositorio solo si el creador lo decide (y entonces se anota en
`DECISIONS.md`).
