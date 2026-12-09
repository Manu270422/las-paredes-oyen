// Aquí está el sistema de diálogo: cuando el guion de un piso (o la intro) dice una línea, la traduzco al idioma del
// jugador, la muestro en los subtítulos y, si tiene voz, la pronuncio con la voz sintetizada del sistema. Subtítulo
// y voz salen del mismo pedido: la cita se revela palabra por palabra a medida que se dice.
//
// Respeto los ajustes: subtítulos encendidos o no (la voz suena igual), voces encendidas o no (los subtítulos salen
// igual) y el volumen. Al pausar (el audio se suspende) la voz se calla: la del sistema no se puede pausar a la
// mitad en todos los dispositivos, y una voz que sigue hablando con el juego en pausa es justo la desincronía que
// hay que evitar.
import type { BusEventos } from '../nucleo/BusEventos';
import type { MapaEventos } from '../nucleo/Eventos';
import type { GestorAjustes } from '../config/Ajustes';
import { idiomaActual, t } from '../i18n/Idioma';
import { duracionLectura, type Subtitulos } from '../ui/hud/Subtitulos';
import { HABLANTES, lineaConVoz, type DefHablante, type IdHablante } from './Hablantes';
import type { MotorVoz } from './MotorVoz';

export class SistemaDialogo {
  constructor(
    bus: BusEventos<MapaEventos> | null,
    private readonly ajustes: GestorAjustes,
    private readonly subtitulos: Subtitulos,
    private readonly voz: MotorVoz,
  ) {
    bus?.on('subtitulo', (s) => this.decir(s.texto, s.duracion ?? 3, s.tipo === 'efecto'));
  }

  /** El audio del juego: con él, los subtítulos usan su reloj y la voz se calla cuando se suspende. */
  conectarAudio(contexto: BaseAudioContext): void {
    this.subtitulos.reloj = () => contexto.currentTime;
    contexto.addEventListener('statechange', () => {
      if (contexto.state !== 'running') this.callar();
    });
  }

  private get volumen(): number {
    const v = this.ajustes.valores;
    return v.volumenMaestro * v.volumenVoces;
  }

  /** ¿Puedo pronunciar algo ahora? */
  private puedeHablar(): boolean {
    return this.ajustes.valores.vocesNarradas && this.volumen > 0.01 && this.voz.disponible(idiomaActual());
  }

  /** Una línea del guion, escrita en español: la traduzco, la muestro y, si tiene voz, la digo. */
  decir(textoEs: string, duracion: number, efecto: boolean): void {
    if (!textoEs) return;
    const v = this.ajustes.valores;
    const mostrado = t(textoEs);
    const linea = lineaConVoz(textoEs, mostrado);
    const permitido = efecto ? v.subtitulos || v.subtitulosEfectos : v.subtitulos;
    if (!linea) {
      if (permitido) this.subtitulos.mostrar(mostrado, duracion, efecto);
      return;
    }
    this.conVoz(linea.hablante, mostrado, linea.descripcion, linea.cita, duracion, efecto, permitido);
  }

  /**
   * Una línea dicha por un hablante concreto (la narración de la intro): todo el texto es la cita. alTerminar
   * avisa cuando la voz termina (enseguida si no hay voz: quien narra pone el tiempo mínimo).
   */
  narrar(textoEs: string, hablante: IdHablante, duracion: number, alTerminar?: () => void): void {
    const mostrado = t(textoEs);
    this.conVoz(HABLANTES[hablante], mostrado, '', mostrado, duracion, false, this.ajustes.valores.subtitulos, alTerminar);
  }

  private conVoz(
    hablante: DefHablante,
    texto: string,
    descripcion: string,
    cita: string,
    duracion: number,
    efecto: boolean,
    mostrar: boolean,
    alTerminar?: () => void,
  ): void {
    const hablar = this.puedeHablar();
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
    if (!hablar) {
      // Sin voz, "terminó de decirse" cuando terminó de leerse.
      if (alTerminar) window.setTimeout(alTerminar, duracionLectura(texto, duracion) * 1000);
      return;
    }
    this.voz.hablar({
      texto: cita,
      idioma: idiomaActual(),
      hablante,
      volumen: this.volumen,
      alEmpezar: () => control?.empezarVoz(),
      alPalabra: (c) => control?.palabra(c),
      alTerminar: () => {
        control?.terminarVoz();
        alTerminar?.();
      },
    });
  }

  callar(): void {
    this.voz.callar();
  }
}
