// Aquí están las cosas pequeñas que se tocan por curiosidad en un apartamento viejo (M19): el interruptor que ya no
// enciende nada y la foto que se puede voltear contra la pared. Son ambiente y nada más: no dan pistas ni objetos, no
// hacen ruido para la criatura, no estorban el paso, no se guardan en la partida y su azar es el de lo decorativo.
// Solo se enfocan de cerca: así nunca le quitan la mirada a una puerta, una llave o un documento.
import { BoxGeometry, Color, Float32BufferAttribute, Group, Mesh, Vector3, type BufferGeometry, type Material, type Object3D } from 'three';
import { crearZonaToque, vincular, type Interactuable } from '../interaccion/Interactuable';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import { puntoEnVista } from '../director/Visibilidad';
import { aleatorioDecorado } from '../utilidades/Aleatorio';
import { amortiguar } from '../utilidades/Matematicas';
import type { DefAdorno, DefElectrico, EstadoLampara } from './datos/TiposMapa';
import type { Lampara } from './Lampara';
import { construirDecoracion } from './DecoracionCasa';
import { PLASTICO } from './DetallesElectricos';
import { ejesCara, puntoEnCara } from './Desgaste';

/** Desde más lejos que esto (m) no se enfocan. */
const ALCANCE = 1.45;

/** Lo que comparten: colgados de un muro, con el espacio de su cara (x a la derecha, y arriba, z hacia el cuarto). */
abstract class ObjetoCurioso implements Interactuable {
  readonly objeto = new Group();
  readonly activo = true;

  protected constructor(
    readonly id: string,
    d: { cara: DefAdorno['cara']; x: number; y: number; altura?: number },
    radioZona: number,
  ) {
    const { n } = ejesCara(d.cara);
    this.objeto.position.copy(puntoEnCara(d.cara, d.x, d.y, d.altura ?? 0));
    this.objeto.rotation.y = Math.atan2(n.x, n.z);
    this.objeto.add(crearZonaToque(radioZona));
    vincular(this.objeto, this);
  }

  enfocable(ctx: ContextoJuego): boolean {
    return ctx.camara.position.distanceTo(this.objeto.position) < ALCANCE;
  }

  protected sonar(ctx: ContextoJuego, volumen: number, tono: number): void {
    const { x, y, z } = this.objeto.position;
    ctx.audio.reproducir('clic', { posicion: { x, y, z }, volumen, tono, reverb: 0.3, decorativo: true });
  }

  protected decir(ctx: ContextoJuego, texto: string): void {
    ctx.bus.emit('subtitulo', { texto, duracion: 2.8 });
  }

  abstract texto(): string;
  abstract interactuar(ctx: ContextoJuego): void;
  abstract actualizar(dt: number, ctx: ContextoJuego): void;
  abstract restablecer(): void;
}

/** Un interruptor de tecla. Suena, la tecla cambia de lado y la luz no: el edificio está sin corriente. */
export class InterruptorViejo extends ObjetoCurioso {
  /** Me avisan cuando lo toca el jugador (M24: hay algo que aprende el ritmo). */
  alTocar: ((ctx: ContextoJuego) => void) | null = null;
  private readonly tecla: Mesh;
  private abajo = true;
  /** El que sí manda (`prende`): su lámpara, y cómo estaba antes de que yo la apagara (null: no la he apagado). */
  private lampara: Lampara | null = null;
  private antes: EstadoLampara | null = null;

  constructor(
    id: string,
    private readonly def: Extract<DefElectrico, { tipo: 'interruptor' | 'toma' }>,
    material: Material,
  ) {
    super(id, def, 0.1);
    const g = new BoxGeometry(0.016, 0.03, 0.006);
    const c = new Color(PLASTICO);
    const colores = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colores.length; i += 3) colores.set([c.r, c.g, c.b], i);
    g.setAttribute('color', new Float32BufferAttribute(colores, 3));
    this.tecla = new Mesh(g, material);
    this.objeto.add(this.tecla);
    this.ponerTecla();
  }

  private ponerTecla(): void {
    this.tecla.position.set(0, this.abajo ? -0.004 : 0.004, 0.0105);
    this.tecla.rotation.x = this.abajo ? 0.2 : -0.2;
  }

  /**
   * Lo que va a hacer si lo toco: lo dice la lámpara, no lo que yo recuerde de ella (CX-40: el turno la prendía y yo seguía
   * creyéndola apagada). Si está apagada y no fui yo, no hay nada que prender.
   */
  private get hara(): 'apagar' | 'prender' | null {
    if (!this.lampara || this.lampara.estado === 'rota') return null;
    if (this.lampara.estado !== 'apagada') return 'apagar';
    return this.antes ? 'prender' : null;
  }

  texto(): string {
    const hara = this.hara;
    return hara === 'apagar' ? 'Apagar la luz' : hara === 'prender' ? 'Prender la luz' : 'Probar el interruptor';
  }

  interactuar(ctx: ContextoJuego): void {
    const { hara, lampara } = this;
    this.mover(ctx, 0.4);
    this.alTocar?.(ctx);
    if (!lampara || !hara) return this.decir(ctx, this.def.dice ?? 'Nada. Aquí hace meses que no llega la luz.');
    if (hara === 'apagar') {
      this.antes = lampara.estado;
      lampara.fijarEstado('apagada');
    } else {
      lampara.fijarEstado(this.antes!);
      this.antes = null;
    }
  }

  /** La tecla cambia de lado y suena, la mueva quien la mueva. */
  mover(ctx: ContextoJuego, volumen: number): void {
    this.abajo = !this.abajo;
    this.ponerTecla();
    this.sonar(ctx, volumen, this.abajo ? 0.9 : 1.05);
  }

  actualizar(_dt: number, ctx: ContextoJuego): void {
    if (!this.def.prende) return;
    this.lampara ??= ctx.nivel.lampara(this.def.prende) ?? null;
    // Si otro prendió la luz, la tecla está del lado que toca.
    if (this.lampara && this.lampara.estado !== 'apagada' && !this.abajo) {
      this.abajo = true;
      this.antes = null;
      this.ponerTecla();
    }
  }

  restablecer(): void {
    this.abajo = true;
    this.antes = null;
    this.ponerTecla();
  }
}

