// Aquí está el Piso 4 del Edificio Almendros armado como paquete. Todo el piso vive en esta carpeta:
// el mapa, los objetivos, los documentos, las cintas y el guion. Ningún archivo del motor nombra sus
// apartamentos ni sus banderas (lo vigilan motorSinPisos y motorSinContenido).
import { PARADA_AL_1_DESDE_ARRIBA, PARADA_AL_2 } from '../paradasAscensor';
import type { PaquetePiso } from '../TiposPiso';
import { INGLES_PISO_4 } from './ingles';
import { DOCUMENTOS } from './documentos';
import { EXAMINABLES } from './examinables';
import { GuionPiso4 } from './guion';
import { MAPA_PISO_4 } from './mapa';
import { OBJETIVOS } from './objetivos';
import { TRANSCRIPCIONES } from './transcripciones';

export const PISO_4: PaquetePiso = {
  id: 'piso4',
  nombre: 'Piso 4',
  ingles: INGLES_PISO_4,
  mapa: MAPA_PISO_4,
  objetivos: OBJETIVOS,
  documentos: DOCUMENTOS,
  examinables: EXAMINABLES,
  transcripciones: TRANSCRIPCIONES,
  // Medir el 401 despierta a la criatura (y desbloquea el señuelo); medir el 403 revela su imitación completa.
  // Leer la orden de trabajo pone a trabajar al director.
  reglas: { directorDesde: 'leyo:orden_trabajo', despiertaCon: 'medido:401', imitacionCompletaCon: 'medido:403' },
  objetos: {
    pilas: {
      modelo: 'pilas',
      texto: 'Recoger pilas',
      mensaje: 'Pilas. La linterna durará un poco más.',
      duracionMensaje: 2.5,
      recargaLinterna: 0.5,
    },
    // La llave que abre el 402. Está en el cajón de la mesita del 401 (la nota del estudio del 403 lo dice):
    // el mismo id lo pide la puerta del 402 en el mapa.
    llave_402: {
      modelo: 'llave',
      texto: 'Tomar la llave del 402',
      mensaje: 'En el cajón, debajo de unas cartas: una llave con una etiqueta de cartón. «402».',
      duracionMensaje: 3,
      guardaEnInventario: true,
    },
    // La cinta que cae en el estudio vacío (M24): se oye en la grabadora de la mesa del 401. No hace falta para nada.
    cinta_san_gabriel: {
      modelo: 'casete',
      texto: 'Recoger el casete',
      mensaje: '«Clínica S. Gabriel · 3.er piso · 02:10». No es la letra de don Gustavo. En la mesa del 401 había una grabadora.',
      duracionMensaje: 5,
      guardaEnInventario: true,
    },
    // La llave del candado de la reja de la escalera: aparece bajo la silla del cuarto del 402 con el final.
    llave_escalera: {
      modelo: 'llave',
      texto: 'Tomar la llave',
      mensaje: 'Una llave pequeña, oxidada, con un hilo rojo amarrado. Es de un candado.',
      duracionMensaje: 4,
      guardaEnInventario: true,
    },
  },
  puntoInicial: 'escalera',
  puntosControl: {
    'leyo:orden_trabajo': 'escalera',
    'medido:401': 'sala401',
    'medido:403': 'sala403',
    tablero_activado: 'servicio',
    'objeto:llave_402': 'dormitorio401',
    // El apagón deja el clímax a la vuelta: si muero midiendo el 402, vuelvo adentro del 402. Solo con su llave (el
    // punto la pide en el mapa): sin ella, vuelvo al cuarto del tablero.
    apagon_pasillo: 'sala402',
    // Con la llave de la escalera en la mano, si muero reaparezco junto a la reja (a donde iba).
    'objeto:llave_escalera': 'escalera',
  },
  // En Difícil solo guardan las mediciones: el tablero y la llave hay que conseguirlos sin morir.
  puntosControlMayores: ['medido:401', 'medido:403'],
  luzPorBandera: {
    // El tablero devuelve la luz a todo el piso... menos al 402, donde nunca hay luz.
    tablero_activado: { circuitos: { general: 'encendida' }, lamparas: { lampara402: 'rota' } },
    // El apagón del pasillo: las cinco lámparas revientan (el guion las revienta una a una hacia el jugador).
    apagon_pasillo: { lamparas: { pasillo1: 'rota', pasillo2: 'rota', pasillo3: 'rota', pasillo4: 'rota', pasillo5: 'rota' } },
    // Al medir el 402 el edificio queda oscuro: el circuito general apagado, solo la emergencia de la escalera.
    'medido:402': { circuitos: { general: 'apagada', fantasma: 'apagada' }, lamparas: { lampara402: 'rota', emergencia: 'encendida' } },
    // Al abrirse la reja de la escalera, el ascensor muerto se pone en marcha solo: su tubo se enciende.
    'abierta:bajada': { lamparas: { luzAscensor: 'parpadeante' } },
  },
  // Los números en la cara de pasillo de cada puerta. Sin ellos, la llave del 402 (que está en el 403)
  // confundía: no había cómo saber en qué apartamento estabas.
  placas: [
    { puerta: 'p401', texto: '401', lugar: 'Apartamento 401' },
    { puerta: 'p403', texto: '403', lugar: 'Apartamento 403' },
    { puerta: 'p402', texto: '402', lugar: 'Apartamento 402' },
  ],
  // El "4" pintado en la pared norte de la escalera, bajo la luz de emergencia: se lee siempre, en rojo.
  rotulos: [{ texto: '4', x: 2.45, y: 8, altura: 1.6, rot: 0, alto: 0.45 }],
  // Lo que pasó en el 402, contado sin palabras. Ninguno brilla ni sale en la interfaz: casi no se ven sin
  // la linterna, y cada uno está donde el jugador ya va a mirar (la reja, la puerta, la mesita, la silla).
  rastros: [
    // Al entrar al 402: alguien limpió un charco con un trapo y no pudo con todo. El arrastre sale hacia la
    // puerta (al norte) y llega casi al umbral: lo que sangraba aquí lo sacaron por donde entra el jugador,
    // que lo tiene a los pies apenas abre.
    { tipo: 'charco', id: 'charco_402', x: 14.5, y: 12.69, rot: 180, ancho: 1.3, alto: 1.75 },
    // En el muro oeste del descanso, justo antes de la reja: una mano que se apoyó y se fue arrastrando hacia
    // abajo, hacia la reja del tramo que baja. Lo bajaron por aquí. Queda a la espalda del jugador al
    // empezar: con la luz roja apenas se adivina; la linterna la descubre al darse vuelta.
    { tipo: 'mano', id: 'mano_escalera', x: 1, y: 10.55, rot: 90, altura: 0.95, ancho: 1.0, alto: 0.9 },
    // En el dormitorio, junto a la mesita de la carta: las rayas de estatura del niño. Alguien restregó la
    // pared y no se fue. La última raya no tiene número, y encima hay una mancha que nadie pudo quitar.
    {
      tipo: 'estatura',
      id: 'estatura_andres',
      x: 11.5,
      y: 17,
      rot: 0,
      altura: 1.15,
      ancho: 0.52,
      alto: 0.6,
      mancha: 1.23,
      marcas: [
        { altura: 1.02, texto: 'Andrés 4 años' },
        { altura: 1.09, texto: '5' },
        { altura: 1.15, texto: '6' },
        { altura: 1.21, texto: '7 años' },
        { altura: 1.27, texto: '' },
      ],
    },
    // En el cuarto, frente a la silla que mira la pared: a la altura de los ojos de un niño sentado, días
    // contados con la uña en el yeso. Treinta y siete. El último quedó a medias.
    { tipo: 'conteo', id: 'conteo_402', x: 18.2, y: 19, rot: 180, altura: 0.95, ancho: 0.55, alto: 0.24, cuenta: 37 },
    // En el pasillo, frente a la puerta del 402: lo que sacaron de ahí lo dejaron un momento en el piso y
    // después lo arrastraron hacia la escalera (al oeste). Une el charco del umbral con la mano del descanso.
    // Justo debajo, en el techo del Piso 3, está la humedad roja.
    { tipo: 'charco', id: 'charco_pasillo402', x: 14.25, y: 10.5, rot: -90, ancho: 0.95, alto: 1.5 },
    // En el muro del pasillo frente al 402 (el muro del hueco, donde vive), a ras del piso: alguien se agarró
    // de la pared mientras lo arrastraban. La mano resbala hacia la escalera.
    { tipo: 'mano', id: 'mano_hueco', x: 15.3, y: 10, rot: 0, altura: 0.7, ancho: 0.9, alto: 0.7 },
    // Las frases las escribió gente que ya no podía hablar: él repite las voces (el diario del 401).
    // En el servicio, donde el jugador busca el tablero: la palanca es lo más ruidoso de todo el piso.
    { tipo: 'frase', id: 'frase_servicio', x: 31, y: 10.6, rot: -90, altura: 1.55, ancho: 1.05, alto: 0.27, lineas: ['EL TE OYE'] },
    // En el baño del 401, sobre la tina: lo mismo que repite la última página del diario de Rosalba.
    { tipo: 'frase', id: 'frase_bano401', x: 11.5, y: 1, rot: 0, altura: 1.5, ancho: 0.95, alto: 0.42, lineas: ['NO LE', 'CONTESTE'] },
  ],
  escaleras: [{ id: 'bajada', hacia: 'piso3', llegada: 'escalera', x: 1.5, y: 10.5, texto: 'Bajar al Piso 3', requiere: 'objeto:llave_escalera', cerrada: 'La cadena está dada vuelta con candado.' }],
  // El ascensor está muerto hasta abrir la reja de la escalera (decisión del creador, 2026-10-12: la primera bajada
  // es por la escalera; el ascensor es el atajo después). Antes sería un atajo que salta todo el piso, o la búsqueda
  // de la llave. Al abrirse la reja se pone en marcha solo (alguien lo llamó desde abajo) y queda como la otra forma
  // de ir y venir: llega en segundos, pero llamarlo zumba por los muros y su campanilla se oye en todo el piso.
  ascensor: {
    x: 5,
    y: 11,
    numero: '4',
    // Al 2 y al 1, lo mismo que pide el panel en todos los pisos (ver pisos/paradasAscensor.ts).
    paradas: [{ hacia: 'piso3', texto: 'Bajar al Piso 3' }, PARADA_AL_2, PARADA_AL_1_DESDE_ARRIBA],
    requiere: 'abierta:bajada',
    muerto: 'El botón no se enciende. El ascensor está muerto, como todo el edificio.',
    lampara: 'luzAscensor',
  },
  // Al terminar el piso, el jugador despierta en la escalera con las manos vacías. La llave de la reja la
  // encuentra jugando: el guion hace sonar su caída (ver guion.ts) y, si tarda, deja una pista.
  despertar: { punto: 'escalera', mensaje: 'Despiertas en el descanso. No recuerdas haber salido del 402.' },
  guion: (acciones) => new GuionPiso4(acciones),
  menu: {
    camara: { x: 4.4, y: 10.5, angulo: -90 },
    figura: { x: 15.5, y: 10.5, angulo: -90 },
  },
};
