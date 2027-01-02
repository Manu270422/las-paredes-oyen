// Aquí está UN objeto suelto (M31, y desde M39 se recoge y se lanza): una botella vacía o una lata. Sin motor de física: son unas pocas
// cuentas (cómo se inclina, hacia dónde rueda y, en el aire, un tiro parabólico), y quieto no cuesta nada.
//
// - Se ve y se puede rodear: no cierra el paso y no me frena.
// - Despacio (agachado, o escuchando) no se cae: tambalea, suena casi nada y lo aparto. De pie, se cae y rueda.
// - En el aire choca con muros, puertas (también la hoja abierta), muebles y techo. La botella se rompe; la lata rebota; en algo blando,
//   ni lo uno ni lo otro.
// - Nada lo pasa al otro lado de nada (CX-53): ni lanzarlo pegado a una puerta, ni patearlo contra ella. Lo muevo a pasos cortos.
import { Color, Float32BufferAttribute, Group, LatheGeometry, MathUtils, Mesh, MeshStandardMaterial, Quaternion, Vector2, Vector3 } from 'three';
import type { FuenteSonido } from '../../audio/FuenteSonido';
import { CONFIG } from '../../config/ConfiguracionJuego';
import { crearZonaToque, vincular, type Interactuable } from '../../interaccion/Interactuable';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { puntoDentro, resolverCirculo } from '../Colisiones';
import type { TipoSuelto } from '../datos/TiposMapa';
import type { SonidosSueltos, Toque } from './SonidosSueltos';

/** Lo que distingue a uno de otro. Medidas en metros. */
interface Clase {
  readonly radio: number;
  readonly alto: number;
  /** Lo que ocupa tumbado: entre su grosor y la mitad de su largo. */
  readonly acostado: number;
  readonly toque: Toque;
  /** El tono de sus golpes. */
  readonly tono: number;
  readonly seRompe: boolean;
  /** Lo que ella oiría. `golpe`: al caer lanzado; en cada rebote, la mitad. */
  readonly ruido: { readonly tintinea: number; readonly cae: number; readonly rueda: number; readonly golpe: number };
  readonly recoger: string;
  readonly rueda: string;
  readonly choca: string;
  /** El perfil, de abajo arriba: radio, altura y color. */
  readonly perfil: ReadonlyArray<readonly [r: number, y: number, color: number]>;
}

const VERDE = 0xffffff;
const CHAPA = 0x8d8a82;
const ETIQUETA = 0x7a2a1e;
// Los ruidos salen de cosas que ya existen: un cajón abierto despacio, un golpe en un tabique hueco y un cajón de pie. (`PURE`: así la
// versión publicada, que no usa nada de esto, lo quita entero.)
export const CLASES: Readonly<Record<TipoSuelto, Clase>> = /*@__PURE__*/ clases();
function clases(): Record<TipoSuelto, Clase> {
  const { mueble, golpe } = CONFIG.ruido;
  return {
    // La de gaseosa de litro. Al romperse se oye en todo el piso, y no vuelve.
    botella: {
      radio: 0.041, alto: 0.31, acostado: 0.074, toque: 'vidrio', tono: 1, seRompe: true,
      ruido: { tintinea: mueble.lento, cae: golpe.hueco, rueda: mueble.abre, golpe: 0.8 },
      recoger: 'Recoger la botella', rueda: 'una botella rueda', choca: 'vidrio que se rompe',
      perfil: [[0, 0.004, VERDE], [0.034, 0, VERDE], [0.041, 0.008, VERDE], [0.041, 0.165, VERDE], [0.036, 0.2, VERDE], [0.019, 0.245, VERDE], [0.0145, 0.262, VERDE], [0.0135, 0.295, VERDE], [0.0165, 0.297, VERDE], [0.0165, 0.31, VERDE], [0.0115, 0.31, VERDE], [0.011, 0.27, VERDE]],
    },
    // De conserva, vacía. Suena menos y se puede volver a recoger.
    lata: {
      radio: 0.037, alto: 0.108, acostado: 0.045, toque: 'lata', tono: 1, seRompe: false,
      ruido: { tintinea: mueble.lento, cae: mueble.abre, rueda: mueble.trabado, golpe: 0.58 },
      recoger: 'Recoger la lata', rueda: 'una lata rueda', choca: 'una lata golpea el piso',
      perfil: [[0, 0.004, CHAPA], [0.034, 0.002, CHAPA], [0.037, 0, CHAPA], [0.037, 0.008, CHAPA], [0.0355, 0.01, CHAPA], [0.0355, 0.012, ETIQUETA], [0.0355, 0.094, ETIQUETA], [0.0355, 0.096, CHAPA], [0.037, 0.1, CHAPA], [0.037, 0.108, CHAPA], [0.034, 0.108, CHAPA], [0.034, 0.012, 0x4a463e], [0, 0.012, 0x4a463e]],
    },
  };
}

