// Aquí está el polvo del edificio: motas que flotan en el aire y solo se ven dentro del haz de la linterna.
// Es un solo objeto (Points) con su propio shader: cada mota vive en una caja que acompaña a la cámara (cuando sale
// por un lado, entra por el otro), deriva despacio y brilla según qué tan adentro del cono de luz está.
// Cuesta muy poco (una llamada de dibujo, sin sombras), pero dice mucho: el aire de un edificio cerrado desde marzo.
// La cantidad la pone el perfil de calidad (0 en gama baja: no se crea nada).
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Points,
  ShaderMaterial,
  Vector3,
  type Camera,
  type Scene,
  type SpotLight,
} from 'three';

/** La caja de aire alrededor de la cámara (metros): ancho, alto y fondo. */
const CAJA = new Vector3(7, 3.2, 7);

const VERTICE = /* glsl */ `
uniform vec3 uCamara;
uniform vec3 uCaja;
uniform float uTiempo;
uniform float uEscalaPunto;
attribute float aSemilla;
varying float vBrillo;
varying float vDistancia;
uniform vec3 uLuzPos;
uniform vec3 uLuzDir;
uniform float uLuzCos;
uniform float uLuz;

void main() {
  // Deriva lenta y propia de cada mota (el aire casi quieto de un piso cerrado).
  vec3 deriva = vec3(sin(uTiempo * 0.07 + aSemilla * 6.0), -0.04 * uTiempo, cos(uTiempo * 0.05 + aSemilla * 9.0)) * 0.6;
  vec3 local = mod(position + deriva - uCamara + uCaja * 0.5, uCaja) - uCaja * 0.5;
  vec3 mundo = uCamara + local;
  vec3 haciaMota = mundo - uLuzPos;
  float distanciaLuz = length(haciaMota);
  float coseno = dot(haciaMota / max(distanciaLuz, 0.001), uLuzDir);
  // Adentro del cono, con borde suave, y cayendo con la distancia a la linterna.
  float cono = smoothstep(uLuzCos, mix(uLuzCos, 1.0, 0.5), coseno);
  vBrillo = cono * uLuz / (1.0 + distanciaLuz * distanciaLuz * 0.35);
  vec4 vista = viewMatrix * vec4(mundo, 1.0);
  vDistancia = -vista.z;
  gl_Position = projectionMatrix * vista;
  gl_PointSize = clamp(uEscalaPunto * (0.6 + aSemilla * 0.8) / max(vDistancia, 0.2), 1.0, 9.0);
}`;

const FRAGMENTO = /* glsl */ `
varying float vBrillo;
varying float vDistancia;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float borde = 1.0 - smoothstep(0.15, 0.5, length(c));
  // Las muy cercanas a la cámara se desvanecen: no quiero manchas grandes pegadas a los ojos.
  float cerca = smoothstep(0.25, 0.7, vDistancia);
  float a = borde * vBrillo * cerca;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vec3(1.0, 0.93, 0.8) * a * 0.9, 1.0);
}`;

export class PolvoAmbiente {
  private puntos: Points | null = null;
  private readonly material: ShaderMaterial;
  private readonly direccion = new Vector3();
  private tiempo = 0;
  private cantidad = 0;

  constructor(private readonly escena: Scene) {
    this.material = new ShaderMaterial({
      vertexShader: VERTICE,
      fragmentShader: FRAGMENTO,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uCamara: { value: new Vector3() },
        uCaja: { value: CAJA.clone() },
        uTiempo: { value: 0 },
        uEscalaPunto: { value: 3 },
        uLuzPos: { value: new Vector3() },
        uLuzDir: { value: new Vector3(0, 0, -1) },
        uLuzCos: { value: Math.cos(0.44) },
        uLuz: { value: 0 },
      },
    });
  }

  /** Cambio cuántas motas hay (0 las quita). Las posiciones iniciales son fijas por semilla: siempre el mismo aire. */
  fijarCantidad(cantidad: number): void {
    if (cantidad === this.cantidad) return;
    this.cantidad = cantidad;
    if (this.puntos) {
      this.escena.remove(this.puntos);
      this.puntos.geometry.dispose();
      this.puntos = null;
    }
    if (cantidad <= 0) return;
    const posiciones = new Float32Array(cantidad * 3);
    const semillas = new Float32Array(cantidad);
    let s = 1234567;
    const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < cantidad; i++) {
      posiciones[i * 3] = azar() * CAJA.x;
      posiciones[i * 3 + 1] = azar() * CAJA.y;
      posiciones[i * 3 + 2] = azar() * CAJA.z;
      semillas[i] = azar();
    }
    const geometria = new BufferGeometry();
    geometria.setAttribute('position', new BufferAttribute(posiciones, 3));
    geometria.setAttribute('aSemilla', new BufferAttribute(semillas, 1));
    this.puntos = new Points(geometria, this.material);
    // Las motas siempre están alrededor de la cámara: el recorte por frustum de la caja original no sirve.
    this.puntos.frustumCulled = false;
    this.puntos.renderOrder = 10;
    this.escena.add(this.puntos);
  }

  /** Cada fotograma: sigo a la cámara y a la linterna. altoPixeles ajusta el tamaño de la mota a la resolución. */
  actualizar(dt: number, camara: Camera, luz: SpotLight, factorLuz: number, altoPixeles: number): void {
    if (!this.puntos) return;
    this.tiempo += dt;
    const u = this.material.uniforms;
    u.uTiempo.value = this.tiempo;
    camara.getWorldPosition(u.uCamara.value as Vector3);
    (u.uLuzPos.value as Vector3).copy(luz.position);
    this.direccion.copy(luz.target.position).sub(luz.position).normalize();
    (u.uLuzDir.value as Vector3).copy(this.direccion);
    u.uLuzCos.value = Math.cos(luz.angle);
    u.uLuz.value = factorLuz;
    u.uEscalaPunto.value = Math.max(1.5, altoPixeles / 240);
  }
}
