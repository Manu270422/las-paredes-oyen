// Aquí armo las piezas de afuera del edificio (C4: la calle), a partir de los datos del mapa (DefExterior):
// - el edificio visto desde la calle: la fachada sur, módulo por módulo (el ancho entre columnas y el alto de un piso,
//   cada uno con su ventana del atlas, hundida de verdad en el muro), los costados y la espalda. Los módulos son las piezas que
//   caen en el derrumbe. Su RELIEVE (placas, alféizares, rejas, bajantes, el nombre, los tanques del techo) va aparte: es de la
//   masa, y en el derrumbe se hunde con ella;
// - la calle: el andén de este lado, el bordillo, la calzada (12 cm más abajo), el andén de enfrente y el muro del
//   lote que la cierra; todo sigue de largo hasta perderse en la niebla, más allá de por donde se camina;
// - las vallas de obra que cierran la calle a los dos lados (por eso no se pasa: el edificio se iba a demoler);
// - los carros parqueados;
// - el marco de la entrada, adentro: las jambas y el dintel alrededor de la puerta principal (eso sí, siempre).
// Los vecinos, los postes y las cosas de la calle están en mundo/calle/. Todo con pocas mallas (una por material) y sin sombras:
// afuera se ve más y es lo más caro del juego.
import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Material,
} from 'three';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import { HUECO_LOCAL, HUECO_VENTANA, MURO } from '../render/texturas/PintorExterior';
import { ATLAS_FACHADA, celdaAtlas, recorteAviso, type TexturasSuperficie } from '../render/texturas/TexturasExterior';
import { GRADOS } from '../utilidades/Matematicas';
import type { Utileria } from './calle/Cosas';
import { AcumuladorTono, fija, hash, Piezas } from './calle/Piezas';
import type { CajaColision } from './Colisiones';
import { Acumulador } from './ConstructorGeometria';
import type { DefCarro, DefExterior } from './datos/TiposMapa';
import { MEDIDAS_CAMIONETA } from './vehiculos/Camioneta';

/** El alto de un piso visto desde afuera (2.7 m de adentro más la placa). */
export const PISO_FACHADA = 2.9;
/** Un módulo de la fachada (de columna a columna) mide dos celdas: así la entrada del portal ocupa uno entero. */
const CELDAS_POR_MODULO = 2;
/** El ancho de un módulo de la fachada, en metros. */
export const MODULO = CELDAS_POR_MODULO * CONFIG.celda;
/** El remate de arriba (el antepecho de la terraza). */
export const REMATE = 0.9;
/** Cuánto más abajo que los andenes está la calzada. */
export const DESNIVEL_CALZADA = 0.12;
/** Hasta dónde sigue la calle a cada lado (m): mucho más allá de la niebla. */
const LARGO_CALLE = 70;
/** El alto del muro del lote de enfrente. */
const ALTO_MURO_LOTE = 2.4;

/** Las medidas de la calle en metros (z crece hacia afuera, desde la fachada). */
export interface MedidasCalle {
  zFachada: number;
  zBordillo: number;
  zBordilloOpuesto: number;
  zFondo: number;
}

export function medidasCalle(def: DefExterior): MedidasCalle {
  const zFachada = def.edificio.y1 * CONFIG.celda;
  const zBordillo = zFachada + def.calle.anden;
  const zBordilloOpuesto = zBordillo + def.calle.calzada;
  return { zFachada, zBordillo, zBordilloOpuesto, zFondo: zBordilloOpuesto + def.calle.andenOpuesto };
}

/** El alto total del edificio visto desde la calle. */
export function altoEdificio(def: DefExterior): number {
  return def.edificio.pisos * PISO_FACHADA + REMATE;
}

/** Lo que se hunden las ventanas en el muro (m). */
const HONDO = 0.15;

/** Un pedazo de una celda del atlas: de la fracción f0 a f1 del alto (0 = abajo) y g0 a g1 del ancho. */
function pedazo(celda: readonly [number, number, number, number], g0: number, g1: number, f0: number, f1: number): [number, number, number, number] {
  const [u0, v0, u1, v1] = celda;
  return [u0 + (u1 - u0) * g0, v0 + (v1 - v0) * f0, u0 + (u1 - u0) * g1, v0 + (v1 - v0) * f1];
}

/**
 * Un rectángulo vertical de muro (p0 → p1 en planta, de y0 a y1) con su pedazo de atlas. Con `hueco`, lo que hay en ese hueco
 * (el vidrio, la cortina de un local) queda hundido, con sus cuatro caras de grueso: de lado, una ventana ya no es un dibujo.
 */
