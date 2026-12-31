// EL PISO 1 RENOVADO (M28), en el juego real, con teclas, clics y toques de verdad. Lo que vigilo:
// 1) lo que se abre: los dieciséis cajones, hojas, rueda y palanca ceden a la misma tecla, suenan donde están y son ruido de MANO
//    (insistir en ellos delata: CX-38); la palanca espera a que abra su caja y despierta los tubos una sola vez;
// 2) el interruptor de la portería sí apaga y prende la lámpara;
// 3) El último turno: no existe hasta leer el registro; apartarse deja la firma a medias; tres salidas y la del portero; el
//    documento se va, los pasos cruzan hasta el otro lado de la puerta, que no se abre, y no son ruido para ella;
// 4) con ella en el piso no se firma, y si empieza a cazar a mitad de una salida, se calla sin perder lo firmado;
// 5) sobrevive a guardar, recargar la página y continuar, sin cambiar de versión; y una partida de antes no lo nota;
// 6) en pantalla táctil y en inglés, lo mismo;
// 7) al irme del piso no queda nada suyo en la memoria de la tarjeta gráfica (las zonas de toque de los muebles se quedaban).
import { expect, test, type Browser, type Page } from '@playwright/test';

declare global {
  interface Window {
    __por: {
      quieta: boolean;
      correr(segundos: number, hasta?: () => boolean): boolean;
      /** Me paro a `lejos` (m) de una pieza de un mueble, por su frente, y la miro. */
      antePieza(id: string, lejos: number): void;
      /** Me paro en (x, y) (celdas) y miro ese punto (metros). */
      mirar(x: number, y: number, q: { x: number; y: number; z: number }): void;
      anteElRegistro(): void;
      pieza(id: string): number;
      enfocado(): string | null;
      letrero(): string | null;
      turno(): { documentos: boolean[]; silla: number[]; lampara: string; firmando: boolean };
      dichos: string[];
      oidos: string[];
      ruidos: Array<{ causa: string; origen: string; intensidad: number; mano: boolean; lejos: number }>;
      sonidos: Array<{ id: string; x: number; z: number }>;
    };
  }
}

type Ctx = NonNullable<Window['__juego']>['ctx'];
const LEIDO = 'leyo:registro_visitas';
const SALIDAS = ['turno:plomero', 'turno:doctora', 'turno:hija'];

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
  return page;
}

/** El arnés, con el tiempo en mis manos (el bucle, detenido). */
async function instalar(page: Page): Promise<void> {
  // Los modelos llegan solos: sin ellos no hay nada que abrir.
  await page.waitForFunction(() => window.__juego!.ctx.nivel.partes.length === 16 && window.__juego!.ctx.nivel.partes.every((p) => p.activo || p.id === 'contadores:palanca'), null, { timeout: 60_000 });
  await page.evaluate(() => {
    const J = window.__juego as unknown as { ctx: Ctx; bucle: { detener(): void }; actualizarJuego(dt: number): void; interaccion: { enfocado: { id: string } | null } };
    J.bucle.detener();
    const { ctx } = J;
    const listas: Pick<Window['__por'], 'dichos' | 'oidos' | 'ruidos' | 'sonidos'> = { dichos: [], oidos: [], ruidos: [], sonidos: [] };
    ctx.bus.on('subtitulo', (s) => void listas.dichos.push(s.texto));
    ctx.bus.on('sonido-relevante', (s) => void listas.oidos.push(s.descripcion));
    ctx.bus.on('ruido', (r) => void listas.ruidos.push({ causa: r.causa, origen: r.origen, intensidad: r.intensidad, mano: r.mano !== undefined, lejos: Math.hypot(r.x - ctx.jugador.posicion.x, r.z - ctx.jugador.posicion.z) }));
    const audio = ctx.audio as unknown as { reproducir(id: string, o?: { posicion?: { x: number; z: number } }): unknown };
    const reproducir = audio.reproducir.bind(audio);
    audio.reproducir = (id, o) => {
      listas.sonidos.push({ id, x: o?.posicion?.x ?? NaN, z: o?.posicion?.z ?? NaN });
      return reproducir(id, o);
    };
    ctx.ajustes.cambiar('movimientoCabeza', false);
    const P = {
      quieta: true,
      correr(segundos: number, hasta?: () => boolean) {
        for (let t = 0; t < segundos; t += 0.05) {
          ctx.director.bloquear(5);
          if (P.quieta) {
            ctx.entidad.puedeManifestarse = false;
            if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
          }
          J.actualizarJuego(0.05);
          if (hasta?.()) return true;
        }
        return false;
      },
      mirar(x: number, y: number, q: { x: number; y: number; z: number }) {
        ctx.jugador.teletransportar(x, y, (Math.atan2(x * 1.3 - q.x, y * 1.3 - q.z) * 180) / Math.PI);
        P.correr(0.1);
        // Con el bucle detenido nada se dibuja: lo que se movió (una tapa abierta) sigue donde estaba para el rayo.
        ctx.escena.updateMatrixWorld();
        const c = ctx.camara.position;
        ctx.jugador.pitch = Math.atan2(q.y - c.y, Math.hypot(c.x - q.x, c.z - q.z));
        P.correr(0.1);
      },
      antePieza(id: string, lejos: number) {
        const p = ctx.nivel.partes.find((z) => z.id === id)!;
        const q = p.puntoInteraccion(ctx.camara.position.clone());
        const g = ctx.nivel.mueblePorId(id.split(':')[0])!.objeto.rotation.y;
        P.mirar((q.x + Math.sin(g) * lejos) / 1.3, (q.z + Math.cos(g) * lejos) / 1.3, q);
      },
      anteElRegistro() {
        const { x, y, z } = ctx.nivel.recuerdos!.todos.find((r) => r.id === 'turno')!.objetos[0].position;
        P.mirar(x / 1.3 - 0.6, z / 1.3, { x, y, z });
      },
      pieza: (id: string) => ctx.nivel.partes.find((z) => z.id === id)!.abierta,
      enfocado: () => J.interaccion.enfocado?.id ?? null,
      letrero: () => (document.querySelector('.interaccion--visible') ? document.querySelector('.interaccion')!.lastElementChild!.textContent : null),
      turno() {
        const t = ctx.nivel.recuerdos!.todos.find((r) => r.id === 'turno') as unknown as { objetos: Array<{ visible: boolean }>; firmando: boolean };
        const s = ctx.nivel.mueblePorId('sillaAurelio')!.objeto;
        return { documentos: t.objetos.slice(1).map((d) => d.visible), silla: [s.position.x, s.position.z, s.rotation.y].map((n) => +n.toFixed(2)), lampara: ctx.nivel.lamparas.find((l) => l.id === 'lamparaPorteria')!.estado, firmando: t.firmando };
      },
      ...listas,
    };
    window.__por = P;
    ctx.linterna.encendida = true;
    P.correr(0.6);
  });
}

