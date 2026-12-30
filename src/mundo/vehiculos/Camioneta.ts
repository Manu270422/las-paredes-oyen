// Aquí está la CAMIONETA parqueada en la calle (C4): el modelo 3D que hizo el creador (public/modelos/camioneta.glb).
// Llega como una sola malla, sin colores, sin UV y sin normales, con su tamaño normalizado (unos 2 de largo). Aquí:
// 1) la pongo a su tamaño real (4.74 × 1.84 m; el largo y la distancia entre ejes, 2.75 m, salen igual que una de
//    verdad), con el origen en el piso, al centro, y el frente hacia +Z;
// 2) encuentro sus ruedas (donde la malla toca el piso);
// 3) le alivio las ondas de la superficie (suavizado de Taubin, que no encoge la malla), menos en las ruedas;
// 4) la pinto EN LA GPU por zonas: cada píxel sabe dónde está (en metros, en el espacio de la camioneta) y de ahí
//    sale si es pintura, vidrio, llanta, rin, faro, stop, parrilla, plástico o la placa amarilla. Así los bordes
//    salen nítidos aunque la malla tenga pocos triángulos, y cada camioneta es UNA llamada de dibujo.
// Sin marcas: ni logo ni nombre de fábrica (la parrilla va lisa, la placa sin letras de verdad).
// Si el archivo no carga, la calle se queda con el carro hecho de cajas de siempre (ModeloExterior.construirCarro).
import { BufferAttribute, type BufferGeometry, Color, Mesh, MeshPhysicalMaterial } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GLSL_CIELO_MOJADO, type AireMojado } from '../../render/SueloMojado';

/** Dónde está el modelo (en public/, relativo: sirve en la web y empaquetado en el celular). */
export const RUTA_CAMIONETA = 'modelos/camioneta.glb';

/** Sus medidas reales (m), las de una camioneta de 7 puestos. El ancho no cuenta los espejos. */
export const MEDIDAS_CAMIONETA = { largo: 4.74, ancho: 1.88, alto: 1.84 } as const;

/** Lo que se encuentra en la malla ya a su tamaño (m, espacio de la camioneta: frente en +Z, piso en y = 0). */
export interface FormaCamioneta {
  /** z del centro de las ruedas de adelante y de atrás. */
  ruedaDelante: number;
  ruedaAtras: number;
  /** Radio de la llanta y x de su cara de afuera. */
  radioRueda: number;
  xRueda: number;
  /** z de la punta de adelante y de atrás. */
  frente: number;
  cola: number;
}

/** El diámetro de la llanta de una camioneta así es el 41 % de su alto. */
const LLANTA_SOBRE_ALTO = 0.41;
/** Suavizado de Taubin: pasadas, y cuánto empuja (λ) y devuelve (μ) cada una. */
const TAUBIN = { pasadas: 6, lambda: 0.5, mu: -0.53 } as const;

/**
 * Pongo la malla a su tamaño, encuentro las ruedas, la suavizo y le calculo normales. Cambia la geometría que recibe
 * (y la devuelve con su forma). Espera la malla del creador: largo en Z, alto en Y, frente hacia +Z.
 */
