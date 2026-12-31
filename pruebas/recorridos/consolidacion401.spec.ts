// La consolidación del realismo del 401 (M18), en el juego real:
// 1) CX-12: si preparar un modelo falla (al subir una textura, al compilar, o al rechazarse la promesa), el destino de
//    dibujo queda como estaba, el mueble se queda con sus piezas provisionales y la partida sigue;
// 2) CX-13: por fotograma dibujado se hace como mucho una preparación, aunque se simulen varios pasos antes de dibujar;
// 3) CX-14: el modelo conserva la posición, el giro y la escala con que vino; y los acontecimientos al azar del reloj y
//    del televisor se pueden aislar;
// 4) no dibujar los cuartos que no se ven no cambia ni un píxel de lo que se ve (con las puertas cerradas, a medio
//    abrir y abiertas), y sí ahorra llamadas de dibujo;
// 5) el baño: se camina hasta cada aparato sin atravesarlo, la frase no queda tapada, la llave que gotea se cierra con E;
// 6) los pasos en la sala suenan a granito, pero ella los oye como cuando era parqué; y la claridad de los cuartos sin
//    lámpara se va al salir.
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

async function empezar(page: Page, errores: string[]): Promise<void> {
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
  await page.waitForFunction(
    () => {
      const n = window.__juego!.ctx.nivel;
      return n.preparador.pendientes === 0 && n.acabados.pendientes === 0 && n.muebles.filter((m) => m.modelo).length === window.__juego!.ctx.piso.mapa.muebles.filter((m) => m.modelo).length;
    },
    null,
    { timeout: 30_000 },
  );
}

