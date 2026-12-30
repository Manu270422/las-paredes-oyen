// Aquí están los ECOS: algo que el edificio aprendió de memoria y repite una sola vez, desde un punto del piso, cuando
// llevo un rato en el lugar indicado. Son ambiente: no hacen ruido para ella, no abren nada y no hacen falta. Cada piso
// dice cuáles tiene (el motor no sabe qué dicen). Nunca suenan mientras ella está afuera, mientras mido, escondido, con el
// teléfono o la cinta, ni con una escena pendiente: ahí mandan las señales de verdad, y una voz de mentira encima sería
// una trampa. Tampoco mientras el edificio está callado (director/Ritmo.ts): cada eco abre su propio silencio.
import { CONFIG } from '../config/ConfiguracionJuego';
import type { ContextoJuego } from '../nucleo/ContextoJuego';

export interface Eco {
  readonly id: string;
  /** Dónde tengo que estar. */
  readonly habitacion: string;
  /** Segundos ahí (seguidos, con todo en calma) antes de que se oiga. */
  readonly tras: number;
  readonly si?: (ctx: ContextoJuego) => boolean;
  readonly texto: string;
  /** De dónde sale (celdas; altura en metros). */
  readonly punto: { readonly x: number; readonly y: number; readonly altura?: number };
  readonly duracion?: number;
}

const ESTRES = 0.12;

export class Ecos {
  private cuenta = 0;
  private lugar = '';

  constructor(private readonly ecos: readonly Eco[]) {}

  reiniciar(): void {
    this.cuenta = 0;
    this.lugar = '';
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    const lugar = ctx.memoria.habitacionActual ?? '';
    if (lugar !== this.lugar || ctx.entidad.estado !== 'paredes' || ctx.grabadora.midiendo || ctx.jugador.refugio || ctx.nivel.ocupado || ctx.nivel.enEscena(ctx.progreso)) this.cuenta = 0;
    this.lugar = lugar;
    this.cuenta += dt;
    if (ctx.director.ritmo.callado) return;
    for (const eco of this.ecos) {
      if (eco.habitacion !== lugar || this.cuenta < eco.tras || ctx.progreso.tiene(`eco:${eco.id}`) || !(eco.si?.(ctx) ?? true)) continue;
      ctx.progreso.marcarSilencioso(`eco:${eco.id}`);
      ctx.director.ocurrio();
      const posicion = { x: eco.punto.x * CONFIG.celda, y: eco.punto.altura ?? 1.3, z: eco.punto.y * CONFIG.celda };
      ctx.bus.emit('subtitulo', { texto: eco.texto, duracion: eco.duracion ?? 3.5, tipo: 'voz', posicion });
      ctx.jugador.sumarEstres(ESTRES);
      return;
    }
  }
}
