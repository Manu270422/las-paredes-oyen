// Aquí respondo qué hay al alcance de la mano, justo enfrente, y de qué está hecho: el muro (y si por dentro está vacío), una
// puerta cerrada, un tubo, la puerta del ascensor o un mueble de metal. Lo usa la acción de golpear (Golpear.ts); no sabe de
// ningún piso: todo sale del mapa.
import { Box3, Ray, Vector3 } from 'three';
import type { CajaColision } from '../mundo/Colisiones';
import type { TipoMueble } from '../mundo/datos/TiposMapa';
import type { ContextoJuego } from '../nucleo/ContextoJuego';

/** Lo que contesta al golpearlo. 'hueco': un muro grueso que por dentro está vacío. */
export type MaterialSuperficie = 'muro' | 'hueco' | 'azulejo' | 'blando' | 'madera' | 'metal';

export interface Superficie {
  material: MaterialSuperficie;
  /** Donde cae la mano (m). */
  readonly punto: Vector3;
  distancia: number;
}

/** Con más inclinación que esta miro el piso o el techo, no lo que tengo enfrente (rad). */
const INCLINACION = 1.08;
/** Una bajante: vertical, y con este radio por lo menos (m). Los tubitos del agua no cuentan. La mano la encuentra a esta distancia. */
const RADIO_BAJANTE = 0.035;
const CERCA_DEL_TUBO = 0.24;
/** Un muro de este grueso (en celdas) entre dos cuartos tiene algo adentro. Más delgado es ladrillo; contra el borde del edificio, también. */
const GRUESO: [number, number] = [2, 5];
const DE_METAL: ReadonlySet<TipoMueble> = new Set<TipoMueble>(['tuberia', 'nevera', 'estufa', 'tina', 'escritorioMetal', 'estanteMetal', 'camaHierro']);

const rayo = new Ray();
const plano = new Ray();
const caja = new Box3();
const toca = new Vector3();
const hallada: Superficie = { material: 'muro', punto: new Vector3(), distancia: 0 };

/** Lo que toca la mano, o null si no llega a nada (o si lo que hay enfrente no se golpea). El objeto se reutiliza. */
export function superficieEnfrente(ctx: ContextoJuego, alcance: number): Superficie | null {
  const ojo = ctx.camara.position;
  ctx.camara.getWorldDirection(rayo.direction);
  if (Math.abs(Math.asin(Math.max(-1, Math.min(1, rayo.direction.y)))) > INCLINACION) return null;
  rayo.origin.copy(ojo);
  plano.origin.set(ojo.x, 1, ojo.z);
  plano.direction.set(rayo.direction.x, 0, rayo.direction.z).normalize();
  const { nivel } = ctx;

  let mejor = alcance;
  let material: MaterialSuperficie | null = null;
  const probar = (d: number | null, m: MaterialSuperficie | null): void => {
    if (d === null || d >= mejor) return;
    mejor = d;
    material = m;
  };

  probar(...muro(ctx, alcance));
  for (const p of nivel.puertas) if (!p.abierta) probar(aCaja(p.cajaColision()), 'madera');
  probar(aCaja(nivel.ascensor?.cajaColision() ?? null), 'metal');
  // Un mueble delante tapa el muro. Aquí sí importa el alto: por encima de una mesa la mano llega.
  for (const m of nivel.muebles) {
    if (!m.objeto.visible || Math.hypot(m.objeto.position.x - ojo.x, m.objeto.position.z - ojo.z) > alcance + 1.4) continue;
    const punto = rayo.intersectBox(caja.setFromObject(m.objeto), toca);
    if (punto) probar(Math.hypot(punto.x - ojo.x, punto.z - ojo.z), DE_METAL.has(m.tipo) ? 'metal' : null);
  }
  if (material === null) return null;
  hallada.punto.set(ojo.x + plano.direction.x * mejor, 0, ojo.z + plano.direction.z * mejor);
  // La mano no sube más que la frente ni baja más que la cadera.
  hallada.punto.y = Math.max(0.45, Math.min(ojo.y + 0.15, ojo.y + rayo.direction.y * mejor - 0.12));
  hallada.distancia = mejor;
  let de = material as MaterialSuperficie;
  if (de === 'blando' && sinColchon(ctx, hallada.punto)) de = 'muro';
  hallada.material = de === 'metal' || !juntoABajante(ctx, hallada.punto) ? de : 'metal';
  return hallada;
}

