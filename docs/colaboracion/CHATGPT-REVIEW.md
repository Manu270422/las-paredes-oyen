# CHATGPT-REVIEW — informe consolidado para la revisión de ChatGPT · R4

> Archivo autocontenido para adjuntar en ChatGPT: no hace falta ver capturas ni mensajes anteriores. Lo consolidó
> **Claude Code** el 2026-12-23 a las 09:55 (UTC−05:00), al cerrar la intervención **B1.2** y la **segunda copia**,
> que el creador autorizó ese día en el mensaje **M12**.
>
> **Informes usados:**
>
> - `CODEX-REPORT.md` **R2**: la auditoría de Codex de B1.1, favorable con observaciones. Abre CX-06, CX-07 y CX-08.
>   Codex **todavía no ha revisado B1.2**.
> - `CLAUDE-REPORT.md` **R5**: lo que hizo Claude en M12, con sus
>   [evidencias](historial/2026-12-23-claude-evidencias-B1.2.md).
> - `DECISIONS.md` hasta **D-036**.
>
> **Revisión anterior:** [historial/2026-12-23-CHATGPT-REVIEW-R3.md](historial/2026-12-23-CHATGPT-REVIEW-R3.md)
> (B1.1).
>
> **Aviso de autoridad.** Solo el creador decide y autoriza. Las recomendaciones de ChatGPT, Codex o Claude no son
> decisiones. Ningún hallazgo está cerrado: el creador reconoció la corrección verificada de CX-01, CX-05, CL-05 y
> CL-07 (D-034), pero no los cerró.

## 1. El proyecto y los papeles

**Las Paredes Oyen** es un juego de terror en primera persona hecho sin motor comercial: TypeScript, Three.js con WebGL
2, Web Audio, Vite, Vitest, Playwright y Capacitor 8 para Android. Es un proyecto propio del creador, publicado en la
web (desde `origin/main`) y en Google Play.

**Papeles:** el creador autoriza todo; Claude Code desarrolla; Codex audita; ChatGPT revisa y aconseja.

La **Fase 0 (estabilizar)** va por bloques, B0 a B9:
- B0: respaldo.
- B1: servidor solo local.
- B1.1: observaciones de Codex R1.
- B1.2: observaciones de Codex R2. Es el de esta revisión.
- B2: actualizar Vite a 8.3.8. Pendiente.

**Corrección:** la R3 de este consolidado decía que el equipo era prestado. **Es el portátil personal del creador**:
lo confirmó en M12 («Sí, es mi portátil»).

## 2. Estado de Git

- Rama `sprint-5`, HEAD `83864b6` = `origin/sprint-5`; `origin/main` = `c3e6392`.
- **Nada de la Fase 0, B1, B1.1 ni B1.2 tiene commit**: los commits los hace el creador.
  - Índice vacío.
  - El stash del creador, sin tocar.
- **Código del juego intacto:** `src/` solo tiene los 3 archivos de la IA de la Fase 0, con el mismo `diff`.
  `Juego.ts` está en 700/700 líneas.
- Instalados: Vite **8.3.1**, la versión vulnerable de H-01, y Vitest 5.0.2. No se instaló nada.

## 3. Resumen ejecutivo de M12

