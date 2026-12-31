// Aquí están los muebles que se abren (M27): un cajón metálico que rueda sobre sus correderas y da contra el tope, y la hoja
// de un ropero, más chica y más seca que una puerta. Son síntesis propia, de cero: no hay grabaciones.
import { PasaAltos, PasaBajos, PasaBanda, crearMuestras, envolvente, fundidos, normalizar, ruido } from './Sintetizador';
import type { IdSonido } from '../TiposAudio';

export type IdSonidoMueble = Extract<IdSonido, 'cajon_abre' | 'cajon_cierra' | 'cajon_lento' | 'cajon_trabado' | 'hoja_abre' | 'hoja_cierra'>;

interface Receta {
  variantes: number;
  bucle?: boolean;
  generar: (tasa: number, variante: number) => Float32Array;
}

const DOS_PI = Math.PI * 2;
const nota = (f: number, t: number, cola: number, fase = 0): number => (t < 0 ? 0 : Math.sin(DOS_PI * f * t + fase) * envolvente(t, 0.0008, cola));
const cerrar = (datos: Float32Array, tasa: number, pico: number, cola = 0.04): Float32Array => fundidos(normalizar(datos, pico), tasa, 0.003, cola);

/** La lámina entera de un archivador, golpeada: una caja que retumba, no una campana. */
const lamina = (t: number, f: number, cola: number): number =>
  nota(f, t, cola) + nota(f * 1.62, t, cola * 0.7, 0.8) * 0.6 + nota(f * 2.71, t, cola * 0.42, 1.9) * 0.4 + nota(f * 5.2, t, cola * 0.18, 0.3) * 0.22;

/**
 * Las balineras de una corredera: ruido áspero que sube con la velocidad, y un traqueteo a cada bolita. `velocidad`: 0..1 en cada
 * momento.
 */
function correderas(tasa: number, duracion: number, velocidad: (p: number) => number, v: number, aspereza: number): Float32Array {
  const roce = new PasaBanda(1650 + v * 130, 1.1, tasa);
  const chapa = new PasaBanda(410 + v * 24, 4, tasa);
  const fondo = new PasaBajos(260, tasa);
  let fase = 0;
  return crearMuestras(duracion, tasa, (t) => {
    const vel = Math.max(0, velocidad(t / duracion));
    fase += (vel * (52 + v * 5) * (0.86 + Math.random() * 0.28)) / tasa;
    let bola = 0;
    if (fase >= 1) {
      fase -= 1;
      bola = 0.5 + Math.random() * 0.5;
    }
    const x = ruido();
    return roce.procesar(x * vel * 0.34 * aspereza + bola * 1.6) + chapa.procesar(x * vel * 0.22 + bola * 2.1) * 1.2 + fondo.procesar(x) * vel * 0.8;
  });
}

function sumar(datos: Float32Array, tasa: number, fn: (t: number) => number): Float32Array {
  for (let i = 0; i < datos.length; i++) datos[i] += fn(i / tasa);
  return datos;
}

