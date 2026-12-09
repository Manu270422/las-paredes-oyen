// Aquí pinto las texturas de afuera del edificio (C4: la calle): la fachada, el asfalto mojado, el andén, la valla de
// obra y el halo de los faroles. Van con el lienzo 2D (rectángulos, degradados, trazos), no píxel por píxel como las
// recetas de adentro: afuera todo se ve de lejos, de noche y entre la niebla, y pintarlas así tarda milisegundos.
// Quedan guardadas (LienzosGuardados): si el piso se vuelve a armar, solo se suben otra vez a la GPU.
//
// Cada superficie trae dos lienzos: el color y la rugosidad (en gris: negro = espejo, blanco = mate). La rugosidad es
// lo que hace que el asfalto se vea MOJADO sin reflejos reales: los charcos casi no tienen, y el farol brilla en ellos.
import { CanvasTexture, NoColorSpace, RepeatWrapping, SRGBColorSpace } from 'three';
import { lienzosGuardados } from './LienzosGuardados';

/** El atlas de la fachada: cada celda es un módulo (el ancho entre dos columnas y el alto de un piso). */
export const ATLAS_FACHADA = {
  columnas: 4,
  filas: 2,
  /** Fila 0: los pisos de arriba (4 ventanas distintas). Fila 1: la planta baja (con reja, lisa, con bajante, ciega). */
  arriba: 0,
  abajo: 1,
  /** La celda de muro sin nada (planta baja, columna 3): costados, remates y edificios vecinos. */
  ciega: { columna: 3, fila: 1 },
} as const;

/** Píxeles de cada celda del atlas (cuadrada, aunque el módulo mida 2.6 × 2.9 m: se estira al pegarla). */
const CELDA = 256;

export interface TexturasSuperficie {
  color: CanvasTexture;
  rugosidad: CanvasTexture;
}

