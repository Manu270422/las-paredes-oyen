// Aquí está "El Inquilino": la criatura que vive dentro de las paredes.
// Tiene dos modos de existencia:
// - EN LAS PAREDES: no tiene cuerpo. Se mueve a través de los muros y solo
//   se manifiesta con sonidos amortiguados (golpes, rasguños). Oye mejor.
// - FÍSICA: sale por un punto que el jugador no está mirando y camina por
//   el edificio. Abre puertas. Parpadean las luces a su alrededor.
// Lo que la historia tiene cerrado, también está cerrado para ella (B3): no aparece adentro, no entra, y una puerta con llave
// es un muro. Aparecer, pasar y quedarse son tres preguntas distintas: `puedoEstar`, el costo de cada celda y `acercarse`.
// Su cerebro es la máquina de estados; aquí están sus "músculos":
// moverse, abrir puertas, sonar, aparecer y desaparecer.
import { Vector3, type Scene } from 'three';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { MotivoCaza, Ruido } from '../nucleo/Eventos';
import type { IdSonido } from '../audio/TiposAudio';
import type { Rejilla } from '../mundo/Rejilla';
import type { TramoPie } from '../mundo/EscaleraCaminable';
import { PozosCaminables } from '../mundo/PozosCaminables';
import { ModeloEntidad, type PoseEntidad } from './ModeloEntidad';
import { Navegacion } from './Navegacion';
import { acercamiento, ACERCAMIENTO_MAXIMO, TOLERANCIA } from './Acercamiento';
import { Percepcion } from './Percepcion';
import { Memoria } from './Memoria';
import { Imitador } from './Imitador';
import { FirmaSonora } from './FirmaSonora';
import { Expresion } from './Expresion';
import { MaquinaEstados } from './MaquinaEstados';
import type { Celda, NombreEstadoIA } from './TiposIA';
import { EstadoParedes } from './estados/EstadoParedes';
import { EstadoInvestigando } from './estados/EstadoInvestigando';
import { EstadoCazando } from './estados/EstadoCazando';
import { EstadoAcechando } from './estados/EstadoAcechando';
import { EstadoRetirada } from './estados/EstadoRetirada';
import { amortiguar, distancia2D, normalizarAngulo } from '../utilidades/Matematicas';
import { podriaVerse, puntoEnVista } from '../director/Visibilidad';

export type ResultadoMovimiento = 'moviendo' | 'llego' | 'sin-camino' | 'abriendo';

/** Si no hay paso hasta un sitio, no lo vuelvo a buscar antes de esto (s): lo que cambia es que alguien abra. */
const VOLVER_A_BUSCAR = 1.5;
/** Un sitio donde estorbaría vale menos que cualquier otro al que pueda llegar (más de lo que mide el piso, en m). */
const ESTORBO = 100;
/** Con la mano en la puerta: a esto del centro del vano (m). */
const A_LA_PUERTA = 0.95;

export class Entidad {
  readonly posicion = new Vector3();
  readonly modelo = new ModeloEntidad();
  readonly memoria = new Memoria();
  readonly percepcion = new Percepcion();
  readonly maquina = new MaquinaEstados();
  /** Su habilidad más perturbadora: repetir mis pasos (con o sin cuerpo). */
  readonly imitador = new Imitador();
  /** Cómo sueno en cada estado: el jugador me lee por el oído. */
  readonly firma = new FirmaSonora();
  /** Con qué gestos hace lo que hace (solo se ve). */
  private readonly expresion = new Expresion();
  rumbo = 0;
  /** true cuando tiene cuerpo en el mundo. */
  fisica = false;
  /** El progreso de la historia decide si ya puede salir de las paredes. */
  puedeManifestarse = false;
  /** El director puede pedirle que salga a acechar. */
  solicitudAcecho = false;
  pose: PoseEntidad = 'quieto';
  velocidadActual = 0;
  /** Por qué estoy cazando: lo que el jugador hizo para delatarse. Lo leo si lo atrapo. */
  motivoCaza: MotivoCaza = 'desconocido';
  /** Si lo que lo delató lo hizo pegado a la pared (la regla central). */
  motivoEnPared = false;
  /** Estoy a pocos metros del jugador, quieta, escuchándolo (lo marca el estado Investigando). */
  enEncuentro = false;
  /** Lo que escucho de cerca, con la cabeza ladeada hacia ello (un aparato que suena; lo marca Investigando). */
  atiende: { readonly x: number; readonly z: number } | null = null;
  /** Segundos que me quedo escuchando justo después de salir del muro (lo consume Investigando). */
  pausaSalida = 0;
  /**
   * Estoy dando el aviso de la caza (me enderezo, giro, jadeo): mientras tanto NO atrapo, aunque esté encima (lo marca
   * el estado Cazando). Así la regla "toda caza avisa" vale también cuando la caza empieza pegada al jugador.
   */
  avisando = false;

