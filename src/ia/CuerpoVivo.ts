// Aquí está lo que su cuerpo hace solo, sin que nadie se lo pida (M29): respira, reparte el peso, y los brazos le cuelgan de verdad
// (se atrasan al arrancar, siguen de largo al frenar, se abren al girar). Va ENCIMA de la postura que piden la pose y el gesto
// (GestosEntidad.ts), y se mueve a las mismas 12 poses por segundo.
//
// Para escuchar deja de respirar: toma aire y se queda quieta, sin un temblor. Es lo mismo que tiene que hacer él.
// Es solo lo que se VE: no sabe dónde está el jugador, ni cambia por dónde va, qué oye o cuándo caza.
import { aleatorioDecorado, azarDecorado } from '../utilidades/Aleatorio';
import { limitar, normalizarAngulo } from '../utilidades/Matematicas';
import type { Gesto } from './GestosEntidad';
import type { PoseEntidad } from './ModeloEntidad';

/** Cómo respira: lo que dura cada vez (s), cuánto se nota, y qué parte la pasa con el aire adentro (0..1). */
interface Aliento {
  readonly dura: number;
  readonly hondo: number;
  readonly retiene: number;
}

const JADEA: Aliento = { dura: 0.72, hondo: 0.9, retiene: 0 };
const CAMINA: Aliento = { dura: 2.8, hondo: 0.55, retiene: 0 };
const CANSADA: Aliento = { dura: 2.3, hondo: 0.95, retiene: 0 };
const QUIETA: Aliento = { dura: 4.4, hondo: 0.75, retiene: 0.1 };
const ACECHA: Aliento = { dura: 6.5, hondo: 0.22, retiene: 0.25 };
const ESCUCHA: Aliento = { dura: 6, hondo: 0.85, retiene: 0.62 };
/** Lo tiene a dos metros: no suelta el aire. */
const CONTIENE: Aliento = { dura: 30, hondo: 0.8, retiene: 0.94 };
const NADA: Aliento = { dura: 4, hondo: 0, retiene: 0 };

/** Lo que se le corre la cadera hacia la pierna que carga (m), y cada cuánto cambia de pierna (s). */
export const PESO = 0.034;
const CAMBIA_PESO: [number, number] = [4.5, 9];
/** Los brazos: lo tirantes que cuelgan, lo que tardan en quedarse quietos, y hasta dónde (rad). */
const CUELGA = 21;
const FRENA = 2.3;
const TOPE_BRAZO = 0.34;
/** Lo que dura la alerta de haber oído algo (s). */
const ALERTA = 1.4;

function alientoDe(pose: PoseEntidad, gesto: Gesto): Aliento {
  if (pose === 'susto') return NADA;
  if (pose === 'correr') return JADEA;
  if (gesto === 'erguida') return JADEA;
  if (gesto === 'acecho') return ACECHA;
  if (pose === 'escuchar') return gesto === 'cara' ? CONTIENE : ESCUCHA;
  if (gesto === 'cojea') return CANSADA;
  return pose === 'caminar' ? CAMINA : QUIETA;
}

/** Una respiración de 0 a 1: toma el aire rápido, lo retiene lo que toque y lo suelta despacio. */
function onda(fase: number, retiene: number): number {
  const toma = 0.34 * (1 - retiene);
  if (fase < toma) return 0.5 - 0.5 * Math.cos((Math.PI * fase) / toma);
  if (fase < toma + retiene) return 1;
  const suelta = (fase - toma - retiene) / (1 - toma - retiene);
  return 0.5 + 0.5 * Math.cos(Math.PI * Math.sqrt(suelta));
}

export class CuerpoVivo {
  /** El aire que tiene adentro (0..1). */
  aire = 0;
  /** Lo quieta que está (0 tiembla como siempre, 1 ni un temblor): mientras retiene el aire para oír. */
  quietud = 0;
  /** Hacia qué pierna carga el peso (−1..1). */
  peso = 0;
  /** Lo que se mecen los brazos por su cuenta (rad): hacia adelante y atrás, y hacia afuera. */
  mece = 0;
  abre = 0;
  /** Lo que gira el cuerpo: el torso se atrasa y la cabeza se adelanta (rad). */
  tuerce = 0;
  /** Acaba de oír algo (1 → 0): se le alza la cabeza y todo lo demás se detiene. */
  alerta = 0;