/** De aquí para arriba, al tocarlo se cae (m/s): agachado voy a 0,9; caminando, a 1,85. */
export const TUMBA = 1.2;
/** Entre un tintineo y otro, por mucho que lo siga rozando (s). */
const OTRO_ROCE = 0.9;
/** Rodando: lo que se frena (m/s²), y el radio de la curva que hace, porque el cuello es más delgado (m). */
const FRENO = 0.55;
const CURVA = 0.85;
/** En el aire: la gravedad (m/s²), cada cuánto miro si choca (s) y lo que conserva la lata al rebotar. */
const GRAVEDAD = 9.8;
const PASO = 1 / 240;
const REBOTE = 0.34;
/** Un sofá, una cama o un muro con colchones se tragan el golpe: lo que conserva ahí. */
const REBOTE_BLANDO = 0.08;
/** De a cuánto lo corro por el piso (m). Una hoja cerrada mide 7 cm: de un solo empujón largo quedaría del otro lado. */
const TRAMO = 0.02;
/** Lo que tarda en acomodarse tumbado cuando deja de rebotar (s). */
const ASIENTA = 0.14;
/** Más despacio que esto (m/s) ya no rebota: se queda. Y contra algo de lado, ni se nota. */
const SE_QUEDA = 1.1;
const ROZA = 0.35;
/** En el aire va dando vueltas: ocupa algo más que de pie (m). */
export const HOLGURA = 0.02;
/** El cuerpo de ella, para lo que llega por el aire (m). */
const CUERPO = { radio: 0.3, alto: 2.1 };

export type Fase = 'parado' | 'cayendo' | 'tumbado' | 'enMano' | 'aire' | 'roto';
/** Cómo va alguien (m/s). */
export interface Paso {
  readonly x: number;
  readonly z: number;
  readonly v: number;
}
/** Contra qué dio en el aire. */
export type Choque = 'algo' | 'piso' | 'ella';
/** Con qué tropieza: hacia dónde lo devuelve, y dónde queda si lo saco de ahí. */
export interface Tope {
  readonly nx: number;
  readonly nz: number;
  readonly x: number;
  readonly z: number;
}

/** La malla, una por clase y por piso. */
export function modeloSuelto(tipo: TipoSuelto): { geometria: LatheGeometry; material: MeshStandardMaterial } {
  const { perfil } = CLASES[tipo];
  const giros = 18;
  const geometria = new LatheGeometry(perfil.map(([r, y]) => new Vector2(r, y)), giros);
  if (tipo === 'botella') return { geometria, material: new MeshStandardMaterial({ color: 0x24412c, roughness: 0.16, metalness: 0.05, transparent: true, opacity: 0.82 }) };
  const color: number[] = [];
  const c = new Color();
  for (let i = 0; i <= giros; i++)
    for (const [, y, tono] of perfil) {
      // Óxido y mugre a manchas.
      const mancha = 0.72 + 0.28 * Math.sin(i * 1.7 + y * 60) * Math.sin(i * 0.6 + 2);
      c.set(tono).multiplyScalar(mancha);
      color.push(c.r, c.g, c.b);
    }
  geometria.setAttribute('color', new Float32BufferAttribute(color, 3));
  return { geometria, material: new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.55 }) };
}

