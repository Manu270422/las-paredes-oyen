// Aquí están los sonidos del cuarto de un niño (M25): una canica sobre baldosa, una caja de música a la que le falta un
// diente y quien, desde el otro lado del muro, tararea la nota que falta.
import { PasaBajos, PasaBanda, crearMuestras, envolvente, fundidos, normalizar, ruido, saturar } from './Sintetizador';
import type { IdSonido } from '../TiposAudio';

export type IdSonidoJuguete = Extract<IdSonido, 'canica_rueda' | 'canica_toca' | 'cuerda_cajita' | 'nota_cajita' | 'nota_muro'>;

interface Receta {
  variantes: number;
  bucle?: boolean;
  generar: (tasa: number, variante: number) => Float32Array;
}

const DOS_PI = Math.PI * 2;
/** La nota en que están hechas las de la caja (sol): las demás salen cambiándole la velocidad. */
export const NOTA_CAJITA = 79;
const hercios = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** Un bucle sin costura: el sobrante del final se funde con el principio. */
function sinCostura(datos: Float32Array, tasa: number, costura: number): Float32Array {
  const n = Math.floor(costura * tasa);
  const salida = datos.slice(0, datos.length - n);
  for (let i = 0; i < n; i++) {
    const p = (i / n) * (Math.PI / 2);
    salida[i] = datos[i] * Math.sin(p) + datos[salida.length + i] * Math.cos(p);
  }
  return salida;
}