  private camino: Celda[] = [];
  private indiceCamino = 0;
  /** Adonde quise ir y no había paso. */
  private sinPaso: { readonly gx: number; readonly gy: number; readonly hasta: number } | null = null;
  /** Retirándome: lo que ya me acerqué por mi cuenta (m; ver Acercamiento.ts). null: no me estoy retirando. */
  private acercado: number | null = null;
  private abriendo = 0;
  private distanciaPaso = 0;
  private pasosDados = 0;
  private temporizadorInterferencia = 0;
  /** El plano del piso por el que me muevo (cambia cuando el jugador baja o sube de piso). */
  private rejilla: Rejilla;
  private navegacion: Navegacion;
  /** Por dónde voy en una escalera: puedo seguir al jugador por su tramo hasta el descanso, nunca a otro piso. */
  private pie: TramoPie = 'piso';

  constructor(escena: Scene, rejilla: Rejilla) {
    this.rejilla = rejilla;
    this.navegacion = new Navegacion(rejilla);
    escena.add(this.modelo.raiz);
    for (const estado of [new EstadoParedes(), new EstadoInvestigando(), new EstadoCazando(), new EstadoAcechando(), new EstadoRetirada()]) {
      this.maquina.registrar(estado);
    }
  }

  get estado(): NombreEstadoIA | null {
    return this.maquina.actual;
  }

  cambiarEstado(nombre: NombreEstadoIA, ctx: ContextoJuego): void {
    this.maquina.cambiar(nombre, this, ctx);
  }

  /** Empiezo a cazar recordando QUÉ me delató al jugador (para que su muerte tenga explicación). */
  cazar(motivo: MotivoCaza, ctx: ContextoJuego, enPared = false): void {
    this.motivoCaza = motivo;
    this.motivoEnPared = enPared;
    this.cambiarEstado('cazando', ctx);
  }

  reiniciar(x: number, z: number, ctx: ContextoJuego): void {
    this.posicion.set(x, 0, z);
    this.pie = 'piso';
    this.memoria.reiniciar();
    this.olvidarCamino();
    this.abriendo = 0;
    this.solicitudAcecho = false;
    this.motivoCaza = 'desconocido';
    this.motivoEnPared = false;
    this.imitador.detener();
    this.enEncuentro = false;
    this.atiende = null;
    this.pausaSalida = 0;
    this.avisando = false;
    this.desvanecer();
    this.firma.detener(ctx);
    this.cambiarEstado('paredes', ctx);
  }

  /**
   * El jugador cambió de piso: me muevo por el plano del nuevo. Me sigue a donde vaya (vivo en las paredes de
   * todo el edificio). Después de esto toca reiniciar() en la guarida del piso: mi camino era del plano viejo.
   */
  cambiarRejilla(rejilla: Rejilla): void {
    this.rejilla = rejilla;
    this.navegacion = new Navegacion(rejilla);
    this.pie = 'piso';
    this.olvidarCamino();
    this.abriendo = 0;
  }