export function prepararCamioneta(geo: BufferGeometry): FormaCamioneta {
  const pos = geo.getAttribute('position') as BufferAttribute;
  const n = pos.count;
  let [x0, y0, z0, x1, y1, z1] = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    z0 = Math.min(z0, z); z1 = Math.max(z1, z);
  }
  // El ancho, sin los espejos: casi todo el cuerpo queda dentro del percentil 97 de |x|.
  const anchos = Float32Array.from({ length: n }, (_, i) => Math.abs(pos.getX(i))).sort();
  const medioAncho = anchos[Math.floor(n * 0.97)] || (x1 - x0) / 2;
  const sx = MEDIDAS_CAMIONETA.ancho / 2 / medioAncho;
  const sy = MEDIDAS_CAMIONETA.alto / (y1 - y0);
  const sz = MEDIDAS_CAMIONETA.largo / (z1 - z0);
  const zc = (z0 + z1) / 2;
  for (let i = 0; i < n; i++) pos.setXYZ(i, pos.getX(i) * sx, (pos.getY(i) - y0) * sy, (pos.getZ(i) - zc) * sz);
  pos.needsUpdate = true;

  // Las ruedas: lo que toca el piso, adelante y atrás.
  const contacto = { delante: [] as number[], atras: [] as number[], x: [] as number[] };
  for (let i = 0; i < n; i++) {
    if (pos.getY(i) > 0.05) continue;
    (pos.getZ(i) > 0 ? contacto.delante : contacto.atras).push(pos.getZ(i));
    contacto.x.push(Math.abs(pos.getX(i)));
  }
  const promedio = (v: number[], otro: number) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : otro);
  const L = MEDIDAS_CAMIONETA.largo;
  const forma: FormaCamioneta = {
    ruedaDelante: promedio(contacto.delante, L * 0.3),
    ruedaAtras: promedio(contacto.atras, -L * 0.28),
    radioRueda: (MEDIDAS_CAMIONETA.alto * LLANTA_SOBRE_ALTO) / 2,
    xRueda: contacto.x.length ? Math.max(...contacto.x) : MEDIDAS_CAMIONETA.ancho / 2,
    frente: z1 * sz - zc * sz,
    cola: z0 * sz - zc * sz,
  };

  suavizar(geo, (i) => {
    const dz = Math.min(Math.abs(pos.getZ(i) - forma.ruedaDelante), Math.abs(pos.getZ(i) - forma.ruedaAtras));
    return Math.hypot(dz, pos.getY(i) - forma.radioRueda) > forma.radioRueda * 1.08;
  });
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return forma;
}

/** Taubin: cada vértice hacia el promedio de sus vecinos (λ) y luego al revés (μ): alisa sin encoger. */
function suavizar(geo: BufferGeometry, mueve: (i: number) => boolean): void {
  const pos = geo.getAttribute('position') as BufferAttribute;
  const indice = geo.getIndex();
  if (!indice) return;
  const n = pos.count;
  const vecinos: Array<Set<number>> = Array.from({ length: n }, () => new Set());
  for (let t = 0; t < indice.count; t += 3) {
    const [a, b, c] = [indice.getX(t), indice.getX(t + 1), indice.getX(t + 2)];
    vecinos[a].add(b).add(c);
    vecinos[b].add(a).add(c);
    vecinos[c].add(a).add(b);
  }
  const libres = Array.from({ length: n }, (_, i) => mueve(i));
  const v = new Float32Array(pos.array as ArrayLike<number>);
  const tmp = new Float32Array(v.length);
  const paso = (f: number) => {
    tmp.set(v);
    for (let i = 0; i < n; i++) {
      if (!libres[i] || vecinos[i].size === 0) continue;
      let [mx, my, mz] = [0, 0, 0];
      for (const j of vecinos[i]) {
        mx += tmp[3 * j]; my += tmp[3 * j + 1]; mz += tmp[3 * j + 2];
      }
      const k = vecinos[i].size;
      v[3 * i] += f * (mx / k - tmp[3 * i]);
      v[3 * i + 1] += f * (my / k - tmp[3 * i + 1]);
      v[3 * i + 2] += f * (mz / k - tmp[3 * i + 2]);
    }
  };
  for (let p = 0; p < TAUBIN.pasadas; p++) {
    paso(TAUBIN.lambda);
    paso(TAUBIN.mu);
  }
  // El piso se queda donde estaba: nada por debajo de y = 0.
  for (let i = 0; i < n; i++) pos.setXYZ(i, v[3 * i], Math.max(0, v[3 * i + 1]), v[3 * i + 2]);
  pos.needsUpdate = true;
}

/** Un número para el shader (siempre con punto decimal). */
const f = (x: number) => x.toFixed(4);

/**
 * La pintura por zonas. `color` es el de la carrocería (cada camioneta trae el suyo); lo demás (vidrios, llantas,
 * rines, faros, stops, parrilla, plásticos, la placa) sale de dónde cae cada píxel.
 */
