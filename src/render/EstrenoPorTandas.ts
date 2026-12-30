// Aquí estreno un piso recién armado sin congelar la imagen (M20). El primer dibujo de un piso entero (compilar sus
// programas, subir su geometría y sus texturas a la GPU) caía en UN fotograma: 0,5–1,1 s quietos en el teléfono, a
// oscuras o dentro de la cabina del ascensor. Ahora lo dibujo por tandas, primero lo de cerca, mientras el jugador no
// puede moverse; el viaje solo termina cuando ya está todo (ver ViajeEscalera): nunca se entra a un piso incompleto.
//
// Antes de dibujar nada, mando a compilar TODOS sus programas juntos y espero a que estén listos: donde el controlador
// sabe compilar en paralelo, se hacen a la vez y no uno por tanda. Mientras tanto no dibujo: queda el fotograma anterior
// (el negro, o la cabina).
//
// Cada tanda dibuja solo lo que está a la vista, como siempre: no le mando a la GPU de golpe también lo de atrás.
//
// Lo que falta se esconde SOLO durante el dibujo (lo oculto antes y lo devuelvo enseguida): `visible` sigue siendo de
// los sustos, del director y de las colisiones, que en esos fotogramas ven el piso completo.
import { Box3, Vector3, type Camera, type Light, type Mesh, type Object3D } from 'three';

/** Lo que está a esta distancia de la cámara (m) sale en la primera tanda: la cabina, el descanso. */
const CERCA = 2.5;
/** Lo que debería tardar en dibujarse cada tanda (ms): con eso ajusto cuántas mallas lleva la siguiente. */
const META = 14;
const MALLAS_INICIALES = 24;
/** Si algo se demora más que esto (ms), muestro todo de una vez: el viaje no puede quedarse esperando. */
const PLAZO = 2500;
/** Lo más que espero a que todo esté compilado (ms). */
const ESPERA_PROGRAMAS = 1800;

interface Pieza {
  readonly raiz: Object3D;
  readonly mallas: number;
  readonly distancia: number;
}

export class EstrenoPorTandas {
  private readonly pendientes: Pieza[] = [];
  private desde = performance.now();
  /** Lo que falta por mandar a compilar, y lo mandado que no ha terminado. */
  private readonly porCompilar: Object3D[] = [];
  private compilando = 0;
  private programasListos = false;
  private cupo = MALLAS_INICIALES;
  private primera = true;

  /** @param compilar pide los programas de un objeto; la promesa termina cuando se pueden usar sin esperar. */
  constructor(grupo: Object3D, camara: Camera, private readonly compilar: (objeto: Object3D) => Promise<unknown>) {
    const ojo = camara.getWorldPosition(new Vector3());
    const caja = new Box3();
    grupo.updateMatrixWorld(true);
    for (const raiz of grupo.children) {
      let mallas = 0;
      let conLuz = false;
      raiz.traverse((o) => {
        if ((o as Mesh).isMesh) mallas++;
        // Una luz que falta cambia los programas de todo lo demás: lo que alumbra no se aplaza.
        if ((o as Light).isLight) conLuz = true;
      });
      if (conLuz || mallas === 0) continue;
      this.porCompilar.push(raiz);
      this.pendientes.push({ raiz, mallas, distancia: caja.setFromObject(raiz).distanceToPoint(ojo) });
    }
    this.pendientes.sort((a, b) => a.distancia - b.distancia);
  }

  get terminado(): boolean {
    return this.pendientes.length === 0;
  }

  /** Sin más esperas ni tandas: el próximo dibujo lleva todo. */
  apurar(): void {
    this.programasListos = true;
    this.pendientes.length = 0;
  }

  /** Pido los programas (una vez) y digo si ya están todos (o si se acabó la paciencia: entonces dibujo igual). */
  private prepararProgramas(): boolean {
    if (this.programasListos) return true;
    const inicio = performance.now();
    for (const o of this.porCompilar.splice(0)) {
      this.compilando++;
      const listo = () => void this.compilando--;
      // Si falla, no pasa nada: ese programa se compila al dibujarlo.
      this.compilar(o).then(listo, listo);
    }
    if (this.compilando > 0 && inicio - this.desde < ESPERA_PROGRAMAS) return false;
    this.programasListos = true;
    this.desde = performance.now();
    return true;
  }

  /** Dibujo el fotograma con la tanda que toca y sin lo que todavía falta. */
  dibujar(dibujo: () => void): void {
    if (!this.prepararProgramas()) return;
    this.tomar();
    const ocultas: Object3D[] = [];
    for (const p of this.pendientes) {
      if (!p.raiz.visible) continue;
      p.raiz.visible = false;
      ocultas.push(p.raiz);
    }
    const inicio = performance.now();
    try {
      dibujo();
    } finally {
      for (const o of ocultas) o.visible = true;
    }
    const tardo = performance.now() - inicio;
    if (tardo < META) this.cupo = Math.min(200, this.cupo * 2);
    else if (tardo > META * 2) this.cupo = Math.max(8, Math.round(this.cupo / 2));
  }

  /** Saco de los pendientes los que salen en este fotograma. */
  private tomar(): void {
    if (performance.now() - this.desde > PLAZO) this.pendientes.length = 0;
    let mallas = 0;
    while (this.pendientes.length > 0) {
      const p = this.pendientes[0];
      if (!(this.primera && p.distancia < CERCA) && mallas >= this.cupo) break;
      mallas += p.mallas;
      this.pendientes.shift();
    }
    this.primera = false;
  }
}
