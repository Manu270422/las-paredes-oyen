// Aquí defino la forma de los datos de un nivel. Los niveles son DATOS,
// no código: así puedo diseñar pisos nuevos (o hacer un editor) sin tocar
// la lógica del juego. Todas las posiciones están en unidades de celda.
import type { IdSonido } from '../../audio/TiposAudio';
import type { IdMaterial } from '../../render/Materiales';
import type { TextosAvisos } from '../../render/texturas/PintorExterior';
import type { DefEstrellas } from '../EstrellasTecho';
import type { IdModelo } from '../modelos/CatalogoModelos';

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
  /**
   * Acabados de apartamento viejo y abandonado (M17; el 401 es la referencia): texturas reales derivadas de
   * originales CC0 (papel de colgadura sobre revoque y ladrillo, baldosa de granito, azulejo roto, techo
   * descascarado; ver render/texturas/TexturasFoto.ts) y el desgaste de los bordes, los rincones y bajo los muebles
   * (ver mundo/Desgaste.ts). El acabado acústico (pasos, reverberación) sigue siendo el de `pared` y `piso`.
   */
  antiguo?: boolean;
  /**
   * En un cuarto `antiguo`. 'frio': papel, pintura y parqué apagados (M19). 'humo': el papel amarillo de un fumador (M24).
   * 'menta': el papel de un cuarto de niño, desteñido, sobre baldosa (M25). 'rosa': la casa de una modista (M26).
   * 'salvia': el verde de una casa que se dejó de un día para otro (M27).
   */
  tono?: 'frio' | 'humo' | 'menta' | 'rosa' | 'salvia' | 'ocre';
  /** Cuánto se distingue sin lámparas (M18): multiplica la luz ambiente mientras estoy ahí. 1 por defecto. */
  claridad?: number;
  /**
   * Cuánto se oyen mis pasos respecto de lo normal del piso (M18; 1 por defecto). Solo cambia lo que ELLA oye, no cómo
   * suena: para que cambiar el material de un cuarto no cambie la dificultad.
   */
  ruidoPasos?: number;
}

/** Hacia dónde mira la superficie de una marca o de un detalle: un muro (por su normal), el techo o el piso. */
export type CaraSuperficie = '+x' | '-x' | '+z' | '-z' | 'techo' | 'piso';

/**
 * Una marca del tiempo sobre una superficie (M17): solo oscurece lo que ya está (se multiplica), nunca brilla.
 * `x`, `y` en celdas sobre la superficie (en un muro, la línea del muro: un número entero de celdas en su eje);
 * `altura` del centro en metros (muros); `ancho` y `alto` en metros; `giro` en grados.
 */
export interface DefMarca {
  /** `descascarado`: en un muro, papel arrancado (revoque y ladrillo); en el techo, pintura caída (yeso gris). */
  tipo: 'gotera' | 'grieta' | 'hollin' | 'chorreo' | 'moho' | 'humedad' | 'descascarado';
  cara: CaraSuperficie;
  x: number;
  y: number;
  altura?: number;
  ancho: number;
  alto: number;
  giro?: number;
}

/**
 * Lo eléctrico a la vista (M17): interruptores, tomas, y la canaleta o el cable que los une, como en un edificio
 * viejo donde la instalación se hizo por fuera. Puntos en celdas (`x`, `y`) y metros (`altura`); `cara` es el muro o
 * la superficie donde va pegado (la canaleta se separa sola de muros y techo).
 */
export type DefElectrico =
  /** `dice`: lo que se piensa al probar ese interruptor (M19). `prende`: la lámpara que sí le hace caso (M28). */
  | { tipo: 'interruptor' | 'toma'; x: number; y: number; altura: number; cara: CaraSuperficie; dice?: string; prende?: string }
  | { tipo: 'canaleta' | 'cable'; cara: CaraSuperficie; puntos: ReadonlyArray<readonly [number, number, number]> };

