// Aquí pinto los lienzos de afuera del edificio: la fachada, los locales de la cuadra, el muro del lote y sus letreros, el
// asfalto, el andén, la valla de obra y el halo de los faroles. Solo el dibujo (sin Three.js): así también lo pinta un obrero
// durante la carga (taller/). Las texturas las arma TexturasExterior.
// Todo son trazos: el mismo dibujo sale más grande o más chico según la calidad (`escala`), sin cambiar un número.
import { crearLienzoSuelto } from './LienzoSuelto';

/** El atlas de la fachada: cada celda es un módulo (el ancho entre dos columnas y el alto de un piso). */
export const ATLAS_FACHADA = {
  columnas: 4,
  filas: 3,
  /**
   * Fila 0: los pisos de arriba (4 ventanas distintas). Fila 1: la planta baja (con ventana, rayada, lisa, ciega). Fila 2: los
   * locales de la cuadra (dos cortinas metálicas y un portón) y la puerta de una casa.
   */
  arriba: 0,
  abajo: 1,
  locales: 2,
  /** La celda de muro sin nada (planta baja, columna 3): costados, remates y edificios vecinos. */
  ciega: { columna: 3, fila: 1 },
} as const;

/** Píxeles de cada celda del atlas (cuadrada, aunque el módulo mida 2.6 × 2.9 m: se estira al pegarla). */
export const CELDA = 256;
/** Píxeles de lado del asfalto y del andén. */
const T = 512;
/** Dónde está el vidrio en una celda con ventana (px): 1.3 × 1.25 m, con el alféizar a 0.95 m del piso. */
const HUECO = { x0: 64, y0: 62, x1: 192, y1: 172 } as const;
/** Y dónde, la cortina de un local: hasta el suelo. */
const LOCAL = { x0: 20, y0: 54, x1: 236 } as const;

/** El hueco en la pared de cada uno, en partes de la celda (de izquierda a derecha y de abajo arriba): ahí se hunde el muro. */
export const HUECO_VENTANA = { g0: (HUECO.x0 - 5) / CELDA, g1: (HUECO.x1 + 5) / CELDA, f0: 1 - (HUECO.y1 + 5) / CELDA, f1: 1 - (HUECO.y0 - 5) / CELDA } as const;
export const HUECO_LOCAL = { g0: LOCAL.x0 / CELDA, g1: LOCAL.x1 / CELDA, f0: 0, f1: 1 - LOCAL.y0 / CELDA } as const;

/** Un generador determinista: la misma fachada cada vez (y en cada dispositivo). */
function azar(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Un lienzo donde se dibuja siempre con las mismas medidas, aunque tenga más o menos píxeles. */
function lienzo(ancho: number, alto: number, escala = 1): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const { lienzo: l, c } = crearLienzoSuelto(Math.round(ancho * escala), Math.round(alto * escala));
  c.scale(l.width / ancho, l.height / alto);
  return [l, c];
}

function gris(v: number): string {
  const g = Math.round(Math.min(1, Math.max(0, v)) * 255);
  return `rgb(${g},${g},${g})`;
}

/** Grano: muchos puntos chicos más claros y más oscuros (el agregado del asfalto, el poro del pañete). */
function granular(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, cantidad: number, fuerza: number, r: () => number): void {
  for (let i = 0; i < cantidad; i++) {
    const claro = r() < 0.5;
    c.fillStyle = claro ? `rgba(255,255,255,${fuerza * r()})` : `rgba(0,0,0,${fuerza * 1.4 * r()})`;
    const t = 1 + Math.floor(r() * 2.5);
    c.fillRect(x + r() * w, y + r() * h, t, t);
  }
}

/** Manchas suaves (humedad, mugre): círculos difusos. */
function manchar(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, cantidad: number, color: string, r: () => number): void {
  for (let i = 0; i < cantidad; i++) {
    const cx = x + r() * w;
    const cy = y + r() * h;
    const radio = (0.08 + r() * 0.25) * Math.min(w, h);
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, radio);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(cx - radio, cy - radio, radio * 2, radio * 2);
  }
}

// ---------------------------------------------------------------- la fachada

/** Un degradado vertical en una franja: por donde escurre el agua, o la sombra de una repisa. */
function escurrir(c: CanvasRenderingContext2D, x: number, y: number, ancho: number, largo: number, color: string, alfa: number): void {
  const g = c.createLinearGradient(0, y, 0, y + largo);
  g.addColorStop(0, `rgba(${color},${alfa})`);
  g.addColorStop(1, `rgba(${color},0)`);
  c.fillStyle = g;
  c.fillRect(x, y, ancho, largo);
}

