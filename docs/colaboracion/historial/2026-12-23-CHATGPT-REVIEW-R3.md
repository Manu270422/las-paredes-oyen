# CHATGPT-REVIEW — informe consolidado para la revisión de ChatGPT · R3

> Archivo autocontenido para adjuntar en ChatGPT: no hace falta ver capturas ni mensajes anteriores. Lo consolidó
> **Claude Code** el 2026-12-23 a las 01:45 (UTC−05:00), al cerrar la intervención **B1.1** que el creador autorizó
> ese día (mensaje **M10**).
>
> **Informes usados:**
>
> - `CODEX-REPORT.md` **R1** (2026-12-22 23:43): la auditoría de Codex y su dictamen sobre B0 y B1. Codex todavía **no
>   ha revisado B1.1**.
> - `CLAUDE-REPORT.md` **R3** (2026-12-23 01:45): lo que hizo Claude en B1.1, con su evidencia.
> - `DECISIONS.md` hasta **D-030**: las decisiones del creador, con sus palabras.
> - Las evidencias de B1.1 en `historial/2026-12-23-claude-evidencias-B1.1.md`.
>
> **Revisión anterior:** `historial/2026-12-23-CHATGPT-REVIEW-R2.md` (la de M9: revisión y propuesta).
>
> **Aviso de autoridad.** Solo el creador decide y autoriza. Las recomendaciones de ChatGPT, Codex o Claude no son
> decisiones. Ningún hallazgo está cerrado.

## 1. El proyecto en dos párrafos

**Las Paredes Oyen** es un juego de terror en primera persona hecho sin motor comercial: TypeScript, Three.js con WebGL
2, Web Audio, Vite, Vitest, Playwright y Capacitor 8 para Android. Es un proyecto propio del creador, publicado en la
web (desde `origin/main`) y en Google Play. El enemigo, **El Inquilino**, vive dentro de las paredes y oye.

El 2026-12-22 empezó la **Fase 0 (estabilizar)**:
- se corrigió un error de la IA (la retirada iba hacia el jugador);
- Codex hizo una auditoría independiente y abrió los hallazgos H-01 a H-09;
- el creador aprobó un plan por bloques, B0 a B9;
- se hicieron B0 (respaldo) y B1 (servidor solo local).

Codex revisó B0 y B1, los aprobó **con observaciones** y abrió CX-01 a CX-05. **B1.1** es la intervención que atiende
esas observaciones y CL-05. Se hizo el 2026-12-23 y espera la revisión de Codex.

**Papeles:** el creador autoriza todo; Claude Code desarrolla; Codex audita; ChatGPT revisa y aconseja.

## 2. Estado de Git y del equipo

- Rama `sprint-5`, HEAD `83864b6` = `origin/sprint-5`; `origin/main` = `c3e6392`.
- **Nada de la Fase 0, B1 ni B1.1 tiene commit**: los hace el creador a mano.
  - Hay 11 archivos modificados y 21 sin seguimiento. Índice vacío.
  - Hay un stash del creador, sin tocar.
- **Código del juego:** `src/` tiene solo los 3 archivos de la Fase 0 (IA), con las mismas huellas que en el respaldo
  S1. `Juego.ts` sigue en 700/700 líneas y sin cambios.
- Instalados: Vite **8.3.1** (vulnerable, ver H-01), Vitest 5.0.2, Rolldown 1.2.11, Node 26.14.0. No se instaló nada.
- **Hallazgo nuevo:** el equipo es prestado, y su `D:` es una **memoria USB FAT32**. Ahí están el repositorio y todos
  los respaldos.

## 3. Resumen ejecutivo de B1.1

| Hallazgo (severidad de Codex) | Qué se hizo | Evidencia | Qué falta |
|---|---|---|---|
| **CX-01** (media): la receta de reconstrucción de B0 fallaba | Respaldo nuevo **S1** con receta corregida. Fe de erratas en el respaldo de B0, sin tocar sus archivos | La receta vieja, ejecutada tal cual: «cp: … Not a directory». Las nuevas, extraídas del documento y corridas en carpetas nuevas: S1 26/26, Fase 0 7/7, huellas OK, árbol idéntico salvo los 13 CRLF conocidos | Revisión de Codex; segunda copia en otro dispositivo |
| **CX-02** (alta): las guías ofrecían la red sin la condición D-012 | Guías y comentarios dicen «no disponible por ahora (D-012)». **Guardián de versión** antes de `dev:lan` y `preview:lan` | Con 8.3.1, el guardián sale con 1 y no abre nada. 41 pruebas del guardián. Una prueba exige «D-012» en cada mención de esos scripts | Revisión de Codex |
| **CX-03** (media): la prueba de servidor local tenía falsos negativos | Prueba reescrita: de 5 a 52, con unos 40 casos negativos y la configuración efectiva | Escuchas reales: dev, preview y Playwright solo en `127.0.0.1`; nada en `0.0.0.0`, `::`, `[::1]` ni en las IP de la red; al cerrar, 0 procesos | Revisión; repetir tras B2 |
| **CX-04** (alta): la vuelta atrás de B2 deshacía B1 | Orden de reversión fijado (D-022). Prueba de viabilidad de copiar `node_modules` | Copia y restauración con manifiestos idénticos (8654 archivos, 0 enlaces); Vite arranca desde la copia | **Solo preparado**: se valida dentro de B2 (D-024) |
| **CX-05** (media): no estaba claro quién escribe qué | Tabla única «Qué lee y qué escribe cada uno»; `CLAUDE.md` y `AGENTS.md` la remiten | Lectura | Revisión de Codex |
| **CL-05** (baja): una guía de grabación heredaba `host: true` | Comentario: arrancar siempre con `--host 127.0.0.1` | Lectura | Revisión |

