# Evidencias de M16 — el 401 completo (2026-12-23)

Datos de respaldo de `CLAUDE-REPORT.md` R9. Mediciones en el portátil del creador: GPU Intel UHD (ANGLE D3D11),
Chrome sin límite de cuadros, 1280 × 720. Las herramientas están en el repositorio (`herramientas/medir401.mjs`,
`herramientas/medirTiron401.mjs`) y se corren con el servidor de pruebas (`node herramientas/lanzarVite.mjs pruebas`).
Los JSON y PNG originales quedaron fuera del repositorio; aquí van los números y 16 capturas en
[capturas-M16-401/](capturas-M16-401/).

## Recursos

| Archivo | Bytes | Triángulos | Texturas | SHA-256 |
|---|---:|---:|---|---|
| `cama_gotica_01.glb` | 629 300 | 11 999 (de 18 741) | 3 × 1024² | `9f17b887…50ddfe6d` |
| `mesa_comedor_01.glb` | 429 716 | 1 048 | 3 × 1024² | `cbd4dbcc…4e70218d` |
| `reloj_pie_01.glb` | 780 608 | 8 582 | 4 × 1024² | `34b6ce04…5e058f2` |
| `silla_ruedas_01.glb` | 654 452 | 11 999 (de 40 252) | 3 × 1024² | `e21418ff…62db1ddf` |
| `grabadora_01.glb` | 221 300 | 3 497 (de 13 307) | 4 × 256² | `c5dcd026…86cfcc55` |
| `ratonera_01.glb` | 85 964 | 1 499 (de 5 136) | 3 × 256² | `e5fe010b…19ac7769` |
| `sofa_01.glb` y `television_02.glb` (M15) | 504 784 | | | sin cambios |
| **Total del 401** | **3 306 124** (3,15 MiB) | | | tope del creador: 6–8 MB |

Zips originales, procedencia y receta: `herramientas/modelos/LEEME.md`. Cada modelo reducido se revisó renderizado en
Blender. Medidas tomadas con rayos sobre los modelos:
- el mantel está liso a 0,81 m;
- la puerta del tronco del reloj está a z 0,1302, lisa entre 0,45 y 1,38 m de alto;
- el eje de las agujas está a (0; 1,7319; 0,1255), y las dos agujas apuntan a las 12 en reposo;
- el único vidrio del reloj es el de la esfera: el tronco no deja ver el péndulo.

## Rendimiento: antes (código de M15) y después (código final de M16)

FPS / dibujos por cuadro / triángulos por cuadro. Programas y texturas: totales en memoria. La dispersión entre
corridas es de ±10 %.

| Calidad | Vista | Antes | Después |
|---|---|---|---|
| Baja | entrada | 384,7 / 136 / 16 637 | 340,8 / 140 / 34 608 |
| Baja | sofá | 316,2 / 196 / 20 477 | 349,0 / 198 / 21 525 |
| Baja | tele | 334,7 / 49 / 8 014 | 378,6 / 50 / 34 579 |
| Baja | oeste | 359,5 / 117 / 14 379 | 350,8 / 135 / 51 789 |
| Baja | programas · texturas | 14 · 54–56 | 20 · 74–76 |
| Media | entrada | 116,9 / 172 / 23 889 | 112,5 / 178 / 42 908 |
| Media | sofá | 99,6 / 230 / 31 760 | 110,8 / 232 / 32 808 |
| Media | tele | 115,0 / 78 / 14 314 | 115,9 / 80 / 54 365 |
| Media | oeste | 106,4 / 146 / 22 018 | 115,2 / 170 / 72 495 |
| Media | programas · texturas | 27–29 · 60–62 | **24** · 80–82 |

Vistas nuevas, solo después (Media): reloj 136,0 FPS; mesa 111,9; cuarto (con linterna) 122,1. En Baja: 434,2,
339,2 y 387,5. La vista «dormitorio» de M15 queda dentro del muro y sale negra, antes y después: la reemplaza
«cuarto».

## El tirón del primer vistazo

`medirTiron401.mjs`: partida nueva, espera a que estén los ocho modelos y para al jugador en el pasillo, mirando el
muro. Después, el peor cuadro de 2 s en cada primer vistazo y en un segundo vistazo de referencia.

| Caso (Media, con modelos) | sala | sofá | oeste | dormitorio |
|---|---|---|---|---|
| Antes (M15, una corrida) | 20,0 | 23,6 | **177,8** | 27,5 |
| Tras los modelos nuevos, compilando para la pantalla (2 corridas) | **166,9 / 158,0** | 21,2 / 22,0 | **165,7 / 154,6** | 23,6 / 22,1 |
| Final, compilando para la textura del posproceso (2 corridas) | 26,5 / 25,5 | 17,9 / 18,1 | 20,2 / 19,9 | 20,0 / 20,0 |
| Sin modelos (2 corridas) | 25,6 / 18,9 | 24,3 / 18,9 | 25,7 / 18,6 | 20,7 / 19,9 |

En milisegundos (el segundo vistazo, de referencia: 17–32 ms). En Baja, final con modelos: 19,6 / 42,5 en la sala, y
el resto entre 17 y 29.

**Causa del tirón.** Lo medí con una corrida instrumentada. En el primer vistazo a la sala se compilaba un programa
nuevo (`lambert1`, el material de la silla de ruedas), y en el oeste otro sin nombre. En Media la escena se dibuja en
la textura del posproceso, que tiene salida lineal y no aplica tono: Three usa ahí otro programa que en la pantalla.
`compileAsync`, y también el `compile` de `Juego.precompilar`, compilaban el de la pantalla, que nadie usaba.
`Renderizador.compilar` compila ahora para el destino real. Con eso, el primer vistazo ya no compila nada y los
programas en memoria bajan de 42 a 24 en Media.

## Pruebas

- `npm run typecheck`, `npm run typecheck:tests`: 0 errores. `npm run build`: 0 (274 módulos, `index` 1 228,16 kB).
- `apartamento401.spec.ts`, 4/4. Antes de llegar a 4/4:
  - **Primera corrida:** falló «colisión igual». Era un defecto mío de M15: la caja medía también el modelo, y girado
    a 165° sobresalía. Lo corregí.
  - **Segunda corrida:** falló el foco de la radio. La prueba suponía mal: la radio solo se enfoca encendida. Ahora la
    prueba la enciende como lo hace el director.
- Recorridos relacionados, 21/21, sobre el código anterior al arreglo del tirón (10,8 min): creador 4, dificultad y
  guardado 2, encierro del 402 2, guardado 2, guion del Piso 4 3, llave del 402 1, Piso 4 3, ratón libre 1, ritmo del
  Piso 4 3.
- **Corrida final sobre el código definitivo** (con el arreglo del tirón): 24/25 en 11,7 min. Pasaron los 21
  relacionados y 3 del 401. Falló la prueba del reloj, porque se había detenido solo antes de que llegara (una
  parada al azar, que es lo buscado). La prueba ahora parte de un reloj andando y sin parada próxima, y
  `apartamento401.spec.ts` pasó 4/4 dos veces seguidas (1,9 min cada una).
- No se corrieron Vitest ni B8 (orden de M16). CL-04 sigue abierto.
