// Aquí está EL ROCE (M31, prototipo, solo en F8): una botella vacía parada en el piso. Un objeto que suena si lo toco al pasar.
//
// La idea: que por dónde piso también sea una decisión. Lo que la hace justa:
// - Se ve y se puede rodear: no cierra el paso, no se atraviesa en una ruta obligada y no me frena.
// - Despacio (agachado, o escuchando) no se cae: tambalea, tintinea casi nada y la aparto. De pie, se cae y rueda.
// - Suena ELLA, no yo: el ruido sale de donde está la botella, con la misma escala de siempre. El Inquilino lo oye como cualquier
//   otra cosa del edificio y viene a ver; no me caza por eso, y si estoy al lado, el encuentro es el de siempre.
// - A él también le estorba: si tiene cuerpo y pasa por encima, la tumba, y ese aviso es para mí.
// Sin motor de física: una botella son dos cuentas (cómo se inclina y hacia dónde rueda), y quieta no cuesta nada.
// No se guarda. Al cambiar de piso, cargar o salir al menú se quita (el programador avisa).
import { Group, LatheGeometry, MathUtils, Mesh, MeshStandardMaterial, Vector2, Vector3 } from 'three';
import { crearMuestras, envolvente, fundidos, normalizar, ruido } from '../audio/sintesis/Sintetizador';
import type { FuenteSonido } from '../audio/FuenteSonido';
import type { OpcionesSonido } from '../audio/TiposAudio';
import { CONFIG } from '../config/ConfiguracionJuego';
import { resolverCirculo } from '../mundo/Colisiones';
import type { ContextoJuego } from '../nucleo/ContextoJuego';

/** Medio grosor y alto (m). Es la de gaseosa de litro. */
const RADIO = 0.041;
const ALTO = 0.31;
/** Lo que ocupa tumbada (m): entre su grosor y la mitad de su largo. */
const ACOSTADA = 0.074;
/** De aquí para arriba, al tocarla se cae (m/s): agachado voy a 0,9; caminando, a 1,85. A él, que arrastra un pie, se le cae casi siempre. */
const TUMBA = 1.2;
const EL_TUMBA = 0.5;
/** Lo que ella oiría, con cosas que ya existen: un cajón abierto despacio, un golpe en un tabique hueco y un cajón de pie. */
const RUIDO = { tintinea: CONFIG.ruido.mueble.lento, cae: CONFIG.ruido.golpe.hueco, rueda: CONFIG.ruido.mueble.abre };
/** Entre un tintineo y otro, por mucho que la siga rozando (s). */
const OTRO_ROCE = 0.9;
/** Rodando: lo que se frena (m/s²), y el radio de la curva que hace, porque el cuello es más delgado (m). */
const FRENO = 0.55;
const CURVA = 0.85;
/** El cuerpo de ella, a la altura del piso (m). */
const SU_PIE = 0.26;

/** El perfil: base, cuerpo, hombro, cuello y pico. */
const PERFIL: ReadonlyArray<readonly [r: number, y: number]> = [[0, 0.004], [0.034, 0], [0.041, 0.008], [0.041, 0.165], [0.036, 0.2], [0.019, 0.245], [0.0145, 0.262], [0.0135, 0.295], [0.0165, 0.297], [0.0165, 0.31], [0.0115, 0.31], [0.011, 0.27]];

type Fase = 'parada' | 'cayendo' | 'tumbada';
/** Cómo va alguien (m/s). */
interface Paso {
  readonly x: number;
  readonly z: number;
  readonly v: number;
}
/** Lo que hizo falta para armar los sonidos: el motor los reproduce como a los suyos. */
type Motor = { contexto: BaseAudioContext; sonar(b: AudioBuffer, o: OpcionesSonido): FuenteSonido };

