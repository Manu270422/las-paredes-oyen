// Aquí está «EL EDIFICIO RECUERDA» (M24): acontecimientos pequeños que hablan de algo que el jugador hizo o vio. La foto
// que miró, las pantuflas junto a las que pasó, el interruptor que probó, el aire que soltó frente al espejo. Ninguno la
// necesita a ella: son el miedo de cuando no hay nadie.
//
// Reglas de todos (cada uno vive en su archivo; lo que dicen y dónde ocurren, en el mapa del piso):
// - Nunca a la vista, salvo el que solo tiene sentido mirándolo (el espejo, el bombillo).
// - Solo en calma: ella dentro de las paredes, sin medir, sin escondite, sin el teléfono, sin la cinta corriendo ni una
//   escena del guion pendiente. Vale para todo: el acontecimiento, lo que piensa el jugador y su susto (CX-32).
// - Pocos: entre uno y otro pasa un rato largo e irregular (director/Ritmo.ts, el mismo reloj de los ecos), y cada uno se
//   agota. Si el director acaba de asustar, también esperan.
// - No abren, no cierran, no estorban el paso, no dan ni quitan nada que haga falta. Su azar es el decorativo.
// - Lo que ya pasó se guarda en la partida con banderas silenciosas (`recuerdo:…`), que ningún objetivo mira.
import type { Object3D, Vector3 } from 'three';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { BibliotecaMateriales } from '../../render/Materiales';
import type { Golpe } from '../../interaccion/Golpear';
import type { Interactuable } from '../../interaccion/Interactuable';
import type { DirectorTerror } from '../../director/DirectorTerror';
import type { DefMapa, DefRecuerdos } from '../datos/TiposMapa';
import type { Lampara } from '../Lampara';
import type { Mirilla } from '../Mirilla';
import type { Mueble } from '../Muebles';
import type { Televisor } from '../Televisor';
import type { FotoVolteable, InterruptorViejo } from '../ObjetosCuriosos';
import { FotoQueCambia } from './FotoQueCambia';
import { ZapatosQueCaminan } from './ZapatosQueCaminan';
import { EspejoQueRespira } from './EspejoQueRespira';
import { LuzQueContesta } from './LuzQueContesta';
import { AlgoSeCae } from './AlgoSeCae';
import { CintaEnLaMesa } from './CintaEnLaMesa';
import { DetrasDeLaPuerta } from './DetrasDeLaPuerta';
import { CanicaQueVuelve } from './CanicaQueVuelve';
import { CajaDeMusica } from './CajaDeMusica';
import { HoraPendiente } from './HoraPendiente';
import { VozDelMuro } from './VozDelMuro';
import { ElTubo } from './ElTubo';
import { UltimoTurno } from './UltimoTurno';
import { VanBajando } from './VanBajando';
import { AlgoContesta } from './AlgoContesta';

/** Un acontecimiento. */
export interface Recuerdo {
  readonly id: string;
  /** Lo que agrega al nivel (se deja de dibujar cuando su cuarto no se ve). */
  readonly objetos: readonly Object3D[];
  readonly interactuables?: readonly Interactuable[];
  /** Está sonando algo que el jugador puso: los demás (y las llamadas) esperan. */
  readonly sonando?: boolean;
  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void;
  restablecer(ctx: ContextoJuego): void;
  /** Acabo de golpear algo con la mano. */
  alGolpear?(golpe: Golpe, ctx: ContextoJuego): void;
  /** ¿Golpear en ese punto significa algo? Entonces sale el letrero. */
  esperaGolpe?(punto: Vector3, ctx: ContextoJuego): boolean;
  /** Para probarlo desde el modo creador: ocurre en cuanto se pueda, sin esperar. `cual`: si sabe hacer varias cosas. */
  apurar(ctx: ContextoJuego, cual?: string): void;
  /** Suelto lo que no cuelga del nivel (las texturas que no están puestas): lo demás lo libera él. */
  destruir?(): void;
}

/** La calma tiene que llevar esto (s): nada ocurre justo cuando ella se acaba de ir. */
const ASENTARSE = 4;
/** Con más carga que esta en la memoria del director, el último susto todavía está en el aire. */
const CARGADO = 1.3;

const CUALQUIERA = '*';

/** ¿Es momento? La misma respuesta para todos. */
export class Calma {
  private tranquilo = 0;
  private director: DirectorTerror | null = null;
  /** Desde el modo creador: cuál tiene que ocurrir ya. El atajo es solo suyo; los demás ni lo aprovechan ni lo gastan. */
  private pedido: string | null = null;
  /** A cuál le estoy preguntando. */
  private quien = '';

  constructor(private readonly def: Pick<DefRecuerdos, 'termina'>) {}

  /** Ni ella tiene cuerpo, ni mido, ni la historia está en algo: lo pequeño puede oírse. */
  seOye = false;
  /** Y tampoco suena nada que pida atención (el teléfono, una cinta, una caja de música). */
  quieto = false;
  /** Y además camino con mis pies: ni escondido ni con el ojo en una mirilla. */
  despejado = false;
  /** Y todavía es tiempo de estas cosas (`termina`). */
  hay = false;

