// El sonido (M22), en el juego real. Lo que vigilo:
// 1) un sonido nace en su sitio y tapado por sus muros; los fundidos y los volúmenes se cumplen; el eco se aleja;
// 2) la salida nunca recorta, por fuerte que se junte todo;
// 3) lo que se oye pasa cuando se ve: la puerta al tocar el marco, mis pasos al cambiar de ritmo, sus pisadas;
// 4) lo que suena en otro cuarto entra por la puerta abierta, no por el muro, y eso no cambia lo que oye ella;
// 5) pausar, volver y aguantar el aire no dejan sonidos colgados;
// 6) una voz grabada reemplaza a la del dispositivo, con su lugar, su pausa y su subtítulo; si falta, hay respaldo.
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

const TASA = 24_000;
/** Dos segundos de un tono, en WAV mono: hace de grabación. */
function grabacion(segundos: number): Buffer {
  const n = TASA * segundos;
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0, 'latin1');
  b.writeUInt32LE(36 + n * 2, 4);
  b.write('WAVEfmt ', 8, 'latin1');
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(TASA, 24);
  b.writeUInt32LE(TASA * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36, 'latin1');
  b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin((i / TASA) * 2 * Math.PI * 700) * 9000), 44 + i * 2);
  return b;
}

const CITOFONO = 'Don Aurelio. Ábrame, que aquí adentro no se oye nada.';
const RADIO = '…¿Sigues ahí?';
/** Su archivo llega cuando la prueba lo suelta. */
const LENTA = 'Esta línea llega tarde.';
let soltarLenta: (() => void) | null = null;
const MANIFIESTO = {
  version: 1,
  voces: [
    { id: 'p1-citofono', es: CITOFONO, trato: 'citofono', prioridad: 2, archivos: { es: 'es/p1-citofono.mp3' } },
    { id: 'radio-04', es: RADIO, trato: 'imitacion', prioridad: 2, archivos: { es: 'es/no-existe.mp3' } },
    { id: 'lenta', es: LENTA, trato: 'natural', prioridad: 2, archivos: { es: 'es/lenta.mp3' } },
  ],
};

let page: Page;
const errores: string[] = [];

test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ browser, baseURL }) => {
  const contexto = await browser.newContext({ baseURL, viewport: { width: 960, height: 540 }, locale: 'es-CO' });
  page = await contexto.newPage();
  page.on('pageerror', (e) => errores.push(String(e)));
  await page.route('**/voces/manifiesto.json', (r) => r.fulfill({ json: MANIFIESTO }));
  await page.addInitScript(() => {
    // La voz del dispositivo, de mentira: en estas pruebas no hay ninguna instalada, y quiero ver cuándo se la llama.
    const dichas: string[] = [];
    (window as unknown as { __sistema: string[] }).__sistema = dichas;
    const voz = { lang: 'es-CO', name: 'Prueba', localService: true, default: true, voiceURI: 'prueba' };
    const sintesis = {
      speaking: false,
      pending: false,
      getVoices: () => [voz],
      addEventListener: () => undefined,
      cancel: () => undefined,
      speak(f: { text: string; onstart?(): void; onend?(): void }) {
        dichas.push(f.text);
        f.onstart?.();
        window.setTimeout(() => f.onend?.(), 200);
      },
    };
    Object.defineProperty(window, 'speechSynthesis', { value: sintesis, configurable: true });
    (window as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = class {
      constructor(public text: string) {}
    };
  });
  await page.route('**/voces/es/*.mp3', async (r) => {
    if (r.request().url().includes('lenta')) await new Promise<void>((f) => (soltarLenta = f));
    return r.request().url().includes('no-existe') ? r.fulfill({ status: 404 }) : r.fulfill({ contentType: 'audio/mpeg', body: grabacion(2) });
  });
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
});

test.afterAll(async () => {
  await page.context().close();
  expect(errores).toEqual([]);
});

