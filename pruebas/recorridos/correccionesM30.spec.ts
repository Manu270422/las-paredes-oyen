// LO QUE ENCONTRÓ CODEX EN SU REVISIÓN R12 (M30), en el juego real. Lo que vigilo:
// CX-41) si el sonido se pierde cuando no se puede pausar (leyendo, viajando, en la muerte, en el final), la pausa espera a que me
//    devuelvan el control y sale UNA vez; si el sonido ya volvió, no sale; y nada suena doble ni le llega a ella;
// CX-42) el escondite del 402 no se puede usar jugando si no lo prendí en F8, y al apagarlo no me deja encerrado;
// CX-43) apagar las manos las quita de verdad: ni malla, ni suscripción, ni memoria, ni un golpe por sonar; aunque estén a medio cargar.
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

type Interno = {
  ctx: NonNullable<Window['__juego']>['ctx'];
  estado: string;
  pausar(): void;
  abrirDocumento(id: string): void;
  atrapado(): void;
  finDePiso: { terminarPartida(c: unknown): void };
  viajeEscalera: { cambiarDePiso(h: string, l: string, c: unknown): void };
};
interface Corte {
  /** Le quito el sonido al juego; no vuelve por más que lo pida. */
  cortar(): Promise<void>;
  /** El navegador lo permite otra vez. `ya`: y vuelve solo, ahora mismo. */
  permitir(ya: boolean): Promise<void>;
  /** Hasta que el juego lo da por perdido. */
  perdido(): Promise<boolean>;
  hasta(listo: () => boolean, ms?: number): Promise<boolean>;
  espera(ms: number): Promise<void>;
  /** Desde la última vez: pausas, ruidos que no son míos; y los bucles de más (sin contar un zumbido por lámpara y el viento). */
  cuenta(): { pausas: number; bucles: number; ruidos: number; aviso: boolean };
}
declare global {
  interface Window {
    __corte: Corte;
  }
}

async function abrir(page: Page, errores: string[]): Promise<void> {
  page.on('console', (m) => {
    if (m.type() === 'error') errores.push(m.text());
  });
  page.on('pageerror', (e) => errores.push(String(e)));
  await page.goto('/');
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  await instalarPiloto(page);
  await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    ctx.entidad.puedeManifestarse = false;
    window.setInterval(() => ctx.director.bloquear(5), 300);
    const { audio } = ctx;
    const c = audio.contexto;
    const volver = c.resume.bind(c);
    const vigia = (audio as unknown as { vigia: { perdido: boolean } }).vigia;
    let pausas = 0;
    let ruidos = 0;
    const pausar = J.pausar.bind(J);
    J.pausar = () => {
      if (J.estado === 'jugando') pausas++;
      pausar();
    };
    ctx.bus.on('ruido', (r) => void (r.origen !== 'jugador' && ruidos++));
    const espera = (ms: number) => new Promise<void>((f) => setTimeout(f, ms));
    const hasta = async (listo: () => boolean, ms = 8000) => {
      const t = performance.now();
      while (!listo() && performance.now() - t < ms) await espera(20);
      return listo();
    };
    window.__corte = {
      espera,
      hasta,
      async cortar() {
        c.resume = () => new Promise<void>(() => undefined);
        await c.suspend();
      },
      async permitir(ya) {
        c.resume = volver;
        if (!ya) return;
        audio.reanudar();
        await hasta(() => c.state === 'running');
      },
      perdido: () => hasta(() => vigia.perdido),
      cuenta() {
        const { zumbidos, viento } = ctx.ambiente as unknown as { zumbidos: Map<string, unknown>; viento: unknown };
        const vivos = [...(audio as unknown as { activas: Set<{ bucle: boolean; terminada: boolean; apagando: boolean }> }).activas].filter((f) => f.bucle && !f.terminada && !f.apagando).length;
        // (Una lámpara que falla mientras está mudo deja su zumbido apagándose hasta que el reloj vuelve: ese no cuenta.)
        const bucles = vivos - zumbidos.size - (viento ? 1 : 0);
        const r = { pausas, bucles, ruidos, aviso: document.getElementById('aviso-tecnico') !== null };
        pausas = ruidos = 0;
        return r;
      },
    };
  });
}

const continuar = async (page: Page) => {
  await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForFunction(() => window.__juego!.estado === 'jugando');
};