export function pinturaCamioneta(forma: FormaCamioneta, color: number, mojada: AireMojado | null = null, barniz = mojada !== null): MeshPhysicalMaterial {
  const blanca = new Color(color).getHSL({ h: 0, s: 0, l: 0 }).l > 0.6;
  const material = new MeshPhysicalMaterial({
    color,
    // Las claras (perladas) casi sin metal; las oscuras, metalizadas.
    metalness: blanca ? 0.15 : 0.55,
    roughness: blanca ? 0.32 : 0.36,
    // El barniz (la segunda capa de brillo de la pintura) cuesta en la GPU: en calidad baja, sin él.
    clearcoat: barniz ? 1 : 0,
    clearcoatRoughness: 0.08,
  });
  const fr = forma;
  const medidas = { RZF: fr.ruedaDelante, RZT: fr.ruedaAtras, RR: fr.radioRueda, RX: fr.xRueda, FRENTE: fr.frente, COLA: fr.cola };
  const constantes = Object.entries(medidas)
    .map(([nombre, valor]) => '#define ' + nombre + ' ' + f(valor))
    .join('\n');
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPosC;\nvarying vec3 vNorC;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPosC = position;\nvNorC = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${constantes}\n${ZONAS_GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nzonasCamioneta(diffuseColor.rgb);${mojada ? BARRO : ''}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (zRugosa >= 0.0) roughnessFactor = zRugosa;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif (zMetal >= 0.0) metalnessFactor = zMetal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += zEmision;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= zBarniz;\n#endif');
    if (mojada) mojarCarroceria(s, mojada);
  };
  material.customProgramCacheKey = () => `camioneta:${mojada ? 'mojada' : 'seca'}:${constantes}`;
  return material;
}

/** La noche y el barro: mojada, la pintura se ve más oscura, y abajo la calle la salpicó. */
const BARRO = '\ndiffuseColor.rgb *= mix(0.42, 0.74, smoothstep(0.2, 1.15, vPosC.y + 0.12 * sin(vPosC.z * 3.1)));';

/**
 * El cielo resbalando por la carrocería y los vidrios (M32). Sin nada que reflejar, una pintura brillante de noche se ve de plástico:
 * aquí el rebote de la vista cae en el mismo cielo de afuera, o en lo oscuro de las casas, y encima tiemblan las gotas.
 */
