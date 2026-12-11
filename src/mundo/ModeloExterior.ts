// Aquí armo las piezas de afuera del edificio (C4: la calle), a partir de los datos del mapa (DefExterior):
// - el edificio visto desde la calle: la fachada sur, módulo por módulo (el ancho entre columnas y el alto de un piso,
//   cada uno con su ventana del atlas), los costados y la espalda. Los módulos son las piezas que caen en el derrumbe;
// - la calle: el andén de este lado, el bordillo, la calzada (12 cm más abajo), el andén de enfrente y el muro del
//   lote que la cierra; todo sigue de largo hasta perderse en la niebla, más allá de por donde se camina;
// - las vallas de obra que cierran la calle a los dos lados (por eso no se pasa: el edificio se iba a demoler);
// - los carros parqueados, los vecinos a los lados, las siluetas de enfrente y los faroles lejanos (sin luz real);
// - el marco de la entrada, adentro: las jambas y el dintel alrededor de la puerta principal (eso sí, siempre).
// Todo con pocas mallas (una por material) y sin sombras: afuera se ve más y es lo más caro del juego.
import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  type Material,
} from 'three';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import { ATLAS_FACHADA, celdaAtlas, type TexturasSuperficie } from '../render/texturas/TexturasExterior';
import { GRADOS } from '../utilidades/Matematicas';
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

/** Hash determinista por módulo: la misma fachada siempre. */
function hash(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Un rectángulo vertical de muro (p0 → p1 en planta, de y0 a y1) con su pedazo de atlas. */
function panel(acc: Acumulador, p0: Vector3, p1: Vector3, y0: number, y1: number, normal: Vector3, uv: [number, number, number, number]): void {
  const [u0, v0, u1, v1] = uv;
  acc.cuadro(
    [new Vector3(p0.x, y0, p0.z), new Vector3(p1.x, y0, p1.z), new Vector3(p1.x, y1, p1.z), new Vector3(p0.x, y1, p0.z)],
    normal,
    [u0, v0, u1, v0, u1, v1, u0, v1],
  );
}

/** Un pedazo de una celda del atlas: de la fracción f0 a f1 del alto (0 = abajo) y g0 a g1 del ancho. */
function pedazo(celda: [number, number, number, number], g0: number, g1: number, f0: number, f1: number): [number, number, number, number] {
  const [u0, v0, u1, v1] = celda;
  return [u0 + (u1 - u0) * g0, v0 + (v1 - v0) * f0, u0 + (u1 - u0) * g1, v0 + (v1 - v0) * f1];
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
      paneles.push({ s0, s1, y0, y1: y0 + PISO_FACHADA, uv, piso: k });
    }
    // El remate, hasta arriba: muro ciego.
    const yR = pisos * PISO_FACHADA;
    if (alto > yR) paneles.push({ s0, s1, y0: yR, y1: alto, uv: pedazo(ciega, 0, Math.min(1, (s1 - s0) / MODULO), 0, (alto - yR) / PISO_FACHADA), piso: pisos });
  }
  return paneles;
}

/** Un muro de módulos (una fachada, un costado), de `a` a `b` en planta: sus paneles, al acumulador. */
function muroDeModulos(
  acc: Acumulador,
  a: Vector3,
  b: Vector3,
  normal: Vector3,
  pisos: number,
  alto: number,
  inicio: number,
  elegir: (k: number, i: number) => [number, number] | null,
): void {
  const dir = b.clone().sub(a).normalize();
  for (const p of panelesMuro(a.distanceTo(b), pisos, alto, inicio, elegir)) {
    panel(acc, a.clone().addScaledVector(dir, p.s0), a.clone().addScaledVector(dir, p.s1), p.y0, p.y1, normal, p.uv);
  }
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
  paneles.push({ s0: x0 - xA, s1: x1 - xA, x0, x1, y0: H, y1: PISO_FACHADA, uv: pedazo(ciega, 0, 1, H / PISO_FACHADA, 1), piso: 0 });
  return paneles;
}

