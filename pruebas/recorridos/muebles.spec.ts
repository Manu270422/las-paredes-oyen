// LOS MUEBLES QUE SE ABREN (M27), en el juego real, con teclas, clics y toques de verdad. Lo que vigilo:
// 1) el archivador y el ropero del Piso 2 abren y cierran, suenan donde están y vuelven a su sitio al cerrar y al cargar;
// 2) la criatura los oye como a una puerta: de pie, sí; agachado, casi no. Nada nuevo: el mismo ruido, por el mismo oído;
// 3) un cajón con llave no abre; lo que se piensa al ver uno vacío se dice una vez;
// 4) no cierran el paso ni atraviesan a nadie: el cajón espera a que me aparte, y la hoja cede si paso;
// 5) mientras se graba, no se tocan.
import { expect, test, type Browser, type Page } from '@playwright/test';

declare global {
  interface Window {
    __mue: {
      correr(segundos: number): void;
      /** Me paro a esa distancia (m) del frente de la pieza, mirándola. */
      ante(id: string, lejos: number, lado?: number): void;
      /** Vuelvo a mirarla desde donde estoy. */
      apuntar(id: string): void;
      parte(id: string): { abierta: number; punto: [number, number, number] };
      letrero(): string | null;
      dichos: string[];
      sonidos: string[];
      ruidos: Array<{ causa: string; origen: string; intensidad: number; lejos: number }>;
    };
  }
}

const ARCHIVADOR = 'archivador201';
const ROPERO = 'ropero203';

async function abrir(browser: Browser, baseURL: string | undefined, errores: string[], opciones: { hasTouch?: boolean; isMobile?: boolean; viewport?: { width: number; height: number } } = {}): Promise<Page> {
  const contexto = await browser.newContext({ baseURL, viewport: { width: 1280, height: 720 }, ...opciones });
  const page = await contexto.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') errores.push(m.text());
  });
  page.on('pageerror', (e) => errores.push(String(e)));
  await page.goto('/');
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  if (opciones.hasTouch) await page.touchscreen.tap(400, 100);
  else await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  await cargar(page);
  // Los modelos llegan solos: sin ellos no hay nada que abrir.
  await page.waitForFunction(() => window.__juego!.ctx.nivel.partes.length === 6 && window.__juego!.ctx.nivel.partes.every((p) => p.activo), null, { timeout: 60_000 });
  await page.evaluate(() => {
    const J = window.__juego as unknown as { ctx: NonNullable<Window['__juego']>['ctx']; bucle: { detener(): void }; actualizarJuego(dt: number): void };
    J.bucle.detener();
    const { ctx } = J;
    const listas = { dichos: [] as string[], sonidos: [] as string[], ruidos: [] as Window['__mue']['ruidos'] };
    ctx.bus.on('subtitulo', (s) => void listas.dichos.push(s.texto));
    const parte = (id: string) => {
      const p = J.ctx.nivel.partes.find((q) => q.id === id)!;
      const v = p.puntoInteraccion(ctx.camara.position.clone());
      return { abierta: p.abierta, punto: [v.x, v.y, v.z] as [number, number, number] };
    };
    ctx.bus.on('ruido', (r) => {
      if (r.causa !== 'mueble') return;
      const j = ctx.jugador.posicion;
      listas.ruidos.push({ causa: r.causa, origen: r.origen, intensidad: r.intensidad, lejos: Math.hypot(r.x - j.x, r.z - j.z) });
    });
    const audio = ctx.audio as unknown as { reproducir(id: string, o?: unknown): unknown };
    const reproducir = audio.reproducir.bind(audio);
    audio.reproducir = (id, o) => {
      listas.sonidos.push(id);
      return reproducir(id, o);
    };
    ctx.ajustes.cambiar('movimientoCabeza', false);
    window.__mue = {
      correr(segundos) {
        for (let t = 0; t < segundos; t += 0.05) {
          ctx.director.bloquear(5);
          ctx.entidad.puedeManifestarse = false;
          if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
          J.actualizarJuego(0.05);
        }
      },
      ante(id, lejos, lado = 0) {
        const q = parte(id).punto;
        const mueble = ctx.nivel.mueblePorId(id.split(':')[0])!.objeto;
        const g = mueble.rotation.y;
        // El frente del mueble mira a +z en su espacio; `lado` es su x.
        const [x, z] = [q[0] + Math.sin(g) * lejos + Math.cos(g) * lado, q[2] + Math.cos(g) * lejos - Math.sin(g) * lado];
        ctx.jugador.teletransportar(x / 1.3, z / 1.3, (Math.atan2(x - q[0], z - q[2]) * 180) / Math.PI);
        window.__mue.correr(0.1);
        window.__mue.apuntar(id);
      },
      apuntar(id) {
        const q = parte(id).punto;
        const { x, y, z } = ctx.camara.position;
        ctx.jugador.pitch = Math.atan2(q[1] - y, Math.hypot(x - q[0], z - q[2]));
        window.__mue.correr(0.1);
      },
      parte,
      letrero: () => (document.querySelector('.interaccion--visible') ? document.querySelector('.interaccion')!.lastElementChild!.textContent : null),
      ...listas,
    };
    ctx.linterna.encendida = true;
  });
  return page;
}

