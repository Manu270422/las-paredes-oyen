// Aquí está el tubo por el que se oye todo el edificio (M27). Quien le contesta a la última voz oye subir —o bajar— a las demás,
// cada una desde su piso y a su manera: solo las que alguien contestó. Golpean, y se quedan esperando. Si golpeo yo, contestan
// todas a la vez; y después el edificio se calla.
//
// Lo que falta no se dice, no se cuenta y no sale en ninguna lista. Con una sola voz también termina.
// Ella oye lo que golpeo, no lo que contestan. Si a la mitad empieza algo que va primero, se calla y vuelve a empezar después.
import type { Object3D, Vector3 } from 'three';
import type { FuenteSonido } from '../../audio/FuenteSonido';
import type { Golpe } from '../../interaccion/Golpear';
import { CONFIG } from '../../config/ConfiguracionJuego';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { aleatorioDecorado } from '../../utilidades/Aleatorio';
import type { DefTubo, DefVozTubo } from '../datos/TiposMapa';
import { puntoEnCara } from '../Desgaste';
import { cortar, loQueDura, sonarManera } from './Manera';
import type { Calma, Recuerdo } from './Recuerdos';
import { otroVaPrimero } from './Turno';
import { MISMO_MURO } from './VozDelMuro';

const SE_OYE = 3.6;
/** De la última respuesta al primer golpe por el tubo (s); y si me fui y vuelvo. */
const EMPIEZA = 4.6;
const VUELVE: [number, number] = [3, 5.5];
/** Entre una voz y otra; lo que ocupa la que nadie contestó (s). */
const ENTRE = 1.5;
const VACIO = 1.9;
/** Golpearon todos: cuánto espera a que conteste alguien antes de volver a empezar (s). */
const ESPERA = 26;
/** Cuántas veces lo intentan hasta que me vaya, y desde dónde me fui (m). */
const INTENTOS = 3;
const LEJOS = 8;
const CIERRA = 1.4;
/** Todas a la vez, y el golpe en que coinciden (s). */
const JUNTAS = 3.3;
/** El edificio callado, después (s). */
const CALLADO = 15;
/** Cada piso más arriba, más lejos y más opaco. */
const POR_PISO = 0.13;

interface Momento {
  t: number;
  hacer: (ctx: ContextoJuego) => void;
}

export class ElTubo implements Recuerdo {
  readonly id = 'tubo';
  readonly objetos: readonly Object3D[] = [];
  private readonly punto: Vector3;
  private fuentes: FuenteSonido[] = [];
  private momentos: Momento[] = [];
  private t = 0;
  /** Lo que falta para que empiecen (s). */
  private falta = EMPIEZA;
  /** Ya golpearon todos: lo que queda esperando (s). */
  private espera = 0;
  private contesta: number | null = null;
  private intentos = 0;
  /** Para probarlo sin haber estado en los otros pisos. */
  private conTodas = false;

  constructor(private readonly def: DefTubo) {
    this.punto = puntoEnCara(def.cara, def.x, def.y, def.altura);
  }

  get sonando(): boolean {
    return this.momentos.length > 0 || this.contesta !== null;
  }

  /** Las que alguien contestó, en este piso o en otro. */
  private conocidas(ctx: ContextoJuego): readonly DefVozTubo[] {
    return this.def.voces.filter((v) => this.conTodas || ctx.progreso.pasoAlgunaVez(v.bandera));
  }

  private abierto(ctx: ContextoJuego): boolean {
    return ctx.progreso.tiene(this.def.desde) && !ctx.progreso.tiene(this.def.bandera);
  }

  esperaGolpe(p: Vector3, ctx: ContextoJuego): boolean {
    return this.espera > 0 && this.abierto(ctx) && this.aMano(p.x, p.z);
  }

  private aMano(x: number, z: number): boolean {
    return Math.hypot(x - this.punto.x, z - this.punto.z) < MISMO_MURO;
  }

  alGolpear(g: Golpe, ctx: ContextoJuego): void {
    if (this.espera > 0 && this.abierto(ctx) && this.aMano(g.x, g.z)) this.contesta = CIERRA;
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    if (this.sonando && (!calma.seOye || otroVaPrimero(ctx))) {
      this.callar();
      return;
    }
    if (this.contesta !== null) {
      if ((this.contesta -= dt) <= 0) this.todas(ctx, calma);
      return;
    }
    if (this.momentos.length > 0) return this.avanzar(dt, ctx);
    if (!this.abierto(ctx)) return;
    const j = ctx.jugador.posicion;
    const d = Math.hypot(j.x - this.punto.x, j.z - this.punto.z);
    if (d > LEJOS) this.intentos = 0;
    if (this.espera > 0) {
      this.espera -= dt;
      if (this.espera <= 0 || !calma.seOye) this.callar();
      return;
    }
    if (d > SE_OYE || !calma.quieto || this.intentos >= INTENTOS) return;
    if ((this.falta -= dt) <= 0) this.empezar(ctx);
  }

