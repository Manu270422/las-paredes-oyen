// Aquí está el FINAL del Piso 1 (C4, tanda 4): de la puerta abierta al "Sobreviviste". Decisiones del creador:
// ella tumba el edificio y parece morir adentro; camino por la calle, un golpe en el vidrio me hace voltear y en el
// farol solo puedo mirar mientras cae y el polvo me alcanza; silencio con lluvia y "Sobreviviste". Ya no es un final
// cerrado (el creador, 2026-12-11): después vienen los créditos y la escena tras los créditos (trasLosCreditos.ts).
// 1. La CALLE: ya en el andén, golpean el vidrio de la puerta desde adentro. Después algo sube golpeando por dentro
//    del edificio: un vidrio revienta en cada piso, cada vez más arriba.
// 2. EL FAROL (o tras AFUERA_BASTA segundos en el andén): quedo mirando (solo mirar) y la vista gira despacio hacia
//    el edificio. Si los golpes no habían terminado, los que faltan llegan seguidos.
// 3. EL DERRUMBE: el edificio cruje, su grito adentro, y se viene abajo (Derrumbe). La cámara tiembla en cada golpe
//    (menos con "Reducir destellos y sacudidas") y el teléfono o el mando vibran (si la vibración está activa); su
//    segundo grito, más bajo y más hondo, se apaga entre el concreto. El polvo rueda por la calle y me traga.
//    El farol acusa cada golpe y se apaga con el último: queda la silueta contra el cielo (M30).
// 4. EL SILENCIO: el polvo me tapa los oídos y después, despacio, vuelve la lluvia. Fundido a negro y "Sobreviviste".
// 5. TRAS LOS CRÉDITOS (sobre el negro): tres días después, la radio... y ella en tu pared. Luego, la pantalla final.
// Con "Sin sustos fuertes", su grito suena mucho más bajo y el retumbo algo menos.
import type { AccionesGuion } from '../../narrativa/AccionesGuion';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { momentoDeCaida } from '../../mundo/Derrumbe';
import { normalizarAngulo } from '../../utilidades/Matematicas';
import { momentosTrasLosCreditos, TIEMPOS_TRAS_CREDITOS } from './trasLosCreditos';

/** Lo que se lee en el final. BORRADOR (2026-12-08): lo revisa el creador. */
export const TEXTOS_FINAL = {
  golpeVidrio: '[Golpean el vidrio de la puerta. Desde adentro]',
  sube: '[Algo sube por dentro del edificio, golpeando. Revientan los vidrios]',
  ventana: 'un vidrio revienta, cada vez más arriba',
  cruje: '[El edificio cruje entero]',
  grito: '[Su grito, adentro, entre el concreto]',
  cae: '[El edificio se viene abajo]',
  polvo: '[El polvo te alcanza. Después, solo la lluvia]',
} as const;

/** Con el polvo encima casi no se oye la calle; la lluvia vuelve por pasos: [segundos desde el polvo, cuánto se oye]. */
const OIDOS: ReadonlyArray<readonly [number, number]> = [[0, 0.08], [2.4, 0.3], [3.8, 0.65], [5.2, 1]];
/** El farol, con cada piso que toca el suelo: baja, sube y vuelve (s, brillo). */
const FAROL_TITILA: ReadonlyArray<readonly [number, number]> = [[0, 0.15], [0.07, 0.8], [0.13, 0.3], [0.24, 1]];

export const SOBREVIVISTE = 'Sobreviviste';

/** Los momentos de la calle (s en el andén): el golpe en el vidrio y las ventanas que revientan (piso, módulo). */
const CALLE: ReadonlyArray<{ t: number; ventana: readonly [number, number] | null }> = [
  { t: 1.0, ventana: null },
  { t: 4.2, ventana: [1, 0] },
  { t: 6.0, ventana: [2, 1] },
  { t: 7.6, ventana: [3, 0] },
  { t: 9.0, ventana: [4, -1] },
];
/** En el farol, los golpes que falten llegan cada tanto (s). */
const SEGUIDOS = 0.8;
/** Del último golpe (o de llegar) al crujido (s). */
const ANTES_DEL_CRUJIDO = 1.2;
/** La vista gira hacia el edificio durante estos segundos, con esta rapidez (1/s) y a esta inclinación (rad). */
const GUIA = { segundos: 2.6, rapidez: 2.2, inclinacion: 0.42 } as const;
/**
 * Desde el crujido (s): su grito, el derrumbe, su segundo grito, el polvo, el fundido, la tarjeta y el final (la
 * pantalla final, cuando termina la escena tras los créditos).
 */
