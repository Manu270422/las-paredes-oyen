// Aquí está una nube de partículas que se mueve sola en la GPU (C4: el polvo del derrumbe y los vidrios que revientan).
// Una sola malla (un cuadro por partícula, instanciado): la CPU solo escribe cada partícula al nacer (de dónde sale,
// con qué velocidad, cuándo) y el shader calcula dónde va con la edad, sin tocarla más:
//   p(t) = origen + v·(1 − e^(−k·t))/k + ½·g·t²   (el arrastre frena; la gravedad tira, o el polvo sube)
// Cada cuadro mira a la cámara, crece con la edad, aparece y se apaga. Las partículas viven en un anillo: emitir
// más de las que caben recicla las más viejas.
// El color sale de la luz ambiente de la calle y de un punto de luz (el farol): no hay luces reales en esto, que
// sería carísimo con cientos de cuadros transparentes. La niebla se aplica a mano.
import {
  AdditiveBlending,
  BufferAttribute,
  Color,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  NormalBlending,
  ShaderMaterial,
  Vector3,
  type ColorRepresentation,
} from 'three';

export interface FormaNube {
  /** Cuántas caben (las que se ven a la vez como máximo). */
  capacidad: number;
  /** Segundos que vive cada una. */
  vida: number;
  /** Tamaño al nacer y al final (m), y cuánto tarda en crecer (s). */
  tamano: readonly [number, number];
  crecer: number;
  /** El arrastre (1/s): cuánto frena el aire. */
  arrastre: number;
  /** La aceleración vertical (m/s²): negativa cae (vidrio), positiva sube (polvo caliente). */
  gravedad: number;
  /** Segundos en aparecer; desde qué fracción de la vida empieza a apagarse. */
  aparecer: number;
  apagarDesde: number;
  /** Opacidad máxima. */
  opacidad: number;
  color: ColorRepresentation;
  /** 'suave': mota de polvo redonda y difusa. 'astilla': un pedazo alargado y brillante (suma luz). */
  estilo: 'suave' | 'astilla';
}

/** Lo que escribe quien emite, por partícula (en un objeto reusado: sin basura). */
export interface Nacimiento {
  origen: Vector3;
  velocidad: Vector3;
  /** Retraso desde ahora (s): para escalonar una ráfaga sin volver a emitir. */
  retraso: number;
  /** Multiplica el tamaño de esta partícula. */
  escala: number;
}

const VERTICES = /* glsl */ `
  attribute vec3 origen;
  attribute vec3 velocidad;
  attribute vec3 datos; // nacimiento, semilla, escala
  uniform float tiempo;
  uniform float vida;
  uniform vec2 tamano;
  uniform float crecer;
  uniform float arrastre;
  uniform float gravedad;
  uniform float aparecer;
  uniform float apagarDesde;
  uniform float opacidad;
  uniform vec3 colorBase;
  uniform vec3 luzAmbiente;
  uniform vec3 luzPunto;
  uniform vec3 posLuz;
  uniform float alcanceLuz;
  uniform float astilla;
  varying vec2 vUv;
  varying float vAlfa;
  varying vec3 vColor;
  varying float vSemilla;
  varying float vDistancia;
  void main() {
    float edad = tiempo - datos.x;
    if (edad < 0.0 || edad > vida) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // fuera del cuadro: no se dibuja
      return;
    }
    float frenado = arrastre > 0.0 ? (1.0 - exp(-arrastre * edad)) / arrastre : edad;
    vec3 p = origen + velocidad * frenado;
    p.y += 0.5 * gravedad * edad * edad;
    p.y = max(p.y, 0.02 + datos.y * 0.03);
    float s = mix(tamano.x, tamano.y, 1.0 - exp(-edad / max(crecer, 0.001))) * datos.z;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    // Cada una gira distinto (y despacio), para que no se vean todas iguales.
    float a = datos.y * 6.2831 + edad * (astilla > 0.5 ? 9.0 : 0.25) * (datos.y - 0.5);
    vec2 esquina = position.xy;
    if (astilla > 0.5) esquina *= vec2(0.35, 1.0);
    mv.xy += mat2(cos(a), sin(a), -sin(a), cos(a)) * esquina * s;
    gl_Position = projectionMatrix * mv;
    vUv = position.xy + 0.5;
    vSemilla = datos.y;
    vDistancia = -mv.z;
    vAlfa = opacidad * smoothstep(0.0, aparecer, edad) * (1.0 - smoothstep(apagarDesde * vida, vida, edad));
    float cerca = 1.0 - smoothstep(0.0, alcanceLuz, distance(p, posLuz));
    vColor = colorBase * (luzAmbiente + luzPunto * cerca * cerca);
  }
`;

