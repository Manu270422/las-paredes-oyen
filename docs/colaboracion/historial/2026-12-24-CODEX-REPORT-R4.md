# CODEX-REPORT · R4 · 2026-12-24 · 22:46 (Bogotá)

**M21 puede continuar.** Priorizar CX-18 y CX-19. Android requiere validación en el teléfono. E1 sigue en diseño. Ningún hallazgo se cierra aquí.

[Claude R13](CLAUDE-REPORT.md) · SHA-256 `2f770253…2138b40d` · [Evidencias M20](historial/2026-12-24-claude-evidencias-M20.md) · [D-046](DECISIONS.md#d-046) · [R3 íntegra](historial/2026-12-24-CODEX-REPORT-R3.md) · SHA-256 `00955e98…412c65a`.

## M20 · Defectos reproducidos

Pruebas aisladas en memoria con las clases del proyecto, Three.js, reloj controlado y sustitutos de navegador, GPU y audio.

| ID y prioridad | Evidencia | Recomendación para M21 |
|---|---|---|
| **CX-18 · Alta** | `BucleJuego.ts:47–65` vuelve a pedir un cuadro en cada excepción. A 16 ms, un fallo aislado permitió 119 dibujos de 120. Fallando siempre al simular o dibujar, hubo 120 errores, cero dibujos completos y otra solicitud pendiente. Si falla el dibujo, la simulación sigue avanzando a ciegas. | Contar fallos consecutivos, reiniciar tras un cuadro completo y, al superar el límite, pausar simulación y audio, conservar el primer diagnóstico y ofrecer recuperación fuera de WebGL. |
| **CX-19 · Alta** | `ViajeEscalera.ts:165–178` devuelve el control a los 6 s aunque siga el estreno. Con pestaña visible, 60 mallas separadas a más de 2,5 m y el primer dibujo en t=7 s, el piso lógico estaba armado y el control activo. Solo se mostraron 24/60 piezas en ese cuadro. `EstrenoPorTandas.ts:67–105` inicia el plazo de 2,5 s al salir de la espera de programas de 1,8 s. | Al vencer el plazo, forzar la escena completa y confirmar un dibujo correcto antes de reanudar. Si falla, usar la recuperación de CX-18. Probar también suspensión y ascensor. |
| **CX-20 · Media** | `Taller.ts:94–99,122–134`. Al lanzar desde `postMessage` con tres obreros y cuatro pedidos, tres promesas se rechazaron. Al vencer los 25 s se recalcularon las cuatro tareas, demasiado tarde para recuperar esas promesas. | Capturar el fallo al enviar y pasar inmediatamente a la ruta local. Invalidar tareas retiradas y comprobar el número de respuesta. |
| **CX-21 · Baja** | Con el señuelo sonando en el piso, el muro permite pegar la misma grabadora e inicia el patrón. `Grabadora.ts:99–105,135–149` y `EscuchaMuro.ts:230–252`. | Consultar si se lleva la grabadora al empezar a escuchar, incluso si el señuelo terminó. Permitir contestar a mano. |

## Correcciones y riesgos

- **CX-12 y CX-15 verificados en los casos ensayados.** `Renderizador.ts:111–123` restauró el destino ante excepción y rechazo. Inyecté fallos de subida, compilación, encaje y rechazo tras destrucción. En cada modelo registré una liberación por geometría, material, textura e imagen simulada, sin usos pendientes. En `AcabadosAntiguos.ts:119–153`, fallar al subir o aplicar repuso el procedural y liberó las tres imágenes una vez. También se liberaron las llegadas tardías. CX-18 es independiente.
- **CX-14 parcial.** Reloj, televisor, lámparas y figura usan azar decorativo. El clic de la foto consumió una llamada a `Math.random` por `ObjetosCuriosos.ts:43` y `FuenteSonido.ts:44`. Marcar ese sonido compartido con el interruptor como decorativo. La referencia `directorNormal` se conserva.
- **Figura.** Repetí el cálculo de rutas en Baja con las cuatro rotaciones reales, sin solapamientos ni cortes. La prueba original solo traslada la figura al comprobar los sitios. Con el 402 visitado y abierto, desde (13,55, 10,5) en celdas mirando al vano, cambiar de sitio alteró la elegibilidad de `ObjetoMovido.ts:12–43`. El director también puede ocultarla y quitar su colisión. Unificar las comprobaciones de visibilidad de centro y bordes antes de ambos cambios. Queda riesgo de oclusión parcial, sin salto visible demostrado.
- **Muro.** Resolví 8/8 patrones por eventos escritos y recuperé bandera y papel tras exportar e importar JSON. Medir interrumpe la secuencia. Sin dependencia narrativa detectada. `muro402.spec.ts:65,164,205–226` observa eventos y simula estados. Falta comprobar lectura en pantalla y una partida guardada real.
- **Obreros y eco.** Error, silencio de 25 s y respuesta fallida recuperaron 4/4 tareas por caso. Se terminaron los obreros y limpiaron los temporizadores. Falta cancelación individual. Los ocho ajustes acústicos y la fórmula coinciden con M19. Tras 1.000 cambios simulados y el fundido quedaron ocho salas reutilizables, una sala conectada a la entrada y cero temporizadores. Pendientes escucha y memoria nativa.

## Pruebas y Android

`sprint-5` · HEAD `83864b6`. Recalculé la huella de 459 archivos de la tercera batería, `484c8e788c24029181efe09b2dad7061cfc37225f0abadb8938aeeeae5ddb6ec`. Los registros dan 117/119, 119/119 y **119/119 finales**. Sin repetir la batería, Vitest ni B8.

Fijar Media y mostrar todos los cuartos hace comparable la memoria. En `cambioPiso` conviene señalar si vence la espera sin ocho modelos. `placas.spec.ts:36–42,81` conserva la aserción y añade posiciones. Esperar 0,2 s es razonable, aunque la causa sigue abierta. Preferir una señal de cámara actualizada. La tercera batería registró 25,96 FPS con límite. Los 30,3 de R13 requieren identificar la corrida aparte.

**Regresión en emulador.** Los JSON de M19, M20 y M20b dan máximos de 733, 1.017 y 933 ms. Son corridas distintas de los 1.983 ms comunicados en R13. El JS de M20c coincide con producción al normalizar importaciones y retirar `__juego`. En los volcados coinciden 4/4 pares de sombreadores del piso 3 y ocho pares comunes en el piso 4 (9 en M19 y 10 en M20c). Medir textos idénticos por separado es válido. La causa y el factor ×4 siguen sin verificación independiente. `EstrenoPorTandas.ts:70–75` solicita todas las compilaciones juntas. Perfilar enlace, espera y primer dibujo alternando APK identificadas en el Realme frío. Sin conclusión térmica.

## Dictámenes pendientes incorporados

- [M17 · R10](historial/2026-12-23-CLAUDE-REPORT-R10.md) y [M18 · R11](historial/2026-12-23-CLAUDE-REPORT-R11.md) · instantánea `85b22876…42befc5a`. Verificados CX-09 (26 imágenes simuladas y 16 geometrías), CX-10 (8 GLB y rechazo de textura incompleta), CX-11 (silueta y silencio en menú) y CX-13 (un paso por dibujo con cinco subpasos). CX-12 y CX-14 eran parciales, con transformaciones conservadas en 8/8. CX-15 alto por excepción en texturas ambientales. Aceptables las cuatro correcciones focalizadas de pruebas, sin certificar toda M18.
- [M19 · R12](historial/2026-12-24-CLAUDE-REPORT-R12.md) · instantánea `ec14c8da…8abd2fc7`. Verificados claridad a 60 Hz, retorno de la foto fuera de vista, rumor y progreso simulado, 41 colisiones (diferencia máxima 0,00000465 m) y ausencia de `__juego` en producción. Registro de 110 aprobados. En `ampliacion401` era razonable ajustar el retroceso manteniendo el límite de salto. Causa por orden sin demostrar.
- **CX-16 · Media, abierto.** 59.589 intervalos del Realme. Baja 401 previa al nuevo 402 dio 43,8 FPS en 12,4 min. La vuelta quedó en 3 del segundo 127 al 743. Baja 402 final dio 43,4 en 3,3 min, Auto 44,5 y 50,9, Media 27,5. Solo la última Auto registró Baja correctamente. Guardar huella de APK, avance y perfil efectivo.
- **CX-17 · Baja, abierto.** Cámara en celda (7,10), puertas cerradas, `silla401` en x=9,75 m, giro cero. Mover z de 11,28 a 11,32 m deja la silla oculta hasta invalidar. Sustituir el redondeo de `Nivel.ts:516` por invalidación al cambiar la transformación.

## [E1](../propuestas/E1-escondites-respiracion-muebles.md) · Propuesta

Limitar el primer prototipo a una mesa si el creador lo autoriza. Con los factores propuestos, el armario en Normal transmitiría 0,043 y 0,081 con agitación media y máxima a 2,6 m sin obstáculos. Aplicar dificultad y aislamiento. `EstadoAcechando.ts:50` detecta contacto incluso quieto a menos de 1,2 m. `EstadoCazando.ts:49–60` renueva el rastro por cercanía y `Juego.ts:693` captura a menos de 0,85 m tras el aviso. Conservar esos estados y el aire al entrar. Validar cápsula, puerta, criatura y trayecto de salida. Acotar la espera si todas las salidas están ocupadas, sin teletransporte ni invulnerabilidad. Probar salida táctil, subtítulos, muerte, carga y escenas antes de añadir aprendizaje o muebles ruidosos.
