// Aquí está golpear con la mano lo que tengo enfrente (M27). No es de ningún piso ni de ninguna misión: es algo que se puede
// hacer siempre, con la misma tecla de interactuar, cuando no hay nada que usar (E, clic, el botón de la mano o A). Un golpe por
// pulsación: el ritmo lo pone quien juega. Con el oído pegado (escuchar) también se le golpea a una puerta cerrada, que sin eso
// se abre.
//
// Cada cosa contesta con lo suyo (Superficie.ts), y ELLA lo oye: es un ruido del jugador, donde está el jugador. No distrae de
// nada. Quien la quiera lejos tiene el teléfono, la radio o el televisor; esto la trae. En una persecución solo confirma dónde
// está, y mientras se mide no se puede.
//
// No se anuncia: sin letrero, la mira quieta, y en pantalla táctil el botón de la mano sale tenue. El letrero aparece solo
// donde golpear significa algo (`Recuerdos.esperaGolpe`).
import { Object3D, Vector3 } from 'three';
import type { IdSonido } from '../audio/TiposAudio';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { Interactuable } from './Interactuable';
import { superficieEnfrente, type MaterialSuperficie, type Superficie } from './Superficie';

/** Hasta dónde llega la mano (m). */
export const ALCANCE_MANO = 0.95;
/** Entre un golpe y el siguiente, por lo menos (s). */
const ENTRE_GOLPES = 0.16;
/** Si lo que se puede usar está casi en la mira, la pulsación era para eso (rad, m). */
const CASI: [number, number] = [0.45, 1.7];
/** Agachado, con los nudillos y despacio: suena y se oye menos. */
const PASITO = 0.5;

/** Ya sé lo que cuesta. */
const YA_GOLPEE = 'recuerdo:golpee';

const SONIDO: Record<MaterialSuperficie, readonly [id: IdSonido, volumen: number]> = {
  muro: ['toque_muro', 0.62],
  hueco: ['toque_hueco', 0.72],
  azulejo: ['toque_azulejo', 0.55],
  blando: ['toque_blando', 0.6],
  madera: ['toque_puerta', 0.7],
  metal: ['toque_tubo', 0.66],
};
const LETRERO: Record<MaterialSuperficie, string> = {
  muro: 'Golpear la pared',
  hueco: 'Golpear la pared',
  azulejo: 'Golpear la pared',
  blando: 'Golpear la pared',
  madera: 'Tocar la puerta',
  metal: 'Golpear el tubo',
};

/** Un golpe mío, para quien quiera contestarlo. */
export interface Golpe {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly material: MaterialSuperficie;
  /** Segundos de juego en que cayó. */
  readonly cuando: number;
}

export class Golpear implements Interactuable {
  readonly id = 'golpear';
  readonly objeto = new Object3D();
  readonly activo = true;
  readonly discreto = true;
  /** Lo que tengo enfrente ahora. */
  private enfrente: Superficie | null = null;
  private anuncia = false;
  private ultimo = -1;
  private readonly mira = new Vector3();
  private readonly hacia = new Vector3();

  /** ¿Puedo golpear lo que tengo enfrente? `usables`: lo que se podría usar (si está casi en la mira, no golpeo). */
  disponible(ctx: ContextoJuego, usables: readonly Interactuable[]): boolean {
    this.enfrente = null;
    if (ctx.grabadora.midiendo) return false;
    const s = superficieEnfrente(ctx, ALCANCE_MANO);
    if (!s || this.casiUso(ctx, usables)) return false;
    this.enfrente = s;
    this.anuncia = ctx.jugador.escuchando ? s.material === 'madera' : (ctx.nivel.recuerdos?.esperaGolpe(s.punto, ctx) ?? false);
    return true;
  }

  private casiUso(ctx: ContextoJuego, usables: readonly Interactuable[]): boolean {
    const { hacia: p, mira } = this;
    const { camara } = ctx;
    camara.getWorldDirection(mira);
    for (const u of usables) {
      // Una puerta ocupa todo su vano: lo que cuenta es si la tengo enfocada, no si está cerca.
      if (u.celdaPropia) continue;
      if (u.puntoInteraccion) u.puntoInteraccion(p);
      else u.objeto.getWorldPosition(p);
      p.sub(camara.position);
      if (p.length() < CASI[1] && p.angleTo(mira) < CASI[0]) return true;
    }
    return false;
  }

  /** Se puede, pero no lo digo. */
  get callado(): boolean {
    return !this.anuncia;
  }

  texto(): string {
    return LETRERO[this.enfrente?.material ?? 'muro'];
  }

  interactuar(ctx: ContextoJuego): void {
    const s = this.enfrente;
    const { ahora } = ctx.programador;
    if (!s || (ahora >= this.ultimo && ahora - this.ultimo < ENTRE_GOLPES)) return;
    this.ultimo = ahora;
    const { x, y, z } = s.punto;
    const { agachado } = ctx.jugador;
    const [id, volumen] = SONIDO[s.material];
    ctx.audio.reproducir(id, { posicion: { x, y, z }, volumen: volumen * (agachado ? PASITO : 1), tono: 1, variacion: 0.035, reverb: 0.35, distanciaReferencia: 1.2 });
    ctx.jugador.efectos.trauma = Math.max(ctx.jugador.efectos.trauma, 0.05);
    // Sale de donde estoy, no del otro lado del muro.
    const j = ctx.jugador.posicion;
    const intensidad = CONFIG.ruido.golpe[s.material] * (agachado ? PASITO : 1);
    ctx.bus.emit('ruido', { x: j.x, z: j.z, intensidad, origen: 'jugador', causa: 'golpe', pared: s.material !== 'madera' });
    ctx.nivel.recuerdos?.alGolpear({ x, y, z, material: s.material, cuando: ahora }, ctx);
    this.aprender(ctx);
  }

  /** La primera vez en la partida, y solo si ella ya anda por ahí: lo que cuesta. */
  private aprender(ctx: ContextoJuego): void {
    const { progreso } = ctx;
    const j = ctx.jugador.posicion;
    if (!progreso.criaturaDespierta || ctx.nivel.acolchadoEn(j.x, j.z) || progreso.pasoAlgunaVez(YA_GOLPEE)) return;
    progreso.marcarSilencioso(YA_GOLPEE);
    ctx.programador.despues(1.1, () => ctx.bus.emit('subtitulo', { texto: 'Si yo lo oí, ella también.', duracion: 3 }));
  }
}
