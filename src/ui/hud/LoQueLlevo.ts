// Aquí está la línea que dice qué hace la acción de la mano izquierda mientras llevo una botella o una lata (M40): «[G] Lanzar», o
// «[G] Dejar sin ruido» si estoy agachado. Sale al recogerla y cada vez que eso cambia, y se va sola: no se queda estorbando. Con las
// pistas apagadas (la dificultad), no sale. En pantalla táctil lo dice el propio botón.
// Usa los estilos del indicador de interacción (estilos/hud.css), abajo del todo.
import { t } from '../../i18n/Idioma';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';

/** Lo que se queda a la vista (s), y las veces que alcanza para aprendérselo: después, menos. */
const DURA = 4.5;
const YA_SE_SABE = 6;
const BREVE = 1.8;
/**
 * La acción es la del señuelo, con sus teclas (entrada/Glifos.ts). Las repito porque importarlo desde aquí cambiaría el orden de los
 * módulos de la versión publicada; que sigan siendo las mismas lo comprueba sueltosM40.spec.ts.
 */
const TECLA = { teclado: 'G', mando: 'X', tactil: '' } as const;

export class LoQueLlevo {
  private elemento: HTMLDivElement | null = null;
  private texto: string | null = null;
  private hasta = 0;
  private veces = 0;
  private aLaVista = false;

  /** Cada cuadro: qué haría la acción ahora (o null: nada). */
  decir(texto: string | null, ctx: ContextoJuego): void {
    const { ahora } = ctx.programador;
    if (texto !== this.texto) {
      this.texto = texto;
      if (texto !== null) {
        this.hasta = ahora + (this.veces++ < YA_SE_SABE ? DURA : BREVE);
        this.poner(texto, ctx);
      }
    }
    const si = this.texto !== null && ahora < this.hasta && ctx.entrada.modo !== 'tactil' && ctx.dificultad.pistas;
    if (si === this.aLaVista) return;
    this.aLaVista = si;
    this.elemento?.classList.toggle('interaccion--visible', si);
  }

  private poner(texto: string, ctx: ContextoJuego): void {
    if (!this.elemento) {
      const hud = document.querySelector('.hud');
      if (!hud) return;
      this.elemento = document.createElement('div');
      this.elemento.className = 'interaccion interaccion--discreta';
      this.elemento.dataset.lleva = '';
      const tecla = document.createElement('span');
      tecla.className = 'interaccion__glifo';
      this.elemento.append(tecla, document.createElement('span'));
      hud.append(this.elemento);
    }
    const [tecla, dice] = this.elemento.children;
    tecla.textContent = TECLA[ctx.entrada.modo];
    dice.textContent = t(texto);
  }

  quitar(): void {
    this.elemento?.remove();
    this.elemento = null;
    this.texto = null;
    this.aLaVista = false;
  }
}
