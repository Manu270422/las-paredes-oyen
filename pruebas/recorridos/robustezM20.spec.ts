// Que el juego aguante y no se trabe (M20), en el juego real:
// 1) CX-15: si TODAS las subidas de texturas a la GPU fallan, quedan los materiales procedurales y los muebles
//    provisionales, se suelta lo pedido una sola vez, el juego sigue vivo, y en el próximo piso todo vuelve a cargar;
// 2) la carga con obreros: hacen exactamente lo mismo que el hilo principal; si no existen o se cuelgan, el juego arranca
//    igual, y a los 20 s sin avanzar lo dice en vez de quedarse callado;
// 3) cruzar cuartos no vuelve a calcular ningún eco; 4) cambiar de piso: se dibuja por tandas y solo devuelve el control
//    con el piso entero; 5) la resolución dinámica y el límite de 30 (la cuenta, y el ajuste en el menú).
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

function oirErrores(page: Page): { errores: string[]; avisos: string[] } {
  const errores: string[] = [];
  const avisos: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errores.push(m.text());
    if (m.type() === 'warning') avisos.push(m.text());
  });
  page.on('pageerror', (e) => errores.push(String(e)));
  return { errores, avisos };
}

const esperarInicio = (page: Page) => page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 150_000 });

async function jugar(page: Page): Promise<void> {
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  await instalarPiloto(page);
}

test('CX-15: si la GPU rechaza todas las texturas, el juego sigue con lo procedural, y después se recupera', async ({ page }) => {
  const { errores, avisos } = oirErrores(page);
  // Apenas el juego existe (antes del primer fotograma), sus subidas empiezan a fallar.
  await page.addInitScript(() => {
    const w = window as unknown as { __juego: unknown; __fallar: boolean; __fallos: number };
    w.__fallar = true;
    w.__fallos = 0;
    let juego: unknown;
    Object.defineProperty(w, '__juego', {
      configurable: true,
      get: () => juego,
      set: (j: { ctx: { renderizador: { webgl: { initTexture(t: unknown): void } } } }) => {
        juego = j;
        const webgl = j.ctx.renderizador.webgl;
        const original = webgl.initTexture.bind(webgl);
        webgl.initTexture = (t) => {
          if (!w.__fallar) return original(t);
          w.__fallos++;
          throw new Error('subida rechazada (prueba)');
        };
      },
    });
  });
  await page.goto('/');
  await esperarInicio(page);
  await jugar(page);
  const r = await page.evaluate(async () => {
    const J = window.__juego!;
    const P = window.__piloto!;
    const w = window as unknown as { __fallar: boolean; __fallos: number };
    const { ctx } = J;
    const modulo = (ruta: string) => import(/* @vite-ignore */ ruta) as Promise<Record<string, unknown>>;
    const { catalogoTexturas } = (await modulo('/src/render/texturas/TexturasFoto.ts')) as unknown as { catalogoTexturas: { usos(id: string): number } };
    const { pisoPorId } = (await modulo('/src/pisos/catalogo.ts')) as unknown as { pisoPorId(id: string): unknown };
    const { PISO_DE_PRUEBA } = (await modulo('/pruebas/recorridos/pisoDePrueba.ts')) as unknown as { PISO_DE_PRUEBA: unknown };
    const viaje = (J as unknown as { viajeEscalera: { viajar(p: unknown, l: string, c: unknown): void } }).viajeEscalera;
    const listo = async () => {
      const limite = performance.now() + 40_000;
      while ((ctx.nivel.acabados.pendientes > 0 || (ctx.nivel as unknown as { preparador: { pendientes: number } }).preparador.pendientes > 0) && performance.now() < limite) await P.esperarReal(50);
      return ctx.nivel.acabados.pendientes === 0;
    };
    const llegarA = async (id: string) => {
      const limite = performance.now() + 20_000;
      while (!(J.estado === 'jugando' && ctx.piso.id === id) && performance.now() < limite) await P.esperarReal(30);
      await P.esperarJuego(0.3);
    };
    // Espero también a que los modelos terminen de llegar por la red.
    await P.esperarReal(3000);
    const terminoConFallos = await listo();
    const fallidas = [...ctx.nivel.acabados.sinLlegar];
    const antes = ctx.programador.ahora;
    P.sostener('KeyW');
    await P.esperarReal(1500);
    P.soltar('KeyW');
    const dano = {
      termino: terminoConFallos,
      fallaron: w.__fallos >= 10,
      ningunaFoto: ctx.nivel.acabados.puestas.length === 0 && fallidas.length >= 5,
      ningunModelo: ctx.nivel.muebles.every((m) => m.modelo === null),
      // Cada una se soltó una vez (0 usos: ni una de más ni una olvidada).
      sueltas: fallidas.every((id) => catalogoTexturas.usos(id) === 0),
      vivo: J.estado === 'jugando' && ctx.programador.ahora > antes + 0.5,
    };
    // La GPU se repone. En el próximo piso vuelve a pedirlo todo, y llega.
    w.__fallar = false;
    viaje.viajar(PISO_DE_PRUEBA, 'escalera', ctx);
    await llegarA('pruebaAbajo');
    viaje.viajar(pisoPorId('piso4'), 'escalera', ctx);
    await llegarA('piso4');
    const limite = performance.now() + 30_000;
    while ((ctx.nivel.acabados.puestas.length < 5 || ctx.nivel.muebles.filter((m) => m.modelo).length < ctx.piso.mapa.muebles.filter((m) => m.modelo).length) && performance.now() < limite) await P.esperarReal(50);
    return {
      dano,
      despues: {
        fotos: ctx.nivel.acabados.puestas.length >= 5,
        sinFallas: ctx.nivel.acabados.sinLlegar.length === 0,
        modelos: ctx.nivel.muebles.filter((m) => m.modelo).length >= 9,
        usos: ctx.nivel.acabados.puestas.every((id) => catalogoTexturas.usos(id) === 1),
        estado: J.estado,
      },
    };
  });
  expect(r).toEqual({
    dano: { termino: true, fallaron: true, ningunaFoto: true, ningunModelo: true, sueltas: true, vivo: true },
    despues: { fotos: true, sinFallas: true, modelos: true, usos: true, estado: 'jugando' },
  });
  expect(avisos.some((a) => a.includes('se queda la procedural'))).toBe(true);
  expect(errores).toEqual([]);
});