  /** Cuenta la altura: en una escalera, el descanso de arriba y el de abajo están en el mismo punto del plano. */
  distanciaAlJugador(ctx: ContextoJuego): number {
    const j = ctx.jugador.posicion;
    return Math.hypot(distancia2D(this.posicion.x, this.posicion.z, j.x, j.z), j.y - this.posicion.y);
  }

  /** Cuánto me llegaría ese ruido desde donde estoy, sin oírlo todavía. */
  loOiria(ruido: Ruido, ctx: ContextoJuego): number {
    return this.percepcion.percibir(ruido, this.posicion.x, this.posicion.z, !this.fisica, ctx) * ctx.dificultad.oido;
  }

  /** La criatura oye un ruido. La percepción decide cuánto le llega; la dificultad, qué tan fino es su oído. */
  oir(ruido: Ruido, ctx: ContextoJuego): void {
    const percibido = this.loOiria(ruido, ctx);
    if (percibido < CONFIG.entidad.umbralAudicion) return;
    this.memoria.registrarRuido(ruido.x, ruido.z, percibido, ctx.programador.ahora, ruido.origen === 'jugador' ? ruido : null, ruido);
    this.maquina.oir(this, ctx, percibido, ruido);
  }

  /**
   * ¿Puedo estar en esa celda? No en una zona que sigue cerrada, salvo que la escena del guion que me trae sea una de las que
   * esa zona admite, o que ya esté adentro por una de ellas: ahí me muevo, pero no salgo.
   */
  private puedoEstar(gx: number, gy: number, ctx: ContextoJuego, escena?: string): boolean {
    const zona = ctx.nivel.zonaCerradaEn(gx, gy);
    if (!zona || (escena !== undefined && zona.salvo?.includes(escena))) return true;
    const aqui = this.celdaActual();
    return this.fisica && ctx.nivel.zonaCerradaEn(aqui.gx, aqui.gy) === zona;
  }

  /** El jugador está en una zona cerrada y yo afuera: lo oigo, pero no hay cómo llegar a él. */
  leEstaVedado(ctx: ContextoJuego): boolean {
    const j = ctx.jugador.posicion;
    return this.vedado(j.x, j.z, ctx);
  }

  /** ¿Ese punto queda donde no puedo entrar? Lo que suena ahí me acerca, pero no me retiene. */
  vedado(x: number, z: number, ctx: ContextoJuego): boolean {
    return !this.puedoEstar(this.rejilla.aCelda(x), this.rejilla.aCelda(z), ctx);
  }

  /**
   * Salgo de la pared en un punto. Sonido de algo que se desprende del muro. Devuelve false, sin tomar cuerpo, si ahí no puedo
   * aparecer (un muro, una puerta o una zona cerrada): quien me llama no sigue con lo suyo. `escena`: el id de la escena que me trae.
   */
  manifestar(x: number, z: number, ctx: ContextoJuego, escena?: string): boolean {
    const gx = this.rejilla.aCelda(x);
    const gy = this.rejilla.aCelda(z);
    const r = this.rejilla;
    if (!r.esTransitable(gx, gy) || r.esPuerta(gx, gy) || r.esPortal(gx, gy) || !this.puedoEstar(gx, gy, ctx, escena)) return false;
    this.posicion.set(x, 0, z);
    this.fisica = true;
    this.modelo.raiz.position.copy(this.posicion);
    this.modelo.fijarVisible(true);
    this.modelo.forzarPose('quieto');
    this.olvidarCamino();
    ctx.audio.reproducir('crujido_madera', { bus: 'entidad', posicion: { x, y: 1.4, z }, volumen: 0.8, tono: 0.7 });
    ctx.audio.reproducir('respira_entidad', { bus: 'entidad', posicion: { x, y: 2, z }, volumen: 0.6, retraso: 0.6 });
    this.modelo.inhalar();
    return true;
  }

  /** Recién manifestada, me ven caer desde `altura` metros (el techo de la cabina): el cuerpo baja solo a mis pies. */
  caerDesde(altura: number): void {
    this.modelo.raiz.position.y = altura;
  }

