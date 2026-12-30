// Aquí paso el estado del juego al HUD en cada fotograma: lo que puedo usar (el indicador y el botón táctil),
// el aire, la energía, la batería, la medición y el contador de FPS. No decido nada: solo leo y paso.
import type { Interactuable } from '../../interaccion/Interactuable';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { HUD } from './HUD';

/** Más rápido que esto (m/s) voy de paso: el botón no se enciende contra cada muro. */
const DE_PASO = 0.7;

export function alimentarHUD(hud: HUD, ctx: ContextoJuego, enfocado: Interactuable | null, dtReal: number, soloMirar: boolean): void {
  const { entrada, jugador, linterna, grabadora } = ctx;
  const texto = enfocado ? enfocado.texto(ctx) : null;
  const callado = enfocado?.callado ?? false;
  // Lo que se puede hacer pero no se dice (golpear un muro): solo el botón, tenue, y no mientras voy de paso.
  entrada.tactil.fijarInteraccionDisponible(texto !== null && !(callado && jugador.rapidez > DE_PASO), texto ?? '', callado);
  entrada.tactil.fijarEstadoBoton('agacharse', jugador.agachado);
  entrada.tactil.fijarEstadoBoton('linterna', linterna.encendida);
  hud.actualizar({
    interaccion: callado ? null : texto,
    interaccionDiscreta: enfocado?.discreto ?? false,
    aire: jugador.respiracion.aire,
    aguantando: jugador.respiracion.aguantando,
    energia: jugador.estamina,
    bateria: linterna.bateria,
    linterna: linterna.encendida,
    medicion: grabadora.midiendo ? grabadora.progresoMedicion : null,
    dtReal,
    soloMirar,
    escalaResolucion: ctx.renderizador.escalaResolucion,
    ratonLibre: entrada.modo === 'teclado' && !entrada.teclado.bloqueado,
  });
}
