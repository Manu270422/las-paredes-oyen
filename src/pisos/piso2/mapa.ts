// El Piso 2 del Edificio Almendros (P2-guion). Mismo esqueleto que el 3 y el 4: la escalera en la misma columna, el
// pasillo en la misma fila, la cabina del ascensor en la misma celda. El 202 está debajo del 302 de Andrés.
// Es el piso de Hernando, el administrador: la oficina de la administración en el 201 y su apartamento en el 202,
// justo debajo de los ruidos que él contestaba con "son las tuberías". La escalera que sigue bajando está tapiada.
// La luz: el circuito general está muerto, como arriba, salvo el 202, que Hernando conectó por su cuenta: él no
// quería oír, pero sí ver. En la oficina, un tubo que titila.
import { CON_NOVEDADES } from '../../config/Novedades';
import type { DefMapa } from '../../mundo/datos/TiposMapa';
import { CONTESTA, CORO, HERNANDO } from '../coro';
import { PARTES } from './examinables';

export const MAPA_PISO_2: DefMapa = {
  nombre: 'Edificio Almendros — Piso 2',
  rejilla: [
    //        1111111111222222222233
    //34567890123456789012345678901
    '################################', // 0
    '#####....#...###.....#.....#####', // 1
    '#####....#...###.....#.....#####', // 2
    '#####....#...###.....#.....#####', // 3
    '######P####P######P#####P#######', // 4
    '#####........###...........#####', // 5
    '#####........###...........#####', // 6
    '#####........###...........#####', // 7
    '#...#........###...........##..#', // 8
    '#...###P############P########..#', // 9
    '#...........................#..#', // 10  (servicio tapiado: sin puerta, celda sellada)
    '#EEE#A########P##############..#', // 11  (A: la cabina del ascensor)
    '#EEE####.............########..#', // 12
    '########.............###########', // 13
    '########.............###########', // 14
    '########.............###########', // 15
    '##########P#######P#############', // 16
    '########......#......###########', // 17
    '########......#......###########', // 18
    '################################', // 19
  ],

  habitaciones: [
    { id: 'escalera', nombre: 'Escalera', x0: 1, y0: 8, x1: 3, y1: 12, reverb: 'escalera', pared: 'concreto', piso: 'concreto' },
    { id: 'pasillo', nombre: 'Pasillo', x0: 4, y0: 10, x1: 27, y1: 10, reverb: 'pasillo', pared: 'concreto', piso: 'granito', paso: true },
    // 201: la administración. La sala es la oficina; el cuarto del fondo, el archivo, ya forrado: ahí empezó Hernando.
    { id: 'oficina201', nombre: 'Oficina de la administración', x0: 5, y0: 5, x1: 12, y1: 8, reverb: 'sala', pared: 'pintura', piso: 'granito', apartamento: '201', antiguo: true, claridad: 30 },
    { id: 'archivo201', nombre: 'Archivo del 201', x0: 5, y0: 1, x1: 8, y1: 3, reverb: 'acolchado', pared: 'acolchado', piso: 'granito', apartamento: '201', antiguo: true, claridad: 26 },
    { id: 'bano201', nombre: 'Baño del 201', x0: 10, y0: 1, x1: 12, y1: 3, reverb: 'bano', pared: 'azulejo', piso: 'azulejo', apartamento: '201', antiguo: true, claridad: 8 },
    // 203: sin forrar, como los pisos de arriba. Lo dejaron con prisa.
    { id: 'sala203', nombre: 'Sala del 203', x0: 16, y0: 5, x1: 26, y1: 8, reverb: 'sala', pared: 'papel', piso: 'parque', apartamento: '203', antiguo: true, tono: 'salvia', claridad: 44 },
    { id: 'cocina203', nombre: 'Cocina del 203', x0: 16, y0: 1, x1: 20, y1: 3, reverb: 'bano', pared: 'azulejo', piso: 'azulejo', apartamento: '203', antiguo: true, claridad: 10 },
    { id: 'dormitorio203', nombre: 'Dormitorio del 203', x0: 22, y0: 1, x1: 26, y1: 3, reverb: 'habitacion', pared: 'papel', piso: 'parque', apartamento: '203', antiguo: true, tono: 'salvia', claridad: 40 },
    // 202: el apartamento de Hernando, debajo del 302, forrado entero con colchones: el cuarto sordo. Adentro no se
    // oye nada de afuera y afuera no se oye nada de adentro (ver mundo/Aislamiento.ts). Aquí se graba (la sala).
    { id: 'sala202', nombre: 'Sala del 202', x0: 8, y0: 12, x1: 20, y1: 15, reverb: 'acolchado', pared: 'acolchado', piso: 'parque', apartamento: '202', antiguo: true, tono: 'humo', claridad: 20 },
    { id: 'dormitorio202', nombre: 'Dormitorio del 202', x0: 8, y0: 17, x1: 13, y1: 18, reverb: 'acolchado', pared: 'acolchado', piso: 'parque', apartamento: '202', antiguo: true, tono: 'humo', claridad: 10 },
    { id: 'cuarto202', nombre: 'Cuarto pequeño del 202', x0: 15, y0: 17, x1: 20, y1: 18, reverb: 'acolchado', pared: 'acolchado', piso: 'parque', apartamento: '202', antiguo: true, tono: 'humo', claridad: 26 },
    // El cuarto de servicio existe pero está tapiado, como en el 3.
    { id: 'servicio', nombre: 'Cuarto de servicio', x0: 29, y0: 8, x1: 30, y1: 12, reverb: 'ducto', pared: 'concreto', piso: 'concreto' },
    // La cabina del ascensor, en la misma celda que la del 3 y la del 4: es la misma cabina.
    { id: 'ascensor', nombre: 'Ascensor', x0: 5, y0: 11, x1: 5, y1: 11, reverb: 'bano', pared: 'concreto', piso: 'concreto' },
  ],

  puertas: [
    // Entradas desde el pasillo (las que llevan la placa).
    { id: 'p201', x: 7, y: 9, abreHacia: 'n' },
    { id: 'p203', x: 20, y: 9, abreHacia: 'n' },
    { id: 'p202', x: 14, y: 11, abreHacia: 's' },
    // Interiores del 201.
    { id: 'pArchivo201', x: 6, y: 4, abreHacia: 'n' },
    { id: 'pBano201', x: 11, y: 4, abreHacia: 'n' },
    // Interiores del 203.
    { id: 'pCocina203', x: 18, y: 4, abreHacia: 'n' },
    { id: 'pDorm203', x: 24, y: 4, abreHacia: 'n' },
    // Interiores del 202.
    { id: 'pDorm202', x: 10, y: 16, abreHacia: 's' },
    { id: 'pCuarto202', x: 18, y: 16, abreHacia: 's' },
  ],

  lamparas: [
    // La emergencia de la escalera, como en el 3 (batería, no circuito general).
    { id: 'emergencia', x: 2.5, y: 8.15, altura: 2.3, tipo: 'emergencia', circuito: 'emergencia', estado: 'encendida', color: 0xff3322, intensidad: 1.3 },
    { id: 'pasillo1', x: 6.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'pasillo2', x: 11.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'pasillo3', x: 16.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'pasillo4', x: 21.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'pasillo5', x: 26.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    // La oficina: un tubo viejo que titila sobre el escritorio.
    { id: 'lampara201', x: 8.5, y: 6.5, tipo: 'tubo', circuito: 'oficina', estado: 'parpadeante', intensidad: 0.8 },
    { id: 'lampara203', x: 21.5, y: 6.5, tipo: 'bombillo', circuito: 'general', estado: 'rota' },
    // El 202 tiene luz: Hernando la conectó por su cuenta. Cálida, de bombillo, en la sala y en el dormitorio.
    { id: 'lampara202', x: 14.5, y: 13.5, tipo: 'bombillo', circuito: 'hernando', estado: 'encendida', color: 0xffc98a, intensidad: 0.9 },
    { id: 'lamparaDorm202', x: 10.5, y: 17.5, tipo: 'bombillo', circuito: 'hernando', estado: 'encendida', color: 0xffc98a, intensidad: 0.7 },
    // El tubo de la cabina del ascensor: titila, como en el 3.
    { id: 'luzAscensor', x: 5.5, y: 11.5, tipo: 'tubo', circuito: 'ascensor', estado: 'parpadeante', color: 0xe4ecff, intensidad: 1.1 },
  ],

  muebles: [
    // Escalera
    { tipo: 'caja', x: 1.5, y: 8.6 },
    // Pasillo: más ordenado que el 3 (era el piso de la administración). Siempre pegado a un muro y lejos de las puertas.
    { tipo: 'bolsa', x: 24.2, y: 10.22 },
    { tipo: 'caja', x: 27.6, y: 10.72, rot: 15, modelo: 'caja_carton_01' },
    // Oficina 201 (M27): el escritorio de Hernando contra el muro del fondo, con el sello con que contestaba; el estante de las
    // carpetas, la silla de espera, el tablero de las llaves junto a la lista y, en el rincón, el archivador de los pisos.
    { tipo: 'escritorio', x: 8.5, y: 5.45, modelo: 'escritorio_admin_01' },
    { tipo: 'despacho', x: 8.5, y: 5.45, altura: 0.76, modelo: 'despacho_01' },
    { tipo: 'silla', x: 8.5, y: 6.5, rot: 180 },
    { tipo: 'estante', x: 12.45, y: 6.2, rot: -90 },
    { tipo: 'legajos', x: 12.45, y: 6.2, rot: -90, modelo: 'legajos_01' },
    { tipo: 'sillon', x: 5.6, y: 7.6, rot: 90, modelo: 'silla_verde_01' },
    { tipo: 'tableroLlaves', x: 9.35, y: 8.99, rot: 180, altura: 1.24, modelo: 'tablero_llaves_01' },
    { tipo: 'archivador', id: 'archivador201', x: 12.752, y: 8.6, rot: -90, modelo: 'archivador_01', partes: PARTES.archivador },
    // Archivo 201: cajas de papeles.
    { tipo: 'estante', x: 5.5, y: 1.5, rot: 90 },
    { tipo: 'legajos', x: 5.5, y: 1.5, rot: 90, modelo: 'legajos_01' },
    { tipo: 'caja', x: 7.6, y: 1.4, rot: 12, modelo: 'caja_carton_01' },
    { tipo: 'caja', x: 7.9, y: 2.6, rot: -8, modelo: 'caja_carton_01' },
    // Baño 201
    { tipo: 'tina', x: 11.5, y: 1.5 },
    // 203: lo que quedó al irse con prisa.
    // (M27) La jaula abierta en el rincón, la cama sin tender y el ropero con los ganchos pelados.
    { tipo: 'sofa', x: 22, y: 8.58, rot: 180, modelo: 'sofa_03' },
    { tipo: 'mesa', x: 18.6, y: 6.2 },
    { tipo: 'caja', x: 25.6, y: 5.6, rot: 25, modelo: 'caja_carton_01' },
    { tipo: 'jaula', x: 16.4, y: 8.6, rot: 130, modelo: 'jaula_01' },
    { tipo: 'nevera', x: 16.5, y: 1.45, modelo: 'nevera_01' },
    { tipo: 'estufa', x: 20.68, y: 1.27, modelo: 'estufa_01' },
    { tipo: 'pipeta', x: 20.29, y: 1.17, rot: 150, modelo: 'pipeta_01' },
    { tipo: 'mesa', x: 19.2, y: 2.4 },
    { tipo: 'cama', x: 25.4, y: 1.9, rot: 90, modelo: 'cama_203_01', ...(CON_NOVEDADES ? { escondite: { id: 'cama203', forma: 'cama', tapado: 0.8 } as const } : {}) },
    { tipo: 'mesita', x: 23.0, y: 1.3 },
    { tipo: 'ropero', id: 'ropero203', x: 22.23, y: 2.62, rot: 90, modelo: 'ropero_01', partes: PARTES.ropero, ...(CON_NOVEDADES ? { escondite: { id: 'dentro203', forma: 'ropero', tapado: 0.45 } as const } : {}) },
    // 202: la sala de Hernando, con el televisor de espaldas a la pared del 302.
    // (M27) En la mesa, con lo que clavaba; y los tapones.
    { tipo: 'sofa', x: 10, y: 12.4, modelo: 'sofa_02' },
    { tipo: 'sillon', x: 8.6, y: 14.6, rot: 90, modelo: 'silla_verde_01' },
    { tipo: 'mesa', x: 17.5, y: 14.2 },
    { tipo: 'herramientas', x: 17.5, y: 14.2, altura: 0.76, rot: -6, modelo: 'herramientas_01' },
    { tipo: 'televisor', x: 19.5, y: 12.6, modelo: 'television_02' },
    // Dormitorio 202
    // (M27) Sin colchón: el suyo también está en la pared.
    { tipo: 'camaHierro', x: 8.9, y: 17.8, rot: 90, modelo: 'cama_hierro_01' },
    { tipo: 'mesita', x: 12.6, y: 17.3 },
    // Cuarto 202: donde guardaba lo que compraba para forrar.
    { tipo: 'caja', x: 16, y: 17.4, modelo: 'caja_carton_01' },
    { tipo: 'caja', x: 19.3, y: 18.4, rot: 20, modelo: 'caja_carton_01' },
    { tipo: 'arrume', x: 17.35, y: 18.54, modelo: 'colchones_arrume_01' },
  ],

  // Las alturas son las de cada superficie (escritorio 0.76 m, mesita 0.54 m) más un milímetro.
  interactuables: [
    // 201: el libro de quejas en el escritorio y la lista de las llaves pegada junto a la puerta, mirando a la oficina
    // (la del ascensor, tachada).
    { tipo: 'documento', id: 'docLibroQuejas', documento: 'libro_quejas', x: 8.3, y: 5.4, altura: 0.761 },
    { tipo: 'documento', id: 'docListaLlaves', documento: 'lista_llaves', x: 8.4, y: 8.98, altura: 1.4, rot: 180 },
    // (M27) Lo que se mira: el sello, el tablero, la jaula, la lista de la nevera, los tapones y el catre.
    { tipo: 'examinable', id: 'exSello', examinable: 'sello_201', x: 8.808, y: 5.427, altura: 0.82 },
    { tipo: 'examinable', id: 'exTablero', examinable: 'tablero_201', x: 9.35, y: 8.95, altura: 1.42 },
    { tipo: 'examinable', id: 'exJaula', examinable: 'jaula_203', x: 16.4, y: 8.6, altura: 1.16 },
    { tipo: 'examinable', id: 'exLista', examinable: 'lista_203', x: 16.45, y: 1.75, altura: 1 },
    { tipo: 'examinable', id: 'exTapones', examinable: 'tapones_202', x: 17.72, y: 14.14, altura: 0.78 },
    { tipo: 'examinable', id: 'exCatre', examinable: 'catre_202', x: 9, y: 17.7, altura: 0.5 },
    // 202: el cuaderno de Hernando en la mesita del dormitorio.
    { tipo: 'documento', id: 'docCuadernoHernando', documento: 'cuaderno_hernando', x: 12.6, y: 17.3, altura: 0.541 },
    // La X en el centro de la sala del 202: aquí se graba el cuarto sordo (P2-guion).
    { tipo: 'medicion', id: 'medir202', apartamento: '202', x: 13.5, y: 13.6, accion: 'Grabar el cuarto sordo (quédate quieto)' },
    // La llave de servicio: aparece al terminar la cinta (lo que sonó a metal, en el rincón de la sala).
    { tipo: 'recogible', id: 'llaveServicio', objeto: 'llave_servicio', x: 20.55, y: 15.55, altura: 0.01, aparece: 'cinta:202' },
    // La radio de Hernando, sobre la caja del fondo del pasillo: "la dejé a todo volumen en el pasillo, para que crea
    // que estoy allá". Muerta; el director la puede encender (y atraerla lejos del 202).
    { tipo: 'radio', id: 'radioPasillo', x: 27.6, y: 10.72, altura: 0.521, rot: -90 },
    // 203: la carta que la vecina no alcanzó a mandar, en la mesa de la sala (opcional: no la pide ningún objetivo).
    { tipo: 'documento', id: 'docCarta203', documento: 'carta_203', x: 18.4, y: 6.1, altura: 0.781 },
    // Pilas: en la mesa de la cocina del 203 y en una caja del archivo del 201.
    { tipo: 'recogible', id: 'pilas1', objeto: 'pilas', x: 19.2, y: 2.4, altura: 0.761 },
    { tipo: 'recogible', id: 'pilas2', objeto: 'pilas', x: 8.55, y: 2.0, altura: 0.003 },
  ],

  puntosControl: {
    escalera: { x: 2.2, y: 10.5, angulo: -90 },
    // En la oficina, mirando el escritorio.
    oficina201: { x: 8.5, y: 7.4, angulo: 0 },
    // En la sala del 202, junto a la X, mirando hacia el rincón de la llave.
    sala202: { x: 12.4, y: 14.4, angulo: -90 },
  },

  // Lo que se recoge y se lanza (M39, mundo/sueltos/): contra los muros, fuera del paso y de las puertas. En la versión publicada no está.
  ...(CON_NOVEDADES
    ? {
        sueltos: [
          { tipo: 'lata', x: 5.26, y: 5.28 }, // en el rincón de la oficina
          { tipo: 'botella', x: 24.78, y: 10.17 }, // en el pasillo, al lado de la bolsa
          { tipo: 'lata', x: 17.3, y: 1.2 }, // en la cocina del 203, entre la nevera y la estufa
          { tipo: 'botella', x: 8.26, y: 15.72 }, // en el 202, con las otras que dejó
        ] as const,
      }
    : {}),

  guaridaEntidad: { x: 14, y: 4.5 },

  // Mientras suena su cinta, nada más (M27).
  escenas: [['medido:202', 'cinta:202']],

  recuerdos: {
    termina: 'final:piso2',
    // Hernando (M27). «Hoy me habló desde el colchón. Con mi voz»: esta no habla. Detrás de los colchones de su cuarto, un puño.
    voz: {
      bandera: CORO.hernando,
      manera: HERNANDO,
      cuarto: 'dormitorio202',
      cara: '-z',
      x: 11.6,
      y: 19,
      altura: 1.2,
      lasca: 0x9d9382,
      lee: { suena: 'alguien golpea con el puño, sin parar, detrás de los colchones', contesta: 'un golpe sordo, y nada más' },
      dice: { oye: 'Eso no son las tuberías.', contesta: 'Ya lo oí, don Hernando.' },
    },
    contesta: CONTESTA,
  },

  // --- Lo viejo (M27). Cada casa, a su manera: la oficina, papeles; el 203, lo que no cupo en el afán; el 202, colchones ---
  marcas: [
    // Oficina: la pared de la calle nunca se secó, y encima del escritorio hay años de apoyar la cabeza.
    { tipo: 'humedad', cara: '+x', x: 5, y: 6.2, altura: 0.7, ancho: 1.8, alto: 1.4 },
    { tipo: 'gotera', cara: 'techo', x: 11.2, y: 6.9, ancho: 1.5, alto: 1.2 },
    { tipo: 'chorreo', cara: '-x', x: 13, y: 7.4, altura: 1.9, ancho: 0.7, alto: 1.5 },
    { tipo: 'descascarado', cara: '+z', x: 9.95, y: 5, altura: 1.15, ancho: 0.7, alto: 0.55, giro: 12 },
    { tipo: 'grieta', cara: '-z', x: 11, y: 9, altura: 1.7, ancho: 0.8, alto: 1.3 },
    // Archivo: detrás de los que faltan.
    { tipo: 'humedad', cara: '-x', x: 9, y: 2.6, altura: 0.8, ancho: 1.7, alto: 1.4 },
    { tipo: 'descascarado', cara: '+x', x: 5, y: 2.05, altura: 1.5, ancho: 0.5, alto: 0.6 },
    // Baño del 201.
    { tipo: 'chorreo', cara: '+z', x: 11.5, y: 1, altura: 0.95, ancho: 0.5, alto: 1 },
    { tipo: 'moho', cara: 'techo', x: 12.1, y: 1.8, ancho: 1.3, alto: 1.2 },
    // 203: hollín sobre la estufa, goteras y el papel que se vino.
    { tipo: 'hollin', cara: '+z', x: 20.6, y: 1, altura: 1.5, ancho: 0.9, alto: 1.2 },
    { tipo: 'moho', cara: '+z', x: 17.6, y: 1, altura: 2.2, ancho: 1.4, alto: 0.8 },
    { tipo: 'descascarado', cara: '-x', x: 27, y: 6.6, altura: 1.5, ancho: 0.9, alto: 0.8, giro: -8 },
    { tipo: 'humedad', cara: '-x', x: 27, y: 6.8, altura: 0.6, ancho: 1.8, alto: 1.2 },
    { tipo: 'gotera', cara: 'techo', x: 24.6, y: 6.4, ancho: 1.6, alto: 1.4 },
    { tipo: 'chorreo', cara: '-x', x: 27, y: 2.6, altura: 1.8, ancho: 0.6, alto: 1.6 },
    { tipo: 'grieta', cara: '+z', x: 21.3, y: 5, altura: 1.8, ancho: 0.8, alto: 1.2 },
    // 202: el pedazo de muro que Hernando destapó, y la mancha de nicotina sobre el sofá.
    { tipo: 'humedad', cara: '-z', x: 11.6, y: 19, altura: 1.05, ancho: 1.1, alto: 1.5 },
    { tipo: 'descascarado', cara: '-z', x: 11.42, y: 19, altura: 0.5, ancho: 0.42, alto: 0.36, giro: 70 },
    { tipo: 'grieta', cara: '-z', x: 11.75, y: 19, altura: 1.75, ancho: 0.6, alto: 0.9 },
    { tipo: 'humedad', cara: 'techo', x: 9.4, y: 17.6, ancho: 1.4, alto: 1.1 },
  ],

  adornos: [
    { tipo: 'almanaque', cara: '+z', x: 9.95, y: 5, altura: 1.62, giro: -2 },
    { tipo: 'crucifijo', cara: '+z', x: 8.5, y: 5, altura: 1.95, giro: 2 },
    { tipo: 'papeles', cara: 'piso', x: 9.4, y: 5.9, giro: 21 },
    { tipo: 'papeles', cara: 'piso', x: 9.62, y: 6.15, altura: 0.006, giro: -52 },
    { tipo: 'papeles', cara: 'piso', x: 12, y: 8.05, giro: 74 },
    { tipo: 'periodico', cara: 'piso', x: 5.5, y: 6.6, giro: 12 },
    { tipo: 'papeles', cara: 'piso', x: 6.9, y: 2.2, giro: -18 },
    { tipo: 'papeles', cara: 'piso', x: 7.15, y: 2.05, altura: 0.006, giro: 40 },
    { tipo: 'papeles', cara: '+x', x: 5, y: 2.62, altura: 1.35, giro: -4 },
    { tipo: 'toalla', cara: '+x', x: 10.045, y: 2.4, altura: 1.225 },
    // 203: el tejido sobre la mesa, el periódico de envolver y los marcos que descolgó y no se llevó.
    { tipo: 'carpeta', cara: 'piso', x: 18.86, y: 6.24, altura: 0.761, giro: 9 },
    { tipo: 'tapete', cara: 'piso', x: 21.8, y: 7.2, giro: -4 },
    { tipo: 'periodico', cara: 'piso', x: 25, y: 6.1, giro: 33 },
    { tipo: 'periodico', cara: 'piso', x: 25.25, y: 6.4, altura: 0.006, giro: -20 },
    { tipo: 'marcoVacio', cara: '+z', x: 22.4, y: 5, altura: 1.66, giro: -7 },
    { tipo: 'marcoVacio', cara: '-z', x: 24.4, y: 9, altura: 1.6, giro: 4 },
    { tipo: 'almanaque', cara: '-z', x: 18.35, y: 9, altura: 1.55, giro: 2 },
    { tipo: 'pantuflas', cara: 'piso', x: 25.1, y: 2.75, giro: 160 },
    { tipo: 'crucifijo', cara: '-x', x: 27, y: 1.9, altura: 1.75 },
    // 202: las cubetas de huevos, para lo que los colchones no alcanzaron a tapar.
    { tipo: 'cubetas', cara: '+z', x: 12.95, y: 12, altura: 2.25, giro: 1 },
    { tipo: 'cubetas', cara: '+z', x: 13.35, y: 12, altura: 2.28, giro: -2 },
    { tipo: 'cubetas', cara: '-z', x: 11.2, y: 16, altura: 2.26, giro: 2 },
    { tipo: 'cubetas', cara: '-z', x: 9.75, y: 16, altura: 2.3 },
    { tipo: 'periodico', cara: 'piso', x: 17.95, y: 13.2, giro: 48 },
    { tipo: 'botellas', cara: 'piso', x: 9.35, y: 14.9, giro: 100 },
    { tipo: 'cobija', cara: 'piso', x: 8.9, y: 17.75, altura: 0.505, giro: 4 },
    { tipo: 'papeles', cara: 'piso', x: 12.3, y: 17.95, giro: 15 },
  ],

  electricos: [
    { tipo: 'interruptor', x: 6.72, y: 9, altura: 1.2, cara: '-z', dice: 'El tubo ni se entera.' },
    { tipo: 'canaleta', cara: '-z', puntos: [[6.72, 9, 1.26], [6.72, 9, 2.7], [6.72, 6.5, 2.7], [7.9, 6.5, 2.7]] },
    { tipo: 'toma', x: 9.5, y: 5, altura: 0.32, cara: '+z' },
    { tipo: 'interruptor', x: 21.32, y: 9, altura: 1.2, cara: '-z', dice: 'Nada. Le cortaron la luz antes de que se fuera.' },
    { tipo: 'canaleta', cara: '-z', puntos: [[21.32, 9, 1.26], [21.32, 9, 2.7], [21.32, 6.5, 2.7], [21.5, 6.5, 2.7]] },
    { tipo: 'toma', x: 23.6, y: 9, altura: 0.32, cara: '-z' },
    { tipo: 'interruptor', x: 22.0, y: 3.62, altura: 1.2, cara: '+x', dice: 'Nada.' },
  ],

  // Los colchones de Hernando (M27). Falta uno en su cuarto, donde lo oyó hablar; en el archivo, los que no alcanzó a clavar.
  colchones: {
    huecos: [
      { cara: '-z', x: 11.6, y: 19, ancho: 1.16, roto: { altura: 1.17, ancho: 0.62, alto: 0.8 } },
      { cara: '+x', x: 5, y: 1.6, ancho: 1.3 },
      { cara: '-x', x: 9, y: 2.6, ancho: 2.2 },
    ],
    // «Ya forré la sala y el techo.» Menos donde gotea lo del 302.
    techos: [{ cuarto: 'sala202', libres: [[14, 12.2, 15.6, 14]] }],
  },

  // El cuarto de servicio está tapiado: ella tampoco sale ahí.
  zonasCerradas: [{ cuartos: ['servicio'] }],

  viento: { x: 2.5, y: 12 },
};
