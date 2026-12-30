// Aquí está el PROTOTIPO del escondite (E1): meterme debajo de una mesa cubierta. Solo existe en desarrollo (Nivel lo
// arma detrás de import.meta.env.DEV); el creador quiere probar primero si da miedo.
//
// Ella es ciega: esconderse no la engaña, solo tapa algo de lo que hago. Cambio un riesgo (moverme) por otro (quedarme
// sin aire, sin ver y sin salida). Lo que NO cambia, a propósito:
// - mi posición es real (debajo de la mesa): me oye, me siente y me alcanza ahí con las reglas de siempre;
// - entrar y salir es moverse y hace ruido: a su lado me siente, y si me está cazando, sigue cazando;
// - respiro con el miedo que tenga, y contener el aire es lo mismo que afuera.
// No se guarda nada de esto: cargar, morir o cambiar de piso me dejan afuera (Jugador.teletransportar me suelta).
import { Group, type Object3D, type Vector3 } from 'three';
import type { EstadoEntrada } from '../entrada/AccionesEntrada';
import { crearZonaToque, vincular, type Interactuable } from '../interaccion/Interactuable';
import type { Jugador } from '../jugador/Jugador';
import type { Refugio, VistaRefugio } from '../jugador/Refugio';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import { CONFIG } from '../config/ConfiguracionJuego';
import { amortiguar, interpolar, limitar, normalizarAngulo, suavizar } from '../utilidades/Matematicas';
import { resolverCirculo, type CajaColision } from './Colisiones';
import type { DefEscondite } from './datos/TiposMapa';
import type { Mueble } from './Muebles';
import { LADOS, TelaEscondite, type Lado } from './TelaEscondite';

/** Segundos que tardo en meterme y en salir. En ese tiempo todavía me puede atrapar. */
const ENTRAR = 1.25;
const SALIR = 1.05;
/** Cuando el paño ya me tapa la cara: ahí cambio de afuera a adentro (o al revés). */
const TAPADO = 0.5;
/** Desde cuántos metros del borde de la tela me puedo meter. */
const ALCANCE = 1.15;
/** Segundos entre salir y poder volver a entrar: no sirve para entrar y salir sin parar. */
const DESCANSO = 4;
/** Lo que se oye la tela al entrar y al salir (un paso agachado es 0.12). */
const RUIDO_TELA = 0.1;
/** Altura de mis ojos adentro, y cuánto puedo girar la cabeza hacia cada lado y arriba o abajo (radianes). */
const OJOS = 0.4;
const GIRO = 1.1;
const ARRIBA = 0.42;
const ABAJO = 0.5;
/** La tela sale esto más allá de la tabla: mis ojos van por dentro de la tabla. */
const VUELO = 0.16;
/** Espacio de más entre mi cuerpo y la mesa al salir. */
const HOLGURA = 0.07;
/** Si ella tapa una salida (metros), prefiero otra; si las tapa todas, espero esto (segundos) y salgo igual. */
const SALIDA_OCUPADA = 0.75;
const ESPERA_OCUPADA = 2;
/** Cada cuánto (segundos) digo por escrito que camina cerca, y desde dónde (metros). */
const CADA_PASOS = 2.4;
const PASOS_CERCA = 6;
/** A oscuras, mis ojos se acostumbran: cuánto más claro acabo viendo. Con la linterna prendida, nada. */
const OJOS_HECHOS = 2.1;

type Fase = 'fuera' | 'entrando' | 'dentro' | 'saliendo';

interface Punto {
  x: number;
  z: number;
}

interface Salida extends Punto {
  readonly lado: Lado;
}

