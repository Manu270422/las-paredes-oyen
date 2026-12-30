// Los hallazgos de Codex R4 (M21), en el juego real:
// CX-18: un fallo permanente detiene el juego, lo dice sin WebGL y se puede seguir;  CX-19: nunca se entra a un piso a
// medias, aunque se acabe el plazo;  CX-20: si no se puede ni enviar un trabajo a los obreros, la carga sigue de una vez;
// CX-17: un mueble que se mueve 4 cm no queda escondido;  CX-21: el muro pide la grabadora que dejé en el piso;
// CX-14: lo decorativo (la foto) no gasta el azar del director.
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

function oirErrores(page: Page): string[] {
  const errores: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errores.push(m.text());
  });
  page.on('pageerror', (e) => errores.push(String(e)));
  return errores;
}

const esperarInicio = (page: Page) => page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 150_000 });

async function jugar(page: Page): Promise<void> {
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  await instalarPiloto(page);
}

test('CX-18: si dibujar falla siempre, el juego se detiene en pausa, lo dice y se puede seguir', async ({ page }) => {
  const errores = oirErrores(page);
  await page.goto('/');
  await esperarInicio(page);
  await jugar(page);
  const fallo = await page.evaluate(async () => {
    const J = window.__juego!;
    const { webgl } = J.ctx.renderizador;
    const w = window as unknown as { __reponer: () => void };
    const dibujar = webgl.render;
    let veces = 0;
    w.__reponer = () => (webgl.render = dibujar);
    webgl.render = () => {
      veces++;
      throw new Error(`fallo permanente ${veces} (prueba)`);
    };
    const antes = J.ctx.programador.ahora;
    const limite = performance.now() + 5000;
    while (!document.getElementById('rescate') && performance.now() < limite) await new Promise((r) => setTimeout(r, 20));
    const alParar = veces;
    await new Promise((r) => setTimeout(r, 800));
    return { avance: J.ctx.programador.ahora - antes, alParar, despues: veces, estado: J.estado, audio: J.ctx.audio.contexto.state, detalle: document.querySelector('.rescate__detalle')?.textContent };
  });
  // Se rindió enseguida, no lo siguió intentando y el mundo no avanzó a ciegas (como mucho, el paso de un fotograma).
  expect(fallo.alParar).toBe(8);
  expect(fallo.despues).toBe(8);
  expect(fallo.avance).toBeLessThan(0.26);
  expect(fallo.estado).toBe('pausa');
  expect(fallo.audio).toBe('suspended');
  // Cuenta el PRIMER error, no el último.
  expect(fallo.detalle).toContain('fallo permanente 1 (prueba)');
  // Si al seguir vuelve a fallar, vuelve a decirlo.
  await page.getByRole('button', { name: 'Intentar seguir' }).click();
  await expect(page.locator('#rescate')).toBeVisible();
  // Repuesto: sigo, y vuelvo a la pausa de siempre.
  await page.evaluate(() => (window as unknown as { __reponer: () => void }).__reponer());
  await page.getByRole('button', { name: 'Intentar seguir' }).click();
  await expect(page.locator('#rescate')).toHaveCount(0);
  await page.getByRole('button', { name: 'Continuar', exact: true }).or(page.getByRole('button', { name: 'Reanudar', exact: true })).click();
  const vivo = await page.evaluate(async () => {
    const J = window.__juego!;
    const t = J.ctx.programador.ahora;
    await new Promise((r) => setTimeout(r, 1000));
    return { estado: J.estado, avanza: J.ctx.programador.ahora > t + 0.3, audio: J.ctx.audio.contexto.state };
  });
  expect(vivo).toEqual({ estado: 'jugando', avanza: true, audio: 'running' });
  expect(errores.filter((e) => !e.includes('(prueba)'))).toEqual([]);
});

