// Aquí pinto, en un solo lienzo, lo que cuelga y se deja en una casa vieja de Bucaramanga (M18; el 401 es la
// referencia): el Sagrado Corazón, el almanaque de la tienda, las fotos de la familia, el bordado, la carpeta tejida,
// el tapete, los periódicos. Son dibujos míos (nada descargado). Un atlas de 4 x 7 celdas para todo: una textura, un
// material y una llamada de dibujo por cuarto... o por piso. Todo desteñido: de lejos se reconoce, de cerca se perdió.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { crearGenerador } from '../../utilidades/Aleatorio';
import { LETRA_A_MANO } from './LienzoRastro';

/** Las celdas del atlas: [columna, fila] (la fila 0 es la de arriba). */
export const CELDA_CASA = {
  sagradoCorazon: [0, 0],
  almanaque: [1, 0],
  fotoFamilia: [2, 0],
  fotoPareja: [3, 0],
  fotoNino: [0, 1],
  bordado: [1, 1],
  carpeta: [2, 1],
  tapete: [3, 1],
  periodico: [0, 2],
  toalla: [1, 2],
  papeles: [2, 2],
  paisaje: [3, 2],
  /** Colores planos de 4 x 4 para las piezas con cuerpo (ver COLOR_CASA). */
  colores: [0, 3],
  // El 402 (M19).
  dibujoFamilia: [1, 3],
  dibujoCasa: [2, 3],
  cobija: [3, 3],
  // El que grababa las paredes (M24).
  planoPiso: [0, 4],
  etiquetas: [1, 4],
  cubeta: [2, 4],
  // Junto a la puerta del 401 (M25).
  aviso: [3, 4],
  // El cuarto de un niño que no podía hacer ruido (M25).
  cenefa: [0, 5],
  dibujoOreja: [1, 5],
  dibujoBocas: [2, 5],
  dibujoCama: [3, 5],
  laminaOido: [0, 6],
  plana: [1, 6],
  // Un piso clausurado.
  avisoClausura: [2, 6],
  cintaClausura: [3, 6],
} as const;
export type IdCeldaCasa = keyof typeof CELDA_CASA;
/** Cuántas filas tiene el atlas (las columnas son 4). */
const FILAS = 7;

/** Los colores planos: la posición en la celda `colores` y su tono. */
const TONOS = {
  maderaOscura: '#3a2417',
  maderaClara: '#6b482c',
  dorado: '#8a6c34',
  cera: '#b9ad8c',
  vidrioRojo: '#4b1410',
  yeso: '#a9a08d',
  yesoAzul: '#42566e',
  pantufla: '#5b2f35',
  suela: '#1d1815',
  negro: '#0c0a09',
  carne: '#a98468',
  latonViejo: '#6f5b33',
  vidrioVerde: '#27351f',
  acero: '#605d57',
  rojoViejo: '#6e2a22',
  vidrio: '#66736d',
} as const;
export type IdColorCasa = keyof typeof TONOS;
const ORDEN = Object.keys(TONOS) as IdColorCasa[];

/** Las esquinas (u0, v0, u1, v1) de una celda, un poco hacia adentro. */
export function uvCelda(id: IdCeldaCasa): [number, number, number, number] {
  const [c, f] = CELDA_CASA[id];
  const r = 0.004;
  return [c / 4 + r, 1 - (f + 1) / FILAS + r, (c + 1) / 4 - r, 1 - f / FILAS - r];
}

/** El punto del atlas donde está un color plano. */
export function uvColor(id: IdColorCasa): [number, number] {
  const i = ORDEN.indexOf(id);
  const [c, f] = CELDA_CASA.colores;
  return [(c + ((i % 4) + 0.5) / 4) / 4, 1 - (f + (Math.floor(i / 4) + 0.5) / 4) / FILAS];
}

/** Los pinceles de las fotos viejas, en un cuadro de 100 x 100 hacia abajo (también los usa TexturasRecuerdos.ts). */
export function pintorDeFotos(g: CanvasRenderingContext2D) {
  const elipse = (x: number, y: number, rx: number, ry: number, color: string, giro = 0) => {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, rx, ry, giro, 0, Math.PI * 2);
    g.fill();
  };
  const poli = (color: string, ...p: number[]) => {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.fill();
  };
  /** Una persona de foto vieja: ropa, cuello y una cara que el sol borró. */
  const persona = (x: number, y: number, e: number, ropa: string, pelo: string, largo = false) => {
    poli(ropa, x - 15 * e, y + 60 * e, x - 13 * e, y + 20 * e, x - 6 * e, y + 13 * e, x + 6 * e, y + 13 * e, x + 13 * e, y + 20 * e, x + 15 * e, y + 60 * e);
    elipse(x, y - 1.5 * e, (largo ? 10 : 8.4) * e, (largo ? 13 : 10) * e, pelo);
    elipse(x, y + 1 * e, 6.6 * e, 8.6 * e, '#a3947a');
    elipse(x, y + 1.6 * e, 5 * e, 6 * e, 'rgba(190,178,150,0.65)');
  };
  const fondoFoto = (a: string, b: string) => {
    const f = g.createLinearGradient(0, 0, 0, 100);
    f.addColorStop(0, a);
    f.addColorStop(1, b);
    g.fillStyle = f;
    g.fillRect(0, 0, 100, 100);
  };
  return { elipse, poli, persona, fondoFoto };
}