export class Escondite implements Interactuable, Refugio {
  /** Apagado hasta que el creador lo prende en F8 (CX-42). No se guarda: al recargar vuelve a estar apagado. */
  static habilitado = false;
  readonly id: string;
  /** Lo que se toca: la mesa entera. Y adentro, lo que se ve estando metido. */
  readonly objeto = new Group();
  private readonly tela: TelaEscondite;
  private readonly sabana: Object3D;
  private readonly caja: CajaColision;
  private readonly centro: Punto;
  private fase: Fase = 'fuera';
  private t = 0;
  private lado: Lado = LADOS[0];
  private ladoSalida: Lado = LADOS[0];
  private readonly desde = { x: 0, z: 0, ojos: 0, yaw: 0, pitch: 0 };
  private hasta: Punto = { x: 0, z: 0 };
  private cambiado = false;
  private cerrado = false;
  private descansoHasta = 0;
  private esperando = -1;
  private hastaPasos = 0;
  private tiempo = 0;
  private atrapado = false;
  /** Ya expliqué cómo es estar aquí: se dice una vez, no cada vez que me meto. */
  private explicado = false;
  private jugador: Jugador | null = null;
  private luzApagada = false;
  private ctx: ContextoJuego | null = null;

  constructor(
    private readonly def: DefEscondite,
    mueble: Mueble,
    materiales: BibliotecaMateriales,
  ) {
    if (!mueble.caja) throw new Error(`El escondite "${def.id}" necesita un mueble que ocupe espacio.`);
    this.id = def.id;
    this.caja = mueble.caja;
    this.sabana = mueble.objeto.children[0];
    const { minX, maxX, minZ, maxZ } = this.caja;
    this.centro = { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 };
    this.tela = new TelaEscondite((maxX - minX) / 2 - VUELO, (maxZ - minZ) / 2 - VUELO, materiales);
    this.objeto.position.set(this.centro.x, 0, this.centro.z);
    const zona = crearZonaToque(1);
    zona.scale.set((maxX - minX) / 2, 0.5, (maxZ - minZ) / 2);
    zona.position.y = 0.45;
    this.objeto.add(zona, this.tela.interior);
    vincular(this.objeto, this);
  }

  // --- Lo que ve el sistema de interacción ---
  get activo(): boolean {
    return Escondite.habilitado && !this.cerrado && this.fase === 'fuera';
  }

  enfocable(ctx: ContextoJuego): boolean {
    if (!this.activo) return false;
    const j = ctx.jugador.posicion;
    if (ctx.programador.ahora < this.descansoHasta || ctx.grabadora.midiendo || ctx.jugador.pie !== 'piso') return false;
    const [desde, hasta] = this.def.noEntre ?? [];
    if (desde && hasta && ctx.progreso.tiene(desde) && !ctx.progreso.tiene(hasta)) return false;
    return this.distanciaAlBorde(j) < ALCANCE && this.entradaPara(j, ctx) !== null;
  }

  puntoInteraccion(destino: Vector3): Vector3 {
    return destino.set(this.centro.x, 0.55, this.centro.z);
  }

  get discreto(): boolean {
    return this.fase !== 'fuera';
  }

  texto(): string {
    return this.fase === 'fuera' ? 'Esconderte debajo de la mesa' : 'Salir de debajo';
  }

  interactuar(ctx: ContextoJuego): void {
    if (this.fase === 'fuera') this.entrar(ctx);
    else if (this.fase === 'dentro') this.pedirSalir(ctx);
  }

  restablecer(ctx: ContextoJuego): void {
    if (this.jugador?.refugio === this) this.jugador.dejarRefugio();
    this.soltar();
    // Lo que ya pasó en la partida que cargo también cuenta: la bandera no vuelve a avisar (CX-23).
    this.cerrado = this.def.cierra?.some((b) => ctx.progreso.tiene(b)) ?? false;
    this.descansoHasta = 0;
  }

  alBandera(nombre: string): void {
    if (this.def.cierra?.includes(nombre)) this.cerrado = true;
  }

  // --- Lo que ve el jugador (Refugio) ---
  readonly abajo = true;

  get tapado(): number {
    return this.fase === 'dentro' ? this.def.tapado : 1;
  }

  get accion(): Interactuable | null {
    return this.fase === 'dentro' ? this : null;
  }

  dejaVer(ojos: { x: number; y: number; z: number }, x: number, y: number, z: number): boolean {
    // Mientras la tela no esté puesta (todavía afuera, o arrancada) no tapa nada.
    return !this.tela.interior.visible || this.atrapado || this.tela.dejaVer(this.lado, this.centro, ojos, x, y, z);
  }

