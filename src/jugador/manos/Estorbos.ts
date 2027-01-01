// Aquí está lo que hace retroceder las manos: un muro, una puerta cerrada o un mueble alto que tengo delante. No es una colisión (las
// manos se dibujan por delante de todo y nunca se meten en nada): es que nadie estira los brazos contra una pared.
import { MathUtils, Vector3, type Mesh } from 'three';
import type { CajaColision } from '../../mundo/Colisiones';
import type { Nivel } from '../../mundo/Nivel';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';

/** Un muro más cerca que esto (m) ya las hace retroceder. Un mueble más bajo que esto (m) no les estorba. */
const ESTORBA = 1;
const BAJO = 1.15;

export class Estorbos {
  private nivel: Nivel | null = null;
  private altos: CajaColision[] = [];
  private readonly v = new Vector3();

  olvidar(): void {
    this.nivel = null;
    this.altos = [];
  }

  /** 0: nada enfrente; 1: la nariz contra el muro, una puerta cerrada o un mueble alto. */
  cerca(ctx: ContextoJuego): number {
    const { nivel } = ctx;
    if (nivel !== this.nivel) this.leerMuebles(nivel);
    const { rejilla } = nivel;
    const { x, z } = ctx.camara.position;
    const { yaw } = ctx.jugador;
    const dx = -Math.sin(yaw);
    const dz = -Math.cos(yaw);
    let d = ESTORBA;
    for (let s = 0.2; s < d; s += 0.1) {
      const gx = rejilla.aCelda(x + dx * s);
      const gy = rejilla.aCelda(z + dz * s);
      if (rejilla.esMuro(gx, gy) || nivel.consultaPuertaCerrada(gx, gy)) d = s;
    }
    for (const c of this.altos) d = Math.min(d, hastaCaja(c, x, z, dx, dz));
    return MathUtils.clamp((ESTORBA - d) / 0.7, 0, 1);
  }

  /** Los muebles que llegan a la altura de las manos (una vez por piso: los que cambian de sitio traen su caja al día). */
  private leerMuebles(nivel: Nivel): void {
    this.nivel = nivel;
    this.altos = [];
    for (const m of nivel.muebles) {
      if (!m.caja) continue;
      let alto = 0;
      m.objeto.traverse((o) => {
        const g = (o as Mesh).geometry;
        if (!g) return;
        g.boundingBox ?? g.computeBoundingBox();
        alto = Math.max(alto, this.v.set(0, g.boundingBox!.max.y, 0).applyMatrix4(o.matrixWorld).y);
      });
      if (alto > BAJO) this.altos.push(m.caja);
    }
  }
}

/** A qué distancia está una caja mirando hacia (dx, dz), o Infinity. */
function hastaCaja(c: CajaColision, x: number, z: number, dx: number, dz: number): number {
  const ax = (c.minX - x) / dx;
  const bx = (c.maxX - x) / dx;
  const az = (c.minZ - z) / dz;
  const bz = (c.maxZ - z) / dz;
  const entra = Math.max(Math.min(ax, bx), Math.min(az, bz));
  const sale = Math.min(Math.max(ax, bx), Math.max(az, bz));
  return sale >= Math.max(entra, 0) ? Math.max(0, entra) : Infinity;
}
