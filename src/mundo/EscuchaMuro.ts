// Aquí está el enigma de oído (M20): debajo del televisor de los vecinos, alguien golpea la pared. Pego la grabadora al
// muro donde más se oye, el televisor queda atrás y aparecen unos golpes por grupos (uno, tres, dos...). Si contesto lo
// mismo en el otro muro, el televisor se calla.
//
// Es COMPLEMENTARIO: no abre nada, no da objetos, no adelanta ni salta ningún acontecimiento, y sin él la historia sigue
// igual. No se puede perder: los golpes se vuelven a oír las veces que haga falta, equivocarse no cuesta nada y, si
// se mide el apartamento sin haberlo resuelto, simplemente ya no está.
// No toca a la criatura: no publica ruido (el televisor lo tapa todo), no usa sus sonidos ni la nombra, y mientras se
// mide no suena ni se deja tocar.
// Se puede resolver sin oír nada: cada grupo sale escrito con su dirección («dos golpes») y, en el muro, una lasca de
// pañete salta con cada golpe. Contestar no pide ritmo: solo hacer una pausa entre grupo y grupo.
// Los textos vienen del paquete del piso; aquí no se nombra ningún apartamento.
import { Group, Mesh, Vector3 } from 'three';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import { crearZonaToque, vincular, type Interactuable } from '../interaccion/Interactuable';
import { aleatorioDecorado, azarDecorado } from '../utilidades/Aleatorio';
import type { CaraSuperficie, DefEscucha } from './datos/TiposMapa';
import { ejesCara, puntoEnCara } from './Desgaste';
import { Lasca, piezaLisa } from './Lasca';
import type { RumorVecinos } from './RumorVecinos';

/** Los grupos posibles. Nunca tres golpes solos: eso ya lo sabe hacer él. */
const PATRONES: readonly (readonly number[])[] = [[2, 1, 3], [1, 3, 2], [3, 1, 2], [2, 3, 1], [1, 2, 1], [3, 2, 1], [1, 3, 1], [2, 1, 2]];
/** Desde más lejos que esto (m) no se enfoca; y si me alejo más que LEJOS mientras oigo, la grabadora se separa. */
const ALCANCE = 1.5;
const LEJOS = 2.4;
/** Segundos: entre golpe y golpe, entre grupo y grupo, y lo que tarda en oírse el primero. */
const ENTRE_GOLPES = 0.42;
const ENTRE_GRUPOS = 1.5;
const ANTES = 1.6;
/** Al contestar: cuánto silencio cierra un grupo, y cuánto borra una respuesta a medias. */
const CIERRA = 1.15;
const OLVIDA = 9;
/** Cada cuánto suena un golpe suelto cuando paso cerca sin haberlo oído bien (s). */
const LLAMADA: [number, number] = [11, 19];
const NOMBRES = ['', 'un golpe', 'dos golpes', 'tres golpes'];

/** Un momento de la secuencia que está sonando. */
interface Momento {
  t: number;
  hacer: (ctx: ContextoJuego) => void;
}

/** Un punto del muro donde se golpea: la zona que se enfoca y la lasca que salta. */
class PuntoMuro implements Interactuable {
  readonly objeto: Group;
  readonly activo = true;
  readonly centro: Vector3;
  private readonly lasca: Lasca;

  constructor(
    readonly id: string,
    d: { cara: CaraSuperficie; x: number; y: number; altura: number },
    private readonly etiqueta: string,
    private readonly dueno: { puedeTocar(ctx: ContextoJuego, punto: PuntoMuro): boolean; tocar(ctx: ContextoJuego, punto: PuntoMuro): void },
    materiales: BibliotecaMateriales,
  ) {
    this.centro = puntoEnCara(d.cara, d.x, d.y, d.altura);
    this.lasca = new Lasca(d.cara, this.centro, 0xb3a890, materiales);
    this.objeto = this.lasca.objeto;
    this.objeto.add(crearZonaToque(0.16));
    vincular(this.objeto, this);
  }

  enfocable(ctx: ContextoJuego): boolean {
    return ctx.camara.position.distanceTo(this.centro) < ALCANCE && this.dueno.puedeTocar(ctx, this);
  }

  texto(): string {
    return this.etiqueta;
  }

  interactuar(ctx: ContextoJuego): void {
    this.dueno.tocar(ctx, this);
  }

