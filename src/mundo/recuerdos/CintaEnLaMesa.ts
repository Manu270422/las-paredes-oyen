// Aquí está la cinta que se oye en la grabadora de doña Rosalba: una misión corta que nadie pide. Lo que cayó en un cuarto
// vacío se pone en el aparato que estaba sobre la mesa desde el principio. No abre nada ni cambia un objetivo.
// La cinta hace ruido DE VERDAD, como la radio: ella la oye y puede venir. Se puede parar en cualquier momento, y volver a
// poner desde el principio.
//
// Quién va primero (M25, CX-30): una escena de la historia, una medición y el teléfono. Con cualquiera de ellos la cinta no
// empieza; y si ya corría, se detiene sola y calla solo su propia voz. Todo lo que programó se va con ella (CX-31).
import { Group } from 'three';
import { CONFIG } from '../../config/ConfiguracionJuego';
import type { FuenteSonido } from '../../audio/FuenteSonido';
import type { IdSonido, OpcionesSonido, Posicion3D } from '../../audio/TiposAudio';
import { crearZonaToque, vincular, type Interactuable } from '../../interaccion/Interactuable';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { DefCinta, DefMapa } from '../datos/TiposMapa';
import type { Calma, Recuerdo } from './Recuerdos';

const ALCANCE = 1.7;
const RUIDO = 0.4;
/** Más allá (m) no se nota que se detuvo sola. */
const SE_OYE = 8;
/** La última frase dura lo que dure su voz; si nadie avisa que terminó (la cortó otra), no la espero más que esto (s). */
const TOPE_ULTIMA = 5;
/** Entre que se acaba y lo que pienso (s). */
const ANTES_DE_PENSAR = 1.2;

export class CintaEnLaMesa implements Recuerdo, Interactuable {
  readonly id = 'cinta';
  readonly objeto = new Group();
  readonly objetos = [this.objeto];
  readonly interactuables = [this];
  readonly activo = true;
  private siseo: FuenteSonido | null = null;
  /** Lo que ya programó, suene o no todavía. */
  private golpes: FuenteSonido[] = [];
  /** El paso que sigue; -1: parada. Después del último, espero a que termine de decirse. */
  private paso = -1;
  private espera = 0;
  private ruido = 0;
  /** La frase que está diciendo (se borra cuando su voz termina, sea la grabada, la del dispositivo o la lectura). */
  private frase: { readonly texto: string } | null = null;
  /** Lo que falta para pensar lo del final (s); null: nada que pensar. */
  private pienso: number | null = null;

  constructor(
    private readonly def: DefCinta,
    mapa: DefMapa,
  ) {
    const mueble = mapa.muebles.find((m) => m.id === def.mueble);
    if (!mueble) throw new Error(`La cinta nombra "${def.mueble}", que no está en el mapa.`);
    this.objeto.position.set(mueble.x * CONFIG.celda, (mueble.altura ?? 0) + 0.05, mueble.y * CONFIG.celda);
    this.objeto.add(crearZonaToque(0.13));
    vincular(this.objeto, this);
  }

  get sonando(): boolean {
    return this.paso >= 0;
  }

  enfocable(ctx: ContextoJuego): boolean {
    return ctx.progreso.tieneObjeto(this.def.objeto) && !ctx.grabadora.midiendo && ctx.camara.position.distanceTo(this.objeto.position) < ALCANCE;
  }

  texto(): string {
    return this.sonando ? this.def.parar : this.def.poner;
  }

  interactuar(ctx: ContextoJuego): void {
    if (this.sonando) return this.detener(ctx);
    const { nivel, progreso } = ctx;
    const impide = nivel.enEscena(progreso) ? this.def.dice.historia : nivel.telefonos.some((t) => !t.libre) ? this.def.dice.telefono : null;
    if (impide) {
      ctx.bus.emit('subtitulo', { texto: impide, duracion: 2.6 });
      return;
    }
    this.parar();
    this.clic(ctx, 0.75);
    this.siseo = this.suena(ctx, 'siseo_cinta', { bucle: true, volumen: 0.4 });
    this.paso = 0;
    this.espera = this.def.pasos[0].tras;
    this.ruido = 0.6;
    ctx.bus.emit('subtitulo', { texto: this.def.dice.corre, duracion: 3, tipo: 'efecto' });
  }

  /** Se para: el clic, y se calla lo suyo. Lo que diga otro sigue. */
  private detener(ctx: ContextoJuego): void {
    if (this.frase) ctx.bus.emit('voz-cortada', { texto: this.frase.texto });
    this.parar();
    this.clic(ctx, 0.75);
  }

