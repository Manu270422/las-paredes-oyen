// Por dónde cabe ella entre los muebles (B7): cada celda tiene su punto de paso, la ocupada cuesta más, y ninguna se cierra.
import { describe, expect, it } from 'vitest';
import { CONFIG } from '../../src/config/ConfiguracionJuego';
import { Navegacion } from '../../src/ia/Navegacion';
import type { CajaColision } from '../../src/mundo/Colisiones';
import { Rejilla } from '../../src/mundo/Rejilla';
import { SitiosDePaso } from '../../src/mundo/SitiosDePaso';
import { sinMuebles } from './contextoFalso';

const C = CONFIG.celda;
/** Una caja en celdas (con decimales), en metros. */
const caja = (x0: number, y0: number, x1: number, y1: number): CajaColision => ({ minX: x0 * C, minZ: y0 * C, maxX: x1 * C, maxZ: y1 * C });
const CUARTO = ['#######', '#.....#', '#.....#', '#.....#', '#######'];

describe('Los sitios donde no espera (B6)', () => {
  it('cuenta dónde se queda de pie, no el centro de la celda; y si mueven el mueble, vuelve a mirar', () => {
    const r = new Rejilla(CUARTO);
    // Un mueble en media celda (2,1) la corre hacia abajo: hacia la nota de (2,2), que desde el centro queda a más de un metro.
    let cajas = [caja(2, 1, 3, 1.55)];
    const h = sinMuebles(r, cajas);
    const nota = { x: r.centro(2), z: r.centro(1) + 1.05, radio: 1 };
    const s = new SitiosDePaso(r, [], [nota], (gx, gy) => (cajas.length ? h.paso(gx, gy) : { x: r.centro(gx), z: r.centro(gy) }));
    expect(Math.hypot(r.centro(2) - nota.x, r.centro(1) - nota.z)).toBeGreaterThan(1);
    expect(s.estorba(2, 1)).toBe(true);
    expect(s.estorba(2, 2), 'la de la nota').toBe(true);
    expect(s.estorba(5, 1), 'lejos').toBe(false);
    cajas = [];
    expect(s.estorba(2, 1), 'lo ya mirado se conserva').toBe(true);
    s.olvidar();
    expect(s.estorba(2, 1), 'sin el mueble, espera en el centro').toBe(false);
  });
});

describe('La holgura entre muebles', () => {
  it('sin muebles, el centro de la celda y sin costo', () => {
    const r = new Rejilla(CUARTO);
    const h = sinMuebles(r);
    expect(h.paso(2, 2)).toMatchObject({ x: r.centro(2), z: r.centro(2) });
    expect(h.costo(2, 2, 1, 2)).toBe(0);
  });

  it('con un mueble que ocupa media celda, pasa por la otra media: dentro de la celda y sin arrimarse a los muros', () => {
    const r = new Rejilla(CUARTO);
    // Contra el muro de arriba, sobre las celdas (2,1) y (3,1), de media celda de fondo.
    const h = sinMuebles(r, [caja(2, 1, 4, 1.55)]);
    const p = h.paso(2, 1);
    expect(p.libre).toBeGreaterThan(0.2);
    expect(p.z).toBeGreaterThan(1.55 * C);
    expect(p.z).toBeLessThan(2 * C);
    // Una celda de esquina: el punto se aparta del mueble, pero no se mete en la pared.
    const q = sinMuebles(r, [caja(1.4, 1.4, 2, 2)]).paso(1, 1);
    expect(q.x).toBeGreaterThanOrEqual(1 * C + 0.3);
    expect(q.z).toBeGreaterThanOrEqual(1 * C + 0.3);
  });

  it('rodea un mueble si hay por dónde, y si no lo hay, pasa igual: nunca se queda sin camino', () => {
    const r = new Rejilla(CUARTO);
    const n = new Navegacion(r);
    const cruzado = sinMuebles(r, [caja(3, 2, 4, 3)]);
    const rodeo = n.buscar({ gx: 1, gy: 2 }, { gx: 5, gy: 2 }, (gx, gy, ax, ay) => cruzado.costo(gx, gy, ax, ay))!;
    expect(rodeo.some((c) => c.gx === 3 && c.gy === 2)).toBe(false);
    const pasillo = new Rejilla(['#######', '#.....#', '#######']);
    const lleno = sinMuebles(pasillo, [caja(3, 1, 4, 2)]);
    const camino = new Navegacion(pasillo).buscar({ gx: 1, gy: 1 }, { gx: 5, gy: 1 }, (gx, gy, ax, ay) => lleno.costo(gx, gy, ax, ay))!;
    expect(camino).toHaveLength(5);
    expect(lleno.costo(3, 1)).toBeGreaterThan(2);
    expect(lleno.cabe(3, 1)).toBe(false);
  });

  it('cuenta el tramo entre dos celdas, no solo cada una: un mueble en la mitad también se rodea', () => {
    const r = new Rejilla(CUARTO);
    // Una mesa angosta justo entre (2,2) y (3,2): los dos puntos de paso caben, el tramo no.
    const h = sinMuebles(r, [caja(2.85, 1.9, 3.15, 3.1)]);
    expect(h.costo(2, 2) + h.costo(3, 2)).toBeLessThan(0.5);
    expect(h.costo(3, 2, 2, 2)).toBeGreaterThan(2);
    expect(h.costo(3, 1, 2, 1), 'por arriba, libre').toBeLessThan(0.5);
  });

  it('si alguien mueve el mueble, lo vuelve a mirar', () => {
    const r = new Rejilla(CUARTO);
    const cajas = [caja(3, 2, 4, 3)];
    const h = sinMuebles(r, cajas);
    expect(h.cabe(3, 2)).toBe(false);
    cajas[0] = caja(1, 1, 2, 2);
    expect(h.cabe(3, 2), 'todavía no sabe').toBe(false);
    h.olvidar();
    expect(h.cabe(3, 2)).toBe(true);
    expect(h.cabe(1, 1)).toBe(false);
  });
});
