// Aquí está el interruptor de lo que viene en la próxima versión (M39, hacia la 1.2.0): las manos en primera persona, los
// escondites y los objetos que se recogen y se lanzan. Todo eso queda FUERA de la versión publicada hasta que el creador lo apruebe.
//
// Son dos preguntas distintas:
// - `CON_NOVEDADES`: ¿esta compilación las lleva dentro? Solo `npm run dev` y la candidata (`vite build --mode candidata`). En la
//   publicada vale `false` y Vite quita del todo lo que depende de ella: ni código, ni textos, ni modelos.
// - `novedadesActivas()`: ¿se está jugando con ellas? En la candidata, siempre. En desarrollo, si se pidió: con `?novedades=1` en la
//   dirección (`?novedades=0` las quita) o en F8. Se recuerda en este navegador. Apagadas, se juega lo mismo que está publicado, y
//   así es como corren las pruebas de siempre.
import { escribirJSON, leerJSON } from '../utilidades/Almacenamiento';

export const CON_NOVEDADES: boolean = import.meta.env.DEV || import.meta.env.MODE === 'candidata';

const CLAVE = 'creador:novedades';
let activas: boolean | null = null;

export function novedadesActivas(): boolean {
  return (activas ??= leer());
}

function leer(): boolean {
  if (import.meta.env.MODE === 'candidata') return true;
  const pedido = new URLSearchParams(window.location.search).get('novedades');
  if (pedido === '1' || pedido === '0') escribirJSON(CLAVE, pedido === '1');
  return leerJSON<boolean>(CLAVE) === true;
}

/** Desde F8. Los objetos del piso cambian al volver a armarlo; el resto, al instante. */
export function activarNovedades(si: boolean): void {
  activas = si;
  escribirJSON(CLAVE, si);
}
