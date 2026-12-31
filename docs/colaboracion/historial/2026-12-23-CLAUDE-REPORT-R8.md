# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R8** · 2026-12-23 · Claude Code (Claude Opus 5.5) |
| Intervención | **M15** ([D-041](DECISIONS.md#d-041)): instantánea post-B1.2, B2 (Vite 8.3.8) y primer paso del sprint «Un apartamento amueblado de verdad» (sofá y televisor del 401) |
| Git | `sprint-5`, HEAD `83864b6`, índice vacío, stash `b230cdbc`: igual al empezar y al terminar. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R3, `00955e98…412c65a`, sin cambios |
| Anterior | [R7](historial/2026-12-23-CLAUDE-REPORT-R7.md) (`aca0049e…2807746`, M14) |
| Evidencias | [M15](historial/2026-12-23-claude-evidencias-M15.md) y [capturas del 401](historial/capturas-M15-401/) |

## 1. Cambios

| Archivo | Cambio |
|---|---|
| `package.json`, `package-lock.json` | B2: `"vite": "8.3.8"` exacta y sus transitivas (Rolldown 1.2.19, postcss 8.5.35…). Vitest sin tocar |
| `src/mundo/modelos/CatalogoModelos.ts` (nuevo) | Catálogo de modelos: carga bajo demanda con `GLTFLoader`, una copia compartida por clones, cuenta de usos y liberación de GPU al soltar el último; null si no carga |
| `src/mundo/Muebles.ts` | `Mueble.ponerModelo`/`quitarModelo`: el modelo se encaja (escala uniforme) en el hueco de las piezas provisionales, que quedan ocultas y siguen midiendo la colisión. La pieza de madera del televisor se llama `base` y se queda |
| `src/mundo/Televisor.ts` (nuevo) | El televisor encendido: pantalla curva sobre el vidrio, nieve en una `DataTexture` de 96 × 72, luz por el pool, estática y zumbido, E para apagarlo, vuelve solo cuando no se mira, siente a la criatura a < 5 m, respeta «Reducir destellos» |
| `src/mundo/Nivel.ts` | Pide los modelos al armarse, crea los televisores (`DefMueble.encendido`), suma su luz al pool y, al destruirse, quita y suelta los modelos antes de recorrer su grupo |
| `src/mundo/PoolLuces.ts` | Acepta cualquier `FuenteLuz` (lámparas y pantallas); la de una pantalla alcanza 4,5 m |
| `src/mundo/datos/TiposMapa.ts` | `DefMueble.modelo` y `DefMueble.encendido` |
| `src/pisos/piso4/mapa.ts` | Sofá del 401 sin sábana, `rot: 180` (antes miraba a la pared y la sábana lo escondía), `y` 8.4 → 8.65 (respaldo contra la pared), con `sofa_01`. Televisor nuevo contra la pared norte (9.9, 5.2) con `television_02` |
| `src/i18n/catalogo/interfaz.ts` | «Apagar el televisor» y «Se apaga. El vidrio sigue tibio.» en inglés |
| `public/modelos/muebles/` (nuevo) | `sofa_01.glb` y `television_02.glb` (504 784 B en total) |
| `herramientas/modelos/` (nuevo) | `exportarGLB.py` (conversión con Blender) y `LEEME.md` (procedencia, licencia CC0, hashes de los zips, receta) |
| `herramientas/medir401.mjs` (nuevo) | Medición repetible del 401: capturas, FPS, dibujos y triángulos en Baja y Media |
| `pruebas/recorridos/apartamento401.spec.ts` (nuevo) | 3 recorridos (ver §2) |
| Documentos | `02-ARQUITECTURA.md` (sección nueva), DECISIONS (M15, D-041), bitácora, `historial/` (R7 archivada, evidencias de M15, capturas) |

No toqué `Juego.ts` (700 líneas), `estructura.txt`, los respaldos históricos, Vitest, la red ni B3–B7. Los archivos
nuevos y editados con LF no tienen CR; `Muebles.ts` sigue con CRLF, como estaba (Git lo normaliza).

## 2. Resultados [VERIFICADO]

- **Instantánea post-B1.2** en `D:` y `C:`: 85 archivos; reconstrucción desde las dos copias (591 archivos; solo los 13
  CRLF difieren, en el fin de línea); los 4 respaldos anteriores intactos; inventario nuevo verificado en los dos discos.
- **B2 aceptado:** audit de 20 a 19 avisos (solo cayó el de vite; los 19 restantes ya estaban: Capacitor y Vitest 5.0.2),
  tipos 0/0, build 0, diagnóstico 0, `dev:lan`/`preview:lan` → 3, escuchas solo en 127.0.0.1, `ratonLibre` 1/1 y los 13
  recorridos pertinentes. Un fallo intermedio de `ritmoPiso4` lo causé yo (edité `Muebles.ts` mientras corría y Vite
  recargó la página); repetido sin tocar `src/`, dio 3/3.
- **Sprint:** `apartamento401.spec.ts` 3/3:
  - los dos modelos cargan, y la colisión con modelo y sin él es idéntica (diferencia < 1e-6 m);
  - caminando se entra al 401, el sofá y el televisor frenan al jugador, se llega a la puerta del baño y al dormitorio,
    y se sale al pasillo;
  - el televisor se enfoca y se apaga con E (con subtítulo); no vuelve mientras se lo mira, y vuelve al darse vuelta;
  - siente a la criatura cerca;
  - su brillo cambia a menos de 2,5 unidades por segundo, y con «Reducir destellos» varía menos de 0,12;
  - con los GLB bloqueados, quedan las piezas provisionales con su colisión y el televisor funciona.
- **Regresión:** 18/18 recorridos relacionados sobre el código final:
  - el Piso 4 con la medición;
  - la llave del 402, que pasa por el diario y la mesita del 401;
  - el encierro del 402;
  - el ritmo del Piso 4, con la radio y la cinta;
  - guardado y dificultad;
  - el modo creador y el ratón libre.

  Tipos 0/0. Build 0 (+8,8 kB de código).
- **Rendimiento** (GPU Intel UHD, 1280 × 720, sin límite de cuadros; la tabla completa está en las evidencias):
  - FPS: Media 113–121 antes y después en las tres vistas; Baja 358–404 antes y 359–389 después.
  - Por cuadro: de 4 a 6 dibujos más y de 3 000 a 7 300 triángulos más. En total, 7 texturas más y 1 o 2 programas más.
  - Recursos: **0,48 MB** (el tope era 6–8 MB).

## 3. Cómo verlo

1. `npm run dev`, abrir http://127.0.0.1:5173 y elegir «Nueva partida».
2. Ir por el pasillo hasta la puerta del 401 (la primera a la izquierda) y abrirla con E.
3. Al entrar se ve el televisor encendido al fondo, a la derecha del cuadro. El sofá queda a la espalda, contra la
   pared de la puerta.
4. E sobre la pantalla lo apaga. Al darse vuelta y esperar 45–110 s, vuelve a encenderse.

Atajo en desarrollo: en pausa, F8 → «Ir a…» → «Sala del 401». «Reducir destellos» está en Ajustes → Accesibilidad.

## 4. Riesgos y límites

- **Android sin probar en un equipo físico:** ni los 30 FPS ni la carga de los GLB están medidos. Las texturas son WebP,
  que Android WebView soporta. No se generó el build de Capacitor.
- **Primer cuadro del modelo:** sus materiales PBR compilan un programa nuevo al aparecer (1 o 2 programas más). En un
  equipo lento puede notarse un tirón al entrar al Piso 4. No se midió aparte. [HIPÓTESIS]
- **Diseño nuevo, para que lo valide el creador:**
  - El televisor siente a la criatura **también dentro de las paredes**, a 5 m como máximo (su guarida del Piso 4 está
    a 5,4 m, fuera de ese alcance). Es información nueva para el jugador. No cambia la IA ni la partida guardada.
  - El sofá del 401 quedó sin sábana. El 402 sigue todo cubierto.
- **La grabadora registra la estática del televisor como «Estática de radio»:** los dos usan el mismo sonido, `estatica`.
- **Ampliación no hecha:** no incorporé la cama gótica, la mesa, el reloj, la silla de ruedas ni la grabadora. Con el
  encaje uniforme, la cama tendría que caber en 1 m de ancho, y la mesa cambiaría la altura de su tablero (las pilas y
  la radio están a 0,76 m). Cada uno necesita su propio encaje, y no quise sumarlos sin criterio (§5).
- **CL-04 sigue abierto:** no se corrieron las pruebas unitarias.

## 5. Propuestas [PROPUESTA]

1. Que el creador pruebe el 401 y responda:
   - ¿se percibe la silueta en la nieve?
   - ¿le parece bien el sofá descubierto?
   - ¿debe el televisor sentirla dentro de las paredes?
2. Siguiente paso del sprint:
   - darle a cada modelo su propio encaje (alto fijo de tablero o de cama, o escala propia);
   - después, la mesa del 401 (`dining_table`) y la cama del dormitorio;
   - medir después de cada uno con `herramientas/medir401.mjs`.
3. Si el tirón se confirma, precompilar los materiales de los modelos al cargarlos (`compileAsync`).
4. Que Codex revise este cambio: el catálogo, la liberación de recursos, las colisiones y la prueba nueva.

## 6. Para Codex

Revisar sobre todo:

- la cuenta de usos de `CatalogoModelos`: pedir y soltar, y una carga que termina después de destruir el nivel;
- que `Nivel.destruir` no libere recursos compartidos;
- que `Mueble.ponerModelo` no cambie la colisión;
- que `apartamento401.spec.ts` no dependa del azar (la presencia de la criatura se fuerza durante 2 s).
