// Aquí está LA HORA QUE FALTA (M26): un reloj de pared que se quedó sin cuerda a punto de dar una hora que alguien dejó
// anotada en un cuaderno. Si le doy cuerda, anda; y cuando la hora da, pasa lo que estaba escrito.
//
// - Las campanadas suenan DE VERDAD: ella las oye, y viene. Es el riesgo, y el cuaderno lo dice.
// - El reloj no da la hora mientras ella tiene cuerpo, ni en una escena, ni midiendo, ni con el teléfono: espera a un paso.
// - Después de la última campanada hay una de más, dentro del muro. Si sigo ahí, oyendo, alguien habla.
// - Si no estoy, el reloj vuelve a quedar parado donde estaba (sin que lo vea): se puede intentar otra vez.
// - Si a mitad de las campanadas o de la voz empieza algo que va primero (medir, una escena, el teléfono), se calla ahí mismo
//   y vuelve igual, sin anotar que lo dejé esperando (CX-35). El televisor también cede, y si no alcanzó a servir, lo sigue debiendo.
// - Lo que se debe: una sola vez, cuando ella me tiene cerca, el televisor de esa casa se prende a todo volumen. Es un ruido
//   de los que la ocupan (la regla del timbre): ella decide con sus reglas de siempre. Si sigo haciendo ruido, no me salva.
// Nada de esto hace falta para la historia ni la cambia.
import { Object3D } from 'three';
import type { FuenteSonido } from '../../audio/FuenteSonido';
import type { IdSonido, OpcionesSonido } from '../../audio/TiposAudio';
import { CONFIG } from '../../config/ConfiguracionJuego';
import { puntoEnVista } from '../../director/Visibilidad';
import { crearZonaToque, vincular, type Interactuable } from '../../interaccion/Interactuable';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { aleatorioDecorado } from '../../utilidades/Aleatorio';
import type { DefHora, DefMapa } from '../datos/TiposMapa';
import type { Mueble } from '../Muebles';
import type { Televisor } from '../Televisor';
import type { Calma, PiezasRecuerdos, Recuerdo } from './Recuerdos';
import { otroVaPrimero } from './Turno';

/** Ya habló; ya se cobró; y la hora dio sin que hubiera nadie. */
export const HORA_CUMPLIDA = 'recuerdo:hora';
export const TELE_PRENDIDA = 'recuerdo:hora_tele';
export const HORA_PERDIDA = 'recuerdo:hora_perdida';

/** El centro de la esfera sobre la peana del reloj (m): ahí se mira y de ahí suena. */
const ESFERA = 0.458;
const ALCANCE = 1.9;
/** Lo que tarda en tomar cuerda (s). */
const CUERDA = 1.6;
/** El péndulo: medio periodo (s) y cuánto se abre (rad). Más corto que el de un reloj de pie: va más rápido. */
const PASO = 0.6;
const ABRE = 0.11;
const SE_OYE = 12;
/** Entre campanada y campanada, hasta la de más, hasta la voz y hasta el televisor (s). */
const CAMPANADA = 2.3;
const DEMAS = 2.9;
const VOZ = 2.4;
const ASOMA = 4.6;
/** Lo que dura encendido cuando solo se asoma (s). */
const DESTELLO = 2.4;
/** Cada campanada, para ella: como la caída del auricular, no como el timbre del teléfono. */
const RUIDO_CAMPANADA = 0.55;
/** El televisor a todo volumen: cuánto dura (s), cada cuánto se hace oír y con qué fuerza (más que un timbre). */
const GRITA = 14;
/** Con esto ya se cobró lo que se debía: ella tuvo tiempo de oírlo e ir. */
const SIRVIO = 4;
const CADA_RUIDO = 1.2;
const RUIDO_TELE = 1;
/**
 * Se prende si ella, con cuerpo y buscándome, lleva esto (s) a menos de esto (m); nunca si estoy al lado del aparato, ni si
 * desde donde está no lo va a oír (con este margen sobre su umbral): solo hay una, y no se gasta en balde.
 */
const ME_TIENE = 1;
const CERCA = 4.5;
const LO_OYE = 1.4;
const LEJOS_DE_LA_TELE = 5;

const GRITO = { intensidad: RUIDO_TELE, origen: 'radio', causa: 'televisor' } as const;