/** Lo que un objeto suelto le pide a quien los lleva a todos. */
export interface Dueno {
  readonly sonidos: SonidosSueltos;
  readonly tengoLaMano: boolean;
  tomar(s: Suelto, ctx: ContextoJuego): void;
  /** Lo que frena a algo en el aire a esa altura. */
  choca(x: number, y: number, z: number, radio: number, ctx: ContextoJuego): Tope | null;
  /** Sobre qué cae ahí algo que viene de esa altura (m): el piso, o la tapa de un mueble. */
  suelo(x: number, y: number, z: number, ctx: ContextoJuego): number;
  /** ¿Lo último con lo que dio es blando? */
  readonly enBlando: boolean;
}

export class Suelto implements Interactuable {
  readonly id: string;
  readonly raiz = new Group();
  readonly clase: Clase;
  fase: Fase = 'parado';
  /** Cuánto está inclinado (rad: 0 de pie) y hacia dónde (yaw). */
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
  private silencio = 0;
  /** En el aire: cómo va y cuántas veces ha rebotado. */
  private readonly va = new Vector3();
  rebotes = 0;
  /** Lo acaban de apartar: falta ver por dónde pudo irse. */
  private apartado = false;
  /** El último sitio donde de verdad cupo: de ahí sale cualquier empujón. */
  private readonly cupo = new Vector2();
  /** Acaba de empezar a caerse: falta ver hacia dónde tiene sitio. */
  private sinRumbo = false;
  /** Cómo venía girando en el aire, y lo que le falta para quedar tumbado del todo (1 a 0). */
  private readonly venia = new Quaternion();
  private asienta = 0;
  private suena: FuenteSonido | null = null;
  /** De qué lado se va a rodar al caer: lo decide el sitio donde está, para que no dependa del cuadro en que lo toco. */
  private costado = 1;
  readonly malla: Mesh;

  constructor(
    readonly tipo: TipoSuelto,
    numero: number,
    modelo: { geometria: LatheGeometry; material: MeshStandardMaterial },
    private readonly dueno: Dueno,
    /** Dónde empieza (m), o null si no es del mapa. */
    readonly sitio: { readonly x: number; readonly y: number; readonly z: number } | null,
  ) {
    this.id = `suelto${numero}`;
    this.clase = CLASES[tipo];
    this.malla = new Mesh(modelo.geometria, modelo.material);
    this.malla.castShadow = true;
    this.raiz.name = tipo;
    const zona = crearZonaToque(0.17);
    zona.position.y = this.clase.alto / 2;
    this.raiz.add(this.malla, zona);
    vincular(this.raiz, this);
  }

  // --- Interactuable ---
  get objeto(): Group {
    return this.raiz;
  }

  get activo(): boolean {
    return this.raiz.visible && !this.dueno.tengoLaMano && (this.fase === 'parado' || this.fase === 'tumbado');
  }

  texto(): string {
    return this.clase.recoger;
  }

  interactuar(ctx: ContextoJuego): void {
    this.dueno.tomar(this, ctx);
  }

  puntoInteraccion(destino: Vector3): Vector3 {
    destino.copy(this.raiz.position);
    destino.y += this.fase === 'parado' ? this.clase.alto / 2 : this.clase.radio;
    return destino;
  }