async function cargar(page: Page): Promise<void> {
  await page.evaluate(() => {
    const J = window.__juego as unknown as { cargarDesdePunto(p: unknown): void };
    J.cargarDesdePunto({
      piso: 'piso2', dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas: ['llego:piso2'], inventario: [], documentos: [] },
      otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
    });
  });
  await page.waitForFunction(() => window.__juego!.ctx.piso.id === 'piso2' && window.__juego!.estado === 'jugando');
}

const ante = (page: Page, id: string, lejos = 0.95, lado = 0) => page.evaluate(([id, lejos, lado]) => window.__mue.ante(id, lejos, lado), [id, lejos, lado] as const);
const correr = (page: Page, s: number) => page.evaluate((s) => window.__mue.correr(s), s);
const parte = (page: Page, id: string) => page.evaluate((id) => window.__mue.parte(id), id);
const letrero = (page: Page) => page.evaluate(() => window.__mue.letrero());
const usar = async (page: Page, s = 0.2) => {
  await page.keyboard.press('e');
  await correr(page, s);
};
const vaciar = (page: Page) => page.evaluate(() => void [window.__mue.dichos, window.__mue.sonidos, window.__mue.ruidos].forEach((l) => (l.length = 0)));

test('el archivador: abre, cierra, suena donde está, y el que tiene llave no cede', async ({ browser }, info) => {
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores);

  await test.step('de pie: abre 40 cm, suena y ella lo oye desde el mueble; cierra y vuelve a su sitio', async () => {
    const id = `${ARCHIVADOR}:cajon1`;
    await ante(page, id);
    expect(await letrero(page)).toBe('Abrir el cajón');
    const antes = (await parte(page, id)).punto;
    await vaciar(page);
    await usar(page, 1);
    const abierto = await parte(page, id);
    expect(abierto.abierta).toBe(1);
    expect(Math.hypot(abierto.punto[0] - antes[0], abierto.punto[2] - antes[2])).toBeCloseTo(0.4, 1);
    expect(await letrero(page)).toBe('Cerrar el cajón');
    const oido = await page.evaluate(() => ({ s: window.__mue.sonidos.filter((x) => x.startsWith('cajon')), r: window.__mue.ruidos }));
    expect(oido.s).toEqual(['cajon_abre']);
    expect(oido.r).toHaveLength(1);
    expect(oido.r[0]).toMatchObject({ origen: 'puerta', intensidad: 0.34 });
    expect(oido.r[0].lejos, 'el ruido sale del cajón (m)').toBeGreaterThan(0.5);
    await usar(page, 1);
    expect(await parte(page, id)).toMatchObject({ abierta: 0 });
    expect((await parte(page, id)).punto[0]).toBeCloseTo(antes[0], 3);
    expect(await page.evaluate(() => window.__mue.sonidos.filter((x) => x.startsWith('cajon')))).toEqual(['cajon_abre', 'cajon_cierra']);
    // No todos dicen algo.
    expect(await page.evaluate(() => window.__mue.dichos)).toEqual([]);
  });

  await test.step('agachado: despacio, y menos de un tercio del ruido', async () => {
    const id = `${ARCHIVADOR}:cajon3`;
    await ante(page, id);
    await page.keyboard.press('c');
    await correr(page, 1);
    await page.evaluate((id) => window.__mue.apuntar(id), id);
    expect(await letrero(page)).toBe('Abrir despacio');
    await vaciar(page);
    await usar(page, 0.6);
    expect((await parte(page, id)).abierta).toBeLessThan(0.6);
    await correr(page, 1.6);
    expect((await parte(page, id)).abierta).toBe(1);
    expect(await page.evaluate(() => [window.__mue.ruidos.map((r) => r.intensidad), window.__mue.sonidos.filter((x) => x.startsWith('cajon'))])).toEqual([[0.1], ['cajon_lento']]);
    await usar(page, 2);
    expect((await parte(page, id)).abierta).toBe(0);
  });

  await test.step('el vacío se dice una vez; el que tiene llave no abre', async () => {
    const vacio = `${ARCHIVADOR}:cajon2`;
    await ante(page, vacio);
    await vaciar(page);
    for (let i = 0; i < 4; i++) await usar(page, 1.4);
    expect(await page.evaluate(() => window.__mue.dichos)).toEqual(['Del tercer piso no quedó ni una carpeta.']);
    const llave = `${ARCHIVADOR}:cajon4`;
    await ante(page, llave, 0.8);
    expect(await letrero(page)).toBe('Abrir el cajón');
    await vaciar(page);
    await usar(page, 1);
    expect((await parte(page, llave)).abierta).toBe(0);
    expect(await letrero(page)).toBe('Está cerrado con llave');
    expect(await page.evaluate(() => [window.__mue.dichos, window.__mue.sonidos.filter((x) => x.startsWith('cajon')), window.__mue.ruidos.map((r) => r.intensidad)])).toEqual([
      ['Con llave. El rótulo dice «5.º». Este edificio tiene cuatro.'], ['cajon_trabado'], [0.26],
    ]);
  });

  await test.step('midiendo no se tocan; al cargar, todos cerrados', async () => {
    const id = `${ARCHIVADOR}:cajon1`;
    await ante(page, id);
    await usar(page, 1);
    const midiendo = await page.evaluate(() => {
      const J = window.__juego as unknown as { ctx: { grabadora: object }; interaccion: { enfocado: { id: string } | null; actualizar(ctx: unknown, usa: boolean): void } };
      const mirar = () => {
        J.interaccion.actualizar(J.ctx, false);
        return J.interaccion.enfocado?.id ?? null;
      };
      const libre = mirar();
      Object.defineProperty(J.ctx.grabadora, 'midiendo', { configurable: true, get: () => ({}) });
      const grabando = mirar();
      delete (J.ctx.grabadora as { midiendo?: unknown }).midiendo;
      return { libre, grabando, despues: mirar() };
    });
    expect(midiendo).toEqual({ libre: id, grabando: null, despues: id });
    await page.evaluate(() => window.__juego!.ctx.nivel.restablecer(window.__juego!.ctx));
    expect((await parte(page, id)).abierta).toBe(0);
  });
  expect(errores).toEqual([]);
  await page.context().close();
});

