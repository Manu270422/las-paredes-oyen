// Aquí está lo de afuera del edificio (C4: la calle, el final del Piso 1). Lo arma el nivel si su mapa trae
// `exterior` (DefExterior), y hace tres cosas:
// 1. Arma la calle una sola vez, al armar el piso (ModeloExterior y mundo/calle/): la fachada, los andenes, la calzada, las
//    vallas, los carros, los vecinos, los postes y sus cables, los árboles, el cielo. Todo queda en `afuera`, OCULTO hasta que se marca su bandera (la puerta
//    principal abierta): mientras tanto no se dibuja. Sus shaders sí se compilan en la carga (Three compila también
//    lo oculto), así que el primer vistazo a la calle no da un tirón.
// 2. El marco de la entrada (`portal`: jambas y dintel alrededor de la puerta) está siempre: es parte del vestíbulo.
// 3. El aire: adentro la niebla es negra y espesa; afuera, gris azulada y más rala, con el cielo detrás y más luz
//    ambiente (el resplandor de la ciudad). Paso de una a otra según dónde está la cámara, en los metros de la
//    entrada, sin cortes. Al ocultarse o al soltar el piso, dejo la niebla y la luz como estaban.
//    Lo mojado (render/SueloMojado) recibe de aquí, cada fotograma, lo mismo que se ve: el cielo, el polvo, los faroles y el
//    alto del edificio, que en los charcos también se cae.
// 4. La lluvia (LluviaExterior, y sus salpicaduras) y su sonido con el de la ciudad lejos: bajitos desde el vestíbulo, llenos en la calle.
// 5. El derrumbe (Derrumbe): armado oculto desde el principio; lo empieza el guion del piso. Su polvo espesa la
//    niebla (te traga) y tapa la lluvia un rato.
import {
  AdditiveBlending,
  Color,
  FogExp2,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Sprite,
  SpriteMaterial,
  Vector3,
  type Object3D,
  type Scene,
} from 'three';
import type { FuenteSonido } from '../audio/FuenteSonido';
import { CONFIG } from '../config/ConfiguracionJuego';
import { LluviaExterior } from '../render/LluviaExterior';
import type { BibliotecaMateriales } from '../render/Materiales';
import { CieloExterior } from '../render/CieloExterior';
import { SalpicadurasLluvia } from '../render/SalpicadurasLluvia';
import { crearAireMojado, mojarSuelo, type AireMojado } from '../render/SueloMojado';
import { escalaExterior, type Pintura } from '../render/texturas/PintorExterior';
import { texturaExterior, texturasExterior, type TexturasSuperficie } from '../render/texturas/TexturasExterior';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { ponerCosa, type Utileria } from './calle/Cosas';
import { luzPorLaPuerta } from './calle/LuzPuerta';
import { fija, Piezas } from './calle/Piezas';
import { construirTendido, farolLejano, RADIO_TENDIDO } from './calle/Postes';
import { construirVecinos } from './calle/Vecinos';
import type { CajaColision } from './Colisiones';
import { Acumulador } from './ConstructorGeometria';
import type { Lampara } from './Lampara';
import type { Rejilla } from './Rejilla';
import type { DefExterior } from './datos/TiposMapa';
import { COLOR_POLVO, Derrumbe, hundimiento, type DetalleDerrumbe } from './Derrumbe';
import {
  altoEdificio,
  aviso,
  construirCalle,
  construirCarro,
  construirEdificio,
  construirPortal,
  construirVallas,
  DESNIVEL_CALZADA,
  medidasCalle,
  ponerCamioneta,
} from './ModeloExterior';
import { cargarCamioneta, mallaCamioneta } from './vehiculos/Camioneta';

/** El aire de afuera: la niebla, la luz ambiente y el cielo. El horizonte del cielo es el color de la niebla. */
export const AIRE_AFUERA = {
  niebla: 0x2c3038,
  densidad: 0.03,
  cielo: 0x8a93a8,
  suelo: 0x3a2c22,
  intensidad: 2.4,
  cenit: 0x0b0e14,
  resplandor: 0x6b3d1c,
} as const;

/** El color del sodio de los faroles. */
export const LUZ_SODIO = 0xffa64d;

/**
 * Metros de las transiciones, contados desde la fachada (hacia adentro y hacia afuera). La luz ambiente cambia solo en
 * la entrada: el vestíbulo sigue a oscuras. La niebla cambia desde el fondo del vestíbulo: con la negra de adentro,
 * la calle se veía negra desde la puerta abierta. (Todo esto pasa solo con la puerta ya abierta.)
 */