  private avanzar(dt: number, ctx: ContextoJuego): void {
    this.t += dt;
    while (this.momentos.length > 0 && this.momentos[0].t <= this.t) this.momentos.shift()!.hacer(ctx);
  }

  /** De arriba hacia abajo, una por una. La que nadie contestó deja su hueco. */
  private empezar(ctx: ContextoJuego): void {
    const conocidas = new Set(this.conocidas(ctx));
    this.intentos++;
    this.t = 0;
    let t = 0;
    for (const v of this.def.voces) {
      if (!conocidas.has(v)) {
        t += VACIO;
        continue;
      }
      this.momentos.push({ t, hacer: (c) => this.suena(c, v) });
      t += loQueDura(v.manera) + ENTRE;
    }
    this.momentos.push({ t: t + 0.6, hacer: () => (this.espera = ESPERA) });
    this.momentos.push({ t: t + 1.4, hacer: (c) => c.bus.emit('subtitulo', { texto: this.def.dice.espera, duracion: 4 }) });
  }

  private suena(ctx: ContextoJuego, v: DefVozTubo): void {
    const { x, y, z } = this.punto;
    this.fuentes.push(...sonarManera(ctx, v.manera, { x, y: y + v.pisos * 0.35, z }, 0.9 - v.pisos * POR_PISO, { reverb: 0.4 + v.pisos * 0.12, tono: 1 - v.pisos * 0.02 }));
    ctx.bus.emit('sonido-relevante', { descripcion: v.tubo, x, z });
  }

  private todas(ctx: ContextoJuego, calma: Calma): void {
    this.contesta = null;
    this.espera = 0;
    this.t = 0;
    const voces = this.conocidas(ctx);
    const { x, z } = this.punto;
    voces.forEach((v, i) => {
      // Cada una desde su piso, repartidas alrededor: el edificio entero, no el tubo.
      const a = (i / Math.max(1, voces.length)) * Math.PI * 2;
      const lugar = { x: x + Math.sin(a) * 3.2, y: 1.2 + v.pisos * CONFIG.alturaTecho, z: z + Math.cos(a) * 3.2 };
      const fuerte: Parameters<typeof sonarManera>[4] = { reverb: 0.6, distanciaReferencia: 4 };
      this.momentos.push({ t: i * 0.11, hacer: (c) => this.fuentes.push(...sonarManera(c, v.manera, lugar, 1, fuerte)) });
      // Y uno, el último, todas al tiempo.
      this.momentos.push({ t: JUNTAS, hacer: (c) => this.fuentes.push(...sonarManera(c, v.manera, lugar, 1.15, fuerte, 1)) });
    });
    this.momentos.push({ t: 0, hacer: (c) => c.bus.emit('sonido-relevante', { descripcion: voces.length > 1 ? this.def.lee.todas : this.def.lee.una, x, z }) });
    this.momentos.push({
      t: JUNTAS,
      hacer: (c) => {
        c.progreso.marcarSilencioso(this.def.bandera);
        c.jugador.sumarEstres(0.16);
        calma.gastar();
      },
    });
    this.momentos.push({
      t: JUNTAS + 1.1,
      hacer: (c) => {
        c.audio.fijarSilencioAmbiente(0.03);
        c.programador.despues(CALLADO, () => c.audio.fijarSilencioAmbiente(1));
      },
    });
    this.momentos.push({ t: JUNTAS + 4.2, hacer: (c) => c.bus.emit('subtitulo', { texto: this.def.dice.fin, duracion: 4 }) });
    this.momentos.sort((a, b) => a.t - b.t);
  }

  private callar(): void {
    cortar(this.fuentes);
    this.momentos = [];
    this.contesta = null;
    this.espera = 0;
    this.falta = aleatorioDecorado(VUELVE[0], VUELVE[1]);
  }

  restablecer(): void {
    this.callar();
    this.intentos = 0;
    this.conTodas = false;
    this.falta = EMPIEZA;
  }

  apurar(ctx: ContextoJuego): void {
    this.restablecer();
    this.conTodas = true;
    this.falta = 1.2;
    ctx.progreso.marcarSilencioso(this.def.desde);
  }
}
