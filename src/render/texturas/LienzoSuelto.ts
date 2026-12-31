// Aquí creo lienzos 2D que sirven en los dos lados: en la página (un <canvas>) y en los obreros de la carga
// (OffscreenCanvas: allá no hay documento). Los pintores usan esto y no saben en qué hilo están.
//
// Siempre por SOFTWARE (`willReadFrequently`): se pintan una vez y se leen para volverlos textura. Con la aceleración
// por defecto, cada lienzo pasaba por la GPU de ida y de vuelta, y en el emulador de Android eso dejaba el proceso
// gráfico lento para toda la sesión: enlazar los mismos sombreadores tardaba 6 veces más, y cambiar de piso en M20
// congelaba 1–2 s en vez de 0,5 (medido en M21). En un Realme C55 no se notó la diferencia.

export interface LienzoSuelto {
  lienzo: HTMLCanvasElement;
  c: CanvasRenderingContext2D;
}

const opciones: CanvasRenderingContext2DSettings = { willReadFrequently: true };

export function crearLienzoSuelto(ancho: number, alto: number): LienzoSuelto {
  if (typeof document === 'undefined') {
    // Un OffscreenCanvas pinta igual que un <canvas>: para los pintores es el mismo tipo.
    const suelto = new OffscreenCanvas(ancho, alto);
    const c = suelto.getContext('2d', opciones) as OffscreenCanvasRenderingContext2D | null;
    if (!c) throw new Error('No pude crear un contexto 2D en un obrero.');
    return { lienzo: suelto as unknown as HTMLCanvasElement, c: c as unknown as CanvasRenderingContext2D };
  }
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const c = lienzo.getContext('2d', opciones);
  if (!c) throw new Error('No pude crear un contexto 2D para las texturas.');
  return { lienzo, c };
}
