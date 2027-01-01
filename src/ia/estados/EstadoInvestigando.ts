// Estado "INVESTIGANDO": tiene cuerpo y va hacia donde oyó algo.
// Al llegar se detiene y ESCUCHA (ladea la cabeza). Si no oye nada, revisa
// cerca y luego los lugares favoritos del jugador.
//
// ENCUENTRO DE PRESENCIA (la regla de justicia más importante del juego):
// antes, si el jugador hacía ruido y se quedaba quieto donde lo hizo, la
// criatura caminaba hasta su celda y lo mataba "sin razón": justo lo que el
// juego le enseñaba a hacer. Ahora, si llego a pocos metros de él y está
// QUIETO, no camino encima: me detengo y escucho. Ese es SU momento:
// - Si contiene la respiración y no se mueve, me voy (me hundo en la pared).
// - Si hace el menor ruido (respirar agitado, jadear), lo cazo.
// - Si se mueve cerca de mí, lo siento aunque no haga ruido: la excepción.
// - Si toca algo a su lado (una puerta, un cajón), no me voy a ninguna parte: el ruido es donde está él. La primera vez giro
//   la cabeza; la segunda ya sé que ahí hay alguien (M28: agitar un cajón trabado renovaba la gracia para siempre).
// Es el momento que quiero que recuerde: "estaba a dos metros, respirando".
import { CONFIG } from '../../config/ConfiguracionJuego';
import { CON_NOVEDADES } from '../../config/Novedades';
import { Escondite } from '../../mundo/Escondite';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { Ruido } from '../../nucleo/Eventos';
import type { Entidad } from '../Entidad';
import type { EstadoIA } from '../TiposIA';
import { aleatorio } from '../../utilidades/Matematicas';
import { ApagarRadio } from './ApagarRadio';

/** A esta distancia de un jugador quieto dejo de caminar y escucho (igual en todas las dificultades). */
export const RADIO_ENCUENTRO = 2.6;
/** Dos toques a menos de esto (s) son un solo gesto: que un dedo nervioso no cuente doble. */
const MISMO_GESTO = 0.5;
// Cuánto dura el encuentro (ctx.dificultad.duracionEncuentro): lo justo para que contener el aire sea posible
// pero angustioso. Y la gracia (ctx.dificultad.graciaEncuentro): mientras ella inhala para escuchar, su propia
// respiración tapa la mía. Es la ventana para reaccionar (contener el aire): sin ella, con mucho miedo exhalo
// cada 0.6 s y moriría antes de poder hacer nada. Solo cubre mi respiración: los pasos se oyen igual.

export class EstadoInvestigando implements EstadoIA {
  readonly nombre = 'investigando' as const;
  private escuchando = 0;
  private busquedas = 0;
  /** Segundos que me quedan escuchando al jugador de cerca (0 = no hay encuentro). */
  private encuentro = 0;
  private gracia = 0;
  /** Recién salida del muro: me quedo quieta escuchando antes de caminar hacia el ruido. */
  private pausa = 0;
  /**
   * Un ruido ajeno me sacó de un encuentro y voy hacia él: no empiezo otro con el jugador hasta alejarme, llegar, o volver a
   * atenderlo a él. Sin esto lo empezaba de nuevo en el mismo instante y no me iba nunca (M26).
   */
  private distraida = false;
  /** Ya inhalé para escuchar a este jugador y no me he alejado de él: la gracia no se da dos veces, y el encuentro sigue por
   *  donde iba (`resto`, s). */
  private inhalo = false;
  private resto = 0;
  /** Cuántas veces tocó algo a su lado mientras lo escucho, cuál fue la última (su gesto: van en orden) y cuándo. */
  private toques = 0;
  private gesto = 0;
  private ultimoToque = -1;
  /** Lo que hace al llegar a una radio que suena (M28). */
  private readonly radio = new ApagarRadio();

  entrar(entidad: Entidad, ctx: ContextoJuego): void {
    this.busquedas = 0;
    this.escuchando = 0;
    this.encuentro = 0;
    this.distraida = false;
    this.inhalo = false;
    this.radio.olvidar();
    entidad.enEncuentro = false;
    this.pausa = entidad.pausaSalida;
    entidad.pausaSalida = 0;
    const r = entidad.memoria.ultimoRuido;
    // Si viene de donde no puedo entrar, escucho desde lo más cerca que haya.
    if (r) entidad.acercarse(r.x, r.z, ctx);
  }

  salir(entidad: Entidad): void {
    this.encuentro = 0;
    this.radio.interrumpir(entidad);
    entidad.enEncuentro = false;
  }

