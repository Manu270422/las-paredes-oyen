// Aquí está la figura cubierta que cambia de sitio (M20): una sábana con forma de persona que ya vi, y que al volver a
// mirar está en otro lugar del cuarto. Nunca se mueve a la vista, no suena y nadie lo anuncia: queda la duda.
//
// Es un mueble, no la criatura: no camina, no oye, no persigue, no hace ruido, no pasa por el director ni usa su azar
// (el suyo es el decorativo), y nada del juego la trata como a ella. Solo ocupa los sitios que el mapa le da, elegidos
// lejos de puertas, pistas y pasos; y antes de ponerla vuelvo a comprobar que ahí no haya nadie ni nada.
import { Vector3 } from 'three';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { cuerpoEnVista, puntoIluminado } from '../director/Visibilidad';
import { aleatorioDecorado, azarDecorado } from '../utilidades/Aleatorio';
import { CONFIG } from '../config/ConfiguracionJuego';
import { GRADOS } from '../utilidades/Matematicas';
import type { Mueble } from './Muebles';
import type { DefMueble } from './datos/TiposMapa';

type Sitio = NonNullable<DefMueble['sitios']>[number];

/** Tengo que haberla visto bien (de cerca, con luz) este tiempo (s) para que el cambio signifique algo. */
const VISTA = 0.7;
const CERCA = 6;
/** Entre un cambio y otro (s), y cuántos como mucho desde que cargo el piso. */
const PAUSA: [number, number] = [75, 170];
const MAXIMO = 3;
/** Cuánto tiene que llevar fuera de mi vista (s), y a qué distancia de mí deben quedar el sitio que deja y el nuevo (m). */
const SIN_MIRAR = 1.2;
const DISTANCIA = 2.4;
/** Medio ancho de la figura (m), para mirar sus bordes y no solo su centro. */
export const MEDIO_FIGURA = 0.32;

export class FiguraInquieta {
  private readonly sitios: readonly Sitio[];
  private actual = 0;
  private vista = 0;
  private sinMirar = 0;
  private falta = 0;
  private veces = 0;
  private readonly punto = new Vector3();

  constructor(
    private readonly mueble: Mueble,
    def: DefMueble,
    private readonly todos: readonly Mueble[],
  ) {
    this.sitios = [{ x: def.x, y: def.y, rot: def.rot ?? 0 }, ...(def.sitios ?? [])];
    this.restablecer();
  }

  /** Cuántas veces cambió desde que cargué el piso (para las pruebas). */
  get cambios(): number {
    return this.veces;
  }

  restablecer(): void {
    this.actual = 0;
    this.vista = 0;
    this.sinMirar = 0;
    this.veces = 0;
    // La primera vez no tarda tanto: basta con haberla visto y darle la espalda un rato.
    this.falta = aleatorioDecorado(18, 45);
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    const p = this.mueble.objeto.position;
    // Si otro la escondió, no la toco.
    if (this.veces >= MAXIMO || !this.mueble.objeto.visible) return;
    const j = ctx.jugador.posicion;
    if (this.aLaVista(ctx, p.x, p.z)) {
      this.sinMirar = 0;
      if (Math.hypot(j.x - p.x, j.z - p.z) < CERCA && puntoIluminado(ctx, p.x, 1.2, p.z)) this.vista += dt;
      return;
    }
    this.sinMirar += dt;
    if (this.vista < VISTA) return;
    this.falta -= dt;
    if (this.falta > 0 || this.sinMirar < SIN_MIRAR || !this.momento(ctx)) return;
    const libres = this.sitios.map((_, i) => i).filter((i) => i !== this.actual && this.sirve(ctx, this.sitios[i]));
    if (libres.length === 0 || Math.hypot(j.x - p.x, j.z - p.z) < DISTANCIA) {
      this.falta = 4;
      return;
    }
    this.mover(libres[Math.floor(azarDecorado() * libres.length)]);
  }

  /** Nunca encima de un momento del juego: midiendo, con ella afuera o con el director llevando la escena. */
  private momento(ctx: ContextoJuego): boolean {
    return !ctx.grabadora.midiendo && !ctx.entidad.fisica;
  }

  private mover(i: number): void {
    const s = this.sitios[i];
    const o = this.mueble.objeto;
    o.position.set(s.x * CONFIG.celda, o.position.y, s.y * CONFIG.celda);
    o.rotation.y = s.rot * GRADOS;
    this.mueble.recalcularCaja();
    this.actual = i;
    this.veces++;
    this.vista = 0;
    this.sinMirar = 0;
    this.falta = aleatorioDecorado(PAUSA[0], PAUSA[1]);
  }

  /** ¿Se ve algo de ella puesta ahí? Miro el centro y los bordes, con un margen generoso. */
  private aLaVista(ctx: ContextoJuego, x: number, z: number): boolean {
    return cuerpoEnVista(ctx, x, z, MEDIO_FIGURA);
  }

  /** El sitio está libre: fuera de mi vista, lejos de mí, y sin tocar un muro ni otro mueble. */
  private sirve(ctx: ContextoJuego, s: Sitio): boolean {
    const p = this.punto.set(s.x * CONFIG.celda, 0, s.y * CONFIG.celda);
    const j = ctx.jugador.posicion;
    if (Math.hypot(j.x - p.x, j.z - p.z) < DISTANCIA || this.aLaVista(ctx, p.x, p.z)) return false;
    const r = ctx.nivel.rejilla;
    for (const [dx, dz] of [[MEDIO_FIGURA, MEDIO_FIGURA], [-MEDIO_FIGURA, MEDIO_FIGURA], [MEDIO_FIGURA, -MEDIO_FIGURA], [-MEDIO_FIGURA, -MEDIO_FIGURA]]) if (r.esMuro(r.aCelda(p.x + dx), r.aCelda(p.z + dz))) return false;
    return !this.todos.some((m) => m !== this.mueble && m.caja && p.x + MEDIO_FIGURA > m.caja.minX && p.x - MEDIO_FIGURA < m.caja.maxX && p.z + MEDIO_FIGURA > m.caja.minZ && p.z - MEDIO_FIGURA < m.caja.maxZ);
  }
}
