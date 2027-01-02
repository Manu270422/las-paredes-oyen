// Aquí está el escondite de dentro de un ropero (M39), con el modelo y las hojas de siempre (PartesDeMueble.ts): hay que abrirlo primero,
// como cualquiera. Entro de espaldas, las hojas se cierran delante de mí y queda una rendija. Es el que más tapa, y el único que no tiene
// otra salida: la madera cruje al cerrarse, y si ella llega sabiendo que estoy, solo queda escurrirse a su lado.
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { interpolar, limitar, suavizar } from '../../utilidades/Matematicas';
import type { CajaColision } from '../Colisiones';
import type { Mueble } from '../Muebles';
import { ParteDeMueble } from '../PartesDeMueble';
import { LADOS, type Lado } from '../TelaEscondite';
import { cruza, type Forma, type Medidas, type Ojos, type Textos } from './Forma';

/** Lo que dejo entreabierta cada hoja (parte de lo que abre): por ahí miro. */
const RENDIJA = [0.15, 0.11] as const;
/** Lo que mide la rendija a lo ancho, contando de más (m). */
const ANCHO = 0.12;
/** Para entrar, una hoja abierta al menos esto. */
const ABIERTA = 0.55;
/** Lo que se mueve una hoja cuando ella la toca, y lo que tarda en quedarse quieta (s). */
const TIEMBLA = 0.05;
const DURA = 0.9;

/** Lo de adentro de una hoja: mientras estoy aquí la llevo yo. (La clase es la que ya está publicada: no la cambio, la uso por dentro.) */
interface Hoja {
  valor: number;
  hacia: number;
  desde: number;
  avance: number;
  colocar(): void;
}

export class FormaRopero implements Forma {
  readonly medidas: Medidas = {
    entrar: 2, salir: 1.35, huir: 0.8, demora: 1.4, ruido: 0.16,
    // Los ojos, por debajo de las perchas. A mi izquierda cuelga una prenda: solo me asomo corriéndome a la derecha.
    ojos: 1.36, borde: 1.5, cruce: 1.38, levanta: 0,
    giro: 0.62, arriba: 0.3, abajo: 0.55, asomo: [-0.34, -0.06],
    deEspaldas: true, respiro: 1.6, cubre: true,
  };
  readonly textos: Textos = {
    entrar: 'Meterte en el ropero',
    salir: 'Salir del ropero',
    pista: 'La madera tapa bastante de lo que se te oye, pero no hay otra salida. Contén el aire con {aguantar}; sales con {interactuar}.',
    pasos: 'pasos pesados, frente al ropero',
    toca: 'unas uñas bajan por la puerta',
  };
  readonly aRas = false;
  readonly lados: readonly Lado[];
  readonly interior = null;
  readonly zona = { alto: 1.9, hondo: 0.55 };
  /** La cabeza le cuelga por delante del cuerpo: más cerca, atravesaba la puerta. */
  readonly puesto = { lejos: 1, costado: 0.44 };
  /** En el canto de la hoja, delante de la rendija: los dedos me pasan por enfrente. */
  readonly mano = { alto: 1.22, sale: 0.13, alMedio: 0.95 };
  /** Por la rendija entra muy poco, y es lo único que se mira. */
  readonly ojosHechos = 4;
  readonly toque = { id: 'rasguno', volumen: 0.8, tono: 0.7 } as const;
  private hojas: Hoja[] = [];
  private antes: number[] = [];
  private tiembla = 0;
  private dentro = false;

  constructor(private readonly mueble: Mueble, private readonly caja: CajaColision) {
    // Solo por delante: hacia donde mira el mueble.
    const giro = mueble.objeto.rotation.y;
    const [x, z] = [Math.sin(giro), Math.cos(giro)];
    this.lados = LADOS.filter((l) => l.nx * x + l.nz * z > 0.7);
  }

  fondo(lado: Lado): number {
    return (lado.nx ? this.caja.maxX - this.caja.minX : this.caja.maxZ - this.caja.minZ) / 2 - 0.22;
  }

