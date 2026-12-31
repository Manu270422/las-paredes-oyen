// Aquí vuelvo texturas de Three.js los píxeles de cada receta (CalculoTexturas): color, relieve (normal map) y
// rugosidad. Más adelante puedo reemplazar cualquier receta por una textura escaneada.
import { CanvasTexture, NoColorSpace, RepeatWrapping, SRGBColorSpace } from 'three';
import type { PixelesConjunto } from './CalculoTexturas';
import { crearLienzoSuelto } from './LienzoSuelto';

export interface ConjuntoTexturas {
  color: CanvasTexture;
  normal: CanvasTexture;
  rugosidad: CanvasTexture;
}

function crearLienzo(tamano: number, datos: Uint8ClampedArray<ArrayBuffer>): HTMLCanvasElement {
  const { lienzo, c } = crearLienzoSuelto(tamano, tamano);
  c.putImageData(new ImageData(datos, tamano, tamano), 0, 0);
  return lienzo;
}

function configurar(textura: CanvasTexture, anisotropia: number, esColor: boolean): CanvasTexture {
  textura.wrapS = RepeatWrapping;
  textura.wrapT = RepeatWrapping;
  textura.anisotropy = anisotropia;
  textura.colorSpace = esColor ? SRGBColorSpace : NoColorSpace;
  textura.needsUpdate = true;
  return textura;
}

/** Las tres texturas de un material, a partir de sus píxeles. */
export function texturasDeConjunto(p: PixelesConjunto, tamano: number, anisotropia: number): ConjuntoTexturas {
  return {
    color: configurar(new CanvasTexture(crearLienzo(tamano, p.color)), anisotropia, true),
    normal: configurar(new CanvasTexture(crearLienzo(tamano, p.normal)), anisotropia, false),
    rugosidad: configurar(new CanvasTexture(crearLienzo(tamano, p.rugosidad)), anisotropia, false),
  };
}
