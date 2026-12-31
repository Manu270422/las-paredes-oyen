# Texturas reales de los apartamentos viejos (M17)

Los cuartos marcados `antiguo` en el mapa (hoy el 401: sala, dormitorio y baño) usan texturas derivadas de
fotografías escaneadas, en lugar de las procedurales: papel de colgadura sobre revoque y ladrillo, baldosa de granito,
azulejo roto y techo de pintura vieja, más un atlas de marcas (bordes, humedad, goteras, grietas, hollín, sombras de
contacto, chorreos, moho y desprendimientos). El código que las carga está en `src/render/texturas/TexturasFoto.ts`;
el que las pone en el mundo, en `src/mundo/AcabadosAntiguos.ts` y `src/mundo/Desgaste.ts`.

## Procedencia y licencia

**Ojo:** aunque los zips están en la carpeta `Poly Haven/`, estos cuatro **no son de Poly Haven** sino de
[ambientCG](https://ambientcg.com). Lo delata el formato del paquete (`<Nombre>_4K-PNG.zip`, con `NormalGL`, `NormalDX`,
`.mtlx`, `.usdc` y `.tres`), y lo confirmé en sus páginas (2026-12-23). Licencia: **CC0 1.0 Universal**, la de todo
ambientCG (https://docs.ambientcg.com/license/). Permite copiar, modificar y distribuir, también con fines
comerciales y dentro de un videojuego, sin pedir permiso y sin atribución obligatoria. Igual la dejamos en los créditos
si el creador quiere: «Created using <asset> from ambientCG.com, licensed under the Creative Commons CC0 1.0 Universal
License».

| Original (ambientCG) | Página | Lo que hace en el juego | Zip original (SHA-256) |
|---|---|---|---|
| Tiles110 (terrazo beige, ca. 1.85 × 1.85 m) | https://ambientcg.com/view?id=Tiles110 | `baldosa_*`: el piso de baldosa de granito (6 × 6 baldosas de 31 cm) | `7f7df8bf…3f2de` |
| PaintedPlaster013 (pintura naranja sobre revoque y ladrillo) | https://ambientcg.com/view?id=PaintedPlaster013 | `papel_*`: el relieve y las manchas del papel; el hueco del atlas (revoque y ladrillo) | `0a4048cf…cdee2a` |
| PaintedPlaster007 (pintura amarilla descascarada) | https://ambientcg.com/view?id=PaintedPlaster007 | `techo_*`: el techo (repintado a blanco hueso viejo); el desprendimiento del techo del atlas | `1b3e4419…3ac3f6` |
| Tiles133D (azulejo blanco roto y sucio) | https://ambientcg.com/view?id=Tiles133D | `bano_*`: muros y piso del baño | `cb9e75a2…6c3e` |

Hashes completos de los zips:

```text
7f7df8bf0c9794b21cc17afcf783861968ab02190d16773085d613ee3ec3f2de  Tiles110_4K-PNG.zip
0a4048cfe5b97a73dc3b30b7d9d81d0b49ee968d8f5f48d551029d7754cdee2a  PaintedPlaster013_4K-PNG.zip
1b3e441da11977cff451d577f3d6b521da4323d6adf5321c864217a3b90ac3f6  PaintedPlaster007_4K-PNG.zip
cb9e75a2162c45474c3ad1d6f17901e788b5b72147d63456bdfc14c9cb6d6c3e  Tiles133D_4K-PNG.zip
```

Los zips (4K, 140–260 MB cada uno) **no se suben** (`Poly Haven/` está en `.gitignore`) y **no se modifican**: se
extraen a una carpeta temporal fuera del repositorio solo los mapas que se usan (`Color`, `NormalGL`, `Roughness`,
`AmbientOcclusion`), y se deriva de la copia.

## Cómo se derivan

Con Blender (trae numpy y guarda WebP; el proyecto no suma dependencias):

```bash
# 1) Extraer (Windows: el tar de Windows, el de Git Bash falla con estos zips)
C:/Windows/System32/tar.exe -xf "Poly Haven/Tiles110_4K-PNG.zip" Tiles110_4K-PNG_Color.png Tiles110_4K-PNG_NormalGL.png ...
# 2) Derivar (todas las partes, o solo algunas: piso pared techo bano atlas)
blender --background --factory-startup --python herramientas/texturas/derivarTexturas.py -- <fuentes> public/texturas/apartamento
```

Lo que hace `derivarTexturas.py` (determinista: cada parte tiene su semilla):

- **Reducción** de 4096 a 1024/512/256 por promedio exacto de bloques (filtro de caja), y renormalización de las
  normales. Las normales son las `NormalGL` (convención de three.js). En la baldosa, la reducción dejaba las juntas
  (unos 11 px a 4K) casi planas: a su normal le devuelvo la pendiente (×3 en la de 512, ×4 en la de 256).
- **Baldosa:** un poco más apagada y gris, la oclusión marcada en las juntas, rugosidad 0.42–0.97 (ya no brilla).
- **Papel de colgadura:** dibujado aquí (franjas de 3 cm cada 13.25 cm, florecitas de cuatro pétalos, rollos de 53 cm
  con sus uniones, desteñido), con las manchas de la pintura original, amarilleo y suciedad suaves. El relieve del
  revoque queda a un 35 % (el papel lo tapa). **El papel que se repite está entero**: los desprendimientos van como
  marcas puestas a mano (repetidos cada 2.12 m se leían como un estampado).
- **Techo:** la pintura amarilla pasa a blanco hueso viejo; tampoco tiene huecos (van en marcas), y su relieve se aplana
  donde el original tenía huecos.
- **Baño:** el original está «destruido» (23 de 144 baldosas caídas): oscurecía tanto que la frase «NO LE CONTESTE» no
  se leía. Se reparan con copias de baldosas sanas y quedan 5 caídas.
- **Atlas de marcas** (`suciedad_*`, 4 × 3 celdas): generado con ruido periódico, salvo los dos desprendimientos, que son
  el hueco más grande de PaintedPlaster013 y 007 guardado como factor de multiplicación (lo de abajo dividido por lo de
  encima). Blanco = no cambia nada: la capa solo oscurece. **Redibujado en M18:** grietas del ancho de un pelo que se
  quiebran a tirones y se ramifican, goteras de contorno irregular con varias mareas (dos dibujos de cada una), moho en
  colonias, y desprendimientos menos oscuros. Solo cambió `suciedad_*`; el resto de los archivos es de M17.

## Archivos, tamaños y memoria

| Calidad | Color | Relieve | Rugosidad | Memoria de GPU (RGBA + mipmaps) | Descarga |
|---|---|---|---|---|---|
| Baja | 512 | 256 | 256 | ~2.1 MB por material × 4 + atlas 512×384 (0.8 MB) ≈ **9.2 MB** | ~0.3 MB |
| Media y Ultra | 1024 | 512 | 256 | ~7.3 MB por material × 4 + atlas 1024×768 (3.1 MB) ≈ **32.5 MB** | ~0.8 MB |

Total en el repositorio: 22 archivos WebP, ~0.88 MB. Las texturas se piden al armar el piso, se suben a la GPU de a una
por fotograma, y se liberan (con sus ImageBitmap cerrados) al dejar el piso. Para comparar: las procedurales de Media
(512) ocupan ~63 MB y viven toda la partida.