**Pruebas:** `npm run test:rapido` dio **755 + 1 falla esperada** (52 archivos) en las dos corridas, la segunda con los
documentos ya cerrados. El recorrido corto `ratonLibre`, en el juego real, pasó 1/1.

**No se corrieron**, porque no estaban autorizados:
- la batería completa;
- las mediciones `MEDIR_*`;
- nada por la red.

## 4. El guardián de la red, en detalle

`herramientas/comprobarViteParaRed.mjs` corre antes de Vite en los dos scripts de red:
`node herramientas/comprobarViteParaRed.mjs && vite --host`.

- **Política (D-020):** el mínimo es 8.3.8 **y además** la versión tiene que estar en una lista de aprobadas, que hoy
  solo tiene 8.3.8.
  - Una versión mayor (8.3.9, 8.4.5, 9.0.0) se rechaza hasta revisarla. Así, una versión superior no se da por segura
    solo por ser superior.
  - También rechaza versiones preliminares (`-beta`), metadatos (`+local`), textos inválidos y versiones que no se
    pueden determinar.
- **Cómo mira la versión:** lee la versión instalada de verdad y comprueba que Node resuelva el mismo paquete. Si duda,
  rechaza.
- **Códigos y mensajes:** sale con 1 (rechazada) o 2 (indeterminada) y escribe un mensaje en español. No consulta la
  red.
- **Lo que no hace:**
  - **Pasarlo no autoriza** abrir la red: eso lo decide el creador.
  - No protege los comandos escritos a mano. Vite usa el **último** `--host`, así que
    `npm run dev -- --host 0.0.0.0` abre la red sin pasar por él.
  - No sustituye a `npm audit`.
- `dev:lan` y `preview:lan` **nunca se ejecutaron**: la red está prohibida mientras haya una Vite vulnerable (D-012).
  Que `&&` detenga a Vite dentro de `npm run` se deduce del código de salida comprobado; no se observó.

## 5. Respaldos y reversión de B2

| Respaldo | Estado |
|---|---|
| B0 (`2026-12-22-fase0`) | 10 archivos intactos + `FE-DE-ERRATAS.md` |
| S1 (`2026-12-23-post-B1`) | Creado y verificado. Es anterior a B1.1 |
| S2 | Se crea justo antes de B2, si se autoriza |
| Segunda copia en otro dispositivo | **Pendiente: el creador elige dónde** (D-022) |

**Riesgo nuevo:** el repositorio y todos los respaldos están en la misma memoria USB. El trabajo de B1.1 solo existe en
el directorio de trabajo.

**Reversión de B2 (D-022):**
1. `package.json` y `package-lock.json` desde S2, **nunca desde Git**: desde HEAD se perdería B1.
2. La copia verificada de `node_modules`.
3. `npm ci` solo si está autorizado.
4. Verificar versiones, huellas, pruebas y escuchas.

En la misma USB, copiar `node_modules` tarda unos 5 minutos por sentido. Durante la copia no hay que correr Vite ni
Vitest.

## 6. El incidente intermitente de Vitest (CL-04)

Apareció **dos veces** en B1.1. Las dos fueron con la ruta `D:` en mayúscula y en la primera corrida después de crear o
cambiar un archivo de prueba. En ambas, Vitest no recogió ninguna prueba:
- «Vitest failed to find the runner»;
- «Cannot read properties of undefined (reading 'config')», la firma que Codex vio con `d:` minúscula.

La corrida siguiente cargó todo. Se registró cada fallo y una sola repetición; no se repitió hasta tener verde. Del
primer intento solo se guardó una parte de la salida.

**Hipótesis sin probar:**
- el patrón «primer arranque tras un cambio»;
- la resolución de 2 s de FAT32 en la hora de modificación.