  deVerdadSeVe(ojos: { x: number; y: number; z: number }, x: number, y: number, z: number): boolean {
    return !this.tela.interior.visible || this.atrapado || this.tela.pasa(this.lado, this.centro, ojos, x, y, z);
  }

  soltar(): void {
    this.fase = 'fuera';
    this.esperando = -1;
    this.atrapado = false;
    this.tela.mostrar(null);
    this.tela.roce.visible = false;
    this.tela.roce.removeFromParent();
    this.sabana.visible = true;
    this.ctx?.audio.fijarCubierta(false);
    if (this.ctx) this.ctx.renderizador.adaptacion = 1;
    if (this.jugador) this.jugador.respiracion.cercania = 1;
    this.jugador = null;
    this.ctx = null;
  }

  actualizar(dt: number, entrada: EstadoEntrada | null, jugador: Jugador, ctx: ContextoJuego): VistaRefugio {
    this.tiempo += dt;
    if (!entrada) return this.quieto(jugador, ctx);
    switch (this.fase) {
      case 'entrando':
        return this.avanzarEntrada(dt, jugador, ctx);
      case 'saliendo':
        return this.avanzarSalida(dt, jugador, ctx);
      default:
        return this.mirar(dt, entrada, jugador, ctx);
    }
  }

  // --- Entrar ---
  private entrar(ctx: ContextoJuego): void {
    const j = ctx.jugador;
    const punto = this.enfocable(ctx) ? this.entradaPara(j.posicion, ctx) : null;
    if (!punto) return;
    this.jugador = j;
    this.ctx = ctx;
    this.fase = 'entrando';
    this.t = 0;
    this.cambiado = false;
    this.lado = punto.lado;
    this.hasta = punto;
    Object.assign(this.desde, { x: j.posicion.x, z: j.posicion.z, ojos: ctx.camara.position.y, yaw: j.yaw, pitch: j.pitch });
    ctx.camara.add(this.tela.roce);
    this.tela.rozar(0);
    j.refugio = this;
    j.agachado = true;
    this.luzApagada = false;
    this.sonarTela(ctx, 0.25);
  }

  private avanzarEntrada(dt: number, j: Jugador, ctx: ContextoJuego): VistaRefugio {
    this.t = Math.min(1, this.t + dt / ENTRAR);
    const { t, desde, hasta, centro, lado } = this;
    // Hasta el borde de la tela, agachándome; después, por debajo.
    const a = suavizar(limitar(t / TAPADO, 0, 1));
    const b = suavizar(limitar((t - TAPADO) / (1 - TAPADO), 0, 1));
    j.posicion.x = interpolar(interpolar(desde.x, hasta.x, a), centro.x, b);
    j.posicion.z = interpolar(interpolar(desde.z, hasta.z, a), centro.z, b);
    const haciaMesa = Math.atan2(lado.nx, lado.nz);
    if (!this.luzApagada && t > 0.27) {
      // Al levantar la tela apago la luz. Adentro la puedo volver a prender, pero hace clic, y el clic se oye.
      this.luzApagada = true;
      if (ctx.linterna.encendida) ctx.audio.reproducir('clic', { bus: 'voz', volumen: 0.3, tono: 0.8 });
      ctx.linterna.encendida = false;
    }
    if (t < TAPADO) {
      j.yaw = desde.yaw + normalizarAngulo(haciaMesa - desde.yaw) * a;
      j.pitch = interpolar(desde.pitch, -0.15, a);
    } else if (!this.cambiado) {
      this.cambiado = true;
      // Con el paño en la cara, me doy la vuelta: quedo mirando hacia donde entré.
      j.yaw = this.yawAfuera;
      j.pitch = 0;
      this.ponerAdentro(true, j, ctx);
      this.emitirRuido(ctx);
    }
    this.tela.rozar(limitar((t - 0.26) / 0.62, 0, 1));
    const ojos = this.ojos(j, b);
    if (t >= 1) {
      this.fase = 'dentro';
      this.tela.roce.visible = false;
      this.hastaPasos = 0.6;
      if (!this.explicado) ctx.bus.emit('pista', { id: 'escondite', texto: 'La tela tapa algo de lo que se te oye, no todo. Contén el aire con {aguantar}; sales con {interactuar}, hacia donde mires.' });
      this.explicado = true;
    }
    const y = t < TAPADO ? interpolar(desde.ojos, 0.62, a) : interpolar(0.5, OJOS, b);
    const balanceo = ctx.ajustes.valores.movimientoCabeza ? Math.sin(t * Math.PI) * 0.05 : 0;
    return t < TAPADO ? { x: j.posicion.x, y, z: j.posicion.z, giro: balanceo } : { ...ojos, y, giro: balanceo };
  }

