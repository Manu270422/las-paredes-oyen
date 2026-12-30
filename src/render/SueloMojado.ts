// Aquí está lo que hace que la calle se vea MOJADA (M32). El juego no tiene reflejos de verdad (cuestan dibujar todo dos veces), pero
// en una calle de noche solo hay cuatro cosas que reflejar: el cielo naranja, los faroles, y lo oscuro del edificio y del muro. Todas
// se saben de antemano, así que cada píxel del suelo mira hacia dónde rebota la vista y calcula qué habría ahí:
// - el cielo, con los mismos colores de CieloExterior (y su polvo);
// - si el rebote pega contra el edificio o contra el muro de enfrente, oscuro: por eso los charcos dibujan el borde de los techos;
// - los faroles, como una franja larga hacia mí (lo que hace el agua sobre una superficie rugosa).
// Se suma según el ángulo (Fresnel) y lo liso: un charco es casi espejo; el asfalto, apenas; el andén, menos.
// También van aquí lo que no necesita geometría: los charcos (en el mundo, no en la textura: no se repiten), las líneas pintadas y
// gastadas, y la sombra debajo de los carros. En Baja, sin faroles ni ondas.
import { Color, Vector4, type MeshStandardMaterial } from 'three';

/** Cuántos faroles refleja el suelo, según el detalle (baja, media, alta). */
const FAROLES = [0, 4, 7] as const;
const CARROS = 4;

/** Lo que comparten todos los materiales mojados: cambia una vez por fotograma. */
export interface AireMojado {
  readonly uCenit: { value: Color };
  readonly uHorizonte: { value: Color };
  readonly uResplandor: { value: Color };
  /** El color del polvo del derrumbe y cuánto tapa (0..1). */
  readonly uPolvo: { value: Color };
  readonly uVelo: { value: number };
  readonly uTiempo: { value: number };
  /** Los faroles: dónde están (m) y cuánto alumbran. */
  readonly uFaroles: { value: Vector4[] };
  readonly uSodio: { value: Color };
  /** El edificio: z de su fachada, x de un lado y del otro, y su alto (baja con el derrumbe). */
  readonly uEdificio: { value: Vector4 };
  /** El muro de enfrente: su z, su alto; y el alto de los vecinos y de las siluetas de atrás. */
  readonly uMuro: { value: Vector4 };
  /** Lo que ocupan los carros (centro x, z; medio largo, medio ancho). Sin carro: medidas negativas. */
  readonly uCarros: { value: Vector4[] };
}

export function crearAireMojado(colores: { cenit: number; horizonte: number; resplandor: number; sodio: number }): AireMojado {
  return {
    uCenit: { value: new Color(colores.cenit) },
    uHorizonte: { value: new Color(colores.horizonte) },
    uResplandor: { value: new Color(colores.resplandor) },
    uPolvo: { value: new Color() },
    uVelo: { value: 0 },
    uTiempo: { value: 0 },
    uFaroles: { value: Array.from({ length: FAROLES[2] }, () => new Vector4(0, 6, -999, 0)) },
    uSodio: { value: new Color(colores.sodio) },
    uEdificio: { value: new Vector4(0, 0, 0, 0) },
    uMuro: { value: new Vector4(99, 0, 0, 0) },
    uCarros: { value: Array.from({ length: CARROS }, () => new Vector4(0, -999, -1, -1)) },
  };
}

/** El cielo como lo dibuja CieloExterior, sin nubes: lo que de verdad se distingue en un charco. */
const CIELO = /* glsl */ `
uniform vec3 uCenit;
uniform vec3 uHorizonte;
uniform vec3 uResplandor;
uniform vec3 uPolvo;
uniform float uVelo;
vec3 cieloMojado(vec3 d) {
  float alto = max(d.y, 0.0);
  vec3 c = mix(uHorizonte, uCenit, smoothstep(0.0, 0.6, alto));
  c += uResplandor * smoothstep(-0.02, 0.12, d.y) * exp(-alto * 4.2);
  return mix(c, uPolvo, uVelo);
}
`;

