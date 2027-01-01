// El Piso 1 del Edificio Almendros (P1-guion): la planta baja. El primer piso que no repite el esqueleto de los
// apartamentos: el vestíbulo de granito, la portería de don Aurelio, su cuarto detrás y el cuarto de contadores. La
// escalera y la cabina del ascensor están en las mismas celdas que arriba (la cabina es una sola). La escalera no
// sirve: hacia arriba la taparon con tablas y escombros, y hacia abajo (el sótano) la reja no tiene llave. La salida
// es la puerta principal, en el muro sur del vestíbulo, con tres cerraduras.
// Afuera (C4, tanda 1): la puerta principal da a un portal con techo (dos celdas 'S') y a la calle (','): el andén,
// la calzada, el andén de enfrente con su farol y el muro de un lote. A los lados, las vallas de la demolición
// cierran la calle. Todo lo de afuera está oculto hasta que se abre la puerta (ver mundo/Exterior.ts).
// La luz: el circuito general está muerto. Solo la emergencia de la escalera, la lámpara de la portería (titila) y,
// al llegar, el tubo de la cabina, que se apaga para siempre cuando se abren las puertas.
import { CON_NOVEDADES } from '../../config/Novedades';
import type { DefMapa } from '../../mundo/datos/TiposMapa';
import { AURELIO, CONTESTA, CORO, VOCES } from '../coro';
import { PARTES } from './partes';
import { ULTIMO_TURNO } from './turno';

