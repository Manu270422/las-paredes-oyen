// Aqui esta mi postprocesado de terror. Cada efecto existe por una razon:
// - Aberracion cromatica: crece con el estres; la vista "se rompe" cuando tengo miedo.
// - Vineta: se cierra al escuchar y con cada latido; reduce mi campo visual.
// - Grano: esconde el banding en la oscuridad y da textura de cinta/pelicula.
// - Interferencia: la criatura altera lo electrico, tambien mi percepcion.
// - Tone mapping ACES + sRGB: lo hago aqui porque renderizo en HDR a un buffer intermedio.

uniform sampler2D tEscena;
// Bloom (1/4 y, en cinematografico, 1/8 de resolucion) y oclusion ambiental (1/2). Con intensidad 0 no se ven.
uniform sampler2D tBloom;
uniform sampler2D tBloom2;
uniform float uBloom;
uniform float uBloom2;
uniform sampler2D tAO;
uniform float uAO;
uniform vec2 uTexelAO;
uniform vec2 uResolucion;
uniform float uTiempo;
uniform float uBrillo;
uniform float uEstres;
uniform float uEscuchando;
uniform float uInterferencia;
uniform float uPulso;
uniform float uSusto;
uniform float uReducirEfectos;
// La mirilla (M25, ver Lente.ts): 1 con el ojo en la lente; el velo negro al acercarse y al apartarse; y lo que esta
// pegado al vidrio (x, y en radios de la lente; radio; cuanto tapa). uLenteTan: tangente de medio campo vertical.
uniform float uLente;
uniform float uLenteTan;
uniform float uLenteRadio;
uniform float uLenteAngulo;
uniform float uVelo;
uniform vec4 uMancha;

varying vec2 vUv;

