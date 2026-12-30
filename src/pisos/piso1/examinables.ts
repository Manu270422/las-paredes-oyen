// Aquí está lo que se examina en el Piso 1 sin llevárselo (tanda 4): dos cosas de la planta baja que cuentan, sin
// explicarlo, cómo el edificio dejó de mirar. Cada una deja una línea flotando (sin panel, sin pausar).
// BORRADOR (2026-10-17): estos textos los revisa el creador.
import type { DefExaminable } from '../TiposPiso';

export const EXAMINABLES: Record<string, DefExaminable> = {
  // En los casilleros del vestíbulo: el correo que nadie volvió a bajar a buscar.
  buzones: {
    modelo: 'ninguno',
    texto: 'Mirar los buzones',
    linea: 'Cartas que nadie recogió desde marzo. La casilla del 402 ya no cierra de tantas.',
  },
  // El televisor chico de la portería: lo que hacía el edificio cuando se oían los gritos del 402.
  televisor_porteria: {
    modelo: 'ninguno',
    texto: 'Mirar el televisor',
    linea: 'Un televisor pequeño, apagado. El volumen quedó en el máximo.',
  },
  // (M28) Las letras del 302 se cayeron: están en el fondo del marco, con las del quinto.
  directorio_edificio: {
    modelo: 'ninguno',
    texto: 'Mirar el directorio',
    linea: 'Al 302 se le cayeron las letras. Nadie las volvió a poner.',
  },
  // Se le acabó marzo y siguió: el edificio está desocupado desde entonces.
  almanaque_porteria: {
    modelo: 'ninguno',
    texto: 'Mirar el almanaque',
    linea: 'Tachó marzo completo. Después siguió contando en la pared.',
  },
  contadores_luz: {
    modelo: 'ninguno',
    texto: 'Mirar los contadores',
    linea: 'Nueve contadores quietos. El del 402 llegó hasta donde dan los números.',
  },
  retrato_senora: {
    modelo: 'ninguno',
    texto: 'Mirar el retrato',
    linea: 'Su señora. La cinta negra tiene seis años de polvo; las flores, no.',
  },
};