function panel(
  acc: AcumuladorTono,
  p0: Vector3,
  p1: Vector3,
  y0: number,
  y1: number,
  normal: Vector3,
  uv: readonly [number, number, number, number],
  hueco: typeof HUECO_VENTANA | typeof HUECO_LOCAL | null = null,
  hondo = 0,
): void {
  const en = (g: number, f: number, atras = 0) => new Vector3(p0.x + (p1.x - p0.x) * g, y0 + (y1 - y0) * f, p0.z + (p1.z - p0.z) * g).addScaledVector(normal, -atras);
  const trozo = (g0: number, g1: number, f0: number, f1: number, atras = 0) => {
    if (g1 - g0 < 1e-4 || f1 - f0 < 1e-4) return;
    const [a, b, c, d] = pedazo(uv, g0, g1, f0, f1);
    acc.cuadro([en(g0, f0, atras), en(g1, f0, atras), en(g1, f1, atras), en(g0, f1, atras)], normal, [a, b, c, b, c, d, a, d]);
  };
  if (!hueco || hondo === 0) return trozo(0, 1, 0, 1);
  const { g0, g1, f0, f1 } = hueco;
  trozo(0, 1, 0, f0);
  trozo(0, 1, f1, 1);
  trozo(0, g0, f0, f1);
  trozo(g1, 1, f0, f1);
  trozo(g0, g1, f0, f1, hondo);
  // El grueso del muro: arriba casi negro, a los lados a media luz, abajo la repisa mojada.
  const largo = p1.clone().sub(p0).normalize();
  const [a, b, c, d] = pedazo(uv, 0.03, 0.09, f0, f1);
  const muro = [a, b, a, d, c, d, c, b];
  const antes = acc.tono;
  const grueso = (v: Vector3[], n: Vector3, k: number) => {
    acc.tono = [antes[0] * k, antes[1] * k, antes[2] * k];
    acc.cuadro(v, n, muro);
  };
  grueso([en(g0, f0), en(g0, f1), en(g0, f1, hondo), en(g0, f0, hondo)], largo, 0.55);
  grueso([en(g1, f0), en(g1, f1), en(g1, f1, hondo), en(g1, f0, hondo)], largo.clone().negate(), 0.55);
  grueso([en(g0, f1), en(g1, f1), en(g1, f1, hondo), en(g0, f1, hondo)], new Vector3(0, -1, 0), 0.25);
  if (f0 > 0) grueso([en(g0, f0), en(g1, f0), en(g1, f0, hondo), en(g0, f0, hondo)], new Vector3(0, 1, 0), 0.8);
  acc.tono = antes;
}

/** El hueco que tiene cada celda del atlas. */
export function huecoDe([columna, fila]: readonly [number, number]): typeof HUECO_VENTANA | typeof HUECO_LOCAL | null {
  if (fila === ATLAS_FACHADA.arriba || (fila === ATLAS_FACHADA.abajo && columna === 0)) return HUECO_VENTANA;
  return fila === ATLAS_FACHADA.locales && columna < 3 ? HUECO_LOCAL : null;
}

/** Un panel de un muro de módulos: de s0 a s1 en planta (m, desde el inicio del muro), de y0 a y1, con su pedazo de atlas. */
export interface PanelMuro {
  s0: number;
  s1: number;
  y0: number;
  y1: number;
  uv: [number, number, number, number];
  /** El piso (0 = abajo; `pisos` = el remate). */
  piso: number;
  /** El hueco de su ventana, si tiene. */
  hueco: ReturnType<typeof huecoDe>;
}

/**
 * Los paneles de un muro de módulos de largo `largo`, de 0 a `alto`: cada módulo con la celda que diga `elegir`
 * (piso k, módulo i). Los pedazos que no completan un módulo (los bordes) llevan su parte de la celda ciega; `null`
 * en el piso 0 de un módulo entero deja el hueco (la entrada: la resuelve quien llama). Lo usan el muro que se dibuja
 * y las piezas del derrumbe: así caen exactamente los mismos pedazos que se veían.
 */
function panelesMuro(largo: number, pisos: number, alto: number, inicio: number, elegir: (k: number, i: number) => [number, number] | null): PanelMuro[] {
  const ciega = celdaAtlas(ATLAS_FACHADA.ciega.columna, ATLAS_FACHADA.ciega.fila);
  const paneles: PanelMuro[] = [];
  // Los cortes en planta: el borde, los módulos enteros desde `inicio`, el otro borde.
  const cortes = [0];
  for (let s = inicio; s < largo - 0.01; s += MODULO) if (s > 0.01) cortes.push(s);
  cortes.push(largo);
  for (let j = 0; j < cortes.length - 1; j++) {
    const s0 = cortes[j];
    const s1 = cortes[j + 1];
    const entero = Math.abs(s1 - s0 - MODULO) < 0.01;
    const i = Math.round((s0 - inicio) / MODULO);
    for (let k = 0; k < pisos; k++) {
      const y0 = k * PISO_FACHADA;
      const eleccion = entero ? elegir(k, i) : null;
      if (eleccion === null && entero && k === 0) continue; // el hueco de la entrada
      const uv = eleccion ? celdaAtlas(eleccion[0], eleccion[1]) : pedazo(ciega, 0, (s1 - s0) / MODULO, 0, 1);
      paneles.push({ s0, s1, y0, y1: y0 + PISO_FACHADA, uv, piso: k, hueco: eleccion && huecoDe(eleccion) });
    }
    // El remate, hasta arriba: muro ciego.
    const yR = pisos * PISO_FACHADA;
    if (alto > yR) paneles.push({ s0, s1, y0: yR, y1: alto, uv: pedazo(ciega, 0, Math.min(1, (s1 - s0) / MODULO), 0, (alto - yR) / PISO_FACHADA), piso: pisos, hueco: null });
  }
  return paneles;
}

/** Un muro de módulos (una fachada, un costado), de `a` a `b` en planta: sus paneles, al acumulador. Los devuelvo. */
export function muroDeModulos(
  acc: AcumuladorTono,
  a: Vector3,
  b: Vector3,
  normal: Vector3,
  pisos: number,
  alto: number,
  inicio: number,
  elegir: (k: number, i: number) => [number, number] | null,
  hondo = 0,
): PanelMuro[] {
  const dir = b.clone().sub(a).normalize();
  const paneles = panelesMuro(a.distanceTo(b), pisos, alto, inicio, elegir);
  for (const p of paneles) panel(acc, a.clone().addScaledVector(dir, p.s0), a.clone().addScaledVector(dir, p.s1), p.y0, p.y1, normal, p.uv, p.hueco, hondo);
  return paneles;
}

