// Aquí está el diseño del vertical slice: Piso 4 del Edificio Almendros.
// Cada carácter de la rejilla es una celda de 1.3 m.
//
// Pensé el piso así:
// - Escalera (oeste): punto de partida, luz de emergencia roja: la única "zona segura". Al sur del
//   descanso se abre el hueco de la escalera (las celdas 'E'): el tramo que baja a la oscuridad está
//   cerrado con una reja y una cadena, y el que sube al 5, tapado con tablas y escombros. Por ahí no se
//   pasa (todavía): las celdas 'E' bloquean como un muro, pero se ve y se oye a través de ellas.
// - Pasillo largo y estrecho: una sola línea de visión, oscuro, sin escapatoria lateral.
// - Ascensor (la 'A', al sur del pasillo junto a la escalera): muerto hasta abrir la reja de la escalera. Entonces
//   se pone en marcha solo, y desde ahí es la otra forma de ir y venir: rápida, pero se oye en todo el edificio.
// - 401 (norte-oeste): la lámpara está encendida... en un edificio sin luz. Nadie sabe por qué.
// - 403 (norte-este): el estudio del vecino que grababa las paredes.
// - 402 (sur): cerrado con llave. Todos los muebles cubiertos. El final.
// - Cuarto de servicio (este): callejón sin salida con el tablero eléctrico.
// - Entre el 401 y el 403 hay tres celdas de muro macizo: "el hueco",
//   un espacio que no debería existir (reservado para la siguiente fase).
import { CON_NOVEDADES } from '../../config/Novedades';
import type { DefMapa } from '../../mundo/datos/TiposMapa';
import { CONTESTA, CORO, ROSALBA } from '../coro';