const DOS_PI = Math.PI * 2;
/** Vidrio hueco: tres modos de la pared, que no son armónicos, y el aire de adentro que contesta grave. */
function vidrio(tasa: number, f: number, dura: number, aire: number): Float32Array {
  const modos = [[1, 1, 1], [2.32, 0.6, 0.62], [4.25, 0.3, 0.34], [6.63, 0.16, 0.2]] as const;
  return fundidos(normalizar(crearMuestras(dura, tasa, (t) => {
    let s = ruido() * envolvente(t, 0.0001, 0.0012) * 0.7 + Math.sin(DOS_PI * 176 * t) * envolvente(t, 0.002, 0.07) * aire;
    for (const [k, a, d] of modos) s += Math.sin(DOS_PI * f * k * t + k) * a * envolvente(t, 0.0002, d * dura * 0.3);
    return s;
  }), 0.8), tasa, 0.0002, 0.05);
}
/** Rueda sobre baldosa: el roce, y la costura del molde que pega una vez por vuelta. */
function rodando(tasa: number): Float32Array {
  let grave = 0;
  return fundidos(normalizar(crearMuestras(1.6, tasa, (t) => {
    grave += (ruido() - grave) * 0.09;
    const costura = Math.exp(-((t * 5.5) % 1) * 26);
    return grave * (0.55 + 0.45 * Math.sin(DOS_PI * 5.5 * t)) + Math.sin(DOS_PI * 1740 * t) * costura * 0.13 + Math.sin(DOS_PI * 176 * t) * costura * 0.25;
  }), 0.6), tasa, 0.02, 0.3);
}

class Botella {
  readonly raiz = new Group();
  fase: Fase = 'parada';
  /** Cuánto está inclinada (rad: 0 de pie) y hacia dónde (yaw). */
  private inclina = 0;
  private gira = 0;
  private hacia = 0;
  /** Tambaleo: lo que le queda. */
  private tiembla = 0;
  private reloj = 0;
  /** Hacia dónde apunta el pico. */
  private yaw = 0;
  /** Rodando: rapidez (m/s), rumbo (rad) y lo que ha dado vuelta. */
  private v = 0;
  private rumbo = 0;
  private vuelta = 0;
  private callada = 0;
  /** Me acaban de apartar: falta ver que no haya quedado dentro de un muro. */
  private apartada = false;
  private suena: FuenteSonido | null = null;
  /** De qué lado se va a rodar al caer: lo decide el sitio donde está, para que no dependa del cuadro en que la toco. */
  private readonly costado: number;

  constructor(geometria: LatheGeometry, material: MeshStandardMaterial, x: number, z: number, private readonly sonidos: Sonidos) {
    const malla = new Mesh(geometria, material);
    malla.castShadow = true;
    this.costado = Math.sin(x * 12.99 + z * 78.23) >= 0 ? 1 : -1;
    this.raiz.name = 'botella';
    this.raiz.add(malla);
    this.raiz.position.set(x, 0, z);
  }

  get quieta(): boolean {
    return this.fase !== 'cayendo' && this.tiembla <= 0 && this.v <= 0;
  }

  /** Alguien pasa: `(x, z)` su sitio, `radio` su cuerpo, `rapidez` a cuánto va y desde cuánto la tumba. Devuelve cuánto suena, o 0. */
  tocar(x: number, z: number, radio: number, { x: vx, z: vz, v: rapidez }: Paso, tumba: number, dt: number): number {
    const p = this.raiz.position;
    const dx = p.x - x;
    const dz = p.z - z;
    const d = Math.hypot(dx, dz);
    // Tumbada ocupa más de largo que de ancho: la mido por su centro, con un poco más de cuerpo.
    const cabe = radio + (this.fase === 'parada' ? RADIO : ACOSTADA);
    if (d >= cabe || rapidez < 0.05) return 0;
    // Nunca queda dentro de un cuerpo: la aparto, y se escurre de lado por el zapato en vez de ir siempre por delante.
    const hacia = (d > 1e-3 ? Math.atan2(dx, dz) : Math.atan2(vx, vz)) + (this.costado * rapidez * dt * 1.3) / cabe;
    const [nx, nz] = [Math.sin(hacia), Math.cos(hacia)];
    p.x = x + nx * cabe;
    p.z = z + nz * cabe;
    this.apartada = true;
    if (this.fase === 'cayendo') return 0;
    if (this.fase === 'parada' && rapidez >= tumba) {
      this.fase = 'cayendo';
      // Se va hacia donde la empujo.
      this.hacia = Math.atan2(vx * 0.7 + nx * rapidez * 0.3, vz * 0.7 + nz * rapidez * 0.3);
      this.inclina = 0.12;
      this.gira = 1.2 + rapidez * 0.8;
      this.v = Math.min(2.2, rapidez * 0.75);
      this.sonidos.vidrio(p, 0.5, 1.1);
      return RUIDO.cae;
    }
    if (this.fase === 'tumbada' && rapidez >= tumba) {
      const otra = this.v < 0.4;
      this.v = Math.max(this.v, Math.min(2, rapidez * 0.7));
      this.rumbo = Math.atan2(nx, nz);
      if (!otra) return 0;
      this.sonidos.vidrio(p, 0.35, 0.92);
      this.rodar();
      return RUIDO.rueda;
    }
    if (this.callada > 0) return 0;
    this.callada = OTRO_ROCE;
    this.tiembla = 1;
    this.hacia = Math.atan2(nx, nz);
    this.sonidos.vidrio(p, 0.12, 1.25);
    return RUIDO.tintinea;
  }

