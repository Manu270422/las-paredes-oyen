// Aquí están los sonidos de las cosas de la casa que llegaron con el teléfono del 401 (M23): su timbre de dos campanas,
// el auricular, el disco al volver, el ruido de una línea vacía y la tela de una sábana. Algunos tienen además una
// grabación (public/audio/manifiesto.json); estos son los que suenan si no carga.
import { PasaAltos, PasaBajos, PasaBanda, crearMuestras, envolvente, fundidos, normalizar, ruido } from './Sintetizador';
import type { IdSonido } from '../TiposAudio';

export type IdSonidoCasa = Extract<IdSonido, 'timbre_telefono' | 'auricular' | 'disco_telefono' | 'linea_telefono' | 'tela' | 'caja_cae' | 'toque_puerta'>;

interface Receta {
  variantes: number;
  bucle?: boolean;
  generar: (tasa: number, variante: number) => Float32Array;
}

const DOS_PI = Math.PI * 2;

/** Dos campanas de bronce y un martillo que va de una a otra 38 veces por segundo. Al parar, se quedan sonando. */
function timbre(tasa: number): Float32Array {
  const golpes = 1.82 * 38;
  const parciales = [[1, 0.5, 0.3], [2.76, 0.34, 0.16], [5.4, 0.2, 0.07], [8.93, 0.1, 0.03]] as const;
  // Cada parcial resuena solo; el martillo le devuelve la fuerza cuando le toca a su campana.
  const fuerza = [parciales.map(() => 0), parciales.map(() => 0)];
  const cae = parciales.map(([, , tau]) => Math.exp(-1 / (tau * tasa)));
  let golpe = -1;
  let desde = 0;
  return crearMuestras(2.75, tasa, (t, i) => {
    const g = Math.floor(t * 38);
    if (g !== golpe && g < golpes) {
      golpe = g;
      desde = i;
      parciales.forEach(([, a], k) => (fuerza[g % 2][k] += a));
    }
    let s = i - desde < tasa * 0.0025 ? ruido() * 0.5 : 0;
    for (const c of [0, 1])
      parciales.forEach(([m], k) => {
        fuerza[c][k] *= cae[k];
        s += fuerza[c][k] * Math.sin(DOS_PI * (c ? 1324 : 1068) * m * t);
      });
    return s * Math.min(1, (2.75 - t) / 0.1);
  });
}