async function cargar(page: Page, banderas: string[] = [], inventario: string[] = []): Promise<void> {
  await page.evaluate(
    ([banderas, inventario]) => {
      const J = window.__juego as unknown as { cargarDesdePunto(p: unknown): void; bucle: { iniciar(): void } };
      J.cargarDesdePunto({
        piso: 'piso1', dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'porteria',
        progreso: { banderas: ['llego:piso1', 'ascensor:sin_corriente', 'leyo:minuta_aurelio', 'citofono:visto', 'citofono:llamo', ...banderas], inventario, documentos: [] },
        otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
      });
    },
    [banderas, inventario] as const,
  );
  await page.waitForFunction(() => window.__juego!.ctx.piso.id === 'piso1' && window.__juego!.estado === 'jugando');
}

const correr = (page: Page, s: number) => page.evaluate((s) => window.__por.correr(s), s);
const usar = async (page: Page, s = 0.2) => {
  await page.keyboard.press('e');
  await correr(page, s);
};
const vaciar = (page: Page) => page.evaluate(() => [window.__por.dichos, window.__por.oidos, window.__por.ruidos, window.__por.sonidos].forEach((l) => (l.length = 0)));
const banderas = (page: Page) => page.evaluate(() => window.__juego!.ctx.progreso.exportar().banderas.filter((b) => b.startsWith('turno:')));
const turno = (page: Page) => page.evaluate(() => window.__por.turno());

