// Aquí está lo que se oye en el 402 (M19): detrás del muro, muy apagado, un televisor a todo volumen. Es lo que hicieron
// los vecinos cuando oían lo que pasaba ahí («todos subimos el volumen del televisor», dice la carta). Cuando me pongo a
// grabar se calla, y después de medir no vuelve.
// Es ambiente: no hace ruido para la criatura, no la imita, no dice dónde está ella y no cambia ninguna regla. El tono es
// parejo y bajo a propósito: nada en él se parece a un paso, un golpe o una voz.
import { CONFIG } from '../config/ConfiguracionJuego';
import type { FuenteSonido } from '../audio/FuenteSonido';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { DefMapa } from './datos/TiposMapa';

const VOLUMEN = 0.075;

export class RumorVecinos {
  private fuente: FuenteSonido | null = null;
  /** La grabadora pegada al muro lo deja atrás (EscuchaMuro). */
  apartado = false;

  constructor(
    private readonly def: NonNullable<DefMapa['rumor']>,
    /** Si alguien contestó lo que había debajo, tampoco vuelve (la bandera del enigma). */
    private readonly callaCon: string | null = null,
  ) {}

  get suena(): boolean {
    return this.fuente !== null && !this.fuente.terminada;
  }

  actualizar(ctx: ContextoJuego, apartamento: string | undefined): void {
    const callado = this.apartado || ctx.progreso.tiene(this.def.termina) || (this.callaCon !== null && ctx.progreso.tiene(this.callaCon));
    const debe = apartamento === this.def.apartamento && !ctx.grabadora.midiendo && !callado;
    if (!debe) {
      if (this.fuente) this.callar(ctx.grabadora.midiendo ? 0.25 : 1.2);
      return;
    }
    if (this.suena) return;
    const C = CONFIG.celda;
    // Medio tono de velocidad: lo agudo de la estática se pierde, como a través de un muro.
    this.fuente = ctx.audio.reproducir('estatica_tv', { bus: 'ambiente', posicion: { x: this.def.x * C, y: 1.2, z: this.def.y * C }, bucle: true, volumen: VOLUMEN, tono: 0.42, reverb: 0.6, decorativo: true });
  }

  callar(fundido: number): void {
    this.fuente?.detener(fundido);
    this.fuente = null;
  }
}