/** Una tubería por fuera del muro (M18): tramos rectos por `puntos` ([x, y] en celdas y la altura en metros). */
export interface DefTuberia {
  puntos: ReadonlyArray<readonly [number, number, number]>;
  /** Radio en metros (por defecto, 1.4 cm). */
  radio?: number;
  /** Cromada (la ducha, el toallero) en lugar de galvanizada. */
  cromado?: boolean;
  /** Lo que tiene en la punta. */
  remate?: 'regadera' | 'grifo';
}

/** Lo que dejó quien vivía ahí (M18): colgado en un muro (`altura`: el centro, en metros) o plano sobre el piso o un mueble. */
export interface DefAdorno {
  tipo:
    | 'sagradoCorazon'
    | 'fotoFamilia'
    | 'fotoPareja'
    | 'fotoNino'
    | 'bordado'
    | 'almanaque'
    | 'crucifijo'
    | 'repisa'
    | 'toalla'
    | 'carpeta'
    | 'tapete'
    | 'periodico'
    | 'papeles'
    | 'pantuflas'
    // El 402 (M19).
    | 'marcoVacio'
    | 'dibujoFamilia'
    | 'dibujoCasa'
    | 'cobija'
    | 'carrito'
    | 'botellas'
    | 'pasador'
    // El que grababa las paredes (M24).
    | 'vaso'
    | 'cubetas'
    | 'planoPiso'
    | 'casetes'
    | 'aviso'
    // Un cuarto de niño, y un piso clausurado (M25).
    | 'cenefa'
    | 'dibujoOreja'
    | 'dibujoBocas'
    | 'dibujoCama'
    | 'laminaOido'
    | 'plana'
    | 'regla'
    | 'repisita'
    | 'umbral'
    | 'avisoClausura'
    | 'cintaClausura';
  cara: CaraSuperficie;
  x: number;
  y: number;
  altura?: number;
  giro?: number;
  /** Los que van a lo largo de un muro (`cenefa`, `regla`, `cintaClausura`): cuánto miden (m). */
  largo?: number;
  /** Se puede voltear contra la pared (M19; solo `fotoFamilia`, que es de la medida del respaldo). */
  volteable?: boolean;
}

/** Una gotera que cae siempre en el mismo sitio (celdas), y la altura (m) y el tono de donde cae. Solo suena (audio/Goteras.ts). */
export interface DefGotera {
  x: number;
  y: number;
  altura?: number;
  tono?: number;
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
  /** Tiene una mirilla a esa altura (m), del lado hacia el que abre (mundo/Mirilla.ts, M25). */
  mirilla?: number;
}

/**
 * 'farol': el de la calle (C4), de sodio, en lo alto de su poste; la lámpara es su cabeza (ver `rot`). 'veladora': una vela en
 * su vaso rojo, sobre un mueble (`altura`: la de la llama; M26). Se dobla cuando ella anda cerca, pero no se funde.
 */
