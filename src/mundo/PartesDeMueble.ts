// Aquí están los muebles que se abren (M27): los cajones de un archivador, las hojas de un ropero. Y lo que se mueve con la mano (M28):
// una casilla, una llave de paso, una palanca.
// Reglas:
// - Lo que se mueve es una pieza del propio modelo. La colisión del mueble no cambia: un cajón abierto no cierra el paso.
// - Nada me atraviesa: el cajón abre hasta donde estoy yo (y termina de abrir cuando me aparto), y si paso contra una hoja abierta
//   o un cajón, cede. Es una cuenta por pieza abierta, sin física.
// - Suena donde está, y la criatura lo oye como cualquier otra cosa: agachado, despacio y casi en silencio; de pie, no.
// - Mientras mido no se tocan: un cajón que se me va arruinaría la grabación.
// - Sin su modelo (no cargó) no hay nada que abrir: queda el mueble de siempre.
import { Box3, Object3D, Vector3, type Mesh } from 'three';
import type { FuenteSonido } from '../audio/FuenteSonido';
import type { IdSonido } from '../audio/TiposAudio';
import { CONFIG } from '../config/ConfiguracionJuego';
import { nuevoGesto } from '../interaccion/Gesto';
import { crearZonaCaja, vincular, type Interactuable } from '../interaccion/Interactuable';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { DefParteMueble } from './datos/TiposMapa';
import type { ParteModelo } from './modelos/CatalogoModelos';
import type { Mueble } from './Muebles';

/** Un gesto: cuánto dura (s), qué suena, a qué volumen y en qué tono. */
interface Gesto {
  readonly dura: number;
  readonly id: IdSonido;
  readonly volumen: number;
  readonly tono: number;
  /** Suena al llegar, no al empezar. */
  readonly alFinal?: boolean;
  /** Y al terminar, además, esto. */
  readonly remate?: { readonly id: IdSonido; readonly volumen: number; readonly tono: number };
}

interface Clase {
  readonly abrir: string;
  readonly cerrar: string;
  readonly normal: readonly [abre: Gesto, cierra: Gesto];
  readonly lento: readonly [abre: Gesto, cierra: Gesto];
}

const CLASES: Readonly<Record<ParteModelo['clase'], Clase>> = {
  cajon: {
    abrir: 'Abrir el cajón',
    cerrar: 'Cerrar el cajón',
    normal: [{ dura: 0.56, id: 'cajon_abre', volumen: 0.5, tono: 1 }, { dura: 0.4, id: 'cajon_cierra', volumen: 0.55, tono: 1 }],
    lento: [{ dura: 1.65, id: 'cajon_lento', volumen: 0.24, tono: 1 }, { dura: 1.65, id: 'cajon_lento', volumen: 0.22, tono: 0.94 }],
  },
  hoja: {
    abrir: 'Abrir el ropero',
    cerrar: 'Cerrar el ropero',
    normal: [{ dura: 0.95, id: 'hoja_abre', volumen: 0.5, tono: 1 }, { dura: 0.55, id: 'hoja_cierra', volumen: 0.5, tono: 1, alFinal: true }],
    lento: [{ dura: 2, id: 'hoja_abre', volumen: 0.16, tono: 0.62 }, { dura: 1.8, id: 'hoja_cierra', volumen: 0.1, tono: 0.92, alFinal: true }],
  },
  rueda: {
    abrir: 'Abrir la llave de paso',
    cerrar: 'Cerrar la llave de paso',
    normal: [{ dura: 1.5, id: 'hoja_abre', volumen: 0.4, tono: 0.66, remate: { id: 'tuberia', volumen: 0.55, tono: 1.1 } }, { dura: 1.4, id: 'hoja_abre', volumen: 0.36, tono: 0.72 }],
    lento: [{ dura: 3, id: 'hoja_abre', volumen: 0.14, tono: 0.5, remate: { id: 'tuberia', volumen: 0.2, tono: 0.9 } }, { dura: 2.8, id: 'hoja_abre', volumen: 0.12, tono: 0.54 }],
  },
  palanca: {
    abrir: 'Subir la palanca',
    cerrar: 'Bajar la palanca',
    normal: [{ dura: 0.34, id: 'tablero', volumen: 0.5, tono: 1.1, alFinal: true }, { dura: 0.3, id: 'tablero', volumen: 0.45, tono: 0.92, alFinal: true }],
    lento: [{ dura: 1.1, id: 'tablero', volumen: 0.2, tono: 1.1, alFinal: true }, { dura: 1, id: 'tablero', volumen: 0.18, tono: 0.92, alFinal: true }],
  },
};

