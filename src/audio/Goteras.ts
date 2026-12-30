// Aquí están las goteras de verdad: las que caen siempre en el mismo sitio (M29). A oscuras, en un espacio grande, son una
// referencia: se sabe hacia dónde queda algo sin verlo. No caen a compás, no avisan nada y ella no las tiene en cuenta: son del
// edificio. Se callan cuando el edificio se calla.
import type { DefGotera } from '../mundo/datos/TiposMapa';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { aleatorioDecorado } from '../utilidades/Aleatorio';
import { CONFIG } from '../config/ConfiguracionJuego';

/** Más lejos que esto (m) no se oyen: ni la pido. */
const ALCANCE = 17;
/** Entre una gota y la siguiente (s); de vez en cuando, dos seguidas. */
const CADA: readonly [number, number] = [2.6, 7.5];
const SEGUIDAS: readonly [number, number] = [0.28, 0.5];
const DOBLE = 0.22;

export class Goteras {
  private readonly faltan: number[];

  constructor(private readonly defs: readonly DefGotera[]) {
    this.faltan = defs.map(() => aleatorioDecorado(...CADA));
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    const { x: jx, z: jz } = ctx.jugador.posicion;
    this.defs.forEach((d, i) => {
      this.faltan[i] -= dt;
      if (this.faltan[i] > 0) return;
      this.faltan[i] = aleatorioDecorado(...(aleatorioDecorado(0, 1) < DOBLE ? SEGUIDAS : CADA));
      const x = d.x * CONFIG.celda;
      const z = d.y * CONFIG.celda;
      if (Math.hypot(x - jx, z - jz) > ALCANCE) return;
      ctx.audio.reproducir('goteo', { bus: 'ambiente', posicion: { x, y: d.altura ?? 0.05, z }, volumen: 0.3, tono: d.tono ?? 1, variacion: 0.09, reverb: 0.6, distanciaReferencia: 1.4, decorativo: true });
    });
  }
}
