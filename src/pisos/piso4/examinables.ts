// Aquí está lo que se examina en el Piso 4 sin llevárselo.
import type { DefExaminable } from '../TiposPiso';

export const EXAMINABLES: Record<string, DefExaminable> = {
  // Junto a la puerta del 401, por dentro. Lo escribió doña Rosalba para quien se quedara cuidándola: nadie se quedó.
  aviso_401: {
    modelo: 'ninguno',
    texto: 'Leer el papel',
    linea: 'Con letra de señora: «Cierre siempre. Si tocan, no abra. Y no mire.»',
  },
};