test('el ropero, con el clic: dos hojas que ceden al pasar; el cajón no se me mete en el cuerpo', async ({ browser }, info) => {
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores);
  const izquierda = `${ROPERO}:puertaI`;

  await test.step('clic: abre, y lo de adentro se dice una vez', async () => {
    await ante(page, izquierda, 0.9);
    expect(await letrero(page)).toBe('Abrir el ropero');
    await page.mouse.click(640, 360);
    await correr(page, 1.6);
    expect((await parte(page, izquierda)).abierta).toBeGreaterThan(0.6);
    expect(await page.evaluate(() => [window.__mue.sonidos.filter((x) => x.startsWith('hoja')), window.__mue.dichos])).toEqual([['hoja_abre'], ['Los rayones vienen de atrás. La madera está levantada hacia acá.']]);
  });

  await test.step('la hoja abierta no cierra el paso: cede, y ni la hoja ni el cajón se me meten en el cuerpo', async () => {
    const v = await page.evaluate(async ([ropero, archivador]) => {
      const { ctx } = window.__juego!;
      const m = window.__mue;
      const parteDe = (id: string) => ctx.nivel.partes.find((q) => q.id === id)!;
      const caminar = (x0: number, z0: number, x1: number, z1: number, mirar: () => number) => {
        let peor = Infinity;
        for (let k = 0; k <= 60; k++) {
          ctx.jugador.posicion.x = x0 + ((x1 - x0) * k) / 60;
          ctx.jugador.posicion.z = z0 + ((z1 - z0) * k) / 60;
          m.correr(0.05);
          peor = Math.min(peor, mirar());
        }
        return peor;
      };
      // A lo largo del ropero, por delante, con las dos hojas abiertas.
      parteDe(`${ropero}:puertaD`).interactuar(ctx);
      ctx.jugador.teletransportar(25, 3.4, 0);
      m.correr(1.5);
      const abiertas = [`${ropero}:puertaI`, `${ropero}:puertaD`].map((id) => m.parte(id).abierta);
      const mueble = ctx.nivel.mueblePorId(ropero)!;
      const g = mueble.objeto.rotation.y;
      const enMundo = (x: number, z: number): [number, number] => [mueble.objeto.position.x + Math.cos(g) * x + Math.sin(g) * z, mueble.objeto.position.z - Math.sin(g) * x + Math.cos(g) * z];
      /** Distancia de mi centro a la hoja, un segmento desde su bisagra. */
      const aLaHoja = (id: string, lado: number) => () => {
        const p = parteDe(id);
        const nodo = p.objeto.parent!;
        nodo.updateWorldMatrix(true, false);
        const e = nodo.matrixWorld.elements;
        const [hx, hz] = [e[12], e[14]];
        const [ux, uz] = [e[0] * lado, e[2] * lado];
        const j = ctx.jugador.posicion;
        const t = Math.max(0, Math.min(0.47, (j.x - hx) * ux + (j.z - hz) * uz));
        return Math.hypot(j.x - hx - ux * t, j.z - hz - uz * t);
      };
      const [a, b] = [enMundo(-1.1, 0.62), enMundo(1.1, 0.62)];
      const izq = aLaHoja(`${ropero}:puertaI`, 1);
      const der = aLaHoja(`${ropero}:puertaD`, -1);
      const hoja = caminar(a[0], a[1], b[0], b[1], () => Math.min(izq(), der()));
      const despues = [`${ropero}:puertaI`, `${ropero}:puertaD`].map((id) => m.parte(id).abierta);
      // El cajón, conmigo pegado: abre hasta donde estoy; me aparto, y termina.
      const cajon = `${archivador}:cajon1`;
      m.ante(cajon, 0.45);
      parteDe(cajon).interactuar(ctx);
      m.correr(1.2);
      const contraMi = m.parte(cajon).abierta;
      const q = m.parte(cajon).punto;
      const j = ctx.jugador.posicion;
      const luz = Math.hypot(q[0] - j.x, q[2] - j.z);
      const gA = ctx.nivel.mueblePorId(archivador)!.objeto.rotation.y;
      ctx.jugador.posicion.x += Math.sin(gA) * 0.6;
      ctx.jugador.posicion.z += Math.cos(gA) * 0.6;
      m.correr(1);
      return { abiertas, hoja, despues, contraMi, luz, alApartarme: m.parte(cajon).abierta };
    }, [ROPERO, ARCHIVADOR] as const);
    const caso = JSON.stringify(v);
    expect(v.abiertas.every((a) => a > 0.95), caso).toBe(true);
    expect(v.hoja, `nunca más cerca que mi cuerpo: ${caso}`).toBeGreaterThan(0.24);
    expect(v.despues.every((a) => Math.abs(a - 1) > 0.1), `las dos cedieron: ${caso}`).toBe(true);
    expect(v.contraMi, caso).toBeLessThan(0.75);
    expect(v.luz, caso).toBeGreaterThan(0.26);
    expect(v.alApartarme, caso).toBe(1);
  });

  await test.step('abiertos no cambian por dónde se camina', async () => {
    const cajas = await page.evaluate(([ropero, archivador]) => {
      const { ctx } = window.__juego!;
      const deUno = (id: string) => ({ ...ctx.nivel.mueblePorId(id)!.caja! });
      const abiertas = [deUno(ropero), deUno(archivador)];
      ctx.nivel.restablecer(ctx);
      return { abiertas, cerradas: [deUno(ropero), deUno(archivador)] };
    }, [ROPERO, ARCHIVADOR] as const);
    expect(cajas.abiertas).toEqual(cajas.cerradas);
  });
  expect(errores).toEqual([]);
  await page.context().close();
});

test('en pantalla táctil: el botón de la mano abre y cierra', async ({ browser }, info) => {
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores, { hasTouch: true, isMobile: true, viewport: { width: 915, height: 412 } });
  const boton = page.locator('.tactil__boton--interactuar');
  const id = `${ARCHIVADOR}:cajon1`;
  await ante(page, id);
  await expect(boton).not.toHaveClass(/tactil__boton--oculto/);
  await expect(boton).not.toHaveClass(/tactil__boton--tenue/);
  await boton.tap();
  await correr(page, 1);
  expect((await parte(page, id)).abierta).toBe(1);
  await boton.tap();
  await correr(page, 1);
  expect((await parte(page, id)).abierta).toBe(0);
  // Apuntar no exige precisión: la hoja entera del ropero responde, también lejos del pomo.
  await ante(page, `${ROPERO}:puertaD`, 1.1, 0.12);
  expect(await letrero(page)).toBe('Abrir el ropero');
  await boton.tap();
  await correr(page, 1.6);
  expect((await parte(page, `${ROPERO}:puertaD`)).abierta).toBeGreaterThan(0.6);
  expect(errores).toEqual([]);
  await page.context().close();
});
