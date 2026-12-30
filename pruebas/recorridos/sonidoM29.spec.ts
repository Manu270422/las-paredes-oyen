// EL EDIFICIO SUENA A SÍ MISMO (M29), en el juego real. Lo que vigilo:
// 1) la gotera del vestíbulo cae en su balde, siempre en el mismo sitio, y se calla cuando el edificio se calla, lo pida el director o
//    le toque descansar (CX-44): su silencio no distingue uno del otro;
// 2) nada de lo nuevo le dice algo a ella ni sale en los avisos de sonido: ni la gotera, ni el pestillo, ni lo lejano;
// 3) cada cuarto tiene su aire, y un rato de silencio cualquiera suena igual que el que pide el director: el silencio no avisa;
// 4) abrir una puerta suma el pestillo y sigue siendo UN ruido, el mismo de siempre;
// 5) lo lejano sale donde tiene sentido, y nunca dentro de un muro.
import { expect, test } from '@playwright/test';

interface Aire { corte: BiquadFilterNode; calma: GainNode }
type Interno = {
  ctx: NonNullable<Window['__juego']>['ctx'];
  bucle: { detener(): void };
  actualizarJuego(dt: number): void;
  cargarDesdePunto(p: unknown): void;
  ambiente: { aire: Aire | null; temporizador: number; descansa: boolean; elegir(c: unknown): { id: string } };
};