/** Una puertecita: el mismo gesto, más corto, más agudo y con menos aire. */
const CHICA = { dura: 0.62, volumen: 0.7, tono: 1.5 } as const;
const achicar = (g: Gesto): Gesto => ({ ...g, dura: g.dura * CHICA.dura, volumen: g.volumen * CHICA.volumen, tono: g.tono * CHICA.tono });

/** La luz que vuelve un segundo (s, brillo): agarra, se cae, agarra otra vez y revienta. */
const DESTELLO: ReadonlyArray<readonly [number, number | null]> = [[0.05, 0.9], [0.17, 0.05], [0.3, 1], [0.95, 0.35], [1.02, 1], [1.5, null]];

/** Hasta dónde da una bisagra si la empujo al pasar (rad): casi contra el costado del mueble. */
const TOPE = 3;

const suave = (t: number): number => t * t * (3 - 2 * t);

export class ParteDeMueble implements Interactuable {
  readonly id: string;
  readonly objeto = new Object3D();
  private readonly clase: Clase;
  private nodo: Object3D | null = null;
  /** Dónde mirarla y qué ancho tiene, en su propio espacio. */
  private readonly frente = new Vector3();
  private readonly caja = new Box3();
  /** El reposo de la pieza (la posición y el giro con que viene el modelo). */
  private readonly lugar = new Vector3();
  private giro = 0;
  /** Cuánto está abierta (0..1), de dónde venía, a dónde va y cuánto lleva del gesto. */
  private valor = 0;
  private desde = 0;
  private hacia = 0;
  private avance = 1;
  private gesto: Gesto | null = null;
  private suena: FuenteSonido | null = null;
  private probada = false;
  private dicho = false;
  private desperto = false;
  /** La última vez que lo toqué: lo que suene después por eso (el contacto de una palanca) es el mismo gesto. */
  private mano = 0;
  private readonly p = new Vector3();

  private zona: Mesh | null = null;

  constructor(
    mueble: Mueble,
    private readonly modelo: ParteModelo,
    private readonly def: DefParteMueble,
    /** Las demás piezas del mismo mueble (una palanca está detrás de su tapa). */
    private readonly hermanas: readonly ParteDeMueble[] = [],
  ) {
    this.id = `${mueble.id ?? mueble.tipo}:${modelo.nodo}`;
    const c = CLASES[modelo.clase];
    const [abrir, cerrar] = modelo.textos ?? [c.abrir, c.cerrar];
    const par = (g: Clase['normal']): Clase['normal'] => (modelo.chica ? [achicar(g[0]), achicar(g[1])] : g);
    this.clase = { abrir, cerrar, normal: par(c.normal), lento: par(c.lento) };
    vincular(this.objeto, this);
  }

  get activo(): boolean {
    return this.nodo !== null;
  }

  /** Cuánto está abierta: 0 cerrada, 1 del todo (una hoja que empujé al pasar, algo más). */
  get abierta(): number {
    return this.valor;
  }

  enfocable(ctx: ContextoJuego): boolean {
    if (ctx.grabadora.midiendo) return false;
    const { detrasDe } = this.def;
    return !detrasDe || this.hermanas.some((p) => p.modelo.nodo === detrasDe && p.valor > 0.5);
  }

  puntoInteraccion(destino: Vector3): Vector3 {
    return this.objeto.localToWorld(destino.copy(this.frente));
  }

  /** Llegó el modelo: la pieza, y su zona de toque, que se mueve con ella. */
  ajustarAlModelo(encaje: Object3D): void {
    const nodo = encaje.getObjectByName(this.modelo.nodo);
    if (!nodo) return;
    this.caja.makeEmpty();
    nodo.updateMatrixWorld(true);
    const aNodo = nodo.matrixWorld.clone().invert();
    nodo.traverse((o) => {
      const malla = o as Mesh;
      if (!malla.isMesh) return;
      malla.geometry.computeBoundingBox();
      if (malla.geometry.boundingBox) this.caja.union(malla.geometry.boundingBox.clone().applyMatrix4(malla.matrixWorld).applyMatrix4(aNodo));
    });
    this.caja.getCenter(this.frente);
    this.zona?.geometry.dispose();
    const zona = (this.zona = crearZonaCaja(this.caja.getSize(this.p)));
    zona.position.copy(this.frente);
    this.frente.z = this.caja.max.z;
    this.objeto.clear();
    this.objeto.add(zona);
    nodo.add(this.objeto);
    this.lugar.copy(nodo.position);
    this.giro = nodo.rotation.y;
    this.nodo = nodo;
    this.colocar();
  }