  // --- Adentro ---
  private mirar(dt: number, e: EstadoEntrada, j: Jugador, ctx: ContextoJuego): VistaRefugio {
    const afuera = this.yawAfuera;
    j.yaw = afuera + limitar(normalizarAngulo(j.yaw - e.mirarX - afuera), -GIRO, GIRO);
    j.pitch = limitar(j.pitch - e.mirarY, -ABAJO, ARRIBA);
    j.posicion.set(this.centro.x, 0, this.centro.z);
    this.avisarPasos(dt, ctx);
    const r = ctx.renderizador;
    r.adaptacion = amortiguar(r.adaptacion, ctx.linterna.iluminando ? 1 : OJOS_HECHOS, ctx.linterna.iluminando ? 6 : 0.7, dt);
    if (this.esperando >= 0) {
      this.esperando -= dt;
      this.intentarSalir(ctx, this.esperando < 0);
    }
    // El vaivén de estar agazapado: con el aire contenido, ni eso.
    const vaiven = ctx.ajustes.valores.movimientoCabeza && !j.respiracion.aguantando ? Math.sin(this.tiempo * (1.4 + j.estres * 2.4)) * 0.006 : 0;
    const v = this.ojos(j, 1);
    return { ...v, y: OJOS + vaiven, giro: 0 };
  }

  /** Mis ojos, junto a la abertura; asomo un poco hacia donde miro. */
  private ojos(j: Jugador, adelanto: number): VistaRefugio {
    const { lado, tela, centro } = this;
    const fondo = (lado.nx ? tela.a : tela.b) - 0.27;
    const lateral = Math.sin(normalizarAngulo(j.yaw - this.yawAfuera)) * 0.07;
    return { x: centro.x + (lado.nx * fondo + lado.nz * lateral) * adelanto, y: OJOS, z: centro.z + (lado.nz * fondo - lado.nx * lateral) * adelanto, giro: 0 };
  }

  /** La mirada (yaw) que da hacia afuera por mi lado: adelante es (−sen yaw, −cos yaw). */
  private get yawAfuera(): number {
    return Math.atan2(-this.lado.nx, -this.lado.nz);
  }

  /** Sus pasos se oyen; quien no puede oírlos los lee, con su dirección. */
  private avisarPasos(dt: number, ctx: ContextoJuego): void {
    this.hastaPasos -= dt;
    const e = ctx.entidad;
    if (this.hastaPasos > 0 || !e.fisica || e.velocidadActual < 0.3 || e.distanciaAlJugador(ctx) > PASOS_CERCA) return;
    this.hastaPasos = CADA_PASOS;
    ctx.bus.emit('sonido-relevante', { descripcion: 'pasos pesados, cerca de la mesa', x: e.posicion.x, z: e.posicion.z });
  }

  /** Me atraparon: la tela ya no está y no me muevo más. */
  private quieto(j: Jugador, ctx: ContextoJuego): VistaRefugio {
    if (!this.atrapado) {
      this.atrapado = true;
      if (!this.cambiado) this.ponerAdentro(true, j, ctx);
      this.tela.arrancar();
      this.tela.roce.visible = false;
      ctx.renderizador.adaptacion = 1;
      ctx.audio.fijarCubierta(false);
      ctx.audio.reproducir('tela', { bus: 'voz', volumen: 0.9, tono: 1.25 });
    }
    const p = ctx.camara.position;
    return { x: p.x - j.efectos.desplazamiento.x, y: p.y - j.efectos.desplazamiento.y, z: p.z, giro: 0 };
  }

