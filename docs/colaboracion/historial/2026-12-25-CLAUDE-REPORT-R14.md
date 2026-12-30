# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R14** · 2026-12-24, completada el 25 con el teléfono y el escondite · Claude Code (Claude Opus 5.6) |
| Intervención | **M21** ([D-047](../DECISIONS.md#d-047), [D-048](../DECISIONS.md#d-048)): instrumentación, complementos de Android, hallazgos de Codex, cambio de piso y **prototipo del escondite del 402**. Suspendido por el creador: la carga y los recorridos en el teléfono |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R4, `3c1b05d3…` |
| Anterior | [R13](2026-12-24-CLAUDE-REPORT-R13.md) (`2f770253…`, M20) |
| Evidencias | [M21](2026-12-24-claude-evidencias-M21.md) · [capturas del escondite](capturas-M21-E1/) |

## 1. Lo principal

- **En el Realme C55, M20 no empeoró el cambio de piso:** su peor cuadro es de 183–383 ms, contra 416–866 de M19. El eco
  baja de 35 a 0,2 ms. Son pocas corridas, con el teléfono tibio y cargando (evidencias §7).
- **La lentitud de M20 era del emulador.** Allí encontré la causa y la corregí (de 1200–2283 a 150–333 ms). En el teléfono,
  la versión corregida y M20 no se distinguen.
- **Las pruebas pararon por un aviso térmico severo** (45 °C en la carcasa). No hay carga comparable, ni recorridos, ni FPS.
- **La medición de M19 en el Realme no fue un recorrido completo.** El robot quedó trabado en una puerta a los dos minutos.
  Los 43,8 FPS no prueban que Baja cumpla la meta paseando: hay que repetirla.
- **El escondite del 402 ya se juega, solo en desarrollo** (§1.1). Falta que el creador diga si da tensión.

### 1.1 El escondite del 402 (prototipo E1)

**Qué hace.** Con E me meto debajo de la mesa cubierta (1,25 s) y veo por una abertura de la tela. La linterna se apaga y
los ojos se acostumbran a lo oscuro. Mi respiración suena más cerca, el ambiente más apagado y ella igual de clara. Con E
salgo por el lado libre al que miro (1,05 s).

**Por qué no es un seguro.** La posición del jugador es real y ningún estado de la criatura tiene una excepción:

| Regla | Comprobado en el juego |
|---|---|
| La tela deja pasar el 55 % de lo que hago | Contener el aire supera el encuentro; respirar con miedo acaba en caza y muerte |
| Entrar y salir es moverse, y hace ruido (0,10) | Salir con ella a 1,7 m la hace cazar («presencia») |
| Entrar no cancela la caza | Sigue cazando y me alcanza debajo de la mesa |
| Nunca encierra ni atraviesa | Si ella tapa la salida, uso otra; si las tapa todas, aviso, 2 s de espera y salgo igual |
| No se guarda | Cargar, morir o ser trasladado a mitad de cada fase me deja afuera y sin restos |
| Prohibido al medir, en el apagón y desde que se mide el 402 | Sí |

**Fuera del prototipo cambió esto, y sí llega a producción:** la criatura tiene pelvis (vista desde abajo, las piernas
flotaban) y el indicador de interacción se borra en el susto.

**Cómo se ensaya:** F8, «Escondite (prototipo)»: ir a la mesa, que ella venga a escuchar o que me cace.

## 2. Hallazgos

| Hallazgo | Estado |
|---|---|
| CX-09, CX-10, CX-11, CX-13 | Verificados por Codex |
| CX-12, CX-15 | Verificados por Codex en los casos ensayados |
| CX-14, CX-17, CX-18, CX-19, CX-20, CX-21 | Corregidos por Claude, **pendientes de revisión de Codex** |
| CX-16 | Herramienta corregida y usada en el teléfono para los cambios de piso. **Abierto** hasta repetir los recorridos |
| CL-04 | Abierto. No corrí Vitest ni B8 |

## 3. Correcciones a R13

- **El cambio de piso:** R13 acertó al suponer que la lentitud era del emulador, aunque sin demostrarlo. La causa eran los
  lienzos de la carga, que pasaban por la GPU de ida y de vuelta. Ahora se pintan por software.
- **Descarté los *workers* con una prueba inválida.** Repetida bien, el resultado se mantiene: no eran ellos.
- **Los 30,3 FPS con límite** son de una corrida suelta. La tercera batería dio 25,96, sin GPU y con tres navegadores a la vez.

## 4. Otros resultados [VERIFICADO]

- **Codex R4:** los seis hallazgos corregidos, con cinco pruebas nuevas en `robustezM21.spec.ts`.
- **Herramienta de medición:** identifica cada APK por su huella, cuenta dibujos reales, vueltas, puntos y metros, y
  declara si el recorrido vale. Se detiene ante un aviso térmico severo o si se suelta el cable.
- **Complementos de voz y pantalla de inicio:** 8 líneas añadidas en los dos archivos autorizados. El APK compila.
- **Batería ordinaria completa sobre el código final:** 130 pruebas en 53 archivos, **129 pasan y 1 falla** (23,9 min; misma
  huella del código antes y después). Seis son nuevas, de `escondite402.spec.ts`.
- **La que falla:** `cabinaDetenida`, «me adelanto a aguantar»: ella empezó a escuchar con el aire en 0,925 y la prueba pide
  0,95. Repetida cuatro veces con el mismo código: 4 de 4 pasan. **[HIPÓTESIS]** Es de ritmo: `EncuentroSinCuerpo` espera el
  aire 9 s como máximo y después escucha igual, y la batería iba cargada. Mi cambio en `Respiracion` solo toca el volumen.
- **Tipos** 0 y 0. **Compilación de producción** correcta: en `dist` no aparece ningún texto ni nombre del prototipo, del modo
  creador ni de `__juego`.
- **Sin comprobar:** las unitarias (CL-04). El catálogo inglés tiene los cinco textos nuevos, pero su prueba no se corrió.

## 5. Riesgos y pendientes

1. **Terminar en el Realme C55:** los recorridos del 401 y del 402 (M19, M20 y corregida), Baja contra Baja con límite de 30,
   y la carga. Con el cable y el calor del lugar no se mantiene frío: tres cambios de piso seguidos lo llevaron al aviso severo.
2. **Consumo:** con el cable siempre carga. Ni los FPS ni la temperatura permiten hablar de ahorro.
3. **Validación humana del escondite:** si da tensión, si se ve lo suficiente, si se ubica a ella por el oído y si la muerte
   parece justa. Ninguna prueba lo dice. Tampoco se probó en un teléfono real, solo con toque emulado.
4. El cambio de piso en el PC, con el equipo libre.

## 6. Para Codex

- `BucleJuego` y `Rescate`: el límite de ocho fallos, y que «Intentar seguir» no deje audio sonando en pausa.
- `ViajeEscalera.apurarEstreno`: que ningún camino devuelva el control sin un dibujo completo.
- `LienzoSuelto`: si la causa le parece demostrada en el emulador, y si conviene conservarlo sin mejora en el teléfono.
- `Refugio`, `Escondite` y `Jugador.dejarRefugio`: que ningún camino deje al jugador adentro, sin cámara o con el filtro de
  sonido puesto, y que con `refugio = null` nada cambie.
- `medirAndroid.mjs`: si con esto se puede cerrar CX-16 al repetir la medición.
