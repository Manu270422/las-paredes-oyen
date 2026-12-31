// Aquí apaga la radio (M28). Vino porque suena; llega, la escucha con la cabeza ladeada, alarga la mano, la apaga y se queda
// oyendo lo que queda. Después sigue con lo suyo.
// Es una parte de «investigando», no un estado: cualquier cosa va primero (una caza, el jugador a dos metros, otro ruido) y la mano
// se recoge a medio camino. Si la interrumpen, al volver sigue por donde iba: la radio no la entretiene para siempre.
// No le dice dónde estoy: no gira hacia mí ni recuerda nada nuevo. Y solo toca lo que alcanza de verdad: ni a través de un
// muro, ni en una zona que sigue cerrada.
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { Ruido } from '../../nucleo/Eventos';
import { aleatorio } from '../../utilidades/Matematicas';
import type { Entidad } from '../Entidad';

/** Lo que la escucha antes de tocarla, y lo que se queda en silencio después (s). */
export const ESCUCHA: readonly [number, number] = [5, 8];
export const SILENCIO: readonly [number, number] = [4, 6.5];
/** Interrumpida, al volver la escucha al menos esto (s). */
const AL_VOLVER = 1.2;
/** Hasta dónde llega su mano sin dar otro paso, desde sus pies (m). */
const LLEGA = 1.3;
/** Con el dedo ya en la perilla: lo que tarda en girarla y en recoger la mano (s). */
const GIRA = 0.35;
const RECOGE = 0.7;
/** Un ruido a esto del aparato es del aparato (m). */
const SUYO = 0.3;

export class ApagarRadio {
  private fase: 'nada' | 'escucha' | 'alarga' | 'silencio' = 'nada';
  private falta = 0;
  /** Lo que le quedaba por escuchar cuando la interrumpieron. */
  private quedaba: number | null = null;

  get enCurso(): boolean {
    return this.fase !== 'nada';
  }

  /** Acabo de llegar: ¿vine por una radio que suena y la tengo a mano? */
  empezar(entidad: Entidad, ctx: ContextoJuego): boolean {
    const { radio } = ctx.nivel;
    const r = entidad.memoria.ultimoRuido;
    if (!radio?.estaEncendida || !r || !this.esSuyo(r, ctx)) return false;
    const p = radio.perilla;
    const { x, z } = entidad.posicion;
    if (Math.hypot(p.x - x, p.z - z) > LLEGA || entidad.vedado(p.x, p.z, ctx) || ctx.nivel.consultaOclusion(x, z, p.x, p.z) > 0) return false;
    this.fase = 'escucha';
    this.falta = this.quedaba ?? aleatorio(...ESCUCHA);
    this.quedaba = null;
    entidad.atiende = { x: p.x, z: p.z };
    return true;
  }

  /** ¿Ese ruido es la radio que vine a apagar? */
  esSuyo(ruido: Pick<Ruido, 'x' | 'z'>, ctx: ContextoJuego): boolean {
    const p = ctx.nivel.radio?.objeto.position;
    return p !== undefined && Math.hypot(ruido.x - p.x, ruido.z - p.z) < SUYO;
  }

  /** Un fotograma. Devuelve false cuando ya terminó: sigo buscando. */
  actualizar(entidad: Entidad, ctx: ContextoJuego, dt: number): boolean {
    const { radio } = ctx.nivel;
    if (this.fase === 'nada' || !radio) return false;
    entidad.pose = 'escuchar';
    entidad.velocidadActual = 0;
    this.falta -= dt;
    // La apagó él, o se ahogó sola, antes de que yo llegara a tocarla: me quedo oyendo.
    if (this.fase !== 'silencio' && !radio.estaEncendida) this.callo(entidad);
    const p = radio.perilla;
    if (this.fase !== 'silencio') entidad.mirarHacia(p.x, p.z, dt, 2.4);
    if (this.fase === 'escucha' && this.falta <= 0) {
      this.fase = 'alarga';
      this.falta = GIRA;
      entidad.modelo.alcanzar(p, radio.frente);
    } else if (this.fase === 'alarga') {
      // El tiempo de girarla cuenta desde que la toca.
      if (entidad.modelo.alcance < 1) this.falta = GIRA;
      else if (this.falta <= 0) {
        radio.callar(ctx);
        this.callo(entidad);
      }
    } else if (this.fase === 'silencio' && this.falta <= 0) {
      this.fase = 'nada';
      return false;
    }
    return true;
  }

  private callo(entidad: Entidad): void {
    this.fase = 'silencio';
    this.falta = aleatorio(...SILENCIO) + RECOGE;
    this.quedaba = null;
    entidad.atiende = null;
    entidad.modelo.soltar();
  }

  /** Algo va primero: suelto lo que estaba haciendo. */
  interrumpir(entidad: Entidad): void {
    if (this.fase === 'escucha' || this.fase === 'alarga') this.quedaba = this.fase === 'escucha' ? Math.max(AL_VOLVER, this.falta) : AL_VOLVER;
    this.fase = 'nada';
    entidad.atiende = null;
    entidad.modelo.soltar();
  }

  /** Otra visita: lo que llevaba no cuenta. */
  olvidar(): void {
    this.quedaba = null;
  }
}
