// Aquí está la luz que contesta. El interruptor del 401 no enciende nada: el jugador lo prueba y se olvida. Un rato después,
// el bombillo que nadie pudo apagar deja de parpadear y repite, golpe por golpe, lo mismo que él hizo; la tecla se mueve
// sola. La segunda vez sobra uno: él aprende de memoria, pero no sabe contar (lo dice el papel del 402).
// Si ella aparece, la luz vuelve a ser suya en el acto: el parpadeo sigue siendo una señal en la que se puede confiar.
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { aleatorioDecorado } from '../../utilidades/Aleatorio';
import { limitar } from '../../utilidades/Matematicas';
import type { DefRecuerdos } from '../datos/TiposMapa';
import type { Lampara } from '../Lampara';
import { InterruptorViejo } from '../ObjetosCuriosos';
import type { Calma, PiezasRecuerdos, Recuerdo } from './Recuerdos';

/** Lo que alcanza a aprender de una vez, y cuánto silencio cierra la frase (s). */
const TECLAZOS = 6;
const SILENCIO = 2.2;
/** Cuánto tarda en contestar (s). */
const TARDA: [number, number] = [18, 38];
/** El bombillo quieto antes de empezar y después de terminar (s): lo raro es que deje de parpadear. */
const QUIETO = 1.1;
const VECES = 2;

export class LuzQueContesta implements Recuerdo {
  readonly id = 'luz';
  readonly objetos = [];
  /** Los tiempos entre un teclazo y el siguiente, como los oyó (s). El primero es 0. */
  aprendido: number[] = [];
  private readonly interruptor: InterruptorViejo;
  private readonly lampara: Lampara;
  private desdeUltimo = Infinity;
  private falta = 0;
  private veces = 0;
  /** Lo que falta por repetir; null: no está contestando. */
  private pendientes: number[] | null = null;
  private reloj = 0;
  private apagada = false;

  constructor(
    private readonly def: NonNullable<DefRecuerdos['luz']>,
    piezas: PiezasRecuerdos,
  ) {
    const interruptor = piezas.curiosos.find((c) => c.id === def.interruptor);
    const lampara = piezas.lamparas.find((l) => l.id === def.lampara);
    if (!(interruptor instanceof InterruptorViejo) || !lampara) throw new Error(`La luz que contesta nombra "${def.interruptor}" y "${def.lampara}", y alguno no existe.`);
    this.interruptor = interruptor;
    this.lampara = lampara;
    interruptor.alTocar = () => this.oir();
  }

  get contestando(): boolean {
    return this.pendientes !== null;
  }

  private oir(): void {
    if (this.pendientes) this.soltar();
    if (this.veces >= VECES) return;
    if (this.desdeUltimo > SILENCIO) this.aprendido = [0];
    else if (this.aprendido.length < TECLAZOS) this.aprendido.push(limitar(this.desdeUltimo, 0.14, 1.4));
    this.desdeUltimo = 0;
    this.falta = aleatorioDecorado(TARDA[0], TARDA[1]);
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    this.desdeUltimo += dt;
    if (this.pendientes) return this.contestar(dt, ctx, calma);
    if (this.aprendido.length === 0) return;
    this.falta -= dt;
    if (this.falta > 0 || !calma.turno || this.lampara.estado === 'apagada' || this.lampara.estado === 'rota') return;
    const { x, z } = ctx.jugador.posicion;
    // Tiene que poder verlo o, por lo menos, oírlo: en el mismo cuarto.
    if (ctx.nivel.habitacionEn(x, z)?.id !== this.def.cuarto) return;
    const golpes = [...this.aprendido];
    if (this.veces > 0) golpes.push(golpes[golpes.length - 1] || 0.5);
    this.pendientes = golpes;
    this.reloj = QUIETO;
    this.apagada = false;
    this.lampara.mando = 1;
    calma.gastar();
  }

  private contestar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    if (!calma.hay) return this.soltar();
    this.reloj -= dt;
    this.lampara.mando = this.apagada ? 0.02 : 1;
    if (this.reloj > 0) return;
    const golpes = this.pendientes!;
    if (golpes.length === 0) return this.terminar(ctx);
    golpes.shift();
    this.apagada = !this.apagada;
    this.interruptor.mover(ctx, 0.55);
    this.reloj = golpes.length > 0 ? golpes[0] : QUIETO;
  }

  private terminar(ctx: ContextoJuego): void {
    this.soltar();
    this.veces++;
    ctx.progreso.marcarSilencioso(`recuerdo:luz${this.veces}`);
    ctx.bus.emit('subtitulo', { texto: this.def.dice[this.veces - 1], duracion: 3 });
    ctx.jugador.sumarEstres(0.18);
  }

  private soltar(): void {
    this.pendientes = null;
    this.aprendido = [];
    this.lampara.mando = null;
  }

  restablecer(ctx: ContextoJuego): void {
    this.soltar();
    this.desdeUltimo = Infinity;
    this.falta = 0;
    this.veces = 0;
    while (this.veces < VECES && ctx.progreso.tiene(`recuerdo:luz${this.veces + 1}`)) this.veces++;
  }

  apurar(): void {
    if (this.veces >= VECES) this.veces = 0;
    if (this.aprendido.length === 0) this.aprendido = [0, 0.45, 0.45];
    this.falta = 0;
  }
}
