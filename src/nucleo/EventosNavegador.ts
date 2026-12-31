// Aquí están los avisos del navegador que pausan o capturan la entrada: la pestaña (o la app) que se oculta, el
// ratón que el navegador suelta con Esc y el clic que lo vuelve a capturar. Los saqué de Juego.ts (tope de 700
// líneas): no tienen lógica de juego, solo traducen avisos del navegador a "pausa" o "captura el ratón".
import type { GestorEntrada } from '../entrada/GestorEntrada';
import type { GestorPantalla } from '../plataforma/GestorPantalla';

export interface DestinoNavegador {
  lienzo: HTMLCanvasElement;
  entrada: GestorEntrada;
  pantalla: GestorPantalla;
  jugando(): boolean;
  pausar(): void;
  redimensionar(): void;
}

export function conectarNavegador(d: DestinoNavegador): void {
  d.pantalla.alCambiar(() => d.redimensionar());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) d.pausar();
  });
  // Si el navegador suelta el ratón (Esc) mientras juego con teclado, pauso.
  document.addEventListener('pointerlockchange', () => {
    if (!d.entrada.teclado.bloqueado && d.jugando() && d.entrada.modo === 'teclado') d.pausar();
  });
  d.lienzo.addEventListener('click', () => {
    if (d.jugando() && d.entrada.modo === 'teclado') d.entrada.teclado.pedirBloqueo();
  });
}
