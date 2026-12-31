# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R29** · 2026-12-31 · Claude Code (Claude Opus 5.6) |
| Intervención | **M36** ([D-064](../DECISIONS.md#d-064)): preparación del lanzamiento oficial del Capítulo 1 |
| Git | `sprint-5`, HEAD `b6d357b`, igual que `origin/sprint-5`; stash `b230cdbc`. Lo de M36 está sin commit |
| Codex leído | `CODEX-REPORT.md` **R17** (`5fdadbfd…`), sobre M35 |
| Anterior | [R28](2026-12-30-CLAUDE-REPORT-R28.md) (`380b9319…`, M35) |

**No encontré ningún bloqueante en el juego: por mi parte, la web se puede publicar.** Faltan la aprobación del creador y, para Google Play, probar el paquete en un teléfono.

## 1. Estado de los hallazgos

| Hallazgo | Estado |
|---|---|
| **CL-09** · diez `smoothstep` al revés | **Cerrado** por el creador |
| **CX-47** y **CX-50** · la herramienta de Android | **Corregidos. Abiertos hasta que los revise Codex.** No tocan el juego |
| **CL-10** · los escombros a través del polvo | Aplazado por el creador |
| **CL-11** · la linterna pegada a la pared | **Nuevo, sin tocar.** Baja (§3) |
| **CX-16** y **CX-48** | Suspendido; registrado |

## 2. La herramienta de Android, Codex R17 [VERIFICADO]

- **Los cuadros, por intervalo:** en cada muestra, los que cuenta la sonda de las manos tienen que ser los cronometrados. Se revisa antes del 95 %.
- **El calor:** todas las lecturas pasan por la misma parada, también la que se guarda en la muestra, y la app se cierra. Un paseo con un aviso de 3 o más no se compara.
- **Los puntos:** tienen que ser vueltas completas más lo recorrido de la que va, enteros y sin retroceder.
- **Los tiempos negativos** invalidan la apertura, `cargaMs` incluido.
- **La memoria:** si a una muestra le falta la app o la página, dice «medida a medias» y no compara ese total. Los cuadros por segundo siguen valiendo.

Los casos de R17 concluían con M35 y ya no concluyen. Las pruebas nuevas no necesitan teléfono, y la tanda guardada del emulador se juzga igual que antes. **No se usó el Realme.**

## 3. La web [VERIFICADO]

- **La versión de producción:** 174 archivos, 26,6 MB. Sin F8, sondas, manos, botella, escondite ni direcciones locales. El juego es el de M35: solo cambia la política de privacidad.
- **Las partidas:** 19 de 19 de la versión publicada siguen en la nueva, y 20 de 20 al revés, en cada punto de control de los cuatro pisos. Si hay que volver atrás, nadie pierde la suya.
- **Abierta como la abre un jugador, seis de seis sin errores del juego:** escritorio, escritorio con una partida de la versión publicada, dos celulares, vertical («Gira tu dispositivo») y tableta. Todo simulado en
  Chrome. Los botones táctiles caben en 640 × 360, «Continuar» funciona, y los Créditos abren licencias y privacidad.
- **Abre más rápido:** unos 10 s contra 28 a 29 s de la publicada, en este computador. A 10 Mbps, 13 contra 30.
- **Recargar doce veces y entrar a jugar no cierra la pestaña ni acumula memoria.**
- **La caché:** no hay service worker y el sitio pide revisar cada archivo. La actualización llega al recargar.
- **Vercel:** `main` publica sola. La vista previa de `b6d357b` compiló bien.
- **La fusión y la reversión** se ensayaron en un clon: sin conflictos, y al revertir vuelve exactamente lo publicado hoy.

**CL-11 · Baja · [PROPUESTA].** Con la linterna encendida y la cara contra una pared, el círculo de luz sale con los bordes partidos. **Ya pasa en la versión publicada.** Lo vi en las capturas de M36 y es el resto de algo que M29
corrigió para distancias normales. **[HIPÓTESIS]** El margen de las sombras (`normalBias`, en `Linterna.ts:42`) deja corto el dibujo de la luz a menos de medio metro. Tocarlo cambia cómo alumbra la linterna en todo
el juego: por eso no lo hice con el contenido congelado.

**Política de privacidad 1.2, por revisar.** Le faltaban dos cosas ciertas: el juego guarda en el dispositivo un registro técnico de las últimas cinco sesiones, y las frases sin grabar las lee la voz
del sistema. **La publica el creador a su nombre: va en un commit aparte para que la lea.**

## 4. Google Play

- **Propuesta:** 1.1.0, código 4, y declarar la app como juego en el manifiesto. **No se cambió nada.** Nota: el menú de la web dice hoy «0.1.0».
- **Requisitos:** API 36, sin código nativo, un solo permiso (Internet) y ninguno nuevo.
- **El tamaño:** No es para publicar: el definitivo lo genera y lo firma el creador. El de prueba, compilado en una copia aparte con la versión propuesta, pesa 24,7 MB.
- **Falta** lo que solo puede hacer el creador: confirmar el código y la llave de subida, firmar, y actualizar un teléfono que tenga la 1.0.2 y una partida.

Los pasos, los comandos y la validación física están en [LANZAMIENTO-1.1.0](../../lanzamiento/LANZAMIENTO-1.1.0.md); los textos, en [MATERIAL-1.1.0](../../lanzamiento/MATERIAL-1.1.0.md).

## 5. Batería completa [VERIFICADO]

Sobre una instantánea fija: la huella de `src`, `public`, `pruebas`, `herramientas` y `android` es la misma antes y después (`55a06f6bd4af6b0b`).

| Qué | Resultado |
|---|---|
| Tipos, del juego y de las pruebas | 0 errores y 0 errores |
| Unitarias, con el corredor propio (no es Vitest) | 905 de 905, en 59 archivos |
| Compilación de producción | Correcta |
| Recorridos en el juego real, 298 en 57,6 min | **294 pasan, 2 fallan y 2 se saltan** (las mediciones restringidas) |

**Los dos fallos son de las pruebas, no del juego:**

- **`robustezM20`, «una excepción suelta no congela el juego»:** el juego siguió dibujando. La prueba a veces se adelantaba: su error caía en el dibujo de preparación de la carga (`calentar`), que lo atrapa a
  propósito. Volvió a fallar 1 de 3 veces. **Ajusté la prueba** para que dañe un fotograma del bucle; pasa 6 de 6. Es el único cambio después de la batería, con la guía de la herramienta.
- **`porteriaM28`, «no deja geometrías atrás»:** contó 114, 109 y 114, con tope 113. No hay fuga: en seis visitas seguidas son siempre 114 y ninguna queda fuera de la escena. La segunda cuenta se tomó antes de que se
  dibujaran cinco objetos. Repetida sola, 3 de 3. **No la toqué.**

Las salidas están en [evidencias de M36](2026-12-30-claude-evidencias-M36.md).

## 6. Lo que decide el creador

1. **Aprobar la 1.1.0**, el código 4 y la línea del manifiesto.
2. **Leer la política de privacidad 1.2.**
3. **Jugar la vista previa** en un celular y dar el visto bueno para fusionar.
4. **Con qué Android** se valida el paquete. El Realme sigue suspendido.
5. Si CL-11 y la imagen al compartir el enlace van en esta versión o en la siguiente. **Recomiendo la siguiente.**

**Riesgos que quedan:** ningún teléfono real ha corrido esta versión, y Safari en iPhone no se ha probado.

## 7. Para Codex: revisión focalizada

- **`sondas.mjs`:** `juzgarArranque`, `juzgarApertura`, `juzgarRecorrido`, `juzgarPaseo`, `paradaTermica` y `vigilante`. En `medirAndroid.mjs`, que ninguna lectura de temperatura se escape de `vigilarTemperatura`: quedan
  directas las de antes de empezar, el final del descanso y las que solo se anotan.
- **[LANZAMIENTO-1.1.0](../../lanzamiento/LANZAMIENTO-1.1.0.md):** los comandos de §2, §3 y §4, y los requisitos de §5.
- **`public/privacidad.html`:** que diga lo que hace el código (`src/telemetria`, `src/voz`).
- **[MATERIAL-1.1.0](../../lanzamiento/MATERIAL-1.1.0.md):** que nada prometa lo que no está ni cuente el final.
