// Aquí genero y guardo todos los buffers de audio (con sus variantes).
// Lo hago una sola vez durante la carga, luego reproducir es instantáneo.
//
// PIPELINE HÍBRIDO: primero sintetizo TODO (así el juego siempre suena, aunque
// falte un archivo). Después leo "audio/manifiesto.json" y, para cada IdSonido
// que tenga grabaciones reales, las cargo y decodifico. Si una grabación
// falla (no existe, formato raro, sin red), ese sonido se queda con su síntesis.
// Cambiar un sonido sintético por foley real = soltar el archivo y una línea
// en el manifiesto. El resto del juego no se entera.
//
// Formato del manifiesto (public/audio/manifiesto.json):
// {
//   "sonidos": {
//     "paso_granito": { "archivos": ["pasos/granito_1.ogg", "pasos/granito_2.ogg"] },
//     "golpe":        { "archivos": ["golpe_pared.ogg"], "mezcla": "sumar", "ganancia": 0.8 }
//   }
// }
// - "mezcla": "reemplazar" (por defecto) usa solo las grabaciones;
//   "sumar" las agrega como variantes extra de la síntesis.
// - "ganancia": multiplico las muestras al cargar (para igualar niveles).
import type { IdSonido } from './TiposAudio';
import { RECETAS_SONIDO } from './sintesis/RecetasSonidos';
import { RECETAS_CALLE } from './sintesis/RecetasCalle';
import { RECETAS_EDIFICIO } from './sintesis/RecetasEdificio';
import { taller } from '../taller/Taller';
import { hacerTrabajo, type Bloque } from '../taller/Trabajos';
import { conLimite } from '../utilidades/Esperar';
import { azarDecorado } from '../utilidades/Aleatorio';

const RUTA_MANIFIESTO = 'audio/manifiesto.json';
/** Si el manifiesto no responde en este tiempo, sigo solo con síntesis (no bloqueo la carga). */
const ESPERA_MANIFIESTO_MS = 4000;
/** Una grabación que no llega o no se decodifica en este tiempo se queda con la síntesis. */
const ESPERA_GRABACION_MS = 12_000;

interface EntradaManifiesto {
  archivos: string[];
  mezcla?: 'reemplazar' | 'sumar';
  ganancia?: number;
}

interface Manifiesto {
  sonidos?: Partial<Record<string, EntradaManifiesto>>;
}

/** De dónde salió cada sonido (para depurar y para saber qué falta grabar). */
export type OrigenSonido = 'sintesis' | 'grabacion' | 'mixto';

export class BibliotecaSonidos {
  private readonly buffers = new Map<IdSonido, AudioBuffer[]>();
  private readonly ultimaVariante = new Map<IdSonido, number>();
  readonly origen = new Map<IdSonido, OrigenSonido>();
  /** Los que todavía se están sintetizando de fondo (la calle: solo suenan al final del juego). */
  private readonly aplazados = new Set<IdSonido>();
  private contexto: BaseAudioContext | null = null;

  async generar(contexto: BaseAudioContext, alProgreso: (p: number) => void): Promise<void> {
    // Pido el manifiesto en paralelo con la síntesis: la red no espera a la CPU.
    const manifiesto = this.leerManifiesto();
    await this.sintetizar(contexto, (p) => alProgreso(p * 0.85));
    await this.cargarGrabaciones(contexto, await manifiesto, (p) => alProgreso(0.85 + p * 0.15));
    alProgreso(1);
  }

  /**
   * Los sintetiza el taller, varios a la vez. Los de la calle y los del edificio (los más largos) no hacen falta
   * para empezar: van de fondo, y si alguno hiciera falta antes, se sintetiza al pedirlo.
   */
  private async sintetizar(contexto: BaseAudioContext, alProgreso: (p: number) => void): Promise<void> {
    this.contexto = contexto;
    const tasa = contexto.sampleRate;
    const todos = Object.keys(RECETAS_SONIDO) as IdSonido[];
    const ids = taller.disponible ? todos.filter((id) => !(id in RECETAS_CALLE) && !(id in RECETAS_EDIFICIO)) : todos;
    let listos = 0;
    await Promise.all(
      ids.map(async (id) => {
        this.guardarSintesis(id, await taller.pedir({ tipo: 'sonido', id, tasa }));
        alProgreso(++listos / ids.length);
      }),
    );
    for (const id of todos) {
      if (this.buffers.has(id)) continue;
      this.aplazados.add(id);
      taller.pedir({ tipo: 'sonido', id, tasa }, true).then(
        (bloques) => {
          if (this.aplazados.delete(id)) this.guardarSintesis(id, bloques);
        },
        (causa) => console.warn(`[audio] No pude sintetizar "${id}" de fondo.`, causa),
      );
    }
  }

