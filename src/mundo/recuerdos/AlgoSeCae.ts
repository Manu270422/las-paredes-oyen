// Aquí está lo que se cae en un cuarto vacío: un golpe de plástico al otro lado de la puerta. Al ir a mirar no hay nadie,
// pero en el piso hay algo que antes no estaba. Es la única manera en que aparece ese objeto, y no hace falta para nada.
import { BoxGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { CONFIG } from '../../config/ConfiguracionJuego';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { aleatorioDecorado } from '../../utilidades/Aleatorio';
import type { DefRecuerdos } from '../datos/TiposMapa';
import { enVista } from './Mirada';
import type { Calma, Recuerdo } from './Recuerdos';

const ESPERA: [number, number] = [9, 16];
/** Ni encima ni tan lejos que no se oiga (m). */
const DISTANCIA: [number, number] = [3, 17];

export class AlgoSeCae implements Recuerdo {
  readonly id = 'caida';
  readonly objeto = new Group();
  readonly objetos = [this.objeto];
  private readonly material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0, transparent: true, opacity: 0.62 });
  private readonly punto = new Vector3();
  private falta = 0;
  private apurado = false;

  constructor(private readonly def: NonNullable<DefRecuerdos['caida']>) {
    const C = CONFIG.celda;
    // La caja del casete, abierta en dos por el golpe.
    for (const [x, z, giro, tapa] of [[0.13, 0.05, 0.5, 0], [0.2, -0.09, -0.9, 1]] as const) {
      const g = new BoxGeometry(0.109, tapa ? 0.004 : 0.009, 0.07);
      const c = new Color(tapa ? 0x59615f : 0x23211e);
      const colores = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < colores.length; i += 3) colores.set([c.r, c.g, c.b], i);
      g.setAttribute('color', new Float32BufferAttribute(colores, 3));
      const m = new Mesh(g, this.material);
      m.position.set(x, 0.005, z);
      m.rotation.set(0, giro, tapa ? 0.03 : 0);
      m.receiveShadow = true;
      this.objeto.add(m);
    }
    this.objeto.position.set(def.x * C, 0, def.y * C);
    this.objeto.visible = false;
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    const p = ctx.progreso;
    if (p.tiene(this.def.bandera) || !(this.apurado || p.tiene(this.def.desde)) || !calma.hay) return;
    this.falta -= dt;
    // No espera el turno de los demás: es una sola vez, y solo se oye mientras ande cerca. El silencio sí lo respeta.
    if (this.falta > 0 || !calma.puedeContestar) return;
    const j = ctx.jugador.posicion;
    const punto = this.punto.copy(this.objeto.position);
    punto.y = 0.1;
    const d = Math.hypot(j.x - punto.x, j.z - punto.z);
    if (ctx.nivel.habitacionEn(j.x, j.z)?.id === this.def.cuarto || d < DISTANCIA[0] || d > DISTANCIA[1] || enVista(ctx, punto, 0.3)) {
      this.falta = 1.5;
      return;
    }
    p.marcar(this.def.bandera);
    this.objeto.visible = true;
    ctx.audio.reproducir('caja_cae', { posicion: { x: punto.x, y: 0.1, z: punto.z }, volumen: 0.95, reverb: 0.5, decorativo: true });
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.suena, x: punto.x, z: punto.z });
    ctx.jugador.sumarEstres(0.12);
    calma.gastar();
  }

  restablecer(ctx: ContextoJuego): void {
    this.objeto.visible = ctx.progreso.tiene(this.def.bandera);
    this.falta = aleatorioDecorado(ESPERA[0], ESPERA[1]);
    this.apurado = false;
  }

  apurar(): void {
    this.apurado = true;
    this.falta = 0;
  }
}