/** Una grieta fina que baja torciéndose, con su borde claro. */
function agrietar(c: CanvasRenderingContext2D, x: number, y: number, pasos: number, r: () => number): void {
  const puntos: [number, number][] = [[x, y]];
  let ang = Math.PI / 2 + (r() - 0.5);
  for (let i = 0; i < pasos; i++) {
    ang += (r() - 0.5) * 1.3;
    ang = Math.PI / 2 + (ang - Math.PI / 2) * 0.8;
    x += Math.cos(ang) * 9;
    y += Math.sin(ang) * 9;
    puntos.push([x, y]);
  }
  for (const [dx, color, grosor] of [[1.2, 'rgba(190,180,165,0.16)', 1.4], [0, 'rgba(16,14,12,0.7)', 1.1]] as const) {
    c.strokeStyle = color;
    c.lineWidth = grosor;
    c.beginPath();
    puntos.forEach(([a, b], i) => (i ? c.lineTo(a + dx, b) : c.moveTo(a + dx, b)));
    c.stroke();
  }
}

/** Una mancha de borde roto (donde se cayó el pañete, un parche mal resanado). */
function parche(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, r: () => number): void {
  c.beginPath();
  // Un contorno grande que ondea y, encima, el mordisco chico de lo que se va cayendo.
  const n = 54;
  const fases = [r() * 6.3, r() * 6.3, r() * 6.3];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 0.88 + 0.16 * Math.sin(2 * a + fases[0]) + 0.1 * Math.sin(5 * a + fases[1]) + 0.06 * Math.sin(9 * a + fases[2]) + (r() - 0.5) * 0.11;
    c.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
  }
  c.closePath();
}

/** Hiladas de ladrillo viejo dentro de lo que ya esté recortado. */
function hiladas(c: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, ancho: number, alto: number, r: () => number): void {
  c.fillStyle = '#4a443d';
  c.fillRect(x0, y0, w, h);
  const filas = Math.ceil(h / alto);
  for (let j = 0; j < filas; j++) {
    for (let x = x0 - (j % 2 ? ancho / 2 : 0); x < x0 + w; x += ancho) {
      const k = 0.72 + r() * 0.42;
      const quemado = r() < 0.13 ? 0.6 : 1;
      c.fillStyle = `rgb(${Math.round(98 * k * quemado)},${Math.round(66 * k * quemado)},${Math.round(52 * k * quemado)})`;
      c.fillRect(x + 0.6, y0 + j * alto + 0.6, ancho - 1.6, alto - 1.4);
    }
  }
}

/** El pañete de una celda: gris cálido con parches, grietas, chorreones de lluvia y, donde se cayó, el ladrillo. */
function panete(c: CanvasRenderingContext2D, ox: number, oy: number, r: () => number, rug: CanvasRenderingContext2D, zocalo: boolean): void {
  c.fillStyle = '#7b7468';
  c.fillRect(ox, oy, CELDA, CELDA);
  manchar(c, ox, oy, CELDA, CELDA, 5, 'rgba(48,42,36,0.4)', r);
  manchar(c, ox, oy, CELDA, CELDA, 4, 'rgba(168,158,140,0.22)', r);
  // Un resane de otro color.
  if (r() < 0.6) {
    parche(c, ox + 30 + r() * 190, oy + 30 + r() * 60, 20 + r() * 26, 12 + r() * 18, r);
    c.fillStyle = 'rgba(148,142,130,0.45)';
    c.fill();
  }
  // Donde se cayó el pañete.
  if (r() < 0.5) {
    const [px, py, rx, ry] = [ox + (r() < 0.5 ? 22 + r() * 14 : 222 + r() * 12), oy + 60 + r() * 150, 14 + r() * 16, 16 + r() * 26];
    c.save();
    parche(c, px, py, rx, ry, r);
    c.strokeStyle = 'rgba(20,17,14,0.65)';
    c.lineWidth = 3;
    c.stroke();
    c.clip();
    hiladas(c, px - rx * 1.3, py - ry * 1.3, rx * 2.6, ry * 2.6, 23, 7, r);
    c.restore();
  }
  granular(c, ox, oy, CELDA, CELDA, 1500, 0.13, r);
  for (let i = 0; i < 2; i++) agrietar(c, ox + 12 + r() * 232, oy + r() * 90, 6 + Math.floor(r() * 9), r);
  // El agua baja de la placa de arriba y ensucia siempre por los mismos sitios.
  for (let i = 0; i < 13; i++) escurrir(c, ox + r() * CELDA, oy, 1.5 + r() * 8, CELDA * (0.2 + r() * 0.65), '24,21,18', 0.18 + r() * 0.26);
  escurrir(c, ox, oy, CELDA, 26, '18,16,14', 0.5);
  if (zocalo) {
    const g = c.createLinearGradient(0, oy + CELDA * 0.55, 0, oy + CELDA);
    g.addColorStop(0, 'rgba(26,28,20,0)');
    g.addColorStop(1, 'rgba(26,28,20,0.6)');
    c.fillStyle = g;
    c.fillRect(ox, oy + CELDA * 0.55, CELDA, CELDA * 0.45);
  }
  rug.fillStyle = gris(0.86);
  rug.fillRect(ox, oy, CELDA, CELDA);
}