export const TIEMPOS_FINAL = {
  grito: 0.5,
  derrumbe: 1.4,
  segundoGrito: 4.0,
  polvo: 7.2,
  fundido: 15,
  tarjeta: 18.6,
  fin: TIEMPOS_TRAS_CREDITOS.fin,
} as const;

type Fase = 'esperando' | 'calle' | 'mirando' | 'cayendo' | 'hecho';

export class FinalCalle {
  private fase: Fase = 'esperando';
  /** Segundos en el andén (fase calle) o desde que llegué (mirando) o desde el crujido (cayendo). */
  private t = 0;
  /** Los golpes de la calle que ya sonaron. */
  private hechos = 0;
  /** Segundos desde que llegué en que caerá cada golpe que faltaba (fase mirando). */
  private pendientes: number[] = [];
  /** Cuándo cae (s desde que llegué) el último golpe que faltaba. */
  private ultimo = 0;
  private guia = 0;
  private dichoSube = false;
  private momentos: Array<[number, () => void]> = [];
  private siguienteMomento = 0;

  constructor(private readonly acciones: AccionesGuion) {}

  get enCurso(): boolean {
    return this.fase !== 'esperando';
  }

  /** ¿Ya llegué (quedé mirando)? */
  get llegue(): boolean {
    return this.fase === 'mirando' || this.fase === 'cayendo' || this.fase === 'hecho';
  }

  /** La puerta se abrió del todo y salgo: empieza la calle. */
  empezar(): void {
    if (this.fase === 'esperando') this.fase = 'calle';
  }

  reiniciar(): void {
    this.fase = 'esperando';
    this.t = 0;
    this.hechos = 0;
    this.pendientes = [];
    this.ultimo = 0;
    this.guia = 0;
    this.dichoSube = false;
    this.momentos = [];
    this.siguienteMomento = 0;
  }

  /**
   * Cada fotograma. `enElAnden`: ya estoy afuera del todo. `llegue`: estoy en el farol (o pasó el rato). Devuelve true
   * el fotograma en que llego (para marcar la bandera del final).
   */
  actualizar(dt: number, ctx: ContextoJuego, enElAnden: boolean, llegue: boolean): boolean {
    switch (this.fase) {
      case 'calle':
        if (enElAnden) this.t += dt;
        while (this.hechos < CALLE.length && this.t >= CALLE[this.hechos].t) this.golpeDeLaCalle(this.hechos++, ctx);
        if (llegue) {
          this.llegar();
          return true;
        }
        return false;
      case 'mirando':
        this.t += dt;
        this.guiarVista(dt, ctx);
        while (this.pendientes.length > 0 && this.t >= this.pendientes[0]) {
          this.pendientes.shift();
          this.golpeDeLaCalle(this.hechos++, ctx);
        }
        if (this.pendientes.length === 0 && this.t >= this.ultimo + ANTES_DEL_CRUJIDO) this.crujir(ctx);
        return false;
      case 'cayendo':
        this.t += dt;
        this.guiarVista(dt, ctx);
        while (this.siguienteMomento < this.momentos.length && this.t >= this.momentos[this.siguienteMomento][0]) {
          this.momentos[this.siguienteMomento++][1]();
        }
        // Mientras se hunde, la tierra tiembla debajo (un temblor de fondo; los golpes suman encima).
        if (this.t > TIEMPOS_FINAL.derrumbe && this.t < TIEMPOS_FINAL.derrumbe + 5) {
          ctx.jugador.efectos.trauma = Math.max(ctx.jugador.efectos.trauma, 0.32);
        }
        return false;
      default:
        return false;
    }
  }

