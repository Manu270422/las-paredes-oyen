# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](DECISIONS.md); el protocolo, en [`README.md`](README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R10** · 2026-12-23 · Claude Code (Claude Opus 5.5) |
| Intervención | **M17** ([D-043](DECISIONS.md#d-043)): CX-09, CX-10 y CX-11, el televisor callado en el fondo del menú, y el realismo ambiental del 401 (paredes, pisos, techos, arquitectura y luz) |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: igual al empezar y al terminar. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` R3, `00955e98…412c65a`, sin cambios |
| Anterior | [R9](historial/2026-12-23-CLAUDE-REPORT-R9.md) (`b524bbc2…15948c82`, M16) |
| Evidencias | [M17](historial/2026-12-23-claude-evidencias-M17.md) y [16 capturas, antes y después](historial/capturas-M17-401/) |

## 1. Cambios

**Correcciones (§2 de M17):**

| Hallazgo | Arreglo |
|---|---|
| CX-11 | La silueta del televisor estaba de cabeza: la fila 0 de una `DataTexture` es la de abajo (`Televisor.dibujar`) |
| Audio del menú | El televisor ya no suena durante la preparación del fondo del menú: `restablecer()` lo deja callado y el primer `actualizar(ctx)` de la partida enciende el sonido |
| CX-09 | `CatalogoModelos`: cada ImageBitmap se cierra **una vez**, al irse el último dueño, y la liberación no se repite |
| CX-10 | Un GLB con una textura que no decodifica no reemplaza al mueble provisional. Se revisan todas las texturas que declara el archivo |

**El 401 antiguo:**

| Archivo | Cambio |
|---|---|
| `public/texturas/apartamento/` (nuevo) | 22 WebP, 0,88 MB, derivados de ambientCG (CC0): baldosa de granito, papel de colgadura desteñido, techo de yeso, azulejo del baño y un atlas de manchas. Hay 512 para Baja y 1024 para Media y Ultra |
| `render/texturas/TexturasFoto.ts` (nuevo) | Catálogo con dueños: carga y decodifica las tres imágenes o ninguna, y al soltar dispone las texturas y cierra los ImageBitmap |
| `render/Materiales.ts` | Materiales `paredPapelViejo`, `paredAzulejoRoto`, `pisoBaldosa` y `techoViejo`: la foto entra **en las mismas ranuras** que la procedural, sin recompilar. Variación de tono en coordenadas del mundo contra la repetición. Material de manchas (multiplica: solo oscurece) y material eléctrico |
| `mundo/ConstructorGeometria.ts` | Las habitaciones `antiguo` usan esos materiales. Cada plano de muro desplaza la textura, y los tramos de muro se guardan para el desgaste |
| `mundo/Desgaste.ts` (nuevo) | Una malla de calcomanías: suciedad en zócalos y esquinas, humedad bajo el techo, sombras de contacto bajo los muebles, hollín sobre los bombillos, y goteras, grietas, chorreados, moho y pintura descascarada puestos a mano en el mapa |
| `mundo/DetallesElectricos.ts` (nuevo) | Interruptores y tomas viejos, canaletas y cables sueltos, todo en una sola malla sin colisión |
| `mundo/AcabadosAntiguos.ts` (nuevo), `mundo/Nivel.ts` | Piden las fotos y suben una por fotograma (después de los modelos). Al destruir el nivel devuelven las procedurales y sueltan las fotos. Si no llegan, quedan las procedurales |
| `mundo/Lampara.ts` | Roseta en el techo para los bombillos colgantes |
| `pisos/piso4/mapa.ts` | Sala, dormitorio y baño `antiguo`. El piso de la sala y del dormitorio pasa de parqué a baldosa, así que **el paso suena a granito** (factor de ruido 1,1 → 1,0 en el 401). 26 marcas y 10 piezas eléctricas. **Ninguna toca «NO LE CONTESTE»** (lo comprueba una prueba) |
| `mundo/Muebles.ts` | Las piezas provisionales ocultas liberan sus búferes de la GPU (defecto que venía de M16) |
| `herramientas/texturas/` (nuevo) | `derivarTexturas.py` (Blender en segundo plano, una semilla por parte) y `LEEME.md` (procedencia, licencia, hashes de los zips, proceso y memoria). `medir401.mjs` (vistas techo, puerta y baño) y `medirTiron401.mjs`, actualizados |
| `pruebas/recorridos/realismo401.spec.ts` (nuevo) | 5 recorridos (§2) |
| `cambioPiso.spec.ts`, `apartamento401.spec.ts` | Esperan a que termine la carga antes de medir la memoria; fijan el «salto a las once» del reloj |

No toqué `estructura.txt`, los respaldos, Vitest, la red, B3–B7, la lógica de El Inquilino ni el informe de Codex.
No agregué dependencias. `Juego.ts` sigue en 700 líneas. Los archivos con CRLF siguen igual.

## 2. Resultados [VERIFICADO]

- **Tipos:** `typecheck` y `typecheck:tests`, 0 errores.
- **Build:** 0 errores, 278 módulos, `index` 1 243,53 kB, y las 22 texturas en `dist/`.
- **`realismo401.spec.ts`: 5/5.**
  1. La silueta del televisor está al derecho (lo comprueba por píxeles). El fondo del menú no lo hace sonar; en la
     partida sí suena.
  2. Al bajar a otro piso, las imágenes de los modelos y de las fotos se cierran una vez y ninguna se cierra en uso.
     Al volver, las nuevas están vivas. La memoria queda en 287 geometrías y 100 texturas en tres viajes.
  3. Un GLB con los bytes de una imagen corrompidos deja el mueble provisional.
  4. Los acabados:
     - las fotos puestas en sus 4 materiales, sin programas nuevos al quitarlas y devolverlas;
     - desgaste y lo eléctrico presentes, y nada sobre la frase del baño;
     - se camina abriendo las puertas con E: baño, dormitorio y salida;
     - al destruir, vuelven las procedurales.
  5. Sin red para las fotos, quedan las procedurales y el juego sigue.
- **Recorridos relacionados: 32/32** sobre el código final: 401, cambio de piso, llaves, Piso 4 y su guion, ritmo,
  encierro del 402, guardado, dificultad, ratón libre y modo creador. Colisiones, interacciones, guardado y narrativa
  quedan intactos.
- **Dos defectos que encontré al validar, ya corregidos:**
  - **Texturas huérfanas de 0 × 0** al cambiar de piso (defecto mío). El material de sombras compartido de three
    guardaba el último `map` dibujado y volvía a subir la foto ya cerrada. `olvidarTextura()` lo evita, también en los
    modelos.
  - **Geometrías de piezas ocultas** que venían de M16.

  Con los dos arreglos, `cambioPiso` da 287 y 100 al salir y tras dos viajes. Detalle en las evidencias, §3.
- **Rendimiento** (Intel UHD, 1280 × 720, sin límite; ±10 % entre corridas):
  - **Media:** 81–156 FPS; el peor cuadro medio es de 12,3 ms (puerta), contra 10,0 ms antes.
  - **Baja:** 236–438 FPS.
  - **Costo por cuadro:** en algunas vistas baja el FPS (reloj 132 → 95, oeste 116 → 92). Una prueba A/B en la misma
    sesión no mostró diferencia, así que no lo atribuyo con certeza, pero tampoco lo descarto: **hasta unos 2 ms por
    cuadro en Media**.
  - **Por cuadro:** +8 a +13 dibujos, +1 100 triángulos, +14 texturas y +3 programas.
  - **Memoria estimada de las fotos:** 9,2 MB en Baja y 32,5 MB en Media.
- **Tirón:** el primer vistazo a la sala llega a 32–37 ms en un solo cuadro (26,5 en M16). Las demás vistas quedan
  en 18–23 ms, como antes.

## 3. Riesgos y límites

- **Luz (§4), hecho a medias:**
  - Hecho:
    - sombras de contacto (calcomanías bajo los muebles y en las esquinas);
    - hollín sobre los bombillos y rosetas;
    - la respuesta de la linterna, con normales y rugosidad reales que dan brillo rasante en las baldosas y relieve
      en las juntas.
  - Sin hacer:
    - no retoqué la exposición ni el contraste (las capturas no muestran oscuridad excesiva; el dormitorio quedó más
      claro);
    - no agregué luz nueva ni toqué «Reducir destellos» ni la precompilación de M16.
- **Costo por cuadro y tirón de la sala:** los dos son medibles (§2). Siguen dentro de 60 FPS en este portátil, pero
  quedan por optimizar.
- **Android sin probar en un equipo físico:** no medí los 30 FPS ni la memoria. Baja ya usa texturas de 512.
- **El paso del 401 cambió de parqué a granito.** Es coherente con la baldosa y lo oye la criatura un poco menos.
  Que lo juzgue el creador.
- **La carpeta `Poly Haven/` tiene mal el nombre:** los cuatro zips usados son de ambientCG. La licencia es la misma
  en la práctica (CC0), pero la procedencia queda escrita como es.
- **Mediciones:** los contadores de tareas largas no sirven en modo sin límite (es contrapresión de la GPU). La
  herramienta de capturas se colgó 2 veces en la vista «baño» en Baja y no volvió a pasar.
- **CL-04 sigue abierto:** no corrí Vitest ni B8, por orden de M17.

## 4. Propuestas [PROPUESTA]

1. Que el creador recorra el 401 y diga:
   - si el papel, las baldosas, el techo y las manchas se sienten «Colombia, años 70–80, abandonado»;
   - si la suciedad está bien dosificada;
   - si le convence el paso en granito.
2. Bajar el tirón de la sala y el costo por cuadro. Lo primero sería medir por separado:
   - el sombreador de variación;
   - la mezcla de las calcomanías;
   - la primera subida de las fotos.
3. Probar en un Android real.
4. Que Codex revise:
   - `olvidarTextura` (la versión en 0 tras `dispose`);
   - la cola de fotos de `AcabadosAntiguos`;
   - CX-09, CX-10 y CX-11.
5. Usar el 401 como referencia para los demás apartamentos: `antiguo: true` y marcas y eléctricos en el mapa.

## 5. Para Codex

- `TexturasFoto.olvidarTextura`: `dispose()` y luego `version = 0`. Así three no vuelve a subir una textura soltada
  aunque el material de profundidad compartido la siga apuntando (uniforme `map` sin refrescar; el cambio de `map`
  no fuerza un programa nuevo en three 0.186).
- `AcabadosAntiguos.actualizar` hace una cosa por fotograma (`initTexture` o `aplicarFoto`) y solo cuando no hay un
  modelo por preparar.
- `Mueble.ponerModelo` dispone la geometría de las piezas ocultas. La caja de colisión usa los datos de CPU.
