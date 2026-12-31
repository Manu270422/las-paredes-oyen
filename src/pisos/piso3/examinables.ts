// Aquí está lo que se examina en el Piso 3 sin llevárselo: las cosas de Andrés en el 302. Cada una deja una
// línea flotando (sin panel, sin pausar): lo que se ve, no lo que significa.
import type { DefExaminable } from '../TiposPiso';

export const EXAMINABLES: Record<string, DefExaminable> = {
  // Recostado junto a las rayas de estatura: con él lo medían. Arriba hay rayas que nadie numeró.
  medidor_302: {
    modelo: 'palo',
    texto: 'Mirar el palo de escoba',
    linea: 'Un palo de escoba marcado con lápiz. Las últimas rayas no tienen número.',
  },
  // En el piso del dormitorio: en esa casa no se podía hacer ruido.
  carrito_302: {
    modelo: 'carrito',
    texto: 'Mirar el carrito',
    linea: 'Un carrito de plástico. Le arrancaron las ruedas para que no hiciera ruido.',
  },
  // Pegado en la sala, encima del sofá: lo que Andrés dibujaba de la pared de su cuarto.
  dibujo_302: {
    modelo: 'dibujo',
    texto: 'Mirar el dibujo',
    linea: 'Un niño de palitos y, detrás, alguien muy alto sin cara. Abajo dice: «el que mide».',
  },
  // (M25) Rayadas en el papel, encima de la cama. Lo midieron acostado, dormido: «empieza por los pies».
  rayas_302: {
    modelo: 'ninguno',
    texto: 'Mirar las rayas',
    linea: 'Rayas a la altura del colchón, de los pies a la almohada. Las últimas siguen de largo.',
  },
  // La fila contra la pared.
  juguetes_302: {
    modelo: 'ninguno',
    texto: 'Mirar los juguetes',
    linea: 'Al tambor le metieron trapos. Al oso lo abrieron, le sacaron el pito y lo volvieron a coser.',
  },
  // De la noche en que lo llevaron porque no dormía (la cinta del 403, y la cita de la carta). Se la puso al oso.
  manilla_302: {
    modelo: 'manilla',
    texto: 'Leer la manilla del oso',
    linea: 'Una manilla de hospital: «Clínica S. Gabriel. Andrés, 6 años. 3.er piso». Se la puso al oso.',
  },
  // --- La sala de doña Inés, la modista del 301 (M26) ---
  maniqui_301: {
    modelo: 'ninguno',
    texto: 'Mirar la camisa',
    linea: 'Una camisa de colegio, talla ocho. Las mangas llegan al piso, y les dejó tela para alargarlas más.',
  },
  maquina_301: {
    modelo: 'ninguno',
    texto: 'Mirar la máquina de coser',
    linea: 'Otra manga, a medio coser. Al lado, las medidas del niño: 41, 44, 52, 71, 103.',
  },
  puestos_301: {
    modelo: 'ninguno',
    texto: 'Mirar la mesa servida',
    linea: 'Dos puestos. El pequeño está servido y nadie lo tocó.',
  },
  foto_301: {
    modelo: 'ninguno',
    texto: 'Mirar la foto',
    linea: 'Diciembre, en el pasillo. La mano en el hombro del niño no es de nadie de la foto.',
  },
  vestido_301: {
    modelo: 'ninguno',
    texto: 'Mirar el vestido',
    linea: 'Un vestido con el ruedo a medio coger. En el papelito: «Luz Dary, 302. Para el sábado».',
  },
  maleta_301: {
    modelo: 'ninguno',
    texto: 'Mirar la maleta',
    linea: 'Una maleta hecha, para el quinto piso. Nunca la subió.',
  },
  platos_301: {
    modelo: 'ninguno',
    texto: 'Mirar los platos',
    linea: 'Falta un plato azul. Guardó los pedazos.',
  },
};