/** Dónde empiezan los módulos de la fachada (se alinean con la entrada: ella ocupa uno entero) y cuál es el de ella. */
export function modulosDeFachada(def: DefExterior): { inicio: number; moduloEntrada: number } {
  const C = CONFIG.celda;
  const xA = def.edificio.x0 * C;
  const xEntrada0 = def.entrada.x0 * C;
  const inicio = (((xEntrada0 - xA) % MODULO) + MODULO) % MODULO;
  return { inicio, moduloEntrada: Math.round((xEntrada0 - xA - inicio) / MODULO) };
}

/**
 * Los paneles de la fachada sur (la de la calle), en metros del mundo: x0..x1, y0..y1, con su pedazo de atlas, más la
 * franja ciega encima del hueco de la entrada. Es lo que se dibuja y lo que cae en el derrumbe.
 */
export function panelesFachada(def: DefExterior): Array<PanelMuro & { x0: number; x1: number }> {
  const C = CONFIG.celda;
  const xA = def.edificio.x0 * C;
  const { inicio, moduloEntrada } = modulosDeFachada(def);
  const paneles = panelesMuro((def.edificio.x1 - def.edificio.x0) * C, def.edificio.pisos, altoEdificio(def), inicio, (k, i) =>
    k === 0 && i === moduloEntrada ? null : celdaFachada(k, i),
  ).map((p) => ({ ...p, x0: xA + p.s0, x1: xA + p.s1 }));
  // Encima del hueco de la entrada (que tiene el alto de adentro), la franja hasta el segundo piso.
  const ciega = celdaAtlas(ATLAS_FACHADA.ciega.columna, ATLAS_FACHADA.ciega.fila);
  const H = CONFIG.alturaTecho;
  const x0 = def.entrada.x0 * C;
  const x1 = def.entrada.x1 * C;
  paneles.push({ s0: x0 - xA, s1: x1 - xA, x0, x1, y0: H, y1: PISO_FACHADA, uv: pedazo(ciega, 0, 1, H / PISO_FACHADA, 1), piso: 0, hueco: null });
  return paneles;
}

/** La celda de cada módulo de la fachada: abajo, ventanas con reja, muro liso y rayado; arriba, casi todas ventanas oscuras. */
function celdaFachada(k: number, i: number): [number, number] {
  const h = hash(i + 3, k + 11);
  if (k === 0) return [h < 0.45 ? 0 : h < 0.7 ? 2 : 1, ATLAS_FACHADA.abajo];
  // Arriba: 1 oscura (la mayoría), 0 con cortina, 2 rota, 3 tapiada.
  const columna = h < 0.5 ? 1 : h < 0.78 ? 0 : h < 0.9 ? 2 : 3;
  return [columna, ATLAS_FACHADA.arriba];
}

/** El concreto de las placas, los alféizares y los remates, y el hierro de las rejas y los tubos. */
export const CONCRETO_VISTO = 0x837c70;
const HIERRO_VIEJO = 0x33302d;

/** Lo que sale del muro en un panel: la placa del entrepiso arriba, y el alféizar de su ventana. `z`: hacia dónde sale (±1). */
export function relievePanel(p: Piezas, q: PanelMuro, x0: number, z: number, mira: 1 | -1): void {
  const cx = x0 + (q.s0 + q.s1) / 2;
  const tono = 0.86 + hash(Math.round(q.s0 * 10), q.piso) * 0.22;
  const gris = (k: number) => (Math.round(0x83 * k) << 16) | (Math.round(0x7c * k) << 8) | Math.round(0x70 * k);
  if (q.y1 - q.y0 > PISO_FACHADA * 0.9) p.caja(cx, q.y1, z + mira * 0.07, q.s1 - q.s0, 0.13, 0.18, gris(tono));
  if (q.hueco === HUECO_VENTANA) {
    const { g0, g1, f0 } = HUECO_VENTANA;
    p.caja(cx, q.y0 + f0 * PISO_FACHADA - 0.02, z + mira * 0.05, (g1 - g0) * MODULO + 0.2, 0.06, 0.18, gris(tono * 1.12));
  }
}

/** Una reja de barrotes delante de una ventana. */
export function rejaVentana(p: Piezas, cx: number, y0: number, z: number, mira: 1 | -1): void {
  const { g0, g1, f0, f1 } = HUECO_VENTANA;
  const ancho = (g1 - g0) * MODULO + 0.08;
  const [ya, yb] = [y0 + f0 * PISO_FACHADA - 0.02, y0 + f1 * PISO_FACHADA + 0.06];
  for (let i = 0; i <= 10; i++) p.caja(cx - ancho / 2 + (ancho * i) / 10, (ya + yb) / 2, z + mira * 0.055, 0.018, yb - ya, 0.018, HIERRO_VIEJO);
  for (const y of [ya + 0.06, (ya + yb) / 2, yb - 0.06]) p.caja(cx, y, z + mira * 0.058, ancho + 0.06, 0.03, 0.012, HIERRO_VIEJO);
}

/** Lo que asoma en el techo de una casa: el tanque del agua sobre sus muritos y la antena. */
export function tanque(util: Utileria, x: number, y: number, z: number, radio: number, color: number): void {
  for (const dx of [-0.45, 0.45]) util.mate.caja(x + dx * radio * 1.6, y + 0.35, z, 0.18, 0.7, radio * 1.9, 0x5d5850);
  util.liso.tubo(new Vector3(x, y + 0.7, z), new Vector3(x, y + 0.7 + radio * 1.9, z), radio * 0.86, radio, 14, color);
  util.liso.tubo(new Vector3(x, y + 0.7 + radio * 1.9, z), new Vector3(x, y + 0.7 + radio * 2.25, z), radio, radio * 0.32, 14, color, true);
}

