// Aquí está lo que se piensa al abrir los muebles del Piso 1 (M28): el correo que nadie bajó a buscar, lo que un portero guarda en
// tres cajones y en su taquilla, y la caja de la luz. Los que no están aquí también se abren: solo que no dicen nada.
// BORRADOR (2026-12-28): estos textos los revisa el creador.
import type { DefParteMueble } from '../../mundo/datos/TiposMapa';

type Partes = Readonly<Record<string, DefParteMueble>>;

/** Los tubos del vestíbulo: con la palanca arriba alumbran un segundo. */
const TUBOS = ['vestibulo1', 'vestibulo2', 'vestibulo3', 'vestibulo4'] as const;

export const PARTES: Readonly<Record<'buzones' | 'escritorio' | 'taquilla' | 'llavero' | 'ropero' | 'contadores' | 'valvula', Partes>> = {
  buzones: {
    b303: { dice: 'Un periódico enrollado. Es de marzo.' },
    abajoD: { dice: 'Un paquete para el 302. Nadie lo reclamó.' },
  },
  escritorio: {
    cajon1: { dice: 'Pastillas para dormir. Las cajas están sin abrir.' },
    cajon2: { dice: 'La camisa del uniforme, doblada. Y una foto de los dos.' },
  },
  taquilla: { puertaI: { dice: 'El uniforme de gala. Los zapatos están embolados.' }, puertaD: { dice: 'Con esa llave de tubo contestaba.' } },
  llavero: { puerta: { dice: 'Casi todos los ganchos están vacíos. Por dentro anotó a quién no contestarle.' } },
  ropero: { puertaI: { dice: 'Un solo abrigo. La otra mitad la dejó libre.' } },
  contadores: { palanca: { detrasDe: 'tapa', despierta: TUBOS } },
  valvula: { rueda: { dice: 'Aire. Hace meses que por aquí no sube agua.' } },
};
