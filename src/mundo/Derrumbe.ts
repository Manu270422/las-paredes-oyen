// Aquí está el derrumbe del edificio (C4, tanda 3): lo que se ve desde la calle cuando se viene abajo.
// Todo se arma al armar el piso (oculto) y en el derrumbe solo se mueve: no hay cargas ni compilaciones en el momento.
// - La FACHADA en pedazos: los mismos paneles que se dibujan (ModeloExterior.panelesFachada), partidos en piezas
//   (2×2 por panel en calidad media y alta; uno entero en baja), en UNA malla instanciada con el atlas (cada pieza
//   lleva su pedazo de atlas en un atributo). Al empezar, la fachada fija se oculta y las piezas quedan donde estaba:
//   el cambio no se nota.
// - La CAÍDA, como una demolición: la base cede primero (los pedazos del primer piso revientan hacia la calle) y
//   la masa de arriba se hunde sobre sí misma, cada vez más rápido, inclinándose un poco hacia la calle. Cada pieza
//   sigue pegada a la masa hasta que toca el montón: ahí se suelta, sale despedida y rueda (cinemática en la CPU:
//   gravedad, rebote, fricción). Algunas de arriba se desprenden antes y caen de lo alto al andén.
// - El RELIEVE de la fachada (placas, alféizares, rejas, las letras, los tanques del techo) es de la masa: se hunde e inclina con
//   ella, entero, hasta que el montón y el polvo se lo tragan.
// - Detrás de la fachada, el NÚCLEO: una caja oscura (lo de adentro) que se hunde con la masa.
// - Los ESCOMBROS: pedazos de concreto que salen despedidos de la base en cada golpe, y el MONTÓN que crece donde
//   estaba el edificio y se derrama sobre el andén.
// - El POLVO (NubeParticulas): revienta en la base, sube con la masa que se hunde y rueda por la calle hacia la
//   cámara. Su espesor (`polvo`, de 0 a 1) lo usa el exterior para espesar la niebla: el polvo te traga.
// - Los VIDRIOS que revientan (antes del derrumbe, lo que sube golpeando por dentro, y durante).
// Los tiempos de los golpes los comparte el sonido del derrumbe (RecetasCalle).
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Euler,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from '../config/ConfiguracionJuego';
import { NubeParticulas } from '../render/NubeParticulas';
import { empedrar } from '../render/SueloMojado';
import { ATLAS_FACHADA, celdaAtlas, type TexturasSuperficie } from '../render/texturas/TexturasExterior';
import { hash, Piezas } from './calle/Piezas';
import type { DefExterior } from './datos/TiposMapa';
import { altoEdificio, DESNIVEL_CALZADA, MODULO, medidasCalle, modulosDeFachada, panelesFachada, PISO_FACHADA, REMATE } from './ModeloExterior';

/** Los tiempos de la caída (s desde que empieza): la base cede en `baseCede`; luego la masa se hunde acelerando. */
export const DERRUMBE = {
  /** Lo que tarda la base en ceder (los pedazos del primer piso revientan primero). */
  baseCede: 0.6,
  /** La aceleración con que se hunde la masa (m/s²): menos que la gravedad, el concreto de abajo frena. */
  aceleracion: 2.2,
  /** La inclinación máxima hacia la calle (rad). */
  inclinacion: 0.06,
} as const;

/** Cuánto se ha hundido la masa (m) a los `t` segundos. */
export function hundimiento(t: number, alto: number): number {
  if (t <= DERRUMBE.baseCede) return 0;
  const dt = t - DERRUMBE.baseCede;
  return Math.min(alto, 0.5 * DERRUMBE.aceleracion * dt * dt);
}

/** Cuándo el piso k (0 = abajo) toca el suelo (s). El 0, cuando la base revienta. */
export function momentoDeCaida(k: number): number {
  if (k <= 0) return 0.35;
  return DERRUMBE.baseCede + Math.sqrt((2 * k * PISO_FACHADA) / DERRUMBE.aceleracion);
}

/** El espesor del polvo a los `t` s (0..1): sube cuando la nube llega a la calle y se asienta despacio, sin irse. */
export function espesorPolvo(t: number): number {
  if (t <= 0) return 0;
  const sube = suave(3.6, 7.5, t);
  return sube * (0.38 + 0.62 * Math.exp(-Math.max(0, t - 9) / 5));
}

/** Detalle del derrumbe según la calidad: 0 baja, 1 media, 2 alta. */
export type DetalleDerrumbe = 0 | 1 | 2;