test('CX-41: el sonido se pierde leyendo. La pausa espera a que cierre la nota, sale una vez, y si ya volvió no sale', async ({ page }) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
  await abrir(page, errores);
  const abrirNota = () => page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    window.__corte.cuenta();
    J.abrirDocumento(Object.keys(J.ctx.piso.documentos)[0]);
    return J.estado;
  });
  const estado = () => page.evaluate(() => window.__juego!.estado);
  const cerrar = async () => {
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => window.__juego!.estado !== 'documento');
  };
  // Lo que suena de fondo, para comprobar que no se dobla. (Las lámparas empiezan a zumbar un momento después de llegar.)
  await page.evaluate(() => window.__piloto!.esperarJuego(1));
  const bucles = await page.evaluate(() => window.__corte.cuenta().bucles);

  // 1. Un corte corto mientras leo: nadie se entera.
  expect(await abrirNota()).toBe('documento');
  await page.evaluate(async () => {
    await window.__corte.cortar();
    await window.__corte.espera(1200);
    await window.__corte.permitir(true);
  });
  await cerrar();
  await page.waitForTimeout(1200);
  expect(await estado()).toBe('jugando');
  expect(await page.evaluate(() => window.__corte.cuenta())).toEqual({ pausas: 0, bucles, ruidos: 0, aviso: false });

  // 2. Uno largo, y vuelve antes de cerrar la nota: la pausa pendiente se descarta.
  await abrirNota();
  const enNota = await page.evaluate(async () => {
    await window.__corte.cortar();
    const perdido = await window.__corte.perdido();
    await window.__corte.espera(700);
    const sigue = window.__juego!.estado;
    await window.__corte.permitir(true);
    return { perdido, sigue, audio: window.__juego!.ctx.audio.contexto.state };
  });
  expect(enNota).toEqual({ perdido: true, sigue: 'documento', audio: 'running' });
  await cerrar();
  await page.waitForTimeout(1200);
  expect(await estado()).toBe('jugando');
  expect(await page.evaluate(() => window.__corte.cuenta())).toEqual({ pausas: 0, bucles, ruidos: 0, aviso: false });

  // 3. Uno largo que pide un gesto: cerrar la nota ES el gesto. Vuelve ahí mismo, y no pauso a nadie por nada.
  await abrirNota();
  await page.evaluate(async () => {
    await window.__corte.cortar();
    await window.__corte.perdido();
    await window.__corte.permitir(false);
    // Que no lo levante el reintento de cada tanto: solo el gesto.
    (window.__juego!.ctx.audio as unknown as { vigia: { dejar(): void } }).vigia.dejar();
  });
  await cerrar();
  await page.waitForFunction(() => window.__juego!.ctx.audio.contexto.state === 'running', null, { timeout: 3000 });
  await page.waitForTimeout(1200);
  expect(await estado()).toBe('jugando');
  expect(await page.evaluate(() => window.__corte.cuenta())).toMatchObject({ pausas: 0, bucles, aviso: false });

  // 4. Uno que no vuelve: al cerrar la nota, la pausa, con su aviso; continuar no la repite.
  await abrirNota();
  await page.evaluate(async () => {
    await window.__corte.cortar();
    await window.__corte.perdido();
    await window.__corte.espera(700);
  });
  expect(await estado(), 'leyendo no me interrumpe').toBe('documento');
  await cerrar();
  await page.waitForFunction(() => window.__juego!.estado === 'pausa', null, { timeout: 3000 });
  await expect(page.locator('#aviso-tecnico')).toHaveText('Se cortó el sonido del dispositivo. Puse la pausa: al continuar lo intento otra vez.');
  await continuar(page);
  await page.waitForTimeout(3500);
  expect(await estado(), 'no me encierra').toBe('jugando');
  expect(await page.evaluate(() => window.__corte.cuenta())).toMatchObject({ pausas: 1, bucles });
  // Y cuando por fin vuelve, el aviso se va y no hay otra pausa.
  await page.evaluate(() => window.__corte.permitir(true));
  await page.waitForTimeout(1000);
  expect(await estado()).toBe('jugando');
  expect(await page.evaluate(() => window.__corte.cuenta())).toMatchObject({ pausas: 0, bucles, aviso: false });
  expect(errores).toEqual([]);
});