const RUIDO = /* glsl */ `
float azarSuelo(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruidoSuelo(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(azarSuelo(i), azarSuelo(i + vec2(1.0, 0.0)), f.x), mix(azarSuelo(i + vec2(0.0, 1.0)), azarSuelo(i + vec2(1.0, 1.0)), f.x), f.y);
}
`;

const REFLEJO = /* glsl */ `
uniform vec4 uEdificio;
uniform vec4 uMuro;
uniform vec4 uCarros[${CARROS}];
uniform vec4 uFaroles[7];
uniform vec3 uSodio;
uniform float uTiempo;

// Lo que se ve en el suelo en p, mirando desde la cámara; rug: 0 espejo, 1 mate.
vec3 reflejoSuelo(vec3 p, vec3 n, float rug) {
  vec3 v = normalize(cameraPosition - p);
  vec3 r = reflect(-v, n);
  r.y = max(r.y, 0.001);
  vec3 c = cieloMojado(normalize(r + vec3(0.0, rug * 0.25, 0.0)));
  // ¿Contra qué pega el rebote? El borde de lo oscuro, más borroso cuanto más áspero.
  float borde = 0.25 + rug * 5.0;
  float tapa;
  if (r.z < 0.0) {
    float t = (p.z - uEdificio.x) / max(-r.z, 1e-3);
    vec3 q = p + r * t;
    float alto = (q.x > uEdificio.y && q.x < uEdificio.z) ? uEdificio.w : uMuro.z;
    tapa = 1.0 - smoothstep(alto - borde, alto + borde, q.y);
  } else {
    float t = (uMuro.x - p.z) / max(r.z, 1e-3);
    tapa = 1.0 - smoothstep(uMuro.y - borde * 0.5, uMuro.y + borde * 0.5, p.y + r.y * t);
    t = (uMuro.x + 9.0 - p.z) / max(r.z, 1e-3);
    tapa = max(tapa, 0.8 * (1.0 - smoothstep(uMuro.w - borde, uMuro.w + borde, p.y + r.y * t)));
  }
  c *= 1.0 - 0.9 * tapa;
#if FAROLES_SUELO > 0
  float rh = length(r.xz) + 1e-4;
  vec2 ancho = vec2(0.016 + 0.13 * rug, 0.12 + 0.75 * rug);
  for (int i = 0; i < FAROLES_SUELO; i++) {
    vec3 l = uFaroles[i].xyz - p;
    float lh = length(l.xz) + 1e-4;
    float lado = (r.x * l.z - r.z * l.x) / (lh * rh);
    float alza = r.y / rh - l.y / lh;
    float k = exp(-(lado * lado) / (ancho.x * ancho.x) - (alza * alza) / (ancho.y * ancho.y));
    c += uSodio * uFaroles[i].w * k * step(0.0, dot(r.xz, l.xz)) / (1.0 + 0.05 * lh);
  }
#endif
  float f = 1.0 - clamp(dot(v, n), 0.0, 1.0);
  float fresnel = 0.03 + 0.85 * f * f * f * f;
  return c * fresnel * mix(1.0, 0.12, smoothstep(0.0, 0.85, rug));
}

// Debajo de un carro no llega nada: 0 en el centro, 1 lejos.
float bajoCarros(vec3 p) {
  float k = 1.0;
  for (int i = 0; i < ${CARROS}; i++) {
    vec2 d = abs(p.xz - uCarros[i].xy) - uCarros[i].zw;
    float fuera = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
    k = min(k, smoothstep(-0.25, 0.42, fuera));
  }
  return k;
}
`;

export interface DefSuelo {
  /** La calzada lleva charcos grandes contra los bordillos y sus líneas pintadas; un andén, no. */
  calzada?: { zBordillo: number; zOpuesto: number; /** La cebra, de x a x (m). */ cebra: readonly [number, number] };
  detalle: 0 | 1 | 2;
}