/** El hueco de una ventana: el marco de aluminio, el vidrio sucio (con el cielo encima) y lo que escurre del alféizar. */
function ventana(c: CanvasRenderingContext2D, rug: CanvasRenderingContext2D, ox: number, oy: number, r: () => number): void {
  const { x0, y0, x1, y1 } = HUECO;
  const [ax, ay, bx, by] = [ox + x0, oy + y0, ox + x1, oy + y1];
  // Debajo, dos lágrimas largas en las puntas de la repisa.
  for (const x of [ax - 10, bx + 4]) escurrir(c, x, by + 4, 7, oy + CELDA - by - 4, '20,17,14', 0.6);
  c.fillStyle = '#1c1b1a';
  c.fillRect(ax - 5, ay - 5, bx - ax + 10, by - ay + 10);
  const vidrio = c.createLinearGradient(ax, ay, bx, by);
  vidrio.addColorStop(0, '#2c2c30');
  vidrio.addColorStop(0.5, '#0f1114');
  vidrio.addColorStop(1, '#1b1e23');
  c.fillStyle = vidrio;
  c.fillRect(ax, ay, bx - ax, by - ay);
  // Lo que se refleja del cielo, partido: cada hoja quedó corrida distinto.
  for (const [x, w] of [[ax, (bx - ax) / 2], [(ax + bx) / 2, (bx - ax) / 2]] as const) {
    c.save();
    c.beginPath();
    c.rect(x, ay, w, by - ay);
    c.clip();
    c.fillStyle = `rgba(112,66,42,${0.1 + r() * 0.2})`;
    const d = r() * 40;
    c.beginPath();
    c.moveTo(x + d, ay);
    c.lineTo(x + d + 34, ay);
    c.lineTo(x + d - 6, by);
    c.lineTo(x + d - 46, by);
    c.fill();
    c.restore();
  }
  manchar(c, ax, ay, bx - ax, by - ay, 4, 'rgba(120,112,96,0.13)', r);
  c.strokeStyle = '#75777a';
  c.lineWidth = 4;
  c.strokeRect(ax, ay, bx - ax, by - ay);
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo((ax + bx) / 2, ay);
  c.lineTo((ax + bx) / 2, by);
  c.moveTo(ax, ay + (by - ay) * 0.3);
  c.lineTo(bx, ay + (by - ay) * 0.3);
  c.stroke();
  // El vidrio casi no tiene rugosidad: el farol se refleja en él.
  rug.fillStyle = gris(0.14);
  rug.fillRect(ax, ay, bx - ax, by - ay);
}

/** Lo que cambia de una ventana a otra: la cortina, el vidrio roto, las tablas. */
function vestir(c: CanvasRenderingContext2D, rug: CanvasRenderingContext2D, ox: number, oy: number, cual: number, r: () => number): void {
  const { x0, y0, x1, y1 } = HUECO;
  if (cual === 0) {
    // Cortina vieja, corrida a medias.
    const ancho = (x1 - x0) * 0.55;
    c.fillStyle = 'rgba(92,78,56,0.9)';
    c.fillRect(ox + x0 + 3, oy + y0 + 3, ancho, y1 - y0 - 6);
    for (let i = 0; i < 9; i++) {
      const x = ox + x0 + 5 + (i * ancho) / 9;
      const g = c.createLinearGradient(x, 0, x + ancho / 9, 0);
      g.addColorStop(0, 'rgba(20,15,9,0.65)');
      g.addColorStop(0.6, 'rgba(150,130,96,0.18)');
      g.addColorStop(1, 'rgba(20,15,9,0.3)');
      c.fillStyle = g;
      c.fillRect(x, oy + y0 + 3, ancho / 9, y1 - y0 - 6);
    }
    rug.fillStyle = gris(0.8);
    rug.fillRect(ox + x0 + 4, oy + y0 + 4, ancho, y1 - y0 - 8);
  } else if (cual === 2) {
    // Vidrio roto: un hueco negro con astillas claras alrededor (y ahí no hay vidrio que brille).
    const puntas = [[120, 20], [146, 12], [160, 34], [150, 70], [178, y1 - y0 - 16], [140, y1 - y0 - 30], [110, y1 - y0 - 10], [96, 62], [104, 48]] as const;
    const hueco = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      for (const [x, y] of puntas) ctx.lineTo(ox + x, oy + y0 + y);
      ctx.closePath();
    };
    hueco(c);
    c.fillStyle = '#040405';
    c.fill();
    c.strokeStyle = 'rgba(178,188,200,0.5)';
    c.lineWidth = 1.2;
    c.stroke();
    c.strokeStyle = 'rgba(170,182,196,0.22)';
    for (const [x, y] of puntas) {
      c.beginPath();
      c.moveTo(ox + x, oy + y0 + y);
      c.lineTo(ox + x + (x - 134) * (0.5 + r() * 0.5), oy + y0 + y + (y - 50) * (0.3 + r() * 0.5));
      c.stroke();
    }
    hueco(rug);
    rug.fillStyle = gris(1);
    rug.fill();
  } else if (cual === 3) {
    // Tapiada con tablas, cada una de otra madera y con sus clavos.
    for (let i = 0; i < 5; i++) {
      c.save();
      c.translate(ox + (x0 + x1) / 2, oy + y0 + 14 + i * 21);
      c.rotate((r() - 0.5) * 0.13);
      const k = 0.75 + r() * 0.5;
      c.fillStyle = `rgb(${Math.round(84 * k)},${Math.round(66 * k)},${Math.round(48 * k)})`;
      c.fillRect(-(x1 - x0) / 2 - 4, -9, x1 - x0 + 8, 18);
      c.fillStyle = 'rgba(0,0,0,0.4)';
      c.fillRect(-(x1 - x0) / 2 - 4, 7, x1 - x0 + 8, 2);
      for (let j = 0; j < 5; j++) c.fillRect(-(x1 - x0) / 2 + r() * 40, -8 + r() * 15, 40 + r() * 60, 0.8);
      c.fillStyle = '#17110c';
      for (const x of [-(x1 - x0) / 2 + 4, (x1 - x0) / 2 - 6]) c.fillRect(x, -2, 3, 3);
      c.restore();
    }
    rug.fillStyle = gris(0.85);
    rug.fillRect(ox + x0 - 8, oy + y0, x1 - x0 + 16, y1 - y0);
  }
}

