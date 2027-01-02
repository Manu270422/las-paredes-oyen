// Aquí está lo que distingue a un escondite de otro (M39): debajo de una mesa cubierta, debajo de una cama, dentro de un ropero. Cómo se
// entra, qué se ve, cuánto tapa y qué suena si ella lo toca. Lo que vale para todos (entrar, mirar, salir, que te descubra) está en
// Escondite.ts, y lo que hace ella cuando se acerca, en Ronda.ts.
import type { Object3D } from 'three';
import type { IdSonido } from '../../audio/TiposAudio';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { CajaColision } from '../Colisiones';
import type { Lado } from '../TelaEscondite';

export interface Ojos {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Tiempos en segundos, medidas en metros, ángulos en radianes. */
export interface Medidas {
  /** Lo que tardo en meterme, en salir, y en salir a las carreras cuando ya sabe que estoy ahí. */
  readonly entrar: number;
  readonly salir: number;
  readonly huir: number;
  /** Me descubrió: además del aviso de siempre, lo que tarda en llegar hasta mí ahí dentro. Con una sola salida, más: tengo que pasarle al lado. */
  readonly demora: number;
  /** Lo que se oye al entrar y al salir (un paso agachado es 0.12). */
  readonly ruido: number;
  /** Altura de mis ojos adentro, y por dónde pasan al entrar: junto al borde, y ya cruzándolo. */
  readonly ojos: number;
  readonly borde: number;
  readonly cruce: number;
  /** Desde qué parte de la salida me levanto (0 a 1): antes me daría con lo que tengo encima. */
  readonly levanta: number;
  /** Cuánto giro la cabeza a cada lado, hacia arriba y hacia abajo. */
  readonly giro: number;
  readonly arriba: number;
  readonly abajo: number;
  /** Cuánto corro la cabeza de lado al mirar a la izquierda y a la derecha (negativo: hacia el lado contrario, a buscar una rendija). */
  readonly asomo: readonly [izquierda: number, derecha: number];
  /** Entro de espaldas, mirando siempre hacia afuera. (Si no, un paño en la cara tapa la media vuelta.) */
  readonly deEspaldas: boolean;
  /** Lo que se me oye a mí mismo respirar, y si lo de afuera me llega apagado. */
  readonly respiro: number;
  readonly cubre: boolean;
}

export interface Textos {
  readonly entrar: string;
  readonly salir: string;
  /** Lo que se explica una vez. */
  readonly pista: string;
  /** Sus pasos, cerca de aquí; y lo que hace al tocarlo. */
  readonly pasos: string;
  readonly toca: string;
}

export interface Forma {
  readonly medidas: Medidas;
  readonly textos: Textos;
  /** A ras de piso: de ella se ven los pies, y pone las manos en el suelo. */
  readonly aRas: boolean;
  /** Por qué lados se entra y se sale. */
  readonly lados: readonly Lado[];
  /** Lo que solo se dibuja estando yo adentro. */
  readonly interior: Object3D | null;
  /** Lo que se toca: hasta qué altura (m), y qué parte del fondo del mueble (si tiene puertas, por detrás de ellas). */
  readonly zona: { readonly alto: number; readonly hondo: number };
  /**
   * Dónde se para ella si se acerca: a cuánto del borde, y corrida cuánto de en medio (0: enfrente). En metros. Es lo que su cuerpo necesita
   * por delante: inclinada sobre él, la cabeza y los brazos le llegan casi a un metro (M40).
   */
  readonly puesto: { readonly lejos: number; readonly costado: number };
  /** Dónde pone la mano: a qué altura, cuánto sobresale ahí del borde (m), y cuánto se va hacia el medio (0: enfrente de ella; 1: del todo). */
  readonly mano: { readonly alto: number; readonly sale: number; readonly alMedio: number };
  /** Cuánto más claro acabo viendo con los ojos hechos a lo oscuro de aquí. */
  readonly ojosHechos: number;
  /** Lo que suena si ella lo toca. */
  readonly toque: { readonly id: IdSonido; readonly volumen: number; readonly tono: number };
  /** Desde el centro hasta mis ojos, por ese lado (m). */
  fondo(lado: Lado): number;
  /** ¿Se puede entrar ahora mismo? (Un ropero, con una hoja abierta.) */
  lista(ctx: ContextoJuego): boolean;
  /** Empiezo a entrar o a salir: lo que suena y lo que me pasa por la cara. */
  empezar(que: 'entra' | 'sale', ctx: ContextoJuego): void;
  /** `t` de 0 a 1. */
  mover(que: 'entra' | 'sale', t: number): void;
  /** Ya estoy adentro (o ya no). */
  poner(adentro: boolean, lado: Lado): void;
  /** Ella lo toca: se mueve un poco. */
  tocar(): void;
  vivir(dt: number): void;
  /** Me sacan. */
  arrancar(ctx: ContextoJuego): void;
  /** Todo como si nunca hubiera entrado. Se puede llamar dos veces. */
  soltar(): void;
  /** ¿Se alcanza a ver algo de lo que hay de pie en (x, z)? Ante la duda, sí. Y `pasa`: ¿ese punto exacto se ve? */
  dejaVer(lado: Lado, ojos: Ojos, x: number, y: number, z: number): boolean;
  pasa(lado: Lado, ojos: Ojos, x: number, y: number, z: number): boolean;
}

/** Dónde corta la línea de mis ojos a un punto el borde del mueble: a qué altura y corrida cuánto de su centro. Null si no sale. */
export function cruza(caja: CajaColision, lado: Lado, ojos: Ojos, x: number, y: number, z: number): { alto: number; largo: number } | null {
  const plano = lado.nx ? (lado.nx > 0 ? caja.maxX : caja.minX) : lado.nz > 0 ? caja.maxZ : caja.minZ;
  const desde = lado.nx ? ojos.x : ojos.z;
  const hasta = lado.nx ? x : z;
  if ((hasta - plano) * (lado.nx || lado.nz) <= 0) return null;
  const t = (plano - desde) / (hasta - desde);
  const centro = lado.nx ? (caja.minZ + caja.maxZ) / 2 : (caja.minX + caja.maxX) / 2;
  return { alto: ojos.y + (y - ojos.y) * t, largo: (lado.nx ? ojos.z + (z - ojos.z) * t : ojos.x + (x - ojos.x) * t) - centro };
}
