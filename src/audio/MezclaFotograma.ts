// Aquí está lo que el audio hace en cada fotograma de juego: el ambiente sigue a las lámparas, a la tensión del
// director y a mi estrés (cuatro veces por segundo: eso no cambia tan rápido), los sonidos del ambiente siguen mi
// posición, el modo escuchar ajusta la mezcla, en un cuarto acolchado el ambiente casi se apaga, el oyente sigue a
// mis oídos y la oclusión se recalcula.
// Lo saqué de Juego.ts (que tiene un tope de 700 líneas): todo lo que necesita está en el contexto.
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { Nivel } from '../mundo/Nivel';
import { Goteras } from './Goteras';
import { Propagacion } from './Propagacion';

/** Cada cuánto (segundos) actualizo lo que cambia despacio: lámparas, tensión y estrés. */
const CADA_LENTO = 0.25;

export class MezclaFotograma {
  private hastaLento = 0;
  /** El nivel para el que armé la propagación (al cambiar de piso, otra). */
  private nivel: Nivel | null = null;
  private goteras: Goteras | null = null;

  actualizar(dt: number, ctx: ContextoJuego): void {
    const { ambiente, audio, jugador, nivel } = ctx;
    if (nivel !== this.nivel) {
      this.nivel = nivel;
      const propagacion = new Propagacion(nivel.planoSonoro);
      const { goteras } = ctx.piso.mapa;
      this.goteras = goteras ? new Goteras(goteras) : null;
      audio.consultaCamino = (ax, az, bx, bz) => propagacion.camino(ax, az, bx, bz, audio.contexto.currentTime);
    }
    this.hastaLento -= dt;
    if (this.hastaLento <= 0) {
      this.hastaLento = CADA_LENTO;
      ambiente.sincronizarLamparas(nivel.lamparas);
      ambiente.fijarTension(ctx.director.tension);
      ambiente.fijarEstres(jugador.estres);
      ambiente.fijarCallado(ctx.director.ritmo.callado);
      const cuarto = nivel.habitacionEn(jugador.posicion.x, jugador.posicion.z);
      if (cuarto) ambiente.fijarCuarto(cuarto.reverb);
    }
    // Cuando el edificio se calla, se callan también sus crujidos. Las goteras, además, en el descanso propio del ambiente
    // (CX-44): si siguieran cayendo ahí, su silencio delataría al del director. El descanso sí corre: es quien lo termina.
    const callado = ctx.director.ritmo.callado;
    if (!callado) ambiente.actualizar(dt, jugador.posicion.x, jugador.posicion.z, nivel.rejilla, (x, z) => nivel.habitacionEn(x, z));
    if (!callado && !ambiente.descansando) this.goteras?.actualizar(dt, ctx);
    ambiente.seguirParpadeo();
    audio.fijarEscucha(jugador.nivelEscucha);
    audio.fijarAcolchado(nivel.acolchadoEn(jugador.posicion.x, jugador.posicion.z));
    audio.actualizarOyente(jugador.oidos);
    audio.actualizar(dt);
  }
}
