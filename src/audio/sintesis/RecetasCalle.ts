// Aquí están los sonidos de afuera y del derrumbe (C4), sintetizados como todos los demás (RecetasSonidos):
// - la lluvia y la ciudad lejana, en bucle (la calle);
// - el golpe en el vidrio de la puerta, desde adentro: lo que te hace voltear;
// - los vidrios que revientan piso por piso, el crujido del concreto, el retumbo del edificio que se viene abajo y
//   los escombros que ruedan.
// Su grito dentro del derrumbe no es nuevo: es su chillido, apagado y lejano (lo pide el guion).
import {
  PasaAltos,
  PasaBajos,
  PasaBanda,
  crearMuestras,
  envolvente,
  fundidos,
  normalizar,
  ruido,
  saturar,
} from './Sintetizador';
import type { IdSonido } from '../TiposAudio';

export type IdSonidoCalle = Extract<IdSonido, 'lluvia' | 'ciudad' | 'vidrio_golpe' | 'vidrios' | 'crujido_concreto' | 'derrumbe' | 'escombros'>;

interface Receta {
  variantes: number;
  bucle?: boolean;
  generar: (tasa: number, variante: number) => Float32Array;
}

const DOS_PI = Math.PI * 2;
const azar = (a: number, b: number) => a + Math.random() * (b - a);

function terminar(datos: Float32Array, tasa: number, pico = 0.85, bucle = false): Float32Array {
  normalizar(datos, pico);
  return bucle ? datos : fundidos(datos, tasa, 0.002, 0.05);
}

/** Impactos sueltos que hacen sonar un banco de resonadores (vidrio, concreto, escombro). */
function impactos(
  tasa: number,
  duracion: number,
  densidad: (p: number) => number,
  resonancias: ReadonlyArray<readonly [number, number]>,
  fuerza: (p: number) => number,
): Float32Array {
  const filtros = resonancias.map(([f, q]) => new PasaBanda(f * azar(0.92, 1.08), q, tasa));
  return crearMuestras(duracion, tasa, (t) => {
    const p = t / duracion;
    const impulso = Math.random() < densidad(p) / tasa ? fuerza(p) * azar(0.4, 1) * (Math.random() < 0.5 ? -1 : 1) : 0;
    let s = 0;
    for (const f of filtros) s += f.procesar(impulso);
    return s;
  });
}

