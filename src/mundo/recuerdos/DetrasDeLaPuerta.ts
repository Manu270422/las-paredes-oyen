// Aquí está lo que pasa detrás de una puerta cerrada (M25). El jugador se encierra, y al rato tocan. Una voz pide que no mire.
// Quien mira, casi siempre, no ve nada: el pasillo vacío y la luz que haya. Muy de vez en cuando, algo: el vidrio que estaba
// tapado y se destapa, una sombra que cruza pegada a la lente, tres golpes sin nadie que los dé, el pasillo encendido como
// cuando había luz, o lo que alguien dejó en el piso frente a la puerta (y que al abrir no está).
//
// Nada de esto es ELLA, ni sirve para engañar a quien la busca: solo ocurre con ella dentro de las paredes. Si está en el
// pasillo, por la mirilla se la ve a ella, donde de verdad está, y esto se calla.
import { Group, Vector3, type Object3D } from 'three';
import type { FuenteSonido } from '../../audio/FuenteSonido';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { aleatorioDecorado, azarDecorado } from '../../utilidades/Aleatorio';
import { suavizar } from '../../utilidades/Matematicas';
import type { DefRecuerdos } from '../datos/TiposMapa';
import { construirDecoracion } from '../DecoracionCasa';
import type { Lampara } from '../Lampara';
import type { Mirilla } from '../Mirilla';
import type { Calma, PiezasRecuerdos, Recuerdo } from './Recuerdos';

const VISITA = 'recuerdo:visita';
/** Encerrado y en calma este rato (s), tocan. Ni pegado a la puerta ni donde no se oiga (m). */
const ESPERA: [number, number] = [14, 30];
const CERCA: [number, number] = [1.3, 7.5];
/** Entre un golpe y otro; de los golpes a la voz; lo que dura la invitación a mirar (s). */
const ENTRE_GOLPES = 0.41;
const CALLA = 2.9;
const INVITA = 45;
/** Si miré, cuánto tarda en decírmelo (s). */
const REPROCHE: [number, number] = [3.4, 5.6];
/** Mirando sin que nadie haya tocado: cada cuántas veces se ve algo. La primera, nunca. */
const PROBABLE = 0.36;

/** Lo que se puede ver, además de nada. Cada cosa ocurre una vez por partida. */
export type Vision = 'nada' | 'tapada' | 'sombra' | 'golpes' | 'prendida' | 'frente';
/** Cuánto hay que quedarse mirando para que empiece (s): quien se asoma un instante no ve nada. */
const EMPIEZA: Record<'tapada' | 'sombra' | 'golpes' | 'prendida', [number, number]> = { tapada: [2, 3.6], sombra: [1.6, 3.6], golpes: [2.6, 4.4], prendida: [2.2, 4.2] };
const DESTAPAR = 1.3;
const CRUZAR = 1.05;
/** El tubo arranca a tirones, se queda, y se va de golpe: hasta qué momento (s) y cuánto alumbra en cada tramo. */
const PRENDIDA: readonly (readonly [number, number])[] = [[0.06, 0.8], [0.19, 0], [0.25, 0.9], [0.42, 0.05], [2.9, 1]];

interface Mirada {
  readonly mirilla: Mirilla;
  que: Vision;
  t: number;
  readonly empieza: number;
  readonly sentido: 1 | -1;
  hecha: boolean;
}

export class DetrasDeLaPuerta implements Recuerdo {
  readonly id = 'mirilla';
  readonly objetos: readonly Object3D[];
  /** Lo que hay frente a la puerta la vez que tocaron. */
  private readonly cosa = new Group();
  private readonly mirillas: readonly Mirilla[];
  private readonly luces: readonly Lampara[];
  /** Lo que se puede ver en este piso cuando nadie ha tocado. */
  private readonly mazo: readonly Vision[];
  private readonly punto = new Vector3();
  /** Lo último que programé (los golpes): si algo va primero, se cortan. */
  private golpes: FuenteSonido[] = [];
  private falta = 0;
  /** La puerta en la que están tocando y lo que falta para la voz (s); null: nadie toca. */
  private tocan: { readonly mirilla: Mirilla; calla: number } | null = null;
  private hablando = false;
  private invita: { readonly mirilla: Mirilla; queda: number } | null = null;
  private reproche: { readonly mirilla: Mirilla; falta: number } | null = null;
  private mirada: Mirada | null = null;
  private miradas = 0;
  /** ¿Tocaba que ocurriera algo cuando pegué el ojo? */
  private listo = false;
  private forzada: Vision | null = null;
  private apurado = false;