test('una excepción suelta en un fotograma no congela el juego', async ({ page }) => {
  const { errores } = oirErrores(page);
  await page.goto('/');
  await esperarInicio(page);
  const sigue = await page.evaluate(async () => {
    const { webgl } = window.__juego!.ctx.renderizador;
    const dibujar = webgl.render;
    let veces = 0;
    let sinCallar = 0;
    window.addEventListener('error', (e) => void (e.message.includes('fotograma dañado (prueba)') && sinCallar++));
    webgl.render = (escena, camara) => {
      // Al terminar de cargar, `calentar` dibuja una vez y atrapa sus errores a propósito: ese no es un fotograma del bucle (M36).
      if (new Error().stack!.includes('calentar')) return dibujar.call(webgl, escena, camara);
      veces++;
      webgl.render = dibujar;
      throw new Error('fotograma dañado (prueba)');
    };
    const antes = webgl.info.render.frame;
    await new Promise((r) => setTimeout(r, 1500));
    return { veces, sinCallar, dibuja: webgl.info.render.frame > antes + 2 };
  });
  expect(sigue).toEqual({ veces: 1, sinCallar: 1, dibuja: true });
  // El error no se calla: sale en la consola. (El aviso viaja aparte de la respuesta: con el equipo cargado puede llegar después.)
  await expect.poll(() => errores.length).toBeGreaterThan(0);
  expect(errores.filter((e) => !e.includes('fotograma dañado (prueba)'))).toEqual([]);
});

