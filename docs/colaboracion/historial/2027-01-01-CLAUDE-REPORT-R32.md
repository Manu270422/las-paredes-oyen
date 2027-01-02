# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R32** · 2027-01-01 · Claude Code (Claude Opus 5.6) |
| Intervención | **M39** ([D-068](../DECISIONS.md#d-068)): manos, escondites y objetos que se lanzan, hacia la 1.2.0 |
| Git | `sprint-5`, HEAD `67fa40d`, igual que `origin/sprint-5`; `origin/main`, en `a3ec6e6`; stash `b230cdbc`. **Todo M39 está sin commit** |
| Codex leído | `CODEX-REPORT.md` **R19** (`b588b04e…`), sobre M37 |
| Anterior | [R31](2026-12-31-CLAUDE-REPORT-R31.md) (`1a9b863c…`, M38) |

**Las tres mecánicas se juegan de principio a fin y siguen fuera de la versión publicada,** que da el mismo resultado byte a byte. Falta que el creador las juegue y decida qué entra. Ningún teléfono las ha corrido.

## 1. Qué hay de nuevo

**Las manos** ([`src/jugador/manos/`](../../../src/jugador/manos/)). Dejaron de ser una casilla de F8: vienen puestas y se ocultan en Ajustes → Video. Caminan, corren, se agachan, llevan la linterna, la grabadora, puertas, cajones, llaves,
el auricular y lo que se recoge; al leer, la izquierda sostiene la hoja. Frente a una pared se recogen. En Baja usan el modelo liviano. Solo se ven: no hacen ruido ni frenan nada.

**Los escondites** ([`src/mundo/escondites/`](../../../src/mundo/escondites/)). Tres: debajo de la mesa del 402, debajo de la cama y dentro del ropero del 203 (Piso 2), con muebles que ya existían.

- Ella se acerca, camina alrededor y toca. Contener el aire la despista; respirar fuerte me delata.
- Descubierto, tengo el tiempo justo de salir y correr. Quedarse es morir.
- Entrar no corta una persecución. Si repito el sitio, aprende y a veces va a mirar.

**Botellas y latas** ([`src/mundo/sueltos/`](../../../src/mundo/sueltos/)). De cuatro a cinco por piso. Se lleva una y se lanza con la tecla de la grabadora, o se deja sin ruido agachado. Él va a donde sonó, no adonde estoy.
Tirársela a él no le hace nada y le dice dónde estoy.

## 2. Lo que cambia en archivos del juego publicado

Pocas líneas y todas detrás de `CON_NOVEDADES` ([`Novedades.ts`](../../../src/config/Novedades.ts)), que en la versión publicada vale `false`:

| Archivo | Qué |
|---|---|
| `EstadoInvestigando` | La ronda si estoy escondido, y a veces ir a mirar un escondite repetido |
| `EstadoCazando` | El aviso dura lo que cuesta salir del escondite |
| `Nivel`, `Juego` | Crear los objetos sueltos; la tecla del señuelo lanza si llevo algo |
| `Susto`, `Ajustes`, `PantallaAjustes`, los cuatro mapas | Morir de pie en el ropero; el ajuste de las manos; dónde está cada cosa |

## 3. Comprobado [VERIFICADO]

| Qué | Resultado |
|---|---|
| Versión publicada | **175 archivos idénticos** a la compilación limpia de `a3ec6e6` |
| Candidata (`--mode candidata`) | Lleva lo nuevo, sin F8 ni `__juego`; 1,8 MB más. Jugada en Chrome sin errores |
| Unitarias, con el corredor propio (no es Vitest) | 906 de 906 |
| Batería completa, 313 recorridos | 309 pasan, 2 fallan y 2 se saltan. **Las dos pasan solas,** y comparadas con el código publicado se comportan igual (evidencias §7) |
| Costo por cuadro, en el computador | +3 % a +4 % en las tres calidades |

El detalle, los defectos encontrados y las pruebas ajustadas están en las [evidencias de M39](2026-12-31-claude-evidencias-M39.md).

## 4. Lo que no está comprobado

- **Que dé miedo y sea justo.** Las pruebas dicen que las reglas se cumplen, no cómo se siente. Los tiempos y cuánto tapa cada escondite son una primera propuesta.
- **Android y teléfonos:** táctil solo emulado, sin medir. Las pruebas físicas siguen en pausa (D-067).
- **La dificultad de una partida completa** con todo puesto. Hay más formas de distraerlo y más sitios donde meterse.
- **La traducción al inglés** de los textos nuevos: escrita, sin revisar por él.

## 5. Estado de los hallazgos

| Hallazgo | Estado |
|---|---|
| **CX-42** · el escondite del 402, apagado de fábrica | Se mantiene. Ahora lo prende también el interruptor de lo nuevo |
| **CX-52** · el verificador acepta paquetes malos | **Abierto.** La lista de [`revisarPublicacion.mjs`](../../../herramientas/android/revisarPublicacion.mjs) reconoce la candidata por las manos, pero ya no el escondite por separado: su texto cambió. **Hay que agregar los escondites y los objetos** antes del siguiente paquete. No se tocó, por D-067 |
| **CL-12** · Node.js 20 · **CL-10** y **CL-11** | Aplazados |
| **CL-13** · `vigilanciaM29` falla 1 de cada 8 veces | **Nuevo, de la prueba.** Pasa igual en el código publicado. Sin tocar |
| **CX-16** y **CX-48** | Suspendido; registrado |
| Aclarar en la guía cuándo el 402 no deja esconderse (R19) | Hecho: [guía](../../pruebas/GUIA-PROTOTIPOS.md) §4 |

## 6. Lo que decide el creador

1. **Jugarlo** con la [guía](../../pruebas/GUIA-PROTOTIPOS.md) y decir qué entra en la 1.2.0: las tres, o por separado.
2. **Guardar M39** en `sprint-5`. Nada a `main`: cada envío despliega la web y firma otro paquete con código 4.
3. **[PROPUESTA]** Después de jugarlo: un escondite en el Piso 1 y otro en el Piso 3, fuera del dormitorio del 302, donde pasa la historia.

## 7. Para Codex: revisión focalizada

- **¿Puede algo de lo nuevo llegar a la versión publicada?** `Novedades.ts`, `main.ts` y la comparación de los 175 archivos.
- **¿Hay una forma de quedar a salvo en un escondite?** `Escondite.ts`, `Ronda.ts` y `EstadoCazando`: entrar a media caza, entrar y salir sin parar, esconderse al borde de un encuentro.
- **¿Las botellas permiten abusar de él?** La lata se puede lanzar sin límite de veces; el freno es que hay que recogerla donde él acaba de ir.
- **Las pruebas ajustadas** (evidencias §7): que ninguna haya quedado más débil.