test('CX-41: lo mismo cambiando de piso, con una voz a la mitad, al morir y en el desenlace', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await abrir(page, errores);

  // Una voz larga a la mitad: la pausa la congela y sigue por donde iba, sin otra encima.
  const voz = await page.evaluate(async () => {
    const { ctx } = window.__juego!;
    const { audio } = ctx;
    const K = window.__corte;
    const c = audio.contexto;
    const datos = c.createBuffer(1, c.sampleRate * 8, c.sampleRate);
    const fuente = audio.reproducirVoz(datos, null) as unknown as { terminada: boolean };
    await K.espera(600);
    const suenan = () => (audio as unknown as { activas: Set<unknown> }).activas.size;
    K.cuenta();
    await K.cortar();
    const reloj = c.currentTime;
    const pauso = await K.hasta(() => window.__juego!.estado === 'pausa');
    return { pauso, terminada: fuente.terminada, avanzo: c.currentTime - reloj, suenan: suenan(), pausas: K.cuenta().pausas };
  });
  expect(voz).toMatchObject({ pauso: true, terminada: false, pausas: 1 });
  expect(voz.avanzo).toBeLessThan(0.05);
  await page.evaluate(() => window.__corte.permitir(false));
  await continuar(page);
  await page.waitForFunction(() => window.__juego!.ctx.audio.contexto.state === 'running', null, { timeout: 3000 });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__corte.cuenta().pausas)).toBe(0);

  // Cambiando de piso, los dos órdenes: vuelve durante el viaje, y no vuelve.
  const viajar = (hacia: string, vuelve: boolean) => page.evaluate(async ([hacia, vuelve]) => {
    const J = window.__juego as unknown as Interno;
    const K = window.__corte;
    K.cuenta();
    await K.cortar();
    // Se da por perdido en el cuarto intento (a los 4.5 s), a oscuras: el viaje empieza un poco antes.
    await K.espera(3400);
    const antes = J.estado;
    J.viajeEscalera.cambiarDePiso(hacia, 'escalera', J.ctx);
    const viajando = J.estado;
    // Que el viaje dure lo suficiente: el reloj del juego puede ir más lento o más rápido que el mío.
    const perdido = await K.hasta(() => (J.ctx.audio as unknown as { vigia: { perdido: boolean } }).vigia.perdido, 4000);
    const alPerderse = J.estado;
    if (vuelve) await K.permitir(true);
    const llego = await K.hasta(() => J.estado !== 'viaje', 40_000);
    await K.hasta(() => J.estado === 'pausa', vuelve ? 1500 : 4000);
    return { antes, viajando, perdido, alPerderse, llego, piso: J.ctx.piso.id, estado: J.estado, ...K.cuenta() };
  }, [hacia, vuelve] as const);
  const conVuelta = await viajar('piso3', true);
  expect(conVuelta).toMatchObject({ antes: 'jugando', viajando: 'viaje', perdido: true, alPerderse: 'viaje', piso: 'piso3', estado: 'jugando', pausas: 0, ruidos: 0, aviso: false });
  const sinVuelta = await viajar('piso4', false);
  expect(sinVuelta).toMatchObject({ viajando: 'viaje', perdido: true, alPerderse: 'viaje', piso: 'piso4', estado: 'pausa', pausas: 1, ruidos: 0, aviso: true });
  await page.evaluate(() => window.__corte.permitir(false));
  await continuar(page);
  await page.waitForFunction(() => window.__juego!.ctx.audio.contexto.state === 'running', null, { timeout: 3000 });

  // Al morir: la pantalla de la muerte no se toca; al reintentar, si sigue mudo, la pausa.
  await page.evaluate(async () => {
    window.__corte.cuenta();
    (window.__juego as unknown as Interno).atrapado();
    await window.__corte.cortar();
    await window.__corte.perdido();
  });
  expect(await page.evaluate(() => window.__juego!.estado)).toBe('muerte');
  await page.locator('.muerte').getByRole('button', { name: /Reintentar|Empezar de nuevo/ }).click();
  await page.waitForFunction(() => window.__juego!.estado === 'pausa', null, { timeout: 5000 });
  expect(await page.evaluate(() => window.__corte.cuenta())).toMatchObject({ pausas: 1, aviso: true });
  await page.evaluate(() => window.__corte.permitir(false));
  await continuar(page);
  await page.waitForFunction(() => window.__juego!.ctx.audio.contexto.state === 'running', null, { timeout: 3000 });

  // El desenlace: ni lo interrumpo ni le pongo una pausa encima.
  const final = await page.evaluate(async () => {
    const J = window.__juego as unknown as Interno;
    const K = window.__corte;
    J.finDePiso.terminarPartida(J.ctx);
    await K.hasta(() => J.estado === 'fin', 15_000);
    await K.cortar();
    const perdido = await K.perdido();
    await K.espera(1200);
    const mudo = J.estado;
    await K.permitir(true);
    await K.espera(700);
    return { perdido, mudo, despues: J.estado, ...K.cuenta() };
  });
  expect(final).toMatchObject({ perdido: true, mudo: 'fin', despues: 'fin', pausas: 0, aviso: false });
  expect(errores).toEqual([]);
});