test('los muebles nuevos se abren con la mano, suenan donde están y cuentan como ruido de mano; la palanca despierta los tubos una vez', async ({ browser }, info) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores);
  await cargar(page);
  await instalar(page);
  const ids = await page.evaluate(() => window.__juego!.ctx.nivel.partes.map((p) => p.id));
  const orden = ['buzones:b503', 'buzones:b303', 'buzones:b101', 'buzones:abajoI', 'buzones:abajoD', 'escritorioAurelio:cajonC', 'escritorioAurelio:cajon1', 'escritorioAurelio:cajon2', 'taquilla:puertaI', 'taquilla:puertaD', 'llavero:puerta', 'ropero101:puertaI', 'ropero101:puertaD', 'valvula:rueda', 'contadores:tapa', 'contadores:palanca'];
  expect([...ids].sort()).toEqual([...orden].sort());
  // La palanca, con la caja cerrada: no hay de dónde cogerla.
  await page.evaluate(() => window.__por.antePieza('contadores:palanca', 0.8));
  expect(await page.evaluate(() => window.__por.enfocado()), 'la caja está cerrada').not.toBe('contadores:palanca');

  const letreros: Record<string, string | null> = {};
  for (const id of orden) {
    await page.evaluate((id) => window.__por.antePieza(id, id.includes('cajon') ? 1 : 0.85), id);
    expect(await page.evaluate(() => window.__por.enfocado()), `miro ${id}`).toBe(id);
    letreros[id] = await page.evaluate(() => window.__por.letrero());
    await vaciar(page);
    await usar(page, 2.2);
    const r = await page.evaluate((id) => ({ abierta: window.__por.pieza(id), ruidos: window.__por.ruidos.filter((r) => r.causa === 'mueble' || r.causa === 'tablero'), sonidos: window.__por.sonidos.filter((s) => !Number.isNaN(s.x)).length }), id);
    if (id !== 'contadores:palanca') expect(r.abierta, `${id} abre`).toBeGreaterThan(0.6);
    expect(r.ruidos.length, `${id} hace ruido`).toBeGreaterThan(0);
    for (const x of r.ruidos) expect(x, id).toMatchObject({ origen: 'puerta', mano: true });
    expect(r.ruidos.every((x) => x.lejos < 1.6), `${id} suena donde está`).toBe(true);
    expect(r.sonidos, `${id} suena`).toBeGreaterThan(0);
    // Un cajón abierto tapa el de abajo, como en cualquier escritorio: lo cierro.
    if (id.includes('cajon')) {
      await page.evaluate((id) => window.__por.antePieza(id, 0.8), id);
      await usar(page, 1.5);
      expect(await page.evaluate((id) => window.__por.pieza(id), id), `${id} cierra`).toBe(0);
    }
  }
  expect(letreros).toMatchObject({ 'buzones:b303': 'Abrir la casilla', 'llavero:puerta': 'Abrir el tablero de las llaves', 'contadores:tapa': 'Abrir la caja de la luz', 'taquilla:puertaI': 'Abrir la taquilla' });
  // La palanca ya despertó los tubos (arriba): lo dijo, y se volvieron a apagar solos.
  await correr(page, 3);
  expect(await page.evaluate(() => window.__por.oidos)).toContain('los tubos zumban y se apagan');
  const tubos = () => page.evaluate(() => window.__juego!.ctx.nivel.lamparas.filter((l) => l.id.startsWith('vestibulo')).map((l) => l.brillo));
  expect(Math.max(...(await tubos())), 'otra vez a oscuras').toBeLessThan(0.05);
  // Otra vez: la palanca se mueve, pero los tubos ya no contestan.
  await page.evaluate(() => window.__por.antePieza('contadores:palanca', 0.8));
  await vaciar(page);
  await usar(page, 2.5);
  expect(await page.evaluate(() => window.__por.oidos)).not.toContain('los tubos zumban y se apagan');
  expect(errores).toEqual([]);
  await page.context().close();
});

test('el interruptor de la portería apaga y prende la lámpara de don Aurelio', async ({ browser }, info) => {
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores);
  await cargar(page);
  await instalar(page);
  await page.evaluate(() => window.__por.mirar(24.7, 11.35, { x: 24.02 * 1.3, y: 1.2, z: 11.35 * 1.3 }));
  expect(await page.evaluate(() => window.__por.letrero())).toBe('Apagar la luz');
  await usar(page, 0.5);
  expect((await turno(page)).lampara).toBe('apagada');
  expect(await page.evaluate(() => window.__por.letrero())).toBe('Prender la luz');
  await usar(page, 0.5);
  expect((await turno(page)).lampara, 'vuelve como estaba').toBe('parpadeante');
  expect(errores).toEqual([]);
  await page.context().close();
});