  /** Un golpe aquí: suena en el muro y la lasca salta. */
  golpear(ctx: ContextoJuego, volumen: number, tono: number): void {
    const { x, y, z } = this.centro;
    ctx.audio.reproducir('golpe', { posicion: { x, y, z }, volumen, tono, variacion: 0.03, reverb: 0.3, decorativo: true });
    this.lasca.saltar();
  }

  actualizar(dt: number): void {
    this.lasca.actualizar(dt);
  }

  quieto(): void {
    this.lasca.quieta();
  }
}

/** Lo que sale de debajo del guardaescoba al contestar bien. */
class PapelMuro implements Interactuable {
  readonly objeto = new Group();
  private readonly hoja = new Group();
  private salida = 0;
  private puesto = false;

  constructor(
    readonly id: string,
    private readonly def: DefEscucha['papel'],
    materiales: BibliotecaMateriales,
  ) {
    const { n } = ejesCara(def.cara);
    this.objeto.position.copy(puntoEnCara(def.cara, def.x, def.y, 0.012));
    this.objeto.rotation.y = Math.atan2(n.x, n.z);
    this.hoja.add(new Mesh(piezaLisa(0.15, 0.002, 0.2, 0xc8bfa4), materiales.electricos));
    // Los renglones, a lápiz, de un niño: cada uno a su altura.
    for (let i = 0; i < 6; i++) {
      const renglon = new Mesh(piezaLisa(0.06 + ((i * 37) % 5) * 0.012, 0.0008, 0.004, 0x3c3a3a), materiales.electricos);
      renglon.position.set(-0.012 + ((i * 13) % 4) * 0.006, 0.0015, -0.07 + i * 0.027);
      renglon.rotation.y = (((i * 7) % 5) - 2) * 0.03;
      this.hoja.add(renglon);
    }
    this.hoja.rotation.y = 0.12;
    const zona = crearZonaToque(0.16);
    zona.position.z = 0.16;
    this.objeto.add(this.hoja, zona);
    vincular(this.objeto, this);
    this.poner(false, true);
  }

  get activo(): boolean {
    return this.puesto;
  }

  puntoInteraccion(destino: Vector3): Vector3 {
    return this.objeto.localToWorld(destino.set(0, 0, 0.16));
  }

  /** `deUnaVez`: ya estaba ahí (una partida guardada). Si no, sale despacio de debajo del muro. */
  poner(si: boolean, deUnaVez: boolean): void {
    this.puesto = si;
    this.salida = si && !deUnaVez ? 0 : 1;
    this.objeto.visible = si;
    this.colocar();
  }

  private colocar(): void {
    this.hoja.position.z = -0.12 + 0.28 * this.salida;
  }

  actualizar(dt: number): void {
    if (!this.puesto || this.salida >= 1) return;
    this.salida = Math.min(1, this.salida + dt / 0.9);
    this.colocar();
  }

  texto(): string {
    return this.def.texto;
  }

  interactuar(ctx: ContextoJuego): void {
    ctx.bus.emit('tarjeta', { titulo: this.def.linea, subtitulo: '', estilo: 'nota' });
    ctx.progreso.marcarSilencioso(`examinado:${this.id}`);
  }
}

export class EscuchaMuro {
  readonly interactuables: readonly Interactuable[];
  private readonly oir: PuntoMuro;
  private readonly responder: PuntoMuro;
  private readonly papel: PapelMuro;
  private readonly bandera: string;
  private patron: readonly number[] = PATRONES[0];
  /** Ya oí el patrón entero: puedo contestar. */
  private oido = false;
  /** Lo que está sonando (el patrón, una respuesta), y dónde. */
  private secuencia: Momento[] = [];
  private reloj = 0;
  private sonando: PuntoMuro | null = null;
  /** Mi respuesta: los grupos cerrados, los golpes del que está abierto y el silencio desde el último. */
  private grupos: number[] = [];
  private abiertos = 0;
  private silencio = 0;
  private fallos = 0;
  private llamada = 4;
  private aviso = false;

  constructor(
    private readonly def: DefEscucha,
    private readonly rumor: RumorVecinos | null,
    materiales: BibliotecaMateriales,
  ) {
    this.bandera = `escucha:${def.id}`;
    this.oir = new PuntoMuro(`${def.id}_oir`, def.oir, def.oir.texto, this, materiales);
    this.responder = new PuntoMuro(`${def.id}_responder`, def.responder, def.responder.texto, this, materiales);
    this.papel = new PapelMuro(`${def.id}_papel`, def.papel, materiales);
    this.interactuables = [this.oir, this.responder, this.papel];
  }