const TRANSICION = { luz: 1.8, niebla: 10, afuera: 1.4 } as const;

/** Cuántas gotas de lluvia, según el detalle (baja, media, alta). */
const GOTAS: Record<DetalleDerrumbe, number> = { 0: 700, 1: 1500, 2: 2600 };
/** Y cuántas salpicaduras en el suelo. */
const SALPICADURAS: Record<DetalleDerrumbe, number> = { 0: 0, 1: 420, 2: 900 };
/** Las balizas de las vallas: ámbar, un destello cada segundo y medio (s). */
const BALIZA = { color: 0xff8a1e, cada: 1.5, dura: 0.32 } as const;
/** Los volúmenes de la lluvia y la ciudad: desde el fondo del vestíbulo y en la calle. */
const VOLUMEN = { lluvia: [0.08, 0.55], ciudad: [0.03, 0.22] } as const;
/** Cuánto suma sobre el piso la luz que entra por la puerta. */
const LUZ_PUERTA = 0.036;
/** Lo que el polvo tapa del cielo: ya con poco más de la mitad de su espesor, todo. Cuando se asienta, algo se vuelve a ver. */
const VELO = 1.7;
/** Con el polvo más espeso: cuánto más densa la niebla, cuánta más luz (el polvo refleja el farol y la ciudad). */
const POLVO = { densidad: 0.2, intensidad: 0.15, mezcla: 0.85 } as const;

/** El detalle de lo de afuera según el tamaño de las texturas del perfil de calidad (256 baja, 512 media, 1024 alta). */
export function detalleExterior(tamanoTextura: number): DetalleDerrumbe {
  return tamanoTextura <= 256 ? 0 : tamanoTextura <= 512 ? 1 : 2;
}

interface Aire {
  niebla: Color;
  densidad: number;
  cielo: Color;
  suelo: Color;
  intensidad: number;
}