export const RECETAS_JUGUETES: Record<IdSonidoJuguete, Receta> = {
  // Vidrio contra granito: el roce agudo, los granos que va pisando y el piso que resuena debajo. La velocidad la pone quien
  // lo reproduce (el tono y el volumen siguen a la canica).
  canica_rueda: {
    variantes: 1,
    bucle: true,
    generar: (tasa) => {
      const vidrio = new PasaBanda(3300, 2.2, tasa);
      const grano = new PasaBanda(5200, 5, tasa);
      const piso = new PasaBajos(230, tasa);
      const datos = crearMuestras(2.4, tasa, (t) => {
        // Una vuelta de la canica, y su bamboleo.
        const gira = 0.62 + 0.28 * Math.sin(DOS_PI * 12 * t) + 0.1 * Math.sin(DOS_PI * 3.5 * t + 1);
        const x = ruido();
        return vidrio.procesar(x) * 2.6 * gira + grano.procesar(Math.random() < 240 / tasa ? ruido() * 6 : 0) + piso.procesar(x) * 2.6 * gira;
      });
      // Los picos de los granos se aplastan: lo que importa es que el roce se oiga parejo.
      for (let i = 0; i < datos.length; i++) datos[i] = saturar(datos[i], 1.6);
      return normalizar(sinCostura(datos, tasa, 0.4), 0.7);
    },
  },

  // El toque de la canica contra el guardaescoba: vidrio, y un poco de madera.
  canica_toca: {
    variantes: 3,
    generar: (tasa, v) => {
      const f = 3080 + v * 170;
      return fundidos(
        normalizar(
          crearMuestras(0.2, tasa, (t) => {
            const vidrio = Math.sin(DOS_PI * f * t) * envolvente(t, 0.0002, 0.013) + Math.sin(DOS_PI * f * 1.93 * t + 0.7) * envolvente(t, 0.0002, 0.006) * 0.55;
            const tabla = Math.sin(DOS_PI * (415 - v * 20) * t) * envolvente(t, 0.0008, 0.026) * 0.5 + Math.sin(DOS_PI * 960 * t) * envolvente(t, 0.0005, 0.011) * 0.3;
            return vidrio + tabla + ruido() * envolvente(t, 0.0001, 0.0011) * 0.8;
          }),
          0.75,
        ),
        tasa,
        0.0002,
        0.04,
      );
    },
  },

  // Media vuelta de manivela: el trinquete, y el resorte que se queja.
  cuerda_cajita: {
    variantes: 1,
    generar: (tasa) => {
      const diente = new PasaBanda(2650, 7, tasa);
      const caja = new PasaBanda(640, 4, tasa);
      const resorte = new PasaBanda(1240, 26, tasa);
      const golpes = [0.02, 0.12, 0.215, 0.305, 0.4, 0.49, 0.585, 0.69, 0.81];
      return fundidos(
        normalizar(
          crearMuestras(1.05, tasa, (t) => {
            const x = golpes.some((g) => t >= g && t < g + 0.0013) ? ruido() : 0;
            const tension = t < 0.85 ? ruido() * 0.05 * Math.max(0, Math.sin(DOS_PI * 10.4 * t)) ** 2 * (0.4 + t) : 0;
            return diente.procesar(x) * 5 + caja.procesar(x) * 4 + resorte.procesar(tension) * 3;
          }),
          0.5,
        ),
        tasa,
        0.001,
        0.05,
      );
    },
  },

  // Un diente de acero que se suelta: casi una campanita, con el chasquido del pasador y la madera de la caja.
  nota_cajita: {
    variantes: 1,
    generar: (tasa) => {
      const f = hercios(NOTA_CAJITA);
      const pasador = new PasaBanda(5200, 3, tasa);
      return fundidos(
        normalizar(
          crearMuestras(2.1, tasa, (t) => {
            const diente =
              Math.sin(DOS_PI * f * t) * envolvente(t, 0.0012, 0.62) +
              // Nunca quedan del todo afinados: ese es el temblor.
              Math.sin(DOS_PI * f * 1.0013 * t + 0.4) * envolvente(t, 0.0012, 0.8) * 0.32 +
              Math.sin(DOS_PI * f * 2.004 * t) * envolvente(t, 0.001, 0.24) * 0.15 +
              Math.sin(DOS_PI * f * 6.27 * t) * envolvente(t, 0.0005, 0.075) * 0.2 +
              Math.sin(DOS_PI * f * 17.5 * t) * envolvente(t, 0.0003, 0.014) * 0.06;
            const caja = Math.sin(DOS_PI * 318 * t) * envolvente(t, 0.001, 0.028) * 0.2;
            return diente + caja + pasador.procesar(t < 0.0018 ? ruido() : 0) * 1.6;
          }),
          0.72,
        ),
        tasa,
        0.0003,
        0.25,
      );
    },
  },

  // Alguien que tararea con la boca cerrada, una octava más abajo. Busca la nota un instante, la encuentra, y al final se cae.
  nota_muro: {
    variantes: 2,
    generar: (tasa, v) => {
      const f = hercios(72);
      const duracion = 1.75;
      const aire = new PasaBanda(1750, 1.4, tasa);
      const nariz = new PasaBanda(270, 3, tasa);
      let fase = 0;
      return fundidos(
        normalizar(
          crearMuestras(duracion, tasa, (t) => {
            const llega = -0.75 * Math.exp(-t / 0.055);
            const tiembla = 0.13 * Math.min(1, Math.max(0, t - 0.4) / 0.4) * Math.sin(DOS_PI * (5.1 + v * 0.4) * t);
            const cae = -0.5 * Math.max(0, (t - 1.15) / 0.6) ** 2;
            fase += (DOS_PI * f * 2 ** ((llega + tiembla + cae) / 12)) / tasa;
            const nivel = Math.min(1, t / 0.13) * Math.min(1, (duracion - t) / 0.55) * (0.93 + 0.07 * Math.sin(DOS_PI * 7.3 * t + v));
            const voz = Math.sin(fase) + Math.sin(fase * 2 + 0.3) * 0.34 + Math.sin(fase * 3 + 1.1) * 0.13 + Math.sin(fase * 4) * 0.05;
            const x = ruido();
            return (voz + aire.procesar(x) * 0.22 + nariz.procesar(x) * 0.3) * nivel;
          }),
          0.8,
        ),
        tasa,
        0.01,
        0.1,
      );
    },
  },
};