/** Una cortina metálica bajada: lamas, óxido y lo que le pintaron encima. */
function cortinaMetalica(c: CanvasRenderingContext2D, rug: CanvasRenderingContext2D, ox: number, oy: number, tono: readonly [number, number, number], r: () => number): void {
  const { x0, y0, x1 } = LOCAL;
  const [ax, ay, w, h] = [ox + x0, oy + y0, x1 - x0, CELDA - y0];
  c.fillStyle = `rgb(${tono.join(',')})`;
  c.fillRect(ax, ay, w, h);
  for (let y = ay; y < ay + h; y += 7) {
    c.fillStyle = 'rgba(255,255,255,0.1)';
    c.fillRect(ax, y, w, 2);
    c.fillStyle = 'rgba(0,0,0,0.42)';
    c.fillRect(ax, y + 5, w, 2);
  }
  manchar(c, ax, ay + h * 0.55, w, h * 0.45, 7, 'rgba(78,40,20,0.5)', r);
  manchar(c, ax, ay, w, h, 5, 'rgba(15,14,13,0.4)', r);
  // El candado y la guía de abajo.
  c.fillStyle = '#26241f';
  c.fillRect(ax, oy + CELDA - 7, w, 7);
  c.fillStyle = '#8c7a4a';
  c.fillRect(ax + w / 2 - 4, oy + CELDA - 14, 8, 9);
  rug.fillStyle = gris(0.5);
  rug.fillRect(ax, ay, w, h);
}

/** Un trazo de aerosol: gordo, con su borde difuso y lo que chorreó. */
function aerosol(c: CanvasRenderingContext2D, puntos: ReadonlyArray<readonly [number, number]>, color: string, grosor: number, r: () => number): void {
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const [ancho, alfa] of [[grosor * 1.7, 0.16], [grosor, 0.6]] as const) {
    c.strokeStyle = `rgba(${color},${alfa})`;
    c.lineWidth = ancho;
    c.beginPath();
    puntos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }
  for (const [x, y] of puntos) if (r() < 0.3) escurrir(c, x - 1, y, 2, 10 + r() * 26, color, 0.5);
}

