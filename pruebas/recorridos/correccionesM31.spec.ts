// LO QUE ENCONTRÓ CODEX EN SU REVISIÓN R13 (M31), en el juego real. Lo que vigilo:
// CX-45) una pulsación de la palanca de los contadores mueve la mano UNA vez, aunque suene dos (el tirón y, después, la chispa);
// CX-46) morir, salir al menú o cargar otra partida en medio de una cerradura suelta la mano; la pausa, no;
// y si se pierde la tarjeta gráfica donde no se puede pausar, el juego no dice que pausó: la pausa espera, y sale una vez.
import { expect, test, type Page } from '@playwright/test';

interface Lado {
  name: string;
  visible: boolean;
}
type Interno = {
  ctx: NonNullable<Window['__juego']>['ctx'];
  estado: string;
  bucle: { iniciar(): void; detener(): void };
  actualizarJuego(dt: number): void;
  cargarDesdePunto(p: unknown): void;
  abrirDocumento(id: string): void;
  pausar(): void;
  atrapado(): void;
  salirAlMenu(): void;
  guardarPartida(): void;
  viajeEscalera: { cambiarDePiso(h: string, l: string, c: unknown): void };
};
interface Mano {
  /** Un cuadro del juego y del dibujo, con el bucle detenido. */
  paso(dt?: number): void;
  correr(segundos: number): void;
  /** La mano izquierda que se ve: 'golpe', 'alcanza', 'grabadora' o ninguna. */
  izquierda(): string | null;
  punto(piso: string, banderas: string[], inventario?: string[]): unknown;
}
declare global {
  interface Window {
    __m31: Mano;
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
  await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    ctx.entidad.puedeManifestarse = false;
    window.setInterval(() => ctx.director.bloquear(5), 300);
    window.__m31 = {
      paso(dt = 1 / 60) {
        ctx.director.bloquear(5);
        ctx.entidad.puedeManifestarse = false;
        if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
        J.actualizarJuego(dt);
        (ctx.escena.onBeforeRender as () => void)();
      },
      correr(segundos) {
        for (let t = 0; t < segundos; t += 1 / 60) this.paso();
      },
      izquierda() {
        const raiz = ctx.escena.getObjectByName('manos') as unknown as { visible: boolean; children: Lado[] };
        const l = raiz.visible ? raiz.children.filter((c) => c.name !== 'linterna' && c.visible) : [];
        return l.length > 1 ? 'dos' : (l[0]?.name ?? null);
      },
      punto: (piso, banderas, inventario = []) => ({
        piso, dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas: [`llego:${piso}`, ...banderas], inventario, documentos: [] },
        otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
      }),
    };
  });
}

async function conManos(page: Page, siempreLaGrabadora = false): Promise<void> {
  await page.keyboard.press('F8');
  await page.locator('input[data-manos="ver"]').setChecked(true);
  if (siempreLaGrabadora) await page.locator('input[data-manos="grabadora"]').setChecked(true);
  await page.keyboard.press('F8');
  await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForFunction(() => window.__juego!.estado === 'jugando' && window.__juego!.ctx.escena.getObjectByName('manos'), null, { timeout: 30_000 });
}

test('CX-45: la palanca de los contadores suena dos veces y la mano tira una; mire donde mire', async ({ page }) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
  await abrir(page, errores);
  await conManos(page);
  await page.evaluate(() => (window.__juego as unknown as Interno).cargarDesdePunto(window.__m31.punto('piso1', ['ascensor:sin_corriente'])));
  // Los muebles llegan después que el piso: sin su modelo, la palanca no se mueve.
  await page.waitForFunction(() => (window.__juego!.ctx.nivel.interactuables as unknown as Array<{ def?: { despierta?: string[] }; nodo?: unknown }>).some((i) => i.def?.despierta && i.nodo), null, { timeout: 60_000 });
  const r = await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const M = window.__m31;
    J.bucle.detener();
    M.correr(0.5);
    type Parte = { def?: { despierta?: string[]; detrasDe?: string }; modelo: { nodo: string }; valor: number; interactuar(c: unknown): void; restablecer?(c: unknown): void };
    const partes = ctx.nivel.interactuables as unknown as Parte[];
    const palanca = partes.find((i) => i.def?.despierta)!;
    const tapa = partes.find((i) => i.modelo?.nodo === palanca.def!.detrasDe)!;
    let ruidos: Array<{ mano: number | undefined; intensidad: number }> = [];
    ctx.bus.on('ruido', (q) => void (q.causa === 'mueble' && ruidos.push({ mano: q.mano, intensidad: q.intensidad })));
    /** Lo que pasa en los tres segundos que siguen: cuántas veces sube la mano, y los ruidos. */
    const mirar = (haz: () => void, ya?: () => void) => {
      ruidos = [];
      haz();
      let subidas = 0;
      let antes = false;
      for (let k = 0; k < 180; k++) {
        if (k === 6) ya?.();
        M.paso();
        const arriba = M.izquierda() === 'alcanza';
        if (arriba && !antes) subidas++;
        antes = arriba;
      }
      return { subidas, ruidos: ruidos.length, gestos: new Set(ruidos.map((q) => q.mano)).size, conNumero: ruidos.every((q) => q.mano !== undefined) };
    };
    ctx.jugador.agachado = false;
    const laTapa = mirar(() => tapa.interactuar(ctx));
    const una = mirar(() => palanca.interactuar(ctx));
    const otra = mirar(() => palanca.interactuar(ctx));
    const apartando = mirar(() => palanca.interactuar(ctx), () => (ctx.jugador.yaw += 2.2));
    J.bucle.iniciar();
    return { laTapa, una, otra, apartando };
  });
  const dosSonidosUnGesto = { subidas: 1, ruidos: 2, gestos: 1, conNumero: true };
  expect(r).toEqual({ laTapa: { ...dosSonidosUnGesto, ruidos: 1 }, una: dosSonidosUnGesto, otra: dosSonidosUnGesto, apartando: dosSonidosUnGesto });
  expect(errores).toEqual([]);
});

