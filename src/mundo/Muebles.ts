// Aquí construyo los muebles por código. Decisión de diseño: la mitad del
// edificio está cubierta con sábanas. Es barato de modelar y es de lo más
// inquietante que existe: la imaginación del jugador rellena lo que hay debajo.
// Una de las sábanas tiene forma de persona de pie. Y a veces ya no está.
import {
  Box3,
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
  type Material,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import type { CajaColision } from './Colisiones';
import type { DefMueble, TipoMueble } from './datos/TiposMapa';
import { GRADOS } from '../utilidades/Matematicas';
import { cajaModelo } from './modelos/CatalogoModelos';
import { crearSabana, esTipoCubierto, materialSabana } from './Sabanas';
import { crearEspejo, crearInodoro, crearLavamanos, crearTina } from './Sanitarios';
import { lienzoPaisaje } from './DecoracionCasa';

// Materiales simples compartidos (sin textura) que creo una sola vez.
const materialesSimples = new Map<string, MeshStandardMaterial>();
function simple(nombre: string, color: number, rugosidad: number, metalico = 0): MeshStandardMaterial {
  let m = materialesSimples.get(nombre);
  if (!m) {
    m = new MeshStandardMaterial({ color, roughness: rugosidad, metalness: metalico });
    materialesSimples.set(nombre, m);
  }
  return m;
}

/** Caja posicionada: la uso para armar muebles con piezas. */
function pieza(ancho: number, alto: number, fondo: number, material: Material, x: number, y: number, z: number): Mesh {
  const malla = new Mesh(new BoxGeometry(ancho, alto, fondo), material);
  malla.position.set(x, y, z);
  return malla;
}

/** Varias piezas del mismo material en una sola malla: el mueble cuesta una llamada de dibujo, no seis. */
function unir(material: Material, ...medidas: ReadonlyArray<readonly [number, number, number, number, number, number]>): Mesh {
  const partes = medidas.map(([ancho, alto, fondo, x, y, z]) => new BoxGeometry(ancho, alto, fondo).translate(x, y, z));
  const geometria = mergeGeometries(partes);
  for (const g of partes) g.dispose();
  return new Mesh(geometria, material);
}

/** La caja que ocupan unas piezas en el espacio de su mueble (sin la posición ni el giro del mueble). */
function medirHueco(piezas: readonly Object3D[]): Box3 {
  const hueco = new Box3();
  for (const pieza of piezas) {
    const malla = pieza as Mesh;
    if (!malla.isMesh) continue;
    pieza.updateMatrix();
    malla.geometry.computeBoundingBox();
    if (malla.geometry.boundingBox) hueco.union(malla.geometry.boundingBox.clone().applyMatrix4(pieza.matrix));
  }
  return hueco;
}

export class Mueble {
  readonly id: string | null;
  readonly tipo: TipoMueble;
  readonly objeto: Group;
  readonly movible: boolean;
  caja: CajaColision | null = null;
  /** A quién le aviso cuando cambio de sitio (el nivel). */
  alMoverse: (() => void) | null = null;
  /** El modelo realista que reemplaza a las piezas provisionales, dentro de su encaje, cuando ya cargó (ver ponerModelo). */
  modelo: Object3D | null = null;
  private readonly bloquea: boolean;
  private readonly posicionInicial: { x: number; z: number; rot: number; visible: boolean };
  /** Las piezas que el modelo reemplaza: todas menos la 'base' (el mueble de madera del televisor se queda). */
  private readonly provisionales: Object3D[];
  /** El hueco que ocupan esas piezas, en el espacio del mueble: el modelo se encaja adentro. */
  private readonly hueco: Box3;

  constructor(def: DefMueble, objeto: Group, bloquea: boolean) {
    this.id = def.id ?? null;
    this.tipo = def.tipo;
    this.objeto = objeto;
    this.movible = def.movible ?? false;
    this.bloquea = bloquea;
    this.posicionInicial = { x: objeto.position.x, z: objeto.position.z, rot: objeto.rotation.y, visible: true };
    this.provisionales = objeto.children.filter((o) => o.name !== 'base');
    this.hueco = medirHueco(this.provisionales);
    this.recalcularCaja();
  }

  /**
   * Pongo el modelo realista en lugar de las piezas provisionales: lo escalo (igual en los tres ejes) para que quepa
   * entero en el hueco que ocupaban, lo centro y lo apoyo abajo. El encaje va en un grupo aparte (`modelo` es ese
   * grupo): la posición, el giro y la escala con que viene el archivo no se tocan (CX-14). Las piezas quedan ocultas pero siguen ahí, y la caja
   * de colisión se mide con ellas: no cambia ni un centímetro al cargar el modelo (ni al quitarlo).
   */
  ponerModelo(modelo: Object3D): boolean {
    if (this.hueco.isEmpty()) return false;
    // Lo mido suelto: si venía de otro encaje (este mismo mueble, otra vez), ese encaje no cuenta.
    this.quitarModelo();
    modelo.removeFromParent();
    const caja = cajaModelo(modelo);
    const tam = caja.getSize(new Vector3());
    const hueco = this.hueco.getSize(new Vector3());
    const escala = Math.min(hueco.x / tam.x, hueco.y / tam.y, hueco.z / tam.z);
    if (!Number.isFinite(escala) || escala <= 0) return false;
    const centroHueco = this.hueco.getCenter(new Vector3());
    const centroModelo = caja.getCenter(new Vector3());
    const encaje = new Group();
    encaje.name = 'encaje';
    encaje.add(modelo);
    encaje.scale.setScalar(escala);
    encaje.position.set(centroHueco.x - centroModelo.x * escala, this.hueco.min.y - caja.min.y * escala, centroHueco.z - centroModelo.z * escala);
    for (const pieza of this.provisionales) {
      pieza.visible = false;
      // Ocultas no se dibujan: libero sus búferes de la GPU (si se vieron mientras el modelo llegaba). La geometría
      // sigue en memoria (la colisión se mide con ella) y three la vuelve a subir sola si las piezas reaparecen.
      pieza.traverse((o) => (o as Mesh).geometry?.dispose());
    }
    this.objeto.add(encaje);
    this.modelo = encaje;
    return true;
  }

  /** Quito el modelo (antes de destruir el nivel: sus recursos son del catálogo) y vuelven las piezas provisionales. */
  quitarModelo(): void {
    if (!this.modelo) return;
    this.objeto.remove(this.modelo);
    this.modelo = null;
    for (const pieza of this.provisionales) pieza.visible = true;
  }

  /** Recalculo la colisión cuando el director mueve el mueble. */
  recalcularCaja(): void {
    this.alMoverse?.();
    if (!this.bloquea || !this.objeto.visible) {
      this.caja = null;
      return;
    }
    this.objeto.updateMatrixWorld(true);
    // Solo las piezas (aunque estén ocultas), nunca el modelo: girado en un ángulo que no es recto, su caja
    // envolvente sobresale de la de las piezas, y la colisión cambiaría al cargarlo.
    const caja = new Box3();
    for (const hijo of this.objeto.children) if (hijo !== this.modelo && !hijo.userData.sinChoque) caja.expandByObject(hijo);
    const margen = 0.04;
    this.caja = { minX: caja.min.x + margen, maxX: caja.max.x - margen, minZ: caja.min.z + margen, maxZ: caja.max.z - margen };
  }

  restablecer(): void {
    const p = this.posicionInicial;
    this.objeto.position.x = p.x;
    this.objeto.position.z = p.z;
    this.objeto.rotation.y = p.rot;
    this.objeto.visible = p.visible;
    this.recalcularCaja();
  }
}

export function crearMueble(def: DefMueble, materiales: BibliotecaMateriales): Mueble {
  const C = CONFIG.celda;
  const madera = materiales.obtener('madera');
  const tela = materiales.obtener('tela');
  const metal = materiales.obtener('metal');
  const grupo = new Group();
  let bloquea = true;

  if ((def.cubierto || def.tipo === 'figura') && esTipoCubierto(def.tipo)) {
    // Cada sábana con sus pliegues y sus manchas, siempre las mismas en el mismo sitio; en Baja, con menos vértices.
    const semilla = (def.x * 0.731 + def.y * 1.377) % 1;
    grupo.add(new Mesh(crearSabana(def.tipo, semilla, materiales.detalle.tamano <= 256 ? 0.6 : 1), materialSabana(materiales)));
  } else {
    switch (def.tipo) {
      case 'mesa':
        grupo.add(pieza(1.2, 0.05, 0.8, madera, 0, 0.735, 0));
        for (const [x, z] of [[-0.54, -0.34], [0.54, -0.34], [-0.54, 0.34], [0.54, 0.34]]) grupo.add(pieza(0.05, 0.71, 0.05, madera, x, 0.355, z));
        break;
      case 'silla':
        // Asiento, patas con travesaños y un espaldar de tres tablas (M19; antes era una tabla maciza). Ocupa lo mismo.
        grupo.add(
          unir(
            madera,
            [0.45, 0.035, 0.45, 0, 0.4575, 0],
            [0.04, 0.45, 0.04, -0.19, 0.225, 0.19],
            [0.04, 0.45, 0.04, 0.19, 0.225, 0.19],
            [0.04, 0.97, 0.04, -0.205, 0.485, -0.2],
            [0.04, 0.97, 0.04, 0.205, 0.485, -0.2],
            [0.37, 0.08, 0.018, 0, 0.92, -0.2],
            [0.37, 0.05, 0.016, 0, 0.78, -0.2],
            [0.37, 0.05, 0.016, 0, 0.64, -0.2],
            [0.022, 0.03, 0.36, -0.19, 0.2, 0],
            [0.022, 0.03, 0.36, 0.19, 0.2, 0],
            [0.36, 0.03, 0.022, 0, 0.27, 0.19],
          ),
        );
        break;
      case 'cama':
        grupo.add(pieza(1.0, 0.32, 2.0, madera, 0, 0.16, 0));
        grupo.add(pieza(0.95, 0.2, 1.9, tela, 0, 0.42, 0.02));
        grupo.add(pieza(1.0, 0.95, 0.06, madera, 0, 0.475, -1.0));
        break;
      case 'armario':
        grupo.add(pieza(1.0, 2.0, 0.55, madera, 0, 1.0, 0));
        grupo.add(pieza(0.01, 1.9, 0.01, simple('negro', 0x050505, 1), 0, 1.0, 0.28));
        break;
      case 'caja':
        grupo.add(pieza(0.55, 0.52, 0.45, simple('carton', 0x6b5237, 0.95), 0, 0.26, 0));
        break;
      case 'nevera':
        grupo.add(pieza(0.7, 1.7, 0.65, simple('esmalte', 0xb6b2a6, 0.35), 0, 0.85, 0));
        grupo.add(pieza(0.03, 0.4, 0.04, metal, 0.28, 1.25, 0.34));
        break;
      case 'escritorio':
        grupo.add(pieza(1.2, 0.05, 0.6, madera, 0, 0.735, 0));
        grupo.add(pieza(0.04, 0.71, 0.58, madera, -0.58, 0.355, 0));
        grupo.add(pieza(0.4, 0.71, 0.58, madera, 0.4, 0.355, 0));
        break;
      case 'estante':
        grupo.add(pieza(0.9, 1.8, 0.03, madera, 0, 0.9, -0.14));
        for (const y of [0.05, 0.5, 0.95, 1.4, 1.78]) grupo.add(pieza(0.9, 0.03, 0.3, madera, 0, y, 0));
        grupo.add(pieza(0.03, 1.8, 0.3, madera, -0.44, 0.9, 0), pieza(0.03, 1.8, 0.3, madera, 0.44, 0.9, 0));
        break;
      case 'tina': {
        // De hierro esmaltado, con agua oscura estancada (M18: antes era una caja blanca). Ocupa lo mismo.
        grupo.add(...crearTina(materiales));
        break;
      }
      case 'inodoro':
        grupo.add(...crearInodoro(materiales));
        break;
      case 'lavamanos':
        grupo.add(...crearLavamanos(materiales));
        break;
      case 'espejo':
        grupo.add(...crearEspejo(materiales));
        bloquea = false;
        break;
      case 'tuberia':
        grupo.add(new Mesh(new CylinderGeometry(0.06, 0.06, CONFIG.alturaTecho, 10), metal));
        grupo.children[0].position.y = CONFIG.alturaTecho / 2;
        break;
      case 'bolsa': {
        const bolsa = new Mesh(new SphereGeometry(0.3, 12, 9), simple('bolsa', 0x070707, 0.25));
        bolsa.scale.set(1, 0.8, 0.85);
        bolsa.position.y = 0.22;
        grupo.add(bolsa);
        break;
      }
      case 'baranda':
        grupo.add(pieza(3.6, 0.05, 0.05, metal, 0, 0.95, 0));
        for (let x = -1.7; x <= 1.7; x += 0.34) grupo.add(pieza(0.03, 0.95, 0.03, metal, x, 0.475, 0));
        break;
      case 'televisor': {
        // El mueble de madera es la 'base': se queda cuando el modelo realista reemplaza al aparato de encima.
        const base = pieza(0.8, 0.45, 0.45, madera, 0, 0.225, 0);
        base.name = 'base';
        grupo.add(base, pieza(0.62, 0.5, 0.48, simple('plastico', 0x1a1917, 0.6), 0, 0.7, 0));
        break;
      }
      case 'mesita':
        // Tapa, cuerpo con un cajón, patas y una repisa abajo (M19; antes era un cubo). Ocupa lo mismo.
        grupo.add(
          unir(
            madera,
            [0.45, 0.025, 0.4, 0, 0.5275, 0],
            [0.41, 0.17, 0.35, 0, 0.43, 0],
            [0.35, 0.12, 0.014, 0, 0.43, 0.18],
            [0.4, 0.02, 0.34, 0, 0.14, 0],
            ...([[-0.19, -0.16], [0.19, -0.16], [-0.19, 0.16], [0.19, 0.16]] as const).map(([x, z]) => [0.035, 0.515, 0.035, x, 0.2575, z] as const),
          ),
          pieza(0.03, 0.03, 0.012, metal, 0, 0.43, 0.193),
        );
        break;
      case 'cuadro': {
        const marco = pieza(0.55, 0.42, 0.03, madera, 0, 1.6, 0.015);
        // El lienzo: un paisaje casi perdido bajo el barniz (M18: antes era un rectángulo negro).
        const lienzo = lienzoPaisaje(0.47, 0.34, materiales);
        lienzo.position.set(0, 1.6, 0.0315);
        // Torcido. Si el jugador vuelve, puede que esté derecho.
        marco.rotation.z = 0.06;
        lienzo.rotation.z = 0.06;
        grupo.add(marco, lienzo);
        bloquea = false;
        break;
      }
      case 'sofa':
        grupo.add(pieza(1.9, 0.42, 0.85, simple('tapiz', 0x3a2e24, 0.9), 0, 0.21, 0));
        grupo.add(pieza(1.9, 0.45, 0.2, simple('tapiz', 0x3a2e24, 0.9), 0, 0.64, -0.33));
        break;
      case 'sillon':
        grupo.add(pieza(0.9, 0.42, 0.85, simple('tapiz', 0x3a2e24, 0.9), 0, 0.21, 0));
        grupo.add(pieza(0.9, 0.5, 0.2, simple('tapiz', 0x3a2e24, 0.9), 0, 0.66, -0.33));
        break;
      // Los del primer apartamento (M16). Cada uno ocupa exactamente la caja de su modelo realista: el modelo entra a escala 1, sin
      // estirarse, y la colisión es la misma con modelo o sin él. Las medidas salen de herramientas/modelos/LEEME.md.
      case 'camaGotica':
        // 1,493 × 1,534 × 2,04 m; la cabecera alta mira a -z (contra la pared).
        grupo.add(pieza(1.494, 0.35, 2.04, madera, 0, 0.175, 0));
        grupo.add(pieza(1.35, 0.2, 1.85, tela, 0, 0.45, 0.04));
        grupo.add(pieza(1.494, 1.534, 0.08, madera, 0, 0.767, -0.98));
        grupo.add(pieza(1.494, 0.95, 0.08, madera, 0, 0.475, 0.98));
        break;
      case 'mesaComedor':
        // 2,256 × 0,877 × 1,39 m: la mesa con su mantel de cuadros (cae por un extremo y se arruga en el otro).
        grupo.add(pieza(2.256, 0.08, 1.39, simple('mantel', 0x8d8a7c, 0.95), 0, 0.837, 0));
        for (const [x, z] of [[-0.98, -0.5], [0.98, -0.5], [-0.98, 0.5], [0.98, 0.5]]) grupo.add(pieza(0.06, 0.797, 0.06, madera, x, 0.3985, z));
        break;
      case 'reloj':
        // 0,626 × 2,191 × 0,427 m: el reloj de pie; la esfera mira a +z. La caja tiene el fondo exacto del modelo.
        grupo.add(pieza(0.626, 2.191, 0.427, madera, 0, 1.0955, 0));
        break;
      case 'sillaRuedas': {
        // 0,824 × 1,103 × 1,091 m; mira a +z (los apoyapiés adelante).
        const tapiz = simple('tapizVerde', 0x1f3a3a, 0.8);
        grupo.add(pieza(0.04, 0.6, 0.6, metal, -0.392, 0.3, -0.1), pieza(0.04, 0.6, 0.6, metal, 0.392, 0.3, -0.1));
        grupo.add(pieza(0.7, 0.06, 0.55, tapiz, 0, 0.5, -0.05));
        grupo.add(pieza(0.7, 0.6, 0.05, tapiz, 0, 0.803, -0.52));
        grupo.add(pieza(0.5, 0.04, 0.2, metal, 0, 0.1, 0.4455));
        break;
      }
      case 'grabadora':
        // 0,172 × 0,13 × 0,04 m: una grabadora de casete, de pie, con su casete al lado. No estorba el paso.
        grupo.add(pieza(0.172, 0.13, 0.04, simple('plastico', 0x1a1917, 0.6), 0, 0.065, 0));
        bloquea = false;
        break;
      case 'telefono': {
        // 0,379 × 0,17 × 0,26 m con el papel y el cable: un teléfono de disco. Mira a +z; va sobre una mesita.
        const baquelita = simple('baquelita', 0x15110e, 0.35);
        grupo.add(pieza(0.208, 0.106, 0.216, baquelita, 0, 0.053, 0), pieza(0.235, 0.04, 0.055, baquelita, 0, 0.1495, -0.0275));
        grupo.add(pieza(0.073, 0.003, 0.05, simple('papelViejo', 0x9a8a68, 0.95), -0.1564, 0.0015, 0.062), pieza(0.08, 0.005, 0.006, baquelita, 0.1456, 0.0025, -0.1477));
        bloquea = false;
        break;
      }
      case 'escritorioMetal':
        // 2 × 0,788 × 0,947 m: un escritorio de oficina con dos cajoneras. Mira a +z.
        grupo.add(pieza(2, 0.04, 0.947, metal, 0, 0.768, 0));
        for (const x of [-0.78, 0.78]) grupo.add(pieza(0.42, 0.74, 0.86, metal, x, 0.375, 0));
        break;
      case 'estanteMetal':
        // 0,915 × 1,9 × 0,6 m: cuatro entrepaños (0,43, 0,92, 1,41 y 1,9 m) y cuatro patas.
        for (const y of [0.43, 0.92, 1.41, 1.9]) grupo.add(pieza(0.915, 0.03, 0.6, metal, 0, y - 0.015, 0));
        for (const x of [-0.44, 0.44]) for (const z of [-0.285, 0.285]) grupo.add(pieza(0.035, 1.9, 0.03, metal, x, 0.95, z));
        break;
      case 'butaco':
        // 0,461 × 1,024 × 0,471 m: alto, con respaldo.
        grupo.add(pieza(0.38, 0.04, 0.38, metal, 0, 0.62, 0), pieza(0.38, 0.12, 0.03, metal, 0, 0.964, -0.22));
        for (const x of [-0.215, 0.215]) for (const z of [-0.22, 0.22]) grupo.add(pieza(0.03, z < 0 ? 1.024 : 0.62, 0.031, metal, x, z < 0 ? 0.512 : 0.31, z));
        break;
      case 'estufa':
        // 0,503 × 0,859 × 0,648 m: eléctrica, de cuatro puestos, con el horno.
        grupo.add(pieza(0.503, 0.859, 0.648, simple('esmalte', 0x8d8a80, 0.5), 0, 0.4295, 0));
        break;
      // El cuarto de un niño (M25). La cama ocupa lo mismo que 'cama': cambia lo que se ve, no por dónde se pasa.
      case 'camaHierro':
        // El modelo mide 0,905 × 1,201 × 2,002 m; la cabecera, hacia -z.
        grupo.add(
          unir(
            metal,
            [0.05, 1.201, 0.05, -0.475, 0.6005, -1.005],
            [0.05, 1.201, 0.05, 0.475, 0.6005, -1.005],
            [0.05, 0.9, 0.05, -0.475, 0.45, 0.975],
            [0.05, 0.9, 0.05, 0.475, 0.45, 0.975],
            [0.9, 0.04, 0.04, 0, 1.16, -1.005],
            [0.9, 0.04, 0.04, 0, 0.88, 0.975],
            [0.95, 0.03, 1.95, 0, 0.48, -0.015],
          ),
        );
        break;
      case 'colchon':
        // 0,828 × 0,157 × 1,84 m, con su almohada: va sobre el somier.
        grupo.add(pieza(0.828, 0.1, 1.84, tela, 0, 0.05, 0), pieza(0.5, 0.0566, 0.33, tela, 0, 0.1283, -0.7));
        bloquea = false;
        break;
      case 'juguetes': {
        // 0,95 × 0,291 × 0,32 m, contra la pared: no estorban el paso.
        const [peluche, lata, palo] = [simple('peluche', 0x4a3222, 1), simple('lata', 0x6a2a20, 0.6), simple('cubos', 0x8d8268, 0.9)];
        const tambor = new Mesh(new CylinderGeometry(0.1, 0.1, 0.12, 14), lata);
        tambor.position.set(-0.11, 0.06, 0);
        grupo.add(pieza(0.18, 0.291, 0.32, peluche, -0.385, 0.1455, 0), tambor, pieza(0.3, 0.035, 0.12, lata, 0.16, 0.0175, 0.03), pieza(0.14, 0.09, 0.05, palo, 0.405, 0.045, 0));
        bloquea = false;
        break;
      }
      case 'balon': {
        const cuero = new Mesh(new SphereGeometry(0.1, 12, 9).scale(1.075, 1.01, 1.11), simple('cueroViejo', 0x7d7461, 0.9));
        cuero.position.y = 0.101;
        grupo.add(cuero);
        bloquea = false;
        break;
      }
      case 'cajaMusica':
        // 0,211 × 0,198 × 0,164 m con la tapa abierta y la manivela a la derecha.
        grupo.add(pieza(0.17, 0.08, 0.12, madera, -0.0205, 0.04, 0.022), pieza(0.17, 0.118, 0.012, madera, -0.0205, 0.139, -0.076), pieza(0.041, 0.012, 0.012, metal, 0.085, 0.045, 0.01));
        bloquea = false;
        break;
      // La casa de una modista (M26). Las medidas, en herramientas/modelos/LEEME.md. Lo que cuelga hasta el piso no estorba.
      case 'maquinaCoser': {
        // 0,92 × 1,043 × 0,728 m con la manga que cae por el frente; la mesa sola, 0,45 de fondo.
        const manga = pieza(0.36, 0.02, 0.27, tela, 0, 0.01, 0.3675);
        manga.userData.sinChoque = true;
        grupo.add(pieza(0.92, 0.12, 0.45, madera, 0, 0.7, 0), pieza(0.45, 0.283, 0.13, metal, 0.03, 0.9017, -0.012), manga);
        for (const x of [-0.335, 0.335]) grupo.add(pieza(0.05, 0.64, 0.4506, metal, x, 0.32, 0));
        break;
      }
      case 'maniqui': {
        // 0,549 × 1,133 × 0,64 m: el pie, el torso de la talla de un niño y las mangas, que siguen por el piso.
        const mangas = [pieza(0.549, 0.03, 0.22, tela, -0.0114, 0.015, 0.3212), ...[-0.2, 0.19].map((x) => pieza(0.09, 0.95, 0.05, tela, x, 0.49, 0.01))];
        for (const m of mangas) m.userData.sinChoque = true;
        grupo.add(pieza(0.3, 0.52, 0.22, tela, 0, 0.79, 0), pieza(0.04, 0.13, 0.04, madera, 0, 1.0675, 0), pieza(0.36, 0.54, 0.3087, madera, 0, 0.27, -0.0543), ...mangas);
        break;
      }
      case 'relojPared':
        // 0,32 × 0,782 × 0,144 m: cuelga del muro (`altura`: su peana). El centro de la esfera, 0,458 m más arriba.
        grupo.add(pieza(0.32, 0.782, 0.144, madera, 0, 0.391, 0.069));
        bloquea = false;
        break;
      case 'vitrina':
        // 1 × 2 × 0,558 m: ocupa lo mismo que un armario. Abajo, dos puertas; arriba, los platos.
        grupo.add(pieza(1, 0.85, 0.55, madera, 0, 0.425, 0), pieza(0.98, 1.15, 0.33, madera, 0, 1.425, -0.11), pieza(0.03, 0.03, 0.008, metal, 0, 0.7, 0.279));
        break;
      case 'puestos': {
        // 1,058 × 0,069 × 0,46 m: dos platos servidos, sobre una mesa.
        const loza = simple('loza', 0x8d877a, 0.3);
        grupo.add(pieza(0.4, 0.02, 0.46, loza, -0.3581, 0.01, 0.0526), pieza(0.34, 0.02, 0.26, loza, 0.3296, 0.01, 0.15), pieza(0.07, 0.069, 0.07, loza, 0.1, 0.0345, 0.12));
        bloquea = false;
        break;
      }
      case 'altar': {
        // 0,381 × 0,184 × 0,361 m: la carpeta, las dos fotos y la veladora, sobre una mesita.
        const vaso = pieza(0.06, 0.088, 0.06, simple('vidrioRojo', 0x4b1410, 0.2), -0.035, 0.044, 0.075);
        grupo.add(pieza(0.3806, 0.004, 0.3608, tela, 0, 0.002, 0.0257), pieza(0.24, 0.184, 0.03, madera, 0.045, 0.0922, -0.04), vaso);
        bloquea = false;
        break;
      }
      case 'vestido':
        // 0,631 × 1,12 × 0,141 m: cuelga del muro (`altura`: el ruedo).
        grupo.add(pieza(0.44, 1.12, 0.1406, simple('vestido', 0x232a38, 0.95), 0, 0.56, 0.0607), pieza(0.6306, 0.02, 0.1, simple('vestido', 0x232a38, 0.95), 0, 0.03, 0.06));
        bloquea = false;
        break;
      case 'maleta':
        // 0,623 × 0,2 × 0,44 m.
        grupo.add(pieza(0.623, 0.2, 0.4405, simple('carton', 0x6b5237, 0.95), 0, 0.1, 0.0163));
        break;
      case 'camaDiurna':
        // 1,973 × 1,127 × 0,855 m: el espaldar va contra la pared (-z).
        grupo.add(pieza(1.973, 0.5, 0.855, tela, 0, 0.25, 0), pieza(1.973, 1.127, 0.08, metal, 0, 0.5635, -0.3875));
        break;
      // El Piso 2 (M27). Las medidas, en herramientas/modelos/LEEME.md.
      case 'despacho': {
        // 1,157 × 0,358 × 0,53 m: lo que hay sobre un escritorio (el sello, las quejas, las carpetas y la lámpara).
        const [papel, lata] = [simple('papelViejo', 0x9a8a68, 0.95), simple('esmalteVerde', 0x1c2b20, 0.45)];
        grupo.add(pieza(0.31, 0.06, 0.235, simple('carton', 0x6b5237, 0.95), -0.02, 0.03, -0.13), pieza(0.16, 0.035, 0.21, papel, 0.24, 0.0175, -0.1), pieza(0.55, 0.002, 0.2, papel, 0.3115, 0.001, 0.1602));
        grupo.add(pieza(0.105, 0.09, 0.07, madera, 0.4, 0.045, -0.03), pieza(0.14, 0.02, 0.14, lata, -0.5, 0.01, -0.19), pieza(0.012, 0.358, 0.012, metal, -0.5, 0.179, -0.19));
        bloquea = false;
        break;
      }
      case 'archivador': {
        // 0,47 × 1,32 × 0,631 m: metálico, de cuatro cajones. Mira a +z.
        const lamina = simple('laminaVerde', 0x26302a, 0.5, 0.2);
        grupo.add(pieza(0.47, 1.32, 0.605, lamina, 0, 0.66, -0.0075), ...[0.22, 0.53, 0.84, 1.15].map((y) => pieza(0.11, 0.012, 0.0256, metal, 0, y, 0.3078)));
        break;
      }
      case 'legajos':
        // 0,87 × 1,67 × 0,263 m: llenan los entrepaños de un estante.
        for (const [y, color] of [[0.665, 0x2a1512], [1.115, 0x182219], [1.565, 0x3d2f1b]] as const) grupo.add(pieza(0.86, 0.3, 0.23, simple(`lomo${y}`, color, 0.9), 0, y, 0.01));
        grupo.add(pieza(0.62, 0.15, 0.17, simple('carton', 0x6b5237, 0.95), 0, 0.142, 0));
        bloquea = false;
        break;
      case 'tableroLlaves':
        // 0,616 × 0,46 × 0,0435 m: cuelga del muro (`altura`: su borde de abajo).
        grupo.add(pieza(0.616, 0.46, 0.03, madera, 0, 0.23, 0.015), ...[-0.187, 0, 0.187].flatMap((x) => [0.36, 0.27, 0.18].map((y) => pieza(0.012, 0.06, 0.0135, metal, x, y, 0.03675))));
        bloquea = false;
        break;
      case 'ropero':
        // 1 × 2 × 0,566 m: ocupa lo mismo que un armario. Mira a +z.
        grupo.add(pieza(1, 2, 0.55, madera, 0, 1, 0), pieza(0.01, 1.86, 0.004, simple('negro', 0x050505, 1), 0, 1.02, 0.277), ...[-0.045, 0.045].map((x) => pieza(0.026, 0.026, 0.016, metal, x, 1, 0.283)));
        break;
      case 'jaula': {
        // 0,319 × 1,504 × 0,466 m: en su pie. No estorba el paso.
        const reja = new Mesh(new CylinderGeometry(0.138, 0.142, 0.42, 14, 1, true), new MeshStandardMaterial({ color: 0x57503f, roughness: 0.5, wireframe: true }));
        reja.position.y = 1.22;
        grupo.add(reja, pieza(0.017, 1.504, 0.017, madera, 0, 0.752, -0.14), pieza(0.319, 0.02, 0.198, madera, 0, 0.01, -0.139), pieza(0.284, 0.035, 0.36, metal, 0, 1.0175, 0.0479));
        bloquea = false;
        break;
      }
      case 'herramientas':
        // 0,694 × 0,07 × 0,354 m: el martillo, los clavos, la cabuya y los tapones, sobre una mesa.
        grupo.add(pieza(0.31, 0.03, 0.04, madera, -0.1735, 0.015, 0.06), pieza(0.13, 0.067, 0.088, simple('carton', 0x6b5237, 0.95), 0.12, 0.0335, -0.1), pieza(0.19, 0.01, 0.17, tela, 0.27, 0.005, 0.1), pieza(0.1, 0.05, 0.097, tela, -0.27, 0.025, -0.12));
        bloquea = false;
        break;
      case 'arrume':
        // 1,862 × 0,76 × 1,009 m: tres colchones acostados y uno enrollado.
        for (const [y, w, d] of [[0.075, 1.8624, 1.009], [0.225, 1.83, 0.93], [0.37, 1.8, 0.93]]) grupo.add(pieza(w, 0.14, d, tela, 0.0054, y, 0.0035));
        grupo.add(pieza(0.9, 0.31, 0.32, tela, -0.2, 0.605, -0.04));
        break;
      case 'pipeta': {
        // 0,337 × 0,554 × 0,337 m: el cilindro del gas.
        const roja = simple('pintura roja', 0x5a1512, 0.5, 0.2);
        const cilindro = new Mesh(new CylinderGeometry(0.1687, 0.1687, 0.42, 18), roja);
        cilindro.position.y = 0.21;
        grupo.add(cilindro, pieza(0.2, 0.134, 0.2, roja, 0, 0.487, 0));
        break;
      }
      // La planta baja (M28). Las medidas, en herramientas/modelos/LEEME.md. Los que van contra el muro ocupan lo que ocupaba un estante.
      case 'casilleros': {
        // 0,9 × 1,809 × 0,368 m: la casilla que no cierra sobresale, y no estorba.
        const casilla = pieza(0.27, 0.2, 0.08, madera, 0, 1.43, 0.178);
        casilla.userData.sinChoque = true;
        grupo.add(pieza(0.9, 1.809, 0.3, madera, 0, 0.9045, 0), casilla);
        break;
      }
      case 'consola':
        // 0,9 × 1,152 × 0,3 m con la mata seca.
        grupo.add(pieza(0.9, 0.12, 0.3, madera, 0, 0.76, 0), pieza(0.8, 0.02, 0.22, madera, 0, 0.16, 0), pieza(0.16, 0.332, 0.16, simple('barro', 0x5a2c1a, 0.9), 0.2, 0.986, 0));
        for (const x of [-0.385, 0.385]) for (const z of [-0.1, 0.1]) grupo.add(pieza(0.04, 0.73, 0.04, madera, x, 0.365, z));
        break;
      case 'directorio':
        // 0,62 × 0,84 × 0,028 m: cuelga del muro (`altura`: su borde de abajo).
        grupo.add(pieza(0.62, 0.84, 0.028, simple('pano', 0x0b0f0e, 0.95), 0, 0.42, 0.014));
        bloquea = false;
        break;
      case 'mostrador': {
        // 1,2 × 0,759 × 0,608 m: el escritorio de siempre, con sus tres cajones. Mira a +z.
        const tiradores = pieza(0.7, 0.012, 0.0081, metal, -0.185, 0.67, 0.30405);
        tiradores.userData.sinChoque = true;
        grupo.add(pieza(1.2, 0.0338, 0.6, madera, 0, 0.7419, 0), pieza(0.03, 0.725, 0.58, madera, -0.58, 0.3625, 0), pieza(0.4, 0.725, 0.58, madera, 0.39, 0.3625, 0), tiradores);
        break;
      }
      case 'cosasPorteria':
        // 1,077 × 0,232 × 0,468 m: el registro abierto, el despertador, el termo y las gafas, sobre el escritorio.
        grupo.add(
          pieza(0.47, 0.025, 0.31, simple('papelViejo', 0x9a8a68, 0.95), -0.265, 0.0125, 0.06),
          pieza(0.09, 0.2324, 0.09, simple('esmalteVerde', 0x1c2b20, 0.45), 0.32, 0.1162, -0.2),
          pieza(0.11, 0.16, 0.05, simple('esmalteVerde', 0x1c2b20, 0.45), 0.4819, 0.08, -0.14),
          pieza(0.08, 0.051, 0.08, metal, -0.5, 0.0255, -0.19),
          pieza(0.13, 0.03, 0.1, metal, 0.33, 0.015, 0.172),
        );
        bloquea = false;
        break;
      case 'paredPorteria':
        // 0,946 × 0,679 × 0,02 m: el almanaque, las fotos y las rayas, contra el muro.
        grupo.add(pieza(0.34, 0.5, 0.016, simple('papelViejo', 0x9a8a68, 0.95), -0.27, 0.429, 0.008), pieza(0.947, 0.13, 0.0004, simple('papelViejo', 0x9a8a68, 0.95), 0.0263, 0.086, 0.0002), pieza(0.23, 0.28, 0.0196, madera, 0.1, 0.56, 0.0098), pieza(0.27, 0.21, 0.018, madera, 0.36, 0.47, 0.009));
        bloquea = false;
        break;
      case 'llavero':
        // 0,46 × 0,56 × 0,129 m: la caja de las llaves, en el muro.
        grupo.add(pieza(0.46, 0.56, 0.108, simple('laminaVerde', 0x26302a, 0.5, 0.2), 0, 0.28, 0.054), pieza(0.024, 0.024, 0.021, metal, 0.2, 0.28, 0.1185));
        bloquea = false;
        break;
      case 'taquilla':
        // 0,911 × 1,8 × 0,309 m: de lata, con dos puertas. Mira a +z.
        grupo.add(pieza(0.9107, 1.8, 0.3, simple('laminaGris', 0x3b4545, 0.5, 0.2), -0.0054, 0.9, 0), pieza(0.022, 0.09, 0.009, metal, -0.05, 0.96, 0.1545));
        break;
      case 'medidores':
        // 0,9 × 1,8 × 0,204 m: el tablero de los medidores, contra el muro.
        grupo.add(pieza(0.9, 1.8, 0.05, madera, 0, 0.9, -0.125), pieza(0.4, 0.4, 0.1538, simple('laminaGris', 0x3b4545, 0.5, 0.2), 0, 0.48, -0.0231));
        for (let i = 0; i < 9; i++) grupo.add(pieza(0.16, 0.2, 0.12, simple('plastico', 0x1a1917, 0.6), -0.28 + (i % 3) * 0.28, 1.6 - Math.floor(i / 3) * 0.3, -0.06));
        break;
      case 'valvula':
        // 0,261 × 0,261 × 0,27 m: la llave de paso, abrazada a su tubo.
        grupo.add(pieza(0.178, 0.261, 0.178, metal, 0, 0.12, 0), pieza(0.261, 0.261, 0.02, simple('pintura roja', 0x5a1512, 0.5, 0.2), 0, 0.12, 0.171));
        bloquea = false;
        break;
      case 'aseo':
        // 0,582 × 1,432 × 0,392 m: el balde con el trapero y la escoba, en un rincón.
        grupo.add(pieza(0.284, 0.252, 0.284, metal, -0.12, 0.126, 0.059), pieza(0.024, 1.38, 0.024, madera, -0.04, 0.72, -0.05), pieza(0.024, 1.19, 0.024, madera, 0.2, 0.836, -0.179), pieza(0.28, 0.24, 0.07, madera, 0.18, 0.12, 0.02));
        bloquea = false;
        break;
      case 'retrato':
        // 0,36 × 0,585 × 0,12 m: el marco y su repisa (`altura`: 5 cm por debajo de la repisa).
        grupo.add(pieza(0.312, 0.392, 0.03, madera, 0, 0.4418, 0.015), pieza(0.36, 0.106, 0.12, madera, 0, 0.106, 0.06));
        bloquea = false;
        break;
      case 'carretilla':
        // 0,59 × 1,40 × 0,69 m: la de subir trasteos, parada contra el muro.
        grupo.add(pieza(0.593, 0.05, 0.692, metal, 0, 0.025, 0), pieza(0.45, 1.4, 0.06, metal, 0, 0.7, -0.1));
        break;
      // Lo que le faltaba a la planta baja (M29). Las medidas son las de cada modelo; lo que está en el piso no estorba el paso.
      case 'matera': {
        // 0,727 × 1,287 × 0,722 m con las hojas que se le cayeron. Se choca con el barro, no con las ramas.
        const barro = simple('barro', 0x5a2c1a, 0.9);
        const hojas = pieza(0.7266, 0.004, 0.7215, barro, 0.0282, 0.002, 0.025);
        const rama = pieza(0.02, 0.9224, 0.02, madera, 0, 0.8262, 0);
        hojas.userData.sinChoque = rama.userData.sinChoque = true;
        grupo.add(pieza(0.38, 0.365, 0.38, barro, 0, 0.1825, 0), hojas, rama);
        break;
      }
      case 'tapeteEntrada':
        // 1,378 × 0,042 × 0,819 m: el tapete, el correo y las hojas.
        grupo.add(pieza(1.3782, 0.0417, 0.8189, simple('fique', 0x2a1f12, 0.98), 0.0482, 0.0209, -0.0371));
        bloquea = false;
        break;
      case 'yesoCaido':
        // 1,206 × 0,043 × 1,181 m: pedazos del techo.
        grupo.add(pieza(1.2058, 0.0434, 1.1811, simple('yeso', 0x5a564c, 0.97), -0.0185, 0.0217, -0.0284));
        bloquea = false;
        break;
      case 'balde': {
        // 0,386 × 0,29 × 0,404 m con el trapo.
        const trapo = pieza(0.3856, 0.02, 0.4043, simple('trapo', 0x2c2820, 0.97), -0.0069, 0.01, -0.0087);
        trapo.userData.sinChoque = true;
        grupo.add(pieza(0.3, 0.29, 0.3, metal, 0, 0.145, 0), trapo);
        break;
      }
      case 'perchero':
        // 0,538 × 1,717 × 0,414 m, con el impermeable.
        grupo.add(pieza(0.05, 1.717, 0.05, madera, 0, 0.8585, 0), pieza(0.538, 0.6, 0.4137, simple('hule', 0x1d2017, 0.5), 0, 1.1, 0.0379));
        break;
      case 'aceite':
        // 0,115 × 0,205 × 0,154 m: una lata.
        grupo.add(pieza(0.115, 0.205, 0.154, simple('lata', 0x6a2a20, 0.6), 0, 0.1025, 0));
        bloquea = false;
        break;
      case 'ratonera':
        // 0,055 × 0,018 × 0,1 m: una trampa de ratones armada, con el queso viejo. En el piso, contra la pared.
        grupo.add(pieza(0.055, 0.018, 0.1, madera, 0, 0.009, 0));
        bloquea = false;
        break;
      default:
        break;
    }
  }

  grupo.traverse((o) => {
    if (o instanceof Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  grupo.position.set(def.x * C, def.altura ?? 0, def.y * C);
  grupo.rotation.y = (def.rot ?? 0) * GRADOS;
  return new Mueble(def, grupo, bloquea);
}
