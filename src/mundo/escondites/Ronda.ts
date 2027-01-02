// Aquí está lo que hace ella cuando me tiene cerca y estoy metido en un escondite (M39). Antes escuchaba desde donde estuviera y se iba.
// Ahora escucha un momento, camina hasta el borde, estira la mano y toca: la tela, el colchón, la puerta. No sabe que estoy ahí: tantea.
// Le queda la misma paciencia de siempre (EstadoInvestigando). Lo que cambia es que termina a un paso: respirar ahí ya no se pierde por el
// camino. No abre ni levanta nada: para eso tiene que oírme, y entonces ya no tantea.
//
// Con cuerpo de verdad (M40):
// - no atraviesa el mueble (CX-54): si el lado que prefiere queda detrás, lo rodea; si no le alcanza el tiempo, se queda en el suyo;
// - si está encima de la única salida, retrocede hasta su puesto sin dejar de mirarme, y desde ahí tantea (CX-55);
// - se para donde le cabe el cuerpo entero, no solo el centro: si empezó más cerca, lo primero es retroceder; si no cabe, no se inclina;
// - la mano que se oye es la que se ve: el modelo la estira hasta ese punto, y suena cuando llega;
// - al descubrirme se echa atrás para lanzarse, y eso es lo que me deja por dónde salir. El aviso dura lo mismo.
import type { Vector3 } from 'three';
import type { Entidad } from '../../ia/Entidad';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { Lado } from '../TelaEscondite';
import type { Forma } from './Forma';

/** Primero escucha esta parte de su paciencia; con menos de esta otra ya no da un paso más. */
const ESCUCHA = 0.2;
const SE_QUEDA = 0.24;
/** A qué paso se acerca (m/s). */
const PASO = 1;
/** Si puede elegir, viene por el lado al que miro: esto (m) prefiere rodear. */
const PREFIERE = 0.9;
const SE_VE = 0.6;
const TOCA_ESTRES = 0.1;
/** Mientras le falte esto (m) mira por dónde va; después, a mí. */
const MIRA_EL_PASO = 0.45;
/** La mano sale cuando le falta esto por andar (m), va así de rápido (más que hacia la radio) y suena al llevar esto del gesto (0 a 1). */
const SACA_LA_MANO = 0.6;
const PRISA = 1.7;
const LLEGA = 0.8;
/** Hasta dónde le da el brazo (m del borde); más lejos no toca nada, solo escucha. Y cuánto le puede faltar de sitio para inclinarse igual. */
const LE_DA = 1.15;
const POCO = 0.12;
/** Junto a mí, respira: cada cuánto (s). */
const RESUELLA = 1.35;
/** Si no hay cómo llegar al borde, se arrima por donde está hasta donde quepa; menos de esto (m) no vale la pena. */
const SE_ARRIMA = 0.25;
/** Me descubrió: a qué paso se echa atrás (m/s), y hasta cuánto (m). */
const SE_ECHA = 2.1;
const HASTA_ATRAS = 1.1;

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
  /** A cuánto está un punto del mueble (m). */
  alBorde(p: Punto): number;
  /** Por dónde va ella de un punto a otro sin meterse en nada, tampoco en el mueble: los puntos del camino, o null. */
  rodeo(a: Punto, b: Punto, ctx: ContextoJuego): Punto[] | null;
  /** Por dónde puedo salir ahora mismo, sin contarla a ella. */
  salidas(ctx: ContextoJuego): readonly Punto[];
  /** ¿Con ella ahí me queda alguna? */
  deja(ella: Punto, salidas: readonly Punto[]): boolean;
  /** Dónde apoya la mano, y hacia dónde mira esa cara del mueble. */
  apoyo(ella: Punto): { punto: Vector3; frente: Vector3 };
}

/** Lo del modelo que apuro desde aquí: ese archivo está publicado, y no lo cambio. */
interface Mano {
  estirada: number;
}

const entre = (a: Punto, b: Punto): number => Math.hypot(b.x - a.x, b.z - a.z);
/** Cuánto hay que caminar. */
export const largo = (desde: Punto, camino: readonly Punto[]): number => {
  let total = 0;
  let a = desde;
  for (const b of camino) {
    total += entre(a, b);
    a = b;
  }
  return total;
};

export class Ronda {
  /** Está caminando hacia mí. */
  anda = false;
  /** Llegó, y tiene sitio para inclinarse. */
  seAgacha = false;
  private queda = 0;
  private total = 0;
  /** Lo que le falta por recorrer. Vacío: llegó. Null: se queda donde está. */
  private camino: Punto[] | null = null;
  private toco = false;
  private resuella = 0;
  /** Quien tiene la mano estirada, y si en este cuadro me siguió rondando. */
  private mano: Entidad | null = null;
  private sigue = false;
  /** Para lanzarse: por dónde se echa atrás. */
  private atras: Punto[] | null = null;

  constructor(private readonly forma: Forma, private readonly sitio: Sitio) {}

  olvidar(): void {
    this.queda = 0;
    this.anda = this.toco = false;
    this.camino = this.atras = null;
    this.recoger();
  }