/** Un generador determinista: la misma fachada cada vez (y en cada dispositivo). */
function azar(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function lienzo(ancho: number, alto: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const l = document.createElement('canvas');
  l.width = ancho;
  l.height = alto;
  const c = l.getContext('2d');
  if (!c) throw new Error('No pude crear un contexto 2D para las texturas de afuera.');
  return [l, c];
}

function textura(l: HTMLCanvasElement, esColor: boolean, anisotropia: number, repetir: boolean): CanvasTexture {
  const t = new CanvasTexture(l);
  if (repetir) {
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
  }
  t.anisotropy = anisotropia;
  t.colorSpace = esColor ? SRGBColorSpace : NoColorSpace;
  t.needsUpdate = true;
  return t;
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

/** El pañete de una celda: gris cálido, poro, chorreones de lluvia desde arriba y la placa de entrepiso abajo. */
function panete(c: CanvasRenderingContext2D, ox: number, oy: number, r: () => number, rug: CanvasRenderingContext2D): void {
  c.fillStyle = '#5c574f';
  c.fillRect(ox, oy, CELDA, CELDA);
  manchar(c, ox, oy, CELDA, CELDA, 6, 'rgba(30,26,22,0.35)', r);
  granular(c, ox, oy, CELDA, CELDA, 900, 0.12, r);
  // Chorreones: franjas verticales más oscuras que bajan desde las ventanas y la placa.
  for (let i = 0; i < 9; i++) {
    const x = ox + r() * CELDA;
    const largo = CELDA * (0.25 + r() * 0.6);
    const g = c.createLinearGradient(0, oy, 0, oy + largo);
    g.addColorStop(0, 'rgba(20,18,16,0.32)');
    g.addColorStop(1, 'rgba(20,18,16,0)');
    c.fillStyle = g;
    c.fillRect(x, oy, 2 + r() * 7, largo);
  }
  // La placa de entrepiso: una franja de concreto abajo, con su borde de arriba un poco más claro.
  const placa = Math.round(CELDA * 0.08);
  c.fillStyle = '#4a4640';
  c.fillRect(ox, oy + CELDA - placa, CELDA, placa);
  c.fillStyle = 'rgba(255,255,255,0.08)';
  c.fillRect(ox, oy + CELDA - placa, CELDA, 2);
  rug.fillStyle = gris(0.92);
  rug.fillRect(ox, oy, CELDA, CELDA);
}

/** El hueco de una ventana: el derrame en sombra, el marco de aluminio, el vidrio y el alféizar. */
function ventana(c: CanvasRenderingContext2D, rug: CanvasRenderingContext2D, ox: number, oy: number, x0: number, y0: number, x1: number, y1: number): void {
  const [ax, ay, bx, by] = [ox + x0, oy + y0, ox + x1, oy + y1];
  c.fillStyle = '#16171a';
  c.fillRect(ax - 5, ay - 5, bx - ax + 10, by - ay + 10);
  const vidrio = c.createLinearGradient(ax, ay, bx, by);
  vidrio.addColorStop(0, '#1d232b');
  vidrio.addColorStop(0.55, '#0d1014');
  vidrio.addColorStop(1, '#151a20');
  c.fillStyle = vidrio;
  c.fillRect(ax, ay, bx - ax, by - ay);
  c.strokeStyle = '#4b4e52';
  c.lineWidth = 4;
  c.strokeRect(ax, ay, bx - ax, by - ay);
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo((ax + bx) / 2, ay);
  c.lineTo((ax + bx) / 2, by);
  c.moveTo(ax, ay + (by - ay) * 0.3);
  c.lineTo(bx, ay + (by - ay) * 0.3);
  c.stroke();
  // El alféizar: una repisa clara que gotea.
  c.fillStyle = '#6b665d';
  c.fillRect(ax - 9, by + 4, bx - ax + 18, 6);
  // El vidrio casi no tiene rugosidad: el farol se refleja en él.
  rug.fillStyle = gris(0.12);
  rug.fillRect(ax, ay, bx - ax, by - ay);
  rug.fillStyle = gris(0.55);
  rug.fillRect(ax - 9, by + 4, bx - ax + 18, 6);
}

/** Cada variante del atlas: lo que hay en el hueco de la ventana (o en el muro). */
function variante(c: CanvasRenderingContext2D, rug: CanvasRenderingContext2D, columna: number, fila: number, r: () => number): void {
  const ox = columna * CELDA;
  const oy = fila * CELDA;
  panete(c, ox, oy, r, rug);
  // La ventana: 1.3 m de ancho (la mitad del módulo) y 1.25 m de alto, con el alféizar a 0.95 m del piso.
  const x0 = 64;
  const x1 = 192;
  const y1 = Math.round(CELDA * (1 - 0.95 / 2.9));
  const y0 = y1 - Math.round(CELDA * (1.25 / 2.9));
  if (fila === ATLAS_FACHADA.arriba) {
    ventana(c, rug, ox, oy, x0, y0, x1, y1);
    if (columna === 0) {
      // Cortina vieja, corrida a medias.
      c.fillStyle = 'rgba(70,58,40,0.85)';
      c.fillRect(ox + x0 + 4, oy + y0 + 4, (x1 - x0) * 0.55, y1 - y0 - 8);
      c.strokeStyle = 'rgba(30,24,16,0.6)';
      c.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const x = ox + x0 + 10 + i * 11;
        c.beginPath();
        c.moveTo(x, oy + y0 + 4);
        c.lineTo(x + 2, oy + y1 - 4);
        c.stroke();
      }
      rug.fillStyle = gris(0.8);
      rug.fillRect(ox + x0 + 4, oy + y0 + 4, (x1 - x0) * 0.55, y1 - y0 - 8);
    } else if (columna === 2) {
      // Vidrio roto: un hueco negro con astillas claras alrededor (y ahí no hay vidrio que brille).
      const hueco = (ctx: CanvasRenderingContext2D) => {
        ctx.beginPath();
        ctx.moveTo(ox + 120, oy + y0 + 20);
        ctx.lineTo(ox + 160, oy + y0 + 34);
        ctx.lineTo(ox + 150, oy + y0 + 70);
        ctx.lineTo(ox + 176, oy + y1 - 16);
        ctx.lineTo(ox + 110, oy + y1 - 10);
        ctx.lineTo(ox + 102, oy + y0 + 50);
        ctx.closePath();
      };
      hueco(c);
      c.fillStyle = '#050506';
      c.fill();
      c.strokeStyle = 'rgba(160,175,190,0.35)';
      c.lineWidth = 1.5;
      c.stroke();
      hueco(rug);
      rug.fillStyle = gris(1);
      rug.fill();
    } else if (columna === 3) {
      // Tapiada con tablas.
      c.fillStyle = '#3a2c20';
      for (let i = 0; i < 4; i++) {
        c.save();
        c.translate(ox + (x0 + x1) / 2, oy + y0 + 18 + i * 26);
        c.rotate((r() - 0.5) * 0.18);
        c.fillRect(-(x1 - x0) / 2 - 8, -9, x1 - x0 + 16, 18);
        c.restore();
      }
      rug.fillStyle = gris(0.85);
      rug.fillRect(ox + x0 - 8, oy + y0, x1 - x0 + 16, y1 - y0);
    }
    return;
  }
  // Columna 3: ciega (sin nada más). Se usa en costados, esquinas y remates de cualquier piso: sin zócalo.
  if (columna === ATLAS_FACHADA.ciega.columna) return;
  // El resto de la planta baja: un zócalo de piedra oscura de medio metro.
  const zocalo = Math.round(CELDA * (0.5 / 2.9));
  c.fillStyle = '#34312d';
  c.fillRect(ox, oy + CELDA - zocalo, CELDA, zocalo);
  granular(c, ox, oy + CELDA - zocalo, CELDA, zocalo, 300, 0.15, r);
  rug.fillStyle = gris(0.6);
  rug.fillRect(ox, oy + CELDA - zocalo, CELDA, zocalo);
  if (columna === 0) {
    // Ventana con reja: barrotes verticales delante del vidrio.
    ventana(c, rug, ox, oy, x0, y0, x1, y1);
    c.fillStyle = '#1b1b1c';
    for (let x = x0 - 4; x <= x1 + 4; x += 14) c.fillRect(ox + x, oy + y0 - 8, 4, y1 - y0 + 16);
    c.fillRect(ox + x0 - 8, oy + y0 - 8, x1 - x0 + 16, 4);
    c.fillRect(ox + x0 - 8, oy + y1 + 4, x1 - x0 + 16, 4);
  } else if (columna === 2) {
    // La bajante del agua lluvia, con su abrazadera.
    c.fillStyle = '#2b2d2f';
    c.fillRect(ox + 200, oy, 12, CELDA);
    c.fillStyle = '#1a1b1c';
    for (let y = 30; y < CELDA; y += 70) c.fillRect(ox + 196, oy + y, 20, 4);
    rug.fillStyle = gris(0.35);
    rug.fillRect(ox + 200, oy, 12, CELDA);
  } else if (columna === 1) {
    // Liso, con un grafiti viejo y borrado a medias.
    c.strokeStyle = 'rgba(25,30,38,0.55)';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    let x = ox + 40;
    let y = oy + 150;
    c.moveTo(x, y);
    for (let i = 0; i < 9; i++) {
      x += 16 + r() * 8;
      y = oy + 130 + r() * 50;
      c.lineTo(x, y);
    }
    c.stroke();
  }
}

/** El atlas de la fachada (color y rugosidad), con sus 8 módulos. */
export function texturasFachada(anisotropia: number): TexturasSuperficie {
  const [color, rugosidad] = lienzosGuardados('exterior:fachada', () => {
    const [lc, c] = lienzo(CELDA * ATLAS_FACHADA.columnas, CELDA * ATLAS_FACHADA.filas);
    const [lr, rug] = lienzo(CELDA * ATLAS_FACHADA.columnas, CELDA * ATLAS_FACHADA.filas);
    const r = azar(7331);
    for (let fila = 0; fila < ATLAS_FACHADA.filas; fila++) for (let col = 0; col < ATLAS_FACHADA.columnas; col++) variante(c, rug, col, fila, r);
    return [lc, lr];
  });
  return { color: textura(color, true, anisotropia, false), rugosidad: textura(rugosidad, false, anisotropia, false) };
}

/** Las coordenadas (u0, v0, u1, v1) de una celda del atlas, con medio píxel de margen para que no sangre la vecina. */
export function celdaAtlas(columna: number, fila: number): [number, number, number, number] {
  const W = CELDA * ATLAS_FACHADA.columnas;
  const H = CELDA * ATLAS_FACHADA.filas;
  const m = 1;
  const u0 = (columna * CELDA + m) / W;
  const u1 = ((columna + 1) * CELDA - m) / W;
  // El lienzo va de arriba abajo; la textura, de abajo arriba (flipY).
  const v1 = 1 - (fila * CELDA + m) / H;
  const v0 = 1 - ((fila + 1) * CELDA - m) / H;
  return [u0, v0, u1, v1];
}

// ---------------------------------------------------------------- el piso de afuera

/** El asfalto mojado: agregado, grietas selladas con brea y charcos (casi espejo). Una repetición: 4 × 4 m. */
export function texturasAsfalto(anisotropia: number): TexturasSuperficie {
  const T = 512;
  const [color, rugosidad] = lienzosGuardados('exterior:asfalto', () => {
    const [lc, c] = lienzo(T, T);
    const [lr, rug] = lienzo(T, T);
    const r = azar(77);
    c.fillStyle = '#202124';
    c.fillRect(0, 0, T, T);
    manchar(c, 0, 0, T, T, 14, 'rgba(48,46,44,0.35)', r);
    granular(c, 0, 0, T, T, 9000, 0.16, r);
    rug.fillStyle = gris(0.62);
    rug.fillRect(0, 0, T, T);
    // Grietas: caminos que se tuercen, rellenos de brea (más oscura y más lisa).
    c.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      let x = r() * T;
      let y = r() * T;
      c.beginPath();
      rug.beginPath();
      c.moveTo(x, y);
      rug.moveTo(x, y);
      let ang = r() * Math.PI * 2;
      for (let j = 0; j < 14; j++) {
        ang += (r() - 0.5) * 1.1;
        x += Math.cos(ang) * 14;
        y += Math.sin(ang) * 14;
        c.lineTo(x, y);
        rug.lineTo(x, y);
      }
      c.strokeStyle = 'rgba(8,8,9,0.8)';
      c.lineWidth = 3 + r() * 3;
      c.stroke();
      rug.strokeStyle = gris(0.25);
      rug.lineWidth = 6;
      rug.stroke();
    }
    // Charcos: más oscuros y casi sin rugosidad. Los bordes, difusos.
    for (let i = 0; i < 6; i++) {
      const cx = r() * T;
      const cy = r() * T;
      const rx = 30 + r() * 70;
      const ry = rx * (0.4 + r() * 0.5);
      for (const [ctx, colorBorde, colorCentro] of [
        [c, 'rgba(14,15,17,0)', 'rgba(14,15,17,0.75)'],
        [rug, 'rgba(158,158,158,0)', 'rgba(14,14,14,1)'],
      ] as const) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ry / rx);
        const g = ctx.createRadialGradient(0, 0, rx * 0.35, 0, 0, rx);
        g.addColorStop(0, colorCentro);
        g.addColorStop(1, colorBorde);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    return [lc, lr];
  });
  return { color: textura(color, true, anisotropia, true), rugosidad: textura(rugosidad, false, anisotropia, true) };
}

