// Aquí está el cielo de afuera (C4: la calle): una cúpula alrededor de la cámara con el degradé de una noche de
// ciudad con lluvia: casi negro arriba, gris azulado en el horizonte (el mismo color de la niebla de afuera, así lo
// lejano se funde con el cielo) y el resplandor naranja de las luces de la ciudad pegado al horizonte, con nubes
// bajas que se mueven despacio. Al fondo de la calle, los cerros que rodean la ciudad, con las luces de los barrios de arriba
// (M32: antes el horizonte era una raya recta y parecía el mar). Todo en el shader: una malla, un dibujo, sin texturas.
//
// El polvo del derrumbe también tapa el cielo (`cubrir`): si solo cambiaba la niebla, al fondo de la calle quedaba un rectángulo de
// cielo limpio recortado contra las casas ya cubiertas de polvo.
//
// La cúpula sigue a la cámara (no se puede llegar a ella) y queda siempre en el fondo. Se dibuja DESPUÉS de todo lo opaco (M32):
// así solo se calculan los píxeles donde de verdad se ve el cielo, que en esta calle son menos de la mitad. Adentro del edificio no se ve: los muros y el techo la tapan. Solo asoma por la puerta abierta.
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
    // En el plano más lejano: detrás de cualquier cosa, aunque esté más allá de la cúpula.
    gl_Position.z = gl_Position.w;
  }
`;

const FRAGMENTO = /* glsl */ `
  uniform vec3 cenit;
  uniform vec3 horizonte;
  uniform vec3 resplandor;
  uniform vec3 polvo;
  uniform float velo;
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
    // El resplandor naranja: nace en el horizonte y se apaga al subir.
    color += resplandor * smoothstep(-0.02, 0.12, alto) * exp(-max(alto, 0.0) * 4.2);
    // Nubes bajas: ruido proyectado sobre un techo plano, que se arrastra con el viento.
    vec2 uv = d.xz / max(alto, 0.06) * 0.55 + vec2(tiempo * 0.006, tiempo * 0.002);
    float nubes = ruido(uv * 1.2) * 0.6 + ruido(uv * 2.7) * 0.28 + ruido(uv * 6.3) * 0.12;
    float hay = smoothstep(0.42, 0.78, nubes) * smoothstep(0.03, 0.3, alto);
    // Las nubes reciben la luz de la ciudad desde abajo: más claras y más naranjas que el cielo.
    color = mix(color, color * 1.25 + resplandor * 0.35, hay);
    // Los cerros: dos filos, el de atrás más claro. El ruido va sobre el círculo del horizonte, así no tiene costura.
    if (alto < 0.24) {
      vec2 rumbo = normalize(d.xz);
      float atras = 0.075 + 0.085 * ruido(rumbo * 2.3 + 4.0) + 0.02 * ruido(rumbo * 9.0);
      float cerca = 0.03 + 0.07 * ruido(rumbo * 3.1 + 11.0) + 0.014 * ruido(rumbo * 14.0);
      float w = fwidth(alto) + 0.0015;
      float deAtras = 1.0 - smoothstep(atras - w, atras + w, alto);
      float deCerca = 1.0 - smoothstep(cerca - w, cerca + w, alto);
      color = mix(color, mix(horizonte * 1.05, resplandor, 0.16), deAtras * 0.86);
      color = mix(color, horizonte * 0.72, deCerca);
      // Las luces de los barrios de la ladera: puntos sueltos, más juntos abajo.
      vec2 celda = vec2(atan(d.z, d.x) * 150.0, alto * 170.0);
      vec2 cual = floor(celda);
      float suerte = azar(cual);
      vec2 aqui = fract(celda) - 0.5 - (vec2(azar(cual + 3.1), azar(cual + 7.7)) - 0.5) * 0.5;
      // Los bordes de smoothstep, de menor a mayor: al revés, GLSL no dice qué sale y cada celular puede pintar otra cosa (CX-49).
      float punto = (1.0 - smoothstep(0.05, 0.3, length(aqui))) * step(0.86 + alto * 0.9, suerte);
      color += mix(vec3(1.0, 0.5, 0.16), vec3(0.9, 0.85, 0.7), step(0.985, suerte)) * punto * deAtras * smoothstep(-0.005, 0.02, alto) * 0.5;
    }
    // Debajo del horizonte, el color de la niebla (lo tapa la calle, pero por si asoma).
    color = mix(horizonte, color, smoothstep(-0.03, 0.02, alto));
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    // El polvo: abajo lo tapa todo; arriba, casi. Va aquí, después del tono, como la niebla de Three.js: si no, en calidad baja (que
    // dibuja directo a la pantalla) las casas cubiertas de polvo quedaban más claras que el cielo.
    gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(polvo, 1.0)).rgb, velo * mix(1.0, 0.72, smoothstep(0.15, 0.8, alto)));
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
        polvo: { value: new Color() },
        velo: { value: 0 },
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
    // De último entre lo opaco: lo que ya está dibujado lo tapa.
    this.malla.renderOrder = 100;
    this.malla.frustumCulled = false;
  }

  /** El polvo entre el cielo y yo: su color y cuánto tapa, de 0 a 1. */
  cubrir(color: Color, cuanto: number): void {
    (this.material.uniforms.polvo.value as Color).copy(color);
    this.material.uniforms.velo.value = cuanto;
  }

  /** La cúpula va con la cámara (centrada en el ojo: el horizonte queda a la altura de la mirada). */
  actualizar(dt: number, x: number, y: number, z: number): void {
    this.malla.position.set(x, y, z);
    this.material.uniforms.tiempo.value += dt;
  }
}