export type TipoLampara = 'bombillo' | 'tubo' | 'emergencia' | 'farol' | 'veladora';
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
  // Los aparatos del baño (M18), en mundo/Sanitarios.ts.
  | 'inodoro'
  | 'lavamanos'
  | 'espejo'
  | 'tuberia'
  // La casa de una modista (M26).
  | 'maquinaCoser'
  | 'maniqui'
  | 'relojPared'
  | 'vitrina'
  | 'puestos'
  | 'altar'
  | 'camaDiurna'
  | 'vestido'
  | 'maleta'
  | 'bolsa'
  | 'baranda'
  | 'televisor'
  | 'mesita'
  | 'figura'
  | 'cuadro'
  // Los del 401 amueblado (M16): sus piezas provisionales miden lo mismo que su modelo (no se deforma al encajar).
  | 'camaGotica'
  | 'mesaComedor'
  | 'reloj'
  | 'sillaRuedas'
  | 'grabadora'
  | 'ratonera'
  // Los de metal (M24), con las medidas de su modelo.
  | 'escritorioMetal'
  | 'estanteMetal'
  | 'butaco'
  | 'estufa'
  // Un cuarto de niño (M25).
  | 'camaHierro'
  | 'colchon'
  | 'juguetes'
  | 'balon'
  | 'cajaMusica'
  // La administración, el cuarto sordo y una casa que se dejó de afán (M27), con las medidas de su modelo.
  | 'despacho'
  | 'archivador'
  | 'legajos'
  | 'tableroLlaves'
  | 'ropero'
  | 'jaula'
  | 'herramientas'
  | 'arrume'
  | 'pipeta'
  // La planta baja (M28): la portería, el vestíbulo y los contadores, con las medidas de su modelo.
  | 'casilleros'
  | 'consola'
  | 'directorio'
  | 'mostrador'
  | 'cosasPorteria'
  | 'paredPorteria'
  | 'llavero'
  | 'taquilla'
  | 'medidores'
  | 'valvula'
  | 'aseo'
  | 'retrato'
  | 'carretilla'
  | 'matera'
  | 'tapeteEntrada'
  | 'yesoCaido'
  | 'balde'
  | 'perchero'
  | 'aceite'
  // Un teléfono de disco (M23, mundo/Telefono.ts). Va encima de otro mueble.
  | 'telefono';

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
  /**
   * Modelo realista (GLB) que reemplaza a la vista las piezas provisionales cuando carga (ver mundo/modelos/). Si no
   * carga, quedan las piezas. Un mueble cubierto no lo usa: la sábana lo taparía.
   */
  modelo?: IdModelo;
  /**
   * Un televisor que se enciende solo (mundo/Televisor.ts). Solo tiene sentido con tipo 'televisor'. 'luego': empieza
   * apagado y así se queda hasta que un acontecimiento lo prenda (M26).
   */
  encendido?: boolean | 'luego';
  /** Metros sobre el piso, para lo que va encima de otro mueble (la grabadora sobre la mesa). Por defecto, 0. */
  altura?: number;
  /** Otros sitios donde una figura cubierta puede amanecer cuando no la miran (M20, mundo/FiguraInquieta.ts). */
  sitios?: readonly { x: number; y: number; rot: number }[];
  /** Una tina cuya llave gotea (mundo/LlaveGoteando.ts). */
  gotea?: boolean;
  /** Lo que se puede hacer con un teléfono (tipo 'telefono', que necesita `id`). */
  telefono?: DefTelefono;
  /**
   * Sus cajones o sus hojas se abren (mundo/PartesDeMueble.ts; `modelo` dice cuáles tiene). Aquí van solo las que dicen algo o
   * tienen llave, por el nombre de su nodo; con `{}` se abren todas y ninguna dice nada.
   */
  partes?: Readonly<Record<string, DefParteMueble>>;
  /** Me puedo meter (mundo/Escondite.ts). Solo se arma donde existe lo nuevo (config/Novedades.ts). */
  escondite?: DefEscondite;
}

/** Un cajón o la hoja de un ropero. */
export interface DefParteMueble {
  /** Lo que pienso la primera vez que veo lo que hay. */
  dice?: string;
  /** Tiene llave: no abre, y esto es lo que pienso al intentarlo. */
  cerrada?: string;
  /** Una palanca de la luz: la primera vez, estas lámparas muertas alumbran un segundo; y la palanca se cae sola. */
  despierta?: readonly string[];
  /** Hay que abrir antes esta otra pieza del mismo mueble (la tapa que la cubre). */
  detrasDe?: string;
}

/** El truco para que un teléfono suene solo: el número, dónde está escrito y lo que dice el indicador. */
export interface DefTelefono {
  numero: string;
  papel: string;
  marcar: string;
}

/** Lo que se recoge y se lanza (M39, mundo/sueltos/). Una botella se rompe; una lata, no. */
export type TipoSuelto = 'botella' | 'lata';

export interface DefSuelto {
  tipo: TipoSuelto;
  x: number;
  y: number;
  /** Encima de un mueble: a qué altura (m). Por defecto, en el piso. */
  altura?: number;
}

/** Dónde me meto (M39, mundo/escondites/): debajo de una mesa cubierta, debajo de una cama, dentro de un ropero. */
export type FormaEscondite = 'mesa' | 'cama' | 'ropero';

