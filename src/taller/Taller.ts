// Aquí reparto los trabajos pesados de la carga entre unos cuantos obreros (Web Workers). Antes todo eso corría en el
// hilo principal, de a uno: 17–43 s en el teléfono con la pantalla congelada a ratos.
//
// Nada depende de que los obreros funcionen: si no se pueden crear, si uno se daña o si no contesta a tiempo, el
// trabajo se hace aquí mismo, como antes. Los trabajos de "fondo" (los otros pisos) esperan a que no haya urgentes.
import { cederHilo } from '../utilidades/Esperar';
import type { Pedido, Respuesta } from './obrero';
import { hacerTrabajo, type Bloque, type Trabajo } from './Trabajos';

/** Más obreros no ayudan: los núcleos rápidos de un teléfono son pocos, y cada uno calienta. */
const OBREROS_MAXIMOS = 4;
/** Si un obrero no contesta en este tiempo (ms), lo doy por perdido. */
const ESPERA_MAXIMA = 25_000;
/** Sin trabajo durante este tiempo (ms), despido a los obreros: su memoria vuelve al sistema. */
const DESPIDO = 4000;

interface Tarea {
  readonly trabajo: Trabajo;
  readonly fondo: boolean;
  readonly listo: (bloques: Bloque[]) => void;
  readonly fallo: (causa: unknown) => void;
}

interface Puesto {
  readonly obrero: Worker;
  tarea: Tarea | null;
  /** El número del pedido que está haciendo: una respuesta con otro número ya no es de nadie. */
  n: number;
  reloj: number;
}

export class Taller {
  private readonly urgentes: Tarea[] = [];
  private readonly fondo: Tarea[] = [];
  private puestos: Puesto[] = [];
  private despido = 0;
  private numero = 0;
  /** false: los obreros no sirven en este navegador; todo se hace aquí. */
  private sirven = typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined';
  private haciendoAqui = false;
  /** Cuántos trabajos hizo cada lado (para medir y para las pruebas). */
  readonly cuenta = { obreros: 0, aqui: 0 };

  /** ¿Hay obreros? Sin ellos, los trabajos de fondo congelarían el menú: quien los pida, que los haga en la carga. */
  get disponible(): boolean {
    return this.sirven;
  }

  /** Trabajos que faltan. */
  get pendientes(): number {
    return this.urgentes.length + this.fondo.length + this.puestos.filter((p) => p.tarea).length;
  }

  pedir(trabajo: Trabajo, fondo = false): Promise<Bloque[]> {
    return new Promise((listo, fallo) => {
      (fondo ? this.fondo : this.urgentes).push({ trabajo, fondo, listo, fallo });
      this.repartir();
    });
  }

  private repartir(): void {
    window.clearTimeout(this.despido);
    if (this.sirven) this.contratar();
    if (!this.sirven) {
      void this.hacerAqui();
      return;
    }
    for (const puesto of this.puestos) {
      if (puesto.tarea) continue;
      const tarea = this.urgentes.shift() ?? this.fondo.shift();
      if (!tarea) break;
      this.encargar(puesto, tarea);
      // El envío falló y los despedí a todos: lo que falta ya se está haciendo aquí.
      if (!this.sirven) return;
    }
    if (this.pendientes === 0) this.despido = window.setTimeout(() => this.despedir(), DESPIDO);
  }

  private contratar(): void {
    const nucleos = navigator.hardwareConcurrency || 2;
    const cuantos = Math.min(OBREROS_MAXIMOS, Math.max(1, nucleos - 1), this.pendientes);
    try {
      while (this.puestos.length < cuantos) {
        const obrero = new Worker(new URL('./obrero.ts', import.meta.url), { type: 'module' });
        const puesto: Puesto = { obrero, tarea: null, n: 0, reloj: 0 };
        obrero.onmessage = (e: MessageEvent<Respuesta>) => this.recibir(puesto, e.data);
        obrero.onerror = (e) => {
          e.preventDefault();
          this.perder(puesto, e.message || 'el obrero no arrancó');
        };
        this.puestos.push(puesto);
      }
    } catch (causa) {
      if (this.puestos.length === 0) this.rendirse(causa);
    }
  }

  private encargar(puesto: Puesto, tarea: Tarea): void {
    puesto.tarea = tarea;
    puesto.reloj = window.setTimeout(() => this.perder(puesto, 'no contestó a tiempo'), ESPERA_MAXIMA);
    puesto.n = ++this.numero;
    const pedido: Pedido = { n: puesto.n, trabajo: tarea.trabajo };
    try {
      puesto.obrero.postMessage(pedido);
    } catch (causa) {
      // No esperó los 25 s para enterarse (CX-20): la tarea vuelve a la cola y sigo sin obreros.
      this.perder(puesto, String(causa));
    }
  }

  private recibir(puesto: Puesto, r: Respuesta): void {
    const tarea = puesto.tarea;
    // De un obrero despedido, o de un pedido que ya no es el suyo: no toca nada.
    if (!tarea || r.n !== puesto.n || !this.puestos.includes(puesto)) return;
    window.clearTimeout(puesto.reloj);
    puesto.tarea = null;
    if (r.bloques) {
      this.cuenta.obreros++;
      tarea.listo(r.bloques);
    } else {
      console.warn('Un obrero no pudo con un trabajo; lo hago aquí.', r.error);
      this.resolverAqui(tarea);
    }
    this.repartir();
  }

  /** Un obrero que se cayó o se colgó: lo despido, dejo de usar obreros y sigo aquí con lo que falte. */
  private perder(puesto: Puesto, motivo: string): void {
    if (!this.puestos.includes(puesto)) return;
    this.rendirse(motivo);
  }

  private rendirse(causa: unknown): void {
    console.warn('La carga sigue sin obreros.', causa);
    this.sirven = false;
    for (const p of this.puestos) {
      if (p.tarea) (p.tarea.fondo ? this.fondo : this.urgentes).unshift(p.tarea);
      p.tarea = null;
    }
    this.despedir();
    void this.hacerAqui();
  }

  private despedir(): void {
    for (const p of this.puestos) {
      window.clearTimeout(p.reloj);
      p.obrero.terminate();
    }
    this.puestos = [];
  }

  private async hacerAqui(): Promise<void> {
    if (this.haciendoAqui) return;
    this.haciendoAqui = true;
    try {
      for (let t = this.urgentes.shift() ?? this.fondo.shift(); t; t = this.urgentes.shift() ?? this.fondo.shift()) {
        this.resolverAqui(t);
        // Los de fondo caen con el juego andando: los separo para no juntar varios tirones.
        await cederHilo(t.fondo ? 250 : 0);
      }
    } finally {
      this.haciendoAqui = false;
    }
  }

  private resolverAqui(tarea: Tarea): void {
    try {
      this.cuenta.aqui++;
      tarea.listo(hacerTrabajo(tarea.trabajo));
    } catch (causa) {
      tarea.fallo(causa);
    }
  }
}

/** El taller del juego. */
export const taller = new Taller();
