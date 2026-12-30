# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R12** · 2026-12-24 · Claude Code (Claude Opus 5.6) |
| Intervención | **M19** ([D-045](DECISIONS.md#d-045)): medición en un Android real, sábanas y luz del 401, estilo antiguo del 402, dos interacciones pequeñas |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: igual al empezar y al terminar. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R3, `00955e98…412c65a`, sin cambios |
| Anterior | [R11](historial/2026-12-23-CLAUDE-REPORT-R11.md) (`f5743089…5e82ad`, M18) |
| Evidencias | [M19](historial/2026-12-23-claude-evidencias-M19.md) y [28 capturas](historial/capturas-M19/) |

## 1. Lo principal

- **El Realme C55 cumple la meta en Baja:** 43,8 FPS de media durante 12 minutos, 32,5 en el peor medio minuto y ningún
  cierre. El modo automático elige Baja. **En Media no llega** (27,5 FPS).
- **Todos los recorridos ordinarios pasan sobre el código final:** 110 de 110, al primer intento.
- **Quedan dos problemas en el celular:** carga lenta (17–43 s) y una apertura que no terminó, sin causa conocida.

## 2. Hallazgos

| Hallazgo | Estado |
|---|---|
| CX-09 a CX-14 | Corregidos por Claude, **pendientes de revisión de Codex**. Sus pruebas pasan |
| CL-04 | Abierto. No corrí Vitest ni B8 |

M18 sigue «pendiente de validación integral e independiente» (D-045). La batería de M19 cubre su código tal como quedó
integrado; la revisión independiente falta.

## 3. Mejoras implementadas

- **Sábanas:** la tela cae sobre la forma del mueble, con pliegues, polvo, manchas y ruedo sucio. La colisión no cambió.
- **Luz del 401:** el dormitorio y el baño se leen mejor sin linterna (`claridad` 8 → 17 y 10 → 18), sin subir la luz
  global. El paso entre cuartos ya no tiene el bajón que hacía en la puerta.
- **402 con identidad propia:** papel y pintura fríos, marcos sin foto, el cuarto de la niña (dibujos, cobija, carrito,
  conteo en la pared), un pasador por fuera y el televisor de los vecinos, apagado, tras el muro. Cerraduras, pistas,
  encierro, medición acústica y manifestaciones siguen igual; sus recorridos pasan.
- **Dos interacciones:** probar los interruptores muertos y voltear la foto familiar, que vuelve a su sitio cuando no se
  la mira. No hacen ruido para la criatura ni se guardan.
- **`CuartosConectados`:** un mueble movido menos de un metro podía quedar mal clasificado; corregido. El descarte solo
  quita el dibujo.
- **Herramienta para Android** (`herramientas/android/`): compila una copia de prueba aparte y la mide por el cable.

Todo es código propio: sin modelos, texturas externas ni dependencias nuevas. Diseño en
[`02-ARQUITECTURA.md`](../02-ARQUITECTURA.md), sección de M19.

## 4. Resultados [VERIFICADO]

**Celular** (ya caliente al empezar, cargando y con aviso térmico «severo»):

| | FPS medio | Peor medio minuto | p95 | Cuadros > 50 ms |
|---|---|---|---|---|
| Baja, 12,4 min (401 y pasillo ¹) | 43,8 | 32,5 | 33,4 ms | 1,2 % |
| Baja, 3,3 min (402, código final) | 43,4 | 39,1 | | |
| Automática, 4,5 min | 44,5 | 40,9 | | |
| Media, 2 min | **27,5** | 25,8 | 83,2 ms | **12,8 %** |

¹ Con una compilación anterior al 402 nuevo.

- Sin degradación progresiva: 42,9 FPS al final. Batería de 38,5 a 41,2 °C. Memoria estable, 705–750 MB.
- El precio es la nitidez: la resolución dinámica baja hasta la mitad (≈ 520 × 234).
- Cambio de piso: 2,3–2,8 s, con un cuadro congelado de 0,5 a 1,1 s.
- Toque, linterna, puerta, audio en marcha y minimizar y volver: funcionan, en dos corridas.

**PC:** Media, 76–135 FPS en la segunda corrida (95–141 en M18); Baja, 199–405. Las dos corridas difieren hasta un
40 % entre sí, y «entrada» quedó un 26 % por debajo de M18 en ambas (103 → 76). En la comparación directa, lo nuevo cuesta como mucho 0,9 ms por cuadro. Texturas iguales y 10
geometrías más. El primer vistazo a la sala queda como en M18 (18–25 ms en Media) en dos de tres corridas; la primera
dio 50 ms y no se repitió.

**Pruebas:** tipos 0/0; build 0; 110 recorridos en verde, 0 fallas, 1 omitido (`medirCerraduras`, que se salta solo).
Antes, `ampliacion401` falló en tres corridas: dos causas eran de la prueba y una era un error real de la foto. Está
todo en las evidencias.

## 5. Riesgos y pendientes

- **Carga en el celular: 17–43 s.** Una apertura no terminó en 3 minutos y no pude repetirlo en unas 10 más. Hay que
  resolverlo antes de publicar.
- **El cambio de eco entre cuartos bloquea el hilo principal** (3–13 ms en el PC, una vez 50). Es anterior a M19.
  **[HIPÓTESIS]** En el celular pesa más y explica parte de los tirones. Lo encontré después de la batería y no lo
  toqué, para no invalidarla.
- **Antes de publicar la próxima versión hay que correr `npm run android`:** a la carpeta `android/` versionada le faltan los plugins de
  voz y de pantalla de inicio.
- **No demostrado:** cómo suena y se siente en el celular, el teléfono frío, una partida real de 10–15 min con la
  criatura y otros teléfonos.
- **El 402 sin linterna es muy oscuro**, más que el 401. Es intencional, pero es un ajuste a ojo.
- **Alcance mayor que el 401 y el 402:** las sábanas, la silla y la mesita cambian en todos los pisos. Los recorridos
  pasan, pero no hice capturas de los demás.

## 6. Propuesta de M20 [PROPUESTA]

1. **Celular primero:** bajar la carga y buscar la apertura que se colgó; quitar el tirón del eco; repartir el cuadro
   largo del cambio de piso.
2. **Un acertijo acústico en el 402:** seguir de dónde viene el televisor de los vecinos usando el oído y la grabadora.
3. **Un escondite** con riesgo: debajo de una sábana, donde la respiración cuenta.
4. **Un evento paranormal poco frecuente:** la figura cubierta cambia de sitio cuando nadie la mira.
5. **Interacciones con consecuencia:** cajones y muebles que se mueven y hacen ruido para ella.

Los puntos 3 y 5 tocan reglas de la criatura: necesitan la decisión del creador antes de empezar.

## 7. Para Codex

- `CuartosConectados`: la firma de los movibles (décimas de metro y giro) y el momento en que se recalcula.
- `ClaridadCuartos`: el valor que se mantiene en el vano cuando la puerta une dos cuartos con claridad distinta.
- `ObjetosCuriosos`: el criterio de «no la está mirando» y el foco a menos de 1,45 m junto a puertas y pistas.
- `RumorVecinos`: que calle al grabar y no vuelva después de medir el 402, también al cargar una partida.
- `main.ts`: `window.__juego` existe solo en el modo `medicion`; comprobarlo en la compilación de producción.