test('un sonido nace en su sitio, con sus muros, y se apaga parejo', async () => {
  const r = await page.evaluate(async () => {
    const { FuenteSonido } = await import(/* @vite-ignore */ '/src/audio/FuenteSonido.ts' as string);
    const T = 48_000;
    const fuerza = (d: Float32Array, a: number, dur = 0.02) => {
      let s = 0;
      for (let i = Math.floor(a * T); i < Math.floor((a + dur) * T); i++) s += d[i] * d[i];
      return 10 * Math.log10(s / (dur * T) + 1e-12);
    };
    const tray = (obstaculos: number, distancia: number) => ({ obstaculos, reduccion: 0, aislado: false, distancia });
    const render = async (segundos: number, x: number, muros: number, opciones: object, fn?: (c: OfflineAudioContext, f: { detener(s: number): void; fijarVolumen(v: number): void; aplicarTrayecto(t: object): void }) => void) => {
      const c = new OfflineAudioContext(2, segundos * T, T);
      const b = c.createBuffer(1, segundos * T, T);
      const d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.sin(i * 0.9) * 0.3 + Math.sin(i * 0.05) * 0.3;
      const [seco, eco] = [c.createGain(), c.createGain()];
      const mono = c.createGain();
      mono.channelCount = 1;
      mono.channelCountMode = 'explicit';
      const m = c.createChannelMerger(2);
      seco.connect(mono).connect(m, 0, 0);
      eco.connect(m, 0, 1);
      m.connect(c.destination);
      // El oyente, lejos del origen del mapa: antes todo nacía allá y "viajaba" hasta aquí.
      c.listener.positionX.value = 20;
      c.listener.positionZ.value = 20;
      const f = new FuenteSonido(c, b, seco, eco, { posicion: { x: 20 + x, y: 0, z: 20 }, variacion: 0, ...opciones }, false, () => tray(muros, x));
      fn?.(c, f);
      const o = await c.startRendering();
      return [o.getChannelData(0), o.getChannelData(1)];
    };
    const [cerca] = await render(1, 1.5, 0, {});
    const [tapado] = await render(1, 6, 2, {});
    const [seco2, eco2] = await render(1, 2, 0, {});
    const [seco14, eco14] = await render(1, 14, 0, {});
    const [fundido] = await render(2, 1, 0, { bucle: true }, (c, f) => {
      void c.suspend(0.5).then(() => (f.detener(1), c.resume()));
      for (let k = 6; k < 15; k++) void c.suspend(k / 10).then(() => (f.aplicarTrayecto(tray(0, 1)), c.resume()));
    });
    const [bajado] = await render(2, 1, 0, { bucle: true }, (c, f) => {
      void c.suspend(0.5).then(() => (f.fijarVolumen(0.1), c.resume()));
      void c.suspend(1).then(() => (f.aplicarTrayecto(tray(0, 1)), c.resume()));
    });
    return {
      arranque: Math.abs(fuerza(cerca, 0.002) - fuerza(cerca, 0.6)),
      arranqueTapado: Math.abs(fuerza(tapado, 0.005) - fuerza(tapado, 0.6)),
      caeSeco: fuerza(seco2, 0.5) - fuerza(seco14, 0.5),
      caeEco: fuerza(eco2, 0.5) - fuerza(eco14, 0.5),
      fundido: [0.45, 0.8, 1.1, 1.4].map((t) => fuerza(fundido, t)),
      bajado: fuerza(bajado, 0.4) - fuerza(bajado, 1.6),
    };
  });
  expect(r.arranque, 'el golpe inicial suena completo').toBeLessThan(2);
  expect(r.arranqueTapado, 'nace tapado, no se tapa después').toBeLessThan(3);
  expect(r.caeEco, 'el eco también se aleja').toBeGreaterThan(4);
  expect(r.caeEco, 'pero menos que lo directo').toBeLessThan(r.caeSeco - 3);
  for (let i = 1; i < r.fundido.length; i++) expect(r.fundido[i]).toBeLessThan(r.fundido[i - 1]);
  expect(r.fundido[1], 'a mitad del fundido todavía suena').toBeGreaterThan(-40);
  expect(r.bajado, 'el volumen pedido se mantiene').toBeGreaterThan(17);
});

