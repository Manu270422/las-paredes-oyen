// Aquí vuelvo texturas los letreros de un piso (los pinta PintorLetreros): la placa de latón con el
// número de un apartamento y la cifra pintada con plantilla en un muro. NO brillan (nada de texto luminoso flotando): son colores
// para un material normal, así que solo se leen cuando les llega luz, sobre todo la de la linterna.
import { CanvasTexture, NoColorSpace, SRGBColorSpace } from 'three';
import { lienzosGuardados } from './LienzosGuardados';
import { claveCitofono, clavePlaca, claveRotulo, lienzoEtiquetasCitofono, lienzoRotulo, lienzosPlaca } from './PintorLetreros';

/** Con poca anisotropía la placa se emborrona en cuanto se mira de lado. Son pocas texturas: sale barato. */
const ANISOTROPIA = 4;

function textura(lienzo: HTMLCanvasElement, esColor = true): CanvasTexture {
  const t = new CanvasTexture(lienzo);
  t.colorSpace = esColor ? SRGBColorSpace : NoColorSpace;
  t.anisotropy = ANISOTROPIA;
  return t;
}

/** Las dos texturas de una placa: el color y el mapa de material (rugosidad en verde, metal en azul). */
export interface TexturasPlaca {
  color: CanvasTexture;
  material: CanvasTexture;
}

/**
 * La placa de latón gastado de un apartamento: oxidada en manchas, más sucia hacia los bordes (donde
 * nadie limpia), con dos tornillos y el número GRABADO (oscuro, con el canto de abajo brillando).
 * `proporcion` es alto / ancho de la placa; `fraccionCifras`, qué parte del alto ocupan las cifras.
 *
 * El surco de las cifras es mugre MATE y sin metal (mapa de material): así el reflejo de la linterna de
 * cerca cae sobre el latón y no sobre los números. Antes compartían material y de cerca se veían grises.
 */
export function texturaPlaca(texto: string, proporcion: number, fraccionCifras: number): TexturasPlaca {
  // El dibujo se pinta una vez por partida (ver LienzosGuardados): al volver a un piso, solo se sube otra vez.
  const [color, material] = lienzosGuardados(clavePlaca(texto, proporcion, fraccionCifras), () => lienzosPlaca(texto, proporcion, fraccionCifras));
  return { color: textura(color), material: textura(material, false) };
}

/**
 * Una cifra pintada con plantilla sobre un muro: pintura crema descascarada (el muro se ve por los
 * huecos) y un par de chorreones. Fondo TRANSPARENTE: el material la recorta (alphaTest).
 * La cifra ocupa `fraccionCifras` del alto del lienzo.
 */
export function texturaRotulo(texto: string, fraccionCifras: number): CanvasTexture {
  const [lienzo] = lienzosGuardados(claveRotulo(texto, fraccionCifras), () => [lienzoRotulo(texto, fraccionCifras)]);
  return textura(lienzo);
}

/**
 * La tira de papel de un citófono de portería: los nombres de sus botones escritos a mano, uno por renglón, en papel
 * amarillento detrás del plástico. Un renglón por rótulo, de arriba abajo (el mismo orden de los botones).
 */
export function texturaEtiquetasCitofono(rotulos: readonly string[], proporcionRenglon: number): CanvasTexture {
  const [lienzo] = lienzosGuardados(claveCitofono(rotulos, proporcionRenglon), () => [lienzoEtiquetasCitofono(rotulos, proporcionRenglon)]);
  return textura(lienzo);
}
