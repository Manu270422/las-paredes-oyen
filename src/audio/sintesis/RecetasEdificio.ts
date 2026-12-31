// Aquí está el edificio cuando no pasa nada (M29): el agua que alguien suelta arriba y baja por la tubería, un camión que pasa
// por la calle y hace vibrar un vidrio, y la estructura que se asienta al enfriarse. Son cosas de cualquier edificio viejo:
// ninguna es ella, ninguna avisa nada. Son síntesis propia, de cero: no hay grabaciones.
import { PasaBajos, PasaBanda, crearMuestras, envolvente, fundidos, normalizar, ruido } from './Sintetizador';
import type { IdSonido } from '../TiposAudio';

export type IdSonidoEdificio = Extract<IdSonido, 'agua_baja' | 'camion_lejos' | 'asiento'>;

interface Receta {
  variantes: number;
  bucle?: boolean;
  generar: (tasa: number, variante: number) => Float32Array;
}

const DOS_PI = Math.PI * 2;
const azar = (a: number, b: number) => a + Math.random() * (b - a);
const nota = (f: number, t: number, cola: number, fase = 0): number => (t < 0 ? 0 : Math.sin(DOS_PI * f * t + fase) * envolvente(t, 0.0015, cola));
const sube = (t: number, a: number, b: number): number => {
  const p = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
};

export const RECETAS_EDIFICIO: Record<IdSonidoEdificio, Receta> = {
  // Una cisterna, dos pisos arriba: el golpe de agua, el chorro que cae por la bajante, y lo último que gorgotea.
  agua_baja: {
    variantes: 2,
    generar: (tasa, v) => {
      const dura = 5.4;
      const tubo = [new PasaBanda(260, 3, tasa), new PasaBanda(610, 4, tasa), new PasaBanda(1240, 3, tasa)];
      const hondo = new PasaBajos(210, tasa);
      const gotas = Array.from({ length: 16 }, () => ({ t: azar(2.6, 5.1), f: azar(380, 900), k: azar(0.1, 0.32) }));
      let bulle = 0;
      let meta = 0;
      return fundidos(
        normalizar(
          crearMuestras(dura, tasa, (t, i) => {
            if (i % 700 === 0) meta = Math.random();
            bulle += (meta - bulle) * 0.002;
            const caudal = sube(t, 0, 0.5) * (1 - sube(t, 2.2 + v * 0.3, 4.6));
            const n = ruido();
            let s = (tubo[0].procesar(n) + tubo[1].procesar(n) * 0.6 * (0.4 + bulle) + tubo[2].procesar(n) * 0.22) * caudal * (0.55 + 0.75 * bulle);
            s += hondo.procesar(n) * caudal * 0.9;
            // El gorgoteo: burbujas que suben de tono al reventar.
            for (const g of gotas) {
              const d = t - g.t;
              if (d > 0 && d < 0.12) s += Math.sin(DOS_PI * (g.f + d * 2600) * d) * envolvente(d, 0.004, 0.024) * g.k;
            }
            return s;
          }),
          0.7,
        ),
        tasa,
        0.05,
        0.4,
      );
    },
  },

  // Un camión, a una cuadra: no se oye el motor, se siente; y un vidrio flojo que le contesta mientras pasa.
  camion_lejos: {
    variantes: 2,
    generar: (tasa, v) => {
      const dura = 6.5;
      const lomo = new PasaBajos(95, tasa);
      const motor = new PasaBanda(62 + v * 5, 4, tasa);
      const vidrio = [new PasaBanda(1350 + v * 140, 22, tasa), new PasaBanda(2480, 26, tasa)];
      let fase = 0;
      return fundidos(
        normalizar(
          crearMuestras(dura, tasa, (t) => {
            const pasa = Math.sin(Math.PI * Math.min(1, t / dura)) ** 2.2;
            const n = ruido();
            // El vidrio castañetea contra la masilla seca solo cuando el camión está más cerca.
            fase += (31 + v * 3 + 3 * Math.sin(t * 2.1)) / tasa;
            let toca = 0;
            if (fase >= 1) {
              fase -= 1;
              toca = pasa > 0.55 ? (pasa - 0.55) * azar(0.3, 1.3) : 0;
            }
            return (lomo.procesar(n) * 2.6 + motor.procesar(n) * 0.9) * pasa + (vidrio[0].procesar(toca) + vidrio[1].procesar(toca) * 0.5) * 0.8;
          }),
          0.7,
        ),
        tasa,
        0.3,
        0.6,
      );
    },
  },

  // El concreto que se enfría: uno o dos golpes sordos, sin nadie. No llevan ritmo ni se arrastran: no son pasos.
  asiento: {
    variantes: 4,
    generar: (tasa, v) => {
      const seco = new PasaBajos(620, tasa);
      const chasca = new PasaBanda(1650 + v * 210, 7, tasa);
      const otro = v % 2 ? azar(0.34, 0.8) : -1;
      const golpe = (t: number, k: number): number => (t < 0 ? 0 : (nota(57 + v * 4, t, 0.13) * 0.9 + nota(133 + v * 9, t, 0.05, 0.6) * 0.4) * k);
      return fundidos(
        normalizar(
          crearMuestras(1.3, tasa, (t) => {
            const imp = envolvente(t, 0.0008, 0.004) + (otro > 0 ? envolvente(t - otro, 0.0008, 0.003) * 0.4 : 0);
            return golpe(t, 1) + (otro > 0 ? golpe(t - otro, 0.36) : 0) + seco.procesar(ruido()) * imp * 1.3 + chasca.procesar(ruido()) * imp * 0.7;
          }),
          0.75,
        ),
        tasa,
        0.001,
        0.2,
      );
    },
  },
};