test('El último turno, entero: leer, dejar una firma a medias, tres salidas, la del portero; guardar, recargar y continuar', async ({ browser }, info) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores);
  await cargar(page);
  await instalar(page);
  const antes = await turno(page);
  expect(antes).toMatchObject({ documentos: [true, true, true], lampara: 'parpadeante', firmando: false });

  // El lapicero no se ofrece: lo que hay encima del escritorio es un registro sin leer.
  await page.evaluate(() => window.__por.anteElRegistro());
  expect(await page.evaluate(() => window.__por.enfocado())).not.toBe('turno');
  await page.evaluate(() => window.__por.mirar(28.05, 9.45, { x: 28.7 * 1.3, y: 0.785, z: 9.3 * 1.3 }));
  expect(await page.evaluate(() => window.__por.letrero())).toBe('Leer el registro de visitas');
  await page.keyboard.press('e');
  await page.evaluate(() => (window.__juego as unknown as { actualizarJuego(dt: number): void }).actualizarJuego(0.05));
  const lector = page.locator('.lector');
  await expect(lector).toBeVisible();
  await lector.getByRole('button', { name: 'Página siguiente', exact: true }).click();
  const hoja = await lector.locator('.lector__texto').innerText();
  expect(hoja.match(/Salió ________/g), 'tres renglones sin salida').toHaveLength(3);
  expect(hoja.indexOf('Al margen'), 'la nota del margen, de última').toBeGreaterThan(hoja.lastIndexOf('________'));
  await lector.getByRole('button', { name: 'Página siguiente', exact: true }).click();
  const ultima = await lector.locator('.lector__texto').innerText();
  expect(ultima, 'lo que acabo de hacer ya está escrito').toContain('— Le timbran del ascensor. Yo no fui.');
  expect(ultima.trim().endsWith('Recibe: ________')).toBe(true);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__juego!.estado === 'jugando');
  await correr(page, 1);
  expect(await page.evaluate(() => window.__juego!.ctx.progreso.tiene('leyo:registro_visitas'))).toBe(true);
  expect(await page.evaluate(() => window.__por.dichos)).toContain('Tres entraron y nunca firmaron la salida. El lapicero está ahí.');

  // Me aparto a mitad de la firma: no quedó nada.
  await page.evaluate(() => window.__por.anteElRegistro());
  expect(await page.evaluate(() => window.__por.letrero())).toBe('Firmar la salida del plomero');
  await usar(page, 1);
  expect((await turno(page)).firmando).toBe(true);
  await page.evaluate(() => {
    const j = window.__juego!.ctx.jugador;
    j.teletransportar(j.posicion.x / 1.3 - 1, j.posicion.z / 1.3, -90);
    window.__por.correr(0.5);
  });
  expect(await page.evaluate(() => window.__por.dichos)).toContain('Dejaste la firma a medias.');
  expect(await banderas(page)).toEqual([]);

  // Las tres. Cada quien sale de al lado mío y termina del otro lado de la puerta principal, que sigue cerrada.
  const oidos = ['pasos de botas y una caja de herramientas, hacia la puerta', 'pasos de tacón, sin afán, hacia la puerta', 'pasos de tenis, casi corriendo, hacia la puerta'];
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => window.__por.anteElRegistro());
    await vaciar(page);
    await usar(page, 2.7);
    expect(await banderas(page), 'firmado').toEqual(SALIDAS.slice(0, i + 1));
    await correr(page, 22);
    const s = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const pasos = window.__por.sonidos.filter((x) => x.id === 'paso_granito' || x.id === 'paso_concreto');
      const [a, z] = [pasos[0], pasos[pasos.length - 1]];
      return { oidos: window.__por.oidos.slice(), n: pasos.length, empieza: Math.hypot(a.x - ctx.jugador.posicion.x, a.z - ctx.jugador.posicion.z), termina: z.z / 1.3, ruidos: window.__por.ruidos.filter((r) => r.origen !== 'jugador').length, puerta: ctx.progreso.tiene('puerta:abierta') };
    });
    expect(s.oidos).toContain(oidos[i]);
    expect(s.oidos).toContain('los pasos siguen del otro lado de la puerta, y se pierden');
    expect(s.n, 'un camino entero').toBeGreaterThan(15);
    expect(s.empieza, 'empieza junto a mí').toBeLessThan(2.5);
    expect(s.termina, 'termina en la calle').toBeGreaterThan(14.5);
    expect(s.ruidos, 'no es ruido del mundo').toBe(0);
    expect(s.puerta).toBe(false);
    expect((await turno(page)).documentos, 'su documento ya no está').toEqual([0, 1, 2].map((n) => n > i));
  }

  // La del portero.
  await page.evaluate(() => window.__por.anteElRegistro());
  expect(await page.evaluate(() => window.__por.letrero())).toBe('Firmar la salida de don Aurelio');
  await vaciar(page);
  await usar(page, 16);
  const fin = await turno(page);
  expect(fin.lampara, 'el bombillo ya no titila').toBe('encendida');
  expect(fin.silla, 'la silla se corrió').not.toEqual(antes.silla);
  const dicho = await page.evaluate(() => ({ dichos: window.__por.dichos.slice(), oidos: window.__por.oidos.slice() }));
  expect(dicho.oidos).toEqual(expect.arrayContaining(['la silla del portero se corre', 'un llavero, junto a la puerta principal']));
  expect(dicho.dichos).toEqual(expect.arrayContaining(['El bombillo ya no titila. Entregó el turno.', 'Donde dice «Recibe» no voy a firmar.']));
  await page.evaluate(() => window.__por.anteElRegistro());
  expect(await page.evaluate(() => window.__por.enfocado()), 'ya no hay qué firmar').not.toBe('turno');

  // Quedó guardada (al entregar el turno), sin versión nueva; y al continuar todo está como lo dejé.
  const guardada = await page.evaluate(() => {
    const clave = Object.keys(localStorage).find((k) => k.endsWith('partida'))!;
    return JSON.parse(localStorage.getItem(clave)!) as { version: number; piso: string; puntoControl: string; progreso: { banderas: string[] } };
  });
  expect(guardada).toMatchObject({ version: 8, piso: 'piso1', puntoControl: 'porteria' });
  expect(guardada.progreso.banderas).toEqual(expect.arrayContaining([LEIDO, ...SALIDAS, 'turno:entrega']));
  await page.reload();
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  await page.keyboard.press('Space');
  await page.locator('.menu').getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando', null, { timeout: 60_000 });
  await instalar(page);
  expect(await turno(page)).toEqual({ documentos: [false, false, false], silla: fin.silla, lampara: 'encendida', firmando: false });
  const paginas = await page.evaluate(() => window.__juego!.ctx.progreso.documento(window.__juego!.ctx.piso.documentos.registro_visitas)!.paginas);
  expect(paginas[1].match(/Es mi letra/g)).toHaveLength(3);
  expect(paginas[1]).not.toContain('________');
  expect(paginas[2]).toContain('Entrega el turno: Aurelio. (Es mi letra.)\nRecibe: ________');
  expect(errores).toEqual([]);
  await page.context().close();
});

