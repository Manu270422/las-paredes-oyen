// Aquí está la lluvia de la calle (C4). Una sola malla: cada gota es un trazo (un cuadro alargado, vertical y de
// frente a la cámara) dentro de una caja que sigue a la cámara. Las gotas tienen su lugar en el MUNDO (caen por su
// cuenta y la caja solo decide cuáles se ven): al caminar no "viajan" conmigo. Todo lo calcula el shader; la CPU
// solo pasa la hora y dónde está la cámara.
// - Adentro no llueve: el fragmento se descarta detrás de la línea de la fachada (el edificio y los vecinos). Desde
//   el vestíbulo se ve llover por la puerta abierta.
// - Las gotas cerca de un farol brillan con su luz de sodio (así se ve la lluvia de noche: solo donde hay luz).
// - Cuántas gotas: según la calidad (las cuenta quien la crea); la caja es la misma.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial, Vector3 } from 'three';

/** La caja alrededor de la cámara donde llueve (m): ancho, alto, fondo. */
const CAJA = new Vector3(16, 11, 16);
/** Rapidez de caída (m/s) y el viento que la inclina (m/s en x). */
const CAIDA = 9.5;
const VIENTO = 1.6;
/**
 * El largo del trazo (m): lo que recorre la gota mientras el ojo la ve (motion blur). Y su grosor: el de una gota, más lo que hace
 * falta para que de lejos no baje de un píxel (por cada metro de distancia). Más gruesa parecía una barra de vidrio (M32).
 */
const LARGO = 0.36;
const GROSOR = 0.0028;
const GROSOR_LEJOS = 0.0011;

const VERTICES = /* glsl */ `
  attribute vec4 gota; // posición en la caja (0..1) y una semilla
  uniform float tiempo;
  uniform vec3 camara;
  uniform vec3 caja;
  uniform vec3 posLuz;
  uniform float alcanceLuz;
  varying float vAlfa;
  varying float vLuz;
  varying float vZ;
  varying float vV;
  void main() {
    float rapidez = ${CAIDA.toFixed(2)} * (0.8 + 0.4 * gota.w);
    vec3 p = gota.xyz * caja;
    p.y -= tiempo * rapidez;
    p.x += tiempo * ${VIENTO.toFixed(2)};
    // La gota más cercana a la cámara de todas sus copias (una cada caja): así la caja sigue a la cámara.
    p = camara + mod(p - camara + caja * 0.5, caja) - caja * 0.5;
    // El trazo, vertical (con la inclinación del viento) y de frente a la cámara (gira solo en y).
    vec3 dir = normalize(vec3(${VIENTO.toFixed(2)}, -rapidez, 0.0));
    vec3 aCamara = camara - p;
    vec3 lado = normalize(cross(dir, aCamara));
    float largo = ${LARGO.toFixed(3)} * (0.7 + 0.6 * gota.w);
    vec3 v = p + dir * position.y * largo + lado * position.x * (${GROSOR.toFixed(4)} + length(aCamara) * ${GROSOR_LEJOS.toFixed(4)});
    vZ = v.z;
    vV = position.y + 0.5;
    float d = length(aCamara);
    // Se apaga al alejarse (en la niebla) y cerca: a menos de un metro, una gota cruza media pantalla.
    vAlfa = smoothstep(0.9, 2.4, d) * (1.0 - smoothstep(5.0, 8.0, d));
    float cerca = 1.0 - smoothstep(0.0, alcanceLuz, distance(v, posLuz));
    vLuz = cerca * cerca;
    gl_Position = projectionMatrix * viewMatrix * vec4(v, 1.0);
  }
`;

const FRAGMENTOS = /* glsl */ `
  uniform float zFachada;
  uniform float intensidad;
  uniform vec3 colorAgua;
  uniform vec3 colorLuz;
  varying float vAlfa;
  varying float vLuz;
  varying float vZ;
  varying float vV;
  void main() {
    if (vZ < zFachada) discard;
    // Más intensa al frente de la gota (abajo) y deshilachada atrás.
    float a = vAlfa * intensidad * mix(0.25, 1.0, 1.0 - vV);
    vec3 color = colorAgua * 0.3 + colorLuz * vLuz * 1.3;
    gl_FragColor = vec4(color * a, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export class LluviaExterior {
  readonly malla: Mesh;
  private readonly material: ShaderMaterial;
  private tiempo = 0;

  /** `gotas`: cuántas (según la calidad). `zFachada`: detrás de esta línea no llueve. */
  constructor(gotas: number, zFachada: number) {
    const posiciones = new Float32Array(gotas * 4 * 3);
    const datos = new Float32Array(gotas * 4 * 4);
    const indices = new Uint32Array(gotas * 6);
    const esquinas = [-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5];
    for (let i = 0; i < gotas; i++) {
      const g = [Math.random(), Math.random(), Math.random(), Math.random()];
      for (let k = 0; k < 4; k++) {
        const v = i * 4 + k;
        posiciones[v * 3] = esquinas[k * 2];
        posiciones[v * 3 + 1] = esquinas[k * 2 + 1];
        datos.set(g, v * 4);
      }
      indices.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    }
    const geometria = new BufferGeometry();
    geometria.setAttribute('position', new BufferAttribute(posiciones, 3));
    geometria.setAttribute('gota', new BufferAttribute(datos, 4));
    geometria.setIndex(new BufferAttribute(indices, 1));
    this.material = new ShaderMaterial({
      name: 'exterior-lluvia',
      vertexShader: VERTICES,
      fragmentShader: FRAGMENTOS,
      uniforms: {
        tiempo: { value: 0 },
        camara: { value: new Vector3() },
        caja: { value: CAJA.clone() },
        posLuz: { value: new Vector3(0, -100, 0) },
        alcanceLuz: { value: 1 },
        zFachada: { value: zFachada },
        intensidad: { value: 1 },
        colorAgua: { value: new Color(0x9aa6b8) },
        colorLuz: { value: new Color(0xffa64d).multiplyScalar(0.55) },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.malla = new Mesh(geometria, this.material);
    this.malla.name = 'exterior-lluvia';
    this.malla.frustumCulled = false;
    this.malla.renderOrder = 4;
  }

  /** El farol que la ilumina (posición de su cabeza y alcance de su luz, m). */
  fijarLuz(posicion: Vector3, alcance: number): void {
    (this.material.uniforms.posLuz.value as Vector3).copy(posicion);
    this.material.uniforms.alcanceLuz.value = alcance;
  }

  /** De 0 (no se ve) a 1: el polvo del derrumbe la tapa un rato. */
  fijarIntensidad(i: number): void {
    this.material.uniforms.intensidad.value = i;
  }

  actualizar(dt: number, x: number, y: number, z: number): void {
    this.tiempo += dt;
    // La hora da la vuelta cada tanto: con un float de 32 bits, tiempo × rapidez pierde precisión tras horas.
    if (this.tiempo > 3600) this.tiempo -= 3600;
    this.material.uniforms.tiempo.value = this.tiempo;
    (this.material.uniforms.camara.value as Vector3).set(x, y, z);
  }

  destruir(): void {
    this.malla.geometry.dispose();
    this.material.dispose();
  }
}
