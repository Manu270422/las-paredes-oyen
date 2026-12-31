// Aquí están los trabajos pesados de la carga que son pura cuenta: pintar texturas, letreros y rastros, y sintetizar
// sonidos. Cada uno se pide con datos y devuelve bloques de números, así que lo puede hacer un obrero (otro hilo) o,
// si no hay obreros, la página misma: el resultado es el mismo.
import { calcularImpulso } from '../audio/sintesis/Impulsos';
import { RECETAS_SONIDO } from '../audio/sintesis/RecetasSonidos';
import type { IdSonido } from '../audio/TiposAudio';
import type { TipoReverb } from '../mundo/datos/TiposMapa';
import type { DefRastro } from '../pisos/TiposPiso';
import { calcularConjunto } from '../render/texturas/CalculoTexturas';
import { lienzoRastro } from '../render/texturas/LienzoRastro';
import { PIEZAS_EXTERIOR, type PiezaExterior, type Pintura } from '../render/texturas/PintorExterior';
import { lienzoEtiquetasCitofono, lienzoRotulo, lienzosPlaca } from '../render/texturas/PintorLetreros';
import { RECETAS, type IdTextura } from '../render/texturas/RecetasTexturas';

export type Trabajo =
  | { tipo: 'conjunto'; id: IdTextura; tamano: number }
  | { tipo: 'sonido'; id: IdSonido; tasa: number }
  | { tipo: 'impulso'; espacio: TipoReverb; tasa: number }
  | { tipo: 'rastro'; def: DefRastro; escala: number }
  | { tipo: 'placa'; texto: string; proporcion: number; fraccion: number }
  | { tipo: 'rotulo'; texto: string; fraccion: number }
  | { tipo: 'citofono'; rotulos: string[]; proporcion: number }
  | { tipo: 'exterior'; pieza: PiezaExterior; pintura: Pintura };

/** Un dibujo (RGBA, ancho × alto) o un sonido (muestras; alto = 1). */
export interface Bloque {
  ancho: number;
  alto: number;
  datos: Uint8ClampedArray<ArrayBuffer> | Float32Array<ArrayBuffer>;
}

/** Los píxeles de unos lienzos recién pintados. */
function leer(lienzos: HTMLCanvasElement[]): Bloque[] {
  return lienzos.map((l) => {
    const c = l.getContext('2d') as CanvasRenderingContext2D;
    return { ancho: l.width, alto: l.height, datos: c.getImageData(0, 0, l.width, l.height).data as Uint8ClampedArray<ArrayBuffer> };
  });
}

export function hacerTrabajo(t: Trabajo): Bloque[] {
  switch (t.tipo) {
    case 'conjunto': {
      const p = calcularConjunto(RECETAS[t.id], t.tamano);
      return [p.color, p.normal, p.rugosidad].map((datos) => ({ ancho: t.tamano, alto: t.tamano, datos }));
    }
    case 'sonido': {
      const receta = RECETAS_SONIDO[t.id];
      return Array.from({ length: receta.variantes }, (_, v) => {
        const datos = receta.generar(t.tasa, v) as Float32Array<ArrayBuffer>;
        return { ancho: datos.length, alto: 1, datos };
      });
    }
    case 'impulso':
      return calcularImpulso(t.espacio, t.tasa).map((datos) => ({ ancho: datos.length, alto: 1, datos }));
    case 'rastro':
      return leer([lienzoRastro(t.def, t.escala)]);
    case 'placa':
      return leer(lienzosPlaca(t.texto, t.proporcion, t.fraccion));
    case 'rotulo':
      return leer([lienzoRotulo(t.texto, t.fraccion)]);
    case 'citofono':
      return leer([lienzoEtiquetasCitofono(t.rotulos, t.proporcion)]);
    case 'exterior':
      return leer(PIEZAS_EXTERIOR[t.pieza](t.pintura));
  }
}