export const RECETAS_CASA: Record<IdSonidoCasa, Receta> = {
  timbre_telefono: { variantes: 1, generar: (tasa) => normalizar(timbre(tasa), 0.82) },

  // Baquelita contra baquelita, y los dos botones de la horquilla que suben o bajan.
  auricular: {
    variantes: 2,
    generar: (tasa) => {
      const caja = new PasaBanda(720, 5, tasa);
      const agudo = new PasaBanda(2600, 7, tasa);
      const golpes = [0.004, 0.06 + Math.random() * 0.03, 0.17 + Math.random() * 0.05];
      return fundidos(
        normalizar(
          crearMuestras(0.42, tasa, (t) => {
            const x = golpes.some((g) => t >= g && t < g + 0.0025) ? ruido() : 0;
            return caja.procesar(x) * 5 + agudo.procesar(x) * 3;
          }),
          0.8,
        ),
        tasa,
        0.001,
        0.05,
      );
    },
  },

  // Un diente del disco al volver: el clic del contacto y el ronroneo del regulador. Suena uno por cada pulso.
  disco_telefono: {
    variantes: 3,
    generar: (tasa) => {
      const clic = new PasaBanda(3100, 6, tasa);
      const giro = new PasaBanda(950, 3, tasa);
      return fundidos(
        normalizar(
          crearMuestras(0.11, tasa, (t) => clic.procesar(t < 0.0016 ? ruido() : 0) * 6 + giro.procesar(ruido()) * 0.5 * (0.6 + 0.4 * Math.sin(DOS_PI * 90 * t)) * envolvente(t, 0.004, 0.06)),
          0.6,
        ),
        tasa,
        0.001,
        0.02,
      );
    },
  },

  // Una línea sin nadie: el soplo del cobre, un zumbido de red muy al fondo y algún chasquido.
  linea_telefono: {
    variantes: 1,
    bucle: true,
    generar: (tasa) => {
      const alto = new PasaAltos(380, tasa);
      const bajo = new PasaBajos(2900, tasa);
      const chasca = new PasaBanda(1800, 4, tasa);
      return normalizar(
        crearMuestras(4, tasa, (t) => {
          const soplo = bajo.procesar(alto.procesar(ruido())) * (0.8 + 0.2 * Math.sin(DOS_PI * 0.5 * t));
          return soplo * 0.5 + Math.sin(DOS_PI * 60 * t) * 0.05 + Math.sin(DOS_PI * 420 * t) * 0.03 + chasca.procesar(Math.random() < 3 / tasa ? ruido() * 6 : 0);
        }),
        0.5,
      );
    },
  },

  // Nudillos en una puerta de tableros, vieja y hueca: el hueso seco, la madera que contesta y la cerradura que tiembla.
  toque_puerta: {
    variantes: 4,
    generar: (tasa, v) => {
      const f = 172 + v * 9;
      const hueso = new PasaBanda(1350 + v * 120, 1.6, tasa);
      const chapa = new PasaBanda(2900, 9, tasa);
      const tablero = new PasaBajos(900, tasa);
      return fundidos(
        normalizar(
          crearMuestras(0.42, tasa, (t) => {
            const madera =
              Math.sin(DOS_PI * f * t) * envolvente(t, 0.0012, 0.052) +
              Math.sin(DOS_PI * f * 1.87 * t + 0.6) * envolvente(t, 0.001, 0.034) * 0.62 +
              Math.sin(DOS_PI * f * 3.21 * t) * envolvente(t, 0.0008, 0.017) * 0.4;
            const seco = hueso.procesar(ruido()) * envolvente(t, 0.0004, 0.0042) * 1.5;
            const hueco = tablero.procesar(ruido()) * envolvente(t, 0.002, 0.03) * 0.35;
            // La cerradura floja, un instante después.
            const tiembla = t > 0.012 ? chapa.procesar(ruido()) * Math.max(0, Math.sin(DOS_PI * 57 * t)) * Math.exp(-(t - 0.012) * 34) * 0.16 : 0;
            return madera + seco + hueco + tiembla;
          }),
          0.86,
        ),
        tasa,
        0.0005,
        0.06,
      );
    },
  },

  // Una cajita de plástico duro que cae sobre madera: el golpe, tres rebotes cada vez más seguidos y las tapas que tiemblan.
  caja_cae: {
    variantes: 1,
    generar: (tasa) => {
      const golpes = [[0.01, 1], [0.21, 0.52], [0.335, 0.4], [0.41, 0.2], [0.455, 0.12], [0.485, 0.07]] as const;
      const plastico = [new PasaBanda(1650, 9, tasa), new PasaBanda(2900, 12, tasa), new PasaBanda(4700, 10, tasa)];
      const piso = new PasaBanda(190, 2.2, tasa);
      return fundidos(
        normalizar(
          crearMuestras(0.95, tasa, (t) => {
            let x = 0;
            for (const [g, a] of golpes) if (t >= g && t < g + 0.0022) x += ruido() * a;
            // Las dos tapas, que se sueltan y vibran un momento.
            const tiembla = t > 0.21 ? ruido() * 0.03 * Math.max(0, Math.sin(DOS_PI * 31 * t)) * Math.exp(-(t - 0.21) * 9) : 0;
            return plastico.reduce((s, f, i) => s + f.procesar(x + tiembla) * (5 - i * 1.2), 0) + piso.procesar(x) * 5;
          }),
          0.8,
        ),
        tasa,
        0.001,
        0.1,
      );
    },
  },

  // Una sábana vieja que se levanta: el roce, a tirones.
  tela: {
    variantes: 2,
    generar: (tasa, v) => {
      const cuerpo = new PasaBanda(1500 + v * 400, 0.8, tasa);
      const pelo = new PasaAltos(3800, tasa);
      return fundidos(
        normalizar(
          crearMuestras(1.1, tasa, (t) => {
            const tiron = Math.pow(Math.max(0, Math.sin(DOS_PI * (1.7 + v * 0.5) * t + v)), 1.4) + 0.15;
            const x = ruido();
            return (cuerpo.procesar(x) + pelo.procesar(x) * 0.25) * tiron * Math.sin(Math.PI * Math.min(1, t / 1.1));
          }),
          0.6,
        ),
        tasa,
        0.01,
        0.12,
      );
    },
  },
};