const PIEZAS_POR_PANEL: Record<DetalleDerrumbe, [number, number]> = { 0: [1, 1], 1: [2, 2], 2: [2, 2] };
const ESCOMBROS: Record<DetalleDerrumbe, number> = { 0: 45, 1: 90, 2: 150 };
const POLVO: Record<DetalleDerrumbe, { capacidad: number; escala: number; opacidad: number }> = {
  0: { capacidad: 340, escala: 1.5, opacidad: 0.36 },
  1: { capacidad: 680, escala: 1.15, opacidad: 0.3 },
  2: { capacidad: 1100, escala: 1, opacidad: 0.26 },
};
/** Lo que se oscurece una pieza al soltarse (polvo encima, la sombra del montón): boca arriba, el cielo la blanqueaba. */
const BRILLO_SUELTA = 0.55;
/** Grosor de las piezas de fachada (m). */
const GROSOR = 0.3;
/** El color del polvo (concreto pulverizado y ladrillo). */
export const COLOR_POLVO = 0x8f8474;
const GRAVEDAD = 9.8;

const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const azar = (a: number, b: number) => a + Math.random() * (b - a);

/** Ruido de valor determinista (para el montón). */
function ruido(x: number, z: number): number {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const fx = x - i;
  const fz = z - j;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * ux;
  const b = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * ux;
  return a + (b - a) * uz;
}

type EstadoPieza = 'pegada' | 'esperando' | 'cayendo' | 'quieta';

interface Pieza {
  /** El centro original (m, mundo) y el tamaño. */
  centro: Vector3;
  tamano: Vector3;
  /** El piso al que pertenece (0 = abajo). */
  piso: number;
  estado: EstadoPieza;
  /** Para las de la fachada: se suelta antes, cuando la masa se hundió tanto (m). Infinity: al tocar el montón. */
  sueltaCon: number;
  /** Para los escombros: cuándo salen (s). */
  saleEn: number;
  pos: Vector3;
  vel: Vector3;
  giro: Quaternion;
  angular: Vector3;
  quietaPor: number;
}

export class Derrumbe {
  /** Todo lo del derrumbe (va dentro de lo de afuera). */
  readonly grupo = new Group();
  readonly polvo: NubeParticulas;
  readonly vidrios: NubeParticulas;
  /** Segundos desde que empezó (null: no ha empezado). */
  private t: number | null = null;
  private readonly piezas: Pieza[] = [];
  private readonly escombros: Pieza[] = [];
  private readonly fachada: InstancedMesh;
  private readonly concreto: InstancedMesh;
  private readonly nucleo: Mesh;
  private readonly monton: Mesh;
  private readonly alto: number;
  private readonly xA: number;
  private readonly xB: number;
  private readonly zN: number;
  private readonly zS: number;
  private readonly zBordillo: number;
  private readonly zBordilloOpuesto: number;
  private readonly inicio: number;
  private readonly moduloEntrada: number;
  private readonly escalaPolvo: number;
  private porEmitir = 0;
  private golpesDados = 0;
  private crecimiento = 0;
  private readonly matriz = new Matrix4();
  private readonly q = new Quaternion();
  private readonly qPaso = new Quaternion();
  private readonly e = new Euler();
  private readonly v = new Vector3();
  private readonly cero = new Vector3(0, 0, 0);
  private readonly tono = new Color();

