// Aquí construyo el cuerpo de "El Inquilino". Decisiones de diseño:
// - Demasiado alto (2.25 m) para los techos de 2.7 m: tiene que encorvarse.
// - Brazos que llegan a las rodillas, dedos largos de dos falanges, con uñas.
// - Sin ojos: dos cuencas hundidas donde deberían estar. Es ciego: vive del oído.
// - Cerrada, la boca es solo una ranura. Abierta, la mandíbula baja de más (se desencaja) y tiene dientes.
// - Demacrado: se le marcan las costillas, la columna y los omóplatos. La piel no es negra lisa: tiene manchas,
//   venas y relieve, y solo se ve cuando la linterna la toca.
// - Se anima a 12 poses por segundo (stop-motion) mientras todo lo demás va a 60 FPS. El cerebro detecta que
//   "algo no se mueve bien" sin saber qué es. Entre una postura y otra no salta: cada parte llega a su ritmo (M24, GestosEntidad.ts).
// - Respira, reparte el peso y los brazos le cuelgan (M29, CuerpoVivo.ts); y el pie que carga está siempre en el piso: es la cadera
//   la que sube y baja con cada paso.
// - Al escuchar, ladea la cabeza hacia el sonido; a veces la gira más de lo que un cuello aguanta.
//
// Las piezas pequeñas que no se mueven por separado (costillas, vértebras, dientes) van fundidas en una sola malla
// por grupo: pocas llamadas de dibujo, que en un celular importan.
import {
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  ConeGeometry,
  DataTexture,
  Group,
  type Material,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Euler,
  Quaternion,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { aleatorioDecorado, azarDecorado } from '../utilidades/Aleatorio';
import { Ruido2D } from '../utilidades/Ruido';
import { CuerpoVivo, PESO } from './CuerpoVivo';
import { acercar, posturaPara, type Gesto, type Postura } from './GestosEntidad';

export type PoseEntidad = 'quieto' | 'caminar' | 'correr' | 'escuchar' | 'susto';

const POSES_POR_SEGUNDO = 12;
/** La cadera de pie, lo que mide la pierna y dónde van los hombros en el torso (m). */
const ALTO_CADERA = 1.1;
const LARGO_PIERNA = 1.1;
/** De pie ya tiene las rodillas un poco dobladas: lo que se desvía cada hueso de la vertical (radianes). */
const RODILLA_FLOJA = 0.175;
/** Muslo y pantorrilla (m), y lo que hay de la cadera al pie con los ángulos de estar de pie. */
const HUESO_PIERNA = LARGO_PIERNA / 2;
const alcanzaPierna = (muslo: number, rodilla: number): number => HUESO_PIERNA * (Math.cos(muslo) + Math.cos(muslo + rodilla));
const DE_PIE = alcanzaPierna(-0.13, 0.35);
const ALTO_HOMBROS = 0.66;
/** Cuánto dura una bocanada (s). */
const INHALA = 2.4;
/** Del hombro al codo y del codo a la yema (m): lo que alcanza una mano que se estira hacia algo. */
const BRAZO = 0.5;
const ANTEBRAZO = 0.86;
/** Del codo a la muñeca, y lo alta que queda la muñeca con la mano apoyada en el piso (m). */
const HASTA_LA_MUNECA = 0.6;
const MUNECA_EN_PISO = 0.045;
/** Lo que tarda en llegar, y en volver (s). */
const TARDA_EN_ALCANZAR = 1.9;
/** El recorrido de la yema: hasta aquí sube junto al pecho, y hasta aquí va por encima; después baja a tocar (0..1). */
const SUBE = 0.42;
const PASA = 0.78;
/** Lo que pasa por encima de lo que va a tocar, junto al pecho y ya sobre ello (m). */
const POR_ENCIMA = 0.34;
const SOBRE = 0.2;
/** Y lo que llega por delante, para bajar sin rozar lo que toca (m). */
const DELANTE = 0.13;
/** Uno de cada tantos tics nerviosos gira la cabeza de más. */
const TIC_EXTREMO = 0.18;

function hueso(radio: number, largo: number, material: Material): Mesh {
  const malla = new Mesh(new CapsuleGeometry(radio, largo, 4, 8), material);
  malla.position.y = -(largo / 2 + radio);
  malla.castShadow = true;
  return malla;
}

/** Una geometría puesta en su lugar (posición, giro en Euler y escala): para fundir piezas en una sola malla. */
function pieza(g: BufferGeometry, x: number, y: number, z: number, giro: [number, number, number] = [0, 0, 0], escala: [number, number, number] = [1, 1, 1]): BufferGeometry {
  const m = new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(...giro)), new Vector3(...escala));
  return g.applyMatrix4(m);
}

