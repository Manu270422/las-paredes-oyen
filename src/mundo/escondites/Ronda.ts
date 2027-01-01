// Aquí está lo que hace ella cuando me tiene cerca y estoy metido en un escondite (M39). Antes escuchaba desde donde estuviera y se iba.
// Ahora escucha un momento, camina hasta el borde, se agacha y toca: la tela, el colchón, la puerta. No sabe que estoy ahí: tantea.
// Le queda la misma paciencia de siempre (EstadoInvestigando). Lo que cambia es que termina a un paso: respirar ahí ya no se pierde por el
// camino. No abre ni levanta nada: para eso tiene que oírme, y entonces ya no tantea.
import type { Entidad } from '../../ia/Entidad';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { Lado } from '../TelaEscondite';
import type { Forma } from './Forma';

/** Primero escucha esta parte de su paciencia; con menos de esta otra ya no da un paso más. */
const ESCUCHA = 0.2;
const SE_QUEDA = 0.24;
/** A qué paso se acerca (m/s), y desde qué distancia da por llegada (m; deslizarHacia no se acerca más que esto). */
const PASO = 1;
/** Si puede elegir, viene por el lado al que miro: esto (m) prefiere rodear. */
const PREFIERE = 0.9;
const SE_VE = 0.6;
const TOCA_ESTRES = 0.1;

export interface Punto {
  x: number;
  z: number;
}

/** Lo que la ronda necesita saber del escondite: dónde queda, y por dónde se puede pasar. */
export interface Sitio {
  readonly centro: Punto;
  /** Un punto a `lejos` metros de ese borde, corrido `s` a lo largo. */
  frente(lado: Lado, s: number, lejos: number): Punto;
  /** Cuánto mide ese lado, a la mitad (m). */
  medio(lado: Lado): number;
  despejado(a: Punto, b: Punto, ctx: ContextoJuego): boolean;
}

export class Ronda {
  /** Está caminando hacia mí: todavía no se agacha. */
  anda = false;
  private queda = 0;
  private total = 0;
  private destino: Punto | null = null;
  private toco = false;

  constructor(private readonly forma: Forma, private readonly sitio: Sitio) {}

  olvidar(): void {
    this.queda = 0;
    this.anda = false;
    this.destino = null;
  }

  /** `resta`: los segundos que le quedan escuchando. `miro`: el lado al que da mi abertura. */
  seguir(entidad: Entidad, ctx: ContextoJuego, miro: Lado, resta: number, dt: number): void {
    if (resta > this.queda) {
      // Acaba de detenerse a escuchar.
      this.total = resta;
      this.toco = false;
      this.destino = this.elegir(entidad.posicion, miro, ctx);
    }
    this.queda = resta;
    this.anda = false;
    const { destino, total } = this;
    if (!destino || resta > total * (1 - ESCUCHA)) return;
    const falta = Math.hypot(destino.x - entidad.posicion.x, destino.z - entidad.posicion.z);
    if (falta > 0.04) {
      if (this.toco || resta < total * SE_QUEDA) return;
      const paso = Math.min(falta, PASO * dt) / falta;
      entidad.posicion.x += (destino.x - entidad.posicion.x) * paso;
      entidad.posicion.z += (destino.z - entidad.posicion.z) * paso;
      entidad.velocidadActual = PASO;
      entidad.pose = 'caminar';
      this.anda = true;
      return;
    }
    if (!this.toco) this.tocar(entidad, ctx);
  }

  private tocar(entidad: Entidad, ctx: ContextoJuego): void {
    this.toco = true;
    const { forma, sitio } = this;
    forma.tocar();
    // Suena en el mueble, no en ella.
    const p = { x: (entidad.posicion.x + sitio.centro.x) / 2, y: forma.aRas ? 0.5 : 1.25, z: (entidad.posicion.z + sitio.centro.z) / 2 };
    const { id, volumen, tono } = forma.toque;
    ctx.audio.reproducir(id, { bus: 'entidad', posicion: p, volumen, tono, distanciaReferencia: 0.9 });
    ctx.audio.reproducir('respira_entidad', { bus: 'entidad', posicion: { ...p, y: forma.aRas ? 0.6 : 1.7 }, volumen: 0.5, tono: 0.86, distanciaReferencia: 0.7, retraso: 0.55 });
    ctx.bus.emit('sonido-relevante', { descripcion: forma.textos.toca, x: p.x, z: p.z });
    ctx.jugador.sumarEstres(TOCA_ESTRES);
    ctx.entrada.vibrar(0.25, 180);
  }

  /** Hasta dónde llega: junto al borde, por donde pueda sin atravesar nada. Null: se queda donde está, escuchando. */
  private elegir(p: Punto, miro: Lado, ctx: ContextoJuego): Punto | null {
    const { forma, sitio } = this;
    let mejor: Punto | null = null;
    let nota = Infinity;
    for (const lado of forma.lados) {
      const medio = sitio.medio(lado) * 0.6;
      const mio = lado.nx ? p.z - sitio.centro.z : p.x - sitio.centro.x;
      const corridas = forma.puesto.costado ? [forma.puesto.costado, -forma.puesto.costado] : [Math.max(-medio, Math.min(medio, lado === miro ? mio * 0.4 : mio))];
      for (const s of corridas) {
        const q = sitio.frente(lado, s, forma.puesto.lejos);
        // A mi izquierda, que es para donde me puedo asomar, la veo.
        const seVe = forma.puesto.costado > 0 && s * (lado.nx ? -lado.nx : lado.nz) > 0;
        const n = Math.hypot(q.x - p.x, q.z - p.z) - (lado === miro ? PREFIERE : 0) - (seVe ? SE_VE : 0);
        if (n >= nota || !sitio.despejado(p, q, ctx)) continue;
        nota = n;
        mejor = q;
      }
    }
    return mejor;
  }
}
