// Aquí están las salpicaduras de la lluvia en el suelo (M32): donde cae una gota, una coronita de agua que dura una décima de
// segundo. Una sola malla, todo en el shader, como la lluvia: cada salpicadura vive en una caja que sigue a la cámara y, al
// apagarse, vuelve a salir en otro sitio. No van en calidad baja.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial, Vector3 } from 'three';

/** El cuadrado alrededor de la cámara donde se ven (m), y cuántas veces por segundo sale cada una. */
const LADO = 13;
const RITMO = 2.6;

const VERTICES = /* glsl */ `
  attribute vec3 semilla;
  uniform float tiempo;
  uniform vec3 camara;
  uniform vec3 posLuz;
  uniform float alcanceLuz;
  uniform vec3 suelos; // z del bordillo, z del de enfrente, cuánto baja la calzada
  varying vec2 vP;
  varying float vEdad;
  varying float vAlfa;
  varying float vLuz;
  varying float vZ;
  float azar(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    float t = tiempo * ${RITMO.toFixed(2)} * (0.7 + 0.6 * semilla.z) + semilla.z * 17.0;
    float vuelta = floor(t);
    vEdad = fract(t);
    vec2 sitio = vec2(azar(semilla.xy + vuelta * 0.13), azar(semilla.yx + vuelta * 0.29 + 3.0)) * ${LADO.toFixed(1)};
    sitio = camara.xz + mod(sitio - camara.xz + ${(LADO / 2).toFixed(1)}, ${LADO.toFixed(1)}) - ${(LADO / 2).toFixed(1)};
    vZ = sitio.y;
    float abajo = step(suelos.x, sitio.y) * step(sitio.y, suelos.y) * suelos.z;
    vec3 p = vec3(sitio.x, 0.004 - abajo, sitio.y);
    vec3 a = camara - p;
    float d = length(a);
    vec3 lado = normalize(vec3(a.z, 0.0, -a.x));
    float tam = (0.026 + 0.03 * semilla.x) * (0.5 + 0.7 * vEdad);
    p += lado * position.x * tam * 2.0 + vec3(0.0, (position.y + 0.5) * tam * 1.3, 0.0);
    vP = position.xy + vec2(0.0, 0.5);
    // Vive la primera mitad de su vuelta; el resto, espera.
    vAlfa = step(vEdad, 0.42) * smoothstep(0.7, 1.6, d) * (1.0 - smoothstep(4.0, 6.4, d));
    float cerca = 1.0 - smoothstep(0.0, alcanceLuz, distance(p, posLuz));
    vLuz = cerca * cerca;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`;

const FRAGMENTOS = /* glsl */ `
  uniform float zFachada;
  uniform float intensidad;
  uniform vec3 colorAgua;
  uniform vec3 colorLuz;
  varying vec2 vP;
  varying float vEdad;
  varying float vAlfa;
  varying float vLuz;
  varying float vZ;
  void main() {
    if (vAlfa <= 0.0 || vZ < zFachada) discard;
    // La corona: un arco que se abre y se deshace, y unas gotas encima.
    float e = vEdad / 0.42;
    float r = length(vec2(vP.x * 2.0, vP.y * 1.5));
    float aro = 1.0 - smoothstep(0.0, 0.16, abs(r - (0.25 + 0.6 * e)));
    float gotas = step(0.62, fract(sin(floor(atan(vP.y, vP.x) * 5.0) * 78.2) * 43758.5));
    float a = aro * mix(1.0, gotas, e) * (1.0 - e) * vAlfa * intensidad;
    gl_FragColor = vec4((colorAgua * 0.3 + colorLuz * vLuz) * a, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export class SalpicadurasLluvia {
  readonly malla: Mesh;
  private readonly material: ShaderMaterial;
  private tiempo = 0;

  /** `cuantas`: según la calidad. `calle`: dónde están la fachada (detrás no llueve) y los bordillos, y cuánto baja la calzada (m). */
  constructor(cuantas: number, calle: { zFachada: number; zBordillo: number; zBordilloOpuesto: number; desnivel: number }) {
    const posiciones = new Float32Array(cuantas * 12);
    const semillas = new Float32Array(cuantas * 12);
    const indices = new Uint32Array(cuantas * 6);
    const esquinas = [-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5];
    for (let i = 0; i < cuantas; i++) {
      const s = [Math.random(), Math.random(), Math.random()];
      for (let k = 0; k < 4; k++) {
        posiciones.set([esquinas[k * 2], esquinas[k * 2 + 1], 0], (i * 4 + k) * 3);
        semillas.set(s, (i * 4 + k) * 3);
      }
      indices.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(posiciones, 3));
    g.setAttribute('semilla', new BufferAttribute(semillas, 3));
    g.setIndex(new BufferAttribute(indices, 1));
    this.material = new ShaderMaterial({
      name: 'exterior-salpicaduras',
      vertexShader: VERTICES,
      fragmentShader: FRAGMENTOS,
      uniforms: {
        tiempo: { value: 0 },
        camara: { value: new Vector3() },
        posLuz: { value: new Vector3(0, -100, 0) },
        alcanceLuz: { value: 1 },
        suelos: { value: new Vector3(calle.zBordillo, calle.zBordilloOpuesto, calle.desnivel) },
        zFachada: { value: calle.zFachada },
        intensidad: { value: 1 },
        colorAgua: { value: new Color(0x9aa6b8) },
        colorLuz: { value: new Color(0xffa64d).multiplyScalar(0.7) },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.malla = new Mesh(g, this.material);
    this.malla.name = 'exterior-salpicaduras';
    this.malla.frustumCulled = false;
    this.malla.renderOrder = 4;
  }

  fijarLuz(posicion: Vector3, alcance: number): void {
    (this.material.uniforms.posLuz.value as Vector3).copy(posicion);
    this.material.uniforms.alcanceLuz.value = alcance;
  }

  fijarIntensidad(i: number): void {
    this.material.uniforms.intensidad.value = i;
  }

  actualizar(dt: number, x: number, y: number, z: number): void {
    this.tiempo = (this.tiempo + dt) % 900;
    this.material.uniforms.tiempo.value = this.tiempo;
    (this.material.uniforms.camara.value as Vector3).set(x, y, z);
  }

  destruir(): void {
    this.malla.geometry.dispose();
    this.material.dispose();
  }
}
