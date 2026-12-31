// El rendimiento sin navegador: que el tiempo del juego vaya al paso del tiempo real aunque el equipo sea lento (si
// no, el audio y los subtítulos se desincronizan de lo que pasa), y que el gestor de calidad decida bien.
import { describe, expect, it } from 'vitest';
import { ATRASO_MAXIMO, PASOS_MAXIMOS, repartirPasos } from '../../src/nucleo/BucleJuego';
import { MedidorFps, techoAutomatico, UMBRALES_FPS } from '../../src/render/GestorCalidad';
import { PERFILES, nivelInferior, nivelSuperior } from '../../src/config/PerfilesCalidad';

const PASO = 1 / 20;

describe('El bucle reparte cada fotograma en pasos de simulación', () => {
  it('a 60 y a 30 FPS simula un solo paso del largo del fotograma (como antes)', () => {
    expect(repartirPasos(1 / 60, PASO)).toEqual({ pasos: 1, dt: 1 / 60 });
    expect(repartirPasos(1 / 30, PASO)).toEqual({ pasos: 1, dt: 1 / 30 });
  });

  it('a 12 FPS el juego ya no va en cámara lenta: la suma de los pasos es el tiempo real', () => {
    const { pasos, dt } = repartirPasos(1 / 12, PASO);
    expect(pasos).toBe(2);
    expect(dt).toBeLessThanOrEqual(PASO);
    expect(pasos * dt).toBeCloseTo(1 / 12, 10);
  });

  it('ningún paso supera el paso máximo (nada atraviesa paredes)', () => {
    for (const fps of [5, 7, 9, 11, 15, 19, 21, 24]) {
      const { dt } = repartirPasos(1 / fps, PASO);
      expect(dt, `${fps} FPS`).toBeLessThanOrEqual(PASO + 1e-12);
    }
  });

  it('un tirón (pestaña oculta) se descarta: como mucho recupero ATRASO_MAXIMO y PASOS_MAXIMOS pasos', () => {
    const { pasos, dt } = repartirPasos(3, PASO);
    expect(pasos).toBeLessThanOrEqual(PASOS_MAXIMOS);
    expect(pasos * dt).toBeCloseTo(Math.min(ATRASO_MAXIMO, PASO * PASOS_MAXIMOS), 10);
  });

  it('un fotograma de duración cero o negativa no rompe nada', () => {
    expect(repartirPasos(0, PASO)).toEqual({ pasos: 1, dt: 0 });
    expect(repartirPasos(-1, PASO)).toEqual({ pasos: 1, dt: 0 });
  });
});

/** Cuento fotogramas a unos FPS fijos durante unos segundos y devuelvo las decisiones. */
function medir(medidor: MedidorFps, fps: number, segundos: number, resolucion: number): string[] {
  const decisiones: string[] = [];
  for (let t = 0; t < segundos; t += 1 / fps) {
    const d = medidor.contar(1 / fps, resolucion);
    if (d) decisiones.push(d);
  }
  return decisiones;
}

describe('El medidor de FPS del gestor de calidad', () => {
  it('lento pero con la resolución dinámica todavía alta: no baja de nivel (primero baja la resolución)', () => {
    expect(medir(new MedidorFps(), 18, 30, 0.9)).toEqual([]);
  });

  it('lento con la resolución al mínimo dos ventanas seguidas: baja un nivel', () => {
    const decisiones = medir(new MedidorFps(), 18, UMBRALES_FPS.ventana * 2 + 0.5, 0.5);
    expect(decisiones).toEqual(['bajar-nivel']);
  });

  it('una sola ventana lenta (un momento pesado) no basta', () => {
    const m = new MedidorFps();
    expect(medir(m, 18, UMBRALES_FPS.ventana + 0.1, 0.5)).toEqual([]);
    expect(medir(m, 60, UMBRALES_FPS.ventana + 0.1, 0.5)).toEqual([]);
    expect(medir(m, 18, UMBRALES_FPS.ventana + 0.1, 0.5)).toEqual([]);
  });

  it('sobrado a resolución completa durante 40 s: recomienda subir en la próxima partida', () => {
    const decisiones = medir(new MedidorFps(), 60, UMBRALES_FPS.ventana * UMBRALES_FPS.ventanasRapidas + 1, 1);
    expect(decisiones).toEqual(['subir-proxima']);
  });

  it('ignora los tirones enormes (no son el rendimiento del juego)', () => {
    const m = new MedidorFps();
    expect(m.contar(5, 0.5)).toBeNull();
    expect(medir(m, 60, 2, 1)).toEqual([]);
  });

  it('en un celular modesto la autodetección no sube a Ultra; en PC sí', () => {
    expect(techoAutomatico({ esTactil: true, esMovil: true, memoriaGB: 4, nucleos: 8 })).toBe('media');
    expect(techoAutomatico({ esTactil: true, esMovil: true, memoriaGB: 8, nucleos: 8 })).toBe('alta');
    expect(techoAutomatico({ esTactil: false, esMovil: false, memoriaGB: 4, nucleos: 4 })).toBe('alta');
  });
});

describe('Los perfiles de calidad', () => {
  it('Baja: 75 % de resolución con pixelRatio 1, sin sombras, sin postprocesado y sin polvo', () => {
    const p = PERFILES.baja;
    expect([p.escalaResolucion, p.pixelRatioMaximo, p.sombras, p.postproceso, p.particulas]).toEqual([0.75, 1, false, false, 0]);
  });

  it('Media: resolución nativa con pixelRatio 1.5, sombras y bloom básico, sin SSAO', () => {
    const p = PERFILES.media;
    expect([p.escalaResolucion, p.pixelRatioMaximo, p.sombras, p.bloom, p.ssao]).toEqual([1, 1.5, true, 1, false]);
  });

  it('Ultra: pixelRatio hasta 2, sombras de 2048 o más, SSAO, bloom cinematográfico y más polvo que Media', () => {
    const p = PERFILES.alta;
    expect(p.pixelRatioMaximo).toBe(2);
    expect(p.tamanoSombra).toBeGreaterThanOrEqual(2048);
    expect([p.ssao, p.bloom]).toEqual([true, 2]);
    expect(p.particulas).toBeGreaterThan(PERFILES.media.particulas);
  });

  it('los niveles se recorren sin salirse de los extremos', () => {
    expect(nivelInferior('baja')).toBe('baja');
    expect(nivelInferior('alta')).toBe('media');
    expect(nivelSuperior('media')).toBe('alta');
    expect(nivelSuperior('alta')).toBe('alta');
  });
});
