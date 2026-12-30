// El Piso 1 (P1-guion, tanda 1), jugado caminando y en orden, hasta el final del juego:
// 1) llego en la cabina desde el 2 (aguanto el aire cuando se detiene). Al abrirse las puertas el tubo revienta y el
//    ascensor se queda sin corriente: ningún botón sube.
// 2) en la portería leo el libro de minuta de don Aurelio; en su cuarto tomo las llaves (guarda ANTES de la puerta).
// 3) en el vestíbulo abro las tres cerraduras de la puerta principal: la cadena, el cerrojo y la llave. Antes, la
//    puerta no deja pasar. Se abre del todo y salgo caminando a la calle (C4): por el portal, el andén y la calzada
//    hasta el farol de enfrente. En el andén golpean el vidrio de la puerta desde adentro y revientan las ventanas,
//    cada vez más arriba. En el farol quedo mirando: el edificio se viene abajo (lo de adentro deja de dibujarse), el
//    polvo me traga (la niebla se espesa), y "Sobreviviste"; los créditos y la escena tras los créditos (tres días
//    después, la radio, la misma voz y tres golpes en tu pared) y la pantalla final.
// Ella y el director quedan quietos: aquí se prueba el camino del piso (las cerraduras con ella cerca, en su tanda).
import { expect, test, type Page } from '@playwright/test';
import { abrirEleccion, elegirYEmpezar, esperarJugando, PREFIJO, queSeVe } from './acciones';
import { calmar, instalarAyudas, llegarAlPiso1 } from './ayudasPiso2';

