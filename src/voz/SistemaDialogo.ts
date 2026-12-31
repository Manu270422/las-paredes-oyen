// Aquí está el sistema de diálogo: cuando el guion de un piso (o la intro) dice una línea, la traduzco al idioma del
// jugador, la muestro en los subtítulos y, si tiene voz, la digo: con su grabación si existe (VocesGrabadas) y si no con
// la voz sintetizada del sistema. Subtítulo y voz salen del mismo pedido: la cita se revela palabra por palabra a medida que se dice.
//
// Respeto los ajustes: subtítulos encendidos o no (la voz suena igual), voces encendidas o no (los subtítulos salen
// igual) y el volumen. Al pausar, una grabación se congela con el resto del audio y sigue donde iba. La del sistema se calla: la del sistema no se puede pausar a la
// mitad en todos los dispositivos, y una voz que sigue hablando con el juego en pausa es justo la desincronía que
// hay que evitar.
import type { BusEventos } from '../nucleo/BusEventos';
import type { MapaEventos } from '../nucleo/Eventos';
import type { GestorAjustes } from '../config/Ajustes';
import { idiomaActual, t } from '../i18n/Idioma';
import { duracionLectura, type Subtitulos } from '../ui/hud/Subtitulos';
import { HABLANTES, lineaConVoz, separarCita, type DefHablante, type IdHablante } from './Hablantes';
import type { MotorVoz } from './MotorVoz';
import { claveDeLinea, VocesGrabadas, type FichaVoz } from './VocesGrabadas';
import { motorDe, type MotorAudio } from '../audio/MotorAudio';
import type { Posicion3D } from '../audio/TiposAudio';

/** Lo que se dice, además de lo que se muestra. */
interface Dicho {
  /** La línea entera, como la escribió el guion. */
  readonly linea: string;
  readonly hablante: DefHablante;
  /** La cita en español: por ella busco la grabación. */
  readonly citaEs: string;
  readonly posicion?: Posicion3D;
  readonly alTerminar?: () => void;
}

export class SistemaDialogo {
  grabadas: VocesGrabadas | null = null;
  private motor: MotorAudio | null = null;
  /** La línea que se está diciendo en voz alta. */
  private diciendo: string | null = null;

  constructor(
    bus: BusEventos<MapaEventos> | null,
    private readonly ajustes: GestorAjustes,
    private readonly subtitulos: Subtitulos,
    private readonly voz: MotorVoz,
  ) {
    bus?.on('subtitulo', (s) => this.decir(s.texto, s.duracion ?? 3, s.tipo === 'efecto', s.posicion, s.alTerminar));
    bus?.on('voz-cortada', ({ texto }) => {
      // Solo esa: si ahora habla otro, sigue.
      if (this.diciendo === texto) this.callar();
      this.subtitulos.borrar(t(texto));
    });
  }

  /** El audio del juego: con él, los subtítulos usan su reloj y la voz se calla cuando se suspende. */
  conectarAudio(contexto: BaseAudioContext): void {
    this.subtitulos.reloj = () => contexto.currentTime;
    contexto.addEventListener('statechange', () => {
      if (contexto.state !== 'running') this.callarSistema();
    });
    this.motor = motorDe(contexto);
    if (!this.motor) return;
    this.grabadas = new VocesGrabadas(this.motor);
    // Al morir o cambiar de piso, tampoco habla después lo que todavía estaba por llegar (CX-27).
    this.motor.alDetenerTodo = () => this.callar();
  }

  private get volumen(): number {
    const v = this.ajustes.valores;
    return v.volumenMaestro * v.volumenVoces;
  }

  /** ¿Quiere el jugador oír voces? */
  private get quiereVoces(): boolean {
    return this.ajustes.valores.vocesNarradas && this.volumen > 0.01;
  }

  /** Una línea del guion, escrita en español: la traduzco, la muestro y, si tiene voz, la digo. */
  decir(textoEs: string, duracion: number, efecto: boolean, posicion?: Posicion3D, alTerminar?: () => void): void {
    if (!textoEs) return;
    const v = this.ajustes.valores;
    const mostrado = t(textoEs);
    const linea = lineaConVoz(textoEs, mostrado);
    const permitido = efecto ? v.subtitulos || v.subtitulosEfectos : v.subtitulos;
    if (!linea) {
      if (permitido) this.subtitulos.mostrar(mostrado, duracion, efecto);
      if (alTerminar) window.setTimeout(alTerminar, duracionLectura(mostrado, duracion) * 1000);
      return;
    }
    const dicho = { linea: textoEs, hablante: linea.hablante, citaEs: separarCita(textoEs)!.cita, posicion, alTerminar };
    this.conVoz(dicho, mostrado, linea.descripcion, linea.cita, duracion, efecto, permitido);
  }

