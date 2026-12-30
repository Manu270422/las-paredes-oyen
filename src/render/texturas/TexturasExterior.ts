// Aquí armo las texturas de afuera del edificio (C4: la calle; rehechas en M32): la fachada, el muro del lote, los letreros, el
// asfalto, el andén, la valla de obra y el halo de los faroles (las pinta PintorExterior). Van con el lienzo 2D (rectángulos,
// degradados, trazos), no píxel por píxel como las recetas de adentro: afuera todo se ve de noche y entre la niebla, y pintarlas
// así tarda milisegundos. Quedan guardadas (LienzosGuardados): si el piso se vuelve a armar, solo se suben otra vez a la GPU.
//
// Casi todas traen dos lienzos: el color y la rugosidad (en gris: negro = espejo, blanco = mate). Con la rugosidad brilla el farol
// en un vidrio y no en el pañete; los charcos y los reflejos del suelo los pone render/SueloMojado.
import { CanvasTexture, NoColorSpace, RepeatWrapping, SRGBColorSpace } from 'three';
import { lienzosGuardados } from './LienzosGuardados';
import { ATLAS_FACHADA, AVISOS, CELDA, claveExterior, PIEZAS_EXTERIOR, type Aviso, type PiezaExterior, type Pintura } from './PintorExterior';

export { ATLAS_FACHADA };

export interface TexturasSuperficie {
  color: CanvasTexture;
  rugosidad: CanvasTexture;
}

function textura(l: HTMLCanvasElement, esColor: boolean, anisotropia: number, repetir: boolean): CanvasTexture {
  const t = new CanvasTexture(l);
  if (repetir) {
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
  }
  t.anisotropy = anisotropia;
  t.colorSpace = esColor ? SRGBColorSpace : NoColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Los lienzos de una pieza: los que ya pintó el taller, o los pinto ahora. */
const lienzosDe = (pieza: PiezaExterior, p: Pintura): HTMLCanvasElement[] => lienzosGuardados(claveExterior(pieza, p), () => PIEZAS_EXTERIOR[pieza](p));

/** Una superficie con color y rugosidad: el atlas de la fachada no se repite; el muro, el asfalto y el andén, sí. */
export function texturasExterior(pieza: 'fachada' | 'muro' | 'asfalto' | 'anden', p: Pintura, anisotropia: number): TexturasSuperficie {
  const [color, rugosidad] = lienzosDe(pieza, p);
  const repetir = pieza !== 'fachada';
  return { color: textura(color, true, anisotropia, repetir), rugosidad: textura(rugosidad, false, anisotropia, repetir) };
}

/** Solo color: los letreros, la valla de obra (se repite) y el halo de una lámpara entre la niebla (para un sprite que suma luz). */
export function texturaExterior(pieza: 'avisos' | 'valla' | 'halo', p: Pintura, anisotropia: number): CanvasTexture {
  return textura(lienzosDe(pieza, p)[0], true, anisotropia, pieza === 'valla');
}

/** Las coordenadas (u0, v0, u1, v1) de una celda del atlas, con un píxel de margen para que no sangre la vecina. */
export function celdaAtlas(columna: number, fila: number): [number, number, number, number] {
  const W = CELDA * ATLAS_FACHADA.columnas;
  const H = CELDA * ATLAS_FACHADA.filas;
  const m = 1;
  const u0 = (columna * CELDA + m) / W;
  const u1 = ((columna + 1) * CELDA - m) / W;
  // El lienzo va de arriba abajo; la textura, de abajo arriba (flipY).
  const v1 = 1 - (fila * CELDA + m) / H;
  const v0 = 1 - ((fila + 1) * CELDA - m) / H;
  return [u0, v0, u1, v1];
}

/** Las coordenadas de un letrero en su lienzo. */
export function recorteAviso(cual: Aviso): [number, number, number, number] {
  const [x, y, w, h] = AVISOS[cual];
  return [x / 1024, 1 - (y + h) / 512, (x + w) / 1024, 1 - y / 512];
}