/** Cada variante del atlas: lo que hay en el hueco de la ventana (o en el muro). */
function variante(c: CanvasRenderingContext2D, rug: CanvasRenderingContext2D, columna: number, fila: number, r: () => number): void {
  const ox = columna * CELDA;
  const oy = fila * CELDA;
  c.save();
  c.beginPath();
  c.rect(ox, oy, CELDA, CELDA);
  c.clip();
  const ciega = fila === ATLAS_FACHADA.abajo && columna === ATLAS_FACHADA.ciega.columna;
  panete(c, ox, oy, r, rug, fila !== ATLAS_FACHADA.arriba && !ciega);
  if (fila === ATLAS_FACHADA.arriba) {
    ventana(c, rug, ox, oy, r);
    vestir(c, rug, ox, oy, columna, r);
  } else if (fila === ATLAS_FACHADA.abajo) {
    if (!ciega) {
      // Un zócalo de piedra oscura de medio metro, con el barro que salpica la calle.
      const zocalo = Math.round(CELDA * (0.5 / 2.9));
      c.fillStyle = '#46423c';
      c.fillRect(ox, oy + CELDA - zocalo, CELDA, zocalo);
      c.fillStyle = 'rgba(0,0,0,0.5)';
      for (let x = 0; x < CELDA; x += 64) c.fillRect(ox + x, oy + CELDA - zocalo, 1.5, zocalo);
      c.fillStyle = 'rgba(200,190,170,0.16)';
      c.fillRect(ox, oy + CELDA - zocalo, CELDA, 2);
      granular(c, ox, oy + CELDA - zocalo, CELDA, zocalo, 500, 0.18, r);
      rug.fillStyle = gris(0.5);
      rug.fillRect(ox, oy + CELDA - zocalo, CELDA, zocalo);
    }
    if (columna === 0) ventana(c, rug, ox, oy, r);
    else if (columna === 1) {
      const trazo: [number, number][] = [[ox + 40, oy + 150]];
      for (let i = 0; i < 10; i++) trazo.push([trazo[i][0] + 13 + r() * 8, oy + 122 + r() * 52]);
      aerosol(c, trazo, '30,40,58', 6, r);
      aerosol(c, trazo.slice(2, 9).map(([x, y]) => [x + 3, y + 26] as const), '96,28,24', 4, r);
    }
  } else if (columna < 3) {
    // Los locales de la cuadra, cerrados a esta hora: dos cortinas y un portón de garaje.
    cortinaMetalica(c, rug, ox, oy, ([[92, 98, 100], [74, 88, 82], [104, 88, 66]] as const)[columna], r);
    if (columna === 0) {
      const trazo: [number, number][] = [[ox + 42, oy + 176]];
      for (let i = 0; i < 12; i++) trazo.push([trazo[i][0] + 10 + r() * 7, oy + 128 + r() * 66]);
      aerosol(c, trazo, '186,178,160', 9, r);
      aerosol(c, trazo, '24,42,74', 5, r);
    } else if (columna === 2) {
      c.fillStyle = 'rgba(0,0,0,0.7)';
      c.fillRect(ox + 127, oy + LOCAL.y0, 3, CELDA);
    }
  } else {
    // Una puerta de lámina, y al lado su ventana con reja.
    c.fillStyle = '#3c4138';
    c.fillRect(ox + 30, oy + 72, 76, CELDA - 72);
    c.strokeStyle = 'rgba(0,0,0,0.6)';
    c.lineWidth = 2;
    for (const y of [86, 166]) c.strokeRect(ox + 40, oy + y, 56, 68);
    c.fillStyle = '#9a8a58';
    c.fillRect(ox + 94, oy + 160, 6, 9);
    c.fillStyle = '#15171a';
    c.fillRect(ox + 142, oy + 84, 84, 82);
    c.fillStyle = '#5d5b55';
    for (let x = 142; x <= 226; x += 12) c.fillRect(ox + x, oy + 80, 2.5, 90);
    for (const y of [84, 124, 166]) c.fillRect(ox + 138, oy + y, 92, 2.5);
    rug.fillStyle = gris(0.4);
    rug.fillRect(ox + 142, oy + 84, 84, 82);
  }
  c.restore();
}

// ---------------------------------------------------------------- el muro y lo que tiene pegado

/** Una repetición del muro del lote, en metros. */
export const MURO = { ancho: 8, alto: 2.4 } as const;

/** Ladrillo viejo, medio cubierto por un pañete que se cae; hollín arriba, musgo abajo. Empalma consigo mismo a los lados. */
function muroViejo(c: CanvasRenderingContext2D, rug: CanvasRenderingContext2D, W: number, H: number): void {
  const r = azar(4207);
  hiladas(c, 0, 0, W, H, 32, 10, r);
  rug.fillStyle = gris(0.88);
  rug.fillRect(0, 0, W, H);
  granular(c, 0, 0, W, H, 9000, 0.16, r);
  // El pañete que queda: pedazos grandes, con su borde en sombra. Cada uno, también corrido un ancho: así empalma.
  for (let i = 0; i < 11; i++) {
    const [x, y, rx, ry] = [r() * W, r() * H * 0.95, 60 + r() * 130, 34 + r() * 74];
    const semilla = Math.floor(r() * 1e6);
    const tono = 104 + r() * 22;
    for (const dx of [-W, 0, W]) {
      parche(c, x + dx, y + 3, rx, ry, azar(semilla));
      c.fillStyle = 'rgba(12,10,9,0.55)';
      c.fill();
      parche(c, x + dx, y, rx, ry, azar(semilla));
      c.fillStyle = `rgb(${Math.round(tono)},${Math.round(tono * 0.95)},${Math.round(tono * 0.85)})`;
      c.fill();
    }
  }
  granular(c, 0, 0, W, H, 7000, 0.12, r);
  manchar(c, 60, 0, W - 120, H, 14, 'rgba(30,26,22,0.5)', r);
  for (let i = 0; i < 9; i++) agrietar(c, 40 + r() * (W - 80), r() * H * 0.4, 8 + Math.floor(r() * 12), r);
  // El agua del borde de arriba, y lo verde de abajo.
  for (let i = 0; i < 90; i++) escurrir(c, r() * W, 0, 2 + r() * 13, H * (0.15 + r() * 0.8), '18,16,14', 0.16 + r() * 0.3);
  escurrir(c, 0, 0, W, H * 0.16, '14,13,12', 0.62);
  const musgo = c.createLinearGradient(0, H * 0.62, 0, H);
  musgo.addColorStop(0, 'rgba(24,30,17,0)');
  musgo.addColorStop(1, 'rgba(24,30,17,0.82)');
  c.fillStyle = musgo;
  c.fillRect(0, H * 0.62, W, H * 0.38);
}

