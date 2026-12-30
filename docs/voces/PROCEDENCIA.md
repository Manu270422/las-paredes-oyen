# Procedencia de las voces y los efectos

Sin esta información, un archivo no se publica. El juego se vende en la Play Store: todo debe permitir uso comercial.

## Voces (`public/voces/es/`, 54 archivos)

Todas son sintéticas y se generaron en este computador el 2026-12-25 y el 26 con **Kokoro-82M v1.0** (modelo y voces con licencia
**Apache 2.0**, que permite uso comercial), mezclando varias voces del modelo por personaje. No imitan a una persona real ni
salieron de un servicio en línea. Se entregan limpias: el teléfono, la cinta y la pared los pone el juego.

| Personaje | Voces mezcladas | Archivos |
|---|---|---|
| narrador | em_alex + am_onyx + bm_george | `intro-01`, `intro-02`, `intro-03`, `intro-04`, `intro-05`, `intro-06` |
| rosalba | ef_dora + af_nicole | `intro-07`, `p4-cinta-401`, `rosalba-centro`, `rosalba-repite`, `rosalba-imitada`, `llamada-senora`, `rosalba-mirilla` y `rosalba-no-mirara` (M25) |
| gustavo | em_santa + bm_lewis | `p4-cinta-403`, `gustavo-prueba`, `gustavo-nudillos`, `gustavo-mi-voz`, `inquilino-respira` |
| andres | ef_dora + af_sky, más agudo | `p3-cinta-nino`, `p3-cinta-crecido`, `andres-hoja-301`, `andres-pared`, `andres-habla-por-mi`, `andres-cuenta`, `llamada-tu`, `tel-respirar` |
| hernando | em_alex + im_nicola | `p2-colchones`, `p1-citofono`, `hernando-cobro`, `hernando-colchones`, `llamada-obra` |
| locutor | em_alex + pm_alex | `radio-01`, `radio-02`, `radio-03`, `radio-04` |
| aurelio | em_santa + bm_george | `aurelio-conteste`, `aurelio-no-le-abri`, `aurelio-tuberias`, `aurelio-citofono`, `aurelio-senuelo` |
| ines | ef_dora + bf_emma | `ines-tuberias`, `ines-mijo`, `ines-ya-me-meti`, `ines-cita` e `ines-si-podia` (M26) |
| luzdary | ef_dora + if_sara | `luzdary-cama`, `luzdary-imitada` |
| desconocido | em_alex + bm_daniel + im_nicola | `tel-no-cuelgue`, `tel-alrededor`, `tel-mismas` |
| doctora (M24) | ef_dora + pf_dora | `sg-prueba`, `sg-otro-lado`, `sg-muro` |

### Herramientas, versiones y condiciones

