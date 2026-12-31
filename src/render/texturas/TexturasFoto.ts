// Aquí cargo las texturas REALES de los apartamentos viejos (M17; el 401 es la referencia): derivadas de originales
// CC0 de ambientCG con herramientas/texturas/derivarTexturas.py (procedencia en herramientas/texturas/LEEME.md).
// Reglas (las mismas de los modelos, ver mundo/modelos/CatalogoModelos.ts):
// - Bajo demanda: un piso las pide al armarse; no se descargan al arrancar el juego.
// - Una sola copia: cada conjunto se comparte; cuento cuántos lo usan y, cuando el último lo suelta (al cambiar de
//   piso), libero la GPU y cierro sus ImageBitmap (una vez cada una).
// - Si una imagen no llega o no se decodifica, el conjunto entero devuelve null: el material se queda con su textura
//   procedural (nunca una mezcla, como un color real con el relieve de otra cosa).
// - Tamaños por calidad (memoria de GPU, RGBA con mipmaps): Baja color 512, relieve y rugosidad 256 (~2.1 MB por
//   material); Media y Ultra color 1024, relieve 512, rugosidad 256 (~7.3 MB por material).
import { ClampToEdgeWrapping, LinearFilter, NoColorSpace, RepeatWrapping, SRGBColorSpace, Texture } from 'three';

/** Cada conjunto de texturas reales. 'suciedad' es el atlas de las marcas (bordes, humedad, goteras...). */
export type IdFoto = 'baldosa' | 'papel' | 'techo' | 'bano' | 'suciedad';

export interface ConjuntoFoto {
  readonly color: Texture;
  /** null en el atlas de suciedad (solo color). */
  readonly normal: Texture | null;
  readonly rugosidad: Texture | null;
}

/** Carpeta dentro de public/ (relativa: el juego se sirve también desde un subdirectorio y desde Android). */
const CARPETA = 'texturas/apartamento/';

/** Los archivos de cada conjunto según el detalle de texturas del perfil (256 = Baja). */
export function archivosFoto(id: IdFoto, tamanoProcedural: number): { color: string; normal: string | null; rugosidad: string | null } {
  const baja = tamanoProcedural <= 256;
  if (id === 'suciedad') return { color: `${CARPETA}suciedad_${baja ? 512 : 1024}.webp`, normal: null, rugosidad: null };
  return {
    color: `${CARPETA}${id}_color_${baja ? 512 : 1024}.webp`,
    normal: `${CARPETA}${id}_normal_${baja ? 256 : 512}.webp`,
    rugosidad: `${CARPETA}${id}_rugosidad_256.webp`,
  };
}

/** Descargo y decodifico una imagen fuera del hilo principal. Lanza si no llega o si no tiene píxeles. */
async function cargarImagen(ruta: string): Promise<ImageBitmap> {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) throw new Error(`No llegó ${ruta} (${respuesta.status})`);
  const blob = await respuesta.blob();
  // Volteada al decodificar: el WebGL no voltea un ImageBitmap (así la fila de arriba de la imagen queda en v = 1).
  const imagen = await createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  if (imagen.width <= 0 || imagen.height <= 0) {
    imagen.close();
    throw new Error(`Imagen vacía: ${ruta}`);
  }
  return imagen;
}

interface Entrada {
  usos: number;
  conjunto: ConjuntoFoto | null;
  liberada: boolean;
  readonly promesa: Promise<ConjuntoFoto | null>;
}

/**
 * Una textura soltada no se vuelve a subir. three puede seguir apuntándola un rato: el material de profundidad de
 * las sombras, compartido, conserva el `map` del último objeto con textura que dibujó, y al primer pase de sombras
 * del piso nuevo la volvería a subir desde una imagen ya cerrada (0 × 0) y quedaría huérfana en la GPU. Con la
 * versión en 0, three liga su textura vacía en lugar de subirla.
 */
export function olvidarTextura(t: Texture): void {
  t.dispose();
  t.version = 0;
}

function liberarConjunto(conjunto: ConjuntoFoto): void {
  for (const t of [conjunto.color, conjunto.normal, conjunto.rugosidad]) {
    if (!t) continue;
    olvidarTextura(t);
    if (t.image instanceof ImageBitmap) t.image.close();
  }
}