test.describe.serial('El Piso 1 caminando, hasta salir del edificio', () => {
  test.setTimeout(360_000);
  let page: Page;
  const errores: string[] = [];

  test.beforeAll(async ({ browser }, info) => {
    const contexto = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: { width: 1280, height: 720 } });
    page = await contexto.newPage();
    page.on('console', (m) => {
      if (m.type() === 'error') errores.push(m.text());
    });
    page.on('pageerror', (e) => errores.push(String(e)));
    await abrirEleccion(page);
    await elegirYEmpezar(page, 'Normal');
    await esperarJugando(page);
    await instalarAyudas(page);
    await page.evaluate(() => {
      const registro: string[] = [];
      window.__juego!.ctx.bus.on('subtitulo', (s) => registro.push(s.texto));
      window.__juego!.ctx.bus.on('tarjeta', (t) => registro.push(`tarjeta: ${t.titulo} / ${t.subtitulo}`));
      window.__juego!.ctx.bus.on('sonido-relevante', (s) => registro.push(`sonido: ${s.descripcion}`));
      (window as unknown as { __subtitulos: string[] }).__subtitulos = registro;
    });
  });

  test.afterEach(() => {
    expect(errores, 'errores de consola').toEqual([]);
  });

  test.afterAll(async () => {
    await page.context().close();
  });

  test('llego en la cabina: el tubo revienta y el ascensor ya no sube', async ({}, info) => {
    const llegada = await llegarAlPiso1(page);
    expect(llegada.piso).toBe('piso1');
    expect(llegada.encuentros, 'la cabina se detuvo y aguanté').toEqual(['inicio', 'superado']);
    await calmar(page);
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const { ctx } = J;
      const P = window.__piloto!;
      const subs = (window as unknown as { __subtitulos: string[] }).__subtitulos;
      const ascensor = ctx.nivel.ascensor!;
      const limite = performance.now() + 15_000;
      while (ascensor.fase !== 'abierto' && performance.now() < limite) await P.esperarReal(50);
      await P.esperarJuego(0.5);
      const sinCorriente = ctx.progreso.tiene('ascensor:sin_corriente');
      const luz = ctx.nivel.lamparas.find((l) => l.id === 'luzAscensor')!.estado;
      // Pruebo subir: ningún botón se enciende.
      const subir = ascensor.botones.find((b) => b.hacia === 'piso2')!;
      const desde = subs.length;
      const texto = await window.__usar!(subir.id);
      await P.esperarJuego(0.5);
      return {
        sinCorriente,
        luz,
        texto,
        // Lo que dijo el ascensor: un roce en los muros puede oírse a la vez y no tiene que ver.
        dijo: subs.slice(desde).filter((s) => !s.startsWith('sonido:')).at(-1) ?? '',
        fase: ascensor.fase,
        llego: ctx.progreso.tiene('llego:piso1'),
        objetivo: ctx.progreso.objetivoActual()?.id ?? null,
        tarjeta: subs.some((s) => s.startsWith('tarjeta: Piso 2 superado')),
      };
    });
    await page.screenshot({ path: info.outputPath('1-la-porteria-a-oscuras.png') });
    expect(r.tarjeta, 'al bajar, la tarjeta del Piso 2 sobre el negro').toBe(true);
    expect(r.llego).toBe(true);
    expect(r.sinCorriente, 'al abrirse las puertas, el ascensor se queda sin corriente').toBe(true);
    expect(r.luz, 'su tubo revienta').toBe('rota');
    expect(r.texto).toBe('Subir al Piso 2');
    expect(r.dijo).toContain('sin corriente');
    expect(r.fase, 'las puertas siguen abiertas: no se va a ninguna parte').toBe('abierto');
    expect(r.objetivo).toBe('averiguar');
  });

  test('el libro de minuta en la portería y las llaves de don Aurelio en su cuarto (guarda antes de la puerta)', async ({}, info) => {
    await calmar(page);
    const r = await page.evaluate(async (prefijo) => {
      const J = window.__juego!;
      const { ctx } = J;
      const P = window.__piloto!;
      await P.caminar([[5.5, 10.5], [6.6, 10.5], [10, 10.5], [22.4, 10.5]], 0.18);
      await window.__abrirPuerta!('pPorteria');
      await P.caminar([[24.5, 10.5], [28.0, 10.45]], 0.18);
      const enPorteria = ctx.memoria.habitacionActual;
      const texto = await window.__usar!('docMinuta');
      await P.esperarEstado('documento');
      await P.esperarReal(300);
      await P.pulsar('KeyE');
      await P.esperarEstado('jugando');
      const leido = ctx.progreso.tiene('leyo:minuta_aurelio');
      // Al cuarto de don Aurelio, detrás de la portería.
      await P.caminar([[26.5, 9.2], [26.5, 8.5]], 0.15);
      await window.__abrirPuerta!('pCuarto101');
      await P.caminar([[26.5, 7.5], [26.5, 6.2], [28.2, 3.5]], 0.15);
      const enCuarto = ctx.memoria.habitacionActual;
      const textoLlaves = await window.__usar!('llavesAurelio', -0.6);
      await P.esperarJuego(0.6);
      return {
        enPorteria,
        texto,
        leido,
        enCuarto,
        textoLlaves,
        llaves: ctx.progreso.tieneObjeto('llaves_aurelio'),
        objetivo: ctx.progreso.objetivoActual()?.id ?? null,
        guardada: JSON.parse(localStorage.getItem(prefijo + 'partida') ?? 'null')?.puntoControl ?? null,
      };
    }, PREFIJO);
    await page.screenshot({ path: info.outputPath('2-el-cuarto-de-don-aurelio.png') });
    expect(r.enPorteria).toBe('porteria');
    expect(r.texto).toBe('Leer el libro de minuta');
    expect(r.leido).toBe(true);
    expect(r.enCuarto).toBe('cuarto101');
    expect(r.textoLlaves).toBe('Tomar las llaves');
    expect(r.llaves).toBe(true);
    expect(r.objetivo).toBe('salir');
    expect(r.guardada, 'tomar las llaves guarda antes de la puerta, en el vestíbulo').toBe('vestibulo');
  });

  test('las tres cerraduras, salir a la calle hasta el farol y ver caer el edificio: "Sobreviviste" y los créditos', async ({}, info) => {
    await calmar(page);
    // Primero, la puerta cerrada: empujarla no deja pasar al portal (ni se ve la calle).
    const cerrada = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      await P.caminar([[28.2, 3.5], [26.5, 6.2], [26.5, 7.5], [26.5, 8.6], [25, 10.5], [22.4, 10.5], [16, 12.9]], 0.18);
      P.mirarA(16 * 1.3, 1.6, 15 * 1.3);
      P.sostener('KeyW');
      await P.esperarJuego(1.5);
      P.soltar('KeyW');
      return { z: ctx.jugador.posicion.z / 1.3, calle: ctx.nivel.exterior?.visible ?? null };
    });
    expect(cerrada.z, 'la puerta cerrada no deja pasar').toBeLessThan(13.98);
    expect(cerrada.calle, 'la calle no se dibuja con la puerta cerrada').toBe(false);
    const r: Record<string, unknown> & { textos: Array<string | null>; abiertas: number } = await page.evaluate(async () => {
      const J = window.__juego!;
      const { ctx } = J;
      const P = window.__piloto!;
      await P.caminar([[16, 12.9]], 0.18);
      const textos: Array<string | null> = [];
      const salida = ctx.nivel.salidas[0];
      for (let i = 0; i < 3; i++) {
        ctx.director.bloquear(999);
        ctx.entidad.puedeManifestarse = false;
        if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
        textos.push(await window.__usar!('puertaPrincipal'));
        const fin = performance.now() + 8000;
        while (salida.cerradurasAbiertas < i + 1 && performance.now() < fin) await P.esperarReal(30);
      }
      // La puerta se abre del todo (las hojas tardan casi un segundo) y la calle se ve.
      const abre = performance.now() + 8000;
      while (!salida.pasable && performance.now() < abre) await P.esperarReal(30);
      await P.esperarJuego(1.2);
      const objetivoAlAbrir = ctx.progreso.objetivoActual()?.id ?? null;
      const calleVisible = ctx.nivel.exterior?.visible ?? false;
      const nieblaAdentro = (ctx.escena.fog as { density: number }).density;
      // Salgo caminando: el portal, el andén, la calzada (entre los carros) y el andén de enfrente.
      await P.caminar([[16, 14.5], [16, 16.2], [13, 19.5], [11.6, 21.9]], 0.25);
      const enLaCalle = { z: ctx.jugador.posicion.z / 1.3, lugar: ctx.nivel.habitacionEn(ctx.jugador.posicion.x, ctx.jugador.posicion.z)?.id ?? null };
      const nieblaAfuera = (ctx.escena.fog as { density: number }).density;
      const antesDelFarol = ctx.progreso.tiene('final:a_salvo');
      // Miro el edificio (para la captura) y doy los últimos pasos hasta el farol: ahí quedo mirando.
      P.mirarA(16 * 1.3, 6, 15 * 1.3);
      await P.esperarJuego(0.4);
      return { textos, abiertas: salida.cerradurasAbiertas, objetivoAlAbrir, calleVisible, nieblaAdentro, enLaCalle, nieblaAfuera, antesDelFarol };
    }).then(async (parcial) => {
      await page.screenshot({ path: info.outputPath('3-la-calle.png') });
      return page.evaluate(async (parcial) => {
        const { ctx } = window.__juego!;
        const P = window.__piloto!;
        const pie = ctx.nivel.lampara('poste')!.pie!;
        P.mirarA(pie.x, 1.6, pie.z);
        P.sostener('KeyW');
        const llega = performance.now() + 10_000;
        while (!ctx.progreso.tiene('final:a_salvo') && performance.now() < llega) {
          P.mirarA(pie.x, 1.6, pie.z);
          await P.esperarReal(30);
        }
        P.soltar('KeyW');
        const enElFarol = Math.hypot(ctx.jugador.posicion.x - pie.x, ctx.jugador.posicion.z - pie.z);
        return { ...parcial, enElFarol, aSalvo: ctx.progreso.tiene('final:a_salvo') };
      }, parcial);
    });
    // En el farol solo miro; el edificio se viene abajo. Dos capturas: cayendo y con el polvo encima.
    const derrumbe = (t: number) =>
      page.waitForFunction((t) => (window.__juego!.ctx.nivel.exterior?.derrumbe.tiempo ?? 0) >= t, t, { timeout: 90_000, polling: 50 });
    const nieblaAntes = await page.evaluate(() => (window.__juego!.ctx.escena.fog as { density: number }).density);
    await derrumbe(2.6);
    await page.screenshot({ path: info.outputPath('3-se-derrumba.png') });
    const cayendo = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      // ¿Se dibuja? Visible él y todos sus padres.
      const seDibuja = (o: { visible: boolean; parent: unknown } | null): boolean => {
        for (let x = o; x; x = x.parent as typeof o) if (!x.visible) return false;
        return true;
      };
      const salida = ctx.nivel.salidas[0].objeto as unknown as { visible: boolean; parent: unknown };
      return { puertaSeDibuja: seDibuja(salida) };
    });
    await derrumbe(7.5);
    await page.screenshot({ path: info.outputPath('3-el-polvo.png') });
    const nieblaPolvo = await page.evaluate(() => (window.__juego!.ctx.escena.fog as { density: number }).density);
    Object.assign(
      r,
      await page.evaluate(async () => {
        const P = window.__piloto!;
        const subs = (window as unknown as { __subtitulos: string[] }).__subtitulos;
        // Espero la tarjeta "Sobreviviste", que sale con la pantalla a negro.
        const enNegro = performance.now() + 60_000;
        while (!subs.some((s) => s.startsWith('tarjeta: Sobreviviste')) && performance.now() < enNegro) await P.esperarReal(50);
        return {
          afuera: subs.includes('[La puerta se abre. Afuera llueve]'),
          golpeVidrio: subs.includes('[Golpean el vidrio de la puerta. Desde adentro]'),
          ventanas: subs.filter((s) => s === 'sonido: un vidrio revienta, cada vez más arriba').length,
          cae: subs.includes('[El edificio se viene abajo]'),
          grito: subs.includes('[Su grito, adentro, entre el concreto]'),
          sube: subs.includes('[Algo sube por dentro del edificio, golpeando. Revientan los vidrios]'),
          dobles: subs.filter((s) => /^sonido: .*(edificio|vidrio de la puerta)/.test(s)),
          tarjeta: subs.find((s) => s.startsWith('tarjeta: Sobreviviste')) ?? null,
        };
      }),
    );
    // El creador se quedó en negro aquí (2026-12-08): tomó una captura, el ratón se soltó y el juego se pausó, pero
    // la pausa quedaba DEBAJO del fundido negro y el final, detenido. Ahora la pausa se ve y al seguir llega el final.
    await page.evaluate(() => window.__piloto!.pulsar('Escape'));
    await page.waitForFunction(() => window.__juego?.estado === 'pausa');
    expect(await queSeVe(page, '.pausa .boton--principal'), 'la pausa se ve encima del negro').toBe('visible');
    await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
    // Tras "Sobreviviste", los créditos y la escena de después (unos 47 s sobre el negro) y la pantalla final.
    await page.waitForFunction(() => (window as unknown as { __subtitulos: string[] }).__subtitulos.some((s) => s.includes('¿Sigues ahí?')), null, { timeout: 90_000 });
    await page.waitForTimeout(700);
    Object.assign(r, { sigueLeyendose: await queSeVe(page, '.subtitulos .subtitulo:last-child') });
    await page.screenshot({ path: info.outputPath('2b-sigues-ahi.png') });
    await page.waitForFunction(() => window.__juego?.estado === 'fin', null, { timeout: 90_000 });
    Object.assign(
      r,
      await page.evaluate(() => {
        const subs = (window as unknown as { __subtitulos: string[] }).__subtitulos;
        return {
          tresDias: subs.some((s) => s.startsWith('tarjeta: Tres días después')),
          sigues: subs.includes('La misma voz de la radio, muy despacio: «…¿Sigues ahí?»'),
          golpesPared: subs.includes('[Tres golpes. Dentro de tu pared]'),
        };
      }),
    );
    await expect.poll(() => queSeVe(page, '.fin__titulo'), { message: 'la pantalla final se ve, no queda en negro', timeout: 5000 }).toBe('visible');
    Object.assign(
      r,
      await page.evaluate(() => ({
        estado: window.__juego!.estado,
        titulo: document.querySelector('.fin__titulo')?.textContent ?? null,
        creditos: document.querySelector('.fin__creditos')?.textContent ?? null,
        siguienteVisible: !(document.querySelector('.fin__siguiente') as HTMLElement | null)?.hidden,
      })),
    );
    await page.screenshot({ path: info.outputPath('3-sobreviviste.png') });
    expect(r.textos).toEqual(['Quitar la cadena', 'Correr el cerrojo', 'Abrir con la llave']);
    expect(r.abiertas).toBe(3);
    expect(r.afuera, 'la puerta se abre: afuera llueve').toBe(true);
    expect(r.objetivoAlAbrir, 'abierta la puerta, el objetivo es salir a la calle').toBe('alejarse');
    expect(r.calleVisible, 'con la puerta abierta, la calle se dibuja').toBe(true);
    expect((r.enLaCalle as { lugar: string | null }).lugar, 'caminando, salí a la calle').toBe('calle');
    expect((r.enLaCalle as { z: number }).z, 'hasta el andén de enfrente').toBeGreaterThan(21);
    expect(r.antesDelFarol, 'en la calle, antes del farol, todavía no termina').toBe(false);
    expect(r.nieblaAfuera as number, 'afuera la niebla es más rala').toBeLessThan(r.nieblaAdentro as number);
    expect(r.aSalvo, 'en el farol, a salvo').toBe(true);
    expect(r.enElFarol as number, 'llegó caminando hasta el farol').toBeLessThan(2.1);
    expect(r.golpeVidrio, 'en el andén golpean el vidrio de la puerta, desde adentro').toBe(true);
    // Cuatro ventanas: la primera la cuenta la línea larga; las otras tres, su línea con flecha (M30: un sonido, una línea).
    expect(r.sube, 'la primera ventana').toBe(true);
    expect(r.ventanas, 'y tres más, cada vez más arriba').toBe(3);
    expect(r.dobles, 'ningún sonido escrito dos veces').toEqual([]);
    expect(r.sigueLeyendose, 'sobre el negro, «¿Sigues ahí?» se lee').toBe('visible');
    expect(r.cae, 'el edificio se viene abajo').toBe(true);
    expect(r.grito, 'su grito, adentro, con su subtítulo').toBe(true);
    expect(cayendo.puertaSeDibuja, 'cayendo, lo de adentro (la puerta) ya no se dibuja').toBe(false);
    expect(nieblaPolvo, 'el polvo espesa la niebla: te traga').toBeGreaterThan(nieblaAntes + 0.12);
    expect(r.tarjeta, 'sobre el negro, "Sobreviviste" (solo el título)').toBe('tarjeta: Sobreviviste / ');
    expect(r.tresDias, 'tras los créditos: "Tres días después"').toBe(true);
    expect(r.sigues, 'la misma voz de la radio pregunta si sigues ahí').toBe(true);
    expect(r.golpesPared, 'y tres golpes dentro de tu pared').toBe(true);
    expect(r.estado).toBe('fin');
    expect(r.titulo).toBe('Sobreviviste');
    expect(r.creditos ?? '').toContain('Desarrollado por El Mundo de Manu');
    expect(r.creditos ?? '').toContain('Creado y dirigido por Carlos Manuel Turizo Hernández');
    expect(r.creditos ?? '', 'la ayuda de IA va en Créditos (tecnología), no en la autoría').not.toContain('Claude');
    expect(r.siguienteVisible, 'no hay "próximamente": es el final del juego').toBe(false);
  });
});
