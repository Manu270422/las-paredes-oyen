# Evidencias de M18 — consolidación y optimización del 401 (Claude Code, 2026-12-23)

Respaldo de [`CLAUDE-REPORT.md`](../CLAUDE-REPORT.md) R11 ([D-044](../DECISIONS.md#d-044)). Equipo: el portátil del
creador (Intel UHD, ANGLE D3D11), Chrome sin pantalla a 1280 × 720 y sin límite de cuadros.

## 1. Rendimiento: M17 → M18

`herramientas/medir401.mjs`, mismas 11 vistas. «M17» es la corrida final de esa intervención. La dispersión entre
corridas es de ±10 % o más: las diferencias pequeñas no significan nada; los dibujos y los triángulos sí son exactos.
Después de esta corrida solo cambió el valor de `claridad` del dormitorio y del baño (3,6 → 8 y 3 → 10), que es un
número en la luz ambiente. Los dibujos y los triángulos siguen iguales; los FPS no se volvieron a medir.

| Media | FPS | ms medio | Dibujos | Triángulos |
|---|---|---|---|---|
| entrada | 96,3 → 102,9 | 10,38 → 9,72 | 191 → 99 | 44 170 → 52 666 |
| sofá | 95,2 → 101,7 | 10,50 → 9,83 | 242 → 55 | 33 960 → 25 642 |
| tele | 109,7 → 114,5 | 9,12 → 8,73 | 88 → 80 | 55 417 → 68 151 |
| oeste | 91,8 → 100,5 | 10,89 → 9,95 | 179 → 112 | 73 661 → 74 979 |
| dormitorio ¹ | 123,1 → 141,0 | 8,13 → 7,09 | 47 → 49 | 55 050 → 61 922 |
| reloj | 95,4 → 118,9 | 10,48 → 8,41 | 73 → 49 | 29 973 → 30 859 |
| mesa | 104,2 → 108,7 | 9,60 → 9,20 | 94 → 90 | 75 598 → 84 814 |
| cuarto | 112,0 → 110,0 | 8,93 → 9,09 | 44 → 46 | 55 014 → 61 886 |
| techo | 104,5 → 110,9 | 9,57 → 9,02 | 106 → 87 | 84 141 → 88 375 |
| puerta | 81,2 → 94,9 | 12,32 → 10,54 | 152 → 64 | 36 284 → 29 738 |
| baño | 155,5 → 136,2 | 6,43 → 7,34 | 38 → 47 | 6 984 → 23 950 |

| Baja | FPS | ms medio | Dibujos | Triángulos |
|---|---|---|---|---|
| entrada | 281,2 → 303,5 | 3,56 → 3,30 | 149 → 65 | 35 870 → 38 366 |
| sofá | 281,6 → 319,5 | 3,55 → 3,13 | 207 → 36 | 22 789 → 15 417 |
| tele | 336,6 → 341,5 | 2,97 → 2,93 | 56 → 48 | 35 697 → 42 335 |
| oeste | 250,1 → 294,6 | 4,00 → 3,39 | 141 → 78 | 52 955 → 51 227 |
| dormitorio ¹ | 385,9 → 413,1 | 2,59 → 2,42 | 23 → 24 | 28 126 → 31 740 |
| reloj | 286,8 → 349,7 | 3,49 → 2,86 | 47 → 27 | 17 961 → 16 153 |
| mesa | 306,5 → 320,1 | 3,26 → 3,12 | 64 → 59 | 44 141 → 49 747 |
| cuarto | 337,2 → 344,8 | 2,97 → 2,90 | 23 → 24 | 28 126 → 31 740 |
| techo | 304,0 → 330,3 | 3,29 → 3,03 | 83 → 63 | 47 854 → 48 478 |
| puerta | 235,7 → 286,4 | 4,24 → 3,49 | 122 → 43 | 28 174 → 22 202 |
| baño | 438,2 → 374,3 | 2,28 → 2,67 | 18 → 25 | 4 048 → 13 872 |

¹ Esta vista queda dentro de un muro. «cuarto» es la buena; sus fotos son las `*-dormitorio` de las capturas.

**Recursos en la GPU** (máximo de las vistas): geometrías 287 → 285 en Media y 285 → 283 en Baja; texturas 96 → 98 y
90 → 92; programas 27 → 28 y 23 → 23. Errores de consola: 0.

**Primer vistazo** (`herramientas/medirTiron401.mjs`): peor cuadro del primer vistazo / el de la repetición, en ms, con
modelos y texturas. Dos corridas de M18, porque un solo cuadro varía mucho:

| | sala | sofá | oeste | dormitorio |
|---|---|---|---|---|
| Media, M17 | 37,2 / 22,0 | 19,5 / 18,1 | 21,8 / 18,3 | 21,2 / 20,0 |
| Media, M18, 1.ª | 18,1 / 18,2 | 18,6 / 17,8 | 20,6 / 18,1 | 20,5 / 22,9 |
| Media, M18, final | 27,3 / 21,1 | 18,5 / 17,8 | 21,5 / 24,6 | 19,5 / 21,1 |
| Baja, M17 | 32,2 / 24,2 | 18,2 / 23,2 | 21,2 / 19,4 | 22,6 / 20,8 |
| Baja, M18, final | 19,6 / 24,4 | 17,7 / 17,6 | 20,4 / 17,7 | 22,5 / 20,8 |

En la primera corrida de Baja la sala dio 26,6 / 23,0.

## 2. Pruebas

| Prueba | Resultado |
|---|---|
| `npm run typecheck` y `npm run typecheck:tests` | 0 errores |
| `npm run build` | 0 errores; 286 módulos; `index` 1 274,34 kB |
| 47 archivos de recorridos, 3 en paralelo (17,1 min) | 98 pasaron, 4 fallaron, 2 no corrieron (van en serie detrás de una falla) |
| `puertas`, con la ruta corregida | 3/3 |
| `cambioPiso`, `directorNormal`, `apartamento401`, `realismo401`, `consolidacion401`, con los arreglos | 17/17 |
| `consolidacion401`, `realismo401`, `rastros`, tras el último ajuste de `claridad` | 12/12 |
| `medirCerraduras`, `medirDerrumbe` | No corridos (son mediciones largas) |
| Vitest, B8 | No corridos, por orden de M18 (CL-04 abierto). Los archivos de unitarias compilan |
| Android | No probado en un equipo físico |

**Las 4 fallas:**

1. **`directorNormal`** compara al director con una referencia grabada, usando `Math.random` con semilla. Desde M16,
   `Nivel.restablecer` pone el reloj en hora con ese mismo azar y corre la secuencia. La decisión del director no
   cambió, pero la prueba ya no podía demostrarlo. `utilidades/Aleatorio.ts` estrena `azarDecorado`, con su propia
   semilla, y lo usan el reloj, el televisor y la llave. La referencia sigue intacta.
2. **`puertas`** iba en línea recta de (6,5; 5,4) a (11,5; 5,5), y ahí está la mesa de comedor desde M16. La ruta nueva
   la rodea por el sur. El mapa no cambió.
3. **`cambioPiso`** daba 286 geometrías antes de bajar y 130 al volver: la segunda medición no contaba los cuartos
   ocultos. Al mostrarlos quedó una diferencia de 2: las agujas provisionales del reloj, que se suben o no según cuándo
   llega el modelo. Ahora se liberan al ocultarlas, como las piezas de los demás muebles. Sigue exigiendo igualdad exacta.
4. **`consolidacion401`, el baño:** el ambiente también suelta goteos lejanos al azar, con el mismo sonido. La prueba
   ahora mira la posición.

**`consolidacion401.spec.ts`** (nuevo, 6 recorridos): CX-12; CX-13; CX-14; el descarte de cuartos (0 píxeles distintos
en 8 casos, con 34, 137, 34, 36, 67, 17, 118 y 105 llamadas menos); el baño caminando; y los pasos y la claridad.

## 3. Texturas

Cambió solo el atlas de manchas, con el mismo proceso
([`herramientas/texturas/LEEME.md`](../../../herramientas/texturas/LEEME.md)): `suciedad_1024.webp`, 39 554 bytes
(`9e1a8d52…`), y `suciedad_512.webp`, 13 758 bytes (`6822eb99…`). La carpeta suma 894 178 bytes. Los cuadros, las
fotos y el almanaque se dibujan por código; nada viene de afuera.

## 4. Capturas

[`capturas-M18-401/`](capturas-M18-401/): 22 JPEG.
- **Nueve pares antes y después, desde la misma posición:** Media (entrada, oeste, tele, techo, puerta, baño y
  dormitorio) y Baja (entrada y baño). «Antes» es el final de M17.
- **Cuatro sueltas, en Media:** el inodoro, el lavamanos con el espejo, y el dormitorio y el baño sin linterna.
