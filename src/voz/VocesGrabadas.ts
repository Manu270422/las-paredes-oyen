// Aquí están las voces de verdad: las grabaciones de public/voces/. Si una línea del guion tiene la suya, suena esa; si no,
// la dice la voz del dispositivo (MotorVoz), y si tampoco hay, quedan los subtítulos. Agregar una voz no toca código:
// se pone el archivo en su carpeta y `node herramientas/voces.mjs` arma el manifiesto (docs/voces/GUION-DE-VOCES.md).
//
// Una voz grabada pasa por el motor de audio como cualquier sonido: tiene posición, los muros la tapan, la pausa la
// congela a mitad de palabra y sigue al volver, y lo demás se aparta mientras habla.
//
// Carga: el manifiesto al empezar; los archivos (comprimidos, unos 40 KB cada uno) de a uno y sin prisa; se decodifican
// al usarse y solo guardo las últimas. Un diálogo largo descomprimido pesa megas: tenerlos todos no cabe en un celular.
import type { FuenteSonido } from '../audio/FuenteSonido';
import type { MotorAudio } from '../audio/MotorAudio';
import type { Posicion3D } from '../audio/TiposAudio';
import { idiomaActual, type Idioma } from '../i18n/Idioma';
import { esTrato, tratarVoz, type Trato } from './Tratamiento';

const CARPETA = 'voces/';
/** Cuántas guardo ya listas para sonar. */
const LISTAS = 4;
/** Si una grabación tarda más que esto en llegar, la línea la dice la voz del dispositivo. En pausa no corre. */
const ESPERA_MS = 1000;
const REVISAR_MS = 50;
/** Una descarga que no termina en esto se suelta: la próxima vez se intenta de nuevo, y las demás no la esperan. */
const DESCARGA_MS = 15_000;
/** Empiezo a traer los archivos cuando el juego ya cargó. */
const ANTES_DE_TRAER_MS = 6000;

export interface FichaVoz {
  readonly id: string;
  /** Lo que se dice, en español: así la reconozco en el guion. */
  readonly es: string;
  readonly trato: Trato;
  /** Una línea menos importante no interrumpe a otra (2 = historia, 1 = ambiente). */
  readonly prioridad: number;
  readonly ganancia: number;
  /** Se oye al leer un documento (el botón «Escuchar»). Sin esto, una frase igual dicha en otra parte no cuenta. */
  readonly lectura?: boolean;
  /** Dos personas dicen lo mismo palabra por palabra: esta es la de ese hablante (M24, la cinta del 401). */
  readonly hablante?: string;
  readonly archivos: Partial<Record<Idioma, string>>;
}

export interface PedidoGrabada {
  readonly idioma: Idioma;
  /** De dónde sale. Sin ella, suena en mi cabeza (la cinta en mis audífonos). */
  readonly posicion?: Posicion3D | null;
  /** Empezó a sonar, y cuánto dura (s): los subtítulos llevan su ritmo. */
  alEmpezar?(duracion: number): void;
  alTerminar?(): void;
  /** No se pudo (el archivo no llegó o está dañado): que la diga otro. */
  alFallar?(): void;
}