/** Un escondite. */
export interface DefEscondite {
  id: string;
  /** Por defecto, una mesa cubierta. El ropero necesita que el mueble tenga `id` y `partes`: se entra con una hoja abierta. */
  forma?: FormaEscondite;
  /** Cuánto de mi ruido sale (1 = todo). */
  tapado: number;
  /** Banderas que lo cierran hasta que el piso se vuelva a armar (una escena obligatoria empieza ahí). */
  cierra?: readonly string[];
  /** Tampoco entre estas dos banderas: hay una escena del guion por delante. */
  noEntre?: readonly [desde: string, hasta: string];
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
  entrada: { x0: number; x1: number; /** Con qué está pintada por dentro (si el cuarto tiene su propio tono). */ pared?: IdMaterial };
  /** La calle en metros, desde la fachada hacia afuera: el andén de este lado, la calzada y el andén de enfrente. */
  calle: { anden: number; calzada: number; andenOpuesto: number; /** La cebra, de borde a borde, en celdas. */ cebra?: { x0: number; x1: number } };
  carros?: DefCarro[];
  /** Lo que dicen los letreros (M32). Sin esto, no hay ninguno. */
  avisos?: TextosAvisos & {
    /** Dónde está lo que alguien pintó en el muro de enfrente, y dónde los afiches (x del centro, en celdas). */
    xGrafiti: number;
    xAfiches: readonly number[];
  };
  /** Los postes de la luz, sobre el andén de enfrente, de occidente a oriente (x en celdas): entre uno y otro cuelgan los cables. */
  tendido?: readonly { x: number; transformador?: boolean }[];
  /** Lo que hay por ahí (M32), en celdas; `rot` en grados. Lo que estorba, choca. */
  cosas?: readonly DefCosaCalle[];
}

/**
 * Una cosa de la calle: un árbol seco en su alcorque, bolsas de basura, un hidrante, un armario de teléfonos, un contenedor de
 * escombros, conos de obra, una excavadora parqueada.
 */
export interface DefCosaCalle {
  tipo: 'almendro' | 'bolsas' | 'hidrante' | 'armario' | 'contenedor' | 'conos' | 'excavadora';
  x: number;
  y: number;
  rot?: number;
}

/**
 * Una parte del piso a la que la historia todavía no deja entrar (B3, D-008). Mientras siga cerrada, ella tampoco: no aparece
 * adentro, no entra y no abre su puerta. Desde las paredes sí se la puede oír.
 */
export interface DefZonaCerrada {
  /** Sus cuartos (ids). */
  cuartos: readonly string[];
  /** La puerta con llave que la cierra: abierta con su llave, deja de estarlo. Sin puerta, está tapiada para siempre. */
  puerta?: string;
  /** Las escenas del guion que sí pueden ponerla adentro. Solo eso: ni le dan paso ni le abren la puerta. */
  salvo?: readonly string[];
}

/** El pañete se cayó y se ve el ladrillo: el centro (m) y lo que mide. */
export interface DefMuroRoto {
  altura: number;
  ancho: number;
  alto: number;
}

