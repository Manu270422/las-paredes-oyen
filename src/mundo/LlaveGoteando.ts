// Aquí está la llave de la tina del 401, que gotea en un edificio sin agua desde marzo (M18). Una gota cada pocos
// segundos, cayendo en el agua quieta: se oye desde la sala, y dice que ahí hay un baño antes de verlo. Se puede cerrar:
// calla un buen rato y vuelve, sin anunciarlo.
// Como el televisor y el reloj: no hace ruido para la criatura, no se guarda en la partida y no cambia ninguna regla.
import { Group, type Mesh, type Vector3 } from 'three';
import { crearZonaToque, vincular, type Interactuable } from '../interaccion/Interactuable';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { aleatorioDecorado } from '../utilidades/Aleatorio';

/** Segundos entre gotas, y cuánto calla después de cerrarla. */
const ENTRE_GOTAS: [number, number] = [2.4, 5.2];
const CALLADA: [number, number] = [50, 110];
/** Más lejos que esto no suena (m). */
const ALCANCE = 9;

export class LlaveGoteando implements Interactuable {
  readonly objeto = new Group();
  private readonly zona: Mesh;
  private proxima = 3;
  private callada = 0;

  constructor(
    readonly id: string,
    posicion: Vector3,
  ) {
    this.objeto.position.copy(posicion);
    this.zona = crearZonaToque(0.16);
    this.objeto.add(this.zona);
    vincular(this.objeto, this);
  }

  get activo(): boolean {
    return this.callada <= 0;
  }

  texto(): string {
    return 'Cerrar la llave';
  }

  puntoInteraccion(destino: Vector3): Vector3 {
    return this.zona.getWorldPosition(destino);
  }

  interactuar(ctx: ContextoJuego): void {
    this.callada = aleatorioDecorado(CALLADA[0], CALLADA[1]);
    const p = this.objeto.position;
    ctx.audio.reproducir('clic', { posicion: { x: p.x, y: p.y, z: p.z }, volumen: 0.35, tono: 0.55, reverb: 0.5, decorativo: true });
    ctx.bus.emit('subtitulo', { texto: 'Gira en seco. La gota se calla.', duracion: 2.8 });
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    if (this.callada > 0) {
      this.callada -= dt;
      return;
    }
    this.proxima -= dt;
    if (this.proxima > 0) return;
    this.proxima = aleatorioDecorado(ENTRE_GOTAS[0], ENTRE_GOTAS[1]);
    const p = this.objeto.position;
    const c = ctx.camara.position;
    if (Math.hypot(c.x - p.x, c.z - p.z) > ALCANCE) return;
    ctx.audio.reproducir('goteo', { bus: 'ambiente', posicion: { x: p.x, y: 0.47, z: p.z }, volumen: 0.32, tono: aleatorioDecorado(0.82, 1.05), reverb: 0.6, decorativo: true });
  }

  restablecer(): void {
    this.callada = 0;
    this.proxima = 3;
  }
}