test('con ella en el piso no se firma; si empieza a cazar, la salida se calla sin perder la firma; y es opcional', async ({ browser }, info) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores);
  // Una partida de antes, con todo lo demás hecho: nada de esto está empezado, y lo que falta es la puerta.
  await cargar(page, ['objeto:llaves_aurelio', 'cerradura:1'], ['llaves_aurelio']);
  await instalar(page);
  expect(await turno(page)).toMatchObject({ documentos: [true, true, true], lampara: 'parpadeante' });
  await page.evaluate(() => window.__por.anteElRegistro());
  expect(await page.evaluate(() => window.__por.enfocado()), 'sin leerlo, el lapicero no existe').not.toBe('turno');

  await page.evaluate(() => window.__juego!.ctx.progreso.marcar('leyo:registro_visitas'));
  await correr(page, 5);
  await page.evaluate(() => window.__por.anteElRegistro());
  expect(await page.evaluate(() => window.__por.enfocado())).toBe('turno');
  await vaciar(page);
  await usar(page, 2.6);
  // Sale el plomero; a los pocos pasos, ella caza (lejos, en el pasillo).
  await correr(page, 3.5);
  const a = await page.evaluate(() => {
    const { ctx } = window.__juego!;
    const n = window.__por.sonidos.filter((x) => x.id === 'paso_granito').length;
    window.__por.quieta = false;
    ctx.entidad.puedeManifestarse = true;
    const e = ctx.entidad as unknown as { aparecerEn?: (x: number, z: number, ctx: unknown) => void; posicion: { x: number; z: number } };
    ctx.entidad.cambiarEstado('cazando', ctx);
    e.posicion.x = 11 * 1.3;
    e.posicion.z = 6 * 1.3;
    const lampara = () => (ctx.nivel.lamparas.find((l) => l.id === 'lamparaPorteria') as unknown as { mando: number | null }).mando;
    window.__por.correr(0.2);
    const luego = window.__por.sonidos.filter((x) => x.id === 'paso_granito').length;
    const texto = window.__por.letrero();
    return { n, mando: lampara(), texto, luego };
  });
  expect(a.n, 'ya iban caminando').toBeGreaterThan(1);
  expect(a.mando, 'la lámpara queda suelta').toBeNull();
  expect(await banderas(page), 'lo firmado, firmado está').toEqual(['turno:plomero']);
  expect((await turno(page)).documentos).toEqual([false, true, true]);
  // Con ella en el piso no se ofrece firmar otra.
  await page.evaluate(() => window.__por.anteElRegistro());
  expect(await page.evaluate(() => window.__por.enfocado())).not.toBe('turno');
  // Una partida guardada a medias se reanuda en la que sigue.
  await cargar(page, [LEIDO, ...SALIDAS.slice(0, 2)]);
  await page.evaluate(() => {
    window.__por.quieta = true;
    (window.__juego as unknown as { bucle: { detener(): void } }).bucle.detener();
    window.__por.correr(3);
    window.__por.anteElRegistro();
  });
  expect((await turno(page)).documentos).toEqual([false, false, true]);
  expect(await page.evaluate(() => window.__por.letrero())).toBe('Firmar la salida de la hija de don Gustavo');
  expect(errores).toEqual([]);
  await page.context().close();
});

