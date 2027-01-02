// Aquí está el escondite (E1; desde M39, con tres formas: debajo de una mesa cubierta, debajo de una cama y dentro de un ropero). Lo que
// distingue a cada una está en escondites/; aquí, lo que vale para todas. Solo existe donde existe lo nuevo (config/Novedades.ts).
//
// Ella es ciega: esconderse no la engaña, solo tapa algo de lo que hago. Cambio un riesgo (moverme) por otro (quedarme
// sin aire, sin ver y casi sin salida). Lo que NO cambia, a propósito:
// - mi posición es real (debajo de la mesa): me oye, me siente y me alcanza ahí con las reglas de siempre;
// - entrar y salir es moverse y hace ruido: a su lado me siente, y si me está cazando, sigue cazando;
// - respiro con el miedo que tenga, y contener el aire es lo mismo que afuera.
// Y lo que le agrega (M39): si se detiene a escuchar cerca, se acerca y tantea (escondites/Ronda.ts); si me descubre, tengo el tiempo justo
// de salir por el otro lado; y si me escondo siempre en el mismo sitio, algún día va a mirar ahí.
// No se guarda nada de esto: cargar, morir o cambiar de piso me dejan afuera (Jugador.teletransportar me suelta).
import { Group, Vector3 } from 'three';
import type { EstadoEntrada } from '../entrada/AccionesEntrada';
import type { Entidad } from '../ia/Entidad';
import { crearZonaToque, vincular, type Interactuable } from '../interaccion/Interactuable';
import type { Jugador } from '../jugador/Jugador';
import type { Refugio, VistaRefugio } from '../jugador/Refugio';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import { CONFIG } from '../config/ConfiguracionJuego';
import { novedadesActivas } from '../config/Novedades';
import { amortiguar, interpolar, limitar, normalizarAngulo, suavizar } from '../utilidades/Matematicas';
import { resolverCirculo, type CajaColision } from './Colisiones';
import type { DefEscondite, FormaEscondite } from './datos/TiposMapa';
import type { Forma, Ojos } from './escondites/Forma';
import { FormaCama } from './escondites/FormaCama';
import { FormaMesa } from './escondites/FormaMesa';
import { FormaRopero } from './escondites/FormaRopero';
import { largo, Ronda, type Punto, type Sitio } from './escondites/Ronda';
import type { Mueble } from './Muebles';
import type { Lado } from './TelaEscondite';

/** A mitad de camino cambio de afuera a adentro (o al revés). */
const TAPADO = 0.5;
/** Desde cuántos metros del borde me puedo meter. */
const ALCANCE = 1.15;
/** Segundos entre salir y poder volver a entrar: no sirve para entrar y salir sin parar. */
const DESCANSO = 4;
/** Espacio de más entre mi cuerpo y el mueble al salir. */
const HOLGURA = 0.07;
/**
 * A menos de esto de ella (metros) no salgo; si no queda otra, apretándome a su lado. Más cerca ya no cabemos los dos: nunca le paso por
 * dentro (CX-55). Si las tapa todas, sigo intentando, y esto (segundos) es lo que tardo en conformarme con apretarme.
 */
const SALIDA_OCUPADA = 0.75;
const APRETADO = 0.55;
const ESPERA_OCUPADA = 2;
/** Cada cuánto miro el camino de ella cuando se acerca a un mueble (metros). Su cuerpo ocupa lo que el mío: CONFIG.radioJugador. */
const SU_PASO = 0.05;
/** Por dónde salgo de cada lado: por el medio, o corrido (parte de la mitad del largo). */
const SALGO_POR = [0, -0.55, 0.55] as const;
/** Cada cuánto (segundos) digo por escrito que camina cerca, y desde dónde (metros). */
const CADA_PASOS = 2.4;
const PASOS_CERCA = 6;
/** Con una lámpara encendida a menos de esto (m) en mi cuarto, los ojos solo se hacen hasta aquí. */
const DESLUMBRA = 7;
const CON_LAMPARA = 2.1;
/**
 * Al huir salgo por donde a ella le toque andar más, rodeando el mueble, hasta estos metros; hacia dónde miro solo desempata. Adentro no
 * puedo mirar sino hacia el lado por el que entré: si mandara la mirada, debajo de la cama la otra salida no existiría (M40).
 */