/** El andén: tabletas de concreto de 40 cm, cada una de su tono, con sus juntas (que guardan agua). Repite cada 2 m. */
export function texturasAnden(anisotropia: number): TexturasSuperficie {
  const T = 512;
  const [color, rugosidad] = lienzosGuardados('exterior:anden', () => {
    const [lc, c] = lienzo(T, T);
    const [lr, rug] = lienzo(T, T);
    const r = azar(1301);
    const n = 5;
    const lado = T / n;
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const tono = 78 + Math.floor(r() * 22);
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
  });
  return { color: textura(color, true, anisotropia, true), rugosidad: textura(rugosidad, false, anisotropia, true) };
}

/** La valla de obra: franjas naranja y blanco en diagonal, sucias. */
export function texturaValla(anisotropia: number): CanvasTexture {
  const [color] = lienzosGuardados('exterior:valla', () => {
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
  });
  return textura(color, true, anisotropia, true);
}

/** El halo de una lámpara entre la niebla: un círculo que se desvanece (para un sprite que suma luz). */
export function texturaHalo(): CanvasTexture {
  const [l] = lienzosGuardados('exterior:halo', () => {
    const [lh, c] = lienzo(128, 128);
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.12, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.12)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    return [lh];
  });
  return textura(l, true, 1, false);
}

/** Pinto todo lo de afuera durante la carga (ver PrecalentarPiso): así armar el piso no lo pinta en el momento. */
export function precalentarTexturasExterior(): void {
  texturasFachada(1);
  texturasAsfalto(1);
  texturasAnden(1);
  texturaValla(1);
  texturaHalo();
}