/** Los colchones de los cuartos acolchados y antiguos (M27, mundo/Colchones.ts). */
export interface DefColchones {
  /** Dónde falta uno y se ve el muro: el centro (celdas, sobre la línea del muro) y cuánto (m). */
  huecos: readonly { cara: CaraSuperficie; x: number; y: number; ancho: number; roto?: DefMuroRoto }[];
  /** Los techos forrados de espuma, y lo que quedó libre (rectángulos en celdas: x0, y0, x1, y1). */
  techos: readonly { cuarto: string; libres: readonly (readonly [number, number, number, number])[] }[];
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
  /** Lo que se recoge y se lanza (M39). Solo existe donde existe lo nuevo (config/Novedades.ts). */
  sueltos?: readonly DefSuelto[];
  puntosControl: Readonly<Record<string, PuntoAparicion>>;
  /** Lo que la historia todavía tiene cerrado (B3). Lo comprueba pruebas/recorridos/zonasCerradas.spec.ts en cada piso. */
  zonasCerradas?: readonly DefZonaCerrada[];
  /** Dónde espera la criatura al empezar (dentro de las paredes). */
  guaridaEntidad: { x: number; y: number };
  /** De dónde sopla el viento (el hueco de una escalera): un sonido en bucle en ese punto, en celdas. */
  viento?: { x: number; y: number };
  /** Lo de afuera (la calle), si el piso da a ella. */
  exterior?: DefExterior;
  /** Marcas del tiempo (goteras, grietas, humedad...) en los cuartos `antiguo` (M17). */
  marcas?: readonly DefMarca[];
  /** Interruptores, tomas y canaletas a la vista (M17). */
  electricos?: readonly DefElectrico[];
  /** Tuberías por fuera del muro (M18). */
  goteras?: DefGotera[];
  tuberias?: readonly DefTuberia[];
  /** Lo que dejó quien vivía ahí: cuadros, fotos, el almanaque, un tapete (M18). */
  adornos?: readonly DefAdorno[];
  /** Estrellas fosforescentes en un techo (M25, mundo/EstrellasTecho.ts). */
  estrellas?: DefEstrellas;
  colchones?: DefColchones;
  /** El televisor de los vecinos, detrás de un muro (M19): dónde se oye y en qué apartamento hay que estar. */
  rumor?: { x: number; y: number; apartamento: string; termina: string };
  /** Un enigma de oído debajo de ese televisor (M20, mundo/EscuchaMuro.ts). Complementario: nada depende de él. */
  escucha?: DefEscucha;
  /** Lo que el edificio recuerda (M24, mundo/recuerdos/). Nada depende de ello. */
  recuerdos?: DefRecuerdos;
  /**
   * Escenas del guion que nadie pisa (M25): desde la primera bandera hasta la segunda no llama nadie, no empieza una cinta
   * ni ocurre un acontecimiento. Es la misma lista para todos (Nivel.enEscena).
   */
  escenas?: readonly (readonly [desde: string, hasta: string])[];
}

/** Los acontecimientos de un piso: dónde ocurren y lo que piensa el jugador. Cada uno es opcional. */
export interface DefRecuerdos {
  /** Con esta bandera se acaban todos. */
  termina: string;
  /** Una foto volteable (`cual`: su id) que cambia. `dice`: lo que piensa al detenerse frente a cada una de las cuatro. */
  foto?: { cual: string; giro?: number; dice: readonly [string, string, string, string] };
  /** Las pantuflas que caminan, sitio por sitio. `giro` 0: la punta al norte. `pide`: la bandera sin la que no llegan ahí. */
  zapatos?: { suena: string; sitios: readonly { x: number; y: number; altura?: number; giro: number; pide?: string; dice?: string }[] };
  /** Un espejo que se empaña: su vidrio (el centro) y lo que se lee. */
  espejo?: { cara: CaraSuperficie; x: number; y: number; altura: number; dice: { ajeno: string; mano: string } };
  /** Un interruptor muerto cuyo ritmo repite una lámpara. */
  luz?: { interruptor: string; lampara: string; cuarto: string; dice: readonly [string, string] };
  /** Algo que se cae en un cuarto vacío desde la bandera `desde`; marca `bandera` (con ella aparece lo que cayó). */
  caida?: { desde: string; bandera: string; cuarto: string; x: number; y: number; suena: string };
  /** La cinta que se pone en una grabadora que está sobre la mesa. */
  cinta?: DefCinta;
  /** Lo que pasa detrás de las puertas con mirilla (`DefPuerta.mirilla`) cuando están cerradas. */
  mirilla?: DefDetras;
  /** Una canica en un cuarto con el piso vencido. */
  canica?: DefCanica;
  /** Una caja de música a la que le falta un diente. */
  cajita?: DefCajita;
  /** Un reloj de pared parado a punto de dar una hora que alguien dejó anotada (M26). */
  hora?: DefHora;
  /** Alguien que golpea detrás de un muro, a su manera, hasta que le contesten (M27). */
  voz?: DefVozMuro;
  /** El tubo por el que se oyen, desde sus pisos, los que alguien contestó. */
  tubo?: DefTubo;
  /** Y cómo bajan cuando se abre la salida (pide `tubo`). */
  bajan?: DefBajan;
  /** Lo que a veces contesta cuando se golpea un muro cualquiera. */
  contesta?: { suena: string };
  /** Un registro de visitas con salidas sin firmar (M28). */
  turno?: DefTurno;
}