  constructor(
    private readonly def: NonNullable<DefRecuerdos['mirilla']>,
    { mirillas, lamparas, materiales }: PiezasRecuerdos,
  ) {
    this.mirillas = mirillas;
    this.luces = lamparas.filter((l) => def.luces?.includes(l.id));
    this.mazo = ['tapada', 'sombra', 'golpes', ...(this.luces.length > 0 ? (['prendida'] as const) : [])];
    const malla = construirDecoracion([{ tipo: def.frente.tipo, cara: 'piso', x: 0, y: 0, altura: 0.003 }], materiales);
    if (malla) this.cosa.add(malla);
    this.cosa.visible = false;
    this.objetos = [this.cosa];
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    const mirilla = this.mirillas.find((m) => m.mirando > 0);
    if (mirilla) this.mirar(dt, ctx, calma, mirilla);
    else {
      this.dejar();
      // Lo último que valía antes de acercarme a la lente (con el ojo en ella ya no estoy «despejado»).
      if (!ctx.jugador.refugio) this.listo = calma.turno;
    }
    this.visitar(dt, ctx, calma);
  }

  // --- La visita ---
  private visitar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    if (this.tocan) return this.esperarVoz(dt, ctx, calma);
    if (this.invita && (this.invita.queda -= dt) <= 0) this.invitar(null);
    if (this.reproche) return this.reprochar(dt, ctx, calma);
    const p = ctx.progreso;
    if (!this.apurado && (p.tiene(VISITA) || !p.tiene(this.def.visita.desde))) return;
    const mirilla = calma.hay ? this.puertaCercana(ctx) : null;
    if (!mirilla) return;
    this.falta -= dt;
    if (this.falta > 0 || !calma.turno) return;
    this.apurado = false;
    p.marcarSilencioso(VISITA);
    calma.gastar();
    this.tocar(ctx, mirilla, 0.9);
    ctx.jugador.sumarEstres(0.14);
    if (this.def.visita.voz) this.tocan = { mirilla, calla: CALLA };
    else this.invitar(mirilla);
  }

  /** La puerta cerrada del cuarto donde estoy. */
  private puertaCercana(ctx: ContextoJuego): Mirilla | null {
    const j = ctx.jugador.posicion;
    const cuarto = ctx.nivel.habitacionEn(j.x, j.z);
    if (!cuarto) return null;
    for (const m of this.mirillas) {
      if (!m.puerta.hermetica) continue;
      const p = m.frente(-2, 0, this.punto);
      if (ctx.nivel.habitacionEn(p.x, p.z) !== cuarto) continue;
      m.frente(0, 0, p);
      const d = Math.hypot(p.x - j.x, p.z - j.z);
      if (d >= CERCA[0] && d <= CERCA[1]) return m;
    }
    return null;
  }

  private tocar(ctx: ContextoJuego, mirilla: Mirilla, volumen: number): void {
    const { x, y, z } = mirilla.frente(-0.3, this.def.visita.altura, this.punto);
    for (let i = 0; i < 3; i++) {
      const golpe = ctx.audio.reproducir('toque_puerta', { posicion: { x, y, z }, volumen: volumen - i * 0.05, retraso: i * ENTRE_GOLPES, variacion: 0.02, reverb: 0.4, distanciaReferencia: 1.6, decorativo: true });
      if (golpe) this.golpes.push(golpe);
    }
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.visita.golpes, x, z });
  }

  private esperarVoz(dt: number, ctx: ContextoJuego, calma: Calma): void {
    const { tocan } = this;
    if (!tocan) return;
    // Abrió antes de tiempo, o empezó algo que va primero: no hay nadie, y nadie dice nada.
    if (!calma.quieto || !tocan.mirilla.puerta.hermetica) return this.callar(ctx);
    if (this.hablando) return;
    tocan.calla -= dt;
    if (tocan.calla > 0) return;
    this.hablando = true;
    this.decir(ctx, this.def.visita.voz!, tocan.mirilla.frente(0.35, 1.45, this.punto), 5, () => {
      if (this.tocan !== tocan) return;
      this.tocan = null;
      this.hablando = false;
      this.invitar(tocan.mirilla);
    });
    ctx.jugador.sumarEstres(0.1);
  }

  private decir(ctx: ContextoJuego, texto: string, p: Vector3, duracion: number, alTerminar?: () => void): void {
    ctx.bus.emit('subtitulo', { texto, duracion, tipo: 'voz', posicion: { x: p.x, y: p.y, z: p.z }, alTerminar });
  }

  private invitar(mirilla: Mirilla | null): void {
    if (this.invita) this.invita.mirilla.invita = false;
    this.invita = mirilla ? { mirilla, queda: INVITA } : null;
    if (mirilla) mirilla.invita = true;
  }

  /** Lo que dice al rato, si miré. No sale de la puerta: sale del muro que tengo más cerca. */
  private reprochar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    const r = this.reproche;
    if (!r) return;
    // Afuera, o con otra cosa encima, ya no era el momento.
    if (!r.mirilla.puerta.hermetica || (!calma.quieto && r.falta < 1)) {
      this.reproche = null;
      return;
    }
    if (!calma.despejado) return;
    r.falta -= dt;
    if (r.falta > 0) return;
    this.reproche = null;
    const { rejilla } = ctx.nivel;
    const j = ctx.jugador.posicion;
    const muro = rejilla.muroMasCercano(j.x, j.z);
    if (!muro) return;
    this.decir(ctx, this.def.visita.despues!, this.punto.set(rejilla.centro(muro.gx), 1.5, rejilla.centro(muro.gy)), 3.2);
    ctx.jugador.sumarEstres(0.3);
    calma.gastar();
  }

  /** Se corta todo lo que faltaba por oírse. */
  private callar(ctx: ContextoJuego | null): void {
    for (const g of this.golpes) g.detener(0.05);
    this.golpes = [];
    if (this.hablando && this.def.visita.voz) ctx?.bus.emit('voz-cortada', { texto: this.def.visita.voz });
    this.hablando = false;
    this.tocan = null;
  }

  // --- Lo que se ve ---
  private decidir(ctx: ContextoJuego, calma: Calma, mirilla: Mirilla): Vision {
    if (!calma.quieto) return 'nada';
    const forzada = this.forzada;
    this.forzada = null;
    if (forzada) return forzada;
    // Tocaron en esta puerta (o están tocando) y miré igual.
    if (this.invita?.mirilla === mirilla || this.tocan?.mirilla === mirilla) return 'frente';
    if (this.miradas++ === 0 || !this.listo || azarDecorado() > PROBABLE) return 'nada';
    const quedan = this.mazo.filter((v) => !ctx.progreso.tiene(`recuerdo:mirilla_${v}`));
    return quedan[Math.floor(azarDecorado() * quedan.length)] ?? 'nada';
  }

  private mirar(dt: number, ctx: ContextoJuego, calma: Calma, mirilla: Mirilla): void {
    const { mancha } = ctx.renderizador.efectos.lente;
    if (this.mirada?.mirilla !== mirilla) {
      const que = this.decidir(ctx, calma, mirilla);
      const [a, b] = que === 'nada' || que === 'frente' ? [0, 0] : EMPIEZA[que];
      this.mirada = { mirilla, que, t: 0, empieza: aleatorioDecorado(a, b), sentido: azarDecorado() < 0.5 ? 1 : -1, hecha: false };
      if (que === 'frente') this.ponerEnFrente(mirilla);
      if (que === 'tapada') Object.assign(mancha, { x: 0, y: 0, radio: 3, fuerza: 1 });
    }
    const m = this.mirada!;
    m.t += dt;
    if (m.que === 'nada' || m.que === 'frente') return;
    if (!calma.quieto) {
      // Ella (o la historia) va primero: el vidrio queda limpio.
      m.que = 'nada';
      mancha.fuerza = 0;
      this.prender(null);
      this.callar(ctx);
      return;
    }
    const t = m.t - m.empieza;
    if (t < 0) return;
    if (!m.hecha) {
      m.hecha = true;
      ctx.progreso.marcarSilencioso(`recuerdo:mirilla_${m.que}`);
      calma.gastar();
      ctx.jugador.sumarEstres(m.que === 'golpes' ? 0.3 : 0.16);
      if (m.que === 'golpes') this.tocar(ctx, mirilla, 0.6);
      if (m.que === 'prendida') this.sonar(ctx, 'chispa', mirilla.frente(0.7, 2.5, this.punto), 0.16, 1.5);
      if (m.que === 'tapada') {
        this.sonar(ctx, 'tela', mirilla.frente(0.1, 1.4, this.punto), 0.22, 0.55);
      }
    }
    if (m.que === 'tapada') {
      // Se aparta despacio, hacia un lado, y no hay nadie.
      const k = suavizar(Math.min(1, t / DESTAPAR));
      Object.assign(mancha, { x: m.sentido * k * 4.4, y: k * 0.5, radio: 3, fuerza: 1 });
    } else if (m.que === 'sombra') {
      const k = t / CRUZAR;
      Object.assign(mancha, { x: m.sentido * (k * 4.8 - 2.4), y: 0.12, radio: 1.35, fuerza: k < 1 ? 0.94 : 0 });
    } else if (m.que === 'prendida') this.prender(PRENDIDA.find(([hasta]) => t < hasta)?.[1] ?? null);
  }

  private prender(cuanto: number | null): void {
    for (const l of this.luces) l.recuerdo = cuanto;
  }

  private sonar(ctx: ContextoJuego, id: 'tela' | 'chispa', { x, y, z }: Vector3, volumen: number, tono: number): void {
    ctx.audio.reproducir(id, { posicion: { x, y, z }, volumen, tono, variacion: 0.03, decorativo: true });
  }

  private ponerEnFrente(mirilla: Mirilla): void {
    const { frente } = this.def;
    const cerca = mirilla.frente(0, 0, this.punto);
    const [cx, cz] = [cerca.x, cerca.z];
    const p = mirilla.frente(frente.lejos, 0, this.punto);
    this.cosa.position.copy(p);
    // Mira hacia la puerta.
    this.cosa.rotation.y = Math.atan2(p.x - cx, p.z - cz) + (frente.giro ?? 0);
    this.cosa.updateMatrixWorld(true);
    this.cosa.visible = true;
  }

  /** Aparté el ojo. */
  private dejar(): void {
    const m = this.mirada;
    if (!m) return;
    this.mirada = null;
    this.cosa.visible = false;
    this.prender(null);
    if (m.que !== 'frente' || m.t < 0.9 || !this.invita) return;
    this.invitar(null);
    if (this.def.visita.despues) this.reproche = { mirilla: m.mirilla, falta: aleatorioDecorado(REPROCHE[0], REPROCHE[1]) };
  }

  restablecer(): void {
    this.callar(null);
    this.invitar(null);
    this.prender(null);
    this.reproche = this.mirada = this.forzada = null;
    this.cosa.visible = this.apurado = this.listo = false;
    this.miradas = 0;
    this.falta = aleatorioDecorado(ESPERA[0], ESPERA[1]);
  }

  /** `cual`: que toquen ya («visita», por defecto) o lo que se verá la próxima vez que mire. */
  apurar(_ctx: ContextoJuego, cual?: string): void {
    if (cual && cual !== 'visita') {
      this.forzada = cual as Vision;
      return;
    }
    this.apurado = true;
    this.falta = 0;
  }
}
