# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R9** · 2026-12-23 · Claude Code (Claude Opus 5.5) |
| Intervención | **M16** ([D-042](DECISIONS.md#d-042)): el 401 completo (cama gótica, mesa, reloj de pie, silla de ruedas, grabadora y una ratonera), el reloj como dinámica, el televisor ambiguo, la estática del televisor y el tirón del primer vistazo |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: igual al empezar y al terminar. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R3, `00955e98…412c65a`, sin cambios |
| Anterior | [R8](historial/2026-12-23-CLAUDE-REPORT-R8.md) (`d5d69bee…888f9d7d`, M15) |
| Evidencias | [M16](historial/2026-12-23-claude-evidencias-M16.md) y [16 capturas, antes y después](historial/capturas-M16-401/) |

## 1. Cambios

| Archivo | Cambio |
|---|---|
| `public/modelos/muebles/` | 6 GLB nuevos: cama, mesa, reloj, silla de ruedas, grabadora y ratonera. El 401 completo pesa **3,15 MiB** (tope: 6–8 MB) |
| `src/mundo/Muebles.ts`, `datos/TiposMapa.ts` | Tipos `camaGotica`, `mesaComedor`, `reloj`, `sillaRuedas`, `grabadora`, `ratonera`, con piezas provisionales de la medida exacta del modelo: **escala 1, sin deformar**. `DefMueble.altura`. La colisión se mide **solo con las piezas** (corrige un defecto mío de M15: con un giro que no es recto, el modelo cambiaba la caja) |
| `src/mundo/Reloj.ts` (nuevo) | El reloj de pie (detalle en §2) |
| `src/mundo/Televisor.ts` | Presencia ambigua (autorizada en M16): recepción variable con cortes, más reacción cuando ella se mueve, ruidos del muro que a veces la alteran (también los del director) y una alteración rara sin nadie cerca. Suena con `estatica_tv` |
| `src/audio/…`, `jugador/CapturaGrabadora.ts`, `i18n` | Sonidos `estatica_tv`, `tictac` y `campanada`. La grabadora dice «Estática de televisor» (distinta de la de radio) y «Una campanada de reloj». Textos en inglés |
| `src/mundo/Nivel.ts`, `render/Renderizador.ts`, `render/PostProceso.ts`, `nucleo/Juego.ts` | **Fin del tirón:** el modelo que llega sube sus texturas y compila sus programas **para el destino real** (con posproceso, la textura intermedia) antes de ponerse. `Juego.precompilar` usa lo mismo: 2 líneas cambiadas, sigue en **700** |
| `src/pisos/piso4/mapa.ts` | La nueva distribución del 401, con historia (§3). Mesita, diario y llave corridos juntos; las pilas y la radio, sobre el mantel (0,81 m) |
| `herramientas/` | `exportarGLB.py`: quita las mallas del rig (`wdg_*`), conserva lugar y nombre, quita imágenes repetidas. `medir401.mjs` (vistas reloj, mesa y cuarto con linterna), `medirTiron401.mjs` (nuevo), `modelos/LEEME.md` (hashes, autores por enlace, medidas) |
| `pruebas/recorridos/apartamento401.spec.ts` | 4 recorridos (§2) |

No toqué `estructura.txt`, los respaldos, Vitest, la red, B3–B7 ni el informe de Codex. Los archivos que estaban
con CRLF siguen igual; los nuevos van con LF.

## 2. Resultados [VERIFICADO]

- **Tipos:** `typecheck` y `typecheck:tests`, 0 errores. **Build:** 0 errores, 274 módulos, `index` 1 228 kB.
- **`apartamento401.spec.ts`: 4/4 dos veces seguidas**, sobre el código final:
  1. Cargan los ocho modelos; los seis nuevos, a escala 1. La colisión es idéntica con modelo y sin él (< 1e-6 m).
     Se entra, se choca contra el sofá y contra el televisor, se llega al baño y al dormitorio, y se sale.
  2. El televisor: E lo apaga y vuelve solo cuando no se lo mira. La siente cuando ella se mueve cerca; con la
     recepción cortada se calma aunque ella siga al lado; sin nadie cerca, a veces se altera. No destella.
  3. Las pilas se recogen y la radio (encendida) se enfoca y se apaga, sobre la mesa nueva. El reloj: E lo mira; el
     péndulo va y viene, el minutero avanza y suena el tic-tac. Detenido, queda quieto y calla, no vuelve mientras se
     lo mira, y al darse vuelta vuelve a andar.
  4. Con los GLB bloqueados, se ven las piezas provisionales, con su colisión, y el televisor y el reloj andan.
- **Recorridos relacionados: 21/21**, sobre el código anterior al arreglo del tirón: diario y llave del 402, medición
  del 401 (Piso 4 y su guion), la radio y la cinta (ritmo), el encierro del 402, guardado, dificultad, creador y ratón
  libre. Sobre el código final, **24 de 25**: los 21 relacionados pasaron también. El único fallo fue de la prueba
  nueva del reloj: se había detenido solo,
  antes de que la prueba llegara (una parada al azar, que es el comportamiento buscado). Ahora la prueba parte de un
  reloj andando, y con eso pasó 4/4 dos veces.
- **Rendimiento:** Intel UHD, 1280 × 720, sin límite de cuadros; la dispersión entre corridas es de ±10 %.
  - FPS: en Media, 96–117 antes y 111–136 después; en Baja, 316–385 antes y 339–434 después.
  - Por cuadro hay más triángulos (en Media, la vista oeste pasa de 22 000 a 72 000); los dibujos por cuadro casi no
    cambian.
- **Tirón del primer vistazo:**
  - Encontré la causa. En Media la escena se dibuja en la textura del posproceso, que usa otro programa que la
    pantalla, y se compilaba el de la pantalla, que no servía. El programa de verdad se compilaba al primer vistazo:
    **155–184 ms**.
  - Ahora, en dos corridas, el peor cuadro del primer vistazo es de 18 a 27 ms en Media (sin modelos, de 19 a 26 ms).
  - En Media los programas en memoria bajaron de 42 a 24, también en los otros pisos.
  - En Baja hubo una muestra suelta de 42,5 ms.

## 3. Qué se ve en el 401

- **Sala:**
  - El reloj de pie contra la pared oeste. Marca las once menos algo.
  - La mesa de comedor a lo largo, con su mantel de cuadros caído hacia la entrada. Encima, la radio, las pilas y la
    grabadora de casete de Rosalba («Si hablo, al rato lo repite»).
- **Dormitorio:**
  - La cama gótica con la cabecera contra la pared norte.
  - La mesita a su lado, con el diario y la llave.
  - Una silla de ruedas vacía de cara a la pared.
  - Una ratonera armada contra la pared, con el queso viejo: «Ella también creyó que eran ratas».
- **Cómo verlo:** `npm run dev`, «Nueva partida» y el pasillo hasta la primera puerta a la izquierda. En desarrollo
  también se llega con F8 → «Ir a…» → «Sala del 401».
- **El reloj:**
  - Hace tic-tac cerca y da una campanada sorda en punto.
  - A veces se detiene: el péndulo queda quieto, ladeado, y el silencio se nota. Pasa más seguido con ella cerca.
  - Vuelve a andar cuando no se lo mira, a veces marcando las once, como en el diario.

## 4. Riesgos y límites

- **El péndulo del modelo no se ve:** el tronco es de madera maciza y el único vidrio es el de la esfera. No deformé
  el modelo. Le agregué una **ventanita redonda en la puerta**, la «lenteja» de los relojes de pie de verdad, con un
  disco de bronce que oscila tras un vidrio. Es una solución, no el modelo original: que el creador decida si le
  convence.
- **Android sin probar en un equipo físico:** no medí los 30 FPS ni la memoria. Los 6 modelos nuevos suman 20 texturas
  de 1024 (unos 100 MB en la GPU sin comprimir) y hasta 74 000 triángulos por cuadro. En un teléfono de gama baja puede
  pesar. [HIPÓTESIS]
- **La silla de ruedas:** el diario dice que Rosalba caminaba («por el centro de la casa»). La dejé vacía y arrinconada,
  sin contradecirlo. Es una lectura mía.
- **Realismo pendiente:** no hice el trabajo de paredes, pisos, humedad, desgaste ni luces. Esta vez fueron los
  muebles, su disposición con historia y el sonido.
- **Autores de los 6 modelos:** no vienen en el `.blend` y no los escribí de memoria; están en la página enlazada de
  cada uno.
- **CL-04 sigue abierto:** no se corrieron las pruebas unitarias. No corrí Vitest ni B8, por orden de M16.

## 5. Propuestas [PROPUESTA]

1. Que el creador lo juegue y decida:
   - si convence la ventanita del péndulo;
   - si el televisor ahora es lo bastante ambiguo;
   - si la silla de ruedas encaja con Rosalba.
2. **Siguiente paso de realismo:** paredes y piso con humedad y desgaste en el 401, y luz y sombras. Se puede medir
   con las mismas herramientas.
3. Probar el 401 en un Android real con el build de Capacitor. Si pesa, usar texturas de 512 en Baja.
4. Que Codex revise:
   - el arreglo del destino de compilación, que toca todos los pisos;
   - la cola de modelos;
   - `Reloj.ts`;
   - la colisión medida sin el modelo.

## 6. Para Codex

- `Renderizador.compilar`: cambia el destino solo mientras dura la parte síncrona de `compileAsync`, y lo devuelve.
- `Nivel.prepararModelo` prepara uno por fotograma, y no pone nada si el nivel ya se destruyó.
- `Mueble.recalcularCaja` mide los hijos menos el modelo.
- En `apartamento401.spec.ts`, el azar del televisor y del reloj se fija desde la prueba (recepción, temporizadores,
  `hastaParar`).
