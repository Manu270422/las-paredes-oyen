// PARADO, TAMBIÉN VA (M31, D-059), en el juego real. Desde la v0.1, si «El Inquilino» estaba quieto escuchando y algo sonaba en otra
// parte, calculaba el camino, lo olvidaba a los 0,4 s y se iba a cualquier lado: un señuelo lejano no servía. Lo que vigilo:
// 1) parado va hacia lo que oye igual que andando, sea del edificio, un señuelo o un ruido mío que no alcance para cazarme;
// 2) lo que no llega a oír no lo mueve, y si suena donde ya está no se queda pegado: sigue buscando.
import { expect, test } from '@playwright/test';

type Interno = { ctx: NonNullable<Window['__juego']>['ctx']; bucle: { iniciar(): void; detener(): void }; actualizarJuego(dt: number): void };

test('parado escuchando va hacia lo que suena lejos; lo que no oye no lo mueve, y no se pega a lo que suena donde está', async ({ page }) => {
  test.setTimeout(300_000);
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(String(e)));
  await page.goto('/');
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  const r = await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const { entidad: e, jugador } = ctx;
    const C = ctx.nivel.rejilla.celda;
    J.bucle.detener();
    const paso = () => {
      ctx.director.bloquear(5);
      J.actualizarJuego(1 / 60);
    };
    /** Lo pongo en el pasillo del Piso 4, conmigo lejos y quieto en el 401. Parado: acaba de llegar y escucha. */
    const poner = (parado: boolean) => {
      jugador.teletransportar(6.5, 3.5, 0);
      e.puedeManifestarse = true;
      e.memoria.reiniciar();
      e.cambiarEstado('paredes', ctx);
      e.desvanecer();
      e.manifestar(4.5 * C, 10.5 * C, ctx);
      e.cambiarEstado('investigando', ctx);
      if (!parado) e.irHacia(1.5 * C, 10.5 * C, ctx);
      for (let k = 0; k < 10; k++) paso();
      return e.pose === 'escuchar';
    };
    type Suena = { intensidad: number; origen: 'entorno' | 'grabadora' | 'jugador'; causa: 'otro' | 'senuelo' | 'paso' };
    /** Suena a `lejos` metros por el pasillo. ¿Llega antes de trece segundos? (A 1,15 m/s, nueve metros son ocho.) */
    const llega = (parado: boolean, lejos: number, s: Suena) => {
      const quieto = poner(parado);
      const [x, z] = [e.posicion.x + lejos, e.posicion.z];
      ctx.bus.emit('ruido', { x, z, ...s });
      for (let k = 0; k < 60 * 13; k++) {
        paso();
        if (Math.hypot(e.posicion.x - x, e.posicion.z - z) < 1.4) return { quieto, si: true, estado: e.estado };
      }
      return { quieto, si: false, estado: e.estado };
    };
    const casos: Record<string, Suena> = {
      edificio: { intensidad: 0.34, origen: 'entorno', causa: 'otro' },
      senuelo: { intensidad: 0.85, origen: 'grabadora', causa: 'senuelo' },
      mio: { intensidad: 0.2, origen: 'jugador', causa: 'paso' },
    };
    const van: Record<string, string> = {};
    for (const [cual, s] of Object.entries(casos))
      for (const parado of [true, false]) {
        const veces = Array.from({ length: 8 }, () => llega(parado, 9, s));
        van[`${cual}, ${parado ? 'parado' : 'andando'}`] = `${veces.filter((v) => v.si && v.quieto === parado && v.estado === 'investigando').length} de 8`;
      }
    // Lo que no alcanza a oír: ocho segundos después, no ha ido.
    const sordo = Array.from({ length: 8 }, () => llega(true, 9, { ...casos.edificio, intensidad: 0.05 })).filter((v) => v.si).length;
    // Algo que suena sin parar donde ya está: alguna vez se aparta a buscar.
    let seAparta = 0;
    for (let i = 0; i < 6; i++) {
      poner(true);
      const { x, z } = e.posicion;
      let lejos = 0;
      for (let k = 0; k < 60 * 12; k++) {
        if (k % 90 === 0) ctx.bus.emit('ruido', { x, z, intensidad: 0.34, origen: 'entorno', causa: 'otro' });
        paso();
        lejos = Math.max(lejos, Math.hypot(e.posicion.x - x, e.posicion.z - z));
      }
      if (lejos > 1) seAparta++;
    }
    J.bucle.iniciar();
    return { van, sordo, seAparta };
  });
  expect(r.van).toEqual({
    'edificio, parado': '8 de 8', 'edificio, andando': '8 de 8', 'senuelo, parado': '8 de 8', 'senuelo, andando': '8 de 8', 'mio, parado': '8 de 8', 'mio, andando': '8 de 8',
  });
  expect(r.sordo, 'lo que no oye no lo lleva allá').toBeLessThanOrEqual(1);
  expect(r.seAparta, 'no se queda pegado').toBeGreaterThanOrEqual(3);
  expect(errores).toEqual([]);
});