  /** Los grupos que hay que contestar (para las pruebas). */
  get respuesta(): readonly number[] {
    return this.patron;
  }

  /** ¿Está sonando algo del enigma? */
  get suena(): boolean {
    return this.secuencia.length > 0;
  }

  resuelto(ctx: ContextoJuego): boolean {
    return ctx.progreso.tiene(this.bandera);
  }

  /** Se puede jugar: no se está midiendo, no pasó ya el final del apartamento y no está resuelto. */
  private abierto(ctx: ContextoJuego): boolean {
    return !ctx.grabadora.midiendo && !ctx.progreso.tiene(this.def.termina) && !this.resuelto(ctx);
  }

  puedeTocar(ctx: ContextoJuego, punto: PuntoMuro): boolean {
    if (!this.abierto(ctx) || this.suena) return false;
    return punto === this.oir || this.oido;
  }

  tocar(ctx: ContextoJuego, punto: PuntoMuro): void {
    if (!this.puedeTocar(ctx, punto)) return;
    if (punto === this.oir && !ctx.grabadora.enMano) this.decir(ctx, 'Necesito la grabadora. La dejé en el piso.');
    else if (punto === this.oir) this.escuchar(ctx);
    else this.contestar(ctx);
  }

  /** La grabadora contra el muro: el televisor se aparta y suena el patrón. */
  private escuchar(ctx: ContextoJuego): void {
    const { x, y, z } = this.oir.centro;
    ctx.audio.reproducir('bip', { posicion: { x, y, z }, volumen: 0.18, decorativo: true });
    ctx.audio.reproducir('siseo_cinta', { posicion: { x, y, z }, volumen: 0.22, tono: 0.9, retraso: 0.2, decorativo: true });
    this.decir(ctx, this.def.dice.alPegar);
    if (this.rumor) this.rumor.apartado = true;
    const fin = this.programarPatron(this.oir, ANTES);
    this.en(fin + 0.9, (c) => {
      this.oido = true;
      this.decir(c, this.def.dice.alOir);
    });
    this.empezar(this.oir);
  }

  /** Un golpe mío. Los grupos se separan con una pausa. */
  private contestar(ctx: ContextoJuego): void {
    this.responder.golpear(ctx, 0.3, 1.35);
    this.abiertos++;
    this.silencio = 0;
  }

  private revisarRespuesta(dt: number, ctx: ContextoJuego): void {
    if (this.abiertos === 0 && this.grupos.length === 0) return;
    this.silencio += dt;
    if (this.abiertos > 0 && this.silencio >= CIERRA) {
      this.grupos.push(this.abiertos);
      this.abiertos = 0;
      // Le muestro lo que conté: quien no oye sus propios golpes también sabe en cuáles va.
      this.contar(ctx, this.responder, this.grupos[this.grupos.length - 1]);
      if (this.grupos.length >= this.patron.length) this.juzgar();
    } else if (this.silencio >= OLVIDA) this.grupos = [];
  }

  private juzgar(): void {
    const bien = this.grupos.every((g, i) => g === this.patron[i]);
    this.grupos = [];
    if (bien) this.acertar();
    else {
      this.fallos++;
      this.en(1.3, (c) => this.decir(c, this.def.dice.nada));
      // A la segunda, el muro lo repite aquí mismo.
      if (this.fallos >= 2) this.programarPatron(this.responder, 3.6);
    }
    this.empezar(this.responder);
  }

  private acertar(): void {
    this.en(1.4, (c) => {
      c.progreso.marcarSilencioso(this.bandera);
      this.decir(c, this.def.dice.baja);
    });
    this.en(4.6, (c) => {
      this.responder.golpear(c, 0.2, 1.75);
      this.contar(c, this.responder, 2);
    });
    this.en(4.6 + ENTRE_GOLPES, (c) => this.responder.golpear(c, 0.2, 1.75));
    this.en(7, (c) => {
      const { x, z } = this.papel.objeto.position;
      this.papel.poner(true, false);
      c.audio.reproducir('papel', { posicion: { x, y: 0.05, z }, volumen: 0.4, tono: 0.85, decorativo: true });
      c.bus.emit('sonido-relevante', { descripcion: this.def.dice.papel, x, z });
    });
  }