export function antena(liso: Piezas, x: number, y: number, z: number, alto: number): void {
  const v = (dx: number, dy: number, dz = 0) => new Vector3(x + dx, y + dy, z + dz);
  liso.tubo(v(0, 0), v(0.05, alto), 0.022, 0.018, 4, 0x4a4a48);
  liso.tubo(v(-0.6, alto - 0.1), v(0.7, alto - 0.04), 0.012, 0.012, 3, 0x4a4a48);
  for (let i = 0; i < 6; i++) liso.tubo(v(-0.55 + i * 0.22, alto - 0.08, -0.42 + i * 0.035), v(-0.55 + i * 0.22, alto - 0.08, 0.42 - i * 0.035), 0.008, 0.008, 3, 0x4a4a48);
}

/** El edificio desde afuera: sus muros (los que se parten en el derrumbe) y su relieve (lo que se hunde con la masa). */
export interface EdificioExterior {
  objeto: Group;
  relieve: Group;
}

/**
 * El edificio desde afuera: la fachada sur con el hueco de la entrada (y su marquesina), los dos costados y la espalda, en una sola
 * malla con el atlas; y aparte, su relieve. `avisos`: el material de los letreros, si el mapa trae el nombre del edificio.
 */
export function construirEdificio(def: DefExterior, fachada: TexturasSuperficie, util: () => Utileria, materiales: { mate: Material; liso: Material; avisos: Material | null }): EdificioExterior {
  const C = CONFIG.celda;
  const e = def.edificio;
  const alto = altoEdificio(def);
  const xA = e.x0 * C;
  const xB = e.x1 * C;
  const zN = e.y0 * C;
  const zS = e.y1 * C;
  const xEntrada0 = def.entrada.x0 * C;
  const xEntrada1 = def.entrada.x1 * C;
  const xc = (xEntrada0 + xEntrada1) / 2;
  const acc = new AcumuladorTono();
  const sur = new Vector3(0, 0, 1);
  const suyo = util();
  const { mate, liso } = suyo;
  panelesFachada(def).forEach((p, i) => {
    // Cada pedazo se decoloró distinto.
    const k = 0.9 + hash(i, 5) * 0.18;
    acc.tono = [k, k * 0.985, k * (0.95 + hash(i, 8) * 0.05)];
    panel(acc, new Vector3(p.x0, 0, zS), new Vector3(p.x1, 0, zS), p.y0, p.y1, sur, p.uv, p.hueco, HONDO);
    const enEntrada = p.piso === 0 && p.x0 < xEntrada1 + 0.5 && p.x1 > xEntrada0 - 0.5;
    if (!enEntrada) relievePanel(mate, p, xA, zS, 1);
    if (p.piso === 0 && p.hueco) rejaVentana(liso, (p.x0 + p.x1) / 2, 0, zS, 1);
  });
  acc.tono = [0.9, 0.9, 0.9];
  const H = CONFIG.alturaTecho;
  // Costados (ciegos, con alguna ventana arriba) y espalda.
  const costado = (k: number, i: number): [number, number] => (k > 0 && hash(i, k) > 0.6 ? [1, ATLAS_FACHADA.arriba] : [ATLAS_FACHADA.ciega.columna, ATLAS_FACHADA.ciega.fila]);
  muroDeModulos(acc, new Vector3(xA, 0, zN), new Vector3(xA, 0, zS), new Vector3(-1, 0, 0), e.pisos, alto, 0, costado);
  muroDeModulos(acc, new Vector3(xB, 0, zS), new Vector3(xB, 0, zN), new Vector3(1, 0, 0), e.pisos, alto, 0, costado);
  muroDeModulos(acc, new Vector3(xB, 0, zN), new Vector3(xA, 0, zN), new Vector3(0, 0, -1), e.pisos, alto, 0, costado);
  const material = new MeshStandardMaterial({ map: fachada.color, roughnessMap: fachada.rugosidad, roughness: 1, metalness: 0, vertexColors: true });
  material.name = 'exterior-fachada';
  const objeto = new Group();
  objeto.name = 'exterior-edificio';
  objeto.add(fija(new Mesh(acc.crearGeometria(), material), 'exterior-fachada'));
  // La marquesina sobre la entrada: una losa de concreto que sale 1.1 m.
  const concreto = new MeshStandardMaterial({ color: 0x67625a, roughness: 0.85 });
  const marquesina = new Mesh(new BoxGeometry(xEntrada1 - xEntrada0 + 0.8, 0.16, 1.1), concreto);
  marquesina.position.set(xc, H + 0.25, zS + 0.55);
  objeto.add(fija(marquesina, 'exterior-marquesina'));

  // --- El relieve: todo lo que se hunde con la masa ---
  // El antepecho de la terraza, con su albardilla; los tensores de la marquesina; las bajantes, de arriba abajo.
  for (let x = xA; x < xB - 0.1; x += MODULO) mate.caja(Math.min(xB, x + MODULO / 2), alto + 0.05, zS - 0.08, MODULO, 0.12, 0.46, x % 2 > 1 ? CONCRETO_VISTO : 0x79736a);
  for (const x of [xEntrada0 - 0.2, xEntrada1 + 0.2]) liso.tubo(new Vector3(x, H + 0.35, zS + 1), new Vector3(x, H + 1.35, zS), 0.016, 0.016, 5, HIERRO_VIEJO);
  for (const x of [xA + 0.35, xEntrada0 - MODULO * 2 + 0.02, xEntrada1 + MODULO * 3 - 0.02, xB - 0.35]) {
    liso.tubo(new Vector3(x, 0.25, zS + 0.09), new Vector3(x, alto - 0.3, zS + 0.09), 0.052, 0.052, 7, 0x4a4d4c);
    liso.tubo(new Vector3(x, 0.25, zS + 0.09), new Vector3(x + 0.06, 0.08, zS + 0.24), 0.052, 0.056, 7, 0x4a4d4c);
    for (let y = 1.6; y < alto; y += PISO_FACHADA) mate.caja(x, y, zS + 0.05, 0.17, 0.05, 0.1, HIERRO_VIEJO);
  }
  // En el techo: la caseta de la escalera, los tanques y las antenas, contra el cielo.
  const techo = e.pisos * PISO_FACHADA;
  const xCaseta = xA + (xB - xA) * 0.3;
  mate.caja(xCaseta, techo + 1.6, zS - 3.6, 4.4, 3.2, 3.4, 0x6c665c);
  mate.caja(xCaseta, techo + 3.26, zS - 3.6, 4.8, 0.14, 3.8, CONCRETO_VISTO);
  tanque(suyo, xCaseta - 0.9, techo + 3.3, zS - 3.4, 0.62, 0x3b4a58);
  tanque(suyo, xCaseta + 1, techo + 3.3, zS - 3.6, 0.55, 0x77756d);
  tanque(suyo, xB - 6.2, techo + 1.1, zS - 2.4, 0.6, 0x3b4a58);
  antena(liso, xCaseta + 3.4, techo, zS - 1.2, 4.6);
  antena(liso, xB - 11, techo, zS - 1.4, 3.7);
  const relieve = new Group();
  relieve.name = 'exterior-relieve';
  relieve.add(mate.malla(materiales.mate, 'exterior-relieve-mate'), liso.malla(materiales.liso, 'exterior-relieve-liso'));
  if (materiales.avisos && def.avisos) {
    const letras = new Acumulador();
    aviso(letras, 'nombre', new Vector3(xc, H + 0.97, zS + 0.05), sur, 5.3);
    relieve.add(fija(new Mesh(letras.crearGeometria(), materiales.avisos), 'exterior-nombre'));
  }
  return { objeto, relieve };
}

