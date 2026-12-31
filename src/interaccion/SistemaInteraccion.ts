// Aquí decido con qué está interactuando el jugador. Lanzo un rayo desde
// el centro de la vista; si no toca nada, uso un pequeño cono de asistencia
// (clave en táctil y mando). También verifico que no haya un muro en medio.
import { Raycaster, Vector2, Vector3, type Object3D } from 'three';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { Golpear } from './Golpear';
import type { Interactuable } from './Interactuable';

const CENTRO = new Vector2(0, 0);
/** Ángulo máximo (en radianes) del cono de asistencia. */
const CONO_ASISTENCIA = 0.2;

export class SistemaInteraccion {
  enfocado: Interactuable | null = null;
  /** Cuando no hay nada que usar: golpear lo que tengo enfrente. */
  private readonly golpear = new Golpear();
  private readonly rayo = new Raycaster();
  private readonly temporal = new Vector3();
  private readonly adelante = new Vector3();

  constructor() {
    this.rayo.far = CONFIG.distanciaInteraccion;
  }

  private buscarDueno(objeto: Object3D | null): Interactuable | null {
    let actual: Object3D | null = objeto;
    while (actual) {
      const dueno = actual.userData.interactuable as Interactuable | undefined;
      if (dueno) return dueno;
      actual = actual.parent;
    }
    return null;
  }

  private visibleSinMuros(ctx: ContextoJuego, punto: Vector3, dueno: Interactuable): boolean {
    const camara = ctx.camara.position;
    // Acorto el segmento un poco para que el propio muro donde está pegado el objeto no lo bloquee.
    const dx = punto.x - camara.x;
    const dz = punto.z - camara.z;
    const largo = Math.hypot(dx, dz);
    if (largo < 0.3) return true;
    const f = (largo - 0.22) / largo;
    // La celda donde está el propio objeto no cuenta como obstáculo. Sin esto, una puerta CERRADA
    // se bloqueaba a sí misma (su hoja está dentro de su celda) y nunca se podía abrir.
    // Primero la celda que el objeto declara (una puerta sabe cuál es la suya: no depende de dónde
    // cayó el rayo) y, de respaldo, la celda del punto golpeado.
    const celda = ctx.nivel.rejilla.celda;
    const propioGx = Math.floor(punto.x / celda);
    const propioGy = Math.floor(punto.z / celda);
    const declarada = dueno.celdaPropia;
    const puertaCerrada = (gx: number, gy: number): boolean => {
      if (declarada && gx === declarada.gx && gy === declarada.gy) return false;
      return gx === propioGx && gy === propioGy ? false : ctx.nivel.consultaPuertaCerrada(gx, gy);
    };
    return ctx.nivel.rejilla.hayLineaDeVision(camara.x, camara.z, camara.x + dx * f, camara.z + dz * f, puertaCerrada);
  }

  actualizar(ctx: ContextoJuego, quiereInteractuar: boolean): void {
    // En un refugio solo hay una cosa que hacer, y no depende de a dónde mire: salir.
    const refugio = ctx.jugador.refugio;
    if (refugio) {
      this.enfocado = refugio.accion;
      if (quiereInteractuar && refugio.accion) refugio.accion.interactuar(ctx);
      return;
    }
    const candidatos = ctx.nivel.interactuables.filter((i) => i.activo && (i.enfocable?.(ctx) ?? true));
    const objetos = candidatos.map((i) => i.objeto);
    this.rayo.setFromCamera(CENTRO, ctx.camara);

    let elegido: Interactuable | null = null;
    const impactos = this.rayo.intersectObjects(objetos, true);
    for (const impacto of impactos) {
      const dueno = this.buscarDueno(impacto.object);
      // Lo que cuelga de otra cosa (la mirilla, de su puerta) también se golpea al apuntarle a ella: si ahora no se puede usar, no cuenta.
      if (dueno && candidatos.includes(dueno) && this.visibleSinMuros(ctx, impacto.point, dueno)) {
        elegido = dueno;
        break;
      }
    }

    // Asistencia: el más centrado dentro de un cono pequeño y a distancia de interacción.
    if (!elegido) {
      ctx.camara.getWorldDirection(this.adelante);
      let mejorAngulo = CONO_ASISTENCIA;
      for (const candidato of candidatos) {
        if (candidato.puntoInteraccion) candidato.puntoInteraccion(this.temporal);
        else candidato.objeto.getWorldPosition(this.temporal);
        const distancia = this.temporal.distanceTo(ctx.camara.position);
        if (distancia > CONFIG.distanciaInteraccion) continue;
        const direccion = this.temporal.clone().sub(ctx.camara.position).normalize();
        const angulo = direccion.angleTo(this.adelante);
        if (angulo < mejorAngulo && this.visibleSinMuros(ctx, this.temporal, candidato)) {
          mejorAngulo = angulo;
          elegido = candidato;
        }
      }
    }

    // Nada que usar, o con el oído pegado a una puerta cerrada: la mano golpea.
    const celda = elegido?.celdaPropia;
    const aLaPuerta = celda !== undefined && ctx.jugador.escuchando && ctx.nivel.consultaPuertaCerrada(celda.gx, celda.gy);
    if ((!elegido || aLaPuerta) && this.golpear.disponible(ctx, candidatos)) elegido = this.golpear;

    this.enfocado = elegido;
    if (quiereInteractuar && elegido) elegido.interactuar(ctx);
  }
}
