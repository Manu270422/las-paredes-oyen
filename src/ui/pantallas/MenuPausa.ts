// Aquí está el menú de pausa: muestra el objetivo actual (para quien
// retoma la partida después de un rato) y las opciones.
import { crearBoton } from '../componentes/Boton';
import { crearSelector } from '../componentes/Selector';
import { IDIOMAS, NOMBRE_IDIOMA, type Idioma } from '../../i18n/Idioma';
import type { PuenteTelemetria } from '../PuenteTelemetria';
import { Pantalla } from './Pantalla';

export interface AccionesPausa {
  objetivo(): string | null;
  reanudar(): void;
  documentos(): void;
  ajustes(): void;
  reiniciarPunto(): void;
  /** Si "volver al punto de control" es en realidad empezar de cero (Pesadilla). */
  reinicioDesdeCero(): boolean;
  salirAlMenu(): void;
  /** Para los probadores: exportar el registro desde aquí, sin buscar en Ajustes ni esperar un final. */
  telemetria: PuenteTelemetria;
  /** El idioma, que se cambia aquí mismo sin salir de la partida: la interfaz y lo que se diga después cambian al instante. */
  idioma(): Idioma;
  cambiarIdioma(idioma: Idioma): void;
}

export class MenuPausa extends Pantalla {
  private readonly objetivo: HTMLDivElement;
  private readonly reiniciar: HTMLButtonElement;
  private readonly exportar: HTMLButtonElement;
  private readonly idioma: HTMLDivElement;

  constructor(private readonly acciones: AccionesPausa) {
    super('pausa');
    const contenido = document.createElement('div');
    contenido.className = 'pausa__contenido';
    const izquierda = document.createElement('div');
    izquierda.innerHTML = '<h2 class="pausa__titulo">Pausa</h2>';
    this.objetivo = document.createElement('div');
    this.objetivo.className = 'pausa__objetivo';
    izquierda.appendChild(this.objetivo);
    this.idioma = document.createElement('div');
    this.idioma.className = 'pausa__idioma';
    izquierda.appendChild(this.idioma);
    const opciones = document.createElement('nav');
    opciones.className = 'pausa__opciones';
    opciones.append(
      crearBoton('Continuar', () => acciones.reanudar(), { clase: 'boton--principal' }),
      crearBoton('Documentos', () => acciones.documentos()),
      crearBoton('Ajustes', () => acciones.ajustes()),
      (this.reiniciar = crearBoton('Volver al último punto de control', () => acciones.reiniciarPunto())),
      (this.exportar = crearBoton('Exportar registro de la prueba', () => {
        this.exportar.textContent = acciones.telemetria.exportarTodo() ? 'Registro descargado' : 'Todavía no hay registro';
      })),
      crearBoton('Salir al menú principal', () => acciones.salirAlMenu(), { clase: 'boton--peligro' }),
    );
    contenido.append(izquierda, opciones);
    this.elemento.appendChild(contenido);
    this.alVolver = () => acciones.reanudar();
  }

  protected alMostrar(): void {
    const texto = this.acciones.objetivo();
    this.objetivo.innerHTML = '<small>Objetivo</small>';
    this.objetivo.append(document.createTextNode(texto ?? 'Sal de aquí.'));
    this.reiniciar.textContent = this.acciones.reinicioDesdeCero() ? 'Empezar de nuevo' : 'Volver al último punto de control';
    this.exportar.hidden = !this.acciones.telemetria.activa();
    this.exportar.textContent = 'Exportar registro de la prueba';
    // El selector de idioma se rehace al mostrarse, con el idioma actual marcado.
    this.idioma.replaceChildren(
      crearSelector<Idioma>({
        etiqueta: 'Idioma',
        opciones: IDIOMAS.map((i) => ({ valor: i, texto: NOMBRE_IDIOMA[i] })),
        valor: this.acciones.idioma(),
        alCambiar: (i) => this.acciones.cambiarIdioma(i),
      }),
    );
  }
}