  private guardarSintesis(id: IdSonido, bloques: Bloque[]): void {
    const contexto = this.contexto;
    if (!contexto) return;
    const variantes = bloques.map((b) => {
      const buffer = contexto.createBuffer(1, b.ancho, contexto.sampleRate);
      buffer.copyToChannel(b.datos as Float32Array<ArrayBuffer>, 0);
      return buffer;
    });
    this.buffers.set(id, variantes);
    this.origen.set(id, 'sintesis');
  }

  /** Uno que todavía iba de fondo y ya hace falta: lo sintetizo ahora (y el de fondo, cuando llegue, se descarta). */
  private apurar(id: IdSonido): void {
    if (!this.contexto || !this.aplazados.delete(id)) return;
    this.guardarSintesis(id, hacerTrabajo({ tipo: 'sonido', id, tasa: this.contexto.sampleRate }));
  }

  private async leerManifiesto(): Promise<Manifiesto | null> {
    const control = new AbortController();
    const reloj = window.setTimeout(() => control.abort(), ESPERA_MANIFIESTO_MS);
    try {
      const respuesta = await fetch(RUTA_MANIFIESTO, { signal: control.signal, cache: 'no-cache' });
      if (!respuesta.ok) return null;
      return (await respuesta.json()) as Manifiesto;
    } catch {
      // Sin manifiesto (o sin red): el juego suena igual, con síntesis.
      return null;
    } finally {
      window.clearTimeout(reloj);
    }
  }

  private async cargarGrabaciones(contexto: BaseAudioContext, manifiesto: Manifiesto | null, alProgreso: (p: number) => void): Promise<void> {
    const entradas = Object.entries(manifiesto?.sonidos ?? {}).filter((e): e is [string, EntradaManifiesto] => {
      const [id, entrada] = e;
      if (!(id in RECETAS_SONIDO)) {
        console.warn(`[audio] El manifiesto nombra "${id}", que no es un sonido del juego.`);
        return false;
      }
      return Array.isArray(entrada?.archivos) && entrada.archivos.length > 0;
    });
    for (let i = 0; i < entradas.length; i++) {
      const [id, entrada] = entradas[i] as [IdSonido, EntradaManifiesto];
      const cargados = await Promise.all(entrada.archivos.map((ruta) => this.decodificar(contexto, `audio/${ruta}`, entrada.ganancia ?? 1)));
      const validos = cargados.filter((b): b is AudioBuffer => b !== null);
      alProgreso((i + 1) / entradas.length);
      if (validos.length === 0) continue;
      if (entrada.mezcla === 'sumar') {
        this.apurar(id);
        this.buffers.set(id, [...(this.buffers.get(id) ?? []), ...validos]);
        this.origen.set(id, 'mixto');
      } else {
        this.aplazados.delete(id);
        this.buffers.set(id, validos);
        this.origen.set(id, 'grabacion');
      }
      this.ultimaVariante.delete(id);
    }
  }

  private async decodificar(contexto: BaseAudioContext, ruta: string, ganancia: number): Promise<AudioBuffer | null> {
    try {
      const buffer = await conLimite(
        (async () => {
          const respuesta = await fetch(ruta);
          if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
          return contexto.decodeAudioData(await respuesta.arrayBuffer());
        })(),
        ESPERA_GRABACION_MS,
      );
      if (ganancia !== 1) {
        for (let c = 0; c < buffer.numberOfChannels; c++) {
          const datos = buffer.getChannelData(c);
          for (let i = 0; i < datos.length; i++) datos[i] *= ganancia;
        }
      }
      return buffer;
    } catch (error) {
      console.warn(`[audio] No pude cargar "${ruta}"; uso la síntesis.`, error);
      return null;
    }
  }

  /** Devuelvo una variante al azar, pero nunca la misma dos veces seguidas. "decorativo": con el azar que no toca las reglas. */
  obtener(id: IdSonido, decorativo = false): AudioBuffer | null {
    this.apurar(id);
    const lista = this.buffers.get(id);
    if (!lista || lista.length === 0) return null;
    if (lista.length === 1) return lista[0];
    const anterior = this.ultimaVariante.get(id) ?? -1;
    let indice = Math.floor((decorativo ? azarDecorado() : Math.random()) * lista.length);
    if (indice === anterior) indice = (indice + 1) % lista.length;
    this.ultimaVariante.set(id, indice);
    return lista[indice];
  }
}
