// Los bordes de smoothstep, de menor a mayor (CX-49 y CL-09): al revés, GLSL ES no dice qué sale. En el PC del creador salía bien, y en
// un celular puede no salir. Reviso todos los sombreadores que escribo, también los que llevan un margen (0.25 - w, 0.25 + w).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(process.cwd(), 'src');
const archivos = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(ts|glsl)$/.test(f));

/** Los dos bordes de cada `smoothstep(` de un texto, con sus paréntesis bien contados. */
function bordes(texto: string): Array<[string, string]> {
  return [...texto.matchAll(/smoothstep\s*\(/g)].flatMap((m) => {
    const partes = [''];
    let hondo = 0;
    for (let i = m.index + m[0].length; i < texto.length && hondo >= 0; i++) {
      const c = texto[i];
      if (c === '(') hondo++;
      if (c === ')') hondo--;
      if (c === ',' && hondo === 0) partes.push('');
      else if (hondo >= 0) partes[partes.length - 1] += c;
    }
    return partes.length === 3 ? [[partes[0].trim(), partes[1].trim()] as [string, string]] : [];
  });
}
/** Cuánto vale un borde si es un número, o uno con un margen positivo (`0.25 - w`); null si depende de otra cosa. */
function cuanto(borde: string): number | null {
  const m = /^(-?[\d.]+)(?:\s*([+-])\s*[a-z]\w*)?$/i.exec(borde);
  return m ? Number(m[1]) + (m[2] === '+' ? 1e-6 : m[2] === '-' ? -1e-6 : 0) : null;
}
const alReves = ([a, b]: [string, string]) => {
  const [x, y] = [cuanto(a), cuanto(b)];
  if (x !== null && y !== null) return x >= y;
  // «algo + w» antes que «algo - w».
  const [p, q] = [/^(.+?)\s*\+\s*(\w+)$/.exec(a), /^(.+?)\s*-\s*(\w+)$/.exec(b)];
  return p !== null && q !== null && p[1] === q[1] && p[2] === q[2];
};

describe('Los smoothstep de los sombreadores', () => {
  it('reconoce los que van al revés', () => {
    const malos = ['smoothstep(0.3, 0.05, length(x))', 'smoothstep(0.25 + w, 0.25 - w, abs(f(a, b)))', 'smoothstep(atras + w, atras - w, y)', 'smoothstep(1.0, 1.0, r)'];
    const buenos = ['smoothstep(0.05, 0.3, length(x))', 'smoothstep(0.25 - w, 0.25 + w, x)', 'smoothstep(-0.02, 0.12, alto)', 'smoothstep(ancho, ancho + w, x)', 'smoothstep(0.28, exterior, d)'];
    expect(malos.map((t) => bordes(t).some(alReves))).toEqual([true, true, true, true]);
    expect(buenos.map((t) => bordes(t).some(alReves))).toEqual([false, false, false, false, false]);
  });

  it('todos van de menor a mayor', () => {
    const todos = archivos.flatMap((f) => bordes(readFileSync(join(SRC, f), 'utf8')).map((b) => ({ f, b })));
    expect(todos.length, 'los encuentra').toBeGreaterThan(50);
    expect(todos.filter(({ b }) => alReves(b)).map(({ f, b }) => `${f}: smoothstep(${b.join(', ')}, …)`)).toEqual([]);
  });
});