  actualizar(entidad: Entidad, ctx: ContextoJuego, dt: number): void {
    const distancia = entidad.distanciaAlJugador(ctx);
    // La excepción que rompe su regla: si se mueve cerca de mí, lo siento aunque no haga ruido.
    if (distancia < ctx.dificultad.radioPresencia && ctx.jugador.rapidez > 0.12) {
      this.terminarEncuentro(ctx, 'fallido', distancia);
      entidad.cazar('presencia', ctx);
      return;
    }

    if (this.encuentro > 0) {
      this.actualizarEncuentro(entidad, ctx, dt, distancia);
      return;
    }
    if (distancia >= RADIO_ENCUENTRO) this.distraida = this.inhalo = false;
    else if (!this.distraida) {
      this.radio.interrumpir(entidad);
      this.iniciarEncuentro(entidad, ctx, distancia);
      return;
    }

    if (this.pausa > 0) {
      this.pausa -= dt;
      entidad.pose = 'escuchar';
      entidad.velocidadActual = 0;
      return;
    }

    if (this.radio.enCurso) {
      if (!this.radio.actualizar(entidad, ctx, dt)) this.siguientePunto(entidad, ctx);
      return;
    }

    if (this.escuchando > 0) {
      this.escuchando -= dt;
      entidad.pose = 'escuchar';
      entidad.velocidadActual = 0;
      // Si mientras escuchaba oí algo en otra parte, ya sé por dónde ir: voy allá. Antes elegía un punto cualquiera y lo olvidaba,
      // desde la v0.1 (M31, D-059). Si suena aquí mismo no me quedo pegada: sigo buscando.
      if (this.escuchando <= 0 && !entidad.vaAOtraParte) this.siguientePunto(entidad, ctx);
      return;
    }

    entidad.pose = 'caminar';
    const resultado = entidad.avanzar(dt, CONFIG.entidad.velocidadInvestigar, ctx);
    if (resultado === 'llego' || resultado === 'sin-camino') {
      this.distraida = false;
      if (this.radio.empezar(entidad, ctx)) return;
      this.escuchando = aleatorio(2.5, 5);
      entidad.pose = 'escuchar';
      if (Math.random() < 0.5) {
        const p = entidad.posicion;
        entidad.modelo.inhalar();
        ctx.audio.reproducir('respira_entidad', { bus: 'entidad', posicion: { x: p.x, y: 2, z: p.z }, volumen: 0.7 });
      }
    }
  }

  /** Me detengo a pocos metros y escucho. Mi firma: inhalo despacio... y contengo el aire, como él. */
  private iniciarEncuentro(entidad: Entidad, ctx: ContextoJuego, distancia: number): void {
    entidad.enEncuentro = true;
    entidad.pose = 'escuchar';
    entidad.velocidadActual = 0;
    if (this.inhalo) {
      // Algo me distrajo y no llegué a irme: lo sigo escuchando, sin volver a taparlo con mi aire.
      this.encuentro = this.resto;
      return;
    }
    this.inhalo = true;
    this.toques = 0;
    this.ultimoToque = -1;
    this.encuentro = aleatorio(...ctx.dificultad.duracionEncuentro);
    this.gracia = ctx.dificultad.graciaEncuentro;
    entidad.modelo.inhalar();
    const p = entidad.posicion;
    ctx.audio.reproducir('respira_entidad', { bus: 'entidad', posicion: { x: p.x, y: 2, z: p.z }, volumen: 0.5, tono: 0.78, distanciaReferencia: 0.9 });
    ctx.bus.emit('sonido-relevante', { descripcion: 'algo se detiene muy cerca y escucha', x: p.x, z: p.z });
    ctx.bus.emit('encuentro', { estado: 'inicio', distancia });
    ctx.jugador.sumarEstres(0.25);
  }

  private actualizarEncuentro(entidad: Entidad, ctx: ContextoJuego, dt: number, distancia: number): void {
    this.encuentro -= dt;
    this.gracia -= dt;
    entidad.pose = 'escuchar';
    entidad.velocidadActual = 0;
    // Gira la cabeza hacia mí, muy despacio. No me ve. Pero algo nota.
    const j = ctx.jugador.posicion;
    entidad.mirarHacia(j.x, j.z, dt, 0.8);
    // Escondido, no se queda donde está: se acerca, y tantea (mundo/escondites/Ronda.ts). Le queda la misma paciencia.
    if (CON_NOVEDADES) ctx.jugador.refugio?.rondar?.(entidad, ctx, this.encuentro, dt);
    if (this.encuentro <= 0) {
      // No oyó nada: se va. Es la recompensa por aguantar.
      this.terminarEncuentro(ctx, 'superado', distancia);
      entidad.cambiarEstado('retirada', ctx);
    }
  }

  private terminarEncuentro(ctx: ContextoJuego, estado: 'superado' | 'fallido', distancia: number): void {
    if (this.encuentro <= 0 && estado === 'fallido') return;
    this.encuentro = 0;
    ctx.bus.emit('encuentro', { estado, distancia });
  }