// Lo que Codex reprodujo en R14: la chispa de la palanca llega cuando la mano ya está en otra cosa. Cuento las veces que arranca el
// gesto, no las que se ve la mano: con la mano todavía arriba, volver a empezar no se nota contando subidas.
for (const agachado of [true, false]) test(`CX-45: ${agachado ? 'agachado' : 'de pie'}, cierro la tapa antes de la chispa y la chispa no repite el gesto`, async ({ page }) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
  await abrir(page, errores);
  await conManos(page);
  await page.evaluate(() => (window.__juego as unknown as Interno).cargarDesdePunto(window.__m31.punto('piso1', ['ascensor:sin_corriente'])));
  await page.waitForFunction(() => (window.__juego!.ctx.nivel.interactuables as unknown as Array<{ def?: { despierta?: string[] }; nodo?: unknown }>).some((i) => i.def?.despierta && i.nodo), null, { timeout: 60_000 });
  const r = await page.evaluate(async (agachado) => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const M = window.__m31;
    J.bucle.detener();
    M.correr(0.5);
    // El mismo módulo que usa el juego: el servidor de desarrollo lo da una sola vez.
    const ruta = '/src/jugador/manos/Manos.ts';
    const { Manos } = (await import(/* @vite-ignore */ ruta)) as { Manos: { prototype: Record<string, (...a: unknown[]) => unknown> } };
    let gestos: string[] = [];
    const { alcanzar } = Manos.prototype;
    Manos.prototype.alcanzar = function (...a) {
      gestos.push(String(a[0]));
      return alcanzar.apply(this, a);
    };
    type Parte = { def?: { despierta?: string[]; detrasDe?: string }; modelo: { nodo: string }; valor: number; hacia: number; interactuar(c: unknown): void };
    const partes = ctx.nivel.interactuables as unknown as Parte[];
    const palanca = partes.find((i) => i.def?.despierta)!;
    const tapa = partes.find((i) => i.modelo?.nodo === palanca.def!.detrasDe)!;
    let ruidos: Array<number | undefined> = [];
    ctx.bus.on('ruido', (q) => void (q.causa === 'mueble' && ruidos.push(q.mano)));
    ctx.jugador.agachado = agachado;
    tapa.interactuar(ctx);
    M.correr(3);
    const caso = (cerrarEn: number | null) => {
      gestos = [];
      ruidos = [];
      palanca.interactuar(ctx);
      for (let k = 0; k < 240; k++) {
        if (cerrarEn !== null && k === Math.round(cerrarEn * 60)) tapa.interactuar(ctx);
        M.paso();
      }
      const base = Math.min(...ruidos.map((q) => q ?? Infinity));
      return { gestos: gestos.length, orden: ruidos.map((q) => (q ?? NaN) - base) };
    };
    const sola = caso(null);
    // De pie la palanca sube antes: cierro más pronto, para que la chispa siga llegando después.
    const intercalada = caso(agachado ? 0.65 : 0.2);
    const cerrada = tapa.hacia === 0;
    // Y una pulsación nueva, después de todo eso, sí mueve la mano.
    gestos = [];
    tapa.interactuar(ctx);
    M.paso();
    const despues = gestos.length;
    Manos.prototype.alcanzar = alcanzar;
    J.bucle.iniciar();
    return { sola, intercalada, cerrada, despues };
  }, agachado);
  // Dos pulsaciones, tres sonidos (el tirón, la tapa y la chispa del primero) y dos gestos.
  expect(r).toEqual({ sola: { gestos: 1, orden: [0, 0] }, intercalada: { gestos: 2, orden: [0, 1, 0] }, cerrada: true, despues: 1 });
  expect(errores).toEqual([]);
});