  constructor(
    def: DefExterior,
    fachada: TexturasSuperficie,
    /** La fachada fija (la que se ve hasta el derrumbe): se oculta al empezar. */
    private readonly edificio: Object3D,
    detalle: DetalleDerrumbe,
    /** Lo que sale de la fachada y asoma en el techo: se hunde con la masa. */
    private readonly relieve: Object3D | null = null,
  ) {
    const C = CONFIG.celda;
    const m = medidasCalle(def);
    this.alto = altoEdificio(def);
    this.xA = def.edificio.x0 * C;
    this.xB = def.edificio.x1 * C;
    this.zN = def.edificio.y0 * C;
    this.zS = m.zFachada;
    this.zBordillo = m.zBordillo;
    this.zBordilloOpuesto = m.zBordilloOpuesto;
    const modulos = modulosDeFachada(def);
    this.inicio = modulos.inicio;
    this.moduloEntrada = modulos.moduloEntrada;
    this.grupo.name = 'exterior-derrumbe';

    // Las piezas de la fachada: cada panel partido en px × py, cada una con su pedazo de atlas.
    const [px, py] = PIEZAS_POR_PANEL[detalle];
    const uvs: number[] = [];
    for (const p of panelesFachada(def)) {
      const cx = p.y1 - p.y0 < PISO_FACHADA * 0.5 ? 1 : px; // el remate y la franja de la entrada: de a una en alto
      const cy = p.y1 - p.y0 < PISO_FACHADA * 0.5 ? 1 : py;
      const [u0, v0, u1, v1] = p.uv;
      for (let a = 0; a < cx; a++) {
        for (let b = 0; b < cy; b++) {
          const x0 = p.x0 + ((p.x1 - p.x0) * a) / cx;
          const x1 = p.x0 + ((p.x1 - p.x0) * (a + 1)) / cx;
          const y0 = p.y0 + ((p.y1 - p.y0) * b) / cy;
          const y1 = p.y0 + ((p.y1 - p.y0) * (b + 1)) / cy;
          const temprana = p.piso >= 2 && Math.random() < 0.22;
          this.piezas.push(
            this.nuevaPieza(new Vector3((x0 + x1) / 2, (y0 + y1) / 2, this.zS - GROSOR / 2), new Vector3(x1 - x0, y1 - y0, GROSOR), p.piso, temprana ? y0 * azar(0.15, 0.8) : Infinity),
          );
          uvs.push(u0 + ((u1 - u0) * a) / cx, v0 + ((v1 - v0) * b) / cy, u0 + ((u1 - u0) * (a + 1)) / cx, v0 + ((v1 - v0) * (b + 1)) / cy);
        }
      }
    }
    // La marquesina de la entrada: una losa más, del atlas ciego (concreto).
    const xE0 = def.entrada.x0 * C;
    const xE1 = def.entrada.x1 * C;
    this.piezas.push(this.nuevaPieza(new Vector3((xE0 + xE1) / 2, CONFIG.alturaTecho + 0.25, this.zS + 0.55), new Vector3(xE1 - xE0 + 0.8, 0.16, 1.1), 0, Infinity));
    uvs.push(...celdaAtlas(ATLAS_FACHADA.ciega.columna, ATLAS_FACHADA.ciega.fila));
    this.fachada = new InstancedMesh(cajaDeAtlas(), materialDeAtlas(fachada), this.piezas.length);
    this.fachada.geometry.setAttribute('atlasUv', new InstancedBufferAttribute(new Float32Array(uvs), 4));
    this.fachada.name = 'derrumbe-fachada';
    this.preparar(this.fachada);

    // Los escombros: pedazos de concreto que salen de la base en cada golpe (un cuarto con la base, el resto repartido).
    const cuantos = ESCOMBROS[detalle];
    for (let i = 0; i < cuantos; i++) {
      const golpe = i < cuantos / 4 ? 0 : 1 + (i % def.edificio.pisos);
      const e = this.nuevaPieza(new Vector3(), new Vector3(azar(0.18, 0.7), azar(0.12, 0.45), azar(0.18, 0.6)), golpe, Infinity);
      e.estado = 'esperando';
      e.saleEn = momentoDeCaida(golpe) + azar(-0.05, 0.25);
      this.escombros.push(e);
    }
    const materialConcreto = new MeshStandardMaterial({ color: 0x4a463f, roughness: 0.95, metalness: 0 });
    materialConcreto.name = 'derrumbe-concreto';
    this.concreto = new InstancedMesh(new BoxGeometry(1, 1, 1), materialConcreto, cuantos);
    this.concreto.name = 'derrumbe-escombros';
    this.preparar(this.concreto);

    // El núcleo: lo de adentro, oscuro, detrás de la fachada (de 0 a 1 en alto y en ancho, hacia atrás en z).
    const caja = new BoxGeometry(1, 1, 1);
    caja.translate(0.5, 0.5, -0.5);
    const materialNucleo = new MeshStandardMaterial({ color: 0x24211e, roughness: 1, metalness: 0 });
    materialNucleo.name = 'derrumbe-nucleo';
    this.nucleo = new Mesh(caja, materialNucleo);
    this.nucleo.name = 'derrumbe-nucleo';
    this.preparar(this.nucleo);

    const materialMonton = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, name: 'derrumbe-monton' });
    if (detalle > 0) empedrar(materialMonton);
    else {
      // En calidad baja, los pedazos salen de la textura del muro: una lectura en vez de un cálculo.
      materialMonton.map = fachada.color;
      materialMonton.color.setScalar(3.4);
    }
    this.monton = new Mesh(this.geometriaMonton(), materialMonton);
    this.monton.name = 'derrumbe-monton';
    // A ras (5 cm debajo del andén) y crece en alto con la escala: al empezar no se ve.
    this.monton.position.y = -0.05;
    this.preparar(this.monton);

    const forma = POLVO[detalle];
    this.escalaPolvo = forma.escala;
    this.polvo = new NubeParticulas(
      {
        capacidad: forma.capacidad,
        vida: 18,
        tamano: [1.4 * forma.escala, 6 * forma.escala],
        crecer: 3.2,
        arrastre: 0.5,
        gravedad: 0.1,
        aparecer: 0.35,
        apagarDesde: 0.55,
        opacidad: forma.opacidad,
        color: COLOR_POLVO,
        estilo: 'suave',
      },
      'derrumbe-polvo',
    );
    this.vidrios = new NubeParticulas(
      {
        capacidad: 260,
        vida: 3.2,
        tamano: [0.08, 0.08],
        crecer: 0.01,
        arrastre: 0.25,
        gravedad: -GRAVEDAD,
        aparecer: 0.01,
        apagarDesde: 0.55,
        opacidad: 0.9,
        color: 0xd2dce6,
        estilo: 'astilla',
      },
      'derrumbe-vidrios',
    );
    this.grupo.add(this.fachada, this.concreto, this.nucleo, this.monton, this.polvo.malla, this.vidrios.malla);
    this.reiniciar();
  }

  private nuevaPieza(centro: Vector3, tamano: Vector3, piso: number, sueltaCon: number): Pieza {
    return {
      centro,
      tamano,
      piso,
      estado: 'pegada',
      sueltaCon,
      saleEn: 0,
      pos: centro.clone(),
      vel: new Vector3(),
      giro: new Quaternion(),
      angular: new Vector3(),
      quietaPor: 0,
    };
  }

  private preparar(objeto: Mesh): void {
    objeto.castShadow = false;
    objeto.receiveShadow = false;
    // Las instancias se mueven lejos de donde nacieron: la esfera de recorte no sirve.
    objeto.frustumCulled = false;
    if (objeto instanceof InstancedMesh) objeto.instanceMatrix.setUsage(DynamicDrawUsage);
  }

  /** ¿Ya empezó? */
  get empezado(): boolean {
    return this.t !== null;
  }

  /** Segundos desde que empezó (0 si no ha empezado). */
  get tiempo(): number {
    return this.t ?? 0;
  }

  /** El espesor del polvo ahora (0..1). */
  get espesor(): number {
    return this.t === null ? 0 : espesorPolvo(this.t);
  }

  /** El centro de la fachada a media altura (para el sonido y para mirar). */
  centro(destino = new Vector3()): Vector3 {
    return destino.set((this.xA + this.xB) / 2, this.alto * 0.45, this.zS);
  }

  /** El centro de la ventana del piso k, `d` módulos a la derecha (+) o izquierda (−) del de la entrada. */
  ventana(k: number, d: number, destino = new Vector3()): Vector3 {
    const x = this.xA + this.inicio + (this.moduloEntrada + d + 0.5) * MODULO;
    return destino.set(Math.min(this.xB - 0.6, Math.max(this.xA + 0.6, x)), k * PISO_FACHADA + 1.55, this.zS);
  }

  /** Revienta la ventana: los vidrios saltan a la calle (y una bocanada de polvo). Devuelve dónde (para el sonido). */
  reventarVentana(k: number, d: number): Vector3 {
    const p = this.ventana(k, d);
    this.vidrios.emitir(46, (_, n) => {
      n.origen.set(p.x + azar(-0.55, 0.55), p.y + azar(-0.5, 0.5), p.z + 0.05);
      n.velocidad.set(azar(-1.4, 1.4), azar(-0.5, 2.2), azar(1.2, 4.2));
      n.escala = azar(0.5, 1.4);
    });
    this.polvo.emitir(4, (_, n) => {
      n.origen.set(p.x + azar(-0.4, 0.4), p.y, p.z + 0.2);
      n.velocidad.set(azar(-0.4, 0.4), azar(0, 0.4), azar(0.5, 1.4));
      n.escala = 0.25;
    });
    return p;
  }

  /** Empieza a caer. */
  iniciar(): void {
    if (this.t !== null) return;
    this.t = 0;
    this.edificio.visible = false;
    this.fachada.visible = true;
    this.concreto.visible = true;
    this.nucleo.visible = true;
    this.monton.visible = true;
    this.golpesDados = 0;
  }

  /** Todo como antes del derrumbe (al armar el piso o cargar una partida). */
  reiniciar(): void {
    this.t = null;
    this.edificio.visible = true;
    this.hundirRelieve(0, 0);
    this.fachada.visible = false;
    this.concreto.visible = false;
    this.nucleo.visible = false;
    this.monton.visible = false;
    this.crecimiento = 0;
    this.porEmitir = 0;
    for (const p of this.piezas) {
      p.estado = 'pegada';
      p.pos.copy(p.centro);
      p.vel.set(0, 0, 0);
      p.giro.identity();
      p.angular.set(0, 0, 0);
      p.quietaPor = 0;
    }
    for (const e of this.escombros) {
      e.estado = 'esperando';
      e.quietaPor = 0;
    }
    this.polvo.vaciar();
    this.vidrios.vaciar();
    this.dibujarPiezas(0, 0);
  }

  /** Cada fotograma (con la calle visible). */
  actualizar(dt: number): void {
    this.polvo.actualizar(dt);
    this.vidrios.actualizar(dt);
    if (this.t === null) return;
    const paso = Math.min(dt, 1 / 30);
    const t0 = this.t;
    this.t += dt;
    const t = this.t;
    const s = hundimiento(t, this.alto);
    const sAntes = hundimiento(t0, this.alto);
    const rapidez = paso > 0 ? (s - sAntes) / Math.max(dt, 1e-4) : 0;
    const inclinacion = DERRUMBE.inclinacion * suave(DERRUMBE.baseCede, DERRUMBE.baseCede + 3, t);
    this.crecimiento = suave(0.3, 5.2, t);
    this.soltarYMover(paso, t, s, rapidez, inclinacion);
    this.emitirPolvo(dt, t, s, rapidez);
    // El golpe de cada piso: polvo y vidrios de una vez.
    while (this.golpesDados <= this.pisos() && t >= momentoDeCaida(this.golpesDados)) {
      this.golpe(this.golpesDados);
      this.golpesDados++;
    }
    this.dibujarPiezas(s, inclinacion);
    // El núcleo se hunde con la masa (de 0 a lo que queda de alto) y se inclina con ella.
    const queda = this.alto - s;
    this.nucleo.visible = queda > 0.05;
    this.nucleo.position.set(this.xA, 0, this.zS - GROSOR - 0.02);
    this.nucleo.rotation.set(inclinacion, 0, 0);
    this.nucleo.scale.set(this.xB - this.xA, Math.max(0.01, queda), this.zS - this.zN - GROSOR);
    this.hundirRelieve(s, inclinacion);
    this.monton.scale.set(1, Math.max(0.001, this.crecimiento), 1);
  }

  /** El relieve, bajado `s` y girado con la masa alrededor del pie de la fachada (como dondeVaPegada). */
  private hundirRelieve(s: number, inclinacion: number): void {
    const { relieve } = this;
    if (!relieve) return;
    relieve.visible = s < this.alto;
    const [c, sn] = [Math.cos(inclinacion), Math.sin(inclinacion)];
    relieve.rotation.x = inclinacion;
    relieve.position.set(0, -s * c + this.zS * sn, this.zS - s * sn - this.zS * c);
  }

  private pisos(): number {
    return Math.round((this.alto - REMATE) / PISO_FACHADA);
  }

  /** Cuántos golpes da al caer: uno por piso y el del remate (de 0 a este número). */
  get pisosConRemate(): number {
    return this.pisos();
  }

  /** La altura del suelo donde caen las piezas: el andén, la calzada (más abajo) o el montón que crece. */
  private suelo(x: number, z: number): number {
    const base = z > this.zBordillo && z < this.zBordilloOpuesto ? -DESNIVEL_CALZADA : 0;
    return Math.max(base, -0.05 + alturaMonton(x, z, this.xA, this.xB, this.zS) * this.crecimiento);
  }

  private soltarYMover(dt: number, t: number, s: number, rapidez: number, inclinacion: number): void {
    for (const p of this.piezas) {
      if (p.estado === 'pegada') {
        const abajo = p.centro.y - p.tamano.y / 2 - s;
        // El primer piso revienta con la base; las de arriba, al tocar el montón (o antes, las que se desprenden).
        const revienta = p.piso === 0 && t >= azar(0.05, DERRUMBE.baseCede);
        if (revienta || abajo <= this.suelo(p.centro.x, p.centro.z) + 0.05 || s >= p.sueltaCon) this.soltar(p, s, rapidez, inclinacion, revienta);
        continue;
      }
      this.mover(p, dt);
    }
    for (const e of this.escombros) {
      if (e.estado === 'esperando') {
        if (t < e.saleEn) continue;
        e.estado = 'cayendo';
        e.pos.set(azar(this.xA + 0.5, this.xB - 0.5), azar(0.3, 2.4), this.zS - 0.2);
        e.vel.set(azar(-2, 2), azar(0.5, 2.6), azar(1, 3.6));
        e.giro.setFromEuler(this.e.set(azar(0, 6.3), azar(0, 6.3), azar(0, 6.3)));
        e.angular.set(azar(-6, 6), azar(-6, 6), azar(-6, 6));
        e.quietaPor = 0;
        continue;
      }
      this.mover(e, dt);
    }
  }

  /** La pieza deja la masa: sale con la velocidad de la masa, despedida hacia la calle y girando. */
  private soltar(p: Pieza, s: number, rapidez: number, inclinacion: number, base: boolean): void {
    p.estado = 'cayendo';
    this.dondeVaPegada(p, s, inclinacion, p.pos);
    p.giro.setFromAxisAngle(this.v.set(1, 0, 0), inclinacion);
    const fuerza = base ? azar(1.5, 4) : Number.isFinite(p.sueltaCon) ? azar(0.5, 2) : azar(0.4, 2.4);
    p.vel.set(azar(-1.2, 1.2), -rapidez * azar(0.6, 1), fuerza);
    p.angular.set(azar(0.5, 4) * (Math.random() < 0.8 ? 1 : -1), azar(-1.5, 1.5), azar(-2, 2));
    p.quietaPor = 0;
  }

  /** Gravedad, rebote contra el suelo, fricción; quieta cuando ya casi no se mueve. */
  private mover(p: Pieza, dt: number): void {
    if (p.estado !== 'cayendo') return;
    p.vel.y -= GRAVEDAD * dt;
    // Un poco de aire: los pedazos planos planean menos de lo que vuelan.
    const aire = Math.pow(0.7, dt);
    p.vel.x *= aire;
    p.vel.z *= aire;
    p.pos.addScaledVector(p.vel, dt);
    this.qPaso.setFromEuler(this.e.set(p.angular.x * dt, p.angular.y * dt, p.angular.z * dt));
    p.giro.multiply(this.qPaso);
    const radio = Math.min(p.tamano.x, p.tamano.y, p.tamano.z) / 2 + 0.06;
    const piso = this.suelo(p.pos.x, p.pos.z);
    if (p.pos.y - radio <= piso) {
      p.pos.y = piso + radio;
      if (p.vel.y < -1.2) {
        p.vel.y *= -0.22;
        p.angular.multiplyScalar(0.6);
      } else p.vel.y = 0;
      const roce = Math.pow(0.08, dt);
      p.vel.x *= roce;
      p.vel.z *= roce;
      p.angular.multiplyScalar(Math.pow(0.05, dt));
      if (p.vel.lengthSq() < 0.05) {
        p.quietaPor += dt;
        if (p.quietaPor > 0.4) p.estado = 'quieta';
      }
    }
  }

  /** Dónde está una pieza pegada a la masa: bajada `s` y girada con la masa alrededor del pie de la fachada. */
  private dondeVaPegada(p: Pieza, s: number, inclinacion: number, destino: Vector3): Vector3 {
    const y = p.centro.y - s;
    const z = p.centro.z - this.zS;
    const c = Math.cos(inclinacion);
    const sn = Math.sin(inclinacion);
    return destino.set(p.centro.x, y * c - z * sn, this.zS + y * sn + z * c);
  }

  private dibujarPiezas(s: number, inclinacion: number): void {
    this.q.setFromAxisAngle(this.v.set(1, 0, 0), inclinacion);
    for (let i = 0; i < this.piezas.length; i++) {
      const p = this.piezas[i];
      if (p.estado === 'pegada') {
        this.dondeVaPegada(p, s, inclinacion, p.pos);
        this.matriz.compose(p.pos, this.q, p.tamano);
      } else this.matriz.compose(p.pos, p.giro, p.tamano);
      this.fachada.setMatrixAt(i, this.matriz);
      this.fachada.setColorAt(i, this.tono.setScalar(p.estado === 'pegada' ? 1 : BRILLO_SUELTA));
    }
    this.fachada.instanceMatrix.needsUpdate = true;
    if (this.fachada.instanceColor) this.fachada.instanceColor.needsUpdate = true;
    for (let i = 0; i < this.escombros.length; i++) {
      const e = this.escombros[i];
      this.matriz.compose(e.pos, e.giro, e.estado === 'esperando' ? this.cero : e.tamano);
      this.concreto.setMatrixAt(i, this.matriz);
    }
    this.concreto.instanceMatrix.needsUpdate = true;
  }

  /** El polvo: revienta en la base, sale mientras la masa se hunde (más cuanto más rápido) y rueda por la calle. */
  private emitirPolvo(dt: number, t: number, s: number, rapidez: number): void {
    const f = 1 / (this.escalaPolvo * this.escalaPolvo);
    let tasa = 0;
    if (t < DERRUMBE.baseCede + 0.2) tasa += 240;
    if (s < this.alto) tasa += 38 * rapidez;
    else if (t < 8) tasa += 55 * (1 - suave(5, 8, t));
    this.porEmitir += tasa * f * dt;
    const n = Math.floor(this.porEmitir);
    if (n <= 0) return;
    this.porEmitir -= n;
    const arriba = this.alto - s;
    const cayendo = s < this.alto;
    this.polvo.emitir(n, (_, b) => {
      // Una de cada seis, del borde de arriba de la masa que se hunde (sube y se queda); el resto, de la base.
      if (cayendo && Math.random() < 0.16) {
        b.origen.set(azar(this.xA, this.xB), arriba, this.zS + azar(-1, 0.3));
        b.velocidad.set(azar(-0.8, 0.8), azar(0.3, 1.2), azar(0.3, 1.6));
        b.escala = azar(0.6, 1);
        return;
      }
      // Al reventar la base sale lento (no debe tapar la caída: lo que se ve es el edificio); con la masa encima,
      // más rápido; al final, rueda despacio por la calle.
      const vz = t < DERRUMBE.baseCede + 0.2 ? azar(0.8, 3) : cayendo ? azar(1.5, 4.5) : azar(1, 2.8);
      b.origen.set(azar(this.xA - 0.5, this.xB + 0.5), azar(0.2, 3.2), this.zS + azar(-0.4, 0.6));
      b.velocidad.set(azar(-2.2, 2.2), azar(0.3, 2.6), vz);
      b.escala = azar(0.7, 1.3);
    });
  }

  /** Un piso que toca el suelo: una ráfaga de polvo a ras y vidrios que revientan a lo largo de la fachada. */
  private golpe(k: number): void {
    const f = 1 / (this.escalaPolvo * this.escalaPolvo);
    this.polvo.emitir(Math.round(70 * f), (_, b) => {
      b.origen.set(azar(this.xA, this.xB), azar(0.2, 1.4), this.zS + azar(0, 0.8));
      b.velocidad.set(azar(-3, 3), azar(0, 1.2), azar(2.5, 7));
      b.escala = azar(0.8, 1.4);
    });
    if (k === 0) return;
    this.vidrios.emitir(28, (_, n) => {
      n.origen.set(azar(this.xA + 1, this.xB - 1), azar(0.4, 2.6), this.zS + 0.1);
      n.velocidad.set(azar(-2, 2), azar(0, 3), azar(2, 6));
      n.escala = azar(0.5, 1.3);
    });
  }

  /** El montón (una malla de alturas): mucho donde estaba el edificio, derramándose sobre el andén. */
  private geometriaMonton(): BufferGeometry {
    const x0 = this.xA - 1.2;
    const x1 = this.xB + 1.2;
    const z0 = this.zS - 9;
    const z1 = this.zS + 6;
    const nx = 72;
    const nz = 28;
    const posiciones = new Float32Array((nx + 1) * (nz + 1) * 3);
    const colores = new Float32Array((nx + 1) * (nz + 1) * 3);
    const uvs = new Float32Array((nx + 1) * (nz + 1) * 2);
    // La celda ciega del atlas, ida y vuelta: repetida sin que se vea la costura.
    const [u0, v0, u1, v1] = celdaAtlas(ATLAS_FACHADA.ciega.columna, ATLAS_FACHADA.ciega.fila);
    const vaiven = (s: number) => 0.06 + 0.88 * Math.abs((((s % 2) + 2) % 2) - 1);
    const color = new Color();
    for (let j = 0; j <= nz; j++) {
      for (let i = 0; i <= nx; i++) {
        const x = x0 + ((x1 - x0) * i) / nx;
        const z = z0 + ((z1 - z0) * j) / nz;
        const k = (j * (nx + 1) + i) * 3;
        posiciones[k] = x;
        posiciones[k + 1] = alturaMonton(x, z, this.xA, this.xB, this.zS);
        posiciones[k + 2] = z;
        // Gris de concreto con manchas de ladrillo y huecos más oscuros.
        const n = ruido(x * 1.7, z * 1.7);
        color.setRGB(0.1 + 0.07 * n, 0.095 + 0.06 * n, 0.085 + 0.05 * n);
        if (ruido(x * 0.9 + 40, z * 0.9) > 0.72) color.multiply(new Color(1.15, 0.85, 0.7));
        colores.set([color.r, color.g, color.b], k);
        uvs.set([u0 + (u1 - u0) * vaiven(x / 1.7 + z * 0.31), v0 + (v1 - v0) * vaiven(z / 1.4 - x * 0.23)], (k / 3) * 2);
      }
    }
    const indices: number[] = [];
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i;
        const b = a + 1;
        const c = a + nx + 1;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(posiciones, 3));
    g.setAttribute('color', new BufferAttribute(colores, 3));
    g.setAttribute('uv', new BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    // Las varillas: dobladas, oxidadas, saliendo del concreto. Crecen con el montón.
    const varillas = new Piezas();
    for (let i = 0; i < 74; i++) {
      const x = this.xA + 1 + hash(i, 51) * (this.xB - this.xA - 2);
      const z = this.zS - 1.5 + hash(i, 52) * 4.6;
      const y = alturaMonton(x, z, this.xA, this.xB, this.zS);
      if (y < 0.35) continue;
      const rumbo = new Vector3(hash(i, 53) - 0.5, 0.5 + hash(i, 54) * 0.6, hash(i, 55) - 0.25).normalize();
      const a = new Vector3(x, y - 0.15, z);
      const b = a.clone().addScaledVector(rumbo, 0.35 + hash(i, 56) * 0.5);
      rumbo.add(new Vector3((hash(i, 57) - 0.5) * 1.6, -0.4, hash(i, 58) - 0.4)).normalize();
      varillas.tubo(a, b, 0.012, 0.012, 4, 0x3a2417);
      varillas.tubo(b, b.clone().addScaledVector(rumbo, 0.3 + hash(i, 59) * 0.6), 0.012, 0.01, 4, 0x3a2417);
    }
    const hierros = varillas.crearGeometria();
    // Todas en el mismo punto de la textura (un gris parejo): su color es el del óxido.
    hierros.setAttribute('uv', new BufferAttribute(new Float32Array(hierros.getAttribute('position').count * 2).map((_, i) => (i % 2 ? v0 + (v1 - v0) / 2 : u0 + (u1 - u0) / 2)), 2));
    const junta = mergeGeometries([g, hierros]);
    g.dispose();
    hierros.dispose();
    return junta;
  }

  destruir(): void {
    this.polvo.destruir();
    this.vidrios.destruir();
    this.grupo.traverse((o) => {
      const malla = o as Mesh;
      if (malla.isMesh && o !== this.polvo.malla && o !== this.vidrios.malla) {
        malla.geometry.dispose();
        (malla.material as MeshStandardMaterial).dispose();
      }
    });
  }
}

