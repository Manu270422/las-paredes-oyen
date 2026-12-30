// Estado "RETIRADA": vuelve a las paredes... o eso parece.
// A veces es una FALSA retirada: se oyen sus pasos alejándose, pero el cuerpo
// se queda quieto en la oscuridad unos segundos. Si el jugador ilumina ese
// rincón, lo encuentra ahí, de pie, esperando. Y si camina junto a ella en
// la oscuridad creyendo que se fue, lo siente.
// Nunca se hunde en la pared mientras algo de su cuerpo pudiera estarse viendo (B5, director/Visibilidad.ts): ni al llegar, ni al
// cumplirse el tiempo, ni al terminar la espera de una falsa. Si la miran, se queda. Y si la duda dura (está pegada a mi
// espalda y no tiene por dónde irse), pregunto por su cuerpo como está, no por el espacio que podría ocupar (CX-36).
// Y quieta no es un mueble (B6): no elige un umbral ni la marca de la grabación para esperar, y si él se le viene encima mientras
// la mira, lo siente.
import { CONFIG } from '../../config/ConfiguracionJuego';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { Ruido } from '../../nucleo/Eventos';
import type { Entidad } from '../Entidad';
import type { EstadoIA } from '../TiposIA';
import { aleatorio } from '../../utilidades/Matematicas';
import { podriaVerse, suCuerpoPodriaVerse } from '../../director/Visibilidad';

/** Cada cuántos segundos, quieta a la vista, vuelvo a buscar por dónde irme. */
const REPLANEAR = 1.5;
/** Lo que tiene que llevar su cuerpo sin asomar, ni un dedo, para darse por no vista cuando por el sitio todavía hay duda (s). */
const SIN_ASOMAR = 1.2;
/** Quieta a la vista: lo que tiene que acercarse él, ya a distancia de sentirlo, para que sea venírsele encima (m). */
const ENCIMA = 0.2;

export class EstadoRetirada implements EstadoIA {
  readonly nombre = 'retirada' as const;
  private falsa = false;
  /** Falsa retirada: lo que falta de la espera (s). null: todavía no empieza. */
  private esperando: number | null = null;
  private limite = 12;
  /** Quieta a la vista y sin adónde ir: cada tanto vuelvo a mirar si él se apartó y ya puedo irme. */
  private replanear = 0;
  /** Lo que lleva su cuerpo sin asomar (s). */
  private sinAsomar = 0;
  /** A cuánto estaba él hace un momento, y lo que se me ha venido encima (m). */
  private aCuanto = 0;
  private encima = 0;

  entrar(entidad: Entidad, ctx: ContextoJuego): void {
    this.falsa = Math.random() < 0.35;
    this.esperando = null;
    this.limite = 12;
    this.replanear = REPLANEAR;
    this.sinAsomar = 0;
    this.aCuanto = entidad.distanciaAlJugador(ctx);
    this.encima = 0;
    entidad.contarAcercamiento(true);
    entidad.pose = 'caminar';
    // El camino que traía (el de Investigando iba hacia el ruido, el de la caza hacia él) ya no sirve: seguirlo era
    // volver hacia el jugador (hallazgo del 2026-10-18 en el vestíbulo del Piso 1).
    entidad.olvidarCamino();
    this.planear(entidad, ctx);
  }

  salir(entidad: Entidad): void {
    entidad.contarAcercamiento(false);
  }

  /** Adónde me retiro. Nunca por un camino que me acerque a él (ver Entidad.irSinAcercarme). */
  private planear(entidad: Entidad, ctx: ContextoJuego): void {
    // Busco un rincón lejos del jugador y fuera de su vista, como siempre...
    const j = ctx.jugador.posicion;
    const dx = entidad.posicion.x - j.x;
    const dz = entidad.posicion.z - j.z;
    const largo = Math.hypot(dx, dz) || 1;
    const { rejilla } = ctx.nivel;
    const salida = entidad.buscarPuntoSalida(entidad.posicion.x + (dx / largo) * 4, entidad.posicion.z + (dz / largo) * 4, ctx, 5, 6, undefined, (x, z) => ctx.nivel.dePaso.estorba(rejilla.aCelda(x), rejilla.aCelda(z)) || podriaVerse(ctx, x, z));
    // ...pero solo voy si el camino no pasa junto a él (fuera de la vista también es detrás de él, o del otro lado de
    // la única puerta del cuarto, que él tapa). Si no, me alejo por donde pueda; acorralada, me quedo quieta.
    if (salida && entidad.irSinAcercarme(salida.x, salida.z, ctx)) return;
    entidad.retirarseSinAcercarme(ctx, 5);
  }

