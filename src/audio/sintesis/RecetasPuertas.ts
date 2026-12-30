// Aquí está lo que suena en una puerta de madera vieja y en su chapa (M29): la manija que baja y el pestillo que se recoge, la hoja que
// llega al marco (madera hueca, y el pestillo que salta a su sitio), la chapa que no cede, y la llave que entra diente por
// diente, gira y corre el cerrojo. Son síntesis propia, de cero: no hay grabaciones.
import { PasaAltos, PasaBajos, PasaBanda, crearMuestras, envolvente, fundidos, normalizar, ruido, saturar } from './Sintetizador';
import type { IdSonido } from '../TiposAudio';

export type IdSonidoPuerta = Extract<IdSonido, 'pestillo' | 'puerta_cerrar' | 'cerradura' | 'llave'>;

interface Receta {
  variantes: number;
  bucle?: boolean;
  generar: (tasa: number, variante: number) => Float32Array;
}

const DOS_PI = Math.PI * 2;
const azar = (a: number, b: number) => a + Math.random() * (b - a);
const nota = (f: number, t: number, cola: number, fase = 0): number => (t < 0 ? 0 : Math.sin(DOS_PI * f * t + fase) * envolvente(t, 0.0006, cola));
/** `aprieta`: el hierro es puro ataque; con el mismo pico se oiría de menos. */
function cerrar(datos: Float32Array, tasa: number, pico: number, cola = 0.03, aprieta = 0): Float32Array {
  normalizar(datos, 1);
  for (let i = 0; i < datos.length; i++) datos[i] = (aprieta ? saturar(datos[i], aprieta) : datos[i]) * pico;
  return fundidos(datos, tasa, 0.0006, cola);
}

/** Hierro chico, atornillado a la madera: un clic con dos parciales que se apagan ya, y la tabla que lo recibe. */
function hierrito(t: number, f: number, fuerza: number): number {
  return t < 0 ? 0 : (nota(f, t, 0.011) * 0.6 + nota(f * 1.83, t, 0.006, 0.8) * 0.4 + nota(f * 2.71, t, 0.0035, 0.3) * 0.28 + nota(215, t, 0.016) * 0.34) * fuerza;
}

export const RECETAS_PUERTAS: Record<IdSonidoPuerta, Receta> = {
  // Bajo la manija: el resorte, y el pestillo que se recoge.
  pestillo: {
    variantes: 4,
    generar: (tasa, v) => {
      const resorte = new PasaBanda(1900 + v * 110, 5, tasa);
      const roce = new PasaBanda(3400, 1.4, tasa);
      const salta = azar(0.085, 0.115);
      return cerrar(
        crearMuestras(0.26, tasa, (t) => {
          const baja = t < salta ? Math.sin((Math.PI * t) / salta) : 0;
          return resorte.procesar(ruido()) * baja * 0.1 + roce.procesar(ruido()) * baja * 0.07 + hierrito(t - 0.004, 1450 + v * 60, 0.4) + hierrito(t - salta, 1120 + v * 70, 1) + hierrito(t - salta - 0.021, 1740, 0.32);
        }),
        tasa,
        0.62,
      );
    },
  },

  // La hoja llega al marco: hueca y grave; el pestillo salta a su sitio, y la chapa tiembla un instante.
  puerta_cerrar: {
    variantes: 4,
    generar: (tasa, v) => {
      const k = 1 + (v - 1.5) * 0.035;
      const madera = new PasaBajos(520, tasa);
      const marco = new PasaBanda(1250 * k, 1.3, tasa);
      const salta = 0.031 + v * 0.004;
      const tiembla = Array.from({ length: 4 }, (_, i) => salta + 0.03 + i * azar(0.017, 0.03));
      return cerrar(
        crearMuestras(0.55, tasa, (t) => {
          const x = ruido();
          let s = nota(68 * k, t, 0.095) * 0.95 + nota(121 * k, t, 0.06, 0.5) * 0.5 + nota(206 * k, t, 0.034, 1.2) * 0.3 + nota(352 * k, t, 0.018) * 0.17;
          s += madera.procesar(x) * envolvente(t, 0.0015, 0.024) * 1.25 + marco.procesar(x) * envolvente(t, 0.0006, 0.0065) * 0.85;
          s += hierrito(t - salta, 1280 * k, 0.62);
          for (let i = 0; i < tiembla.length; i++) s += hierrito(t - tiembla[i], 1900 + i * 130, 0.16 / (i + 1));
          return s;
        }),
        tasa,
        0.85,
        0.06,
      );
    },
  },

  // Con seguro: la manija baja, el pestillo topa contra el hierro, y la hoja se sacude en su marco sin abrirse.
  cerradura: {
    variantes: 4,
    generar: (tasa, v) => {
      const madera = new PasaBajos(420, tasa);
      const topes = [0.012, 0.135 + azar(-0.02, 0.02), 0.235 + azar(-0.02, 0.03), 0.4 + azar(-0.03, 0.05)];
      const fuerza = [0.75, 1, 0.7, 0.42];
      return cerrar(
        crearMuestras(0.72, tasa, (t) => {
          let s = 0;
          let cae = 0;
          for (let i = 0; i < topes.length; i++) {
            const d = t - topes[i];
            s += hierrito(d, 1180 + ((i + v) % 3) * 170, fuerza[i]) + hierrito(d - 0.012, 2350 + i * 90, fuerza[i] * 0.3);
            s += nota(96 + i * 5, d, 0.03) * fuerza[i] * 0.4;
            cae += envolvente(d, 0.001, 0.013) * fuerza[i];
          }
          return s + madera.procesar(ruido()) * cae * 0.75;
        }),
        tasa,
        0.85,
        0.08,
        1.7,
      );
    },
  },

  // Entra diente por diente, se apoya, gira, y el cerrojo corre y topa.
  llave: {
    variantes: 3,
    generar: (tasa, v) => {
      const lima = new PasaAltos(3200, tasa);
      const corre = new PasaBanda(880, 1.6, tasa);
      const dientes = Array.from({ length: 5 }, (_, i) => 0.012 + i * 0.031 + azar(-0.004, 0.004));
      const gira = 0.255 + v * 0.012;
      const topa = gira + 0.135;
      return cerrar(
        crearMuestras(0.72, tasa, (t) => {
          let s = 0;
          for (let i = 0; i < dientes.length; i++) s += hierrito(t - dientes[i], 2900 + ((i * 7 + v) % 5) * 190, 0.26);
          const entra = t < 0.17 ? 0.05 : 0;
          const rueda = t > gira && t < topa ? Math.sin((Math.PI * (t - gira)) / (topa - gira)) : 0;
          s += lima.procesar(ruido()) * entra + corre.procesar(ruido()) * rueda * 0.24;
          s += hierrito(t - gira, 2050, 0.34) + hierrito(t - topa, 980 + v * 40, 1) + nota(142, t - topa, 0.05) * 0.75 + hierrito(t - topa - 0.026, 1500, 0.24);
          return s;
        }),
        tasa,
        0.85,
        0.08,
        2.6,
      );
    },
  },
};
