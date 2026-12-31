// El reloj de lo pequeño (director/Ritmo.ts, M25): después de algo, silencio de verdad; después, un rato que no se puede
// aprender. Y lo que nadie vio ni oyó no abre silencio, solo espacia lo que sigue.
import { describe, expect, it } from 'vitest';
import { DirectorTerror } from '../../src/director/DirectorTerror';
import { Ritmo } from '../../src/director/Ritmo';

const VECES = 400;

describe('El ritmo de lo pequeño', () => {
  it('empieza libre y sin silencio', () => {
    const r = new Ritmo();
    expect([r.callado, r.libre]).toEqual([false, true]);
  });

  it('después de algo, entre 22 y 45 s de silencio, y nada nuestro hasta mucho después', () => {
    for (let i = 0; i < VECES; i++) {
      const r = new Ritmo();
      r.gastar();
      expect(r.silencio).toBeGreaterThanOrEqual(22);
      expect(r.silencio).toBeLessThanOrEqual(45);
      expect(r.falta).toBeGreaterThanOrEqual(75);
      expect(r.falta).toBeLessThanOrEqual(330);
      expect(r.falta, 'el silencio cabe entero dentro de la pausa').toBeGreaterThan(r.silencio);
    }
  });

  it('las pausas no se parecen: hay cortas y hay larguísimas', () => {
    const pausas = Array.from({ length: VECES }, () => {
      const r = new Ritmo();
      r.gastar();
      return r.falta;
    });
    const largas = pausas.filter((p) => p >= 190).length / VECES;
    expect(largas).toBeGreaterThan(0.2);
    expect(largas).toBeLessThan(0.5);
    expect(pausas.some((p) => p > 165 && p < 190), 'entre unas y otras no hay nada').toBe(false);
  });

  it('un cambio que nadie notó no abre silencio, y nunca acorta lo que faltaba', () => {
    const r = new Ritmo();
    r.gastarMudo();
    expect(r.callado).toBe(false);
    expect(r.falta).toBeGreaterThanOrEqual(45);
    expect(r.falta).toBeLessThanOrEqual(95);
    r.falta = 300;
    r.gastarMudo();
    expect(r.falta).toBe(300);
  });

  it('el tiempo lo gasta, y al llegar a cero se queda ahí', () => {
    const r = new Ritmo();
    r.silencio = 1;
    r.falta = 2;
    r.actualizar(1.5);
    expect([r.callado, r.libre]).toEqual([false, false]);
    r.actualizar(5);
    expect([r.silencio, r.falta]).toEqual([0, 0]);
  });
});

describe('El director y lo que no lanzó él', () => {
  it('lo cuenta como miedo y se calla lo que dure el silencio; al reiniciar, vuelve a empezar', () => {
    const d = new DirectorTerror([]);
    const antes = d.presupuesto.carga;
    d.ocurrio();
    expect(d.presupuesto.carga).toBeGreaterThan(antes);
    expect(d.ritmo.callado).toBe(true);
    expect((d as unknown as { bloqueo: number }).bloqueo).toBe(d.ritmo.silencio);
    d.reiniciar(0, { modo: 'techo', porMuerte: 0.15, tope: 0.45 });
    expect([d.ritmo.callado, d.ritmo.libre]).toEqual([false, true]);
  });

  it('su silencio no impide que ella salga: eso lo deciden las fases, como siempre', () => {
    const d = new DirectorTerror([]);
    d.activo = true;
    d.fase = 'pico';
    d.ocurrio();
    expect([d.permiteManifestacion, d.permitePresencia, d.permiteAcercarse]).toEqual([true, true, true]);
  });
});
