// Aquí está la bitácora técnica a la vista (M29): cómo terminó cada una de las últimas sesiones y qué falló por fuera del juego.
// Si el navegador se cierra solo, se abre otra vez, se entra aquí y se copia. Los dos botones de abajo provocan lo que la bitácora
// vigila, para ver que el juego vuelve. SOLO EN DESARROLLO, como todo el modo creador.
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { borrarDiagnostico, contarSesion, leerDiagnostico } from '../nucleo/Diagnostico';

type Accion = (texto: string, alPulsar: () => void) => HTMLButtonElement;

export class PanelDiagnostico {
  constructor(
    private readonly ctx: () => ContextoJuego,
    private readonly cerrar: () => void,
  ) {}

  vista(accion: Accion, redibujar: () => void): HTMLElement {
    const caja = document.createElement('div');
    const texto = leerDiagnostico().reverse().map((s) => contarSesion(s)).join('\n\n');
    const hoja = document.createElement('pre');
    hoja.dataset.diagnostico = '';
    hoja.style.cssText = 'white-space:pre-wrap;font:12px/1.5 ui-monospace,Consolas,monospace;margin:0 0 12px;user-select:text';
    hoja.textContent = texto || 'Todavía no hay nada.';
    const nota = document.createElement('p');
    nota.className = 'creador__vivas';
    nota.textContent = 'La más nueva, arriba. «Cortada de golpe» es una sesión que nunca se despidió. Todo se queda en este navegador.';
    const botones = document.createElement('div');
    botones.className = 'creador__lista';
    botones.append(
      accion('Copiar todo', () => void navigator.clipboard?.writeText(texto)),
      accion('Borrar la bitácora', () => {
        borrarDiagnostico();
        redibujar();
      }),
      accion('Probar: quitarle el audio al juego a los 3 s (tiene que volver solo)', () => {
        const { contexto } = this.ctx().audio;
        window.setTimeout(() => void contexto.suspend(), 3000);
        this.cerrar();
      }),
      accion('Probar: reiniciar la tarjeta gráfica a los 3 s (pausa, y la imagen vuelve)', () => {
        const perder = this.ctx().renderizador.webgl.getContext().getExtension('WEBGL_lose_context');
        window.setTimeout(() => perder?.loseContext(), 3000);
        window.setTimeout(() => perder?.restoreContext(), 5000);
        this.cerrar();
      }),
    );
    caja.append(nota, hoja, botones);
    return caja;
  }
}