  texto(ctx: ContextoJuego): string {
    if (this.def.cerrada && this.probada) return 'Está cerrado con llave';
    const { agachado } = ctx.jugador;
    if (this.hacia > 0) return agachado ? 'Cerrar despacio' : this.clase.cerrar;
    return agachado ? 'Abrir despacio' : this.clase.abrir;
  }

  interactuar(ctx: ContextoJuego): void {
    if (!this.nodo) return;
    this.mano = nuevoGesto();
    const lento = ctx.jugador.agachado;
    const { mueble: ruido } = CONFIG.ruido;
    if (this.def.cerrada) {
      this.probada = true;
      this.sonar(ctx, 'cajon_trabado', lento ? 0.25 : 0.5, 1);
      this.avisar(ctx, lento ? ruido.lento : ruido.trabado);
      ctx.bus.emit('subtitulo', { texto: this.def.cerrada, duracion: 3.4 });
      return;
    }
    const abrir = this.hacia === 0;
    const gesto = (lento ? this.clase.lento : this.clase.normal)[abrir ? 0 : 1];
    this.mover(ctx, abrir, gesto);
    this.avisar(ctx, lento ? ruido.lento : abrir ? ruido.abre : ruido.cierra);
    if (abrir && this.def.dice && !this.dicho) {
      this.dicho = true;
      const { dice } = this.def;
      ctx.programador.despues(gesto.dura + 0.35, () => {
        if (this.hacia === 1) ctx.bus.emit('subtitulo', { texto: dice, duracion: 4 });
        else this.dicho = false;
      });
    }
  }

  /** La palanca hace contacto: lo que lleva meses muerto alumbra un segundo. No agarra, y no vuelve a intentarlo. */
  private despertar(ctx: ContextoJuego, cuales: readonly string[]): void {
    const lamparas = ctx.nivel.lamparas.filter((l) => cuales.includes(l.id));
    this.sonar(ctx, 'chispa', 0.7, 0.9);
    this.avisar(ctx, CONFIG.ruido.mueble.abre);
    if (!this.desperto) {
      this.desperto = true;
      for (const [cuando, brillo] of DESTELLO)
        ctx.programador.despues(cuando, () => {
          for (const l of lamparas) l.recuerdo = brillo;
        });
      const ultima = lamparas[lamparas.length - 1];
      if (ultima) {
        const { x, y, z } = ultima.posicion;
        ctx.programador.despues(1.5, () => ctx.audio.reproducir('chispa', { posicion: { x, y, z }, volumen: 0.8, reverb: 0.6 }));
        ctx.bus.emit('sonido-relevante', { descripcion: 'los tubos zumban y se apagan', x, z });
      }
    }
    // El resorte la devuelve.
    ctx.programador.despues(1.6, () => {
      if (this.hacia === 1) this.mover(ctx, false, this.clase.normal[1]);
    });
  }

  private mover(ctx: ContextoJuego, abrir: boolean, gesto: Gesto): void {
    this.desde = this.valor;
    this.hacia = abrir ? 1 : 0;
    // A medio camino, el gesto dura lo que falta.
    this.avance = 0;
    this.gesto = { ...gesto, dura: gesto.dura * Math.max(0.25, Math.abs(this.hacia - this.desde)) };
    this.suena?.detener(0.06);
    this.suena = null;
    if (!gesto.alFinal) this.suena = this.sonar(ctx, gesto.id, gesto.volumen, gesto.tono);
  }

  private sonar(ctx: ContextoJuego, id: IdSonido, volumen: number, tono: number): FuenteSonido | null {
    const { x, y, z } = this.puntoInteraccion(this.p);
    return ctx.audio.reproducir(id, { posicion: { x, y, z }, volumen, tono, variacion: 0.03, reverb: 0.25 });
  }

