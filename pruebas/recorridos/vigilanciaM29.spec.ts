// LO QUE SE ROMPE POR FUERA DEL JUEGO Y EL CUERPO DE ELLA (M29), en el juego real. Lo que vigilo:
// 1) si el navegador le quita el audio, vuelve solo, con las mismas fuentes: ni un nodo de más, ni un bucle doble, ni un ruido
//    para la criatura. Las sigo una por una (M40, CL-13): el juego sigue vivo mientras tanto, y un tubo que parpadea apaga y prende
//    su zumbido. Contarlas no distingue eso de un bucle duplicado; saber cuál es cada una, sí;
// 2) en pausa no lo despierto; si no vuelve, pongo la pausa UNA vez, lo digo, y continuar lo intenta otra vez;
// 3) si el navegador exige un gesto, el siguiente basta;
// 4) perder la tarjeta gráfica pone la pausa y la imagen vuelve;
// 5) la bitácora distingue una página cerrada de un proceso que se cayó, y dice qué se estaba haciendo;
// 6) su cuerpo: el pie que carga está en el piso en toda postura, respira, retiene el aire para oír, y nada de eso la mueve de
//    donde está; al desaparecer no se le ve ni un dedo.
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

type Interno = { ctx: NonNullable<Window['__juego']>['ctx']; estado: string; lienzo: HTMLCanvasElement; bucle: { detener(): void; iniciar(): void }; actualizarJuego(dt: number): void };
const LEER = () => JSON.parse(localStorage.getItem('las-paredes-oyen:diagnostico') ?? '[]') as Array<{ cerrada: boolean; visto: number; oculta: boolean; pasos: string[]; ultimo: Record<string, unknown>; sucesos: Array<{ que: string; dato?: string; fase: string; veces?: number }> }>;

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
    const { ctx } = window.__juego!;
    ctx.entidad.puedeManifestarse = false;
    window.setInterval(() => ctx.director.bloquear(5), 300);
  });
}

