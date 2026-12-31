// Aquí está quien golpea detrás de un muro (M27). En cada piso hubo alguien que llamó así durante años, a su manera, y nadie le
// contestó. En calma, si me quedo cerca, lo oigo. Si le golpeo de vuelta en ese mismo muro, contesta una vez y se calla.
//
// - No es ELLA ni lo parece: solo ocurre con ella dentro de las paredes, y cede ante lo que va primero (Turno.ts).
// - Contestarle hace ruido de verdad, y ella lo oye como cualquier otro golpe (interaccion/Golpear.ts).
// - Se puede hacer sin oír nada: el muro está gastado ahí, una lasca salta con cada golpe y todo sale escrito.
// - No abre ni adelanta nada. Queda una bandera, con un nombre que no se repite en toda la historia: otro piso puede
//   preguntar por ella (Progreso.pasoAlgunaVez).
import { Vector3, type Object3D } from 'three';
import type { FuenteSonido } from '../../audio/FuenteSonido';
import type { Golpe } from '../../interaccion/Golpear';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { BibliotecaMateriales } from '../../render/Materiales';
import { aleatorioDecorado } from '../../utilidades/Aleatorio';
import type { DefVozMuro } from '../datos/TiposMapa';
import { Lasca } from '../Lasca';
import { puntoEnCara } from '../Desgaste';
import { cortar, loQueDura, sonarManera } from './Manera';
import type { Calma, Recuerdo } from './Recuerdos';
import { otroVaPrimero } from './Turno';

/** Desde aquí se le oye (m), y cuánto hay que quedarse antes de la primera vez (s). */
const SE_OYE = 4.2;
const LLEGAR: [number, number] = [1.6, 3.2];
/** Entre una llamada y otra si no le contesto (s), y cuántas veces lo intenta hasta que me vaya. */
const INSISTE: [number, number] = [17, 31];
const VECES = 4;
/** Irse es esto (m). */
const LEJOS = 7;
/** Hasta dónde vale golpear: el mismo pedazo de muro (m). Y el silencio que cierra mi respuesta (s). */
export const MISMO_MURO = 1.3;
const CIERRA = 1.25;
/** De su respuesta a lo que pienso (s). */
const PIENSO = 2.4;

export class VozDelMuro implements Recuerdo {
  readonly id = 'voz';
  readonly objetos: readonly Object3D[];
  private readonly lasca: Lasca;
  private readonly punto: Vector3;
  private fuentes: FuenteSonido[] = [];
  /** Los golpes que faltan por caer (s), para que la lasca salte con cada uno. */
  private saltos: number[] = [];
  private t = 0;
  private falta = 2;
  private veces = 0;
  /** Le golpeé: lo que falta para que conteste (s). */
  private contesta: number | null = null;
  private piensa: { falta: number; texto: string } | null = null;
  private apurado = false;

  constructor(
    private readonly def: DefVozMuro,
    materiales: BibliotecaMateriales,
  ) {
    this.punto = puntoEnCara(def.cara, def.x, def.y, def.altura);
    this.lasca = new Lasca(def.cara, this.punto, def.lasca, materiales);
    this.objetos = [this.lasca.objeto];
  }

  /** Está golpeando, o a punto de contestar: lo demás espera. */
  get sonando(): boolean {
    return this.saltos.length > 0 || this.contesta !== null;
  }

  /** Ya le contesté. */
  contestada(ctx: ContextoJuego): boolean {
    return ctx.progreso.tiene(this.def.bandera);
  }

  private espera(ctx: ContextoJuego): boolean {
    return !this.contestada(ctx) && (!this.def.desde || ctx.progreso.tiene(this.def.desde));
  }

  esperaGolpe(p: Vector3, ctx: ContextoJuego): boolean {
    return this.espera(ctx) && Math.hypot(p.x - this.punto.x, p.z - this.punto.z) < MISMO_MURO;
  }

