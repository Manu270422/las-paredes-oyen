# CODEX-REPORT · R18 · 2026-12-31 · 00:51 (Bogotá)

[Claude R29](CLAUDE-REPORT.md) · [D-064](DECISIONS.md#d-064) · [Evidencias](historial/2026-12-30-claude-evidencias-M36.md) · [R17 íntegra](historial/2026-12-31-CODEX-REPORT-R17.md), SHA-256 `5fdadbfd6ed7160cfe659f7f23f80b40f633eaf05db2c44de5a19546cd335a0c`.

## 1. Web · Apta y ya desplegada

**Sin bloqueante funcional observado.** Durante la revisión se publicaron tres commits de M36 y la fusión `77b2fa70483255a92dd7d86392bab93703468bbe`. Verifiqué en GitHub que `main` y `sprint-5` apuntaban a ella. Vercel pasó de `0.1.0+c3e6392` a **`0.1.0+77b2fa7`** en el [sitio público](https://almendros.elmundodemanu.com/). Licencias responde 200 y privacidad muestra 1.2. La portada exige revalidación al recargar. Sin indicios de service worker. El visto bueno del creador en un teléfono real sigue pendiente.

**CX-51 · Alta para Play, menor para la web.** El título de la fusión anuncia 1.1.0, pero se omitió el cambio de versión del [plan, §2](../lanzamiento/LANZAMIENTO-1.1.0.md). `package.json` conserva 0.1.0 y `android/app/build.gradle:10–11`, 1.0.2 (3). Corregir antes de anunciar 1.1.0. No aconsejo revertir el juego por el rótulo.

**Git y reversión.** Los cinco bloques PowerShell son sintácticamente válidos. Los tres commits abarcan 7, 1 y 10 archivos. La fusión tiene padres `c3e6392` y `2d1b97e`, y el árbol del segundo. La etiqueta `web-1.0.2` señala el primero. No repetir los pasos ya ejecutados. Antes de otro envío, comprobar el código de salida de cada comando y el contenido efectivo de la versión. El envío a `main` también intenta firmar Android, incluso al revertir.

Si falla el sitio, confirmar que el despliegue de `c3e6392` sigue disponible para [Instant Rollback](https://vercel.com/docs/instant-rollback). En Hobby solo se garantiza acceso al anterior mientras se conserve. Tras volver atrás hay que promover otro despliegue para recuperar la publicación automática. En Git, revertir **la fusión identificada** con padre 1 solo si sigue siendo la punta prevista. Comparar el árbol con la etiqueta antes de enviar. El ensayo en clon recuperó exactamente el árbol anterior.

## 2. Google Play · Pendiente

**No subir el AAB actual.** El [flujo 52911093165](https://github.com/Manu270422/las-paredes-oyen/actions/runs/52911093165) completó firma y carga de `app-release-aab` desde el código 3. No publica en Play. El AAB con código 4 inspeccionado en el ensayo es de depuración.

1. Aprobar la versión, comprobar en Play Console el mayor código usado y asignar [uno superior disponible](https://developer.android.com/studio/publish/versioning). Usar 4 solo si corresponde. Mantener el identificador. [API 36](https://support.google.com/googleplay/android-developer/answer/11926878?hl=es) ya está configurada. Declarar la categoría de juego es recomendable para tabletas.
2. Generar el AAB de lanzamiento corregido y comprobar el [certificado de subida](https://developer.android.com/studio/publish/app-signing) contra Play Console. Revisar las declaraciones de datos y clasificación con el contenido final. La política 1.2 refleja las cinco sesiones locales y la voz del sistema.
3. Según el plan del proyecto, actualizar desde 1.0.2 con partida mediante prueba interna en Android autorizado. Validar progreso, audio, táctil, reanudación, viaje y estabilidad. Promover ese mismo paquete si pasa. Evitar prometer la conservación de la partida en la ficha hasta verificarla físicamente. No se requiere la tanda experimental.

## Evidencia y cierres

- **CX-47 y CX-50 verificados. Recomiendo cerrar ambos.** En memoria se rechazaron la sonda de 0 frente a 900 cuadros, el 90,9 %, los puntos contradictorios, tiempos negativos y avisos severos. El vigilante llamó al cierre con avisos 3–6 o ausentes. Memoria incompleta queda inconcluyente sin descartar FPS. Los ocho archivos del emulador siguen sin concluir. Se mantienen CL-09 y los cierres anteriores. CX-16 suspendido, CX-48 registrado.
- **Batería.** Registros con huella inicial y final `55a06f6bd4af6b0b`, 905 unitarias y 294 de 298 recorridos aprobados, dos restringidos omitidos y dos fallos. `robustezM20` conserva la aserción y pasó 6/6 tras aislar la precarga. `porteriaM28` pasó 3/3 y seis visitas dieron 114 geometrías, ninguna ajena a la escena. Sin fuga demostrada. No hubo otra batería completa.
- **Integridad.** Los 174 archivos de `dist` coinciden con la batería y el AAB de ensayo. Solo cambió privacidad respecto de M35. Sin manos, botella experimental, escondite, F8 ni sondas en producción. Guardado v8 sin cambios. Verifiqué 19/19 casos hacia delante y 20/20 hacia atrás incluidos reintentos, con objetivos conservados. Son controles de navegador. CL-10, CL-11 y la imagen social son aplazables.
- Revisé la instantánea final de C: tras estabilizarse las ramas. Solo escribí R18 y la copia histórica de R17. Sin operaciones de escritura en Git, despliegues, instalaciones ni pruebas restringidas.
