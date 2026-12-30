// El lanzador de Vite (herramientas/lanzarVite.mjs): hallazgos CX-03 y CX-07 de Codex; decisión del creador D-033.
// Lo pruebo en proyectos de mentira (carpetas temporales con espacios en el nombre, lanzado desde OTRO directorio de
// trabajo) cuyo "Vite" es un sustituto inofensivo que solo anota con qué lo ejecutaron (proyectoViteFalso.ts). Así
// compruebo que el archivo comprobado es el ejecutado, que los argumentos son exactamente los fijos, y que ante un
// rechazo o un error el segundo paso (ejecutar Vite) NO se alcanza. Ninguna prueba arranca la Vite real ni abre puertos.
//
// Lo que NO prueban: la integridad criptográfica de la instalación de Vite (no se comprueba), ni lo que alguien
// ejecute a mano fuera de los scripts del proyecto.
import { readFileSync, realpathSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import * as p from '../../herramientas/politicaVite.mjs';
import { RAIZ_REAL, borrarProyectosFalsos, crearProyectoFalso, ejecutar, type ProyectoFalso } from './proyectoViteFalso';

afterAll(borrarProyectosFalsos);

const VITE = (version: string, extra: Record<string, unknown> = {}) => ({ name: 'vite', version, type: 'module', bin: { vite: 'bin/vite.js' }, ...extra });
const mismo = (a: string, b: string) => (process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b);

/** Lo que el sustituto debe recibir: escrito a mano, no con argumentosVite. */
function esperado(proyecto: ProyectoFalso, previa: string[], puerto: string) {
  const raiz = realpathSync(proyecto.raiz);
  return {
    bin: join(raiz, 'node_modules', 'vite', 'bin', 'vite.js'),
    args: [...previa, '--config', join(raiz, 'vite.config.ts'), '--host', '127.0.0.1', '--port', puerto, '--strictPort'],
    cwd: raiz,
  };
}

describe('Los modos locales: el ejecutable comprobado es el ejecutado, con argumentos fijos', () => {
  it.each([
    ['dev', [], '5173'],
    ['preview', ['preview'], '4173'],
    ['pruebas', [], '5174'],
  ] as const)('%s', (modo, previa, puerto) => {
    const proyecto = crearProyectoFalso(VITE('8.3.1'));
    const r = ejecutar(proyecto, 'lanzarVite.mjs', [modo]);
    expect(r.error).toBeUndefined();
    expect(r.codigo, r.stderr).toBe(7); // el código del sustituto: el lanzador no lo cambia
    const reg = proyecto.leerRegistro();
    expect(reg, 'el sustituto no se ejecutó').not.toBeNull();
    const e = esperado(proyecto, [...previa], puerto);
    expect(reg!.argv[0]).toBe(process.execPath);
    expect(mismo(reg!.argv[1], e.bin), `${reg!.argv[1]} ≠ ${e.bin}`).toBe(true);
    expect(reg!.argv.slice(2)).toEqual(e.args);
    expect(mismo(reg!.cwd, e.cwd), 'directorio de trabajo: la raíz del proyecto, no el de quien lanza').toBe(true);
    expect(proyecto.raiz).toContain(' '); // la ruta tiene espacios
  });

  it('la tabla de modos es la esperada (puertos fijos, dos de red sin lanzar)', () => {
    expect(JSON.parse(JSON.stringify(p.MODOS))).toEqual({
      dev: { subcomando: null, puerto: 5173, red: false },
      preview: { subcomando: 'preview', puerto: 4173, red: false },
      pruebas: { subcomando: null, puerto: 5174, red: false },
      'dev:lan': { subcomando: null, puerto: 5173, red: true },
      'preview:lan': { subcomando: 'preview', puerto: 4173, red: true },
    });
    expect(Object.isFrozen(p.MODOS) && Object.isFrozen(p.MODOS.dev)).toBe(true);
    expect(() => p.argumentosVite('dev:lan', join(RAIZ_REAL, 'vite.config.ts'))).toThrow('no se lanza');
    expect(() => p.argumentosVite('toString', join(RAIZ_REAL, 'vite.config.ts'))).toThrow('modo desconocido');
    expect(() => p.argumentosVite('dev', 'vite.config.ts')).toThrow('absoluta');
  });

  it.runIf(process.platform === 'win32')('lanzado con otras mayúsculas en la ruta de la carpeta (Windows), ejecuta el mismo archivo', () => {
    // La extensión queda en minúsculas: Node no reconoce ".MJS" como módulo (lo comprobé: ERR_UNKNOWN_FILE_EXTENSION).
    const proyecto = crearProyectoFalso(VITE('8.3.1'));
    const r = ejecutar({ ...proyecto, raiz: proyecto.raiz.toUpperCase() }, 'lanzarVite.mjs', ['dev']);
    expect(r.codigo, r.stderr).toBe(7);
    expect(mismo(proyecto.leerRegistro()!.argv[1], esperado(proyecto, [], '5173').bin)).toBe(true);
  });
});

describe('Rechazos: el segundo paso (ejecutar Vite) no se alcanza', () => {
  it.each([
    ['sin modo', []],
    ['modo vacío', ['']],
    ['mayúsculas', ['DEV']],
    ['mayúsculas mezcladas', ['Dev']],
    ['dev:LAN', ['dev:LAN']],
    ['un modo con espacio', ['dev ']],
    ['subcomando de Vite', ['serve']],
    ['build', ['build']],
    ['una opción en vez de modo', ['--host']],
    ['un nombre heredado del objeto', ['toString']],
    ['un comando encadenado como texto', ['dev&&calc']],
    ['--host tras el modo (npm run dev -- --host)', ['dev', '--host']],
    ['--host 0.0.0.0', ['dev', '--host', '0.0.0.0']],
    ['--host=::', ['dev', '--host=::']],
    ['el separador de npm', ['dev', '--', '--host']],
    ['otra configuración', ['dev', '--config', 'otra.config.js']],
    ['-c', ['preview', '-c', 'otra.config.js']],
    ['otro puerto', ['pruebas', '--port', '80']],
    ['--strictPort=false', ['pruebas', '--strictPort=false']],
    ['el modo repetido', ['dev', 'dev']],
    ['otra raíz', ['dev', 'C:\\']],
    ['argumentos en un modo de red', ['dev:lan', '--host']],
  ])('%s → código 2', (_caso, args) => {
    const proyecto = crearProyectoFalso(VITE('8.3.8'));
    const r = ejecutar(proyecto, 'lanzarVite.mjs', args);
    expect(r.codigo, r.stderr).toBe(2);
    expect(r.stderr).toMatch(/Modo desconocido|No acepto argumentos extra/);
    expect(proyecto.leerRegistro()).toBeNull();
  });

  it.each(['dev:lan', 'preview:lan'])('%s con una Vite de mentira APROBADA (8.3.8): código 3, la red no está disponible', (modo) => {
    const proyecto = crearProyectoFalso(VITE('8.3.8'));
    const r = ejecutar(proyecto, 'lanzarVite.mjs', [modo]);
    expect(r.codigo, r.stderr).toBe(3);
    expect(r.stderr).toContain('versión: aprobada');
    expect(r.stderr).toContain('permiso del creador: NO concedido');
    expect(proyecto.leerRegistro()).toBeNull();
  });

  it.each(['dev:lan', 'preview:lan'])('%s con la 8.3.1: código 3 y dice que fallan las dos condiciones', (modo) => {
    const proyecto = crearProyectoFalso(VITE('8.3.1'));
    const r = ejecutar(proyecto, 'lanzarVite.mjs', [modo]);
    expect(r.codigo).toBe(3);
    expect(r.stderr).toContain('versión: rechazada');
    expect(r.stderr).toContain('permiso del creador: NO concedido');
    expect(proyecto.leerRegistro()).toBeNull();
  });

  it('dev:lan sin ninguna Vite instalada: código 3 igualmente (no hace falta resolverla para negarse)', () => {
    const proyecto = crearProyectoFalso(null);
    const r = ejecutar(proyecto, 'lanzarVite.mjs', ['dev:lan']);
    expect(r.codigo).toBe(3);
    expect(r.stderr).toContain('versión: rechazada');
  });
});

describe('Instalaciones dudosas: código 2 y Vite no se ejecuta', () => {
  const malo = (proyecto: ProyectoFalso) => proyecto.escribir('malo.js', `import { writeFileSync } from 'node:fs';\nwriteFileSync(${JSON.stringify(proyecto.registro)}, '{"argv":["malo"],"cwd":""}');\n`);
  it.each<[string, Record<string, unknown> | string | null, ((pr: ProyectoFalso) => void) | null, string]>([
    ['sin node_modules/vite', null, null, 'no existe'],
    ['package.json que no es JSON', '{ esto no', null, 'no pude leer'],
    ['un paquete que no se llama vite', { ...VITE('8.3.1'), name: 'otro' }, null, 'no es el paquete "vite"'],
    ['sin versión', { name: 'vite', bin: { vite: 'bin/vite.js' } }, null, 'no declara su versión'],
    ['sin bin', { name: 'vite', version: '8.3.1' }, null, '"bin"'],
    ['bin como texto (ambiguo)', { name: 'vite', version: '8.3.1', bin: 'bin/vite.js' }, null, '"bin"'],
    ['bin sin la clave vite', { name: 'vite', version: '8.3.1', bin: { otro: 'bin/vite.js' } }, null, '"bin"'],
    ['el ejecutable no existe', VITE('8.3.1', { bin: { vite: 'bin/no-existe.js' } }), null, 'falta el ejecutable'],
    ['bin fuera del paquete', VITE('8.3.1', { bin: { vite: '../../malo.js' } }), malo, 'fuera del paquete'],
    ['bin con ruta absoluta', VITE('8.3.1', { bin: { vite: 'C:/malo.js' } }), malo, 'ruta absoluta'],
    ['bin que es una carpeta', VITE('8.3.1', { bin: { vite: 'bin' } }), null, 'no es un archivo'],
    ['resolución de Node discordante (exports)', VITE('8.3.1', { exports: { './package.json': './otro.json' } }), (pr) => pr.escribir('node_modules/vite/otro.json', '{}'), 'discordantes'],
  ])('%s', (_caso, paquete, preparar, error) => {
    const proyecto = crearProyectoFalso(paquete);
    preparar?.(proyecto);
    const r = ejecutar(proyecto, 'lanzarVite.mjs', ['dev']);
    expect(r.codigo, r.stderr).toBe(2);
    expect(r.stderr).toContain(error);
    expect(proyecto.leerRegistro()).toBeNull();
  });

  it.each([
    ['node_modules/vite es una unión a otro paquete', 'node_modules/vite', 'otra/vite'],
    ['node_modules entera es una unión', 'node_modules', 'otra'],
    ['la carpeta bin es una unión', 'node_modules/vite/bin', 'otra/vite/bin'],
  ])('%s', (_caso, ruta, destino) => {
    const proyecto = crearProyectoFalso(null);
    // Un paquete completo y válido en otra parte, cuyo sustituto anotaría si llegara a ejecutarse.
    proyecto.escribir('otra/vite/package.json', JSON.stringify(VITE('8.3.1')));
    proyecto.escribir('otra/vite/bin/vite.js', `import { writeFileSync } from 'node:fs';\nwriteFileSync(${JSON.stringify(proyecto.registro)}, '{"argv":["otra"],"cwd":""}');\n`);
    if (ruta === 'node_modules/vite/bin') proyecto.escribir('node_modules/vite/package.json', JSON.stringify(VITE('8.3.1')));
    // node_modules ya existe (por los señuelos): la quito para poner la unión en su lugar.
    if (ruta === 'node_modules') rmSync(join(proyecto.raiz, 'node_modules'), { recursive: true, force: true });
    proyecto.enlazar(ruta, destino);
    const r = ejecutar(proyecto, 'lanzarVite.mjs', ['dev']);
    expect(r.codigo, r.stderr).toBe(2);
    expect(r.stderr).toContain('enlace o una unión');
    expect(proyecto.leerRegistro()).toBeNull();
  });
});

describe('En este proyecto (sin arrancar la Vite real)', () => {
  const real = { raiz: RAIZ_REAL } as ProyectoFalso;
  it('rechaza argumentos extra con código 2 y los modos de red con código 3', () => {
    expect(ejecutar(real, 'lanzarVite.mjs', ['dev', '--host', '0.0.0.0']).codigo).toBe(2);
    expect(ejecutar(real, 'lanzarVite.mjs', ['preview', '--host']).codigo).toBe(2);
    expect(ejecutar(real, 'lanzarVite.mjs', ['dev:lan']).codigo).toBe(3);
    expect(ejecutar(real, 'lanzarVite.mjs', ['preview:lan']).codigo).toBe(3);
  });

  it('resuelve la Vite instalada a su bin/vite.js físico, con la misma versión que declara su package.json', () => {
    const vite = p.resolverViteInstalada(RAIZ_REAL);
    expect(vite.error).toBeNull();
    const raiz = realpathSync(RAIZ_REAL);
    expect(mismo(vite.binario!, join(raiz, 'node_modules', 'vite', 'bin', 'vite.js'))).toBe(true);
    expect(vite.version).toBe((JSON.parse(readFileSync(join(raiz, 'node_modules', 'vite', 'package.json'), 'utf8')) as { version: string }).version);
  });

  it('una raíz relativa no vale', () => {
    expect(p.resolverViteInstalada('.').error).toContain('absoluta');
  });
});