export const RECETAS_CALLE: Record<IdSonidoCalle, Receta> = {
  // La lluvia: el siseo parejo de millones de gotas, más las que caen cerca (tics sueltos) y el cuerpo grave del
  // agua en el asfalto. Es ruido: empalma consigo mismo sin hueco.
  lluvia: {
    variantes: 1,
    bucle: true,
    generar: (tasa) => {
      const siseo = new PasaAltos(1800, tasa);
      const suave = new PasaBajos(9000, tasa);
      const cuerpo = new PasaBajos(420, tasa);
      const gotas = [new PasaBanda(3200, 9, tasa), new PasaBanda(5200, 7, tasa), new PasaBanda(2100, 6, tasa)];
      return terminar(
        crearMuestras(6, tasa, (t) => {
          const mar = 0.85 + 0.15 * Math.sin(DOS_PI * (t / 6) * 2);
          let s = suave.procesar(siseo.procesar(ruido())) * 0.55 * mar;
          s += cuerpo.procesar(ruido()) * 0.5;
          const impulso = Math.random() < 260 / tasa ? azar(0.3, 1) : 0;
          for (const g of gotas) s += g.procesar(impulso) * 0.9;
          return s;
        }),
        tasa,
        0.55,
        true,
      );
    },
  },

  // La ciudad lejos: un retumbo grave que respira (el tráfico de las avenidas, a kilómetros) y el zumbido eléctrico
  // de los faroles. Un bucle de 5 s; lo periódico cabe justo.
  ciudad: {
    variantes: 1,
    bucle: true,
    generar: (tasa) => {
      const grave = new PasaBajos(140, tasa);
      const medio = new PasaBanda(320, 0.8, tasa);
      return terminar(
        crearMuestras(5, tasa, (t) => {
          const ola = 0.7 + 0.3 * Math.sin(DOS_PI * 0.4 * t) * Math.sin(DOS_PI * 0.2 * t);
          const zumbido = Math.sin(DOS_PI * 120 * t) * 0.04 + Math.sin(DOS_PI * 240 * t) * 0.015;
          return grave.procesar(ruido()) * 1.6 * ola + medio.procesar(ruido()) * 0.12 + zumbido;
        }),
        tasa,
        0.5,
        true,
      );
    },
  },

  // Un golpe en el vidrio de la puerta, desde adentro: el golpe sordo en la madera y el vidrio que vibra en su marco.
  vidrio_golpe: {
    variantes: 2,
    generar: (tasa) => {
      const madera = new PasaBanda(170, 4, tasa);
      const madera2 = new PasaBanda(420, 6, tasa);
      const vidrio = [new PasaBanda(2300, 40, tasa), new PasaBanda(3550, 45, tasa), new PasaBanda(5100, 35, tasa)];
      return terminar(
        crearMuestras(0.9, tasa, (t) => {
          const golpe = ruido() * envolvente(t, 0.0015, 0.012);
          let s = madera.procesar(golpe) * 3 + madera2.procesar(golpe) * 1.5;
          // El vidrio traquetea en el marco: un temblor que se repite unas veces.
          const traqueteo = Math.random() < 900 / tasa ? envolvente(t, 0.001, 0.12) : 0;
          for (const v of vidrio) s += v.procesar(golpe * 0.6 + traqueteo * 0.4) * 1.4;
          return saturar(s, 1.5);
        }),
        tasa,
        0.95,
      );
    },
  },

  // Un vidrio que revienta: el estallido seco y la lluvia de pedazos que tintinean contra el piso.
  vidrios: {
    variantes: 3,
    generar: (tasa) => {
      const estallido = new PasaAltos(1200, tasa);
      const pedazos = impactos(
        tasa,
        1.8,
        (p) => (p < 0.08 ? 1800 : 600 * Math.exp(-p * 3)),
        [
          [2800, 30],
          [4100, 40],
          [5600, 35],
          [7300, 30],
        ],
        (p) => Math.exp(-p * 2.2),
      );
      const golpe = crearMuestras(1.8, tasa, (t) => estallido.procesar(ruido()) * envolvente(t, 0.001, 0.05) * 2.2);
      for (let i = 0; i < golpe.length; i++) golpe[i] += pedazos[i] * 1.2;
      return terminar(golpe, tasa, 0.9);
    },
  },

  // El concreto que se raja: un quejido grave por pegar y soltar, con chasquidos secos encima.
  crujido_concreto: {
    variantes: 2,
    generar: (tasa) => {
      const cuerpo = [new PasaBanda(85, 6, tasa), new PasaBanda(160, 8, tasa), new PasaBanda(310, 10, tasa)];
      const chasquido = new PasaBanda(1400, 3, tasa);
      let fase = 0;
      return terminar(
        crearMuestras(2.4, tasa, (t) => {
          const p = t / 2.4;
          fase += (18 + 40 * p + azar(-8, 8)) / tasa;
          let impulso = 0;
          if (fase >= 1) {
            fase -= 1;
            impulso = azar(0.5, 1);
          }
          let s = 0;
          for (const f of cuerpo) s += f.procesar(impulso);
          const seco = Math.random() < (6 + 30 * p) / tasa ? azar(0.5, 1) : 0;
          s += chasquido.procesar(seco) * 2.5;
          return saturar(s * Math.pow(Math.sin(Math.PI * Math.min(1, p * 1.2)), 0.5), 2);
        }),
        tasa,
        0.9,
      );
    },
  },

  // El edificio que se viene abajo: el retumbo crece, revienta en golpes enormes (piso sobre piso) y se va apagando
  // en un rodar largo. Grave sobre todo: en un celular se siente más de lo que se oye.
  derrumbe: {
    variantes: 1,
    generar: (tasa) => {
      const D = 10;
      const retumbo = new PasaBajos(90, tasa);
      const retumbo2 = new PasaBajos(260, tasa);
      const golpes = new PasaBanda(55, 2.5, tasa);
      const crujir = new PasaBanda(900, 1.5, tasa);
      // Los pisos que caen uno sobre otro: golpes a estos tiempos (s), los mismos de la caída que se ve (Derrumbe:
      // la base cede y la masa de arriba se hunde; el piso k toca el suelo a 0.6 + √(2·k·2.9 / 2.2) s).
      const caidas = [0.35, 2.22, 2.9, 3.41, 3.85, 4.24];
      return terminar(
        crearMuestras(D, tasa, (t) => {
          const forma = t < 1.2 ? t / 1.2 : Math.exp(-Math.max(0, t - 4.5) / 2.2);
          let s = retumbo.procesar(ruido()) * 3 * forma + retumbo2.procesar(ruido()) * 1.2 * forma;
          let impulso = 0;
          for (const c of caidas) impulso += envolvente(t - c, 0.01, 0.35) * (Math.random() * 2 - 1);
          s += golpes.procesar(impulso) * 6;
          s += crujir.procesar(ruido()) * 0.35 * forma * (0.6 + 0.4 * Math.sin(DOS_PI * 3 * t));
          return saturar(s, 2.5);
        }),
        tasa,
        0.98,
      );
    },
  },

  // Los escombros que ruedan y se asientan: pedazos de concreto que chocan, cada vez menos.
  escombros: {
    variantes: 3,
    generar: (tasa) => {
      const ruedan = impactos(
        tasa,
        3.2,
        (p) => 140 * Math.exp(-p * 2.5),
        [
          [380, 6],
          [720, 8],
          [1300, 10],
        ],
        (p) => Math.exp(-p * 1.5),
      );
      const polvo = new PasaBajos(1500, tasa);
      for (let i = 0; i < ruedan.length; i++) ruedan[i] += polvo.procesar(ruido()) * 0.08 * Math.exp(-i / tasa / 1.2);
      return terminar(ruedan, tasa, 0.85);
    },
  },
};