test('la salida no recorta por fuerte que se junte todo, y lo bajo pasa sin tocarse', async () => {
  const r = await page.evaluate(async () => {
    const { Salida } = await import(/* @vite-ignore */ '/src/audio/Salida.ts' as string);
    const pico = async (nivel: number) => {
      const c = new OfflineAudioContext(1, 48_000, 48_000);
      const s = new Salida(c);
      const o = c.createOscillator();
      const g = c.createGain();
      g.gain.value = nivel;
      o.frequency.value = 180;
      o.connect(g).connect(s.entrada);
      o.start(0.05);
      let p = 0;
      for (const v of (await c.startRendering()).getChannelData(0)) p = Math.max(p, Math.abs(v));
      return p;
    };
    return { fuerte: await pico(6), bajo: await pico(0.05), doble: await pico(0.1) };
  });
  expect(r.fuerte).toBeLessThanOrEqual(0.985);
  expect(r.doble / r.bajo).toBeCloseTo(2, 1);
});

test('la puerta golpea cuando toca el marco, y su ruido para ella sale al empujarla', async () => {
  const r = await page.evaluate(async () => {
    const { ctx } = window.__juego!;
    const P = window.__piloto!;
    const { InteractuablePuerta } = await import(/* @vite-ignore */ '/src/interaccion/objetos/InteractuablePuerta.ts' as string);
    const puerta = ctx.nivel.puertas.find((p) => !p.cerradaConLlave && !p.abierta)!;
    const inter = new InteractuablePuerta(puerta);
    const pedidos: Array<{ id: string; retraso: number }> = [];
    const ruidos: number[] = [];
    const original = ctx.audio.reproducir.bind(ctx.audio);
    ctx.audio.reproducir = (id, o) => (pedidos.push({ id, retraso: o?.retraso ?? 0 }), original(id, o));
    ctx.bus.on('ruido', (s) => s.origen === 'puerta' && ruidos.push(ctx.programador.ahora));
    inter.interactuar(ctx);
    await P.esperarJuego(3);
    pedidos.length = 0;
    const t0 = ctx.programador.ahora;
    inter.interactuar(ctx);
    while (!puerta.hermetica) await new Promise(requestAnimationFrame);
    const toca = ctx.programador.ahora - t0;
    ctx.audio.reproducir = original;
    return { toca, golpe: pedidos.find((p) => p.id === 'puerta_cerrar')?.retraso ?? -1, ruido: ruidos[1] - t0 };
  });
  expect(r.golpe).toBeGreaterThan(0.2);
  expect(Math.abs(r.golpe - r.toca), JSON.stringify(r)).toBeLessThan(0.12);
  expect(r.ruido).toBeLessThan(0.05);
});

test('mis pasos suenan todos, también al echar a correr después de caminar mucho', async () => {
  const r = await page.evaluate(async () => {
    const { ctx } = window.__juego!;
    const P = window.__piloto!;
    const j = ctx.jugador;
    const oidos: string[] = [];
    ctx.bus.on('ruido', (s) => s.origen === 'jugador' && (s.causa === 'carrera' || s.causa === 'paso') && oidos.push(s.causa));
    const tramo = async (teclas: string[], segundos: number) => {
      j.teletransportar(8, 10.4, 90);
      await P.esperarJuego(0.2);
      oidos.length = 0;
      const x = j.posicion.x;
      teclas.forEach((t) => P.sostener(t));
      await P.esperarJuego(segundos);
      teclas.forEach((t) => P.soltar(t));
      return { metros: Math.abs(j.posicion.x - x), pasos: oidos.length };
    };
    const caminando = [];
    for (let i = 0; i < 4; i++) caminando.push(await tramo(['KeyW'], 2));
    return { caminando, corriendo: await tramo(['KeyW', 'ShiftLeft'], 2) };
  });
  for (const c of r.caminando) expect(Math.abs(c.pasos - c.metros / 0.72), JSON.stringify(r)).toBeLessThan(2);
  expect(r.corriendo.metros).toBeGreaterThan(3);
  expect(Math.abs(r.corriendo.pasos - r.corriendo.metros / (0.72 * 1.3)), JSON.stringify(r)).toBeLessThan(2);
});