  // --- Salir ---
  private pedirSalir(ctx: ContextoJuego): void {
    if (this.esperando >= 0) return;
    if (this.intentarSalir(ctx, false)) return;
    this.esperando = ESPERA_OCUPADA;
    ctx.bus.emit('subtitulo', { texto: '[Hay algo justo afuera. No puedes salir todavía]', duracion: 2, tipo: 'efecto' });
  }

  /** Busco por dónde y empiezo a salir. `igual`: aunque ella tape la salida (nunca quedo encerrado por eso). */
  private intentarSalir(ctx: ContextoJuego, igual: boolean): boolean {
    const j = ctx.jugador;
    const salida = this.mejorSalida(j.yaw, ctx, igual);
    if (!salida) {
      // Todo tapado por muebles: no atravieso nada. Sigo intentando mientras el piso no cambie.
      if (igual) this.esperando = ESPERA_OCUPADA;
      return false;
    }
    this.esperando = -1;
    this.fase = 'saliendo';
    this.t = 0;
    this.cambiado = false;
    this.hasta = salida;
    this.ladoSalida = salida.lado;
    Object.assign(this.desde, { x: ctx.camara.position.x, z: ctx.camara.position.z, ojos: OJOS, yaw: j.yaw, pitch: j.pitch });
    this.sonarTela(ctx, 0);
    return true;
  }

  private avanzarSalida(dt: number, j: Jugador, ctx: ContextoJuego): VistaRefugio {
    this.t = Math.min(1, this.t + dt / SALIR);
    ctx.renderizador.adaptacion = amortiguar(ctx.renderizador.adaptacion, 1, 3, dt);
    const { t, desde, hasta, centro } = this;
    const s = suavizar(limitar((t - 0.2) / 0.8, 0, 1));
    j.posicion.x = interpolar(centro.x, hasta.x, s);
    j.posicion.z = interpolar(centro.z, hasta.z, s);
    if (!this.cambiado && t >= 0.42) {
      this.cambiado = true;
      // Salgo mirando hacia afuera por el lado que elegí; si ya miraba para allá, no giro.
      const afuera = Math.atan2(-this.ladoSalida.nx, -this.ladoSalida.nz);
      j.yaw = afuera + limitar(normalizarAngulo(desde.yaw - afuera), -0.6, 0.6);
      this.ponerAdentro(false, j, ctx);
      this.emitirRuido(ctx);
    }
    this.tela.rozar(limitar(t / 0.84, 0, 1));
    const y = this.cambiado ? interpolar(0.5, CONFIG.alturaOjosAgachado, suavizar(limitar((t - 0.5) / 0.5, 0, 1))) : OJOS;
    if (t >= 1) {
      j.posicion.x = hasta.x;
      j.posicion.z = hasta.z;
      j.refugio = null;
      this.descansoHasta = ctx.programador.ahora + DESCANSO;
      this.soltar();
    }
    return { x: this.cambiado ? j.posicion.x : desde.x, y, z: this.cambiado ? j.posicion.z : desde.z, giro: 0 };
  }

  // --- Geometría ---
  private distanciaAlBorde(p: Punto): number {
    const { minX, maxX, minZ, maxZ } = this.caja;
    return Math.hypot(Math.max(minX - p.x, 0, p.x - maxX), Math.max(minZ - p.z, 0, p.z - maxZ));
  }

  /** El nivel entrega copias de las cajas: la reconozco por dónde está. */
  private esLaMesa(c: CajaColision): boolean {
    return c.minX === this.caja.minX && c.minZ === this.caja.minZ;
  }

  /** ¿Quepo de pie en ese punto sin tocar un muro, una puerta ni otro mueble? */
  private libre(p: Punto, ctx: ContextoJuego, conMesa: boolean): boolean {
    const cajas = ctx.nivel.cajasCercanas(p.x, p.z).filter((c) => conMesa || !this.esLaMesa(c));
    const prueba = { x: p.x, z: p.z };
    resolverCirculo(prueba, CONFIG.radioJugador, cajas);
    return Math.hypot(prueba.x - p.x, prueba.z - p.z) < 0.005;
  }

