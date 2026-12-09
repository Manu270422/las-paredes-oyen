// Aquí defino la forma de los datos de un nivel. Los niveles son DATOS,
// no código: así puedo diseñar pisos nuevos (o hacer un editor) sin tocar
// la lógica del juego. Todas las posiciones están en unidades de celda.

/** 'exterior': la calle (C4). Casi no hay eco: solo el rebote corto de las fachadas. */
export type TipoReverb = 'pasillo' | 'sala' | 'habitacion' | 'bano' | 'escalera' | 'ducto' | 'acolchado' | 'exterior';
/**
 * 'acolchado': colchones clavados a las paredes (el Piso 2). No es solo cómo se ve: un cuarto acolchado AÍSLA el
 * sonido en los dos sentidos (ver Nivel.consultaAislamiento): lo de adentro no sale y lo de afuera no entra.
 */
export type AcabadoPared = 'pintura' | 'papel' | 'azulejo' | 'concreto' | 'acolchado';
export type AcabadoPiso = 'granito' | 'parque' | 'azulejo' | 'concreto';

export interface DefHabitacion {
  id: string;
  nombre: string;
  /** Rectángulo inclusivo en celdas. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  reverb: TipoReverb;
  pared: AcabadoPared;
  piso: AcabadoPiso;
  /** A qué apartamento pertenece (para medir y para la memoria del director). */
  apartamento?: string;
  /**
   * Cuarto de PASO (un pasillo): nadie se refugia ahí. No cuenta como "acampar" para el director ni
   * como cuarto favorito del jugador para la criatura.
   */
  paso?: boolean;
}

export type Direccion = 'n' | 's' | 'e' | 'o';

export interface DefPuerta {
  id: string;
  x: number;
  y: number;
  /** Hacia dónde gira al abrirse. */
  abreHacia?: Direccion;
  abierta?: boolean;
  /** Si tiene llave, el id del objeto que la abre. */
  llave?: string;
}

/** 'farol': el de la calle (C4), de sodio, en lo alto de su poste; la lámpara es su cabeza (ver `rot`). */
export type TipoLampara = 'bombillo' | 'tubo' | 'emergencia' | 'farol';
export type EstadoLampara = 'encendida' | 'apagada' | 'parpadeante' | 'rota';

export interface DefLampara {
  id: string;
  x: number;
  y: number;
  /** Altura en metros (por defecto, colgando del techo). */
  altura?: number;
  tipo: TipoLampara;
  circuito: string;
  estado: EstadoLampara;
  color?: number;
  intensidad?: number;
  /** Hacia dónde mira, en grados (0 = norte). Solo el farol: su brazo sale del poste hacia allá. */
  rot?: number;
}

export type TipoMueble =
  | 'sofa'
  | 'sillon'
  | 'mesa'
  | 'silla'
  | 'cama'
  | 'armario'
  | 'caja'
  | 'nevera'
  | 'escritorio'
  | 'estante'
  | 'tina'
  | 'tuberia'
  | 'bolsa'
  | 'baranda'
  | 'televisor'
  | 'mesita'
  | 'figura'
  | 'cuadro';

export interface DefMueble {
  tipo: TipoMueble;
  x: number;
  y: number;
  /** Rotación en grados alrededor del eje vertical. */
  rot?: number;
  /** Cubierto con sábana (la mitad de los muebles del edificio lo están). */
  cubierto?: boolean;
  /** Id para que el director pueda moverlo ("esa silla no estaba así"). */
  id?: string;
  movible?: boolean;
}

/** 'salida': la puerta principal del edificio, con tres cerraduras (interaccion/objetos/PuertaPrincipal.ts). */
export type TipoInteractuable = 'documento' | 'recogible' | 'examinable' | 'medicion' | 'tablero' | 'radio' | 'salida' | 'citofono';

export interface DefInteractuable {
  tipo: TipoInteractuable;
  id: string;
  x: number;
  y: number;
  /** Altura en metros sobre el piso. */
  altura?: number;
  rot?: number;
  /** Documento que abre (tipo documento). */
  documento?: string;
  /** La bandera que marca al activarse (tipo tablero) o al abrirse del todo (tipo salida). */
  bandera?: string;
  /** Id del objeto que entrega (tipo recogible): una clave de `objetos` del paquete del piso. */
  objeto?: string;
  /**
   * Desde qué bandera existe (tipo recogible): antes no se ve ni se toma. Se aplica al armar el piso o al
   * cargar una partida (Nivel.restablecer).
   */
  aparece?: string;
  /** Apartamento que se mide (tipo medicion). */
  apartamento?: string;
  /** Lo que dice el indicador al mirarlo (tipo medicion; sin él, "Medir la sala del <apartamento>"). */
  accion?: string;
  /** Qué se examina (tipo examinable): una clave de `examinables` del paquete del piso. */
  examinable?: string;
  /** Los botones del citófono (tipo citofono), de arriba abajo: cada uno hace sonar su timbre en otro punto del piso. */
  timbres?: DefTimbre[];
}