  private rodar(): void {
    this.suena?.detener(0.1);
    this.suena = this.sonidos.rueda(this.raiz.position, Math.min(0.5, this.v * 0.3), MathUtils.clamp(this.v * 0.6, 0.6, 1.3));
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    this.callada = Math.max(0, this.callada - dt);
    const p = this.raiz.position;
    // Entre el zapato y el muro, manda el muro: se queda en el rincón.
    if (this.apartada) resolverCirculo(p, this.fase === 'parada' ? RADIO : ACOSTADA, ctx.nivel.cajasCercanas(p.x, p.z));
    this.apartada = false;
    if (this.quieta) return;
    this.reloj += dt;
    if (this.fase === 'cayendo') {
      // Un péndulo al revés: arranca despacio y se desploma. En pasos cortos, igual a 30 que a 144 cuadros.
      const n = Math.ceil(dt * 240);
      for (let i = 0; i < n && this.inclina < Math.PI / 2; i++) {
        this.gira += Math.sin(this.inclina) * 62 * (dt / n);
        this.inclina += this.gira * (dt / n);
      }
      if (this.inclina >= Math.PI / 2) {
        this.inclina = Math.PI / 2;
        this.fase = 'tumbada';
        // Desde ahora mi sitio es su centro, no su base (se ve igual: ver `colocar`).
        p.x += Math.sin(this.hacia) * (ALTO / 2);
        p.z += Math.cos(this.hacia) * (ALTO / 2);
        // Rueda de costado: casi en cruz con la dirección en que cayó.
        this.rumbo = this.hacia + this.costado * 1.15;
        this.sonidos.vidrio(p, 0.85, 0.82);
        this.sonidos.vidrio(p, 0.4, 0.97, 0.11);
        this.sonidos.vidrio(p, 0.2, 1.06, 0.19);
        this.rodar();
      }
    } else if (this.fase === 'tumbada' && this.v > 0) {
      const paso = this.v * dt;
      p.x += Math.sin(this.rumbo) * paso;
      p.z += Math.cos(this.rumbo) * paso;
      this.vuelta += paso / RADIO;
      this.rumbo += paso / CURVA;
      const antes = { x: p.x, z: p.z };
      if (resolverCirculo(p, ACOSTADA, ctx.nivel.cajasCercanas(p.x, p.z))) {
        // Contra algo: vuelve, con mucho menos.
        if (this.v > 0.35) this.sonidos.vidrio(p, Math.min(0.5, this.v * 0.4), 0.9);
        this.rumbo = Math.atan2(p.x - antes.x, p.z - antes.z);
        this.v *= 0.35;
      }
      this.v = Math.max(0, this.v - FRENO * dt);
      if (this.v === 0) this.suena?.detener(0.25);
    }
    if (this.tiembla > 0) this.tiembla = Math.max(0, this.tiembla - dt / 1.1);
    this.colocar(dt);
  }

  private colocar(dt: number): void {
    const { raiz } = this;
    const [malla] = raiz.children;
    const acostada = this.fase === 'tumbada';
    const t = this.tiembla;
    const angulo = this.fase === 'parada' ? Math.sin(this.reloj * 19) * 0.11 * t * t : this.inclina;
    if (!acostada) this.yaw = this.hacia;
    else {
      // Se atraviesa a hacia donde rueda, por el lado que le quede más cerca.
      const falta = Math.atan2(Math.sin(this.rumbo + Math.PI / 2 - this.yaw), Math.cos(this.rumbo + Math.PI / 2 - this.yaw));
      this.yaw += (Math.abs(falta) > Math.PI / 2 ? falta - Math.sign(falta) * Math.PI : falta) * (1 - Math.exp(-6 * dt));
    }
    raiz.rotation.y = this.yaw;
    malla.rotation.set(angulo, 0, 0);
    // Se apoya en su propio grosor.
    malla.position.set(0, Math.sin(Math.abs(angulo)) * RADIO, acostada ? -ALTO / 2 : 0);
    malla.rotateY(this.vuelta);
  }

