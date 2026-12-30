// Aquí están las pantuflas de doña Rosalba. Estaban junto a la cama. Cada vez que el jugador las encuentra y se va, dan un
// paso más de un camino que ella no alcanzó a hacer. Nunca se mueven a la vista; si está cerca, oye el paño contra la
// baldosa. Son planas: no estorban el paso ni chocan con nada.
import { Group, Vector3, type Mesh } from 'three';
import { CONFIG } from '../../config/ConfiguracionJuego';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { BibliotecaMateriales } from '../../render/Materiales';
import { aleatorioDecorado } from '../../utilidades/Aleatorio';
import { GRADOS } from '../../utilidades/Matematicas';
import type { DefRecuerdos } from '../datos/TiposMapa';
import { construirDecoracion } from '../DecoracionCasa';
import { Vigilado, enVista, mirandolo } from './Mirada';
import type { Calma, Recuerdo } from './Recuerdos';

const VISTAS = 0.5;
const SIN_VERLAS = 1.5;
const LEJOS = 2.2;
const ESPERA: [number, number] = [16, 40];
/** Hasta dónde se oye que se arrastran (m). */
const SE_OYE = 9;

export class ZapatosQueCaminan implements Recuerdo {
  readonly id = 'zapatos';
  readonly objeto = new Group();
  readonly objetos = [this.objeto];
  /** En cuál de los sitios están. */
  sitio = 0;
  private readonly mirada = new Vigilado();
  private readonly punto = new Vector3();
  private readonly nuevo = new Vector3();
  private falta = 0;
  private enfrente = 0;
  private pensado = false;

  constructor(
    private readonly def: NonNullable<DefRecuerdos['zapatos']>,
    materiales: BibliotecaMateriales,
  ) {
    const malla = construirDecoracion([{ tipo: 'pantuflas', cara: 'piso', x: 0, y: 0, altura: 0.003 }], materiales) as Mesh;
    malla.name = 'pantuflas';
    this.objeto.add(malla);
    this.poner(0);
  }

  private lugar(i: number, destino: Vector3): Vector3 {
    const s = this.def.sitios[i];
    return destino.set(s.x * CONFIG.celda, s.altura ?? 0, s.y * CONFIG.celda);
  }

  private poner(i: number): void {
    this.sitio = i;
    this.lugar(i, this.objeto.position);
    this.objeto.rotation.y = this.def.sitios[i].giro * GRADOS;
    // Quien las puso mira hacia allá: las dos quedan casi parejas, nunca del todo.
    this.objeto.updateMatrixWorld(true);
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    const p = this.punto.copy(this.objeto.position);
    p.y += 0.08;
    this.mirada.actualizar(dt, ctx, p, 0.18);
    this.pensar(dt, ctx, p, calma);
    const siguiente = this.def.sitios[this.sitio + 1];
    if (!siguiente || this.mirada.visto < VISTAS) return;
    this.falta -= dt;
    if (this.falta > 0 || this.mirada.sinVer < SIN_VERLAS || !calma.turno) return;
    if (siguiente.pide && !ctx.progreso.tiene(siguiente.pide)) return;
    const camara = ctx.camara.position;
    const n = this.lugar(this.sitio + 1, this.nuevo);
    n.y += 0.08;
    if (Math.hypot(camara.x - p.x, camara.z - p.z) < LEJOS || Math.hypot(camara.x - n.x, camara.z - n.z) < LEJOS || enVista(ctx, n, 0.18)) return;
    this.poner(this.sitio + 1);
    this.pensado = false;
    this.mirada.olvidar();
    this.falta = aleatorioDecorado(ESPERA[0], ESPERA[1]);
    ctx.progreso.marcarSilencioso(`recuerdo:zapatos${this.sitio}`);
    const seOye = Math.hypot(camara.x - n.x, camara.z - n.z) <= SE_OYE;
    calma.gastar(!seOye);
    if (seOye) this.arrastrar(ctx, n);
  }

  /** Tres pasos de paño que no van a ninguna parte. */
  private arrastrar(ctx: ContextoJuego, p: Vector3): void {
    for (let i = 0; i < 3; i++)
      ctx.audio.reproducir('tela', { posicion: { x: p.x, y: 0.05, z: p.z }, volumen: 0.3 - i * 0.05, tono: 0.72 + (i % 2) * 0.05, variacion: 0.04, retraso: i * 0.62, reverb: 0.4, decorativo: true });
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.suena, x: p.x, z: p.z });
  }

  private pensar(dt: number, ctx: ContextoJuego, p: Vector3, calma: Calma): void {
    const dice = this.def.sitios[this.sitio].dice;
    if (!dice || this.pensado || !calma.hay || !mirandolo(ctx, p, 3.2, 0.3)) {
      this.enfrente = 0;
      return;
    }
    this.enfrente += dt;
    if (this.enfrente < 0.7) return;
    this.pensado = true;
    ctx.bus.emit('subtitulo', { texto: dice, duracion: 3.2 });
    ctx.jugador.sumarEstres(0.06);
  }

  restablecer(ctx: ContextoJuego): void {
    let i = 0;
    while (i + 1 < this.def.sitios.length && ctx.progreso.tiene(`recuerdo:zapatos${i + 1}`)) i++;
    this.poner(i);
    // Lo que ya pensé no lo repito al cargar.
    this.pensado = i > 0;
    this.enfrente = 0;
    this.mirada.olvidar();
    this.falta = aleatorioDecorado(ESPERA[0], ESPERA[1]) * 0.6;
  }

  apurar(): void {
    this.falta = 0;
    this.mirada.visto = VISTAS;
  }
}