/** Un letrero plano: su centro, hacia dónde mira y lo ancho que es (el alto sale de su dibujo). */
export function aviso(acc: Acumulador, cual: Parameters<typeof recorteAviso>[0], centro: Vector3, normal: Vector3, ancho: number): void {
  const [u0, v0, u1, v1] = recorteAviso(cual);
  const alto = (ancho * (v1 - v0) * 512) / ((u1 - u0) * 1024);
  // A la derecha de quien lo mira de frente.
  const d = new Vector3(normal.z, 0, -normal.x).multiplyScalar(ancho / 2);
  const h = new Vector3(0, alto / 2, 0);
  acc.cuadro([centro.clone().sub(d).sub(h), centro.clone().add(d).sub(h), centro.clone().add(d).add(h), centro.clone().sub(d).add(h)], normal, [u0, v0, u1, v0, u1, v1, u0, v1]);
}

/** El suelo de afuera (los andenes y la calzada, que ya vienen mojados), los bordillos y el muro del lote de enfrente. */
export function construirCalle(def: DefExterior, suelos: { anden: MeshStandardMaterial; calzada: MeshStandardMaterial }, muro: TexturasSuperficie, { mate, liso }: Utileria): Group {
  const C = CONFIG.celda;
  const m = medidasCalle(def);
  const xC = ((def.edificio.x0 + def.edificio.x1) / 2) * C;
  const x0 = xC - LARGO_CALLE;
  const x1 = xC + LARGO_CALLE;
  const y = -DESNIVEL_CALZADA;
  const plano = (acc: Acumulador, za: number, zb: number, altura: number, escala: number) =>
    acc.cuadro(
      [new Vector3(x0, altura, za), new Vector3(x1, altura, za), new Vector3(x1, altura, zb), new Vector3(x0, altura, zb)],
      new Vector3(0, 1, 0),
      [x0 / escala, za / escala, x1 / escala, za / escala, x1 / escala, zb / escala, x0 / escala, zb / escala],
    );
  const accAnden = new Acumulador();
  plano(accAnden, m.zFachada, m.zBordillo, 0, 2);
  plano(accAnden, m.zBordilloOpuesto, m.zFondo, 0, 2);
  const accCalzada = new Acumulador();
  plano(accCalzada, m.zBordillo, m.zBordilloOpuesto, y, 4);
  // Los bordillos: piezas de concreto de dos metros, cada una de su tono y alguna corrida; lejos, de un solo tirón.
  const CERCA = 34;
  for (const [z, lado] of [[m.zBordillo, 1], [m.zBordilloOpuesto, -1]] as const) {
    for (let x = xC - CERCA; x < xC + CERCA; x += 2) {
      const h = hash(Math.round(x), lado);
      const g = Math.round(0x86 * (0.78 + h * 0.3));
      mate.caja(x + 1, y / 2 + 0.006, z - lado * (0.08 - (h > 0.86 ? 0.03 : 0)), 1.985, -y + 0.016, 0.17, (g << 16) | (Math.round(g * 0.97) << 8) | Math.round(g * 0.9), h > 0.9 ? new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 0.018) : undefined);
    }
    for (const s of [-1, 1]) mate.caja(xC + (s * (CERCA + LARGO_CALLE)) / 2, y / 2 + 0.006, z - lado * 0.08, LARGO_CALLE - CERCA, -y + 0.016, 0.17, 0x7c7870);
    // Los sumideros, cada tanto: una reja de hierro contra el bordillo.
    for (const x of [xC - 21, xC - 7.3, xC + 8.6, xC + 22]) {
      liso.caja(x, y + 0.008, z + lado * 0.24, 0.9, 0.014, 0.36, 0x0b0b0c);
      for (let i = 0; i < 9; i++) liso.caja(x - 0.4 + i * 0.1, y + 0.014, z + lado * 0.24, 0.035, 0.014, 0.36, 0x4b4742);
    }
  }
  // Las tapas de las alcantarillas, en la calzada.
  for (const [x, z] of [[xC - 5.2, m.zBordillo + 4.4], [xC + 11.4, m.zBordillo + 2.9], [xC - 26, m.zBordillo + 3.6]] as const) {
    liso.tubo(new Vector3(x, y - 0.02, z), new Vector3(x, y + 0.008, z), 0.4, 0.4, 20, 0x57534c, true);
    liso.tubo(new Vector3(x, y - 0.02, z), new Vector3(x, y + 0.012, z), 0.32, 0.32, 20, 0x3a3733, true);
    for (let i = -2; i <= 2; i++) liso.caja(x, y + 0.014, z + i * 0.11, 0.5 - Math.abs(i) * 0.07, 0.006, 0.045, 0x5d5850);
  }
  const grupo = new Group();
  grupo.name = 'exterior-calle';
  grupo.add(fija(new Mesh(accAnden.crearGeometria(), suelos.anden), 'exterior-andenes'), fija(new Mesh(accCalzada.crearGeometria(), suelos.calzada), 'exterior-calzada'), muroDelLote(m, xC, muro, mate, liso));
  return grupo;
}