test('CX-18: si lo que falla es la simulación, también se detiene; un tropiezo de vez en cuando, no', async ({ page }) => {
  const errores = oirErrores(page);
  await page.goto('/');
  await esperarInicio(page);
  await jugar(page);
  const r = await page.evaluate(async () => {
    const { ctx } = window.__juego!;
    const original = ctx.nivel.actualizar.bind(ctx.nivel);
    let n = 0;
    // Uno de cada tres: molesto, pero hay fotogramas completos en medio.
    ctx.nivel.actualizar = (...a) => {
      if (n++ % 3 === 0) throw new Error('tropiezo (prueba)');
      original(...a);
    };
    await new Promise((s) => setTimeout(s, 1500));
    const aRatos = { rescate: !!document.getElementById('rescate'), muchos: n > 20 };
    // Un respiro con fotogramas completos: si no, el último tropiezo abriría la misma racha (y sería el que cuenta).
    ctx.nivel.actualizar = original;
    await new Promise((s) => setTimeout(s, 300));
    ctx.nivel.actualizar = () => {
      throw new Error('simulación rota (prueba)');
    };
    const limite = performance.now() + 5000;
    while (!document.getElementById('rescate') && performance.now() < limite) await new Promise((s) => setTimeout(s, 20));
    return { aRatos, detalle: document.querySelector('.rescate__detalle')?.textContent };
  });
  expect(r.aRatos).toEqual({ rescate: false, muchos: true });
  expect(r.detalle).toBe('simular: simulación rota (prueba)');
  expect(errores.filter((e) => !e.includes('(prueba)'))).toEqual([]);
});

test('CX-19: con la GPU parada más que el plazo, no devuelve el control hasta dibujar el piso entero (escalera y ascensor)', async ({ page }) => {
  test.setTimeout(150_000);
  const errores = oirErrores(page);
  await page.goto('/');
  await esperarInicio(page);
  await jugar(page);
  const r = await page.evaluate(async () => {
    const J = window.__juego!;
    const { ctx } = J;
    const real = ctx.renderizador as unknown as { estreno: { pendientes: unknown[]; dibujar(d: () => void): void } | null; dibujar(...a: unknown[]): void };
    const viaje = (J as unknown as { viajeEscalera: { cambiarDePiso(h: string, l: string, c: unknown): void; porAscensor(h: string, c: unknown, f: () => void): void } }).viajeEscalera;
    const probar = async (hacia: string, ir: () => void) => {
      const dibujar = real.dibujar.bind(real);
      const inicio = performance.now();
      let enteros = 0;
      let vioTarde = false;
      // No llega ningún dibujo hasta los 7,5 s: ya pasaron los 6 del plazo (como una GPU ocupada o la app oculta).
      real.dibujar = (...a) => {
        if (performance.now() - inicio < 7500) return;
        vioTarde ||= J.estado === 'viaje' && real.estreno !== null;
        dibujar(...a);
        if (real.estreno === null) enteros++;
      };
      ir();
      let antesDeTiempo = false;
      while (!(J.estado === 'jugando' && ctx.piso.id === hacia) && performance.now() - inicio < 25_000) {
        if (J.estado === 'jugando' && enteros === 0 && performance.now() - inicio > 1000) antesDeTiempo = true;
        await new Promise((s) => setTimeout(s, 10));
      }
      const alLlegar = { hacia: ctx.piso.id, estado: J.estado, estrenando: ctx.renderizador.estrenando, enteros: enteros > 0, vioTarde, antesDeTiempo, tarde: performance.now() - inicio >= 7500 };
      delete (real as { dibujar?: unknown }).dibujar;
      await new Promise((s) => setTimeout(s, 1200));
      return alLlegar;
    };
    return [
      await probar('piso3', () => viaje.cambiarDePiso('piso3', 'escalera', ctx)),
      await probar('piso4', () => viaje.porAscensor('piso4', ctx, () => undefined)),
    ];
  });
  const bien = { estado: 'jugando', estrenando: false, enteros: true, vioTarde: true, antesDeTiempo: false, tarde: true };
  expect(r).toEqual([{ hacia: 'piso3', ...bien }, { hacia: 'piso4', ...bien }]);
  expect(errores).toEqual([]);
});

test('CX-20: si no se puede enviar nada a los obreros, la carga sigue enseguida en el hilo principal', async ({ page }) => {
  const errores = oirErrores(page);
  const rechazos: string[] = [];
  await page.addInitScript(() => {
    Worker.prototype.postMessage = () => {
      throw new Error('envío imposible (prueba)');
    };
    window.addEventListener('unhandledrejection', (e) => ((window as unknown as { __rechazos: string[] }).__rechazos ??= []).push(String(e.reason)));
  });
  await page.goto('/');
  await esperarInicio(page);
  const r = await page.evaluate(async () => {
    const { taller } = (await import(/* @vite-ignore */ '/src/taller/Taller.ts' as string)) as { taller: { cuenta: { obreros: number; aqui: number }; disponible: boolean; pendientes: number } };
    return { obreros: taller.cuenta.obreros, aqui: taller.cuenta.aqui > 20, disponible: taller.disponible, rechazos: (window as unknown as { __rechazos?: string[] }).__rechazos ?? [], sonidos: performance.getEntriesByName('carga:sonidos')[0]?.duration ?? -1 };
  });
  expect({ obreros: r.obreros, aqui: r.aqui, disponible: r.disponible, rechazos: r.rechazos }).toEqual({ obreros: 0, aqui: true, disponible: false, rechazos });
  // Sin esperar los 25 s del obrero que no contesta (el margen es por si el PC está cargado).
  expect(r.sonidos).toBeGreaterThan(0);
  expect(r.sonidos).toBeLessThan(24_000);
  await jugar(page);
  expect(errores).toEqual([]);
});