test('los obreros hacen lo mismo que el hilo principal, los ecos no se recalculan y el piso llega entero', async ({ page }) => {
  const { errores } = oirErrores(page);
  await page.addInitScript(() => {
    const w = window as unknown as { __ecos: number };
    w.__ecos = 0;
    const d = Object.getOwnPropertyDescriptor(ConvolverNode.prototype, 'buffer')!;
    Object.defineProperty(ConvolverNode.prototype, 'buffer', {
      ...d,
      set(b) {
        w.__ecos++;
        d.set!.call(this, b);
      },
    });
  });
  await page.goto('/');
  await esperarInicio(page);
  const obreros = await page.evaluate(async () => {
    const modulo = (ruta: string) => import(/* @vite-ignore */ ruta) as Promise<Record<string, unknown>>;
    type Bloque = { datos: ArrayLike<number> };
    const { taller } = (await modulo('/src/taller/Taller.ts')) as unknown as { taller: { pedir(t: unknown): Promise<Bloque[]>; cuenta: { obreros: number; aqui: number } } };
    const { hacerTrabajo } = (await modulo('/src/taller/Trabajos.ts')) as unknown as { hacerTrabajo(t: unknown): Bloque[] };
    const carga = { ...taller.cuenta };
    const trabajos = [
      { tipo: 'conjunto', id: 'papelTapiz', tamano: 128 },
      { tipo: 'conjunto', id: 'madera', tamano: 128 },
    ];
    const iguales: boolean[] = [];
    for (const t of trabajos) {
      const [alla, aca] = [await taller.pedir(t), hacerTrabajo(t)];
      iguales.push(alla.length === aca.length && alla.every((b, i) => b.datos.length === aca[i].datos.length && Array.prototype.every.call(b.datos, (v: number, k: number) => v === aca[i].datos[k])));
    }
    const etapas = performance.getEntriesByType('measure').map((m) => m.name).filter((n) => n.startsWith('carga:')).sort();
    return { enObreros: carga.obreros > 20 && carga.aqui === 0, iguales, etapas };
  });
  expect(obreros).toEqual({ enObreros: true, iguales: [true, true], etapas: ['carga:arranque', 'carga:sombreadores', 'carga:sonidos', 'carga:texturas', 'carga:total', 'carga:mundo'].sort() });

  await jugar(page);
  const r = await page.evaluate(async () => {
    const J = window.__juego!;
    const P = window.__piloto!;
    const w = window as unknown as { __ecos: number };
    const { ctx } = J;
    const alCargar = w.__ecos;
    for (const tipo of ['bano', 'escalera', 'pasillo', 'sala', 'bano', 'pasillo'] as const) {
      (ctx.audio as unknown as { fijarReverb(t: string): void }).fijarReverb(tipo);
      await P.esperarReal(120);
    }
    const ruta = '/pruebas/recorridos/pisoDePrueba.ts';
    const { PISO_DE_PRUEBA } = (await import(/* @vite-ignore */ ruta)) as typeof import('./pisoDePrueba');
    const viaje = (J as unknown as { viajeEscalera: { viajar(p: unknown, l: string, c: unknown): void } }).viajeEscalera;
    const { renderizador } = ctx;
    let tandas = 0;
    let jugandoIncompleto = 0;
    let ocultasAlJuego = 0;
    let siguiendo = true;
    const seguir = () => {
      if (renderizador.estrenando) {
        tandas++;
        if (J.estado === 'jugando') jugandoIncompleto++;
        // Entre fotogramas, el juego (sustos, colisiones) ve el piso entero: lo que falta solo se esconde al dibujar.
        if (ctx.nivel.grupo.children.length > 0 && ctx.nivel.grupo.children.every((o) => !o.visible)) ocultasAlJuego++;
      }
      if (siguiendo) requestAnimationFrame(seguir);
    };
    requestAnimationFrame(seguir);
    viaje.viajar(PISO_DE_PRUEBA, 'escalera', ctx);
    const limite = performance.now() + 20_000;
    while (!(J.estado === 'jugando' && ctx.piso.id === 'pruebaAbajo') && performance.now() < limite) await P.esperarReal(10);
    const alLlegar = renderizador.estrenando;
    await P.esperarJuego(0.5);
    siguiendo = false;
    return { ecosNuevos: w.__ecos - alCargar, alCargar: alCargar >= 4, tandas: tandas >= 2, jugandoIncompleto, ocultasAlJuego, alLlegar, piso: ctx.piso.id };
  });
  expect(r).toEqual({ ecosNuevos: 0, alCargar: true, tandas: true, jugandoIncompleto: 0, ocultasAlJuego: 0, alLlegar: false, piso: 'pruebaAbajo' });
  expect(errores).toEqual([]);
});

test('sin obreros (el navegador no los tiene), el juego arranca igual', async ({ page }) => {
  const { errores } = oirErrores(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'Worker', { value: undefined, configurable: true });
  });
  await page.goto('/');
  await esperarInicio(page);
  const cuenta = await page.evaluate(async () => {
    const ruta = '/src/taller/Taller.ts';
    const { taller } = (await import(/* @vite-ignore */ ruta)) as { taller: { cuenta: { obreros: number; aqui: number } } };
    return taller.cuenta;
  });
  expect(cuenta.obreros).toBe(0);
  expect(cuenta.aqui).toBeGreaterThan(20);
  expect(errores).toEqual([]);
});

test('si los obreros se cuelgan, a los 20 s el juego lo dice, y a los 25 sigue sin ellos', async ({ page }) => {
  const { errores } = oirErrores(page);
  await page.addInitScript(() => {
    // Un obrero que recibe trabajos y nunca contesta.
    class Mudo extends EventTarget {
      postMessage(): void {}
      terminate(): void {}
    }
    Object.defineProperty(window, 'Worker', { value: Mudo, configurable: true });
  });
  await page.goto('/');
  const aviso = page.locator('#carga-atascada');
  await expect(aviso).toBeVisible({ timeout: 40_000 });
  await expect(aviso).toContainText('tu partida guardada no se pierde');
  await expect(aviso.getByRole('button', { name: 'Volver a cargar' })).toBeVisible();
  await esperarInicio(page);
  await expect(aviso).toHaveCount(0);
  expect(errores).toEqual([]);
});

