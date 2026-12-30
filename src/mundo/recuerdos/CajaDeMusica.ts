// Aquí está la caja de música (M25). Toca siempre lo mismo, y siempre le falta la misma nota: el diente del do se partió. Es la
// nota en la que termina la canción, así que nunca termina. La primera vez que alguien la oye entera, pasa un rato y la nota
// llega: no de la caja, sino del muro. La segunda, quien tararea ya se la sabe y las pone todas a tiempo. Después, a veces.
// Una vez por partida, la caja da unas notas sola, en un cuarto donde no hay nadie.
//
// La canción es original. Darle cuerda hace ruido DE VERDAD, como la radio y la cinta; que suene sola, no. Y lo que la cinta
// aprendió (CX-30, CX-31) vale aquí: una escena, una medición y el teléfono van primero, y lo programado se va con ella.
import { Group, Quaternion, Vector3, type Object3D } from 'three';
import type { FuenteSonido } from '../../audio/FuenteSonido';
import type { IdSonido, OpcionesSonido, Posicion3D } from '../../audio/TiposAudio';
import { NOTA_CAJITA } from '../../audio/sintesis/RecetasJuguetes';
import { CONFIG } from '../../config/ConfiguracionJuego';
import { crearZonaToque, vincular, type Interactuable } from '../../interaccion/Interactuable';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { aleatorioDecorado, azarDecorado } from '../../utilidades/Aleatorio';
import type { DefCajita, DefHabitacion, DefMapa } from '../datos/TiposMapa';
import type { Mueble } from '../Muebles';
import type { Calma, PiezasRecuerdos, Recuerdo } from './Recuerdos';
import { otroVaPrimero } from './Turno';

/** El diente que falta (el do de arriba). */
const FALTA = 84;
/** La canción, a tres tiempos: [pulso, lo que dura, nota]. */
const MELODIA: readonly (readonly [number, number, number])[] = [
  [0, 1, 79], [1, 1.5, 88], [2.5, 0.5, 86],
  [3, 1, FALTA], [4, 2, 81],
  [6, 1, 79], [7, 1.5, 86], [8.5, 0.5, FALTA],
  [9, 3, 83],
  [12, 1, 79], [13, 1.5, 88], [14.5, 0.5, 86],
  [15, 1, FALTA], [16, 1, 81], [17, 1, 77],
  [18, 1, 79], [19, 1, 83], [20, 1, 86],
  [21, 3, FALTA],
];
const BAJOS: readonly (readonly [number, number])[] = [[0, 72], [3, 65], [6, 67], [9, 67], [12, 72], [15, 65], [18, 67]];
const PULSOS = 24;
/** Cuándo cae cada pulso (s): la cuerda se va acabando, y al final se arrastra. */
const segundo = (p: number): number => 0.47 * p + 0.0032 * p * p + 0.02 * Math.max(0, p - 18) ** 2;

interface Nota {
  readonly t: number;
  readonly dura: number;
  readonly midi: number;
  readonly volumen: number;
}
const NOTAS: readonly Nota[] = [
  ...MELODIA.map(([p, d, midi]) => ({ t: segundo(p), dura: segundo(p + d) - segundo(p), midi, volumen: 0.5 })),
  ...BAJOS.map(([p, midi]) => ({ t: segundo(p) + 0.012, dura: 1, midi, volumen: 0.24 })),
].sort((a, b) => a.t - b.t);
const HUECOS = NOTAS.filter((n) => n.midi === FALTA).length;

/** La manivela tarda esto (s) antes de que empiece. Lo que suena se programa con esta ventaja (s). */
const CUERDA = 1.15;
const ADELANTO = 0.3;
/** Lo que tarda en llegar la nota que falta, la primera vez (s), y cuánto la espero si no era el momento. */
const TARDA = 4.4;
const TOPE = 9;
/** Desde la tercera vez, cada hueco lo llena o no. */
const A_VECES = 0.3;
/** Sola: cuánto tarda en ocurrir (s), hasta qué pulso llega y desde dónde se oye (m). */
const SOLA: [number, number] = [22, 60];
const HASTA_EL_HUECO = 3;
const SE_OYE = 13;
const ALCANCE = 1.7;
const RUIDO = 0.3;
const CADA_RUIDO = 1.5;