test('CX-17, CX-21 y CX-14: 4 cm bastan para volver a mirar un mueble, el muro pide la grabadora y la foto no gasta el azar', async ({ page }) => {
  const errores = oirErrores(page);
  await page.goto('/');
  await esperarInicio(page);
  await jugar(page);
  const r = await page.evaluate(async () => {
    const J = window.__juego!;
    const P = window.__piloto!;
    const { ctx } = J;
    const { nivel } = ctx;
    const C = 1.3;
    ctx.entidad.puedeManifestarse = false;
    ctx.director.activo = false;

    // El caso de Codex: celda (7,10), puertas cerradas, la silla en x = 9,75 y z de 11,28 a 11,32.
    for (const p of nivel.puertas) p.fijarInstantaneo(false);
    ctx.jugador.teletransportar(7.5, 10.5, 0);
    const silla = nivel.muebles.find((m) => m.id === 'silla401')!;
    const seDibuja = () => silla.objeto.layers.isEnabled(0);
    const poner = async (z: number, giro = 0) => {
      silla.objeto.position.set(9.75, silla.objeto.position.y, z);
      silla.objeto.rotation.y = giro;
      await P.esperarReal(150);
      return seDibuja();
    };
    const lejos = await poner(9);
    const antes = await poner(11.28);
    const despues = await poner(11.32);
    nivel.cuartos.invalidar();
    await P.esperarReal(150);
    const verdad = seDibuja();
    const silla401 = { lejos, igualQueDeCero: despues === verdad, cambia: antes !== despues };

    // La foto: su sonido no toca Math.random.
    const foto = nivel.curiosos.find((c) => c.id.toLowerCase().includes('foto')) ?? nivel.curiosos[nivel.curiosos.length - 1];
    const azar = Math.random;
    let usos = 0;
    Math.random = () => (usos++, azar());
    for (const c of nivel.curiosos) c.interactuar(ctx);
    Math.random = azar;

    // La grabadora en el piso (aunque el señuelo ya no suene): el muro la pide y no empieza nada.
    const escucha = nivel.escucha!;
    const oir = escucha.interactuables[0];
    const subtitulos: string[] = [];
    ctx.bus.on('subtitulo', (s) => subtitulos.push(s.texto));
    nivel.puertas.find((p) => p.id === 'p402')!.fijarInstantaneo(true);
    ctx.jugador.teletransportar(8.9, 12.6, 0);
    await P.esperarJuego(0.2);
    ctx.progreso.marcar('evento:primer_contacto');
    const g = ctx.grabadora as unknown as { colocada: boolean; senueloTiempo: number; recogerSenuelo(c: unknown): void };
    g.colocada = true;
    g.senueloTiempo = 0;
    oir.interactuar(ctx);
    const sinElla = { suena: escucha.suena, dice: subtitulos.some((t) => t.includes('La dejé en el piso')) };
    g.recogerSenuelo(ctx);
    oir.interactuar(ctx);
    const conElla = escucha.suena;
    // Dejarla en el piso a mitad de la escucha la corta.
    g.colocada = true;
    await P.esperarJuego(0.2);
    const alSoltarla = escucha.suena;
    g.recogerSenuelo(ctx);
    return { silla401, foto: foto.id !== '', usos, sinElla, conElla, alSoltarla, C };
  });
  expect(r.silla401.igualQueDeCero).toBe(true);
  expect(r.silla401.cambia, 'el caso de Codex cruza de celda con 4 cm').toBe(true);
  expect(r.usos).toBe(0);
  expect(r.sinElla).toEqual({ suena: false, dice: true });
  expect(r.conElla).toBe(true);
  expect(r.alSoltarla).toBe(false);
  expect(errores).toEqual([]);
});
