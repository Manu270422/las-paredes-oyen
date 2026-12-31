// Aquí elijo CÓMO hace «El Inquilino» lo que su cerebro ya decidió (M24): qué gesto usa para escuchar, qué mira y hacia
// dónde gira la cabeza. Solo leo su estado y escribo en el modelo: no le doy órdenes, no emito ruidos, no gasto el azar de
// las reglas. Si esto no existiera, cazaría exactamente igual.
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { aleatorioDecorado, azarDecorado } from '../utilidades/Aleatorio';
import { normalizarAngulo } from '../utilidades/Matematicas';
import type { Entidad } from './Entidad';
import type { Gesto } from './GestosEntidad';
import type { NombreEstadoIA } from './TiposIA';

/** Al irse, cuánto se queda mirándote por encima del hombro (s). */
const MIRA_ATRAS = 2.6;
/** Revisa un mueble si lo tiene a menos de esto (m). */
const MUEBLE = 2.6;
/** Hasta dónde llega su mano de lado (m). */
const ALCANCE = 0.95;
/** Cada cuánto cambia de oído mientras escucha, y lo mínimo entre dos sobresaltos (s). */
const CAMBIA_OIDO: [number, number] = [1.3, 2.8];
const ENTRE_ALERTAS = 1.6;

export class Expresion {
  private estado: NombreEstadoIA | null = null;
  private desde = 0;
  private escuchando = false;
  private ultimo: Gesto = 'ladeo';
  /** Lo que revisa mientras escucha: un punto, o un barrido de la cabeza. */
  private punto: { x: number; z: number } | null = null;
  private barrido = 0;
  private cambia = 0;
  /** Lo que falta para que compare con el otro oído. */
  private otroOido = 0;
  /** El último ruido que oyó (su momento) y cuánto hace del último sobresalto. */
  private oyo = -1;
  private desdeAlerta = ENTRE_ALERTAS;

  actualizar(dt: number, e: Entidad, ctx: ContextoJuego): void {
    if (e.estado !== this.estado) {
      this.estado = e.estado;
      this.desde = 0;
    }
    this.desde += dt;
    const m = e.modelo;
    const j = ctx.jugador.posicion;
    const escucha = e.pose === 'escuchar';
    const empieza = escucha && !this.escuchando;
    this.escuchando = escucha;
    this.alerta(dt, e);
    this.otroOido -= dt;
    if (this.otroOido <= 0) {
      this.otroOido = aleatorioDecorado(...CAMBIA_OIDO);
      m.oido = -m.oido;
    }
    switch (e.estado) {
      case 'acechando':
        m.gesto = 'acecho';
        m.atencion = this.hacia(e, j.x, j.z);
        return;
      case 'cazando':
        m.gesto = e.avisando ? 'erguida' : 'ladeo';
        m.atencion = 0;
        return;
      case 'retirada':
        m.gesto = e.pose === 'caminar' ? 'cojea' : 'ladeo';
        m.atencion = this.desde < MIRA_ATRAS || e.pose === 'quieto' ? this.hacia(e, j.x, j.z) : 0;
        return;
    }
    if (e.enEncuentro) {
      // Escondido, lo único que se ve son sus pies... hasta que pone las manos en el piso.
      m.gesto = ctx.jugador.refugio?.abajo ? 'piso' : 'cara';
      m.atencion = this.hacia(e, j.x, j.z);
      return;
    }
    if (e.atiende) {
      m.gesto = 'ladeo';
      m.atencion = this.hacia(e, e.atiende.x, e.atiende.z);
      return;
    }
    if (!escucha) {
      m.gesto = 'ladeo';
      const r = e.memoria.ultimoRuido;
      m.atencion = r ? this.hacia(e, r.x, r.z) : 0;
      return;
    }
    if (empieza) this.empezar(e, ctx);
    this.cambia -= dt;
    if (this.cambia <= 0) {
      // Barre el cuarto a tirones: se queda, gira, se queda.
      this.cambia = aleatorioDecorado(0.9, 2);
      this.barrido = aleatorioDecorado(-1.1, 1.1);
    }
    m.atencion = this.punto ? this.hacia(e, this.punto.x, this.punto.z) : this.barrido;
  }

  /**
   * Le llegó un ruido nuevo mientras buscaba o se iba: se le va la cabeza antes de que el cuerpo haga nada. Cuando ya te tiene
   * delante, te caza o te sigue, no: ahí no puede haber un gesto que parezca un aviso sin serlo.
   */
  private alerta(dt: number, e: Entidad): void {
    this.desdeAlerta += dt;
    const cuando = e.memoria.ultimoRuido?.tiempo ?? -1;
    if (cuando === this.oyo) return;
    this.oyo = cuando;
    if (cuando < 0 || this.desdeAlerta < ENTRE_ALERTAS || e.enEncuentro || (e.estado !== 'investigando' && e.estado !== 'retirada')) return;
    this.desdeAlerta = 0;
    e.modelo.notar();
  }

  /** Se detuvo a escuchar: elijo el gesto (nunca el mismo dos veces seguidas) y qué revisa. */
  private empezar(e: Entidad, ctx: ContextoJuego): void {
    const m = e.modelo;
    m.lado = this.muroAlLado(e, ctx);
    const gestos: Gesto[] = ['ladeo', 'mano'];
    // Agacharse, solo en suelo parejo y sin tenerte encima.
    if (e.posicion.y === 0 && e.distanciaAlJugador(ctx) > 3.2) gestos.push('piso', 'piso');
    if (m.lado !== 0) gestos.push('muro', 'muro');
    const otros = gestos.filter((g) => g !== this.ultimo);
    this.ultimo = m.gesto = otros[Math.floor(azarDecorado() * otros.length)];
    this.punto = m.gesto === 'muro' ? null : this.muebleCerca(e, ctx);
    this.cambia = 0;
  }

  /** El mueble más cercano que no tenga a la espalda: le acerca la cara, por si hay alguien. No sabe si lo hay. */
  private muebleCerca(e: Entidad, ctx: ContextoJuego): { x: number; z: number } | null {
    let mejor: { x: number; z: number } | null = null;
    let distancia = MUEBLE;
    for (const { caja } of ctx.nivel.muebles) {
      if (!caja) continue;
      const x = (caja.minX + caja.maxX) / 2;
      const z = (caja.minZ + caja.maxZ) / 2;
      const d = Math.hypot(x - e.posicion.x, z - e.posicion.z);
      if (d >= distancia || Math.abs(this.hacia(e, x, z)) > 1.7) continue;
      distancia = d;
      mejor = { x, z };
    }
    return mejor;
  }

  /** A cuántos metros tiene un muro de cada lado: con signo (+ a su izquierda), 0 si no lo alcanza. */
  private muroAlLado(e: Entidad, ctx: ContextoJuego): number {
    const r = ctx.nivel.rejilla;
    const [cx, cz] = [Math.cos(e.rumbo), -Math.sin(e.rumbo)];
    for (let d = 0.35; d <= ALCANCE; d += 0.05)
      for (const lado of [1, -1]) if (r.esMuro(r.aCelda(e.posicion.x + cx * d * lado), r.aCelda(e.posicion.z + cz * d * lado))) return d * lado;
    return 0;
  }

  private hacia(e: Entidad, x: number, z: number): number {
    const dx = x - e.posicion.x;
    const dz = z - e.posicion.z;
    return Math.hypot(dx, dz) < 0.2 ? 0 : normalizarAngulo(Math.atan2(dx, dz) - e.rumbo);
  }
}
