// Aquí está el resto de la cuadra (M32): las casas pegadas a los lados del edificio (con sus locales cerrados, sus placas, sus tanques
// y antenas), las de más allá, y las siluetas detrás del lote, con alguna ventana prendida. La ciudad no sabe lo que pasa aquí.
import { Mesh, MeshStandardMaterial, Vector3, type Group } from 'three';
import { CONFIG } from '../../config/ConfiguracionJuego';
import { ATLAS_FACHADA, type TexturasSuperficie } from '../../render/texturas/TexturasExterior';
import { HUECO_VENTANA } from '../../render/texturas/PintorExterior';
import type { Acumulador } from '../ConstructorGeometria';
import type { DefExterior } from '../datos/TiposMapa';
import { antena, aviso, medidasCalle, MODULO, muroDeModulos, PISO_FACHADA, rejaVentana, relievePanel, tanque } from '../ModeloExterior';
import { almendro, type Utileria } from './Cosas';
import { AcumuladorTono, fija, hash, type Piezas } from './Piezas';

/** Una casa: su planta, sus pisos, hacia dónde mira, de qué color la pintaron y si está cerca (entonces lleva relieve). */
interface Casa {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  pisos: number;
  mira: 1 | -1;
  semilla: number;
  tono: readonly [number, number, number];
  cerca: boolean;
}

/** Lo que alumbra una ventana: un bombillo amarillo, una cortina naranja, un televisor. */
const VENTANAS = [0xb87c3a, 0xa85a24, 0xb98f56, 0x56719c] as const;

export interface MallasVecinos {
  grupo: Group;
  util: Utileria;
  /** Las ventanas prendidas (sin luz de verdad). */
  luces: Piezas;
  /** Los letreros (si el mapa trae qué dicen). */
  letreros: Acumulador | null;
}

/**
 * Armo la cuadra en las mallas que me dan. Devuelvo a dónde pueden bajar los cables de la luz que cruzan la calle: siempre a una
 * casa vecina, nunca al edificio.
 */