/** Vuelvo mojado un suelo horizontal: le agrego los charcos, lo pintado, la sombra de los carros y los reflejos. */
export function mojarSuelo(material: MeshStandardMaterial, aire: AireMojado, def: DefSuelo): void {
  const { calzada, detalle } = def;
  const n = (x: number) => x.toFixed(4);
  const zonas = calzada
    ? /* glsl */ `
  // Los charcos: donde el asfalto se hundió, y sobre todo contra los bordillos.
  float orilla = min(pSuelo.z - ${n(calzada.zBordillo)}, ${n(calzada.zOpuesto)} - pSuelo.z);
  float grande = ruidoSuelo(pSuelo.xz * vec2(0.21, 0.55)) * 0.62 + ruidoSuelo(pSuelo.xz * vec2(0.9, 1.7) + 9.1) * 0.38;
  charcoSuelo = smoothstep(0.6, 0.72, grande + 0.34 * exp(-orilla * 2.2) - 0.02);
  // Donde pisan las llantas está más gastado y más claro; contra el bordillo, la mugre.
  float huella = exp(-pow((abs(pSuelo.z - ${n((calzada.zBordillo + calzada.zOpuesto) / 2)}) - 1.75) * 1.7, 2.0));
  diffuseColor.rgb *= mix(0.8, 1.12, huella) * mix(0.7, 1.0, smoothstep(0.0, 0.7, orilla)) * mix(0.78, 1.16, ruidoSuelo(pSuelo.xz * 0.6 + 3.7));
  // Lo pintado: la línea del centro, a trazos, y la cebra. La pintura se fue por pedazos.
  // El gasto va torcido respecto a la calle (derecho, el ruido hace cuadritos) y sigue el grano del asfalto.
  vec2 g1 = mat2(0.8, 0.6, -0.6, 0.8) * pSuelo.xz;
  vec2 g2 = mat2(0.39, 0.92, -0.92, 0.39) * pSuelo.xz;
  float grano = dot(sampledDiffuseColor.rgb, vec3(1.6));
  float w = fwidth(pSuelo.z) + 1e-3;
  float trazo = step(fract(pSuelo.x / 4.5), 0.49) * (1.0 - smoothstep(0.06 - w, 0.06 + w, abs(pSuelo.z - ${n((calzada.zBordillo + calzada.zOpuesto) / 2)})));
  float enCebra = step(${n(calzada.cebra[0])}, pSuelo.x) * step(pSuelo.x, ${n(calzada.cebra[1])});
  float raya = (1.0 - smoothstep(0.25 - w, 0.25 + w, abs(fract((pSuelo.z - ${n(calzada.zBordillo)}) / 1.0) - 0.5))) * step(0.3, orilla);
  trazo *= 1.0 - enCebra;
  raya *= enCebra;
  if (trazo + raya > 0.001) {
    float gasto = ruidoSuelo(g1 * 2.3) * 0.3 + ruidoSuelo(g2 * 8.7) * 0.24 + ruidoSuelo(g1 * 27.0) * 0.18 + ruidoSuelo(g2 * 61.0) * 0.12 + clamp(0.5 - grano, 0.0, 0.5) * 0.3 + huella * 0.1;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.15, 0.035), trazo * (1.0 - smoothstep(0.38, 0.6, gasto)) * 0.9);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.2, 0.19), raya * (1.0 - smoothstep(0.4, 0.64, gasto)) * 0.8);
  }`
    : /* glsl */ `
  charcoSuelo = smoothstep(0.7, 0.82, ruidoSuelo(pSuelo.xz * vec2(0.45, 0.8) + 2.3) * 0.7 + ruidoSuelo(pSuelo.xz * 2.1) * 0.3);
  diffuseColor.rgb *= mix(0.72, 1.12, ruidoSuelo(pSuelo.xz * 0.5 + 5.1));`;
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, aire);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 pSuelo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\npSuelo = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n#define FAROLES_SUELO ${FAROLES[detalle]}\nvarying vec3 pSuelo;\nfloat charcoSuelo = 0.0;\nfloat bajoSuelo = 1.0;\n${CIELO}${RUIDO}${REFLEJO}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n{${zonas}\n  bajoSuelo = bajoCarros(pSuelo);\n  diffuseColor.rgb *= mix(1.0, 0.5, charcoSuelo) * mix(0.12, 1.0, bajoSuelo);\n}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.07, charcoSuelo);')
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
{
  vec3 nSuelo = vec3(0.0, 1.0, 0.0);
#if FAROLES_SUELO > 0
  // Las gotas mueven el agua: el reflejo tiembla.
  vec2 o = pSuelo.xz * 9.0;
  nSuelo.xz = (vec2(ruidoSuelo(o + vec2(uTiempo * 2.1, uTiempo)), ruidoSuelo(o.yx - vec2(uTiempo, uTiempo * 1.7) + 4.0)) - 0.5) * mix(0.035, 0.05, charcoSuelo);
  nSuelo = normalize(nSuelo);
#endif
  reflectedLight.indirectSpecular += reflejoSuelo(pSuelo, nSuelo, material.roughness) * bajoSuelo;
}`,
      );
  };
  material.customProgramCacheKey = () => `suelo-mojado:${detalle}:${calzada ? 'calzada' : 'anden'}`;
}

/** Un material de escombro: pedazos de concreto y de ladrillo de todos los tamaños, con su sombra entre uno y otro (sin textura). */
export function empedrar(material: MeshStandardMaterial): void {
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 pSuelo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\npSuelo = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 pSuelo;
${RUIDO}
// El pedazo más cercano: su tono (x), qué tan cerca está del borde (y) y cuánta luz le da según hacia dónde quedó ladeado (z).
vec3 pedazoSuelo(vec2 p) {
  vec2 i = floor(p);
  float d1 = 9.0;
  float d2 = 9.0;
  float tono = 0.0;
  vec2 lejos = vec2(0.0);
  for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) {
    vec2 q = i + vec2(float(a), float(b));
    float h = azarSuelo(q);
    vec2 o = q + vec2(h, azarSuelo(q + 17.3)) - p;
    float d = abs(o.x) * 0.7 + abs(o.y) * 0.7 + length(o) * 0.45;
    if (d < d1) { d2 = d1; d1 = d; tono = h; lejos = o; } else if (d < d2) d2 = d;
  }
  float hacia = tono * 43.0;
  return vec3(tono, d2 - d1, 1.0 + 1.1 * dot(lejos, vec2(cos(hacia), sin(hacia))));
}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  vec2 g = mat2(0.8, 0.6, -0.6, 0.8) * (pSuelo.xz + pSuelo.y * 0.35);
  g += (vec2(ruidoSuelo(g * 5.0), ruidoSuelo(g * 5.0 + 8.3)) - 0.5) * 0.16;
  vec3 grande = pedazoSuelo(g * 2.3);
  vec3 chico = pedazoSuelo(g * 8.0 + 3.1);
  vec3 ladrillo = mix(vec3(1.0), vec3(1.25, 0.78, 0.62), step(0.72, chico.x));
  float suelto = step(0.34, fract(grande.x * 7.3));
  float tono = mix((0.3 + 0.7 * grande.x) * grande.z, (0.25 + 0.8 * chico.x) * chico.z, suelto);
  float junta = mix(smoothstep(0.0, 0.16, grande.y), smoothstep(0.0, 0.3, chico.y), suelto);
  diffuseColor.rgb *= tono * mix(0.12, 1.0, junta) * mix(vec3(1.0), ladrillo, suelto);
}`,
      );
  };
  material.customProgramCacheKey = () => 'escombro';
}

/** Lo que necesita el sombreador de algo liso y vertical (un carro) para que el cielo le resbale por encima. */
export const GLSL_CIELO_MOJADO = CIELO;
