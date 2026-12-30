// Aquí está la voz sintetizada: el sistema operativo lee en voz alta las líneas con voz, en el idioma del jugador.
// Es el respaldo de las voces grabadas (VocesGrabadas.ts): lo que no tenga grabación lo dice el dispositivo.
//
// Tres caminos, del mejor al peor:
// 1. App de Android con el plugin nativo (@capacitor-community/text-to-speech): el motor de voz de Android. El
//    WebView de Android tiene un fallo conocido con speechSynthesis, así que en la app este es el camino bueno.
//    El plugin se busca por su nombre (registerPlugin); si no está instalado en la app, sigo con el 2.
// 2. Navegador con Web Speech API (window.speechSynthesis): Chrome, Edge, Safari y Firefox de escritorio y Chrome
//    de Android.
// 3. Sin voz: los subtítulos funcionan igual, con su tiempo estimado.
//
// Lo que NO se puede: la voz del sistema no pasa por Web Audio, así que no tiene posición 3D (HRTF) ni la
// reverberación del cuarto. Por eso cada línea con voz suena junto a un efecto propio (el susurro de la cinta, la
// estática del citófono), que sí es espacial, y la voz va baja, como un eco.
import { Capacitor, registerPlugin } from '@capacitor/core';
import type { Idioma } from '../i18n/Idioma';
import type { DefHablante } from './Hablantes';

export interface PedidoVoz {
  texto: string;
  idioma: Idioma;
  hablante: DefHablante;
  /** Multiplica el volumen del hablante (el volumen de efectos del jugador). */
  volumen: number;
  /** Empezó a sonar de verdad (los subtítulos arrancan aquí, no cuando se pidió). */
  alEmpezar?: () => void;
  /** Va a decir la palabra que empieza en este carácter (si el motor lo informa). */
  alPalabra?: (caracter: number) => void;
  alTerminar?: () => void;
}

export interface MotorVoz {
  readonly nombre: 'nativa' | 'web' | 'ninguna';
  /** ¿Puede hablar ahora en este idioma? */
  disponible(idioma: Idioma): boolean;
  hablar(pedido: PedidoVoz): void;
  callar(): void;
}

/** Variantes que prefiero de cada idioma: el juego pasa en Colombia (las del español americano, primero). */
export const PREFERENCIAS_IDIOMA: Record<Idioma, readonly string[]> = {
  es: ['es-CO', 'es-MX', 'es-US', 'es-419', 'es-AR', 'es-ES'],
  en: ['en-US', 'en-GB', 'en-AU', 'en-CA'],
};

/** Nombres de voces del sistema que sé que son femeninas o masculinas (Windows, Android, macOS, iOS). */
const FEMENINAS = /sabina|helena|laura|paulina|m[oó]nica|dalia|elvira|salom[eé]|zira|samantha|susan|hazel|jenny|aria|karen|moira|tessa|victoria|female|mujer|luciana|paloma|camila|ximena|elena|lupe|google español/i;
// Con límites de palabra donde un nombre masculino vive dentro de uno femenino: "male" en "Female", "Daniel" en
// "Daniela", "Alex" en "Alexandra", "Tom" en "Tomasa".
const MASCULINAS = /ra[uú]l|pablo|jorge|diego|david|mark|george|guy|alvaro|gonzalo|daniel\b|\balex\b|fred|\btom\b|\bmale\b|hombre|juan|carlos|enrique/i;

/** Elijo la mejor voz del sistema para un idioma y un tipo de voz. Exportada para probarla. */
export function elegirVoz<V extends { lang: string; name: string; localService?: boolean }>(
  voces: readonly V[],
  idioma: Idioma,
  genero: 'femenino' | 'masculino',
): V | null {
  const delIdioma = voces.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(idioma));
  if (delIdioma.length === 0) return null;
  const preferencias = PREFERENCIAS_IDIOMA[idioma].map((p) => p.toLowerCase());
  const puntaje = (v: V): number => {
    const etiqueta = v.lang.toLowerCase().replace('_', '-');
    const orden = preferencias.indexOf(etiqueta);
    let p = orden === -1 ? 0 : (preferencias.length - orden) * 10;
    const patron = genero === 'femenino' ? FEMENINAS : MASCULINAS;
    const contrario = genero === 'femenino' ? MASCULINAS : FEMENINAS;
    if (patron.test(v.name)) p += 25;
    else if (contrario.test(v.name)) p -= 25;
    // Las voces locales no dependen de la red ni tardan en arrancar.
    if (v.localService) p += 5;
    return p;
  };
  return [...delIdioma].sort((a, b) => puntaje(b) - puntaje(a))[0];
}

// ---------------------------------------------------------------------------
// 2. Web Speech API
// ---------------------------------------------------------------------------
class VozWeb implements MotorVoz {
  readonly nombre = 'web' as const;
  private voces: SpeechSynthesisVoice[] = [];
  private actual: SpeechSynthesisUtterance | null = null;

  constructor(private readonly sintesis: SpeechSynthesis) {
    const cargar = () => (this.voces = sintesis.getVoices());
    cargar();
    // Chrome carga las voces tarde, de a poco.
    sintesis.addEventListener?.('voiceschanged', cargar);
  }

  disponible(idioma: Idioma): boolean {
    if (this.voces.length === 0) this.voces = this.sintesis.getVoices();
    return this.voces.some((v) => v.lang.toLowerCase().startsWith(idioma));
  }