export const MAPA_PISO_1: DefMapa = {
  nombre: 'Edificio Almendros — Piso 1',
  rejilla: [
    //        1111111111222222222233
    //34567890123456789012345678901
    '################################', // 0
    '#############......#############', // 1   contadores (13–18)
    '#############......#####......##', // 2   el cuarto de don Aurelio (24–29)
    '#############......#####......##', // 3
    '###############P########......##', // 4
    '#########..............#......##', // 5   el vestíbulo (9–22)
    '#########..............#......##', // 6
    '#########..............###P#####', // 7
    '#...#####..............#.....###', // 8   la portería (24–28)
    '#...#####..............#.....###', // 9
    '#......................P.....###', // 10  el pasillo de la escalera y la cabina (4–8) entra al vestíbulo
    '#EEE#A###..............#.....###', // 11  (A: la cabina del ascensor)
    '#EEE#####..............#.....###', // 12
    '#########..............#########', // 13  en el muro de abajo (y 14), la puerta principal
    '###############SS###############', // 14  el portal: la entrada detrás de la puerta (S), con techo
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,##', // 15  afuera (C4): el andén de este lado (3.5 m)
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,##', // 16
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,##', // 17  la calzada (7 m, 12 cm más abajo)
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,##', // 18
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,##', // 19
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,##', // 20
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,##', // 21
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,##', // 22
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,##', // 23  el andén de enfrente (3.8 m), con el farol
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,##', // 24
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,##', // 25  el muro del lote cierra la calle (y 26); las vallas, los lados (columnas 1 y 30)
    '################################', // 26
    '################################', // 27
  ],

  habitaciones: [
    { id: 'escalera', nombre: 'Escalera', x0: 1, y0: 8, x1: 3, y1: 12, reverb: 'escalera', pared: 'concreto', piso: 'concreto' },
    { id: 'pasillo', nombre: 'Pasillo', x0: 4, y0: 10, x1: 8, y1: 10, reverb: 'pasillo', pared: 'pintura', piso: 'granito', paso: true },
    // El vestíbulo: granito y techo alto, todo rebota. Nadie se refugia en un vestíbulo.
    { id: 'vestibulo', nombre: 'Vestíbulo', x0: 9, y0: 5, x1: 22, y1: 13, reverb: 'escalera', pared: 'pintura', piso: 'granito', paso: true, antiguo: true, tono: 'ocre', claridad: 62 },
    { id: 'porteria', nombre: 'Portería', x0: 24, y0: 8, x1: 28, y1: 12, reverb: 'habitacion', pared: 'papel', piso: 'granito', antiguo: true, tono: 'ocre', claridad: 20 },
    { id: 'cuarto101', nombre: 'Cuarto de don Aurelio', x0: 24, y0: 2, x1: 29, y1: 6, reverb: 'habitacion', pared: 'papel', piso: 'parque', antiguo: true, tono: 'ocre', claridad: 55 },
    { id: 'contadores', nombre: 'Cuarto de contadores', x0: 13, y0: 1, x1: 18, y1: 3, reverb: 'ducto', pared: 'concreto', piso: 'concreto', antiguo: true, claridad: 55 },
    // La cabina del ascensor, en la misma celda que en los otros pisos: es la misma cabina.
    { id: 'ascensor', nombre: 'Ascensor', x0: 5, y0: 11, x1: 5, y1: 11, reverb: 'bano', pared: 'concreto', piso: 'concreto' },
    // La entrada: el portal entre la puerta principal y la calle, con su techo.
    { id: 'zaguan', nombre: 'Entrada del edificio', x0: 15, y0: 14, x1: 16, y1: 14, reverb: 'pasillo', pared: 'pintura', piso: 'granito', paso: true },
    // Afuera (C4): la calle, de muro a muro del lote y de valla a valla.
    { id: 'calle', nombre: 'Calle', x0: 2, y0: 15, x1: 29, y1: 25, reverb: 'exterior', pared: 'concreto', piso: 'concreto', paso: true },
  ],

  puertas: [
    { id: 'pContadores', x: 15, y: 4, abreHacia: 'n' },
    { id: 'pPorteria', x: 23, y: 10, abreHacia: 'e' },
    { id: 'pCuarto101', x: 26, y: 7, abreHacia: 'n' },
  ],

  lamparas: [
    { id: 'emergencia', x: 2.5, y: 8.15, altura: 2.3, tipo: 'emergencia', circuito: 'emergencia', estado: 'encendida', color: 0xff3322, intensidad: 1.3 },
    { id: 'vestibulo1', x: 12.5, y: 7.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'vestibulo2', x: 18.5, y: 7.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'vestibulo3', x: 12.5, y: 11.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    { id: 'vestibulo4', x: 18.5, y: 11.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    // La lámpara de la portería: la de don Aurelio, que siguió prendida (titila) cuando todo lo demás se apagó.
    { id: 'lamparaPorteria', x: 26.5, y: 10.5, tipo: 'bombillo', circuito: 'porteria', estado: 'parpadeante', color: 0xffc98a, intensidad: 0.8 },
    { id: 'lampara101', x: 26.5, y: 4.5, tipo: 'bombillo', circuito: 'general', estado: 'rota' },
    { id: 'lamparaContadores', x: 15.5, y: 2.5, tipo: 'tubo', circuito: 'general', estado: 'rota' },
    // El tubo de la cabina: llega titilando y se apaga cuando se abren las puertas (ver el guion).
    { id: 'luzAscensor', x: 5.5, y: 11.5, tipo: 'tubo', circuito: 'ascensor', estado: 'parpadeante', color: 0xe4ecff, intensidad: 1.1 },
    // Afuera (C4): el farol de sodio del andén de enfrente, con el brazo sobre la calle. Desde su poste se mira el
    // edificio. Se prende con la puerta abierta (ver el paquete): antes no hay calle que alumbrar.
    { id: 'poste', x: 9.54, y: 22.38, altura: 6.2, rot: 0, tipo: 'farol', circuito: 'calle', estado: 'apagada', intensidad: 9 },
  ],

  muebles: [
    { tipo: 'caja', x: 1.5, y: 8.6 },
    // Vestíbulo: los buzones contra el muro de la entrada al pasillo, el sofá de las visitas y los paquetes que nadie recogió.
    // (M28) Junto a los buzones, la mesa angosta de la correspondencia y el directorio de quién vivía dónde.
    { tipo: 'casilleros', id: 'buzones', x: 9.128, y: 6.4, rot: 90, modelo: 'buzones_01', partes: PARTES.buzones },
    { tipo: 'consola', x: 9.128, y: 8.2, rot: 90, modelo: 'consola_01' },
    { tipo: 'directorio', x: 9.002, y: 8.2, rot: 90, altura: 1.28, modelo: 'directorio_01' },
    { tipo: 'sofa', x: 19.5, y: 5.36, modelo: 'sofa_02' },
    { tipo: 'silla', x: 21.6, y: 9.2, rot: -30 },
    { tipo: 'caja', x: 21.9, y: 12.4, rot: 10, modelo: 'caja_carton_01' },
    { tipo: 'caja', x: 21.4, y: 12.7, rot: -15, modelo: 'caja_carton_01' },
    { tipo: 'carretilla', x: 22.55, y: 13.55, rot: -152, modelo: 'carretilla_01' },
    // (M29) Lo que deja un edificio al que ya nadie entra: los dos almendros que nadie regó, el correo que siguen metiendo por
    // debajo de la puerta, el techo en el piso, y el balde de la gotera, que nadie volvió a vaciar.
    { tipo: 'matera', x: 17.95, y: 5.5, rot: 25, modelo: 'matera_01' },
    { tipo: 'matera', x: 14.2, y: 13.45, rot: 150, modelo: 'matera_01' },
    { tipo: 'tapeteEntrada', x: 16, y: 13.58, rot: 180, modelo: 'entrada_01' },
    { tipo: 'yesoCaido', x: 19.8, y: 8.8, rot: 35, modelo: 'yeso_caido_01' },
    { tipo: 'balde', x: 13.4, y: 9.2, rot: 20, modelo: 'balde_01' },
    // Portería: el escritorio de don Aurelio contra el muro del fondo (no delante de la puerta de su cuarto, que la
    // taparía), su silla, el televisor chico y el estante de las llaves.
    // (M28) Encima, el registro de las visitas y sus cosas; en la pared, el almanaque que se le acabó; en la taquilla, el uniforme
    // y con lo que arreglaba el edificio; y junto a la puerta, la caja de las llaves.
    { tipo: 'mostrador', id: 'escritorioAurelio', x: 28.75, y: 9.6, rot: -90, modelo: 'mostrador_01', partes: PARTES.escritorio },
    { tipo: 'cosasPorteria', x: 28.75, y: 9.6, rot: -90, altura: 0.76, modelo: 'cosas_porteria_01' },
    { tipo: 'silla', id: 'sillaAurelio', x: 27.5, y: 9.6, rot: 90 },
    { tipo: 'televisor', x: 28.2, y: 12.62, rot: 180, modelo: 'television_02' },
    { tipo: 'taquilla', id: 'taquilla', x: 24.128, y: 8.7, rot: 90, modelo: 'taquilla_01', partes: PARTES.taquilla },
    { tipo: 'llavero', id: 'llavero', x: 25.6, y: 8.002, altura: 1.2, modelo: 'llavero_01', partes: PARTES.llavero },
    // (M29) En el rincón, su impermeable y su paraguas.
    { tipo: 'perchero', x: 28.5, y: 8.5, rot: -40, modelo: 'perchero_01' },
    // Treinta años de minutas, contra el muro de abajo.
    { tipo: 'estante', x: 26.35, y: 12.87, rot: 180 },
    { tipo: 'legajos', x: 26.35, y: 12.87, rot: 180, modelo: 'legajos_01' },
    { tipo: 'paredPorteria', x: 28.998, y: 9.72, rot: -90, altura: 1.0, modelo: 'pared_porteria_01' },
    // El cuarto de don Aurelio: la cama, la mesita, el ropero. (M28) Dormía debajo del retrato de su señora.
    { tipo: 'cama', x: 29.22, y: 3.5, rot: -90, modelo: 'cama_203_01' },
    { tipo: 'retrato', x: 29.998, y: 3.5, rot: -90, altura: 1.02, modelo: 'retrato_01' },
    { tipo: 'mesita', x: 29.4, y: 5.5 },
    { tipo: 'ropero', id: 'ropero101', x: 24.23, y: 2.6, rot: 90, modelo: 'ropero_02', partes: PARTES.ropero },
    // Contadores: los medidores, unas cajas, la llave de paso y el aseo.
    { tipo: 'medidores', id: 'contadores', x: 13.128, y: 2.0, rot: 90, modelo: 'contadores_01', partes: PARTES.contadores },
    { tipo: 'caja', x: 17.6, y: 1.5, modelo: 'caja_carton_01' },
    { tipo: 'tuberia', x: 16.2, y: 1.2 },
    { tipo: 'valvula', id: 'valvula', x: 16.2, y: 1.2, altura: 0.92, modelo: 'valvula_01', partes: PARTES.valvula },
    { tipo: 'aseo', x: 18.55, y: 3.82, rot: 180, modelo: 'aseo_01' },
    { tipo: 'aceite', x: 16.75, y: 1.2, rot: 25, modelo: 'aceite_01' },
  ],

  // Las alturas son las de cada superficie (escritorio 0.76 m, mesita 0.54 m, caja 0.52 m, cama 0.6 m) más un poco.
  interactuables: [
    // La portería: el libro de minuta en el escritorio.
    { tipo: 'documento', id: 'docMinuta', documento: 'minuta_aurelio', x: 28.66, y: 9.66, altura: 0.761 },
    // (M28) Y el registro de las visitas, abierto en la última hoja.
    { tipo: 'documento', id: 'docRegistro', documento: 'registro_visitas', x: 28.7, y: 9.3, altura: 0.785 },
    // El citófono, en la pared del fondo junto al escritorio (P1-guion: la regla nueva). Cada botón hace sonar un
    // timbre lejos de aquí y de la puerta principal: el 101 (detrás de la portería: el más cercano a mí), los
    // contadores, el parlante del vestíbulo (arriba, junto a los buzones) y el citófono de la cabina.
    {
      tipo: 'citofono',
      id: 'panelCitofono',
      x: 28.96,
      y: 11.3,
      altura: 1.35,
      rot: -90,
      timbres: [
        { id: 'timbre101', rotulo: '101', texto: 'Timbrar al 101', suena: 'el timbre del 101', x: 25.3, y: 6.75 },
        { id: 'timbreContadores', rotulo: 'Contadores', texto: 'Timbrar a los contadores', suena: 'el timbre de los contadores', x: 16.8, y: 1.1 },
        { id: 'timbreVestibulo', rotulo: 'Vestíbulo', texto: 'Timbrar al parlante del vestíbulo', suena: 'el parlante del vestíbulo', x: 11, y: 5.08, altura: 2.2 },
        { id: 'timbreAscensor', rotulo: 'Ascensor', texto: 'Timbrar al ascensor', suena: 'el citófono del ascensor', x: 5.5, y: 11.5, altura: 1.4 },
      ],
    },
    // El cuarto de don Aurelio: su nota en la mesita y las llaves (su cinturón) sobre la cama.
    { tipo: 'documento', id: 'docNotaAurelio', documento: 'nota_aurelio', x: 29.4, y: 5.5, altura: 0.541 },
    { tipo: 'recogible', id: 'llavesAurelio', objeto: 'llaves_aurelio', x: 29.0, y: 3.3, altura: 0.62 },
    // Pilas, en una caja de los contadores.
    { tipo: 'recogible', id: 'pilas1', objeto: 'pilas', x: 17.6, y: 1.5, altura: 0.521 },
    // Lo que se mira (tanda 4): las cartas en un casillero de los buzones y el televisor de la portería.
    { tipo: 'examinable', id: 'exBuzones', examinable: 'buzones', x: 9.27, y: 6.4, altura: 1.44, rot: 90 },
    { tipo: 'examinable', id: 'exTelevisor', examinable: 'televisor_porteria', x: 28.2, y: 12.55, altura: 0.72 },
    // (M28) Lo que cuenta la planta baja: el directorio, el almanaque, los contadores y el retrato.
    { tipo: 'examinable', id: 'exDirectorio', examinable: 'directorio_edificio', x: 9.05, y: 8.2, altura: 1.75 },
    { tipo: 'examinable', id: 'exAlmanaque', examinable: 'almanaque_porteria', x: 28.95, y: 9.5, altura: 1.4 },
    { tipo: 'examinable', id: 'exContadores', examinable: 'contadores_luz', x: 13.2, y: 2, altura: 1.6 },
    { tipo: 'examinable', id: 'exRetrato', examinable: 'retrato_senora', x: 29.93, y: 3.5, altura: 1.45 },
    // La puerta principal, en el muro sur del vestíbulo, mirando hacia adentro. La última cerradura pide las llaves.
    { tipo: 'salida', id: 'puertaPrincipal', x: 16, y: 13.98, rot: 180, objeto: 'llaves_aurelio', bandera: 'puerta:abierta' },
  ],

  puntosControl: {
    // Afuera de la cabina, mirando el vestíbulo.
    pasillo: { x: 6.6, y: 10.5, angulo: -90 },
    // En la portería, mirando el escritorio.
    porteria: { x: 26.2, y: 10.4, angulo: -90 },
    // Antes de la puerta (con las llaves): en el vestíbulo, mirándola.
    vestibulo: { x: 16, y: 10.8, angulo: 180 },
  },

  // Lo que se recoge y se lanza (M39, mundo/sueltos/): contra los muros, fuera del paso y de las puertas. En la versión publicada no está.
  ...(CON_NOVEDADES
    ? {
        sueltos: [
          { tipo: 'lata', x: 8.62, y: 10.83 }, // en el pasillo de la escalera, antes del vestíbulo
          { tipo: 'botella', x: 20.6, y: 13.8 }, // contra el muro del vestíbulo, junto a las cajas del trasteo
          { tipo: 'botella', x: 18.74, y: 1.24 }, // en el rincón de los contadores
          { tipo: 'lata', x: 24.3, y: 12.74 }, // en la portería, donde don Aurelio almorzaba
          { tipo: 'botella', x: 29.72, y: 6.72 }, // en el cuarto de don Aurelio
        ] as const,
      }
    : {}),

  guaridaEntidad: { x: 11, y: 2.5 },

  // La bajante del edificio, en el rincón de la portería (M27): la que Hernando nombraba en cada queja.
  goteras: [{ x: 13.4, y: 9.2, altura: 0.27, tono: 0.78 }],
  tuberias: [{ puntos: [[24.5, 12.93, 0], [24.5, 12.93, 2.7]], radio: 0.055 }],

  // (M28) El interruptor de la portería sí funciona: es lo único que todavía tiene corriente.
  electricos: [
    { tipo: 'interruptor', x: 24, y: 11.35, altura: 1.2, cara: '+x', prende: 'lamparaPorteria' },
    { tipo: 'canaleta', cara: '+x', puntos: [[24, 11.35, 1.26], [24, 11.35, 2.7]] },
    { tipo: 'canaleta', cara: 'techo', puntos: [[24, 11.35, 2.7], [26.5, 11.35, 2.7], [26.5, 10.5, 2.7]] },
    { tipo: 'toma', x: 28, y: 13, altura: 0.35, cara: '-z' },
    { tipo: 'interruptor', x: 14.55, y: 5, altura: 1.2, cara: '+z', dice: 'Nada. El vestíbulo sigue a oscuras.' },
  ],

  // (M28) Meses sin que nadie bajara un trapero: la humedad sube por los muros del vestíbulo y el techo se está cayendo.
  marcas: [
    { tipo: 'humedad', cara: '+x', x: 9, y: 11.9, altura: 0.6, ancho: 2.2, alto: 1.2 },
    { tipo: 'descascarado', cara: '+z', x: 11.6, y: 5, altura: 1.7, ancho: 1.3, alto: 1 },
    { tipo: 'grieta', cara: '+z', x: 17.4, y: 5, altura: 1.6, ancho: 0.9, alto: 1.9 },
    { tipo: 'chorreo', cara: '-z', x: 19.6, y: 14, altura: 1.8, ancho: 1, alto: 1.7 },
    { tipo: 'humedad', cara: '-z', x: 12, y: 14, altura: 0.5, ancho: 2.4, alto: 1 },
    { tipo: 'gotera', cara: 'techo', x: 13.4, y: 9.2, ancho: 1.8, alto: 1.6 },
    { tipo: 'gotera', cara: 'piso', x: 13.4, y: 9.2, ancho: 1.7, alto: 1.5, giro: 30 },
    // La mugre que entra con los zapatos, y lo que suda la bajante de la portería.
    { tipo: 'hollin', cara: 'piso', x: 16, y: 12.7, ancho: 2.8, alto: 2 },
    { tipo: 'gotera', cara: 'piso', x: 24.75, y: 12.65, ancho: 0.9, alto: 0.8 },
    { tipo: 'descascarado', cara: 'techo', x: 19.8, y: 8.8, ancho: 1.6, alto: 1.2 },
    { tipo: 'hollin', cara: '+x', x: 13, y: 2, altura: 1.9, ancho: 1.2, alto: 1.1 },
    { tipo: 'moho', cara: '-z', x: 27.8, y: 7, altura: 0.5, ancho: 1.6, alto: 1 },
    { tipo: 'humedad', cara: '+z', x: 26.9, y: 8, altura: 0.5, ancho: 1.8, alto: 0.9 },
    { tipo: 'gotera', cara: 'techo', x: 27.4, y: 9, ancho: 1.1, alto: 0.9 },
  ],

  recuerdos: {
    termina: 'puerta:abierta',
    // Don Aurelio, con la llave contra el tubo. Es la última voz: después de contestarle, por ahí se oyen las de los otros pisos.
    voz: {
      bandera: CORO.aurelio,
      manera: AURELIO,
      cuarto: 'porteria',
      cara: '-z',
      x: 24.5,
      y: 12.88,
      altura: 1.25,
      lasca: 0x3b2a22,
      lee: { suena: 'una llave golpea el tubo: dos, y dos', contesta: 'un toque de llave en el tubo' },
      dice: { oye: 'De a dos, con la llave. Don Aurelio.', contesta: 'Todavía contesta.' },
    },
    tubo: {
      desde: CORO.aurelio,
      bandera: CORO.todos,
      cara: '-z',
      x: 24.5,
      y: 12.88,
      altura: 1.7,
      voces: VOCES,
      lee: { todas: 'golpean todos a la vez, en todos los pisos', una: 'la llave golpea, y se oye en todo el edificio' },
      dice: { espera: 'Sí eran las tuberías. Y están esperando.', fin: 'Nunca les había contestado nadie.' },
    },
    // La escalera tapada. Por ahí bajan, con cada cerradura.
    bajan: {
      bandera: CORO.todos,
      x: 2.5,
      y: 9.6,
      pasos: ['cerradura:1', 'cerradura:2', 'cerradura:3', 'puerta:abierta'],
      dice: 'Ya pueden salir.',
    },
    contesta: CONTESTA,
    turno: ULTIMO_TURNO,
  },

  // El viento de la calle, que se cuela por la rendija de la puerta principal (tanda 4): desde el fondo del
  // vestíbulo apenas se oye, y junto a la puerta, sí. En los otros pisos el viento sube por la escalera; aquí la
  // escalera está tapada y lo que llama es la salida.
  viento: { x: 16, y: 13.7 },

  // Afuera (C4): el Almendros visto desde la calle (5 pisos), el hueco de la entrada (el portal) y la calle.
  exterior: {
    visibleCon: 'puerta:abierta',
    edificio: { x0: 0, y0: 0, x1: 32, y1: 15, pisos: 5 },
    entrada: { x0: 15, x1: 17, pared: 'paredPinturaOcre' },
    calle: { anden: 3.5, calzada: 7, andenOpuesto: 3.8, cebra: { x0: 12.6, x1: 15 } },
    // Parqueados contra los bordillos, lejos del camino de la puerta al farol. Son la camioneta del creador
    // (mundo/vehiculos/Camioneta) en tres colores: vinotinto, gris y blanco perla.
    carros: [
      { x: 6.2, y: 18.46, rot: 0, color: 0x5a1e1a },
      { x: 24.6, y: 18.5, rot: 180, color: 0x6f7377 },
      { x: 21.6, y: 22.3, rot: 0, color: 0xe4e2dc },
    ],
    // (M32) Lo que dice la calle. Al nombre del edificio se le cayó una letra.
    avisos: {
      nombre: 'EDIFICIO ALM_NDROS',
      obra: ['PELIGRO', 'EDIFICIO EN DEMOLICIÓN', 'NO PASE', 'Constructora Horizonte S.A.S.'],
      grafiti: 'las paredes oyen',
      locales: ['DROGUERÍA', 'MISCELÁNEA', 'SE ARRIENDA'],
      xGrafiti: 17.54,
      xAfiches: [14.2, 26.7],
    },
    // Los postes de la luz van por el andén de enfrente. Entre las vallas solo hay uno.
    tendido: [{ x: -18 }, { x: 0.8 }, { x: 25.6, transformador: true }, { x: 45 }],
    // Nada de esto queda en el camino de la puerta al farol. Lo que la obra dejó listo para el lunes: el contenedor, los conos y,
    // detrás de la valla, la excavadora.
    cosas: [
      { tipo: 'almendro', x: 18.4, y: 23.75 },
      { tipo: 'almendro', x: 4.4, y: 23.75 },
      { tipo: 'almendro', x: 36.5, y: 23.75 },
      { tipo: 'hidrante', x: 13.5, y: 23.5 },
      { tipo: 'armario', x: 23.4, y: 25.72 },
      { tipo: 'bolsas', x: 12.2, y: 25.6, rot: 180 },
      { tipo: 'bolsas', x: 9.2, y: 15.45 },
      { tipo: 'contenedor', x: 26.4, y: 16.05, rot: 3 },
      { tipo: 'conos', x: 28.3, y: 18.6, rot: 40 },
      { tipo: 'conos', x: 3.2, y: 20.6, rot: -70 },
      { tipo: 'excavadora', x: 35.5, y: 19.6, rot: 158 },
    ],
  },
};