  private get apurada(): boolean {
    return this.pedido === this.quien || this.pedido === CUALQUIERA;
  }

  /** Lo que sigue lo pregunta ese. */
  para(id: string): this {
    this.quien = id;
    return this;
  }

  /** Y lleva un momento así. */
  get asentada(): boolean {
    return this.hay && this.tranquilo >= ASENTARSE;
  }

  /** Y además hace rato que no pasa nada raro: puede ocurrir otro. */
  get turno(): boolean {
    const d = this.director;
    return this.asentada && (this.apurada || (d !== null && d.ritmo.libre && d.presupuesto.carga < CARGADO));
  }

  /** Y el edificio no está callado (para lo que contesta a algo que hago: no espera toda la pausa). */
  get puedeContestar(): boolean {
    return this.asentada && (this.apurada || !this.director?.ritmo.callado);
  }

  /** Acaba de ocurrir uno: silencio, y los demás esperan. `mudo`: el jugador no pudo verlo ni oírlo. */
  gastar(mudo = false): void {
    if (this.apurada) this.pedido = null;
    if (mudo) this.director?.ritmo.gastarMudo();
    else this.director?.ocurrio();
  }

  /** Sin decir cuál, el primero que pueda (así lo piden las pruebas). */
  apurar(id = CUALQUIERA): void {
    this.pedido = id;
    this.tranquilo = ASENTARSE;
  }

  restablecer(): void {
    this.pedido = null;
    this.tranquilo = 0;
    this.hay = this.despejado = this.quieto = this.seOye = false;
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    this.director = ctx.director;
    const { entidad, progreso, nivel } = ctx;
    this.seOye = !entidad.fisica && entidad.estado === 'paredes' && !ctx.grabadora.midiendo && !nivel.enEscena(progreso);
    this.quieto = this.seOye && !nivel.ocupado;
    this.despejado = this.quieto && !ctx.jugador.refugio;
    this.hay = this.despejado && !progreso.tiene(this.def.termina);
    this.tranquilo = this.hay ? this.tranquilo + dt : 0;
  }
}

/** Lo que ya está en el nivel y los acontecimientos usan. */
export interface PiezasRecuerdos {
  readonly materiales: BibliotecaMateriales;
  readonly curiosos: readonly (InterruptorViejo | FotoVolteable)[];
  readonly lamparas: readonly Lampara[];
  readonly mirillas: readonly Mirilla[];
  readonly muebles: readonly Mueble[];
  readonly televisores: readonly Televisor[];
}

export class Recuerdos {
  readonly todos: readonly Recuerdo[];
  readonly calma: Calma;

  constructor(def: DefRecuerdos, mapa: DefMapa, piezas: PiezasRecuerdos) {
    this.calma = new Calma(def);
    const todos: Recuerdo[] = [];
    if (def.foto) todos.push(new FotoQueCambia(def.foto, piezas));
    if (def.zapatos) todos.push(new ZapatosQueCaminan(def.zapatos, piezas.materiales));
    if (def.espejo) todos.push(new EspejoQueRespira(def.espejo));
    if (def.luz) todos.push(new LuzQueContesta(def.luz, piezas));
    if (def.caida) todos.push(new AlgoSeCae(def.caida));
    if (def.cinta) todos.push(new CintaEnLaMesa(def.cinta, mapa));
    if (def.mirilla) todos.push(new DetrasDeLaPuerta(def.mirilla, piezas));
    if (def.canica) todos.push(new CanicaQueVuelve(def.canica, mapa));
    if (def.cajita) todos.push(new CajaDeMusica(def.cajita, mapa, piezas));
    if (def.hora) todos.push(new HoraPendiente(def.hora, mapa, piezas));
    if (def.voz) todos.push(new VozDelMuro(def.voz, piezas.materiales));
    if (def.tubo) todos.push(new ElTubo(def.tubo));
    if (def.bajan && def.tubo) todos.push(new VanBajando(def.bajan, def.tubo.voces, def.tubo));
    if (def.turno) todos.push(new UltimoTurno(def.turno, piezas));
    if (def.contesta) todos.push(new AlgoContesta(def.contesta));
    this.todos = todos;
  }

  get sonando(): boolean {
    return this.todos.some((r) => r.sonando);
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    this.calma.actualizar(dt, ctx);
    for (const r of this.todos) r.actualizar(dt, ctx, this.calma.para(r.id));
  }

  alGolpear(golpe: Golpe, ctx: ContextoJuego): void {
    for (const r of this.todos) r.alGolpear?.(golpe, ctx);
  }

  esperaGolpe(punto: Vector3, ctx: ContextoJuego): boolean {
    return this.todos.some((r) => r.esperaGolpe?.(punto, ctx));
  }

  restablecer(ctx: ContextoJuego): void {
    this.calma.restablecer();
    for (const r of this.todos) r.restablecer(ctx);
  }

  /** Modo creador: que ese ocurra en cuanto se pueda. */
  apurar(id: string, ctx: ContextoJuego, cual?: string): void {
    this.calma.apurar(id);
    this.todos.find((r) => r.id === id)?.apurar(ctx, cual);
  }

  destruir(): void {
    for (const r of this.todos) r.destruir?.();
  }
}