test('CX-42: la mesa del 402 es una mesa hasta que la prendo en F8; apagarla no me deja encerrado, y al recargar vuelve apagada', async ({ page }) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
  await abrir(page, errores);
  /** Frente a la mesa, por un lado, mirándola: qué me ofrece el juego y qué pasa al pulsar E. */
  const probar = (dx: number, dz: number) => page.evaluate(async ([dx, dz]) => {
    const { ctx } = window.__juego!;
    const P = window.__piloto!;
    const mesa = ctx.piso.mapa.muebles!.find((m) => m.id === 'mesa402')!;
    ctx.nivel.puertas.find((p) => p.id === 'p402')!.desbloquear();
    ctx.progreso.marcarSilencioso('abierta:p402');
    ctx.jugador.teletransportar(mesa.x + dx / 1.3, mesa.y + dz / 1.3, 0);
    await P.esperarJuego(0.4);
    P.mirarA(mesa.x * 1.3, 0.45, mesa.y * 1.3);
    await P.esperarJuego(0.2);
    const enfocado = window.__juego!.interaccion.enfocado?.id ?? null;
    await P.pulsar('KeyE');
    await P.esperarJuego(0.3);
    return { enfocado, metido: ctx.jugador.refugio !== null };
  }, [dx, dz] as const);
  const LADOS = [[0, -1.1], [0, 1.1], [-1.4, 0], [1.4, 0]] as const;
  for (const [dx, dz] of LADOS) {
    const r = await probar(dx, dz);
    expect(r.metido, `apagado, por (${dx}, ${dz})`).toBe(false);
    expect(r.enfocado).not.toBe('escondite402');
  }
  const casilla = page.locator('input[data-escondite="si"]');
  const fijar = async (si: boolean) => {
    await page.keyboard.press('F8');
    await expect(casilla).toBeVisible();
    await casilla.setChecked(si);
    const botones = await page.getByRole('button', { name: 'Ir a la mesa' }).count();
    await page.keyboard.press('F8');
    await continuar(page);
    return botones;
  };
  await page.keyboard.press('F8');
  await expect(casilla).not.toBeChecked();
  await page.keyboard.press('F8');
  await continuar(page);
  expect(await fijar(true)).toBe(1);
  expect(await probar(0, -1.1)).toEqual({ enfocado: 'escondite402', metido: true });
  await page.evaluate(() => window.__piloto!.esperarJuego(1.4));
  // Lo apago estando adentro: puedo salir, y ya no vuelvo a entrar.
  expect(await fijar(false)).toBe(0);
  expect(await page.evaluate(async () => {
    const { ctx } = window.__juego!;
    const P = window.__piloto!;
    const adentro = ctx.jugador.refugio !== null;
    await P.pulsar('KeyE');
    await P.esperarJuego(1.6);
    return { adentro, afuera: ctx.jugador.refugio === null };
  })).toEqual({ adentro: true, afuera: true });
  await page.evaluate(() => window.__piloto!.esperarJuego(4.2));
  expect(await probar(0, -1.1)).toMatchObject({ metido: false });
  // Prendido y recargado: apagado.
  await fijar(true);
  await page.reload();
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  expect(await page.evaluate(() => {
    const e = window.__juego!.ctx.nivel.interactuables.find((i) => i.id === 'escondite402')!;
    return { armado: e !== undefined, activo: e.activo };
  })).toEqual({ armado: true, activo: false });
  expect(errores).toEqual([]);
});

