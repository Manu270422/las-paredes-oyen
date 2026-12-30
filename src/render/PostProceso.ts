// Aquí manejo mi propio postprocesado: renderizo la escena en un buffer HDR
// (media precisión) y luego lo paso por mi shader de terror a la pantalla.
// No uso el EffectComposer de ejemplos para tener control total y pocos pases baratos.
//
// Según el perfil de calidad agrego:
// - Bloom (halo de lo que brilla: lámparas, la linterna de frente). Básico: un pase de brillo y un desenfoque
//   separable a 1/4 de resolución. Cinematográfico: además una segunda escala a 1/8, más ancha.
// - SSAO (oclusión ambiental en pantalla) a media resolución, desde la profundidad: los rincones, las uniones de
//   muro y piso y el espacio detrás de los muebles se oscurecen dentro del haz de la linterna.
import {
  DepthTexture,
  HalfFloatType,
  Mesh,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  UnsignedByteType,
  Vector2,
  Vector4,
  WebGLRenderTarget,
  type Camera,
  type Object3D,
  type Texture,
  type WebGLRenderer,
} from 'three';
import verticeGLSL from './shaders/postproceso.vert.glsl?raw';
import fragmentoGLSL from './shaders/postproceso.frag.glsl?raw';
import brilloGLSL from './shaders/bloomBrillo.frag.glsl?raw';
import desenfoqueGLSL from './shaders/desenfoque.frag.glsl?raw';
import ssaoGLSL from './shaders/ssao.frag.glsl?raw';
import type { NivelBloom } from '../config/PerfilesCalidad';
import { LENTE, type Lente } from './Lente';

export interface ParametrosEfectos {
  estres: number;
  escuchando: number;
  interferencia: number;
  pulso: number;
  susto: number;
  /** El ojo en una mirilla (ver Lente). */
  readonly lente: Lente;
}

export interface OpcionesPost {
  muestras: number;
  bloom: NivelBloom;
  ssao: boolean;
}

/** Desde qué brillo (lineal, antes de la exposición) algo empieza a dar halo. */
const UMBRAL_BLOOM = 0.9;
const INTENSIDAD_BLOOM: Record<NivelBloom, number> = { 0: 0, 1: 0.55, 2: 0.8 };
/** Radio de la oclusión ambiental en metros y cuánto oscurece. */
const RADIO_SSAO = 0.45;
const INTENSIDAD_SSAO = 0.85;

/** Un par de buffers de una escala de bloom: el desenfoque va de uno al otro y vuelve. */
interface EscalaBloom {
  a: WebGLRenderTarget;
  b: WebGLRenderTarget;
  divisor: number;
}

function crearBuffer(tipo: typeof HalfFloatType | typeof UnsignedByteType): WebGLRenderTarget {
  return new WebGLRenderTarget(1, 1, { type: tipo, depthBuffer: false });
}

export class PostProceso {
  private objetivo: WebGLRenderTarget;
  /** Donde se dibuja la escena antes de los efectos: los programas se compilan para este destino (ver Renderizador). */
  get destinoEscena(): WebGLRenderTarget {
    return this.objetivo;
  }
  private readonly escenaPantalla = new Scene();
  private readonly camaraPantalla = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly pantalla: Mesh;
  private readonly material: ShaderMaterial;
  private readonly matBrillo: ShaderMaterial;
  private readonly matDesenfoque: ShaderMaterial;
  private readonly matSsao: ShaderMaterial;
  private readonly geometria = new PlaneGeometry(2, 2);
  private escalas: EscalaBloom[] = [];
  private ao: WebGLRenderTarget | null = null;
  private opciones: OpcionesPost;
  private ancho = 1;
  private alto = 1;

