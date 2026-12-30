// Aquí pinto lo que el edificio recuerda (M24): las otras tres versiones de la foto de familia del 401 y lo que queda en un
// vidrio cuando alguien respira encima. Todo dibujado por código, con los mismos pinceles del original (TexturasCasa.ts):
// si la foto cambiara de estilo, el jugador vería el truco y no el cambio.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { crearGenerador } from '../../utilidades/Aleatorio';
import { pintorDeFotos } from './TexturasCasa';

function lienzo(ancho: number, alto: number): { c: HTMLCanvasElement; g: CanvasRenderingContext2D } {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  return { c, g: c.getContext('2d')! };
}

/**
 * El papel en blanco de la foto que cambia. Se crea con el nivel y después solo se vuelve a pintar: crear una textura a
 * mitad de partida gasta el azar de las reglas (three le pone un nombre al azar).
 */
export function lienzoFotoRecordada(detalle: number): CanvasTexture<HTMLCanvasElement> {
  const T = detalle <= 256 ? 192 : 448;
  const t = new CanvasTexture(lienzo(T, Math.round(T * 0.8)).c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** 1: falta alguien. 2: hay alguien detrás. 3: no es esa foto. */
export function pintarFotoRecordada(t: CanvasTexture<HTMLCanvasElement>, etapa: number): void {
  const c = t.image;
  const g = c.getContext('2d')!;
  g.setTransform(c.width / 100, 0, 0, c.height / 100, 0, 0);
  const { elipse, poli, persona, fondoFoto } = pintorDeFotos(g);
  if (etapa < 3) {
    fondoFoto('#8b7f66', '#574d3b');
    if (etapa === 2) {
      // Detrás de todos, demasiado alto para el cuadro. Las manos, sobre los hombros de los del medio.
      const negro = '#17110b';
      poli(negro, 52, 100, 55, 34, 60, 25, 68, 25, 73, 34, 76, 100);
      elipse(64, 14, 6.4, 13.5, negro, 0.16);
      elipse(64.6, 15, 3.6, 8, 'rgba(66,54,38,0.55)', 0.16);
    }
    persona(24, 40, 0.95, '#3b3427', '#231c13');
    persona(50, 36, 1.05, '#2a261d', '#1f1810');
    persona(75, 41, 0.92, '#6c6149', '#2a2117', true);
    persona(38, 64, 0.62, '#82765a', '#2a2117');
    if (etapa === 1) {
      // Donde estaba el quinto, la mano de ella sigue apoyada en un hombro que ya no está.
      poli('#6c6149', 66, 61, 71, 64, 65, 79, 60, 77);
      elipse(61.6, 79, 3, 2.2, '#a3947a', 0.5);
    } else {
      persona(62, 65, 0.6, '#4a4233', '#2a2117', true);
      // Cuatro dedos por cada mano, largos.
      g.strokeStyle = '#120d08';
      g.lineCap = 'round';
      g.lineWidth = 1.5;
      for (const [x, s] of [[57, -1], [70, 1]] as const)
        for (let k = 0; k < 4; k++) {
          g.beginPath();
          g.moveTo(x, 51 + k * 0.6);
          g.quadraticCurveTo(x + s * (3 + k), 51 + k * 1.6, x + s * (4.5 + k * 0.5), 60 + k * 2.6);
          g.stroke();
        }
    }
  } else {
    // El cuarto de esta noche, visto desde la pared: la mesa, el resplandor del televisor y yo, de espaldas.
    fondoFoto('#4a4132', '#1d1811');
    const brillo = g.createRadialGradient(80, 48, 2, 80, 48, 42);
    brillo.addColorStop(0, 'rgba(196,186,152,0.85)');
    brillo.addColorStop(0.25, 'rgba(150,140,110,0.5)');
    brillo.addColorStop(1, 'rgba(90,80,60,0)');
    g.fillStyle = brillo;
    g.fillRect(0, 0, 100, 100);
    poli('#241d14', 70, 60, 94, 60, 94, 74, 70, 74);
    poli('#c9bf9b', 74, 42, 90, 42, 90, 56, 74, 56);
    poli('#15110b', 0, 74, 26, 66, 30, 69, 6, 79, 6, 100, 0, 100);
    // Los hombros, el cuello y la nuca.
    poli('#2c261c', 8, 100, 13, 76, 30, 66, 40, 62, 58, 62, 68, 66, 85, 76, 90, 100);
    poli('#8d7f64', 41, 50, 57, 50, 58, 66, 40, 66);
    elipse(49, 38, 15, 19, '#1c150e');
    elipse(49, 51, 11, 8, '#1c150e');
    // Los audífonos y su cable.
    g.strokeStyle = '#0b0907';
    g.lineWidth = 2.6;
    g.beginPath();
    g.ellipse(49, 37, 17, 21, 0, Math.PI * 1.02, Math.PI * 1.98);
    g.stroke();
    elipse(32.5, 41, 4.2, 7.4, '#0d0a08');
    elipse(65.5, 41, 4.2, 7.4, '#0d0a08');
    elipse(31.4, 40, 1.5, 4, 'rgba(140,128,100,0.45)');
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(33, 48);
    g.quadraticCurveTo(28, 66, 34, 100);
    g.stroke();
  }
  // Los mismos años encima de las tres, con las mismas manchas: el papel es el mismo.
  const azar = crearGenerador(1964);
  const entre = (a: number, b: number) => a + azar() * (b - a);
  for (let i = 0; i < 36; i++) {
    g.fillStyle = `rgba(70,48,20,${entre(0.02, 0.09)})`;
    g.beginPath();
    g.ellipse(entre(0, 100), entre(0, 100), entre(2, 22), entre(2, 14), entre(0, 3), 0, 7);
    g.fill();
  }
  for (let i = 0; i < 126; i++) {
    g.fillStyle = `rgba(40,28,14,${entre(0.1, 0.4)})`;
    g.fillRect(entre(0, 100), entre(0, 100), 0.7, 0.7);
  }
  const borde = g.createRadialGradient(50, 50, 38, 50, 50, 76);
  borde.addColorStop(0, 'rgba(30,20,8,0)');
  borde.addColorStop(1, 'rgba(30,20,8,0.55)');
  g.fillStyle = borde;
  g.fillRect(0, 0, 100, 100);
  t.needsUpdate = true;
}

/** Un aliento: denso en el centro y deshilachado en el borde. (Es un mapa de transparencia: blanco = se ve.) */
export function texturaVaho(): CanvasTexture {
  const { c, g } = lienzo(96, 96);
  g.fillStyle = '#000';
  g.fillRect(0, 0, 96, 96);
  g.globalCompositeOperation = 'lighter';
  const azar = crearGenerador(417);
  for (let i = 0; i < 26; i++) {
    const a = azar() * Math.PI * 2;
    const d = Math.pow(azar(), 0.8) * 24;
    const r = 10 + azar() * 13;
    mancha(g, 48 + Math.cos(a) * d, 48 + Math.sin(a) * d * 0.85, Math.min(r, 47 - d), 0.17);
  }
  return new CanvasTexture(c);
}

function mancha(g: CanvasRenderingContext2D, x: number, y: number, r: number, fuerza: number): void {
  const f = g.createRadialGradient(x, y, 0, x, y, r);
  f.addColorStop(0, `rgba(255,255,255,${fuerza})`);
  f.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = f;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Las huellas de su mano: la palma angosta y cuatro dedos de dos falanges, con la punta aparte. */
function mano(g: CanvasRenderingContext2D, w: number, h: number, color: string): void {
  g.save();
  g.translate(w * 0.5, h * 0.72);
  g.rotate(0.12);
  g.fillStyle = color;
  g.strokeStyle = color;
  g.lineCap = 'round';
  // La palma: el talón, los dos montes y el puente donde nacen los dedos; el centro no toca.
  for (const [x, y, rx, ry, a] of [[-0.05, 0.085, 0.055, 0.06, 0.4], [0.055, 0.08, 0.05, 0.066, -0.35], [0, -0.012, 0.115, 0.034, 0.05], [0.075, 0.03, 0.028, 0.05, 0]] as const) {
    g.beginPath();
    g.ellipse(x * w, y * h, rx * w, ry * h, a, 0, Math.PI * 2);
    g.fill();
  }
  for (let k = 0; k < 4; k++) {
    const a = (k - 1.5) * 0.19;
    const largo = h * [0.44, 0.53, 0.51, 0.42][k];
    const [sx, sy] = [Math.sin(a), -Math.cos(a)];
    const x0 = (k - 1.5) * w * 0.052;
    const y0 = -h * 0.035;
    // Falange, falange y yema: entre una y otra el dedo no toca el vidrio.
    for (const [desde, hasta, grosor] of [[0.05, 0.42, 0.05], [0.5, 0.82, 0.042], [0.9, 0.99, 0.05]] as const) {
      g.lineWidth = w * grosor;
      g.beginPath();
      g.moveTo(x0 + sx * largo * desde, y0 + sy * largo * desde);
      g.lineTo(x0 + sx * largo * hasta, y0 + sy * largo * hasta);
      g.stroke();
    }
  }
  g.restore();
}

/** El vidrio entero empañado, con el hueco que deja una mano apoyada por el otro lado. */
export function texturaVidrioEmpanado(): CanvasTexture {
  const [w, h] = [192, 256];
  const { c, g } = lienzo(w, h);
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'lighter';
  const azar = crearGenerador(4_021);
  for (let i = 0; i < 90; i++) mancha(g, azar() * w, azar() * h, 26 + azar() * 40, 0.13);
  g.globalCompositeOperation = 'source-over';
  g.filter = 'blur(1.2px)';
  mano(g, w, h, '#000');
  // El calor de la mano corre el vaho y hace gotas.
  g.filter = 'none';
  for (let i = 0; i < 7; i++) {
    const x = w * (0.34 + azar() * 0.36);
    const y = h * (0.62 + azar() * 0.14);
    g.strokeStyle = 'rgba(0,0,0,0.8)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + azar() * 3 - 1.5, y + 14 + azar() * 46);
    g.stroke();
  }
  return new CanvasTexture(c);
}

/** Lo que queda cuando el vaho se va: la grasa de la mano, apenas. */
export function texturaMano(): CanvasTexture {
  const [w, h] = [192, 256];
  const { c, g } = lienzo(w, h);
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  g.filter = 'blur(1.6px)';
  mano(g, w, h, 'rgba(255,255,255,0.8)');
  g.filter = 'none';
  // Se saltó pedazos: la piel no toca parejo.
  const azar = crearGenerador(77);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(0,0,0,${0.2 + azar() * 0.6})`;
    g.fillRect(azar() * w, azar() * h, 1 + azar() * 2.5, 1 + azar() * 2);
  }
  return new CanvasTexture(c);
}