export class CatalogoTexturas {
  private readonly entradas = new Map<IdFoto, Entrada>();

  constructor(private readonly cargar: (ruta: string) => Promise<ImageBitmap> = cargarImagen) {}

  /** ¿Cuántos lo están usando? (Para las pruebas.) */
  usos(id: IdFoto): number {
    return this.entradas.get(id)?.usos ?? 0;
  }

  /**
   * Pido un conjunto. Cada `pedir` cuenta un uso, cargue o no: quien pide, suelta (una vez). Devuelve null si alguna
   * imagen falló o si ya lo soltaron antes de que llegara.
   * @param tamanoProcedural el tamaño de las texturas procedurales del perfil (elige los archivos).
   * @param anisotropia la del perfil.
   */
  pedir(id: IdFoto, tamanoProcedural: number, anisotropia: number): Promise<ConjuntoFoto | null> {
    let entrada = this.entradas.get(id);
    if (!entrada) {
      const nueva: Entrada = {
        usos: 0,
        conjunto: null,
        liberada: false,
        promesa: this.armar(id, tamanoProcedural, anisotropia).then(
          (conjunto) => {
            nueva.conjunto = conjunto;
            if (nueva.usos <= 0) this.liberar(nueva);
            return conjunto;
          },
          () => null,
        ),
      };
      entrada = nueva;
      this.entradas.set(id, entrada);
    }
    entrada.usos++;
    const pedida = entrada;
    return pedida.promesa.then((c) => (c && !pedida.liberada && pedida.usos > 0 && this.entradas.get(id) === pedida ? c : null));
  }

  /** Ya no lo uso. Con el último uso, libero su memoria (si todavía está cargando, al llegar). */
  soltar(id: IdFoto): void {
    const entrada = this.entradas.get(id);
    if (!entrada) return;
    entrada.usos--;
    if (entrada.usos > 0) return;
    this.entradas.delete(id);
    this.liberar(entrada);
  }

  private liberar(entrada: Entrada): void {
    if (entrada.liberada || !entrada.conjunto) return;
    entrada.liberada = true;
    liberarConjunto(entrada.conjunto);
  }

  /** Las tres imágenes a la vez; si una falla, cierro las que sí llegaron y no armo nada. */
  private async armar(id: IdFoto, tamanoProcedural: number, anisotropia: number): Promise<ConjuntoFoto> {
    const archivos = archivosFoto(id, tamanoProcedural);
    const rutas = [archivos.color, archivos.normal, archivos.rugosidad];
    const resultados = await Promise.allSettled(rutas.map((r) => (r ? this.cargar(r) : Promise.resolve(null))));
    const imagenes = resultados.map((r) => (r.status === 'fulfilled' ? r.value : undefined));
    if (imagenes.some((i) => i === undefined)) {
      for (const i of imagenes) i?.close();
      throw new Error(`Texturas incompletas: ${id}`);
    }
    const atlas = id === 'suciedad';
    const textura = (imagen: ImageBitmap | null | undefined, color: boolean): Texture | null => {
      if (!imagen) return null;
      const t = new Texture(imagen);
      t.flipY = false;
      t.colorSpace = color && !atlas ? SRGBColorSpace : NoColorSpace;
      if (atlas) {
        // Un atlas de celdas: sin repetir y sin mipmaps (lo de una celda no se mezcla con la vecina a lo lejos;
        // todo es difuso, así que no hay serrucho).
        t.wrapS = t.wrapT = ClampToEdgeWrapping;
        t.generateMipmaps = false;
        t.minFilter = LinearFilter;
      } else {
        t.wrapS = t.wrapT = RepeatWrapping;
        t.anisotropy = anisotropia;
      }
      t.name = `foto-${id}`;
      t.needsUpdate = true;
      return t;
    };
    return { color: textura(imagenes[0], true)!, normal: textura(imagenes[1], false), rugosidad: textura(imagenes[2], false) };
  }
}

/** El catálogo del juego (uno solo: los niveles se arman y se destruyen, las texturas compartidas viven aquí). */
export const catalogoTexturas = new CatalogoTexturas();