  /** Vuelvo a las paredes: pierdo el cuerpo. */
  desvanecer(): void {
    this.fisica = false;
    this.modelo.fijarVisible(false);
    this.modelo.raiz.rotation.x = 0;
    this.olvidarCamino();
    this.velocidadActual = 0;
  }

  /** Calculo un camino hacia un punto (en metros). Sin camino, tampoco sigo el de antes: iba a otra parte. */
  irHacia(x: number, z: number, ctx: ContextoJuego): boolean {
    const camino = this.navegacion.buscar(this.celdaActual(), { gx: this.rejilla.aCelda(x), gy: this.rejilla.aCelda(z) }, ctx.nivel.costoCriatura, this.pisableExtra(ctx));
    if (camino) this.seguir(camino);
    else this.olvidarCamino();
    return camino !== null;
  }

  /**
   * Voy hacia un punto y, si no hay paso (una puerta con llave, la cabina que se cerró), hasta lo más cerca que pueda: me
   * quedo del otro lado. Devuelve si de verdad se puede llegar.
   */
  acercarse(x: number, z: number, ctx: ContextoJuego): boolean {
    const gx = this.rejilla.aCelda(x);
    const gy = this.rejilla.aCelda(z);
    const { ahora } = ctx.programador;
    const antes = this.sinPaso;
    if (antes && antes.gx === gx && antes.gy === gy && ahora < antes.hasta) return false;
    if (this.irHacia(x, z, ctx)) return true;
    const camino = this.navegacion.buscarDonde(this.celdaActual(), {
      meta: () => false,
      puntaje: (cx, cy) => -Math.hypot(cx - gx, cy - gy),
      costoExtra: ctx.nivel.costoCriatura,
      pisableExtra: this.pisableExtra(ctx),
      costoMaximo: 90,
    });
    if (camino) this.seguir(camino);
    this.sinPaso = { gx, gy, hasta: ahora + VOLVER_A_BUSCAR };
    return false;
  }

  /** Olvido el camino que llevaba (el que iba hacia un ruido, por ejemplo): sin otro, me quedo donde estoy. */
  olvidarCamino(): void {
    this.camino = [];
    this.indiceCamino = 0;
    this.sinPaso = null;
  }

  /** Empieza (o termina) una retirada: la cuenta de lo que me acerco va de una punta a la otra, sin volver a cero. */
  contarAcercamiento(si: boolean): void {
    this.acercado = si ? 0 : null;
  }

  /** Lo que me he acercado al jugador por mi cuenta en esta retirada (m). */
  get acercadoAlRetirarme(): number {
    return this.acercado ?? 0;
  }

  /**
   * Para retirarme: voy hacia (x, z) solo si el camino entero cabe en lo que todavía puedo acercarme. Si pasa junto a él (un
   * cuarto con una sola puerta, y él en ella), no lo tomo.
   */
  irSinAcercarme(x: number, z: number, ctx: ContextoJuego): boolean {
    const camino = this.navegacion.buscar(this.celdaActual(), { gx: this.rejilla.aCelda(x), gy: this.rejilla.aCelda(z) }, ctx.nivel.costoCriatura, this.pisableExtra(ctx));
    if (!camino) return false;
    const { gasto, presupuesto } = this.cuentaDeRetirada(ctx);
    let gastado = 0;
    for (let i = 1; i < camino.length; i++) gastado += gasto(camino[i - 1], camino[i]);
    if (gastado > presupuesto) return false;
    this.seguir(camino);
    return true;
  }