  // --- En el piso ---
  /** De pie en un sitio, como nuevo. */
  parar(x: number, y: number, z: number): void {
    this.callar();
    this.fase = 'parado';
    this.inclina = this.gira = this.tiembla = this.v = this.vuelta = this.silencio = this.rebotes = this.asienta = 0;
    this.apartado = this.sinRumbo = false;
    this.cupo.set(x, z);
    this.costado = Math.sin(x * 12.99 + z * 78.23) >= 0 ? 1 : -1;
    this.raiz.visible = true;
    this.raiz.position.set(x, y, z);
    this.colocar(0);
  }

  get quieto(): boolean {
    return this.fase !== 'cayendo' && this.fase !== 'aire' && this.tiembla <= 0 && this.v <= 0 && this.asienta <= 0;
  }

  /** Alguien pasa: `(x, z)` su sitio, `radio` su cuerpo, `paso` a cuánto va y desde cuánto lo tumba. Devuelve cuánto suena, o 0. */
  tocar(x: number, z: number, radio: number, { x: vx, z: vz, v: rapidez }: Paso, tumba: number, dt: number): number {
    const p = this.raiz.position;
    const { ruido: suenan, toque, tono } = this.clase;
    // Encima de un mueble, en el aire, en la mano o roto, nadie lo pisa.
    if (p.y > 0.05 || (this.fase !== 'parado' && this.fase !== 'cayendo' && this.fase !== 'tumbado')) return 0;
    const dx = p.x - x;
    const dz = p.z - z;
    const d = Math.hypot(dx, dz);
    // Tumbado ocupa más de largo que de ancho: lo mido por su centro, con un poco más de cuerpo.
    const cabe = radio + (this.fase === 'parado' ? this.clase.radio : this.clase.acostado);
    if (d >= cabe || rapidez < 0.05) return 0;
    // Nunca queda dentro de un cuerpo: lo aparto, y se escurre de lado por el zapato en vez de ir siempre por delante.
    const hacia = (d > 1e-3 ? Math.atan2(dx, dz) : Math.atan2(vx, vz)) + (this.costado * rapidez * dt * 1.3) / cabe;
    const [nx, nz] = [Math.sin(hacia), Math.cos(hacia)];
    p.x = x + nx * cabe;
    p.z = z + nz * cabe;
    this.apartado = true;
    if (this.fase === 'cayendo') return 0;
    if (this.fase === 'parado' && rapidez >= tumba) {
      this.fase = 'cayendo';
      this.sinRumbo = true;
      // Se va hacia donde lo empujo.
      this.hacia = Math.atan2(vx * 0.7 + nx * rapidez * 0.3, vz * 0.7 + nz * rapidez * 0.3);
      this.inclina = 0.12;
      this.gira = 1.2 + rapidez * 0.8;
      this.v = Math.min(2.2, rapidez * 0.75);
      this.dueno.sonidos.toque(toque, p, 0.5, 1.1 * tono);
      return suenan.cae;
    }
    if (this.fase === 'tumbado' && rapidez >= tumba) {
      const otra = this.v < 0.4;
      this.v = Math.max(this.v, Math.min(2, rapidez * 0.7));
      this.rumbo = Math.atan2(nx, nz);
      if (!otra) return 0;
      this.dueno.sonidos.toque(toque, p, 0.35, 0.92 * tono);
      this.rodar();
      return suenan.rueda;
    }
    if (this.silencio > 0) return 0;
    this.silencio = OTRO_ROCE;
    this.tiembla = 1;
    this.hacia = Math.atan2(nx, nz);
    this.dueno.sonidos.toque(toque, p, 0.12, 1.25 * tono);
    return suenan.tintinea;
  }

  private rodar(): void {
    this.suena?.detener(0.1);
    this.suena = this.dueno.sonidos.rueda(this.raiz.position, Math.min(0.5, this.v * 0.3), MathUtils.clamp(this.v * 0.6, 0.6, 1.3) * (this.clase.toque === 'lata' ? 1.5 : 1));
  }