| Tema | Qué se hizo | Evidencia | Qué falta |
|---|---|---|---|
| **Segunda copia** (D-032) | Respaldos copiados a `C:\ElMundoDeManu_GameStudio\Respaldos\LasParedesOyen\`, en el disco interno del portátil. Inventario nuevo, más un complemento con los documentos posteriores y el stash, en modo de solo lectura | Verificación archivo por archivo con código 0. Reconstrucción **desde la copia de `C:`**: 576 archivos, 0 distintos salvo los 13 CRLF. Stash recuperado de su bundle | Sigue en el mismo equipo: no protege de perder el portátil |
| **CX-08**: verificación incompleta | `herramientas/verificarRespaldos.mjs`: rutas, tamaños, SHA-256, recuentos, manifiestos y huella del inventario; código 1 ante cualquier problema | 14 casos en copias desechables y 21 pruebas unitarias | Revisión de Codex |
| **CX-06**: el guion podía salir con 0 sin comprobar | Biblioteca pura (`politicaVite.mjs`) separada del punto de entrada. Este siempre comprueba y no tiene marca global | Códigos 0, 1 y 2 fijados a mano en proyectos de mentira, y el «Vite» sustituto nunca se ejecuta | Revisión |
| **CX-07**: identidad del ejecutable | `lanzarVite.mjs` resuelve el ejecutable físico de `node_modules/vite`, sin enlaces ni resoluciones discordantes, y **lo importa en su mismo proceso** | 50 pruebas: rutas con espacios, otro directorio de trabajo, uniones, `bin` ambiguo o fuera del paquete… En las escuchas reales, el PID que escucha es el del lanzador | No demuestra la integridad criptográfica de la instalación |
| **CX-02/CX-03**: red y servidor local | `dev:lan` y `preview:lan` se niegan **siempre** (código 3). Lista exacta de scripts. Segunda capa en `vite.config.ts` | Escuchas reales: dev, preview y Playwright solo en `127.0.0.1`, cada uno en su puerto. 12 rechazos de la segunda capa con la Vite real | Ejecutar Vite a mano con otra configuración salta las dos capas |

**El resultado que no salió bien:** la **única** `npm run test:rapido` autorizada **falló**.
- Los dos `tsc` pasaron.
- Los 54 archivos de Vitest no recogieron ninguna prueba, con la firma de **CL-04**: «Vitest failed to find the
  current suite» y «Cannot read properties of undefined (reading 'config')».
- Las 174 pruebas nuevas pasan **solas** y **en serie**.
- La falla aparece cuando una corrida **en paralelo** incluye un archivo de prueba nuevo, y arrastra también a
  archivos sin tocar.
- La causa no está demostrada. No se repitió `test:rapido`.
- Consecuencia: **no hay evidencia** de que el resto de la suite unitaria pase con B1.2.

**Pasó:** el recorrido corto `ratonLibre` en el juego real, 1/1. Es el único autorizado.

## 4. Recomendaciones adoptadas por el creador, con su origen

| Recomendación | Propuesta por | Adoptada en |
|---|---|---|
| La versión aprobada y el permiso para abrir la red son condiciones independientes. Mantener deshabilitadas las entradas de red | **ChatGPT**: las «dos capas», según `CODEX-REPORT.md` R2 §4. Codex las recomendó | D-033 (CX-02/CX-03) y D-034: «no habilitar la red solo porque esté instalada una Vite aprobada» |
| Segunda comprobación en la configuración de Vite, con `configResolved`, `configureServer` y `configurePreviewServer`, conservando el error de preview sin compilar | **Codex**, R2 §4. La pregunta la había planteado Claude en la R3 de este consolidado (pregunta 2) | D-033 |
| Separar la biblioteca pura del CLI; oráculos independientes; un segundo paso inerte que registre si se alcanza | **Codex**, R2 (CX-06) | D-033 |
| Comprobar que el ejecutable comprobado es el ejecutado | **Codex**, R2 (CX-07) | D-033 |
| Fijar las invocaciones completas, en lugar de analizar comandos | **Codex**, R2 §3 (CX-03). El creador añadió: «No quiero construir un analizador universal de comandos de Windows» | D-033 |
| Verificación completa de la segunda copia y reconstrucción desde el destino | **Codex**, R2 (CX-08 y §8) | D-032 y D-033 |
| B8: procesos nuevos, misma semilla, orden alterno entre `D:` y `d:`, sin sustituir fallos; FAT32 frente a NTFS como experimento aparte | **Codex**, R2 §5 | D-036, con 40 corridas por etapa |
| D-023 cumplida solo «parcialmente», y aclarar la orden de consultar ante riesgos nuevos (D-019) | **Codex**, R2 §2 | D-035 |

**No adoptado, o no mencionado por el creador:**
- la confirmación explícita por ejecución para la red, que ChatGPT propuso según Codex R2;
- el mecanismo de autorización externo al script.

La red sigue cerrada sin camino de apertura, así que hoy no hacen falta.

## 5. Hallazgos

| Id | Severidad | Estado |
|---|---|---|
| H-01 | crítica | Abierto. Mitigado: dos capas, el lanzador y sin permiso de red. Requiere B2 |
| H-02 a H-09 | alta a baja | Abiertos (B3 a B7), sin cambios |
| CX-01, CX-05, CL-05, CL-07 | según Codex | Corrección verificada y reconocida por el creador (D-034); **no cerrados** |
| CX-02 | alta | Reforzado en B1.2; pendiente de revisión |
| CX-03 | media | Abierto; reforzado en B1.2 |
| CX-04 | alta | Preparado; se valida en B2 |
| CX-06, CX-07, CX-08 | media (D-034) | Atendidos en B1.2; pendientes de revisión |
| CL-04 | media | **Abierto y agravado**: ahora es reproducible en paralelo con archivos de prueba nuevos y bloqueó la verificación de `test:rapido` |

## 6. Límites que conviene no perder de vista

- Las protecciones cubren los scripts y la configuración del proyecto. No cubren un comando manual con otra
  configuración ni a quien edite los archivos.
- `node_modules` no se comprueba criptográficamente.
- Las escuchas se observaron una vez, con Vite 8.3.1.
- La segunda copia está en el mismo portátil.
- Codex no ha revisado B1.2. Todas las cifras son de Claude.

## 7. Decisiones pendientes del creador

1. Cómo verificar la suite completa ante CL-04. Opciones en `CLAUDE-REPORT.md` R5 §10: en serie, tras reiniciar, en
   `C:` como comprobación práctica, o adelantar B8-A.
2. La revisión focalizada de Codex de B1.2.
3. Autorizar `npm run build`, para comprobar en real que el build no se bloquea.
4. El commit del trabajo pendiente.
5. B8-A y después B2.

## 8. Preguntas concretas para ChatGPT

1. Ante CL-04 (paralelo frente a serie), ¿qué verificación mínima de la suite unitaria recomendarías antes de B8-A,
   sin contaminar el diseño de B8?
2. ¿Te parece proporcionado que `dev:lan` y `preview:lan` sigan en `package.json` solo para negarse, o es mejor
   quitarlos hasta que la red se autorice?
3. ¿Recomendarías una tercera copia de los respaldos fuera del portátil, y con qué condiciones de privacidad? No
   habría servicios externos sin autorización.