/** Comparo lo que se dice, sin mayúsculas ni comillas (los puntos suspensivos sí cuentan: son otra forma de decirlo). */
export const claveDeLinea = (texto: string): string => texto.toLowerCase().replace(/[«»“”"]/g, '').replace(/\s+/g, ' ').trim();

/** Con qué clave la encuentro: por su texto y, si dos personas dicen lo mismo, también por quién lo dice. */
export const claveDeFicha = (f: Pick<FichaVoz, 'es' | 'hablante'>): string => (f.hablante ? `${f.hablante}|` : '') + claveDeLinea(f.es);

/** Una línea que habla, o que está por hablar. */
interface Turno {
  readonly ficha: FichaVoz;
  fuente: FuenteSonido | null;
  /** Mientras espera su grabación (CX-26). */
  reloj: number;
}

export class VocesGrabadas {
  /** Resuelta cuando ya sé qué grabaciones hay. */
  readonly lista: Promise<void>;
  private readonly fichas = new Map<string, FichaVoz>();
  private readonly archivos = new Map<string, Promise<ArrayBuffer>>();
  private readonly listas = new Map<string, AudioBuffer>();
  private sonando: Turno | null = null;

  constructor(private readonly motor: MotorAudio) {
    this.lista = this.leerManifiesto();
  }

  get hablando(): boolean {
    return this.sonando !== null;
  }

  get todas(): readonly FichaVoz[] {
    return [...this.fichas.values()];
  }

  /** ¿Esta línea (en español) está grabada en este idioma? */
  buscar(citaEs: string, idioma: Idioma, hablante = ''): FichaVoz | null {
    const clave = claveDeLinea(citaEs);
    const ficha = this.fichas.get(`${hablante}|${clave}`) ?? this.fichas.get(clave);
    return ficha?.archivos[idioma] ? ficha : null;
  }

  /** ¿Puede hablar, o la que suena importa más? */
  tieneTurno(ficha: FichaVoz): boolean {
    return !this.sonando || ficha.prioridad >= this.sonando.ficha.prioridad;
  }

  hablar(ficha: FichaVoz, pedido: PedidoGrabada): void {
    this.callar();
    const turno: Turno = { ficha, fuente: null, reloj: 0 };
    this.sonando = turno;
    let falta = ESPERA_MS;
    // undefined: todavía no llega; null: no se pudo.
    let llego: AudioBuffer | null | undefined;
    const resolver = (): void => {
      // En pausa no habla nadie, ni la grabación ni el respaldo: decido al volver.
      if (this.sonando !== turno || turno.fuente || this.motor.detenido) return;
      if (llego === undefined && falta > 0) return;
      window.clearInterval(turno.reloj);
      if (llego) return this.empezar(turno, llego, pedido);
      this.sonando = null;
      pedido.alFallar?.();
    };
    turno.reloj = window.setInterval(() => {
      if (!this.motor.detenido) falta -= REVISAR_MS;
      resolver();
    }, REVISAR_MS);
    // Si llega tarde queda lista para la próxima vez: este turno ya no es suyo.
    void this.preparar(ficha, pedido.idioma).then((buffer) => {
      llego = buffer;
      resolver();
    });
  }

  private empezar(turno: Turno, buffer: AudioBuffer, pedido: PedidoGrabada): void {
    const fuente = this.motor.reproducirVoz(buffer, pedido.posicion ?? null);
    turno.fuente = fuente;
    this.motor.fijarHablando(true);
    fuente.alTerminar = () => {
      if (this.sonando !== turno) return;
      this.sonando = null;
      this.motor.fijarHablando(false);
      pedido.alTerminar?.();
    };
    pedido.alEmpezar?.(buffer.duration);
  }

  callar(): void {
    const actual = this.sonando;
    if (!actual) return;
    this.sonando = null;
    window.clearInterval(actual.reloj);
    if (!actual.fuente) return;
    actual.fuente.detener(0.12);
    this.motor.fijarHablando(false);
  }

  private async leerManifiesto(): Promise<void> {
    try {
      const respuesta = await fetch(`${CARPETA}manifiesto.json`, { cache: 'no-cache' });
      if (!respuesta.ok) return;
      const { voces } = (await respuesta.json()) as { voces?: Partial<FichaVoz>[] };
      for (const v of voces ?? []) {
        if (typeof v.id !== 'string' || typeof v.es !== 'string' || !v.archivos) continue;
        const ficha: FichaVoz = { id: v.id, es: v.es, archivos: v.archivos, trato: esTrato(v.trato) ? v.trato : 'natural', prioridad: v.prioridad ?? 2, ganancia: v.ganancia ?? 1, lectura: v.lectura === true, hablante: v.hablante };
        this.fichas.set(claveDeFicha(ficha), ficha);
      }
      if (this.fichas.size > 0) window.setTimeout(() => void this.traerTodas(), ANTES_DE_TRAER_MS);
    } catch {
      // Sin manifiesto o sin red: hablan las voces del dispositivo.
    }
  }

  /** De a una, sin competir con el juego. */
  private async traerTodas(): Promise<void> {
    for (const ficha of this.fichas.values()) {
      const ruta = ficha.archivos[idiomaActual()];
      if (ruta) await this.traer(ruta).catch(() => {});
    }
  }

  private traer(ruta: string): Promise<ArrayBuffer> {
    let archivo = this.archivos.get(ruta);
    if (!archivo) {
      const corte = new AbortController();
      const reloj = window.setTimeout(() => corte.abort(), DESCARGA_MS);
      archivo = fetch(CARPETA + ruta, { signal: corte.signal })
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.arrayBuffer();
        })
        .finally(() => window.clearTimeout(reloj));
      this.archivos.set(ruta, archivo);
      // Si falló, la próxima vez lo intento de nuevo.
      archivo.catch(() => this.archivos.delete(ruta));
    }
    return archivo;
  }

  private async preparar(ficha: FichaVoz, idioma: Idioma): Promise<AudioBuffer | null> {
    const ruta = ficha.archivos[idioma];
    if (!ruta) return null;
    const guardada = this.listas.get(ruta);
    if (guardada) return guardada;
    try {
      // Una copia: al decodificar, el navegador se queda con los bytes.
      const crudo = await this.motor.contexto.decodeAudioData((await this.traer(ruta)).slice(0));
      const buffer = await tratarVoz(crudo, ficha.trato, ficha.ganancia);
      this.listas.set(ruta, buffer);
      if (this.listas.size > LISTAS) this.listas.delete(this.listas.keys().next().value as string);
      return buffer;
    } catch (causa) {
      this.archivos.delete(ruta);
      console.warn(`[voces] No pude usar "${ruta}".`, causa);
      return null;
    }
  }
}