type Fase = 'quieta' | 'cuerda' | 'suena' | 'resto';

export class CajaDeMusica implements Recuerdo, Interactuable {
  readonly id = 'cajita';
  readonly objeto = new Group();
  readonly objetos = [this.objeto];
  readonly interactuables = [this];
  readonly activo = true;
  fase: Fase = 'quieta';
  /** Las veces que la oí entera. */
  veces = 0;
  private readonly mueble: Mueble;
  private readonly cuarto: DefHabitacion | undefined;
  /** Segundos desde que empezó la canción, y la nota que sigue. */
  private t = 0;
  private nota = 0;
  private hueco = 0;
  /** Suena sin que nadie le diera cuerda. */
  private nadie = false;
  private sonidos: { fuente: FuenteSonido; hasta: number }[] = [];
  /** En qué huecos la ponen desde el muro. */
  private quien: readonly boolean[] = [];
  private espera = 0;
  private ruido = 0;
  private falta = 0;
  private pienso: { texto: string; falta: number } | null = null;
  private readonly giro = new Quaternion();
  private readonly eje = new Vector3(1, 0, 0);
  private readonly base = new Map<Object3D, Quaternion>();

  constructor(
    private readonly def: DefCajita,
    mapa: DefMapa,
    { muebles }: PiezasRecuerdos,
  ) {
    const mueble = muebles.find((m) => m.id === def.mueble);
    if (!mueble) throw new Error(`La caja de música nombra "${def.mueble}", que no está en el mapa.`);
    this.mueble = mueble;
    const p = mueble.objeto.position;
    const C = CONFIG.celda;
    this.cuarto = mapa.habitaciones.find((h) => p.x >= h.x0 * C && p.x < (h.x1 + 1) * C && p.z >= h.y0 * C && p.z < (h.y1 + 1) * C);
    this.objeto.position.set(p.x, p.y + 0.09, p.z);
    this.objeto.add(crearZonaToque(0.15));
    vincular(this.objeto, this);
  }

  get sonando(): boolean {
    return this.fase !== 'quieta';
  }

  enfocable(ctx: ContextoJuego): boolean {
    return !this.nadie && !ctx.grabadora.midiendo && ctx.camara.position.distanceTo(this.objeto.position) < ALCANCE;
  }

  texto(): string {
    return this.sonando ? this.def.parar : this.def.dar;
  }

  interactuar(ctx: ContextoJuego): void {
    if (this.sonando) return this.detener(ctx);
    if (otroVaPrimero(ctx)) {
      if (ctx.nivel.enEscena(ctx.progreso)) ctx.bus.emit('subtitulo', { texto: this.def.dice.historia, duracion: 2.6 });
      return;
    }
    this.empezar(ctx, false);
    this.suena(ctx, 'cuerda_cajita', { volumen: 0.5 }, Infinity);
    ctx.bus.emit('subtitulo', { texto: this.def.lee.suena, duracion: 3, tipo: 'efecto' });
  }

  private empezar(ctx: ContextoJuego, nadie: boolean): void {
    this.callar();
    this.nadie = nadie;
    this.fase = nadie ? 'suena' : 'cuerda';
    this.espera = CUERDA;
    this.t = 0;
    this.nota = 0;
    this.hueco = 0;
    this.ruido = 0;
    this.veces = this.oidas(ctx);
    // La primera vez, ninguno; la segunda, todos; después, a veces.
    this.quien = Array.from({ length: HUECOS }, () => !nadie && (this.veces === 1 || (this.veces > 1 && azarDecorado() < A_VECES)));
  }

  private oidas(ctx: ContextoJuego): number {
    return ctx.progreso.tiene('recuerdo:cajita2') ? 2 : ctx.progreso.tiene('recuerdo:cajita1') ? 1 : 0;
  }

  private detener(ctx: ContextoJuego): void {
    this.callar();
    this.suena(ctx, 'clic', { volumen: 0.35, tono: 1.3 }, 1);
  }

