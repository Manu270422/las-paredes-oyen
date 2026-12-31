// Aquí está la foto que cambia: el retrato de familia del 401. La primera vez son cinco. Cuando el jugador ya la vio y se
// fue, al volver son cuatro; después, hay alguien detrás; al final, la foto es otra. Nunca cambia a la vista ni volteada, y
// nadie lo anuncia: solo si se detiene enfrente, lo que piensa le confirma que no está loco.
import { Mesh, MeshStandardMaterial, PlaneGeometry, Vector3, type CanvasTexture } from 'three';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { lienzoFotoRecordada, pintarFotoRecordada } from '../../render/texturas/TexturasRecuerdos';
import { aleatorioDecorado } from '../../utilidades/Aleatorio';
import type { DefRecuerdos } from '../datos/TiposMapa';
import { FotoVolteable } from '../ObjetosCuriosos';
import { Vigilado, mirandolo } from './Mirada';
import type { Calma, PiezasRecuerdos, Recuerdo } from './Recuerdos';

/** Tengo que haberla visto bien este rato (s), haberle dado la espalda este otro, y estar a esta distancia (m). */
const VISTA = 0.6;
const SIN_VERLA = 1.5;
const LEJOS = 2.4;
/** Entre un cambio y el siguiente (s): el primero no tarda; los otros, lo que dura irse y volver. */
const PRIMERO: [number, number] = [14, 28];
const SIGUIENTE: [number, number] = [45, 95];
/** Enfrente y quieto este rato (s), pienso algo. */
const DETENERSE = 0.9;
const ULTIMA = 3;

export class FotoQueCambia implements Recuerdo {
  readonly id = 'foto';
  readonly objetos = [];
  /** 0: la de siempre. */
  etapa = 0;
  private readonly foto: FotoVolteable;
  private readonly imagen: Mesh<PlaneGeometry, MeshStandardMaterial>;
  private readonly papel: CanvasTexture<HTMLCanvasElement>;
  private readonly delante = new Vector3();
  private readonly mirada = new Vigilado();
  private falta = 0;
  private enfrente = 0;
  /** Lo que ya pensé de la que está puesta. */
  private pensado = false;

  constructor(
    private readonly def: NonNullable<DefRecuerdos['foto']>,
    piezas: PiezasRecuerdos,
  ) {
    const foto = piezas.curiosos.find((c) => c.id === def.cual);
    if (!(foto instanceof FotoVolteable)) throw new Error(`La foto que cambia nombra "${def.cual}", que no es una foto.`);
    this.foto = foto;
    // Encima del dibujo de siempre, a milímetro y medio: se voltea con él.
    this.papel = lienzoFotoRecordada(piezas.materiales.detalle.tamano);
    this.imagen = new Mesh(new PlaneGeometry(0.3, 0.24), new MeshStandardMaterial({ map: this.papel, roughness: 0.82, metalness: 0 }));
    this.imagen.position.z = 0.0095;
    this.imagen.rotation.z = ((def.giro ?? 0) * Math.PI) / 180;
    this.imagen.receiveShadow = true;
    foto.superponer(this.imagen);
    this.imagen.visible = false;
  }

  private poner(etapa: number): void {
    if (etapa > 0 && etapa !== this.etapa) pintarFotoRecordada(this.papel, etapa);
    this.etapa = etapa;
    this.imagen.visible = etapa > 0;
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    // Un punto delante de ella: ella misma está en la línea del muro, que la daría siempre por tapada.
    const p = this.foto.objeto.localToWorld(this.delante.set(0, 0, 0.12));
    this.mirada.actualizar(dt, ctx, p, 0.1, 3);
    this.pensar(dt, ctx, p, calma);
    if (this.etapa >= ULTIMA || !this.foto.deFrente || this.mirada.visto < VISTA) return;
    this.falta -= dt;
    if (this.falta > 0 || this.mirada.sinVer < SIN_VERLA || !calma.turno || ctx.camara.position.distanceTo(p) < LEJOS) return;
    this.poner(this.etapa + 1);
    this.pensado = false;
    this.mirada.olvidar();
    this.falta = aleatorioDecorado(SIGUIENTE[0], SIGUIENTE[1]);
    ctx.progreso.marcarSilencioso(`recuerdo:foto${this.etapa}`);
    calma.gastar(true);
  }

  private pensar(dt: number, ctx: ContextoJuego, p: Vector3, calma: Calma): void {
    if (this.pensado || !this.foto.deFrente || !calma.hay || !mirandolo(ctx, p, 1.7)) {
      this.enfrente = 0;
      return;
    }
    this.enfrente += dt;
    if (this.enfrente < DETENERSE) return;
    this.pensado = true;
    ctx.bus.emit('subtitulo', { texto: this.def.dice[this.etapa], duracion: 3.4 });
    if (this.etapa > 0) ctx.jugador.sumarEstres(0.06 * this.etapa);
  }

  restablecer(ctx: ContextoJuego): void {
    let etapa = 0;
    while (etapa < ULTIMA && ctx.progreso.tiene(`recuerdo:foto${etapa + 1}`)) etapa++;
    this.poner(etapa);
    this.pensado = false;
    this.enfrente = 0;
    this.mirada.olvidar();
    this.falta = aleatorioDecorado(PRIMERO[0], PRIMERO[1]);
  }

  apurar(): void {
    this.falta = 0;
    this.mirada.visto = VISTA;
  }

  destruir(): void {
    this.papel.dispose();
  }
}