test.describe.serial('La consolidación del 401', () => {
  let page: Page;
  const errores: string[] = [];

  test.beforeAll(async ({ browser }, info) => {
    const contexto = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: { width: 1280, height: 720 } });
    page = await contexto.newPage();
    await empezar(page, errores);
  });

  test.afterEach(() => {
    expect(errores, 'errores de consola').toEqual([]);
  });

  test.afterAll(async () => {
    await page.context().close();
  });

  test('CX-12: una preparación que falla deja el dibujo como estaba y el mueble con sus piezas', async () => {
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const P = window.__piloto!;
      const { ctx } = J;
      const { nivel, renderizador } = ctx;
      const webgl = renderizador.webgl;
      const mueble = nivel.muebles.find((m) => m.tipo === 'ratonera')!;
      const encaje = mueble.modelo!;
      const modelo = encaje.children[0];
      const enPiezas = () => mueble.modelo === null && mueble.objeto.children.length > 0 && mueble.objeto.children.every((c) => c.visible);
      const compileAsync = webgl.compileAsync;
      const initTexture = webgl.initTexture;

      // El Renderizador: un fallo síncrono no lanza, rechaza, y el destino vuelve a ser el que era.
      const destino = webgl.getRenderTarget();
      let lanzo = false;
      let rechazo = false;
      webgl.compileAsync = () => {
        throw new Error('fallo de prueba');
      };
      try {
        await renderizador.compilar(modelo, ctx.camara, ctx.escena).catch(() => (rechazo = true));
      } catch {
        lanzo = true;
      }
      const destinoIgual = webgl.getRenderTarget() === destino;

      // El preparador, con cada forma de fallar.
      const intentar = async (romper: () => void) => {
        mueble.quitarModelo();
        const antes = nivel.preparador.fallidos;
        romper();
        nivel.preparador.agregar(mueble, modelo, null);
        const limite = performance.now() + 5000;
        while (nivel.preparador.pendientes > 0 && performance.now() < limite) await P.esperarReal(20);
        webgl.compileAsync = compileAsync;
        webgl.initTexture = initTexture;
        await P.esperarJuego(0.2);
        return nivel.preparador.fallidos === antes + 1 && enPiezas() && J.estado === 'jugando';
      };
      const alCompilar = await intentar(() => {
        webgl.compileAsync = () => {
          throw new Error('fallo de prueba');
        };
      });
      const alEsperar = await intentar(() => {
        webgl.compileAsync = () => Promise.reject(new Error('fallo de prueba'));
      });
      const alSubir = await intentar(() => {
        webgl.initTexture = () => {
          throw new Error('fallo de prueba');
        };
      });
      const alAjustar = await (async () => {
        const antes = nivel.preparador.fallidos;
        nivel.preparador.agregar(mueble, modelo, () => {
          throw new Error('fallo de prueba');
        });
        const limite = performance.now() + 5000;
        while (nivel.preparador.pendientes > 0 && performance.now() < limite) await P.esperarReal(20);
        await P.esperarJuego(0.2);
        return nivel.preparador.fallidos === antes + 1 && enPiezas();
      })();
      // Y sin fallos, el mismo modelo se pone.
      nivel.preparador.agregar(mueble, modelo, null);
      const limite = performance.now() + 5000;
      while (!mueble.modelo && performance.now() < limite) await P.esperarReal(20);
      return { lanzo, rechazo, destinoIgual, alCompilar, alEsperar, alSubir, alAjustar, repuesto: mueble.modelo !== null && mueble.modelo.children[0] === modelo };
    });
    expect(r).toEqual({ lanzo: false, rechazo: true, destinoIgual: true, alCompilar: true, alEsperar: true, alSubir: true, alAjustar: true, repuesto: true });
  });

  test('CX-13: como mucho una preparación por fotograma dibujado, aunque se simulen varios pasos', async () => {
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const { nivel } = ctx;
      const webgl = ctx.renderizador.webgl;
      const porCuadro = new Map<number, number>();
      const anotar = () => porCuadro.set(webgl.info.render.frame, (porCuadro.get(webgl.info.render.frame) ?? 0) + 1);
      const { compileAsync, initTexture } = webgl;
      webgl.compileAsync = function (...a) {
        anotar();
        return compileAsync.apply(this, a);
      };
      webgl.initTexture = function (...a) {
        anotar();
        initTexture.apply(this, a);
      };
      const devueltos = nivel.muebles.filter((m) => m.modelo);
      for (const m of devueltos) {
        const modelo = m.modelo!.children[0];
        m.quitarModelo();
        const poner = m.ponerModelo.bind(m);
        m.ponerModelo = (x) => {
          anotar();
          return poner(x);
        };
        nivel.preparador.agregar(m, modelo, null);
      }
      // Cinco pasos de simulación entre dibujo y dibujo (lo que hace el bucle cuando el equipo se atrasa).
      const limite = performance.now() + 20_000;
      let vueltas = 0;
      while (nivel.preparador.pendientes > 0 && performance.now() < limite) {
        for (let i = 0; i < 5; i++) nivel.actualizar(0.0001, ctx, ctx.jugador.posicion.x, ctx.jugador.posicion.z);
        vueltas++;
        await new Promise((s) => requestAnimationFrame(s));
      }
      webgl.compileAsync = compileAsync;
      webgl.initTexture = initTexture;
      for (const m of devueltos) delete (m as { ponerModelo?: unknown }).ponerModelo;
      await P.esperarJuego(0.3);
      return {
        maximo: Math.max(...porCuadro.values()),
        repartido: porCuadro.size > 20 && vueltas > 20,
        todos: nivel.muebles.filter((m) => m.modelo).length,
      };
    });
    expect(r).toEqual({ maximo: 1, repartido: true, todos: 13 });
  });

  test('CX-14: el modelo conserva sus transformaciones y los acontecimientos al azar se pueden aislar', async () => {
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const mueble = ctx.nivel.muebles.find((m) => m.tipo === 'grabadora')!;
      const modelo = mueble.modelo!.children[0];
      const cajaDe = () => {
        mueble.objeto.updateMatrixWorld(true);
        const b = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
        const v = mueble.objeto.position.clone();
        mueble.modelo!.traverse((o) => {
          const g = (o as unknown as { geometry?: { getAttribute(n: string): { count: number } } }).geometry;
          if (!g) return;
          const p = g.getAttribute('position');
          for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p as never, i).applyMatrix4(o.matrixWorld);
            [v.x, v.y, v.z].forEach((c, k) => {
              b.min[k] = Math.min(b.min[k], c);
              b.max[k] = Math.max(b.max[k], c);
            });
          }
        });
        return b;
      };
      const original = cajaDe();
      // El mismo modelo, con una raíz corrida, girada y agrandada (como podría exportarlo otro programa).
      const giro = modelo.rotation.y;
      modelo.position.set(1.5, -2, 0.7);
      modelo.scale.setScalar(2.5);
      modelo.updateMatrix();
      const antes = modelo.matrix.toArray();
      mueble.ponerModelo(modelo);
      modelo.updateMatrix();
      const intacto = modelo.matrix.toArray().every((n, i) => n === antes[i]);
      const encajado = cajaDe();
      const mismaCaja = [0, 1, 2].every((k) => Math.abs(encajado.min[k] - original.min[k]) < 1e-3 && Math.abs(encajado.max[k] - original.max[k]) < 1e-3);
      modelo.position.set(0, 0, 0);
      modelo.scale.setScalar(1);
      modelo.rotation.y = giro;
      mueble.ponerModelo(modelo);

      // El reloj y el televisor, con sus acontecimientos aislados: nada pasa solo aunque sus cuentas hayan vencido.
      const reloj = ctx.nivel.relojes[0];
      const tele = ctx.nivel.televisores[0];
      const internoReloj = reloj as unknown as { hastaParar: number };
      const internoTele = tele as unknown as { temporizadorFantasma: number; objetivoRecepcion: number; temporizadorRecepcion: number; sobresalto: number };
      reloj.eventosSueltos = false;
      tele.eventosSueltos = false;
      reloj.reanudar();
      internoReloj.hastaParar = 0;
      internoTele.temporizadorFantasma = 0;
      internoTele.temporizadorRecepcion = 0;
      internoTele.sobresalto = 0;
      const recepcion = internoTele.objetivoRecepcion;
      await P.esperarJuego(0.6);
      const aislados = reloj.andando && internoTele.objetivoRecepcion === recepcion && internoTele.sobresalto < 0.01;
      reloj.eventosSueltos = true;
      tele.eventosSueltos = true;
      await P.esperarJuego(0.3);
      const vuelven = !reloj.andando;
      reloj.reanudar();
      return { intacto, mismaCaja, aislados, vuelven };
    });
    expect(r).toEqual({ intacto: true, mismaCaja: true, aislados: true, vuelven: true });
  });

  test('lo que no se dibuja es solo lo que no se ve: mismos píxeles con las puertas cerradas, a medias y abiertas', async () => {
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const { ctx } = J;
      const { nivel, jugador, camara } = ctx;
      const webgl = ctx.renderizador.webgl;
      const AN = 480;
      const AL = 270;
      // Un destino del mismo tipo que usa el juego, sin importar three aparte.
      const post = (ctx.renderizador as unknown as { post: { destinoEscena: { clone(): never } } | null }).post;
      if (!post) return { error: 'la prueba espera el posproceso (calidad Media)' };
      const Destino = post.destinoEscena.constructor as new (a: number, b: number) => { dispose(): void };
      const destino = new Destino(AN, AL);
      const gl = webgl.getContext() as WebGL2RenderingContext;
      const leer = () => {
        webgl.setRenderTarget(destino as never);
        webgl.render(ctx.escena, camara);
        const px = new Uint8Array(AN * AL * 4);
        gl.readPixels(0, 0, AN, AL, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const llamadas = webgl.info.render.calls;
        webgl.setRenderTarget(null);
        return { px, llamadas };
      };
      const casos: Array<{ en: [number, number]; mira: [number, number]; abiertas: Record<string, number> }> = [
        // Todo cerrado: solo la sala.
        { en: [9.6, 7.6], mira: [9.4, 5], abiertas: {} },
        { en: [7.0, 7.2], mira: [9.4, 9], abiertas: {} },
        // Una rendija y la puerta de par en par hacia el pasillo; el 402 y el 403 siguen cerrados.
        { en: [7.5, 7.6], mira: [7.5, 11], abiertas: { p401: 0.05 } },
        { en: [7.5, 7.0], mira: [7.6, 12], abiertas: { p401: 1, pDormitorio401: 1 } },
        // El pasillo con el 403 entreabierto; el 402 abierto de frente; desde la escalera.
        { en: [18.5, 10.5], mira: [21, 9.4], abiertas: { p403: 0.45 } },
        { en: [14.5, 10.4], mira: [14.4, 14], abiertas: { p402: 1 } },
        { en: [2.4, 9.4], mira: [5, 10.6], abiertas: { p401: 1 } },
        // En el vano de una puerta (se ve a los dos lados).
        { en: [11.5, 4.5], mira: [11.5, 8], abiertas: { pBano401: 1 } },
      ];
      let oscuras = 0;
      const distintos: number[] = [];
      const ahorro: number[] = [];
      ctx.linterna.encendida = true;
      for (const c of casos) {
        for (const p of nivel.puertas) p.fijarInstantaneo(p.id in c.abiertas, c.abiertas[p.id] ?? 1);
        jugador.teletransportar(c.en[0], c.en[1], 0);
        const p = jugador.posicion;
        jugador.yaw = Math.atan2(-(c.mira[0] * 1.3 - p.x), -(c.mira[1] * 1.3 - p.z));
        jugador.pitch = 0;
        await new Promise((s) => setTimeout(s, 350));
        // Sin soltar el hilo: la escena no cambia entre un dibujo y el otro.
        nivel.actualizar(0, ctx, p.x, p.z);
        ctx.escena.updateMatrixWorld(true);
        const con = leer();
        nivel.cuartos.mostrarTodo();
        const sin = leer();
        let n = 0;
        for (let i = 0; i < con.px.length; i++) if (Math.abs(con.px[i] - sin.px[i]) > 1) n++;
        distintos.push(n);
        if (con.px.filter((v, i) => i % 4 !== 3 && v > 8).length < 500) oscuras++;
        ahorro.push(sin.llamadas - con.llamadas);
      }
      destino.dispose();
      for (const p of nivel.puertas) p.restablecer();
      ctx.linterna.encendida = false;
      return { distintos, ahorro, oscuras, visibles: nivel.muebles.every((m) => m.objeto.visible) };
    });
    console.log('píxeles distintos y llamadas ahorradas', JSON.stringify(r));
    expect(r.error).toBeUndefined();
    expect(r.distintos).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
    expect(r.oscuras).toBe(0);
    // En la sala cerrada se ahorra mucho; y con alguna puerta abierta, lo que sigue cerrado tampoco se dibuja.
    expect(r.ahorro![0]).toBeGreaterThan(20);
    expect(r.ahorro![1]).toBeGreaterThan(40);
    expect(r.ahorro!.filter((n) => n > 0).length).toBeGreaterThanOrEqual(6);
    expect(r.visibles).toBe(true);
  });

  test('el baño: se llega a cada aparato sin atravesarlo, la frase queda libre y la llave que gotea se cierra', async () => {
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const P = window.__piloto!;
      const { ctx } = J;
      const C = 1.3;
      const R = 0.28;
      const mueble = (t: string) => ctx.nivel.muebles.find((m) => m.tipo === t)!;
      const subtitulos: string[] = [];
      ctx.bus.on('subtitulo', (s) => subtitulos.push(s.texto));
      const gotas: number[] = [];
      // Solo las de esta llave: el ambiente también suelta, al azar, goteos lejanos en otras partes del edificio.
      const deLaLlave = ctx.nivel.llaves[0].objeto.position;
      ctx.audio.observar((id, o) => {
        if (id === 'goteo' && o.posicion && Math.hypot(o.posicion.x - deLaLlave.x, o.posicion.z - deLaLlave.z) < 0.01) gotas.push(ctx.programador.ahora);
      });
      ctx.nivel.puertas.find((p) => p.id === 'pBano401')!.fijarInstantaneo(true);
      ctx.jugador.teletransportar(11.5, 5.4, 0);
      await P.esperarJuego(0.3);
      await P.caminar([[11.5, 4.4], [11.5, 3.2]], 0.18);
      const adentro = ctx.memoria.habitacionActual;
      const empujar = async (x: number, y: number) => {
        P.mirarA(x * C, 0.6, y * C);
        P.sostener('KeyW');
        await P.esperarJuego(1.3);
        P.soltar('KeyW');
        const p = ctx.jugador.posicion;
        return { x: p.x, z: p.z };
      };
      const fuera = (t: string, p: { x: number; z: number }) => {
        const c = mueble(t).caja!;
        return Math.hypot(p.x - Math.max(c.minX, Math.min(p.x, c.maxX)), p.z - Math.max(c.minZ, Math.min(p.z, c.maxZ))) >= R - 0.02;
      };
      const tina = fuera('tina', await empujar(11.5, 1.2));
      await P.caminar([[11.5, 3.0]], 0.18);
      const inodoro = fuera('inodoro', await empujar(12.8, 2.75));
      await P.caminar([[11.5, 3.0]], 0.18);
      const lavamanos = fuera('lavamanos', await empujar(10.1, 2.6));
      await P.caminar([[11.3, 2.5]], 0.18);

      // Nada de lo que cuelga cruza el rectángulo de la frase (x 11.5, a 1.5 m, 0.95 x 0.42 m), hasta 30 cm del muro.
      const frase = { x0: 11.5 * C - 0.475, x1: 11.5 * C + 0.475, y0: 1.29, y1: 1.71, z1: C + 0.3 };
      let tapan = 0;
      const v = ctx.jugador.posicion.clone();
      const mallas = ctx.nivel.acabados.objeto.children.filter((o) => ['tuberias', 'decoracion'].includes(o.name));
      for (const o of [...mallas, mueble('tina').objeto, mueble('espejo').objeto])
        o.traverse((h) => {
          const g = (h as unknown as { geometry?: { getAttribute(n: string): { count: number } } }).geometry;
          if (!g) return;
          h.updateWorldMatrix(true, false);
          const p = g.getAttribute('position');
          for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p as never, i).applyMatrix4(h.matrixWorld);
            if (v.x > frase.x0 && v.x < frase.x1 && v.y > frase.y0 && v.y < frase.y1 && v.z < frase.z1) tapan++;
          }
        });

      // La gotera de la llave: gotea; la enfoco, la cierro con E y calla.
      const limite = ctx.programador.ahora + 12;
      while (gotas.length === 0 && ctx.programador.ahora < limite) await P.esperarReal(50);
      const gotea = gotas.length > 0;
      const llave = ctx.nivel.llaves[0];
      const q = llave.puntoInteraccion(v.clone());
      await P.caminar([[11.05, 2.15]], 0.15);
      P.mirarA(q.x, q.y, q.z);
      await P.esperarJuego(0.4);
      const enfocado = J.interaccion.enfocado?.id ?? null;
      await P.pulsar('KeyE');
      await P.esperarJuego(0.3);
      const cerrada = !llave.activo && subtitulos.includes('Gira en seco. La gota se calla.');
      const antes = gotas.length;
      await P.esperarJuego(6);
      const callada = gotas.length === antes;
      await P.caminar([[11.5, 3.2], [11.5, 4.4], [11.5, 5.4]], 0.18);
      return { adentro, tina, inodoro, lavamanos, tapan, gotea, enfocado, cerrada, callada, afuera: ctx.memoria.habitacionActual, estado: J.estado };
    });
    expect(r).toEqual({
      adentro: 'bano401',
      tina: true,
      inodoro: true,
      lavamanos: true,
      tapan: 0,
      gotea: true,
      enfocado: 'llave1',
      cerrada: true,
      callada: true,
      afuera: 'sala401',
      estado: 'jugando',
    });
  });

  test('los pasos: suenan a granito y ella los oye como parqué; la claridad vuelve a lo normal al salir', async () => {
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const P = window.__piloto!;
      const { ctx } = J;
      const luz = ctx.escena.children.find((o) => (o as { isHemisphereLight?: boolean }).isHemisphereLight) as unknown as { intensity: number };
      const pasos: Array<{ intensidad: number; superficie: string; pegado: boolean }> = [];
      let pegado = false;
      ctx.bus.on('ruido', (e) => {
        if (e.causa === 'paso') pegado = e.pared === true;
      });
      ctx.bus.on('paso-jugador', (e) => pasos.push({ intensidad: e.intensidad, superficie: e.superficie, pegado }));
      ctx.nivel.puertas.find((p) => p.id === 'p401')!.fijarInstantaneo(true);
      ctx.jugador.teletransportar(9.0, 7.0, 0);
      await P.esperarJuego(3);
      const adentro = luz.intensity;
      await P.caminar([[10.4, 7.2], [8.8, 7.2], [10.4, 7.2]], 0.2);
      const enSala = pasos.filter((p) => !p.pegado).map((p) => p.intensidad);
      const superficies = [...new Set(pasos.map((p) => p.superficie))];
      pasos.length = 0;
      ctx.jugador.teletransportar(8.0, 10.5, 0);
      await P.esperarJuego(6);
      const afuera = luz.intensity;
      const ruta = '/src/config/ConfiguracionJuego.ts';
      const { CONFIG } = (await import(/* @vite-ignore */ ruta)) as typeof import('../../src/config/ConfiguracionJuego');
      const base = CONFIG.ruido.pasoCaminando;
      return {
        superficies,
        hay: enSala.length > 2,
        comoParque: enSala.every((i) => Math.abs(i - base * 1.1) < 1e-9),
        masClaro: adentro > afuera * 1.4,
        normal: Math.abs(afuera - 0.22) < 1e-6,
        estado: J.estado,
      };
    });
    expect(r).toEqual({ superficies: ['granito'], hay: true, comoParque: true, masClaro: true, normal: true, estado: 'jugando' });
  });
});