  /** Las hojas llegan con el modelo: hasta entonces es un mueble cerrado. */
  private buscar(ctx: ContextoJuego): Hoja[] {
    const mias = (ctx.nivel as unknown as { interactuables: readonly unknown[] }).interactuables.filter((i): i is ParteDeMueble => i instanceof ParteDeMueble && i.activo && i.id.startsWith(`${this.mueble.id}:`));
    return mias as unknown as Hoja[];
  }

  lista(ctx: ContextoJuego): boolean {
    return this.buscar(ctx).some((h) => h.valor > ABIERTA);
  }

  empezar(que: 'entra' | 'sale', ctx: ContextoJuego): void {
    if (que === 'entra') this.hojas = this.buscar(ctx);
    this.antes = this.hojas.map((h) => h.valor);
    this.dentro = true;
    // Al entrar suena cuando se cierran; al salir, al empujarlas.
    if (que === 'entra') {
      ctx.audio.reproducir('hoja_abre', { bus: 'voz', volumen: 0.2, tono: 0.7, retraso: 0.95 });
      ctx.audio.reproducir('hoja_cierra', { bus: 'voz', volumen: 0.16, tono: 0.9, retraso: 1.75 });
    } else ctx.audio.reproducir('hoja_abre', { bus: 'voz', volumen: 0.34, tono: 0.85 });
  }

  mover(que: 'entra' | 'sale', t: number): void {
    this.hojas.forEach((h, i) => {
      const { [i]: rendija = 0 } = RENDIJA;
      // La que estuviera cerrada, la abro del todo para pasar.
      if (que === 'entra') this.llevar(h, t < 0.4 ? interpolar(this.antes[i], 1, suavizar(t / 0.4)) : interpolar(1, rendija, suavizar(limitar((t - 0.5) / 0.44, 0, 1))));
      else this.llevar(h, interpolar(this.antes[i], 1, suavizar(limitar(t / 0.36, 0, 1))));
    });
  }

  private llevar(h: Hoja, valor: number): void {
    h.valor = valor;
    h.colocar();
    // Por su cuenta no se mueve: para ella está quieta y cerrada, así que ni cede ni sigue un gesto a medias.
    h.hacia = 0;
    h.avance = 1;
    h.valor = 0;
    this.puestas.set(h, valor);
  }
  private readonly puestas = new Map<Hoja, number>();

  poner(): void {}

  tocar(): void {
    this.tiembla = 1;
  }

  vivir(dt: number): void {
    if (this.tiembla <= 0) return;
    this.tiembla = Math.max(0, this.tiembla - dt / DURA);
    const { tiembla } = this;
    this.hojas.forEach((h, i) => this.llevar(h, RENDIJA[i] + Math.sin(tiembla * 26) * TIEMBLA * tiembla * tiembla));
  }

  arrancar(ctx: ContextoJuego): void {
    for (const h of this.hojas) this.llevar(h, 1);
    ctx.audio.reproducir('portazo', { bus: 'voz', volumen: 0.8, tono: 1.2 });
  }

  soltar(): void {
    this.tiembla = 0;
    if (!this.dentro) return;
    this.dentro = false;
    // Las devuelvo como quedaron: abiertas, y otra vez de su mueble (ceden si paso contra ellas, y se cierran con la mano).
    for (const h of this.hojas) {
      const valor = this.puestas.get(h) ?? 0;
      h.valor = h.desde = valor;
      h.hacia = valor > 0.04 ? 1 : 0;
      h.avance = 1;
      h.colocar();
    }
    this.puestas.clear();
    this.hojas = [];
  }

  dejaVer(lado: Lado, _ojos: Ojos, x: number, _y: number, z: number): boolean {
    // Lo que queda de mi lado de las puertas para acá no se ve; lo de adelante, puede.
    return !this.dentro || (lado.nx ? (x - (this.caja.minX + this.caja.maxX) / 2) * lado.nx > 0 : (z - (this.caja.minZ + this.caja.maxZ) / 2) * lado.nz > 0);
  }

  pasa(lado: Lado, ojos: Ojos, x: number, y: number, z: number): boolean {
    if (!this.dentro) return true;
    const c = cruza(this.caja, lado, ojos, x, y, z);
    return c !== null && Math.abs(c.largo) < ANCHO / 2 && c.alto < 1.95 && c.alto > 0.08;
  }
}