type Fase = 'parado' | 'cuerda' | 'anda' | 'da' | 'habla' | 'vuelve' | 'cumplida';

export class HoraPendiente implements Recuerdo, Interactuable {
  readonly id = 'hora';
  readonly objeto = new Object3D();
  readonly objetos = [this.objeto];
  readonly interactuables = [this];
  readonly activo = true;
  fase: Fase = 'parado';
  /** Lo que marca, en minutos sobre la esfera. */
  minutos = 0;
  private readonly reloj: Mueble;
  private readonly tele: Televisor;
  private readonly casa: string | undefined;
  private espera = 0;
  private dadas = 0;
  private tic = 0;
  private pendulo = 0;
  private hablo = false;
  private seAsomo = false;
  private cerca = 0;
  private grita = 0;
  private ruido = 0;
  private pienso = 0;
  private cuerda: FuenteSonido | null = null;
  /** La última campanada, o el golpe de más: lo que se calla si algo va primero. */
  private suenaAhora: FuenteSonido | null = null;
  private modelo: Object3D | null = null;

  constructor(
    private readonly def: DefHora,
    mapa: DefMapa,
    { muebles, televisores }: PiezasRecuerdos,
  ) {
    const reloj = muebles.find((m) => m.id === def.reloj);
    const tele = televisores.find((t) => t.id === def.tele);
    if (!reloj || !tele) throw new Error(`La hora pendiente nombra "${def.reloj}" y "${def.tele}", y no están en el mapa.`);
    this.reloj = reloj;
    this.tele = tele;
    const p = reloj.objeto.position;
    this.objeto.position.set(p.x, p.y + ESFERA, p.z);
    const C = CONFIG.celda;
    // El reloj cuelga del muro: su cuarto es el de un paso hacia el frente.
    const frente = reloj.objeto.localToWorld(this.objeto.position.clone().set(0, 0, 0.3));
    this.casa = mapa.habitaciones.find((h) => frente.x >= h.x0 * C && frente.x < (h.x1 + 1) * C && frente.z >= h.y0 * C && frente.z < (h.y1 + 1) * C)?.apartamento;
    this.objeto.add(crearZonaToque(0.24));
    vincular(this.objeto, this);
    this.minutos = def.parado;
  }

  /** Dando la hora, o hablando: lo demás (y el teléfono) espera. */
  get sonando(): boolean {
    return this.fase === 'da' || this.fase === 'habla';
  }

  enfocable(ctx: ContextoJuego): boolean {
    return !ctx.grabadora.midiendo && ctx.camara.position.distanceTo(this.objeto.position) < ALCANCE;
  }

  texto(): string {
    return this.fase === 'parado' ? this.def.cuerda : this.def.mirar;
  }

  interactuar(ctx: ContextoJuego): void {
    const { dice, lee } = this.def;
    if (this.fase === 'cumplida') return ctx.bus.emit('subtitulo', { texto: dice.hora, duracion: 3 });
    if (this.fase !== 'parado') return ctx.bus.emit('subtitulo', { texto: dice.anda, duracion: 2.8 });
    if (ctx.nivel.enEscena(ctx.progreso)) return ctx.bus.emit('subtitulo', { texto: dice.historia, duracion: 2.6 });
    this.fase = 'cuerda';
    this.espera = CUERDA;
    this.cuerda = this.suena(ctx, 'cuerda_cajita', { volumen: 0.55, tono: 0.62 });
    ctx.bus.emit('subtitulo', { texto: lee.anda, duracion: 3, tipo: 'efecto' });
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    this.interceder(dt, ctx, calma);
    if (this.sonando && otroVaPrimero(ctx)) this.ceder(ctx);
    // El modelo llegó después de que puse la hora: sus agujas, donde van.
    if (this.reloj.modelo !== this.modelo) this.mostrar();
    switch (this.fase) {
      case 'cuerda':
        this.espera -= dt;
        if (this.espera <= 0) this.fase = 'anda';
        break;
      case 'anda':
        this.andar(dt, ctx, calma);
        break;
      case 'da':
        this.andar(dt, ctx, calma);
        this.dar(dt, ctx);
        break;
      case 'habla':
        this.andar(dt, ctx, calma);
        this.hablar(dt, ctx, calma);
        break;
      case 'vuelve':
        // Se devuelve solo, sin que nadie lo vea.
        if (!puntoEnVista(ctx, this.objeto.position.x, this.objeto.position.y, this.objeto.position.z)) this.parar(this.def.parado, 'parado');
        break;
      default:
    }
  }

