// Aquí está la salida de emergencia (M21, CX-18): si el juego falla fotograma tras fotograma, el bucle se detiene y esto
// lo dice con una pantalla de HTML, que no necesita WebGL. Antes seguía intentándolo para siempre: la imagen quieta, el
// mundo avanzando a ciegas y ella caminando hacia un jugador que no veía nada.
import type { FalloBucle } from './BucleJuego';

const BOTON = 'min-height:48px;padding:0 22px;margin:0 6px;font:inherit;color:#e5e0d8;background:#1c1512;border:1px solid #d24a3c;border-radius:4px';

/** @param seguir vuelve a intentarlo desde donde quedó. Recargar siempre está: retoma el último punto guardado. */
export function mostrarRescate(fallo: FalloBucle, seguir: () => void): void {
  document.getElementById('rescate')?.remove();
  if (document.pointerLockElement) document.exitPointerLock();
  const capa = document.createElement('div');
  capa.id = 'rescate';
  capa.setAttribute('role', 'alertdialog');
  capa.setAttribute('aria-labelledby', 'rescate-titulo');
  capa.style.cssText = 'position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(5,5,5,.94);color:#e5e0d8;font:16px/1.5 sans-serif;text-align:center';
  const cuadro = document.createElement('div');
  cuadro.style.maxWidth = '520px';
  const titulo = document.createElement('h2');
  titulo.id = 'rescate-titulo';
  titulo.style.cssText = 'margin:0 0 10px;font-size:22px';
  titulo.textContent = 'El juego se detuvo por un error';
  const texto = document.createElement('p');
  texto.style.margin = '0 0 18px';
  texto.textContent = 'Lo pausé para que nada siga pasando sin que lo veas. Tu partida guardada no se pierde.';
  const boton = (rotulo: string, hacer: () => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = rotulo;
    b.style.cssText = BOTON;
    b.addEventListener('click', hacer);
    return b;
  };
  const otra = boton('Intentar seguir', () => {
    capa.remove();
    seguir();
  });
  // El primer error, para poder contarlo: los siguientes suelen ser consecuencia suya.
  const detalle = document.createElement('p');
  detalle.className = 'rescate__detalle';
  detalle.style.cssText = 'margin:18px 0 0;font-size:12px;opacity:.6;word-break:break-word';
  detalle.textContent = `${fallo.donde}: ${fallo.primero instanceof Error ? fallo.primero.message : String(fallo.primero)}`;
  cuadro.append(titulo, texto, otra, boton('Volver a cargar', () => window.location.reload()), detalle);
  capa.append(cuadro);
  document.body.append(capa);
  otra.focus();
}
