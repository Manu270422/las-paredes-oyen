// Desenfoque gaussiano separable de 9 muestras (usado dos veces: horizontal y vertical).
// Aprovecho el filtrado bilineal: 5 lecturas valen por 9 muestras.
uniform sampler2D tEntrada;
uniform vec2 uDireccion;

varying vec2 vUv;

void main() {
  vec3 c = texture2D(tEntrada, vUv).rgb * 0.2270270270;
  vec2 d1 = uDireccion * 1.3846153846;
  vec2 d2 = uDireccion * 3.2307692308;
  c += texture2D(tEntrada, vUv + d1).rgb * 0.3162162162;
  c += texture2D(tEntrada, vUv - d1).rgb * 0.3162162162;
  c += texture2D(tEntrada, vUv + d2).rgb * 0.0702702703;
  c += texture2D(tEntrada, vUv - d2).rgb * 0.0702702703;
  gl_FragColor = vec4(c, 1.0);
}