  private fase = 0;
  private aliento: Aliento = NADA;
  private hondo = 0;
  private hacia = 0;
  private falta = 0;
  private rapidez = 0;
  private vaiven = 0;
  private rumbo: number | null = null;

  /** Una pose de las 12 por segundo. `rapidez`: pasos por segundo. `rumbo`: hacia dónde apunta el cuerpo (rad). */
  avanzar(dt: number, pose: PoseEntidad, gesto: Gesto, rapidez: number, rumbo: number): void {
    const a = alientoDe(pose, gesto);
    // Cambiar de ritmo no la hace saltar: sigue la respiración que llevaba. Al ponerse a escuchar, desde el aire que tenga, termina de
    // tomarlo y lo guarda entero: si seguía por donde iba, a veces lo soltaba a mitad de un encuentro.
    if (a !== this.aliento && a.retiene > 0.5) {
      const lleno = this.hondo > 0.05 ? limitar(this.aire / this.hondo, 0, 1) : 0;
      this.fase = (0.34 * (1 - a.retiene) * Math.acos(1 - 2 * lleno)) / Math.PI;
    }
    this.aliento = a;
    this.fase = (this.fase + dt / a.dura) % 1;
    this.hondo += (a.hondo - this.hondo) * Math.min(1, dt * 3);
    this.aire = onda(this.fase, a.retiene) * this.hondo;
    const guarda = a.retiene > 0.5 && this.aire > 0.9 * this.hondo;
    this.quietud += ((guarda ? 1 : 0) - this.quietud) * Math.min(1, dt * 4);
    this.alerta = Math.max(0, this.alerta - dt / ALERTA);

    // El peso: solo quieta, y nunca con las manos en el piso ni acechando (ahí no se mueve nada).
    const reposa = rapidez < 0.05 && pose !== 'correr' && pose !== 'susto' && gesto !== 'piso' && gesto !== 'acecho' && gesto !== 'cara';
    this.falta -= dt;
    if (this.falta <= 0) {
      this.falta = aleatorioDecorado(...CAMBIA_PESO);
      this.hacia = this.hacia > 0 ? -aleatorioDecorado(0.5, 1) : aleatorioDecorado(0.5, 1);
    }
    this.peso += ((reposa ? this.hacia : 0) - this.peso) * Math.min(1, dt * (reposa ? 1.3 : 5));

    // Los brazos: un péndulo que empuja cada cambio de velocidad.
    const empuja = limitar(rapidez - this.rapidez, -2.5, 2.5);
    this.rapidez = rapidez;
    this.vaiven += empuja * 0.42 - (CUELGA * this.mece + FRENA * this.vaiven) * dt;
    this.mece = limitar(this.mece + this.vaiven * dt, -TOPE_BRAZO, TOPE_BRAZO);
    const giro = this.rumbo === null || dt <= 0 ? 0 : limitar(normalizarAngulo(rumbo - this.rumbo) / dt, -4, 4);
    this.rumbo = rumbo;
    this.tuerce += (giro * 0.075 - this.tuerce) * Math.min(1, dt * 7);
    this.abre += (Math.abs(giro) * 0.045 - this.abre) * Math.min(1, dt * 6);
  }

  /** Oyó algo: se queda en el sitio y se le va la cabeza. */
  notar(): void {
    this.alerta = 1;
  }

  /** Aparece de una (una aparición, el susto): sin nada a medio hacer. */
  reposar(): void {
    this.aire = this.quietud = this.peso = this.mece = this.abre = this.tuerce = this.alerta = this.hondo = this.rapidez = this.vaiven = 0;
    this.fase = azarDecorado();
    this.rumbo = null;
    this.falta = 0;
  }
}