  actualizar(entidad: Entidad, ctx: ContextoJuego, dt: number): void {
    this.limite -= dt;
    if (this.esperando !== null) {
      // Falsa retirada: quieto, de pie en la oscuridad.
      if (entidad.distanciaAlJugador(ctx) < ctx.dificultad.radioPresencia && ctx.jugador.rapidez > 0.12) {
        entidad.cazar('presencia', ctx);
        return;
      }
      this.esperando -= dt;
      entidad.pose = 'quieto';
      entidad.velocidadActual = 0;
      // Se cumplió la espera. Si él se volvió a mirarla, sigue ahí de pie, y lo siente si se mueve cerca (sin repetir los pasos).
      if (this.esperando <= 0 && this.oculta(entidad, ctx, dt)) this.hundirse(entidad, ctx);
      return;
    }
    const resultado = entidad.avanzar(dt, CONFIG.entidad.velocidadRetirada, ctx);
    const p = entidad.posicion;
    // Llegué (o no tengo adónde ir) y él todavía me ve: me quedo quieta. Hundirme ahora sería desaparecer delante de él.
    // Si él se mueve, quizá ya pueda irme: lo vuelvo a mirar cada tanto.
    const quieta = resultado === 'llego' || resultado === 'sin-camino';
    const oculto = (quieta || this.limite <= 0) && this.oculta(entidad, ctx, dt);
    const seLeViene = this.seLeViene(entidad, ctx);
    if (quieta && !oculto) {
      entidad.pose = 'quieto';
      if (seLeViene) {
        entidad.cazar('presencia', ctx);
        return;
      }
      this.replanear -= dt;
      if (this.replanear <= 0) {
        this.replanear = REPLANEAR;
        this.planear(entidad, ctx);
      }
    }
    else if (!quieta) {
      // Encontró por dónde irse: camina, no se desliza (H-09).
      entidad.pose = 'caminar';
      if (this.limite > 0) this.sinAsomar = 0;
    }
    if (oculto) {
      // Para una falsa hace falta un rincón: donde estorbaría no se queda a esperar, se va de verdad.
      if (this.falsa && !entidad.estorbo(ctx)) {
        this.esperando = aleatorio(10, 18);
        this.sinAsomar = 0;
        // Pasos que se alejan... pero no es ella la que se aleja.
        const j = ctx.jugador.posicion;
        const dx = p.x - j.x;
        const dz = p.z - j.z;
        const largo = Math.hypot(dx, dz) || 1;
        for (let i = 0; i < 5; i++) {
          const d = 3 + i * 1.6;
          ctx.audio.reproducir('paso_entidad', {
            bus: 'entidad',
            posicion: { x: p.x + (dx / largo) * d, y: 0.1, z: p.z + (dz / largo) * d },
            volumen: 0.5 - i * 0.08,
            retraso: 0.4 + i * 0.75,
          });
        }
      } else {
        this.hundirse(entidad, ctx);
      }
    }
  }

  /**
   * Quieta delante de él: si camina hacia mí, a distancia de sentirlo, se acabó. Apartarse en silencio siempre se puede, y
   * quedarse mirándome, también.
   */
  private seLeViene(entidad: Entidad, ctx: ContextoJuego): boolean {
    const d = entidad.distanciaAlJugador(ctx);
    this.encima = d < ctx.dificultad.radioPresencia && ctx.jugador.rapidez > 0.12 ? Math.max(0, this.encima + this.aCuanto - d) : 0;
    this.aCuanto = d;
    return this.encima > ENCIMA;
  }

  /** Nada de ella podría estarse viendo: donde está no se ve o, si eso no alcanza a saberse, su cuerpo lleva un rato sin asomar. */
  private oculta(entidad: Entidad, ctx: ContextoJuego, dt: number): boolean {
    const p = entidad.posicion;
    // Con lo que ocuparía de pie no basta: al irse, un brazo llega más lejos (M29, medido en su cuerpo andando: 1,04 m). Escondido o
    // por una mirilla, la tela y el marco los conoce la primera pregunta.
    const asoma = suCuerpoPodriaVerse(ctx);
    if ((!asoma || ctx.jugador.refugio) && !podriaVerse(ctx, p.x, p.z, p.y)) return true;
    this.sinAsomar = asoma ? 0 : this.sinAsomar + dt;
    return this.sinAsomar >= SIN_ASOMAR;
  }

  private hundirse(entidad: Entidad, ctx: ContextoJuego): void {
    const p = entidad.posicion;
    ctx.audio.reproducir('crujido_madera', { bus: 'entidad', posicion: { x: p.x, y: 1.2, z: p.z }, volumen: 0.4, dentroPared: true });
    entidad.memoria.sospecha = 0.2;
    entidad.cambiarEstado('paredes', ctx);
  }

  alOir(entidad: Entidad, ctx: ContextoJuego, percibido: number, ruido: Ruido): void {
    if (ruido.origen === 'jugador' && percibido >= CONFIG.entidad.umbralCaza) entidad.cazar(ruido.causa, ctx, ruido.pared);
  }
}