/** Fundo piezas en una sola malla (sin sombra: son detalles finos, su sombra sería ruido). */
function fundir(piezas: BufferGeometry[], material: Material): Mesh {
  const malla = new Mesh(mergeGeometries(piezas, false), material);
  for (const p of piezas) p.dispose();
  return malla;
}

/**
 * La piel: manchas más claras, venas que se ramifican y poros. El color de fondo (casi negro) va en el material;
 * esta textura solo lo multiplica (blanco = el color del material): si por algo no cargara, ella seguiría oscura,
 * nunca blanca. Devuelvo también el relieve (las venas se levantan, los poros se hunden bajo la linterna).
 * DataTexture: no necesita un lienzo del navegador.
 */
function texturasPiel(): { color: DataTexture; relieve: DataTexture } {
  const T = 128;
  const ruido = new Ruido2D(7171);
  const color = new Uint8Array(T * T * 4);
  const relieve = new Uint8Array(T * T * 4);
  for (let y = 0; y < T; y++) {
    for (let x = 0; x < T; x++) {
      const u = x / T;
      const v = y / T;
      const manchas = ruido.fractal(u * 6, v * 6, 4, 64);
      // Las venas: donde un ruido alargado pasa cerca de la mitad (líneas finas que se ramifican).
      const trazo = Math.abs(ruido.fractal(u * 9 + 31, v * 3 + 7, 4, 64) - 0.5);
      const vena = Math.max(0, 1 - trazo / 0.035);
      const poro = ruido.valor(x * 0.9, y * 0.9, 128) > 0.86 ? 1 : 0;
      // Multiplicador: ~0.55 en la piel común, 1 en las manchas claras; las venas, más rojizas y oscuras.
      const k = Math.min(1, 0.55 + 1.2 * Math.max(0, manchas - 0.42));
      const i = (y * T + x) * 4;
      color[i] = 255 * Math.max(0, k * (1 - 0.15 * vena) - 0.2 * poro);
      color[i + 1] = 255 * Math.max(0, k * (1 - 0.45 * vena) - 0.2 * poro);
      color[i + 2] = 255 * Math.max(0, k * (1 - 0.5 * vena) - 0.2 * poro);
      color[i + 3] = 255;
      const alto = 128 + (manchas - 0.5) * 70 + vena * 50 - poro * 60;
      relieve[i] = relieve[i + 1] = relieve[i + 2] = Math.max(0, Math.min(255, alto));
      relieve[i + 3] = 255;
    }
  }
  const crear = (datos: Uint8Array, esColor: boolean) => {
    const t = new DataTexture(datos, T, T);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(2, 3);
    if (esColor) t.colorSpace = SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return { color: crear(color, true), relieve: crear(relieve, false) };
}

/** De 0 a 1 sin arrancar ni frenar de golpe. */
function suave(t: number): number {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
}

interface Extremidad {
  raiz: Group;
  medio: Group;
}

/** Un dedo: la falange de la base (se abre o se cierra) y la de la punta, con la uña. */
interface Dedo {
  base: Group;
  punta: Group;
}

export class ModeloEntidad {
  readonly raiz = new Group();
  private readonly cadera = new Group();
  private readonly torso = new Group();
  private readonly cabeza = new Group();
  private readonly mandibula = new Group();
  private readonly hombros = new Group();
  /** Lo que se le hincha al respirar: el pecho con sus costillas. */
  private readonly costillar = new Group();
  private readonly vivo = new CuerpoVivo();
  private readonly piernas: Extremidad[] = [];
  private readonly brazos: Extremidad[] = [];
  private readonly dedos: Dedo[] = [];
  private acumulado = 0;
  private fase = 0;
  private marcha = 0;
  /** Los pasos dados y el tiempo desde la última de las 12 poses. */
  private andado = 0;
  private desdePose = 0;
  private tic = 0;
  private proximoTic = 1.5;
  private ladeo = 0;
  /** Cómo hace lo que hace (solo se ve: lo elige Entidad). */
  gesto: Gesto = 'ladeo';
  /** Con qué oído escucha ahora (1 o −1). */
  oido = 1;
  /** Hacia dónde queda lo que le interesa, desde su frente (radianes, + a su izquierda). */
  atencion = 0;
  /** A cuántos metros tiene un muro al alcance de la mano (+ a su izquierda, - a su derecha; 0: ninguno). */
  lado = 0;
  /** Cómo está ahora: va de una postura a la otra sin saltar. */
  private readonly postura: Postura = posturaPara('quieto', 'ladeo', 0, 0, 0);
  /** Lo que va a tocar, con qué mano (0 la de su derecha) y cuánto lleva estirada (0..1). */
  private alcanza: { readonly punto: Vector3; readonly frente: Vector3; readonly mano: 0 | 1 } | null = null;
  private suelta = true;
  private estirada = 0;
  private readonly desdeHombro = new Vector3();
  private readonly doblado = new Vector3();
  private readonly va = new Vector3();
  private readonly tramo = new Vector3();
  private readonly derecha = new Vector3();
  private readonly ejes = new Matrix4();
  private readonly giro = new Quaternion();
  private golpe = 0;
  /** El turno de los dedos que tantean el aire. */
  private onda = 0;
  private aire = 0;
  private cruje = false;

  constructor() {
    // Piel mate DE VERDAD: Lambert, sin reflejo especular. Con el material "estándar" (aunque fuera negro puro), la
    // linterna, que sale de mis ojos, le sacaba un reflejo gris en todo el cuerpo: parecía un maniquí de plástico
    // claro. Así es una figura oscura, y la linterna solo le saca el relieve, las costillas y los dientes. Solo la
    // boca por dentro está húmeda (brilla un poco).
    const { color, relieve } = texturasPiel();
    const piel = new MeshLambertMaterial({ color: 0x2a221d, map: color, bumpMap: relieve, bumpScale: 0.6 });
    const hueco = new MeshLambertMaterial({ color: 0x020101 });
    const boca = new MeshStandardMaterial({ color: 0x1a0504, roughness: 0.35 });
    const dientes = new MeshLambertMaterial({ color: 0x6e6656 });
    const unas = new MeshLambertMaterial({ color: 0x1b1712 });

    const cadera = this.cadera;
    cadera.position.y = ALTO_CADERA;
    this.raiz.add(cadera);

    // Piernas: muslo + pantorrilla, con la rodilla marcada.
    for (const lado of [-1, 1]) {
      const raiz = new Group();
      raiz.position.x = 0.11 * lado;
      raiz.add(hueso(0.045, 0.45, piel));
      const medio = new Group();
      medio.position.y = -0.55;
      medio.add(hueso(0.035, 0.47, piel), new Mesh(new SphereGeometry(0.045, 8, 6), piel));
      raiz.add(medio);
      cadera.add(raiz);
      this.piernas.push({ raiz, medio });
    }

    // La pelvis: dos huesos salidos que unen la cintura con los muslos. Sin ella, vista desde abajo, las piernas quedaban
    // sueltas en el aire.
    const pelvis = fundir(
      [
        pieza(new SphereGeometry(0.07, 10, 8), 0, 0.045, 0, [0, 0, 0], [1.25, 0.85, 0.75]),
        ...[-1, 1].map((lado) => pieza(new SphereGeometry(0.06, 10, 8), 0.095 * lado, 0.03, 0.005, [0.2, 0, -0.5 * lado], [0.85, 1.35, 0.7])),
      ],
      piel,
    );
    pelvis.castShadow = true;
    cadera.add(pelvis);

    // Torso delgado, inclinado hacia adelante. Caja torácica estrecha y una cintura casi inexistente.
    this.torso.rotation.x = 0.55;
    const pecho = new Mesh(new CapsuleGeometry(0.11, 0.3, 4, 10), piel);
    pecho.scale.set(1.15, 1, 0.6);
    pecho.position.y = 0.46;
    pecho.castShadow = true;
    const cintura = new Mesh(new CapsuleGeometry(0.05, 0.25, 4, 8), piel);
    cintura.position.y = 0.16;
    this.costillar.position.y = pecho.position.y;
    pecho.position.y = 0;
    this.costillar.add(pecho);
    this.torso.add(this.costillar, cintura);
    // Lo que se le marca bajo la piel: costillas por delante (arcos que se achican hacia abajo), la columna por
    // detrás, de la cintura a la nuca, y los omóplatos salidos.
    const marcas: BufferGeometry[] = [];
    [0.6, 0.54, 0.48, 0.42, 0.37].forEach((y, k) => {
      const radio = 0.108 - k * 0.006;
      // La escala va en los ejes del aro antes de girarlo: su "y" queda hacia adelante (lo plano del pecho).
      marcas.push(pieza(new TorusGeometry(radio, 0.0075, 4, 12, Math.PI), 0, y, 0.004, [Math.PI / 2 + 0.18, 0, 0], [1.2, 0.62, 1]));
    });
    for (let k = 0; k < 9; k++) {
      const y = 0.1 + k * 0.065;
      const fondo = y > 0.3 ? -0.068 : -0.045;
      marcas.push(pieza(new SphereGeometry(0.019, 6, 5), 0, y, fondo, [0, 0, 0], [1.2, 0.8, 0.9]));
    }
    for (const lado of [-1, 1]) {
      marcas.push(pieza(new SphereGeometry(0.06, 8, 6), 0.075 * lado, 0.54, -0.05, [0.3, 0, 0.2 * lado], [0.9, 1.3, 0.3]));
    }
    const marcado = fundir(marcas, piel);
    marcado.position.y = -this.costillar.position.y;
    this.costillar.add(marcado);
    cadera.add(this.torso);

    // Hombros desiguales: uno más alto que el otro.
    const hombros = this.hombros;
    hombros.position.y = ALTO_HOMBROS;
    hombros.rotation.z = 0.12;
    this.torso.add(hombros);

    // Brazos largos: brazo + antebrazo + una mano de cuatro dedos largos, cada uno de dos falanges y con uña.
    for (const lado of [-1, 1]) {
      const raiz = new Group();
      raiz.position.x = 0.21 * lado;
      raiz.add(hueso(0.03, 0.44, piel));
      const medio = new Group();
      medio.position.y = -0.5;
      medio.add(hueso(0.026, 0.5, piel));
      const mano = new Group();
      mano.position.y = -0.6;
      mano.add(new Mesh(new BoxGeometry(0.06, 0.07, 0.022), piel));
      for (let d = 0; d < 4; d++) {
        const base = new Group();
        base.position.set((d - 1.5) * 0.016, -0.03, 0);
        base.rotation.z = (d - 1.5) * 0.07;
        base.add(hueso(0.0075, 0.13, piel));
        const punta = new Group();
        punta.position.y = -0.15;
        const falange = hueso(0.0065, 0.11, piel);
        const una = new Mesh(new ConeGeometry(0.007, 0.035, 5), unas);
        una.position.y = -0.14;
        una.rotation.x = Math.PI;
        punta.add(falange, una);
        base.add(punta);
        mano.add(base);
        this.dedos.push({ base, punta });
      }
      medio.add(mano);
      raiz.add(medio);
      hombros.add(raiz);
      this.brazos.push({ raiz, medio });
    }

    // Cuello largo con dos tendones tirantes, y la cabeza alargada que cuelga por delante del pecho.
    const cuello = new Mesh(new CapsuleGeometry(0.03, 0.17, 4, 8), piel);
    cuello.position.set(0, 0.08, 0.07);
    cuello.rotation.x = 0.9;
    const tendones = fundir(
      [-1, 1].map((lado) => pieza(new CapsuleGeometry(0.008, 0.17, 3, 6), 0.022 * lado, 0.085, 0.085, [0.9, 0, 0])),
      piel,
    );
    hombros.add(cuello, tendones);
    this.cabeza.position.set(0, 0.15, 0.19);
    const craneo = new Mesh(new SphereGeometry(0.1, 16, 12), piel);
    craneo.scale.set(0.85, 1.5, 1);
    craneo.castShadow = true;
    // Donde irían los ojos: dos cuencas hundidas, negras, bajo una frente que sobresale.
    const cuencas = fundir(
      [-1, 1].map((lado) => pieza(new SphereGeometry(0.024, 8, 6), 0.034 * lado, 0.035, 0.078, [0, 0, 0], [1.1, 0.75, 0.45])),
      hueco,
    );
    const frente = fundir([pieza(new CapsuleGeometry(0.012, 0.07, 3, 6), 0, 0.066, 0.082, [0, 0, Math.PI / 2])], piel);
    // La fila de dientes de arriba, desparejos, pegada al cráneo.
    const filaArriba: BufferGeometry[] = [];
    for (let k = 0; k < 7; k++) {
      const largo = 0.01 + 0.009 * Math.abs(Math.sin(k * 2.3));
      filaArriba.push(pieza(new BoxGeometry(0.0045, largo, 0.004), (k - 3) * 0.0095, -0.072 - largo / 2, 0.088 - Math.abs(k - 3) * 0.004));
    }
    this.cabeza.add(craneo, cuencas, frente, fundir(filaArriba, dientes));

    // La mandíbula, con su bisagra atrás: cerrada, deja la ranura de siempre; abierta, enseña la boca y los dientes.
    this.mandibula.position.set(0, -0.075, 0.02);
    const quijada = new Mesh(new BoxGeometry(0.07, 0.022, 0.085), piel);
    quijada.position.set(0, -0.012, 0.045);
    const garganta = new Mesh(new BoxGeometry(0.06, 0.04, 0.06), boca);
    garganta.position.set(0, 0.012, 0.035);
    const filaAbajo: BufferGeometry[] = [];
    for (let k = 0; k < 6; k++) {
      const largo = 0.009 + 0.008 * Math.abs(Math.cos(k * 1.7));
      filaAbajo.push(pieza(new BoxGeometry(0.0045, largo, 0.004), (k - 2.5) * 0.0105, 0.001 + largo / 2, 0.082 - Math.abs(k - 2.5) * 0.004));
    }
    this.mandibula.add(quijada, garganta, fundir(filaAbajo, dientes));
    this.cabeza.add(this.mandibula);
    hombros.add(this.cabeza);

    this.raiz.visible = false;
  }

  /**
   * Avanzo la animación. La pose solo se aplica 12 veces por segundo.
   * `marcha` son los pasos que lleva dados (con decimales): cada número entero es una pisada, y ahí la pierna está adelante
   * del todo. Antes la animación tenía su propio compás (una pisada cada 1.01 m) y el sonido otro (0.8 o 1.1 m).
   */
  actualizar(dt: number, marcha: number, pose: PoseEntidad): void {
    const piso = Math.floor(marcha) !== Math.floor(this.marcha);
    this.andado += Math.max(0, marcha - this.marcha);
    this.desdePose += dt;
    this.marcha = marcha;
    this.fase = (marcha + 0.5) * Math.PI;
    this.tic -= dt;
    this.acumulado += dt;
    this.aire = Math.max(0, this.aire - dt / INHALA);
    this.estirada = Math.max(0, Math.min(1, this.estirada + ((this.suelta ? -1 : 1) * dt) / TARDA_EN_ALCANZAR));
    // La pisada se ve en el mismo instante en que se oye.
    if (piso) this.golpe = 1;
    if (!piso && this.acumulado < 1 / POSES_POR_SEGUNDO) return;
    // A veces "se salta" una pose: un tirón casi imperceptible.
    if (!piso && azarDecorado() < 0.08) return;
    this.acumulado = 0;
    const { desdePose } = this;
    if (desdePose > 0) this.vivo.avanzar(desdePose, pose, this.gesto, this.andado / desdePose, this.raiz.rotation.y);
    this.andado = this.desdePose = 0;
    this.aplicarPose(pose, false);
  }

  /** Oyó algo (lo dice Expresion): se le va la cabeza hacia allá antes que el cuerpo. */
  notar(): void {
    this.vivo.notar();
    this.tic = Math.max(this.tic, 1);
  }

  /** Le crujen los huesos (el sonido lo pone FirmaSonora): la cabeza da el tirón en ese mismo instante. */
  crujir(): void {
    this.cruje = true;
    this.tic = 0;
    this.acumulado = 1;
  }

  /** Toma aire (también suena): los hombros suben despacio, se quedan arriba y caen. */
  inhalar(): void {
    this.aire = 1;
  }

  /** Estira la mano, la que le quede más cerca, hasta tocar un punto del mundo con la yema. `frente`: hacia dónde mira esa cara. */
  alcanzar(punto: Vector3, frente: Vector3): void {
    this.hombros.updateWorldMatrix(true, false);
    const lado = this.hombros.worldToLocal(this.desdeHombro.copy(punto)).x;
    this.alcanza = { punto: punto.clone(), frente: frente.clone().setY(0).normalize(), mano: lado < 0 ? 0 : 1 };
    this.suelta = false;
  }

  /** Recoge la mano, sin saltos. */
  soltar(): void {
    this.suelta = true;
  }

  /** Cuánto lleva estirada la mano: 0 recogida, 1 tocando. */
  get alcance(): number {
    return this.estirada;
  }

  /** Dónde tiene la yema de la mano que estira (para comprobarlo). */
  get yema(): Vector3 | null {
    if (!this.alcanza) return null;
    const { medio } = this.brazos[this.alcanza.mano];
    medio.updateWorldMatrix(true, false);
    return medio.localToWorld(new Vector3(0, -ANTEBRAZO, 0));
  }

  /** Su cabeza: el susto la pone frente a la cámara midiendo dónde quedó, sea cual sea la pose o el cuerpo. */
  get cara(): Group {
    return this.cabeza;
  }

  /** Qué tan abierta está la mandíbula ahora (radianes). */
  get aperturaMandibula(): number {
    return this.mandibula.rotation.x;
  }

  /** @param deUna sin transición: aparece ya puesta (una aparición, el susto). */
  private aplicarPose(pose: PoseEntidad, deUna: boolean): void {
    const s = Math.sin(this.fase);
    const correr = pose === 'correr';
    if (this.tic <= 0) {
      // Tic nervioso: la cabeza gira de golpe. A veces, más de lo que un cuello aguanta. Acechando no: no se le mueve nada.
      this.tic = this.proximoTic;
      this.proximoTic = aleatorioDecorado(0.8, 3);
      const extremo = azarDecorado() < TIC_EXTREMO;
      this.ladeo = extremo ? aleatorioDecorado(1.2, 1.7) * (azarDecorado() < 0.5 ? -1 : 1) : aleatorioDecorado(-0.5, 0.5);
      if (this.cruje) this.postura.cabezaZ += Math.sign(this.ladeo) * 0.55;
      this.cruje = false;
    }
    const { vivo, gesto } = this;
    const meta = posturaPara(pose, gesto, this.atencion, this.lado, this.ladeo, this.oido);
    if (deUna) {
      Object.assign(this.postura, meta);
      vivo.reposar();
    } else acercar(this.postura, meta, correr ? 2.2 : gesto === 'erguida' ? 1.8 : 1, 1 + 2 * vivo.alerta);
    const p = this.postura;

    // Las piernas. La que vuelve hacia adelante dobla la rodilla al despegar (por eso no roza el piso) y llega estirada; agachada,
    // muslo y pantorrilla se doblan a la par. La cadera queda a la altura de la pierna que carga: ese pie no flota ni se hunde.
    const flexion = Math.acos(Math.cos(RODILLA_FLOJA) - p.baja / LARGO_PIERNA) - RODILLA_FLOJA;
    const andando = Math.min(1, p.zancada / 0.42);
    const corrida = PESO * vivo.peso;
    let carga = 0;
    this.piernas.forEach((pierna, i) => {
      const lado = i === 0 ? 1 : -1;
      const suyo = i === 1 ? p.arrastre : 1;
      const z = p.zancada * suyo;
      const vuelve = Math.max(0, -Math.cos(this.fase + 0.35) * lado);
      const muslo = s * z * lado - 0.13 - (0.05 * z) / 0.42 - flexion - vuelve * (correr ? 0.2 : 0.3) * p.rodilla * andando * suyo;
      const rodilla = vuelve * p.rodilla * andando * suyo + 0.35 + 2 * flexion;
      pierna.raiz.rotation.set(muslo, 0, -corrida / LARGO_PIERNA);
      pierna.medio.rotation.x = rodilla;
      carga = Math.max(carga, alcanzaPierna(muslo, rodilla));
    });
    this.cadera.position.set(corrida, ALTO_CADERA + carga - DE_PIE, 0);

    // Brazos: cuelgan, se mecen con lo que hace el cuerpo y con un temblor irregular (acechando, casi ninguno; escuchando sin
    // aire, ninguno). Lo que apoya o adelanta a propósito, no se mece.
    const pulso = (gesto === 'acecho' ? 0.25 : 1) * (1 - 0.85 * vivo.quietud);
    const quieto = pose === 'escuchar' || this.alcanza !== null;
    const libre = (i: number): number => (gesto === 'piso' && quieto ? 0 : quieto && (gesto === 'muro' || (gesto === 'mano' && i === 1)) ? 0.2 : 1);
    const vaiven = Math.sin(this.fase - 0.45) * p.balanceo;
    this.brazos.forEach((brazo, i) => {
      const lado = i === 0 ? -1 : 1;
      const temblor = aleatorioDecorado(-0.04, 0.04) * pulso;
      const suelto = vivo.mece * libre(i);
      brazo.raiz.rotation.set(vaiven * lado + (i === 0 ? p.hombro0 : p.hombro1) + suelto + temblor, 0, lado * ((i === 0 ? p.aparte0 : p.aparte1) + vivo.abre * libre(i)));
      // El antebrazo llega después que el brazo.
      brazo.medio.rotation.set(Math.min(0, (i === 0 ? p.codo0 : p.codo1) + suelto * 0.5) + temblor, 0, i === 0 ? 0 : p.giro1);
    });

    // Los dedos se crispan: cada uno por su cuenta, a tirones. Los que sienten el aire se mueven uno detrás de otro.
    const tantea = gesto === 'mano' && pose === 'escuchar' ? 0.17 : 0;
    this.onda += 0.62;
    this.dedos.forEach((dedo, i) => {
      // Hacia adelante (−x): la mano se cierra como una garra hacia lo que tiene delante.
      const crispado = aleatorioDecorado(-0.12, 0.12) * pulso + (i >= 4 ? tantea * Math.sin(this.onda - (i - 4) * 0.8) : 0);
      dedo.base.rotation.x = -(p.garra * 0.9 + p.palma + crispado);
      dedo.punta.rotation.x = -(p.garra * 1.1 + crispado * 1.5);
    });

    // La mandíbula: casi cerrada (la ranura) al acechar, entreabierta al escuchar, abierta al correr. En el susto
    // baja de más y se corre hacia abajo: se desencaja. Siempre con un temblor.
    this.mandibula.rotation.x = p.mandibula + aleatorioDecorado(-0.03, 0.05) * pulso;
    this.mandibula.position.y = -0.075 - p.desencaje;

    // El peso de cada pisada le baja los hombros; el aire se los sube y le abre las costillas. Una bocanada (que se oye) va encima
    // de la respiración de siempre.
    const bocanada = this.aire > 0 ? Math.sin(Math.PI * Math.sqrt(this.aire)) : 0;
    const aire = Math.max(bocanada, vivo.aire * 0.62);
    const { alerta } = vivo;
    // Al andar, los hombros giran al revés que las piernas, y el torso cae hacia la que carga.
    const contra = s * p.zancada * 0.16;
    const inclina = -Math.cos(this.fase) * p.zancada * 0.1 - vivo.peso * 0.045;
    const torsoX = this.golpe * 0.05 - aire * 0.09 - alerta * 0.13;
    const torsoY = contra - vivo.tuerce;
    this.torso.rotation.set(p.torsoX + torsoX, p.torsoY + torsoY, p.torsoZ + inclina);
    this.hombros.position.y = ALTO_HOMBROS + aire * 0.035 - this.golpe * 0.012;
    this.hombros.rotation.z = 0.12 + vivo.peso * 0.05;
    this.costillar.scale.set(1 + aire * 0.035, 1, 1 + aire * 0.13);
    this.golpe *= 0.45;
    // La cabeza no se mece con el cuerpo: se queda apuntando a lo suyo. Al girar, va por delante.
    this.cabeza.rotation.set(p.cabezaX - (torsoX + aire * 0.09) * 0.8 + aire * 0.03, p.cabezaY - contra + vivo.tuerce * 1.9, p.cabezaZ - inclina * 0.8);
    if (gesto === 'piso' && pose === 'escuchar') this.apoyar(Math.min(1, p.palma));
    this.estirar();
  }

  /** Con las manos en el piso, el torso respira y ellas no se despegan: el codo cede lo justo. `w`: cuánto lleva agachada. */
  private apoyar(w: number): void {
    this.brazos.forEach(({ medio }, mano) => {
      medio.updateWorldMatrix(true, false);
      const alto = (): number => medio.localToWorld(this.va.set(0, -HASTA_LA_MUNECA, 0)).y - this.raiz.position.y;
      const antes = medio.rotation.x;
      for (let i = 0; i < 4; i++) {
        const y = alto();
        medio.rotation.x -= 0.04;
        medio.updateWorldMatrix(false, false);
        const cambia = (alto() - y) / -0.04;
        medio.rotation.x += 0.04;
        if (Math.abs(cambia) > 0.08) medio.rotation.x += Math.max(-0.2, Math.min(0.2, ((MUNECA_EN_PISO - y) / cambia) * w));
        medio.rotation.x = Math.max(antes - 0.8, Math.min(antes + 0.8, medio.rotation.x));
        medio.updateWorldMatrix(false, false);
      }
      // Los dedos, acostados sobre el piso, sea cual sea la inclinación del antebrazo.
      const { elements: e } = medio.matrixWorld;
      const plano = Math.max(0.3, Math.min(1.9, Math.atan2(e[5], e[9])));
      this.dedos.slice(mano * 4, mano * 4 + 4).forEach(({ base, punta }) => {
        base.rotation.x += (-plano - base.rotation.x) * w;
        punta.rotation.x *= 1 - w;
      });
    });
  }

  /**
   * La mano que va hacia algo: con el torso ya en su sitio, doblo el codo lo justo (los dos huesos y la distancia hacen un
   * triángulo) y giro el hombro hasta que la yema caiga donde le toca del recorrido. El codo queda atrás y arriba, y la mano
   * llega desde encima: ni ella ni el antebrazo pasan por dentro de la mesa.
   */
  private estirar(): void {
    if (!this.alcanza) return;
    if (this.estirada <= 0 && this.suelta) {
      this.alcanza = null;
      return;
    }
    const { mano } = this.alcanza;
    const brazo = this.brazos[mano];
    const w = suave(this.estirada / 0.12);
    const yema = this.recorrido(brazo);
    // Hacia dónde sale el codo: atrás, un poco arriba y hacia afuera (en el mundo; luego, como lo ven los hombros).
    const hombro = brazo.raiz.getWorldPosition(this.tramo);
    const { punto } = this.alcanza;
    const [ax, az] = [hombro.x - punto.x, hombro.z - punto.z];
    const lejos = Math.hypot(ax, az) || 1;
    const lado = mano === 0 ? 1 : -1;
    const codoHacia = this.hombros
      .worldToLocal(this.doblado.set(hombro.x + (ax - az * 0.45 * lado) / lejos, hombro.y + 0.3, hombro.z + (az + ax * 0.45 * lado) / lejos))
      .sub(brazo.raiz.position);
    const t = this.hombros.worldToLocal(this.desdeHombro.copy(yema)).sub(brazo.raiz.position);
    const d = Math.max(0.42, Math.min(BRAZO + ANTEBRAZO - 0.005, t.length()));
    const doblez = Math.PI - Math.acos((BRAZO * BRAZO + ANTEBRAZO * ANTEBRAZO - d * d) / (2 * BRAZO * ANTEBRAZO));
    t.normalize();
    // El codo: sobre la línea que va al punto, lo que le toca del brazo, y el resto hacia donde sale.
    const avanza = (BRAZO * BRAZO + d * d - ANTEBRAZO * ANTEBRAZO) / (2 * d);
    const afuera = codoHacia.addScaledVector(t, -codoHacia.dot(t)).normalize();
    const arriba = this.va.copy(t).multiplyScalar(avanza).addScaledVector(afuera, Math.sqrt(Math.max(0, BRAZO * BRAZO - avanza * avanza))).normalize();
    // El brazo cuelga por su -y y el codo se dobla hacia su +z: con esos dos ejes sale el giro entero.
    const delante = this.tramo.copy(t).multiplyScalar(d).addScaledVector(arriba, -BRAZO - ANTEBRAZO * Math.cos(doblez)).normalize();
    arriba.negate();
    this.giro.setFromRotationMatrix(this.ejes.makeBasis(this.derecha.crossVectors(arriba, delante), arriba, delante));
    brazo.raiz.quaternion.slerp(this.giro, w);
    const { rotation: codo } = brazo.medio;
    codo.set(codo.x + (-doblez - codo.x) * w, 0, codo.z * (1 - w));
    // Los dedos, juntos y casi rectos; el primero, delante: es el que toca.
    this.dedos.slice(mano * 4, mano * 4 + 4).forEach((dedo, i) => {
      const k = i === 1 ? 0.06 : 0.35;
      dedo.base.rotation.x += (-k - dedo.base.rotation.x) * w;
      dedo.punta.rotation.x += (-k * 1.6 - dedo.punta.rotation.x) * w;
    });
  }

  /** Dónde debería ir la yema ahora, en el mundo: de donde cuelga, a la altura del pecho, por encima, y abajo. */
  private recorrido(brazo: Extremidad): Vector3 {
    const { punto, frente } = this.alcanza!;
    const { va, tramo } = this;
    const u = this.estirada;
    // Donde está el hombro, en el plano: de ahí sale y hacia ahí queda "su lado".
    brazo.medio.updateWorldMatrix(true, false);
    brazo.raiz.getWorldPosition(tramo);
    const [hx, hz] = [tramo.x, tramo.z];
    const largo = Math.hypot(punto.x - hx, punto.z - hz) || 1;
    const [nx, nz] = [(punto.x - hx) / largo, (punto.z - hz) / largo];
    const pecho = Math.min(0.1, largo * 0.6);
    const [sx, sz] = [punto.x + frente.x * DELANTE, punto.z + frente.z * DELANTE];
    if (u < SUBE) {
      brazo.medio.localToWorld(va.set(0, -ANTEBRAZO, 0));
      return va.lerp(tramo.set(hx + nx * pecho, punto.y + POR_ENCIMA, hz + nz * pecho), suave(u / SUBE));
    }
    const encima = u < PASA;
    if (encima) va.set(hx + nx * pecho, punto.y + POR_ENCIMA, hz + nz * pecho);
    else va.set(sx, punto.y + SOBRE, sz);
    if (encima) tramo.set(sx, punto.y + SOBRE, sz);
    else tramo.copy(punto);
    return va.lerp(tramo, suave(encima ? (u - SUBE) / (PASA - SUBE) : (u - PASA) / (1 - PASA)));
  }

  fijarVisible(visible: boolean): void {
    this.raiz.visible = visible;
  }

  /** Aplico la pose de inmediato y sin gestos (para apariciones instantáneas). */
  forzarPose(pose: PoseEntidad): void {
    this.acumulado = 0;
    this.gesto = 'ladeo';
    this.atencion = this.golpe = this.aire = this.estirada = 0;
    this.alcanza = null;
    this.suelta = true;
    this.cruje = false;
    this.aplicarPose(pose, true);
  }
}
