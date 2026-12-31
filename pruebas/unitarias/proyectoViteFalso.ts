// Proyectos de mentira para probar el lanzador y el diagnóstico de Vite SIN la Vite real: una carpeta temporal (con
// espacios en el nombre) con copias de herramientas/*.mjs y un node_modules/vite cuyo "ejecutable" es un sustituto
// inofensivo: no abre ningún puerto, solo anota en registro-vite.json con qué argumentos y desde dónde lo ejecutaron,
// y termina con el código 7. Si ese archivo no existe al final, el segundo paso (ejecutar Vite) no se alcanzó.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ_REAL = fileURLToPath(new URL('../..', import.meta.url));
const HERRAMIENTAS = ['politicaVite.mjs', 'lanzarVite.mjs', 'comprobarViteParaRed.mjs'];
const temporales: string[] = [];

/** El sustituto de bin/vite.js: anota process.argv y el directorio de trabajo en `registro`, y sale con 7. */
export function binFalso(registro: string): string {
  return `import { writeFileSync } from 'node:fs';\n`
    + `writeFileSync(${JSON.stringify(registro)}, JSON.stringify({ argv: process.argv, cwd: process.cwd() }));\n`
    + 'process.exitCode = 7;\n';
}

export interface ProyectoFalso {
  raiz: string;
  registro: string;
  /** Lo que anotó el sustituto, o null si nunca se ejecutó. */
  leerRegistro(): { argv: string[]; cwd: string } | null;
  escribir(ruta: string, contenido: string): void;
  /** Una unión (junction en Windows) en `ruta` que apunta a `destino` (rutas relativas a la raíz). */
  enlazar(ruta: string, destino: string): void;
}

/**
 * `paquete`: el node_modules/vite/package.json (objeto o texto); `null`, sin node_modules/vite. Por defecto, una Vite
 * 8.3.1 con `"bin": { "vite": "bin/vite.js" }` y el sustituto en bin/vite.js.
 */
export function crearProyectoFalso(paquete: Record<string, unknown> | string | null = { name: 'vite', version: '8.3.1', type: 'module', bin: { vite: 'bin/vite.js' } }): ProyectoFalso {
  const raiz = mkdtempSync(join(tmpdir(), 'lpo vite falso '));
  temporales.push(raiz);
  const registro = join(raiz, 'registro-vite.json');
  const escribir = (ruta: string, contenido: string) => {
    mkdirSync(dirname(join(raiz, ruta)), { recursive: true });
    writeFileSync(join(raiz, ruta), contenido);
  };
  escribir('package.json', '{"name":"proyecto-falso","private":true,"type":"module"}\n');
  escribir('vite.config.ts', '// vacío: el sustituto de Vite no lo lee\n');
  mkdirSync(join(raiz, 'herramientas'));
  for (const h of HERRAMIENTAS) copyFileSync(join(RAIZ_REAL, 'herramientas', h), join(raiz, 'herramientas', h));
  if (paquete !== null) {
    escribir('node_modules/vite/package.json', typeof paquete === 'string' ? paquete : JSON.stringify(paquete));
    escribir('node_modules/vite/bin/vite.js', binFalso(registro));
  }
  // Señuelos: lo que usaría `npx vite` o un intérprete de comandos. El lanzador no debe tocarlos.
  escribir('node_modules/.bin/vite.cmd', '@echo senuelo > "%~dp0senuelo.txt"\n');
  escribir('node_modules/.bin/vite', `#!/bin/sh\necho senuelo > "${join(raiz, 'senuelo.txt')}"\n`);
  return {
    raiz,
    registro,
    leerRegistro: () => (existsSync(registro) ? (JSON.parse(readFileSync(registro, 'utf8')) as { argv: string[]; cwd: string }) : null),
    escribir,
    enlazar: (ruta, destino) => symlinkSync(join(raiz, destino), join(raiz, ruta), process.platform === 'win32' ? 'junction' : 'dir'),
  };
}

export function borrarProyectosFalsos(): void {
  for (const d of temporales.splice(0)) rmSync(d, { recursive: true, force: true });
}

/** Ejecuto una herramienta del proyecto falso como proceso aparte, desde OTRO directorio de trabajo. */
export function ejecutar(proyecto: ProyectoFalso, herramienta: string, argumentos: string[]) {
  const r = spawnSync(process.execPath, [join(proyecto.raiz, 'herramientas', herramienta), ...argumentos], {
    cwd: tmpdir(),
    encoding: 'utf8',
    timeout: 30_000,
  });
  return { codigo: r.status, stdout: r.stdout, stderr: r.stderr, error: r.error };
}