/** Los letreros y pegotes de la calle: dónde queda cada uno en su lienzo (px de un lienzo de 1024 × 512). */
export const AVISOS = {
  nombre: [0, 0, 1024, 92],
  obra: [4, 100, 372, 248],
  grafiti: [388, 100, 632, 148],
  afiches: [4, 360, 372, 148],
  local0: [388, 256, 632, 78],
  local1: [388, 342, 632, 78],
  local2: [388, 428, 632, 78],
} as const;
export type Aviso = keyof typeof AVISOS;

/** Lo que dicen: lo pone el mapa del piso. */
export interface TextosAvisos {
  /** Las letras sobre la entrada; un guion bajo es una que se cayó. */
  nombre: string;
  /** El aviso de la obra: título, renglones y firma. */
  obra: readonly string[];
  grafiti: string;
  /** Los letreros de los locales de la cuadra (hasta tres). */
  locales: readonly string[];
}

/** Escribo centrado en (x, y), encogido si no cabe en `ancho`. */
function escribir(c: CanvasRenderingContext2D, texto: string, x: number, y: number, ancho: number, letra: string, px: number): void {
  c.font = `${letra} ${px}px "Arial Narrow", Arial, sans-serif`;
  const largo = c.measureText(texto).width;
  c.save();
  c.translate(x, y);
  if (largo > ancho) c.scale(ancho / largo, 1);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(texto, 0, 0);
  c.restore();
}

function pintarAvisos(c: CanvasRenderingContext2D, t: TextosAvisos): void {
  const r = azar(613);
  // El nombre del edificio: letras de lámina, separadas. La que se cayó dejó su sombra limpia y dos huecos.
  {
    const [x, y, w, h] = AVISOS.nombre;
    const paso = w / t.nombre.length;
    [...t.nombre].forEach((letra, i) => {
      const cx = x + paso * (i + 0.5);
      const cy = y + h / 2 + (r() - 0.5) * 3;
      if (letra === '_') {
        c.fillStyle = 'rgba(20,18,15,0.85)';
        for (const dy of [-20, 18]) c.fillRect(cx - 2, cy + dy, 4, 4);
        return;
      }
      c.fillStyle = 'rgba(12,10,8,0.8)';
      escribir(c, letra, cx + 4, cy + 5, paso * 1.1, 'bold', 78);
      c.fillStyle = '#d6ccb2';
      escribir(c, letra, cx, cy, paso * 1.1, 'bold', 78);
      if (letra !== ' ') escurrir(c, cx - 4 + r() * 8, cy + 26, 5, 20, '80,44,22', 0.8);
    });
  }
  // El aviso de la obra: lámina blanca con la franja de peligro.
  {
    const [x, y, w, h] = AVISOS.obra;
    c.fillStyle = '#b9b4a6';
    c.fillRect(x, y, w, h);
    c.fillStyle = '#c08a1e';
    c.fillRect(x, y, w, 74);
    c.fillStyle = '#14120f';
    escribir(c, t.obra[0] ?? '', x + w / 2, y + 40, w - 30, 'bold', 64);
    const renglones = t.obra.slice(1, -1);
    renglones.forEach((s, i) => escribir(c, s, x + w / 2, y + 104 + i * 40, w - 34, 'bold', 36));
    escribir(c, t.obra.at(-1) ?? '', x + w / 2, y + h - 22, w - 40, 'normal', 20);
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    manchar(c, x, y, w, h, 7, 'rgba(60,40,24,0.42)', r);
    for (let i = 0; i < 12; i++) escurrir(c, x + r() * w, y + r() * 40, 3 + r() * 6, 80 + r() * 150, '58,36,20', 0.35);
    c.restore();
  }
  // Lo que alguien pintó en el muro de enfrente, y ya casi no se lee.
  {
    const [x, y, w, h] = AVISOS.grafiti;
    c.save();
    c.translate(x + w / 2, y + h / 2);
    c.rotate(-0.025);
    for (const [grosor, alfa] of [[13, 0.12], [6, 0.55]] as const) {
      c.strokeStyle = `rgba(20,19,22,${alfa})`;
      c.lineWidth = grosor;
      c.lineJoin = 'round';
      c.font = 'bold 78px "Segoe Print", "Comic Sans MS", cursive, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const ancho = c.measureText(t.grafiti).width;
      c.save();
      c.scale(Math.min(1, (w - 40) / ancho), 1);
      c.strokeText(t.grafiti, 0, 0);
      c.fillStyle = `rgba(20,19,22,${alfa})`;
      c.fillText(t.grafiti, 0, 0);
      c.restore();
    }
    c.restore();
    for (let i = 0; i < 16; i++) escurrir(c, x + 40 + r() * (w - 80), y + h * 0.55, 2.5, 20 + r() * 40, '20,19,22', 0.5);
    // Alguien lo quiso borrar; y la lluvia, también.
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 900; i++) c.fillRect(x + r() * w, y + r() * h, 1 + r() * 4, 1 + r() * 2);
    manchar(c, x, y, w, h, 9, 'rgba(0,0,0,0.6)', r);
    c.globalCompositeOperation = 'source-over';
  }
  // Afiches arrancados: papel sobre papel. No anuncian nada que se pueda leer.
  {
    const [x, y, w, h] = AVISOS.afiches;
    for (let i = 0; i < 3; i++) {
      const [ax, aw] = [x + 6 + (i * w) / 3, w / 3 - 14];
      const color = ([[128, 116, 92], [96, 104, 104], [122, 82, 62]] as const)[i];
      c.save();
      c.beginPath();
      c.moveTo(ax, y + 4);
      c.lineTo(ax + aw, y + 6);
      for (let k = 0; k <= 8; k++) c.lineTo(ax + aw - (aw * k) / 8, y + h - 14 - r() * 34);
      c.closePath();
      c.clip();
      c.fillStyle = `rgb(${color.join(',')})`;
      c.fillRect(ax, y, aw, h);
      c.fillStyle = 'rgba(26,22,18,0.75)';
      c.fillRect(ax + 12, y + 18, aw - 24, 13);
      c.fillRect(ax + 24, y + 36, aw - 48, 7);
      c.beginPath();
      c.arc(ax + aw / 2, y + 78, 24, 0, Math.PI * 2);
      c.fill();
      manchar(c, ax, y, aw, h, 6, 'rgba(24,20,16,0.45)', r);
      granular(c, ax, y, aw, h, 300, 0.2, r);
      c.restore();
    }
  }
  // Los letreros de los locales.
  t.locales.slice(0, 3).forEach((texto, i) => {
    const [x, y, w, h] = AVISOS[`local${i}` as Aviso];
    const [fondo, letra] = ([['#5b2420', '#c9bfa6'], ['#23414a', '#c4c0ae'], ['#b3a988', '#2a2622']] as const)[i];
    c.fillStyle = fondo;
    c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(0,0,0,0.5)';
    c.lineWidth = 5;
    c.strokeRect(x + 2, y + 2, w - 4, h - 4);
    c.fillStyle = letra;
    escribir(c, texto, x + w / 2, y + h / 2 + 2, w - 60, 'bold', 52);
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    manchar(c, x, y, w, h, 9, 'rgba(18,15,12,0.55)', r);
    for (let k = 0; k < 10; k++) escurrir(c, x + r() * w, y, 3 + r() * 8, h, '24,20,16', 0.35);
    c.restore();
  });
}