test('el audio que se corta vuelve solo, con lo mismo que sonaba; en pausa no; y si no vuelve, pausa una vez', async ({ page }) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
  await abrir(page, errores);
  const r = await page.evaluate(async () => {
    const J = window.__juego as unknown as Interno;
    const { audio, bus } = J.ctx;
    const c = audio.contexto;
    const espera = (ms: number) => new Promise((f) => setTimeout(f, ms));
    const hasta = async (listo: () => boolean, ms = 6000) => {
      const t = performance.now();
      while (!listo() && performance.now() - t < ms) await espera(20);
      return Math.round(performance.now() - t);
    };
    // Cada bucle con su nombre: qué muestra es, y dónde suena.
    type Bucle = { bucle: boolean; terminada: boolean; posicion: { x: number; y: number; z: number } | null; fuente: { buffer: AudioBuffer }; detener(f?: number): void };
    const muestras = new Map<AudioBuffer, string>();
    for (const [id, variantes] of (audio as unknown as { biblioteca: { buffers: Map<string, AudioBuffer[]> } }).biblioteca.buffers) for (const b of variantes) muestras.set(b, id);
    const nombres = new Map<Bucle, string>();
    const callados = new Set<Bucle>();
    const mirar = () => {
      const vivos = [...(audio as unknown as { activas: Set<Bucle> }).activas].filter((f) => f.bucle && !f.terminada);
      for (const f of vivos) {
        if (nombres.has(f)) continue;
        // (El búfer se lo pregunto en vida: al terminar se desconecta.)
        const p = f.posicion;
        nombres.set(f, `${muestras.get(f.fuente.buffer) ?? '¿?'}${p ? `@${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}` : ''}`);
        const detener = f.detener.bind(f);
        f.detener = (fundido) => {
          callados.add(f);
          detener(fundido);
        };
      }
      return vivos.filter((f) => !callados.has(f));
    };
    // Lo que el juego pide que suene sin parar, desde ahora.
    const pedidos: string[] = [];
    audio.observar((id, o) => void (o.bucle && pedidos.push(id)));
    // Un bucle y una fuente larga, para seguirlas de cerca.
    const bucle = audio.reproducir('zumbido', { bucle: true, volumen: 0.1, posicion: { x: 3, y: 1, z: 3 } })!;
    await espera(300);
    pedidos.length = 0;
    let creados = 0;
    const crear = c.createGain.bind(c);
    c.createGain = () => (creados++, crear());
    let ruidos = 0;
    // Solo cuento lo que no hizo él (su respiración sigue).
    const deja = bus.on('ruido', (x) => void (x.origen !== 'jugador' && ruidos++));
    const sonaban = mirar();
    const antes = { bucles: sonaban.length, reloj: c.currentTime };
    // 1. El sistema me lo quita.
    c.dispatchEvent(new Event('error'));
    await c.suspend();
    // Mientras está cortado, nada nuevo empieza (se descarta): los únicos nodos posibles son de después.
    const sueltosEnSilencio = audio.reproducir('clic');
    const creadosEnSilencio = creados;
    const tardo = await hasta(() => c.state === 'running');
    const suenan = mirar();
    const nuevos = suenan.filter((f) => !sonaban.includes(f)).map((f) => nombres.get(f)!);
    const todos = suenan.map((f) => nombres.get(f)!);
    const bucles = {
      // De los que sonaban, los que se perdieron sin que nadie los apagara.
      perdidos: sonaban.filter((f) => !suenan.includes(f) && !callados.has(f)).map((f) => nombres.get(f)!),
      // La misma muestra dos veces en el mismo sitio.
      dobles: todos.filter((n, i) => todos.indexOf(n) !== i),
      // Empezaron sin que el juego los pidiera: los habría puesto la vuelta del audio.
      sinPedir: nuevos.filter((n) => {
        const k = pedidos.indexOf(n.split('@')[0]);
        return k < 0 || pedidos.splice(k, 1).length === 0;
      }),
    };
    const ambiente = { antes: antes.bucles, despues: suenan.length, empezaron: nuevos, apagados: sonaban.filter((f) => callados.has(f)).map((f) => nombres.get(f)!) };
    const vuelta = { tardo, estado: c.state, bucles, sigue: !bucle.terminada && suenan.includes(bucle as unknown as Bucle), reloj: c.currentTime >= antes.reloj, sueltosEnSilencio, creadosEnSilencio, ruidos, nivel: 0 };
    await espera(300);
    vuelta.nivel = audio.salida.fin.gain.value;
    // 2. En pausa se queda en pausa.
    await audio.suspender();
    await espera(1300);
    const enPausa = c.state;
    // Y pedir que vuelva y pausar en el mismo instante, también.
    audio.reanudar();
    void audio.suspender();
    await espera(700);
    const cruzada = c.state;
    audio.reanudar();
    await hasta(() => c.state === 'running');
    // 3. No vuelve por más que lo pida.
    const volver = c.resume.bind(c);
    let intentos = 0;
    c.resume = () => (intentos++, new Promise<void>(() => undefined));
    await c.suspend();
    const pausoALos = await hasta(() => J.estado === 'pausa', 9000);
    await espera(200);
    const perdido = { pausoALos, estado: J.estado, aviso: document.getElementById('aviso-tecnico')?.textContent ?? null, intentos };
    (window as unknown as { __volver: () => void }).__volver = () => (c.resume = volver);
    deja();
    return { antes, ambiente, vuelta, enPausa, cruzada, perdido };
  });
  // Lo que el edificio prendió o apagó por su cuenta en ese rato: queda escrito en el informe de la prueba.
  test.info().annotations.push({ type: 'bucles', description: JSON.stringify(r.ambiente) });
  expect(r.antes.bucles, 'algo sonaba: lo mío y el edificio').toBeGreaterThan(1);
  expect(r.vuelta).toMatchObject({ estado: 'running', bucles: { perdidos: [], dobles: [], sinPedir: [] }, sigue: true, reloj: true, sueltosEnSilencio: null, creadosEnSilencio: 0, ruidos: 0 });
  expect(r.vuelta.tardo).toBeLessThan(1500);
  expect(r.vuelta.nivel, 'con la compuerta abierta').toBeGreaterThan(0.95);
  expect(r.enPausa).toBe('suspended');
  expect(r.cruzada).toBe('suspended');
  expect(r.perdido).toMatchObject({ estado: 'pausa', aviso: 'Se cortó el sonido del dispositivo. Puse la pausa: al continuar lo intento otra vez.' });
  expect(r.perdido.pausoALos).toBeGreaterThan(1500);
  // Continúo y sigue sin volver: juego mudo, pero no me encierra en la pausa.
  const continuar = page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true });
  await continuar.click();
  await page.waitForTimeout(4500);
  expect(await page.evaluate(() => window.__juego!.estado)).toBe('jugando');
  // Ahora el navegador lo permite, pero con un gesto: el siguiente, cualquiera, basta.
  await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    (window as unknown as { __volver: () => void }).__volver();
    // Que no sea el reintento de cada tanto el que lo levante.
    (J.ctx.audio as unknown as { vigia: { dejar(): void } }).vigia.dejar();
  });
  expect(await page.evaluate(() => window.__juego!.ctx.audio.contexto.state)).toBe('suspended');
  await page.keyboard.press('KeyX');
  await page.waitForFunction(() => window.__juego!.ctx.audio.contexto.state === 'running', null, { timeout: 3000 });
  const { sucesos } = (await page.evaluate(LEER)).at(-1)!;
  const que = sucesos.map((s) => s.que);
  expect(que).toEqual(expect.arrayContaining(['error del dispositivo de audio', 'el audio se cortó', 'el audio volvió', 'el audio no vuelve solo']));
  expect(que.filter((q) => q === 'el audio no vuelve solo'), 'una vez por corte').toHaveLength(1);
  expect(errores).toEqual([]);
});