  /** El péndulo, el tic-tac y las agujas. A la hora, si no es momento, se queda a un paso de darla. */
  private andar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    this.pendulo += dt;
    const tic = Math.floor(this.pendulo / PASO);
    if (tic !== this.tic) {
      this.tic = tic;
      if (ctx.camara.position.distanceTo(this.objeto.position) < SE_OYE) this.suena(ctx, 'tictac', { bus: 'ambiente', volumen: 0.34, tono: tic % 2 ? 1.12 : 1.26, variacion: 0.01 });
    }
    if (this.fase === 'anda') {
      const falta = this.def.hora - this.minutos;
      if (falta > 0.02 || (calma.seOye && !ctx.nivel.ocupado)) this.minutos += dt / 60;
      if (this.minutos >= this.def.hora) {
        this.fase = 'da';
        this.minutos = this.def.hora;
        this.dadas = 0;
        this.espera = 0;
      }
    }
    this.mostrar();
  }

  /** Me callo a la mitad. No cuenta como no haberla esperado: se le puede dar cuerda otra vez. */
  private ceder(ctx: ContextoJuego): void {
    this.suenaAhora?.detener(0.2);
    this.suenaAhora = null;
    if (this.hablo) ctx.bus.emit('voz-cortada', { texto: this.def.voz });
    this.hablo = false;
    this.fase = 'vuelve';
  }

  private dar(dt: number, ctx: ContextoJuego): void {
    this.espera -= dt;
    if (this.espera > 0) return;
    const { x, z } = this.objeto.position;
    if (this.dadas < this.def.campanadas) {
      this.dadas++;
      this.espera = this.dadas < this.def.campanadas ? CAMPANADA : DEMAS;
      this.suenaAhora = this.suena(ctx, 'campanada', { volumen: 0.95, tono: 1.18, variacion: 0.004, reverb: 0.5 });
      ctx.bus.emit('ruido', { x, z, intensidad: RUIDO_CAMPANADA, origen: 'entorno', causa: 'maquina' });
      if (this.dadas === 1) ctx.bus.emit('sonido-relevante', { descripcion: this.def.lee.hora, x, z });
      return;
    }
    // La de más.
    const p = this.muro;
    this.suenaAhora = ctx.audio.reproducir('golpe', { bus: 'entidad', posicion: p, dentroPared: true, volumen: 0.9, tono: 0.82, reverb: 0.4, decorativo: true });
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.lee.demas, x: p.x, z: p.z });
    this.fase = 'habla';
    this.espera = VOZ;
    this.hablo = this.seAsomo = false;
  }

  /** Si sigo en esa casa y ella no ha salido todavía, habla. Si no, la hora se pierde. */
  private hablar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    this.espera -= dt;
    if (this.espera > 0) return;
    if (!this.hablo) {
      if (!this.estoy(ctx) || ctx.entidad.fisica) {
        ctx.progreso.marcarSilencioso(HORA_PERDIDA);
        this.fase = 'vuelve';
        return;
      }
      this.hablo = true;
      this.espera = ASOMA;
      ctx.bus.emit('subtitulo', { texto: this.def.voz, duracion: 4, tipo: 'voz', posicion: this.muro });
      ctx.jugador.sumarEstres(0.22);
      calma.gastar();
      return;
    }
    if (!this.seAsomo && !ctx.entidad.fisica) {
      this.tele.asomar(DESTELLO);
      const { x, z } = this.tele.objeto.position;
      ctx.bus.emit('sonido-relevante', { descripcion: this.def.lee.asoma, x, z });
    }
    this.seAsomo = true;
    // Hasta aquí no se anota: si algo la corta antes, se puede oír otra vez entera.
    ctx.progreso.marcarSilencioso(HORA_CUMPLIDA);
    this.parar(this.def.hora, 'cumplida');
  }

  /** Lo que se debe. */
  private interceder(dt: number, ctx: ContextoJuego, calma: Calma): void {
    const { x, z } = this.tele.objeto.position;
    if (this.grita > 0) {
      this.grita -= dt;
      this.ruido -= dt;
      if (this.grita < GRITA - SIRVIO) ctx.progreso.marcarSilencioso(TELE_PRENDIDA);
      if (this.grita <= 0 || !this.tele.activo || otroVaPrimero(ctx)) {
        this.grita = 0;
        this.tele.bajar();
      } else if (this.ruido <= 0) {
        this.ruido = CADA_RUIDO;
        ctx.bus.emit('ruido', { x, z, ...GRITO });
      }
    }
    if (this.pienso > 0 && calma.seOye) {
      this.pienso -= dt;
      if (this.pienso <= 0) ctx.bus.emit('subtitulo', { texto: this.def.dice.tele, duracion: 3.6 });
    }
    const { entidad, progreso } = ctx;
    if (!progreso.tiene(HORA_CUMPLIDA) || progreso.tiene(TELE_PRENDIDA) || this.sonando || this.grita > 0) return;
    // Cazando ya sabe dónde estoy y solo me sigue a mí: nada la distrae. Espera a que me haya perdido y me busque.
    const meBusca = entidad.fisica && entidad.estado === 'investigando' && entidad.distanciaAlJugador(ctx) < CERCA;
    const j = ctx.jugador.posicion;
    const vale = meBusca && !this.estoy(ctx) && !otroVaPrimero(ctx) && Math.hypot(j.x - x, j.z - z) > LEJOS_DE_LA_TELE && entidad.loOiria({ x, z, ...GRITO }, ctx) > CONFIG.entidad.umbralAudicion * LO_OYE;
    this.cerca = vale ? this.cerca + dt : 0;
    if (this.cerca < ME_TIENE) return;
    this.grita = GRITA;
    this.ruido = 0;
    this.pienso = 1.6;
    this.tele.gritar(ctx);
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.lee.tele, x, z });
  }

  /** ¿Estoy en la casa del reloj? */
  private estoy(ctx: ContextoJuego): boolean {
    const j = ctx.jugador.posicion;
    return this.casa !== undefined && ctx.nivel.habitacionEn(j.x, j.z)?.apartamento === this.casa;
  }

  private get muro(): { x: number; y: number; z: number } {
    const { x, y, altura } = this.def.muro;
    return { x: x * CONFIG.celda, y: altura, z: y * CONFIG.celda };
  }

  private suena(ctx: ContextoJuego, id: IdSonido, opciones: OpcionesSonido): FuenteSonido | null {
    const { x, y, z } = this.objeto.position;
    return ctx.audio.reproducir(id, { posicion: { x, y, z }, reverb: 0.35, decorativo: true, ...opciones });
  }

  // --- Las piezas ---
  /** Las agujas giran hacia la derecha mirando la esfera (el frente mira a +z: giro negativo en z). */
  private mostrar(): void {
    this.modelo = this.reloj.modelo;
    const vuelta = Math.PI * 2;
    this.girar('reloj_minutero', (-(this.minutos % 60) / 60) * vuelta);
    this.girar('reloj_horario', (-(this.minutos % 720) / 720) * vuelta);
    this.girar('reloj_pendulo', this.fase === 'parado' || this.fase === 'cumplida' ? 0 : ABRE * Math.sin((Math.PI * this.pendulo) / PASO));
  }

  private girar(nombre: string, angulo: number): void {
    const o = this.reloj.objeto.getObjectByName(nombre);
    if (!o) return;
    o.rotation.z = angulo;
    o.updateMatrixWorld(true);
  }

  private parar(minutos: number, fase: Fase): void {
    this.fase = fase;
    this.minutos = minutos;
    this.pendulo = this.tic = 0;
    this.mostrar();
  }

  restablecer(ctx: ContextoJuego): void {
    this.cuerda?.detener(0.05);
    this.cuerda = this.suenaAhora = null;
    this.hablo = false;
    this.grita = this.cerca = this.pienso = 0;
    const ya = ctx.progreso.tiene(HORA_CUMPLIDA);
    this.parar(ya ? this.def.hora : this.def.parado, ya ? 'cumplida' : 'parado');
  }

  /** `cual`: 'da' (le falta un momento para la hora) o 'tele' (ya habló: falta lo que se debe). */
  apurar(ctx: ContextoJuego, cual?: string): void {
    if (cual === 'tele') {
      ctx.progreso.marcarSilencioso(HORA_CUMPLIDA);
      this.parar(this.def.hora, 'cumplida');
      return;
    }
    this.parar(this.def.hora - 0.12, 'anda');
    this.pendulo = aleatorioDecorado(0, 1);
  }
}