export const RECETAS_MUEBLES: Record<IdSonidoMueble, Receta> = {
  // Se suelta, rueda, y da contra el tope: ahí es donde suena.
  cajon_abre: {
    variantes: 3,
    generar: (tasa, v) => {
      const datos = correderas(tasa, 0.95, (p) => (p < 0.6 ? Math.sin(Math.min(1, p / 0.6) * Math.PI) ** 0.7 : 0), v, 1);
      const filo = new PasaBanda(2300, 2, tasa);
      return cerrar(
        sumar(datos, tasa, (t) => {
          const tope = t - 0.54;
          return lamina(t, 236 + v * 7, 0.03) * 0.2 + lamina(tope, 172 + v * 6, 0.1) * 0.55 + (tope > 0 ? filo.procesar(ruido()) * envolvente(tope, 0.0005, 0.006) * 0.9 : 0);
        }),
        tasa,
        0.74,
        0.1,
      );
    },
  },

  // De un empujón: rueda cada vez más rápido y el mueble entero recibe el golpe.
  cajon_cierra: {
    variantes: 3,
    generar: (tasa, v) => {
      const datos = correderas(tasa, 1.05, (p) => (p < 0.36 ? (p / 0.36) ** 0.8 : 0), v, 0.9);
      const filo = new PasaBanda(1900, 1.6, tasa);
      const cuerpo = new PasaBajos(230, tasa);
      return cerrar(
        sumar(datos, tasa, (t) => {
          const g = t - 0.38;
          if (g < 0) return 0;
          const x = ruido();
          return lamina(g, 118 + v * 5, 0.17) * 0.95 + filo.procesar(x) * envolvente(g, 0.0005, 0.009) * 1.3 + cuerpo.procesar(x) * envolvente(g, 0.002, 0.05) * 1.6 + lamina(g - 0.045, 206, 0.05) * 0.22;
        }),
        tasa,
        0.84,
        0.14,
      );
    },
  },

  // Con las dos manos: solo las balineras, una por una.
  cajon_lento: {
    variantes: 2,
    generar: (tasa, v) => cerrar(correderas(tasa, 1.7, (p) => 0.2 + 0.24 * Math.sin(p * Math.PI) + 0.05 * Math.sin(p * 31 + v), v, 0.6), tasa, 0.5, 0.2),
  },

  // La chapa no cede: el cajón se mueve lo que le deja el pestillo, dos veces.
  cajon_trabado: {
    variantes: 2,
    generar: (tasa, v) => {
      const filo = new PasaBanda(2050 + v * 120, 2.4, tasa);
      const tiron = (t: number, fuerza: number) => (t < 0 ? 0 : lamina(t, 194 + v * 8, 0.05) * 0.7 * fuerza + filo.procesar(ruido()) * envolvente(t, 0.0006, 0.007) * fuerza);
      return cerrar(crearMuestras(0.62, tasa, (t) => (t < 0.17 ? tiron(t, 1) : tiron(t - 0.17, 0.66)) + (t > 0.24 ? lamina(t - 0.24, 226, 0.03) * 0.16 : 0)), tasa, 0.72, 0.08);
    },
  },

  // Una bisagra chiquita y seca: unos cuantos quejidos, y se acaba.
  hoja_abre: {
    variantes: 3,
    generar: (tasa, v) => {
      const res = [new PasaBanda(1180 + v * 60, 18, tasa), new PasaBanda(2420 + v * 90, 14, tasa), new PasaBanda(560, 9, tasa)];
      const aire = new PasaBajos(500, tasa);
      let fase = 0;
      const dur = 1.0;
      return cerrar(
        crearMuestras(dur, tasa, (t) => {
          const p = t / dur;
          fase += (34 + 62 * Math.sin(p * Math.PI) ** 2 + 16 * Math.sin(p * 17 + v * 2) + (Math.random() - 0.5) * 9) / tasa;
          let i = 0;
          if (fase >= 1) {
            fase -= 1;
            i = 0.6 + Math.random() * 0.4;
          }
          // El broche que la tenía cerrada, y el aire guardado.
          const broche = nota(620 + v * 30, t, 0.014) * 0.5 + aire.procesar(ruido()) * envolvente(t, 0.004, 0.06) * 0.7;
          return (res[0].procesar(i) + res[1].procesar(i) * 0.55 + res[2].procesar(i) * 0.8) * Math.sin(Math.PI * p) ** 0.7 * 0.9 + broche;
        }),
        tasa,
        0.66,
        0.12,
      );
    },
  },

  // Tabla contra tabla, y el eco corto de un mueble casi vacío.
  hoja_cierra: {
    variantes: 3,
    generar: (tasa, v) => {
      const caja = new PasaBanda(148 + v * 7, 4, tasa);
      const madera = new PasaBanda(690 + v * 40, 2.2, tasa);
      const seco = new PasaAltos(1500, tasa);
      return cerrar(
        crearMuestras(0.5, tasa, (t) => {
          const x = ruido();
          const broche = t > 0.028 && t < 0.034 ? seco.procesar(x) * 0.5 : 0;
          return madera.procesar(x) * envolvente(t, 0.0008, 0.016) * 2 + caja.procesar(x * envolvente(t, 0.002, 0.05)) * 3 + nota(104 + v * 4, t, 0.07) * 0.6 + broche;
        }),
        tasa,
        0.76,
        0.08,
      );
    },
  },
};
