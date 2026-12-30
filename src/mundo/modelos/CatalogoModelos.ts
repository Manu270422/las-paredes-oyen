// Aquí cargo los modelos realistas de los muebles (GLB de Poly Haven, CC0; procedencia y conversión en
// herramientas/modelos/LEEME.md).
// Reglas:
// - Bajo demanda: un modelo se descarga cuando un nivel lo pide, no al arrancar el juego.
// - Una sola copia por modelo: cada mueble recibe un clon que comparte geometría, materiales y texturas.
// - Cuento cuántos lo usan; cuando el último lo suelta (el nivel se destruye), libero su memoria de la GPU.
// - Si no carga (sin red, archivo dañado) o alguna de sus texturas no se pudo decodificar, devuelvo null y el mueble
//   se queda con su versión de cajas (nunca un modelo a medias, sin su madera o su tela).
// - Las imágenes de un GLB llegan como ImageBitmap (memoria aparte de la de la GPU, que `dispose` no suelta): las
//   cierro yo, una sola vez cada una y solo cuando el modelo deja de tener dueños.
import { Box3, Mesh, Texture, Vector3, type Material, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { olvidarTextura } from '../../render/texturas/TexturasFoto';

/**
 * La pantalla de un televisor, en el espacio del modelo (metros, y hacia arriba, +z hacia el frente): su centro, su
 * tamaño y cuánto se curva el vidrio hacia atrás (z = centro.z - curvaX·x² - curvaY·(y - centro.y)²).
 */
export interface PantallaModelo {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly ancho: number;
  readonly alto: number;
  readonly curvaX: number;
  readonly curvaY: number;
}

/**
 * Una pieza que se mueve con la mano: su nodo (con el origen en la bisagra o en el eje, o en el centro si es un cajón) y cuánto.
 * Cerrada, su frente mira a +z. Una 'rueda' gira de frente, como un volante; una 'palanca' sube.
 */
export type ParteModelo = {
  readonly nodo: string;
  /** Lo que dice el indicador, si no es lo de su clase («Abrir el cajón», «Abrir el ropero»). */
  readonly textos?: readonly [abrir: string, cerrar: string];
  /** Una puertecita de lata o de casilla: más rápida, más aguda y más callada que la de un ropero. */
  readonly chica?: boolean;
} & (
  | { readonly clase: 'cajon'; /** Metros que sale. */ readonly sale: number; readonly gira?: undefined }
  | { readonly clase: 'hoja' | 'rueda' | 'palanca'; /** Grados que gira. */ readonly gira: number; readonly sale?: undefined }
);

const CASILLA = ['Abrir la casilla', 'Cerrar la casilla'] as const;
const TAQUILLA = ['Abrir la taquilla', 'Cerrar la taquilla'] as const;
const MUEBLE = ['Abrir la puerta del mueble', 'Cerrar la puerta del mueble'] as const;

export interface DefModelo {
  /** Ruta dentro de public/ (relativa: el juego se sirve también desde un subdirectorio y desde Android). */
  readonly ruta: string;
  /** Solo los televisores: dónde está el vidrio (medido con rayos sobre el modelo original en Blender). */
  readonly pantalla?: PantallaModelo;
  /**
   * Solo los relojes: los nombres de los nodos de sus agujas. Cada aguja tiene su origen en el eje de la esfera y
   * apunta a las 12 en reposo; gira alrededor de su eje z (el frente del reloj mira a +z).
   */
  readonly agujas?: { readonly minutero: string; readonly horario: string };
  /** Lo que se abre, si el mapa lo pide (DefMueble.partes): los cajones, las hojas (mundo/PartesDeMueble.ts). */
  readonly partes?: readonly ParteModelo[];
}

export const MODELOS = {
  sofa_01: { ruta: 'modelos/muebles/sofa_01.glb' },
  television_02: {
    ruta: 'modelos/muebles/television_02.glb',
    pantalla: { x: 0, y: 0.258, z: 0.1232, ancho: 0.3, alto: 0.22, curvaX: 0.95, curvaY: 1.1 },
  },
  // El 401 completo (M16): la cama del dormitorio, la mesa de comedor con su mantel, el reloj de pie de la sala, la
  // silla de ruedas, una grabadora de casete sobre la mesa y una ratonera armada contra la pared del cuarto.
  cama_gotica_01: { ruta: 'modelos/muebles/cama_gotica_01.glb' },
  mesa_comedor_01: { ruta: 'modelos/muebles/mesa_comedor_01.glb' },
  reloj_pie_01: {
    ruta: 'modelos/muebles/reloj_pie_01.glb',
    agujas: { minutero: 'vintage_grandfather_clock_01_MinuteHand', horario: 'vintage_grandfather_clock_01_HourHand' },
  },
  silla_ruedas_01: { ruta: 'modelos/muebles/silla_ruedas_01.glb' },
  grabadora_01: { ruta: 'modelos/muebles/grabadora_01.glb' },
  // El teléfono de disco del 401 (M23): modelo propio, hecho por código (herramientas/modelos/telefono.py).
  telefono_01: { ruta: 'modelos/muebles/telefono_01.glb' },
  ratonera_01: { ruta: 'modelos/muebles/ratonera_01.glb' },
  // El apartamento del que grababa las paredes (M24): su escritorio, su estante, el butaco de escuchar y la estufa.
  escritorio_metal_01: { ruta: 'modelos/muebles/escritorio_metal_01.glb' },
  estante_metal_01: { ruta: 'modelos/muebles/estante_metal_01.glb' },
  butaco_metal_01: { ruta: 'modelos/muebles/butaco_metal_01.glb' },
  estufa_01: { ruta: 'modelos/muebles/estufa_01.glb' },
  // El cuarto de un niño que no podía hacer ruido (M25): la cama y el balón son de Poly Haven; el colchón, los juguetes y
  // la caja de música, propios (herramientas/modelos/colchon302.py, juguetes302.py y cajaMusica.py).
  cama_hierro_01: { ruta: 'modelos/muebles/cama_hierro_01.glb' },
  colchon_01: { ruta: 'modelos/muebles/colchon_01.glb' },
  balon_desinflado_01: { ruta: 'modelos/muebles/balon_desinflado_01.glb' },
  juguetes_01: { ruta: 'modelos/muebles/juguetes_01.glb' },
  caja_musica_01: { ruta: 'modelos/muebles/caja_musica_01.glb' },
  // La casa de una modista (M26): propios (herramientas/modelos/apartamento301.py), menos la cama, que es de Poly Haven.
  maquina_coser_01: { ruta: 'modelos/muebles/maquina_coser_01.glb' },
  maniqui_01: { ruta: 'modelos/muebles/maniqui_01.glb' },
  reloj_pared_01: { ruta: 'modelos/muebles/reloj_pared_01.glb' },
  vitrina_01: { ruta: 'modelos/muebles/vitrina_01.glb' },
  puestos_01: { ruta: 'modelos/muebles/puestos_01.glb' },
  altar_01: { ruta: 'modelos/muebles/altar_01.glb' },
  vestido_01: { ruta: 'modelos/muebles/vestido_01.glb' },
  maleta_01: { ruta: 'modelos/muebles/maleta_01.glb' },
  cama_diurna_01: { ruta: 'modelos/muebles/cama_diurna_01.glb' },
  // El Piso 2 (M27): propios (herramientas/modelos/piso2.py), menos la silla, los dos sofás y la pipeta, que son de Poly Haven.
  escritorio_admin_01: { ruta: 'modelos/muebles/escritorio_admin_01.glb' },
  despacho_01: { ruta: 'modelos/muebles/despacho_01.glb' },
  archivador_01: {
    ruta: 'modelos/muebles/archivador_01.glb',
    partes: [
      { nodo: 'cajon1', clase: 'cajon', sale: 0.4 },
      { nodo: 'cajon2', clase: 'cajon', sale: 0.4 },
      { nodo: 'cajon3', clase: 'cajon', sale: 0.4 },
      { nodo: 'cajon4', clase: 'cajon', sale: 0.4 },
    ],
  },
  legajos_01: { ruta: 'modelos/muebles/legajos_01.glb' },
  tablero_llaves_01: { ruta: 'modelos/muebles/tablero_llaves_01.glb' },
  ropero_01: {
    ruta: 'modelos/muebles/ropero_01.glb',
    partes: [
      { nodo: 'puertaI', clase: 'hoja', gira: 104 },
      { nodo: 'puertaD', clase: 'hoja', gira: 96 },
    ],
  },
  jaula_01: { ruta: 'modelos/muebles/jaula_01.glb' },
  herramientas_01: { ruta: 'modelos/muebles/herramientas_01.glb' },
  colchones_arrume_01: { ruta: 'modelos/muebles/colchones_arrume_01.glb' },
  cama_203_01: { ruta: 'modelos/muebles/cama_203_01.glb' },
  nevera_01: { ruta: 'modelos/muebles/nevera_01.glb' },
  caja_carton_01: { ruta: 'modelos/muebles/caja_carton_01.glb' },
  silla_verde_01: { ruta: 'modelos/muebles/silla_verde_01.glb' },
  sofa_02: { ruta: 'modelos/muebles/sofa_02.glb' },
  sofa_03: { ruta: 'modelos/muebles/sofa_03.glb' },
  pipeta_01: { ruta: 'modelos/muebles/pipeta_01.glb' },
  // El Piso 1 (M28): propios (herramientas/modelos/piso1.py), menos la carretilla y la lata de aceite, que son de Poly Haven.
  buzones_01: {
    ruta: 'modelos/muebles/buzones_01.glb',
    partes: [
      { nodo: 'b503', clase: 'hoja', gira: 100, chica: true, textos: CASILLA },
      { nodo: 'b303', clase: 'hoja', gira: 94, chica: true, textos: CASILLA },
      { nodo: 'b101', clase: 'hoja', gira: 98, chica: true, textos: CASILLA },
      { nodo: 'abajoI', clase: 'hoja', gira: 96, textos: MUEBLE },
      { nodo: 'abajoD', clase: 'hoja', gira: 100, textos: MUEBLE },
    ],
  },
  consola_01: { ruta: 'modelos/muebles/consola_01.glb' },
  directorio_01: { ruta: 'modelos/muebles/directorio_01.glb' },
  mostrador_01: {
    ruta: 'modelos/muebles/mostrador_01.glb',
    partes: [
      { nodo: 'cajonC', clase: 'cajon', sale: 0.3 },
      { nodo: 'cajon1', clase: 'cajon', sale: 0.33 },
      { nodo: 'cajon2', clase: 'cajon', sale: 0.33 },
    ],
  },
  cosas_porteria_01: { ruta: 'modelos/muebles/cosas_porteria_01.glb' },
  pared_porteria_01: { ruta: 'modelos/muebles/pared_porteria_01.glb' },
  llavero_01: { ruta: 'modelos/muebles/llavero_01.glb', partes: [{ nodo: 'puerta', clase: 'hoja', gira: 122, chica: true, textos: ['Abrir el tablero de las llaves', 'Cerrar el tablero de las llaves'] }] },
  taquilla_01: {
    ruta: 'modelos/muebles/taquilla_01.glb',
    partes: [
      { nodo: 'puertaI', clase: 'hoja', gira: 108, textos: TAQUILLA },
      { nodo: 'puertaD', clase: 'hoja', gira: 100, textos: TAQUILLA },
    ],
  },
  contadores_01: {
    ruta: 'modelos/muebles/contadores_01.glb',
    partes: [
      { nodo: 'tapa', clase: 'hoja', gira: 116, chica: true, textos: ['Abrir la caja de la luz', 'Cerrar la caja de la luz'] },
      { nodo: 'palanca', clase: 'palanca', gira: 150 },
    ],
  },
  valvula_01: { ruta: 'modelos/muebles/valvula_01.glb', partes: [{ nodo: 'rueda', clase: 'rueda', gira: 300 }] },
  aseo_01: { ruta: 'modelos/muebles/aseo_01.glb' },
  // Y lo que le faltaba (M29): propios (herramientas/modelos/vestibulo.py).
  matera_01: { ruta: 'modelos/muebles/matera_01.glb' },
  entrada_01: { ruta: 'modelos/muebles/entrada_01.glb' },
  yeso_caido_01: { ruta: 'modelos/muebles/yeso_caido_01.glb' },
  balde_01: { ruta: 'modelos/muebles/balde_01.glb' },
  perchero_01: { ruta: 'modelos/muebles/perchero_01.glb' },
  retrato_01: { ruta: 'modelos/muebles/retrato_01.glb' },
  ropero_02: {
    ruta: 'modelos/muebles/ropero_02.glb',
    partes: [
      { nodo: 'puertaI', clase: 'hoja', gira: 104 },
      { nodo: 'puertaD', clase: 'hoja', gira: 96 },
    ],
  },
  carretilla_01: { ruta: 'modelos/muebles/carretilla_01.glb' },
  aceite_01: { ruta: 'modelos/muebles/aceite_01.glb' },
} as const satisfies Record<string, DefModelo>;

export type IdModelo = keyof typeof MODELOS;

/** La pantalla del modelo, si es un televisor. */
export function pantallaDe(id: IdModelo): PantallaModelo | undefined {
  const def: DefModelo = MODELOS[id];
  return def.pantalla;
}

/** Las agujas del modelo, si es un reloj. */
export function agujasDe(id: IdModelo): DefModelo['agujas'] {
  const def: DefModelo = MODELOS[id];
  return def.agujas;
}

/** Lo que se abre del modelo. */
export function partesDe(id: IdModelo): readonly ParteModelo[] {
  const def: DefModelo = MODELOS[id];
  return def.partes ?? [];
}

interface Entrada {
  usos: number;
  original: Object3D | null;
  /** Ya liberé su memoria (nunca dos veces). */
  liberada: boolean;
  readonly promesa: Promise<Object3D | null>;
}

function liberar(entrada: Entrada): void {
  if (entrada.liberada || !entrada.original) return;
  entrada.liberada = true;
  disponer(entrada.original);
}

/** Medidas del modelo tal como viene (sin escalar): las uso para encajarlo en el hueco del mueble provisional. */
export function cajaModelo(objeto: Object3D): Box3 {
  objeto.updateMatrixWorld(true);
  return new Box3().setFromObject(objeto);
}

/** Las texturas de los materiales del modelo (cada una una vez). */
function texturasDe(objeto: Object3D): Set<Texture> {
  const texturas = new Set<Texture>();
  objeto.traverse((o) => {
    const malla = o as Mesh;
    if (!malla.isMesh) return;
    for (const m of Array.isArray(malla.material) ? malla.material : [malla.material])
      for (const valor of Object.values(m as unknown as Record<string, unknown>)) if (valor instanceof Texture) texturas.add(valor);
  });
  return texturas;
}

/** ¿La imagen llegó decodificada, con píxeles? (Un ImageBitmap cerrado mide 0; una imagen rota, también.) */
export function imagenValida(imagen: unknown): boolean {
  if (!imagen || typeof imagen !== 'object') return false;
  const i = imagen as { width?: number; height?: number; naturalWidth?: number };
  const ancho = i.naturalWidth ?? i.width ?? 0;
  return ancho > 0 && (i.height ?? 0) > 0;
}

/**
 * Libero todo lo que el modelo tiene: geometrías, materiales, texturas y sus ImageBitmap. Varias texturas pueden
 * compartir una misma imagen (el GLTFLoader reutiliza la fuente): cada ImageBitmap se cierra una vez.
 */
function disponer(objeto: Object3D): void {
  const materiales = new Set<Material>();
  objeto.traverse((o) => {
    const malla = o as Mesh;
    if (!malla.isMesh) return;
    malla.geometry.dispose();
    for (const m of Array.isArray(malla.material) ? malla.material : [malla.material]) materiales.add(m);
  });
  const imagenes = new Set<ImageBitmap>();
  for (const t of texturasDe(objeto)) {
    if (typeof ImageBitmap !== 'undefined' && t.image instanceof ImageBitmap) imagenes.add(t.image);
    // Dispuesta y sin volver a subirse aunque three la siga apuntando (ver olvidarTextura).
    olvidarTextura(t);
  }
  for (const m of materiales) m.dispose();
  for (const imagen of imagenes) imagen.close();
}

export class CatalogoModelos {
  private readonly entradas = new Map<IdModelo, Entrada>();
  private cargador: GLTFLoader | null = null;

  constructor(private readonly cargar: (ruta: string) => Promise<Object3D> = (ruta) => this.cargarGLB(ruta)) {}

  private async cargarGLB(ruta: string): Promise<Object3D> {
    this.cargador ??= new GLTFLoader();
    const gltf = await this.cargador.loadAsync(ruta);
    // Si una textura no se pudo decodificar, el GLTFLoader deja el material sin ella (y lo anota en la consola): no
    // pongo un modelo a medias. Reviso todas las que declara el archivo, también las que ningún material usó.
    const texturas = (await gltf.parser.getDependencies('texture')) as (Texture | null)[];
    const usadas = texturasDe(gltf.scene);
    const rota = texturas.some((t) => !t || !imagenValida(t.image)) || [...usadas].some((t) => !imagenValida(t.image));
    if (rota) {
      disponer(gltf.scene);
      for (const t of texturas) {
        if (!t || usadas.has(t)) continue;
        if (typeof ImageBitmap !== 'undefined' && t.image instanceof ImageBitmap) t.image.close();
        t.dispose();
      }
      throw new Error(`Texturas incompletas en ${ruta}`);
    }
    return gltf.scene;
  }

  /** ¿Cuántos lo están usando? (Para las pruebas y el modo creador.) */
  usos(id: IdModelo): number {
    return this.entradas.get(id)?.usos ?? 0;
  }

  /**
   * Pido un clon del modelo. Cada `pedir` cuenta un uso, cargue o no: quien pide, suelta (una vez) con `soltar`.
   * Devuelve null si no se pudo cargar o si ya lo soltaron antes de que terminara de llegar.
   */
  pedir(id: IdModelo): Promise<Object3D | null> {
    let entrada = this.entradas.get(id);
    if (!entrada) {
      const nueva: Entrada = {
        usos: 0,
        original: null,
        liberada: false,
        promesa: this.cargar(MODELOS[id].ruta)
          .then((escena) => {
            nueva.original = escena;
            // Lo soltaron todos mientras llegaba (cambié de piso): lo libero en seguida.
            if (nueva.usos <= 0) liberar(nueva);
            return escena;
          })
          .catch(() => null),
      };
      entrada = nueva;
      this.entradas.set(id, entrada);
    }
    entrada.usos++;
    const pedida = entrada;
    return pedida.promesa.then((original) => {
      if (!original || pedida.liberada || pedida.usos <= 0 || this.entradas.get(id) !== pedida) return null;
      const clon = original.clone(true);
      clon.traverse((o) => {
        if ((o as Mesh).isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      return clon;
    });
  }

  /** Ya no uso el modelo. Con el último uso, libero su memoria (si todavía está cargando, al llegar). */
  soltar(id: IdModelo): void {
    const entrada = this.entradas.get(id);
    if (!entrada) return;
    entrada.usos--;
    if (entrada.usos > 0) return;
    this.entradas.delete(id);
    liberar(entrada);
  }

  /** Las imágenes del modelo cargado, si todavía tiene dueños (para las pruebas: ver que se cierran al soltarlo). */
  imagenes(id: IdModelo): ImageBitmap[] {
    const original = this.entradas.get(id)?.original;
    if (!original) return [];
    const imagenes = new Set<ImageBitmap>();
    for (const t of texturasDe(original)) if (typeof ImageBitmap !== 'undefined' && t.image instanceof ImageBitmap) imagenes.add(t.image);
    return [...imagenes];
  }
}

/** El catálogo del juego (uno solo: los niveles se arman y se destruyen, los modelos compartidos viven aquí). */
export const catalogoModelos = new CatalogoModelos();

/** Un punto del modelo (sin escalar) llevado al espacio del mueble. `encaje` es el grupo que lo acomoda (Mueble.modelo). */
export function puntoEncajado(encaje: Object3D, x: number, y: number, z: number): Vector3 {
  return new Vector3(x, y, z).multiplyScalar(encaje.scale.x).add(encaje.position);
}