const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class Exterior {
  /** Lo que está siempre: el marco de la puerta principal, del lado del vestíbulo. */
  readonly portal: Group;
  /** Lo de afuera: oculto (no se dibuja) hasta que se marca la bandera de `visibleCon`. */
  readonly afuera = new Group();
  /** Lo que choca afuera (los carros, los postes de los faroles) y las jambas de la entrada. */
  readonly cajas: CajaColision[] = [];
  /** El edificio que se viene abajo (lo empieza el guion). */
  readonly derrumbe: Derrumbe;

  private readonly cielo: CieloExterior;
  private readonly lluvia: LluviaExterior;
  private sonidoLluvia: FuenteSonido | null = null;
  private sonidoCiudad: FuenteSonido | null = null;
  /** La luz del aire de ahora (la de afuera, más la del polvo), para la nube de polvo. */
  private readonly luzAire = new Color();
  private readonly sodio = new Color(LUZ_SODIO);
  private readonly luzFarol = new Color();
  private readonly cabezaFarol = new Vector3(0, -100, 0);
  private readonly halos: Array<{ sprite: Sprite; lampara: Lampara | null; baliza?: number }> = [];
  private readonly salpicaduras: SalpicadurasLluvia | null;
  /** Lo que reflejan los suelos mojados y los carros. */
  private readonly mojado: AireMojado;
  /** Los faroles que se reflejan: el de verdad brilla lo que brille su lámpara. */
  private readonly reflejados: Array<Lampara | null> = [];
  private readonly alto: number;
  /** La luz del farol que entra por la puerta abierta. */
  private luzPuerta: ReturnType<typeof luzPorLaPuerta> | null = null;
  private reloj = 0;
  private readonly zFachada: number;
  private mostrado = false;
  /** Ya solté el piso (la camioneta que llegue tarde no se pone). */
  private destruido = false;
  /** Lo que había antes de tocar el aire (para devolverlo). Null: no lo he tocado. */
  private interior: Aire | null = null;
  private niebla: FogExp2 | null = null;
  private luz: HemisphereLight | null = null;
  private readonly camara = new Vector3();

  constructor(
    private readonly def: DefExterior,
    rejilla: Rejilla,
    materiales: BibliotecaMateriales,
    lamparas: readonly Lampara[],
    puerta: { ancho: number; alto: number },
  ) {
    const C = CONFIG.celda;
    const { anisotropia, tamano } = materiales.detalle;
    const detalle = detalleExterior(tamano);
    const pintura: Pintura = { escala: escalaExterior(tamano), textos: def.avisos };
    const m = medidasCalle(def);
    this.zFachada = m.zFachada;
    this.alto = altoEdificio(def);
    this.afuera.name = 'exterior';
    this.afuera.visible = false;

    const portal = construirPortal(def, materiales, puerta.ancho, puerta.alto);
    this.portal = portal.objeto;
    this.cajas.push(...portal.cajas);

    // Todo lo suelto de la calle termina en dos mallas: una mate y una que brilla mojada. Los letreros, en otra.
    const mate = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, name: 'exterior-mate' });
    const liso = new MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.18, name: 'exterior-liso' });
    const util: Utileria = { mate: new Piezas(), liso: new Piezas() };
    const letreros = def.avisos ? new Acumulador() : null;
    const matAvisos = def.avisos ? materialAvisos(texturaExterior('avisos', pintura, anisotropia)) : null;

    const fachada = texturasExterior('fachada', pintura, anisotropia);
    const edificio = construirEdificio(def, fachada, () => ({ mate: new Piezas(), liso: new Piezas() }), { mate, liso, avisos: matAvisos });
    this.afuera.add(edificio.objeto, edificio.relieve);
    this.derrumbe = new Derrumbe(def, fachada, edificio.objeto, detalle, edificio.relieve);
    this.afuera.add(this.derrumbe.grupo);
    const luces = new Piezas();
    const acometidas = construirVecinos(def, fachada, { grupo: this.afuera, util, luces, letreros });

    // El suelo, mojado: refleja el cielo, los faroles y lo oscuro del edificio.
    this.mojado = crearAireMojado({ cenit: AIRE_AFUERA.cenit, horizonte: AIRE_AFUERA.niebla, resplandor: AIRE_AFUERA.resplandor, sodio: LUZ_SODIO });
    this.mojado.uEdificio.value.set(m.zFachada, def.edificio.x0 * C, def.edificio.x1 * C, this.alto);
    this.mojado.uMuro.value.set(m.zFondo, 2.5, 7.6, 12.5);
    const { cebra } = def.calle;
    const calzada = suelo(texturasExterior('asfalto', pintura, anisotropia), 'exterior-calzada');
    mojarSuelo(calzada, this.mojado, { calzada: { zBordillo: m.zBordillo, zOpuesto: m.zBordilloOpuesto, cebra: cebra ? [cebra.x0 * C, cebra.x1 * C] : [0, -1] }, detalle });
    const anden = suelo(texturasExterior('anden', pintura, anisotropia), 'exterior-anden');
    mojarSuelo(anden, this.mojado, { detalle });
    this.afuera.add(construirCalle(def, { anden, calzada }, texturasExterior('muro', pintura, anisotropia), util));

    // Las vallas, justo donde termina lo que se camina de la calle (las celdas de afuera de la rejilla).
    const [gx0, gx1] = columnasDeAfuera(rejilla);
    const xs = [gx0 * C, (gx1 + 1) * C] as const;
    const vallas = construirVallas(def, xs, texturaExterior('valla', pintura, anisotropia), util);
    this.afuera.add(vallas.objeto);
    if (letreros && def.avisos) {
      const zc = (m.zBordillo + m.zBordilloOpuesto) / 2;
      aviso(letreros, 'obra', new Vector3(xs[0] + 0.2, 0.86, zc + 0.4), new Vector3(1, 0, 0), 1.6);
      aviso(letreros, 'obra', new Vector3(xs[1] - 0.2, 0.86, zc - 0.9), new Vector3(-1, 0, 0), 1.6);
      const alSur = new Vector3(0, 0, -1);
      aviso(letreros, 'grafiti', new Vector3(def.avisos.xGrafiti * C, 1.42, m.zFondo - 0.012), alSur, 3.6);
      for (const x of def.avisos.xAfiches) aviso(letreros, 'afiches', new Vector3(x * C, 1.35, m.zFondo - 0.014), alSur, 1.9);
    }

    const carros: Array<{ objeto: Group; color: number }> = [];
    (def.carros ?? []).forEach((d, i) => {
      const enCalzada = d.y * C > m.zBordillo && d.y * C < m.zBordilloOpuesto;
      const carro = construirCarro(d, enCalzada ? DESNIVEL_CALZADA : 0);
      this.afuera.add(carro.objeto);
      this.cajas.push(carro.caja);
      carros.push({ objeto: carro.objeto, color: d.color });
      const { minX, maxX, minZ, maxZ } = carro.caja;
      this.mojado.uCarros.value[i]?.set((minX + maxX) / 2, (minZ + maxZ) / 2, (maxX - minX) / 2 - 0.12, (maxZ - minZ) / 2 - 0.06);
    });
    // La camioneta del creador (un modelo 3D) llega en segundo plano y reemplaza a cada carro de cajas. Si no
    // carga, quedan los de cajas. En calidad baja, sin barniz ni reflejos.
    if (carros.length > 0) {
      void cargarCamioneta().then((camioneta) => {
        if (!camioneta || this.destruido) return;
        for (const c of carros) ponerCamioneta(c.objeto, mallaCamioneta(camioneta.geometria, camioneta.forma, c.color, detalle > 0 ? this.mojado : null));
      });
    }

    // Los faroles de verdad (lámparas del mapa): su poste choca y su cabeza lleva un halo que sigue su brillo.
    const halo = texturaExterior('halo', { escala: 1 }, 1);
    for (const l of lamparas) {
      if (!l.pie) continue;
      this.cajas.push({ minX: l.pie.x - 0.12, maxX: l.pie.x + 0.12, minZ: l.pie.z - 0.12, maxZ: l.pie.z + 0.12 });
      this.agregarHalo(halo, l.posicion.x, l.posicion.y - 0.06, l.posicion.z, 2.8, l);
      this.reflejar(l.posicion.x, l.posicion.y, l.posicion.z, l);
      if (this.cabezaFarol.y < 0) this.cabezaFarol.set(l.posicion.x, l.posicion.y - 0.2, l.posicion.z);
    }
    if (this.cabezaFarol.y > 0) {
      const xc = ((def.entrada.x0 + def.entrada.x1) / 2) * C;
      this.luzPuerta = luzPorLaPuerta(this.cabezaFarol, xc - puerta.ancho / 2, xc + puerta.ancho / 2, (def.edificio.y1 - 1) * C, puerta.alto, LUZ_SODIO);
      this.afuera.add(this.luzPuerta);
    }
    // Los faroles lejanos, más allá de las vallas, a lo largo de la calle: sin luz real, solo su cabeza y su halo.
    const vidrios = new Piezas();
    const ladoLejos = m.zBordilloOpuesto + 0.5;
    const ladoCerca = m.zBordillo - 0.5;
    const lejanos: Array<[number, number, number]> = [
      [xs[0] - 11, ladoLejos, 0],
      [xs[1] + 13, ladoLejos, 0],
      [xs[0] - 24, ladoCerca, Math.PI],
      [xs[1] + 26, ladoCerca, Math.PI],
      [xs[0] - 37, ladoLejos, 0],
      [xs[1] + 39, ladoLejos, 0],
    ];
    for (const [x, z, rot] of lejanos) {
      farolLejano(x, z, rot, 6.2, util.liso, vidrios);
      this.agregarHalo(halo, x, 6.14, z, 2.4, null);
      this.reflejar(x, 6.2, z, null);
    }
    this.afuera.add(vidrios.malla(new MeshBasicMaterial({ color: new Color(LUZ_SODIO).multiplyScalar(1.6), name: 'exterior-vidrios' }), 'exterior-vidrios'));
    // Las balizas de las vallas.
    vallas.balizas.forEach((p, i) => this.agregarHalo(halo, p.x, p.y, p.z, 0.9, null, i * 0.37));

    // Los postes de la luz y las cosas de la cuadra.
    const zTendido = m.zBordilloOpuesto + 0.42;
    const postes = (def.tendido ?? []).map((q) => ({ x: q.x * C, transformador: q.transformador }));
    if (postes.length > 0) construirTendido(util.mate, util.liso, zTendido, postes, acometidas);
    for (const q of postes) this.cajas.push({ minX: q.x - RADIO_TENDIDO, maxX: q.x + RADIO_TENDIDO, minZ: zTendido - RADIO_TENDIDO, maxZ: zTendido + RADIO_TENDIDO });
    for (const d of def.cosas ?? []) {
      const [x, z] = [d.x * C, d.y * C];
      const caja = ponerCosa(util, d, x, z, z > m.zBordillo && z < m.zBordilloOpuesto ? -DESNIVEL_CALZADA : 0);
      if (caja) this.cajas.push(caja);
    }
    this.afuera.add(util.mate.malla(mate, 'exterior-cosas-mate'), util.liso.malla(liso, 'exterior-cosas-lisas'));
    if (luces.vertices > 0) this.afuera.add(luces.malla(new MeshBasicMaterial({ vertexColors: true, name: 'exterior-ventanas' }), 'exterior-ventanas'));
    if (letreros && matAvisos) this.afuera.add(fija(new Mesh(letreros.crearGeometria(), matAvisos), 'exterior-letreros'));

    this.cielo = new CieloExterior({ cenit: AIRE_AFUERA.cenit, horizonte: AIRE_AFUERA.niebla, resplandor: AIRE_AFUERA.resplandor });
    this.afuera.add(this.cielo.malla);

    this.lluvia = new LluviaExterior(GOTAS[detalle], m.zFachada);
    this.lluvia.fijarLuz(this.cabezaFarol, 7);
    this.afuera.add(this.lluvia.malla);
    this.salpicaduras = SALPICADURAS[detalle] > 0 ? new SalpicadurasLluvia(SALPICADURAS[detalle], { ...m, desnivel: DESNIVEL_CALZADA }) : null;
    if (this.salpicaduras) {
      this.salpicaduras.fijarLuz(this.cabezaFarol, 8);
      this.afuera.add(this.salpicaduras.malla);
    }
  }

  /** Un farol más en los charcos. Los que no caben en el sombreador (según la calidad) no se reflejan. */
  private reflejar(x: number, y: number, z: number, lampara: Lampara | null): void {
    const i = this.reflejados.length;
    const lugar = this.mojado.uFaroles.value[i];
    if (!lugar) return;
    lugar.set(x, y, z, lampara ? 0 : 1);
    this.reflejados.push(lampara);
  }

  private agregarHalo(textura: SpriteMaterial['map'], x: number, y: number, z: number, tamano: number, lampara: Lampara | null, baliza?: number): void {
    const material = new SpriteMaterial({ map: textura, color: baliza === undefined ? LUZ_SODIO : BALIZA.color, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 });
    const sprite = new Sprite(material);
    sprite.position.set(x, y, z);
    sprite.scale.set(tamano, tamano, 1);
    sprite.name = 'exterior-halo';
    this.afuera.add(sprite);
    this.halos.push({ sprite, lampara, baliza });
  }

  /** ¿Ya se ve la calle? */
  get visible(): boolean {
    return this.mostrado;
  }

  /** La bandera que lo destapa, en plena partida. */
  alBandera(nombre: string): void {
    if (nombre === this.def.visibleCon) this.mostrar(true);
  }

  /** Al armar el piso o cargar una partida: visible si su bandera ya está. */
  restablecer(tiene: (bandera: string) => boolean): void {
    this.derrumbe.reiniciar();
    this.lluvia.fijarIntensidad(1);
    this.salpicaduras?.fijarIntensidad(1);
    this.mostrar(tiene(this.def.visibleCon));
  }

  private mostrar(si: boolean): void {
    this.mostrado = si;
    this.afuera.visible = si;
    if (!si) {
      this.devolverAire();
      this.callar();
    }
  }

  /** La lluvia y la ciudad, en bucle (las prendo al primer fotograma con la calle visible). */
  private sonar(ctx: ContextoJuego, tAfuera: number): void {
    if (!this.sonidoLluvia) this.sonidoLluvia = ctx.audio.reproducir('lluvia', { bus: 'ambiente', bucle: true, volumen: 0 });
    if (!this.sonidoCiudad) this.sonidoCiudad = ctx.audio.reproducir('ciudad', { bus: 'ambiente', bucle: true, volumen: 0 });
    const [l0, l1] = VOLUMEN.lluvia;
    const [c0, c1] = VOLUMEN.ciudad;
    this.sonidoLluvia?.fijarVolumen(l0 + (l1 - l0) * tAfuera, 0.25);
    this.sonidoCiudad?.fijarVolumen(c0 + (c1 - c0) * tAfuera, 0.25);
  }

  private callar(): void {
    this.sonidoLluvia?.detener(0.3);
    this.sonidoCiudad?.detener(0.3);
    this.sonidoLluvia = null;
    this.sonidoCiudad = null;
  }

  /** Cada fotograma (con la calle visible): el cielo con la cámara, el aire según dónde estoy y los halos. */
  actualizar(dt: number, ctx: ContextoJuego): void {
    if (!this.mostrado) return;
    const p = ctx.camara.getWorldPosition(this.camara);
    this.cielo.actualizar(dt, p.x, p.y, p.z);
    const fin = this.zFachada + TRANSICION.afuera;
    const tNiebla = suave(this.zFachada - TRANSICION.niebla, fin, p.z);
    this.derrumbe.actualizar(dt);
    const polvo = this.derrumbe.espesor;
    this.aplicarAire(ctx.escena, tNiebla, this.cuantoAfuera(p.z), polvo);
    this.reloj = (this.reloj + dt) % 3600;
    for (const h of this.halos) (h.sprite.material as SpriteMaterial).opacity = this.brillo(h) * (1 - 0.7 * polvo);
    this.lluvia.actualizar(dt, p.x, p.y, p.z);
    this.lluvia.fijarIntensidad(1 - 0.75 * polvo);
    this.salpicaduras?.actualizar(dt, p.x, p.y, p.z);
    this.salpicaduras?.fijarIntensidad(1 - 0.8 * polvo);
    this.mojar(polvo);
    if (this.luzPuerta) {
      const farol = ctx.nivel.lamparas.find((l) => l.pie)?.factor ?? 0;
      this.luzPuerta.visible = !this.derrumbe.empezado;
      this.luzPuerta.material.opacity = LUZ_PUERTA * farol;
    }
    this.sonar(ctx, tNiebla);
    // La nube de polvo, con la luz y la niebla de ahora.
    if (this.niebla && this.luz) {
      // Tibia y tan clara como la niebla de polvo: si no, cada mota se ve como una mancha oscura (y azulada) contra
      // el resplandor naranja del cielo.
      this.luzAire.copy(LUZ_POLVO).multiplyScalar(this.luz.intensity / AIRE_AFUERA.intensidad);
      const farol = ctx.nivel.lamparas.find((l) => l.pie)?.factor ?? 0;
      this.derrumbe.polvo.iluminar(this.luzAire, this.luzFarol.copy(this.sodio).multiplyScalar(0.9 * farol), this.cabezaFarol, 11);
      this.derrumbe.vidrios.iluminar(this.luzAire, this.luzFarol.copy(this.sodio).multiplyScalar(1.6 * farol), this.cabezaFarol, 9);
      this.derrumbe.polvo.niebla(this.niebla.color, this.niebla.density);
      this.derrumbe.vidrios.niebla(this.niebla.color, this.niebla.density);
    }
  }

  private brillo({ lampara, baliza }: (typeof this.halos)[number]): number {
    if (baliza === undefined) return lampara ? 0.85 * lampara.factor : 0.7;
    const t = (this.reloj + baliza) % BALIZA.cada;
    return t < BALIZA.dura ? Math.sin((t / BALIZA.dura) * Math.PI) : 0.05;
  }

  /** Lo que hay para reflejar, ahora: el polvo, el farol según su brillo, y el edificio, que se viene abajo. */
  private mojar(polvo: number): void {
    const { mojado, derrumbe, niebla } = this;
    mojado.uTiempo.value = this.reloj;
    // El polvo del cielo es el de la niebla: así el fondo de la calle y las casas se pierden en lo mismo.
    const velo = Math.min(1, polvo * VELO);
    mojado.uVelo.value = velo;
    if (niebla) {
      mojado.uPolvo.value.copy(niebla.color);
      this.cielo.cubrir(niebla.color, velo);
    }
    this.reflejados.forEach((l, i) => {
      mojado.uFaroles.value[i].w = (l ? l.factor * 1.5 : 1) * (1 - 0.8 * polvo);
    });
    mojado.uEdificio.value.w = Math.max(3, this.alto - (derrumbe.empezado ? hundimiento(derrumbe.tiempo, this.alto) : 0));
  }

  /** Cuánto estoy afuera, de 0 (adentro) a 1 (en el andén). Para el guion y las pruebas. */
  cuantoAfuera(z: number): number {
    return suave(this.zFachada - TRANSICION.luz, this.zFachada + TRANSICION.afuera, z);
  }

  /**
   * Mezclo el aire de adentro (el que encontré) con el de afuera (0 adentro, 1 afuera): la niebla con t, la luz con
   * tLuz. Encima, el polvo del derrumbe (0..1): la niebla se vuelve de su color, mucho más densa, y algo más clara.
   */
  private aplicarAire(escena: Scene, t: number, tLuz: number, polvo: number): void {
    if (!this.interior) {
      const niebla = escena.fog instanceof FogExp2 ? escena.fog : null;
      const luz = buscarLuzAmbiente(escena);
      if (!niebla || !luz) return;
      this.niebla = niebla;
      this.luz = luz;
      this.interior = {
        niebla: niebla.color.clone(),
        densidad: niebla.density,
        cielo: luz.color.clone(),
        suelo: luz.groundColor.clone(),
        intensidad: luz.intensity,
      };
    }
    const a = this.interior;
    const niebla = this.niebla!;
    const luz = this.luz!;
    niebla.color.copy(a.niebla).lerp(COLORES.niebla, t).lerp(COLORES.polvo, polvo * POLVO.mezcla);
    niebla.density = a.densidad + (AIRE_AFUERA.densidad - a.densidad) * t + POLVO.densidad * polvo;
    luz.color.copy(a.cielo).lerp(COLORES.cielo, tLuz);
    luz.groundColor.copy(a.suelo).lerp(COLORES.suelo, tLuz);
    luz.intensity = a.intensidad + (AIRE_AFUERA.intensidad - a.intensidad) * tLuz + POLVO.intensidad * polvo;
  }

  /** Dejo la niebla y la luz ambiente como las encontré. */
  private devolverAire(): void {
    const a = this.interior;
    if (!a || !this.niebla || !this.luz) return;
    this.niebla.color.copy(a.niebla);
    this.niebla.density = a.densidad;
    this.luz.color.copy(a.cielo);
    this.luz.groundColor.copy(a.suelo);
    this.luz.intensity = a.intensidad;
    this.interior = null;
  }

  /** Al soltar el piso: el aire vuelve a ser el de adentro (la niebla y la luz son de la escena, no del nivel). */
  destruir(): void {
    this.destruido = true;
    this.devolverAire();
    this.callar();
    this.derrumbe.destruir();
    this.lluvia.destruir();
    this.salpicaduras?.destruir();
  }
}