  private llegar(): void {
    this.fase = 'mirando';
    this.t = 0;
    this.guia = GUIA.segundos;
    this.acciones.fijarSoloMirar(true);
    // Los golpes que faltaban, seguidos.
    this.pendientes = [];
    for (let i = this.hechos; i < CALLE.length; i++) this.pendientes.push(0.3 + (i - this.hechos) * SEGUIDOS);
    this.ultimo = this.pendientes.length > 0 ? this.pendientes[this.pendientes.length - 1] : 0.3;
  }

  /** La vista gira despacio hacia el edificio (unos segundos; después, libre). */
  private guiarVista(dt: number, ctx: ContextoJuego): void {
    if (this.guia <= 0) return;
    this.guia -= dt;
    const derrumbe = ctx.nivel.exterior?.derrumbe;
    if (!derrumbe) return;
    const c = derrumbe.centro();
    const j = ctx.jugador;
    const yaw = Math.atan2(-(c.x - j.posicion.x), -(c.z - j.posicion.z));
    const k = 1 - Math.exp(-GUIA.rapidez * dt);
    j.yaw += normalizarAngulo(yaw - j.yaw) * k;
    j.pitch += (GUIA.inclinacion - j.pitch) * k;
  }

  /** Un golpe de la calle: el del vidrio de la puerta (null) o una ventana que revienta (piso, módulo). */
  private golpeDeLaCalle(i: number, ctx: ContextoJuego): void {
    const golpe = CALLE[i];
    if (!golpe) return;
    if (!golpe.ventana) {
      this.golpeEnElVidrio(ctx);
      return;
    }
    const derrumbe = ctx.nivel.exterior?.derrumbe;
    if (!derrumbe) return;
    const [k, d] = golpe.ventana;
    const p = derrumbe.ventana(k, d);
    // El golpe, adentro (apagado por el muro); un instante después, el vidrio revienta hacia la calle.
    ctx.audio.reproducir('golpe', { bus: 'entidad', posicion: { x: p.x, y: p.y, z: p.z - 1 }, dentroPared: true, volumen: 1, tono: 0.7, distanciaReferencia: 4 });
    ctx.programador.despues(0.14, () => {
      derrumbe.reventarVentana(k, d);
      ctx.audio.reproducir('vidrios', { posicion: { x: p.x, y: p.y, z: p.z + 0.3 }, volumen: 1, distanciaReferencia: 5, reverb: 0.3 });
      ctx.jugador.efectos.agregarTrauma(0.05);
    });
    // La primera la cuento entera; las demás, con su flecha. Una línea por sonido: escrito dos veces tapaba la escena.
    if (this.dichoSube) ctx.bus.emit('sonido-relevante', { descripcion: TEXTOS_FINAL.ventana, x: p.x, z: p.z });
    else ctx.bus.emit('subtitulo', { texto: TEXTOS_FINAL.sube, duracion: 4, tipo: 'efecto' });
    this.dichoSube = true;
  }

  /** Golpean el vidrio de la puerta, desde adentro: tres golpes. */
  private golpeEnElVidrio(ctx: ContextoJuego): void {
    const puerta = ctx.nivel.salidas[0]?.objeto.position;
    if (!puerta) return;
    const p = { x: puerta.x, y: 1.3, z: puerta.z - 0.4 };
    for (const [t, tono] of [[0, 1], [0.42, 0.95], [0.78, 1.05]] as const) {
      ctx.programador.despues(t, () => ctx.audio.reproducir('vidrio_golpe', { posicion: p, volumen: 1, tono, distanciaReferencia: 3 }));
    }
    ctx.bus.emit('subtitulo', { texto: TEXTOS_FINAL.golpeVidrio, duracion: 3, tipo: 'efecto' });
  }