  callar(): void {
    this.suena?.detener(0.05);
    this.suena = null;
  }
}

/** Los sonidos de la botella: hechos aquí (nada grabado) y tocados por el motor, con su sitio y su eco. */
class Sonidos {
  private readonly toques: AudioBuffer[];
  private readonly roce: AudioBuffer;
  constructor(private readonly motor: Motor) {
    const { sampleRate } = motor.contexto;
    const buffer = (m: Float32Array): AudioBuffer => {
      const b = motor.contexto.createBuffer(1, m.length, sampleRate);
      b.getChannelData(0).set(m);
      return b;
    };
    this.toques = [0, 1, 2].map((v) => buffer(vidrio(sampleRate, 2050 + v * 130, 0.55 + v * 0.05, 0.35)));
    this.roce = buffer(rodando(sampleRate));
  }
  vidrio(p: Vector3, volumen: number, tono: number, retraso = 0): void {
    this.motor.sonar(this.toques[Math.floor(Math.random() * this.toques.length)], { posicion: { x: p.x, y: 0.05, z: p.z }, volumen, tono, variacion: 0.03, reverb: 0.35, retraso, distanciaReferencia: 1.2 });
  }
  rueda(p: Vector3, volumen: number, tono: number): FuenteSonido {
    return this.motor.sonar(this.roce, { posicion: { x: p.x, y: 0.05, z: p.z }, volumen, tono, reverb: 0.3, distanciaReferencia: 1.2 });
  }
}

export interface JuegoConRoce {
  readonly estado: string;
  readonly ctx: ContextoJuego;
}

export class Roce {
  private botellas: Botella[] = [];
  private sonidos: Sonidos | null = null;
  private geometria: LatheGeometry | null = null;
  private material: MeshStandardMaterial | null = null;
  private aviso: number | null = null;
  private soltar: (() => void) | null = null;
  private antes = -1;
  private readonly mio = new Vector3();
  private readonly suyo = new Vector3();

  constructor(private readonly juego: JuegoConRoce) {}

  /** La sección de F8. */
  seccion(boton: (texto: string, alPulsar: () => void) => HTMLButtonElement, cerrar: () => void): HTMLElement[] {
    const titulo = document.createElement('h3');
    titulo.textContent = 'Lo que suena si lo rozas (prototipo)';
    const lista = document.createElement('div');
    lista.className = 'creador__lista';
    const poner = boton('Poner una botella delante de mí', () => {
      if (this.poner()) cerrar();
    });
    const quitar = boton('Quitar las botellas', () => this.quitar());
    poner.dataset.roce = 'poner';
    quitar.dataset.roce = 'quitar';
    lista.append(poner, quitar);
    const nota = document.createElement('p');
    nota.className = 'creador__vivas';
    nota.textContent = 'Pásale por encima caminando, y luego agachado. De pie se cae, rueda y él la oye; agachado, casi nada. Si él la tumba, lo oyes tú. No se guarda y se quita al cambiar de piso.';
    return [titulo, lista, nota];
  }

  /** Delante de mí, donde quepa: a un paso largo, o más cerca si hay algo en medio. Devuelve si cupo. */
  poner(lejos = 1.5): boolean {
    const { ctx } = this.juego;
    const { x, z } = ctx.jugador.posicion;
    const { yaw } = ctx.jugador;
    for (let d = lejos; d >= 0.6; d -= 0.15) {
      const p = { x: x - Math.sin(yaw) * d, z: z - Math.cos(yaw) * d };
      if (this.libre(p, ctx)) return this.ponerEn(p.x, p.z);
    }
    return false;
  }

