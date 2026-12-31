// El coro (M27): la segunda historia que no pide nadie. En cada piso hubo alguien que golpeaba una pared para que lo oyeran, a su
// manera, y nadie contestó. Si se les contesta, uno por uno, al final se los oye juntos por el tubo de la portería, y bajan.
//
// Es la primera que cruza de un piso a otro: aquí está lo que comparten los cuatro mapas (cómo golpea cada quien y su bandera).
// Las banderas `coro:…` no se repiten en ningún otro lado: cada una queda en su piso, y el 1 pregunta por todas
// (Progreso.pasoAlgunaVez). Lo que se dice en voz alta ya estaba en los papeles: «ella golpea con los nudillos» (la cinta del
// 403), «si es así, por partes, soy yo; él no sabe contar» (la nota de Andrés), «son las tuberías» (Hernando) y «el único que
// todavía contesta» (la carta del 203).
// BORRADOR (2026-12-27): estos textos los revisa el creador.
import type { DefManera, DefVozTubo } from '../mundo/datos/TiposMapa';

export const CORO = {
  rosalba: 'coro:rosalba',
  andres: 'coro:andres',
  hernando: 'coro:hernando',
  aurelio: 'coro:aurelio',
  todos: 'coro:todos',
} as const;

/** Tres, con los nudillos, pasito: para no molestar. */
export const ROSALBA: DefManera = { sonido: 'toque_muro', tono: 1.06, volumen: 0.8, golpes: [[0, 0.72], [0.46, 0.64], [0.92, 0.56]] };
/** Por partes, de una mano pequeña: dos, y cuando ya parece que no viene más, otro. */
export const ANDRES: DefManera = { sonido: 'toque_muro', tono: 1.34, volumen: 0.72, golpes: [[0, 0.6], [0.4, 0.58], [1.75, 0.72]] };
/** El puño, seguido, cada vez más fuerte. No es una llamada: quiere salir. */
export const HERNANDO: DefManera = {
  sonido: 'puno_muro',
  tono: 1,
  volumen: 0.95,
  golpes: [[0, 0.55], [0.31, 0.6], [0.6, 0.66], [0.9, 0.72], [1.18, 0.8], [1.45, 0.88], [1.71, 0.96], [1.96, 1]],
};
/** Con la llave, contra el tubo: dos, y dos. Como quien anuncia que hay alguien abajo. */
export const AURELIO: DefManera = { sonido: 'llave_tubo', tono: 1, volumen: 0.8, golpes: [[0, 0.8], [0.2, 0.58], [1.02, 0.8], [1.22, 0.58]] };

/** De arriba hacia abajo, como se oyen por el tubo del Piso 1. */
export const VOCES: readonly DefVozTubo[] = [
  { bandera: CORO.rosalba, manera: ROSALBA, pisos: 3, tubo: 'por el tubo, desde el cuarto piso: tres golpes, pasito', baja: 'en la escalera, muy arriba: tres golpes, pasito' },
  { bandera: CORO.andres, manera: ANDRES, pisos: 2, tubo: 'por el tubo, desde el tercero: dos golpes, y otro', baja: 'en la escalera, en el tercero: dos golpes, y otro' },
  { bandera: CORO.hernando, manera: HERNANDO, pisos: 1, tubo: 'por el tubo, desde el segundo: un puño, sin parar', baja: 'en la escalera, un piso arriba: un puño contra el muro' },
  { bandera: CORO.aurelio, manera: AURELIO, pisos: 0, tubo: 'el tubo, aquí mismo: dos, y dos', baja: 'en la portería: la llave contra el tubo' },
];

/** Lo que a veces contesta en cualquier muro del edificio. */
export const CONTESTA = { suena: 'un golpe, dentro del muro' };
