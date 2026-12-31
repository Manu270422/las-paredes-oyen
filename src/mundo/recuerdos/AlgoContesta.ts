// Aquí está lo que a veces contesta cuando golpeo un muro cualquiera (M27). Casi nunca pasa nada. Muy de vez en cuando, un rato
// después, un golpe: uno, da igual cuántos di yo. Y viene de donde ELLA está de verdad, dentro de las paredes: quien ponga
// atención aprende algo cierto. No lo pide nadie, no lo explica nadie, y se agota.
import type { Object3D } from 'three';
import type { Golpe } from '../../interaccion/Golpear';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { aleatorioDecorado, azarDecorado } from '../../utilidades/Aleatorio';
import type { DefRecuerdos } from '../datos/TiposMapa';
import type { Calma, Recuerdo } from './Recuerdos';
import { otroVaPrimero } from './Turno';

const PROBABLE = 0.35;
/** Tiene que haber sido una llamada, no un golpe suelto: al menos dos, sin pausas más largas que esta (s). */
const SEGUIDOS = 2.2;
const TARDA: [number, number] = [2.8, 6.5];
/** Más cerca es otra cosa; más lejos no se oiría (m). */
const DISTANCIA: [number, number] = [2.5, 16];
const VECES = 2;

export class AlgoContesta implements Recuerdo {
  readonly id = 'contesta';
  readonly objetos: readonly Object3D[] = [];
  private golpes = 0;
  private ultimo = -100;
  private falta: number | null = null;
  private forzado = false;

  constructor(private readonly def: NonNullable<DefRecuerdos['contesta']>) {}

  alGolpear(g: Golpe, ctx: ContextoJuego): void {
    this.falta = null;
    if (g.material !== 'muro' && g.material !== 'hueco') return;
    this.golpes = g.cuando - this.ultimo < SEGUIDOS ? this.golpes + 1 : 1;
    this.ultimo = g.cuando;
    const agotado = ctx.progreso.tiene(`recuerdo:contesta${VECES}`);
    if (this.golpes < 2 || (!this.forzado && (agotado || azarDecorado() > PROBABLE))) return;
    this.falta = SEGUIDOS + aleatorioDecorado(TARDA[0], TARDA[1]);
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    if (this.falta === null) return;
    if (!calma.quieto || otroVaPrimero(ctx)) {
      this.falta = null;
      return;
    }
    if ((this.falta -= dt) > 0) return;
    this.falta = null;
    if (!this.forzado && !calma.turno) return;
    const { x, z } = ctx.entidad.posicion;
    const j = ctx.jugador.posicion;
    const d = Math.hypot(x - j.x, z - j.z);
    if (d < DISTANCIA[0] || d > DISTANCIA[1]) return;
    this.forzado = false;
    let n = 1;
    while (ctx.progreso.tiene(`recuerdo:contesta${n}`)) n++;
    ctx.progreso.marcarSilencioso(`recuerdo:contesta${n}`);
    ctx.audio.reproducir('puno_muro', { posicion: { x, y: 1.3, z }, dentroPared: true, volumen: 0.95, tono: 0.82, reverb: 0.5, distanciaReferencia: 3.2, decorativo: true });
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.suena, x, z });
    ctx.jugador.sumarEstres(0.18);
    calma.gastar();
  }

  restablecer(): void {
    this.golpes = 0;
    this.ultimo = -100;
    this.falta = null;
    this.forzado = false;
  }

  apurar(): void {
    this.forzado = true;
  }
}