  hablar(pedido: PedidoVoz): void {
    this.callar();
    const frase = new SpeechSynthesisUtterance(pedido.texto);
    const voz = elegirVoz(this.voces, pedido.idioma, pedido.hablante.genero);
    if (voz) frase.voice = voz;
    frase.lang = voz?.lang ?? PREFERENCIAS_IDIOMA[pedido.idioma][0];
    frase.pitch = pedido.hablante.tono;
    frase.rate = pedido.hablante.velocidad;
    frase.volume = Math.max(0, Math.min(1, pedido.hablante.volumen * pedido.volumen));
    frase.onstart = () => pedido.alEmpezar?.();
    frase.onboundary = (e) => {
      if (e.name === 'word' || e.name === undefined) pedido.alPalabra?.(e.charIndex);
    };
    const fin = () => {
      if (this.actual !== frase) return;
      this.actual = null;
      pedido.alTerminar?.();
    };
    frase.onend = fin;
    frase.onerror = fin;
    this.actual = frase;
    this.sintesis.speak(frase);
  }

  callar(): void {
    if (!this.actual && !this.sintesis.speaking && !this.sintesis.pending) return;
    // Quien me calla ya sabe que la línea terminó: el onend que llegue después de cancelar se ignora (actual = null).
    this.actual = null;
    this.sintesis.cancel();
  }
}

// ---------------------------------------------------------------------------
// 1. Plugin nativo de Android/iOS
// ---------------------------------------------------------------------------
interface OpcionesTTS {
  text: string;
  lang?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  voice?: number;
  category?: string;
  queueStrategy?: number;
}
interface VozNativaInfo {
  lang: string;
  name: string;
  localService?: boolean;
}
interface PluginTTS {
  speak(opciones: OpcionesTTS): Promise<void>;
  stop(): Promise<void>;
  getSupportedLanguages(): Promise<{ languages: string[] }>;
  getSupportedVoices(): Promise<{ voices: VozNativaInfo[] }>;
  addListener(evento: 'onRangeStart', fn: (info: { start: number; end: number; spokenWord: string }) => void): Promise<{ remove(): Promise<void> }>;
}

class VozNativa implements MotorVoz {
  readonly nombre = 'nativa' as const;
  private idiomas: string[] = [];
  private voces: VozNativaInfo[] = [];
  private turno = 0;
  private alPalabra: ((caracter: number) => void) | null = null;

  constructor(private readonly plugin: PluginTTS) {
    void plugin.getSupportedLanguages().then((r) => (this.idiomas = r.languages ?? []), () => {});
    void plugin.getSupportedVoices().then((r) => (this.voces = r.voices ?? []), () => {});
    // No todas las versiones del plugin lo tienen: si falla, los subtítulos usan su tiempo estimado.
    void plugin.addListener('onRangeStart', (info) => this.alPalabra?.(info.start)).catch(() => {});
  }

  disponible(idioma: Idioma): boolean {
    // Si todavía no respondió, lo intento igual: el motor de Android casi siempre trae español e inglés.
    if (this.idiomas.length === 0) return true;
    return this.idiomas.some((l) => l.toLowerCase().startsWith(idioma));
  }

  hablar(pedido: PedidoVoz): void {
    const turno = ++this.turno;
    const voz = elegirVoz(this.voces, pedido.idioma, pedido.hablante.genero);
    const indice = voz ? this.voces.indexOf(voz) : -1;
    this.alPalabra = (c) => {
      if (turno === this.turno) pedido.alPalabra?.(c);
    };
    pedido.alEmpezar?.();
    this.plugin
      .speak({
        text: pedido.texto,
        lang: voz?.lang ?? PREFERENCIAS_IDIOMA[pedido.idioma][0],
        rate: pedido.hablante.velocidad,
        pitch: pedido.hablante.tono,
        volume: Math.max(0, Math.min(1, pedido.hablante.volumen * pedido.volumen)),
        voice: indice >= 0 ? indice : undefined,
        // 'ambient': en iOS no corta la música del sistema ni ignora el modo silencio del jugador.
        category: 'ambient',
        // 0 = interrumpir lo que esté diciendo (una línea nueva manda).
        queueStrategy: 0,
      })
      .then(
        () => turno === this.turno && pedido.alTerminar?.(),
        () => turno === this.turno && pedido.alTerminar?.(),
      );
  }

  callar(): void {
    this.turno++;
    void this.plugin.stop().catch(() => {});
  }
}

// ---------------------------------------------------------------------------
// 3. Sin voz
// ---------------------------------------------------------------------------
class SinVoz implements MotorVoz {
  readonly nombre = 'ninguna' as const;
  disponible(): boolean {
    return false;
  }
  hablar(pedido: PedidoVoz): void {
    pedido.alTerminar?.();
  }
  callar(): void {}
}

/** Elijo el mejor motor de voz de este dispositivo. */
export function crearMotorVoz(): MotorVoz {
  try {
    if (Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('TextToSpeech')) {
      return new VozNativa(registerPlugin<PluginTTS>('TextToSpeech'));
    }
  } catch {
    // Sin Capacitor (pruebas, navegador viejo): sigo con la web.
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
    return new VozWeb(window.speechSynthesis);
  }
  return new SinVoz();
}
