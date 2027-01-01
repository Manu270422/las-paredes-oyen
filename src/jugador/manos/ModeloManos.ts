// Aquí cargo y suelto el modelo de las manos (M30): dos versiones propias, hechas por herramientas/modelos/manos_juego.py. La de
// Baja pone unos 5.000 triángulos a la vista y la de Media unos 12.000 (el prototipo de M29, que se conserva en manos.glb, 28.700).
// Cada mano son dos mallas: la piel y «resto» (la manga y lo que lleva). Todas comparten dos materiales y una textura.
//
// Dos trucos, los dos de dibujo:
// - no se meten en las paredes: se dibujan en la franja de profundidad más cercana (`FRANJA`), sin otra pasada;
// - la linterna no las quema: su foco nace dentro de la mano, así que no las alumbra. Les llega lo que devuelve el cuarto
//   (`uRebote`), más las lámparas de siempre.
import { Group, ObjectSpaceNormalMap, ShaderChunk, Texture, type Mesh, type MeshStandardMaterial, type Object3D, type WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import urlBaja from './manos_baja.glb?url';
import urlMedia from './manos_media.glb?url';

/** La parte de la profundidad que usan: siempre delante de todo. */
export const FRANJA = 0.02;
/** La tela y el plástico, multiplicados: con la poca luz que hay, al natural se perdían contra lo negro. */
const ACLARA = 2.3;

export type VersionManos = 'baja' | 'media';

/** Lo que cambia en cada cuadro y leen los sombreadores. */
export interface LuzManos {
  /** Lo que devuelve el cuarto cuando la linterna alumbra. */
  readonly rebote: { value: number };
  /** El piloto rojo de la grabadora. */
  readonly roja: { value: number };
}

/** Una mano con lo que lleva. `sube`: 0 guardada, 1 en su sitio. */
export interface Lado {
  readonly raiz: Group;
  readonly mano: Mesh;
  readonly llave?: Mesh;
  sube: number;
}

export type Cual = 'linterna' | 'grabadora' | 'golpe' | 'alcanza';
export type Conjunto = Readonly<Record<Cual, Lado>>;

/** Las cuatro, en este orden, cada una en su grupo. La izquierda es la derecha en espejo. */
const CUALES: ReadonlyArray<readonly [Cual, boolean]> = [['linterna', false], ['grabadora', true], ['golpe', true], ['alcanza', true]];

export const cargarModelo = async (version: VersionManos): Promise<Group> => (await new GLTFLoader().loadAsync(version === 'baja' ? urlBaja : urlMedia)).scene;

/** Reparto las piezas del modelo entre las cuatro manos y las cuelgo de `raiz`. */
export function armar(modelo: Group, raiz: Group, luz: LuzManos): Conjunto {
  const piezas = new Map<string, Mesh>();
  modelo.traverse((o) => {
    if ((o as Mesh).isMesh) piezas.set(o.name, o as Mesh);
  });
  const materiales = new Set<MeshStandardMaterial>();
  const manos = CUALES.map(([cual, espejo]): [Cual, Lado] => {
    const grupo = new Group();
    grupo.name = cual;
    for (const [nombre, m] of piezas) {
      if (!nombre.startsWith(`${cual}_`)) continue;
      m.castShadow = m.receiveShadow = false;
      m.frustumCulled = false;
      // Primero ellas: lo que tapan ya no se pinta.
      m.renderOrder = -1000;
      m.onBeforeRender = (r: WebGLRenderer) => r.getContext().depthRange(0, FRANJA);
      m.onAfterRender = (r: WebGLRenderer) => r.getContext().depthRange(0, 1);
      materiales.add(m.material as MeshStandardMaterial);
      grupo.add(m);
    }
    if (espejo) grupo.scale.x = -1;
    grupo.visible = false;
    raiz.add(grupo);
    const llave = piezas.get(`${cual}_llave`);
    if (llave) llave.visible = false;
    return [cual, { raiz: grupo, mano: piezas.get(`${cual}_mano`)!, llave, sube: 0 }];
  });
  for (const m of materiales) preparar(m, luz);
  return Object.fromEntries(manos) as Record<Cual, Lado>;
}

function preparar(m: MeshStandardMaterial, luz: LuzManos): void {
  const piel = m.normalMap !== null;
  m.side = 0;
  if (piel) m.normalMapType = ObjectSpaceNormalMap;
  else m.color.setScalar(ACLARA);
  m.onBeforeCompile = (s) => {
    s.uniforms.uRebote = luz.rebote;
    s.uniforms.uRoja = luz.roja;
    // El foco de mi linterna sale de aquí mismo: no me alumbra la mano. Lo que veo es lo que devuelve el cuarto.
    const luces = ShaderChunk.lights_fragment_begin.replace('( NUM_SPOT_LIGHTS > 0 )', '( 0 > 1 )');
    s.fragmentShader = `uniform float uRebote;\n${s.fragmentShader}`
      .replace('#include <lights_fragment_begin>', luces)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n  reflectedLight.directDiffuse += diffuseColor.rgb * uRebote * vec3( 1.0, 0.93, 0.82 ) * ( 0.36 + 0.64 * pow( max( 0.0, dot( normal, normalize( vec3( -0.25, 0.45, -0.86 ) ) ) * 0.5 + 0.5 ), 2.0 ) );');
    if (piel) return;
    // El resto es una sola malla: la coordenada de textura dice qué es cada parte (x: plástico o tela; y: el piloto).
    s.vertexShader = `varying vec2 vQue;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vQue = vec2( uv.x, 1.0 - uv.y );');
    s.fragmentShader = `uniform float uRoja;\nvarying vec2 vQue;\n${s.fragmentShader}`
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( 0.93, 0.42, vQue.x );')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 0.35 * vQue.x;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vec3( 1.0, 0.07, 0.02 ) * uRoja * vQue.y;');
  };
  m.customProgramCacheKey = () => (piel ? 'manos:piel' : 'manos:resto');
}

/** Suelto lo que un modelo ocupa en la tarjeta gráfica y las imágenes decodificadas de sus texturas. */
export function soltarRecursos(modelo: Object3D): void {
  const materiales = new Set<MeshStandardMaterial>();
  modelo.traverse((o) => {
    const { geometry, material } = o as Mesh;
    if (!geometry) return;
    geometry.dispose();
    for (const m of [material].flat()) materiales.add(m as MeshStandardMaterial);
  });
  for (const m of materiales) {
    for (const t of Object.values(m)) {
      if (!(t instanceof Texture)) continue;
      t.dispose();
      (t.source.data as { close?(): void } | null)?.close?.();
    }
    m.dispose();
  }
}