  private libre(p: { x: number; z: number }, ctx: ContextoJuego): boolean {
    const { rejilla } = ctx.nivel;
    const gx = rejilla.aCelda(p.x);
    const gy = rejilla.aCelda(p.z);
    return rejilla.esTransitable(gx, gy) && !rejilla.esPuerta(gx, gy) && !resolverCirculo({ ...p }, RADIO * 2, ctx.nivel.cajasCercanas(p.x, p.z));
  }

  ponerEn(x: number, z: number): boolean {
    const { ctx } = this.juego;
    this.sonidos ??= new Sonidos(ctx.audio as unknown as Motor);
    this.geometria ??= new LatheGeometry(PERFIL.map(([r, y]) => new Vector2(r, y)), 20);
    this.material ??= new MeshStandardMaterial({ color: 0x24412c, roughness: 0.16, metalness: 0.05, transparent: true, opacity: 0.82 });
    const b = new Botella(this.geometria, this.material, x, z, this.sonidos);
    this.botellas.push(b);
    ctx.escena.add(b.raiz);
    this.enganchar();
    return true;
  }

  /** Un cuadro mío por cada uno del juego, con su reloj: en pausa no pasa nada. */
  private enganchar(): void {
    if (this.soltar) return;
    const { escena, programador } = this.juego.ctx;
    this.antes = programador.ahora;
    this.mio.copy(this.juego.ctx.jugador.posicion);
    this.suyo.copy(this.juego.ctx.entidad.posicion);
    const anterior = escena.onBeforeRender;
    let puesto = true;
    const cada: typeof anterior = (...a) => {
      anterior.apply(escena, a);
      if (puesto) this.cuadro();
    };
    escena.onBeforeRender = cada;
    this.soltar = () => {
      puesto = false;
      if (escena.onBeforeRender === cada) escena.onBeforeRender = anterior;
    };
    this.aviso = programador.limpiarDespues(Infinity, () => {
      this.aviso = null;
      this.quitar();
    });
  }

  private cuadro(): void {
    const { ctx, estado } = this.juego;
    const { ahora } = ctx.programador;
    const dt = Math.min(0.05, Math.max(0, ahora - this.antes));
    this.antes = ahora;
    if (dt === 0 || estado !== 'jugando') return;
    const { jugador, entidad } = ctx;
    const yo = this.andar(this.mio, jugador.posicion, dt);
    const ella = this.andar(this.suyo, entidad.posicion, dt);
    for (const b of this.botellas) {
      const { x, z } = b.raiz.position;
      if (!jugador.refugio) {
        const suena = b.tocar(jugador.posicion.x, jugador.posicion.z, CONFIG.radioJugador, yo, TUMBA, dt);
        // Suena la botella, no yo: sin `mano` ni origen «jugador», él viene a ver qué fue, como con cualquier ruido del edificio.
        if (suena > 0) ctx.bus.emit('ruido', { x, z, intensidad: suena, origen: 'entorno', causa: 'otro' });
      }
      // Él la tumba: no se oye a sí mismo (no hay `ruido`), pero yo sí, y quien juega sin sonido lo lee.
      if (entidad.fisica && b.tocar(entidad.posicion.x, entidad.posicion.z, SU_PIE, ella, EL_TUMBA, dt) >= RUIDO.rueda) ctx.bus.emit('sonido-relevante', { descripcion: 'una botella rueda', x, z });
      b.actualizar(dt, ctx);
    }
  }

  /** A cuánto va alguien (m/s), por lo que se movió. Un salto (me teletransportan, ella sale del muro) no es andar. */
  private andar(antes: Vector3, ahora: Vector3, dt: number): Paso {
    const x = (ahora.x - antes.x) / dt;
    const z = (ahora.z - antes.z) / dt;
    antes.copy(ahora);
    const v = Math.hypot(x, z);
    return v > 8 ? { x: 0, z: 0, v: 0 } : { x, z, v };
  }

  /** Como si nunca hubieran estado. */
  quitar(): void {
    this.soltar?.();
    this.soltar = null;
    if (this.aviso !== null) this.juego.ctx.programador.cancelar(this.aviso);
    this.aviso = null;
    for (const b of this.botellas) {
      b.callar();
      b.raiz.removeFromParent();
    }
    this.botellas = [];
    this.geometria?.dispose();
    this.material?.dispose();
    this.geometria = this.material = null;
  }
}
