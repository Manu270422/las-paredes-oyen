// Oclusion ambiental en pantalla (SSAO), a media resolucion.
// Reconstruyo la posicion de cada pixel en el espacio de la camara desde la profundidad, saco la normal con las
// derivadas de pantalla y miro 12 puntos de un hemisferio alrededor: los que quedan detras de otra superficie
// ocultan. Rincones, uniones de muro y piso y lo de detras de los muebles se oscurecen.
uniform sampler2D tProfundidad;
uniform mat4 uProyeccion;
uniform mat4 uProyeccionInversa;
uniform float uRadio;
uniform float uIntensidad;

varying vec2 vUv;

const int MUESTRAS = 12;

float azar(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec3 posicionVista(vec2 uv) {
  float d = textureLod(tProfundidad, uv, 0.0).x;
  vec4 recorte = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  vec4 v = uProyeccionInversa * recorte;
  return v.xyz / v.w;
}

void main() {
  float profundidad = texture2D(tProfundidad, vUv).x;
  if (profundidad >= 0.9999) {
    gl_FragColor = vec4(1.0);
    return;
  }
  vec3 p = posicionVista(vUv);
  vec3 n = normalize(cross(dFdx(p), dFdy(p)));
  // Base tangente girada al azar por pixel: el patron de muestras no se repite y el ruido lo suaviza el filtro final.
  float giro = azar(gl_FragCoord.xy) * 6.2831853;
  vec3 aleatorio = vec3(cos(giro), sin(giro), 0.0);
  vec3 t = normalize(aleatorio - n * dot(aleatorio, n));
  vec3 b = cross(n, t);

  float oclusion = 0.0;
  for (int i = 0; i < MUESTRAS; i++) {
    float fi = float(i);
    float cosTheta = (fi + 0.5) / float(MUESTRAS);
    float senTheta = sqrt(1.0 - cosTheta * cosTheta);
    float angulo = fi * 2.3999632;
    vec3 k = vec3(cos(angulo) * senTheta, sin(angulo) * senTheta, cosTheta);
    // Mas muestras cerca del centro: la oclusion cercana pesa mas.
    float escala = mix(0.15, 1.0, (fi / float(MUESTRAS)) * (fi / float(MUESTRAS)));
    vec3 muestra = p + (t * k.x + b * k.y + n * k.z) * uRadio * escala;
    vec4 recorte = uProyeccion * vec4(muestra, 1.0);
    vec2 uv = recorte.xy / recorte.w * 0.5 + 0.5;
    float zEscena = posicionVista(uv).z;
    // Lo que esta mucho mas cerca de la camara (otro objeto, lejos de aqui) no cuenta: evita halos oscuros.
    float rango = smoothstep(0.0, 1.0, uRadio / max(abs(p.z - zEscena), 0.0001));
    oclusion += step(muestra.z + 0.025, zEscena) * rango;
  }
  float ao = 1.0 - (oclusion / float(MUESTRAS)) * uIntensidad;
  gl_FragColor = vec4(vec3(clamp(ao, 0.0, 1.0)), 1.0);
}