  /** Tocó algo a mi lado. La primera vez pudo ser la casa: solo giro la cabeza. Dos veces, no. */
  private sentirMano(entidad: Entidad, ctx: ContextoJuego, ruido: Ruido, gesto: number): void {
    // Lo que sigue sonando por una pulsación que ya conté (el contacto de una palanca, un segundo después) no es otra (CX-39).
    if (gesto <= this.gesto) return;
    this.gesto = gesto;
    const { ahora } = ctx.programador;
    if (this.ultimoToque >= 0 && ahora - this.ultimoToque < MISMO_GESTO) return;
    this.ultimoToque = ahora;
    if (++this.toques > 1) {
      this.terminarEncuentro(ctx, 'fallido', entidad.distanciaAlJugador(ctx));
      entidad.cazar(ruido.causa, ctx);
      return;
    }
    entidad.modelo.crujir();
    const p = entidad.posicion;
    ctx.bus.emit('sonido-relevante', { descripcion: 'gira la cabeza hacia lo que tocaste', x: p.x, z: p.z });
  }

  private siguientePunto(entidad: Entidad, ctx: ContextoJuego): void {
    this.busquedas++;
    if (this.busquedas > 3) {
      entidad.cambiarEstado('retirada', ctx);
      return;
    }
    // Y donde ya se me escondió más de una vez, a veces voy a mirar: esté o no esté.
    if (CON_NOVEDADES) {
      const donde = Escondite.sospechoso(entidad.posicion, ctx);
      if (donde && entidad.irHacia(donde.x, donde.z, ctx)) return;
    }
    // A veces reviso la habitación favorita del jugador: aprendí sus hábitos.
    const favorita = entidad.memoria.habitacionFavorita();
    const habitacion = favorita ? ctx.nivel.habitacionPorId(favorita) : undefined;
    if (habitacion && Math.random() < 0.4) {
      const C = CONFIG.celda;
      const x = (aleatorio(habitacion.x0, habitacion.x1) + 0.5) * C;
      const z = (aleatorio(habitacion.y0, habitacion.y1) + 0.5) * C;
      if (entidad.irHacia(x, z, ctx)) return;
    }
    for (let i = 0; i < 6; i++) {
      const x = entidad.posicion.x + aleatorio(-5, 5);
      const z = entidad.posicion.z + aleatorio(-5, 5);
      if (entidad.irHacia(x, z, ctx)) return;
    }
  }

  alOir(entidad: Entidad, ctx: ContextoJuego, percibido: number, ruido: Ruido): void {
    if (this.encuentro > 0) {
      // Mientras inhalo, su respiración se pierde en la mía.
      if (ruido.causa === 'respiracion' && this.gracia > 0) return;
      // Durante el encuentro, CUALQUIER otro ruido suyo que me llegue lo delata.
      if (ruido.origen === 'jugador') {
        this.terminarEncuentro(ctx, 'fallido', entidad.distanciaAlJugador(ctx));
        entidad.cazar(ruido.causa, ctx, ruido.pared);
        return;
      }
      const j = ctx.jugador.posicion;
      if (Math.hypot(ruido.x - j.x, ruido.z - j.z) < RADIO_ENCUENTRO) {
        // Suena donde está él: no hay otro lado adonde ir. Sigo escuchando, y si lo mueve su mano, ato cabos.
        if (ruido.mano) this.sentirMano(entidad, ctx, ruido, ruido.mano);
        return;
      }
      // Un ruido ajeno, lejos de él (la radio, el señuelo, el teléfono) me distrae: voy hacia allá.
      this.resto = Math.max(1, this.encuentro);
      this.encuentro = 0;
      this.distraida = true;
      entidad.enEncuentro = false;
      ctx.bus.emit('encuentro', { estado: 'superado', distancia: entidad.distanciaAlJugador(ctx) });
    }
    if (percibido >= CONFIG.entidad.umbralCaza && ruido.origen === 'jugador') {
      entidad.cazar(ruido.causa, ctx, ruido.pared);
      return;
    }
    // Un timbre del citófono me tiene ocupada: lo más débil no me saca de ahí (lo decide la memoria al oírlo).
    if (!entidad.memoria.atendioUltimo) return;
    if (this.radio.enCurso) {
      // Es lo que vine a callar: ya estoy en ello. Cualquier otra cosa que oiga, primero.
      if (this.radio.esSuyo(ruido, ctx)) return;
      this.radio.interrumpir(entidad);
    }
    if (ruido.origen === 'jugador') this.distraida = false;
    // Sale de donde no puedo entrar: lo escucho desde la puerta, sin reiniciar la cuenta. No lo asedio para siempre.
    if (entidad.vedado(ruido.x, ruido.z, ctx)) {
      if (this.escuchando <= 0) entidad.acercarse(ruido.x, ruido.z, ctx);
      return;
    }
    // Un ruido nuevo reinicia la búsqueda hacia allá.
    this.busquedas = 0;
    this.escuchando = Math.min(this.escuchando, 0.4);
    entidad.acercarse(ruido.x, ruido.z, ctx);
  }
}