/** La celda de cada módulo de la fachada: abajo, rejas, grafiti y bajantes; arriba, casi todas ventanas oscuras. */
function celdaFachada(k: number, i: number): [number, number] {
  const h = hash(i + 3, k + 11);
  if (k === 0) return [h < 0.45 ? 0 : h < 0.7 ? 2 : 1, ATLAS_FACHADA.abajo];
  // Arriba: 1 oscura (la mayoría), 0 con cortina, 2 rota, 3 tapiada.
  const columna = h < 0.5 ? 1 : h < 0.78 ? 0 : h < 0.9 ? 2 : 3;
  return [columna, ATLAS_FACHADA.arriba];
}

/**
 * El edificio desde afuera: la fachada sur con el hueco de la entrada (y su marquesina), los dos costados y la
 * espalda. Una sola malla con el atlas.
 */
export function construirEdificio(def: DefExterior, fachada: TexturasSuperficie): Group {
  const C = CONFIG.celda;
  const e = def.edificio;
  const alto = altoEdificio(def);
  const xA = e.x0 * C;
  const xB = e.x1 * C;
  const zN = e.y0 * C;
  const zS = e.y1 * C;
  const xEntrada0 = def.entrada.x0 * C;
  const xEntrada1 = def.entrada.x1 * C;
  const acc = new Acumulador();
  const sur = new Vector3(0, 0, 1);
  for (const p of panelesFachada(def)) panel(acc, new Vector3(p.x0, 0, zS), new Vector3(p.x1, 0, zS), p.y0, p.y1, sur, p.uv);
  const H = CONFIG.alturaTecho;
  // Costados (ciegos, con alguna ventana arriba) y espalda.
  const costado = (k: number, i: number): [number, number] => (k > 0 && hash(i, k) > 0.6 ? [1, ATLAS_FACHADA.arriba] : [ATLAS_FACHADA.ciega.columna, ATLAS_FACHADA.ciega.fila]);
  muroDeModulos(acc, new Vector3(xA, 0, zN), new Vector3(xA, 0, zS), new Vector3(-1, 0, 0), e.pisos, alto, 0, costado);
  muroDeModulos(acc, new Vector3(xB, 0, zS), new Vector3(xB, 0, zN), new Vector3(1, 0, 0), e.pisos, alto, 0, costado);
  muroDeModulos(acc, new Vector3(xB, 0, zN), new Vector3(xA, 0, zN), new Vector3(0, 0, -1), e.pisos, alto, 0, costado);
  const material = new MeshStandardMaterial({ map: fachada.color, roughnessMap: fachada.rugosidad, roughness: 1, metalness: 0 });
  material.name = 'exterior-fachada';
  const grupo = new Group();
  grupo.name = 'exterior-edificio';
  grupo.add(fija(new Mesh(acc.crearGeometria(), material), 'exterior-fachada'));
  // La marquesina sobre la entrada: una losa de concreto que sale 1.1 m.
  const concreto = new MeshStandardMaterial({ color: 0x4d4943, roughness: 0.85 });
  const marquesina = new Mesh(new BoxGeometry(xEntrada1 - xEntrada0 + 0.8, 0.16, 1.1), concreto);
  marquesina.position.set((xEntrada0 + xEntrada1) / 2, H + 0.25, zS + 0.55);
  grupo.add(fija(marquesina, 'exterior-marquesina'));
  return grupo;
}

