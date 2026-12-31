// Aquí armo el HUD completo y lo conecto al bus de eventos: subtítulos,
// objetivos, tarjeta de lugar, pistas, interacción, estado y grabadora.
import type { BusEventos } from '../../nucleo/BusEventos';
import type { MapaEventos } from '../../nucleo/Eventos';
import type { GestorAjustes } from '../../config/Ajustes';
import type { ModoEntrada } from '../../entrada/AccionesEntrada';
import { Subtitulos } from './Subtitulos';
import { AvisoObjetivo } from './AvisoObjetivo';
import { TarjetaLugar } from './TarjetaLugar';
import { Pistas } from './Pistas';
import type { ValoresDificultad } from '../../config/Dificultad';
import { AVISO_POCO_AIRE } from '../../jugador/Respiracion';
import { IndicadorInteraccion } from './IndicadorInteraccion';
import { EstadoJugadorHUD } from './EstadoJugadorHUD';
import { MedidorGrabacion } from './MedidorGrabacion';
import { ContadorFps } from './ContadorFps';
import { SistemaDialogo } from '../../voz/SistemaDialogo';
import { crearMotorVoz } from '../../voz/MotorVoz';
import { t } from '../../i18n/Idioma';

export interface EstadoHUD {
  interaccion: string | null;
  interaccionDiscreta: boolean;
  aire: number;
  aguantando: boolean;
  energia: number;
  bateria: number;
  linterna: boolean;
  medicion: number | null;
  dtReal: number;
  /** Un momento de la historia en que solo puedo mirar: la mira y los botones que no sirven se apartan. */
  soloMirar: boolean;
  escalaResolucion: number;
  /** En PC: el ratón no está capturado (hay que hacer clic para mirar). */
  ratonLibre: boolean;
}

/** Función que traduce una posición del mundo a una flecha relativa a la mirada. */
export type DireccionRelativa = (x: number, z: number) => string;

export class HUD {
  readonly elemento: HTMLDivElement;
  readonly fundido: HTMLDivElement;
  /** ¿Lo que suena en (x, z) me llega? El juego lo fija con el piso armado (un cuarto acolchado aísla). */
  oyeDesde: (x: number, z: number) => boolean = () => true;
  private readonly subtitulos = new Subtitulos();
  /** Las líneas del guion: subtítulo traducido y, si tienen voz, la voz sintetizada (también para la intro). */
  readonly dialogo: SistemaDialogo;
  private readonly objetivo = new AvisoObjetivo();
  private readonly tarjeta = new TarjetaLugar();
  /** La tarjeta de capítulo vive DENTRO del fundido: solo se ve mientras la pantalla está a negro. */
  private readonly capitulo = new TarjetaLugar();
  private ocultarCapitulo = 0;
  private leerEnNegro = 0;
  private readonly pistas: Pistas;
  private readonly interaccion = new IndicadorInteraccion();
  private readonly estado = new EstadoJugadorHUD();
  private readonly medidor = new MedidorGrabacion();
  private readonly fps = new ContadorFps();
  private readonly avisoRaton: HTMLDivElement;
  /** La ayuda visual del aire: el borde de la pantalla que late cuando queda poco. */
  private readonly avisoAire: HTMLDivElement;

