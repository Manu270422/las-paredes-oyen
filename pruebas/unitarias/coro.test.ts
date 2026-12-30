// El coro (M27): lo que tiene que cumplirse para que a cada quien se le reconozca de oído y para que la historia cruce de piso
// sin estorbarle a la principal. Cómo suena y cómo se juega lo prueban los recorridos (coro.spec.ts).
import { describe, expect, it } from 'vitest';
import { PISOS } from '../../src/pisos/catalogo';
import { ANDRES, AURELIO, CORO, HERNANDO, ROSALBA, VOCES } from '../../src/pisos/coro';
import type { DefManera } from '../../src/mundo/datos/TiposMapa';

const MANERAS: Record<string, DefManera> = { ROSALBA, ANDRES, HERNANDO, AURELIO };
/** Lo que se cuenta con el oído: cuántos golpes y cómo se agrupan (un silencio de más de 0,7 s parte un grupo de otro). */
const seOye = (m: DefManera): string => {
  const grupos = [1];
  m.golpes.slice(1).forEach(([t], i) => (t - m.golpes[i][0] > 0.7 ? grupos.push(1) : grupos[grupos.length - 1]++));
  return grupos.join('+');
};

describe('El coro', () => {
  it('cada quien golpea distinto: se cuenta con el oído, sin depender del timbre ni del volumen', () => {
    expect(Object.fromEntries(Object.entries(MANERAS).map(([n, m]) => [n, seOye(m)]))).toEqual({ ROSALBA: '3', ANDRES: '2+1', HERNANDO: '8', AURELIO: '2+2' });
    for (const [n, m] of Object.entries(MANERAS)) {
      expect(m.golpes.every(([t], i) => i === 0 || t > m.golpes[i - 1][0]), `${n}: en orden`).toBe(true);
      expect(m.golpes.every(([, f]) => f > 0 && f <= 1), `${n}: fuerzas`).toBe(true);
    }
  });

  it('en cada piso hay uno, con su propia bandera, y ninguna campaña la pide', () => {
    const porPiso = PISOS.map((p) => p.mapa.recuerdos?.voz?.bandera);
    expect(new Set(porPiso)).toEqual(new Set([CORO.rosalba, CORO.andres, CORO.hernando, CORO.aurelio]));
    for (const p of PISOS) {
      expect(p.objetivos.filter((o) => o.bandera.startsWith('coro:')), `${p.id}: no es un objetivo`).toEqual([]);
      const pide = JSON.stringify([p.reglas, p.puntosControl, p.ascensor ?? null, p.escaleras ?? null]);
      expect(pide, `${p.id}: ni abre ni cierra nada`).not.toContain('coro:');
    }
  });

  it('por el tubo se oyen de arriba hacia abajo, cada quien a los pisos que de verdad lo separan de la portería', () => {
    expect(VOCES.map((v) => [v.bandera, v.pisos])).toEqual([[CORO.rosalba, 3], [CORO.andres, 2], [CORO.hernando, 1], [CORO.aurelio, 0]]);
    for (const v of VOCES) {
      const piso = PISOS.find((p) => (p.mapa.recuerdos?.voz?.bandera) === v.bandera)!;
      expect(Number(piso.id.replace('piso', '')) - 1, piso.id).toBe(v.pisos);
    }
  });
});
