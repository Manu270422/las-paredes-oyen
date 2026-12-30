// La política de Vite para la red (herramientas/politicaVite.mjs) y su diagnóstico de línea de comandos
// (herramientas/comprobarViteParaRed.mjs). Hallazgos CX-02 y CX-06 de Codex; decisiones del creador D-012, D-020, D-033.
//
// CX-06: hasta B1.1 el guion tenía una marca global que, puesta, le hacía terminar con 0 SIN comprobar nada, y las
// pruebas calculaban el código esperado con la misma función que probaban. Ahora: las funciones puras están en
// politicaVite.mjs (importarla no ejecuta nada); el guion SIEMPRE comprueba; y los códigos esperados de abajo están
// escritos a mano para cada proyecto de mentira, no calculados con el código bajo prueba.
//
// Lo que estas pruebas NO prueban: que nadie pueda exponer el servidor a mano (ver politicaVite.mjs). Y un 0 del
// diagnóstico no autoriza a usar la red: falta la otra condición, el permiso del creador (hoy no concedido).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import * as p from '../../herramientas/politicaVite.mjs';
import { RAIZ_REAL, borrarProyectosFalsos, crearProyectoFalso, ejecutar } from './proyectoViteFalso';

afterAll(borrarProyectosFalsos);

describe('La política de versiones', () => {
  it('es la que fijó el creador: mínimo 8.3.8, solo las aprobadas, y la red sin permiso', () => {
    expect(p.VERSION_MINIMA).toBe('8.3.8');
    expect(p.VERSIONES_APROBADAS).toEqual(['8.3.8']);
    expect(Object.isFrozen(p.VERSIONES_APROBADAS)).toBe(true);
    expect(p.RED_AUTORIZADA).toBe(false); // D-012: cambiarlo exige una decisión del creador
    expect(p.HOST_LOCAL).toBe('127.0.0.1');
  });

  it('compara como SemVer, número a número (no como texto)', () => {
    expect(p.compararVersiones('8.3.10', '8.3.8')).toBe(1); // como texto, "8.3.10" < "8.3.8"
    expect(p.compararVersiones('8.10.0', '8.9.9')).toBe(1);
    expect(p.compararVersiones('10.0.0', '9.99.99')).toBe(1);
    expect(p.compararVersiones('8.3.7', '8.3.8')).toBe(-1);
    expect(p.compararVersiones('8.3.8', '8.3.8')).toBe(0);
    expect(() => p.compararVersiones('8.3', '8.3.8')).toThrow();
  });

  it('acepta solo 8.3.8', () => {
    expect(p.evaluarVersion('8.3.8')).toEqual({ permitida: true, motivo: expect.stringContaining('aprobadas') });
  });

  it.each([
    ['8.3.1', 'menor que la mínima'], // la instalada hoy
    ['8.3.6', 'menor que la mínima'],
    ['8.3.7', 'menor que la mínima'], // corrige el aviso crítico, pero la política pide 8.3.8
    ['7.9.9', 'menor que la mínima'],
    ['0.0.0', 'menor que la mínima'],
    ['8.3.9', 'no está en la lista'], // mayor, pero sin revisar: no es segura por ser mayor
    ['8.4.5', 'no está en la lista'],
    ['9.0.0', 'no está en la lista'],
    ['8.3.8-beta.1', 'preliminar'],
    ['8.3.8-0', 'preliminar'],
    ['8.3.9-rc.1', 'preliminar'],
    ['8.3.8+local', 'metadatos de compilación'],
    ['v8.3.8', 'no es una versión válida'],
    ['8.3', 'no es una versión válida'],
    ['8.3.8.1', 'no es una versión válida'],
    ['08.3.8', 'no es una versión válida'],
    [' 8.3.8', 'no es una versión válida'],
    ['8.3.8\n', 'no es una versión válida'],
    ['latest', 'no es una versión válida'],
    ['>=8.3.8', 'no es una versión válida'],
    ['99999999999999999999.0.0', 'no es una versión válida'],
  ])('rechaza %j (%s)', (version, motivo) => {
    const r = p.evaluarVersion(version);
    expect(r.permitida).toBe(false);
    expect(r.motivo).toContain(motivo);
  });

  it.each([[undefined], [null], [''], ['   '], [838], [{ version: '8.3.8' }]])('rechaza %j: no se pudo determinar', (valor) => {
    const r = p.evaluarVersion(valor);
    expect(r.permitida).toBe(false);
    expect(r.motivo).toContain('no se pudo determinar');
  });
});

