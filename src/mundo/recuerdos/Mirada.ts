// Aquí están las tres preguntas que se hacen todos los acontecimientos: ¿lo está mirando de cerca?, ¿lo vio bien?, ¿puedo
// cambiarlo sin que lo note?
import type { Vector3 } from 'three';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { anguloDesdeMirada, puntoEnVista, puntoIluminado } from '../../director/Visibilidad';

/** Lo tiene enfrente: cerca, casi en el centro de la vista y con luz. */
export function mirandolo(ctx: ContextoJuego, p: Vector3, distancia: number, angulo = 0.22): boolean {
  if (ctx.camara.position.distanceTo(p) > distancia || anguloDesdeMirada(ctx, p.x, p.y, p.z) > angulo) return false;
  return puntoEnVista(ctx, p.x, p.y, p.z, 0) && puntoIluminado(ctx, p.x, p.y, p.z);
}

/** Recuerda si algo se vio bien, y cuánto lleva sin verse. */
export class Vigilado {
  visto = 0;
  sinVer = 0;

  /** @param margen radio de lo que miro (m): los bordes también cuentan para no cambiarlo delante de él. */
  actualizar(dt: number, ctx: ContextoJuego, p: Vector3, margen: number, desde = 5): void {
    if (enVista(ctx, p, margen)) {
      this.sinVer = 0;
      if (ctx.camara.position.distanceTo(p) < desde && anguloDesdeMirada(ctx, p.x, p.y, p.z) < 0.6 && puntoIluminado(ctx, p.x, p.y, p.z)) this.visto += dt;
    } else this.sinVer += dt;
  }

  olvidar(): void {
    this.visto = 0;
    this.sinVer = 0;
  }
}

/** ¿Se ve algo de una cosa de radio `margen` puesta ahí? Con un ángulo generoso: es para NO cambiarla a la vista. */
export function enVista(ctx: ContextoJuego, p: Vector3, margen: number): boolean {
  for (const [dx, dz] of [[0, 0], [margen, 0], [-margen, 0], [0, margen], [0, -margen]]) if (puntoEnVista(ctx, p.x + dx, p.y, p.z + dz, 0.3)) return true;
  return false;
}