  /** Pongo en la cola los golpes del patrón desde `t`. Devuelvo cuándo termina. */
  private programarPatron(punto: PuntoMuro, t: number): number {
    for (const cuantos of this.patron) {
      this.en(t, (c) => this.contar(c, punto, cuantos));
      for (let i = 0; i < cuantos; i++) this.en(t + i * ENTRE_GOLPES, (c) => punto.golpear(c, 0.26, 1.75));
      t += (cuantos - 1) * ENTRE_GOLPES + ENTRE_GRUPOS;
    }
    return t - ENTRE_GRUPOS;
  }

  private en(t: number, hacer: Momento['hacer']): void {
    this.secuencia.push({ t, hacer });
  }

  private empezar(punto: PuntoMuro): void {
    this.reloj = 0;
    this.sonando = punto;
    this.secuencia.sort((a, b) => a.t - b.t);
  }

  private contar(ctx: ContextoJuego, punto: PuntoMuro, cuantos: number): void {
    ctx.bus.emit('sonido-relevante', { descripcion: NOMBRES[cuantos] ?? 'muchos golpes', x: punto.centro.x, z: punto.centro.z });
  }

  private decir(ctx: ContextoJuego, texto: string): void {
    ctx.bus.emit('subtitulo', { texto, duracion: 3.6 });
  }

  private parar(): void {
    this.secuencia = [];
    this.sonando = null;
    this.grupos = [];
    this.abiertos = 0;
    this.silencio = 0;
    if (this.rumor) this.rumor.apartado = false;
  }

  actualizar(dt: number, ctx: ContextoJuego, apartamento: string | undefined): void {
    this.oir.actualizar(dt);
    this.responder.actualizar(dt);
    this.papel.actualizar(dt);
    if (this.sonando) {
      this.avanzar(dt, ctx);
      return;
    }
    // Se cortó justo al acertar (me puse a medir): el papel ya cuenta como salido.
    if (this.resuelto(ctx) && !this.papel.activo) this.papel.poner(true, true);
    if (!this.abierto(ctx)) return;
    if (apartamento !== this.def.apartamento) return;
    this.revisarRespuesta(dt, ctx);
    if (!this.oido) this.llamar(dt, ctx);
  }

  private avanzar(dt: number, ctx: ContextoJuego): void {
    // Me puse a medir, o me alejé del muro mientras oía: se corta, y se puede volver a empezar.
    const lejos = this.sonando === this.oir && ctx.camara.position.distanceTo(this.oir.centro) > LEJOS;
    // O la dejé en el piso a mitad de la escucha (CX-21). Contestar es con la mano: para eso no hace falta.
    if (lejos || ctx.grabadora.midiendo || (this.sonando === this.oir && !ctx.grabadora.enMano)) {
      this.parar();
      return;
    }
    this.reloj += dt;
    while (this.secuencia.length > 0 && this.secuencia[0].t <= this.reloj) this.secuencia.shift()?.hacer(ctx);
    if (this.secuencia.length === 0) this.parar();
  }

  /** Cerca del muro, de vez en cuando, un golpecito suelto: el oído encuentra el sitio. La primera vez, también escrito. */
  private llamar(dt: number, ctx: ContextoJuego): void {
    if (ctx.camara.position.distanceTo(this.oir.centro) > 3.2) return;
    this.llamada -= dt;
    if (this.llamada > 0) return;
    this.llamada = aleatorioDecorado(LLAMADA[0], LLAMADA[1]);
    this.oir.golpear(ctx, 0.12, 1.75);
    if (this.aviso) return;
    this.aviso = true;
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.dice.llamada, x: this.oir.centro.x, z: this.oir.centro.z });
  }

  /** Al cargar o al morir: lo resuelto sigue resuelto (el papel está ahí); lo demás empieza de nuevo. */
  restablecer(ctx: ContextoJuego): void {
    this.parar();
    this.oir.quieto();
    this.responder.quieto();
    this.oido = false;
    this.fallos = 0;
    this.llamada = 4;
    this.aviso = false;
    this.patron = PATRONES[Math.floor(azarDecorado() * PATRONES.length)];
    this.papel.poner(this.resuelto(ctx), true);
  }
}