Debilita que la minúscula sea necesaria. El estudio de B8 (D-027: 120 corridas en tres etapas) es donde se medirá; no
está autorizado todavía.

## 7. Decisiones del creador en M10 (resumen de `DECISIONS.md`)

- **D-018:** M9 registrada con su alcance original (solo revisión).
- **D-019:** autoriza B1.1 completo, con orden obligatorio y restricciones. No toca el código del juego, no instala nada,
  nada por la red, sin commits y sin empezar B2.
- **D-020:** el guardián, con 8.3.8 como mínimo. «Superar el guardián no constituye una autorización para ejecutar
  servidores por LAN.»
- **D-021:** qué deben cubrir las pruebas de seguridad. Pide distinguir los scripts oficiales de la ejecución manual.
- **D-022:** respaldos. La segunda copia, en el dispositivo que confirme el creador. Orden de reversión de B2; nunca
  Git desde HEAD.
- **D-023:** pruebas autorizadas. Qué hacer si aparece el incidente de Vitest.
- **D-024:** Codex revisa B1.1 antes de B2. CX-04 no se da por resuelto solo por estar escrito.
- **D-025:** diseño de B3. Zonas protegidas por piso; en `sala402` la criatura puede sonar en las paredes, pero no
  aparecer ni atravesar ni desbloquear la puerta.
- **D-026:** diseño de B4. Presupuesto de acercamiento continuo, por segmento.
- **D-027:** B8 con 120 corridas focalizadas en tres etapas; la A, antes de B2.
- **D-028:** las severidades originales de Codex son las oficiales.
- **D-029:** documentación.
- **D-030:** pendientes.
  - Los 13 archivos en CRLF se aplazan.
  - `medirCerraduras` va después de B3–B6.
  - El origen de `AGENTS.md` sigue desconocido.
  - Los guiones de barridos futuros se guardan en el repositorio.
  - Los commits los hace el creador.

## 8. Hallazgos abiertos

| Id | Severidad | Estado |
|---|---|---|
| H-01 | crítica | Abierto. Mitigado por B1 y el guardián; requiere B2 (Vite 8.3.8) |
| H-02 | alta | Abierto (B3: la criatura desbloquea la puerta del 402) |
| H-03 | alta | Abierto (B4: margen continuo de la retirada) |
| H-04 | alta | Abierto (B5: se hunde a la vista en la retirada falsa) |
| H-05 | media-alta | Abierto (B4) |
| H-06 a H-08 | media | Abiertos (B4, B6, B7) |
| H-09 | baja | Abierto (B4: pose quieta) |
| CX-01, CX-02, CX-03, CX-05, CL-05 | según Codex | Atendidos en B1.1; **sin revisar** |
| CX-04 | alta | Preparado; se valida en B2 |
| CL-04 | media | Abierto; dos episodios más |

## 9. Limitaciones que conviene no perder de vista

- Las protecciones cubren los **scripts y configuraciones oficiales**. No impiden absolutamente cualquier exposición:
  un comando manual puede abrir la red.
- CX-04 está preparado, no probado.
- Las escuchas se observaron una vez, con Vite 8.3.1.
- Codex no ha revisado nada de B1.1. Las cifras de este informe son de Claude.

## 10. Decisiones pendientes del creador

1. Alcance de la revisión de Codex de B1.1.
2. Dónde guardar la segunda copia de los respaldos.
3. Commit del trabajo pendiente (lo hace el creador).
4. Cuándo autorizar la etapa A de B8, que va antes de B2.
5. B2, después de lo anterior.
6. Ajustar en B9 una nota sobre uniones (*junction*) que no sirve en FAT32.

## 11. Preguntas concretas para ChatGPT

1. ¿Te parece suficiente la política del guardián (mínimo más lista de aprobadas), o propondrías otra regla? Por
   ejemplo, ¿también comprobar los avisos instalados sin consultar la red?
2. Sabiendo que `npm run dev -- --host 0.0.0.0` se salta cualquier comprobación previa, ¿vale la pena intentar más
   (por ejemplo, una comprobación dentro de `vite.config.ts`), o basta con documentarlo?
3. Con el repositorio y los respaldos en una sola USB, ¿qué orden recomendarías: segunda copia, commit, B8 etapa A y
   después B2?
4. ¿Ves algún hueco en la evidencia de CX-01 a CX-05 que Codex debería mirar primero?

## 12. Próximos pasos propuestos (sin autorizar)

1. Revisión independiente de Codex de B1.1.
2. Segunda copia de los respaldos en el dispositivo que elija el creador.
3. Commit, a mano, del trabajo pendiente.
4. B8, etapa A.
5. B2, con S2 y la reversión de D-022.