  private callar(): void {
    this.fase = 'quieta';
    this.nadie = false;
    for (const s of this.sonidos) s.fuente.detener(0.05);
    this.sonidos = [];
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    this.pensar(dt, ctx, calma);
    if (!this.sonando) return this.solita(dt, ctx, calma);
    if (otroVaPrimero(ctx)) {
      const cerca = ctx.camara.position.distanceTo(this.objeto.position) < SE_OYE / 2;
      this.detener(ctx);
      if (cerca && !ctx.grabadora.midiendo) ctx.bus.emit('subtitulo', { texto: this.def.lee.sola, duracion: 2.2, tipo: 'efecto' });
      return;
    }
    if (this.nadie && this.t > segundo(HASTA_EL_HUECO)) return this.detener(ctx);
    this.sonar(dt, ctx);
    this.soltarViejos();
    if (this.fase === 'cuerda') {
      this.espera -= dt;
      this.girar(1 - Math.max(0, this.espera) / CUERDA, 0);
      if (this.espera <= 0) this.fase = 'suena';
      return;
    }
    if (this.fase === 'resto') return this.esperarNota(dt, ctx, calma);
    this.t += dt;
    this.programar(ctx);
    this.girar(0, Math.min(PULSOS, this.pulso()));
    if (this.t >= segundo(PULSOS)) this.acabar(ctx, calma);
  }

  /** El ruido de verdad: solo si alguien le dio cuerda. */
  private sonar(dt: number, ctx: ContextoJuego): void {
    if (this.nadie || this.fase === 'resto') return;
    this.ruido -= dt;
    if (this.ruido > 0) return;
    this.ruido = CADA_RUIDO;
    const { x, z } = this.objeto.position;
    ctx.bus.emit('ruido', { x, z, intensidad: RUIDO, origen: 'radio', causa: 'radio' });
  }

  private programar(ctx: ContextoJuego): void {
    for (; this.nota < NOTAS.length && NOTAS[this.nota].t < this.t + ADELANTO; this.nota++) {
      const n = NOTAS[this.nota];
      if (this.nadie && n.t >= segundo(HASTA_EL_HUECO) - 0.01) continue;
      const retraso = Math.max(0, n.t - this.t);
      if (n.midi !== FALTA) this.suena(ctx, 'nota_cajita', { volumen: n.volumen, tono: 2 ** ((n.midi - NOTA_CAJITA) / 12), variacion: 0.0012, retraso, reverb: 0.3 }, Infinity);
      else if (this.quien[this.hueco++] && this.enElMuro(ctx)) this.tararear(ctx, retraso, Math.max(0.42, n.dura * 0.95), this.hueco === 1 || this.veces > 1);
    }
  }

  /** Quien tararea vive en el muro: si ella anda por el cuarto, no está ahí. */
  private enElMuro(ctx: ContextoJuego): boolean {
    return !ctx.entidad.fisica && ctx.entidad.estado === 'paredes';
  }

  private tararear(ctx: ContextoJuego, retraso: number, dura: number, seLee: boolean): void {
    const { x, z } = this.objeto.position;
    const { rejilla } = ctx.nivel;
    const muro = rejilla.muroMasCercano(x, z);
    const p: Posicion3D = { x: muro ? rejilla.centro(muro.gx) : x, y: 1.25, z: muro ? rejilla.centro(muro.gy) : z };
    this.suena(ctx, 'nota_muro', { bus: 'entidad', posicion: p, dentroPared: true, volumen: 1.6, variacion: 0.002, retraso, reverb: 0.45 }, this.t + retraso + dura);
    if (seLee) ctx.bus.emit('sonido-relevante', { descripcion: this.def.lee.tararea, x: p.x, z: p.z });
  }

  /** La cuerda se acabó, sin la última nota. */
  private acabar(ctx: ContextoJuego, calma: Calma): void {
    this.fase = 'resto';
    this.espera = 0;
    if (this.quien.some(Boolean)) calma.gastar();
    if (this.veces === 1) {
      ctx.progreso.marcarSilencioso('recuerdo:cajita2');
      if (this.quien.every(Boolean) && this.enElMuro(ctx)) this.pienso = { texto: this.def.dice.sabe, falta: 1.4 };
    }
  }

  /** La primera vez: un rato de nada, y la nota. */
  private esperarNota(dt: number, ctx: ContextoJuego, calma: Calma): void {
    this.espera += dt;
    this.t += dt;
    if (this.veces > 0) {
      if (this.espera > 1.8) this.callar();
      return;
    }
    if (this.espera < TARDA) return;
    if (this.enElMuro(ctx)) {
      this.tararear(ctx, 0, 1.6, true);
      ctx.progreso.marcarSilencioso('recuerdo:cajita1');
      this.veces = 1;
      this.espera = 0;
      this.pienso = { texto: this.def.dice.nota, falta: 1.5 };
      ctx.jugador.sumarEstres(0.24);
      calma.gastar();
    } else if (this.espera > TOPE) this.callar();
  }