/** Las columnas del muro del lote: cada cuántos metros, media anchura y lo que salen. Tapan lo que se pinte detrás. */
export const COLUMNAS_MURO = { cada: 4, ancho: 0.17, sale: 0.12 } as const;
const PRIMERA_COLUMNA = 2;
/** De `x` a la columna más cercana del muro del lote (m); `xC`: el centro de la entrada. */
export function hastaColumna(x: number, xC: number): number {
  const d = (((x - (xC - LARGO_CALLE + PRIMERA_COLUMNA)) % COLUMNAS_MURO.cada) + COLUMNAS_MURO.cada) % COLUMNAS_MURO.cada;
  return Math.min(d, COLUMNAS_MURO.cada - d);
}

/** El muro del lote de enfrente cierra la calle por ese lado: ladrillo viejo, con columnas, su albardilla y vidrios rotos encima. */
function muroDelLote(m: MedidasCalle, xC: number, muro: TexturasSuperficie, mate: Piezas, liso: Piezas): Mesh {
  const [x0, x1, z] = [xC - LARGO_CALLE, xC + LARGO_CALLE, m.zFondo];
  const acc = new AcumuladorTono();
  const cara = (xa: number, xb: number, za: number, zb: number, normal: Vector3) => {
    const u = (x: number, zz: number) => (x + zz) / MURO.ancho;
    acc.cuadro(
      [new Vector3(xa, 0, za), new Vector3(xb, 0, zb), new Vector3(xb, ALTO_MURO_LOTE, zb), new Vector3(xa, ALTO_MURO_LOTE, za)],
      normal,
      [u(xa, za), 0, u(xb, zb), 0, u(xb, zb), 1, u(xa, za), 1],
      0.7,
      1,
    );
  };
  cara(x0, x1, z, z, new Vector3(0, 0, -1));
  // Sus columnas, medio ladrillo por delante.
  const { sale, ancho } = COLUMNAS_MURO;
  for (let x = x0 + PRIMERA_COLUMNA; x < x1; x += COLUMNAS_MURO.cada) {
    acc.tono = [0.86, 0.86, 0.86];
    cara(x - ancho, x + ancho, z - sale, z - sale, new Vector3(0, 0, -1));
    acc.tono = [0.6, 0.6, 0.6];
    cara(x - ancho, x - ancho, z, z - sale, new Vector3(-1, 0, 0));
    cara(x + ancho, x + ancho, z - sale, z, new Vector3(1, 0, 0));
  }
  for (let x = x0; x < x1; x += 4) mate.caja(x + 2, ALTO_MURO_LOTE + 0.04, z + 0.06, 3.99, 0.11, 0.46, hash(Math.round(x), 3) < 0.5 ? 0x77726a : 0x6a655d);
  // Botellas rotas metidas en el cemento, donde se alcanzan a ver.
  for (let i = 0; i < 210; i++) {
    const x = xC - 26 + hash(i, 1) * 52;
    const [a, alto, ancho] = [hash(i, 2) * 3.1, 0.05 + hash(i, 3) * 0.1, 0.03 + hash(i, 4) * 0.04];
    const zz = z - 0.06 + hash(i, 5) * 0.24;
    const d = new Vector3(Math.cos(a) * ancho, 0, Math.sin(a) * ancho);
    const pie = new Vector3(x, ALTO_MURO_LOTE + 0.09, zz);
    liso.lamina([pie.clone().sub(d), pie.clone().add(d), pie.clone().addScaledVector(d, 0.2).setY(pie.y + alto), pie.clone().addScaledVector(d, -0.7).setY(pie.y + alto * 0.55)], hash(i, 6) < 0.5 ? 0x33503c : 0x6a563a);
  }
  const material = new MeshStandardMaterial({ map: muro.color, roughnessMap: muro.rugosidad, roughness: 1, metalness: 0, vertexColors: true });
  material.name = 'exterior-muro-lote';
  return fija(new Mesh(acc.crearGeometria(), material), 'exterior-muro-lote');
}