test('cada pisada de ella suena con la pierna adelante', async () => {
  const r = await page.evaluate(async () => {
    const { ctx } = window.__juego!;
    const P = window.__piloto!;
    const modelo = ctx.entidad.modelo as unknown as { fase: number };
    ctx.jugador.teletransportar(8, 10.4, 90);
    await P.esperarJuego(0.3);
    const fases: number[] = [];
    const original = ctx.audio.reproducir.bind(ctx.audio);
    ctx.audio.reproducir = (id, o) => (id === 'paso_entidad' && fases.push(Math.abs(Math.sin(modelo.fase))), original(id, o));
    const { x, z } = ctx.jugador.posicion;
    ctx.entidad.manifestar(x - 6, z, ctx);
    const ruido = { x, z, intensidad: 0.4, origen: 'jugador', causa: 'otro' } as const;
    ctx.entidad.memoria.registrarRuido(x, z, 0.4, ctx.programador.ahora, ruido, ruido);
    ctx.entidad.cambiarEstado('investigando', ctx);
    for (let i = 0; i < 60 && fases.length < 3; i++) await P.esperarJuego(0.1);
    ctx.audio.reproducir = original;
    ctx.entidad.cambiarEstado('paredes', ctx);
    return fases;
  });
  expect(r.length).toBeGreaterThanOrEqual(2);
  for (const f of r) expect(f).toBeGreaterThan(0.99);
});

test('lo que suena en otro cuarto entra por la puerta abierta; cerrada, por el muro; y ella oye igual', async () => {
  const r = await page.evaluate(async () => {
    const { ctx } = window.__juego!;
    const { audio, nivel, jugador } = ctx;
    const P = window.__piloto!;
    const rej = nivel.rejilla;
    const C = rej.celda;
    for (const puerta of nivel.puertas) {
      if (puerta.cerradaConLlave) continue;
      const [dx, dz] = puerta.pasoEnZ ? [0, 1] : [1, 0];
      for (const lado of [1, -1]) {
        for (const corrido of [1, -1, 2, -2]) {
          // Yo, a dos celdas de la puerta; el sonido, del otro lado y corrido hacia un costado (con el muro en medio).
          const yo = [puerta.gx - dx * 2 * lado, puerta.gy - dz * 2 * lado];
          const el = [puerta.gx + dx * 2 * lado + dz * corrido, puerta.gy + dz * 2 * lado + dx * corrido];
          if (!rej.esTransitable(yo[0], yo[1]) || !rej.esTransitable(el[0], el[1])) continue;
          const f = { posicion: { x: (el[0] + 0.5) * C, y: 1, z: (el[1] + 0.5) * C }, dentroPared: false };
          jugador.teletransportar(yo[0] + 0.5, yo[1] + 0.5, 0);
          puerta.fijarInstantaneo(true);
          await P.esperarJuego(0.4);
          const muros = nivel.consultaOclusion(jugador.posicion.x, jugador.posicion.z, f.posicion.x, f.posicion.z);
          const abierta = audio.trayectoDe(f)!;
          if (muros < 1 || !abierta.desde) continue;
          puerta.fijarInstantaneo(false);
          await P.esperarJuego(0.4);
          const cerrada = audio.trayectoDe(f)!;
          return { id: puerta.id, muros, abierta: abierta.obstaculos, cerrada: cerrada.obstaculos, distancia: abierta.distancia, recta: cerrada.distancia, porMuro: audio.trayectoDe({ ...f, dentroPared: true })!.desde ?? null };
        }
      }
    }
    return null;
  });
  expect(r, 'hay una puerta donde comprobarlo').not.toBeNull();
  expect(r!.abierta, JSON.stringify(r)).toBeLessThan(r!.muros);
  expect(r!.cerrada).toBeGreaterThan(r!.abierta);
  expect(r!.distancia).toBeGreaterThan(r!.recta - 0.5);
  expect(r!.porMuro, 'lo que suena dentro de un muro no entra por la puerta').toBeNull();
});

