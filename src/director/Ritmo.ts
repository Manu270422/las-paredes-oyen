// Aquí está el RITMO de lo pequeño: cuándo puede ocurrir otra cosa (un recuerdo, un eco) y cuándo el edificio se calla del
// todo. Un solo reloj: antes los recuerdos contaban por su lado, los ecos por el suyo y el director no sabía de ninguno.
//
// - Después de algo, SILENCIO de verdad: ni eventos del director, ni crujidos sueltos, ni otra voz; y ella, si no oye nada, se
//   queda quieta en el muro. Lo que acaba de pasar necesita que no pase nada.
// - Después, un rato irregular sin nada nuestro (el director sigue con lo suyo), y a veces larguísimo. No es una cita: que
//   se cumpla el tiempo solo permite que algo ocurra, si además se dan sus condiciones.
// - El silencio no protege y no avisa: ella oye igual, y puede salir igual.
import { aleatorioDecorado, azarDecorado } from '../utilidades/Aleatorio';

const SILENCIO: [number, number] = [22, 45];
/** Hasta que pueda ocurrir otra (s). Un intervalo parejo se aprende, y lo que se aprende no asusta. */
const PAUSA: [number, number] = [75, 165];
const PAUSA_LARGA: [number, number] = [190, 330];
const LARGA = 0.35;
/** Después de un cambio que nadie vio ni oyó: no hay nada que asentar. */
const PAUSA_MUDA: [number, number] = [45, 95];

export class Ritmo {
  /** Lo que queda de silencio (s). */
  silencio = 0;
  /** Lo que falta para que pueda ocurrir otra cosa (s). */
  falta = 0;

  get callado(): boolean {
    return this.silencio > 0;
  }

  get libre(): boolean {
    return this.falta <= 0;
  }

  /** Algo cambió sin que el jugador lo viera ni lo oyera: solo cuento el rato. */
  gastarMudo(): void {
    this.falta = Math.max(this.falta, aleatorioDecorado(PAUSA_MUDA[0], PAUSA_MUDA[1]));
  }

  /** Acaba de ocurrir algo. */
  gastar(): void {
    this.silencio = aleatorioDecorado(SILENCIO[0], SILENCIO[1]);
    const [a, b] = azarDecorado() < LARGA ? PAUSA_LARGA : PAUSA;
    this.falta = aleatorioDecorado(a, b);
  }

  actualizar(dt: number): void {
    this.silencio = Math.max(0, this.silencio - dt);
    this.falta = Math.max(0, this.falta - dt);
  }

  /** Vuelve a empezar (al cargar), o ya (para probarlo). */
  soltar(): void {
    this.silencio = this.falta = 0;
  }
}