const FRAGMENTOS = /* glsl */ `
  uniform vec3 colorNiebla;
  uniform float densidadNiebla;
  uniform float astilla;
  varying vec2 vUv;
  varying float vAlfa;
  varying vec3 vColor;
  varying float vSemilla;
  varying float vDistancia;
  float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(h(i), h(i + vec2(1, 0)), u.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), u.x), u.y);
  }
  void main() {
    vec2 c = vUv - 0.5;
    float forma;
    if (astilla > 0.5) {
      forma = 1.0 - smoothstep(0.25, 0.5, max(abs(c.x), abs(c.y)));
    } else {
      // Una mota esponjosa: el círculo difuso deshilachado con ruido (dos octavas).
      float n = ruido(vUv * 3.0 + vSemilla * 17.0) * 0.65 + ruido(vUv * 7.0 - vSemilla * 9.0) * 0.35;
      forma = (1.0 - smoothstep(0.1, 0.5, length(c))) * smoothstep(0.15, 0.75, n + 0.35 - length(c));
    }
    float alfa = vAlfa * forma;
    if (alfa < 0.004) discard;
    float niebla = 1.0 - exp(-densidadNiebla * densidadNiebla * vDistancia * vDistancia);
    vec3 color = mix(vColor, colorNiebla, niebla);
    gl_FragColor = vec4(color, alfa);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export class NubeParticulas {
  readonly malla: Mesh;
  private readonly material: ShaderMaterial;
  private readonly origen: InstancedBufferAttribute;
  private readonly velocidad: InstancedBufferAttribute;
  private readonly datos: InstancedBufferAttribute;
  private siguiente = 0;
  private reloj = 0;
  private readonly nacimiento: Nacimiento = { origen: new Vector3(), velocidad: new Vector3(), retraso: 0, escala: 1 };

  constructor(private readonly forma: FormaNube, nombre: string) {
    const n = forma.capacidad;
    const geometria = new InstancedBufferGeometry();
    geometria.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
    geometria.setIndex([0, 1, 2, 0, 2, 3]);
    this.origen = new InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage);
    this.velocidad = new InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage);
    // Nacimiento muy en el pasado: ninguna está viva al empezar.
    const datos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) datos[i * 3] = -1e6;
    this.datos = new InstancedBufferAttribute(datos, 3).setUsage(DynamicDrawUsage);
    geometria.setAttribute('origen', this.origen);
    geometria.setAttribute('velocidad', this.velocidad);
    geometria.setAttribute('datos', this.datos);
    geometria.instanceCount = n;
    const astilla = forma.estilo === 'astilla';
    this.material = new ShaderMaterial({
      name: nombre,
      vertexShader: VERTICES,
      fragmentShader: FRAGMENTOS,
      uniforms: {
        tiempo: { value: 0 },
        vida: { value: forma.vida },
        tamano: { value: [forma.tamano[0], forma.tamano[1]] },
        crecer: { value: forma.crecer },
        arrastre: { value: forma.arrastre },
        gravedad: { value: forma.gravedad },
        aparecer: { value: forma.aparecer },
        apagarDesde: { value: forma.apagarDesde },
        opacidad: { value: forma.opacidad },
        colorBase: { value: new Color(forma.color) },
        luzAmbiente: { value: new Color(0.35, 0.36, 0.4) },
        luzPunto: { value: new Color(0, 0, 0) },
        posLuz: { value: new Vector3() },
        alcanceLuz: { value: 1 },
        astilla: { value: astilla ? 1 : 0 },
        colorNiebla: { value: new Color(0, 0, 0) },
        densidadNiebla: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: astilla ? AdditiveBlending : NormalBlending,
    });
    this.malla = new Mesh(geometria, this.material);
    this.malla.name = nombre;
    // Las posiciones las calcula el shader: la caja de la geometría no sirve para recortar.
    this.malla.frustumCulled = false;
    this.malla.renderOrder = 5;
  }

  /** La luz con que se ven: la ambiente y un punto (el farol), con su alcance (m). */
  iluminar(ambiente: Color, punto: Color, posicion: Vector3, alcance: number): void {
    const u = this.material.uniforms;
    (u.luzAmbiente.value as Color).copy(ambiente);
    (u.luzPunto.value as Color).copy(punto);
    (u.posLuz.value as Vector3).copy(posicion);
    u.alcanceLuz.value = alcance;
  }

  /** La niebla de la escena (exponencial al cuadrado, como FogExp2). */
  niebla(color: Color, densidad: number): void {
    (this.material.uniforms.colorNiebla.value as Color).copy(color);
    this.material.uniforms.densidadNiebla.value = densidad;
  }

  /** `cuantas` partículas nuevas; `llenar` escribe cada una (i de 0 a cuantas−1) en el objeto que recibe. */
  emitir(cuantas: number, llenar: (i: number, n: Nacimiento) => void): void {
    const n = this.forma.capacidad;
    const o = this.origen.array as Float32Array;
    const v = this.velocidad.array as Float32Array;
    const d = this.datos.array as Float32Array;
    const b = this.nacimiento;
    for (let i = 0; i < cuantas; i++) {
      b.origen.set(0, 0, 0);
      b.velocidad.set(0, 0, 0);
      b.retraso = 0;
      b.escala = 1;
      llenar(i, b);
      const k = this.siguiente;
      this.siguiente = (k + 1) % n;
      o[k * 3] = b.origen.x;
      o[k * 3 + 1] = b.origen.y;
      o[k * 3 + 2] = b.origen.z;
      v[k * 3] = b.velocidad.x;
      v[k * 3 + 1] = b.velocidad.y;
      v[k * 3 + 2] = b.velocidad.z;
      d[k * 3] = this.reloj + b.retraso;
      d[k * 3 + 1] = Math.random();
      d[k * 3 + 2] = b.escala;
    }
    this.origen.needsUpdate = true;
    this.velocidad.needsUpdate = true;
    this.datos.needsUpdate = true;
  }

  actualizar(dt: number): void {
    this.reloj += dt;
    this.material.uniforms.tiempo.value = this.reloj;
  }

  /** Todas muertas (al cargar partida o reiniciar). */
  vaciar(): void {
    const d = this.datos.array as Float32Array;
    for (let i = 0; i < this.forma.capacidad; i++) d[i * 3] = -1e6;
    this.datos.needsUpdate = true;
    this.siguiente = 0;
  }

  destruir(): void {
    this.malla.geometry.dispose();
    this.material.dispose();
  }
}
