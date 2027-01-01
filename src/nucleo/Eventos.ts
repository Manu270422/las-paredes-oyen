// Aquí declaro TODOS los eventos que viajan por el bus y qué datos llevan.
// Si un sistema publica algo que no está aquí, TypeScript me avisa.
import type { AcabadoPiso, TipoSuelto } from '../mundo/datos/TiposMapa';
import type { FaseDirector, RasgoJugador } from '../director/TiposDirector';
import type { IdDificultad } from '../config/Dificultad';

/** 'cine': grande y centrada (por defecto). 'discreta': pequeña, abajo y breve. */
/** 'capitulo': la que sale sobre el negro de un viaje (el resumen de un piso completado). */
/** 'nota': una línea suelta, sin panel, sobre lo que examino (se queda según lo larga que sea). */
export type EstiloTarjeta = 'cine' | 'discreta' | 'capitulo' | 'nota';

export type OrigenRuido = 'jugador' | 'puerta' | 'grabadora' | 'entorno' | 'radio';

/**
 * QUÉ produjo un ruido. La criatura no lo "entiende" (solo oye volumen),
 * pero yo sí lo necesito: para explicar una muerte con justicia, para
 * decir por qué falló una medición y para medir cómo juega cada persona.
 */
export type CausaRuido =
  | 'paso'
  | 'carrera'
  | 'respiracion'
  | 'jadeo'
  | 'linterna-clic'
  | 'linterna-zumbido'
  | 'puerta'
  | 'senuelo'
  | 'radio'
  | 'tablero'
  /** El citófono de la portería: el botón donde estoy (del jugador) o el timbre que suena lejos (del entorno). */
  | 'citofono'
  /** Un teléfono: su timbre (del entorno) o lo que hago con él (marcar, que se me caiga el auricular). */
  | 'telefono'
  /** Un televisor a todo volumen (no el murmullo de uno encendido): la ocupa, como un timbre. */
  | 'televisor'
  /** Una cerradura de la puerta principal (la salida): la abro yo, y la puerta la llama (ver EstadoParedes). */
  | 'cerradura'
  /** La mano del jugador contra un muro, una puerta o un tubo (interaccion/Golpear.ts). */
  | 'golpe'
  /** Un cajón o la hoja de un ropero (mundo/PartesDeMueble.ts). */
  | 'mueble'
  /** Una máquina del edificio: el motor y la campanilla del ascensor. */
  | 'maquina'
  | 'otro';

/** Por qué la criatura empezó a cazarme (lo que me mató, si me atrapa). */
export type MotivoCaza = CausaRuido | 'presencia' | 'desconocido';

/** Un ruido en el mundo. La criatura "escucha" estos eventos. */
export interface Ruido {
  x: number;
  z: number;
  /** 0..1: qué tan fuerte fue en su origen. */
  intensidad: number;
  origen: OrigenRuido;
  causa: CausaRuido;
  /** Si lo hice pegado a una pared (la regla central: el muro lo lleva). */
  pared?: boolean;
  /**
   * Lo que toqué con la mano: suena la cosa (una puerta, un cajón), no yo. Escuchándome a dos metros, ella ata cabos. Es el número
   * del gesto (interaccion/Gesto.ts): todo lo que suene por la misma pulsación lleva el mismo.
   */
  mano?: number;
}

