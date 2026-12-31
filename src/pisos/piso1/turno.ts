// Aquí está «El último turno» (M28), la misión de don Aurelio: el registro de las visitas, los tres que entraron y nunca firmaron la
// salida, y él. Se descubre leyendo lo que hay en su escritorio; no la pide ningún objetivo, no abre la salida ni cambia el final.
//
// Con lo que ya se sabía: el plomero «ya vino dos veces» (la carta de Hernando a doña Inés, 28 de octubre); la carta a la doctora
// Mantilla nunca se envió (el cuarto de Andrés); y la hija de don Gustavo le pidió no dejar la radio prendida, porque «él aprende las
// voces» (la nota del 403). A los tres los llamó una voz. El registro no lo explica: solo anota quién dijo que lo había llamado.
// BORRADOR (2026-12-28): estos textos los revisa el creador.
import type { DefTurno } from '../../mundo/datos/TiposMapa';
import type { Documento } from '../../narrativa/TiposNarrativa';

/** Las banderas: cada salida firmada, y el relevo. */
export const TURNO = {
  plomero: 'turno:plomero',
  doctora: 'turno:doctora',
  hija: 'turno:hija',
  entrega: 'turno:entrega',
} as const;

const LEYO = 'leyo:registro_visitas';

export const REGISTRO: Documento = {
  id: 'registro_visitas',
  titulo: 'Registro de visitas',
  tipo: 'diario',
  accion: 'Leer el registro de visitas',
  dibujado: true,
  paginas: [
    '(Un libro grande, con columnas: quién viene, a dónde, a qué horas entra y a qué horas sale. En la primera hoja, con letra de portero: «El que entra deja el documento. Cuando firma la salida, se lo lleva.»)\n\n21 de octubre — El plomero, al 302.\nEntró 9:00. Salió 9:40.\n\n22 de octubre — Una clienta de la señora Inés, al 301.\nEntró 3:00. Salió 4:10.',
    '(Más adelante hay tres renglones sin terminar. Junto al libro siguen los tres documentos.)',
    '(La última hoja. La misma letra pareja. La tinta está fresca.)\n\nHoy — Técnico de la constructora, con orden. A todos los pisos.\nNo dejó documento.',
  ],
  renglones: [
    { pagina: 1, sin: TURNO.plomero, fijo: true, texto: '\n\n26 de octubre — El plomero, otra vez, al 302. Dice que lo llamó don Hernando.\nEntró 3:10. Salió ________' },
    { pagina: 1, si: TURNO.plomero, fijo: true, texto: '\n\n26 de octubre — El plomero, otra vez, al 302. Dice que lo llamó don Hernando.\nEntró 3:10. Salió hoy. (Es mi letra.)' },
    { pagina: 1, sin: TURNO.doctora, fijo: true, texto: '\n\n12 de noviembre — La doctora Mantilla, al 402. Dice que la llamó la mamá del niño.\nEntró 5:30. Salió ________' },
    { pagina: 1, si: TURNO.doctora, fijo: true, texto: '\n\n12 de noviembre — La doctora Mantilla, al 402. Dice que la llamó la mamá del niño.\nEntró 5:30. Salió hoy. (Es mi letra.)' },
    { pagina: 1, sin: TURNO.hija, fijo: true, texto: '\n\n20 de noviembre — La hija de don Gustavo, al 403. Dice que la llamó el papá.\nEntró 7:05. Salió ________' },
    { pagina: 1, si: TURNO.hija, fijo: true, texto: '\n\n20 de noviembre — La hija de don Gustavo, al 403. Dice que la llamó el papá.\nEntró 7:05. Salió hoy. (Es mi letra.)' },
    { pagina: 1, fijo: true, texto: '\n\n(Al margen, a lápiz:) Les pregunté a los tres que los llamaron. Ninguno llamó a nadie.' },
    { pagina: 2, si: 'leyo:minuta_aurelio', texto: '\n— Me lee la minuta.' },
    { pagina: 2, si: 'objeto:llaves_aurelio', texto: '\n— Coge mis llaves de la cama.' },
    { pagina: 2, si: 'citofono:llamo', texto: '\n— Le timbran del ascensor. Yo no fui.' },
    { pagina: 2, si: 'coro:aurelio', texto: '\n— Contesta por el tubo.' },
    { pagina: 2, si: 'cerradura:1', texto: '\n— Le quita la cadena a la puerta.' },
    { pagina: 2, si: 'cerradura:2', texto: '\n— Le corre el cerrojo.' },
    { pagina: 2, si: LEYO, texto: '\n— Lee esto.' },
    { pagina: 2, si: TURNO.plomero, texto: '\n— Despacha al plomero.' },
    { pagina: 2, si: TURNO.doctora, texto: '\n— Despacha a la doctora.' },
    { pagina: 2, si: TURNO.hija, texto: '\n— Despacha a la hija de don Gustavo.' },
    { pagina: 2, sin: TURNO.entrega, alFinal: true, texto: '\n\nEntrega el turno: ________\nRecibe: ________' },
    { pagina: 2, si: TURNO.entrega, alFinal: true, texto: '\n\nEntrega el turno: Aurelio. (Es mi letra.)\nRecibe: ________' },
  ],
};

export const ULTIMO_TURNO: DefTurno = {
  desde: LEYO,
  // Sobre la hoja derecha del registro; los documentos, detrás del libro.
  x: 28.69,
  y: 9.47,
  altura: 0.785,
  rot: -90,
  documentos: { x: 28.89, y: 9.4 },
  salen: [
    // Botas, y la caja de herramientas.
    { bandera: TURNO.plomero, firmar: 'Firmar la salida del plomero', suena: 'pasos de botas y una caja de herramientas, hacia la puerta', sonido: 'paso_granito', tono: 0.8, volumen: 0.85, cada: 0.62, lleva: { sonido: 'llave', tono: 0.62, volumen: 0.16 } },
    // Tacones, seguidos, de quien va tarde a otra parte.
    { bandera: TURNO.doctora, firmar: 'Firmar la salida de la doctora', suena: 'pasos de tacón, sin afán, hacia la puerta', sonido: 'paso_granito', tono: 1.62, volumen: 0.62, cada: 0.54 },
    // Tenis. Casi corriendo.
    { bandera: TURNO.hija, firmar: 'Firmar la salida de la hija de don Gustavo', suena: 'pasos de tenis, casi corriendo, hacia la puerta', sonido: 'paso_concreto', tono: 1.28, volumen: 0.7, cada: 0.34 },
  ],
  camino: [[27.3, 10.35], [23.5, 10.5], [22.3, 10.7], [16.3, 12.6], [16, 13.9]],
  silla: 'sillaAurelio',
  corrida: { dx: -0.34, dy: 0.14, giro: 38 },
  lampara: 'lamparaPorteria',
  entrega: {
    bandera: TURNO.entrega,
    firmar: 'Firmar la salida de don Aurelio',
    lee: { silla: 'la silla del portero se corre', llaves: 'un llavero, junto a la puerta principal' },
    dice: ['El bombillo ya no titila. Entregó el turno.', 'Donde dice «Recibe» no voy a firmar.'],
  },
  lee: { firma: '[Firmas en el renglón vacío]', suelta: 'Dejaste la firma a medias.', sale: 'los pasos siguen del otro lado de la puerta, y se pierden' },
  dice: {
    falta: 'Tres entraron y nunca firmaron la salida. El lapicero está ahí.',
    primera: 'Su documento ya no está. Y la puerta no se abrió.',
    ahora: 'Ahora no. Algo se mueve en el edificio.',
  },
};