/** Los edificios vecinos (a los lados del nuestro) y las siluetas de enfrente, detrás del muro del lote. */
export function construirVecinos(def: DefExterior, fachada: TexturasSuperficie): Group {
  const C = CONFIG.celda;
  const m = medidasCalle(def);
  const xA = def.edificio.x0 * C;
  const xB = def.edificio.x1 * C;
  const acc = new Acumulador();
  const bloque = (x0: number, x1: number, z0: number, z1: number, pisos: number, mira: 1 | -1, semilla: number) => {
    const alto = pisos * PISO_FACHADA + 0.6;
    const ventanas = (k: number, i: number): [number, number] =>
      k === 0 ? [hash(i, semilla) < 0.5 ? 1 : 3, ATLAS_FACHADA.abajo] : [hash(i + semilla, k) < 0.75 ? 1 : 0, ATLAS_FACHADA.arriba];
    const zCara = mira === 1 ? z1 : z0;
    const [a, b] = mira === 1 ? [new Vector3(x0, 0, zCara), new Vector3(x1, 0, zCara)] : [new Vector3(x1, 0, zCara), new Vector3(x0, 0, zCara)];
    muroDeModulos(acc, a, b, new Vector3(0, 0, mira), pisos, alto, 0, ventanas);
    // Los costados que asoman (los que no tocan a nadie).
    const ciega = () => [ATLAS_FACHADA.ciega.columna, ATLAS_FACHADA.ciega.fila] as [number, number];
    muroDeModulos(acc, new Vector3(x0, 0, z0), new Vector3(x0, 0, z1), new Vector3(-1, 0, 0), pisos, alto, 0, ciega);
    muroDeModulos(acc, new Vector3(x1, 0, z1), new Vector3(x1, 0, z0), new Vector3(1, 0, 0), pisos, alto, 0, ciega);
  };
  // A los lados: uno de dos pisos al occidente y uno de tres al oriente, pegados al nuestro.
  bloque(xA - 20.8, xA, m.zFachada - 14, m.zFachada, 2, 1, 5);
  bloque(xB, xB + 23.4, m.zFachada - 16, m.zFachada, 3, 1, 9);
  // Más allá, a lo largo de la calle, en la niebla.
  bloque(xA - 46.8, xA - 20.8 - 3, m.zFachada - 12, m.zFachada, 4, 1, 13);
  bloque(xB + 23.4 + 2.6, xB + 52, m.zFachada - 12, m.zFachada, 2, 1, 17);
  // Enfrente, detrás del muro del lote: siluetas altas y lejanas.
  const zEnfrente = m.zFondo + 9;
  const anchos = [15.6, 10.4, 20.8, 13, 18.2, 10.4];
  const pisos = [4, 6, 3, 5, 2, 4];
  let x = xA - 30;
  for (let i = 0; i < anchos.length; i++) {
    bloque(x, x + anchos[i], zEnfrente, zEnfrente + 12, pisos[i], -1, 21 + i);
    x += anchos[i] + 2.6;
  }
  const material = new MeshStandardMaterial({ map: fachada.color, roughnessMap: fachada.rugosidad, roughness: 1, metalness: 0, color: 0x9a9690 });
  material.name = 'exterior-vecinos';
  const grupo = new Group();
  grupo.name = 'exterior-vecinos';
  grupo.add(fija(new Mesh(acc.crearGeometria(), material), 'exterior-vecinos'));
  return grupo;
}