describe('Las dos condiciones de la red son independientes (versión Y permiso del creador)', () => {
  const aprobada = { permitida: true, motivo: 'aprobada' };
  const rechazada = { permitida: false, motivo: 'rechazada' };
  it.each([
    ['versión aprobada, sin permiso', aprobada, false, false, true, false],
    ['versión rechazada, sin permiso', rechazada, false, false, false, false],
    ['versión rechazada, con permiso', rechazada, true, false, false, true],
    ['las dos', aprobada, true, true, true, true],
    ['permiso que no es exactamente true', aprobada, 'true', false, true, false],
    ['sin evaluación de versión', undefined, true, false, false, true],
  ] as const)('%s', (_caso, version, permiso, permitida, okVersion, okPermiso) => {
    const r = p.evaluarRed(version, permiso);
    expect(r).toEqual({ permitida, version: okVersion, permiso: okPermiso, motivo: expect.any(String) });
    expect(r.motivo).toContain(okPermiso ? 'permiso del creador: concedido' : 'permiso del creador: NO concedido');
  });
});

describe('El diagnóstico (comprobarViteParaRed.mjs) como proceso aparte: siempre comprueba, nunca arranca Vite', () => {
  // Códigos esperados escritos a mano (no calculados con la función bajo prueba).
  it.each([
    ['Vite 8.3.8 (aprobada)', { name: 'vite', version: '8.3.8', bin: { vite: 'bin/vite.js' } }, 0],
    ['Vite 8.3.1 (la instalada hoy)', { name: 'vite', version: '8.3.1', bin: { vite: 'bin/vite.js' } }, 1],
    ['Vite 8.3.9 (mayor, sin revisar)', { name: 'vite', version: '8.3.9', bin: { vite: 'bin/vite.js' } }, 1],
    ['Vite 8.3.8-beta.1', { name: 'vite', version: '8.3.8-beta.1', bin: { vite: 'bin/vite.js' } }, 1],
    ['sin node_modules/vite', null, 2],
    ['package.json que no es JSON', '{ esto no', 2],
    ['un paquete que no se llama vite', { name: 'otro', version: '8.3.8', bin: { vite: 'bin/vite.js' } }, 2],
    ['sin versión', { name: 'vite', bin: { vite: 'bin/vite.js' } }, 2],
    ['sin bin', { name: 'vite', version: '8.3.8' }, 2],
  ] as const)('%s → código %i', (_caso, paquete, codigo) => {
    const proyecto = crearProyectoFalso(paquete as Record<string, unknown> | string | null);
    const r = ejecutar(proyecto, 'comprobarViteParaRed.mjs', []);
    expect(r.error).toBeUndefined();
    expect(r.codigo, r.stderr).toBe(codigo);
    if (codigo === 0) {
      expect(r.stdout).toContain('no está concedido'); // el 0 no autoriza la red
      expect(r.stderr).toBe('');
    } else {
      expect(r.stderr).toContain('No abro el servidor a la red');
      expect(r.stdout).toBe('');
    }
    expect(proyecto.leerRegistro(), 'el diagnóstico ejecutó Vite').toBeNull();
  });

  it('con una carpeta node_modules/vite que es una unión (junction) a otra parte: código 2', () => {
    const proyecto = crearProyectoFalso(null);
    proyecto.escribir('otra/vite/package.json', JSON.stringify({ name: 'vite', version: '8.3.8', bin: { vite: 'bin/vite.js' } }));
    proyecto.escribir('otra/vite/bin/vite.js', '');
    proyecto.enlazar('node_modules/vite', 'otra/vite');
    const r = ejecutar(proyecto, 'comprobarViteParaRed.mjs', []);
    expect(r.codigo, r.stderr).toBe(2);
    expect(r.stderr).toContain('enlace o una unión');
  });

  it('con cualquier argumento: código 2 (no hay forma de pedirle que no compruebe)', () => {
    const proyecto = crearProyectoFalso({ name: 'vite', version: '8.3.8', bin: { vite: 'bin/vite.js' } });
    for (const extra of [['--skip'], ['--solo-biblioteca'], ['x', 'y']]) {
      const r = ejecutar(proyecto, 'comprobarViteParaRed.mjs', extra);
      expect(r.codigo, extra.join(' ')).toBe(2);
    }
  });

  it('el guion no tiene ninguna marca ni variable que salte la comprobación', () => {
    const texto = readFileSync(join(RAIZ_REAL, 'herramientas', 'comprobarViteParaRed.mjs'), 'utf8');
    expect(texto).not.toMatch(/globalThis/);
    expect(texto).not.toMatch(/process\.env/);
  });

  it('en este proyecto, con la Vite 8.3.1 instalada, termina con 1 (rechazo)', () => {
    const instalada = (JSON.parse(readFileSync(join(RAIZ_REAL, 'node_modules', 'vite', 'package.json'), 'utf8')) as { version: string }).version;
    const r = ejecutar({ raiz: RAIZ_REAL } as Parameters<typeof ejecutar>[0], 'comprobarViteParaRed.mjs', []);
    // Mientras siga la 8.3.1, el rechazo es obligatorio (si cambia tras B2, revisar la política, no la prueba).
    if (instalada === '8.3.1') {
      expect(r.codigo).toBe(1);
      expect(r.stderr).toContain('Vite 8.3.1 es menor que la mínima');
    } else {
      expect([0, 1, 2]).toContain(r.codigo);
    }
  });
});