  /** Un punto pegado a ese lado de la mesa, corrido `s` metros a lo largo. */
  private junto(lado: Lado, s: number): Punto {
    const { minX, maxX, minZ, maxZ } = this.caja;
    const lejos = (lado.nx ? (maxX - minX) / 2 : (maxZ - minZ) / 2) + CONFIG.radioJugador + HOLGURA;
    return { x: this.centro.x + (lado.nx ? lado.nx * lejos : s), z: this.centro.z + (lado.nx ? s : lado.nz * lejos) };
  }

  /** Por qué lado me meto desde donde estoy: el que tengo enfrente, si nada se interpone hasta él. */
  private entradaPara(j: Punto, ctx: ContextoJuego): Salida | null {
    const { centro, caja } = this;
    const dx = Math.max(caja.minX - j.x, 0, j.x - caja.maxX);
    const dz = Math.max(caja.minZ - j.z, 0, j.z - caja.maxZ);
    const lado = LADOS.find((l) => (dz >= dx ? l.nz === Math.sign(j.z - centro.z) : l.nx === Math.sign(j.x - centro.x)));
    if (!lado) return null;
    const medio = lado.nx ? (caja.maxZ - caja.minZ) / 2 : (caja.maxX - caja.minX) / 2;
    const s = limitar(lado.nx ? j.z - centro.z : j.x - centro.x, -medio * 0.6, medio * 0.6);
    const p = this.junto(lado, s);
    return this.sinObstaculos(j, p, ctx) ? { ...p, lado } : null;
  }

  /** ¿Paso de un punto al otro sin rozar nada que no sea la mesa misma? */
  private sinObstaculos(a: Punto, b: Punto, ctx: ContextoJuego): boolean {
    for (let k = 1; k <= 5; k++) if (!this.libre({ x: interpolar(a.x, b.x, k / 5), z: interpolar(a.z, b.z, k / 5) }, ctx, false)) return false;
    return true;
  }

  /** La salida libre más parecida a donde miro. */
  private mejorSalida(yaw: number, ctx: ContextoJuego, igual: boolean): Salida | null {
    const e = ctx.entidad;
    let mejor: Salida | null = null;
    let nota = -Infinity;
    for (const lado of LADOS) {
      const medio = lado.nx ? (this.caja.maxZ - this.caja.minZ) / 2 : (this.caja.maxX - this.caja.minX) / 2;
      for (const f of [0, -0.55, 0.55]) {
        const p = this.junto(lado, f * medio);
        if (!this.libre(p, ctx, true) || !this.sinObstaculos(this.centro, p, ctx)) continue;
        if (!igual && e.fisica && Math.hypot(e.posicion.x - p.x, e.posicion.z - p.z) < SALIDA_OCUPADA) continue;
        const dx = p.x - this.centro.x;
        const dz = p.z - this.centro.z;
        const n = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / Math.hypot(dx, dz);
        if (n > nota) {
          nota = n;
          mejor = { ...p, lado };
        }
      }
    }
    return mejor;
  }

  // --- Lo que cambia al cruzar la tela ---
  private ponerAdentro(si: boolean, j: Jugador, ctx: ContextoJuego): void {
    this.sabana.visible = !si;
    this.tela.mostrar(si ? this.lado : null);
    j.respiracion.cercania = si ? 1.6 : 1;
    ctx.audio.fijarCubierta(si);
  }

  private sonarTela(ctx: ContextoJuego, retraso: number): void {
    ctx.audio.reproducir('tela', { bus: 'voz', volumen: 0.5, variacion: 0.08, retraso });
  }

  private emitirRuido(ctx: ContextoJuego): void {
    const p = ctx.jugador.posicion;
    ctx.bus.emit('ruido', { x: p.x, z: p.z, intensidad: RUIDO_TELA, origen: 'jugador', causa: 'otro' });
  }
}