export function pintarCasa(detalle: number): CanvasTexture {
  const T = detalle <= 256 ? 128 : 256;
  const lienzo = document.createElement('canvas');
  lienzo.width = T * 4;
  lienzo.height = T * FILAS;
  const g = lienzo.getContext('2d')!;
  g.fillStyle = '#2a2018';
  g.fillRect(0, 0, T * 4, T * FILAS);
  const azar = crearGenerador(1964);
  const entre = (a: number, b: number) => a + azar() * (b - a);

  /** Dibujo en una celda con coordenadas de 0 a 100 (y hacia abajo) y la envejezco al final. */
  const celda = (id: IdCeldaCasa, pintar: () => void, vejez = 1) => {
    const [c, f] = CELDA_CASA[id];
    g.save();
    g.beginPath();
    g.rect(c * T, f * T, T, T);
    g.clip();
    g.translate(c * T, f * T);
    g.scale(T / 100, T / 100);
    pintar();
    // Los años: manchas pardas, motas y las esquinas más oscuras.
    if (vejez > 0) {
      for (let i = 0; i < 26 * vejez; i++) {
        g.fillStyle = `rgba(70,48,20,${entre(0.02, 0.09)})`;
        g.beginPath();
        g.ellipse(entre(0, 100), entre(0, 100), entre(2, 22), entre(2, 14), entre(0, 3), 0, 7);
        g.fill();
      }
      for (let i = 0; i < 90 * vejez; i++) {
        g.fillStyle = `rgba(40,28,14,${entre(0.1, 0.4)})`;
        g.fillRect(entre(0, 100), entre(0, 100), 0.7, 0.7);
      }
      const borde = g.createRadialGradient(50, 50, 38, 50, 50, 76);
      borde.addColorStop(0, 'rgba(30,20,8,0)');
      borde.addColorStop(1, 'rgba(30,20,8,0.55)');
      g.fillStyle = borde;
      g.fillRect(0, 0, 100, 100);
    }
    g.restore();
  };
  const { elipse, poli, persona, fondoFoto } = pintorDeFotos(g);

  celda('sagradoCorazon', () => {
    const fondo = g.createRadialGradient(50, 34, 4, 50, 40, 70);
    fondo.addColorStop(0, '#9a8450');
    fondo.addColorStop(0.45, '#5b4a2c');
    fondo.addColorStop(1, '#231a12');
    g.fillStyle = fondo;
    g.fillRect(0, 0, 100, 100);
    // Los rayos detrás de la cabeza.
    g.strokeStyle = 'rgba(190,160,90,0.35)';
    g.lineWidth = 0.8;
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2;
      g.beginPath();
      g.moveTo(50 + Math.cos(a) * 17, 30 + Math.sin(a) * 17);
      g.lineTo(50 + Math.cos(a) * 27, 30 + Math.sin(a) * 27);
      g.stroke();
    }
    poli('#6d2b24', 18, 100, 28, 60, 42, 47, 58, 47, 72, 60, 82, 100); // túnica
    poli('#31415a', 12, 100, 24, 62, 40, 50, 36, 100); // manto
    poli('#2c3a52', 88, 100, 76, 62, 60, 50, 74, 100);
    elipse(50, 33, 15, 19, '#2c1c12'); // el pelo
    elipse(50, 32, 9.5, 13, '#9b7654');
    poli('#38241a', 41, 37, 50, 41, 59, 37, 56, 48, 50, 51, 44, 48); // barba
    elipse(46, 30.5, 1.7, 0.9, '#1e130c');
    elipse(54, 30.5, 1.7, 0.9, '#1e130c');
    elipse(50, 66, 11, 10, 'rgba(210,150,60,0.35)');
    elipse(47.4, 64.5, 4, 4.4, '#8c1f16');
    elipse(52.6, 64.5, 4, 4.4, '#8c1f16');
    poli('#8c1f16', 43.6, 66, 56.4, 66, 50, 74);
    poli('#c08a34', 48, 60, 50, 52, 52, 60); // la llama
    poli('#9b7654', 60, 72, 74, 58, 77, 50, 80, 58, 70, 76); // la mano
  });

  celda('almanaque', () => {
    g.fillStyle = '#b5a988';
    g.fillRect(0, 0, 100, 100);
    // La foto de arriba (un paisaje de tarjeta) y el nombre de la tienda.
    g.fillStyle = '#6f8291';
    g.fillRect(6, 5, 88, 26);
    poli('#4c5f4a', 6, 31, 6, 22, 24, 12, 40, 23, 60, 10, 80, 24, 94, 17, 94, 31);
    g.fillStyle = '#5b2018';
    g.font = 'bold 8px serif';
    g.textAlign = 'center';
    g.fillText('MARZO', 50, 44);
    g.fillStyle = '#33291c';
    g.font = '5px serif';
    for (let d = 1; d <= 31; d++) {
      const k = d + 4;
      const x = 13 + (k % 7) * 12.3;
      const y = 54 + Math.floor(k / 7) * 8.4;
      g.fillText(String(d), x, y);
      // Tachó los días... hasta el once.
      if (d <= 11) {
        g.strokeStyle = 'rgba(110,25,18,0.85)';
        g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(x - 3 + entre(-0.6, 0.6), y - 4.4);
        g.lineTo(x + 3 + entre(-0.6, 0.6), y + 0.6);
        g.moveTo(x + 3, y - 4.4 + entre(-0.6, 0.6));
        g.lineTo(x - 3, y + 0.6);
        g.stroke();
      }
    }
  });

  celda('fotoFamilia', () => {
    fondoFoto('#8b7f66', '#574d3b');
    persona(24, 40, 0.95, '#3b3427', '#231c13');
    persona(50, 36, 1.05, '#2a261d', '#1f1810');
    persona(75, 41, 0.92, '#6c6149', '#2a2117', true);
    persona(38, 64, 0.62, '#82765a', '#2a2117');
    persona(62, 65, 0.6, '#4a4233', '#2a2117', true);
  }, 1.4);
  celda('fotoPareja', () => {
    fondoFoto('#7d715a', '#4a4132');
    persona(36, 38, 1.25, '#1f1b15', '#1c160f');
    persona(66, 42, 1.18, '#a89d84', '#2b2217', true);
    poli('rgba(190,180,155,0.5)', 52, 100, 55, 34, 66, 24, 78, 34, 84, 100); // el velo
    persona(66, 42, 1.0, '#a89d84', '#2b2217', true);
  }, 1.4);
  celda('fotoNino', () => {
    fondoFoto('#867a63', '#5a503f');
    persona(50, 42, 1.35, '#6d6350', '#30261a');
    // La foto se mojó: una marea que se comió la esquina.
    elipse(86, 90, 34, 30, 'rgba(178,164,132,0.75)');
    elipse(92, 94, 26, 22, 'rgba(126,104,66,0.6)');
  }, 1.6);

  celda('bordado', () => {
    g.fillStyle = '#a99c7e';
    g.fillRect(0, 0, 100, 100);
    g.strokeStyle = 'rgba(90,78,55,0.25)';
    g.lineWidth = 0.4;
    for (let i = 0; i < 100; i += 2) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 100);
      g.moveTo(0, i);
      g.lineTo(100, i);
      g.stroke();
    }
    g.fillStyle = '#6b2a28';
    g.font = 'italic bold 15px serif';
    g.textAlign = 'center';
    g.fillText('Dios bendiga', 50, 44);
    g.fillText('este hogar', 50, 64);
    for (const [x, y] of [[14, 16], [50, 14], [86, 16], [14, 86], [50, 86], [86, 86]]) {
      for (let k = 0; k < 5; k++) elipse(x + Math.cos(k * 1.256) * 4, y + Math.sin(k * 1.256) * 4, 2.6, 2.6, '#7a3a44');
      elipse(x, y, 1.8, 1.8, '#a8843c');
      elipse(x + 8, y + 3, 3.4, 1.4, '#4c5a38', 0.5);
      elipse(x - 8, y + 3, 3.4, 1.4, '#4c5a38', -0.5);
    }
  });

  // La carpeta de crochet: calada (lo que no es hilo queda transparente).
  {
    const [c, f] = CELDA_CASA.carpeta;
    g.clearRect(c * T, f * T, T, T);
  }
  celda('carpeta', () => {
    g.strokeStyle = '#b3a78b';
    elipse(50, 50, 13, 13, '#b3a78b');
    for (let r = 17; r <= 45; r += 5.6) {
      g.lineWidth = 2.6;
      g.beginPath();
      g.arc(50, 50, r, 0, 7);
      g.stroke();
      const n = Math.round(r * 0.9);
      g.lineWidth = 1.5;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        g.beginPath();
        g.moveTo(50 + Math.cos(a) * (r - 5.6), 50 + Math.sin(a) * (r - 5.6));
        g.lineTo(50 + Math.cos(a + 0.05) * r, 50 + Math.sin(a + 0.05) * r);
        g.stroke();
      }
    }
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      elipse(50 + Math.cos(a) * 46, 50 + Math.sin(a) * 46, 3.4, 3.4, '#a89c80');
    }
  }, 0);

  celda('tapete', () => {
    g.fillStyle = '#4d2a26';
    g.fillRect(0, 0, 100, 100);
    for (const [m, color] of [[4, '#7b6a48'], [8, '#3b2220'], [12, '#6b3a30'], [22, '#4a2f38']] as const) {
      g.fillStyle = color;
      g.fillRect(m, m, 100 - 2 * m, 100 - 2 * m);
    }
    for (let i = 0; i < 9; i++) for (const y of [17, 83]) poli('#8a7650', 12 + i * 9.5, y, 16 + i * 9.5, y - 4, 20 + i * 9.5, y, 16 + i * 9.5, y + 4);
    poli('#7c4a38', 50, 28, 74, 50, 50, 72, 26, 50);
    poli('#392430', 50, 36, 66, 50, 50, 64, 34, 50);
    // El tejido y la parte por donde más se pisó.
    for (let y = 0; y < 100; y += 1.6) {
      g.fillStyle = `rgba(15,8,6,${entre(0.08, 0.25)})`;
      g.fillRect(0, y, 100, 0.8);
    }
    elipse(42, 54, 30, 18, 'rgba(120,104,84,0.3)', 0.3);
    elipse(38, 58, 16, 9, 'rgba(128,112,90,0.35)', 0.3);
  }, 1.4);

  celda('periodico', () => {
    g.fillStyle = '#a59a80';
    g.fillRect(0, 0, 100, 100);
    g.fillStyle = '#2b261e';
    g.fillRect(8, 6, 84, 8);
    g.fillRect(8, 18, 50, 3.4);
    g.fillRect(8, 23, 40, 3.4);
    g.fillStyle = '#5d5545';
    g.fillRect(62, 18, 30, 26);
    elipse(77, 30, 8, 9, '#7d745f');
    for (let col = 0; col < 4; col++)
      for (let y = 32; y < 95; y += 2.3) {
        if (col >= 2 && y < 48) continue;
        g.fillStyle = `rgba(50,44,34,${entre(0.35, 0.7)})`;
        g.fillRect(8 + col * 21.5, y, entre(13, 19), 0.9);
      }
    g.fillStyle = 'rgba(60,50,34,0.35)';
    g.fillRect(49.6, 0, 0.9, 100);
    g.fillRect(0, 49.5, 100, 0.9);
    elipse(70, 74, 26, 20, 'rgba(96,74,38,0.4)', 0.4);
  }, 1.5);

  celda('toalla', () => {
    g.fillStyle = '#77705f';
    g.fillRect(0, 0, 100, 100);
    for (let x = 0; x < 100; x += 1.5) {
      g.fillStyle = `rgba(30,26,18,${entre(0.02, 0.16)})`;
      g.fillRect(x, 0, 0.8, 100);
    }
    g.fillStyle = '#5a3d3c';
    g.fillRect(0, 74, 100, 5);
    g.fillRect(0, 82, 100, 2.4);
    elipse(60, 96, 40, 16, 'rgba(48,40,22,0.5)');
  }, 1.5);

  celda('papeles', () => {
    g.fillStyle = '#b0a486';
    g.fillRect(0, 0, 100, 100);
    g.strokeStyle = 'rgba(38,40,70,0.75)';
    g.lineWidth = 0.9;
    for (let y = 14; y < 92; y += 7) {
      g.beginPath();
      let x = 10;
      g.moveTo(x, y);
      const fin = entre(66, 90);
      while (x < fin) {
        x += entre(1.4, 3.2);
        g.lineTo(x, y + entre(-1.9, 1.5));
        if (azar() < 0.16) g.moveTo((x += 2.6), y);
      }
      g.stroke();
    }
  });

  // El cuadro de la sala: una casa de campo al pie de la montaña, casi perdida bajo el barniz.
  celda('paisaje', () => {
    const cielo = g.createLinearGradient(0, 0, 0, 60);
    cielo.addColorStop(0, '#3b4440');
    cielo.addColorStop(1, '#7b6b48');
    g.fillStyle = cielo;
    g.fillRect(0, 0, 100, 100);
    poli('#2f3a35', 0, 58, 14, 40, 30, 50, 48, 26, 64, 44, 80, 34, 100, 52, 100, 70, 0, 70);
    poli('#393f2a', 0, 66, 30, 58, 62, 64, 100, 57, 100, 100, 0, 100);
    poli('#8d8264', 40, 72, 40, 60, 62, 60, 62, 72);
    poli('#5a2c20', 37, 61, 44, 52, 59, 52, 65, 61);
    g.fillStyle = '#14100c';
    g.fillRect(48, 64, 5, 8);
    g.fillRect(56, 63, 3.6, 3.6);
    poli('#6a5b3c', 49, 72, 53, 72, 66, 100, 38, 100);
    for (const [x, y, r] of [[18, 62, 9], [27, 66, 7], [82, 60, 10], [74, 66, 6]] as const) {
      elipse(x, y, r * 0.8, r, '#222b1d');
      g.fillStyle = '#1b130c';
      g.fillRect(x - 0.7, y + r * 0.6, 1.4, r * 0.9);
    }
  }, 1.8);

  // Los dibujos de Andrés, a crayón (M19). Van después de todo lo demás: el azar de las celdas de antes no cambia.
  const crayon = (color: string, grueso: number, ...p: number[]) => {
    g.strokeStyle = color;
    g.lineCap = 'round';
    for (let pasada = 0; pasada < 2; pasada++) {
      g.lineWidth = grueso * entre(0.7, 1.1);
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i] + entre(-0.9, 0.9), p[i + 1] + entre(-0.9, 0.9));
      g.stroke();
    }
  };
  const hoja = () => {
    g.fillStyle = '#b3aa92';
    g.fillRect(0, 0, 100, 100);
    g.fillStyle = 'rgba(70,90,120,0.28)';
    for (let y = 10; y < 100; y += 9) g.fillRect(0, y, 100, 0.7);
  };
  const monito = (x: number, y: number, e: number, color: string) => {
    g.strokeStyle = color;
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(x, y, 5.5 * e, 0, 7);
    g.stroke();
    crayon(color, 1.8, x, y + 5.5 * e, x, y + 22 * e);
    crayon(color, 1.8, x - 8 * e, y + 12 * e, x + 8 * e, y + 12 * e);
    crayon(color, 1.8, x - 6 * e, y + 34 * e, x, y + 22 * e, x + 6 * e, y + 34 * e);
  };
  // La familia: una mamá, un niño muy pequeño en la esquina, y el más grande, tachado hasta romper la hoja.
  celda('dibujoFamilia', () => {
    hoja();
    monito(34, 38, 1.1, '#5a3f63');
    monito(13, 66, 0.55, '#3d5a3a');
    monito(70, 22, 1.7, '#2a2522');
    for (let i = 0; i < 26; i++) crayon('#17120f', 2.6, entre(48, 60), entre(10, 84), entre(80, 95), entre(10, 84));
  }, 0.7);
  // El edificio: todas las ventanas con su televisor prendido, menos una.
  celda('dibujoCasa', () => {
    hoja();
    crayon('#4a3f38', 2.2, 22, 94, 22, 12, 80, 12, 80, 94, 22, 94);
    for (let f = 0; f < 4; f++)
      for (let c = 0; c < 3; c++) {
        const [x, y] = [28 + c * 17, 18 + f * 18];
        const oscura = f === 1 && c === 1;
        crayon('#4a3f38', 1.5, x, y, x + 12, y, x + 12, y + 11, x, y + 11, x, y);
        for (let k = 0; k < 5; k++) crayon(oscura ? '#14100e' : '#b08a2e', 2.1, x + 2, y + 2 + k * 1.8, x + 10, y + 1.6 + k * 1.8);
      }
  }, 0.7);
  // La cobija de cuadros.
  celda('cobija', () => {
    g.fillStyle = '#4b5564';
    g.fillRect(0, 0, 100, 100);
    for (let i = 0; i < 100; i += 20) {
      g.fillStyle = 'rgba(120,50,42,0.55)';
      g.fillRect(i, 0, 8, 100);
      g.fillRect(0, i, 100, 8);
      g.fillStyle = 'rgba(170,160,130,0.4)';
      g.fillRect(i + 13, 0, 1.6, 100);
      g.fillRect(0, i + 13, 100, 1.6);
    }
    for (let y = 0; y < 100; y += 1.4) {
      g.fillStyle = `rgba(14,12,10,${entre(0.05, 0.2)})`;
      g.fillRect(0, y, 100, 0.7);
    }
    elipse(30, 60, 24, 16, 'rgba(60,44,24,0.35)', 0.4);
  }, 1.4);

  // El plano del piso, a lápiz, visto desde arriba. Los muros están medidos con cuidado; y en medio de dos apartamentos
  // sobra un pedazo que no es de nadie. Lo repasó tanto con el rojo que rompió el papel.
  celda('planoPiso', () => {
    g.fillStyle = '#a89c80';
    g.fillRect(0, 0, 100, 100);
    g.fillStyle = 'rgba(60,80,110,0.2)';
    for (let i = 0; i <= 100; i += 5) {
      g.fillRect(i, 0, 0.4, 100);
      g.fillRect(0, i, 100, 0.4);
    }
    const lapiz = '#37332f';
    const muros: number[][] = [
      [8, 18, 92, 18, 92, 84, 8, 84, 8, 18],
      [8, 50, 92, 50], [8, 57, 92, 57],
      [40, 18, 40, 50], [58, 18, 58, 50],
      [8, 33, 40, 33], [24, 18, 24, 33], [58, 33, 92, 33], [74, 18, 74, 33],
      [30, 57, 30, 84], [70, 57, 70, 84], [50, 72, 50, 84],
    ];
    for (const m of muros) crayon(lapiz, 1.1, ...m);
    // Las cotas: rayitas y números que no se alcanzan a leer.
    for (let i = 0; i < 15; i++) {
      const [x, y] = [entre(12, 84), entre(22, 80)];
      if (x > 36 && x < 62 && y < 54) continue;
      crayon(lapiz, 0.55, x, y, x + entre(2, 7), y + entre(-1, 1));
      crayon(lapiz, 0.55, x, y + 1.8, x + entre(1, 4), y + 1.8);
    }
    for (let i = 0; i < 46; i++) crayon('#7a231b', 1.5, entre(41, 57), entre(20, 48), entre(41, 57), entre(20, 48));
    crayon('#7a231b', 1.4, 49, 12, 49, 17, 46, 14, 49, 17, 52, 14);
    crayon('#7a231b', 1.8, 45, 5, 48, 2.6, 52, 4, 51, 7, 48.6, 8.6, 48.6, 10);
    elipse(80, 74, 11, 11, 'rgba(80,52,24,0.2)');
    elipse(80, 74, 9.4, 9.4, 'rgba(168,156,128,0.55)');
  }, 0.8);

  // Los lomos de los casetes: seis franjas, cada una con su etiqueta escrita a mano. Dos quedaron sin escribir.
  celda('etiquetas', () => {
    g.fillStyle = '#12100e';
    g.fillRect(0, 0, 100, 100);
    for (let f = 0; f < 6; f++) {
      const y = f * (100 / 6);
      g.fillStyle = ['#a39a82', '#9c8f70', '#a39a82', '#8c9486', '#a39a82', '#a5886f'][f];
      g.fillRect(4, y + 3, 92, 10.5);
      if (f === 2 || f === 5) continue;
      crayon(f % 2 ? '#26304a' : '#1c1a18', 0.9, 9, y + 8, ...Array.from({ length: 24 }, (_, i) => (i % 2 ? y + 8 + entre(-2.4, 2.4) : 12 + i * 2.6)));
      crayon('#6b1f18', 1.1, 82, y + 5.6, 88, y + 5.6);
    }
  }, 0.6);

  // Una cubeta de huevos, por dentro: cartón gris con los huecos sucios (el relieve lo pone la geometría).
  celda('cubeta', () => {
    g.fillStyle = '#6f675a';
    g.fillRect(0, 0, 100, 100);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${azar() < 0.5 ? '40,34,26' : '150,142,124'},${entre(0.08, 0.25)})`;
      g.fillRect(entre(0, 100), entre(0, 100), entre(0.5, 2.2), 0.6);
    }
  }, 0.9);

  // El papel de doña Rosalba junto a la puerta: letra grande, de señora, y lo último subrayado.
  celda('aviso', () => {
    g.fillStyle = '#b8ad90';
    g.fillRect(0, 0, 100, 100);
    g.fillStyle = 'rgba(70,90,120,0.22)';
    for (let y = 16; y < 100; y += 13) g.fillRect(0, y, 100, 0.8);
    g.fillStyle = 'rgba(30,34,66,0.88)';
    g.textAlign = 'left';
    for (const [texto, x, y, alto] of [['Cierre siempre.', 8, 27, 15.5], ['Si tocan,', 9, 47, 15.5], ['no abra.', 24, 61, 15.5], ['Y no mire.', 11, 84, 18]] as const) {
      g.save();
      g.translate(x, y);
      g.rotate(-0.035);
      g.font = `${alto}px ${LETRA_A_MANO}`;
      g.fillText(texto, 0, 0, 84);
      g.restore();
    }
    crayon('rgba(30,34,66,0.8)', 1.1, 11, 89, 40, 87, 82, 86);
  }, 0.7);

  // --- El cuarto del 302 (M25) ---
  // La cenefa del papel: ovejas que saltan una cerca, para contarlas hasta dormirse. A todas les tachó la boca. Cuatro
  // tiras (una debajo de otra): cada una es un pedazo de 56 cm, y la última es donde la arrancaron.
  celda('cenefa', () => {
    const lana = '#a7a08c';
    const oscuro = '#2c2620';
    const oveja = (x: number, y: number, e: number, giro: number) => {
      g.save();
      g.translate(x, y);
      g.rotate(giro);
      for (const [px, dy] of [[-4.5, 0], [-2, 0.4], [3, 0.2], [5.2, -0.3]] as const) {
        g.fillStyle = oscuro;
        g.fillRect(px * e, (3 + dy) * e, 1.1 * e, 4.6 * e);
      }
      for (let k = 0; k < 11; k++) elipse(Math.cos(k * 0.571) * 5.6 * e, Math.sin(k * 0.571) * 2.9 * e, 2.5 * e, 2.3 * e, k % 3 ? lana : '#978f7b');
      elipse(0, 0, 5.6 * e, 3.4 * e, lana);
      elipse(8.4 * e, -1.4 * e, 2.7 * e, 2.1 * e, oscuro, 0.3);
      elipse(6.8 * e, -3 * e, 1.5 * e, 0.7 * e, oscuro, -0.6);
      elipse(8.7 * e, -2 * e, 0.5 * e, 0.5 * e, '#a7a08c');
      g.restore();
      // La cruz de crayón, apretada, donde iba la boca.
      const [bx, by] = [x + Math.cos(giro) * 9.6 * e + Math.sin(giro) * 0.4 * e, y + Math.sin(giro) * 9.6 * e - Math.cos(giro) * 0.4 * e];
      for (let k = 0; k < 2; k++) {
        crayon('#7d2018', 1, bx - 2, by - 1.8, bx + 2, by + 1.8);
        crayon('#7d2018', 1, bx + 2, by - 1.9, bx - 2, by + 1.7);
      }
    };
    const cerca = (x: number, y: number) => {
      g.fillStyle = '#7f7257';
      for (const k of [0, 5, 10, 15]) g.fillRect(x + k, y - 8, 1.6, 10);
      g.fillRect(x - 2, y - 6, 21, 1.3);
      g.fillRect(x - 2, y - 2.2, 21, 1.3);
    };
    for (let f = 0; f < 4; f++) {
      const y = f * 25;
      g.save();
      g.beginPath();
      g.rect(0, y, 100, 25);
      g.clip();
      g.fillStyle = '#5f7a7c';
      g.fillRect(0, y, 100, 25);
      g.fillStyle = '#69785a';
      g.fillRect(0, y + 18.5, 100, 6.5);
      for (const [x, dy] of [[9, 4], [31, 6], [52, 3.6], [74, 5.4], [92, 4.4]]) elipse(x + f * 3, y + dy, 0.8, 0.8, '#a99b6b');
      if (f === 0) {
        oveja(24, y + 13.6, 1, 0);
        cerca(66, y + 21);
      } else if (f === 1) {
        cerca(38, y + 21);
        oveja(46, y + 8.2, 1, -0.16);
        oveja(86, y + 14, 0.9, 0.04);
      } else if (f === 2) {
        oveja(18, y + 13.8, 0.94, 0);
        oveja(60, y + 13.2, 1.05, 0.02);
        elipse(88, y + 7, 4.6, 4.6, '#a99b6b');
        elipse(90, y + 6, 4.1, 4.1, '#5f7a7c');
      } else {
        // Arrancada a tirones: queda el cartón del papel y unas hilachas.
        g.fillStyle = '#8d8066';
        g.fillRect(0, y, 100, 25);
        for (let k = 0; k < 9; k++) poli(k % 2 ? '#5f7a7c' : '#a39779', k * 12 - 3, y, k * 12 + entre(2, 9), y + entre(2, 9), k * 12 + 11, y);
        for (let k = 0; k < 7; k++) poli('#69785a', k * 16 - 3, y + 25, k * 16 + entre(3, 9), y + 25 - entre(1, 6), k * 16 + 12, y + 25);
      }
      g.fillStyle = '#8b7b52';
      g.fillRect(0, y + 0.2, 100, 1.1);
      g.fillRect(0, y + 23.6, 100, 1.1);
      g.restore();
    }
  }, 0.9);
  // Un muro de ladrillos con una oreja del tamaño de una puerta. Un niño le habla, con el dedo en la boca.
  celda('dibujoOreja', () => {
    hoja();
    for (let f = 0; f < 9; f++) for (let c = 0; c < 6; c++) crayon('rgba(110,70,52,0.55)', 0.9, c * 18 - (f % 2) * 9, 6 + f * 10, c * 18 + 16 - (f % 2) * 9, 6 + f * 10, c * 18 + 16 - (f % 2) * 9, 14 + f * 10);
    elipse(58, 46, 20, 33, '#b09a7c');
    const oreja = (e: number, color: string, grueso: number) =>
      crayon(color, grueso, ...Array.from({ length: 14 }, (_, i) => -2.6 + i * 0.4).flatMap((a) => [58 + Math.cos(a) * 20 * e, 46 + Math.sin(a) * 33 * e]));
    oreja(1, '#5a3326', 3);
    oreja(0.72, '#5a3326', 2.2);
    crayon('#5a3326', 2.2, 52, 44, 60, 38, 66, 46, 60, 56, 54, 66, 57, 74);
    for (let i = 0; i < 16; i++) crayon('#1a1512', 1.8, entre(53, 59), entre(44, 54), entre(53, 59), entre(44, 54));
    monito(16, 58, 0.85, '#3d5a3a');
    crayon('#3d5a3a', 1.6, 16, 68, 20, 63.5);
    for (const [x, y] of [[26, 57], [31, 54], [36, 52]]) crayon('#6b6048', 1.2, x, y, x + 2.4, y - 1);
  }, 0.7);
  // La familia otra vez, de frente. A dos les borró la boca; al más grande se la hizo de todo el ancho de la hoja.
  celda('dibujoBocas', () => {
    hoja();
    const cara = (x: number, y: number, r: number, color: string) => {
      elipse(x, y, r, r * 1.12, '#b5a684');
      crayon(color, 2, ...Array.from({ length: 13 }, (_, i) => [x + Math.cos(i * 0.524) * r, y + Math.sin(i * 0.524) * r * 1.12]).flat());
      for (const s of [-1, 1]) elipse(x + s * r * 0.38, y - r * 0.2, r * 0.1 + 0.6, r * 0.12 + 0.6, '#1d1814');
      crayon(color, 2, x, y + r * 1.12, x, y + r * 1.12 + 26);
      crayon(color, 2, x - r, y + r * 1.12 + 9, x + r, y + r * 1.12 + 9);
    };
    cara(17, 62, 9, '#3d5a3a');
    cara(42, 48, 11.5, '#5a3f63');
    cara(77, 34, 19, '#2a2522');
    // Lo que borró con saliva: el papel gastado.
    for (const [x, y] of [[17, 66.5], [42, 54]]) for (let i = 0; i < 7; i++) elipse(x + entre(-2, 2), y + entre(-1, 1), entre(2, 4), entre(1, 2), 'rgba(196,186,160,0.5)');
    for (let i = 0; i < 24; i++) crayon('#7a1d15', 2.4, entre(63, 91), entre(40, 52), entre(63, 91), entre(40, 52));
    for (const y of [28, 42, 58]) crayon('#7a1d15', 1.4, 57, y, 52, y - 3, 55, y + 2, 49, y);
  }, 0.7);
  // La cama, las estrellas del techo, y el que mide: tiene que doblarse para caber en la hoja.
  celda('dibujoCama', () => {
    hoja();
    g.fillStyle = 'rgba(34,44,66,0.55)';
    g.fillRect(0, 0, 100, 74);
    for (let i = 0; i < 60; i++) crayon('rgba(28,36,58,0.5)', 1.8, entre(0, 100), entre(0, 72), entre(0, 100), entre(0, 72));
    for (const [x, y] of [[12, 10], [27, 17], [44, 7], [61, 12], [82, 6], [92, 19], [70, 22]]) for (const a of [0, 1.05, 2.1]) crayon('#b89a3a', 1.3, x - Math.cos(a) * 3, y - Math.sin(a) * 3, x + Math.cos(a) * 3, y + Math.sin(a) * 3);
    crayon('#7f7257', 2.6, 14, 96, 14, 60);
    crayon('#7f7257', 2.6, 76, 96, 76, 70);
    crayon('#7f7257', 2.4, 14, 82, 76, 82);
    for (let i = 0; i < 7; i++) crayon('#5a6f8a', 2.4, 30, 76 + i * 0.9, 74, 77 + i * 0.7);
    elipse(23, 73, 5, 5, '#b5a684');
    crayon('#3d5a3a', 1.6, 23, 68, 27.6, 71, 27.6, 75, 23, 78, 18.4, 75, 18.4, 71, 23, 68);
    // Las piernas a un lado, el cuerpo por encima de la cama, los brazos hasta los dos extremos.
    crayon('#120e0c', 3.4, 95, 97, 94, 60, 86, 34, 62, 27, 38, 31);
    crayon('#120e0c', 3.2, 88, 97, 88, 62, 82, 38);
    elipse(31, 35, 6.4, 7.4, '#120e0c');
    crayon('#120e0c', 2.4, 56, 28, 48, 46, 12, 62);
    crayon('#120e0c', 2.4, 72, 29, 78, 50, 78, 66);
    // El metro.
    crayon('#a99036', 1.7, 10, 64, 80, 68);
    for (let i = 0; i < 14; i++) crayon('#17120f', 0.8, 12 + i * 5, 64.1 + i * 0.29, 12 + i * 5, 67 + i * 0.29);
  }, 0.7);
  // Una lámina de papelería: «El oído».
  celda('laminaOido', () => {
    g.fillStyle = '#a79c7d';
    g.fillRect(0, 0, 100, 100);
    g.strokeStyle = '#54422c';
    g.lineWidth = 0.9;
    g.strokeRect(4, 4, 92, 92);
    g.fillStyle = '#4b2219';
    g.font = 'bold 10px serif';
    g.textAlign = 'center';
    g.fillText('EL OÍDO', 50, 16);
    // El pabellón, el conducto, el tímpano y el caracol.
    elipse(26, 52, 15, 25, '#9d7458', -0.12);
    elipse(27, 52, 10.6, 20, '#82593f', -0.12);
    elipse(29, 46, 7, 11, '#9d7458', -0.2);
    elipse(23, 73, 6.4, 7, '#9d7458');
    poli('#6b3a2c', 32, 48, 58, 51, 58, 58, 32, 59);
    poli('#8c7a5c', 57, 48, 60.5, 47, 60.5, 62, 57, 61);
    crayon('#5b4a34', 1.8, 61, 53, 66, 50, 69, 54, 74, 53);
    g.strokeStyle = '#6e3b33';
    g.lineWidth = 3.4;
    g.beginPath();
    for (let a = 0; a < 15; a += 0.3) g.lineTo(80 + Math.cos(a) * (11.4 - a * 0.7), 56 + Math.sin(a) * (11.4 - a * 0.7));
    g.stroke();
    g.strokeStyle = 'rgba(40,30,20,0.8)';
    g.lineWidth = 0.5;
    for (const [x0, y0, x1, y1] of [[24, 34, 40, 25], [46, 54, 44, 74], [59, 48, 62, 31], [80, 46, 84, 31]]) {
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      g.fillStyle = 'rgba(40,30,20,0.75)';
      g.fillRect(x1 - 6, y1 - (y1 > 50 ? -2 : 3), 13, 1.5);
    }
    for (let y = 82; y < 93; y += 3.2) {
      g.fillStyle = 'rgba(40,30,20,0.55)';
      g.fillRect(12, y, entre(60, 76), 1.1);
    }
  }, 1.6);
  // Una plana: la misma frase, con una letra pareja que no es de niño. Ningún renglón se sale.
  celda('plana', () => {
    hoja();
    g.fillStyle = 'rgba(26,28,48,0.86)';
    g.textAlign = 'left';
    g.font = `7.6px ${LETRA_A_MANO}`;
    for (let k = 0; k < 10; k++) g.fillText('hoy mi mamá me midió', 9, 9.4 + k * 9, 84);
  }, 0.8);
  // El aviso de la administración, a máquina, con su sello.
  celda('avisoClausura', () => {
    g.fillStyle = '#b3a98c';
    g.fillRect(0, 0, 100, 100);
    g.fillStyle = '#1f1b17';
    g.textAlign = 'center';
    g.font = 'bold 6.4px monospace';
    g.fillText('EDIFICIO ALMENDROS', 50, 14, 84);
    g.font = '5px monospace';
    g.fillText('ADMINISTRACION', 50, 21, 60);
    g.font = 'bold 17px monospace';
    g.fillText('CERRADO', 50, 42, 84);
    g.font = '6px monospace';
    g.fillText('por razones de salubridad', 50, 52, 84);
    g.fillText('desde el 1 de noviembre', 50, 60, 80);
    g.fillRect(56, 82, 32, 0.6);
    crayon('#23304e', 1.1, 60, 80, 66, 73, 69, 81, 74, 74, 78, 80, 86, 77);
    g.strokeStyle = 'rgba(120,30,24,0.6)';
    g.lineWidth = 1.6;
    g.save();
    g.translate(28, 78);
    g.rotate(-0.25);
    g.strokeRect(-17, -7, 34, 14);
    g.fillStyle = 'rgba(120,30,24,0.65)';
    g.font = 'bold 7px monospace';
    g.fillText('CLAUSURA', 0, 2.6, 30);
    g.restore();
  }, 1.2);
  // La cinta de peligro: cuatro pedazos iguales de 30 cm (uno debajo de otro), desteñidos por el agua.
  celda('cintaClausura', () => {
    for (let f = 0; f < 4; f++) {
      const y = f * 25;
      g.fillStyle = '#92762a';
      g.fillRect(0, y, 100, 25);
      g.save();
      g.beginPath();
      g.rect(0, y, 100, 25);
      g.clip();
      for (let x = -30; x < 24; x += 13) poli('#15110d', x, y + 25, x + 12, y, x + 18.5, y, x + 6.5, y + 25);
      poli('#92762a', 26, y, 100, y, 100, y + 25, 26, y + 25);
      g.fillStyle = '#15110d';
      g.textAlign = 'left';
      g.font = 'bold 17px sans-serif';
      g.fillText('NO PASE', 31, y + 18.6, 64);
      g.restore();
    }
  }, 1.1);

  // Los colores planos.
  const [cc, cf] = CELDA_CASA.colores;
  const q = T / 4;
  ORDEN.forEach((id, i) => {
    g.fillStyle = TONOS[id];
    g.fillRect(cc * T + (i % 4) * q, cf * T + Math.floor(i / 4) * q, q, q);
  });

  const t = new CanvasTexture(lienzo);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  t.name = 'casa';
  return t;
}
