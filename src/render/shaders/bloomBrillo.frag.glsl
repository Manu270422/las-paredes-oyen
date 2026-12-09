// Bloom, paso 1: me quedo con lo que brilla mas que el umbral y reduzco la imagen.
// Tomo 4 muestras repartidas (un filtro de caja de 2x2 texeles de la entrada) para que al reducir no parpadeen
// los puntos de luz pequenos. Con umbral 0 (las escalas siguientes) solo reduzco.
uniform sampler2D tEntrada;
uniform vec2 uTexel;
uniform float uUmbral;

varying vec2 vUv;

void main() {
  vec3 c = texture2D(tEntrada, vUv + uTexel * vec2(-1.0, -1.0)).rgb;
  c += texture2D(tEntrada, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  c += texture2D(tEntrada, vUv + uTexel * vec2(-1.0, 1.0)).rgb;
  c += texture2D(tEntrada, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  c *= 0.25;
  if (uUmbral <= 0.0) {
    gl_FragColor = vec4(c, 1.0);
    return;
  }
  // Rodilla suave: lo que apenas pasa el umbral entra de a poco (sin un borde duro alrededor de las lamparas).
  float brillo = max(c.r, max(c.g, c.b));
  float rodilla = clamp(brillo - uUmbral + 0.5, 0.0, 1.0);
  rodilla = rodilla * rodilla * 0.5;
  float aporte = max(rodilla, brillo - uUmbral) / max(brillo, 0.0001);
  // Limito los valores enormes (la linterna de frente) para que el halo no se coma la imagen.
  gl_FragColor = vec4(min(c * aporte, vec3(8.0)), 1.0);
}