  constructor(opciones: OpcionesPost) {
    this.opciones = { ...opciones };
    this.objetivo = this.crearObjetivo(1, 1);
    const vacia = this.objetivo.texture;
    this.material = new ShaderMaterial({
      vertexShader: verticeGLSL,
      fragmentShader: fragmentoGLSL,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tEscena: { value: this.objetivo.texture },
        tBloom: { value: vacia },
        tBloom2: { value: vacia },
        uBloom: { value: 0 },
        uBloom2: { value: 0 },
        tAO: { value: vacia },
        uAO: { value: 0 },
        uTexelAO: { value: new Vector2(1, 1) },
        uResolucion: { value: new Vector2(1, 1) },
        uTiempo: { value: 0 },
        uBrillo: { value: 1 },
        uEstres: { value: 0 },
        uEscuchando: { value: 0 },
        uInterferencia: { value: 0 },
        uPulso: { value: 0 },
        uSusto: { value: 0 },
        uReducirEfectos: { value: 0 },
        uLente: { value: 0 },
        uLenteTan: { value: 1 },
        uLenteRadio: { value: LENTE.radio },
        uLenteAngulo: { value: LENTE.angulo },
        uVelo: { value: 0 },
        uMancha: { value: new Vector4() },
      },
    });
    this.matBrillo = new ShaderMaterial({
      vertexShader: verticeGLSL,
      fragmentShader: brilloGLSL,
      depthTest: false,
      depthWrite: false,
      uniforms: { tEntrada: { value: vacia }, uTexel: { value: new Vector2(1, 1) }, uUmbral: { value: UMBRAL_BLOOM } },
    });
    this.matDesenfoque = new ShaderMaterial({
      vertexShader: verticeGLSL,
      fragmentShader: desenfoqueGLSL,
      depthTest: false,
      depthWrite: false,
      uniforms: { tEntrada: { value: vacia }, uDireccion: { value: new Vector2(1, 0) } },
    });
    this.matSsao = new ShaderMaterial({
      vertexShader: verticeGLSL,
      fragmentShader: ssaoGLSL,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tProfundidad: { value: null },
        uProyeccion: { value: null },
        uProyeccionInversa: { value: null },
        uRadio: { value: RADIO_SSAO },
        uIntensidad: { value: INTENSIDAD_SSAO },
      },
    });
    this.pantalla = new Mesh(this.geometria, this.material);
    this.pantalla.frustumCulled = false;
    this.escenaPantalla.add(this.pantalla);
    this.crearBuffersEfectos();
  }

  private crearObjetivo(ancho: number, alto: number): WebGLRenderTarget {
    const objetivo = new WebGLRenderTarget(ancho, alto, {
      type: HalfFloatType,
      samples: this.opciones.muestras,
      depthBuffer: true,
    });
    // El SSAO lee la profundidad de la escena: la guardo en una textura (con MSAA, Three la resuelve).
    if (this.opciones.ssao) objetivo.depthTexture = new DepthTexture(ancho, alto);
    return objetivo;
  }

  private crearBuffersEfectos(): void {
    for (const e of this.escalas) {
      e.a.dispose();
      e.b.dispose();
    }
    this.escalas = [];
    const divisores = this.opciones.bloom === 2 ? [4, 8] : this.opciones.bloom === 1 ? [4] : [];
    for (const divisor of divisores) this.escalas.push({ a: crearBuffer(HalfFloatType), b: crearBuffer(HalfFloatType), divisor });
    this.ao?.dispose();
    this.ao = this.opciones.ssao ? crearBuffer(UnsignedByteType) : null;
  }

  /** Cambiar el MSAA, el bloom o el SSAO exige recrear los buffers. */
  fijarOpciones(opciones: OpcionesPost): void {
    const o = this.opciones;
    if (o.muestras === opciones.muestras && o.bloom === opciones.bloom && o.ssao === opciones.ssao) return;
    const recrearObjetivo = o.muestras !== opciones.muestras || o.ssao !== opciones.ssao;
    this.opciones = { ...opciones };
    if (recrearObjetivo) {
      this.objetivo.dispose();
      this.objetivo.depthTexture?.dispose();
      this.objetivo = this.crearObjetivo(this.ancho, this.alto);
      this.material.uniforms.tEscena.value = this.objetivo.texture;
    }
    this.crearBuffersEfectos();
    this.redimensionar(this.ancho, this.alto);
  }

  redimensionar(ancho: number, alto: number): void {
    this.ancho = Math.max(1, ancho);
    this.alto = Math.max(1, alto);
    this.objetivo.setSize(this.ancho, this.alto);
    (this.material.uniforms.uResolucion.value as Vector2).set(this.ancho, this.alto);
    for (const e of this.escalas) {
      const w = Math.max(1, Math.floor(this.ancho / e.divisor));
      const h = Math.max(1, Math.floor(this.alto / e.divisor));
      e.a.setSize(w, h);
      e.b.setSize(w, h);
    }
    if (this.ao) {
      const w = Math.max(1, Math.floor(this.ancho / 2));
      const h = Math.max(1, Math.floor(this.alto / 2));
      this.ao.setSize(w, h);
      (this.material.uniforms.uTexelAO.value as Vector2).set(1 / w, 1 / h);
    }
  }

  /** Dibujo un pase de pantalla completa con un material, hacia un buffer. */
  private pase(renderizador: WebGLRenderer, material: ShaderMaterial, destino: WebGLRenderTarget | null): void {
    this.pantalla.material = material;
    renderizador.setRenderTarget(destino);
    renderizador.render(this.escenaPantalla, this.camaraPantalla);
  }

  private dibujarBloom(renderizador: WebGLRenderer): void {
    let entrada: Texture = this.objetivo.texture;
    let anchoEntrada = this.ancho;
    let altoEntrada = this.alto;
    for (const e of this.escalas) {
      // Brillo y reducción: de la escala anterior (o de la escena) a esta.
      this.matBrillo.uniforms.tEntrada.value = entrada;
      (this.matBrillo.uniforms.uTexel.value as Vector2).set(1 / anchoEntrada, 1 / altoEntrada);
      // Solo la primera escala recorta por brillo: las siguientes ya vienen recortadas.
      this.matBrillo.uniforms.uUmbral.value = entrada === this.objetivo.texture ? UMBRAL_BLOOM : 0;
      this.pase(renderizador, this.matBrillo, e.a);
      // Desenfoque separable: horizontal hacia b, vertical de vuelta a a.
      const w = e.a.width;
      const h = e.a.height;
      this.matDesenfoque.uniforms.tEntrada.value = e.a.texture;
      (this.matDesenfoque.uniforms.uDireccion.value as Vector2).set(1 / w, 0);
      this.pase(renderizador, this.matDesenfoque, e.b);
      this.matDesenfoque.uniforms.tEntrada.value = e.b.texture;
      (this.matDesenfoque.uniforms.uDireccion.value as Vector2).set(0, 1 / h);
      this.pase(renderizador, this.matDesenfoque, e.a);
      entrada = e.a.texture;
      anchoEntrada = w;
      altoEntrada = h;
    }
  }

  private dibujarSsao(renderizador: WebGLRenderer, camara: Camera): void {
    if (!this.ao || !this.objetivo.depthTexture || !(camara instanceof PerspectiveCamera)) return;
    const u = this.matSsao.uniforms;
    u.tProfundidad.value = this.objetivo.depthTexture;
    u.uProyeccion.value = camara.projectionMatrix;
    u.uProyeccionInversa.value = camara.projectionMatrixInverse;
    this.pase(renderizador, this.matSsao, this.ao);
  }

  dibujar(
    renderizador: WebGLRenderer,
    escena: Object3D,
    camara: Camera,
    tiempo: number,
    brillo: number,
    reducirEfectos: boolean,
    efectos: ParametrosEfectos,
  ): void {
    renderizador.setRenderTarget(this.objetivo);
    renderizador.render(escena, camara);

    const u = this.material.uniforms;
    if (this.escalas.length > 0) this.dibujarBloom(renderizador);
    const intensidad = INTENSIDAD_BLOOM[this.opciones.bloom] * (reducirEfectos ? 0.6 : 1);
    u.tBloom.value = this.escalas[0]?.a.texture ?? this.objetivo.texture;
    u.tBloom2.value = this.escalas[1]?.a.texture ?? this.objetivo.texture;
    u.uBloom.value = this.escalas[0] ? intensidad : 0;
    u.uBloom2.value = this.escalas[1] ? intensidad * 0.8 : 0;

    const conAO = this.opciones.ssao && this.ao !== null;
    if (conAO) this.dibujarSsao(renderizador, camara);
    u.tAO.value = this.ao?.texture ?? this.objetivo.texture;
    u.uAO.value = conAO ? 1 : 0;

    u.uTiempo.value = tiempo;
    u.uBrillo.value = brillo;
    u.uEstres.value = efectos.estres;
    u.uEscuchando.value = efectos.escuchando;
    u.uInterferencia.value = reducirEfectos ? efectos.interferencia * 0.3 : efectos.interferencia;
    u.uPulso.value = efectos.pulso;
    u.uSusto.value = efectos.susto;
    u.uReducirEfectos.value = reducirEfectos ? 1 : 0;
    const { mira, velo, mancha } = efectos.lente;
    u.uLente.value = mira;
    if (mira > 0) u.uLenteTan.value = 1 / (camara as PerspectiveCamera).projectionMatrix.elements[5];
    u.uVelo.value = velo;
    (u.uMancha.value as Vector4).set(mancha.x, mancha.y, mancha.radio, mancha.fuerza);
    this.pase(renderizador, this.material, null);
  }

  liberar(): void {
    this.objetivo.depthTexture?.dispose();
    this.objetivo.dispose();
    for (const e of this.escalas) {
      e.a.dispose();
      e.b.dispose();
    }
    this.ao?.dispose();
    this.material.dispose();
    this.matBrillo.dispose();
    this.matDesenfoque.dispose();
    this.matSsao.dispose();
    this.geometria.dispose();
  }
}