  // --- En la mano y en el aire ---
  /** Lo tengo cogido: `p`, su centro; `q`, cómo está girado (su eje es +y). */
  llevar(p: Vector3, q: Quaternion): void {
    this.raiz.position.copy(p);
    this.raiz.quaternion.copy(q);
    this.malla.rotation.set(0, 0, 0);
    this.malla.position.set(0, -this.clase.alto / 2, 0);
  }

  tomado(): void {
    this.callar();
    this.fase = 'enMano';
    this.v = this.tiembla = 0;
  }

  lanzar(desde: Vector3, va: Vector3): void {
    this.fase = 'aire';
    this.rebotes = 0;
    this.raiz.position.copy(desde);
    this.va.copy(va);
    // Más fuerte, más vueltas.
    this.gira = -(5 + Math.random() * 3 + va.length() * 0.55);
    this.ladea = (Math.random() - 0.5) * 3;
  }
  private ladea = 0;

  /** Un trozo de vuelo. Devuelve contra qué dio, si dio con algo. */
  volar(dt: number, ctx: ContextoJuego): Choque | null {
    const p = this.raiz.position;
    const { va, clase } = this;
    const radio = clase.radio + HOLGURA;
    this.raiz.rotateX(this.gira * dt);
    this.raiz.rotateZ(this.ladea * dt);
    const n = Math.max(1, Math.ceil(dt / PASO));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const antes = p.y;
      va.y -= GRAVEDAD * h;
      p.addScaledVector(va, h);
      const { entidad } = ctx;
      if (entidad.fisica && this.rebotes === 0 && p.y - entidad.posicion.y < CUERPO.alto && Math.hypot(p.x - entidad.posicion.x, p.z - entidad.posicion.z) < CUERPO.radio + radio) {
        // Le rebota en el cuerpo y cae a sus pies: no la atraviesa.
        this.golpe = va.length();
        va.multiplyScalar(-0.16);
        return 'ella';
      }
      if (p.y > CONFIG.alturaTecho - radio) {
        p.y = CONFIG.alturaTecho - radio;
        this.golpe = Math.abs(va.y);
        va.y = -this.golpe * REBOTE;
        return 'algo';
      }
      const muro = this.dueno.choca(p.x, p.y, p.z, radio, ctx);
      if (muro) {
        // Queda del lado de acá, justo tocándolo.
        p.x = muro.x;
        p.z = muro.z;
        // (Si ya se iba, solo lo estaba rozando.)
        const contra = va.x * muro.nx + va.z * muro.nz;
        if (contra < 0) {
          const { enBlando } = this.dueno;
          const vuelve = 1 + (enBlando ? REBOTE_BLANDO : REBOTE);
          va.x -= vuelve * contra * muro.nx;
          va.z -= vuelve * contra * muro.nz;
          this.golpe = -contra;
          // De refilón o ya sin fuerza, resbala: ni suena otra vez ni se rompe.
          if (this.golpe > ROZA) {
            va.multiplyScalar(enBlando ? 0.45 : 0.8);
            return 'algo';
          }
        }
      }
      const suelo = this.dueno.suelo(p.x, antes, p.z, ctx);
      if (p.y - radio <= suelo && va.y < 0) {
        p.y = suelo + radio;
        this.golpe = -va.y;
        return 'piso';
      }
    }
    return null;
  }
  /** Lo duro que fue el último golpe (m/s), de frente contra lo que dio. */
  golpe = 0;

  /** Lo que lleva de rapidez (m/s). */
  get impulso(): number {
    return this.va.length();
  }

  /** Dio en el piso: rebota si todavía trae fuerza; si no, se queda tumbado y rueda lo que le quede. */
  tocarPiso(): void {
    const { va, raiz, clase } = this;
    const { enBlando } = this.dueno;
    this.rebotes++;
    if (!enBlando && -va.y > SE_QUEDA && this.rebotes < 5) {
      va.y = -va.y * REBOTE;
      va.x *= 0.62;
      va.z *= 0.62;
      // Cada golpe le cambia el giro: de punta, de lado, casi nunca igual.
      this.gira = MathUtils.clamp(this.gira * -(0.45 + Math.random() * 0.5) + (Math.random() - 0.5) * 7, -13, 13);
      this.ladea = (Math.random() - 0.5) * 9;
      return;
    }
    const suelo = Math.max(0, raiz.position.y - clase.radio - 0.02);
    this.fase = 'tumbado';
    this.inclina = Math.PI / 2;
    this.rumbo = Math.atan2(va.x, va.z);
    this.yaw = this.rumbo + Math.PI / 2;
    // Encima de una mesa no sigue rodando: se caería. Y en algo blando se hunde donde da.
    this.v = suelo > 0.05 || enBlando ? 0 : Math.min(1.4, Math.hypot(va.x, va.z) * 0.7);
    raiz.position.y = suelo;
    this.cupo.set(raiz.position.x, raiz.position.z);
    // Del giro que traía a quedar tumbado, va; no salta.
    this.venia.copy(raiz.quaternion).multiply(this.malla.quaternion);
    this.asienta = 1;
    raiz.quaternion.identity();
    this.colocar(0);
    if (this.v > 0.3) this.rodar();
  }

  romper(): void {
    this.callar();
    this.fase = 'roto';
    this.raiz.visible = false;
  }

  // --- Cada cuadro ---
  actualizar(dt: number, ctx: ContextoJuego): void {
    this.silencio = Math.max(0, this.silencio - dt);
    if (this.fase === 'enMano' || this.fase === 'aire' || this.fase === 'roto') return;
    const p = this.raiz.position;
    const { sonidos } = this.dueno;
    const { toque, tono, radio, alto, acostado } = this.clase;
    // Entre el zapato y el muro, manda el muro: se queda en el rincón.
    if (this.apartado) this.correr(this.fase === 'parado' ? radio : acostado, ctx);
    this.apartado = false;
    if (this.quieto) return;
    this.reloj += dt;
    if (this.asienta > 0) this.asienta = Math.max(0, this.asienta - dt / ASIENTA);
    if (this.fase === 'cayendo') {
      if (this.sinRumbo) this.caerDondeQuepa(ctx);
      // Un péndulo al revés: arranca despacio y se desploma. En pasos cortos, igual a 30 que a 144 cuadros.
      const n = Math.ceil(dt * 240);
      for (let i = 0; i < n && this.inclina < Math.PI / 2; i++) {
        this.gira += Math.sin(this.inclina) * 62 * (dt / n);
        this.inclina += this.gira * (dt / n);
      }
      if (this.inclina >= Math.PI / 2) {
        this.inclina = Math.PI / 2;
        this.fase = 'tumbado';
        // Desde ahora mi sitio es su centro, no su base (se ve igual: ver `colocar`).
        p.x += Math.sin(this.hacia) * (alto / 2);
        p.z += Math.cos(this.hacia) * (alto / 2);
        this.correr(acostado, ctx);
        // Rueda de costado: casi en cruz con la dirección en que cayó.
        this.rumbo = this.hacia + this.costado * 1.15;
        sonidos.toque(toque, p, 0.85, 0.82 * tono);
        sonidos.toque(toque, p, 0.4, 0.97 * tono, 0.11);
        sonidos.toque(toque, p, 0.2, 1.06 * tono, 0.19);
        this.rodar();
      }
    } else if (this.fase === 'tumbado' && this.v > 0) {
      const paso = this.v * dt;
      p.x += Math.sin(this.rumbo) * paso;
      p.z += Math.cos(this.rumbo) * paso;
      this.vuelta += paso / radio;
      this.rumbo += paso / CURVA;
      const antes = { x: p.x, z: p.z };
      if (this.correr(acostado, ctx)) {
        // Contra algo: vuelve, con mucho menos.
        if (this.v > 0.35) sonidos.toque(toque, p, Math.min(0.5, this.v * 0.4), 0.9 * tono);
        this.rumbo = Math.atan2(p.x - antes.x, p.z - antes.z);
        this.v *= 0.35;
      }
      this.v = Math.max(0, this.v - FRENO * dt);
      if (this.v === 0) this.suena?.detener(0.25);
    }
    if (this.tiembla > 0) this.tiembla = Math.max(0, this.tiembla - dt / 1.1);
    this.colocar(dt);
  }

  /** De donde cupo hasta donde lo empujaron, sin cruzar nada. Devuelve si algo lo frenó. */
  private correr(radio: number, ctx: ContextoJuego): boolean {
    const { cupo } = this;
    const p = this.raiz.position;
    const [dx, dz] = [p.x - cupo.x, p.z - cupo.y];
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / TRAMO));
    const cajas = ctx.nivel.cajasCercanas(cupo.x, cupo.y);
    let freno = false;
    p.x = cupo.x;
    p.z = cupo.y;
    for (let i = 0; i < n; i++) {
      p.x += dx / n;
      p.z += dz / n;
      freno = resolverCirculo(p, radio, cajas) || freno;
    }
    cupo.set(p.x, p.z);
    return freno;
  }

  /** Se cae hacia donde lo empujan o, si ahí hay una puerta, un muro o un mueble, hacia el lado libre que le quede más cerca. */
  private caerDondeQuepa(ctx: ContextoJuego): void {
    this.sinRumbo = false;
    const p = this.raiz.position;
    const { alto, radio } = this.clase;
    const cajas = ctx.nivel.cajasCercanas(p.x, p.z);
    const cabe = (hacia: number): boolean => {
      for (let d = alto * 0.25; d <= alto; d += alto * 0.25) if (puntoDentro(p.x + Math.sin(hacia) * d, p.z + Math.cos(hacia) * d, cajas, radio * 0.5)) return false;
      return true;
    };
    for (let giro = 0; giro < Math.PI; giro += 0.35)
      for (const lado of [this.costado, -this.costado]) {
        if (!cabe(this.hacia + giro * lado)) continue;
        this.hacia += giro * lado;
        return;
      }
  }

  private colocar(dt: number): void {
    const { raiz, malla } = this;
    const acostado = this.fase === 'tumbado';
    const t = this.tiembla;
    const angulo = this.fase === 'parado' ? Math.sin(this.reloj * 19) * 0.11 * t * t : this.inclina;
    if (!acostado) this.yaw = this.hacia;
    else {
      // Se atraviesa a hacia donde rueda, por el lado que le quede más cerca.
      const falta = Math.atan2(Math.sin(this.rumbo + Math.PI / 2 - this.yaw), Math.cos(this.rumbo + Math.PI / 2 - this.yaw));
      this.yaw += (Math.abs(falta) > Math.PI / 2 ? falta - Math.sign(falta) * Math.PI : falta) * (1 - Math.exp(-6 * dt));
    }
    raiz.rotation.set(0, this.yaw, 0);
    malla.rotation.set(angulo, 0, 0);
    // Se apoya en su propio grosor.
    malla.position.set(0, Math.sin(Math.abs(angulo)) * this.clase.radio, acostado ? -this.clase.alto / 2 : 0);
    malla.rotateY(this.vuelta);
    if (this.asienta <= 0) return;
    // `venia` está en el mundo: lo paso al marco de la raíz, que ya giró, y muevo el centro con él.
    const k = this.asienta * this.asienta;
    const suyo = raiz.quaternion.clone().invert().multiply(this.venia);
    malla.quaternion.slerp(suyo, k);
    malla.position.set(0, -this.clase.alto / 2, 0).applyQuaternion(malla.quaternion);
    malla.position.y += this.clase.radio + k * HOLGURA;
  }

  callar(): void {
    this.suena?.detener(0.05);
    this.suena = null;
  }
}
