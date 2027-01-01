// El Piso 3 del Edificio Almendros. Mismo esqueleto que el Piso 4 (la escalera en la misma columna, el pasillo
// en la misma fila, los tres apartamentos en los mismos sitios) pero con interiores, texturas y luces distintas.
// El 302 está directamente debajo del 402: la historia de los dos pisos comparte esa geometría.
// Las lámparas arrancan casi todas rotas: el circuito falló antes. Solo la emergencia de la escalera enciende... y el
// tubo de la cabina del ascensor (la 'A', junto a la escalera), que funciona en un piso sin luz.
import { CON_NOVEDADES } from '../../config/Novedades';
import type { DefMapa } from '../../mundo/datos/TiposMapa';
import { ANDRES, CONTESTA, CORO } from '../coro';
import { ESTRELLAS_302 } from './estrellas';

export const MAPA_PISO_3: DefMapa = {
  nombre: 'Edificio Almendros — Piso 3',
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
    { id: 'pasillo', nombre: 'Pasillo', x0: 4, y0: 10, x1: 27, y1: 10, reverb: 'pasillo', pared: 'concreto', piso: 'concreto', paso: true },
    { id: 'sala301', nombre: 'Sala del 301', x0: 5, y0: 5, x1: 12, y1: 8, reverb: 'sala', pared: 'pintura', piso: 'parque', apartamento: '301', antiguo: true, tono: 'rosa', claridad: 34 },
    { id: 'dormitorio301', nombre: 'Dormitorio del 301', x0: 5, y0: 1, x1: 8, y1: 3, reverb: 'habitacion', pared: 'pintura', piso: 'parque', apartamento: '301', antiguo: true, tono: 'rosa', claridad: 30 },
    { id: 'bano301', nombre: 'Baño del 301', x0: 10, y0: 1, x1: 12, y1: 3, reverb: 'bano', pared: 'azulejo', piso: 'azulejo', apartamento: '301', antiguo: true, claridad: 8 },
    { id: 'sala303', nombre: 'Sala del 303', x0: 16, y0: 5, x1: 26, y1: 8, reverb: 'sala', pared: 'papel', piso: 'parque', apartamento: '303' },
    { id: 'cocina303', nombre: 'Cocina del 303', x0: 16, y0: 1, x1: 20, y1: 3, reverb: 'bano', pared: 'azulejo', piso: 'azulejo', apartamento: '303' },
    { id: 'estudio303', nombre: 'Estudio del 303', x0: 22, y0: 1, x1: 26, y1: 3, reverb: 'habitacion', pared: 'papel', piso: 'parque', apartamento: '303' },
    { id: 'sala302', nombre: 'Sala del 302', x0: 8, y0: 12, x1: 20, y1: 15, reverb: 'sala', pared: 'azulejo', piso: 'azulejo', apartamento: '302' },
    // El dormitorio lleva papel de colgar, como el del 402 de arriba, no azulejo: ahí la mamá medía a Andrés con
    // lápiz (en azulejo las juntas se comían las rayas, y la pintura del pasillo tiene el zócalo a la altura de las rayas).
    // El cuarto de un niño que no podía hacer ruido (M25): verde agua, con una cenefa de ovejas a la altura de sus ojos.
    { id: 'dormitorio302', nombre: 'Dormitorio del 302', x0: 8, y0: 17, x1: 13, y1: 18, reverb: 'habitacion', pared: 'papel', piso: 'azulejo', apartamento: '302', antiguo: true, tono: 'menta', claridad: 26 },
    { id: 'cuarto302', nombre: 'Cuarto pequeño del 302', x0: 15, y0: 17, x1: 20, y1: 18, reverb: 'habitacion', pared: 'azulejo', piso: 'azulejo', apartamento: '302' },
    // El cuarto de servicio existe pero su puerta está tapiada con muebles: nadie entra.
    { id: 'servicio', nombre: 'Cuarto de servicio', x0: 29, y0: 8, x1: 30, y1: 12, reverb: 'ducto', pared: 'concreto', piso: 'concreto' },
    // La cabina del ascensor, en la misma celda que la del Piso 4: es la misma cabina.
    { id: 'ascensor', nombre: 'Ascensor', x0: 5, y0: 11, x1: 5, y1: 11, reverb: 'bano', pared: 'concreto', piso: 'concreto' },
  ],

  puertas: [
    // Entradas de apartamentos desde el pasillo: las que llevan la placa con el número.
    // El pasillo (y:10) conecta con los sectores de arriba (y:9) y de abajo (y:11).
    // La mirilla del 302 está a la altura de un niño (M25): hay que agacharse para mirar.
    { id: 'p301', x: 7, y: 9, abreHacia: 'n', mirilla: 1.42 },   // pasillo (y:10) → sector 301 (y:8 y arriba)
    { id: 'p303', x: 20, y: 9, abreHacia: 'n', mirilla: 1.42 },  // pasillo (y:10) → sector 303 (y:8 y arriba)
    { id: 'p302', x: 14, y: 11, abreHacia: 's', mirilla: 1.02 }, // pasillo (y:10) → sala 302 (y:12 y abajo)
    // Puertas interiores del 301: separan la sala de los dormitorios y el baño.
    { id: 'pDorm301', x: 6, y: 4, abreHacia: 'n' },
    { id: 'pBano301', x: 11, y: 4, abreHacia: 'n' },
    // Puertas interiores del 303: separan la sala de la cocina y el estudio.
    { id: 'pCocina303', x: 18, y: 4, abreHacia: 'n' },
    { id: 'pEstudio303', x: 24, y: 4, abreHacia: 'n' },
    // Puertas interiores del 302: separan la sala del dormitorio y el cuarto pequeño.
    { id: 'pDorm302', x: 10, y: 16, abreHacia: 's' },
    { id: 'pCuarto302', x: 18, y: 16, abreHacia: 's' },
  ],

  lamparas: [
    // La única que funciona: la emergencia de la escalera (batería, no circuito general).
    { id: 'emergencia', x: 2.5, y: 8.15, altura: 2.3, tipo: 'emergencia', circuito: 'emergencia', estado: 'encendida', color: 0xff3322, intensidad: 1.3 },
    // El resto está roto: el circuito del Piso 3 falló antes que el del 4.
    { id: 'pasillo1', x: 6.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'pasillo2', x: 11.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'pasillo3', x: 16.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'pasillo4', x: 21.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'pasillo5', x: 26.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'lampara301', x: 8.5, y: 6.5, tipo: 'bombillo', circuito: 'general', estado: 'rota' },
    { id: 'lampara303', x: 21.5, y: 6.5, tipo: 'bombillo', circuito: 'general', estado: 'rota' },
    { id: 'lampara302', x: 14.5, y: 13.5, tipo: 'bombillo', circuito: 'general', estado: 'rota' },
    // La veladora de doña Inés (M26). El edificio está vacío, y sigue encendida.
    { id: 'veladora301', x: 12.6775, y: 7.173, altura: 0.6, tipo: 'veladora', circuito: 'veladora', estado: 'encendida', intensidad: 0.8 },
    // El tubo de la cabina del ascensor: titila en un piso sin luz (como la lámpara del 401). Revienta con la libreta.
    { id: 'luzAscensor', x: 5.5, y: 11.5, tipo: 'tubo', circuito: 'ascensor', estado: 'parpadeante', color: 0xe4ecff, intensidad: 1.1 },
  ],

  muebles: [
    // Escalera
    { tipo: 'caja', x: 1.5, y: 8.6 },
    // Pasillo: más desordenado que el 4, pero siempre pegado a un muro y lejos de las puertas. Una bolsa
    // (60 cm) en medio del pasillo (130 cm) lo cierra para un jugador de 56 cm: en (20.7, 10.5) tapaba el 303
    // y el final del pasillo, y en (14.3, 10.75), la puerta del 302.
    { tipo: 'bolsa', x: 8.5, y: 10.25 },
    { tipo: 'bolsa', x: 12.2, y: 10.8 },
    { tipo: 'bolsa', x: 23.5, y: 10.22, rot: -20 },
    // Contra el muro que tapió el servicio: lo que quedó de la barricada.
    { tipo: 'caja', x: 27.6, y: 10.72, rot: 15 },
    // Sala 301 (M26): la casa de doña Inés, modista. La mesa servida para dos, la máquina con una manga a medio coser y, en
    // el rincón, la camisa que no alcanzaba a terminar de alargar.
    { tipo: 'sofa', x: 9.4, y: 8.58, rot: 180, modelo: 'sofa_01' },
    { tipo: 'mesa', x: 7.4, y: 6.1 },
    { tipo: 'puestos', x: 7.4, y: 6.1, altura: 0.76, modelo: 'puestos_01' },
    { tipo: 'silla', x: 10.6, y: 6.1, rot: 205 },
    { tipo: 'vitrina', x: 12.45, y: 5.5, rot: -90, modelo: 'vitrina_01' },
    { tipo: 'maquinaCoser', x: 10.3, y: 5.19, modelo: 'maquina_coser_01' },
    // Frente al sofá, y al este del paso hacia el dormitorio: en (8.4, 5.3) se rodea la mesa.
    { tipo: 'televisor', id: 'tele301', x: 9.25, y: 5.22, encendido: 'luego', modelo: 'television_02' },
    { tipo: 'relojPared', id: 'reloj301', x: 9.25, y: 5, altura: 1.27, modelo: 'reloj_pared_01' },
    { tipo: 'maniqui', x: 12.42, y: 8.42, rot: -128, modelo: 'maniqui_01' },
    { tipo: 'mesita', x: 12.735, y: 7.2, rot: -90 },
    { tipo: 'altar', x: 12.735, y: 7.2, rot: -90, altura: 0.54, modelo: 'altar_01' },
    // Dormitorio 301
    { tipo: 'camaDiurna', x: 5.86, y: 1.36, modelo: 'cama_diurna_01' },
    // La maleta del quinto piso, hecha. Y el vestido que se probaba la mamá de Andrés: nunca volvió por él.
    { tipo: 'maleta', x: 7.1, y: 1.4, rot: 14, modelo: 'maleta_01' },
    { tipo: 'vestido', x: 8.99, y: 2.72, rot: -90, altura: 0.78, modelo: 'vestido_01' },
    { tipo: 'mesita', x: 8.5, y: 1.3 },
    // Baño 301
    { tipo: 'tina', x: 11.5, y: 1.5 },
    // Sala 303: cajones abiertos, cosas tiradas.
    { tipo: 'caja', x: 17.2, y: 5.5, rot: 10 },
    { tipo: 'sofa', x: 22, y: 8.4 },
    { tipo: 'mesa', x: 25.4, y: 6 },
    // Cocina 303
    { tipo: 'nevera', x: 16.5, y: 1.45 },
    { tipo: 'mesa', x: 19.2, y: 2.4 },
    // Estudio 303
    { tipo: 'escritorio', x: 24.5, y: 1.45 },
    { tipo: 'silla', x: 24.5, y: 2.5, rot: 180 },
    // Sala 302: la misma distribución que el 402, pero sin cubrir y con una silla caída.
    { tipo: 'sofa', x: 10, y: 12.4 },
    { tipo: 'sillon', x: 8.6, y: 14, rot: 90 },
    { tipo: 'mesa', x: 12.5, y: 14.2 },
    { tipo: 'televisor', x: 19.5, y: 12.6 },
    // Dormitorio 302
    // (M25) La cama de hierro ocupa lo mismo que la de antes; encima, el colchón que no se llevaron.
    { tipo: 'camaHierro', x: 8.9, y: 17.8, rot: 90, modelo: 'cama_hierro_01' },
    { tipo: 'colchon', x: 8.9, y: 17.8, rot: 90, altura: 0.494, modelo: 'colchon_01' },
    { tipo: 'mesita', x: 12.6, y: 17.3 },
    // Los juguetes, en fila contra la pared: a todos les quitaron el ruido. El balón, desinflado, rodó hasta la cama.
    { tipo: 'juguetes', x: 13.42, y: 18.868, rot: 180, modelo: 'juguetes_01' },
    { tipo: 'balon', x: 9.98, y: 18.88, rot: 40, modelo: 'balon_desinflado_01' },
    // La caja de música, en una repisa a la altura de un niño.
    { tipo: 'cajaMusica', id: 'cajita302', x: 12.32, y: 18.925, rot: 180, altura: 0.86, modelo: 'caja_musica_01' },
    // Cuarto 302: la silla donde Andrés fue medido, fija (no movible).
    { tipo: 'silla', x: 18.2, y: 18.4, rot: 0 },
  ],

  // Las alturas son las de cada superficie (mesa y escritorio 0.76 m, mesita 0.54 m) más un milímetro.
  interactuables: [
    // 301: la carta de la administración en la mesa de la sala, y la hoja de Andrés en el piso junto a la
    // puerta, por donde entró (la vecina empezó a contestarle y no terminó).
    { tipo: 'documento', id: 'docCartaAdmin', documento: 'carta_admin_301', x: 7.6, y: 6.0, altura: 0.761 },
    { tipo: 'documento', id: 'docHoja301', documento: 'hoja_301', x: 7.9, y: 8.55, altura: 0.003, rot: 25 },
    // 301 (M26): el cuaderno de doña Inés, en la mesa de la máquina, y lo que se mira en su sala.
    { tipo: 'documento', id: 'docCuentas', documento: 'cuentas_301', x: 10.575, y: 5.2, altura: 0.762, rot: -8 },
    { tipo: 'examinable', id: 'exManiqui', examinable: 'maniqui_301', x: 12.36, y: 8.36, altura: 0.88 },
    { tipo: 'examinable', id: 'exMaquina', examinable: 'maquina_301', x: 10.2, y: 5.3, altura: 0.86 },
    { tipo: 'examinable', id: 'exPuestos', examinable: 'puestos_301', x: 7.12, y: 6.22, altura: 0.79 },
    { tipo: 'examinable', id: 'exFoto', examinable: 'foto_301', x: 12.76, y: 7.17, altura: 0.68 },
    { tipo: 'examinable', id: 'exPlatos', examinable: 'platos_301', x: 12.3, y: 5.5, altura: 1.05 },
    { tipo: 'examinable', id: 'exVestido', examinable: 'vestido_301', x: 8.94, y: 2.72, altura: 1.35 },
    { tipo: 'examinable', id: 'exMaleta', examinable: 'maleta_301', x: 7.1, y: 1.42, altura: 0.16 },
    // 303: la hoja que se le cayó en el ascensor, en el escritorio del estudio de quien la recogió.
    { tipo: 'documento', id: 'docHoja303', documento: 'hoja_303', x: 24.2, y: 1.4, altura: 0.761 },
    // 302: el cuaderno en el piso del cuarto, junto a la silla (donde arriba, en el 402, está la llave de la
    // reja); la carta de la mamá en la mesita del dormitorio.
    { tipo: 'documento', id: 'docCuaderno', documento: 'libreta_302', x: 18.9, y: 18.5, altura: 0.002 },
    { tipo: 'documento', id: 'docCartaMadre', documento: 'carta_madre_302', x: 12.6, y: 17.3, altura: 0.541 },
    // 302: lo que se examina. El palo recostado en el muro de las rayas de estatura (la base a 23 cm del muro),
    // el carrito en el piso del dormitorio y el dibujo pegado encima del sofá de la sala.
    { tipo: 'examinable', id: 'exMedidor', examinable: 'medidor_302', x: 13.6, y: 17.18 },
    { tipo: 'examinable', id: 'exCarrito', examinable: 'carrito_302', x: 10.1, y: 17.75 },
    { tipo: 'examinable', id: 'exDibujo', examinable: 'dibujo_302', x: 10.5, y: 12.01, altura: 1.05 },
    // (M25) La regla rayada encima de la cama, la fila de juguetes y lo que el oso tiene puesto en el brazo.
    { tipo: 'examinable', id: 'exRayas', examinable: 'rayas_302', x: 9.35, y: 17.03, altura: 0.68 },
    { tipo: 'examinable', id: 'exJuguetes', examinable: 'juguetes_302', x: 13.33, y: 18.82, altura: 0.1 },
    { tipo: 'examinable', id: 'exManilla', examinable: 'manilla_302', x: 13.7625, y: 18.89, altura: 0.0865, rot: -12.6 },
    // La X de cinta roja en el dormitorio del 302, frente a las rayas de estatura (entre la cama y la mesita): aquí
    // se graba la pared del cuarto de Andrés (P3-guion).
    { tipo: 'medicion', id: 'medir302', apartamento: '302', x: 11.5, y: 17.75, accion: 'Grabar la pared del cuarto (quédate quieto)' },
    // Dos pilas: en la mesa de la cocina del 303 y en la mesita del dormitorio del 301.
    { tipo: 'recogible', id: 'pilas1', objeto: 'pilas', x: 19.2, y: 2.4, altura: 0.761 },
    { tipo: 'recogible', id: 'pilas2', objeto: 'pilas', x: 8.5, y: 1.3, altura: 0.541 },
  ],

  puntosControl: {
    escalera: { x: 2.2, y: 10.5, angulo: -90 },
    // En el cuarto pequeño del 302, mirando hacia la silla y el cuaderno.
    cuarto302: { x: 16.3, y: 17.5, angulo: -90 },
    // Junto a la X del dormitorio, mirando las rayas: si muero en el pasillo, vuelvo a pocos pasos de él.
    dormitorio302: { x: 11.5, y: 17.4, angulo: 180 },
  },

  // Lo que se recoge y se lanza (M39, mundo/sueltos/): contra los muros, fuera del paso y de las puertas. En la versión publicada no está.
  ...(CON_NOVEDADES
    ? {
        sueltos: [
          { tipo: 'lata', x: 12.78, y: 10.84 }, // en el pasillo, caída de la bolsa
          { tipo: 'botella', x: 24.02, y: 10.17 }, // en el pasillo, al otro lado
          { tipo: 'botella', x: 16.26, y: 8.74 }, // en el rincón del 303
          { tipo: 'botella', x: 20.72, y: 3.72 }, // en la cocina del 303
          { tipo: 'lata', x: 20.72, y: 15.73 }, // al fondo del 302
        ] as const,
      }
    : {}),

  guaridaEntidad: { x: 14, y: 4.5 },

  // El cuarto de servicio está tapiado: ella tampoco sale ahí.
  zonasCerradas: [{ cuartos: ['servicio'] }],

  viento: { x: 2.5, y: 12 },

  // Lo que nadie pisa: los golpes al llegar, su cinta, ella esperando en el pasillo y el final (M25).
  escenas: [['llego:piso3', 'golpe:llegada'], ['medido:302', 'cinta:302'], ['cinta:302', 'pasillo:302'], ['final:piso3', 'reja:piso2']],

  // --- El edificio recuerda (M25): lo que quedó de un niño que no podía hacer ruido ---
  recuerdos: {
    termina: 'final:piso3',
    // El piso del dormitorio está vencido hacia el muro donde lo medían.
    canica: {
      cuarto: 'dormitorio302',
      x: 9.3,
      y: 17.95,
      desde: 'golpe:llegada',
      fondo: { cara: '+z', x: 11.5, y: 17 },
      estorban: [[13.05, 18.74, 13.79, 19], [9.9, 18.79, 10.06, 18.97]],
      empujar: 'Empujar la canica',
      suena: 'algo pequeño rueda por el piso',
      cae: 'algo cae rebotando por dentro del muro',
      dice: { siempre: 'Siempre termina contra la misma pared.', devuelta: 'Me la devolvió.' },
    },
    cajita: {
      mueble: 'cajita302',
      dar: 'Darle cuerda a la caja de música',
      parar: 'Detener la caja de música',
      lee: {
        suena: '[Una caja de música. Le falta una nota]',
        sola: '[La caja de música se detiene sola]',
        tararea: 'alguien tararea la nota que falta, dentro del muro',
        nadie: 'una caja de música: tres notas, y nada',
      },
      dice: { nota: 'Esa nota no salió de la caja.', sabe: 'Se la sabe.', historia: 'Ahora no. Tengo que salir de aquí.' },
    },
    // El reloj de doña Inés: se quedó sin cuerda a las dos y cincuenta y ocho. Las tres están anotadas en su cuaderno (M26).
    hora: {
      reloj: 'reloj301',
      tele: 'tele301',
      parado: 178.4,
      hora: 180,
      campanadas: 3,
      muro: { x: 9.6, y: 4.9, altura: 1.35 },
      cuerda: 'Darle cuerda al reloj',
      mirar: 'Mirar el reloj',
      voz: 'Una voz de mujer, detrás del reloj: «Mijo... Ya me metí.»',
      lee: {
        anda: '[El reloj vuelve a andar]',
        hora: 'el reloj de la sala da las tres',
        demas: 'un golpe más, dentro del muro',
        asoma: 'el televisor se prende solo, un momento',
        tele: 'el televisor del 301 se prende solo, a todo volumen',
      },
      dice: {
        anda: 'Falta poco para las tres.',
        hora: 'Se paró en las tres en punto.',
        historia: 'Ahora no. Tengo que salir de aquí.',
        tele: 'Esta vez lo subió por mí.',
      },
    },
    // Andrés (M27). «Si es así, por partes, soy yo»: en el muro donde lo medían, muy abajo. Es donde se para la canica.
    voz: {
      bandera: CORO.andres,
      manera: ANDRES,
      desde: 'golpe:llegada',
      cuarto: 'dormitorio302',
      cara: '+z',
      x: 11.5,
      y: 17,
      altura: 0.64,
      lasca: 0xa9b3a4,
      lee: { suena: 'dos golpes muy abajo, y al rato otro, detrás de la pared', contesta: 'un golpecito, muy abajo' },
      dice: { oye: 'Por partes. Así golpeaba Andrés.', contesta: 'Él sí sabe contar.' },
    },
    contesta: CONTESTA,
    // Aquí quien toca es bajito. No dice nada.
    mirilla: {
      visita: { desde: 'averiguo:piso3', golpes: 'unos golpecitos en la puerta, muy abajo', altura: 0.7 },
      frente: { tipo: 'carrito', lejos: 0.62, giro: 0.6 },
      luces: ['pasillo1', 'pasillo2', 'pasillo3', 'pasillo4', 'pasillo5'],
    },
  },

  // --- El cuarto de Andrés (M25) ---
  estrellas: ESTRELLAS_302,
  marcas: [
    // El 301 (M26): el agua que baja del 401 y la humedad del piso; el papel, soltándose en los rincones.
    { tipo: 'gotera', cara: 'techo', x: 11.6, y: 7.8, ancho: 1.5, alto: 1.2, giro: 34 },
    { tipo: 'grieta', cara: 'techo', x: 7.8, y: 6.9, ancho: 2.2, alto: 0.9, giro: 12 },
    { tipo: 'humedad', cara: '+z', x: 9.4, y: 5, altura: 0.42, ancho: 1.7, alto: 0.84 },
    { tipo: 'humedad', cara: '-z', x: 12.2, y: 9, altura: 0.4, ancho: 1.6, alto: 0.8 },
    { tipo: 'chorreo', cara: '-z', x: 11.8, y: 9, altura: 2.1, ancho: 0.8, alto: 1.2 },
    { tipo: 'descascarado', cara: '+z', x: 7.75, y: 5, altura: 1.9, ancho: 0.6, alto: 0.55, giro: 12 },
    { tipo: 'descascarado', cara: '+x', x: 5, y: 7.9, altura: 1.4, ancho: 0.6, alto: 0.6, giro: -20 },
    { tipo: 'moho', cara: '+x', x: 5, y: 5.4, altura: 2.2, ancho: 1.0, alto: 0.8 },
    { tipo: 'gotera', cara: 'techo', x: 8.2, y: 3.1, ancho: 1.1, alto: 1.0, giro: 10 },
    { tipo: 'humedad', cara: '+z', x: 7.4, y: 1, altura: 0.42, ancho: 1.4, alto: 0.84 },
    { tipo: 'moho', cara: '-x', x: 13, y: 1.6, altura: 2.1, ancho: 1.2, alto: 0.9 },
    // El agua que baja del 402, la humedad que sube del piso y el papel que se soltó. Nada sobre las rayas de estatura.
    { tipo: 'gotera', cara: 'techo', x: 12.7, y: 18.2, ancho: 1.2, alto: 1.1, giro: 20 },
    { tipo: 'grieta', cara: 'techo', x: 10.9, y: 17.7, ancho: 1.7, alto: 0.8, giro: -24 },
    { tipo: 'chorreo', cara: '-z', x: 13.55, y: 19, altura: 2.1, ancho: 0.8, alto: 1.2 },
    { tipo: 'humedad', cara: '-z', x: 9.2, y: 19, altura: 0.4, ancho: 1.8, alto: 0.8 },
    { tipo: 'humedad', cara: '-x', x: 14, y: 17.7, altura: 0.42, ancho: 1.3, alto: 0.84 },
    { tipo: 'humedad', cara: '+x', x: 8, y: 18.5, altura: 0.4, ancho: 1.1, alto: 0.8 },
    { tipo: 'moho', cara: '-z', x: 8.45, y: 19, altura: 2.3, ancho: 1.0, alto: 0.7 },
    { tipo: 'descascarado', cara: '-x', x: 14, y: 18.55, altura: 1.75, ancho: 0.6, alto: 0.55, giro: 12 },
    { tipo: 'descascarado', cara: '-z', x: 11.62, y: 19, altura: 1.9, ancho: 0.5, alto: 0.45, giro: -18 },
    { tipo: 'grieta', cara: '-z', x: 12.9, y: 19, altura: 1.95, ancho: 1.1, alto: 0.6, giro: 8 },
    { tipo: 'hollin', cara: 'techo', x: 11.4, y: 18.0, ancho: 0.8, alto: 0.8 },
    // Donde golpeaba Andrés, a su altura, debajo de las rayas (M27).
    { tipo: 'descascarado', cara: '+z', x: 11.5, y: 17, altura: 0.64, ancho: 0.17, alto: 0.15, giro: 15 },
    { tipo: 'descascarado', cara: '+z', x: 11.39, y: 17, altura: 0.6, ancho: 0.13, alto: 0.12, giro: -70 },
    { tipo: 'descascarado', cara: '+z', x: 11.71, y: 17, altura: 0.67, ancho: 0.14, alto: 0.13, giro: 130 },
  ],
  adornos: [
    // La sala de doña Inés (M26).
    { tipo: 'tapete', cara: 'piso', x: 9.0, y: 6.95, giro: 3 },
    { tipo: 'bordado', cara: '-z', x: 10.9, y: 9, altura: 1.62, giro: -2 },
    { tipo: 'almanaque', cara: '+x', x: 5, y: 6.2, altura: 1.5, giro: 2 },
    { tipo: 'sagradoCorazon', cara: '-x', x: 13, y: 7.2, altura: 1.55, giro: -1.5 },
    { tipo: 'papeles', cara: 'piso', x: 10.9, y: 5.62, giro: 40 },
    { tipo: 'crucifijo', cara: '+z', x: 5.86, y: 1, altura: 1.9 },
    { tipo: 'carpeta', cara: 'piso', x: 8.5, y: 1.3, altura: 0.5405, giro: 12 },
    { tipo: 'pantuflas', cara: 'piso', x: 6.7, y: 1.98, giro: 170 },
    // El piso clausurado: el aviso junto a la escalera, otro en el 302, y la cinta que alguien arrancó de su puerta.
    { tipo: 'avisoClausura', cara: '+z', x: 5.45, y: 10, altura: 1.52, giro: -1.5 },
    { tipo: 'avisoClausura', cara: '-z', x: 13.35, y: 11, altura: 1.5, giro: 2.5 },
    { tipo: 'cintaClausura', cara: '-z', x: 13.98, y: 11, altura: 1.18, largo: 1.5 },
    { tipo: 'umbral', cara: 'piso', x: 10.5, y: 16.96, largo: 0.95 },
    // La cenefa da la vuelta al cuarto a la altura de sus ojos. Donde lo medían, la arrancaron.
    { tipo: 'cenefa', cara: '+z', x: 9.02, y: 17, altura: 0.94, largo: 2.6 },
    { tipo: 'cenefa', cara: '+z', x: 12.92, y: 17, altura: 0.94, largo: 2.72 },
    { tipo: 'cenefa', cara: '-z', x: 11, y: 19, altura: 0.94, largo: 7.76 },
    { tipo: 'cenefa', cara: '+x', x: 8, y: 18, altura: 0.94, largo: 2.56 },
    { tipo: 'cenefa', cara: '-x', x: 14, y: 18, altura: 0.94, largo: 2.56 },
    // Lo midieron acostado: una regla rayada en el muro, a la altura del colchón, desde los pies. Pasa de la almohada, llega
    // al rincón y sigue hacia arriba.
    { tipo: 'regla', cara: '+z', x: 8.83, y: 17, altura: 0.6, largo: 2.12 },
    { tipo: 'regla', cara: '+x', x: 8, y: 17.045, altura: 1.62, giro: 90, largo: 2.08 },
    // Lo que dibujaba, y la lámina de la papelería: al frente de la puerta y junto a la cama.
    { tipo: 'laminaOido', cara: '-z', x: 10.42, y: 19, altura: 1.42, giro: 1.5 },
    { tipo: 'dibujoOreja', cara: '-z', x: 11.02, y: 19, altura: 1.2, giro: -3 },
    { tipo: 'dibujoBocas', cara: '-z', x: 10.98, y: 19, altura: 1.46, giro: 4 },
    { tipo: 'dibujoCama', cara: '-z', x: 9.72, y: 19, altura: 1.22, giro: -5 },
    { tipo: 'repisita', cara: '-z', x: 12.32, y: 19, altura: 0.86 },
    // Planas que salen de debajo del guardaescoba, como si las fueran pasando desde el otro lado.
    { tipo: 'plana', cara: 'piso', x: 11.98, y: 17.07, giro: 8 },
    { tipo: 'plana', cara: 'piso', x: 12.14, y: 17.2, altura: 0.005, giro: -31 },
    { tipo: 'plana', cara: 'piso', x: 11.2, y: 17.12, altura: 0.004, giro: 74 },
  ],
};