  constructor(
    bus: BusEventos<MapaEventos>,
    private readonly ajustes: GestorAjustes,
    private readonly modo: () => ModoEntrada,
    direccion: DireccionRelativa,
    /** La dificultad en juego: si muestra las pistas, el indicador del aire y su ayuda visual. */
    private readonly dificultad: () => ValoresDificultad,
  ) {
    this.pistas = new Pistas(modo);
    this.dialogo = new SistemaDialogo(bus, ajustes, this.subtitulos, crearMotorVoz());
    this.elemento = document.createElement('div');
    this.elemento.className = 'hud hud--oculto';
    this.fundido = document.createElement('div');
    this.fundido.className = 'fundido';
    this.fundido.append(this.capitulo.elemento);
    this.avisoRaton = document.createElement('div');
    this.avisoRaton.className = 'aviso-raton';
    this.avisoRaton.textContent = 'Haz clic para controlar la mirada';
    this.avisoAire = document.createElement('div');
    this.avisoAire.className = 'aviso-aire';
    this.avisoAire.setAttribute('aria-hidden', 'true');
    this.elemento.append(
      this.avisoAire,
      this.interaccion.mira,
      this.interaccion.elemento,
      this.subtitulos.elemento,
      this.objetivo.elemento,
      this.tarjeta.elemento,
      this.pistas.elemento,
      this.estado.elemento,
      this.medidor.elemento,
      this.fps.elemento,
      this.avisoRaton,
    );

    bus.on('sonido-relevante', (s) => {
      // Lo que no me llega (un cuarto acolchado lo aísla) tampoco sale escrito: los subtítulos no oyen más que yo.
      if (!this.ajustes.valores.subtitulosEfectos || !s.descripcion || !this.oyeDesde(s.x, s.z)) return;
      this.subtitulos.mostrar(`[${t(s.descripcion)} ${direccion(s.x, s.z)}]`, 2.6, true);
    });
    // En el susto ya no hay nada que usar: el indicador que estuviera a la vista no se queda encima de su cara.
    bus.on('susto', () => this.interaccion.actualizar(null, this.modo()));
    bus.on('objetivo', (o) => this.objetivo.mostrar(o.texto, o.nuevo));
    bus.on('tarjeta', (t) => (t.estilo === 'capitulo' ? this.capitulo : this.tarjeta).mostrar(t.titulo, t.subtitulo, t.estilo));
    bus.on('pista', (p) => {
      if (this.dificultad().pistas) this.pistas.agregar(p.texto);
    });
  }

  fijarVisible(visible: boolean): void {
    this.elemento.classList.toggle('hud--oculto', !visible);
  }

  /** Modo cine (la introducción): del HUD solo se ven los subtítulos. */
  modoCine(activo: boolean): void {
    this.elemento.classList.toggle('hud--cine', activo);
    if (activo) this.elemento.classList.remove('hud--oculto');
    else this.elemento.classList.add('hud--oculto');
  }

  /** El audio del juego: los subtítulos van con su reloj y la voz se calla cuando se suspende. */
  conectarAudio(contexto: BaseAudioContext): void {
    this.dialogo.conectarAudio(contexto);
  }

  limpiar(): void {
    this.dialogo.callar();
    this.subtitulos.limpiar();
    this.objetivo.ocultar();
    this.tarjeta.ocultar();
    this.capitulo.ocultar();
    this.pistas.limpiar();
  }

  /**
   * Fundido a negro (o desde negro) con la duración indicada. `seLee`: con la pantalla ya a negro, los subtítulos (y nada
   * más del HUD) pasan por encima: lo que se dice en lo oscuro también se lee (M30).
   */
  fundir(aNegro: boolean, segundos: number, seLee = false): void {
    window.clearTimeout(this.leerEnNegro);
    this.elemento.classList.remove('hud--en-negro');
    if (aNegro && seLee) this.leerEnNegro = window.setTimeout(() => this.elemento.classList.add('hud--en-negro'), segundos * 1000);
    this.fundido.style.transition = `opacity ${segundos}s ease`;
    this.fundido.style.opacity = aNegro ? '1' : '0';
    // Al volver la imagen, la tarjeta de capítulo se va con el negro: no debe reaparecer en el próximo fundido.
    window.clearTimeout(this.ocultarCapitulo);
    if (!aNegro) this.ocultarCapitulo = window.setTimeout(() => this.capitulo.ocultar(), segundos * 1000);
  }

  actualizar(e: EstadoHUD): void {
    this.elemento.parentElement?.toggleAttribute('data-solo-mirar', e.soloMirar);
    this.interaccion.actualizar(e.interaccion, this.modo(), e.interaccionDiscreta);
    // La accesibilidad no depende de la dificultad: Ajustes devuelve el indicador y enciende la ayuda.
    const d = this.dificultad();
    const v = this.ajustes.valores;
    this.estado.actualizar(e.aire, e.aguantando, e.energia, e.bateria, e.linterna, d.indicadorAire || v.indicadorAireSiempre);
    const poco = (d.ayudaAire || v.ayudaVisualAire) && e.aguantando && e.aire < AVISO_POCO_AIRE;
    this.avisoAire.classList.toggle('aviso-aire--activo', poco);
    this.avisoAire.classList.toggle('aviso-aire--quieto', v.reducirDestellos);
    this.medidor.actualizar(e.medicion);
    this.fps.actualizar(e.dtReal, this.ajustes.valores.mostrarFps, e.escalaResolucion);
    this.avisoRaton.classList.toggle('aviso-raton--visible', e.ratonLibre);
  }
}