  private avisar(ctx: ContextoJuego, intensidad: number): void {
    const { x, z } = this.puntoInteraccion(this.p);
    ctx.bus.emit('ruido', { x, z, intensidad, origen: 'puerta', causa: 'mueble', mano: this.mano });
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    if (!this.nodo || (this.valor === 0 && this.hacia === 0 && this.avance >= 1)) return;
    const { x, z } = ctx.jugador.posicion;
    const antes = this.valor;
    if (this.avance < 1 && this.gesto) {
      const sigue = Math.min(1, this.avance + dt / this.gesto.dura);
      const quiere = this.desde + (this.hacia - this.desde) * suave(sigue);
      this.valor = this.ceder(quiere, x, z);
      // Si estoy en medio, el gesto espera a que me aparte.
      if (this.valor === quiere) this.avance = sigue;
      if (this.avance >= 1) {
        const { gesto } = this;
        if (gesto.alFinal) this.sonar(ctx, gesto.id, gesto.volumen, gesto.tono);
        if (gesto.remate) this.sonar(ctx, gesto.remate.id, gesto.remate.volumen, gesto.remate.tono);
        if (this.def.despierta && this.hacia === 1) this.despertar(ctx, this.def.despierta);
      }
    } else {
      // Quieta y abierta: si paso contra ella, se queda donde la dejé.
      this.valor = this.ceder(this.valor, x, z);
      if (this.valor < 0.04) this.valor = this.hacia = 0;
    }
    if (this.valor !== antes) this.colocar();
  }

  /** Hasta dónde puede estar abierta sin meterse en el cuerpo de quien está en (x, z). */
  private ceder(valor: number, x: number, z: number): number {
    if (valor <= 0) return 0;
    if (this.modelo.clase === 'rueda' || this.modelo.clase === 'palanca') return valor;
    const r = CONFIG.radioJugador;
    const { p, caja } = this;
    const { nodo } = this;
    if (!nodo?.parent) return valor;
    nodo.parent.worldToLocal(p.set(x, 0, z)).sub(this.lugar);
    if (this.modelo.sale !== undefined) {
      if (p.x < caja.min.x - r || p.x > caja.max.x + r || p.z < caja.max.z) return valor;
      return Math.max(0, Math.min(valor, (p.z - r - caja.max.z) / this.modelo.sale));
    }
    const total = (this.modelo.gira * Math.PI) / 180;
    // La hoja cerrada apunta a un lado; abrirla la trae hacia el frente (+z).
    const lado = caja.min.x + caja.max.x < 0 ? -1 : 1;
    const largo = Math.max(-caja.min.x, caja.max.x);
    const d = Math.hypot(p.x, p.z);
    if (d > largo + r || d < 0.02) return valor;
    const cuerpo = Math.atan2(p.z, p.x * lado);
    const media = Math.asin(Math.min(1, r / d));
    const a = valor * total;
    if (Math.abs(a - cuerpo) >= media) return valor;
    // Se queda del lado en que ya estaba: o se cierra delante de mí, o se abre todo lo que da.
    const angulo = a < cuerpo ? cuerpo - media : cuerpo + media;
    return Math.max(0, Math.min(TOPE, angulo) / total);
  }

  private colocar(): void {
    const { nodo, modelo, caja } = this;
    if (!nodo) return;
    if (modelo.sale !== undefined) nodo.position.z = this.lugar.z + this.valor * modelo.sale;
    else if (modelo.clase === 'rueda') nodo.rotation.z = (this.valor * modelo.gira * Math.PI) / 180;
    else if (modelo.clase === 'palanca') nodo.rotation.x = (-this.valor * modelo.gira * Math.PI) / 180;
    else nodo.rotation.y = this.giro + ((this.valor * modelo.gira * Math.PI) / 180) * (caja.min.x + caja.max.x < 0 ? 1 : -1);
  }

  /** Al irme del piso: la zona de toque es mía (el modelo, no: lo suelta el catálogo), y cuelga de él, donde nadie más la busca. */
  destruir(): void {
    this.suena?.detener(0.02);
    this.zona?.geometry.dispose();
    this.zona = null;
    this.objeto.removeFromParent();
    this.nodo = null;
  }

  /** Otra vez cerrada (al cargar). */
  restablecer(): void {
    this.valor = this.desde = this.hacia = 0;
    this.avance = 1;
    this.gesto = null;
    this.probada = this.dicho = this.desperto = false;
    this.suena?.detener(0.02);
    this.suena = null;
    this.colocar();
  }
}

/** Las piezas que se abren de un mueble. Las que el mapa no nombra también se abren: solo que no dicen nada. */
export function partesDeMueble(mueble: Mueble, modelo: readonly ParteModelo[], def: Readonly<Record<string, DefParteMueble>>): ParteDeMueble[] {
  for (const nodo of Object.keys(def)) if (!modelo.some((p) => p.nodo === nodo)) throw new Error(`El mueble "${mueble.id ?? mueble.tipo}" nombra la pieza "${nodo}", que su modelo no tiene.`);
  const partes: ParteDeMueble[] = [];
  for (const p of modelo) partes.push(new ParteDeMueble(mueble, p, def[p.nodo] ?? {}, partes));
  return partes;
}