  private parar(): void {
    this.paso = -1;
    this.siseo?.detener(0.05);
    this.siseo = null;
    for (const g of this.golpes) g.detener(0.05);
    this.golpes = [];
    this.frase = null;
    this.pienso = null;
  }

  /** Algo que va primero acaba de empezar. */
  private leToca(ctx: ContextoJuego): boolean {
    return ctx.grabadora.midiendo !== null || ctx.nivel.enEscena(ctx.progreso) || ctx.nivel.telefonos.some((t) => t.sonando || t.descolgado);
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    if (this.pienso !== null) this.pensar(dt, ctx, calma);
    if (!this.sonando) return;
    if (this.leToca(ctx)) {
      const cerca = ctx.camara.position.distanceTo(this.objeto.position) < SE_OYE;
      this.detener(ctx);
      if (cerca && !ctx.grabadora.midiendo) ctx.bus.emit('subtitulo', { texto: this.def.dice.sola, duracion: 2.2, tipo: 'efecto' });
      return;
    }
    const { x, y, z } = this.objeto.position;
    this.ruido -= dt;
    if (this.ruido <= 0) {
      this.ruido = 1.5;
      ctx.bus.emit('ruido', { x, z, intensidad: RUIDO, origen: 'radio', causa: 'radio' });
    }
    this.espera -= dt;
    if (this.espera > 0) return;
    const p = this.def.pasos[this.paso];
    if (!p) {
      if (!this.frase || this.espera < -TOPE_ULTIMA) this.acabar(ctx);
      return;
    }
    const rejilla = ctx.nivel.rejilla;
    const muro = rejilla.muroMasCercano(x, z);
    const enMuro = { x: muro ? rejilla.centro(muro.gx) : x, y: 1.4, z: muro ? rejilla.centro(muro.gy) : z };
    if (p.golpes) this.golpear(ctx, p.golpes, enMuro);
    if (p.texto) this.decir(ctx, p.texto, p.dura ?? 3, p.muro ? enMuro : { x, y, z });
    if (p.muro) ctx.jugador.sumarEstres(0.3);
    this.paso++;
    this.espera = this.def.pasos[this.paso]?.tras ?? p.dura ?? 3;
  }

  private decir(ctx: ContextoJuego, texto: string, duracion: number, posicion: Posicion3D): void {
    const frase = { texto };
    this.frase = frase;
    const alTerminar = (): void => {
      if (this.frase === frase) this.frase = null;
    };
    ctx.bus.emit('subtitulo', { texto, duracion, tipo: 'voz', posicion, alTerminar });
  }

  private golpear(ctx: ContextoJuego, donde: 'cinta' | 'muro', enMuro: Posicion3D): void {
    for (let i = 0; i < 3; i++) {
      const retraso = i * 0.42;
      const golpe =
        donde === 'cinta'
          ? this.suena(ctx, 'golpe', { volumen: 0.28, tono: 1.35, retraso, reverb: 0.5 })
          : ctx.audio.reproducir('golpe', { bus: 'entidad', posicion: enMuro, dentroPared: true, volumen: 0.85, retraso, decorativo: true });
      if (golpe) this.golpes.push(golpe);
    }
    if (donde === 'muro') ctx.bus.emit('sonido-relevante', { descripcion: 'tres golpes en la pared', x: enMuro.x, z: enMuro.z });
  }

  /** Llegó al final: ahora sí la oí entera. */
  private acabar(ctx: ContextoJuego): void {
    ctx.progreso.marcarSilencioso('recuerdo:cinta_oida');
    this.parar();
    this.clic(ctx, 0.6);
    this.pienso = ANTES_DE_PENSAR;
  }

  /** Lo que pienso espera a que no esté pasando nada (ella pudo venir a oírla). */
  private pensar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    if (!calma.despejado) return;
    this.pienso! -= dt;
    if (this.pienso! > 0) return;
    this.pienso = null;
    ctx.bus.emit('subtitulo', { texto: this.def.dice.fin, duracion: 4 });
  }

  private suena(ctx: ContextoJuego, id: IdSonido, opciones: OpcionesSonido): FuenteSonido | null {
    const { x, y, z } = this.objeto.position;
    return ctx.audio.reproducir(id, { posicion: { x, y, z }, reverb: 0.2, decorativo: true, ...opciones });
  }

  private clic(ctx: ContextoJuego, tono: number): void {
    this.suena(ctx, 'clic', { volumen: 0.6, tono });
  }

  restablecer(): void {
    this.parar();
  }

  apurar(ctx: ContextoJuego): void {
    ctx.progreso.agregarObjeto(this.def.objeto);
  }
}