export function construirVecinos(def: DefExterior, fachada: TexturasSuperficie, { grupo, util, luces, letreros }: MallasVecinos): Vector3[] {
  const C = CONFIG.celda;
  const m = medidasCalle(def);
  const xA = def.edificio.x0 * C;
  const xB = def.edificio.x1 * C;
  const zF = m.zFachada;
  const zE = m.zFondo + 9;
  const acc = new AcumuladorTono();
  const locales = Math.min(3, def.avisos?.locales.length ?? 0);
  let puestos = 0;
  let prendidas = 0;

  const casa = (q: Casa) => {
    const alto = q.pisos * PISO_FACHADA + 0.6;
    const local = (i: number) => Math.floor(hash(i, q.semilla + 2) * 4);
    const elegir = (k: number, i: number): [number, number] => {
      if (k > 0) return [hash(i + q.semilla, k) < 0.7 ? 1 : 0, ATLAS_FACHADA.arriba];
      return q.cerca ? [local(i), ATLAS_FACHADA.locales] : [hash(i, q.semilla) < 0.5 ? 1 : 3, ATLAS_FACHADA.abajo];
    };
    const z = q.mira === 1 ? q.z1 : q.z0;
    const [a, b] = q.mira === 1 ? [new Vector3(q.x0, 0, z), new Vector3(q.x1, 0, z)] : [new Vector3(q.x1, 0, z), new Vector3(q.x0, 0, z)];
    acc.tono = q.tono;
    const paneles = muroDeModulos(acc, a, b, new Vector3(0, 0, q.mira), q.pisos, alto, 0, elegir, q.cerca ? 0.14 : 0);
    // Los costados que asoman (los que no tocan a nadie).
    const ciega = () => [ATLAS_FACHADA.ciega.columna, ATLAS_FACHADA.ciega.fila] as [number, number];
    acc.tono = [q.tono[0] * 0.85, q.tono[1] * 0.85, q.tono[2] * 0.85];
    muroDeModulos(acc, new Vector3(q.x0, 0, q.z0), new Vector3(q.x0, 0, q.z1), new Vector3(-1, 0, 0), q.pisos, alto, 0, ciega);
    muroDeModulos(acc, new Vector3(q.x1, 0, q.z1), new Vector3(q.x1, 0, q.z0), new Vector3(1, 0, 0), q.pisos, alto, 0, ciega);
    paneles.forEach((p, n) => {
      const cx = q.mira === 1 ? q.x0 + (p.s0 + p.s1) / 2 : q.x1 - (p.s0 + p.s1) / 2;
      if (q.cerca) {
        relievePanel(util.mate, p, q.x0, z, q.mira);
        if (p.piso === 1 && p.hueco && hash(n, q.semilla) < 0.5) rejaVentana(util.liso, cx, p.y0, z, q.mira);
        // El letrero de un local, sobre su cortina.
        if (letreros && p.piso === 0 && p.hueco && puestos < locales && hash(n, q.semilla + 7) < 0.6) {
          aviso(letreros, `local${puestos++ as 0 | 1 | 2}`, new Vector3(cx, 2.6, z + q.mira * 0.03), new Vector3(0, 0, q.mira), 2.3);
        }
        return;
      }
      // Unas pocas ventanas prendidas, y solo lejos.
      if (p.piso === 0 || !p.hueco || prendidas >= 7 || hash(n * 3.1, q.semilla) < 0.955) return;
      prendidas++;
      const { g0, g1, f0, f1 } = HUECO_VENTANA;
      const color = VENTANAS[Math.floor(hash(n, q.semilla + 3) * VENTANAS.length)];
      const ancho = (g1 - g0) * MODULO * 0.46;
      // Media ventana sí y media con la cortina: dos hojas con distinta luz.
      luces.caja(cx - ancho * 0.52, p.y0 + ((f0 + f1) / 2) * PISO_FACHADA, z + q.mira * 0.01, ancho, (f1 - f0) * PISO_FACHADA * 0.92, 0.02, color);
      const alta = (f1 - f0) * PISO_FACHADA * 0.92;
      const cy = p.y0 + ((f0 + f1) / 2) * PISO_FACHADA;
      if (hash(n, 4) < 0.5) luces.caja(cx + ancho * 0.52, cy, z + q.mira * 0.01, ancho, alta, 0.02, color);
      // Los palos de la ventana y el borde de la cortina, a contraluz.
      util.mate.caja(cx, cy + alta * 0.18, z + q.mira * 0.03, ancho * 2.1, 0.05, 0.03, 0x0c0c0d);
      util.mate.caja(cx - ancho * (0.2 + 0.6 * hash(n, 8)), cy, z + q.mira * 0.03, 0.05, alta, 0.03, 0x0c0c0d);
      util.mate.caja(cx - ancho * 0.94, cy, z + q.mira * 0.03, ancho * 0.26, alta, 0.02, 0x2a1a0e);
    });
    // El techo: albardilla, tanque y antena.
    util.mate.caja((q.x0 + q.x1) / 2, alto + 0.03, z - q.mira * 0.1, q.x1 - q.x0 + 0.1, 0.12, 0.4, 0x6f695f);
    const cuantos = q.cerca ? 2 : 1;
    for (let i = 0; i < cuantos; i++) {
      const x = q.x0 + (q.x1 - q.x0) * (0.2 + 0.6 * hash(i, q.semilla));
      tanque(util, x, alto - 0.5, z - q.mira * 1.7, 0.55 + hash(i, q.semilla + 1) * 0.12, hash(i, q.semilla + 5) < 0.55 ? 0x33424f : 0x6d6b63);
      antena(util.liso, x + 2.6, alto - 0.5, z - q.mira * 0.9, 2.4 + hash(i, 6) * 1.6);
    }
  };

  // A los lados: uno de dos pisos al occidente y uno de tres al oriente, pegados al nuestro.
  casa({ x0: xA - 20.8, x1: xA, z0: zF - 14, z1: zF, pisos: 2, mira: 1, semilla: 5, tono: [1.02, 0.86, 0.66], cerca: true });
  casa({ x0: xB, x1: xB + 23.4, z0: zF - 16, z1: zF, pisos: 3, mira: 1, semilla: 9, tono: [0.72, 0.84, 0.82], cerca: true });
  // Más allá, a lo largo de la calle, en la niebla.
  casa({ x0: xA - 46.8, x1: xA - 23.8, z0: zF - 12, z1: zF, pisos: 4, mira: 1, semilla: 13, tono: [0.8, 0.78, 0.76], cerca: false });
  casa({ x0: xB + 26, x1: xB + 52, z0: zF - 12, z1: zF, pisos: 2, mira: 1, semilla: 17, tono: [0.9, 0.74, 0.66], cerca: false });
  // Enfrente, detrás del muro del lote: siluetas altas y lejanas.
  const anchos = [15.6, 10.4, 20.8, 13, 18.2, 10.4];
  const pisos = [4, 6, 3, 5, 2, 4];
  let x = xA - 30;
  anchos.forEach((ancho, i) => {
    casa({ x0: x, x1: x + ancho, z0: zE, z1: zE + 12, pisos: pisos[i], mira: -1, semilla: 21 + i, tono: [0.72, 0.7, 0.7], cerca: false });
    x += ancho + 2.6;
  });
  // En el lote, la maleza y dos árboles que nadie cortó: asoman por encima del muro.
  almendro(util.mate, xA + 17, m.zFondo + 3.4, 8.2, 4, 40, false);
  almendro(util.mate, xB - 5, m.zFondo + 4.6, 7.4, 11, 30, false);
  for (let i = 0; i < 26; i++) {
    const [bx, r] = [xA - 12 + hash(i, 31) * (xB - xA + 24), 0.6 + hash(i, 32) * 0.7];
    util.mate.bola(bx, 1.7 + hash(i, 33) * 0.5, m.zFondo + 1.1 + hash(i, 34) * 1.2, r, r * 0.9, r * 0.7, 0x1f2716, 0.42, 1);
  }

  const material = new MeshStandardMaterial({ map: fachada.color, roughnessMap: fachada.rugosidad, roughness: 1, metalness: 0, vertexColors: true });
  material.name = 'exterior-vecinos';
  grupo.add(fija(new Mesh(acc.crearGeometria(), material), 'exterior-vecinos'));
  return [new Vector3(xA - 3.4, PISO_FACHADA * 2 - 0.3, zF + 0.1), new Vector3(xB + 5.8, PISO_FACHADA * 3 - 0.4, zF + 0.1)];
}