  /**
   * Me retiro por donde pueda sin acercarme al jugador más de lo que me queda: voy a la celda más a mano que él no ve, a
   * `distanciaMinima` o más de él; si no hay ninguna, a la más lejos de él. Si ninguna me aleja (acorralada), me quedo
   * donde estoy. Por una puerta, la cabina o el portal se pasa, pero no se queda uno; y donde estorbaría (B6), solo si no hay
   * otro sitio. Devuelve si hay camino.
   */
  retirarseSinAcercarme(ctx: ContextoJuego, distanciaMinima: number): boolean {
    const r = this.rejilla;
    const j = ctx.jugador.posicion;
    const { dePaso, holgura } = ctx.nivel;
    const lejos = (gx: number, gy: number) => distancia2D(holgura.paso(gx, gy).x, holgura.paso(gx, gy).z, j.x, j.z);
    const quedable = (gx: number, gy: number) => !r.esPuerta(gx, gy) && !r.esCabina(gx, gy) && !r.esPortal(gx, gy) && this.puedoEstar(gx, gy, ctx);
    const salible = (gx: number, gy: number) => quedable(gx, gy) && !dePaso.estorba(gx, gy) && !ctx.nivel.acolchadoEn(r.centro(gx), r.centro(gy));
    const camino = this.navegacion.buscarDonde(this.celdaActual(), {
      ...this.cuentaDeRetirada(ctx),
      meta: (gx, gy) => salible(gx, gy) && lejos(gx, gy) >= distanciaMinima && !podriaVerse(ctx, holgura.paso(gx, gy).x, holgura.paso(gx, gy).z),
      puntaje: (gx, gy) => (quedable(gx, gy) ? lejos(gx, gy) - (dePaso.estorba(gx, gy) ? ESTORBO : 0) : -Infinity),
      costoExtra: ctx.nivel.costoCriatura,
      pisableExtra: this.pisableExtra(ctx),
    });
    if (!camino) {
      this.olvidarCamino();
      return false;
    }
    this.seguir(camino);
    return true;
  }

  /** Lo que me acercaría cada tramo de un camino que sale de donde estoy (no del punto de paso de mi celda), y lo que me queda. */
  private cuentaDeRetirada(ctx: ContextoJuego): { gasto: (desde: Celda, hasta: Celda) => number; presupuesto: number } {
    const { holgura } = ctx.nivel;
    const j = ctx.jugador.posicion;
    const aqui = this.celdaActual();
    return {
      gasto: (a, b) => {
        const desde = a.gx === aqui.gx && a.gy === aqui.gy ? this.posicion : holgura.paso(a.gx, a.gy);
        const hasta = holgura.paso(b.gx, b.gy);
        return acercamiento(desde.x, desde.z, hasta.x, hasta.z, j);
      },
      presupuesto: ACERCAMIENTO_MAXIMO - (this.acercado ?? 0),
    };
  }

  /** ¿Donde estoy parada le cierro el paso, o le tapo algo que necesita usar? */
  estorbo(ctx: ContextoJuego): boolean {
    const { gx, gy } = this.celdaActual();
    return ctx.nivel.dePaso.estorba(gx, gy);
  }

  private celdaActual(): Celda {
    return { gx: this.rejilla.aCelda(this.posicion.x), gy: this.rejilla.aCelda(this.posicion.z) };
  }

  /** En una escalera solo piso el tramo por el que voy o, desde el piso, el del jugador (para seguirlo). */
  private pisableExtra(ctx: ContextoJuego): ((gx: number, gy: number) => boolean) | undefined {
    const lado = PozosCaminables.ladoDe(this.pie) ?? PozosCaminables.ladoDe(ctx.jugador.pie);
    return lado ? (gx: number, gy: number) => ctx.nivel.escaleras.pisableCriatura(gx, gy, lado) : undefined;
  }

  private seguir(camino: Celda[]): void {
    this.camino = camino;
    this.indiceCamino = camino.length > 1 ? 1 : 0;
    this.sinPaso = null;
  }

  /**
   * ¿Sigue habiendo paso a esa celda? El camino se calculó hace un momento: la cabina pudo cerrarse, y una puerta con llave no
   * se abre ni se atraviesa. Donde ya estoy, estoy.
   */
  private hayPaso(celda: Celda, ctx: ContextoJuego): boolean {
    const aqui = this.celdaActual();
    if (celda.gx === aqui.gx && celda.gy === aqui.gy) return true;
    return Number.isFinite(ctx.nivel.costoCriatura(celda.gx, celda.gy)) && !ctx.nivel.ascensor?.tapa(aqui.gx, aqui.gy);
  }

