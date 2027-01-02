// Aquí está el contrato de un refugio: un sitio desde donde miro sin caminar. El jugador solo sabe que tiene uno; cómo se
// entra, qué se ve y por dónde se sale es de quien lo implementa: la mirilla de una puerta (mundo/Mirilla.ts, M25) y los
// escondites (mundo/Escondite.ts, desde E1; config/Novedades.ts). Sin refugio, nada de esto se usa.
// NO es un escudo: sigo teniendo posición, respiro, me oyen y me alcanzan como a cualquiera que está quieto ahí.
import type { Object3D, Vector3 } from 'three';
import type { EstadoEntrada } from '../entrada/AccionesEntrada';
import type { Entidad } from '../ia/Entidad';
import type { Interactuable } from '../interaccion/Interactuable';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { Jugador } from './Jugador';

/** Dónde quedan mis ojos en este fotograma. */
export interface VistaRefugio {
  x: number;
  y: number;
  z: number;
  /** Inclinación de la cabeza (radianes). */
  giro: number;
  /** Lo que abarca la vista (grados, en vertical), si no es el mío de siempre. */
  campo?: number;
}

export interface Refugio {
  /** Cuánto de mi ruido sale (1 = todo). Atenuación acústica: la lee Percepcion. */
  readonly tapado: number;
  /** Lo que puedo usar aquí adentro (salir), mire a donde mire; null mientras entro o salgo. */
  readonly accion: Interactuable | null;
  /** Estoy a ras de piso: de ella veo los pies. */
  readonly abajo?: boolean;
  /** Mi linterna no alumbra lo que miro (se queda del otro lado de la puerta). */
  readonly sinLuz?: boolean;
  /** Y lo que se le escapa: por debajo de la puerta, desde dónde y hacia dónde. */
  readonly rendija?: { readonly de: Vector3; readonly hacia: Vector3 };
  /** Lo que los ojos distinguen a oscuras de lo que se ve desde aquí (como `claridad` en el mapa). */
  readonly claridad?: number;
  /** Mis oídos, si no están donde mis ojos (una cámara: su -z es hacia donde escucho de frente). */
  readonly oidos?: Object3D;
  /** Mueve mi cuerpo (`jugador.posicion`), mi mirada y mis ojos. `entrada` es null cuando no controlo nada (me atraparon). */
  actualizar(dt: number, entrada: EstadoEntrada | null, jugador: Jugador, ctx: ContextoJuego): VistaRefugio;
  /** ¿Desde aquí adentro se alcanza a ver algo de lo que hay de pie en (x, z), hasta la altura `y`? (Sin esto: sí.) */
  dejaVer?(ojos: { readonly x: number; readonly y: number; readonly z: number }, x: number, y: number, z: number): boolean;
  /**
   * ¿Ese punto exacto se ve desde aquí adentro, sin margen? `dejaVer` responde «por si acaso» (para no cambiar nada delante
   * del jugador); esto, si de verdad lo está viendo.
   */
  deVerdadSeVe?(ojos: { readonly x: number; readonly y: number; readonly z: number }, x: number, y: number, z: number): boolean;
  /** Lo contrario, para antes de hacer desaparecer algo: ¿podría verse ese punto, contando de más por los bordes? (Sin esto: sí.) */
  quizaSeVe?(x: number, y: number, z: number): boolean;
  /** Ella está escuchando a pocos metros: le quedan `resta` segundos de paciencia. Lo que haga aquí mientras tanto (M39). */
  rondar?(entidad: Entidad, ctx: ContextoJuego, resta: number, dt: number): void;
  /** Ya me descubrió y se va a lanzar (es el aviso de siempre): si tapa la única salida, se echa atrás y deja un paso (M40). */
  ceder?(entidad: Entidad, ctx: ContextoJuego, dt: number): void;
  /** Segundos de más entre que me descubre y se me echa encima: lo que tardo en salir de aquí (M39). */
  readonly demora?: number;
  /** Dejo todo como estaba (morir, cargar, cambiar de piso, volver al menú). Se puede llamar dos veces. */
  soltar(): void;
}