type Puerta = { girando: boolean; cerradurasAbiertas: number; interactuar(c: unknown): void };
for (const cerradura of [1, 2, 3]) test(`CX-46: morir, cargar o cambiar de piso en medio de la cerradura ${cerradura} suelta la mano; la pausa la conserva`, async ({ page }) => {
  test.setTimeout(150_000);
  const errores: string[] = [];
  await abrir(page, errores);
  await conManos(page, true);
  const i = cerradura - 1;
  const caso = await page.evaluate((i) => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const M = window.__m31;
    J.bucle.detener();
    /** Cargo el Piso 1 con las anteriores ya abiertas y empiezo esta. */
    const empezar = () => {
      J.cargarDesdePunto(M.punto('piso1', [1, 2].filter((n) => n <= i).map((n) => `cerradura:${n}`)));
      const puerta = (ctx.nivel.interactuables as unknown as Puerta[]).find((p) => 'cerradurasAbiertas' in p)!;
      ctx.progreso.agregarObjeto('llaves_aurelio');
      M.correr(0.4);
      puerta.interactuar(ctx);
      M.correr(0.2);
      return puerta;
    };
    const mano = () => {
      M.correr(1);
      return M.izquierda();
    };
    const c: Record<string, unknown> = {};
    // La pausa: el reloj se detiene y la mano sigue donde estaba.
    let puerta = empezar();
    c.empieza = [puerta.cerradurasAbiertas, puerta.girando, M.izquierda()];
    J.pausar();
    for (let k = 0; k < 20; k++) (ctx.escena.onBeforeRender as () => void)();
    c.enPausa = [puerta.girando, M.izquierda()];
    J.estado = 'jugando';
    M.correr(4);
    c.cede = [puerta.cerradurasAbiertas, puerta.girando, mano()];
    // Vuelvo a cargar el mismo punto, sin un cuadro de por medio.
    puerta = empezar();
    J.cargarDesdePunto(M.punto('piso1', []));
    (ctx.escena.onBeforeRender as () => void)();
    c.alCargar = [puerta.girando, M.izquierda()];
    c.despuesDeCargar = mano();
    // Muero.
    puerta = empezar();
    J.atrapado();
    (ctx.escena.onBeforeRender as () => void)();
    c.alMorir = M.izquierda();
    J.cargarDesdePunto(M.punto('piso1', []));
    J.estado = 'jugando';
    c.trasMorir = [puerta.girando, mano()];
    // Otro piso: la puerta de antes ya no es la mía.
    empezar();
    J.cargarDesdePunto(M.punto('piso3', []));
    c.otroPiso = [ctx.piso.id, mano()];
    return c;
  }, i);
  expect(caso).toEqual({
    empieza: [i, true, 'alcanza'],
    enPausa: [true, 'alcanza'],
    cede: [i + 1, false, 'grabadora'],
    alCargar: [false, null],
    despuesDeCargar: 'grabadora',
    alMorir: null,
    trasMorir: [false, 'grabadora'],
    otroPiso: ['piso3', 'grabadora'],
  });
  expect(errores).toEqual([]);
});

test('CX-46: salgo al menú a medio abrir la puerta, sigo con mi partida, y la mano no se quedó en la cerradura', async ({ page }) => {
  test.setTimeout(120_000);
  const errores: string[] = [];
  await abrir(page, errores);
  await conManos(page, true);
  await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    J.cargarDesdePunto(window.__m31.punto('piso1', []));
    J.guardarPartida();
    ((ctx.nivel.interactuables as unknown as Puerta[]).find((p) => 'cerradurasAbiertas' in p)!).interactuar(ctx);
  });
  await page.waitForFunction(() => window.__m31.izquierda() === 'alcanza');
  await page.evaluate(() => (window.__juego as unknown as Interno).salirAlMenu());
  await page.locator('.menu__opciones').getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando', null, { timeout: 40_000 });
  await page.waitForFunction(() => window.__m31.izquierda() === 'grabadora', null, { timeout: 15_000 });
  expect(errores).toEqual([]);
});