float azar(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 aces(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

vec3 linealASrgb(vec3 c) {
  vec3 bajo = c * 12.92;
  vec3 alto = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(bajo, alto, step(vec3(0.0031308), c));
}

void main() {
  vec2 uv = vUv;
  vec2 centro = uv - 0.5;
  vec2 pantalla = centro;
  // Donde esta este punto en la lente: 0 el centro, 1 su borde.
  vec2 ojo = centro * vec2(uResolucion.x / uResolucion.y, 1.0) / uLenteRadio;
  float r = length(ojo);
  if (uLente > 0.0) {
    // El angulo crece parejo del centro al borde (equidistante): por eso lo derecho se curva y lo de los lados se aprieta.
    float alcance = tan(min(r, 1.0) * uLenteAngulo) / uLenteTan;
    uv = 0.5 + ojo / max(r, 1e-4) * alcance * 0.5 * vec2(uResolucion.y / uResolucion.x, 1.0);
    centro = uv - 0.5;
  }
  float suavizado = 1.0 - uReducirEfectos * 0.8;

  // Interferencia tipo cinta VHS: desplazo lineas horizontales al azar.
  float linea = floor(uv.y * 160.0);
  float cuadro = floor(uTiempo * 24.0);
  float salto = (azar(vec2(linea, cuadro)) - 0.5) * 0.05 * uInterferencia * suavizado;
  uv.x += salto * step(0.65, azar(vec2(linea * 0.13, cuadro * 0.7)));

  // Distorsion de lente leve cuando tengo miedo (la vision "se estira").
  float r2 = dot(centro, centro);
  uv += centro * r2 * 0.08 * (uEstres + uSusto) * suavizado;

  // Aberracion cromatica radial.
  float aberracion = (0.0015 + uEstres * 0.0045 + uSusto * 0.012 + uInterferencia * 0.01) * suavizado;
  aberracion += uLente * 0.016 * r * r;
  vec2 desplazamiento = centro * aberracion;
  vec3 color;
  color.r = texture2D(tEscena, uv + desplazamiento).r;
  color.g = texture2D(tEscena, uv).g;
  color.b = texture2D(tEscena, uv - desplazamiento).b;
  if (uLente > 0.0) {
    // El vidrio viejo no enfoca igual en todas partes: casi bien en el centro, mal hacia el borde.
    vec2 d = (0.0011 + 0.0052 * r * r) * vec2(uResolucion.y / uResolucion.x, 1.0);
    vec3 suma = texture2D(tEscena, uv + d).rgb + texture2D(tEscena, uv - d).rgb;
    suma += texture2D(tEscena, uv + vec2(d.x, -d.y)).rgb + texture2D(tEscena, uv + vec2(-d.x, d.y)).rgb;
    color = mix(color, suma * 0.25, 0.62);
  }

  // Oclusion ambiental: promedio 4 lecturas desplazadas medio texel (suaviza el ruido del pase a media resolucion).
  if (uAO > 0.0) {
    float ao = texture2D(tAO, uv + uTexelAO * vec2(-0.5, -0.5)).r;
    ao += texture2D(tAO, uv + uTexelAO * vec2(0.5, -0.5)).r;
    ao += texture2D(tAO, uv + uTexelAO * vec2(-0.5, 0.5)).r;
    ao += texture2D(tAO, uv + uTexelAO * vec2(0.5, 0.5)).r;
    color *= mix(1.0, ao * 0.25, uAO);
  }

  // Bloom: el halo se suma en HDR, antes del tone mapping (asi satura como una lente de verdad).
  if (uBloom > 0.0) color += texture2D(tBloom, uv).rgb * uBloom;
  if (uBloom2 > 0.0) color += texture2D(tBloom2, uv).rgb * uBloom2;

  // Exposicion (el ajuste de brillo del jugador) y tone mapping.
  color *= uBrillo;
  color = aces(color);

  // Paleta del juego: ligeramente desaturada y fria. Al escuchar, casi monocroma.
  float luminancia = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(color, vec3(luminancia), 0.22 + uEscuchando * 0.45);
  color *= vec3(0.95, 1.0, 0.97);

  if (uLente > 0.0) {
    // Mugre de anos en el vidrio: dos dedos marcados y un rayon, que solo se notan contra la luz.
    float mugre = (1.0 - smoothstep(0.1, 0.42, length((ojo - vec2(-0.34, 0.3)) * vec2(1.0, 1.7)))) * 0.2;
    mugre += (1.0 - smoothstep(0.05, 0.3, length((ojo - vec2(0.46, -0.38)) * vec2(1.6, 1.0)))) * 0.16;
    mugre += (1.0 - smoothstep(0.0, 0.012, abs(ojo.y - 0.62 * ojo.x + 0.17 + 0.03 * sin(ojo.x * 9.0)))) * step(abs(ojo.x + 0.1), 0.36) * 0.22;
    color = mix(color, vec3(luminancia * 0.62), mugre);
    // Lo que esta pegado al vidrio, por fuera: demasiado cerca para tener forma. Solo tapa.
    float tapa = uMancha.w * (1.0 - smoothstep(uMancha.z * 0.5, uMancha.z, length(ojo - uMancha.xy)));
    color *= 1.0 - tapa * 0.985;
    // El tubo: la imagen se apaga antes del borde. Afuera, un filo de laton con la poca luz que entra, y la madera negra.
    float dentro = 1.0 - smoothstep(0.8, 1.0, r);
    float filo = (1.0 - smoothstep(0.0, 0.03, abs(r - 1.025))) * (0.55 + 0.45 * dot(ojo / max(r, 1e-4), vec2(-0.5, 0.86)));
    color = color * dentro * dentro + vec3(0.021, 0.0155, 0.0085) * filo * (1.0 - tapa * 0.7);
  }
  // El velo: lo negro que se cierra alrededor del ojo.
  if (uVelo > 0.0) color *= smoothstep(0.0, 0.5, 2.6 * (1.0 - uVelo) - r * 0.9 + 0.5 * (1.0 - uVelo));

  color = linealASrgb(color);

  // Vineta: se cierra al escuchar, con el latido y con el susto.
  float distancia = length(pantalla * vec2(1.0, 0.8));
  float exterior = 0.95 - uEscuchando * 0.28 - uPulso * 0.1 - uSusto * 0.15;
  float vineta = 1.0 - smoothstep(0.28, exterior, distancia);
  color *= mix(0.25, 1.0, vineta);

  // Grano animado: mas visible en las sombras, como en pelicula real.
  float grano = azar(vUv * uResolucion + fract(uTiempo * 7.13) * 100.0) - 0.5;
  color += grano * (0.045 + uEstres * 0.03) * (1.0 - luminancia * 0.6);

  // Estatica cuando la interferencia es fuerte.
  float estatica = azar(uv * uResolucion * 0.5 + uTiempo);
  color = mix(color, vec3(estatica * 0.6), uInterferencia * 0.22 * suavizado);

  // Lineas de barrido sutiles durante la interferencia.
  color *= 1.0 - uInterferencia * 0.15 * step(0.5, fract(uv.y * uResolucion.y * 0.25));

  gl_FragColor = vec4(color, 1.0);
}
