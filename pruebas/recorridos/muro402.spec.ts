// Lo nuevo del 402 (M20), en el juego real y jugando con el teclado:
// 1) lo que el televisor tapaba: se oye pegando la grabadora, se contesta en el otro muro, se puede resolver solo con lo
//    escrito, equivocarse no cuesta nada, no hace ruido para ella, no salta nada y nunca deja al jugador bloqueado;
// 2) la figura cubierta: cambia de sitio solo cuando no la miro, en sitios que no estorban, y no es la criatura.
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

test.describe.serial('Lo nuevo del 402', () => {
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
    // Entro al 402 por su puerta, con su llave (como llega el jugador a esa parte).
    await page.evaluate(async () => {
      const P = window.__piloto!;
      const { ctx } = window.__juego!;
      const C = 1.3;
      ctx.progreso.agregarObjeto?.('llave_402');
      ctx.jugador.teletransportar(14.5, 10.5, 180);
      const puerta = ctx.nivel.puertas.find((p) => p.id === 'p402')!;
      const hoja = puerta.pivote.getWorldPosition(puerta.pivote.position.clone());
      P.mirarA(14.5 * C, 1.1, hoja.z);
      await P.esperarJuego(0.4);
      await P.pulsar('KeyE');
      const limite = performance.now() + 6000;
      while (!puerta.abierta && performance.now() < limite) await P.esperarReal(40);
      await P.esperarJuego(0.8);
    });
  });

  test.afterEach(() => {
    expect(errores, 'errores de consola').toEqual([]);
  });

  test.afterAll(async () => {
    await page.context().close();
  });

  test('debajo del televisor hay golpes: se oyen, se contestan leyendo solo los subtítulos, y nada más cambia', async () => {
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const P = window.__piloto!;
      const { ctx } = J;
      const C = 1.3;
      const { nivel, progreso } = ctx;
      const escucha = nivel.escucha!;
      const ruidos: string[] = [];
      ctx.bus.on('ruido', (n) => ruidos.push(`${n.origen}:${n.causa}`));
      const dichos: string[] = [];
      ctx.bus.on('subtitulo', (s) => dichos.push(s.texto));
      const escritos: string[] = [];
      ctx.bus.on('sonido-relevante', (s) => escritos.push(s.descripcion));
      const golpes: { x: number; z: number }[] = [];
      ctx.audio.observar((id, o) => {
        if (id === 'golpe' && o.decorativo && o.posicion) golpes.push({ x: o.posicion.x, z: o.posicion.z });
      });
      const enfocado = () => J.interaccion.enfocado?.id ?? null;
      const banderas = () => [...((progreso.exportar() as { banderas: string[] }).banderas ?? [])].sort();

      // Al muro del cuarto pequeño, antes de haber oído: no hay nada que contestar (golpearlo se puede, como cualquier muro: M27).
      await P.caminar([[14.5, 12.6], [16.2, 13.4], [18.5, 15.2]], 0.2);
      const puerta = nivel.puertas.find((p) => p.id === 'pCuarto402')!;
      P.mirarA(18.5 * C, 1.1, 16.5 * C);
      await P.esperarJuego(0.4);
      await P.pulsar('KeyE');
      let limite = performance.now() + 6000;
      while (!puerta.abierta && performance.now() < limite) await P.esperarReal(40);
      await P.esperarJuego(0.8);
      await P.caminar([[18.5, 17.5], [15.6, 17.6]], 0.2);
      P.mirarA(15.42 * C, 0.95, 17 * C);
      await P.esperarJuego(0.4);
      const antesDeOir = enfocado();

      // Al muro de la sala donde más se oye el televisor.
      await P.caminar([[18.5, 17.5], [18.5, 15.2], [16.2, 13.4], [11.4, 13.4], [8.7, 13.0]], 0.2);
      P.mirarA(8.62 * C, 1.05, 12 * C);
      await P.esperarJuego(0.4);
      const enMuro = enfocado();
      const textoMuro = J.interaccion.enfocado?.texto(ctx) ?? null;
      const conTele = nivel.rumor!.suena;
      const antes = banderas();
      const respuesta = escucha.respuesta.join();
      golpes.length = 0;
      escritos.length = 0;
      // Me alejo a la mitad: se corta y se puede volver a empezar.
      await P.pulsar('KeyE');
      await P.esperarJuego(1);
      await P.caminar([[11.4, 13.4]], 0.2);
      await P.esperarJuego(0.3);
      const cortado = !escucha.suena;
      await P.caminar([[8.7, 13.0]], 0.2);
      P.mirarA(8.62 * C, 1.05, 12 * C);
      await P.esperarJuego(0.4);
      escritos.length = 0;
      golpes.length = 0;
      const ruidosAntes = ruidos.filter((x) => !x.endsWith(':paso')).length;
      await P.pulsar('KeyE');
      await P.esperarJuego(1);
      const teleAparte = !nivel.rumor!.suena;
      limite = performance.now() + 40_000;
      while (escucha.suena && performance.now() < limite) await P.esperarReal(50);
      await P.esperarJuego(0.5);
      const teleVuelve = nivel.rumor!.suena;
      const cifras: Record<string, number> = { 'un golpe': 1, 'dos golpes': 2, 'tres golpes': 3 };
      const leido = escritos.map((e) => cifras[e]).filter((n) => n !== undefined);
      const sonaron = golpes.length;

      // Contesto SOLO con lo que leí (como quien no oye), en el otro muro. Primero mal, dos veces: no cuesta nada.
      await P.caminar([[11.4, 13.4], [16.2, 13.4], [18.5, 15.2], [18.5, 17.5], [15.6, 17.6]], 0.2);
      P.mirarA(15.42 * C, 0.95, 17 * C);
      await P.esperarJuego(0.4);
      const paraContestar = enfocado();
      const contestar = async (grupos: number[]) => {
        for (const g of grupos) {
          for (let i = 0; i < g; i++) {
            await P.pulsar('KeyE');
            await P.esperarJuego(0.25);
          }
          await P.esperarJuego(1.4);
        }
      };
      const alReves = leido.map((n) => (n === 3 ? 2 : n + 1));
      await contestar(alReves);
      await P.esperarJuego(2.5);
      const trasError = { resuelto: escucha.resuelto(ctx), dijo: dichos.includes('Nada. El televisor sigue.'), estado: J.estado };
      escritos.length = 0;
      await contestar(alReves);
      limite = performance.now() + 40_000;
      while (escucha.suena && performance.now() < limite) await P.esperarReal(50);
      // Después de lo que yo golpeé, el muro repite el patrón ahí mismo.
      const repite = escritos.map((e) => cifras[e]).filter((n) => n !== undefined).slice(-leido.length).join() === leido.join();
      P.mirarA(15.42 * C, 0.95, 17 * C);
      await P.esperarJuego(0.4);
      await contestar(leido);
      limite = performance.now() + 40_000;
      while (escucha.suena && performance.now() < limite) await P.esperarReal(50);
      await P.esperarJuego(1.2);
      const resuelto = escucha.resuelto(ctx);
      const callado = !nivel.rumor!.suena;
      const papel = nivel.interactuables.find((i) => i.id === 'golpes_402_papel')!;
      const p = papel.objeto.position;
      P.mirarA(p.x, 0.02, p.z + 0.16);
      await P.esperarJuego(0.4);
      const enPapel = enfocado();
      const tarjetas: string[] = [];
      ctx.bus.on('tarjeta', (t) => tarjetas.push(t.titulo));
      await P.pulsar('KeyE');
      await P.esperarJuego(0.4);
      const nuevas = banderas().filter((b) => !antes.includes(b));
      // Guardado y cargado: lo resuelto sigue resuelto y el papel sigue ahí.
      escucha.restablecer(ctx);
      const trasCargar = papel.activo && papel.objeto.visible && escucha.resuelto(ctx);
      return {
        antesDeOir, enMuro, textoMuro, conTele, cortado, teleAparte, teleVuelve,
        leidoBien: leido.join() === respuesta,
        sonaron: sonaron === leido.reduce((a, b) => a + b, 0),
        nuncaTresSolos: leido.length === 3,
        paraContestar, trasError, repite, resuelto, callado, enPapel,
        tarjeta: tarjetas[0]?.includes('no sabe contar') ?? false,
        nuevas,
        ruidosNuevos: ruidos.filter((x) => !x.endsWith(':paso')).slice(ruidosAntes).filter((x) => x.endsWith(':otro')).length,
        trasCargar,
        estado: J.estado,
      };
    });
    expect(r).toEqual({
      antesDeOir: 'golpear',
      enMuro: 'golpes_402_oir',
      textoMuro: 'Pegar la grabadora al muro',
      conTele: true,
      cortado: true,
      teleAparte: true,
      teleVuelve: true,
      leidoBien: true,
      sonaron: true,
      nuncaTresSolos: true,
      paraContestar: 'golpes_402_responder',
      trasError: { resuelto: false, dijo: true, estado: 'jugando' },
      repite: true,
      resuelto: true,
      callado: true,
      enPapel: 'golpes_402_papel',
      tarjeta: true,
      // Solo lo suyo: ninguna cerradura, pista ni acontecimiento de la historia.
      nuevas: ['escucha:golpes_402', 'examinado:golpes_402_papel'],
      ruidosNuevos: 0,
      trasCargar: true,
      estado: 'jugando',
    });
  });

  test('no estorba la historia: al medir se calla y no se toca, y sin resolver también se termina el 402', async () => {
    const r = await page.evaluate(async () => {
      const P = window.__piloto!;
      const { ctx } = window.__juego!;
      const { nivel, progreso } = ctx;
      const escucha = nivel.escucha!;
      const oir = nivel.interactuables.find((i) => i.id === 'golpes_402_oir')!;
      // Como si no lo hubiera resuelto.
      const sinResolver = new Proxy(progreso, { get: (o, k) => (k === 'tiene' ? (b: string) => (b.startsWith('escucha:') ? false : o.tiene(b)) : Reflect.get(o, k)) });
      const conMedida = new Proxy(progreso, { get: (o, k) => (k === 'tiene' ? (b: string) => (b === 'medido:402' ? true : b.startsWith('escucha:') ? false : o.tiene(b)) : Reflect.get(o, k)) });
      ctx.jugador.teletransportar(8.7, 12.9, 0);
      await P.esperarJuego(0.3);
      const con = (p: typeof progreso, midiendo: unknown = null) => Object.assign(Object.create(ctx) as typeof ctx, { progreso: p, grabadora: { ...ctx.grabadora, midiendo } });
      return {
        abierto: oir.enfocable!(con(sinResolver)),
        midiendo: oir.enfocable!(con(sinResolver, {})),
        medido: oir.enfocable!(con(conMedida)),
        requisitos: JSON.stringify([ctx.piso.objetivos, ctx.piso.mapa.puertas, ctx.piso.puntosControl]).includes('escucha'),
        nada: escucha.suena,
      };
    });
    expect(r).toEqual({ abierto: true, midiendo: false, medido: false, requisitos: false, nada: false });
  });

  test('la figura cambia de sitio solo cuando no la miro, sin estorbar, y no es la criatura', async () => {
    const r = await page.evaluate(async () => {
      const P = window.__piloto!;
      const { ctx } = window.__juego!;
      const C = 1.3;
      const { nivel } = ctx;
      const figura = nivel.mueblePorId('figura402')!;
      const inquieta = nivel.inquietas[0] as unknown as { falta: number; cambios: number; sitios: { x: number; y: number }[] };
      const pos = () => `${figura.objeto.position.x.toFixed(2)},${figura.objeto.position.z.toFixed(2)}`;
      let ruidos = 0;
      const entidad = { x: ctx.entidad.posicion.x, z: ctx.entidad.posicion.z };
      const eventos: string[] = [];
      ctx.bus.on('evento-director', (e) => eventos.push(e.id));

      // Cada sitio: dentro de la sala, sin tocar muros ni muebles, y con paso libre a las tres puertas, a la X, al muro
      // de escuchar y a la carta (camino por la rejilla fina, con el radio del jugador).
      const RADIO = 0.28;
      const PASO = 0.13;
      const hayCaminos = () => {
        const x0 = 8 * C, z0 = 12 * C, ancho = Math.round((13 * C) / PASO), alto = Math.round((4 * C) / PASO);
        const cajas = nivel.muebles.map((m) => m.caja).filter((c) => c !== null);
        const libre = (i: number, j: number) => {
          const x = x0 + i * PASO, z = z0 + j * PASO;
          if (x < x0 + RADIO || z < z0 + RADIO || x > 21 * C - RADIO || z > 16 * C - RADIO) return false;
          return !cajas.some((c) => x > c.minX - RADIO && x < c.maxX + RADIO && z > c.minZ - RADIO && z < c.maxZ + RADIO);
        };
        const visto = new Set<number>();
        const cola = [[Math.round((14.5 * C - x0) / PASO), Math.round((12.4 * C - z0) / PASO)]];
        while (cola.length) {
          const [i, j] = cola.pop()!;
          const k = j * 1000 + i;
          if (i < 0 || j < 0 || i > ancho || j > alto || visto.has(k) || !libre(i, j)) continue;
          visto.add(k);
          cola.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
        }
        return [[14.5, 14.3], [10.5, 15.6], [18.5, 15.6], [8.7, 12.9], [14.5, 12.4]].every(([x, y]) => visto.has(Math.round((y * C - z0) / PASO) * 1000 + Math.round((x * C - x0) / PASO)));
      };
      const sitios: boolean[] = [];
      const inicial = pos();
      const { x, z } = figura.objeto.position;
      for (const s of inquieta.sitios) {
        figura.objeto.position.set(s.x * C, 0, s.y * C);
        figura.recalcularCaja();
        const c = figura.caja!;
        const choca = nivel.muebles.some((m) => m !== figura && m.caja && c.minX < m.caja.maxX && c.maxX > m.caja.minX && c.minZ < m.caja.maxZ && c.maxZ > m.caja.minZ);
        sitios.push(!choca && c.minX > 8 * C && c.maxX < 21 * C && c.minZ > 12 * C && c.maxZ < 16 * C && hayCaminos());
      }
      figura.objeto.position.set(x, 0, z);
      figura.recalcularCaja();

      // La miro con la linterna: aunque ya sea hora, no se mueve mientras la veo.
      ctx.jugador.teletransportar(14.6, 13.2, 0);
      ctx.linterna.encendida = true;
      P.mirarA(17.5 * C, 1.1, 14.6 * C);
      await P.esperarJuego(1.5);
      inquieta.falta = 0;
      await P.esperarJuego(2);
      const mirandola = pos() === inicial;
      // Le doy la espalda desde lejos: cambia. Registro que en ningún fotograma cambió a la vista.
      ctx.bus.on('ruido', (n) => (ruidos += n.causa === 'otro' ? 1 : 0));
      ctx.jugador.teletransportar(9.0, 13.1, 0);
      P.mirarA(8 * C, 1.2, 13.1 * C);
      inquieta.falta = 0;
      await P.esperarJuego(2.5);
      const deEspaldas = pos() !== inicial && inquieta.cambios === 1;
      const cajaBien = Math.abs((figura.caja!.minX + figura.caja!.maxX) / 2 - figura.objeto.position.x) < 0.1;
      // Con pausa larga antes de otra vez.
      const pausa = inquieta.falta > 60;
      // Al cargar vuelve a su sitio.
      nivel.restablecer(ctx);
      return {
        sitios, mirandola, deEspaldas, cajaBien, pausa, vuelve: pos() === inicial && inquieta.cambios === 0,
        ruidos, eventosFigura: eventos.filter((e) => e === 'objeto_movido').length,
        criaturaQuieta: !ctx.entidad.fisica && Math.hypot(ctx.entidad.posicion.x - entidad.x, ctx.entidad.posicion.z - entidad.z) < 30,
      };
    });
    expect(r).toEqual({ sitios: [true, true, true, true], mirandola: true, deEspaldas: true, cajaBien: true, pausa: true, vuelve: true, ruidos: 0, eventosFigura: 0, criaturaQuieta: true });
  });
});