  /**
   * Una línea dicha por un hablante concreto (la narración de la intro): todo el texto es la cita. alTerminar
   * avisa cuando la voz termina (enseguida si no hay voz: quien narra pone el tiempo mínimo).
   */
  narrar(textoEs: string, hablante: IdHablante, duracion: number, alTerminar?: () => void): void {
    const mostrado = t(textoEs);
    const dicho = { linea: textoEs, hablante: HABLANTES[hablante], citaEs: textoEs, alTerminar };
    this.conVoz(dicho, mostrado, '', mostrado, duracion, false, this.ajustes.valores.subtitulos);
  }

  private conVoz(dicho: Dicho, texto: string, descripcion: string, cita: string, duracion: number, efecto: boolean, mostrar: boolean): void {
    const { hablante, alTerminar } = dicho;
    const idioma = idiomaActual();
    const grabada = this.quiereVoces ? (this.grabadas?.buscar(dicho.citaEs, idioma, hablante.id) ?? null) : null;
    // Si la que suena importa más, esta queda solo escrita.
    const turno = !grabada || this.grabadas!.tieneTurno(grabada);
    const sistema = this.quiereVoces && turno && this.voz.disponible(idioma);
    const hablar = (grabada !== null && turno) || sistema;
    const control = mostrar
      ? this.subtitulos.mostrarLinea({
          texto,
          duracion,
          efecto,
          hablante: { nombre: t(hablante.nombre), color: hablante.color },
          descripcion,
          cita,
          velocidadVoz: hablante.velocidad,
          conVoz: hablar,
        })
      : null;
    // Sin voz, "terminó de decirse" cuando terminó de leerse.
    const soloLeer = (): void => {
      if (alTerminar) window.setTimeout(alTerminar, duracionLectura(texto, duracion) * 1000);
    };
    const terminar = (): void => {
      if (this.diciendo === dicho.linea) this.diciendo = null;
      control?.terminarVoz();
      alTerminar?.();
    };
    if (!hablar) return soloLeer();
    this.callar();
    this.diciendo = dicho.linea;
    const conSistema = (): void => {
      if (!sistema) return soloLeer();
      this.voz.hablar({
        texto: cita,
        idioma,
        hablante,
        volumen: this.volumen,
        alEmpezar: () => {
          this.motor?.fijarHablando(true);
          control?.empezarVoz();
        },
        alPalabra: (c) => control?.palabra(c),
        alTerminar: () => {
          this.motor?.fijarHablando(false);
          terminar();
        },
      });
    };
    if (!grabada) return conSistema();
    this.grabadas!.hablar(grabada, { idioma, posicion: dicho.posicion, alEmpezar: (dura) => control?.empezarVoz(dura), alTerminar: terminar, alFallar: conSistema });
  }

  /** Lo que alguien grabó de esta página, en el orden en que está escrito. Vacío si no hay o si ahora no se puede oír. */
  leido(pagina: string): readonly FichaVoz[] {
    if (!this.grabadas || !this.quiereVoces || this.motor?.contexto.state !== 'running') return [];
    const texto = claveDeLinea(pagina);
    const idioma = idiomaActual();
    return this.grabadas.todas
      .filter((f) => f.lectura && f.archivos[idioma])
      .map((ficha) => ({ ficha, donde: texto.indexOf(claveDeLinea(ficha.es)) }))
      .filter((x) => x.donde >= 0)
      .sort((a, b) => a.donde - b.donde)
      .map((x) => x.ficha);
  }

  /** Digo esas líneas una tras otra, sin subtítulo (el texto está a la vista). */
  leer(fichas: readonly FichaVoz[], alTerminar: () => void): void {
    this.callar();
    const [ficha, ...resto] = fichas;
    if (!ficha) return alTerminar();
    this.grabadas!.hablar(ficha, { idioma: idiomaActual(), alTerminar: () => this.leer(resto, alTerminar), alFallar: alTerminar });
  }

  callar(): void {
    this.diciendo = null;
    this.grabadas?.callar();
    this.callarSistema();
  }

  private callarSistema(): void {
    this.voz.callar();
    // Si la que habla es una grabación en pausa, lo demás sigue apartado para cuando vuelva.
    if (!this.grabadas?.hablando) this.motor?.fijarHablando(false);
  }
}
