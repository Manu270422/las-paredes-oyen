// El modo creador sin navegador: las escenas (una por objetivo de cada piso) son partidas que el guardado acepta, en
// el orden de la historia, con los pisos de antes completos, el punto de control que corresponde y las banderas en
// vivo solo para lo que una partida real no habría guardado. Y que el modo creador SOLO se carga en desarrollo.
// Que cargar una escena funcione en el juego de verdad lo prueba creador.spec caminando.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { escenasCreador } from '../../src/creador/EscenasCreador';
import { banderaCerradura, CERRADURAS } from '../../src/interaccion/objetos/PuertaPrincipal';
import { SistemaGuardado } from '../../src/guardado/SistemaGuardado';
import { PISOS } from '../../src/pisos/catalogo';

const escenas = escenasCreador(PISOS);

describe('Las escenas del modo creador', () => {
  let memoria: Map<string, string>;
  beforeEach(() => {
    memoria = new Map();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => memoria.get(k) ?? null,
        setItem: (k: string, v: string) => void memoria.set(k, v),
        removeItem: (k: string) => void memoria.delete(k),
      },
    });
  });

  it('hay escenas de cada piso, en el orden de la historia, y la primera es una partida nueva', () => {
    const pisos = [...new Set(escenas.map((e) => e.piso))];
    expect(pisos).toEqual(PISOS.map((p) => p.id));
    const primera = escenas[0];
    expect(primera.datos.puntoControl).toBe(PISOS[0].puntoInicial);
    expect(primera.datos.progreso.banderas).toEqual([...(PISOS[0].banderasAlLlegar ?? [])]);
    expect(primera.vivas).toEqual([]);
    expect(new Set(escenas.map((e) => e.id)).size).toBe(escenas.length);
  });

  it('hay al menos una escena con la salida ya abierta (la de la calle), o la regla de sus cerraduras no se prueba', () => {
    expect(escenas.some((e) => PISOS.find((p) => p.id === e.piso)!.mapa.interactuables.some((i) => i.tipo === 'salida' && i.bandera && e.vivas.includes(i.bandera)))).toBe(true);
  });

  it('cada escena es una partida que el guardado acepta tal cual (y la devuelve igual)', () => {
    const guardado = new SistemaGuardado();
    for (const e of escenas) {
      guardado.guardar(structuredClone(e.datos));
      const leida = guardado.cargar();
      expect(leida, e.id).not.toBeNull();
      expect(leida!.piso).toBe(e.piso);
      expect(leida!.progreso).toEqual(e.datos.progreso);
    }
  });

  it('su punto de control existe en el mapa de su piso', () => {
    for (const e of escenas) {
      const piso = PISOS.find((p) => p.id === e.piso)!;
      expect(Object.keys(piso.mapa.puntosControl), `${e.id}: "${e.datos.puntoControl}"`).toContain(e.datos.puntoControl);
    }
  });

  it('los pisos de antes quedan completos: sus banderas y su línea en el final, en orden', () => {
    for (const e of escenas) {
      const i = PISOS.findIndex((p) => p.id === e.piso);
      const antes = PISOS.slice(0, i);
      expect(e.datos.pisosCompletados.map((p) => p.piso)).toEqual(antes.map((p) => p.id));
      expect(Object.keys(e.datos.otrosPisos).sort()).toEqual(antes.map((p) => p.id).sort());
      for (const p of antes) {
        for (const o of p.objetivos) if (o.bandera) expect(e.datos.otrosPisos[p.id].banderas).toContain(o.bandera);
      }
    }
  });

  it('el objetivo k empieza con los anteriores hechos: guardados hasta el último punto de control, el resto en vivo', () => {
    for (const e of escenas) {
      const piso = PISOS.find((p) => p.id === e.piso)!;
      const k = Number(e.id.split('#')[1]);
      const hechas = new Set([...e.datos.progreso.banderas, ...e.vivas]);
      for (const o of piso.objetivos.slice(0, k)) if (o.bandera) expect(hechas.has(o.bandera), `${e.id} sin ${o.bandera}`).toBe(true);
      // Su propio objetivo y los siguientes, no.
      for (const o of piso.objetivos.slice(k)) if (o.bandera && !(piso.banderasAlLlegar ?? []).includes(o.bandera)) expect(hechas.has(o.bandera)).toBe(false);
      // En vivo nunca va un punto de control (esos sí se guardan), y lo guardado no deja huecos antes de lo vivo.
      for (const b of e.vivas) expect(piso.puntosControl[b], `${e.id}: ${b} es punto de control`).toBeUndefined();
      // Pasada la bandera de una salida, sus cerraduras van abiertas en lo guardado (si no, la puerta no se abre).
      for (const s of piso.mapa.interactuables.filter((i) => i.tipo === 'salida' && i.bandera && hechas.has(i.bandera))) {
        for (let n = 1; n <= CERRADURAS.length; n++) expect(e.datos.progreso.banderas, `${e.id}: ${s.id}`).toContain(banderaCerradura(n));
      }
      // Lo recogido está en el inventario.
      for (const b of e.datos.progreso.banderas) if (b.startsWith('objeto:')) expect(e.datos.progreso.inventario).toContain(b.slice(7));
    }
  });
});

describe('El modo creador solo existe en desarrollo', () => {
  const archivos = (carpeta: string): string[] =>
    readdirSync(carpeta).flatMap((n) => {
      const ruta = join(carpeta, n);
      return statSync(ruta).isDirectory() ? archivos(ruta) : ruta.endsWith('.ts') ? [ruta] : [];
    });

  it('solo main.ts lo importa, y detrás de import.meta.env.DEV (Vite quita la rama al compilar la versión publicada)', () => {
    const quienes = archivos('src')
      .filter((r) => !r.includes(`${join('src', 'creador')}`))
      .filter((r) => /creador\/(ModoCreador|EscenasCreador)/.test(readFileSync(r, 'utf8')));
    expect(quienes.map((r) => r.replace(/\\/g, '/'))).toEqual(['src/main.ts']);
    const linea = readFileSync('src/main.ts', 'utf8').split('\n').find((l) => l.includes('creador/ModoCreador'))!;
    expect(linea).toMatch(/if \(import\.meta\.env\.DEV\)/);
    expect(linea).toMatch(/import\('\.\/creador\/ModoCreador'\)/);
  });

  it('lo nuevo (M39) se carga desde main.ts detrás de CON_NOVEDADES, y esa constante solo es cierta en desarrollo y en la candidata', () => {
    const quienes = archivos('src')
      .filter((r) => !r.includes(`${join('src', 'jugador', 'manos')}`) && !r.includes(`${join('src', 'creador')}`))
      .filter((r) => /import\('[./]*jugador\/manos\//.test(readFileSync(r, 'utf8')));
    expect(quienes.map((r) => r.replace(/\\/g, '/'))).toEqual(['src/main.ts']);
    expect(readFileSync('src/config/Novedades.ts', 'utf8')).toMatch(/export const CON_NOVEDADES: boolean = import\.meta\.env\.DEV \|\| import\.meta\.env\.MODE === 'candidata';/);
  });
});
