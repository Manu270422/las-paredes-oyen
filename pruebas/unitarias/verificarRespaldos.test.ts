// El inventario y verificador de respaldos (herramientas/verificarRespaldos.mjs; hallazgo CX-08 de Codex, decisión del
// creador D-032). Es el mismo archivo que acompaña al inventario de D:\Respaldos (misma huella SHA-256). Aquí lo pruebo
// en respaldos de mentira, en carpetas temporales, como proceso aparte: los códigos esperados están escritos a mano.
// Códigos: 0 correcto · 1 la verificación encontró problemas · 2 uso incorrecto o error de lectura.
//
// Lo que NO prueban: que un respaldo sirva para reconstruir el proyecto (eso lo prueba la reconstrucción), ni que la
// huella del inventario proteja contra quien cambie a la vez el inventario y su huella.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, truncateSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';

const HERRAMIENTA = fileURLToPath(new URL('../../herramientas/verificarRespaldos.mjs', import.meta.url));
const temporales: string[] = [];
afterAll(() => { for (const d of temporales) rmSync(d, { recursive: true, force: true }); });

const sha = (b: Buffer | string) => createHash('sha256').update(b).digest('hex');
function correr(args: string[]) {
  const r = spawnSync(process.execPath, [HERRAMIENTA, ...args], { cwd: tmpdir(), encoding: 'utf8', timeout: 30_000 });
  return { codigo: r.status, salida: `${r.stdout}\n${r.stderr}` };
}

/** Dos respaldos de mentira (uno con manifiesto interno y archivos de reconstrucción) y su inventario verificado. */
function respaldosFalsos() {
  const raiz = mkdtempSync(join(tmpdir(), 'lpo respaldos '));
  temporales.push(raiz);
  const poner = (ruta: string, datos: string | Buffer) => {
    mkdirSync(dirname(join(raiz, ruta)), { recursive: true });
    writeFileSync(join(raiz, ruta), datos);
  };
  poner('uno/RECONSTRUCCION.md', '# cómo reconstruir\n');
  poner('uno/base/repositorio.bundle', Buffer.from([0, 1, 2, 3, 250, 251]));
  poner('uno/datos/informe con espacios.md', 'contenido\n');
  const manifiesto = ['RECONSTRUCCION.md', 'base/repositorio.bundle', 'datos/informe con espacios.md']
    .map((r) => `${sha(readFileSync(join(raiz, 'uno', r)))}  ${r}`).join('\n') + '\n';
  poner('uno/SHA256SUMS-respaldo.txt', manifiesto);
  poner('dos/notas.txt', 'otra copia\n');
  mkdirSync(join(raiz, 'dos', 'vacia'));
  mkdirSync(join(raiz, 'inventario'));
  const inventario = join(raiz, 'inventario', 'INVENTARIO.txt');
  const creado = correr(['inventariar', raiz, inventario, 'uno', 'dos']);
  expect(creado.codigo, creado.salida).toBe(0);
  return { raiz, inventario, ruta: (r: string) => join(raiz, r) };
}

