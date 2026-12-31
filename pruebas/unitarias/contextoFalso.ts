// Un contexto de juego mínimo para probar lógica sin navegador: bus real,
// reloj controlado y un audio que solo anota lo que se pidió reproducir.
// Cada prueba agrega (con "extra") solo las piezas que necesita. Por defecto: Normal y los ajustes iniciales.
import type { ContextoJuego } from '../../src/nucleo/ContextoJuego';
import type { MapaEventos, Ruido } from '../../src/nucleo/Eventos';
import type { IdSonido, OpcionesSonido } from '../../src/audio/TiposAudio';
import type { ObservadorSonido } from '../../src/audio/MotorAudio';
import { BusEventos } from '../../src/nucleo/BusEventos';
import { TABLA_DIFICULTAD } from '../../src/config/Dificultad';
import { AJUSTES_POR_DEFECTO } from '../../src/config/Ajustes';
import { Ritmo } from '../../src/director/Ritmo';
import type { Rejilla } from '../../src/mundo/Rejilla';
import type { CajaColision } from '../../src/mundo/Colisiones';
import { Holgura } from '../../src/mundo/Holgura';
import { SitiosDePaso, type PuntoObligado } from '../../src/mundo/SitiosDePaso';
import type { DefMapa, DefZonaCerrada } from '../../src/mundo/datos/TiposMapa';

export interface Falso {
  ctx: ContextoJuego;
  bus: BusEventos<MapaEventos>;
  reloj: { ahora: number };
  sonidos: IdSonido[];
  ruidos: Ruido[];
  /** Hago sonar algo "en el mundo" (lo reciben los observadores del audio, como la grabadora). */
  sonar(id: IdSonido, opciones: OpcionesSonido): void;
}

/** Los sitios de paso de una rejilla, como los arma `Nivel` (B6): los umbrales de sus puertas y los puntos que le pase (m). */
export function sitiosDePasoDe(rejilla: Rejilla, puntos: readonly PuntoObligado[] = []): SitiosDePaso {
  const puertas: Array<{ gx: number; gy: number }> = [];
  for (let gy = 0; gy < rejilla.alto; gy++) for (let gx = 0; gx < rejilla.ancho; gx++) if (rejilla.esPuerta(gx, gy)) puertas.push({ gx, gy });
  return new SitiosDePaso(rejilla, puertas, puntos, (gx, gy) => ({ x: rejilla.centro(gx), z: rejilla.centro(gy) }));
}

/** Un piso sin muebles: se pasa por el centro de cada celda (B7). */
export const sinMuebles = (rejilla: Rejilla, cajas: readonly CajaColision[] = []): Holgura => new Holgura(rejilla, () => cajas);

/** Las zonas que la historia tiene cerradas, como las resuelve `Nivel.zonaCerradaEn`. `conLlave`: ¿esa puerta sigue con llave? */
export function zonasCerradasDe(mapa: DefMapa, conLlave: (puerta: string) => boolean): (gx: number, gy: number) => DefZonaCerrada | null {
  return (gx, gy) => {
    const cuarto = mapa.habitaciones.find((h) => gx >= h.x0 && gx <= h.x1 && gy >= h.y0 && gy <= h.y1)?.id;
    const zona = mapa.zonasCerradas?.find((z) => cuarto !== undefined && z.cuartos.includes(cuarto));
    return zona && (zona.puerta === undefined || conLlave(zona.puerta)) ? zona : null;
  };
}

/** Lo que un guion le pide al director: que se calle, que cuente lo que ocurrió y su reloj de lo pequeño (el de verdad). */
export function directorFalso(): { activo: boolean; ritmo: Ritmo; bloquear(s: number): void; ocurrio(): void } {
  return { activo: true, ritmo: new Ritmo(), bloquear: () => undefined, ocurrio: () => undefined };
}

export function crearContextoFalso(extra: Record<string, unknown> = {}): Falso {
  const bus = new BusEventos<MapaEventos>();
  const reloj = { ahora: 0 };
  const sonidos: IdSonido[] = [];
  const ruidos: Ruido[] = [];
  const observadores = new Set<ObservadorSonido>();
  bus.on('ruido', (r) => ruidos.push(r));
  const audio = {
    reproducir: (id: IdSonido) => {
      sonidos.push(id);
      return null;
    },
    observar: (o: ObservadorSonido) => {
      observadores.add(o);
      return () => observadores.delete(o);
    },
  };
  const programador = {
    get ahora() {
      return reloj.ahora;
    },
  };
  const jugador = { posicion: { x: 0, y: 0, z: 0 }, yaw: 0, sumarEstres: () => undefined };
  const ajustes = { valores: AJUSTES_POR_DEFECTO };
  const ctx = { bus, audio, programador, jugador, dificultad: TABLA_DIFICULTAD.normal, ajustes, ...extra } as unknown as ContextoJuego;
  return {
    ctx,
    bus,
    reloj,
    sonidos,
    ruidos,
    sonar: (id, opciones) => {
      for (const o of observadores) o(id, opciones);
    },
  };
}