/** El muro que tengo enfrente: a cuánto está y de qué es. */
function muro(ctx: ContextoJuego, alcance: number): [number | null, MaterialSuperficie | null] {
  const r = ctx.nivel.rejilla;
  const C = r.celda;
  const { x, z } = plano.origin;
  const { x: dx, z: dz } = plano.direction;
  let gx = r.aCelda(x);
  let gy = r.aCelda(z);
  const pasoX = dx > 0 ? 1 : -1;
  const pasoY = dz > 0 ? 1 : -1;
  let tx = dx === 0 ? Infinity : ((dx > 0 ? gx + 1 : gx) * C - x) / dx;
  let ty = dz === 0 ? Infinity : ((dz > 0 ? gy + 1 : gy) * C - z) / dz;
  for (;;) {
    const enX = tx < ty;
    const t = enX ? tx : ty;
    if (t > alcance) return [null, null];
    if (enX) {
      gx += pasoX;
      tx += C / Math.abs(dx);
    } else {
      gy += pasoY;
      ty += C / Math.abs(dz);
    }
    if (r.esMuro(gx, gy)) return [t, deQueEs(ctx, gx, gy, enX ? pasoX : 0, enX ? 0 : pasoY)];
  }
}

function deQueEs(ctx: ContextoJuego, gx: number, gy: number, px: number, py: number): MaterialSuperficie {
  const r = ctx.nivel.rejilla;
  // Desde el cuarto al que mira esa cara del muro (en el vano de una puerta no hay cuarto: el mío).
  const cuarto = ctx.nivel.habitacionDeCelda(gx - px, gy - py) ?? ctx.nivel.habitacionEn(plano.origin.x, plano.origin.z);
  if (r.esCabina(gx - px, gy - py)) return 'metal';
  if (cuarto?.pared === 'acolchado') return 'blando';
  let n = 1;
  while (n <= GRUESO[1] && r.esMuro(gx + px * n, gy + py * n)) n++;
  // Contra el borde del edificio también son muros, hasta que se acaba el mapa.
  if (n >= GRUESO[0] && n <= GRUESO[1] && r.esTransitable(gx + px * n, gy + py * n)) return 'hueco';
  return cuarto?.pared === 'azulejo' ? 'azulejo' : 'muro';
}

function aCaja(c: CajaColision | null): number | null {
  if (!c) return null;
  caja.min.set(c.minX, 0, c.minZ);
  caja.max.set(c.maxX, 2, c.maxZ);
  const p = plano.intersectBox(caja, toca);
  return p ? Math.hypot(p.x - plano.origin.x, p.z - plano.origin.z) : null;
}

/** En un cuarto acolchado, ¿justo ahí falta el colchón? */
function sinColchon(ctx: ContextoJuego, p: Vector3): boolean {
  const C = ctx.nivel.rejilla.celda;
  return ctx.piso.mapa.colchones?.huecos.some((h) => Math.hypot(h.x * C - p.x, h.y * C - p.z) < h.ancho / 2) ?? false;
}

/** ¿Hay una bajante de hierro ahí mismo? */
function juntoABajante(ctx: ContextoJuego, p: Vector3): boolean {
  const C = ctx.nivel.rejilla.celda;
  for (const t of ctx.piso.mapa.tuberias ?? []) {
    if ((t.radio ?? 0) < RADIO_BAJANTE) continue;
    for (let i = 1; i < t.puntos.length; i++) {
      const [x, y, a] = t.puntos[i - 1];
      const [x2, y2, b] = t.puntos[i];
      if (x !== x2 || y !== y2 || p.y < Math.min(a, b) || p.y > Math.max(a, b)) continue;
      if (Math.hypot(x * C - p.x, y * C - p.z) < CERCA_DEL_TUBO) return true;
    }
  }
  return false;
}