  alGolpear(g: Golpe, ctx: ContextoJuego): void {
    if (!this.espera(ctx) || Math.hypot(g.x - this.punto.x, g.z - this.punto.z) > MISMO_MURO) return;
    // Me oyó: se calla en seco, aunque fuera a la mitad.
    this.callar();
    this.contesta = CIERRA;
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    this.lasca.actualizar(dt);
    if (this.piensa && (this.piensa.falta -= dt) <= 0) {
      if (calma.seOye) ctx.bus.emit('subtitulo', { texto: this.piensa.texto, duracion: 3.4 });
      this.piensa = null;
    }
    // Lo que va primero, o ella con cuerpo: silencio, y se puede volver a intentar.
    if (this.sonando && (!calma.seOye || otroVaPrimero(ctx))) {
      this.callar();
      this.contesta = null;
      this.falta = aleatorioDecorado(INSISTE[0], INSISTE[1]);
    }
    if (this.contesta !== null) {
      if ((this.contesta -= dt) <= 0) this.contestar(ctx, calma);
      return;
    }
    if (this.saltos.length > 0) return this.saltar(dt);
    if (this.espera(ctx)) this.llamar(dt, ctx, calma);
  }

  private llamar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    const j = ctx.jugador;
    const d = Math.hypot(j.posicion.x - this.punto.x, j.posicion.z - this.punto.z);
    if (d > LEJOS) {
      this.veces = 0;
      this.falta = aleatorioDecorado(LLEGAR[0], LLEGAR[1]);
    }
    if (d > SE_OYE || !calma.quieto || !this.enSuCuarto(ctx)) return;
    // Corriendo no se oye nada.
    if (j.rapidez < 1.6) this.falta -= dt;
    if (this.falta > 0 || (!this.apurado && (this.veces >= VECES || !calma.puedeContestar))) return;
    this.apurado = false;
    this.veces++;
    this.falta = aleatorioDecorado(INSISTE[0], INSISTE[1]);
    this.golpear(ctx, 0.85);
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.lee.suena, x: this.punto.x, z: this.punto.z });
    calma.gastar(true);
    if (this.veces === 1 && this.def.dice.oye) this.piensa = { falta: loQueDura(this.def.manera) + PIENSO, texto: this.def.dice.oye };
  }

  private enSuCuarto(ctx: ContextoJuego): boolean {
    const j = ctx.jugador.posicion;
    return ctx.nivel.habitacionEn(j.x, j.z)?.id === this.def.cuarto;
  }

  private golpear(ctx: ContextoJuego, volumen: number): void {
    this.fuentes = sonarManera(ctx, this.def.manera, this.punto, volumen);
    this.saltos = this.def.manera.golpes.map(([cuando]) => cuando);
    this.t = 0;
  }

  private saltar(dt: number): void {
    this.t += dt;
    while (this.saltos.length > 0 && this.saltos[0] <= this.t) {
      this.saltos.shift();
      this.lasca.saltar();
    }
    if (this.saltos.length === 0) this.fuentes = [];
  }

  private contestar(ctx: ContextoJuego, calma: Calma): void {
    this.contesta = null;
    ctx.progreso.marcarSilencioso(this.def.bandera);
    sonarManera(ctx, this.def.manera, this.punto, 0.62, {}, 1);
    this.lasca.saltar();
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.lee.contesta, x: this.punto.x, z: this.punto.z });
    this.piensa = { falta: PIENSO, texto: this.def.dice.contesta };
    ctx.jugador.sumarEstres(0.08);
    calma.gastar();
  }

  private callar(): void {
    cortar(this.fuentes);
    this.saltos = [];
    this.piensa = null;
  }

  restablecer(): void {
    this.callar();
    this.lasca.quieta();
    this.contesta = null;
    this.veces = 0;
    this.falta = 2;
    this.apurado = false;
  }

  apurar(): void {
    this.restablecer();
    this.falta = 1.2;
    this.apurado = true;
  }
}