test('perder la tarjeta gráfica pausa, y la imagen vuelve; la bitácora distingue cerrar la página de que se caiga', async ({ browser, baseURL }) => {
  test.setTimeout(180_000);
  const contexto = await browser.newContext({ baseURL, viewport: { width: 960, height: 540 } });
  const page = await contexto.newPage();
  const errores: string[] = [];
  await abrir(page, errores);
  const brillo = () => page.evaluate(() => new Promise<number>((listo) => {
    const J = window.__juego as unknown as Interno;
    // Justo después de dibujar, antes de que el navegador vacíe el lienzo.
    requestAnimationFrame(() => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 36;
      const g = c.getContext('2d')!;
      (J as unknown as { dibujar(a: number, b: number): void }).dibujar(0.016, 0.016);
      g.drawImage(J.lienzo, 0, 0, 64, 36);
      const d = g.getImageData(0, 0, 64, 36).data;
      let s = 0;
      for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2];
      listo(s / (d.length / 4));
    });
  }));
  await page.evaluate(() => (window.__juego!.ctx.linterna.encendida = true));
  await page.waitForTimeout(500);
  const antes = await brillo();
  await page.evaluate(() => {
    const { webgl } = window.__juego!.ctx.renderizador;
    const e = webgl.getContext().getExtension('WEBGL_lose_context')!;
    (window as unknown as { __e: typeof e }).__e = e;
    e.loseContext();
  });
  await page.waitForFunction(() => window.__juego!.estado === 'pausa', null, { timeout: 5000 });
  await expect(page.locator('#aviso-tecnico')).toContainText('La tarjeta gráfica se reinició');
  const [quieto, luego] = await page.evaluate(async () => {
    const t = window.__juego!.ctx.programador.ahora;
    await new Promise((r) => setTimeout(r, 700));
    return [t, window.__juego!.ctx.programador.ahora];
  });
  expect(luego, 'el mundo espera').toBe(quieto);
  await page.evaluate(() => (window as unknown as { __e: { restoreContext(): void } }).__e.restoreContext());
  await page.waitForFunction(() => !document.getElementById('aviso-tecnico'));
  await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForFunction(() => window.__juego!.estado === 'jugando');
  await page.waitForTimeout(800);
  const despues = await brillo();
  expect(antes).toBeGreaterThan(2);
  expect(Math.abs(despues - antes), `antes ${antes.toFixed(1)}, después ${despues.toFixed(1)}`).toBeLessThan(antes * 0.4);
  // Un error suelto, repetido: una línea.
  await page.evaluate(() => {
    for (let i = 0; i < 3; i++) window.dispatchEvent(new ErrorEvent('error', { message: 'tropiezo de prueba' }));
    window.__juego!.ctx.progreso.marcar('vio:prueba');
  });
  await page.waitForTimeout(400);
  // La cierro como se cierra una página: se despide.
  await page.reload();
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  let sesiones = await page.evaluate(LEER);
  const primera = sesiones.at(-2)!;
  expect(primera.cerrada).toBe(true);
  expect(primera.pasos).toContain('vio:prueba');
  expect(primera.sucesos.find((s) => s.que === 'error')).toMatchObject({ dato: 'tropiezo de prueba', veces: 3 });
  expect(primera.sucesos.map((s) => s.que)).toEqual(expect.arrayContaining(['la tarjeta gráfica perdió el contexto', 'la tarjeta gráfica recuperó el contexto']));
  expect(primera.ultimo).toMatchObject({ piso: 'piso4', audio: expect.any(String) });
  // Y ahora se cae el proceso, sin despedirse: la siguiente sesión lo sabe.
  const cdp = await contexto.newCDPSession(page);
  const caida = new Promise((r) => page.once('crash', r));
  void cdp.send('Page.crash').catch(() => undefined);
  await caida;
  const otra = await contexto.newPage();
  // Lo que tarda en saberse que no sigue abierta, sin esperarlo: le atraso el último latido.
  await otra.route('**/vacia', (r) => r.fulfill({ contentType: 'text/html', body: '<p>nada</p>' }));
  await otra.goto('/vacia');
  await otra.evaluate(() => {
    const k = 'las-paredes-oyen:diagnostico';
    const s = JSON.parse(localStorage.getItem(k)!) as Array<{ visto: number }>;
    s.at(-1)!.visto -= 60_000;
    localStorage.setItem(k, JSON.stringify(s));
  });
  await otra.goto('/');
  await otra.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  sesiones = await otra.evaluate(LEER);
  expect(sesiones.at(-2)!.cerrada).toBe(false);
  expect(sesiones.at(-1)!.sucesos.map((s) => s.que)).toContain('la sesión anterior se cortó de golpe');
  expect(JSON.stringify(sesiones).length, 'unos pocos kilobytes').toBeLessThan(20_000);
  expect(errores.filter((e) => !e.includes('tropiezo de prueba') && !e.includes('CONTEXT_LOST') && !e.includes('Context Lost'))).toEqual([]);
  await contexto.close();
});

