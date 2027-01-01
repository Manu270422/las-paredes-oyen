// Aquí manejo los ajustes del jugador (brillo, volumen, sensibilidad...).
// Se guardan en el navegador y cualquier sistema puede suscribirse para
// reaccionar en vivo cuando algo cambia en el menú.
import type { NivelCalidad } from './PerfilesCalidad';
import { DIFICULTAD_POR_DEFECTO, esDificultad, type IdDificultad } from './Dificultad';
import { escribirJSON } from '../utilidades/Almacenamiento';
import { esIdioma, idiomaDelSistema, type Idioma } from '../i18n/Idioma';
import { CON_NOVEDADES } from './Novedades';
import { leerVersionado } from '../guardado/AlmacenVersionado';
import type { Migracion } from '../guardado/Versionado';

const CLAVE = 'ajustes';
const VERSION_AJUSTES = 1;

interface AjustesGuardados {
  version: typeof VERSION_AJUSTES;
  valores: Record<string, unknown>;
}

/** v0 (hasta el Sprint 2) guardaba los valores sueltos, sin versión: los envuelvo. */
const MIGRACIONES: readonly Migracion[] = [{ desde: 0, migrar: (viejo) => ({ valores: viejo }) }];

function sonAjustes(d: Record<string, unknown>): d is Record<string, unknown> & AjustesGuardados {
  return d.version === VERSION_AJUSTES && typeof d.valores === 'object' && d.valores !== null;
}

/** Solo acepto claves que existen y con el tipo correcto: un valor raro no rompe el juego. */
function sanear(valores: Record<string, unknown>): Partial<AjustesJugador> {
  const limpio: Record<string, unknown> = {};
  for (const [clave, porDefecto] of Object.entries(AJUSTES_POR_DEFECTO)) {
    if (typeof valores[clave] === typeof porDefecto) limpio[clave] = valores[clave];
  }
  // La dificultad es un texto, pero no cualquiera: una que no existe vuelve a la de por defecto.
  if (!esDificultad(limpio.dificultad)) delete limpio.dificultad;
  // El idioma también: uno que el juego no tiene vuelve al del sistema.
  if (!esIdioma(limpio.idioma)) delete limpio.idioma;
  return limpio as Partial<AjustesJugador>;
}

export interface AjustesJugador {
  calidad: 'auto' | NivelCalidad;
  sensibilidad: number;
  invertirY: boolean;
  campoVision: number;
  brillo: number;
  volumenMaestro: number;
  volumenEfectos: number;
  volumenAmbiente: number;
  subtitulos: boolean;
  subtitulosEfectos: boolean;
  vibracion: boolean;
  tamanoControles: number;
  mostrarFps: boolean;
  /** Dibujar como mucho 30 veces por segundo: menos calor y batería en un teléfono (apagado: los que dé la pantalla). */
  limitarFps: boolean;
  reducirDestellos: boolean;
  movimientoCabeza: boolean;
  /** Registrar sesiones de prueba en este dispositivo (playtesting). Apagado por defecto. */
  telemetria: boolean;
  /** La dificultad que viene marcada al empezar una partida nueva: la última que eligió el jugador. */
  dificultad: IdDificultad;
  /** Mostrar el indicador del aire aunque la dificultad lo oculte (accesibilidad). */
  indicadorAireSiempre: boolean;
  /** Al morir y en el final: sin su cara ni el grito fuerte, un fundido (accesibilidad). */
  sinSustosFuertes: boolean;
  /** Con poco aire: el borde de la pantalla late y un subtítulo avisa antes del jadeo (accesibilidad). */
  ayudaVisualAire: boolean;
  /**
   * Cambiar de piso con un fundido (pulsando E en la boca del tramo) en vez de caminar los escalones: bajar
   * girando en el descanso puede marear (accesibilidad).
   */
  escalerasConFundido: boolean;
  /** Idioma de la interfaz, los subtítulos y las voces. Se cambia en vivo (también desde la pausa). */
  idioma: Idioma;
  /** Leer en voz alta las líneas con voz y la narración de la intro (voz sintetizada del sistema). */
  vocesNarradas: boolean;
  /** Volumen de esas voces (se multiplica por el general). */
  volumenVoces: number;
  /** Ya vio la introducción (la primera vez sale sola antes del menú). */
  introVista: boolean;
  /** Mis manos a la vista (M39). Sin esto en lo guardado, a la vista. Solo existe donde existe lo nuevo (Novedades.ts). */
  manos?: boolean;
}

export const AJUSTES_POR_DEFECTO: AjustesJugador = {
  calidad: 'auto',
  sensibilidad: 1,
  invertirY: false,
  campoVision: 72,
  brillo: 1,
  volumenMaestro: 0.9,
  volumenEfectos: 1,
  volumenAmbiente: 0.8,
  subtitulos: true,
  subtitulosEfectos: true,
  vibracion: true,
  tamanoControles: 1,
  mostrarFps: false,
  limitarFps: false,
  reducirDestellos: false,
  movimientoCabeza: true,
  telemetria: false,
  dificultad: DIFICULTAD_POR_DEFECTO,
  indicadorAireSiempre: false,
  sinSustosFuertes: false,
  ayudaVisualAire: false,
  escalerasConFundido: false,
  // El de verdad lo pone GestorAjustes con el idioma del sistema, si el jugador nunca eligió uno.
  idioma: 'es',
  vocesNarradas: true,
  volumenVoces: 0.9,
  introVista: false,
  ...(CON_NOVEDADES ? { manos: true } : {}),
};

type Oyente = (ajustes: Readonly<AjustesJugador>, clave: keyof AjustesJugador | null) => void;

export class GestorAjustes {
  private datos: AjustesJugador;
  private readonly oyentes = new Set<Oyente>();
  /** Ajustes de una versión más nueva del juego: juego con los valores por defecto, pero no los piso. */
  private readonly guardable: boolean;

  constructor() {
    // Mezclo lo guardado con los valores por defecto, por si agrego ajustes nuevos en el futuro.
    const carga = leerVersionado<AjustesGuardados>(CLAVE, VERSION_AJUSTES, MIGRACIONES, sonAjustes);
    this.datos = { ...AJUSTES_POR_DEFECTO, idioma: idiomaDelSistema(), ...(carga.estado === 'ok' ? sanear(carga.datos.valores) : {}) };
    this.guardable = carga.estado !== 'futuro';
  }

  get valores(): Readonly<AjustesJugador> {
    return this.datos;
  }

  cambiar<K extends keyof AjustesJugador>(clave: K, valor: AjustesJugador[K]): void {
    if (this.datos[clave] === valor) return;
    this.datos = { ...this.datos, [clave]: valor };
    this.guardar();
    for (const oyente of this.oyentes) oyente(this.datos, clave);
  }

  restablecer(): void {
    // Restablecer no olvida el idioma ni la intro vista: nadie quiere volver a buscar su idioma en otro.
    this.datos = { ...AJUSTES_POR_DEFECTO, idioma: this.datos.idioma, introVista: this.datos.introVista };
    this.guardar();
    for (const oyente of this.oyentes) oyente(this.datos, null);
  }

  /** Me suscribo a los cambios. Devuelvo la función para desuscribirme. */
  suscribir(oyente: Oyente): () => void {
    this.oyentes.add(oyente);
    return () => this.oyentes.delete(oyente);
  }

  private guardar(): void {
    if (this.guardable) escribirJSON(CLAVE, { version: VERSION_AJUSTES, valores: this.datos });
  }
}