  /** El crujido: desde aquí, el derrumbe en sus tiempos (TIEMPOS_FINAL). */
  private crujir(ctx: ContextoJuego): void {
    this.fase = 'cayendo';
    this.t = 0;
    const derrumbe = ctx.nivel.exterior?.derrumbe;
    if (!derrumbe) return;
    const c = derrumbe.centro();
    const suave = ctx.ajustes.valores.sinSustosFuertes;
    const adentro = { x: c.x, y: 3, z: c.z - 5 };
    const T = TIEMPOS_FINAL;
    ctx.audio.reproducir('crujido_concreto', { posicion: { x: c.x, y: c.y, z: c.z }, volumen: 1, distanciaReferencia: 10 });
    ctx.jugador.efectos.agregarTrauma(0.15);
    ctx.bus.emit('subtitulo', { texto: TEXTOS_FINAL.cruje, duracion: 2.5, tipo: 'efecto' });
    const momentos: Array<[number, () => void]> = [
      [
        T.grito,
        () => {
          ctx.audio.reproducir('chillido', { bus: 'entidad', posicion: adentro, dentroPared: true, volumen: suave ? 0.3 : 0.85, tono: 0.78, reverb: 0.5 });
          ctx.bus.emit('subtitulo', { texto: TEXTOS_FINAL.grito, duracion: 3, tipo: 'efecto' });
        },
      ],
      [
        T.derrumbe,
        () => {
          ctx.nivel.ocultarAdentro();
          derrumbe.iniciar();
          ctx.entrada.vibrar(0.7, 700);
          ctx.audio.reproducir('derrumbe', { posicion: { x: c.x, y: 4, z: c.z }, volumen: suave ? 0.8 : 1, distanciaReferencia: 16, reverb: 0.4 });
          ctx.bus.emit('subtitulo', { texto: TEXTOS_FINAL.cae, duracion: 4, tipo: 'efecto' });
        },
      ],
      [T.segundoGrito, () => ctx.audio.reproducir('chillido', { bus: 'entidad', posicion: adentro, dentroPared: true, volumen: suave ? 0.12 : 0.4, tono: 0.6, reverb: 0.7 })],
      [T.polvo, () => ctx.bus.emit('subtitulo', { texto: TEXTOS_FINAL.polvo, duracion: 5, tipo: 'efecto' })],
      ...OIDOS.map(([dt, cuanto]): [number, () => void] => [T.polvo + dt, () => ctx.audio.fijarSilencioAmbiente(cuanto)]),
      // Lo que sigue pasa sobre el negro: que se pueda leer.
      [T.fundido, () => this.acciones.fundido(true, 3, true)],
      // Sobre el negro (la tarjeta de capítulo vive dentro del fundido). Después, los créditos y lo que sigue.
      [T.tarjeta, () => ctx.bus.emit('tarjeta', { titulo: SOBREVIVISTE, subtitulo: '', estilo: 'capitulo' })],
      ...momentosTrasLosCreditos(ctx),
      [
        T.fin,
        () => {
          this.fase = 'hecho';
          this.acciones.fijarSoloMirar(false);
          this.acciones.terminarPartida();
        },
      ],
    ];
    // Cada piso que toca el suelo: un golpe en el cuerpo; y los escombros que ruedan, a lo largo de la fachada.
    const farol = ctx.nivel.lamparas.find((l) => l.pie);
    for (let k = 0; k <= derrumbe.pisosConRemate; k++) {
      momentos.push([
        T.derrumbe + momentoDeCaida(k),
        () => {
          ctx.jugador.efectos.agregarTrauma(k === 0 ? 0.3 : 0.2);
          ctx.entrada.vibrar(k === 0 ? 0.8 : 0.55, 220);
          // El farol cuelga de la misma línea. Sin titilar, si se pidieron menos destellos.
          if (k === derrumbe.pisosConRemate) farol?.fijarEstado('apagada');
          else if (farol && !ctx.ajustes.valores.reducirDestellos) for (const [dt, brillo] of FAROL_TITILA) ctx.programador.despues(dt, () => (farol.mando = brillo === 1 ? null : brillo));
        },
      ]);
    }
    for (const [dt, dx] of [[2.4, -8], [3.6, 6], [5.0, -2]] as const) {
      momentos.push([T.derrumbe + dt, () => ctx.audio.reproducir('escombros', { posicion: { x: c.x + dx, y: 0.5, z: c.z + 2.5 }, volumen: 0.9, distanciaReferencia: 6 })]);
    }
    this.momentos = momentos.sort((a, b) => a[0] - b[0]);
    this.siguienteMomento = 0;
  }
}
