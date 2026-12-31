// Un obrero de la carga: recibe un trabajo, lo hace en su hilo y devuelve los bloques sin copiarlos.
import { hacerTrabajo, type Bloque, type Trabajo } from './Trabajos';

export interface Pedido {
  n: number;
  trabajo: Trabajo;
}

export interface Respuesta {
  n: number;
  bloques: Bloque[] | null;
  error?: string;
}

const yo = self as unknown as { onmessage: ((e: MessageEvent<Pedido>) => void) | null; postMessage(r: Respuesta, transferir?: Transferable[]): void };

yo.onmessage = (e) => {
  const { n, trabajo } = e.data;
  try {
    const bloques = hacerTrabajo(trabajo);
    // Un búfer repetido (dos variantes iguales) no se puede transferir dos veces.
    yo.postMessage({ n, bloques }, [...new Set(bloques.map((b) => b.datos.buffer))]);
  } catch (causa) {
    yo.postMessage({ n, bloques: null, error: String(causa) });
  }
};
