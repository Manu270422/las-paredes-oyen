// Aquí están MIS pasos y mi aire (M29). Un paso es el talón que cae, la suela que rueda y la punta que se despega, y lo que
// cambia de un piso a otro es lo que contesta debajo: el granito no contesta (duro, seco, con polvillo), el parqué es una caja
// hueca con tablas sueltas, el azulejo repica corto y el concreto se lo come y deja arena. Cada variante es un pie distinto.
// Son síntesis propia, de cero: no hay grabaciones. Los de la criatura son otros, y no están aquí: esos no cambian.
import { PasaAltos, PasaBajos, PasaBanda, crearMuestras, envolvente, fundidos, normalizar, ruido, saturar } from './Sintetizador';
import type { IdSonido } from '../TiposAudio';

export type IdSonidoPaso = Extract<IdSonido, 'paso_granito' | 'paso_parque' | 'paso_azulejo' | 'paso_concreto' | 'respira_in' | 'respira_out'>;

interface Receta {
  variantes: number;
  bucle?: boolean;
  generar: (tasa: number, variante: number) => Float32Array;
}

const DOS_PI = Math.PI * 2;
const azar = (a: number, b: number) => a + Math.random() * (b - a);
const nota = (f: number, t: number, cola: number, fase = 0): number => (t < 0 ? 0 : Math.sin(DOS_PI * f * t + fase) * envolvente(t, 0.0012, cola));

interface Suelo {
  /** Lo que contesta debajo: [frecuencia, cola (s), cuánto]. */
  modos: ReadonlyArray<readonly [number, number, number]>;
  /** El golpe del talón: por dónde suena, y lo que dura (s). */
  talon: readonly [frecuencia: number, dura: number, cuanto: number];
  /** La suela que rueda y se despega. */
  suela: readonly [frecuencia: number, cuanto: number];
  /** Polvillo o arena bajo la suela: granos por segundo y cuánto. */
  arena: readonly [granos: number, cuanto: number];
  /** Por encima de aquí, nada (Hz). */
  techo: number;
  /** Cuánto se aprieta el golpe: con el mismo pico, un paso seco se oiría menos que antes. */
  aprieta: number;
  /** Una tabla floja se queja en una de cada tantas variantes. */
  tabla?: number;
}

const SUELOS: Record<'granito' | 'parque' | 'azulejo' | 'concreto', Suelo> = {
  granito: { modos: [[104, 0.02, 0.62], [610, 0.006, 0.16]], talon: [2150, 0.0075, 1.25], suela: [1250, 0.34], arena: [260, 0.2], techo: 5200, aprieta: 1.75 },
  parque: { modos: [[92, 0.05, 0.75], [183, 0.034, 0.5], [318, 0.021, 0.3], [542, 0.012, 0.16]], talon: [860, 0.011, 0.95], suela: [520, 0.3], arena: [40, 0.05], techo: 2600, aprieta: 0.4, tabla: 3 },
  azulejo: { modos: [[126, 0.014, 0.45], [1720, 0.011, 0.13], [3180, 0.008, 0.1]], talon: [3000, 0.0058, 1.3], suela: [1900, 0.3], arena: [90, 0.12], techo: 7200, aprieta: 1.55 },
  concreto: { modos: [[84, 0.024, 0.7], [240, 0.01, 0.2]], talon: [1500, 0.009, 1], suela: [1050, 0.42], arena: [620, 0.34], techo: 4600, aprieta: 1.65 },
};

/** Al pico de siempre, con más cuerpo. */
function apretar(datos: Float32Array, cuanto: number): Float32Array {
  normalizar(datos, 1);
  for (let i = 0; i < datos.length; i++) datos[i] = saturar(datos[i], cuanto) * 0.8;
  return datos;
}