/** Una caja alineada a los ejes en un acumulador (las piezas de las vallas). */
function cajaEn(acc: Acumulador, min: Vector3, max: Vector3): void {
  const caras: Array<[Vector3, Vector3[]]> = [
    [new Vector3(1, 0, 0), [new Vector3(max.x, min.y, min.z), new Vector3(max.x, min.y, max.z), new Vector3(max.x, max.y, max.z), new Vector3(max.x, max.y, min.z)]],
    [new Vector3(-1, 0, 0), [new Vector3(min.x, min.y, max.z), new Vector3(min.x, min.y, min.z), new Vector3(min.x, max.y, min.z), new Vector3(min.x, max.y, max.z)]],
    [new Vector3(0, 1, 0), [new Vector3(min.x, max.y, min.z), new Vector3(max.x, max.y, min.z), new Vector3(max.x, max.y, max.z), new Vector3(min.x, max.y, max.z)]],
    [new Vector3(0, 0, 1), [new Vector3(max.x, min.y, max.z), new Vector3(min.x, min.y, max.z), new Vector3(min.x, max.y, max.z), new Vector3(max.x, max.y, max.z)]],
    [new Vector3(0, 0, -1), [new Vector3(min.x, min.y, min.z), new Vector3(max.x, min.y, min.z), new Vector3(max.x, max.y, min.z), new Vector3(min.x, max.y, min.z)]],
  ];
  // Las franjas de la valla corren a lo largo de su lado más largo.
  const largo = Math.max(max.x - min.x, max.z - min.z);
  for (const [normal, v] of caras) acc.cuadro(v, normal, [0, 0, largo / 1.2, 0, largo / 1.2, 1, 0, 1]);
}

/** El alto de una valla, donde va su baliza (m). */
const ALTO_VALLA = 1.3;

/**
 * Las vallas de obra que cierran la calle a los dos lados, en `xs` (m), de la fachada al muro del lote: tablones a
 * franjas sobre burros de hierro, una cada 2 m. No chocan solas: el límite lo pone la rejilla (sus muros invisibles).
 * Devuelvo también dónde van las balizas: el exterior les pone su luz.
 */
export function construirVallas(def: DefExterior, xs: readonly number[], franjas: MeshStandardMaterial['map'], { mate, liso }: Utileria): { objeto: Group; balizas: Vector3[] } {
  const m = medidasCalle(def);
  const tablas = new Acumulador();
  const balizas: Vector3[] = [];
  xs.forEach((x, lado) => {
    let i = 0;
    for (let z = m.zFachada + 1.1; z < m.zFondo - 0.6; z += 2.05) {
      const enCalzada = z > m.zBordillo && z < m.zBordilloOpuesto;
      const base = enCalzada ? -DESNIVEL_CALZADA : 0;
      // Dos tablones por valla, sobre dos burros. Ninguna quedó derecha del todo.
      const corre = (hash(i, lado) - 0.5) * 0.16;
      for (const altura of [0.55, 0.95]) cajaEn(tablas, new Vector3(x + corre - 0.02, base + altura, z - 0.95), new Vector3(x + corre + 0.02, base + altura + 0.22, z + 0.95));
      for (const dz of [-0.8, 0.8]) {
        for (const s of [-1, 1]) liso.tubo(new Vector3(x + corre + s * 0.3, base, z + dz), new Vector3(x + corre + s * 0.03, base + ALTO_VALLA, z + dz), 0.022, 0.022, 6, 0x4b4d4f);
        liso.tubo(new Vector3(x + corre - 0.2, base + 0.42, z + dz), new Vector3(x + corre + 0.2, base + 0.42, z + dz), 0.014, 0.014, 5, 0x4b4d4f);
        // Un bulto de arena en cada pata, para que no se las lleve el viento.
        if (hash(i + dz, lado + 4) > 0.45) mate.bola(x + corre + 0.3, base + 0.08, z + dz, 0.24, 0.1, 0.16, 0x6e6350, 0.12, 1);
      }
      if (i === 1 || i === 4) {
        const p = new Vector3(x + corre, base + ALTO_VALLA + 0.12, z);
        liso.tubo(new Vector3(p.x, p.y - 0.2, z), new Vector3(p.x, p.y - 0.06, z), 0.05, 0.06, 8, 0x1d1e20, true);
        balizas.push(p);
      }
      i++;
    }
  });
  const objeto = new Group();
  objeto.name = 'exterior-vallas';
  objeto.add(fija(new Mesh(tablas.crearGeometria(), new MeshStandardMaterial({ map: franjas ?? null, roughness: 0.6 })), 'exterior-vallas'));
  return { objeto, balizas };
}