export const MAPA_PISO_4: DefMapa = {
  nombre: 'Edificio Almendros — Piso 4',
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
    '#...........................P..#', // 10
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
    { id: 'pasillo', nombre: 'Pasillo', x0: 4, y0: 10, x1: 27, y1: 10, reverb: 'pasillo', pared: 'pintura', piso: 'granito', paso: true },
    // Sus pasos suenan a granito, pero ELLA los oye como cuando era parqué (`ruidoPasos` 1.1): el cambio de piso de M17
    // no la hace más sorda. `claridad`: el dormitorio y el baño no tienen lámpara; se distinguen las siluetas (M18).
    // El 401 es antiguo (M17): papel de colgadura sobre ladrillo, baldosa de granito (desde M17 también suena a
    // granito: antes era parqué), azulejo roto y techo descascarado. Es la referencia para los otros pisos.
    { id: 'sala401', nombre: 'Sala del 401', x0: 5, y0: 5, x1: 12, y1: 8, reverb: 'sala', pared: 'papel', piso: 'granito', apartamento: '401', antiguo: true, claridad: 1.8, ruidoPasos: 1.1 },
    { id: 'dormitorio401', nombre: 'Dormitorio del 401', x0: 5, y0: 1, x1: 8, y1: 3, reverb: 'habitacion', pared: 'papel', piso: 'granito', apartamento: '401', antiguo: true, claridad: 17, ruidoPasos: 1.1 },
    { id: 'bano401', nombre: 'Baño del 401', x0: 10, y0: 1, x1: 12, y1: 3, reverb: 'bano', pared: 'azulejo', piso: 'azulejo', apartamento: '401', antiguo: true, claridad: 18 },
    // El 403 (M24) es de un fumador que tapó las ventanas y vivió pegado a los muros: papel amarillo de humo, cubetas de
    // huevos en el estudio y vasos pegados a la pared del hueco. Suena igual que siempre (papel, parqué y azulejo).
    { id: 'sala403', nombre: 'Sala del 403', x0: 16, y0: 5, x1: 26, y1: 8, reverb: 'sala', pared: 'papel', piso: 'parque', apartamento: '403', antiguo: true, tono: 'humo', claridad: 20 },
    { id: 'cocina403', nombre: 'Cocina del 403', x0: 16, y0: 1, x1: 20, y1: 3, reverb: 'bano', pared: 'azulejo', piso: 'azulejo', apartamento: '403', antiguo: true, claridad: 20 },
    { id: 'estudio403', nombre: 'Estudio del 403', x0: 22, y0: 1, x1: 26, y1: 3, reverb: 'habitacion', pared: 'papel', piso: 'parque', apartamento: '403', antiguo: true, tono: 'humo', claridad: 22 },
    // El 402 (M19) también es antiguo, pero no se parece al 401: papel frío, parqué apagado y nada en las paredes. Lo
    // desmontaron a la carrera. Suena igual que siempre (papel, pintura y parqué) y es el más oscuro del piso.
    { id: 'sala402', nombre: 'Sala del 402', x0: 8, y0: 12, x1: 20, y1: 15, reverb: 'sala', pared: 'papel', piso: 'parque', apartamento: '402', antiguo: true, tono: 'frio', claridad: 38 },
    { id: 'dormitorio402', nombre: 'Dormitorio del 402', x0: 8, y0: 17, x1: 13, y1: 18, reverb: 'habitacion', pared: 'papel', piso: 'parque', apartamento: '402', antiguo: true, tono: 'frio', claridad: 40 },
    { id: 'cuarto402', nombre: 'Cuarto pequeño del 402', x0: 15, y0: 17, x1: 20, y1: 18, reverb: 'habitacion', pared: 'pintura', piso: 'parque', apartamento: '402', antiguo: true, tono: 'frio', claridad: 40 },
    { id: 'servicio', nombre: 'Cuarto de servicio', x0: 29, y0: 8, x1: 30, y1: 12, reverb: 'ducto', pared: 'concreto', piso: 'concreto' },
    // La cabina del ascensor (la 'A'): una caja de acero de una celda. No es un cuarto de paso: quedarse ahí con las
    // puertas abiertas cuenta como esconderse, y ella puede entrar.
    { id: 'ascensor', nombre: 'Ascensor', x0: 5, y0: 11, x1: 5, y1: 11, reverb: 'bano', pared: 'concreto', piso: 'concreto' },
  ],

  puertas: [
    { id: 'p401', x: 7, y: 9, abreHacia: 'n', mirilla: 1.42 },
    { id: 'p403', x: 20, y: 9, abreHacia: 'n', mirilla: 1.42 },
    { id: 'p402', x: 14, y: 11, abreHacia: 's', llave: 'llave_402', mirilla: 1.42 },
    { id: 'pServicio', x: 28, y: 10, abreHacia: 'e' },
    { id: 'pDormitorio401', x: 6, y: 4, abreHacia: 'n', abierta: true },
    { id: 'pBano401', x: 11, y: 4, abreHacia: 'n' },
    { id: 'pCocina403', x: 18, y: 4, abreHacia: 'n', abierta: true },
    { id: 'pEstudio403', x: 24, y: 4, abreHacia: 'n' },
    { id: 'pDormitorio402', x: 10, y: 16, abreHacia: 's' },
    { id: 'pCuarto402', x: 18, y: 16, abreHacia: 's' },
  ],

  lamparas: [
    // La luz de emergencia de la escalera funciona con batería: la única luz "segura".
    { id: 'emergencia', x: 2.5, y: 8.15, altura: 2.3, tipo: 'emergencia', circuito: 'emergencia', estado: 'encendida', color: 0xff3322, intensidad: 1.3 },
    { id: 'pasillo1', x: 6.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'apagada' },
    { id: 'pasillo2', x: 11.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'apagada' },
    { id: 'pasillo3', x: 16.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'apagada' },
    { id: 'pasillo4', x: 21.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'apagada' },
    { id: 'pasillo5', x: 26.5, y: 10.5, tipo: 'tubo', circuito: 'general', estado: 'apagada' },
    // Esta lámpara del 401 está encendida sin que haya luz en el edificio.
    { id: 'lampara401', x: 8.5, y: 6.5, tipo: 'bombillo', circuito: 'fantasma', estado: 'parpadeante', color: 0xffc98a, intensidad: 1.6 },
    { id: 'lampara403', x: 21.5, y: 6.5, tipo: 'bombillo', circuito: 'general', estado: 'apagada' },
    { id: 'lamparaEstudio', x: 24.5, y: 2.2, tipo: 'bombillo', circuito: 'general', estado: 'apagada' },
    { id: 'lampara402', x: 14.5, y: 13.5, tipo: 'bombillo', circuito: 'general', estado: 'rota' },
    { id: 'lamparaServicio', x: 29.9, y: 10.5, tipo: 'bombillo', circuito: 'general', estado: 'apagada', color: 0xd8e4ff },
    // El tubo de la cabina del ascensor: apagado mientras el ascensor está muerto (ver luzPorBandera del paquete).
    { id: 'luzAscensor', x: 5.5, y: 11.5, tipo: 'tubo', circuito: 'ascensor', estado: 'apagada', color: 0xe4ecff, intensidad: 1.1 },
  ],

  muebles: [
    // Escalera
    // (La baranda del hueco ya no es un mueble: la arma el constructor de la escalera en el borde.)
    { tipo: 'caja', x: 1.5, y: 8.6 },
    // Pasillo
    { tipo: 'bolsa', x: 26.7, y: 10.25 },
    { tipo: 'bolsa', x: 17.3, y: 10.75, rot: 40 },
    // Sala 401
    // El sofá va al ESTE de la puerta: en x 6.9 tapaba el vano (dejaba 23 cm de paso y el
    // jugador mide 56 cm) y el 401 era imposible de entrar. Aquí queda detrás de la X de medición.
    // Sin sábana, con el respaldo contra la pared sur, mirando al televisor (antes estaba de cara a la pared y
    // cubierto, y la sábana escondía el error). El modelo realista se encaja en su mismo hueco: misma colisión.
    { tipo: 'sofa', x: 9.4, y: 8.65, rot: 180, modelo: 'sofa_01' },
    // El televisor de tubo contra la pared norte, frente al sofá, a la derecha del cuadro: encendido en un edificio
    // sin luz (mundo/Televisor.ts). Lejos de las dos puertas del fondo y de la mesa de la radio.
    { tipo: 'televisor', x: 9.9, y: 5.2, modelo: 'television_02', encendido: true },
    // La mesa de comedor de doña Rosalba, a lo largo (2,26 m de norte a sur), con su mantel de cuadros arrugado en el
    // extremo que da a la entrada. Encima, la radio, las pilas y su grabadora de casete ("Si hablo, al rato lo
    // repite"): lo que usaba para oírlo. Deja 23 cm a cada lado del jugador en el paso del oeste, hacia el dormitorio.
    { tipo: 'mesaComedor', x: 7.4, y: 6.1, rot: 90, modelo: 'mesa_comedor_01', id: 'mesa401' },
    { tipo: 'grabadora', x: 7.577, y: 6.269, altura: 0.81, rot: -20, modelo: 'grabadora_01', id: 'grabadora401' },
    // El reloj de pie contra la pared oeste, mirando la sala: camina, suena y a veces se detiene (mundo/Reloj.ts).
    { tipo: 'reloj', x: 5.172, y: 7.3, rot: 90, modelo: 'reloj_pie_01', id: 'reloj401' },
    { tipo: 'silla', x: 10.6, y: 6.1, cubierto: true, id: 'silla401', movible: true },
    { tipo: 'armario', x: 12.45, y: 5.5, rot: -90, cubierto: true },
    { tipo: 'cuadro', x: 9, y: 5.02 },
    // El teléfono (M23), en su mesita contra la pared este: detrás hay cuatro metros de muro, los del diario. El cable
    // cuelga cortado. Queda lejos de la puerta, de la X de medición y de los pasos hacia el dormitorio y el baño.
    { tipo: 'mesita', x: 12.83, y: 8.05, rot: -90 },
    {
      tipo: 'telefono', x: 12.81, y: 8.05, altura: 0.54, rot: -90, modelo: 'telefono_01', id: 'telefono401',
      telefono: {
        numero: '117',
        papel: 'En el papel, con letra temblorosa: «117 y colgar. Suena solo. Él viene a contestar.»',
        marcar: 'Marcar 117 y colgar',
      },
    },
    // Dormitorio 401
    // La cama gótica, con la cabecera alta contra la pared norte; la mesita a su derecha (con el diario y la llave del
    // 402), y del otro lado, en el rincón, una silla de ruedas vacía de cara a la pared. Las rutas de las pruebas
    // (la de la llave pasa entre la cama y el armario) quedan con 40 cm o más de holgura.
    { tipo: 'camaGotica', x: 6.73, y: 1.81, modelo: 'cama_gotica_01', id: 'cama401' },
    { tipo: 'mesita', x: 7.56, y: 1.3 },
    { tipo: 'sillaRuedas', x: 5.5, y: 1.923, rot: 165, modelo: 'silla_ruedas_01', id: 'sillaRuedas401' },
    { tipo: 'armario', x: 8.55, y: 3.0, rot: -90 },
    // Contra la pared del cuarto que da al muro de las tres celdas: una ratonera armada, con el queso ya viejo. Ella
    // también creyó, al principio, que eran ratas.
    { tipo: 'ratonera', x: 8.938, y: 3.731, rot: 8, modelo: 'ratonera_01', id: 'ratonera401' },
    // Baño 401
    // La tina a lo largo del muro del fondo, bajo la frase, con la cabecera (y su llave que gotea) al oeste; el inodoro
    // contra el muro este y el lavamanos con su espejo contra el oeste. El centro, desde la puerta, queda libre.
    { tipo: 'tina', x: 11.5, y: 1.31, rot: 90, gotea: true, id: 'tina401' },
    { tipo: 'inodoro', x: 12.735, y: 2.75, rot: -90 },
    { tipo: 'lavamanos', x: 10.175, y: 2.6, rot: 90 },
    { tipo: 'espejo', x: 10.002, y: 2.6, altura: 1.52, rot: 90 },
    // Sala 403
    { tipo: 'caja', x: 16.6, y: 5.6 },
    { tipo: 'caja', x: 17.4, y: 5.5, rot: 15 },
    { tipo: 'caja', x: 16.6, y: 6.5, rot: -10 },
    { tipo: 'sofa', x: 22, y: 8.4, cubierto: true },
    { tipo: 'mesa', x: 25.4, y: 6, cubierto: true },
    // Donde se sentaba a escuchar: de cara al muro de las tres celdas, con la oreja a la altura de los vasos.
    { tipo: 'butaco', x: 16.62, y: 7.75, rot: -90, modelo: 'butaco_metal_01', id: 'butaco403' },
    // Cocina 403
    { tipo: 'nevera', x: 16.5, y: 1.45 },
    { tipo: 'estufa', x: 17.75, y: 1.265, modelo: 'estufa_01', id: 'estufa403' },
    { tipo: 'mesa', x: 19.2, y: 2.4 },
    // Estudio 403
    { tipo: 'escritorioMetal', x: 24.5, y: 1.38, modelo: 'escritorio_metal_01', id: 'escritorio403' },
    { tipo: 'silla', x: 24.5, y: 2.5, rot: 180 },
    { tipo: 'estanteMetal', x: 26.755, y: 2.5, rot: -90, modelo: 'estante_metal_01', id: 'estante403' },
    // Sala 402: todo cubierto. Una de las sábanas tiene forma de persona.
    { tipo: 'sofa', x: 10, y: 12.4, cubierto: true },
    { tipo: 'sillon', x: 8.6, y: 14, rot: 90, cubierto: true },
    {
      tipo: 'mesa', x: 12.5, y: 14.2, cubierto: true, id: 'mesa402',
      // Meterse debajo (mundo/Escondite.ts). Es de lo nuevo (config/Novedades.ts): en la versión publicada este dato no existe.
      ...(CON_NOVEDADES ? { escondite: { id: 'escondite402', tapado: 0.55, cierra: ['medido:402'], noEntre: ['tablero_activado', 'apagon_pasillo'] as const } } : {}),
    },
    { tipo: 'televisor', x: 19.5, y: 12.6, cubierto: true },
    // Cuando no la miran, a veces amanece en otro sitio (mundo/FiguraInquieta.ts): contra el muro norte, en el rincón de
    // la gotera o junto a la entrada. Todos dejan libres las puertas, la X, la mesa y el paso a los cuartos.
    {
      tipo: 'figura', x: 17.5, y: 14.6, rot: 200, id: 'figura402', movible: true, cubierto: true,
      sitios: [{ x: 16.6, y: 12.5, rot: 325 }, { x: 20.4, y: 14.4, rot: 268 }, { x: 13.0, y: 12.5, rot: 30 }],
    },
    // Dormitorio 402
    // La cama con la cabecera contra la pared oeste: en x 9.6 invadía la entrada (8 cm de holgura).
    { tipo: 'cama', x: 8.9, y: 17.8, rot: 90, cubierto: true },
    { tipo: 'mesita', x: 12.6, y: 17.3 },
    // Cuarto 402: una silla sola mirando la pared.
    { tipo: 'silla', x: 18.2, y: 18.4, rot: 0, id: 'sillaCuarto402', movible: true },
    // Cuarto de servicio
    { tipo: 'tuberia', x: 29.2, y: 8.2 },
    { tipo: 'tuberia', x: 29.5, y: 8.2 },
    { tipo: 'tuberia', x: 29.2, y: 12.8 },
  ],

  interactuables: [
    { tipo: 'documento', id: 'docOrden', documento: 'orden_trabajo', x: 1.5, y: 8.6, altura: 0.56 },
    { tipo: 'documento', id: 'docDiario', documento: 'diario_rosalba', x: 7.56, y: 1.3, altura: 0.56 },
    { tipo: 'documento', id: 'docCinta403', documento: 'cinta_403', x: 24.9, y: 1.45, altura: 0.79 },
    { tipo: 'documento', id: 'docCarta402', documento: 'carta_402', x: 12.6, y: 17.3, altura: 0.56 },
    // Donde Hernando creía que estaba la llave del 402, la nota de M.: la llave volvió al 401.
    { tipo: 'documento', id: 'docNotaEscritorio', documento: 'nota_escritorio', x: 24.1, y: 1.5, altura: 0.79 },
    // La llave del 402, en la mesita de doña Rosalba, junto a su diario. Aparece al leer la nota (estaba en el cajón).
    { tipo: 'recogible', id: 'llave402', objeto: 'llave_402', x: 7.48, y: 1.44, altura: 0.56, aparece: 'leyo:nota_escritorio' },
    // La llave del candado de la escalera, en el piso bajo la silla que mira la pared: quien contaba los días
    // la tenía y no alcanzó a usarla. Aparece con el final (antes de medir el 402 no está).
    { tipo: 'recogible', id: 'llaveEscalera', objeto: 'llave_escalera', x: 18.2, y: 18.42, altura: 0.02, aparece: 'medido:402' },
    // Sobre el mantel (a 0,81 m: medido con rayos sobre el modelo, donde la tela está lisa).
    { tipo: 'recogible', id: 'pilas1', objeto: 'pilas', x: 7.4, y: 6.1, altura: 0.81 },
    // Lo que doña Rosalba dejó pegado junto a la puerta: cerrar, no abrir, no mirar (M25, la mirilla).
    { tipo: 'examinable', id: 'exAviso401', examinable: 'aviso_401', x: 6.72, y: 8.985, altura: 1.47 },
    { tipo: 'recogible', id: 'pilas2', objeto: 'pilas', x: 30.3, y: 12.4, altura: 0.02 },
    { tipo: 'recogible', id: 'pilas3', objeto: 'pilas', x: 19.2, y: 2.4, altura: 0.76 },
    { tipo: 'medicion', id: 'medir401', apartamento: '401', x: 9.5, y: 7.2 },
    { tipo: 'medicion', id: 'medir403', apartamento: '403', x: 21.5, y: 6.8 },
    { tipo: 'medicion', id: 'medir402', apartamento: '402', x: 14.5, y: 14.3 },
    { tipo: 'tablero', id: 'tablero', bandera: 'tablero_activado', x: 30.93, y: 9.5, altura: 1.45, rot: -90 },
    { tipo: 'radio', id: 'radio401', x: 7.5, y: 5.846, altura: 0.81, rot: 20 },
    // Lo que cae en el estudio vacío del 403 (ver `recuerdos.caida`): junto al estante, a la vista desde la puerta.
    { tipo: 'recogible', id: 'cintaSanGabriel', objeto: 'cinta_san_gabriel', x: 25.55, y: 2.95, altura: 0.003, rot: 55, aparece: 'recuerdo:cinta' },
  ],

  puntosControl: {
    escalera: { x: 2.2, y: 10.5, angulo: -90 },
    sala401: { x: 9.5, y: 7.6, angulo: 180 },
    sala403: { x: 21.5, y: 7.2, angulo: 180 },
    servicio: { x: 29.9, y: 10.5, angulo: 90 },
    // Ya ninguna bandera lleva aquí (la llave del 402 no está en el estudio), pero una partida guardada antes
    // del cambio puede tener este punto: sin él no tendría dónde reaparecer.
    estudio403: { x: 24.5, y: 3.3, angulo: 180 },
    dormitorio401: { x: 7.3, y: 3.3, angulo: 180 },
    // Dentro del 402, junto a la puerta, mirando la sala: el clímax ya no obliga a cruzar medio piso otra vez. Pero
    // solo con su llave: el apagón (que guarda aquí) llega después del tablero, y el tablero va antes que la llave.
    // Sin ella, reaparecer aquí era quedar encerrado (lo encontró un probador el 2026-10-17): vuelvo al tablero.
    sala402: { x: 14.5, y: 12.4, angulo: 0, requiere: 'objeto:llave_402', sino: 'servicio' },
  },

  // Lo que se recoge y se lanza (M39, mundo/sueltos/): contra los muros, fuera del paso y de las puertas. En la versión publicada no está.
  ...(CON_NOVEDADES
    ? {
        sueltos: [
          { tipo: 'botella', x: 17.8, y: 10.84 }, // en el pasillo, al lado de la bolsa
          { tipo: 'lata', x: 11.2, y: 8.8 }, // en el 401, en el piso, después del sofá
          { tipo: 'botella', x: 20.2, y: 1.22 }, // en la cocina del 403, con las otras
          { tipo: 'lata', x: 30.72, y: 12.7 }, // en el cuarto de servicio, junto a las pilas
          { tipo: 'botella', x: 8.72, y: 15.76 }, // en el 402, contra el muro del fondo
        ] as const,
      }
    : {}),

  guaridaEntidad: { x: 14, y: 4.5 },

  // El 402 está cerrado hasta que el jugador lo abre con su llave. Una partida guardada adentro (el apagón) puede cargar con la
  // puerta todavía cerrada: ahí solo la trae el final del piso.
  zonasCerradas: [{ cuartos: ['sala402', 'dormitorio402', 'cuarto402'], puerta: 'p402', salvo: ['climax'] }],

  // En el 402 se oye, detrás del muro, un televisor a todo volumen (la carta: «todos subimos el volumen»).
  rumor: { x: 9.5, y: 11.8, apartamento: '402', termina: 'medido:402' },

  // Lo que el televisor tapaba (M20). En el muro de la sala, donde más se oye el televisor, alguien golpeó durante años
  // para que lo oyeran al lado; y contestaba desde el cuarto pequeño. Une los «tres golpes» del diario del 401 con el
  // casete del 403: él aprendió los golpes, pero no a contar. No abre ni adelanta nada.
  escucha: {
    id: 'golpes_402',
    apartamento: '402',
    termina: 'medido:402',
    oir: { cara: '+z', x: 8.62, y: 12, altura: 1.05, texto: 'Pegar la grabadora al muro' },
    responder: { cara: '+z', x: 15.42, y: 17, altura: 0.95, texto: 'Golpear despacio' },
    papel: {
      cara: '+z',
      x: 15.42,
      y: 17,
      texto: 'Mirar el papel',
      linea: '«Señora Rosalba: él ya se aprendió los tres golpes. Si es así, por partes, soy yo. Él no sabe contar.»',
    },
    dice: {
      llamada: 'algo golpea bajito, detrás del televisor',
      alPegar: 'El televisor queda atrás. Debajo hay algo más.',
      alOir: 'Una mano pequeña. Golpea por grupos, como si contara. Viene del cuarto del pasador.',
      nada: 'Nada. El televisor sigue.',
      baja: 'Alguien bajó el volumen.',
      papel: 'un papel roza el piso',
    },
  },

  // Entre la primera medición y su primer encuentro, y entre el tablero y el apagón, manda el guion.
  escenas: [['medido:401', 'encuentro_pasillo'], ['tablero_activado', 'apagon_pasillo']],

  // Lo que el edificio recuerda (M24, mundo/recuerdos/): lo que el jugador miró, tocó o respiró vuelve distinto. Nada de esto
  // hace falta para terminar el piso.
  recuerdos: {
    termina: 'medido:402',
    foto: {
      cual: 'foto1',
      giro: 1.5,
      dice: [
        'Una familia. Cinco, contando a los niños.',
        'Eran cinco. Estoy seguro de que eran cinco.',
        'Hay alguien detrás de ellos. Antes no estaba.',
        'Soy yo, de espaldas, con los audífonos. ¿Quién tomó esta foto?',
      ],
    },
    // Las pantuflas de doña Rosalba dan, de a un paso, el camino que ella no alcanzó a hacer: hasta la cobija de Andrés.
    zapatos: {
      suena: 'unas pantuflas se arrastran',
      sitios: [
        { x: 7.5, y: 2.2, altura: 0.012, giro: 80 },
        // Frente al sofá, mirando el televisor que nadie encendió.
        { x: 9.35, y: 8.02, giro: 3, dice: 'Esas pantuflas estaban junto a la cama.' },
        { x: 12.3, y: 8.05, giro: -88, dice: 'Como si alguien estuviera contestando el teléfono.' },
        { x: 7.5, y: 8.15, giro: 183, dice: 'Miran hacia la puerta.' },
        { x: 14.5, y: 10.62, altura: 0.006, giro: 178, dice: 'Frente al 402. Hasta aquí llegó.' },
        { x: 15.28, y: 17.98, giro: -130, pide: 'objeto:llave_402', dice: 'Al final sí vino por él.' },
      ],
    },
    espejo: {
      cara: '+x',
      x: 10,
      y: 2.6,
      altura: 1.52,
      dice: { ajeno: 'Ese vaho no es mío.', mano: '[Una mano se apoya en el vidrio, por el otro lado]' },
    },
    luz: { interruptor: 'interruptor1', lampara: 'lampara401', cuarto: 'sala401', dice: ['Igual que lo hice yo.', 'Una de más. Se lo aprende, pero no sabe contar.'] },
    caida: { desde: 'medido:403', bandera: 'recuerdo:cinta', cuarto: 'estudio403', x: 25.55, y: 2.95, suena: 'algo de plástico cae en el estudio' },
    cinta: {
      mueble: 'grabadora401',
      objeto: 'cinta_san_gabriel',
      poner: 'Poner la cinta en la grabadora',
      parar: 'Parar la cinta',
      pasos: [
        // Palabra por palabra, lo que don Gustavo grabó en el 403. La misma noche, a la misma hora.
        { tras: 3.4, texto: 'Una voz de mujer, en la cinta: «Prueba. Catorce de noviembre, once y veinte de la noche. Voy a golpear tres veces.»', dura: 7.5 },
        { tras: 8.6, golpes: 'cinta' },
        { tras: 3.4, golpes: 'muro' },
        { tras: 3.4, texto: 'La voz de mujer, más bajo: «Del otro lado ya no hay clínica. Hay una sala. Se oye un televisor... y alguien está oyendo esta cinta.»', dura: 9.8 },
        { tras: 11.4, texto: 'La misma voz, dentro del muro: «Alguien está oyendo esta cinta.»', dura: 3.6, muro: true },
      ],
      dice: {
        corre: '[La cinta corre. Un pasillo muy largo, vacío]',
        sola: '[La cinta se detiene sola]',
        fin: 'La misma noche. La misma hora. Otro edificio.',
        telefono: 'Con ese teléfono no voy a oír nada.',
        historia: 'Después. Volvió la luz: primero, el 402.',
      },
    },
    // Doña Rosalba (M27). «Golpeé tres veces en la pared del cuarto y paró», dice su diario: es esta pared, y ahora es ella.
    voz: {
      bandera: CORO.rosalba,
      manera: ROSALBA,
      desde: 'medido:401',
      cuarto: 'dormitorio401',
      cara: '-x',
      x: 9,
      y: 2.1,
      altura: 1.2,
      lasca: 0xb3a890,
      lee: { suena: 'tres golpes pasito, con los nudillos, detrás de la pared', contesta: 'un golpe, uno solo, detrás de la pared' },
      dice: { oye: 'Esto sí tiene nudillos.', contesta: 'Paró. Solo quería que le contestaran.' },
    },
    contesta: CONTESTA,
    // «Ella golpea con los nudillos», dice don Gustavo en su casete. Y del papel del 402: él ya se aprendió los tres golpes.
    // Quién toca no se dice nunca. Lo que hay frente a la puerta son las pantuflas de Rosalba, sin nadie adentro.
    mirilla: {
      visita: {
        desde: 'encuentro_pasillo',
        golpes: 'tres golpes en la puerta, con los nudillos',
        altura: 1.3,
        voz: 'Una voz de mujer, detrás de la puerta: «No mire por la mirilla. Por favor, no mire.»',
        despues: 'La voz de mujer, dentro del muro: «Le dije que no mirara.»',
      },
      frente: { tipo: 'pantuflas', lejos: 0.5 },
      luces: ['pasillo1', 'pasillo2', 'pasillo3', 'pasillo4', 'pasillo5'],
    },
  },

  // El viento sube desde abajo por el hueco de la escalera (en medio del pozo, no en el borde).
  viento: { x: 2.5, y: 12 },

  // Las marcas del tiempo en el 401 (M17). Muros de la sala: oeste x = 5 (+x), este x = 13 (-x), norte y = 5 (+z),
  // sur y = 9 (-z). Del dormitorio: oeste x = 5, este x = 9, norte y = 1, sur y = 4. Del baño: oeste x = 10,
  // este x = 13, norte y = 1, sur y = 4. El agua viene del baño: la esquina de la sala que da a él es la peor.
  marcas: [
    // Sala: una gotera vieja en el techo junto al baño, el agua que bajó por el muro y la humedad que sube del piso.
    { tipo: 'gotera', cara: 'techo', x: 12.35, y: 5.75, ancho: 1.3, alto: 1.1, giro: 15 },
    { tipo: 'chorreo', cara: '+z', x: 12.45, y: 5, altura: 2.05, ancho: 0.9, alto: 1.3 },
    { tipo: 'humedad', cara: '+z', x: 12.5, y: 5, altura: 0.42, ancho: 1.05, alto: 0.84 },
    { tipo: 'humedad', cara: '-x', x: 13, y: 6.4, altura: 0.45, ancho: 1.9, alto: 0.9 },
    { tipo: 'grieta', cara: '+x', x: 5, y: 6.4, altura: 2.15, ancho: 1.4, alto: 0.7, giro: -12 },
    { tipo: 'grieta', cara: 'techo', x: 9.8, y: 7.2, ancho: 1.8, alto: 0.9, giro: 30 },
    { tipo: 'moho', cara: '-z', x: 5.55, y: 9, altura: 2.35, ancho: 0.9, alto: 0.7 },
    // Donde el agua soltó el papel: junto a la humedad del rincón del baño, detrás del sofá, sobre el reloj y en el
    // techo alrededor de la gotera y del bombillo.
    { tipo: 'descascarado', cara: '+z', x: 12.2, y: 5, altura: 0.95, ancho: 0.75, alto: 0.7, giro: 10 },
    { tipo: 'descascarado', cara: '-x', x: 13, y: 7.3, altura: 1.6, ancho: 0.6, alto: 0.55, giro: -25 },
    { tipo: 'descascarado', cara: '-z', x: 9.9, y: 9, altura: 1.35, ancho: 0.55, alto: 0.5, giro: 40 },
    { tipo: 'descascarado', cara: '+x', x: 5, y: 7.0, altura: 2.45, ancho: 0.6, alto: 0.45, giro: 5 },
    { tipo: 'descascarado', cara: '+z', x: 7.9, y: 5, altura: 2.4, ancho: 0.5, alto: 0.4, giro: -15 },
    { tipo: 'descascarado', cara: 'techo', x: 12.0, y: 6.3, ancho: 0.9, alto: 0.8, giro: 30 },
    { tipo: 'descascarado', cara: 'techo', x: 8.0, y: 7.1, ancho: 0.7, alto: 0.6, giro: -10 },
    { tipo: 'descascarado', cara: 'techo', x: 10.6, y: 7.9, ancho: 0.6, alto: 0.6, giro: 75 },
    // Dormitorio: otra gotera, humedad detrás de la cama, moho en el rincón y una grieta que baja.
    { tipo: 'gotera', cara: 'techo', x: 6.2, y: 1.7, ancho: 1.0, alto: 0.9, giro: -20 },
    { tipo: 'humedad', cara: '+z', x: 6.0, y: 1, altura: 0.4, ancho: 1.5, alto: 0.8 },
    { tipo: 'moho', cara: '+x', x: 5, y: 1.55, altura: 2.3, ancho: 0.8, alto: 0.8 },
    { tipo: 'grieta', cara: '-x', x: 9, y: 2.2, altura: 1.6, ancho: 1.2, alto: 0.8, giro: 70 },
    // Donde le contestaba, con los nudillos: tres marcas a la altura de su mano (M27).
    { tipo: 'descascarado', cara: '-x', x: 9, y: 2.1, altura: 1.2, ancho: 0.2, alto: 0.18, giro: 20 },
    { tipo: 'descascarado', cara: '-x', x: 9, y: 2.21, altura: 1.24, ancho: 0.15, alto: 0.14, giro: 100 },
    { tipo: 'descascarado', cara: '-x', x: 9, y: 1.99, altura: 1.17, ancho: 0.14, alto: 0.15, giro: -50 },
    { tipo: 'descascarado', cara: '+z', x: 5.5, y: 1, altura: 1.05, ancho: 0.65, alto: 0.6, giro: -8 },
    { tipo: 'descascarado', cara: '-z', x: 5.8, y: 4, altura: 1.9, ancho: 0.5, alto: 0.45, giro: 20 },
    { tipo: 'descascarado', cara: 'techo', x: 6.6, y: 1.5, ancho: 0.7, alto: 0.6, giro: 50 },
    // Baño: moho en el techo y en el rincón, el chorreo sobre el azulejo y la humedad abajo.
    { tipo: 'moho', cara: 'techo', x: 12.55, y: 1.45, ancho: 1.1, alto: 1.1 },
    { tipo: 'moho', cara: '-x', x: 13, y: 1.5, altura: 2.2, ancho: 0.9, alto: 0.9 },
    // Lejos de la frase «NO LE CONTESTE» (x 11.5, a 1.5 m): nada del desgaste debe taparla.
    { tipo: 'chorreo', cara: '+z', x: 12.55, y: 1, altura: 2.0, ancho: 0.7, alto: 1.4 },
    { tipo: 'humedad', cara: '+x', x: 10, y: 2.5, altura: 0.45, ancho: 1.6, alto: 0.9 },
    // El 402 (M19). Muros de la sala: oeste x = 8, este x = 21, norte y = 12, sur y = 16. Dormitorio: x de 8 a 14, y de
    // 17 a 19. Cuarto pequeño: x de 15 a 21. Los descascarados chicos y redondos, a la altura del pecho, son golpes.
    { tipo: 'descascarado', cara: '+z', x: 12.95, y: 12, altura: 1.32, ancho: 0.44, alto: 0.4, giro: 12 },
    { tipo: 'descascarado', cara: '+z', x: 12.6, y: 12, altura: 1.47, ancho: 0.32, alto: 0.3, giro: 70 },
    { tipo: 'descascarado', cara: '-z', x: 16.9, y: 16, altura: 1.28, ancho: 0.46, alto: 0.42, giro: -20 },
    { tipo: 'descascarado', cara: '-x', x: 21, y: 14.2, altura: 1.4, ancho: 0.42, alto: 0.4, giro: 160 },
    { tipo: 'descascarado', cara: '-x', x: 14, y: 17.55, altura: 1.25, ancho: 0.42, alto: 0.38, giro: 35 },
    // A la altura de un niño, junto al televisor de al lado: donde golpeaba para que lo oyeran (M20). Y donde contestaba.
    { tipo: 'descascarado', cara: '+z', x: 8.62, y: 12, altura: 1.05, ancho: 0.3, alto: 0.3, giro: 25 },
    { tipo: 'descascarado', cara: '+z', x: 15.42, y: 17, altura: 0.95, ancho: 0.28, alto: 0.28, giro: -40 },
    { tipo: 'grieta', cara: '+z', x: 12.75, y: 12, altura: 1.6, ancho: 1.1, alto: 0.7, giro: 25 },
    { tipo: 'grieta', cara: 'techo', x: 15.6, y: 14.1, ancho: 2.2, alto: 1.0, giro: -15 },
    { tipo: 'gotera', cara: 'techo', x: 19.8, y: 15.1, ancho: 1.3, alto: 1.2, giro: 40 },
    { tipo: 'chorreo', cara: '-x', x: 21, y: 15.2, altura: 2.0, ancho: 0.9, alto: 1.4 },
    { tipo: 'humedad', cara: '-x', x: 21, y: 15.1, altura: 0.45, ancho: 1.7, alto: 0.9 },
    { tipo: 'humedad', cara: '+x', x: 8, y: 13.4, altura: 0.5, ancho: 2.1, alto: 1.0 },
    { tipo: 'moho', cara: '+x', x: 8, y: 12.4, altura: 2.3, ancho: 0.9, alto: 0.8 },
    { tipo: 'hollin', cara: 'techo', x: 9.0, y: 14.0, ancho: 1.1, alto: 1.1 },
    { tipo: 'humedad', cara: '-z', x: 9.3, y: 19, altura: 0.45, ancho: 1.8, alto: 0.9 },
    { tipo: 'grieta', cara: '+x', x: 8, y: 17.9, altura: 1.9, ancho: 1.2, alto: 0.7, giro: 60 },
    // En el cuarto pequeño, el moho llega más abajo que en ningún otro lado (lejos del conteo de la pared sur).
    { tipo: 'moho', cara: '-x', x: 21, y: 18.3, altura: 1.9, ancho: 1.2, alto: 1.4 },
    { tipo: 'humedad', cara: '+z', x: 15.9, y: 17, altura: 0.4, ancho: 1.2, alto: 0.8 },
    { tipo: 'gotera', cara: 'techo', x: 20.2, y: 18.2, ancho: 1.2, alto: 1.1 },
    // El 403 (M24). Muros de la sala: oeste x = 16 (el del hueco), este x = 27, norte y = 5, sur y = 9. Cocina: x de 16 a
    // 21; estudio: x de 22 a 27; las dos, y de 1 a 4. En el muro del hueco el papel está gastado donde apoyaba la cabeza.
    { tipo: 'descascarado', cara: '+x', x: 16, y: 7.78, altura: 1.36, ancho: 0.5, alto: 0.44, giro: 15 },
    { tipo: 'descascarado', cara: '+x', x: 16, y: 7.2, altura: 1.62, ancho: 0.34, alto: 0.32, giro: 80 },
    { tipo: 'humedad', cara: '+x', x: 16, y: 6.6, altura: 0.5, ancho: 2.4, alto: 1.0 },
    { tipo: 'grieta', cara: '+x', x: 16, y: 6.5, altura: 1.9, ancho: 1.5, alto: 0.8, giro: -20 },
    { tipo: 'hollin', cara: 'techo', x: 17.0, y: 7.7, ancho: 1.0, alto: 1.0 },
    { tipo: 'gotera', cara: 'techo', x: 22.6, y: 7.3, ancho: 1.5, alto: 1.3, giro: 25 },
    { tipo: 'grieta', cara: 'techo', x: 19.6, y: 6.8, ancho: 2.0, alto: 1.0, giro: 10 },
    { tipo: 'descascarado', cara: 'techo', x: 23.4, y: 7.8, ancho: 0.8, alto: 0.7, giro: 40 },
    { tipo: 'moho', cara: '-x', x: 27, y: 8.3, altura: 2.2, ancho: 1.1, alto: 1.0 },
    { tipo: 'chorreo', cara: '-z', x: 25.6, y: 9, altura: 2.0, ancho: 0.9, alto: 1.4 },
    { tipo: 'descascarado', cara: '+z', x: 21.6, y: 5, altura: 1.9, ancho: 0.8, alto: 0.7, giro: -12 },
    { tipo: 'hollin', cara: '+z', x: 17.75, y: 1, altura: 1.55, ancho: 1.0, alto: 1.1 },
    { tipo: 'moho', cara: 'techo', x: 19.9, y: 1.8, ancho: 1.4, alto: 1.3 },
    { tipo: 'humedad', cara: '-x', x: 21, y: 2.4, altura: 0.45, ancho: 1.6, alto: 0.9 },
    { tipo: 'hollin', cara: 'techo', x: 24.4, y: 1.9, ancho: 1.5, alto: 1.3 },
    { tipo: 'grieta', cara: '+x', x: 22, y: 2.6, altura: 1.7, ancho: 1.1, alto: 0.8, giro: 65 },
    { tipo: 'humedad', cara: '-z', x: 22.8, y: 4, altura: 0.45, ancho: 1.4, alto: 0.9 },
  ],

  // Las tuberías del baño del 401, por fuera del azulejo (M18): la bajante, el agua de la ducha, la tina y el lavamanos.
  tuberias: [
    // La bajante de hierro del edificio, en el rincón: es "la tubería" de la que todos hablan.
    { puntos: [[12.93, 1.07, 0], [12.93, 1.07, 2.7]], radio: 0.05 },
    // El agua entra por el oeste, recorre el muro y sube a la ducha, a la izquierda de la frase.
    { puntos: [[10.03, 2.2, 0.36], [10.03, 1.03, 0.36], [10.93, 1.03, 0.36], [10.93, 1.03, 2.08], [10.93, 1.26, 2.08], [10.93, 1.3, 2.08]], cromado: true, remate: 'regadera', radio: 0.011 },
    { puntos: [[10.03, 2.2, 0.36], [10.03, 2.6, 0.36], [10.09, 2.6, 0.36]], radio: 0.011 },
    { puntos: [[10.5, 1.03, 0.36], [10.5, 1.03, 0.48], [10.5, 1.06, 0.48]], radio: 0.009, remate: 'grifo' },
    // El toallero, en el muro este.
    { puntos: [[13, 1.78, 1.22], [12.955, 1.78, 1.22], [12.955, 2.18, 1.22], [13, 2.18, 1.22]], cromado: true, radio: 0.008 },
  ],

  // Lo que doña Rosalba dejó puesto (M18). Nada cuenta algo nuevo: es una casa vieja, con lo que tiene una casa vieja.
  adornos: [
    // Sala.
    { tipo: 'sagradoCorazon', cara: '+z', x: 8.15, y: 5, altura: 1.78, giro: -1 },
    { tipo: 'fotoFamilia', cara: '-x', x: 13, y: 7.95, altura: 1.62, giro: 1.5, volteable: true },
    { tipo: 'fotoPareja', cara: '-x', x: 13, y: 8.28, altura: 1.74 },
    { tipo: 'fotoNino', cara: '-x', x: 13, y: 8.27, altura: 1.38, giro: -7 },
    { tipo: 'bordado', cara: '-z', x: 10.95, y: 9, altura: 1.62, giro: 1 },
    { tipo: 'almanaque', cara: '-z', x: 8.55, y: 9, altura: 1.55 },
    { tipo: 'aviso', cara: '-z', x: 6.72, y: 9, altura: 1.47, giro: -2 },
    { tipo: 'repisa', cara: '+x', x: 5, y: 8.45, altura: 1.32 },
    { tipo: 'periodico', cara: 'piso', x: 12.1, y: 6.45, giro: 24 },
    { tipo: 'periodico', cara: 'piso', x: 12.45, y: 6.75, altura: 0.006, giro: -38 },
    // Dormitorio.
    { tipo: 'crucifijo', cara: '+z', x: 6.73, y: 1, altura: 1.98, giro: 3 },
    { tipo: 'fotoPareja', cara: '-x', x: 9, y: 1.45, altura: 1.55, giro: -2 },
    { tipo: 'carpeta', cara: 'piso', x: 7.56, y: 1.3, altura: 0.541, giro: 12 },
    { tipo: 'tapete', cara: 'piso', x: 7.75, y: 2.35, giro: 84 },
    // (Las pantuflas están en `recuerdos`: empiezan junto a la cama.)
    // Baño.
    { tipo: 'toalla', cara: '-x', x: 12.955, y: 1.95, altura: 1.225 },
    // El 402 (M19). Se llevaron las fotos y dejaron los marcos.
    { tipo: 'marcoVacio', cara: '+z', x: 9.6, y: 12, altura: 1.62, giro: 9 },
    { tipo: 'marcoVacio', cara: '+z', x: 10.25, y: 12, altura: 1.7, giro: -3 },
    { tipo: 'marcoVacio', cara: '+x', x: 8, y: 18.2, altura: 1.72, giro: -14 },
    { tipo: 'almanaque', cara: '-z', x: 12.3, y: 16, altura: 1.5, giro: 4 },
    { tipo: 'botellas', cara: 'piso', x: 8.35, y: 15.3, giro: 20 },
    { tipo: 'periodico', cara: 'piso', x: 16.5, y: 12.75, giro: -31 },
    { tipo: 'papeles', cara: 'piso', x: 11.75, y: 18.35, giro: 33 },
    { tipo: 'papeles', cara: 'piso', x: 11.95, y: 18.5, altura: 0.006, giro: -48 },
    // La puerta del cuarto pequeño se cierra desde la sala.
    { tipo: 'pasador', cara: '-z', x: 19.13, y: 16, altura: 1.36 },
    // El cuarto de Andrés: lo que pintó, a su altura, y dónde dormía.
    { tipo: 'dibujoFamilia', cara: '+z', x: 16.55, y: 17, altura: 1.02, giro: -3 },
    { tipo: 'dibujoCasa', cara: '+z', x: 16.95, y: 17, altura: 0.94, giro: 5 },
    { tipo: 'cobija', cara: 'piso', x: 15.75, y: 18.35, giro: 82 },
    { tipo: 'carrito', cara: 'piso', x: 16.6, y: 18.55, giro: 28 },
    // El 403 (M24): el que grababa las paredes. En el muro del hueco, tres vasos pegados con cinta, cada vez más abajo: lo
    // que oía iba bajando. En el estudio, el plano del piso con el pedazo que sobra, y sus casetes. Falta uno.
    { tipo: 'vaso', cara: '+x', x: 16, y: 7.05, altura: 1.62 },
    { tipo: 'vaso', cara: '+x', x: 16, y: 7.6, altura: 1.31, giro: 8 },
    { tipo: 'vaso', cara: '+x', x: 16, y: 8.25, altura: 0.86, giro: -6 },
    { tipo: 'papeles', cara: '+x', x: 16, y: 8.0, altura: 1.42, giro: 4 },
    { tipo: 'papeles', cara: '+x', x: 16, y: 8.17, altura: 1.36, giro: -7 },
    { tipo: 'papeles', cara: 'piso', x: 17.25, y: 7.35, giro: 38 },
    { tipo: 'papeles', cara: 'piso', x: 17.4, y: 8.1, altura: 0.006, giro: -72 },
    { tipo: 'papeles', cara: 'piso', x: 17.05, y: 8.45, giro: 11 },
    { tipo: 'almanaque', cara: '-z', x: 23.6, y: 9, altura: 1.56, giro: -5 },
    { tipo: 'periodico', cara: 'piso', x: 25.8, y: 7.3, giro: 61 },
    { tipo: 'botellas', cara: 'piso', x: 20.55, y: 1.45, giro: 200 },
    { tipo: 'periodico', cara: 'piso', x: 19.7, y: 3.35, giro: -17 },
    { tipo: 'planoPiso', cara: '+z', x: 24.5, y: 1, altura: 1.5, giro: -1.5 },
    { tipo: 'cubetas', cara: '+z', x: 23.6, y: 1, altura: 1.62, giro: 1 },
    { tipo: 'cubetas', cara: '+z', x: 25.4, y: 1, altura: 1.6, giro: -1 },
    { tipo: 'cubetas', cara: '+x', x: 22, y: 1.75, altura: 1.6 },
    { tipo: 'cubetas', cara: '+x', x: 22, y: 2.62, altura: 1.35, giro: -3 },
    { tipo: 'cubetas', cara: '-z', x: 26.3, y: 4, altura: 1.6, giro: 2 },
    { tipo: 'casetes', cara: 'piso', x: 26.66, y: 2.4, altura: 0.922, giro: -90 },
    { tipo: 'casetes', cara: 'piso', x: 26.66, y: 2.55, altura: 1.412, giro: -90 },
    { tipo: 'papeles', cara: 'piso', x: 25.05, y: 1.75, altura: 0.791, giro: 24 },
  ],

  // Lo eléctrico del 401, a la vista (M17): la instalación vieja se hizo por fuera del muro, en canaleta.
  electricos: [
    // Sala: el interruptor junto a la puerta de entrada y la canaleta que sube y cruza el techo hasta el bombillo.
    { tipo: 'interruptor', x: 8.08, y: 9, altura: 1.2, cara: '-z', dice: 'El bombillo no le hace caso.' },
    { tipo: 'canaleta', cara: '-z', puntos: [[8.08, 9, 1.26], [8.08, 9, 2.7], [8.08, 6.5, 2.7], [8.5, 6.5, 2.7]] },
    // La toma del televisor y su cable por el piso.
    { tipo: 'toma', x: 10.5, y: 5, altura: 0.32, cara: '+z' },
    { tipo: 'cable', cara: '+z', puntos: [[10.5, 5, 0.27], [10.5, 5, 0], [10.15, 5, 0]] },
    { tipo: 'toma', x: 5, y: 8.3, altura: 0.32, cara: '+x' },
    // El interruptor del baño, en la sala junto a su puerta.
    { tipo: 'interruptor', x: 10.82, y: 5, altura: 1.2, cara: '+z', dice: 'Nada. El baño sigue a oscuras.' },
    // Dormitorio: su interruptor, la canaleta y un cable pelado que cuelga del techo (al bombillo se lo llevaron).
    { tipo: 'interruptor', x: 7.08, y: 4, altura: 1.2, cara: '-z', dice: 'Nada. Al bombillo de aquí se lo llevaron.' },
    { tipo: 'canaleta', cara: '-z', puntos: [[7.08, 4, 1.26], [7.08, 4, 2.7], [7.08, 2.2, 2.7], [7.0, 2.2, 2.7]] },
    { tipo: 'cable', cara: 'techo', puntos: [[7.0, 2.2, 2.7], [7.0, 2.2, 2.32]] },
    { tipo: 'toma', x: 7.95, y: 1, altura: 0.32, cara: '+z' },
    // El 402 (M19): el interruptor de la entrada con su canaleta hasta el bombillo roto, la toma del televisor, el del
    // dormitorio y el del cuarto pequeño, que quedó en la sala, junto al pasador.
    { tipo: 'interruptor', x: 15.3, y: 12, altura: 1.2, cara: '+z', dice: 'Nada. El bombillo está roto.' },
    { tipo: 'canaleta', cara: '+z', puntos: [[15.3, 12, 1.26], [15.3, 12, 2.7], [15.3, 13.5, 2.7], [14.5, 13.5, 2.7]] },
    { tipo: 'toma', x: 19.0, y: 12, altura: 0.32, cara: '+z' },
    { tipo: 'cable', cara: '+z', puntos: [[19.0, 12, 0.27], [19.0, 12, 0], [19.35, 12, 0]] },
    { tipo: 'interruptor', x: 9.9, y: 17, altura: 1.2, cara: '+z', dice: 'Nada. En esta casa nadie prende la luz.' },
    { tipo: 'interruptor', x: 19.32, y: 16, altura: 1.2, cara: '-z', dice: 'Nada. El interruptor del cuarto quedó por fuera.' },
    // El 403 (M24): cortó la instalación para que nada zumbara. Y el cable de su micrófono, que sale del escritorio, cruza
    // la puerta del estudio, bordea la sala y termina en el muro del hueco: quien lo sigue llega a los vasos.
    { tipo: 'interruptor', x: 19.55, y: 9, altura: 1.2, cara: '-z', dice: 'Le cortó los cables. No quería ni el zumbido.' },
    { tipo: 'canaleta', cara: '-z', puntos: [[19.55, 9, 1.26], [19.55, 9, 2.7], [19.55, 6.5, 2.7], [21.5, 6.5, 2.7]] },
    { tipo: 'toma', x: 25.55, y: 1, altura: 0.32, cara: '+z' },
    { tipo: 'cable', cara: 'piso', puntos: [[23.95, 1.755, 0.785], [23.95, 1.755, 0], [23.95, 3.86, 0], [24.14, 3.86, 0], [24.14, 5.1, 0], [16.05, 5.1, 0], [16.05, 7.42, 0]] },
    { tipo: 'cable', cara: '+x', puntos: [[16, 7.42, 0], [16, 7.42, 1.31], [16, 7.56, 1.31]] },
  ],
};