  /** Suena sola, en un cuarto donde no hay nadie: llega hasta la nota que falta y se detiene. */
  private solita(dt: number, ctx: ContextoJuego, calma: Calma): void {
    if (ctx.progreso.tiene('recuerdo:cajita_sola') || !calma.hay) return;
    const j = ctx.jugador.posicion;
    const donde = ctx.nivel.habitacionEn(j.x, j.z);
    if (!this.cuarto?.apartamento || donde?.apartamento !== this.cuarto.apartamento || donde.id === this.cuarto.id) return;
    this.falta -= dt;
    if (this.falta > 0 || !calma.turno || ctx.camara.position.distanceTo(this.objeto.position) > SE_OYE) return;
    ctx.progreso.marcarSilencioso('recuerdo:cajita_sola');
    calma.gastar();
    this.empezar(ctx, true);
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.lee.nadie, x: this.objeto.position.x, z: this.objeto.position.z });
    ctx.jugador.sumarEstres(0.14);
  }

  private pensar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    if (!this.pienso || !calma.despejado) return;
    this.pienso.falta -= dt;
    if (this.pienso.falta > 0) return;
    ctx.bus.emit('subtitulo', { texto: this.pienso.texto, duracion: 3.2 });
    this.pienso = null;
  }

  // --- Las piezas ---
  /** En qué pulso va la canción. */
  private pulso(): number {
    let p = this.t / 0.5;
    for (let i = 0; i < 6; i++) p -= (segundo(p) - this.t) / 0.6;
    return Math.max(0, p);
  }

  /** La manivela da una vuelta al darle cuerda (`cuerda`, 0..1) y se devuelve mientras suena; el cilindro da una por canción. */
  private girar(cuerda: number, pulso: number): void {
    const vuelta = Math.PI * 2;
    this.rotar('caja_manivela', cuerda > 0 ? -cuerda * vuelta : (pulso / 6) * vuelta);
    if (cuerda === 0) this.rotar('caja_cilindro', (pulso / PULSOS) * vuelta);
  }

  private rotar(nombre: string, angulo: number): void {
    const o = this.mueble.objeto.getObjectByName(nombre);
    if (!o) return;
    let quieto = this.base.get(o);
    if (!quieto) this.base.set(o, (quieto = o.quaternion.clone()));
    o.quaternion.copy(quieto).multiply(this.giro.setFromAxisAngle(this.eje, angulo));
    o.updateMatrixWorld(true);
  }

  private suena(ctx: ContextoJuego, id: IdSonido, opciones: OpcionesSonido, hasta: number): void {
    const { x, y, z } = this.objeto.position;
    const fuente = ctx.audio.reproducir(id, { posicion: { x, y, z }, reverb: 0.25, distanciaReferencia: 1.5, decorativo: true, ...opciones });
    if (fuente) this.sonidos.push({ fuente, hasta });
  }

  /** Quien tarareaba deja de hacerlo cuando le toca; lo que ya terminó, lo olvido. */
  private soltarViejos(): void {
    for (const s of this.sonidos) if (this.t > s.hasta) s.fuente.detener(0.16);
    this.sonidos = this.sonidos.filter((s) => !s.fuente.terminada && this.t <= s.hasta);
  }

  restablecer(ctx: ContextoJuego): void {
    this.callar();
    this.pienso = null;
    this.veces = this.oidas(ctx);
    this.falta = aleatorioDecorado(SOLA[0], SOLA[1]);
    this.t = 0;
    this.girar(0, 0);
  }

  destruir(): void {
    this.callar();
  }

  /** `cual`: 'sola', o cuántas veces la oí ya ('0', '1', '2'). */
  apurar(ctx: ContextoJuego, cual?: string): void {
    if (cual === 'sola') this.falta = 0;
    else for (let i = 1; i <= Number(cual ?? 0); i++) ctx.progreso.marcarSilencioso(`recuerdo:cajita${i}`);
  }
}