function paso(tasa: number, suelo: Suelo, v: number): Float32Array {
  // El pie izquierdo y el derecho no pisan igual, y ninguno pisa dos veces igual.
  const pie = v % 2 ? 1.06 : 0.95;
  const k = pie * azar(0.96, 1.04);
  const rueda = azar(0.062, 0.088);
  const suelta = rueda + azar(0.075, 0.1);
  const talon = new PasaBanda(suelo.talon[0] * k, 1.1, tasa);
  const cuerpo = new PasaBajos(330, tasa);
  const suela = new PasaBanda(suelo.suela[0] * k, 0.9, tasa);
  const punta = new PasaBanda(suelo.suela[0] * 1.5 * k, 1.2, tasa);
  const fina = new PasaAltos(2600, tasa);
  const techo = new PasaBajos(suelo.techo, tasa);
  const madera = [new PasaBanda(410 * k, 18, tasa), new PasaBanda(873 * k, 14, tasa)];
  const quejas = suelo.tabla !== undefined && v % suelo.tabla === 0;
  let fase = 0;
  return fundidos(
    apretar(
      crearMuestras(0.36, tasa, (t) => {
        const x = ruido();
        let s = talon.procesar(x) * envolvente(t, 0.0006, suelo.talon[1]) * suelo.talon[2];
        s += cuerpo.procesar(x) * envolvente(t, 0.002, 0.014) * 1.3;
        for (const [f, cola, cuanto] of suelo.modos) s += nota(f * k, t, cola) * cuanto + nota(f * k * 1.02, t - rueda, cola * 0.8) * cuanto * 0.34;
        // La suela rueda del talón a la punta: un roce que crece y se corta.
        const p = (t - 0.012) / (suelta - 0.012);
        const roce = p > 0 && p < 1 ? Math.sin(Math.PI * p) ** 1.6 : 0;
        s += suela.procesar(ruido()) * roce * suelo.suela[1] * 0.8;
        s += punta.procesar(x) * (envolvente(t - rueda, 0.003, 0.012) * 0.5 + envolvente(t - suelta, 0.004, 0.016) * 0.22) * suelo.suela[1] * 1.5;
        // Granos que crujen mientras hay peso encima.
        if (Math.random() < (suelo.arena[0] / tasa) * (roce + envolvente(t, 0.002, 0.03))) s += fina.procesar(ruido()) * suelo.arena[1] * azar(0.5, 1.6);
        let tabla = 0;
        if (quejas && t > 0.045 && t < 0.2) {
          // La tabla cede: pega y suelta, cada vez más despacio.
          fase += (96 - t * 230) / tasa;
          if (fase >= 1) {
            fase -= 1;
            tabla = azar(0.6, 1);
          }
        }
        return techo.procesar(s) + (madera[0].procesar(tabla) + madera[1].procesar(tabla) * 0.45) * 0.55;
      }),
      suelo.aprieta,
    ),
    tasa,
    0.0008,
    0.02,
  );
}

/** Mi aire: por la nariz al tomarlo (se cierra hacia arriba) y por la boca al soltarlo (cae), con un pecho debajo. */
function respiro(tasa: number, entrando: boolean, v: number): Float32Array {
  const dura = (entrando ? 0.95 : 1.15) * azar(0.96, 1.05);
  const k = azar(0.95, 1.05) * (1 + (v - 2) * 0.012);
  const a = new PasaBanda(700, 2, tasa);
  const b = new PasaBanda(1800, 2.6, tasa);
  const c = new PasaBanda(3600, 1.6, tasa);
  const pecho = new PasaBanda(230, 1.4, tasa);
  const grave = new PasaAltos(180, tasa);
  let temblor = 0;
  let fila = 0;
  return fundidos(
    normalizar(
      crearMuestras(dura, tasa, (t, i) => {
        const p = t / dura;
        // Los formantes se mueven con la boca: subiendo al inhalar, bajando al exhalar.
        if (i % 64 === 0) {
          const abre = entrando ? p : 1 - p;
          a.fijar((entrando ? 980 + 260 * abre : 560 + 220 * abre) * k);
          b.fijar((entrando ? 2150 + 620 * abre : 1450 + 420 * abre) * k);
          fila = ruido();
        }
        // El aire no sale parejo.
        temblor += (fila - temblor) * 0.0009;
        const n = grave.procesar(ruido());
        const forma = entrando ? Math.sin(Math.PI * Math.min(1, p ** 0.82)) ** 1.35 : Math.min(1, p / 0.09) * Math.exp(-p * 2.5) * (1 - p) ** 0.35;
        return (a.procesar(n) * 0.8 + b.procesar(n) * 0.42 + c.procesar(n) * (entrando ? 0.14 : 0.05) + pecho.procesar(n) * (entrando ? 0.08 : 0.26)) * forma * (1 + temblor * 0.9);
      }),
      0.6,
    ),
    tasa,
    0.004,
    0.02,
  );
}

export const RECETAS_PASOS: Record<IdSonidoPaso, Receta> = {
  paso_granito: { variantes: 6, generar: (t, v) => paso(t, SUELOS.granito, v) },
  paso_parque: { variantes: 6, generar: (t, v) => paso(t, SUELOS.parque, v) },
  paso_azulejo: { variantes: 6, generar: (t, v) => paso(t, SUELOS.azulejo, v) },
  paso_concreto: { variantes: 6, generar: (t, v) => paso(t, SUELOS.concreto, v) },
  respira_in: { variantes: 5, generar: (t, v) => respiro(t, true, v) },
  respira_out: { variantes: 5, generar: (t, v) => respiro(t, false, v) },
};