test('la gotera, el pestillo, el aire de cada cuarto y el silencio: se oyen, y no le dicen nada a nadie', async ({ page }) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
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
    (window.__juego as unknown as Interno).cargarDesdePunto({
      piso: 'piso1', dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada',
      progreso: { banderas: ['llego:piso1', 'ascensor:sin_corriente'], inventario: [], documentos: [] }, otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0,
      estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
    });
  });
  await page.waitForFunction(() => window.__juego!.ctx.piso.id === 'piso1' && window.__juego!.estado === 'jugando');
  await page.waitForTimeout(2500);

  const v = await page.evaluate(async () => {
    const J = window.__juego as unknown as Interno;
    const { ctx, ambiente } = J;
    J.bucle.detener();
    ctx.entidad.puedeManifestarse = false;
    const suena: Array<{ id: string; x: number; z: number; decorativo: boolean }> = [];
    const tocar = ctx.audio.reproducir.bind(ctx.audio);
    ctx.audio.reproducir = (id, o) => {
      suena.push({ id, x: o?.posicion?.x ?? NaN, z: o?.posicion?.z ?? NaN, decorativo: o?.decorativo === true });
      return tocar(id, o);
    };
    const avisos: string[] = [];
    ctx.bus.on('ruido', (r) => void avisos.push(`ruido ${r.causa} ${r.intensidad}`));
    ctx.bus.on('sonido-relevante', (s) => void avisos.push(`aviso ${s.descripcion}`));
    let calla = false;
    Object.defineProperty(ctx.director.ritmo, 'callado', { configurable: true, get: () => calla });
    const correr = (segundos: number) => {
      for (let t = 0; t < segundos; t += 1 / 30) {
        ctx.director.bloquear(5);
        ambiente.temporizador = 99;
        J.actualizarJuego(1 / 30);
      }
    };
    const gotas = () => suena.filter((s) => s.id === 'goteo');
    const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

    // Ella golpea y rasca adentro del muro, y eso sí avisa: aquí la detengo, para que lo que quede sea solo del edificio y mío.
    ctx.entidad.actualizar = () => undefined;
    ctx.jugador.teletransportar(12, 10.5, 0);
    correr(1);
    suena.length = avisos.length = 0;
    correr(40);
    const cerca = gotas().map((g) => [+(g.x / 1.3).toFixed(2), +(g.z / 1.3).toFixed(2), g.decorativo]);
    const digoCerca = avisos.filter((a) => !a.startsWith('ruido respiracion'));
    calla = true;
    suena.length = 0;
    correr(20);
    const callada = gotas().length;
    calla = false;
    // El descanso propio del ambiente: tampoco cae, el descanso sigue corriendo y, al terminar, vuelve a gotear.
    ambiente.descansa = true;
    suena.length = avisos.length = 0;
    correr(20);
    const descansando = { gotas: gotas().length, sigue: ambiente.descansa };
    // Se vence el rato; a veces le toca descansar otra vez.
    for (let k = 0; k < 60 && ambiente.descansa; k++) {
      ambiente.temporizador = 0;
      J.actualizarJuego(1 / 30);
    }
    const termino = !ambiente.descansa;
    correr(30);
    const despues = gotas().length;
    const digoDescanso = avisos.filter((a) => !a.startsWith('ruido respiracion'));

    // La puerta de la portería: el pestillo se suma, y el ruido es uno, el de abrir.
    ctx.jugador.teletransportar(22.3, 10.5, -90);
    correr(0.3);
    suena.length = avisos.length = 0;
    const puerta = ctx.nivel.interactuables.find((o) => o.id === 'pPorteria')!;
    puerta.interactuar(ctx);
    const alAbrir = { suena: suena.map((s) => s.id), pestillo: suena.find((s) => s.id === 'pestillo')?.decorativo, avisos: avisos.filter((a) => a.includes('puerta')) };

    // El aire: del vestíbulo a la portería cambia el tono de sala; y el silencio, sea de quien sea, llega al mismo punto.
    const aire = ambiente.aire!;
    const leer = () => [Math.round(aire.corte.frequency.value), +aire.calma.gain.value.toFixed(2)];
    const quedar = async (x: number, y: number, c: boolean) => {
      ctx.jugador.teletransportar(x, y, 0);
      calla = c;
      for (let i = 0; i < 24; i++) {
        correr(0.3);
        await espera(300);
      }
      return leer();
    };
    const vestibulo = await quedar(15.5, 9, false);
    const porteria = await quedar(26.5, 10, false);
    const silencio = await quedar(26.5, 10, true);
    calla = false;
    correr(0.3);
    // Un rato de silencio propio: el azar dice que ahora descansa.
    const azar = Math.random;
    let descansos = 0;
    let conRuido = 0;
    let malPuestos = 0;
    const veces: Record<string, number> = {};
    for (let k = 0; k < 400; k++) {
      suena.length = 0;
      ambiente.temporizador = 0;
      ctx.ambiente.actualizar(1 / 30, ctx.jugador.posicion.x, ctx.jugador.posicion.z, ctx.nivel.rejilla, (x, z) => ctx.nivel.habitacionEn(x, z));
      if (ambiente.descansa) {
        descansos++;
        if (suena.length) conRuido++;
      } else {
        for (const s of suena) {
          veces[s.id] = (veces[s.id] ?? 0) + 1;
          const r = ctx.nivel.rejilla;
          if (r.esMuro(r.aCelda(s.x), r.aCelda(s.z)) || !s.decorativo) malPuestos++;
        }
      }
    }
    Math.random = azar;
    // En un baño gotea más que en un cuarto de madera.
    const cuantas = (c: unknown, id: string) => Array.from({ length: 1500 }, () => ambiente.elegir(c).id).filter((x) => x === id).length;
    const bano = cuantas({ pared: 'azulejo', piso: 'azulejo' }, 'goteo');
    const madera = cuantas({ pared: 'papel', piso: 'parque' }, 'goteo');
    const nuevos = (['pestillo', 'agua_baja', 'camion_lejos', 'asiento'] as const).map((id) => tocar(id, { volumen: 0.01 }) !== null);
    return { cerca, digoCerca, callada, descansando, termino, despues, digoDescanso, alAbrir, vestibulo, porteria, silencio, descansos, conRuido, malPuestos, veces, bano, madera, nuevos };
  });

  expect(v.cerca.length, 'gotas en 40 s').toBeGreaterThan(4);
  expect(v.cerca.length).toBeLessThan(26);
  for (const g of v.cerca) expect(g, 'en su balde').toEqual([13.4, 9.2, true]);
  expect(v.digoCerca, 'nadie se entera').toEqual([]);
  expect(v.callada, 'callado el edificio, callada la gotera').toBe(0);
  expect(v.descansando, 'en su descanso, igual').toEqual({ gotas: 0, sigue: true });
  expect(v.termino).toBe(true);
  expect(v.despues, 'y vuelve').toBeGreaterThan(3);
  expect(v.digoDescanso).toEqual([]);
  expect(v.alAbrir.suena).toEqual(expect.arrayContaining(['pestillo', 'puerta_crujido']));
  expect(v.alAbrir.pestillo).toBe(true);
  expect(v.alAbrir.avisos, 'un solo ruido, el de siempre').toEqual(['ruido puerta 0.4']);
  expect(v.vestibulo[0]).toBeLessThan(270);
  expect(v.porteria[0]).toBeGreaterThan(290);
  expect(v.porteria[1]).toBeGreaterThan(0.95);
  expect(v.silencio[1]).toBeLessThan(0.52);
  expect(v.descansos).toBeGreaterThan(30);
  expect(v.conRuido, 'un descanso empieza callado').toBe(0);
  expect(v.malPuestos).toBe(0);
  expect(Object.keys(v.veces).length).toBeGreaterThan(4);
  expect(v.bano).toBeGreaterThan(v.madera * 3);
  expect(v.nuevos).toEqual([true, true, true, true]);
  expect(errores).toEqual([]);
});