export interface MapaEventos {
  ruido: Ruido;
  'paso-jugador': { x: number; z: number; superficie: AcabadoPiso; intensidad: number };
  /**
   * posicion: de dónde sale la voz (el citófono, una radio), si no está en mi cabeza ni en mis audífonos. alTerminar: se
   * terminó de decir (o de leer, si nadie la dijo); si la cortan, no avisa.
   */
  subtitulo: { texto: string; duracion?: number; tipo?: 'voz' | 'efecto'; posicion?: { x: number; y: number; z: number }; alTerminar?: () => void };
  /** Sonido importante para subtítulos de efectos (accesibilidad) con dirección. */
  'sonido-relevante': { descripcion: string; x: number; z: number };
  objetivo: { texto: string; nuevo: boolean };
  bandera: { nombre: string };
  /** Pistas de tutorial. El texto lleva marcas {accion} que la UI traduce a teclas/botones. */
  pista: { id: string; texto: string };
  'habitacion-cambiada': { anterior: string | null; actual: string };
  /** Un momento escrito del guion de un piso (el apagón...): la telemetría mide la reacción del jugador. */
  'momento-guion': { id: string };
  /** Un susto directo (la criatura frente a la cámara). */
  susto: { origen: 'muerte' | 'final' };
  interferencia: { intensidad: number; duracion: number };
  medicion: {
    estado: 'inicio' | 'progreso' | 'cancelada' | 'completa';
    progreso: number;
    apartamento: string;
    /** Por qué se arruinó (solo al cancelar). */
    motivo?: CausaRuido | 'movimiento';
  };
  'entidad-estado': { estado: string; fisica: boolean };
  'jugador-atrapado': { x: number; z: number; motivo: MotivoCaza; enPared: boolean };
  'fin-partida': { tiempo: number };
  /** Un piso quedó completado: lo que tardó en él y las veces que la criatura me atrapó ahí. */
  'piso-completado': { piso: string; tiempo: number; muertes: number };
  documento: { id: string };
  /** El jugador vio un rastro (sangre vieja, lápiz, rayas) de cerca y con luz, por primera vez en el piso. */
  'rastro-visto': { id: string };
  /** La dificultad cambió en plena partida: desde Ajustes, o aceptando la oferta de bajar tras morir seguido. */
  'dificultad-cambiada': { de: IdDificultad; a: IdDificultad; motivo: 'ajustes' | 'oferta' };
  /** Tarjeta de lugar: grande y de cine (lugar y hora), o discreta (al entrar a un apartamento). */
  tarjeta: { titulo: string; subtitulo: string; estilo?: EstiloTarjeta };
  /** El director lanzó un evento de terror (x/z si ocurrió en un punto concreto). */
  'evento-director': { id: string; intensidad: number; fase: FaseDirector; x?: number; z?: number; carga?: number };
  'director-fase': { fase: FaseDirector };
  /** Cambió la forma de jugar dominante (o el alivio tras muertes seguidas). */
  'director-adaptacion': { rasgo: RasgoJugador | null; alivio: number };
  /**
   * La grabadora terminó una medición y captó lo que yo no oí:
   * "huellas" = sonidos del mundo; "presencia" = la criatura cerca en silencio.
   */
  'grabacion-captada': { apartamento: string; huellas: number; presencia: boolean };
  /** Uso del señuelo de la grabadora. */
  grabadora: { accion: 'senuelo-colocado' | 'senuelo-recogido' };
  /** Un objeto suelto (M39): lo recogí, lo lancé o lo dejé en el piso con cuidado. */
  suelto: { accion: 'toma' | 'lanza' | 'deja'; tipo: TipoSuelto; x: number; y: number; z: number };
  /** La criatura imitó mis pasos (etapa 1: eco, 2: paso de más, 3: repite mi ritmo cuando paro). */
  imitacion: { etapa: 1 | 2 | 3; conCuerpo: boolean };
  /**
   * Encuentro de presencia: la criatura se detuvo a pocos metros y ESCUCHA.
   * Si me quedo quieto y en silencio, se va. Es el momento central del juego.
   */
  encuentro: { estado: 'inicio' | 'superado' | 'fallido'; distancia: number };
  /**
   * El motor terminó de montar el piso nuevo (ya estoy en él y puedo moverme). `por`: cómo llegué. 'caminando' (crucé
   * el descanso de una escalera), 'fundido' (la escalera con E, la opción de accesibilidad), 'cabina' (el ascensor) o
   * 'despertar' (tras el final de un piso, sin moverme).
   */
  'piso-cambiado': { desde: string; hacia: string; por: ModoViaje };
  /**
   * Pulsé el botón de llamar el ascensor. `respuesta`: 'muerto' (todavía no funciona en este piso), 'viene' (estaba en
   * otro piso: zumba por los muros y tarda), 'abre' (ya estaba aquí) o 'nada' (ya venía o ya estaba abierto).
   */
  'ascensor-llamado': { piso: string; respuesta: 'muerto' | 'viene' | 'abre' | 'nada' };
  /**
   * El citófono de la portería. 'timbre': pulsé un botón y su timbre suena lejos. 'ocupado': lo pulsé con la línea
   * ocupada (no pasa nada). 'llamada': suena solo (llaman desde `timbre`). 'contestada' / 'ignorada': lo que hice con
   * esa llamada. 'colgada': la línea se cortó después de contestar.
   */
  citofono: { accion: 'timbre' | 'ocupado' | 'llamada' | 'contestada' | 'ignorada' | 'colgada'; timbre: string };
  /** Un teléfono (mundo/Telefono.ts): alguien llama, contesté, colgué, se me cayó el auricular, nadie contestó, o lo hice sonar yo. */
  telefono: { id: string; accion: AccionTelefono };
  /** Quien hablaba se calla a mitad de frase (colgué el teléfono). Con `texto`, solo si es esa línea: otra que hable, sigue. */
  'voz-cortada': { texto: string };
  /** La puerta principal: empecé una cerradura (`numero`, desde 1), la solté a medias o cedió. */
  cerradura: { accion: 'empieza' | 'suelta' | 'cede'; numero: number };
}

export type AccionTelefono = 'llamada' | 'contestada' | 'colgada' | 'caida' | 'ignorada' | 'marcado';

/** Cómo llego a otro piso (ver 'piso-cambiado'). */
export type ModoViaje = 'fundido' | 'despertar' | 'caminando' | 'cabina';