test('pausar calla sin cortar, y volver enseguida no deja el juego mudo; aguantar corta mi respiración', async () => {
  const r = await page.evaluate(async () => {
    const { ctx } = window.__juego!;
    const { audio } = ctx;
    const espera = (ms: number) => new Promise((f) => setTimeout(f, ms));
    void audio.suspender();
    await espera(10);
    audio.reanudar();
    await espera(300);
    const rapido = { estado: audio.contexto.state, nivel: audio.salida.fin.gain.value };
    await audio.suspender();
    const pausa = { estado: audio.contexto.state, nivel: audio.salida.fin.gain.value };
    audio.reanudar();
    await espera(400);
    const vuelve = { estado: audio.contexto.state, nivel: audio.salida.fin.gain.value };
    const a = ctx.ajustes;
    const antes = a.valores.volumenEfectos;
    audio.aplicarVolumenes({ ...a.valores, volumenEfectos: 0 });
    await espera(600);
    const eco = (audio as unknown as { ecos: Record<string, GainNode> }).ecos.efectos.gain.value;
    audio.aplicarVolumenes({ ...a.valores, volumenEfectos: antes });
    // Mi respiración a medias se corta al contenerla.
    const resp = ctx.jugador.respiracion as unknown as { sonando: { terminada: boolean } | null; aguantando: boolean };
    // Lo que dura una respiración entera, sin contenerla; y lo que dura la siguiente si cierro la boca apenas empieza. (Hasta M28
    // esta prueba apretaba Espacio, que no contiene nada, y pasaba solo si la respiración ya iba acabando.)
    const nueva = async () => {
      const vieja = resp.sonando;
      for (let i = 0; i < 1600 && (!resp.sonando || resp.sonando === vieja); i++) await espera(5);
      return { r: resp.sonando!, desde: performance.now() };
    };
    const termina = async ({ r, desde }: { r: { terminada: boolean }; desde: number }) => {
      while (!r.terminada && performance.now() - desde < 4000) await espera(5);
      return performance.now() - desde;
    };
    const entera = await termina(await nueva());
    const otra = await nueva();
    const sonaba = !otra.r.terminada;
    window.__piloto!.sostener('KeyQ');
    const cortada = await termina(otra);
    const { aguantando } = resp;
    window.__piloto!.soltar('KeyQ');
    return { rapido, pausa, vuelve, eco, sonaba, aguantando, entera, cortada };
  });
  expect(r.rapido.estado).toBe('running');
  expect(r.rapido.nivel).toBeGreaterThan(0.95);
  expect(r.pausa.estado).toBe('suspended');
  expect(r.pausa.nivel).toBeLessThan(0.05);
  expect(r.vuelve).toMatchObject({ estado: 'running' });
  expect(r.vuelve.nivel).toBeGreaterThan(0.95);
  expect(r.eco, 'con los efectos en 0 tampoco se oye su eco').toBeLessThan(0.01);
  expect(r.sonaba).toBe(true);
  expect(r.aguantando).toBe(true);
  expect(r.entera, 'sin contenerla, dura').toBeGreaterThan(700);
  expect(r.cortada, `cortada a los ${Math.round(r.cortada)} ms; entera, ${Math.round(r.entera)}`).toBeLessThan(r.entera * 0.6);
});

test('destaparme no deja el filtro puesto, y taparme otra vez a medio camino tampoco lo pierde', async () => {
  const r = await page.evaluate(async () => {
    const { audio } = window.__juego!.ctx;
    const m = audio as unknown as { cubierta: BiquadFilterNode | null };
    const espera = (ms: number) => new Promise((f) => setTimeout(f, ms));
    audio.fijarCubierta(true);
    await espera(800);
    const tapado = m.cubierta?.frequency.value ?? 0;
    audio.fijarCubierta(false);
    await espera(300);
    audio.fijarCubierta(true);
    await espera(1200);
    const otraVez = m.cubierta?.frequency.value ?? 0;
    audio.fijarCubierta(false);
    await espera(1200);
    return { tapado, otraVez, queda: m.cubierta !== null };
  });
  expect(r.tapado).toBeLessThan(1300);
  expect(r.otraVez).toBeGreaterThan(0);
  expect(r.otraVez).toBeLessThan(1300);
  expect(r.queda).toBe(false);
});

