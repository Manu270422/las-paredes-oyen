// Aquí está el cielo de afuera (C4: la calle): una cúpula alrededor de la cámara con el degradé de una noche de
// ciudad con lluvia: casi negro arriba, gris azulado en el horizonte (el mismo color de la niebla de afuera, así lo
// lejano se funde con el cielo) y el resplandor naranja de las luces de la ciudad pegado al horizonte, con nubes
// bajas que se mueven despacio. Todo en el shader: una malla, un dibujo, sin texturas.
//
// La cúpula sigue a la cámara (no se puede llegar a ella) y se dibuja primero sin escribir profundidad: todo lo demás
// queda delante. Adentro del edificio no se ve: los muros y el techo la tapan. Solo asoma por la puerta abierta.
import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry } from 'three';

/** Radio de la cúpula: por debajo del plano lejano de la cámara (60 m). */
const RADIO = 50;

export interface ColoresCielo {
  /** Arriba del todo. */
  cenit: number;
  /** En el horizonte: debe ser el color de la niebla de afuera. */
  horizonte: number;
  /** El resplandor de la ciudad, que se suma justo encima del horizonte. */
  resplandor: number;
}

const VERTICE = /* glsl */ `
  varying vec3 vDireccion;
  void main() {
    vDireccion = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENTO = /* glsl */ `
  uniform vec3 cenit;
  uniform vec3 horizonte;
  uniform vec3 resplandor;
  uniform float tiempo;
  varying vec3 vDireccion;

  float azar(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(azar(i), azar(i + vec2(1.0, 0.0)), f.x), mix(azar(i + vec2(0.0, 1.0)), azar(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  void main() {
    vec3 d = normalize(vDireccion);
    float alto = d.y;
    vec3 color = mix(horizonte, cenit, smoothstep(0.0, 0.6, alto));
    // El resplandor naranja: nace justo encima del horizonte y se apaga al subir.
    color += resplandor * smoothstep(0.0, 0.05, alto) * exp(-max(alto, 0.0) * 5.0);
    // Nubes bajas: ruido proyectado sobre un techo plano, que se arrastra con el viento.
    vec2 uv = d.xz / max(alto, 0.06) * 0.55 + vec2(tiempo * 0.006, tiempo * 0.002);
    float nubes = ruido(uv * 1.2) * 0.6 + ruido(uv * 2.7) * 0.28 + ruido(uv * 6.3) * 0.12;
    float hay = smoothstep(0.42, 0.78, nubes) * smoothstep(0.03, 0.3, alto);
    // Las nubes reciben la luz de la ciudad desde abajo: más claras y más naranjas que el cielo.
    color = mix(color, color * 1.25 + resplandor * 0.35, hay);
    // Debajo del horizonte, el color de la niebla (lo tapa la calle, pero por si asoma).
    color = mix(horizonte, color, smoothstep(-0.04, 0.01, alto));
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export class CieloExterior {
  readonly malla: Mesh;
  private readonly material: ShaderMaterial;

  constructor(colores: ColoresCielo) {
    this.material = new ShaderMaterial({
      uniforms: {
        cenit: { value: new Color(colores.cenit) },
        horizonte: { value: new Color(colores.horizonte) },
        resplandor: { value: new Color(colores.resplandor) },
        tiempo: { value: 0 },
      },
      vertexShader: VERTICE,
      fragmentShader: FRAGMENTO,
      side: BackSide,
      depthWrite: false,
      fog: false,
    });
    this.malla = new Mesh(new SphereGeometry(RADIO, 32, 16), this.material);
    this.malla.name = 'cielo-exterior';
    // Primero que todo lo opaco: lo demás se dibuja encima.
    this.malla.renderOrder = -100;
    this.malla.frustumCulled = false;
  }

  /** La cúpula va con la cámara (centrada en el ojo: el horizonte queda a la altura de la mirada). */
  actualizar(dt: number, x: number, y: number, z: number): void {
    this.malla.position.set(x, y, z);
    this.material.uniforms.tiempo.value += dt;
  }
}