  /** En cada cuadro mío: si dejó de rondarme (se fue, me descubrió), recoge la mano. */
  atender(): void {
    if (!this.sigue) this.recoger();
    this.sigue = false;
  }

  private recoger(): void {
    this.seAgacha = false;
    this.mano?.modelo.soltar();
    this.mano = null;
  }

  /** `resta`: los segundos que le quedan escuchando. `miro`: el lado al que da mi abertura. */
  seguir(entidad: Entidad, ctx: ContextoJuego, miro: Lado, resta: number, dt: number): void {
    this.atras = null;
    this.sigue = true;
    const { sitio, forma } = this;
    const lejos = sitio.alBorde(entidad.posicion);
    if (resta > this.queda) {
      // Acaba de detenerse a escuchar.
      this.total = resta;
      this.toco = false;
      this.resuella = RESUELLA;
      this.camino = this.elegir(entidad.posicion, miro, ctx);
    }
    this.queda = resta;
    this.anda = this.seAgacha = false;
    const { camino, total } = this;
    // Encima de él no se queda a escuchar: así de cerca no le cabe ni la cabeza.
    if (!camino || (resta > total * (1 - ESCUCHA) && lejos > forma.puesto.lejos - 0.1)) return;
    if (camino.length > 0) {
      if (this.toco || resta < total * SE_QUEDA) return;
      this.caminar(entidad, camino, PASO * dt);
      entidad.velocidadActual = PASO;
      entidad.pose = 'caminar';
      this.anda = true;
      // Rodeando mira por dónde va. Si lo que hace es retroceder, no me quita la cara.
      const falta = largo(entidad.posicion, camino);
      const [sigue] = camino;
      if (falta < SACA_LA_MANO) this.estirar(entidad, dt);
      if (sigue && falta > MIRA_EL_PASO && entre(sigue, this.sitio.centro) < entre(entidad.posicion, this.sitio.centro) + 0.6) entidad.mirarHacia(sigue.x, sigue.z, dt, 5);
      else entidad.mirarHacia(this.sitio.centro.x, this.sitio.centro.z, dt, 4);
      return;
    }
    this.seAgacha = lejos > forma.puesto.lejos - POCO;
    if (this.toco || lejos > LE_DA) this.respirar(entidad, ctx, dt);
    else if (this.estirar(entidad, dt) >= LLEGA) this.tocar(entidad, ctx);
  }

  /** Estira la mano hacia el mueble. Devuelve cuánto lleva: 0, nada (o no le da); 1, tocando. */
  private estirar(entidad: Entidad, dt: number): number {
    const { modelo } = entidad;
    if (!this.mano) {
      // Hacia lo que va a tener delante cuando se detenga.
      const parada = this.camino?.at(-1) ?? entidad.posicion;
      if (this.sitio.alBorde(parada) > LE_DA) return 0;
      const { punto, frente } = this.sitio.apoyo(parada);
      modelo.alcanzar(punto, frente);
      this.mano = entidad;
    }
    const mano = modelo as unknown as Mano;
    mano.estirada = Math.min(1, mano.estirada + ((PRISA - 1) * dt) / 1.9);
    return modelo.alcance;
  }

  /** Me descubrió y se va a lanzar: coge impulso hacia atrás, lo justo para que quede un paso. Sin sitio, no se mueve. */
  echarseAtras(entidad: Entidad, ctx: ContextoJuego, dt: number): void {
    this.atras ??= this.haciaAtras(entidad.posicion, ctx);
    if (this.atras.length === 0) return;
    this.caminar(entidad, this.atras, SE_ECHA * dt);
    entidad.velocidadActual = SE_ECHA * 0.5;
  }

  private caminar(entidad: Entidad, camino: Punto[], paso: number): void {
    const p = entidad.posicion;
    while (paso > 0 && camino.length > 0) {
      const [hacia] = camino;
      const falta = entre(p, hacia);
      if (falta <= paso) {
        p.x = hacia.x;
        p.z = hacia.z;
        camino.shift();
        paso -= falta;
        continue;
      }
      p.x += ((hacia.x - p.x) / falta) * paso;
      p.z += ((hacia.z - p.z) / falta) * paso;
      return;
    }
  }

  private tocar(entidad: Entidad, ctx: ContextoJuego): void {
    this.toco = true;
    this.resuella = RESUELLA;
    const { forma } = this;
    forma.tocar();
    // Suena en el mueble, no en ella.
    const p = this.junto(entidad);
    const { id, volumen, tono } = forma.toque;
    ctx.audio.reproducir(id, { bus: 'entidad', posicion: p, volumen, tono, distanciaReferencia: 0.9 });
    ctx.audio.reproducir('respira_entidad', { bus: 'entidad', posicion: { ...p, y: forma.aRas ? 0.6 : 1.7 }, volumen: 0.5, tono: 0.86, distanciaReferencia: 0.7, retraso: 0.55 });
    ctx.bus.emit('sonido-relevante', { descripcion: forma.textos.toca, x: p.x, z: p.z });
    ctx.jugador.sumarEstres(TOCA_ESTRES);
    ctx.entrada.vibrar(0.25, 180);
  }

