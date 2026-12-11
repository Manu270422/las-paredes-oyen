// Aquí está lo de afuera del edificio (C4: la calle, el final del Piso 1). Lo arma el nivel si su mapa trae
// `exterior` (DefExterior), y hace tres cosas:
// 1. Arma la calle una sola vez, al armar el piso (ModeloExterior): la fachada, los andenes, la calzada, las vallas,
//    los carros, los vecinos, el cielo. Todo queda en `afuera`, OCULTO hasta que se marca su bandera (la puerta
//    principal abierta): mientras tanto no se dibuja. Sus shaders sí se compilan en la carga (Three compila también
//    lo oculto), así que el primer vistazo a la calle no da un tirón.
// 2. El marco de la entrada (`portal`: jambas y dintel alrededor de la puerta) está siempre: es parte del vestíbulo.
// 3. El aire: adentro la niebla es negra y espesa; afuera, gris azulada y más rala, con el cielo detrás y más luz
//    ambiente (el resplandor de la ciudad). Paso de una a otra según dónde está la cámara, en los metros de la
//    entrada, sin cortes. Al ocultarse o al soltar el piso, dejo la niebla y la luz como estaban.
// 4. La lluvia (LluviaExterior) y su sonido con el de la ciudad lejos: bajitos desde el vestíbulo, llenos en la calle.
// 5. El derrumbe (Derrumbe): armado oculto desde el principio; lo empieza el guion del piso. Su polvo espesa la
//    niebla (te traga) y tapa la lluvia un rato.
import {
  AdditiveBlending,
  Color,
  FogExp2,
  Group,
  HemisphereLight,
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
import { texturaHalo, texturasAnden, texturasAsfalto, texturasFachada, texturaValla } from '../render/texturas/TexturasExterior';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { CajaColision } from './Colisiones';
import type { Lampara } from './Lampara';
import type { Rejilla } from './Rejilla';
import type { DefExterior } from './datos/TiposMapa';
import { COLOR_POLVO, Derrumbe, type DetalleDerrumbe } from './Derrumbe';
import {
  construirCalle,
  construirCarro,
  construirEdificio,
  construirPortal,
  construirVallas,
  construirVecinos,
  DESNIVEL_CALZADA,
  farolLejano,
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
/** Los volúmenes de la lluvia y la ciudad: desde el fondo del vestíbulo y en la calle. */
const VOLUMEN = { lluvia: [0.08, 0.55], ciudad: [0.03, 0.22] } as const;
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
  private readonly halos: Array<{ sprite: Sprite; lampara: Lampara | null }> = [];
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
    const anisotropia = materiales.detalle.anisotropia;
    const m = medidasCalle(def);
    this.zFachada = m.zFachada;
    this.afuera.name = 'exterior';
    this.afuera.visible = false;

    const portal = construirPortal(def, materiales, puerta.ancho, puerta.alto);
    this.portal = portal.objeto;
    this.cajas.push(...portal.cajas);

    const fachada = texturasFachada(anisotropia);
    const detalle = detalleExterior(materiales.detalle.tamano);
    const edificio = construirEdificio(def, fachada);
    this.afuera.add(edificio);
    this.derrumbe = new Derrumbe(def, fachada, edificio, detalle);
    this.afuera.add(this.derrumbe.grupo);
    this.afuera.add(construirVecinos(def, fachada));
    this.afuera.add(construirCalle(def, materiales, texturasAsfalto(anisotropia), texturasAnden(anisotropia)));

    // Las vallas, justo donde termina lo que se camina de la calle (las celdas de afuera de la rejilla).
    const [gx0, gx1] = columnasDeAfuera(rejilla);
    this.afuera.add(construirVallas(def, [gx0 * C, (gx1 + 1) * C], texturaValla(anisotropia)));

    const carros: Array<{ objeto: Group; color: number }> = [];
    for (const d of def.carros ?? []) {
      const enCalzada = d.y * C > m.zBordillo && d.y * C < m.zBordilloOpuesto;
      const carro = construirCarro(d, enCalzada ? DESNIVEL_CALZADA : 0);
      this.afuera.add(carro.objeto);
      this.cajas.push(carro.caja);
      carros.push({ objeto: carro.objeto, color: d.color });
    }
    // La camioneta del creador (un modelo 3D) llega en segundo plano y reemplaza a cada carro de cajas. Si no
    // carga, quedan los de cajas. En calidad baja, sin barniz.
    if (carros.length > 0) {
      void cargarCamioneta().then((camioneta) => {
        if (!camioneta || this.destruido) return;
        for (const c of carros) ponerCamioneta(c.objeto, mallaCamioneta(camioneta.geometria, camioneta.forma, c.color, detalle > 0));
      });
    }

    // Los faroles de verdad (lámparas del mapa): su poste choca y su cabeza lleva un halo que sigue su brillo.
    const halo = texturaHalo();
    for (const l of lamparas) {
      if (!l.pie) continue;
      this.cajas.push({ minX: l.pie.x - 0.12, maxX: l.pie.x + 0.12, minZ: l.pie.z - 0.12, maxZ: l.pie.z + 0.12 });
      this.agregarHalo(halo, l.posicion.x, l.posicion.y - 0.06, l.posicion.z, 2.8, l);
      if (this.cabezaFarol.y < 0) this.cabezaFarol.set(l.posicion.x, l.posicion.y - 0.2, l.posicion.z);
    }
    // Los faroles lejanos, más allá de las vallas, a lo largo de la calle: sin luz real, solo su cabeza y su halo.
    const sodio = new MeshStandardMaterial({ color: 0x222222, emissive: LUZ_SODIO, emissiveIntensity: 2.4, roughness: 0.4 });
    const ladoLejos = m.zBordilloOpuesto + 0.5;
    const ladoCerca = m.zBordillo - 0.5;
    const lejanos: Array<[number, number, number]> = [
      [gx0 * C - 11, ladoLejos, 0],
      [gx0 * C - 37, ladoLejos, 0],
      [(gx1 + 1) * C + 13, ladoLejos, 0],
      [(gx1 + 1) * C + 39, ladoLejos, 0],
      [gx0 * C - 24, ladoCerca, 180],
      [(gx1 + 1) * C + 26, ladoCerca, 180],
    ];
    for (const [x, z, rot] of lejanos) {
      this.afuera.add(farolLejano(x, z, rot, 6.2, sodio));
      this.agregarHalo(halo, x, 6.14, z, 2.4, null);
    }

    this.cielo = new CieloExterior({ cenit: AIRE_AFUERA.cenit, horizonte: AIRE_AFUERA.niebla, resplandor: AIRE_AFUERA.resplandor });
    this.afuera.add(this.cielo.malla);

    this.lluvia = new LluviaExterior(GOTAS[detalle], m.zFachada);
    this.lluvia.fijarLuz(this.cabezaFarol, 7);
    this.afuera.add(this.lluvia.malla);
  }

  private agregarHalo(textura: SpriteMaterial['map'], x: number, y: number, z: number, tamano: number, lampara: Lampara | null): void {
    const material = new SpriteMaterial({ map: textura, color: LUZ_SODIO, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 });
    const sprite = new Sprite(material);
    sprite.position.set(x, y, z);
    sprite.scale.set(tamano, tamano, 1);
    sprite.name = 'exterior-halo';
    this.afuera.add(sprite);
    this.halos.push({ sprite, lampara });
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
    for (const h of this.halos) (h.sprite.material as SpriteMaterial).opacity = (h.lampara ? 0.85 * h.lampara.factor : 0.7) * (1 - 0.7 * polvo);
    this.lluvia.actualizar(dt, p.x, p.y, p.z);
    this.lluvia.fijarIntensidad(1 - 0.75 * polvo);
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
  }
}

/** La luz con que se ve una mota de polvo con el aire de afuera (la de la niebla de polvo, algo más tibia). */
const LUZ_POLVO = new Color(0.17, 0.15, 0.13);

const COLORES = {
  niebla: new Color(AIRE_AFUERA.niebla),
  cielo: new Color(AIRE_AFUERA.cielo),
  suelo: new Color(AIRE_AFUERA.suelo),
  /** La niebla con polvo: el polvo con la poca luz de la noche. */
  // Del brillo de la niebla de la calle (el tono del juego aclara mucho lo oscuro: más, y todo se veía crema).
  polvo: new Color(COLOR_POLVO).multiplyScalar(0.16),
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