  /** Nada nos separa: estamos en la misma celda, o en dos con el paso libre. */
  loTengoDelante(ctx: ContextoJuego): boolean {
    const j = ctx.jugador.posicion;
    const { gx, gy } = this.celdaActual();
    if (this.rejilla.aCelda(j.x) === gx && this.rejilla.aCelda(j.z) === gy) return true;
    return ctx.nivel.consultaOclusion(this.posicion.x, this.posicion.z, j.x, j.z) === 0;
  }

  get tieneCamino(): boolean {
    return this.camino.length > 0 && this.indiceCamino < this.camino.length;
  }

  /** Voy a otra parte y no he llegado. (Un camino a la celda donde ya estoy no cuenta.) */
  get vaAOtraParte(): boolean {
    return this.camino.length > 1 && this.tieneCamino;
  }

  /** Sigo el camino actual. Si hay una puerta cerrada, me detengo a abrirla. */
  avanzar(dt: number, velocidad: number, ctx: ContextoJuego, violento = false): ResultadoMovimiento {
    if (this.abriendo > 0) {
      this.abriendo -= dt;
      this.velocidadActual = 0;
      return 'abriendo';
    }
    if (!this.tieneCamino) {
      this.velocidadActual = 0;
      return this.camino.length > 0 ? 'llego' : 'sin-camino';
    }
    this.apartarHoja(ctx, violento);
    const celda = this.camino[this.indiceCamino];
    if (!this.hayPaso(celda, ctx)) {
      this.olvidarCamino();
      this.velocidadActual = 0;
      return 'sin-camino';
    }
    const puerta = ctx.nivel.puertaEn(celda.gx, celda.gy);
    // Una que se está moviendo la espero al llegar a ella: si él la cerró, para mí es una puerta cerrada y la abro. No la
    // atravieso (H-08).
    const espera = puerta && !puerta.despejada && (!puerta.enMovimiento || distancia2D(this.posicion.x, this.posicion.z, puerta.centro.x, puerta.centro.z) < A_LA_PUERTA);
    if (espera && !puerta.abierta && !puerta.abriendose) {
      const p = { x: puerta.centro.x, y: 1.1, z: puerta.centro.z };
      if (violento) {
        this.abriendo = 0.35;
        puerta.abrir('golpe');
        ctx.audio.reproducir('portazo', { bus: 'entidad', posicion: p, volumen: 0.9 });
        ctx.bus.emit('sonido-relevante', { descripcion: 'un portazo', x: p.x, z: p.z });
      } else {
        this.abriendo = 1.6;
        puerta.abrir('lento');
        ctx.audio.reproducir('puerta_lenta', { bus: 'entidad', posicion: p, volumen: 0.6 });
        ctx.bus.emit('sonido-relevante', { descripcion: 'una puerta abriéndose', x: p.x, z: p.z });
      }
      return 'abriendo';
    }
    // A medio abrir: la empujo y espero a que quepa.
    if (espera) {
      if (violento || !puerta.abriendose) puerta.abrir(violento ? 'golpe' : 'lento');
      this.velocidadActual = 0;
      return 'abriendo';
    }
    const { x: destinoX, z: destinoZ } = ctx.nivel.holgura.paso(celda.gx, celda.gy);
    const dx = destinoX - this.posicion.x;
    const dz = destinoZ - this.posicion.z;
    const distancia = Math.hypot(dx, dz);
    if (distancia < 0.12) {
      this.indiceCamino++;
      return this.tieneCamino ? 'moviendo' : 'llego';
    }
    const paso = Math.min(distancia, velocidad * dt);
    const x = this.posicion.x + (dx / distancia) * paso;
    const z = this.posicion.z + (dz / distancia) * paso;
    if (this.acercado !== null) {
      // El camino se planeó con él en otro sitio: lo que cuenta es dónde está ahora.
      const acercado = this.acercado + acercamiento(this.posicion.x, this.posicion.z, x, z, ctx.jugador.posicion);
      if (acercado > ACERCAMIENTO_MAXIMO + TOLERANCIA) {
        this.olvidarCamino();
        this.velocidadActual = 0;
        return 'sin-camino';
      }
      this.acercado = acercado;
    }
    this.posicion.x = x;
    this.posicion.z = z;
    this.velocidadActual = velocidad;
    this.mirarHacia(destinoX, destinoZ, dt, 7);
    return 'moviendo';
  }