/** Un suelo de la calle, con su textura. */
function suelo({ color, rugosidad }: TexturasSuperficie, name: string): MeshStandardMaterial {
  return new MeshStandardMaterial({ map: color, roughnessMap: rugosidad, roughness: 1, metalness: 0, name });
}

/** Lo pintado o pegado sobre otra cosa: apenas por delante, sin tapar lo que venga después. */
function materialAvisos(map: SpriteMaterial['map']): MeshStandardMaterial {
  return new MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 0.62, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, name: 'exterior-avisos' });
}

/** La luz con que se ve una mota de polvo con el aire de afuera (la de la niebla de polvo, algo más tibia). */
const LUZ_POLVO = new Color(0.17, 0.15, 0.13);

const COLORES = {
  niebla: new Color(AIRE_AFUERA.niebla),
  cielo: new Color(AIRE_AFUERA.cielo),
  suelo: new Color(AIRE_AFUERA.suelo),
  /** La niebla con polvo: el polvo con la poca luz de la noche. */
  // Del brillo de la niebla de la calle (el tono del juego aclara mucho lo oscuro: más, y todo se veía crema).
  // Y tibio, como la nube: el farol la prende por dentro. Gris, el fondo de la calle parecía un hueco en medio del polvo.
  polvo: new Color(COLOR_POLVO).multiplyScalar(0.17).multiply(new Color(1, 0.74, 0.52)),
};

function buscarLuzAmbiente(escena: Scene): HemisphereLight | null {
  return (escena.children.find((o: Object3D) => (o as HemisphereLight).isHemisphereLight) as HemisphereLight | undefined) ?? null;
}

/** Las columnas (primera y última) de las celdas de afuera de la rejilla: ahí van las vallas. */
export function columnasDeAfuera(rejilla: Rejilla): [number, number] {
  let min = Infinity;
  let max = -Infinity;
  for (let gy = 0; gy < rejilla.alto; gy++) {
    for (let gx = 0; gx < rejilla.ancho; gx++) {
      if (!rejilla.esExterior(gx, gy)) continue;
      min = Math.min(min, gx);
      max = Math.max(max, gx);
    }
  }
  if (!Number.isFinite(min)) throw new Error('El mapa tiene `exterior` pero ninguna celda de afuera (",") en la rejilla.');
  return [min, max];
}