/** El suelo de afuera: andenes, bordillos, calzada con su línea del centro y el muro del lote de enfrente. */
export function construirCalle(def: DefExterior, materiales: BibliotecaMateriales, asfalto: TexturasSuperficie, anden: TexturasSuperficie): Group {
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
  // Los bordillos: la cara vertical de cada andén que da a la calzada, y su arista de concreto claro.
  const accBordillo = new Acumulador();
  const bordillo = (z: number, normal: number) => {
    accBordillo.cuadro(
      [new Vector3(x0, y, z), new Vector3(x1, y, z), new Vector3(x1, 0, z), new Vector3(x0, 0, z)],
      new Vector3(0, 0, normal),
      [0, 0, 1, 0, 1, 1, 0, 1],
    );
    const borde = z - normal * 0.14;
    accBordillo.cuadro(
      [new Vector3(x0, 0.002, z), new Vector3(x1, 0.002, z), new Vector3(x1, 0.002, borde), new Vector3(x0, 0.002, borde)],
      new Vector3(0, 1, 0),
      [0, 0, 1, 0, 1, 1, 0, 1],
    );
  };
  bordillo(m.zBordillo, 1);
  bordillo(m.zBordilloOpuesto, -1);
  // La línea del centro: amarilla, gastada, a trazos.
  const accLinea = new Acumulador();
  const zCentro = (m.zBordillo + m.zBordilloOpuesto) / 2;
  for (let x = x0; x < x1; x += 4.5) {
    accLinea.cuadro(
      [new Vector3(x, y + 0.004, zCentro - 0.06), new Vector3(x + 2.2, y + 0.004, zCentro - 0.06), new Vector3(x + 2.2, y + 0.004, zCentro + 0.06), new Vector3(x, y + 0.004, zCentro + 0.06)],
      new Vector3(0, 1, 0),
      [0, 0, 1, 0, 1, 1, 0, 1],
    );
  }
  // El muro del lote de enfrente, de ladrillo: cierra la calle por ese lado.
  const accMuro = new Acumulador();
  const e = materiales.escala('ladrillo');
  accMuro.cuadro(
    [new Vector3(x0, 0, m.zFondo), new Vector3(x1, 0, m.zFondo), new Vector3(x1, ALTO_MURO_LOTE, m.zFondo), new Vector3(x0, ALTO_MURO_LOTE, m.zFondo)],
    new Vector3(0, 0, -1),
    [x0 / e, 0, x1 / e, 0, x1 / e, ALTO_MURO_LOTE / e, x0 / e, ALTO_MURO_LOTE / e],
  );
  accMuro.cuadro(
    [new Vector3(x0, ALTO_MURO_LOTE, m.zFondo), new Vector3(x1, ALTO_MURO_LOTE, m.zFondo), new Vector3(x1, ALTO_MURO_LOTE, m.zFondo + 0.25), new Vector3(x0, ALTO_MURO_LOTE, m.zFondo + 0.25)],
    new Vector3(0, 1, 0),
    [x0 / e, 0, x1 / e, 0, x1 / e, 0.25 / e, x0 / e, 0.25 / e],
  );
  const grupo = new Group();
  grupo.name = 'exterior-calle';
  const matAnden = new MeshStandardMaterial({ map: anden.color, roughnessMap: anden.rugosidad, roughness: 1, metalness: 0 });
  const matCalzada = new MeshStandardMaterial({ map: asfalto.color, roughnessMap: asfalto.rugosidad, roughness: 1, metalness: 0 });
  const matBordillo = new MeshStandardMaterial({ color: 0x6d6a64, roughness: 0.7 });
  const matLinea = new MeshStandardMaterial({ color: 0x8a7a3a, roughness: 0.55 });
  grupo.add(
    fija(new Mesh(accAnden.crearGeometria(), matAnden), 'exterior-andenes'),
    fija(new Mesh(accCalzada.crearGeometria(), matCalzada), 'exterior-calzada'),
    fija(new Mesh(accBordillo.crearGeometria(), matBordillo), 'exterior-bordillos'),
    fija(new Mesh(accLinea.crearGeometria(), matLinea), 'exterior-linea'),
    fija(new Mesh(accMuro.crearGeometria(), materiales.obtener('ladrillo')), 'exterior-muro-lote'),
  );
  return grupo;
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

/**
 * Las vallas de obra que cierran la calle a los dos lados, en `xs` (m), de la fachada al muro del lote: tablones a
 * franjas sobre patas de hierro, una cada 2 m. No chocan solas: el límite lo pone la rejilla (sus muros invisibles).
 */
export function construirVallas(def: DefExterior, xs: readonly number[], franjas: MeshStandardMaterial['map']): Group {
  const m = medidasCalle(def);
  const tablas = new Acumulador();
  const patas = new Acumulador();
  for (const x of xs) {
    for (let z = m.zFachada + 1.1; z < m.zFondo - 0.6; z += 2.05) {
      const enCalzada = z > m.zBordillo && z < m.zBordilloOpuesto;
      const base = enCalzada ? -DESNIVEL_CALZADA : 0;
      // Dos tablones por valla, sobre dos patas.
      for (const altura of [0.55, 0.95]) cajaEn(tablas, new Vector3(x - 0.02, base + altura, z - 0.95), new Vector3(x + 0.02, base + altura + 0.22, z + 0.95));
      for (const dz of [-0.85, 0.85]) cajaEn(patas, new Vector3(x - 0.25, base, z + dz - 0.025), new Vector3(x + 0.25, base + 1.2, z + dz + 0.025));
    }
  }
  const grupo = new Group();
  grupo.name = 'exterior-vallas';
  const matTablas = new MeshStandardMaterial({ map: franjas ?? null, roughness: 0.75 });
  const matPatas = new MeshStandardMaterial({ color: 0x2e2f31, roughness: 0.6, metalness: 0.5 });
  grupo.add(fija(new Mesh(tablas.crearGeometria(), matTablas), 'exterior-vallas'), fija(new Mesh(patas.crearGeometria(), matPatas), 'exterior-patas'));
  return grupo;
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

/** El brazo de un farol: del poste a la cabeza (m). */
export const BRAZO_FAROL = 1.4;

/**
 * Un farol de calle visto desde su cabeza (el origen): la cabeza con su vidrio (que alumbra con `emisivo`), el brazo
 * que sube un poco hacia el poste y el poste, detrás (en +Z), hasta el piso, `altura` metros abajo.
 */
export function modeloFarol(altura: number, emisivo: Material): Group {
  const grupo = new Group();
  const hierro = new MeshStandardMaterial({ color: 0x3b3d3f, roughness: 0.55, metalness: 0.6 });
  const cabeza = new Mesh(new BoxGeometry(0.32, 0.12, 0.6), hierro);
  cabeza.position.set(0, 0.06, 0.05);
  const vidrio = new Mesh(new BoxGeometry(0.24, 0.03, 0.42), emisivo);
  vidrio.position.set(0, -0.01, 0.04);
  const brazo = new Mesh(new CylinderGeometry(0.035, 0.035, BRAZO_FAROL, 6), hierro);
  brazo.rotation.x = Math.PI / 2 - 0.12;
  brazo.position.set(0, 0.1 + Math.sin(0.12) * (BRAZO_FAROL / 2), BRAZO_FAROL / 2);
  const poste = new Mesh(new CylinderGeometry(0.07, 0.1, altura + 0.3, 8), hierro);
  poste.position.set(0, 0.15 - altura / 2, BRAZO_FAROL);
  grupo.add(cabeza, vidrio, brazo, poste);
  return grupo;
}

/** Un farol que no alumbra de verdad (los lejanos): su cabeza encendida y nada más. Su halo lo pone el exterior. */
export function farolLejano(x: number, z: number, rot: number, altura: number, emisivo: Material): Group {
  const farol = modeloFarol(altura, emisivo);
  farol.position.set(x, altura, z);
  farol.rotation.y = rot * GRADOS;
  return farol;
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
  const e = materiales.escala('paredPintura');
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
  objeto.add(fija(new Mesh(acc.crearGeometria(), materiales.obtener('paredPintura')), 'portal-jambas'));
  return {
    objeto,
    cajas: [
      { minX: x0, maxX: izq, minZ: z0, maxZ: z1 },
      { minX: der, maxX: x1, minZ: z0, maxZ: z1 },
    ],
  };
}

/** Una malla que no se mueve: calculo su matriz una vez. */
function fija(malla: Mesh, nombre: string): Mesh {
  malla.name = nombre;
  malla.matrixAutoUpdate = false;
  malla.updateMatrix();
  return malla;
}
