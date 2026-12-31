// Aquí están los golpes con la mano (M27): los mismos nudillos contra lo que tenga enfrente. Lo que cambia es lo que contesta:
// el ladrillo no contesta nada, un muro que por dentro está vacío deja una nota grave, el azulejo repica, un colchón se lo
// traga y un tubo se queda sonando por todo el edificio. Y dos maneras más de llamar: el puño, y una llave contra un tubo.
// Son síntesis propia, de cero: no hay grabaciones.
import { PasaBajos, PasaBanda, crearMuestras, envolvente, fundidos, normalizar, ruido } from './Sintetizador';
import type { IdSonido } from '../TiposAudio';

export type IdSonidoGolpe = Extract<IdSonido, 'toque_muro' | 'toque_hueco' | 'toque_azulejo' | 'toque_blando' | 'toque_tubo' | 'puno_muro' | 'llave_tubo'>;

interface Receta {
  variantes: number;
  bucle?: boolean;
  generar: (tasa: number, variante: number) => Float32Array;
}

const DOS_PI = Math.PI * 2;

/** Una nota que se apaga sola. */
const nota = (f: number, t: number, cola: number, fase = 0): number => Math.sin(DOS_PI * f * t + fase) * envolvente(t, 0.0008, cola);

/** El hierro no da notas de una escala: sus parciales no son múltiplos. `cola`: lo que se queda sonando el más grave (s). */
function hierro(t: number, f: number, cola: number): number {
  return (
    nota(f, t, cola) * 0.8 +
    nota(f * 2.76, t, cola * 0.62, 0.4) * 0.55 +
    nota(f * 5.4, t, cola * 0.34, 1.1) * 0.34 +
    nota(f * 8.93, t, cola * 0.16, 0.2) * 0.2 +
    // Dos modos casi iguales: el tubo no es perfectamente redondo, y late.
    nota(f * 1.012, t, cola * 0.9, 2) * 0.45
  );
}

const cerrar = (datos: Float32Array, tasa: number, pico: number, cola = 0.05): Float32Array => fundidos(normalizar(datos, pico), tasa, 0.0004, cola);

export const RECETAS_GOLPES: Record<IdSonidoGolpe, Receta> = {
  // Pañete sobre ladrillo: el hueso, y casi nada más.
  toque_muro: {
    variantes: 4,
    generar: (tasa, v) => {
      const hueso = new PasaBanda(1120 + v * 90, 1.5, tasa);
      const muro = new PasaBajos(420, tasa);
      return cerrar(
        crearMuestras(0.2, tasa, (t) => hueso.procesar(ruido()) * envolvente(t, 0.0004, 0.0046) * 2.1 + muro.procesar(ruido()) * envolvente(t, 0.0012, 0.016) * 1.2 + nota(128 + v * 5, t, 0.018) * 0.5),
        tasa,
        0.74,
      );
    },
  },

  // El mismo pañete, y detrás no hay ladrillo: el aire de adentro contesta grave, y tarda en callarse.
  toque_hueco: {
    variantes: 4,
    generar: (tasa, v) => {
      const hueso = new PasaBanda(980 + v * 80, 1.5, tasa);
      const caja = new PasaBanda(168 + v * 6, 5, tasa);
      const f = 86 + v * 3;
      return cerrar(
        crearMuestras(0.75, tasa, (t) => {
          const x = ruido();
          const adentro = caja.procesar(x * envolvente(t, 0.002, 0.05)) * 3.4;
          // Lo que cae por dentro: un poco de arena.
          const arena = t > 0.07 && Math.random() < (90 / tasa) * Math.exp(-(t - 0.07) * 9) ? ruido() * 0.22 : 0;
          return hueso.procesar(x) * envolvente(t, 0.0005, 0.0044) * 1.5 + nota(f, t, 0.15) * 0.9 + nota(f * 2.02, t, 0.085, 0.7) * 0.42 + adentro + arena;
        }),
        tasa,
        0.8,
        0.12,
      );
    },
  },

  // Azulejo sobre mortero: seco, agudo, y el eco corto de un baño lo pone el cuarto.
  toque_azulejo: {
    variantes: 4,
    generar: (tasa, v) => {
      const hueso = new PasaBanda(2350 + v * 160, 2, tasa);
      return cerrar(
        crearMuestras(0.16, tasa, (t) => hueso.procesar(ruido()) * envolvente(t, 0.0003, 0.0035) * 1.8 + nota(1480 + v * 120, t, 0.012) * 0.4 + nota(3120 + v * 170, t, 0.007) * 0.24 + nota(215, t, 0.014) * 0.3),
        tasa,
        0.7,
      );
    },
  },

  // Un colchón: la mano se hunde. No hay golpe, hay tela.
  toque_blando: {
    variantes: 3,
    generar: (tasa, v) => {
      const relleno = new PasaBajos(190 + v * 14, tasa);
      const tela = new PasaBanda(1500, 0.8, tasa);
      return cerrar(
        crearMuestras(0.26, tasa, (t) => relleno.procesar(ruido()) * envolvente(t, 0.006, 0.045) * 2.6 + nota(62, t, 0.05) * 0.8 + tela.procesar(ruido()) * envolvente(t, 0.01, 0.03) * 0.1),
        tasa,
        0.62,
      );
    },
  },

  // Nudillos en una bajante de hierro: apagado de cerca, y largo.
  toque_tubo: {
    variantes: 4,
    generar: (tasa, v) => {
      const hueso = new PasaBanda(1300 + v * 90, 1.8, tasa);
      const f = 196 + v * 4;
      return cerrar(
        crearMuestras(1.5, tasa, (t) => hierro(t, f, 0.42) * 0.7 + hueso.procesar(ruido()) * envolvente(t, 0.0004, 0.004) * 1.1),
        tasa,
        0.78,
        0.3,
      );
    },
  },

  // El puño, de lado, con el peso del brazo: el muro entero se mueve.
  puno_muro: {
    variantes: 4,
    generar: (tasa, v) => {
      const carne = new PasaBajos(340 + v * 20, tasa);
      return cerrar(
        crearMuestras(0.5, tasa, (t) => {
          const cae = 74 - 16 * Math.min(1, t * 9);
          return Math.sin(DOS_PI * cae * t) * envolvente(t, 0.003, 0.11) * 1.1 + carne.procesar(ruido()) * envolvente(t, 0.002, 0.034) * 2.2 + nota(146 + v * 7, t, 0.04) * 0.3;
        }),
        tasa,
        0.86,
        0.09,
      );
    },
  },

  // Una llave contra el tubo: metal con metal. Es el que más lejos se oye.
  llave_tubo: {
    variantes: 4,
    generar: (tasa, v) => {
      const filo = new PasaBanda(5200 + v * 260, 3, tasa);
      const f = 208 + v * 3;
      return cerrar(
        crearMuestras(1.9, tasa, (t) => hierro(t, f, 0.52) * 0.62 + nota(2870 + v * 70, t, 0.05, 0.3) * 0.34 + nota(4310, t, 0.022) * 0.2 + filo.procesar(ruido()) * envolvente(t, 0.0002, 0.0024) * 1.5),
        tasa,
        0.8,
        0.35,
      );
    },
  },
};
