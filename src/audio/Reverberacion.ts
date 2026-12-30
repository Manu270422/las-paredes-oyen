// Aquí simulo la acústica de cada espacio con convolución. Genero respuestas
// al impulso por código: un baño de azulejo suena brillante y resonante, la
// escalera tiene eco largo, el cuarto de servicio suena metálico.
// Al cambiar de habitación hago un fundido cruzado entre dos convolvers para que el cambio nunca se note como un corte.
//
// Cada espacio tiene SU convolver, listo desde la carga (M20): poner el búfer de un convolver calcula sus transformadas
// en el hilo principal, y hacerlo al cruzar una puerta congelaba el fotograma (hasta 50 ms; más en el teléfono). Ahora
// cruzar solo mueve ganancias. A los que no suenan no les llega señal: el navegador deja de procesarlos.
import type { TipoReverb } from '../mundo/datos/TiposMapa';
import { cederHilo } from '../utilidades/Esperar';
import { taller } from '../taller/Taller';
import { calcularImpulso, PRESETS_REVERB } from './sintesis/Impulsos';

/** Lo que tarda el eco en pasar de un cuarto a otro (s): lo que se tarda en cruzar una puerta. */
const CRUZA = 0.7;

/** Un espacio listo para sonar: su convolver (con el impulso ya puesto) y su ganancia. */
interface Sala {
  readonly convolver: ConvolverNode;
  readonly salida: GainNode;
  /** ¿Le llega señal? */
  conectada: boolean;
  /** Cuando termine de apagarse, le corto la señal. */
  corte: number | null;
}

export class Reverberacion {
  readonly entrada: GainNode;
  private readonly salas = new Map<TipoReverb, Sala>();
  private actual: TipoReverb | null = null;

  constructor(private readonly contexto: AudioContext, private readonly destino: AudioNode) {
    this.entrada = contexto.createGain();
  }

  /** Dejo listos todos los espacios durante la carga, de a uno (así la pantalla de carga sigue viva). */
  async preparar(): Promise<void> {
    const tasa = this.contexto.sampleRate;
    const pedidos = (Object.keys(PRESETS_REVERB) as TipoReverb[]).map(async (tipo) => ({ tipo, bloques: await taller.pedir({ tipo: 'impulso', espacio: tipo, tasa }) }));
    for (const pedido of pedidos) {
      const { tipo, bloques } = await pedido;
      if (this.salas.has(tipo)) continue;
      this.crearSala(tipo, bloques.map((b) => b.datos as Float32Array<ArrayBuffer>));
      await cederHilo();
    }
  }

  /** La sala de este espacio (si todavía no se preparó, ahora). */
  private sala(tipo: TipoReverb): Sala {
    return this.salas.get(tipo) ?? this.crearSala(tipo, calcularImpulso(tipo, this.contexto.sampleRate));
  }

  private crearSala(tipo: TipoReverb, canales: Float32Array<ArrayBuffer>[]): Sala {
    const impulso = this.contexto.createBuffer(canales.length, canales[0].length, this.contexto.sampleRate);
    canales.forEach((datos, i) => impulso.copyToChannel(datos, i));
    const convolver = this.contexto.createConvolver();
    convolver.buffer = impulso;
    const salida = this.contexto.createGain();
    salida.gain.value = 0;
    convolver.connect(salida);
    salida.connect(this.destino);
    const sala: Sala = { convolver, salida, conectada: false, corte: null };
    this.salas.set(tipo, sala);
    return sala;
  }

  fijar(tipo: TipoReverb, transicion = CRUZA): void {
    if (tipo === this.actual) return;
    const anterior = this.actual === null ? null : this.sala(this.actual);
    this.actual = tipo;
    const sala = this.sala(tipo);
    if (sala.corte !== null) {
      window.clearTimeout(sala.corte);
      sala.corte = null;
    }
    if (!sala.conectada) {
      this.entrada.connect(sala.convolver);
      sala.conectada = true;
    }
    this.fundir(sala, PRESETS_REVERB[tipo].mezcla, transicion);
    if (!anterior) return;
    this.fundir(anterior, 0, transicion);
    anterior.corte = window.setTimeout(() => {
      anterior.corte = null;
      this.entrada.disconnect(anterior.convolver);
      anterior.conectada = false;
    }, transicion * 1000 + 200);
  }

  private fundir(sala: Sala, nivel: number, transicion: number): void {
    const ahora = this.contexto.currentTime;
    const ganancia = sala.salida.gain;
    ganancia.cancelScheduledValues(ahora);
    ganancia.setValueAtTime(ganancia.value, ahora);
    ganancia.linearRampToValueAtTime(nivel, ahora + transicion);
  }
}