/** Cuánto se queda volteada antes de poder volver (s), y desde qué distancia (m). */
const VOLTEADA: [number, number] = [45, 100];
const LEJOS = 2.5;
/** Medio ancho de la foto con su marco (m): lo que se separa del muro al girar. */
const MEDIO_ANCHO = 0.17;

/**
 * Una foto que se puede dejar de cara a la pared. Cuando ya no la miro y me alejé, vuelve a estar de frente, un poco
 * más torcida. Nadie lo anuncia: se descubre al pasar.
 */
export class FotoVolteable extends ObjetoCurioso {
  private readonly pivote = new Group();
  private readonly delante = new Vector3();
  private volteada = false;
  private volvioSola = false;
  private giro = 0;
  private falta = 0;

  constructor(id: string, def: DefAdorno, materiales: BibliotecaMateriales) {
    super(id, def, 0.2);
    // La misma pieza que se cuelga fija, armada en el origen: de cara a +z y centrada en su eje para que gire.
    const cuadro = construirDecoracion([{ ...def, cara: '+z', x: 0, y: 0, altura: 0 }], materiales);
    const g: BufferGeometry = new BoxGeometry(0.31, 0.25, 0.004);
    const c = new Color(0x6a5236);
    const colores = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colores.length; i += 3) colores.set([c.r, c.g, c.b], i);
    g.setAttribute('color', new Float32BufferAttribute(colores, 3));
    // El respaldo de cartón: es lo que se ve cuando está volteada.
    const carton = new Mesh(g, materiales.electricos);
    carton.position.z = 0.003;
    carton.rotation.z = ((def.giro ?? 0) * Math.PI) / 180;
    this.pivote.add(carton);
    if (cuadro) this.pivote.add(cuadro);
    this.objeto.add(this.pivote);
    this.colocar();
  }

  /** De cara o de espaldas; a mitad del giro se separa del muro lo justo para no atravesarlo. */
  private colocar(): void {
    const a = this.giro * Math.PI;
    this.pivote.rotation.set(0, a, this.volvioSola && !this.volteada ? -0.075 : 0);
    // El cuadro mide 2 cm de fondo desde el muro: de espaldas, ese fondo queda hacia adentro.
    this.pivote.position.z = 0.002 + Math.sin(a) * MEDIO_ANCHO + 0.021 * (1 - Math.cos(a)) * 0.5;
  }

  /** Quieta y de cara al cuarto. */
  get deFrente(): boolean {
    return !this.volteada && this.giro === 0;
  }

  /** Pongo algo delante del dibujo, que gira con él. */
  superponer(o: Object3D): void {
    this.pivote.add(o);
  }

  texto(): string {
    return this.volteada ? 'Dejar la foto de frente' : 'Voltear la foto';
  }

  interactuar(ctx: ContextoJuego): void {
    this.volteada = !this.volteada;
    this.sonar(ctx, 0.22, 0.6);
    if (this.volteada) {
      this.falta = aleatorioDecorado(VOLTEADA[0], VOLTEADA[1]);
      this.decir(ctx, this.volvioSola ? 'Yo ya la había volteado.' : 'Mejor así. Que miren a la pared.');
    }
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    if (this.volteada && this.giro > 0.99) {
      this.falta -= dt;
      // Un punto delante de la foto: ella misma está en la línea del muro, y el muro la daría siempre por tapada.
      const p = this.objeto.localToWorld(this.delante.set(0, 0, 0.3));
      if (this.falta <= 0 && ctx.camara.position.distanceTo(p) > LEJOS && !puntoEnVista(ctx, p.x, p.y, p.z)) {
        this.volteada = false;
        this.volvioSola = true;
        this.giro = 0;
        this.colocar();
        return;
      }
    }
    const meta = this.volteada ? 1 : 0;
    if (this.giro === meta) return;
    this.giro = amortiguar(this.giro, meta, 7, dt);
    if (Math.abs(this.giro - meta) < 0.002) this.giro = meta;
    this.colocar();
  }

  restablecer(): void {
    this.volteada = false;
    this.volvioSola = false;
    this.giro = 0;
    this.colocar();
  }
}

/** Todos los de un piso: los interruptores de `electricos` y los adornos marcados como `volteable`. */
export function crearCuriosos(electricos: readonly DefElectrico[], adornos: readonly DefAdorno[], materiales: BibliotecaMateriales): (InterruptorViejo | FotoVolteable)[] {
  const curiosos: (InterruptorViejo | FotoVolteable)[] = [];
  let fotos = 0;
  for (const d of electricos) if (d.tipo === 'interruptor') curiosos.push(new InterruptorViejo(`interruptor${curiosos.length + 1}`, d, materiales.electricos));
  for (const d of adornos) if (d.volteable) curiosos.push(new FotoVolteable(`foto${++fotos}`, d, materiales));
  return curiosos;
}
