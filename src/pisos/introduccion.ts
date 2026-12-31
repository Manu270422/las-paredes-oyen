// El guion de la introducción: un minuto de cine antes del menú, sobre el pasillo del piso del menú. Es contenido
// (cuenta la historia del Edificio Almendros y nombra sus apartamentos), así que vive aquí y no en el motor: el motor
// (nucleo/Introduccion.ts) solo sabe hacer los momentos (fundir, golpes, linterna, susurro, aparecer, corte) y esperar
// a que termine cada voz.
//
// Los textos se escriben en español y se traducen al mostrarse y al decirse (su inglés está en inglesIntro.ts).
import type { PasoIntro } from '../nucleo/Introduccion';

export const INTRODUCCION: readonly PasoIntro[] = [
  { duracion: 1.2, hacer: (_c, i) => i.fundir(true, 0) },
  { duracion: 4.2, tarjeta: ['Bucaramanga, Colombia', 'Edificio Almendros'] },
  { duracion: 0.6, hacer: (_c, i) => i.fundir(false, 3) },
  { duracion: 2.5, narrar: 'En el Edificio Almendros todo se oía. Los platos del 301. El televisor del 401. Los gritos del 402.', hablante: 'narrador' },
  { duracion: 1.5, narrar: 'Durante años, todos oyeron. Y todos subieron el volumen del televisor.', hablante: 'narrador' },
  { duracion: 1.2, hacer: (c, i) => i.golpes(c, '[Tres golpes dentro de la pared]') },
  { duracion: 2, narrar: 'Lo que nadie dijo no se fue a ningún lado. Se quedó en las paredes.', hablante: 'narrador' },
  { duracion: 1.4, narrar: 'Escuchando. Aprendiendo.', hablante: 'narrador' },
  { duracion: 1, hacer: (c, i) => i.encenderLinterna(c) },
  { duracion: 1.5, narrar: 'Hoy el edificio está vacío. Te contrataron para medir su silencio antes de la demolición.', hablante: 'narrador' },
  { duracion: 1.5, narrar: 'Pero algo vive dentro de los muros. No ve. Solo oye. Y aprende de todo lo que escucha.', hablante: 'narrador' },
  { duracion: 3.6, hacer: (c, i) => i.susurro(c, 'Una voz de mujer, muy cerca: «No le contestes.»') },
  { duracion: 3.4, tarjeta: ['Camina por el centro', 'Las paredes le llevan todo.'] },
  { duracion: 3.4, tarjeta: ['Si está cerca, no te muevas', 'Contén la respiración.'] },
  { duracion: 3.4, tarjeta: ['Escucha', 'El sonido es lo único que te dice dónde está.'] },
  { duracion: 3.2, hacer: (c, i) => i.aparecer(c) },
  { duracion: 1.6, hacer: (c, i) => i.corte(c) },
  { duracion: 4.5, tarjeta: ['Las paredes oyen', 'Usa audífonos.'] },
  { duracion: 1.4, hacer: (_c, i) => i.ocultarTarjeta() },
];