test('en pantalla táctil y en inglés: la mano firma, abre y apaga; las dos entradas de F8 están', async ({ browser }, info) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores, { hasTouch: true, isMobile: true, viewport: { width: 915, height: 412 } });
  await cargar(page, [LEIDO]);
  await instalar(page);
  await page.evaluate(() => {
    window.__juego!.ctx.ajustes.cambiar('idioma', 'en');
    window.__por.correr(3);
    window.__por.anteElRegistro();
  });
  const mano = page.locator('.tactil__boton--interactuar');
  expect(await page.evaluate(() => window.__por.letrero())).toBe('Sign out the plumber');
  await expect(mano).not.toHaveClass(/tactil__boton--(oculto|tenue)/);
  await mano.tap();
  await correr(page, 2.7);
  expect(await banderas(page)).toEqual(['turno:plomero']);
  await correr(page, 22);
  await page.evaluate(() => window.__por.antePieza('taquilla:puertaD', 0.9));
  await mano.tap();
  await correr(page, 1.8);
  expect(await page.evaluate(() => window.__por.pieza('taquilla:puertaD'))).toBeGreaterThan(0.6);
  // El registro, en inglés de punta a punta.
  await page.evaluate(() => window.__juego!.ctx.ui.abrirDocumento('registro_visitas'));
  const lector = page.locator('.lector');
  let texto = await lector.locator('.lector__texto').innerText();
  for (let i = 0; i < 2; i++) {
    await lector.getByRole('button', { name: 'Next page', exact: true }).tap();
    texto += `\n${await lector.locator('.lector__texto').innerText()}`;
  }
  expect(texto).toContain('Signs out the plumber.');
  expect(texto, 'sin renglones en español').not.toMatch(/[¿¡]| el | la | los | que | por /i);
  expect(errores).toEqual([]);
  await page.context().close();
});

test('ir y volver entre el Piso 1 y el 2 no deja geometrías atrás', async ({ browser }, info) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores);
  const memoria = async (piso: string, partes: number) => {
    await page.evaluate((piso) => {
      const J = window.__juego as unknown as { cargarDesdePunto(p: unknown): void };
      J.cargarDesdePunto({
        piso, dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas: [`llego:${piso}`], inventario: [], documentos: [] },
        otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
      });
    }, piso);
    await page.waitForFunction(([piso, partes]) => window.__juego!.ctx.piso.id === piso && window.__juego!.estado === 'jugando' && window.__juego!.ctx.nivel.partes.filter((p) => p.activo).length === partes, [piso, partes] as const, { timeout: 60_000 });
    // Lo que se dibuja sube a la tarjeta: miro todo el piso desde el mismo sitio, siempre igual.
    return page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const w = (ctx.renderizador as unknown as { webgl: { info: { memory: { geometries: number; textures: number } }; compile(e: unknown, c: unknown): void; render(e: unknown, c: unknown): void } }).webgl;
      const suyas = new Set<unknown>();
      ctx.escena.traverse((o) => {
        const g = (o as unknown as { geometry?: unknown }).geometry;
        if (g) suyas.add(g);
      });
      await new Promise((f) => setTimeout(f, 1500));
      return { geometrias: w.info.memory.geometries, suyas: suyas.size };
    });
  };
  // Lo que no es de ningún piso (la criatura, el cielo) sube una vez: comparo desde la segunda visita.
  const visitas: number[] = [];
  for (let i = 0; i < 3; i++) {
    const { geometrias, suyas } = await memoria('piso1', 16);
    visitas.push(geometrias);
    expect(geometrias, 'nunca más de las que tiene la escena').toBeLessThanOrEqual(suyas + 12);
    await memoria('piso2', 6);
  }
  expect(visitas[2], `visitas: ${visitas.join(', ')}`).toBeLessThanOrEqual(visitas[1] + 4);
  expect(errores).toEqual([]);
  await page.context().close();
});

test('desde F8: las dos entradas de El último turno', async ({ browser }, info) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores);
  await cargar(page);
  await instalar(page);
  await page.evaluate(() => (window.__juego as unknown as { bucle: { iniciar(): void } }).bucle.iniciar());
  const panel = page.getByRole('dialog', { name: 'Modo creador' });
  for (const [entrada, espera] of [['turno-firma', 'turno:plomero'], ['turno-entrega', 'turno:entrega']] as const) {
    await page.keyboard.press('F8');
    await panel.locator(`[data-recuerdo="${entrada}"]`).click();
    if (await panel.isVisible()) await page.keyboard.press('Escape');
    const continuar = page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true });
    if (await continuar.isVisible()) await continuar.click();
    await page.waitForFunction(() => window.__juego!.estado === 'jugando');
    await page.evaluate(() => (window.__juego as unknown as { bucle: { detener(): void } }).bucle.detener());
    await correr(page, 12);
    expect(await banderas(page), entrada).toContain(espera);
    await page.evaluate(() => (window.__juego as unknown as { bucle: { iniciar(): void } }).bucle.iniciar());
  }
  expect(errores).toEqual([]);
  await page.context().close();
});