  /** Me cierran la puerta cuando ya voy por el vano: la empujo. */
  private apartarHoja(ctx: ContextoJuego, violento: boolean): void {
    const { gx, gy } = this.celdaActual();
    const puerta = ctx.nivel.puertaEn(gx, gy);
    if (!puerta || puerta.despejada || puerta.abriendose) return;
    puerta.abrir(violento ? 'golpe' : 'normal');
    ctx.audio.reproducir('puerta_crujido', { bus: 'entidad', posicion: { x: puerta.centro.x, y: 1.1, z: puerta.centro.z }, volumen: 0.45 });
  }

  /** Me muevo en línea recta ignorando muros (solo dentro de las paredes). */
  deslizarHacia(x: number, z: number, velocidad: number, dt: number): boolean {
    const dx = x - this.posicion.x;
    const dz = z - this.posicion.z;
    const distancia = Math.hypot(dx, dz);
    if (distancia < 0.3) return true;
    const paso = Math.min(distancia, velocidad * dt);
    this.posicion.x += (dx / distancia) * paso;
    this.posicion.z += (dz / distancia) * paso;
    return false;
  }

  mirarHacia(x: number, z: number, dt: number, rapidez = 5): void {
    const objetivo = Math.atan2(x - this.posicion.x, z - this.posicion.z);
    const diferencia = normalizarAngulo(objetivo - this.rumbo);
    this.rumbo = normalizarAngulo(this.rumbo + diferencia * (1 - Math.exp(-rapidez * dt)));
  }

  /** Sonido desde dentro de la pared más cercana a mi posición. */
  sonarEnPared(id: IdSonido, ctx: ContextoJuego, volumen: number, descripcion: string): void {
    const muro = this.rejilla.muroMasCercano(this.posicion.x, this.posicion.z);
    const x = muro ? this.rejilla.centro(muro.gx) : this.posicion.x;
    const z = muro ? this.rejilla.centro(muro.gy) : this.posicion.z;
    ctx.audio.reproducir(id, { bus: 'entidad', posicion: { x, y: 1.2 + Math.random(), z }, dentroPared: true, volumen, reverb: 0.3 });
    ctx.bus.emit('sonido-relevante', { descripcion, x, z });
  }