describe('verificarRespaldos.mjs', () => {
  it('inventaria: rutas, tamaños, SHA-256, recuentos, manifiestos y archivos necesarios; y la huella aparte', () => {
    const { inventario } = respaldosFalsos();
    const texto = readFileSync(inventario, 'utf8');
    expect(texto.startsWith('# inventario-respaldos v1\n')).toBe(true);
    expect(texto).toContain('RESPALDO uno archivos=4 ');
    expect(texto).toContain('RESPALDO dos archivos=1 bytes=11 vacias=1');
    expect(texto).toContain(`ARCHIVO ${sha('contenido\n')} 10 uno/datos/informe con espacios.md`);
    expect(texto).toContain('MANIFIESTO uno/SHA256SUMS-respaldo.txt');
    expect(texto).toContain('NECESARIO uno/base/repositorio.bundle');
    expect(texto).toContain('VACIA dos/vacia');
    expect(texto).toMatch(/\nFIN respaldos=2 archivos=5 bytes=\d+\n$/);
    expect(readFileSync(`${inventario}.sha256`, 'utf8')).toBe(`${sha(texto)}  INVENTARIO.txt\n`);
  });

  it('una copia intacta: código 0', () => {
    const { raiz, inventario } = respaldosFalsos();
    const r = correr(['verificar', raiz, inventario]);
    expect(r.codigo, r.salida).toBe(0);
    expect(r.salida).toContain('VERIFICACIÓN CORRECTA');
  });

  it.each<[string, (f: ReturnType<typeof respaldosFalsos>) => void, string]>([
    ['falta un archivo necesario para reconstruir', (f) => unlinkSync(f.ruta('uno/base/repositorio.bundle')), 'necesario para reconstruir'],
    ['falta el manifiesto interno', (f) => unlinkSync(f.ruta('uno/SHA256SUMS-respaldo.txt')), 'FALTA «SHA256SUMS-respaldo.txt» (necesario'],
    ['falta la receta de reconstrucción', (f) => unlinkSync(f.ruta('uno/RECONSTRUCCION.md')), 'FALTA «RECONSTRUCCION.md» (necesario'],
    ['un byte cambiado (mismo tamaño)', (f) => writeFileSync(f.ruta('uno/base/repositorio.bundle'), Buffer.from([0, 1, 2, 3, 250, 252])), 'OTRO contenido'],
    ['un archivo truncado', (f) => truncateSync(f.ruta('dos/notas.txt'), 3), 'tiene 3 bytes'],
    ['un archivo que sobra', (f) => writeFileSync(f.ruta('dos/extra.txt'), 'x'), 'SOBRA «extra.txt»'],
    ['falta la carpeta vacía', (f) => rmSync(f.ruta('dos/vacia'), { recursive: true }), 'falta la carpeta vacía'],
    ['falta un respaldo entero', (f) => rmSync(f.ruta('dos'), { recursive: true }), 'la carpeta del respaldo no existe'],
    ['falta la huella del inventario', (f) => unlinkSync(`${f.inventario}.sha256`), 'Falta la huella del inventario'],
    ['el inventario alterado (huella intacta)', (f) => appendFileSync(f.inventario, 'ARCHIVO x\n'), 'NO coincide con su huella'],
    ['el inventario en CRLF', (f) => {
      const t = readFileSync(f.inventario, 'utf8').replace(/\n/g, '\r\n');
      writeFileSync(f.inventario, t);
      writeFileSync(`${f.inventario}.sha256`, `${sha(t)}  INVENTARIO.txt\n`);
    }, 'no es texto LF'],
    ['rutas duplicadas por mayúsculas en el inventario (huella recalculada)', (f) => {
      const t = readFileSync(f.inventario, 'utf8').replace('\nARCHIVO ', `\nARCHIVO ${sha('x')} 1 uno/RECONSTRUCCION.MD\nARCHIVO `);
      writeFileSync(f.inventario, t);
      writeFileSync(`${f.inventario}.sha256`, `${sha(t)}  INVENTARIO.txt\n`);
    }, 'ruta duplicada'],
    ['el manifiesto interno no cuadra con su respaldo', (f) => {
      // Cambio a la vez el archivo y su línea del inventario: solo el manifiesto interno lo delata.
      writeFileSync(f.ruta('uno/datos/informe con espacios.md'), 'otro\n');
      const t = readFileSync(f.inventario, 'utf8').replace(`${sha('contenido\n')} 10 uno/datos`, `${sha('otro\n')} 5 uno/datos`)
        .replace(/RESPALDO uno archivos=4 bytes=(\d+)/, (_m, b: string) => `RESPALDO uno archivos=4 bytes=${Number(b) - 5}`)
        .replace(/FIN respaldos=2 archivos=5 bytes=(\d+)/, (_m, b: string) => `FIN respaldos=2 archivos=5 bytes=${Number(b) - 5}`);
      writeFileSync(f.inventario, t);
      writeFileSync(`${f.inventario}.sha256`, `${sha(t)}  INVENTARIO.txt\n`);
    }, 'SHA256SUMS-respaldo.txt: «datos/informe con espacios.md» no coincide'],
  ])('%s → código 1', (_caso, estropear, motivo) => {
    const f = respaldosFalsos();
    estropear(f);
    const r = correr(['verificar', f.raiz, f.inventario]);
    expect(r.codigo, r.salida).toBe(1);
    expect(r.salida).toContain(motivo);
    expect(r.salida).toContain('VERIFICACIÓN FALLIDA');
  });

  it.each<[string, (f: ReturnType<typeof respaldosFalsos>) => string[]]>([
    ['sin argumentos', () => []],
    ['una orden desconocida', (f) => ['comprobar', f.raiz, f.inventario]],
    ['verificar con argumentos de más', (f) => ['verificar', f.raiz, f.inventario, 'uno']],
    ['inventariar sin respaldos', (f) => ['inventariar', f.raiz, join(f.raiz, 'otro.txt')]],
    ['un inventario que no existe', (f) => ['verificar', f.raiz, join(f.raiz, 'no-existe.txt')]],
    ['inventariar encima de uno que ya existe (no sobrescribe)', (f) => ['inventariar', f.raiz, f.inventario, 'uno']],
  ])('%s → código 2', (_caso, args) => {
    const f = respaldosFalsos();
    const antes = readFileSync(f.inventario);
    const r = correr(args(f));
    expect(r.codigo, r.salida).toBe(2);
    expect(readFileSync(f.inventario).equals(antes), 'el inventario no cambia').toBe(true);
  });
});