/** Ella, escuchándome de cerca junto a los contadores (el caso de Codex en R11), con la caja abierta. */
async function ante(page: Page, op: { agachado: boolean; toques: number; cada?: number; aire?: boolean }): Promise<{ estado: string | null; motivo: string; ruidos: Array<{ t: number; intensidad: number; mano: number }>; gira: boolean; t: number }> {
  return page.evaluate(({ agachado, toques, cada, aire }) => {
    const J = window.__juego as unknown as { ctx: Ctx; actualizarJuego(dt: number): void; atrapado(): void };
    J.atrapado = () => {};
    const { ctx } = J;
    const E = ctx.entidad;
    const { jugador } = ctx;
    const pieza = (id: string) => ctx.nivel.partes.find((p) => p.id === id)!;
    const palanca = pieza('contadores:palanca');
    pieza('contadores:tapa').restablecer();
    palanca.restablecer();
    E.reiniciar(18.471, 3.65, ctx);
    jugador.agachado = false;
    pieza('contadores:tapa').interactuar(ctx);
    window.__por.quieta = true;
    jugador.teletransportar(18.151 / 1.3, 2.6 / 1.3, 0);
    window.__por.correr(3);
    window.__por.quieta = false;
    jugador.agachado = agachado;
    jugador.respiracion.reiniciar();
    jugador.estres = 0.2;
    E.puedeManifestarse = true;
    E.manifestar(18.471, 3.65, ctx);
    const r = { x: 18.151, z: 2.6, intensidad: 0.4, origen: 'jugador', causa: 'otro' } as const;
    E.memoria.registrarRuido(r.x, r.z, 0.4, ctx.programador.ahora, r, r);
    E.cambiarEstado('investigando', ctx);
    const ruidos: Array<{ t: number; intensidad: number; mano: number }> = [];
    let t = 0;
    const deja = ctx.bus.on('ruido', (x) => void (x.mano && ruidos.push({ t: +t.toFixed(2), intensidad: x.intensidad, mano: x.mano })));
    window.__por.oidos.length = 0;
    let hechos = 0;
    // Lo que dura un encuentro sin que nada me delate; con el aire, solo si lo pide el caso.
    while (t < 9 && E.estado === 'investigando') {
      ctx.director.bloquear(5);
      if (!aire) jugador.respiracion.reiniciar();
      if (hechos < toques && t >= 0.5 + hechos * (cada ?? 1)) {
        hechos++;
        palanca.interactuar(ctx);
      }
      J.actualizarJuego(1 / 60);
      t += 1 / 60;
    }
    deja();
    jugador.agachado = false;
    return { estado: E.estado, motivo: E.motivoCaza, ruidos, gira: window.__por.oidos.includes('gira la cabeza hacia lo que tocaste'), t };
  }, op);
}

test('CX-39: subir la palanca una vez es un solo gesto, de pie y agachado; dos veces, no; y respirar delata igual', async ({ browser }, info) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores);
  await cargar(page);
  await instalar(page);
  for (const agachado of [false, true]) {
    const como = agachado ? 'agachado' : 'de pie';
    const una = await ante(page, { agachado, toques: 1 });
    // La chispa sigue sonando y ella la sigue oyendo: son dos ruidos, del mismo gesto.
    expect(una.ruidos.map((r) => r.intensidad), como).toEqual([agachado ? 0.1 : 0.34, 0.34]);
    expect(una.ruidos[0].mano, como).toBe(una.ruidos[1].mano);
    if (agachado) expect(una.ruidos[1].t - una.ruidos[0].t, 'más que el rato en que dos toques cuentan como uno').toBeGreaterThan(0.9);
    expect(una, como).toMatchObject({ gira: true, estado: 'retirada' });

    const dos = await ante(page, { agachado, toques: 2, cada: 0.8 });
    expect(dos, `${como}, dos pulsaciones`).toMatchObject({ estado: 'cazando', motivo: 'mueble' });
    expect(new Set(dos.ruidos.map((r) => r.mano)).size).toBe(2);
    expect(dos.t, 'a la segunda').toBeLessThan(1.5);

    const respira = await ante(page, { agachado, toques: 1, aire: true });
    expect(respira, `${como}, respirando`).toMatchObject({ estado: 'cazando', motivo: 'respiracion' });
  }
  // En una caza nada de esto cuenta: sigue cazando.
  const sigue = await page.evaluate(() => {
    const { ctx } = window.__juego!;
    ctx.entidad.reiniciar(11 * 1.3, 6 * 1.3, ctx);
    ctx.entidad.puedeManifestarse = true;
    ctx.entidad.manifestar(11 * 1.3, 6 * 1.3, ctx);
    ctx.entidad.cazar('paso', ctx);
    const salida: Array<string | null> = [];
    for (let i = 0; i < 4; i++) {
      ctx.nivel.partes.find((p) => p.id === 'contadores:palanca')!.interactuar(ctx);
      window.__por.correr(0.3);
      salida.push(ctx.entidad.estado);
    }
    return salida;
  });
  expect(new Set(sigue)).toEqual(new Set(['cazando']));
  expect(errores).toEqual([]);
  await page.context().close();
});

