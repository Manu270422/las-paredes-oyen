// Los documentos que se siguen escribiendo solos (M26): el orden es el de lo que ocurrió, y nada se pierde al traducir.
import { describe, expect, it } from 'vitest';
import { CORTE, escribir } from '../../src/narrativa/Renglones';
import { PISOS } from '../../src/pisos/catalogo';

const doc = {
  paginas: ['uno', 'dos'],
  renglones: [
    { pagina: 1, si: 'a', texto: 'A' },
    { pagina: 1, si: 'b', texto: 'B' },
    { pagina: 0, si: 'b', texto: 'otra página' },
    { pagina: 1, sin: 'b', alFinal: true, texto: 'pendiente' },
  ],
};

describe('escribir', () => {
  it('sin banderas, solo lo que estaba y lo pendiente', () => {
    expect(escribir(doc, new Set())).toEqual(['uno', ['dos', 'pendiente'].join(CORTE)]);
  });

  it('los renglones van en el orden en que ocurrió cada cosa, no en el que están escritos', () => {
    expect(escribir(doc, new Set(['b', 'a']))[1]).toBe(['dos', 'B', 'A'].join(CORTE));
    expect(escribir(doc, new Set(['a', 'x', 'b']))[1]).toBe(['dos', 'A', 'B'].join(CORTE));
  });

  it('lo pendiente va al final y se borra cuando ocurre', () => {
    expect(escribir(doc, new Set(['a']))[1]).toBe(['dos', 'A', 'pendiente'].join(CORTE));
    expect(escribir(doc, new Set(['a', 'b'])).join()).not.toContain('pendiente');
  });

  it('un documento sin renglones queda igual, y no toco el original', () => {
    expect(escribir({ paginas: ['x'] }, new Set(['a']))).toEqual(['x']);
    expect(doc.paginas).toEqual(['uno', 'dos']);
  });
});

describe('los del juego', () => {
  const documentos = PISOS.flatMap((p) => Object.values(p.documentos).map((d) => ({ d, ingles: p.ingles ?? {} }))).filter(({ d }) => d.renglones);

  it('cada renglón cae en una página que existe y tiene su inglés', () => {
    expect(documentos.length).toBeGreaterThan(0);
    for (const { d, ingles } of documentos)
      for (const r of d.renglones!) {
        expect(d.paginas[r.pagina], `${d.id}: ${r.texto}`).toBeDefined();
        expect(Object.keys(ingles).some((k) => k.trim() === r.texto.trim()), `${d.id}: «${r.texto.trim()}» en inglés`).toBe(true);
      }
  });

  it('ninguna línea está condicionada a una bandera imposible: o es del piso, o la marca el motor', () => {
    // (Un renglón fijo sin condición está siempre: no depende de ninguna bandera.)
    for (const { d } of documentos) for (const r of d.renglones!.filter((x) => x.si || x.sin || !x.fijo)) expect(r.si ?? r.sin, r.texto).toMatch(/^(leyo|recuerdo|golpe|medido|pasillo|cinta|lugar|llego|averiguo|objeto|citofono|coro|cerradura|turno):/);
  });
});