/** Alguien que entró y no firmó la salida: su bandera, lo que dice el indicador, cómo se lee que sale y cómo camina. */
export interface DefVisita {
  bandera: string;
  firmar: string;
  suena: string;
  sonido: IdSonido;
  tono: number;
  volumen: number;
  /** Segundos entre paso y paso. */
  cada: number;
  /** Lo que suena de lo que lleva, un paso sí y otro no. */
  lleva?: { sonido: IdSonido; tono: number; volumen: number };
}

/** Lo de mundo/recuerdos/UltimoTurno.ts. Posiciones en celdas; `altura` en metros; giros en grados. */
export interface DefTurno {
  /** La bandera sin la que todavía no sé qué se firma (haber leído el registro). */
  desde: string;
  /** El renglón: `rot` es hacia dónde quedan los pies de la página (0: +z). Y los documentos que dejaron al entrar. */
  x: number;
  y: number;
  altura: number;
  rot: number;
  documentos: { x: number; y: number };
  salen: readonly DefVisita[];
  /** Por dónde salen: de al lado del registro hasta la puerta. */
  camino: readonly (readonly [x: number, y: number])[];
  /** El portero: su silla (id) y cuánto se corre, y su lámpara (id; cómo queda lo dice `luzPorBandera`). */
  silla: string;
  corrida: { dx: number; dy: number; giro: number };
  lampara: string;
  entrega: { bandera: string; firmar: string; lee: { silla: string; llaves: string }; dice: readonly [string, string] };
  lee: { firma: string; suelta: string; sale: string };
  dice: { falta: string; primera: string; ahora: string };
}

/** Cómo golpea alguien: con qué, a qué tono y cuándo cae cada golpe (s) con cuánta fuerza (0..1). En orden. */
export interface DefManera {
  sonido: IdSonido;
  tono: number;
  volumen: number;
  golpes: readonly (readonly [cuando: number, fuerza: number])[];
}

/** Lo de mundo/recuerdos/VozDelMuro.ts. */
export interface DefVozMuro {
  /** Queda al contestarle. Un nombre que no se repita en toda la historia: otros pisos preguntan por él. */
  bandera: string;
  manera: DefManera;
  /** La bandera sin la que todavía no golpea, y el cuarto desde donde se le oye. */
  desde?: string;
  cuarto: string;
  /** El punto del muro (celdas y metros), y el color de la lasca que salta. */
  cara: CaraSuperficie;
  x: number;
  y: number;
  altura: number;
  lasca: number;
  lee: { suena: string; contesta: string };
  dice: { oye?: string; contesta: string };
}

/** Una de las que se oyen por el tubo: cuántos pisos más arriba está y cómo sale escrita, por el tubo y bajando. */
export interface DefVozTubo {
  bandera: string;
  manera: DefManera;
  pisos: number;
  tubo: string;
  baja: string;
}

/** Lo de mundo/recuerdos/ElTubo.ts. `desde`: la voz de este piso, contestada. `voces`: de arriba hacia abajo. */
export interface DefTubo {
  desde: string;
  bandera: string;
  cara: CaraSuperficie;
  x: number;
  y: number;
  altura: number;
  voces: readonly DefVozTubo[];
  lee: { todas: string; una: string };
  dice: { espera: string; fin: string };
}

/** Lo de mundo/recuerdos/VanBajando.ts: dónde está la escalera (celdas) y las banderas de lo que se va abriendo, en orden. */
export interface DefBajan {
  bandera: string;
  x: number;
  y: number;
  pasos: readonly string[];
  dice: string;
}