| Pieza | Versión | Licencia | Qué obliga |
|---|---|---|---|
| Modelo [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (hexgrad) | v1.0, `kokoro-v1.0.onnx` `7d5df8ec…3636a6c5` | Apache 2.0 | Nada sobre los audios. Conservar la licencia solo si algún día se reparte el modelo |
| Voces del modelo | v1.0, `voices-v1.0.bin` `bca610b8…9f1fbf7d` | Apache 2.0 | Igual. Ninguna de las 14 usadas aparece marcada con otra licencia en su lista ([VOICES.md](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md)) |
| [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) | 0.6.1 | MIT | Nada sobre los audios |
| onnxruntime | 1.32.0 | MIT | Nada sobre los audios |
| phonemizer | 3.6.0 | **GPL 3.0** | Obliga a quien reparta el programa. **No va en el juego:** solo se usó aquí para generar |

Consultado el 2026-12-25 y el 26. La ficha del modelo dice que se entrenó solo con audio «permissive/non-copyrighted» y que se
puede usar en productos. No exige atribución ni nombra a un titular de los derechos, y su repositorio no trae un archivo LICENSE
ni NOTICE. **El juego lo atribuye igual, desde M25:** en Créditos, «Voces sintéticas: Kokoro-82M, de hexgrad (Apache 2.0)», y un
enlace a `public/licencias.html`, con el texto completo de la licencia, las de las demás piezas del juego y los dos corpus de
entrenamiento que la ficha pide citar (Koniwa `tnc`, CC BY 3.0, y SIWIS, CC BY 4.0).

La ficha es una afirmación de sus autores: no pude auditar sus datos de entrenamiento.

### Por qué no son las del banco original

Las del banco siguen intactas en `recursos-originales/m23/bancos/` (fuera del repositorio) y se comparan en F8. No se
publican por esto, no porque suenen peor (eso lo juzga el creador):

- **Licencia:** salieron de voces de Piper, cada una con la suya:

  | Voz del banco | Licencia declarada | ¿Sirve para vender el juego? |
  |---|---|---|
  | `es_AR-daniela-high` (Rosalba, Luz Dary, una imitación) | CC BY-SA 4.0, afinada desde `lessac` | No la uso: obliga a compartir igual, y `lessac` es solo para investigación |
  | `es_ES-sharvard` | CC BY 3.0 | Sí, con atribución |
  | `es_ES-davefx` | CC0 | Sí |
  | `es_MX-ald` | Unlicense | Sí, según su ficha |
  | `es_ES-carlfm` | Dominio público, según su ficha | Probablemente; sin confirmar |
  | `es_MX-claude-high` | Sin confirmar | No, hasta confirmarla |
- **Efectos grabados encima:** traían la cinta o el teléfono puestos, y el juego los pone otra vez.
- **Se entienden menos:** un transcriptor automático leyó mal tres líneas oficiales («¿Quién es?» como «Bienvenido»).
- **Acento de España** en varias.

## Efectos (`public/audio/`, 17 archivos y su manifiesto)

Salen de `SFX Vol. I`, que según su LEEME el creador generó por síntesis, sin grabaciones de terceros. Se cortaron y
emparejaron con `herramientas/audio/efectos.py`. El timbre del teléfono suma al original una campana sintetizada en el proyecto.

El golpe de la cinta al caer (`caja_cae`, M24) no es un archivo: el juego lo sintetiza (`src/audio/sintesis/RecetasCasa.ts`).

## Sonidos que el juego sintetiza

No son archivos: los calcula el juego al cargar, sin grabaciones ni muestras (`src/audio/sintesis/`). En M25 se sumaron los de
`RecetasJuguetes.ts` (`canica_rueda`, `canica_toca`, `cuerda_cajita`, `nota_cajita` y `nota_muro`).

En M27, trece más, también calculados y sin muestras: los siete de `RecetasGolpes.ts` (los golpes de la mano, del puño y de la llave
en cada material) y los seis de `RecetasMuebles.ts` (cajones y hojas). Obra propia.

## Música

**La canción de la caja de música** (M25): original, ocho compases a tres tiempos escritos nota por nota en
`src/mundo/recuerdos/CajaDeMusica.ts`. No parte de ninguna melodía conocida; no la comparé con un catálogo. **Sí está en el juego.**

**«Una de más»** (M24): pieza original de 1 min 51 s, compuesta nota por nota en `src/creador/MusicaDemo.ts` y sintetizada en el
navegador. No usa grabaciones, muestras, melodías ajenas ni un generador de música. **No está en el juego publicado:** solo se oye
en el modo creador. Hay una copia en `recursos-originales/m24/musica/una-de-mas.wav`.

## Modelo del teléfono

`public/modelos/muebles/telefono_01.glb`: hecho desde cero con `herramientas/modelos/telefono.py` en Blender. Obra propia.

## Modelos del Piso 1 (M28)

`carretilla_01` y `aceite_01`: Poly Haven, **CC0**. Los otros trece: hechos desde cero con código (`herramientas/modelos/piso1.py`),
incluidas sus texturas, las fotografías pintadas y los letreros. Obra propia. M28 no añade sonidos: reutiliza los que había.

## Modelos del Piso 2 (M27)

`pipeta_01`, `silla_verde_01`, `sofa_02` y `sofa_03`: Poly Haven, **CC0**. Los otros doce: hechos desde cero con código
(`herramientas/modelos/piso2.py`), incluidas sus texturas y sus letreros. Obra propia.

## Modelos del 302 (M25)

`cama_hierro_01` y `balon_desinflado_01`: Poly Haven, **CC0**. `colchon_01`, `juguetes_01` y `caja_musica_01`: hechos desde cero
con código en `herramientas/modelos/`, incluidas sus texturas. Obra propia.

## Modelos del 403 (M24)

`escritorio_metal_01`, `estante_metal_01`, `butaco_metal_01` y `estufa_01`: Poly Haven, **CC0** (uso comercial, sin atribución
obligatoria). Hashes y enlaces en [`herramientas/modelos/LEEME.md`](../../herramientas/modelos/LEEME.md).