test('una voz grabada suena en su lugar, aparta lo demás, y la pausa la congela', async () => {
  const r = await page.evaluate(async (cita) => {
    const { ctx } = window.__juego!;
    const { audio } = ctx;
    const espera = (ms: number) => new Promise((f) => setTimeout(f, ms));
    const buses = (audio as unknown as { buses: Record<string, GainNode> }).buses;
    const grabadas = (window.__juego as unknown as { ui: { hud: { dialogo: { grabadas: { hablando: boolean; sonando: { fuente: { posicion: unknown } | null } | null } } } } }).ui.hud.dialogo.grabadas;
    const antes = buses.ambiente.gain.value;
    const p = ctx.jugador.posicion;
    const posicion = { x: p.x + 1, y: 1.4, z: p.z };
    ctx.bus.emit('subtitulo', { texto: `Por el citófono, la voz de Hernando: «${cita}»`, duracion: 5, tipo: 'voz', posicion });
    for (let i = 0; i < 40 && !grabadas.sonando?.fuente; i++) await espera(50);
    const donde = grabadas.sonando?.fuente?.posicion ?? null;
    await espera(500);
    const durante = buses.ambiente.gain.value;
    const dichas = () => document.querySelectorAll('.subtitulo__palabra--dicha').length;
    await audio.suspender();
    // Lo que ya se había dicho se pinta en el cuadro siguiente: sin esperarlo, contaba como dicho en pausa.
    await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
    const alPausar = dichas();
    await espera(2500);
    const pausada = { hablando: grabadas.hablando, dichas: dichas() - alPausar };
    audio.reanudar();
    for (let i = 0; i < 80 && grabadas.hablando; i++) await espera(50);
    const total = document.querySelectorAll('.subtitulo__palabra').length;
    const fin = { hablando: grabadas.hablando, faltan: total - dichas() };
    await espera(1800);
    return { antes, durante, despues: buses.ambiente.gain.value, donde, posicion, pausada, fin };
  }, CITOFONO);
  expect(r.donde).toEqual(r.posicion);
  expect(r.durante).toBeLessThan(r.antes * 0.7);
  expect(r.pausada).toEqual({ hablando: true, dichas: 0 });
  expect(r.fin).toEqual({ hablando: false, faltan: 0 });
  expect(r.despues).toBeGreaterThan(r.antes * 0.9);
});

test('si el archivo falta, queda el respaldo; y cambiar de escena calla la voz', async () => {
  const r = await page.evaluate(
    async ([falta, cita]) => {
      const { ctx } = window.__juego!;
      const espera = (ms: number) => new Promise((f) => setTimeout(f, ms));
      const grabadas = (window.__juego as unknown as { ui: { hud: { dialogo: { grabadas: { hablando: boolean; sonando: { fuente: unknown } | null } } } } }).ui.hud.dialogo.grabadas;
      ctx.bus.emit('subtitulo', { texto: `La misma voz de la radio, muy despacio: «${falta}»`, duracion: 3, tipo: 'voz' });
      await espera(900);
      const sinArchivo = { hablando: grabadas.hablando, subtitulo: document.querySelector('.subtitulos')!.textContent!.includes(falta) };
      ctx.bus.emit('subtitulo', { texto: `Por el citófono, la voz de Hernando: «${cita}»`, duracion: 5, tipo: 'voz' });
      for (let i = 0; i < 40 && !grabadas.sonando?.fuente; i++) await espera(50);
      const suena = grabadas.hablando;
      ctx.audio.detenerTodo();
      await espera(300);
      return { sinArchivo, suena, callada: !grabadas.hablando };
    },
    [RADIO, CITOFONO],
  );
  expect(r).toEqual({ sinArchivo: { hablando: false, subtitulo: true }, suena: true, callada: true });
});