/** Lo de mundo/recuerdos/HoraPendiente.ts: darle cuerda, esperar, y lo que pasa (y lo que se debe) cuando da la hora. */
export interface DefHora {
  /** Los muebles (por `id`): el reloj de pared y el televisor de la misma casa (`encendido: 'luego'`). */
  reloj: string;
  tele: string;
  /** Dónde se quedó sin cuerda y la hora que falta, en minutos sobre la esfera, y cuántas campanadas son. */
  parado: number;
  hora: number;
  campanadas: number;
  /** El punto del muro de donde sale la campanada de más, y quien habla (celdas; altura en metros). */
  muro: { x: number; y: number; altura: number };
  /** Lo que dicen los indicadores: parado, y andando o ya en la hora. */
  cuerda: string;
  mirar: string;
  voz: string;
  lee: { anda: string; hora: string; demas: string; asoma: string; tele: string };
  dice: { anda: string; hora: string; historia: string; tele: string };
}

export interface DefCanica {
  /** El cuarto, y dónde está antes de rodar por primera vez (celdas): que no se vea. */
  cuarto: string;
  x: number;
  y: number;
  /** Desde esta bandera puede rodar sola. */
  desde: string;
  /** El punto del muro donde termina siempre. */
  fondo: { cara: CaraSuperficie; x: number; y: number };
  /** Lo que hay en el piso, contra lo que choca: [x0, y0, x1, y1] en celdas. */
  estorban?: readonly (readonly [number, number, number, number])[];
  empujar: string;
  /** Cómo se lee que rueda sola, y que cae por dentro del muro. */
  suena: string;
  cae: string;
  /** Lo que piensa: después de empujarla, y cuando se la devuelven. */
  dice: { siempre: string; devuelta: string };
}

export interface DefCajita {
  /** El id del mueble. */
  mueble: string;
  dar: string;
  parar: string;
  /** Cómo se lee: que suena, que se detiene sola, que alguien tararea la nota y que sonó sin nadie. */
  lee: { suena: string; sola: string; tararea: string; nadie: string };
  /** Lo que piensa la primera vez que alguien pone la nota y cuando las pone todas; y por qué no la toco todavía. */
  dice: { nota: string; sabe: string; historia: string };
}

export interface DefDetras {
  /** Tocan una vez, desde la bandera `desde`. */
  visita: {
    desde: string;
    /** Cómo se lee que tocan, y a qué altura de la puerta (m). */
    golpes: string;
    altura: number;
    /** Lo que dice alguien del otro lado; y, si miré igual, lo que dice al rato desde el muro. */
    voz?: string;
    despues?: string;
  };
  /** Lo que hay en el piso del pasillo la vez que tocaron, a `lejos` metros y vuelto hacia la puerta. Al abrir, no está. */
  frente: { tipo: DefAdorno['tipo']; lejos: number; giro?: number };
  /** Las lámparas de afuera que una vez, por la mirilla, se ven encendidas como cuando había luz (ids). */
  luces?: readonly string[];
}

export interface DefCinta {
  /** El id del mueble (la grabadora) y el del objeto que hay que llevar. */
  mueble: string;
  objeto: string;
  poner: string;
  parar: string;
  /** Lo que se oye, en orden. `muro`: no sale de la grabadora, sino de la pared. */
  pasos: readonly { tras: number; texto?: string; dura?: number; golpes?: 'cinta' | 'muro'; muro?: boolean }[];
  /**
   * Lo que se lee: cuando empieza a correr, al detenerse sola y al acabarse; y por qué no la pongo todavía (el teléfono, o
   * la historia, van primero).
   */
  dice: { corre: string; sola: string; fin: string; telefono: string; historia: string };
}

/** Dónde se pega la grabadora, dónde se contesta, lo que aparece y lo que se dice. */
export interface DefEscucha {
  id: string;
  apartamento: string;
  /** La bandera con la que se acaba (medir el apartamento), resuelto o no. */
  termina: string;
  oir: { cara: CaraSuperficie; x: number; y: number; altura: number; texto: string };
  responder: { cara: CaraSuperficie; x: number; y: number; altura: number; texto: string };
  papel: { cara: CaraSuperficie; x: number; y: number; texto: string; linea: string };
  dice: { llamada: string; alPegar: string; alOir: string; nada: string; baja: string; papel: string };
}