const LEJOS_DE_ELLA = 5;
const DESEMPATA = 0.3;
/** Ella aprende: desde cuántas veces en el mismo sitio, cuánto crece por cada una la probabilidad de que vaya a mirar, y hasta dónde va (m). */
const APRENDE = { desde: 2, cada: 0.18, tope: 0.55, radio: 12 } as const;

type Fase = 'fuera' | 'entrando' | 'dentro' | 'saliendo';

interface Salida extends Punto {
  readonly lado: Lado;
}

function hacer(forma: FormaEscondite, mueble: Mueble, caja: CajaColision, materiales: BibliotecaMateriales): Forma {
  if (forma === 'cama') return new FormaCama(mueble, caja, materiales);
  if (forma === 'ropero') return new FormaRopero(mueble, caja);
  return new FormaMesa(mueble, caja, materiales);
}

export class Escondite implements Interactuable, Refugio, Sitio {
  /** Con lo nuevo apagado (config/Novedades.ts), se puede prender solo esto en F8 (CX-42). No se guarda: al recargar vuelve a apagarse. */
  static habilitado = false;
  readonly id: string;
  /** Lo que se toca: el mueble entero. Y adentro, lo que se ve estando metido. */
  readonly objeto = new Group();
  readonly forma: Forma;
  readonly centro: Punto;
  private readonly caja: CajaColision;
  private readonly ronda: Ronda;
  private fase: Fase = 'fuera';
  private t = 0;
  private lado: Lado;
  private ladoSalida: Lado;
  private readonly desde = { x: 0, z: 0, ojos: 0, yaw: 0, pitch: 0 };
  private hasta: Punto = { x: 0, z: 0 };
  private cambiado = false;
  private huyo = false;
  private cerrado = false;
  private descansoHasta = 0;
  private esperando = -1;
  private hastaPasos = 0;
  private tiempo = 0;
  private atrapado = false;
  /** Ya me di cuenta de que me descubrió. */
  private descubierto = false;
  /** Cuántas veces me he metido aquí: ella lleva la cuenta. */
  private usos = 0;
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
    const { minX, maxX, minZ, maxZ } = this.caja;
    this.centro = { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 };
    this.forma = hacer(def.forma ?? 'mesa', mueble, this.caja, materiales);
    this.ronda = new Ronda(this.forma, this);
    const [primero] = this.forma.lados;
    this.lado = this.ladoSalida = primero;
    this.objeto.position.set(this.centro.x, 0, this.centro.z);
    const { alto, hondo } = this.forma.zona;
    const zona = crearZonaToque(1);
    const [ancho, fondo] = primero.nx ? [hondo, 1] : [1, hondo];
    zona.scale.set(((maxX - minX) / 2) * ancho, alto / 2, ((maxZ - minZ) / 2) * fondo);
    zona.position.set((-primero.nx * (1 - hondo) * (maxX - minX)) / 2, alto / 2, (-primero.nz * (1 - hondo) * (maxZ - minZ)) / 2);
    this.objeto.add(zona);
    if (this.forma.interior) this.objeto.add(this.forma.interior);
    vincular(this.objeto, this);
  }

  /** Ella aprende: a veces va a mirar donde ya me escondí más de una vez. Dónde se pararía, o null. */
  static sospechoso(desde: Punto, ctx: ContextoJuego): Punto | null {
    if (!novedadesActivas()) return null;
    for (const e of ctx.nivel.interactuables) {
      if (!(e instanceof Escondite) || e.usos < APRENDE.desde || e.cerrado) continue;
      if (Math.hypot(e.centro.x - desde.x, e.centro.z - desde.z) > APRENDE.radio) continue;
      if (Math.random() > Math.min(APRENDE.tope, (e.usos - APRENDE.desde + 1) * APRENDE.cada)) continue;
      const cerca = e.enfrente(0.6, desde, ctx);
      if (cerca) return cerca;
    }
    return null;
  }

  get tipo(): FormaEscondite {
    return this.def.forma ?? 'mesa';
  }

  /** Dónde pararse frente a él, a `lejos` metros del borde: por el lado libre más cerca de `desde`. */
  enfrente(lejos: number, desde: Punto, ctx: ContextoJuego): Punto | null {
    const d = (p: Punto) => Math.hypot(p.x - desde.x, p.z - desde.z);
    return this.forma.lados.map((l) => this.frente(l, 0, lejos)).filter((p) => this.libre(p, ctx, true)).sort((a, b) => d(a) - d(b))[0] ?? null;
  }

  // --- Lo que ve el sistema de interacción ---
  get activo(): boolean {
    return (Escondite.habilitado || novedadesActivas()) && !this.cerrado && this.fase === 'fuera';
  }

  enfocable(ctx: ContextoJuego): boolean {
    if (!this.activo) return false;
    const j = ctx.jugador.posicion;
    if (ctx.programador.ahora < this.descansoHasta || ctx.grabadora.midiendo || ctx.jugador.pie !== 'piso') return false;
    const [desde, hasta] = this.def.noEntre ?? [];
    if (desde && hasta && ctx.progreso.tiene(desde) && !ctx.progreso.tiene(hasta)) return false;
    return this.alBorde(j) < ALCANCE && this.forma.lista(ctx) && this.entradaPara(j, ctx) !== null;
  }

  puntoInteraccion(destino: Vector3): Vector3 {
    return destino.set(this.centro.x, this.forma.zona.alto * 0.58, this.centro.z);
  }

  get discreto(): boolean {
    return this.fase !== 'fuera';
  }

  texto(): string {
    return this.fase === 'fuera' ? this.forma.textos.entrar : this.forma.textos.salir;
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
    this.usos = 0;
  }

  alBandera(nombre: string): void {
    if (this.def.cierra?.includes(nombre)) this.cerrado = true;
  }

  // --- Lo que ve el jugador (Refugio) ---
  /** Viene de pie; al llegar, si tiene sitio para inclinarse, pone las manos en el piso. En un ropero, nunca: estoy de pie. */
  get abajo(): boolean {
    return this.forma.aRas && this.ronda.seAgacha;
  }

  get tapado(): number {
    return this.fase === 'dentro' ? this.def.tapado : 1;
  }

  get accion(): Interactuable | null {
    return this.fase === 'dentro' && !this.atrapado ? this : null;
  }

  get demora(): number {
    return this.fase === 'dentro' ? this.forma.medidas.demora : 0;
  }

  rondar(entidad: Entidad, ctx: ContextoJuego, resta: number, dt: number): void {
    if (this.fase === 'dentro' && novedadesActivas()) this.ronda.seguir(entidad, ctx, this.lado, resta, dt);
    else this.ronda.olvidar();
  }

  ceder(entidad: Entidad, ctx: ContextoJuego, dt: number): void {
    if (this.fase === 'dentro' && novedadesActivas()) this.ronda.echarseAtras(entidad, ctx, dt);
  }

  dejaVer(ojos: Ojos, x: number, y: number, z: number): boolean {
    return this.atrapado || this.forma.dejaVer(this.lado, ojos, x, y, z);
  }

  deVerdadSeVe(ojos: Ojos, x: number, y: number, z: number): boolean {
    return this.atrapado || this.forma.pasa(this.lado, ojos, x, y, z);
  }

  soltar(): void {
    this.fase = 'fuera';
    this.esperando = -1;
    this.atrapado = this.descubierto = this.huyo = false;
    this.ronda.olvidar();
    this.forma.soltar();
    this.ctx?.audio.fijarCubierta(false);
    if (this.ctx) this.ctx.renderizador.adaptacion = 1;
    if (this.jugador) this.jugador.respiracion.cercania = 1;
    this.jugador = null;
    this.ctx = null;
  }

  actualizar(dt: number, entrada: EstadoEntrada | null, jugador: Jugador, ctx: ContextoJuego): VistaRefugio {
    this.tiempo += dt;
    if (!entrada) return this.quieto(jugador, ctx);
    this.forma.vivir(dt);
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
    j.refugio = this;
    j.agachado = this.forma.aRas;
    this.luzApagada = false;
    this.forma.empezar('entra', ctx);
  }

  private avanzarEntrada(dt: number, j: Jugador, ctx: ContextoJuego): VistaRefugio {
    const m = this.forma.medidas;
    this.t = Math.min(1, this.t + dt / m.entrar);
    const { t, desde, hasta, centro, lado } = this;
    // Hasta el borde, agachándome; después, por debajo.
    const a = suavizar(limitar(t / TAPADO, 0, 1));
    const b = suavizar(limitar((t - TAPADO) / (1 - TAPADO), 0, 1));
    j.posicion.x = interpolar(interpolar(desde.x, hasta.x, a), centro.x, b);
    j.posicion.z = interpolar(interpolar(desde.z, hasta.z, a), centro.z, b);
    if (!this.luzApagada && t > 0.27) {
      // Al levantar la tela apago la luz. Adentro la puedo volver a prender, pero hace clic, y el clic se oye.
      this.luzApagada = true;
      if (ctx.linterna.encendida) ctx.audio.reproducir('clic', { bus: 'voz', volumen: 0.3, tono: 0.8 });
      ctx.linterna.encendida = false;
    }
    if (m.deEspaldas) {
      // Me doy la vuelta afuera y entro reculando: no dejo de mirar el cuarto.
      j.yaw = desde.yaw + normalizarAngulo(this.yawAfuera - desde.yaw) * suavizar(limitar(t / 0.56, 0, 1));
      j.pitch = interpolar(desde.pitch, 0, a);
    } else if (t < TAPADO) {
      j.yaw = desde.yaw + normalizarAngulo(Math.atan2(lado.nx, lado.nz) - desde.yaw) * a;
      j.pitch = interpolar(desde.pitch, -0.15, a);
    }
    if (!this.cambiado && t >= (m.deEspaldas ? 0.82 : TAPADO)) {
      this.cambiado = true;
      if (!m.deEspaldas) {
        // Con el paño en la cara, me doy la vuelta: quedo mirando hacia donde entré.
        j.yaw = this.yawAfuera;
        j.pitch = 0;
      }
      this.ponerAdentro(true, j, ctx);
      this.emitirRuido(ctx);
    }
    this.forma.mover('entra', t);
    const fin = this.ojos(j, m.deEspaldas ? 1 : b);
    if (t >= 1) {
      this.fase = 'dentro';
      this.usos++;
      this.hastaPasos = 0.6;
      if (!this.explicado) ctx.bus.emit('pista', { id: 'escondite', texto: this.forma.textos.pista });
      this.explicado = true;
    }
    const giro = ctx.ajustes.valores.movimientoCabeza ? Math.sin(t * Math.PI) * 0.05 : 0;
    if (t < TAPADO) return { x: j.posicion.x, y: interpolar(desde.ojos, m.borde, a), z: j.posicion.z, giro };
    if (!m.deEspaldas) return { ...fin, y: interpolar(m.cruce, m.ojos, b), giro };
    // Reculando, los ojos cruzan el borde al final: para entonces ya van a la altura de adentro.
    const y = b < TAPADO ? interpolar(m.borde, m.cruce, suavizar(b / TAPADO)) : interpolar(m.cruce, m.ojos, (b - TAPADO) / (1 - TAPADO));
    return { x: interpolar(hasta.x, fin.x, b), y, z: interpolar(hasta.z, fin.z, b), giro };
  }

  // --- Adentro ---
  private mirar(dt: number, e: EstadoEntrada, j: Jugador, ctx: ContextoJuego): VistaRefugio {
    const m = this.forma.medidas;
    const afuera = this.yawAfuera;
    j.yaw = afuera + limitar(normalizarAngulo(j.yaw - e.mirarX - afuera), -m.giro, m.giro);
    j.pitch = limitar(j.pitch - e.mirarY, -m.abajo, m.arriba);
    j.posicion.set(this.centro.x, 0, this.centro.z);
    this.avisarPasos(dt, ctx);
    this.notar(ctx);
    this.ronda.atender();
    // A oscuras, mis ojos se acostumbran. Con mi linterna prendida, no; con una lámpara en el cuarto, menos.
    const r = ctx.renderizador;
    const { iluminando } = ctx.linterna;
    r.adaptacion = amortiguar(r.adaptacion, iluminando ? 1 : this.hayLampara(ctx) ? Math.min(CON_LAMPARA, this.forma.ojosHechos) : this.forma.ojosHechos, iluminando ? 6 : 0.7, dt);
    if (this.esperando >= 0) {
      this.esperando -= dt;
      this.intentarSalir(ctx, this.esperando < 0 || this.descubierto);
    }
    // El vaivén de estar agazapado: con el aire contenido, ni eso.
    const vaiven = ctx.ajustes.valores.movimientoCabeza && !j.respiracion.aguantando ? Math.sin(this.tiempo * (1.4 + j.estres * 2.4)) * 0.006 : 0;
    const v = this.ojos(j, 1);
    return { ...v, y: m.ojos + vaiven, giro: 0 };
  }

  private hayLampara(ctx: ContextoJuego): boolean {
    const { x, z } = this.centro;
    const aqui = ctx.nivel.habitacionEn(x, z);
    return ctx.nivel.lamparas.some((l) => l.brillo > 0.25 && Math.hypot(l.posicion.x - x, l.posicion.z - z) < DESLUMBRA && ctx.nivel.habitacionEn(l.posicion.x, l.posicion.z) === aqui);
  }

  /** Mis ojos, junto a la abertura; asomo un poco hacia donde miro. */
  private ojos(j: Jugador, adelanto: number): VistaRefugio {
    const { lado, centro, forma } = this;
    const fondo = forma.fondo(lado);
    const giro = Math.sin(normalizarAngulo(j.yaw - this.yawAfuera));
    const lateral = giro * forma.medidas.asomo[giro > 0 ? 0 : 1];
    return { x: centro.x + (lado.nx * fondo + lado.nz * lateral) * adelanto, y: forma.medidas.ojos, z: centro.z + (lado.nz * fondo - lado.nx * lateral) * adelanto, giro: 0 };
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
    ctx.bus.emit('sonido-relevante', { descripcion: this.forma.textos.pasos, x: e.posicion.x, z: e.posicion.z });
  }

  /** Me descubrió: que se note, para que alcance a salir. */
  private notar(ctx: ContextoJuego): void {
    const cazando = ctx.entidad.fisica && ctx.entidad.estado === 'cazando';
    if (cazando && !this.descubierto) {
      this.forma.tocar();
      ctx.bus.emit('subtitulo', { texto: '[Sabe que estás aquí. Sal]', duracion: 2, tipo: 'efecto' });
    }
    this.descubierto = cazando;
  }

  /** Me atraparon: lo que me tapaba ya no está y no me muevo más. */
  private quieto(j: Jugador, ctx: ContextoJuego): VistaRefugio {
    if (!this.atrapado) {
      this.atrapado = true;
      if (!this.cambiado) this.ponerAdentro(true, j, ctx);
      this.forma.arrancar(ctx);
      ctx.renderizador.adaptacion = 1;
      ctx.audio.fijarCubierta(false);
    }
    const p = ctx.camara.position;
    return { x: p.x - j.efectos.desplazamiento.x, y: p.y - j.efectos.desplazamiento.y, z: p.z, giro: 0 };
  }

  // --- Salir ---
  private pedirSalir(ctx: ContextoJuego): void {
    if (this.esperando >= 0) return;
    if (this.intentarSalir(ctx, this.descubierto)) return;
    this.esperando = ESPERA_OCUPADA;
    // Ya sabe que estoy aquí: se está echando atrás para lanzarse, y salgo apenas deje sitio. No hay nada que explicar.
    if (this.descubierto) return;
    ctx.bus.emit('subtitulo', { texto: '[Hay algo justo afuera. No puedes salir todavía]', duracion: 2, tipo: 'efecto' });
  }

  /** Busco por dónde y empiezo a salir. `igual`: aunque tenga que apretarme a su lado. */
  private intentarSalir(ctx: ContextoJuego, igual: boolean): boolean {
    const j = ctx.jugador;
    const salida = this.mejorSalida(j.yaw, ctx, igual);
    if (!salida) {
      // Todo tapado, por muebles o por ella: no atravieso nada. Sigo intentando; ella se mueve.
      if (igual) this.esperando = ESPERA_OCUPADA;
      return false;
    }
    this.esperando = -1;
    this.fase = 'saliendo';
    this.t = 0;
    this.cambiado = false;
    this.hasta = salida;
    this.ladoSalida = salida.lado;
    // Si ya sabe que estoy aquí, salgo a las carreras.
    this.huyo = this.descubierto;
    this.ronda.olvidar();
    Object.assign(this.desde, { x: ctx.camara.position.x, z: ctx.camara.position.z, ojos: this.forma.medidas.ojos, yaw: j.yaw, pitch: j.pitch });
    this.forma.empezar('sale', ctx);
    return true;
  }

  private avanzarSalida(dt: number, j: Jugador, ctx: ContextoJuego): VistaRefugio {
    const m = this.forma.medidas;
    this.t = Math.min(1, this.t + dt / (this.huyo ? m.huir : m.salir));
    ctx.renderizador.adaptacion = amortiguar(ctx.renderizador.adaptacion, 1, 3, dt);
    const { t, desde, hasta, centro } = this;
    const s = suavizar(limitar(m.deEspaldas ? (t - 0.08) / 0.92 : (t - 0.2) / 0.8, 0, 1));
    j.posicion.x = interpolar(centro.x, hasta.x, s);
    j.posicion.z = interpolar(centro.z, hasta.z, s);
    // Salgo mirando hacia afuera por el lado que elegí; si ya miraba para allá, no giro.
    const afuera = Math.atan2(-this.ladoSalida.nx, -this.ladoSalida.nz);
    const giro = normalizarAngulo(desde.yaw - afuera);
    const queda = limitar(giro, -0.6, 0.6);
    if (m.deEspaldas) j.yaw = afuera + interpolar(giro, queda, suavizar(limitar(t / 0.5, 0, 1)));
    if (!this.cambiado && t >= 0.42) {
      this.cambiado = true;
      if (!m.deEspaldas) j.yaw = afuera + queda;
      this.ponerAdentro(false, j, ctx);
      this.emitirRuido(ctx);
    }
    this.forma.mover('sale', t);
    const alto = this.forma.aRas ? CONFIG.alturaOjosAgachado : CONFIG.alturaOjos;
    const sube = suavizar(limitar((t - m.levanta) / (1 - m.levanta), 0, 1));
    const vista = m.deEspaldas
      ? { x: interpolar(desde.x, hasta.x, s), y: interpolar(m.ojos, alto, sube), z: interpolar(desde.z, hasta.z, s), giro: 0 }
      : { x: this.cambiado ? j.posicion.x : desde.x, y: this.cambiado ? interpolar(m.cruce, alto, sube) : m.ojos, z: this.cambiado ? j.posicion.z : desde.z, giro: 0 };
    if (t >= 1) {
      j.posicion.x = hasta.x;
      j.posicion.z = hasta.z;
      j.refugio = null;
      // Huyendo no me quedo agachado: lo que sigue es correr.
      if (this.huyo) j.agachado = false;
      this.descansoHasta = ctx.programador.ahora + DESCANSO;
      this.soltar();
    }
    return vista;
  }

  // --- Geometría ---
  alBorde(p: Punto): number {
    const { minX, maxX, minZ, maxZ } = this.caja;
    return Math.hypot(Math.max(minX - p.x, 0, p.x - maxX), Math.max(minZ - p.z, 0, p.z - maxZ));
  }

  apoyo(p: Punto): { punto: Vector3; frente: Vector3 } {
    const { minX, maxX, minZ, maxZ } = this.caja;
    const { alto, sale, alMedio } = this.forma.mano;
    // La cara que tiene delante, aunque no sea una de las que se abren.
    const [dx, dz] = [Math.max(minX - p.x, p.x - maxX), Math.max(minZ - p.z, p.z - maxZ)];
    const lado = dx > dz ? { nx: Math.sign(p.x - this.centro.x), nz: 0 } : { nx: 0, nz: Math.sign(p.z - this.centro.z) };
    const medio = this.medio(lado) - 0.06;
    const s = limitar(lado.nx ? p.z - this.centro.z : p.x - this.centro.x, -medio, medio) * (1 - alMedio);
    const q = this.frente(lado, s, sale);
    return { punto: new Vector3(q.x, alto, q.z), frente: new Vector3(lado.nx, 0, lado.nz) };
  }

  /** El nivel entrega copias de las cajas: lo reconozco por dónde está. */
  private esElMueble(c: CajaColision): boolean {
    return c.minX === this.caja.minX && c.minZ === this.caja.minZ;
  }

  /** ¿Quepo de pie en ese punto sin tocar un muro, una puerta ni otro mueble? */
  private libre(p: Punto, ctx: ContextoJuego, conMueble: boolean): boolean {
    const cajas = ctx.nivel.cajasCercanas(p.x, p.z).filter((c) => conMueble || !this.esElMueble(c));
    const prueba = { x: p.x, z: p.z };
    resolverCirculo(prueba, CONFIG.radioJugador, cajas);
    return Math.hypot(prueba.x - p.x, prueba.z - p.z) < 0.005;
  }

  medio(lado: Lado): number {
    const { minX, maxX, minZ, maxZ } = this.caja;
    return lado.nx ? (maxZ - minZ) / 2 : (maxX - minX) / 2;
  }

  /** Del centro a ese borde. */
  private borde(lado: Lado): number {
    const { minX, maxX, minZ, maxZ } = this.caja;
    return lado.nx ? (maxX - minX) / 2 : (maxZ - minZ) / 2;
  }

  frente(lado: Lado, s: number, lejos: number): Punto {
    const n = this.borde(lado) + lejos;
    return { x: this.centro.x + (lado.nx ? lado.nx * n : s), z: this.centro.z + (lado.nx ? s : lado.nz * n) };
  }

  /** Un punto pegado a ese lado del mueble, corrido `s` metros a lo largo. */
  private junto(lado: Lado, s: number): Punto {
    return this.frente(lado, s, CONFIG.radioJugador + HOLGURA);
  }

  /** Por qué lado me meto desde donde estoy: el que tengo enfrente, si nada se interpone hasta él. */
  private entradaPara(j: Punto, ctx: ContextoJuego): Salida | null {
    const { centro } = this;
    let lado: Lado | null = null;
    let sale = 0;
    for (const l of this.forma.lados) {
      const afuera = (j.x - centro.x) * l.nx + (j.z - centro.z) * l.nz - this.borde(l);
      if (afuera < sale || (lado && afuera === sale)) continue;
      lado = l;
      sale = afuera;
    }
    if (!lado) return null;
    const medio = this.medio(lado) * 0.6;
    const p = this.junto(lado, limitar(lado.nx ? j.z - centro.z : j.x - centro.x, -medio, medio));
    return this.despejado(j, p, ctx) ? { ...p, lado } : null;
  }

  /** ¿Se pasa de un punto al otro sin rozar nada que no sea el mueble mismo? */
  despejado(a: Punto, b: Punto, ctx: ContextoJuego): boolean {
    const n = Math.max(5, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.2));
    for (let k = 1; k <= n; k++) if (!this.libre({ x: interpolar(a.x, b.x, k / n), z: interpolar(a.z, b.z, k / n) }, ctx, false)) return false;
    return true;
  }

  /** A cuánto está lo más cercano que estorba (metros), contando este mueble; adentro, negativo. */
  private espacio(p: Punto, ctx: ContextoJuego): number {
    let menor = Infinity;
    for (const c of ctx.nivel.cajasCercanas(p.x, p.z)) {
      const dentro = Math.min(p.x - c.minX, c.maxX - p.x, p.z - c.minZ, c.maxZ - p.z);
      menor = Math.min(menor, dentro > 0 ? -dentro : Math.hypot(Math.max(c.minX - p.x, 0, p.x - c.maxX), Math.max(c.minZ - p.z, 0, p.z - c.maxZ)));
    }
    return menor;
  }

  /** ¿Ella pasa derecho de un punto a otro? Si ya estaba más apretada de lo que cabe, puede ir saliendo; no meterse más. */
  private pasaElla(a: Punto, b: Punto, ctx: ContextoJuego): boolean {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / SU_PASO));
    let antes = this.espacio(a, ctx);
    for (let k = 1; k <= n; k++) {
      const d = this.espacio({ x: interpolar(a.x, b.x, k / n), z: interpolar(a.z, b.z, k / n) }, ctx);
      if (d < CONFIG.radioJugador - 0.005 && d < antes - 0.0005) return false;
      antes = d;
    }
    return true;
  }

  rodeo(a: Punto, b: Punto, ctx: ContextoJuego): Punto[] | null {
    if (this.espacio(b, ctx) < CONFIG.radioJugador - 0.005) return null;
    if (this.pasaElla(a, b, ctx)) return [b];
    // Por las esquinas de este mueble, con su cuerpo de margen: la vuelta más corta que esté libre.
    const { minX, maxX, minZ, maxZ } = this.caja;
    const m = CONFIG.radioJugador + 0.03;
    const esquinas: Punto[] = [{ x: minX - m, z: minZ - m }, { x: maxX + m, z: minZ - m }, { x: maxX + m, z: maxZ + m }, { x: minX - m, z: maxZ + m }];
    const libres = esquinas.map((q) => this.espacio(q, ctx) >= CONFIG.radioJugador - 0.005);
    let mejor: Punto[] | null = null;
    let menos = Infinity;
    for (let i = 0; i < 4; i++) {
      for (const giro of [1, 3]) {
        const camino: Punto[] = [];
        let [desde, mide]: [Punto, number] = [a, 0];
        for (let k = 0; k < 3; k++) {
          const c = (i + k * giro) % 4;
          const q = esquinas[c];
          if (!libres[c] || !this.pasaElla(desde, q, ctx)) break;
          mide += Math.hypot(q.x - desde.x, q.z - desde.z);
          camino.push(q);
          desde = q;
          const todo = mide + Math.hypot(b.x - q.x, b.z - q.z);
          if (todo >= menos || !this.pasaElla(q, b, ctx)) continue;
          menos = todo;
          mejor = [...camino, b];
        }
      }
    }
    return mejor;
  }

  salidas(ctx: ContextoJuego): Salida[] {
    return this.forma.lados.flatMap((lado) => SALGO_POR.map((f) => ({ ...this.junto(lado, f * this.medio(lado)), lado }))).filter((p) => this.libre(p, ctx, true) && this.despejado(this.centro, p, ctx));
  }

  deja(ella: Punto, salidas: readonly Punto[]): boolean {
    return salidas.some((p) => Math.hypot(ella.x - p.x, ella.z - p.z) >= SALIDA_OCUPADA);
  }

  /** La salida libre más parecida a donde miro. Si ella ya sabe que estoy aquí, la que le quede más lejos. */
  private mejorSalida(yaw: number, ctx: ContextoJuego, igual: boolean): Salida | null {
    const e = ctx.entidad;
    let mejor: Salida | null = null;
    let nota = -Infinity;
    for (const p of this.salidas(ctx)) {
      const deElla = e.fisica ? Math.hypot(e.posicion.x - p.x, e.posicion.z - p.z) : Infinity;
      if (deElla < (igual ? APRETADO : SALIDA_OCUPADA)) continue;
      const dx = p.x - this.centro.x;
      const dz = p.z - this.centro.z;
      let n = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / Math.hypot(dx, dz);
      if (this.descubierto && e.fisica) {
        const vuelta = this.rodeo(e.posicion, p, ctx);
        n = n * DESEMPATA + (vuelta ? Math.min(largo(e.posicion, vuelta), LEJOS_DE_ELLA) : LEJOS_DE_ELLA);
      }
      if (n <= nota) continue;
      nota = n;
      mejor = p;
    }
    return mejor;
  }

  // --- Lo que cambia al cruzar ---
  private ponerAdentro(si: boolean, j: Jugador, ctx: ContextoJuego): void {
    const { cubre, respiro } = this.forma.medidas;
    this.forma.poner(si, this.lado);
    j.respiracion.cercania = si ? respiro : 1;
    ctx.audio.fijarCubierta(si && cubre);
  }

  private emitirRuido(ctx: ContextoJuego): void {
    const p = ctx.jugador.posicion;
    ctx.bus.emit('ruido', { x: p.x, z: p.z, intensidad: this.forma.medidas.ruido, origen: 'jugador', causa: 'otro' });
  }
}