/** Lo que miro de los diálogos desde afuera. */
interface Hablando {
  hablando: boolean;
  sonando: { fuente: unknown } | null;
}

test('una grabación que no llega cede el turno al segundo, y cuando llega tarde ya no habla (CX-26)', async () => {
  const pedir = page.evaluate(async (cita) => {
    const { ctx } = window.__juego!;
    const espera = (ms: number) => new Promise((f) => setTimeout(f, ms));
    const w = window as unknown as { __sistema: string[]; __juego: { ui: { hud: { dialogo: { grabadas: Hablando } } } } };
    const { grabadas } = w.__juego.ui.hud.dialogo;
    w.__sistema.length = 0;
    const t0 = performance.now();
    ctx.bus.emit('subtitulo', { texto: `La misma voz de la radio, muy despacio: «${cita}»`, duracion: 3, tipo: 'voz' });
    await espera(600);
    const antes = w.__sistema.length;
    while (w.__sistema.length === 0 && performance.now() - t0 < 4000) await espera(20);
    return { antes, tardo: performance.now() - t0, ocupada: grabadas.hablando };
  }, LENTA);
  const r = await pedir;
  expect(r.antes).toBe(0);
  expect(r.tardo).toBeGreaterThan(900);
  expect(r.tardo).toBeLessThan(2500);
  expect(r.ocupada).toBe(false);
  soltarLenta?.();
  await page.waitForTimeout(900);
  const despues = await page.evaluate(() => {
    const w = window as unknown as { __sistema: string[]; __juego: { ui: { hud: { dialogo: { grabadas: Hablando } } } } };
    return { sistema: w.__sistema.length, grabada: w.__juego.ui.hud.dialogo.grabadas.hablando };
  });
  // Una sola alternativa, una sola vez.
  expect(despues).toEqual({ sistema: 1, grabada: false });
});

test('en pausa no empieza a hablar nadie; al morir o cambiar de piso, tampoco después (CX-27)', async () => {
  const r = await page.evaluate(
    async ([falta, cita]) => {
      const { ctx } = window.__juego!;
      const espera = (ms: number) => new Promise((f) => setTimeout(f, ms));
      const w = window as unknown as { __sistema: string[]; __juego: { ui: { hud: { dialogo: { grabadas: Hablando } } } } };
      const { grabadas } = w.__juego.ui.hud.dialogo;
      const buses = (ctx.audio as unknown as { buses: Record<string, GainNode> }).buses;
      const decir = (texto: string) => ctx.bus.emit('subtitulo', { texto: `La misma voz de la radio, muy despacio: «${texto}»`, duracion: 3, tipo: 'voz' });
      // 1) Falla en plena pausa: el respaldo espera a que vuelva.
      w.__sistema.length = 0;
      decir(falta);
      await ctx.audio.suspender();
      await espera(1700);
      const enPausa = { sistema: w.__sistema.length, pendiente: grabadas.hablando };
      ctx.audio.reanudar();
      for (let i = 0; i < 60 && w.__sistema.length === 0; i++) await espera(50);
      const alVolver = w.__sistema.length;
      await espera(400);
      // 2) Se corta todo cuando la grabación todavía no llegó (o cuando iba a hablar el respaldo): no habla nadie.
      const antes = buses.ambiente.gain.value;
      const cortes = [];
      for (const texto of [cita, falta]) {
        w.__sistema.length = 0;
        decir(texto);
        ctx.audio.detenerTodo();
        await espera(1500);
        cortes.push({ sistema: w.__sistema.length, hablando: grabadas.hablando, fuente: grabadas.sonando?.fuente ?? null });
      }
      return { enPausa, alVolver, cortes, apartado: buses.ambiente.gain.value < antes * 0.8 };
    },
    [RADIO, CITOFONO],
  );
  expect(r.enPausa).toEqual({ sistema: 0, pendiente: true });
  expect(r.alVolver).toBe(1);
  for (const c of r.cortes) expect(c).toEqual({ sistema: 0, hablando: false, fuente: null });
  expect(r.apartado).toBe(false);
});
