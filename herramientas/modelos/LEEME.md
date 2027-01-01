# Modelos realistas de los muebles

Los muebles del juego se arman con piezas por código (`src/mundo/Muebles.ts`). Algunos tienen además un modelo
realista (GLB) que los reemplaza a la vista cuando carga. Si no carga, queda la versión de piezas, y la colisión es la
misma en los dos casos.

## Procedencia y licencia

Los de esta tabla vienen de [Poly Haven](https://polyhaven.com) y tienen licencia **CC0** (dominio público): se pueden usar,
modificar y distribuir, también con fines comerciales, sin atribución obligatoria. Igual dejo constancia de los autores. Los
demás (el teléfono, tres del 302, ocho del 301, doce del Piso 2, dieciocho del Piso 1 y las manos de F8) son propios: están más abajo.

| Archivo en `public/modelos/muebles/` | Modelo de Poly Haven | Autor | Zip original (SHA-256) |
|---|---|---|---|
| `sofa_01.glb` | [Sofa_01](https://polyhaven.com/a/Sofa_01) | Kirill Sannikov | `Sofa_01_4k.blend.zip` (`5f2bacb6…7673dc8`) |
| `television_02.glb` | [television_02](https://polyhaven.com/a/television_02) | Benny Weimer | `television_02_4k.blend.zip` (`a5f84bb6…dc53f1a3`) |
| `cama_gotica_01.glb` | [GothicBed_01](https://polyhaven.com/a/GothicBed_01) | (en su página) | `GothicBed_01_4k.blend.zip` (`6734ebe9…6f53b71`) |
| `mesa_comedor_01.glb` | [dining_table](https://polyhaven.com/a/dining_table) | (en su página) | `dining_table_4k.blend.zip` (`d97424a7…08f`) |
| `reloj_pie_01.glb` | [vintage_grandfather_clock_01](https://polyhaven.com/a/vintage_grandfather_clock_01) | (en su página) | `vintage_grandfather_clock_01_4k.blend.zip` (`a733d250…44f8f`) |
| `silla_ruedas_01.glb` | [wheelchair_01](https://polyhaven.com/a/wheelchair_01) | (en su página) | `wheelchair_01_4k.blend.zip` (`5ee9d1f7…69afe4`) |
| `grabadora_01.glb` | [portable_cassette_player](https://polyhaven.com/a/portable_cassette_player) | (en su página) | `portable_cassette_player_4k.blend.zip` (`fee7c18f…2e88f77`) |
| `ratonera_01.glb` | [mousetrap](https://polyhaven.com/a/mousetrap) | (en su página) | `mousetrap_4k.blend.zip` (`27f295da…c9dbcb`) |
| `escritorio_metal_01.glb` | [metal_office_desk](https://polyhaven.com/a/metal_office_desk) | (en su página) | `metal_office_desk_4k.blend.zip` (`ed3e5164…c4f17fa19`) |
| `estante_metal_01.glb` | [worn_metal_rack](https://polyhaven.com/a/worn_metal_rack) | (en su página) | `worn_metal_rack_4k.blend.zip` (`d028e921…b7ecf4bb`) |
| `butaco_metal_01.glb` | [metal_stool_03](https://polyhaven.com/a/metal_stool_03) | (en su página) | `metal_stool_03_4k.blend.zip` (`2212d213…39cbe070`) |
| `estufa_01.glb` | [electric_stove](https://polyhaven.com/a/electric_stove) | (en su página) | `electric_stove_4k.blend.zip` (`7bd1a8f3…1a59d62cb1`) |
| `cama_hierro_01.glb` | [old_bed_frame](https://polyhaven.com/a/old_bed_frame) | (en su página) | `old_bed_frame_4k.blend.zip` (`e6104135…4d93f0c`) |
| `balon_desinflado_01.glb` | [football](https://polyhaven.com/a/football) (la malla `football_deflated`) | (en su página) | `football_4k.blend.zip` (`8b1f8620…9c1601b2`) |
| `cama_diurna_01.glb` | [vintage_day_bed](https://polyhaven.com/a/vintage_day_bed) | (en su página) | `vintage_day_bed_4k.blend.zip` (`1631f7dc…911a6537`) |
| `pipeta_01.glb` | [propane_tank](https://polyhaven.com/a/propane_tank) | (en su página) | `propane_tank_4k.blend.zip` (`76bccf95…75a5d8a1`) |
| `silla_verde_01.glb` | [GreenChair_01](https://polyhaven.com/a/GreenChair_01) | (en su página) | `GreenChair_01_4k.blend.zip` (`0f970fd9…dea92ac2`) |
| `sofa_02.glb` | [sofa_02](https://polyhaven.com/a/sofa_02) | (en su página) | `sofa_02_4k.blend.zip` (`a2097692…c46c0b2f`) |
| `sofa_03.glb` | [sofa_03](https://polyhaven.com/a/sofa_03) | (en su página) | `sofa_03_4k.blend.zip` (`b9f79a08…e1fc04ee`) |
| `carretilla_01.glb` | [hand_truck](https://polyhaven.com/a/hand_truck) | (en su página) | `hand_truck_4k.blend.zip` (`420f8e21…81f2fe18`) |
| `aceite_01.glb` | [oil_tin](https://polyhaven.com/a/oil_tin) | (en su página) | `oil_tin_4k.blend.zip` (`fa7d3098…399857b8`) |

Los autores de los diecinueve últimos no vienen dentro del `.blend` y no los anoto de memoria: están en la página de cada
modelo (enlace de la tabla).

Hashes completos:

```text
5f2bacb6292af7262e81b4801996c47a22c6c455262dc91001e17b9077673dc8  Sofa_01_4k.blend.zip
a5f84bb6362348916c0e56616a9caa3f77e0151e30e120867dd846a2dc53f1a3  television_02_4k.blend.zip
6734ebe9cea3d354361c1befa4925426c24b1fbb33578949a6453496f6f53b71  GothicBed_01_4k.blend.zip
d97424a7c32a5546e5b100119ea59f2f711c28cc7350235f897b211d2d34f08f  dining_table_4k.blend.zip
a733d250fbab26a89f2b191cae1e5fa731637c15a6e0ff8b90c1c7ec60844f8f  vintage_grandfather_clock_01_4k.blend.zip
5ee9d1f7e5474c5d8e8bb7fa2f5175eee36d64c9a023cd133c78d9986869afe4  wheelchair_01_4k.blend.zip
fee7c18f4c871015aaede22ac3823f4c200d94f42042cfc9250b90ae82e88f77  portable_cassette_player_4k.blend.zip
27f295da369c9ba93a4852863ec0ae7b07f62632294da3fcfe47c0b344c9dbcb  mousetrap_4k.blend.zip
ed3e516478580d208cad56bd8dfc2c6581fc543be1484233ab3d551c4f17fa19  metal_office_desk_4k.blend.zip
d028e921411942000f404e7ef24dd5057ad3073033726f17c06b50fcb7ecf4bb  worn_metal_rack_4k.blend.zip
2212d213bb02b276788dcc102ea5ef10bd2f0b33863a03c1fb2dded539cbe070  metal_stool_03_4k.blend.zip
7bd1a8f37c0a9b43dd80af9a2f306991c82555f29c9285c708b2211a59d62cb1  electric_stove_4k.blend.zip
e6104135ae157922aa10a736db8411abfa0cb2768186e448f7847154c4d93f0c  old_bed_frame_4k.blend.zip
8b1f86207f8e08570372576e0b3411442a2f4f73dffc0950bd6d4b1b9c1601b2  football_4k.blend.zip
1631f7dc0843d0e4d698cc4ec363cf30ce6a88c279b916a6aac6b2b7911a6537  vintage_day_bed_4k.blend.zip
76bccf95e0c06ca818a360c7a8dc2a420583a14bf16a6f8743930b0c75a5d8a1  propane_tank_4k.blend.zip
0f970fd9befa48d47afa0427e774c4b37325cdab1395e711e662329edea92ac2  GreenChair_01_4k.blend.zip
a2097692e990a27f0ad208cd3a765bf89d82c25baab356c9cfc48d6ac46c0b2f  sofa_02_4k.blend.zip
b9f79a08b857b5d5b4da53d3ebe2a5bd540d546332cafcc648db7476e1fc04ee  sofa_03_4k.blend.zip
420f8e2149798147c82f726b8840093b0679d11c768b3d1aedba658681f2fe18  hand_truck_4k.blend.zip
fa7d3098c99a931beed7f15a6612a0a837665a5cc324fb96abebc58c399857b8  oil_tin_4k.blend.zip
```

Los zips originales (resolución 4K) están en la carpeta `Poly Haven/` de la raíz del repositorio, que **no se sube**
(`.gitignore`). No se modifican: se extraen a una carpeta temporal y se convierte la copia.

No se usan armas (hay varias en esa carpeta: rifle, pistola, sable, bate). No se agregan modelos sin revisar que
encajen con el edificio y la historia.

## Cómo se convierte un modelo

Hace falta Blender (probado con 5.3.1). No hace falta ninguna dependencia de npm.

1. Extraer el zip a una carpeta temporal **fuera del repositorio** (en Windows, `tar` viene con el sistema):

   ```powershell
   $tmp = Join-Path $env:TEMP 'polyhaven\television_02_4k'
   New-Item -ItemType Directory -Force $tmp | Out-Null
   tar -xf "Poly Haven\television_02_4k.blend.zip" -C $tmp
   ```

2. Convertir con el script, sin ventana y con la configuración de fábrica de Blender:

   ```powershell
   & "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --factory-startup `
     --python herramientas\modelos\exportarGLB.py -- `
     "$tmp\television_02_4k.blend" public\modelos\muebles\television_02.glb 1024
   ```

   Argumentos: el `.blend`, el GLB de salida, el lado máximo de las texturas (512 o 1024; 1024 alcanza para un mueble
   que se ve de cerca) y, opcionales, un tope de triángulos (si la malla lo pasa, se reduce con Decimate) y el nombre de
   una malla (deja solo esa: el balón viene inflado y desinflado en el mismo archivo).

3. El script deja junto al GLB un resumen `<salida>.json` (medidas en metros, triángulos antes y después, texturas).
   Ese resumen no se publica: se revisa y se borra (o se guarda fuera de `public/`).

Qué hace el script: deja solo las mallas con material (quita esqueletos y las mallas-guía de un rig, `wdg_*`, y
conserva el lugar y el nombre de cada malla: las agujas del reloj se animan por nombre); quita las imágenes repetidas
(`x.png` y `x.png.001`); aplica los modificadores; reduce las texturas; exporta GLB con materiales PBR
(color base, rugosidad/metal y normales) y texturas WebP de calidad 82; eje Y hacia arriba, con el frente del modelo
hacia +Z (el frente de Blender, −Y, pasa a +Z). No guarda el `.blend`.

## Cómo entra al juego

- `src/mundo/modelos/CatalogoModelos.ts`: la lista de modelos (`MODELOS`) y su carga. Un modelo se descarga cuando un
  nivel lo pide; todos los muebles que lo usan comparten una copia, y se libera cuando el último nivel que lo usaba se
  destruye.
- En el mapa, un mueble lo pide con `modelo: 'sofa_01'`. Un mueble cubierto con sábana no lo usa.
- El modelo se escala igual en los tres ejes para caber entero en el hueco de las piezas provisionales que reemplaza,
  y se centra y se apoya en el piso de ese hueco. Las piezas quedan ocultas, pero la colisión se sigue midiendo con
  ellas: no cambia al cargar.
- En el televisor, el mueble de madera (la pieza `base`) se queda y el modelo reemplaza solo al aparato. La pantalla
  (vidrio curvo, medido con rayos sobre el modelo en Blender) está en `MODELOS.television_02.pantalla`.
- Los muebles del 401 completo (M16: `camaGotica`, `mesaComedor`, `reloj`, `sillaRuedas`, `grabadora`, `ratonera`)
  tienen piezas provisionales con las medidas exactas de su modelo, así que el modelo entra a escala 1 (no se estira
  ni se achica) y la colisión es la caja real del mueble. Medidas (ancho × alto × fondo, en metros): cama 1,493 ×
  1,534 × 2,04 (cabecera hacia −z); mesa con mantel 2,256 × 0,877 × 1,39 (mantel liso a 0,81 m); reloj 0,626 ×
  2,191 × 0,427; silla de ruedas 0,824 × 1,103 × 1,091; grabadora 0,172 × 0,13 × 0,04; ratonera 0,055 × 0,018 × 0,1.
- El reloj (`MODELOS.reloj_pie_01.agujas`): sus agujas son mallas aparte con el origen en el eje de la esfera, a
  (0; 1,7319; 0,1255) en el modelo, y apuntan a las 12 en reposo. Su tronco es de madera maciza (sin vidrio): el
  péndulo se ve por una ventanita redonda que agrega el juego sobre la puerta, a 1,05 m (`src/mundo/Reloj.ts`).
- Lo que va sobre otro mueble lleva `altura` en el mapa (la grabadora sobre la mesa).
- Un modelo que llega no se pone en seguida: el nivel sube sus texturas y compila sus sombreadores con las luces de la
  escena (uno por fotograma) y recién entonces lo pone, para que el primer vistazo no se trabe.

## Peso

| Archivo | Bytes | Triángulos | Texturas |
|---|---:|---:|---|
| `sofa_01.glb` | 296 216 | 4 101 | 3 × 1024² WebP (color, rugosidad/metal, normales) |
| `television_02.glb` | 208 568 | 2 310 | 3 × 1024² WebP |
| `cama_gotica_01.glb` | 629 300 | 11 999 (de 18 741) | 3 × 1024² WebP |
| `mesa_comedor_01.glb` | 429 716 | 1 048 | 3 × 1024² WebP |
| `reloj_pie_01.glb` | 780 608 | 8 582 | 4 × 1024² WebP (con el vidrio de la esfera) |
| `silla_ruedas_01.glb` | 654 452 | 11 999 (de 40 252) | 3 × 1024² WebP |
| `grabadora_01.glb` | 221 300 | 3 497 (de 13 307) | 4 × 256² WebP |
| `ratonera_01.glb` | 85 964 | 1 499 (de 5 136) | 3 × 256² WebP |
| **Total del 401** | **3 306 124** (3,15 MiB) | | tope del creador para el apartamento: 6–8 MB |

Conversiones de M16: `cama_gotica_01` y `silla_ruedas_01` con lado 1024 y tope 12 000; `mesa_comedor_01` y
`reloj_pie_01` con lado 1024, sin tope; `grabadora_01` con lado 256 y tope 3 500; `ratonera_01` con lado 256 y tope
1 500. Se revisó cada uno renderizado en Blender después de reducirlo.

## El 403 (M24)

| Archivo | Bytes | Triángulos | Texturas | Medidas (ancho × alto × fondo, m) |
|---|---:|---:|---|---|
| `escritorio_metal_01.glb` | 384 312 | 6 898 | 1024² WebP | 2,0 × 0,788 × 0,947 |
| `estante_metal_01.glb` | 257 220 | 4 000 (de 6 372) | 512² WebP | 0,915 × 1,9 × 0,6 |
| `butaco_metal_01.glb` | 190 200 | 3 000 (de 6 576) | 512² WebP | 0,461 × 1,024 × 0,471 |
| `estufa_01.glb` | 334 452 | 5 990 (de 13 914) | 512² WebP | 0,503 × 0,859 × 0,648 |
| **Total** | **1 166 184** (1,11 MiB) | | | |

Lado y tope de cada conversión: escritorio, 1024 sin tope; estante, 512 y 4 000; butaco, 512 y 3 000; estufa, 512 y 6 000. La
memoria de video se estimó en unos 29 MB; **no se ha medido en un teléfono**.

## El cuarto de Andrés, en el 302 (M25)

| Archivo | Origen | Bytes | Triángulos | Texturas | Medidas (ancho × alto × fondo, m) |
|---|---|---:|---:|---|---|
| `cama_hierro_01.glb` | Poly Haven | 860 224 | 11 999 | 1024² WebP | 0,905 × 1,202 × 2,002 |
| `balon_desinflado_01.glb` | Poly Haven | 203 712 | 1 500 | 512² WebP | 0,215 × 0,202 × 0,222 |
| `colchon_01.glb` | `colchon302.py` | 216 208 | 6 490 | 1024² WebP | 0,828 × 0,157 × 1,84 |
| `juguetes_01.glb` | `juguetes302.py` | 686 656 | 14 898 | 1024² WebP | 0,949 × 0,291 × 0,32 |
| `caja_musica_01.glb` | `cajaMusica.py` | 227 360 | 3 086 | 512² WebP | 0,211 × 0,198 × 0,164 |
| **Total** | | **2 194 160** (2,09 MiB) | | | |

Conversiones: la cama, `1024 12000`; el balón, `512 1500 football_deflated`. **No se ha medido en un teléfono.**

Los tres propios se hacen desde cero, texturas incluidas (lo común está en `piezas.py`), con
`blender -b --factory-startup -P herramientas/modelos/<guion>.py -- <salida.glb> [<vista.png>]`. La caja de música tiene tres nodos
con nombre, porque `src/mundo/recuerdos/CajaDeMusica.ts` los mueve: `caja_cuerpo`, `caja_cilindro` y `caja_manivela` (los dos
últimos giran sobre su x).

## La casa de doña Inés, en el 301 (M26)

| Archivo | Origen | Bytes | Triángulos | Texturas |
|---|---|---:|---:|---|
| `maquina_coser_01.glb` | `apartamento301.py maquina` | 463 588 | 10 112 | 2 × 1024² WebP |
| `maniqui_01.glb` | `apartamento301.py maniqui` | 304 208 | 7 934 | 2 × 1024² WebP |
| `reloj_pared_01.glb` | `apartamento301.py reloj` | 227 032 | 3 514 | 2 × 512² WebP |
| `vitrina_01.glb` | `apartamento301.py vitrina` | 521 184 | 12 244 | 2 × 1024² WebP |
| `puestos_01.glb` | `apartamento301.py puestos` | 132 520 | 3 256 | 2 × 512² WebP |
| `altar_01.glb` | `apartamento301.py altar` | 277 916 | 3 462 | 2 × 1024² WebP |
| `vestido_01.glb` | `apartamento301.py vestido` | 107 844 | 2 540 | 2 × 512² WebP |
| `maleta_01.glb` | `apartamento301.py maleta` | 80 804 | 1 244 | 2 × 512² WebP |
| `cama_diurna_01.glb` | Poly Haven (`1024 7000`) | 586 860 | 2 715 | 3 × 1024² WebP |
| **Total** | | **2 701 956** (2,58 MiB) | | |

Ocho son propios, hechos desde cero con sus texturas (las fotos del altar son dibujos generados: no es ninguna persona real):
`blender -b --factory-startup -P herramientas/modelos/apartamento301.py -- <cual> <salida.glb> [<vista.png>]`. El reloj tiene
cuatro nodos con nombre, porque `src/mundo/recuerdos/HoraPendiente.ts` los mueve: `reloj_caja`, `reloj_minutero`, `reloj_horario`
y `reloj_pendulo` (los tres últimos giran sobre su z). **No se ha medido en un teléfono.**

## El Piso 1, la portería (M28)

| Archivo | Origen | Bytes | Triángulos | Texturas |
|---|---|---:|---:|---|
| `buzones_01.glb` | `piso1.py buzones` | 381 196 | 4 586 | 2 × 1024² WebP |
| `consola_01.glb` | `piso1.py consola` | 140 472 | 2 628 | 2 × 1024² WebP |
| `directorio_01.glb` | `piso1.py directorio` | 85 760 | 590 | 2 × 1024² WebP |
| `mostrador_01.glb` | `piso1.py mostrador` | 197 340 | 2 568 | 2 × 1024² WebP |
| `cosas_porteria_01.glb` | `piso1.py cosas` | 148 428 | 2 660 | 2 × 1024² WebP |
| `pared_porteria_01.glb` | `piso1.py pared` | 225 388 | 2 298 | 2 × 1024² WebP |
| `llavero_01.glb` | `piso1.py llavero` | 168 092 | 2 578 | 2 × 1024² WebP |
| `taquilla_01.glb` | `piso1.py taquilla` | 299 304 | 5 290 | 2 × 1024² WebP |
| `contadores_01.glb` | `piso1.py contadores` | 394 948 | 5 086 | 2 × 1024² WebP |
| `valvula_01.glb` | `piso1.py valvula` | 71 632 | 1 788 | 2 × 512² WebP |
| `aseo_01.glb` | `piso1.py aseo` | 97 368 | 1 736 | 2 × 512² WebP |
| `retrato_01.glb` | `piso1.py retrato` | 109 052 | 1 756 | 2 × 512² WebP |
| `ropero_02.glb` | `piso1.py ropero101` | 380 208 | 5 290 | 2 × 1024² WebP |
| `carretilla_01.glb` | Poly Haven (`512 5000`) | 362 180 | 5 000 | 3 × 512² WebP |
| `aceite_01.glb` | Poly Haven (`512 2500`) | 163 372 | 2 497 | 3 × 512² WebP |
| **Total** | | **3 224 740** (3,08 MiB) | | |

Trece son propios, hechos desde cero con sus texturas y sus letreros:
`blender -b --factory-startup -P herramientas/modelos/piso1.py -- <cual> <salida.glb> [<vista.png>]` (reutiliza las piezas de
`piso2.py`). Tienen piezas con nombre los que se abren o se giran: `buzones_01`, `mostrador_01`, `llavero_01`, `taquilla_01`,
`contadores_01` (la tapa y la palanca), `valvula_01` (la rueda) y `ropero_02`. **No se ha medido en un teléfono.**

## El vestíbulo (M29)

| Archivo | Origen | Bytes | Triángulos | Texturas |
|---|---|---:|---:|---|
| `matera_01.glb` (dos veces) | `vestibulo.py matera` | 121 376 | 2 630 | 2 × 512² WebP |
| `entrada_01.glb` | `vestibulo.py entrada` | 112 284 | 1 674 | 2 × 1024² WebP |
| `yeso_caido_01.glb` | `vestibulo.py caido` | 114 000 | 1 396 | 2 × 512² WebP |
| `balde_01.glb` | `vestibulo.py balde` | 86 420 | 1 936 | 2 × 512² WebP |
| `perchero_01.glb` | `vestibulo.py perchero` | 127 816 | 3 388 | 2 × 1024² WebP |
| **Total** | | **561 896** (0,54 MiB) | | |

Propios, desde cero: `blender -b --factory-startup -P herramientas/modelos/vestibulo.py -- <cual> <salida.glb> [<vista.png>]`. Desde
M29, `piezas.py` comprueba con el volumen que las piezas cerradas no queden al revés (en lascas muy planas Blender acertaba mal y se
veían negras bajo la linterna). En M30 se revisaron los anteriores: `despacho_01`, `legajos_01` y `reloj_pared_01` tenían piezas al
revés y se rehicieron con la misma receta (mismos triángulos y bytes; cambia la sombra guardada en esas piezas). La `jaula_01` está bien.

## Las manos en primera persona (M29; en M39, sin publicar)

`src/creador/manos.glb`: 1 341 264 bytes, 6 400 triángulos por mano, color y normales de 512². **No está en `public/` ni llega a
producción.** Propias, desde cero, con sus mangas, la linterna y la grabadora:
`blender -b --factory-startup -P herramientas/modelos/manos.py -- <salida.glb> [linterna|grabadora|golpe]` (completo tarda unos cinco
minutos). Cada mano se modela ya cerrada sobre lo que sostiene: los dedos se doblan hasta tocarlo. Lo que se mueve en el juego son dos
formas (`pulgar`, el que oprime, y `suelta`, la mano abierta) y el gesto entero. Desde M30 el juego ya no usa este archivo: queda como original.

**Las que usa el juego (M30):** `manos_media.glb` y `manos_baja.glb`, en `src/jugador/manos/` desde M39, sacadas de las de arriba con
`blender -b --factory-startup -P herramientas/modelos/manos_juego.py -- <salida.glb> media|baja` (unos 45 segundos).

| | Bytes | Triángulos por mano | A la vista (linterna y grabadora) | Llamadas de dibujo |
|---|---:|---:|---:|---:|
| `manos.glb` (M29, original) | 1 341 264 | 6 400 | 28 668 | 7 |
| `manos_media.glb` | 1 146 144 | 3 500 | 12 236 | 4 |
| `manos_baja.glb` | 547 584 | 1 650 | 5 042 | 4 |

Añaden la mano abierta que alcanza (`agarra`, un pomo; `pinza`, una llave) y el pulgar de la grabadora (`oprime`). Toda la piel comparte
una textura; la manga, la linterna y la grabadora van en una sola malla sin textura, y su coordenada dice qué es plástico y cuál es el
piloto rojo. **No se han medido en un teléfono.**

## El Piso 2, casa por casa (M27)

| Archivo | Origen | Bytes | Triángulos | Texturas |
|---|---|---:|---:|---|
| `escritorio_admin_01.glb` | `piso2.py escritorio` | 121 144 | 1 466 | 2 × 1024² WebP |
| `despacho_01.glb` | `piso2.py despacho` | 173 344 | 2 754 | 2 × 1024² WebP |
| `archivador_01.glb` | `piso2.py archivador` | 186 188 | 1 940 | 2 × 1024² WebP |
| `tablero_llaves_01.glb` | `piso2.py tablero` | 185 296 | 3 052 | 2 × 1024² WebP |
| `legajos_01.glb` | `piso2.py legajos` | 134 588 | 1 166 | 2 × 1024² WebP |
| `caja_carton_01.glb` | `piso2.py carton` | 20 600 | 168 | 2 × 512² WebP |
| `ropero_01.glb` | `piso2.py ropero` | 383 112 | 5 290 | 2 × 1024² WebP |
| `cama_203_01.glb` | `piso2.py cama` | 321 804 | 7 512 | 2 × 1024² WebP |
| `jaula_01.glb` | `piso2.py jaula` | 162 388 | 3 890 | 2 × 512² WebP |
| `nevera_01.glb` | `piso2.py nevera` | 57 044 | 762 | 2 × 1024² WebP |
| `herramientas_01.glb` | `piso2.py herramientas` | 271 500 | 5 820 | 2 × 1024² WebP |
| `colchones_arrume_01.glb` | `piso2.py rollo` | 250 888 | 7 396 | 2 × 1024² WebP |
| `pipeta_01.glb` | Poly Haven (`1024 5000`) | 418 488 | 5 000 (de 5 238) | 3 × 1024² WebP |
| `silla_verde_01.glb` | Poly Haven (`1024`) | 363 892 | 4 213 | 3 × 1024² WebP |
| `sofa_02.glb` | Poly Haven (`1024`) | 227 960 | 2 728 | 3 × 1024² WebP |
| `sofa_03.glb` | Poly Haven (`1024 7000`) | 534 844 | 7 000 (de 8 004) | 4 × 1024² WebP |
| **Total** | | **3 813 080** (3,64 MiB) | | |

Doce son propios, hechos desde cero con sus texturas y sus letreros:
`blender -b --factory-startup -P herramientas/modelos/piso2.py -- <cual> <salida.glb> [<vista.png>]`. Dos tienen piezas con nombre,
porque `src/mundo/PartesDeMueble.ts` las mueve: el archivador (`cajon1` a `cajon4`, de arriba abajo; salen hacia +z) y el ropero
(`puertaI` y `puertaD`, con el origen en la bisagra). **No se ha medido en un teléfono.**

## El teléfono del 401 (M23)

`telefono_01.glb` (286 KB, 7 532 triángulos) no viene de Poly Haven: lo construye `telefono.py`. Se regenera con
`blender -b -P herramientas/modelos/telefono.py -- public/modelos/muebles/telefono_01.glb`. Sus piezas móviles son nodos con nombre, y `src/mundo/Telefono.ts` las
busca así: `telefono_auricular`, `telefono_disco` (gira sobre su eje Y local) y `telefono_cordon`.
