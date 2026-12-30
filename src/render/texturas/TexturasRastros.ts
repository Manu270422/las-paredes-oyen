// Aquí convierto en textura el lienzo de un rastro (lo pinta LienzoRastro).
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { DefRastro } from '../../pisos/TiposPiso';
import { claveRastro, lienzoRastro } from './LienzoRastro';
import { lienzosGuardados } from './LienzosGuardados';

/** Pinto un rastro y lo convierto en textura. `escala` sigue la calidad de las texturas del juego. */
export function texturaRastro(def: DefRastro, escala: number, anisotropia: number): CanvasTexture {
  // El dibujo depende solo de la declaración y la escala: lo pinto una vez por partida (ver LienzosGuardados).
  const [lienzo] = lienzosGuardados(claveRastro(def, escala), () => [lienzoRastro(def, escala)]);
  const textura = new CanvasTexture(lienzo);
  textura.colorSpace = SRGBColorSpace;
  textura.anisotropy = anisotropia;
  return textura;
}
