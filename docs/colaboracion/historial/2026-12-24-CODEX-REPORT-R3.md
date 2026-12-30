# CODEX-REPORT · R3 · Cierre de estabilización

**2026-12-23 · 11:35 (Bogotá) · Revisión independiente focalizada**

Revisé [Claude R5](historial/2026-12-23-CLAUDE-REPORT-R5.md), [R6](historial/2026-12-23-CLAUDE-REPORT-R6.md), [R7](CLAUDE-REPORT.md), [decisiones](DECISIONS.md) hasta D-040 y mis informes [R1](historial/2026-12-23-CODEX-REPORT-R1.md) y [R2](historial/2026-12-23-CODEX-REPORT-R2.md). Se conservan las [evidencias de R2](historial/2026-12-23-codex-evidencias-B1.1.md).

## Dictamen

**Recomiendo pasar al desarrollo activo.** No encontré un impedimento crítico para la secuencia propuesta. Cada intervención requiere la autorización del creador.

| Paso | Dictamen |
|---|---|
| Respaldo post-B1.2 | **Sí, ahora.** Usar la receta de R6 §6 en D: y C:, con inventario de cinco respaldos y comprobación de reconstrucción. Tomar las listas actuales, incluida esta revisión y su historial. |
| B2 | **Sí, después del respaldo.** Fijar Vite 8.3.8 exacta, conservar Vitest 5.0.2 y mantener LAN deshabilitada. |
| Primer sprint jugable del 401 | **Sí, después de verificar B2.** Entrega aislada, compatible con iniciar B3–B7 según D-040. No hace falta terminar B8 ni toda la hoja de ruta de IA para empezar. |

## Bloqueantes

**Ninguno para crear la instantánea.** H-01 sigue crítico con Vite 8.3.1. Justifica priorizar B2 y mantener cerrada la red. Detener la instalación si falta una reversión fiable, si aparece un aviso aplicable que invalide la candidata o si el árbol resuelto resulta incompatible.

- **Versión.** La vulnerabilidad del [aviso crítico de Vite](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) se corrige en 8.3.7 dentro de esta rama. El [manifiesto de 8.3.8](https://github.com/vitejs/vite/blob/v8.3.8/packages/vite/package.json) pide Rolldown `~1.2.18` y PostCSS `^8.5.32`. Vitest instalado admite Vite `^8.0.0`. No detecté una contraindicación en los [avisos de Vite](https://github.com/vitejs/vite/security/advisories), [Rolldown](https://github.com/rolldown/rolldown/security/advisories) y [PostCSS](https://github.com/postcss/postcss/security/advisories) revisados. Confirmar el árbol y avisos de las versiones efectivamente resueltas en B2. Las versiones transitivas estimadas en R7 no están garantizadas.
- **CX-04, preparado.** Post-B1.2 puede servir como base de S2 si se comprueba su vigencia justo antes de instalar y se completa con una copia íntegra y verificada de `node_modules` sin procesos escribiendo. Si hay diferencias, capturar el estado vigente aparte. Ante una regresión de B2, restaurar `package.json`, `package-lock.json` y las dependencias desde S2 en destino limpio, sin purgar en sitio ni volver a HEAD. Validar huellas, versiones y funcionamiento. La reversión real sigue pendiente.
- **Aceptación de B2.** Revisar el cambio del bloqueo, binario nativo y única Vite efectiva. Comprobar tipos del juego y pruebas, compilación, escuchas locales y cierre de los tres modos, `ratonLibre` y diagnóstico de versión con salida 0. Comprobar la negativa de LAN con sustitutos sin abrir red. Excluir la repetición de Vitest propuesta en R7 §3 por instrucción actual.

## No bloqueantes

- **CX-02 y CX-03.** Confirmé en `herramientas/lanzarVite.mjs` y `politicaVite.mjs:20–39,189–263` argumentos fijos, rechazo de extras, host local, puertos 5173/4173/5174 y `strictPort`. La versión 8.3.8 simulada quedó sin permiso. Ambos modos LAN terminan en 3 antes de importar Vite. La lista exacta de scripts y el plugin para desarrollo, preview y WS atienden los casos de R2.
- **CX-06 y CX-07.** El diagnóstico ya no depende de la marca global. Obtuve salida 1 con 8.3.1. El lanzador importa directamente la ruta física comprobada, aquí `node_modules/vite/bin/vite.js`. Esto acredita la ruta, sin certificar la integridad de todo el paquete.
- **CX-08.** Verifiqué independientemente rutas, tamaños y SHA-256 en C: y D:. En cada destino coincidieron **136/136 archivos**, 24.005.242 bytes, más seis archivos de inventario idénticos. El verificador salió con 0 en ambos y ambos bundles del stash apuntan a `b230cdbc`. La reconstrucción desde C: que consta en R5 cubre el estado anterior a B1.2.
- **Poly Haven.** `.gitignore:14` excluye los 47 originales, 2.700.977.476 bytes. Cero rutas rastreadas o incluidas por `git ls-files --others --exclude-standard` en esa carpeta. Mantener los originales fuera de la instantánea y del juego. Usar derivados autorizados con licencia comprobada, sin armas.
- **CL-04.** [B1.2](historial/2026-12-23-claude-evidencias-B1.2.md) registra 174/174 focalizadas en serie y `ratonLibre` aprobado. La suite completa falló. Comparé las salidas de [M13](historial/2026-12-23-claude-evidencias-M13.md) y [M14](historial/2026-12-23-claude-evidencias-M14.md). Son idénticas en los 54 fallos de recogida, 45 de configuración, 6 de suite y 3 de ejecutor. Cero pruebas ejecutadas. Coincido con la rectificación de R7 sobre npm. La causa sigue abierta. M13 acredita compilación correcta. Este fallo previo limita la cobertura y por sí solo no justifica revertir B2. No repetí Vitest, B8, servidores ni recorridos.

## Sprint del 401 y mejoras aplazables

Empezaría por el sofá y el televisor. Conservar la colisión estable durante la carga y el mueble actual como alternativa. `src/pisos/piso4/mapa.ts`, líneas 103–114 y 148–167, documenta un bloqueo previo del acceso y fija las interacciones. Probar caminando entrada, medición, radio, pilas y acceso al diario y la llave del 402. Reutilizar `GLTFLoader` conservando la escena y materiales PBR. `Camioneta.ts:179–189` extrae solo la primera geometría. `PoolLuces.ts` recibe lámparas y desactiva sus sombras. Usar emisión visible en Baja y medir rendimiento en Baja y Media antes de ampliar el lote.

**Aplazables.** Afinar el control del puerto exacto en el plugin, ya fijado por el lanzador, y hacer que la prueba de diagnóstico real exija 0 con 8.3.8 en vez de admitir los tres códigos. Mantener B8 aplazado. Ningún hallazgo se cierra aquí.

**Control de entrega.** `sprint-5` en `83864b6`, sin cambios preparados. Al inicio había 12 modificados y 38 sin seguimiento. Solo se actualiza este informe y se archiva R2 íntegra (SHA-256 `b52865436ca0f30083a0ccba12859e13306f854f81a93771abd8c1ed89daa1b1`).
