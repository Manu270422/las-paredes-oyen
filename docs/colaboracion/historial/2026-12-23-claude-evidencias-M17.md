# Evidencias de M17 — realismo ambiental del apartamento 401 (Claude Code, 2026-12-23)

Respaldo de [`CLAUDE-REPORT.md`](../CLAUDE-REPORT.md) R10 ([D-043](../DECISIONS.md#d-043)). Equipo: el portátil del
creador (Intel UHD, ANGLE D3D11), Chrome sin pantalla a 1280 × 720 y sin límite de cuadros. Sin commit, push, merge,
stash, reset ni cambio de rama: `sprint-5`, HEAD `83864b6`, stash `b230cdbc`, iguales al empezar y al terminar.

## 1. Recursos: texturas derivadas

**Origen:** los zips de la carpeta `Poly Haven/` que se usaron son en realidad de **ambientCG** (CC0 1.0, sin
atribución obligatoria, uso comercial permitido; licencia: https://docs.ambientcg.com/license/). Se usaron Tiles110,
PaintedPlaster013, PaintedPlaster007 y Tiles133D. Los originales siguen intactos y fuera del repositorio. La
procedencia, los hashes de los zips y el proceso están en [`herramientas/texturas/LEEME.md`](../../../herramientas/texturas/LEEME.md).

**Derivados** (`public/texturas/apartamento/`, 22 WebP, **884 414 bytes**). Se generan con
`herramientas/texturas/derivarTexturas.py` (Blender en segundo plano, numpy), con una semilla fija por parte: dos
corridas dan los mismos bytes (comprobado: 17 de 22 archivos idénticos tras volver a generarlos; cambió solo el
baño, por su semilla nueva, y después la normal de la baldosa, por el realce).

| Archivo | Bytes | SHA-256 (16) |
|---|---|---|
| `baldosa_color_1024.webp` | 299 936 | `1efbe4979932fcb9` |
| `baldosa_color_512.webp` | 82 762 | `83e71ae2d07876d2` |
| `baldosa_normal_256.webp` | 1 952 | `082dfa8629a29025` |
| `baldosa_normal_512.webp` | 8 222 | `41322769859ddd6b` |
| `baldosa_rugosidad_256.webp` | 8 076 | `996ad252601b6425` |
| `bano_color_1024.webp` | 78 482 | `5c9f8f79fa207c76` |
| `bano_color_512.webp` | 28 316 | `191f4f9501bd5666` |
| `bano_normal_256.webp` | 9 262 | `bf88d1a1033a8c84` |
| `bano_normal_512.webp` | 37 144 | `c837c84fb15d917d` |
| `bano_rugosidad_256.webp` | 15 646 | `2c99ba0d8f183658` |
| `papel_color_1024.webp` | 55 174 | `8759bca5abb7785d` |
| `papel_color_512.webp` | 16 302 | `e0d3067399f02308` |
| `papel_normal_256.webp` | 7 116 | `b3317506cdf8bc61` |
| `papel_normal_512.webp` | 40 430 | `c55f42dad2b2be8b` |
| `papel_rugosidad_256.webp` | 246 | `86ab623fc20ce6e6` |
| `suciedad_1024.webp` | 32 250 | `564d040e2b69b514` |
| `suciedad_512.webp` | 11 298 | `22089dbeaa3f9ff9` |
| `techo_color_1024.webp` | 80 932 | `b5d0abc50bbbb657` |
| `techo_color_512.webp` | 19 610 | `239e4ae399f65fc5` |
| `techo_normal_256.webp` | 4 904 | `4330c78eeb4ebc19` |
| `techo_normal_512.webp` | 34 122 | `5e5e3292bef147ef` |
| `techo_rugosidad_256.webp` | 12 232 | `8c9b5eb13ab24fd0` |

Memoria de GPU estimada (RGBA con mipmaps): Baja ≈ 9,2 MB; Media y Ultra ≈ 32,5 MB. Descarga: 0,3 MB en Baja y 0,8 MB
en Media.

## 2. Rendimiento: antes (M16) y después (M17)

`herramientas/medir401.mjs`, mismas 11 vistas y posiciones. «Antes»: la mañana del 2026-12-23, sobre el estado de
M16. «Final»: el código final de M17. Sin límite de cuadros, la dispersión entre corridas es de ±10 % o más. En una
prueba A/B en una misma sesión, apagar el sombreador de variación, el desgaste y las texturas reales **no movió** los
FPS más allá del ruido (80–118 en Media). Aun así, la comparación de abajo muestra un costo en algunas vistas y no lo
descarto.

| Media | FPS antes → final | ms medio | Dibujos | Triángulos |
|---|---|---|---|---|
| entrada | 103,4 → 96,3 | 9,68 → 10,38 | 178 → 191 | 42 908 → 44 170 |
| sofá | 109,8 → 95,2 | 9,11 → 10,50 | 232 → 242 | 32 808 → 33 960 |
| tele | 116,8 → 109,7 | 8,56 → 9,12 | 80 → 88 | 54 365 → 55 417 |
| oeste | 116,0 → 91,8 | 8,62 → 10,89 | 170 → 179 | 72 495 → 73 661 |
| dormitorio | 107,5 → 123,1 | 9,30 → 8,13 | 39 → 47 | 53 932 → 55 050 |
| reloj | 131,8 → 95,4 | 7,59 → 10,48 | 65 → 73 | 28 855 → 29 973 |
| mesa | 104,9 → 104,2 | 9,53 → 9,60 | 86 → 94 | 74 482 → 75 598 |
| cuarto | 120,4 → 112,0 | 8,30 → 8,93 | 36 → 44 | 53 896 → 55 014 |
| techo | 121,9 → 104,5 | 8,21 → 9,57 | 97 → 106 | 82 993 → 84 141 |
| puerta | 99,6 → 81,2 | 10,04 → 12,32 | 144 → 152 | 35 166 → 36 284 |
| baño | 154,1 → 155,5 | 6,49 → 6,43 | 32 → 38 | 5 998 → 6 984 |

- **Baja:** de 235,7 a 438,2 FPS en todas las vistas (antes, de 315 a 466). El peor ms medio es de 4,24 (puerta).
- **Texturas en la GPU:** en Media pasan de 80–82 a 94–96, y en Baja de 74–76 a 88–90.
- **Programas:** en Media pasan de 24 a 27, y en Baja de 20 a 23.
- **Errores de consola:** ninguno.
- **Tareas largas:** los contadores no sirven como métrica de tirones. Un perfil mostró que son llamadas de WebGL
  frenadas por la GPU en el modo sin límite (`uniformMatrix4fv` 4,9 s y `bindTexture` 1,9 s en 10 s), no JS del juego.
  Por la misma razón, la herramienta se colgó dos veces al capturar la vista «baño» en Baja, y no volvió a pasar en
  las cuatro corridas siguientes.

**Tirón del primer vistazo** (`herramientas/medirTiron401.mjs`, código final). Cada valor es el peor cuadro del
primer vistazo / el de la repetición:

| Calidad | sala | sofá | oeste | dormitorio |
|---|---|---|---|---|
| Baja, con modelos y texturas | 32,2 / 24,2 | 18,2 / 23,2 | 21,2 / 19,4 | 22,6 / 20,8 |
| Baja, sin | 20,6 / 24,4 | 18,0 / 18,4 | 21,7 / 21,0 | 22,8 / 23,8 |
| Media, con | 37,2 / 22,0 | 19,5 / 18,1 | 21,8 / 18,3 | 21,2 / 20,0 |
| Media, sin | 25,1 / 19,4 | 18,3 / 18,0 | 20,1 / 18,0 | 22,6 / 25,0 |

Con modelos y texturas, el primer vistazo a la sala sube a 32–37 ms en un solo cuadro (en M16, la sala en Media daba
26,5 ms). El resto queda igual que en M16.

**Liberación al cambiar de piso:**
- `realismo401`: cuatro mediciones en tres viajes de ida y vuelta dan **287 geometrías y 100 texturas** las cuatro
  veces. Las imágenes de los modelos y de las fotos se cierran una vez al salir; ninguna se cierra en uso.
- `cambioPiso`: 287 y 100 antes, tras un viaje y tras dos.

## 3. Defectos encontrados al validar (corregidos)

1. **Texturas huérfanas de 0 × 0** (defecto mío de M17). Al cambiar de piso, `cambioPiso` daba 2 texturas de más.
   - **Causa:** el material de profundidad de las sombras de three 0.186 es compartido y conserva en su uniforme
     `map` el último mapa que dibujó; cambiar `map` no cambia el programa. Al primer pase de sombras del piso nuevo,
     three volvía a subir la foto ya soltada desde su ImageBitmap cerrado. La traza (`createTexture`/`texStorage2D`,
     con la pila del cierre) la señaló en `liberarConjunto` → `AcabadosAntiguos.destruir`.
   - **Arreglo:** `olvidarTextura()` (`TexturasFoto.ts`), usado también por `CatalogoModelos`. Tras `dispose()` pone
     la versión en 0, y three liga su textura vacía en lugar de subirla.
   - **Resultado:** 100 → 100 → 100, sin subidas de 0 × 0.
2. **Geometrías de las piezas provisionales** (venía de M16). Si las piezas se veían mientras llegaba el modelo,
   quedaban ocultas pero ocupando la GPU: 307 al empezar y 298 tras un viaje.
   - **Arreglo:** `Mueble.ponerModelo` libera sus búferes. La geometría sigue en memoria para la colisión, y three la
     vuelve a subir sola si las piezas reaparecen.
   - **Resultado:** 287 estable.
3. **La prueba del reloj** (defecto mío de M16, en la prueba). Si el reloj ya había vuelto solo «marcando las once»,
   el texto al mirarlo era otro. La prueba ya fijaba el azar del reloj; ahora también borra ese salto.
4. **`cambioPiso`** medía la memoria 0,3 s después de llegar, con las texturas reales todavía subiendo (una por
   fotograma). Ahora espera a que no quede nada pendiente. Sigue exigiendo igualdad exacta.
5. **La normal de la baldosa** quedaba casi plana al reducir 4K a 512 (las juntas tienen unos 11 px a 4K). Ahora se
   realza ×3 en la de 512 y ×4 en la de 256.

## 4. Pruebas

| Prueba | Resultado |
|---|---|
| `npm run typecheck`, `npm run typecheck:tests` | 0 errores |
| `npm run build` | 0 errores; 278 módulos; `index` 1 243,53 kB; `dist/texturas/apartamento` con 22 archivos |
| 12 archivos relacionados (`realismo401`, `apartamento401`, `cambioPiso`, `llave`, `llaveEscalera`, `piso4`, `encierro402`, `ritmoPiso4`, `guardado`, `dificultadGuardado`, `ratonLibre`, `creador`, `guion`) | **32/32** sobre el código final, antes de copiar la normal nueva de la baldosa |
| `realismo401` (tras copiar la normal nueva) | 5/5 |
| Vitest, B8 | No corridos («No repitas Vitest ni B8»; CL-04 sigue abierto) |
| Android | No probado en un equipo físico |

`Juego.ts`: 700 líneas, sin cambios. Los informes de Codex quedaron sin tocar (R3, `00955e98…412c65a`).

## 5. Capturas

[`capturas-M17-401/`](capturas-M17-401/): 16 JPEG con 8 pares antes y después, desde las mismas posiciones.
- Media: entrada, oeste, techo, puerta, baño (con linterna) y dormitorio.
- Baja: entrada y baño.