  /**
   * Busco dónde salir de la pared: una celda transitable cerca del objetivo,
   * que el jugador NO esté viendo y a una distancia mínima de él. Nunca en una zona cerrada (`escena`: ver `puedoEstar`).
   * La escena me trae hasta él: salgo de su mismo lado de lo que siga cerrado, o no llegaría. `seVe`: qué cuenta como verlo.
   */
  buscarPuntoSalida(x: number, z: number, ctx: ContextoJuego, distanciaMinima: number, radio = 5, escena?: string, seVe = (px: number, pz: number) => puntoEnVista(ctx, px, 1.2, pz)): { x: number; z: number } | null {
    const r = this.rejilla;
    const gx0 = r.aCelda(x);
    const gy0 = r.aCelda(z);
    const radioCeldas = Math.ceil(radio / r.celda);
    const j = ctx.jugador.posicion;
    const suLado = escena === undefined ? null : ctx.nivel.zonaCerradaEn(r.aCelda(j.x), r.aCelda(j.z));
    let mejor: { x: number; z: number } | null = null;
    let mejorDistancia = Infinity;
    let mejorCabe = false;
    for (let oy = -radioCeldas; oy <= radioCeldas; oy++) {
      for (let ox = -radioCeldas; ox <= radioCeldas; ox++) {
        const gx = gx0 + ox;
        const gy = gy0 + oy;
        if (!r.esTransitable(gx, gy) || r.esPuerta(gx, gy) || r.esCabina(gx, gy) || r.esPortal(gx, gy)) continue;
        if (!this.puedoEstar(gx, gy, ctx, escena) || (escena !== undefined && ctx.nivel.zonaCerradaEn(gx, gy) !== suLado)) continue;
        const { x: cx, z: cz } = ctx.nivel.holgura.paso(gx, gy);
        const cabe = ctx.nivel.holgura.cabe(gx, gy);
        // Metida en un mueble no aparezco, salvo que por aquí no haya otro sitio.
        if (mejorCabe && !cabe) continue;
        // De un muro acolchado no salgo: los colchones no me dejan (al cuarto sordo se entra por la puerta).
        if (ctx.nivel.acolchadoEn(cx, cz)) continue;
        if (distancia2D(cx, cz, j.x, j.z) < distanciaMinima) continue;
        const d = distancia2D(cx, cz, x, z);
        if ((d >= mejorDistancia && mejorCabe === cabe) || seVe(cx, cz)) continue;
        mejorDistancia = d;
        mejorCabe = cabe;
        mejor = { x: cx, z: cz };
      }
    }
    return mejor;
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    this.memoria.decaer(dt);
    this.imitador.actualizar(ctx);
    const j = ctx.jugador.posicion;
    this.memoria.registrarRastro(j.x, j.z);
    const habitacion = ctx.nivel.habitacionEn(j.x, j.z);
    // Los cuartos de paso (un pasillo) no son "lugares favoritos": nadie se refugia ahí.
    if (habitacion && !habitacion.paso) this.memoria.registrarHabito(habitacion.id, dt);

    this.maquina.actualizar(this, ctx, dt);
    this.firma.actualizar(dt, this, ctx);

    if (!this.fisica) return;
    this.expresion.actualizar(dt, this, ctx);
    // En un tramo de escalera, mis pies siguen sus escalones como los del jugador.
    this.pie = ctx.nivel.escaleras.siguiente(this.pie, this.posicion.x, this.posicion.z);
    this.posicion.y = ctx.nivel.escaleras.altura(this.pie, this.posicion.x, this.posicion.z);
    // Cuerpo: posición, orientación y animación.
    this.modelo.raiz.position.x = amortiguar(this.modelo.raiz.position.x, this.posicion.x, 20, dt);
    this.modelo.raiz.position.y = amortiguar(this.modelo.raiz.position.y, this.posicion.y, 12, dt);
    this.modelo.raiz.position.z = amortiguar(this.modelo.raiz.position.z, this.posicion.z, 20, dt);
    this.modelo.raiz.rotation.y = this.rumbo;

    // Pasos pesados según la distancia recorrida. Sus piernas llevan esa misma cuenta.
    this.distanciaPaso += this.velocidadActual * dt;
    const zancada = this.velocidadActual > 2 ? 1.1 : 0.8;
    const pisa = this.distanciaPaso > zancada;
    if (pisa) {
      this.distanciaPaso = 0;
      this.pasosDados++;
    }
    this.modelo.actualizar(dt, this.pasosDados + Math.min(0.999, this.distanciaPaso / zancada), this.pose);
    if (pisa) {
      const volumen = this.velocidadActual > 2 ? 0.95 : 0.55;
      ctx.audio.reproducir('paso_entidad', { bus: 'entidad', posicion: { x: this.posicion.x, y: 0.1, z: this.posicion.z }, volumen, reverb: 0.6 });
    }

    // Interferencia eléctrica a su alrededor y estrés del jugador por cercanía.
    this.temporizadorInterferencia -= dt;
    if (this.temporizadorInterferencia <= 0) {
      this.temporizadorInterferencia = 0.25;
      for (const lampara of ctx.nivel.lamparas) {
        if (lampara.posicion.distanceTo(this.posicion) < 7) lampara.interferir(0.5);
      }
    }
    const distancia = this.distanciaAlJugador(ctx);
    if (distancia < 10) ctx.jugador.sumarEstres(dt * 0.14 * (1 - distancia / 10));
  }
}
