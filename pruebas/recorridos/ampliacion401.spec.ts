// La ampliación del realismo (M19), en el juego real:
// 1) las sábanas nuevas ocupan en el piso EXACTAMENTE lo mismo que las de antes (la colisión sale de ahí), comparten un
//    material y no pasan de su presupuesto de vértices;
// 2) la claridad cambia pareja al cruzar una puerta: sin saltos y sin el bajón que daba en el vano;
// 3) el interruptor y la foto: se usan con E, no hacen ruido para ella, no tocan las lámparas ni el progreso, y la foto
//    vuelve sola únicamente cuando no se la mira;
// 4) dejar de dibujar un cuarto no detiene nada: el televisor y el reloj siguen, las colisiones siguen, lo que se mueve
//    de cuarto vuelve a verse, y a ella no se la oculta nunca.
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

test.describe.serial('La ampliación del 401', () => {
  let page: Page;
  const errores: string[] = [];

  test.beforeAll(async ({ browser }, info) => {
    const contexto = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: { width: 1280, height: 720 } });
    page = await contexto.newPage();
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
    await page.waitForFunction(() => window.__juego!.ctx.nivel.preparador.pendientes === 0 && window.__juego!.ctx.nivel.acabados.pendientes === 0, null, { timeout: 30_000 });
  });

  test.afterEach(() => {
    expect(errores, 'errores de consola').toEqual([]);
  });

  test.afterAll(async () => {
    await page.context().close();
  });

  test('las sábanas: la misma huella de antes, un solo material y pocos vértices', async () => {
    const r = await page.evaluate(() => {
      const { nivel } = window.__juego!.ctx;
      const materiales = new Set<unknown>();
      const huellas: Record<string, number[]> = {};
      let mayor = 0;
      let suma = 0;
      for (const m of nivel.muebles) {
        const malla = m.objeto.children[0] as unknown as { material?: { name: string; vertexColors: boolean }; geometry?: { attributes: { position: { count: number } }; computeBoundingBox(): void; boundingBox: { min: { x: number; y: number; z: number }; max: { x: number; y: number; z: number } } } };
        if (!malla.material || malla.material.name !== 'tela' || !malla.material.vertexColors || !malla.geometry) continue;
        materiales.add(malla.material);
        malla.geometry.computeBoundingBox();
        const { min, max } = malla.geometry.boundingBox;
        huellas[m.tipo] = [min.x, max.x, min.z, max.z];
        const n = malla.geometry.attributes.position.count;
        mayor = Math.max(mayor, n);
        suma += n;
        if (min.y < -0.001 || max.y > 2.05) throw new Error(`${m.tipo}: la tela atraviesa el piso o crece (${min.y}, ${max.y})`);
      }
      return { huellas, mayor, suma, materiales: materiales.size };
    });
    console.log('sábanas', JSON.stringify({ mayor: r.mayor, suma: r.suma }));
    // Medidas en el juego ANTES de cambiar las sábanas (M19).
    const ANTES: Record<string, number[]> = {
      sofa: [-1.18111, 1.17891, -0.60904, 0.62342],
      sillon: [-0.61505, 0.66671, -0.61995, 0.62664],
      mesa: [-0.77988, 0.82048, -0.59067, 0.59933],
      silla: [-0.41685, 0.41577, -0.42268, 0.40744],
      cama: [-0.6944, 0.74623, -1.19765, 1.22006],
      armario: [-0.66756, 0.7207, -0.47336, 0.46047],
      televisor: [-0.5641, 0.6102, -0.44811, 0.43108],
      figura: [-0.49987, 0.54823, -0.38101, 0.36422],
    };
    expect(Object.keys(r.huellas).sort()).toEqual(Object.keys(ANTES).sort());
    for (const [tipo, h] of Object.entries(ANTES)) h.forEach((v, i) => expect(Math.abs(r.huellas[tipo][i] - v), `${tipo} ${i}`).toBeLessThan(0.0005));
    expect(r.materiales).toBe(1);
    expect(r.mayor).toBeLessThan(2600);
  });

  test('la claridad: al cruzar una puerta cambia pareja, sin salto ni bajón en el vano', async () => {
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const { nivel } = ctx;
      const C = 1.3;
      const medir = (desde: [number, number], hasta: [number, number]) => {
        // El mismo paso del juego (1/60 s) y a paso de jugador, sin depender de lo rápido que dibuje este equipo.
        const largo = Math.hypot(hasta[0] - desde[0], hasta[1] - desde[1]) * C;
        const pasos = Math.ceil(largo / (2.1 / 60));
        const f: number[] = [];
        for (let i = 0; i < 240; i++) nivel.actualizar(1 / 60, ctx, desde[0] * C, desde[1] * C);
        f.push(nivel.claridad.actual);
        for (let i = 1; i <= pasos + 360; i++) {
          const k = Math.min(1, i / pasos);
          nivel.actualizar(1 / 60, ctx, (desde[0] + (hasta[0] - desde[0]) * k) * C, (desde[1] + (hasta[1] - desde[1]) * k) * C);
          f.push(nivel.claridad.actual);
        }
        let salto = 0;
        let retroceso = 0;
        const sube = f[f.length - 1] > f[0];
        for (let i = 1; i < f.length; i++) {
          salto = Math.max(salto, Math.abs(Math.log2(f[i] / f[i - 1])));
          retroceso = Math.max(retroceso, sube ? f[i - 1] - f[i] : f[i] - f[i - 1]);
        }
        return { de: f[0], a: f[f.length - 1], salto, retroceso };
      };
      // El vano de pDormitorio401.
      const [px, py] = [6.5, 4.5];
      const entra = medir([px, py + 1.6], [px, py - 1.4]);
      const sale = medir([px, py - 1.4], [px, py + 1.6]);
      return { entra, sale };
    });
    console.log('claridad', JSON.stringify(r));
    expect(r.entra.a).toBeGreaterThan(14);
    expect(r.sale.a).toBeLessThan(2.1);
    for (const v of [r.entra, r.sale]) {
      // Un doblez de luz se nota desde ~0.3 pasos de un golpe: por fotograma, ni la sexta parte.
      expect(v.salto).toBeLessThan(0.07);
      // Una milésima: menos que eso es la cuenta asentándose; el bajón del vano era de décimas.
      expect(v.retroceso).toBeLessThan(1e-3);
    }
  });

  test('el interruptor y la foto: con E, sin ruido, sin tocar lámparas ni progreso', async () => {
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const P = window.__piloto!;
      const { ctx } = J;
      const { nivel, jugador } = ctx;
      const C = 1.3;
      const subtitulos: string[] = [];
      let ruidos = 0;
      ctx.bus.on('subtitulo', (s) => subtitulos.push(s.texto));
      ctx.bus.on('ruido', (n) => {
        if (n.origen !== 'jugador') ruidos++;
      });
      const guardada = () => Object.keys(localStorage).filter((k) => k.endsWith('partida')).map((k) => localStorage.getItem(k)).join();
      const lamparas = () => JSON.stringify(nivel.lamparas.map((l) => (l as unknown as { estado: string }).estado));
      const objetivo = async (id: string, en: [number, number]) => {
        const c = nivel.curiosos.find((x) => x.id === id)!;
        jugador.teletransportar(en[0], en[1], 0);
        await P.esperarJuego(0.2);
        const p = c.objeto.position;
        P.mirarA(p.x, p.y, p.z);
        await P.esperarJuego(0.2);
        return c;
      };
      const antes = { partida: guardada(), lamparas: lamparas() };
      const ids = nivel.curiosos.map((c) => c.id);
      await objetivo('interruptor1', [8.0, 8.35]);
      const enfoque1 = J.interaccion.enfocado?.id;
      await P.pulsar('KeyE');
      await P.esperarJuego(0.2);
      // De lejos no se enfoca (no le quita la mirada a nada).
      jugador.teletransportar(8.0, 6.6, 0);
      await P.esperarJuego(0.2);
      const inter = nivel.curiosos.find((x) => x.id === 'interruptor1')!.objeto.position;
      P.mirarA(inter.x, inter.y, inter.z);
      await P.esperarJuego(0.2);
      const deLejos = J.interaccion.enfocado?.id ?? null;

      const foto = await objetivo('foto1', [12.2, 7.95]);
      const enfoque2 = J.interaccion.enfocado?.id;
      const interno = foto as unknown as { volteada: boolean; falta: number; giro: number; volvioSola: boolean };
      await P.pulsar('KeyE');
      await P.esperarJuego(1.5);
      const volteada = interno.volteada && interno.giro === 1;
      // Se le acaba el tiempo mientras la miro de lejos: no se mueve.
      jugador.teletransportar(9.8, 7.9, 0);
      await P.esperarJuego(0.1);
      P.mirarA(foto.objeto.position.x, foto.objeto.position.y, foto.objeto.position.z);
      interno.falta = 0;
      await P.esperarJuego(0.6);
      const mirada = interno.volteada;
      // De espaldas: vuelve.
      P.mirarA(5 * C, 1.5, 7.9 * C);
      await P.esperarJuego(0.6);
      const deEspaldas = interno.volteada;
      await objetivo('foto1', [12.2, 7.95]);
      await P.pulsar('KeyE');
      await P.esperarJuego(0.3);
      const memoria = subtitulos.includes('Yo ya la había volteado.');
      for (const c of nivel.curiosos) c.restablecer();
      return { ids, enfoque1, deLejos, enfoque2, volteada, mirada, deEspaldas, memoria, dijo: subtitulos.includes('El bombillo no le hace caso.'), ruidos, igual: antes.partida === guardada() && antes.lamparas === lamparas() };
    });
    expect(r).toEqual({
      // (El 7 es el del 403, desde M24.)
      ids: ['interruptor1', 'interruptor2', 'interruptor3', 'interruptor4', 'interruptor5', 'interruptor6', 'interruptor7', 'foto1'],
      enfoque1: 'interruptor1',
      deLejos: null,
      enfoque2: 'foto1',
      volteada: true,
      mirada: true,
      deEspaldas: false,
      memoria: true,
      dijo: true,
      ruidos: 0,
      igual: true,
    });
  });

  test('no dibujar un cuarto no detiene la simulación, las colisiones ni lo que cambia de sitio', async () => {
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const { nivel, jugador } = ctx;
      const C = 1.3;
      const seDibuja = (o: { layers: { mask: number } }) => (o.layers.mask & 1) === 1;
      for (const p of nivel.puertas) p.restablecer();
      // En el pasillo, con el 401 cerrado.
      jugador.teletransportar(20.5, 10.5, 0);
      await P.esperarJuego(0.3);
      const tele = nivel.televisores[0];
      const reloj = nivel.relojes[0];
      reloj.eventosSueltos = false;
      reloj.reanudar();
      const mueble = nivel.muebles.find((m) => m.id === 'mesa401')!;
      const silla = nivel.mueblePorId('silla401')!;
      const oculto = !seDibuja(mueble.objeto) && !seDibuja(silla.objeto) && !seDibuja(reloj.objeto);
      const fase = (reloj as unknown as { fase: number }).fase;
      const encendido = tele.activo;
      await P.esperarJuego(0.6);
      const relojSigue = (reloj as unknown as { fase: number }).fase !== fase;
      const choca = nivel.cajasCercanas(7.4 * C, 6.1 * C).includes(mueble.caja!);
      // La puerta cerrada (dibujada por este lado) se puede enfocar y abrir.
      jugador.teletransportar(7.5, 10.4, 0);
      await P.esperarJuego(0.2);
      P.mirarA(7.5 * C, 1.1, 9.5 * C);
      await P.esperarJuego(0.2);
      const enfocada = window.__juego!.interaccion.enfocado?.id;
      // Una rendija basta para que lo de adentro se dibuje.
      const p401 = nivel.puertas.find((p) => p.id === 'p401')!;
      p401.fijarInstantaneo(true, 0.05);
      await P.esperarJuego(0.2);
      const rendija = seDibuja(mueble.objeto);
      p401.restablecer();
      await P.esperarJuego(0.2);
      const cerrada = !seDibuja(mueble.objeto);
      // La silla del 401 aparece en el pasillo (un cuarto que sí veo), y luego vuelve.
      const casa = { x: silla.objeto.position.x, z: silla.objeto.position.z };
      silla.objeto.position.set(9.5 * C, 0, 10.5 * C);
      silla.recalcularCaja();
      await P.esperarJuego(0.2);
      const enPasillo = seDibuja(silla.objeto);
      const chocaSilla = nivel.cajasCercanas(9.5 * C, 10.5 * C).includes(silla.caja!);
      silla.objeto.position.set(casa.x, 0, casa.z);
      silla.recalcularCaja();
      await P.esperarJuego(0.2);
      const enCasa = !seDibuja(silla.objeto);
      // Cuatro centímetros también cuentan (CX-17): vuelvo a mirar qué celdas toca, sin redondear.
      const pieza = (nivel.cuartos as unknown as { piezas: { raiz: unknown; puesto: { elements: number[] } }[] }).piezas.find((p) => p.raiz === silla.objeto)!;
      silla.objeto.position.x += 0.04;
      await P.esperarJuego(0.15);
      const seEntera = pieza.puesto.elements[12] === silla.objeto.position.x;
      silla.objeto.position.x = casa.x;
      silla.recalcularCaja();
      // A ella no la oculta: ni a su cuerpo ni a sus partes, esté donde esté.
      let ellaEntera = true;
      ctx.escena.traverse((o) => {
        if (o.name === 'silla' || !o.parent) return;
        let r: typeof o | null = o;
        while (r && r !== nivel.grupo) r = r.parent;
        if (!r && !seDibuja(o)) ellaEntera = false;
      });
      return { oculto, relojSigue, encendido, choca, enfocada, rendija, cerrada, enPasillo, chocaSilla, enCasa, seEntera, ellaEntera };
    });
    expect(r).toEqual({ oculto: true, relojSigue: true, encendido: true, choca: true, enfocada: 'p401', rendija: true, cerrada: true, enPasillo: true, chocaSilla: true, enCasa: true, seEntera: true, ellaEntera: true });
  });
});