test('CX-40: la primera pulsación del interruptor hace lo que dice, entregado el turno entero, cortado, muerto o recargado', async ({ browser }, info) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  const page = await abrir(browser, info.project.use.baseURL, errores);
  const interruptor = () => page.evaluate(() => window.__por.mirar(24.7, 11.35, { x: 24.02 * 1.3, y: 1.2, z: 11.35 * 1.3 }));
  /** Miro el interruptor: lo que dice, lo que hay, y lo que hay después de tocarlo una vez y otra. */
  const probar = async () => {
    await interruptor();
    const dice = await page.evaluate(() => window.__por.letrero());
    const hay = (await turno(page)).lampara;
    await usar(page, 0.3);
    const luego = (await turno(page)).lampara;
    const diceLuego = await page.evaluate(() => window.__por.letrero());
    await usar(page, 0.3);
    return [dice, hay, luego, diceLuego, (await turno(page)).lampara];
  };
  const FIJA = ['Apagar la luz', 'encendida', 'apagada', 'Prender la luz', 'encendida'];
  const preparar = async (banderas: string[]) => {
    await cargar(page, banderas);
    await instalar(page);
  };
  // 1. La apago, firmo por él y dejo que termine.
  await preparar([LEIDO, ...SALIDAS]);
  expect(await page.evaluate(() => window.__por.letrero()), 'nada más llegar').not.toBe('Prender la luz');
  await interruptor();
  await usar(page, 0.3);
  expect((await turno(page)).lampara).toBe('apagada');
  // El lapicero espera a que haya calma, como todo lo del edificio.
  await correr(page, 5);
  await page.evaluate(() => window.__por.anteElRegistro());
  expect(await page.evaluate(() => window.__por.letrero())).toBe('Firmar la salida de don Aurelio');
  await usar(page, 16);
  expect(await banderas(page)).toContain('turno:entrega');
  expect(await probar(), 'entregado entero').toEqual(FIJA);
  // 2. Una caza lo corta 0.3 s después de firmar.
  await preparar([LEIDO, ...SALIDAS]);
  await interruptor();
  await usar(page, 0.3);
  await correr(page, 5);
  await page.evaluate(() => window.__por.anteElRegistro());
  await usar(page, 0.2);
  const corte = await page.evaluate(() => {
    const { ctx } = window.__juego!;
    const firmado = window.__por.correr(8, () => ctx.progreso.tiene('turno:entrega'));
    window.__por.correr(0.3);
    window.__por.quieta = false;
    ctx.entidad.puedeManifestarse = true;
    ctx.entidad.manifestar(11 * 1.3, 6 * 1.3, ctx);
    ctx.entidad.cazar('paso', ctx);
    window.__por.correr(0.2);
    const estado = ctx.entidad.estado;
    window.__por.quieta = true;
    window.__por.correr(0.2);
    return { firmado, estado };
  });
  expect(corte).toEqual({ firmado: true, estado: 'cazando' });
  expect(await probar(), 'cortado por una caza').toEqual(FIJA);
  // 3. La apago otra vez, me mata y vuelvo al último punto; y 4. recargo la página.
  await interruptor();
  await usar(page, 0.3);
  await page.evaluate(() => {
    const J = window.__juego as unknown as { ctx: Ctx; bucle: { iniciar(): void }; atrapado(): void };
    J.bucle.iniciar();
    J.atrapado();
  });
  await page.waitForFunction(() => window.__juego!.estado !== 'jugando');
  await page.getByRole('button', { name: /Continuar|Reintentar|Volver a intentar/ }).first().click({ timeout: 60_000 });
  await page.waitForFunction(() => window.__juego!.estado === 'jugando', null, { timeout: 60_000 });
  await instalar(page);
  expect(await probar(), 'después de morir').toEqual(FIJA);
  await page.reload();
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  await page.keyboard.press('Space');
  await page.locator('.menu').getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando', null, { timeout: 60_000 });
  await instalar(page);
  expect(await probar(), 'al recargar').toEqual(FIJA);
  expect(errores).toEqual([]);
  await page.context().close();
});
