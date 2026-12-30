// Aquí está lo que se mira en el Piso 2 sin llevárselo (M27). Cada cosa deja una línea flotando: lo que se ve, no lo que significa.
// BORRADOR (2026-12-27): estos textos los revisa el creador.
import type { DefParteMueble } from '../../mundo/datos/TiposMapa';
import type { DefExaminable } from '../TiposPiso';

export const EXAMINABLES: Record<string, DefExaminable> = {
  // Todas las respuestas del libro son iguales porque son la misma.
  sello_201: {
    modelo: 'ninguno',
    texto: 'Mirar el sello',
    linea: 'Un sello de caucho: «SON LAS TUBERÍAS». Mandó hacer un sello.',
  },
  tablero_201: {
    modelo: 'ninguno',
    texto: 'Mirar el tablero de las llaves',
    linea: 'Las llaves de todos, menos una. El gancho del ascensor está vacío.',
  },
  // Rosalba.
  jaula_203: {
    modelo: 'ninguno',
    texto: 'Mirar la jaula',
    linea: 'La jaula, abierta. El canario se fue primero.',
  },
  lista_203: {
    modelo: 'ninguno',
    texto: 'Leer el papelito de la nevera',
    linea: '«Arroz. Alpiste. Cambiar la chapa.» Lo último, subrayado.',
  },
  // Hernando.
  tapones_202: {
    modelo: 'ninguno',
    texto: 'Mirar los tapones',
    linea: 'Algodón y cera. Con todo y los colchones, dormía con los oídos tapados.',
  },
  catre_202: {
    modelo: 'ninguno',
    texto: 'Mirar la cama',
    linea: 'Dormía en el puro alambre. Su colchón también está en la pared.',
  },
};

// Lo que se abre: el archivador de los pisos (los rótulos dicen de cuál es cada cajón) y el ropero de Rosalba. No todos dicen algo.
export const PARTES: Readonly<Record<'archivador' | 'ropero', Readonly<Record<string, DefParteMueble>>>> = {
  archivador: {
    cajon2: { dice: 'Del tercer piso no quedó ni una carpeta.' },
    cajon3: { dice: 'Quejas del cuarto piso. Todas con el mismo sello.' },
    cajon4: { cerrada: 'Con llave. El rótulo dice «5.º». Este edificio tiene cuatro.' },
  },
  ropero: {
    puertaI: { dice: 'Los rayones vienen de atrás. La madera está levantada hacia acá.' },
  },
};
