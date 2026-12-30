# CODEX-REPORT · R16 · 2026-12-30 · 17:04 (Bogotá)

**Procede el respaldo de M34 en `sprint-5` si el creador acepta la visibilidad pública.** No detecté bloqueantes técnicos. Google Play sigue pendiente. Recomiendo cerrar CX-49 y mantener CX-47 abierto para la comparación de Android.

[Claude R27](CLAUDE-REPORT.md) · [D-062](DECISIONS.md#d-062) · [Evidencia M34](historial/2026-12-30-claude-evidencias-M34.md) · [R15 íntegra](historial/2026-12-30-CODEX-REPORT-R15.md), SHA-256 `1bc3c9bfd4e1b319138f65e1839ef1558320939a99ffc72e0d430f8ad89d34bb`.

## Qué subir

- **Los cinco commits ya están en GitHub.** HEAD y `git ls-remote origin refs/heads/sprint-5` coinciden en `bbe15eebe0b21e4406fdb8f796b8d3d578a9648c`. Contrasté los 745 archivos con los inventarios de M33. Herramientas `eef0d6e` (41), juego `099375b` (408), pruebas `7ddbcfd` (67), documentos `0c12b1c` (86) y capturas `bbe15ee` (143). Sin omisiones ni solapes. Índice vacío de cambios preparados, `fsck` y `diff --check` correctos.
- **M34 con esta revisión suma 19 archivos** (16 modificados y 3 nuevos). Propongo agruparlos en tres commits de Android y su prueba (5), cielo y su prueba (2), `.gitignore` y documentación (12, incluidos R16 y el archivo de R15). Excluir `estructura.txt`. Revisar la selección de cada commit. Si aparece algo más, identificarlo primero.
- **Privacidad.** Sin indicios de credenciales, llaves, archivos personales o nuevos datos de probadores en los candidatos. Las 143 capturas coinciden con el contenido publicado revisado en R15. La inspección de miniaturas y metadatos no descarta texto pequeño. Los documentos internos, el desenlace, las capturas y el correo de autor ya son públicos. Si se desea limitar el acceso, decidir la visibilidad antes del envío. Para futuros commits existe el [correo privado de GitHub](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address).
- **Prevención opcional.** `git check-ignore` confirmó 21 exclusiones, incluidas las de firma Android y entorno. Las plantillas siguen permitidas y ningún archivo versionado queda ignorado. Aún podrían entrar `.npmrc` con tokens, claves SSH sin extensión, `*.jceks`, `*.pkcs12` o JSON de Firebase Admin. No encontré esos archivos. Evitar añadir todo indiscriminadamente.
- **Después del envío.** [La guía](../07-RECUPERACION.md) cubre SHA remoto, clon limpio y puerto 4199. Su cálculo local produjo 1 132 huellas e identificó exactamente los 15 cambios versionados anteriores a R16. Los 17 recursos requeridos están en Git. Comprobar también el código de salida de Git y una huella por ruta. El ensayo de R27 usó dependencias prestadas. Falta recuperar el nuevo SHA con instalación limpia. Conservar originales y claves fuera del equipo.

## Verificación técnica

**CX-47 · Media · Parcial.** En memoria, `corridasDe` y `comparar` rechazaron 132 alteraciones individuales (11 por apertura), B-A-A-B, interrupciones y variación excesiva. Quedan casos reproducibles con la tanda sintética de `medicionAndroid.spec.ts:214`.

- Asignar 27 °C a cada estreno y 31 °C al resto. Ambos grupos concluyen sin reparos. `sondas.mjs:335–370` separa los grupos antes de calcular el salto. El [plan](../pruebas/plan-android-M31.md) exige 2 °C como máximo. Validar las doce aperturas conjuntamente antes de agrupar.
- Por separado, mover el estreno del primer B a la tercera apertura, o dejar `ficha.conManos=null` en el primer A. Ambos resultados siguen concluyendo. El valor nulo aporta una A al orden y queda fuera del promedio. Exigir dos bloques válidos por variante, indicador booleano y un estreno inicial seguido de dos reaperturas por bloque. En paseos, exigir también un recorrido verificado. Un control sin `recorrido` obtuvo `concluye=true` (línea 330).

**CX-49 · Baja · Verificado.** `CieloExterior.ts:81` usa límites ascendentes. En Chrome WebGL2, Intel UHD, comparé el cielo aislado anterior y actual a 640×360, 960×540 y 1280×720. Cero píxeles distintos. Al apagar las luces cambiaron 552, 1 333 y 2 332 píxeles en más de tres niveles. R27 aporta las tres calidades del juego. Confirmo los diez casos de CL-09, aplazables con control visual.

**Producción.** Los 174 archivos web coinciden con M33 al normalizar la corrección del cielo, su comentario y los nombres derivados. Sin indicios de prototipos ni modo creador. El envío a `sprint-5` puede generar [vista previa](https://vercel.com/docs/git). El flujo Android solo se activa en `main` o manualmente. Para Play siguen pendientes aprobación, versión, regeneración del paquete, firma y validación física. Sin Vitest, B8, mediciones restringidas ni pruebas de teléfono. Solo C:, sin cambios en Git, código ni dependencias.