test('la resolución dinámica no castiga un tirón ni baja en vano, y el límite de 30 se pone desde los ajustes', async ({ page }) => {
  const { errores } = oirErrores(page);
  await page.goto('/');
  await esperarInicio(page);
  const r = await page.evaluate(async () => {
    const modulo = (ruta: string) => import(/* @vite-ignore */ ruta) as Promise<Record<string, unknown>>;
    type Resolucion = { actual: number; margen: number; medir(dt: number, limite: number): boolean };
    const { ResolucionDinamica } = (await modulo('/src/render/ResolucionDinamica.ts')) as unknown as { ResolucionDinamica: new () => Resolucion };
    const { saltarFotograma, fijarLimiteFps, limiteFps } = (await modulo('/src/render/RitmoFotogramas.ts')) as unknown as { saltarFotograma(ms: number): boolean; fijarLimiteFps(n: number): void; limiteFps(): number };
    /** Juego `segundos` con un equipo cuyo fotograma tarda `dt(escala)`. */
    const correr = (d: Resolucion, segundos: number, dt: (escala: number, i: number) => number, limite = 0) => {
      let minima = d.actual;
      for (let t = 0, i = 0; t < segundos; i++) {
        const paso = dt(d.actual, i);
        d.medir(paso, limite);
        t += paso;
        minima = Math.min(minima, d.actual);
      }
      return minima;
    };
    // Fluido con un tirón de 0,2 s cada 40 fotogramas: no baja.
    const tirones = correr(new ResolucionDinamica(), 60, (_e, i) => (i % 40 === 0 ? 0.2 : 1 / 60));
    // Lento por el procesador (30 fps a cualquier resolución): prueba una vez y devuelve la nitidez.
    const cpu = new ResolucionDinamica();
    correr(cpu, 6, () => 1 / 30);
    const devuelve = cpu.actual === 1 && cpu.margen === 0.5;
    // Lento por los píxeles: baja hasta donde alcanza y se sostiene.
    const gpu = new ResolucionDinamica();
    const costo = (e: number) => 0.004 + 0.026 * e * e;
    correr(gpu, 60, costo);
    const alcanza = gpu.actual < 1 && gpu.actual >= 0.5 && costo(gpu.actual) <= 1 / 38;
    // Con el límite de 30 puesto, 30 fps es ir perfecto: no baja.
    const conLimite = correr(new ResolucionDinamica(), 30, () => 1 / 30, 30);
    fijarLimiteFps(30);
    const saltos = [saltarFotograma(16.7), saltarFotograma(33.3), saltarFotograma(31)];
    fijarLimiteFps(0);
    const sinLimite = [saltarFotograma(1), limiteFps()];
    return { tirones, devuelve, alcanza, conLimite, saltos, sinLimite, porDefecto: window.__juego!.ctx.ajustes.valores.limitarFps };
  });
  expect(r).toEqual({ tirones: 1, devuelve: true, alcanza: true, conLimite: 1, saltos: [true, false, false], sinLimite: [false, 0], porDefecto: false });

  // En el juego: con el ajuste, los fotogramas bajan a ~30 y el tiempo del juego sigue al paso del real.
  await jugar(page);
  const ritmo = await page.evaluate(async () => {
    const { ctx } = window.__juego!;
    ctx.ajustes.cambiar('limitarFps', true);
    await new Promise((s) => setTimeout(s, 500));
    const f = ctx.programador.ahora;
    const t = performance.now();
    let cuadros = 0;
    let anterior = ctx.programador.ahora;
    while (performance.now() - t < 3000) {
      await new Promise((s) => requestAnimationFrame(s));
      if (ctx.programador.ahora !== anterior) cuadros++;
      anterior = ctx.programador.ahora;
    }
    const real = (performance.now() - t) / 1000;
    ctx.ajustes.cambiar('limitarFps', false);
    return { fps: cuadros / real, paso: (ctx.programador.ahora - f) / real };
  });
  console.log('con límite', JSON.stringify(ritmo));
  expect(ritmo.fps).toBeLessThan(32);
  expect(ritmo.paso).toBeGreaterThan(0.85);
  expect(errores).toEqual([]);
});
