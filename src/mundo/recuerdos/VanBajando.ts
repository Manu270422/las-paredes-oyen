// Aquí bajan (M27). Cuando ya les contesté a todos y empiezo a abrir la salida, por la escalera tapada se los oye bajar: con cada
// cosa que abro, uno, un piso más abajo, cada quien a su manera. No es un ruido del mundo (a ella ni la trae ni la distrae), no
// avisa de nada y no cambia el final: es lo que quedó de haberles contestado.
// Se calla si ella está encima: lo que hay que oír entonces es a ella.
import type { Object3D } from 'three';
import type { FuenteSonido } from '../../audio/FuenteSonido';
import { CONFIG } from '../../config/ConfiguracionJuego';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { DefBajan, DefVozTubo } from '../datos/TiposMapa';
import { cortar, loQueDura, sonarManera } from './Manera';
import type { Recuerdo } from './Recuerdos';

/** De lo que abrí a oírlos (s): primero suena la cerradura, entera. */
const DESPUES = 2.1;
/** Con ella con cuerpo a menos de esto (m), o cazando, esperan; y si espera demasiado (s), ese no se oye. */
const ENCIMA = 9;
const CADUCA = 14;

export class VanBajando implements Recuerdo {
  readonly id = 'bajan';
  readonly objetos: readonly Object3D[] = [];
  private fuentes: FuenteSonido[] = [];
  /** Quiénes ya bajaron (o les tocó y ella no los dejó), y los que ya deberían sonar (con lo que llevan esperando, s). */
  private readonly bajaron = new Set<string>();
  private turno: { voz: DefVozTubo; falta: number; lleva: number; ultima: boolean }[] = [];
  private hechos = 0;
  private piensa: number | null = null;

  constructor(
    private readonly def: DefBajan,
    private readonly voces: readonly DefVozTubo[],
    /** Donde está el tubo (celdas): quien golpea en este piso no baja, ya está abajo. */
    private readonly aqui: { readonly x: number; readonly y: number },
  ) {}

  get sonando(): boolean {
    return false;
  }

  private abiertas(ctx: ContextoJuego): number {
    return this.def.pasos.filter((b) => ctx.progreso.tiene(b)).length;
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    if (this.piensa !== null && (this.piensa -= dt) <= 0) {
      this.piensa = null;
      ctx.bus.emit('subtitulo', { texto: this.def.dice, duracion: 3.4 });
    }
    const n = this.abiertas(ctx);
    if (n > this.hechos) {
      this.hechos = n;
      if (ctx.progreso.tiene(this.def.bandera)) this.encolar(ctx, n >= this.def.pasos.length);
    }
    const uno = this.turno[0];
    if (!uno) return;
    uno.lleva += dt;
    if ((uno.falta -= dt) > 0) return;
    const e = ctx.entidad;
    if (e.estado === 'cazando' || (e.fisica && e.distanciaAlJugador(ctx) < ENCIMA)) {
      if (uno.lleva > CADUCA) this.turno.shift();
      return;
    }
    this.turno.shift();
    this.baja(ctx, uno.voz, uno.ultima);
  }

  /** Con cada cerradura, uno. Con la última, los que queden, seguidos. */
  private encolar(ctx: ContextoJuego, ultima: boolean): void {
    const faltan = this.faltan(ctx);
    const van = ultima ? faltan : faltan.slice(0, 1);
    van.forEach((voz, i) => {
      this.bajaron.add(voz.bandera);
      this.turno.push({ voz, falta: i === 0 ? DESPUES : 0.9, lleva: 0, ultima: ultima && i === van.length - 1 });
    });
  }

  /** A quienes les contesté, en cualquier piso, y todavía no bajan. Se mira cada vez: puedo contestarle a alguien a mitad de camino (CX-37). */
  private faltan(ctx: ContextoJuego): DefVozTubo[] {
    return this.voces.filter((v) => ctx.progreso.pasoAlgunaVez(v.bandera) && !this.bajaron.has(v.bandera));
  }

  private baja(ctx: ContextoJuego, voz: DefVozTubo, ultima: boolean): void {
    const C = ctx.nivel.rejilla.celda;
    const sitio = voz.pisos === 0 ? this.aqui : this.def;
    const lugar = { x: sitio.x * C, y: 1.2 + voz.pisos * CONFIG.alturaTecho * 0.6, z: sitio.y * C };
    this.fuentes.push(...sonarManera(ctx, voz.manera, lugar, 1, { reverb: 0.7, distanciaReferencia: 7 }, 4));
    ctx.bus.emit('sonido-relevante', { descripcion: voz.baja, x: lugar.x, z: lugar.z });
    if (ultima) this.piensa = loQueDura(voz.manera) + 1.2;
  }

  /**
   * Al cargar: lo que ya estaba abierto no vuelve a sonar, y ellos ya van por ahí. Cuántos: uno por cada cosa que abrí DESPUÉS de
   * oírlos a todos por el tubo (las banderas guardan el orden en que pasaron). Lo que abrí antes no hizo bajar a nadie.
   */
  restablecer(ctx: ContextoJuego): void {
    cortar(this.fuentes);
    this.turno = [];
    this.piensa = null;
    this.hechos = this.abiertas(ctx);
    this.bajaron.clear();
    const { banderas } = ctx.progreso.exportar();
    const desde = banderas.indexOf(this.def.bandera);
    if (desde < 0) return;
    const pasos = banderas.slice(desde).filter((b) => this.def.pasos.includes(b)).length;
    const yaBajaron = this.hechos >= this.def.pasos.length ? this.voces.length : pasos;
    for (const v of this.faltan(ctx).slice(0, yaBajaron)) this.bajaron.add(v.bandera);
  }

  /** Bajan todos, uno detrás de otro, sin abrir nada. */
  apurar(): void {
    this.voces.forEach((voz, i) => this.turno.push({ voz, falta: i === 0 ? 1.2 : 3.2, lleva: 0, ultima: i === this.voces.length - 1 }));
  }
}