test('la tarjeta gráfica se pierde leyendo o viajando: no digo que pausé; la pausa espera, sale una vez, y si la imagen volvió no sale', async ({ page }) => {
  test.setTimeout(240_000);
  // three.js avisa en la consola cada vez que pierde el contexto: aquí es lo que provoco.
  const errores: string[] = [];
  await abrir(page, errores);
  await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const e = J.ctx.renderizador.webgl.getContext().getExtension('WEBGL_lose_context')!;
    const W = window as unknown as { __g: { perder(): Promise<void>; volver(): Promise<void>; pausas: number; aviso(): string | null; espera(ms: number): Promise<void> } };
    const { lienzo } = J as unknown as { lienzo: HTMLCanvasElement };
    const suceso = (n: string, haz: () => void) => new Promise<void>((f) => {
      lienzo.addEventListener(n, () => setTimeout(f, 50), { once: true });
      haz();
    });
    W.__g = {
      perder: () => suceso('webglcontextlost', () => e.loseContext()),
      volver: () => suceso('webglcontextrestored', () => e.restoreContext()),
      pausas: 0,
      aviso: () => document.getElementById('aviso-tecnico')?.textContent ?? null,
      espera: (ms) => new Promise((f) => setTimeout(f, ms)),
    };
    const pausar = J.pausar.bind(J);
    J.pausar = () => {
      if (J.estado === 'jugando') W.__g.pausas++;
      pausar();
    };
  });
  type G = { __g: { perder(): Promise<void>; volver(): Promise<void>; pausas: number; aviso(): string | null; espera(ms: number): Promise<void> } };
  const ESPERANDO = 'La tarjeta gráfica se reinició. La imagen vuelve en un momento.';
  const PAUSE = 'La tarjeta gráfica se reinició. Puse la pausa: la imagen vuelve en un momento.';
  const leer = () => page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    J.abrirDocumento(Object.keys(J.ctx.piso.documentos)[0]);
  });

  // 1. Leyendo, y vuelve antes de cerrar la nota: nadie pausa.
  await leer();
  expect(await page.evaluate(async () => {
    const { __g } = window as unknown as G;
    await __g.perder();
    const aviso = __g.aviso();
    await __g.volver();
    return { aviso, estado: window.__juego!.estado, despues: __g.aviso() };
  })).toEqual({ aviso: ESPERANDO, estado: 'documento', despues: null });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__juego!.estado === 'jugando');
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => [window.__juego!.estado, (window as unknown as G).__g.pausas])).toEqual(['jugando', 0]);

  // 2. Leyendo, y no vuelve: al cerrar la nota, la pausa. Que vuelva el sonido no quita el aviso de la imagen.
  await leer();
  await page.evaluate(() => (window as unknown as G).__g.perder());
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__juego!.estado === 'pausa', null, { timeout: 4000 });
  expect(await page.evaluate(async () => {
    const { __g } = window as unknown as G;
    const { audio } = window.__juego!.ctx;
    const aviso = __g.aviso();
    const vigia = (audio as unknown as { vigia: { perdido: boolean } }).vigia;
    audio.reanudar();
    await __g.espera(700);
    const conSonido = [audio.contexto.state, vigia.perdido, __g.aviso()];
    await __g.volver();
    return { aviso, conSonido, alVolver: __g.aviso(), pausas: __g.pausas };
  })).toEqual({ aviso: PAUSE, conSonido: ['running', false, PAUSE], alVolver: null, pausas: 1 });
  await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => [window.__juego!.estado, (window as unknown as G).__g.pausas]), 'y no la repite').toEqual(['jugando', 1]);

  // 3. Cambiando de piso: el viaje sigue, y al llegar, si ya volvió, sigo jugando.
  expect(await page.evaluate(async () => {
    const J = window.__juego as unknown as Interno;
    const { __g } = window as unknown as G;
    J.viajeEscalera.cambiarDePiso('piso3', 'escalera', J.ctx);
    const viajando = J.estado;
    await __g.perder();
    const aviso = __g.aviso();
    const alPerder = J.estado;
    await __g.espera(300);
    await __g.volver();
    const t = performance.now();
    while (J.estado === 'viaje' && performance.now() - t < 40_000) await __g.espera(30);
    await __g.espera(1200);
    return { viajando, alPerder, aviso, piso: J.ctx.piso.id, estado: J.estado, pausas: __g.pausas };
  })).toEqual({ viajando: 'viaje', alPerder: 'viaje', aviso: ESPERANDO, piso: 'piso3', estado: 'jugando', pausas: 1 });

  // 4. Jugando: la pausa, ahí mismo, y una sola.
  expect(await page.evaluate(async () => {
    const { __g } = window as unknown as G;
    await __g.perder();
    const r = [window.__juego!.estado, __g.aviso(), __g.pausas];
    await __g.volver();
    return [...r, __g.aviso()];
  })).toEqual(['pausa', PAUSE, 2, null]);
  expect(errores.filter((e) => !/context|CONTEXT_LOST|WebGL/i.test(e))).toEqual([]);
});