test('CX-43: prender y apagar las manos muchas veces no deja nada; apagadas a medio cargar, tampoco; y el golpe de muestra se cancela', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await abrir(page, errores);
  // La carga, demorada cuando quiero.
  let demora = 0;
  await page.route('**/manos*.glb*', async (ruta) => {
    if (demora) await new Promise((f) => setTimeout(f, demora));
    await ruta.continue().catch(() => undefined);
  });
  const huella = () => page.evaluate(async () => {
    const { ctx } = window.__juego!;
    await new Promise((f) => setTimeout(f, 250));
    const { memory, programs } = ctx.renderizador.webgl.info;
    const oyentes = (ctx.bus as unknown as { manejadores: Map<string, Set<unknown>> }).manejadores;
    return {
      manos: ctx.escena.getObjectByName('manos') !== undefined,
      hijos: ctx.escena.children.length,
      geometrias: memory.geometries,
      texturas: memory.textures,
      programas: programs!.length,
      oyentes: [...oyentes.values()].reduce((s, h) => s + h.size, 0),
      gancho: ctx.escena.onBeforeRender === (window as unknown as { __gancho: unknown }).__gancho,
    };
  });
  await page.evaluate(() => {
    const { ctx } = window.__juego!;
    let veces = 0;
    // Un gancho que ya estaba: tiene que seguir corriendo con las manos puestas, y quedar igual al quitarlas.
    ctx.escena.onBeforeRender = () => void veces++;
    Object.assign(window, { __gancho: ctx.escena.onBeforeRender, __veces: () => veces });
    ctx.linterna.encendida = true;
  });
  const casilla = page.locator('input[data-manos="ver"]');
  /** Con el panel abierto (en pausa se sigue dibujando). */
  const puestas = () => page.waitForFunction(() => window.__juego!.ctx.escena.getObjectByName('manos'), null, { timeout: 30_000 });
  await page.keyboard.press('F8');
  const antes = await huella();
  expect(antes).toMatchObject({ manos: false, gancho: true });
  for (let i = 0; i < 6; i++) {
    await casilla.check();
    await puestas();
    if (i % 2) await page.waitForTimeout(300);
    if (i === 1) {
      const con = await huella();
      expect(con).toMatchObject({ manos: true, hijos: antes.hijos + 1, oyentes: antes.oyentes + 5, gancho: false });
      expect(con.geometrias).toBeGreaterThan(antes.geometrias);
      const [a, b] = await page.evaluate(async () => {
        const v = (window as unknown as { __veces(): number }).__veces;
        const a = v();
        await new Promise((f) => setTimeout(f, 600));
        return [a, v()];
      });
      expect(b, 'el gancho de antes sigue').toBeGreaterThan(a);
    }
    await casilla.uncheck();
  }
  expect(await huella(), 'seis veces').toEqual(antes);

  // Apagadas mientras cargan; y prendidas, apagadas y prendidas en la misma carga: una sola, la última.
  demora = 1200;
  await casilla.check();
  await page.waitForTimeout(200);
  await casilla.uncheck();
  await page.waitForTimeout(2200);
  expect(await huella(), 'apagadas a medio cargar').toEqual(antes);
  await casilla.check();
  await page.waitForTimeout(150);
  await casilla.uncheck();
  await casilla.check();
  await puestas();
  await page.waitForTimeout(1600);
  expect(await huella()).toMatchObject({ manos: true, hijos: antes.hijos + 1, oyentes: antes.oyentes + 5 });
  demora = 0;

  // El golpe de muestra: lo pido, y las apago antes de que suene.
  const toques = () => page.evaluate(() => (window as unknown as { __toques: number }).__toques);
  await page.evaluate(() => {
    const { audio } = window.__juego!.ctx;
    const tocar = audio.reproducir.bind(audio);
    Object.assign(window, { __toques: 0 });
    audio.reproducir = (id, o) => {
      if (id === 'toque_puerta') (window as unknown as { __toques: number }).__toques++;
      return tocar(id, o);
    };
  });
  await page.locator('button[data-manos="golpe"]').click();
  await page.keyboard.press('F8');
  await casilla.uncheck();
  await page.keyboard.press('F8');
  await continuar(page);
  await page.evaluate(() => window.__piloto!.esperarJuego(2.2));
  expect(await toques(), 'interrumpido').toBe(0);
  expect(await page.evaluate(() => window.__juego!.ctx.escena.getObjectByName('manos') !== undefined)).toBe(false);
  // Pedido dos veces seguidas, son tres toques: no se amontonan. Y a la mitad de un cambio de piso no queda nada colgado.
  await page.keyboard.press('F8');
  await page.locator('button[data-manos="golpe"]').click();
  await page.keyboard.press('F8');
  await page.locator('button[data-manos="golpe"]').click();
  await continuar(page);
  await puestas();
  await page.evaluate(() => window.__piloto!.esperarJuego(2.2));
  expect(await toques()).toBe(3);
  await page.evaluate(async () => {
    const J = window.__juego as unknown as Interno;
    J.viajeEscalera.cambiarDePiso('piso3', 'escalera', J.ctx);
    await window.__corte.hasta(() => J.ctx.piso.id === 'piso3' && J.estado === 'jugando', 40_000);
  });
  expect(await page.evaluate(() => {
    const { ctx } = window.__juego!;
    return { manos: ctx.escena.children.filter((h) => h.name === 'manos').length, linterna: ctx.escena.getObjectByName('manos')!.children[0].visible };
  })).toEqual({ manos: 1, linterna: true });
  await page.keyboard.press('F8');
  await casilla.uncheck();
  const alFinal = await huella();
  expect(alFinal).toMatchObject({ manos: false, hijos: antes.hijos, gancho: true });
  expect(errores).toEqual([]);
});