  /** Ya tocó y no se va: la oigo respirar del otro lado, cada vez más despacio. Es ella escuchándome a mí. */
  private respirar(entidad: Entidad, ctx: ContextoJuego, dt: number): void {
    this.resuella -= dt;
    if (this.resuella > 0) return;
    this.resuella = RESUELLA * 1.15;
    const p = this.junto(entidad);
    ctx.audio.reproducir('respira_entidad', { bus: 'entidad', posicion: { ...p, y: this.forma.aRas ? 0.45 : 1.6 }, volumen: 0.42, tono: 0.78, variacion: 0.05, distanciaReferencia: 0.7 });
    if (this.queda > 0.9) entidad.modelo.crujir();
  }

  /** Entre ella y yo, del lado de afuera: por donde me llega lo que hace. */
  private junto(entidad: Entidad): { x: number; y: number; z: number } {
    const { centro } = this.sitio;
    return { x: (entidad.posicion.x + centro.x) / 2, y: this.forma.aRas ? 0.5 : 1.25, z: (entidad.posicion.z + centro.z) / 2 };
  }

  /** Hasta dónde llega y por dónde: junto al borde, si le alcanza el tiempo. Null: se queda donde está, escuchando. */
  private elegir(p: Punto, miro: Lado, ctx: ContextoJuego): Punto[] | null {
    const { forma, sitio } = this;
    const alcanza = this.total * (1 - ESCUCHA - SE_QUEDA) * PASO;
    let mejor: Punto[] | null = null;
    let nota = Infinity;
    for (const lado of forma.lados) {
      const medio = sitio.medio(lado) * 0.6;
      const mio = lado.nx ? p.z - sitio.centro.z : p.x - sitio.centro.x;
      const corridas = forma.puesto.costado ? [forma.puesto.costado, -forma.puesto.costado] : [Math.max(-medio, Math.min(medio, lado === miro ? mio * 0.4 : mio))];
      for (const s of corridas) {
        // Si ahí no cabe (entre la cama y la pared), algo más cerca.
        let camino: Punto[] | null = null;
        for (let menos = 0; !camino && menos <= POCO; menos += 0.05) camino = sitio.rodeo(p, sitio.frente(lado, s, forma.puesto.lejos - menos), ctx);
        if (!camino) continue;
        const anda = largo(p, camino);
        if (anda > alcanza) continue;
        // A mi izquierda, que es para donde me puedo asomar, la veo.
        const seVe = forma.puesto.costado > 0 && s * (lado.nx ? -lado.nx : lado.nz) > 0;
        const n = anda - (lado === miro ? PREFIERE : 0) - (seVe ? SE_VE : 0);
        if (n >= nota) continue;
        nota = n;
        mejor = camino;
      }
    }
    if (mejor) return mejor;
    // Ya está pegada a él, en un sitio donde no cabe de otra manera (entre la cama y la pared): toca desde ahí.
    return sitio.alBorde(p) < forma.puesto.lejos ? [] : this.arrimarse(p, alcanza, ctx);
  }

  /** No llega a ningún borde (o no a tiempo): se acerca en línea recta hasta donde quepa, y desde ahí escucha. */
  private arrimarse(p: Punto, alcanza: number, ctx: ContextoJuego): Punto[] | null {
    const { centro } = this.sitio;
    const total = entre(p, centro);
    const salidas = this.sitio.salidas(ctx);
    let ultimo: Punto | null = null;
    for (let d = 0.1; d <= Math.min(alcanza, total); d += 0.1) {
      const q = { x: p.x + ((centro.x - p.x) * d) / total, z: p.z + ((centro.z - p.z) * d) / total };
      const camino = this.sitio.rodeo(p, q, ctx);
      if (!camino || camino.length > 1 || !this.sitio.deja(q, salidas)) break;
      ultimo = q;
    }
    return ultimo && entre(p, ultimo) >= SE_ARRIMA ? [ultimo] : null;
  }

  /** El sitio más a mano desde donde me queda una salida. Ninguno, o no hace falta: no se mueve. */
  private haciaAtras(p: Punto, ctx: ContextoJuego): Punto[] {
    const { sitio } = this;
    const salidas = sitio.salidas(ctx);
    // Si es un mueble lo que las tapa, no es cosa suya.
    if (salidas.length === 0 || sitio.deja(p, salidas)) return [];
    const fuera = Math.atan2(p.x - sitio.centro.x, p.z - sitio.centro.z);
    for (let d = 0.1; d <= HASTA_ATRAS; d += 0.1)
      for (let k = 0; k < 13; k++) {
        // Primero, de espaldas; después, cada vez más de lado.
        const a = fuera + Math.ceil(k / 2) * (k % 2 ? 1 : -1) * 0.26;
        const q = { x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d };
        if (!sitio.deja(q, salidas)) continue;
        const camino = sitio.rodeo(p, q, ctx);
        if (camino?.length === 1) return camino;
      }
    return [];
  }
}
