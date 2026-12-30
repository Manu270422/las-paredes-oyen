// Aquí está el número de cada gesto de la mano (M29). Un gesto puede sonar varias veces mientras dura (la palanca sube y, un segundo
// después, el contacto salta), y sigue siendo uno solo: quien me escucha de cerca (EstadoInvestigando) cuenta gestos, no sonidos.
let ultimo = 0;

/** Un gesto nuevo: uno por cada vez que el jugador toca algo. */
export const nuevoGesto = (): number => ++ultimo;