function mojarCarroceria(s: { uniforms: Record<string, unknown>; vertexShader: string; fragmentShader: string }, aire: AireMojado): void {
  Object.assign(s.uniforms, aire);
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vMundoC;\nvarying vec3 vNorMundoC;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvMundoC = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvNorMundoC = mat3(modelMatrix) * objectNormal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMundoC;\nvarying vec3 vNorMundoC;\n${GLSL_CIELO_MOJADO}`).replace(
    '#include <lights_fragment_end>',
    `#include <lights_fragment_end>
{
  vec3 n = normalize(vNorMundoC);
  // Las gotas quietas sobre la lámina: puntos que tuercen el reflejo.
  vec2 g = vPosC.xz * 46.0 + vPosC.y * 31.0;
  vec2 o = fract(g) - 0.5;
  float suerte = fract(sin(dot(floor(g), vec2(127.1, 311.7))) * 43758.5453);
  float gota = step(0.62, suerte) * (1.0 - smoothstep(0.0, 0.3, length(o))) * smoothstep(0.1, 0.7, n.y + 0.25);
  n = normalize(n + vec3(o.x, 0.0, o.y) * gota * 1.6);
  vec3 v = normalize(cameraPosition - vMundoC);
  vec3 r = reflect(-v, n);
  // Las casas tapan el cielo hasta unos treinta grados.
  float abierto = smoothstep(0.3, 0.46, r.y + 0.05 * sin(r.x * 9.0));
  float f = 1.0 - clamp(dot(v, n), 0.0, 1.0);
  float brillo = (0.07 + 0.9 * f * f * f) * (1.0 - smoothstep(0.12, 0.6, material.roughness));
  reflectedLight.indirectSpecular += cieloMojado(normalize(r)) * mix(0.12, 1.0, abierto) * brillo * 2.2;
}`,
  );
}

/** La camioneta lista para poner en la calle (comparte la geometría; el material es suyo, por el color). Con `mojada`, barniz y reflejos. */
export function mallaCamioneta(geo: BufferGeometry, forma: FormaCamioneta, color: number, mojada: AireMojado | null = null): Mesh {
  const malla = new Mesh(geo, pinturaCamioneta(forma, color, mojada));
  malla.name = 'exterior-camioneta';
  return malla;
}

let cargando: Promise<{ geometria: BufferGeometry; forma: FormaCamioneta } | null> | null = null;

/** Cargo el modelo una vez (lo comparten todas las camionetas). Null si no se pudo (queda el carro de cajas). */
export function cargarCamioneta(): Promise<{ geometria: BufferGeometry; forma: FormaCamioneta } | null> {
  cargando ??= new GLTFLoader()
    .loadAsync(RUTA_CAMIONETA)
    .then((gltf) => {
      let geometria: BufferGeometry | null = null;
      gltf.scene.traverse((o) => {
        if (!geometria && (o as Mesh).isMesh) geometria = (o as Mesh).geometry;
      });
      if (!geometria) return null;
      const forma = prepararCamioneta(geometria);
      return { geometria, forma };
    })
    .catch(() => null);
  return cargando;
}

/**
 * Las zonas, en GLSL. Todo en metros, en el espacio de la camioneta: x a lo ancho, y desde el piso, z hacia el frente.
 * Deja en diffuseColor el color de la zona, y en zMetal / zRugosa (-1: la de la pintura), zBarniz y zEmision lo demás.
 */
const ZONAS_GLSL = /* glsl */ `
varying vec3 vPosC;
varying vec3 vNorC;
float zMetal = -1.0;
float zRugosa = -1.0;
float zBarniz = 1.0;
vec3 zEmision = vec3(0.0);

const float CINTURA = 1.25;
const float TECHO = 1.79;

// 0..1: qué tan dentro de una franja [a, b] estoy, con el borde suave del tamaño de un píxel.
float franja(float v, float a, float b) {
  float w = fwidth(v) + 1e-4;
  return smoothstep(a - w, a + w, v) * (1.0 - smoothstep(b - w, b + w, v));
}
// Una línea fina (una junta de puerta) en v = c.
float linea(float v, float c, float ancho) {
  float w = fwidth(v) + 1e-4;
  return 1.0 - smoothstep(ancho, ancho + w, abs(v - c));
}
// El panal de una parrilla: 1 en el plástico entre celdas, 0 en el hueco.
float panal(vec2 p, float tam) {
  vec2 q = p / tam;
  q.x += 0.5 * mod(floor(q.y), 2.0);
  vec2 c = abs(fract(q) - 0.5);
  return smoothstep(0.30, 0.38, max(c.x * 1.15, c.y));
}
vec3 zColor = vec3(0.0);
bool zPintura = true;

void zona(vec3 color, float metal, float rugosa, float barniz) {
  zColor = color; zMetal = metal; zRugosa = rugosa; zBarniz = barniz; zPintura = false;
}

void zonasCamioneta(inout vec3 pintura) {
  vec3 p = vPosC;
  vec3 n = normalize(vNorC);
  float ax = abs(p.x);
  // El barro y el agua de la calle: abajo, más oscuro.
  float sucio = mix(0.55, 1.0, smoothstep(0.15, 0.95, p.y));
  vec3 plastico = vec3(0.045, 0.047, 0.05) * sucio;
  vec3 cromo = vec3(0.62, 0.63, 0.65);
  vec3 vidrio = vec3(0.018, 0.022, 0.026) + vec3(0.03, 0.035, 0.04) * smoothstep(0.0, 0.8, n.y);

  // Las ruedas.
  float dzD = p.z - RZF;
  float dzA = p.z - RZT;
  float dz = abs(dzD) < abs(dzA) ? dzD : dzA;
  vec2 q = vec2(dz, p.y - RR);
  float dw = length(q);
  if (dw < RR * 1.03 && ax > RX - 0.42) {
    zona(vec3(0.03), 0.0, 0.88, 0.0);
    if (dw < RR * 0.66 && ax > RX - 0.14) {
      float a = atan(q.y, q.x);
      // Rin de 6 rayos dobles, dos tonos (cara pulida y fondo oscuro), con su ceja y el centro.
      float rayo = smoothstep(0.55, 0.75, abs(cos(a * 3.0))) * smoothstep(0.2, 0.5, abs(sin(a * 6.0 + 0.3)) + 0.25);
      vec3 rin = mix(vec3(0.05), vec3(0.58, 0.59, 0.61), rayo);
      if (dw > RR * 0.6) rin = vec3(0.5);
      if (dw < RR * 0.17) rin = vec3(0.55);
      if (dw < RR * 0.08) rin = vec3(0.08);
      zona(rin * mix(0.75, 1.0, sucio), 0.85, 0.32, 0.4);
    }
    pintura = zColor;
    return;
  }

  // El frente.
  if (n.z > 0.3 && p.z > FRENTE - 0.45 && p.y < 1.12) {
    if (franja(p.y, 0.92, 1.03) * franja(ax, 0.38, 0.84) > 0.5) {
      zona(vec3(0.7, 0.73, 0.76), 0.9, 0.12, 1.0); // faro (apagado: vidrio y cromo)
      if (franja(p.y, 0.925, 0.94) > 0.5) zEmision = vec3(0.02, 0.022, 0.025);
    } else if (franja(p.y, 0.8, 1.0) * step(ax, 0.36) > 0.5) {
      zona(mix(vec3(0.008), vec3(0.035), panal(p.xy, 0.028)), 0.4, 0.25, 1.0); // parrilla de arriba
      if (franja(ax, 0.335, 0.36) + franja(p.y, 0.8, 0.815) > 0.5) zona(cromo, 0.95, 0.2, 1.0);
    } else if (franja(p.y, 0.47, 0.72) * step(ax, 0.48) > 0.5) {
      zona(mix(vec3(0.006), vec3(0.03), panal(p.xy, 0.034)), 0.2, 0.4, 0.5); // la de abajo
    } else if (franja(p.y, 0.5, 0.68) * franja(ax, 0.56, 0.82) > 0.5) {
      zona(vec3(0.012), 0.3, 0.2, 1.0); // las tomas de los lados (con su exploradora)
      if (franja(p.y, 0.56, 0.6) * franja(ax, 0.62, 0.74) > 0.5) zona(vec3(0.6, 0.62, 0.64), 0.9, 0.1, 1.0);
    } else if (franja(p.y, 0.3, 0.44) * step(ax, 0.58) > 0.5) {
      zona(vec3(0.45, 0.46, 0.47) * sucio, 0.8, 0.35, 0.3); // protector
    } else if (p.y < 0.46) {
      zona(plastico, 0.0, 0.7, 0.0);
    }
  }
  // Atrás.
  else if (n.z < -0.3 && p.z < COLA + 0.32) {
    if (p.y > 1.36 && p.y < TECHO) {
      zona(vidrio, 0.0, 0.05, 1.0);
    } else if (franja(p.y, 1.08, 1.28) * step(0.56, ax) > 0.5) {
      zona(vec3(0.4, 0.015, 0.015), 0.1, 0.15, 1.0); // stops
      zEmision = vec3(0.035, 0.0, 0.0);
    } else if (franja(p.y, 1.16, 1.22) * step(ax, 0.5) > 0.5) {
      zona(cromo, 0.95, 0.2, 1.0);
    } else if (franja(p.y, 0.86, 1.02) * step(ax, 0.17) > 0.5) {
      // La placa amarilla (como las de aquí), con su borde y seis caracteres que no dicen nada.
      vec2 u = vec2((p.x + 0.17) / 0.34, (p.y - 0.86) / 0.16);
      vec3 placa = vec3(0.8, 0.6, 0.05) * sucio;
      float borde = 1.0 - franja(u.x, 0.04, 0.96) * franja(u.y, 0.08, 0.92);
      float celda = floor((u.x - 0.08) / 0.84 * 7.0);
      vec2 dentro = vec2(fract((u.x - 0.08) / 0.84 * 7.0), (u.y - 0.28) / 0.5);
      float letra = (celda == 3.0 || u.x < 0.08 || u.x > 0.92) ? 0.0 :
        franja(dentro.y, 0.0, 1.0) * (1.0 - franja(dentro.x, 0.3, 0.7) * franja(dentro.y, 0.18, 0.82 - 0.3 * mod(celda, 2.0)));
      letra *= franja(dentro.x, 0.12, 0.88);
      zona(mix(placa, vec3(0.02), max(borde, letra)), 0.0, 0.5, 0.3);
    } else if (franja(p.y, 0.56, 0.62) * franja(ax, 0.62, 0.82) > 0.5) {
      zona(vec3(0.25, 0.01, 0.01), 0.0, 0.3, 0.5); // catadióptricos
    } else if (p.y < 0.55) {
      zona(plastico, 0.0, 0.7, 0.0);
    }
  }
  // Los espejos (por fuera del ancho del cuerpo): pintados arriba, negros abajo.
  else if (ax > 0.93 && p.y > 1.05) {
    if (n.y < -0.2 || n.x * sign(p.x) < -0.3) zona(plastico, 0.0, 0.6, 0.2);
  }
  // El parabrisas: muy acostado en este modelo (su normal apunta casi arriba), entre el techo y el capó.
  else if (p.z > 0.34 && p.z < 1.19 && p.y < TECHO && n.y < 0.97 && ax < 0.93 &&
      p.y > mix(1.349, 1.775, clamp((1.184 - p.z) / 0.847, 0.0, 1.0)) - 0.03) {
    zona(vidrio, 0.0, 0.05, 1.0);
  }
  // Los vidrios (y los parales, negros como los de la foto): de la cintura al techo, detrás del parabrisas.
  else if (p.y > CINTURA && p.y < TECHO && n.y < 0.62 && p.z < 1.19 &&
      (p.z < 0.34 || p.y > mix(1.349, 1.775, clamp((1.184 - p.z) / 0.847, 0.0, 1.0)) - 0.02)) {
    zona(vidrio, 0.0, 0.05, 1.0);
  }
  // Las barras del techo.
  else if (p.y > TECHO + 0.01 && ax > 0.4 && ax < 0.82 && n.y > 0.3) {
    zona(vec3(0.07), 0.6, 0.4, 0.5);
  }
  // Las molduras negras de los arcos de las ruedas.
  else if (dw < RR * 1.24 && p.y > RR * 0.55 && ax > RX - 0.3) {
    zona(plastico, 0.0, 0.65, 0.1);
  }
  // Lo de abajo: estribos y faldones.
  else if (p.y < 0.42) {
    zona(plastico, 0.0, 0.7, 0.0);
    if (abs(n.x) > 0.5 && franja(p.y, 0.33, 0.37) > 0.5 && p.z < RZF - RR && p.z > RZT + RR) zona(cromo * 0.6, 0.9, 0.3, 0.5);
  }

  if (zPintura) {
    vec3 c = pintura * sucio;
    // Las juntas de las puertas y sus manijas, a los lados.
    if (abs(n.x) > 0.5 && p.y > 0.42 && p.y < CINTURA) {
      float s1 = RZF - RR * 1.28;
      float s2 = (RZF + RZT) * 0.5 + 0.08;
      float s3 = RZT + RR * 1.22;
      float j = max(linea(p.z, s1, 0.004), linea(p.z, s2, 0.004));
      if (p.y > RR * 2.05) j = max(j, linea(p.z, s3, 0.004));
      j = max(j, linea(p.y, 0.43, 0.004) * step(s3, p.z) * step(p.z, s1));
      c *= 1.0 - 0.85 * j;
      if (franja(p.y, 1.07, 1.12) * (franja(p.z, s2 + 0.1, s2 + 0.28) + franja(p.z, s3 + 0.1, s3 + 0.28)) > 0.5) {
        zona(cromo, 0.95, 0.22, 1.0);
        pintura = zColor;
        return;
      }
    }
    // El capó y el techo, mojados: brillan más.
    if (n.y > 0.5) zRugosa = 0.18;
    pintura = c;
    return;
  }
  pintura = zColor;
}
`;