// ---------------------------------------------------------------- las piezas

export type PiezaExterior = 'fachada' | 'muro' | 'avisos' | 'asfalto' | 'anden' | 'valla' | 'halo';

/** Cómo se pinta: la escala (1: 256 px por módulo de fachada) y lo que dicen los letreros. */
export interface Pintura {
  escala: number;
  textos?: TextosAvisos;
}

/** La escala según el tamaño de las texturas del perfil de calidad (256 baja, 512 media, 1024 alta). */
export function escalaExterior(tamano: number): number {
  return tamano <= 256 ? 1 : tamano <= 512 ? 1.5 : 2;
}

/** La clave con que queda guardada cada pieza (LienzosGuardados). */
export const claveExterior = (pieza: PiezaExterior, { escala }: Pintura) => `exterior:${pieza}:${escala}`;

/** Cada pieza, pintada: sus lienzos (el color y, si tiene, la rugosidad). */
export const PIEZAS_EXTERIOR: Record<PiezaExterior, (p: Pintura) => HTMLCanvasElement[]> = {
  fachada: ({ escala }) => {
    const [lc, c] = lienzo(CELDA * ATLAS_FACHADA.columnas, CELDA * ATLAS_FACHADA.filas, escala);
    const [lr, rug] = lienzo(CELDA * ATLAS_FACHADA.columnas, CELDA * ATLAS_FACHADA.filas);
    const r = azar(7331);
    for (let fila = 0; fila < ATLAS_FACHADA.filas; fila++) for (let col = 0; col < ATLAS_FACHADA.columnas; col++) variante(c, rug, col, fila, r);
    return [lc, lr];
  },
  muro: ({ escala }) => {
    const [W, H] = [1024, Math.round((1024 * MURO.alto) / MURO.ancho)];
    const [lc, c] = lienzo(W, H, escala / 1.5);
    const [lr, rug] = lienzo(128, 64);
    muroViejo(c, rug, W, H);
    return [lc, lr];
  },
  avisos: ({ escala, textos }) => {
    const [l, c] = lienzo(1024, 512, escala / 1.5);
    if (textos) pintarAvisos(c, textos);
    return [l];
  },
  asfalto: () => {
    const [lc, c] = lienzo(T, T);
    const [lr, rug] = lienzo(T, T);
    const r = azar(77);
    c.fillStyle = '#37383b';
    c.fillRect(0, 0, T, T);
    manchar(c, 0, 0, T, T, 14, 'rgba(66,63,59,0.35)', r);
    manchar(c, 0, 0, T, T, 6, 'rgba(14,14,16,0.5)', r);
    granular(c, 0, 0, T, T, 9000, 0.16, r);
    rug.fillStyle = gris(0.62);
    rug.fillRect(0, 0, T, T);
    // Grietas: quebradas y finas, más gruesas a trechos, con ramas (y algo más lisas: guardan agua).
    c.lineCap = 'round';
    const grieta = (x: number, y: number, ang: number, pasos: number, grueso: number) => {
      const rumbo = ang;
      for (let j = 0; j < pasos; j++) {
        ang = rumbo + (r() - 0.5) * 1.7;
        const largo = 4 + r() * 7;
        const [x1, y1] = [x + Math.cos(ang) * largo, y + Math.sin(ang) * largo];
        for (const [q, color, ancho] of [[c, 'rgba(9,9,10,0.78)', grueso * (0.55 + r() * 0.8)], [rug, gris(0.34), 3]] as const) {
          q.strokeStyle = color;
          q.lineWidth = ancho;
          q.beginPath();
          q.moveTo(x, y);
          q.lineTo(x1, y1);
          q.stroke();
        }
        [x, y] = [x1, y1];
        if (grueso > 1 && r() < 0.16) grieta(x, y, rumbo + (r() < 0.5 ? -1 : 1) * (0.6 + r() * 0.8), 4 + Math.floor(r() * 7), grueso * 0.6);
      }
    };
    for (let i = 0; i < 7; i++) grieta(r() * T, r() * T, r() * Math.PI * 2, 16 + Math.floor(r() * 16), 1.3 + r());
    // Parches de reparación: un rectángulo más negro y más liso, con su orilla de brea. (Los charcos los pone el sombreador, en el
    // mundo: aquí se repetirían cada cuatro metros.)
    for (let i = 0; i < 3; i++) {
      const [x, y, w, h] = [20 + r() * (T - 190), 20 + r() * (T - 150), 60 + r() * 110, 40 + r() * 80];
      c.fillStyle = 'rgba(17,17,19,0.55)';
      c.fillRect(x, y, w, h);
      c.strokeStyle = 'rgba(6,6,7,0.75)';
      c.lineWidth = 3;
      c.strokeRect(x, y, w, h);
      granular(c, x, y, w, h, 500, 0.14, r);
      rug.fillStyle = gris(0.42);
      rug.fillRect(x, y, w, h);
    }
    return [lc, lr];
  },
  anden: () => {
    const [lc, c] = lienzo(T, T);
    const [lr, rug] = lienzo(T, T);
    const r = azar(1301);
    const n = 5;
    const lado = T / n;
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const tono = 88 + Math.floor(r() * 26);
        c.fillStyle = `rgb(${tono},${tono - 3},${tono - 7})`;
        c.fillRect(i * lado, j * lado, lado, lado);
        rug.fillStyle = gris(0.7 + r() * 0.15);
        rug.fillRect(i * lado, j * lado, lado, lado);
      }
    }
    granular(c, 0, 0, T, T, 6000, 0.14, r);
    manchar(c, 0, 0, T, T, 10, 'rgba(25,24,22,0.4)', r);
    c.fillStyle = 'rgba(20,19,18,0.9)';
    rug.fillStyle = gris(0.2);
    for (let k = 0; k <= n; k++) {
      c.fillRect(k * lado - 2, 0, 4, T);
      c.fillRect(0, k * lado - 2, T, 4);
      rug.fillRect(k * lado - 3, 0, 6, T);
      rug.fillRect(0, k * lado - 3, T, 6);
    }
    // Una tableta partida.
    c.strokeStyle = 'rgba(15,14,13,0.9)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(lado * 2 + 8, lado * 3 + 4);
    c.lineTo(lado * 2 + 40, lado * 3 + 50);
    c.lineTo(lado * 3 - 6, lado * 3 + 70);
    c.stroke();
    return [lc, lr];
  },
  valla: () => {
    const [l, c] = lienzo(256, 64);
    const r = azar(9);
    c.fillStyle = '#c9c4b8';
    c.fillRect(0, 0, 256, 64);
    c.fillStyle = '#b4521e';
    for (let x = -64; x < 256 + 64; x += 48) {
      c.beginPath();
      c.moveTo(x, 64);
      c.lineTo(x + 24, 64);
      c.lineTo(x + 24 + 64, 0);
      c.lineTo(x + 64, 0);
      c.closePath();
      c.fill();
    }
    manchar(c, 0, 0, 256, 64, 8, 'rgba(30,26,20,0.45)', r);
    granular(c, 0, 0, 256, 64, 900, 0.18, r);
    return [l];
  },
  halo: () => {
    const [lh, c] = lienzo(128, 128);
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.12, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.12)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    return [lh];
  },
};