/** Un carro parqueado (piezas simples: carrocería, cabina con vidrios oscuros, llantas) y lo que ocupa para chocar. */
export function construirCarro(def: DefCarro, desnivel: number): { objeto: Group; caja: CajaColision } {
  const C = CONFIG.celda;
  const objeto = new Group();
  objeto.name = 'exterior-carro';
  const pintura = new MeshStandardMaterial({ color: def.color, roughness: 0.32, metalness: 0.55 });
  const vidrio = new MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.08, metalness: 0.3 });
  const llanta = new MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
  const parte = (geo: BoxGeometry | CylinderGeometry, mat: Material, x: number, y: number, z: number) => {
    const malla = new Mesh(geo, mat);
    malla.position.set(x, y, z);
    objeto.add(malla);
    return malla;
  };
  // Medidas de un sedán chico: 4.2 × 1.7 m. El largo va en X (rot 0 = parqueado de oriente a occidente).
  parte(new BoxGeometry(4.2, 0.62, 1.7), pintura, 0, 0.55, 0);
  parte(new BoxGeometry(2.2, 0.5, 1.5), pintura, -0.2, 1.11, 0);
  parte(new BoxGeometry(2.05, 0.42, 1.54), vidrio, -0.2, 1.1, 0);
  parte(new BoxGeometry(0.06, 0.4, 1.4), vidrio, 0.92, 1.1, 0).rotation.z = 0.5;
  for (const [x, z] of [[-1.35, 0.78], [1.35, 0.78], [-1.35, -0.78], [1.35, -0.78]]) {
    parte(new CylinderGeometry(0.31, 0.31, 0.2, 12), llanta, x, 0.31, z).rotation.x = Math.PI / 2;
  }
  const rot = def.rot * GRADOS;
  objeto.position.set(def.x * C, -desnivel, def.y * C);
  objeto.rotation.y = rot;
  // Ni el carro ni sus piezas se mueven: sus matrices se calculan una vez.
  objeto.traverse((o) => {
    o.matrixAutoUpdate = false;
    o.updateMatrix();
  });
  // Lo que ocupa: el rectángulo del carro girado, en su caja alineada a los ejes. Con las medidas de la camioneta
  // (vehiculos/Camioneta), que lo reemplaza al cargar: así choca igual antes y después.
  const c = Math.abs(Math.cos(rot));
  const s = Math.abs(Math.sin(rot));
  const medioLargo = MEDIDAS_CAMIONETA.largo / 2;
  const medioAncho = MEDIDAS_CAMIONETA.ancho / 2;
  const mx = c * medioLargo + s * medioAncho;
  const mz = s * medioLargo + c * medioAncho;
  return { objeto, caja: { minX: def.x * C - mx, maxX: def.x * C + mx, minZ: def.y * C - mz, maxZ: def.y * C + mz } };
}

/**
 * Cambio el carro de cajas por la camioneta (ya cargada): mismas posición y giro. La camioneta mira hacia +Z y el
 * carro tiene el largo en X, así que va girada un cuarto de vuelta.
 */
export function ponerCamioneta(carro: Group, camioneta: Mesh): void {
  for (const hijo of [...carro.children]) {
    carro.remove(hijo);
    if (hijo instanceof Mesh) hijo.geometry.dispose();
  }
  camioneta.rotation.y = Math.PI / 2;
  camioneta.matrixAutoUpdate = false;
  camioneta.updateMatrix();
  carro.add(camioneta);
}

/**
 * El marco de la entrada, del lado de adentro: las jambas a cada lado de la puerta principal y el dintel encima,
 * en el plano del muro sur del vestíbulo. La puerta mide menos que el hueco (dos celdas); esto lo cierra.
 */
export function construirPortal(def: DefExterior, materiales: BibliotecaMateriales, anchoPuerta: number, altoPuerta: number): { objeto: Group; cajas: CajaColision[] } {
  const C = CONFIG.celda;
  const H = CONFIG.alturaTecho;
  const x0 = def.entrada.x0 * C;
  const x1 = def.entrada.x1 * C;
  const xc = (x0 + x1) / 2;
  const z0 = (def.edificio.y1 - 1) * C;
  const z1 = z0 + 0.25;
  const acc = new Acumulador();
  const pared = def.entrada.pared ?? 'paredPintura';
  const e = materiales.escala(pared);
  const caja = (min: Vector3, max: Vector3) => {
    const caras: Array<[Vector3, Vector3[]]> = [
      [new Vector3(0, 0, -1), [new Vector3(min.x, min.y, min.z), new Vector3(max.x, min.y, min.z), new Vector3(max.x, max.y, min.z), new Vector3(min.x, max.y, min.z)]],
      [new Vector3(0, 0, 1), [new Vector3(max.x, min.y, max.z), new Vector3(min.x, min.y, max.z), new Vector3(min.x, max.y, max.z), new Vector3(max.x, max.y, max.z)]],
      [new Vector3(1, 0, 0), [new Vector3(max.x, min.y, min.z), new Vector3(max.x, min.y, max.z), new Vector3(max.x, max.y, max.z), new Vector3(max.x, max.y, min.z)]],
      [new Vector3(-1, 0, 0), [new Vector3(min.x, min.y, max.z), new Vector3(min.x, min.y, min.z), new Vector3(min.x, max.y, min.z), new Vector3(min.x, max.y, max.z)]],
      [new Vector3(0, -1, 0), [new Vector3(min.x, min.y, max.z), new Vector3(max.x, min.y, max.z), new Vector3(max.x, min.y, min.z), new Vector3(min.x, min.y, min.z)]],
    ];
    for (const [n, v] of caras) {
      const u = (p: Vector3) => (n.x !== 0 ? p.z : p.x) / e;
      acc.cuadro(v, n, [u(v[0]), v[0].y / e, u(v[1]), v[1].y / e, u(v[2]), v[2].y / e, u(v[3]), v[3].y / e]);
    }
  };
  const izq = xc - anchoPuerta / 2;
  const der = xc + anchoPuerta / 2;
  caja(new Vector3(x0, 0, z0), new Vector3(izq, H, z1));
  caja(new Vector3(der, 0, z0), new Vector3(x1, H, z1));
  caja(new Vector3(izq, altoPuerta, z0), new Vector3(der, H, z1));
  const objeto = new Group();
  objeto.name = 'portal-entrada';
  objeto.add(fija(new Mesh(acc.crearGeometria(), materiales.obtener(pared)), 'portal-jambas'));
  return {
    objeto,
    cajas: [
      { minX: x0, maxX: izq, minZ: z0, maxZ: z1 },
      { minX: der, maxX: x1, minZ: z0, maxZ: z1 },
    ],
  };
}