/** Un timbre del citófono: lo que dice su botón y dónde suena (en celdas). */
export interface DefTimbre {
  id: string;
  /** Lo escrito junto al botón ("101"). */
  rotulo: string;
  /** Lo que dice el indicador al mirarlo ("Timbrar al 101"). */
  texto: string;
  /** El subtítulo del sonido cuando suena ("el timbre del 101"). */
  suena: string;
  x: number;
  y: number;
  /** Altura del timbre en metros (por defecto, 1.6). */
  altura?: number;
}

export interface PuntoAparicion {
  x: number;
  y: number;
  /** Ángulo de la mirada en grados (0 = mirando hacia -Z / norte). */
  angulo: number;
  /**
   * Lo que hace falta para reaparecer aquí, como un requisito de objetivo ('objeto:llave_402'). Si al cargar no se
   * cumple, uso el punto `sino`: así ningún punto de control deja a nadie encerrado detrás de una puerta con llave.
   */
  requiere?: string;
  /** El punto de control donde reaparezco si no se cumple `requiere`. */
  sino?: string;
}

/** Un carro parqueado en la calle (C4), en celdas; `rot` en grados (0: de oriente a occidente). */
export interface DefCarro {
  x: number;
  y: number;
  rot: number;
  color: number;
}

/**
 * Lo de afuera del edificio (C4: la calle, mundo/Exterior.ts). La calle está al SUR: la fachada es el borde de
 * abajo del edificio (`edificio.y1`), y las celdas de afuera de la rejilla (',') son lo que se camina de ella.
 */
export interface DefExterior {
  /** La bandera con la que lo de afuera empieza a dibujarse (la de la puerta que da a la calle). Antes, ni se dibuja. */
  visibleCon: string;
  /** El edificio visto desde afuera: su planta en celdas (de borde a borde) y cuántos pisos tiene. */
  edificio: { x0: number; y0: number; x1: number; y1: number; pisos: number };
  /** El hueco de la entrada en la fachada, en celdas (de borde a borde): da al portal ('S'). */
  entrada: { x0: number; x1: number };
  /** La calle en metros, desde la fachada hacia afuera: el andén de este lado, la calzada y el andén de enfrente. */
  calle: { anden: number; calzada: number; andenOpuesto: number };
  carros?: DefCarro[];
}

export interface DefMapa {
  nombre: string;
  /**
   * Filas del mapa: '#' muro, '.' piso, 'P' puerta, 'E' hueco de escalera. Un hueco es un rectángulo con
   * UNA sola boca (el lado que da a celdas transitables); los otros tres lados son muro. Ahí construyo
   * los tramos que bajan y suben (ver ConstructorEscalera). 'A' es la cabina de un ascensor: una celda con tres
   * lados de muro y el cuarto, donde van sus puertas, abierto a una celda de piso (ver mundo/Ascensor.ts).
   * 'S' es el portal: la entrada del edificio detrás de la puerta principal (se
   * pisa; para la vista y el sonido es una puerta que la puerta principal cierra). ',' es afuera, la calle: solo
   * el jugador la pisa, y no lleva piso ni techo de la rejilla (los dibuja el exterior).
   */
  rejilla: readonly string[];
  habitaciones: readonly DefHabitacion[];
  puertas: readonly DefPuerta[];
  lamparas: readonly DefLampara[];
  muebles: readonly DefMueble[];
  interactuables: readonly DefInteractuable[];
  puntosControl: Readonly<Record<string, PuntoAparicion>>;
  /** Dónde espera la criatura al empezar (dentro de las paredes). */
  guaridaEntidad: { x: number; y: number };
  /** De dónde sopla el viento (el hueco de una escalera): un sonido en bucle en ese punto, en celdas. */
  viento?: { x: number; y: number };
  /** Lo de afuera (la calle), si el piso da a ella. */
  exterior?: DefExterior;
}