/** La altura del montón en (x, z): alto donde estaba el edificio; hacia la calle baja hasta el andén, en ~5.5 m. */
export function alturaMonton(x: number, z: number, xA: number, xB: number, zS: number): number {
  if (x < xA - 1.2 || x > xB + 1.2) return 0;
  const lados = suave(xA - 1.2, xA + 2, x) * (1 - suave(xB - 2, xB + 1.2, x));
  const fondo = z <= zS ? 3.4 : 3.4 * Math.pow(Math.max(0, 1 - (z - zS) / 5.5), 1.5);
  const n = 0.7 + 0.6 * ruido(x * 0.45, z * 0.45) + 0.25 * (ruido(x * 1.6, z * 1.6) - 0.5);
  return Math.max(0, fondo * lados * n);
}

/** Una caja de 1×1×1 cuyas caras de frente y de atrás llevan todo el pedazo de atlas, y los cantos una franja de muro. */
function cajaDeAtlas(): BoxGeometry {
  const g = new BoxGeometry(1, 1, 1);
  const uv = g.getAttribute('uv') as BufferAttribute;
  // Caras de BoxGeometry, de a 4 vértices: +x, −x, +y, −y, +z, −z. Los cantos (las 4 primeras) toman una franja del
  // muro de arriba del pedazo (encima de la ventana): el borde izquierdo trae el marco oscuro y, en la niebla, cada
  // pieza se veía con contorno de dibujo animado.
  for (let v = 0; v < 16; v++) uv.setXY(v, 0.45 + uv.getX(v) * 0.1, 0.9 + uv.getY(v) * 0.07);
  uv.needsUpdate = true;
  return g;
}

/** El material de la fachada, pero el atlas de cada instancia sale de su atributo `atlasUv` (u0, v0, u1, v1). */
function materialDeAtlas(fachada: TexturasSuperficie): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ map: fachada.color, roughnessMap: fachada.rugosidad, roughness: 1, metalness: 0 });
  material.name = 'derrumbe-fachada';
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', 'attribute vec4 atlasUv;\n#include <common>')
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
        #ifdef USE_MAP
          vMapUv = mix(atlasUv.xy, atlasUv.zw, uv);
        #endif
        #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv = mix(atlasUv.xy, atlasUv.zw, uv);
        #endif`,
      );
  };
  material.customProgramCacheKey = () => 'derrumbe-atlas';
  return material;
}