test('su cuerpo: los pies en el piso, respira, guarda el aire para oír, y nada de eso la mueve ni la hace caber mal', async ({ page }) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
  await abrir(page, errores);
  const v = await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    J.bucle.detener();
    const { ctx } = J;
    type Pata = { medio: { matrixWorld: { elements: number[] } } };
    const m = ctx.entidad.modelo as unknown as {
      raiz: { position: { set(x: number, y: number, z: number): void; toArray(): number[] }; rotation: { y: number }; updateMatrixWorld(f: boolean): void };
      costillar: { scale: { z: number } };
      cadera: { position: { x: number } };
      brazos: Array<{ raiz: { rotation: { x: number } } }>;
      vivo: { quietud: number; aire: number };
      gesto: string; atencion: number; lado: number;
      forzarPose(p: string): void;
      actualizar(dt: number, marcha: number, pose: string): void;
      notar(): void;
      piernas: Pata[];
    };
    const pies = () => {
      m.raiz.updateMatrixWorld(true);
      return m.piernas.map((p) => p.medio.matrixWorld.elements[13] - 0.55 * p.medio.matrixWorld.elements[5]);
    };
    m.raiz.position.set(5, 0, 5);
    m.forzarPose('quieto');
    const salida: Record<string, { apoya: number; hunde: number; aireMin: number; aireMax: number; quietud: number }> = {};
    let marcha = 0;
    for (const [pose, gesto, pasos] of [['quieto', 'ladeo', 0], ['escuchar', 'ladeo', 0], ['escuchar', 'cara', 0], ['quieto', 'acecho', 0], ['caminar', 'ladeo', 1.6], ['caminar', 'cojea', 1.3], ['correr', 'ladeo', 2.7], ['quieto', 'ladeo', 0]] as const) {
      m.gesto = gesto;
      const f = { apoya: 0, hunde: 0, aireMin: 9, aireMax: 0, quietud: 0 };
      for (let i = 0; i < 260; i++) {
        marcha += pasos * 0.05;
        if (i % 50 === 20) m.notar();
        m.actualizar(0.05, marcha, pose);
        if (i < 60) continue;
        const [a, b] = pies();
        f.apoya = Math.max(f.apoya, Math.min(a, b));
        f.hunde = Math.min(f.hunde, a, b);
        f.aireMin = Math.min(f.aireMin, m.costillar.scale.z);
        f.aireMax = Math.max(f.aireMax, m.costillar.scale.z);
        f.quietud = Math.max(f.quietud, m.vivo.quietud);
      }
      salida[`${pose}/${gesto}${pasos ? '' : salida['quieto/ladeo'] && gesto === 'ladeo' && pose === 'quieto' ? '/después' : ''}`] = f;
    }
    // Al frenar, los brazos siguen de largo y se quedan quietos.
    m.gesto = 'ladeo';
    for (let i = 0; i < 80; i++) m.actualizar(0.05, (marcha += 0.09), 'caminar');
    const mece: number[] = [];
    for (let i = 0; i < 200; i++) {
      m.actualizar(0.05, marcha, 'quieto');
      mece.push((m.vivo as unknown as { mece: number }).mece);
    }
    return { salida, donde: m.raiz.position.toArray(), alFrenar: Math.max(...mece.slice(0, 30).map(Math.abs)), alFinal: Math.max(...mece.slice(-20).map(Math.abs)) };
  });
  for (const [k, f] of Object.entries(v.salida)) {
    expect(f.apoya, `${k}: el pie que carga, en el piso`).toBeLessThan(0.03);
    expect(f.hunde, `${k}: ninguno se hunde`).toBeGreaterThan(-0.005);
  }
  expect(v.salida['quieto/ladeo'].aireMax - v.salida['quieto/ladeo'].aireMin, 'se la ve respirar').toBeGreaterThan(0.03);
  expect(v.salida['escuchar/ladeo'].quietud, 'para oír, contiene el aire').toBeGreaterThan(0.8);
  expect(v.salida['escuchar/cara'].aireMin, 'a dos metros no lo suelta').toBeGreaterThan(1.04);
  expect(v.salida['quieto/ladeo'].quietud).toBeLessThan(0.1);
  expect(v.alFrenar).toBeGreaterThan(0.05);
  expect(v.alFinal).toBeLessThan(0.02);
  expect(v.donde, 'el cuerpo no la cambia de sitio').toEqual([5, 0, 5]);
  expect(errores).toEqual([]);
});
