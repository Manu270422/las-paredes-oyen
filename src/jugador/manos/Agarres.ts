// Aquí está de dónde agarra la mano lo que se mueve: la perilla o el canto de una puerta, un cajón, la hoja de un ropero, una llave de
// paso. Solo pregunta dónde está ese punto ahora; no empuja nada.
import { Vector3 } from 'three';
import type { Puerta } from '../../mundo/Puerta';

/** Lo que tengo cogido y se mueve: dónde está ahora en el mundo, y cuánto ha dado vuelta sobre sí mismo (una llave de paso). */
export interface Agarre {
  punto(v: Vector3): Vector3;
  vuelta(): number;
}

/** Una pieza de mueble, como la conoce la mano: a dónde va, dónde se toca y qué cuelga del nodo que se mueve. */
export interface Pieza {
  hacia?: number;
  readonly objeto?: { readonly parent: { readonly rotation: { readonly z: number } } | null };
  puntoInteraccion?(v: Vector3): Vector3;
}

export function cogerPieza(pieza: Pieza): Agarre | null {
  const nodo = pieza.objeto?.parent;
  if (!nodo || !pieza.puntoInteraccion) return null;
  const antes = nodo.rotation.z;
  return { punto: (v) => pieza.puntoInteraccion!(v), vuelta: () => nodo.rotation.z - antes };
}

/** La hoja de una puerta: la perilla de mi lado; o, si la empujo, la palma un poco más adentro y más arriba. */
export function cogerHoja(puerta: Puerta, ojos: Vector3, empujo: boolean): Agarre {
  const { hoja } = puerta;
  hoja.geometry.boundingBox ?? hoja.geometry.computeBoundingBox();
  const { min, max } = hoja.geometry.boundingBox!;
  hoja.updateWorldMatrix(true, false);
  const lado = hoja.worldToLocal(ojos.clone()).z < 0 ? -1 : 1;
  const sitio = new Vector3(max.x - (empujo ? 0.2 : 0.09), min.y + (empujo ? 1.16 : 1), lado * (empujo ? 0.03 : 0.07));
  return {
    punto: (v) => {
      hoja.updateWorldMatrix(true, false);
      return hoja.localToWorld(v.copy(sitio));
    },
    vuelta: () => 0,
  };
}
