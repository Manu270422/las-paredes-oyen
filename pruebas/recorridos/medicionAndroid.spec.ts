// LO QUE MIDE EL TELÉFONO, COMPROBADO AQUÍ (CX-47, M31): los mismos guiones que medirAndroid.mjs mete en la página
// (herramientas/android/sondas.mjs), en el juego real y en este navegador. Los tiempos y los FPS de este PC no dicen nada del teléfono:
// lo que vigilo es que cada tiempo sea lo que dice ser, que se sepa qué manos se pintaron, y que una corrida sin las que tocan NO valga.
// Los controles de Codex R14 (M33) están aquí tal como él los corrió: el modelo que cambia a mitad de camino, el 94,96 % que se
// redondeaba a 95, la diferencia más chica que lo que varía el mismo APK, los datos que faltan y los arranques interrumpidos.
// Los de R15 (M34) también: una sola apertura de doce sin temperatura, caliente o con aviso térmico, y el orden del plan al revés. Y los de
// R16 (M35): las doce juntas a más de dos grados, el estreno que no va primero, `conManos` que no es sí ni no, y el paseo sin comprobar. Y los
// de R17 (M36): los cuadros contados dos veces, el aviso térmico durante el paseo (CX-50), los puntos y las vueltas, y la memoria a medias.
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import * as S from '../../herramientas/android/sondas.mjs';
import { tandaCompleta, type Apertura, type Archivo } from './tandaAndroid';

/** Abro como lo hace la herramienta: pido la sonda hasta que el juego espera el primer toque, y entro tocando. */
async function entrar(page: Page, manos: boolean, calidad: 'baja' | 'media'): Promise<unknown> {
  await page.addInitScript((ver) => localStorage.setItem('las-paredes-oyen:creador:manos', JSON.stringify({ ver, grabadora: false, liviano: false })), manos);
  await page.goto('/');
  await expect.poll(() => page.evaluate(`(${S.SONDA})()`), { timeout: 120_000, intervals: [100] }).toBe('inicio');
  await page.evaluate((q) => {
    const { ajustes } = window.__juego!.ctx;
    ajustes.cambiar('introVista', true);
    ajustes.cambiar('calidad', q);
  }, calidad);
  await page.waitForTimeout(800);
  await page.mouse.click(400, 300);
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.waitForTimeout(700); // lo que se demora la persona: no es del juego
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction((manos) => {
    const s = (window as unknown as { __sonda: { jugable: number; manos: number } }).__sonda;
    return s.jugable && (!manos || s.manos);
  }, manos, { timeout: 60_000 });
  return page.evaluate(`(${S.LEER_SONDA})()`);
}
const leerTodo = async (page: Page) => (await page.evaluate(`(${S.LEER})()`)) as { manos: S.Lectura; dts: number[]; vuelta: number; puntos: number; haciaPunto: number };
const leer = async (page: Page): Promise<S.Lectura> => (await leerTodo(page)).manos;

for (const [calidad, triangulos] of [['baja', 8958], ['media', 21196]] as const) {
  test(`con las manos, en ${calidad}: cada tiempo en su orden, la variante que toca, y sin ellas la corrida no vale`, async ({ page }) => {
    test.setTimeout(240_000);
    const l = await entrar(page, true, calidad);
    const a = S.juzgarArranque(l, true);
    expect(a).toMatchObject({ valido: true, motivo: null, variante: calidad });
    expect(a.hastaInicioMs).toBeGreaterThan(0);
    expect(a.gestoAMenuMs).toBeGreaterThanOrEqual(0);
    expect(a.empezarAJugableMs).toBeGreaterThan(0);
    // Los 700 ms de quien toca no se le cargan al juego.
    expect(a.gestoAJugableMs).toBeGreaterThan(a.deMaquinaMs + 650);
    expect(a.manos!.cargaMs).toBeGreaterThan(0);
    expect(a.manos!.gestoAPrimerDibujoMs).toBeGreaterThan(a.manos!.cargaMs - 50);
    // La misma apertura, si esta compilación dijera que NO las lleva, tampoco vale.
    expect(S.juzgarArranque(l, false)).toMatchObject({ valido: false, motivo: 'aparecieron las manos en la compilación que no las lleva' });

    // Paseando: se pintan en todos los cuadros.
    await page.evaluate(`(${S.PASEO})(${JSON.stringify(S.PASEOS['401'])})`);
    await leer(page);
    await page.waitForTimeout(4000);
    const todo = await leerTodo(page);
    const bien = todo.manos;
    // Lo que la comparación da por cierto, en el juego de verdad: los dos contadores dan lo mismo, y los puntos salen de las vueltas (R17).
    expect(bien.cuadros).toBeGreaterThan(20);
    expect(todo.dts.length).toBe(bien.cuadros);
    expect(todo.puntos).toBeGreaterThan(0);
    expect(todo.puntos).toBe(todo.vuelta * S.PASEOS['401'].ruta.length + todo.haciaPunto);
    expect(S.juzgarManos([bien], true, calidad)).toMatchObject({ valido: true, variante: calidad, triangulosDelModelo: triangulos, pctCuadrosConManos: 100 });
    expect(S.juzgarManos([bien], true, calidad === 'baja' ? 'media' : 'baja').valido, 'la otra variante no pasa por esta').toBe(false);

    // Cambia la calidad a mitad de camino: al leer, el modelo es el otro, pero casi todos los cuadros los dibujó el de antes. No vale
    // como ninguna de las dos (antes contaba cualquier mano, y se quedaba con la última que viera).
    const otra = calidad === 'baja' ? 'media' : 'baja';
    await page.evaluate(async (q) => {
      const { ctx } = window.__juego!;
      ctx.ajustes.cambiar('calidad', q as never);
      const t = performance.now();
      while (ctx.escena.getObjectByName('manos')?.userData.version !== q && performance.now() - t < 20_000) await new Promise((r) => requestAnimationFrame(r));
      for (let k = 0; k < 3; k++) await new Promise((r) => requestAnimationFrame(r));
    }, otra);
    const cambio = await leer(page);
    expect(cambio.variante, 'la que hay al leer es la otra').toBe(otra);
    expect(Object.keys(cambio.porModelo!).sort()).toEqual(['baja|8958', 'media|21196']);
    for (const q of [calidad, otra]) expect(S.juzgarManos([cambio], true, q)).toMatchObject({ valido: false, motivo: expect.stringContaining(' y ') as unknown as string });
    await page.evaluate(async (q) => {
      const { ctx } = window.__juego!;
      ctx.ajustes.cambiar('calidad', q as never);
      const t = performance.now();
      while (ctx.escena.getObjectByName('manos')?.userData.version !== q && performance.now() - t < 20_000) await new Promise((r) => requestAnimationFrame(r));
    }, calidad);

    // Siguen en la escena, pero no se ven: lo sabe, porque cuenta lo que se dibuja y no lo que existe.
    await page.evaluate(() => {
      const raiz = window.__juego!.ctx.escena.getObjectByName('manos')!;
      for (const mano of raiz.children) mano.scale.setScalar(0.5);
      for (const mano of raiz.children) mano.traverse((o) => o.layers.set(5));
    });
    await leer(page);
    await page.waitForTimeout(2000);
    const ocultas = await leer(page);
    expect(ocultas.cuadros).toBeGreaterThan(0);
    expect(S.juzgarManos([bien, ocultas], true, calidad).motivo).toMatch(/^las manos solo se pintaron en el/);

    // Y se quitan a mitad de camino.
    await page.evaluate(() => window.__juego!.ctx.escena.getObjectByName('manos')!.removeFromParent());
    await leer(page);
    await page.waitForTimeout(1500);
    expect(S.juzgarManos([await leer(page)], true, calidad)).toMatchObject({ valido: false, motivo: 'no están las manos' });
  });
}

test('sin las manos: vale como la de referencia, y no como la otra', async ({ page }) => {
  test.setTimeout(180_000);
  const l = await entrar(page, false, 'baja');
  expect(S.juzgarArranque(l, false)).toMatchObject({ valido: true, motivo: null, variante: null, manos: null });
  expect(S.juzgarArranque(l, true).valido).toBe(false);
  await page.waitForTimeout(1500);
  const m = await leer(page).catch(() => null);
  // Sin paseo no hay cronómetro: eso falla y no se inventa. Con él, sí.
  expect(m).toBeNull();
  await page.evaluate(`(${S.PASEO})(${JSON.stringify(S.PASEOS['401'])})`);
  await page.waitForTimeout(2000);
  const conPaseo = await leer(page);
  expect(S.juzgarManos([conPaseo], false, 'baja')).toMatchObject({ valido: true, variante: null, pctCuadrosConManos: 0 });
  expect(S.juzgarManos([conPaseo], true, 'baja').motivo).toBe('no están las manos');
  expect(S.juzgarManos([conPaseo], undefined, 'baja').motivo).toBe('esta compilación no dice si lleva manos');
  expect(S.juzgarManos([conPaseo, null], false, 'baja').motivo).toBe('no hay sonda: no sé si se pintaron las manos');
});

test('un arranque a medias no se inventa: la sonda tarde, o las manos que no llegaron', () => {
  const l = { inicio: 5000, estados: [['cargando', 100], ['inicio', 5010], ['menu', 7100], ['jugando', 9500]], toques: [7000, 8000, 9000], jugable: 9900, manos: 10_400, primeras: { 'baja|8958': 1 }, modelo: { variante: 'baja', triangulos: 8958 }, pidioManos: 7200, manosListas: 8100, calidad: 'baja' };
  expect(S.juzgarArranque(l, true)).toMatchObject({
    valido: true, hastaInicioMs: 5000, gestoAMenuMs: 100, empezarAJugableMs: 900, deMaquinaMs: 1000, gestoAJugableMs: 2900,
    manos: { cargaMs: 900, gestoAPrimerDibujoMs: 3400, trasElPrimerCuadroMs: 500 },
  });
  expect(S.juzgarArranque({ ...l, inicio: null }, true)).toMatchObject({ valido: false, hastaInicioMs: null });
  expect(S.juzgarArranque({ ...l, toques: [] }, true).valido, 'la sonda llegó después de los toques').toBe(false);
  expect(S.juzgarArranque({ ...l, manos: null }, true).valido).toBe(false);
  expect(S.juzgarArranque({ ...l, jugable: null }, true).motivo).toMatch(/falta medir/);
  expect(S.juzgarArranque({ ...l, manosListas: 6700 }, true), 'listas antes de pedirlas').toMatchObject({ valido: false, motivo: 'dan negativo cargaMs' });
  expect(S.juzgarArranque({ ...l, primeras: { 'baja|21196': 1 }, modelo: { variante: 'baja', triangulos: 21_196 } }, true).motivo, 'dice baja, y es el otro modelo').toMatch(/triángulos/);
  expect(S.juzgarArranque({ ...l, primeras: { 'media|21196': 1 } }, true).motivo, 'el primer cuadro lo dibujó la otra').toMatch(/«media y baja»/);
});

test('las manos que tocaban, en el 95 % de los cuadros: sin redondear y sin contar las otras', () => {
  const lectura = (porModelo: Record<string, number>, cuadros = 10_000) => ({ cuadros, conManos: Object.values(porModelo).reduce((a, b) => a + b, 0), porModelo, variante: 'baja', triangulos: 8958 });
  expect(S.juzgarManos([lectura({ 'baja|8958': 9500 })], true, 'baja')).toMatchObject({ valido: true, pctCuadrosConManos: 95 });
  expect(S.juzgarManos([lectura({ 'baja|8958': 9496 })], true, 'baja')).toMatchObject({ valido: false, pctCuadrosConManos: 94.9, motivo: 'las manos solo se pintaron en el 94.9 % de los cuadros' });
  // 99 cuadros con el modelo de Media y el último con el de Baja: antes, 100 % de Baja.
  expect(S.juzgarManos([lectura({ 'media|21196': 99, 'baja|8958': 1 }, 100)], true, 'baja')).toMatchObject({ valido: false, pctCuadrosConManos: 1 });
  expect(S.juzgarManos([{ cuadros: 100, conManos: 100, variante: 'baja', triangulos: 8958 }], true, 'baja').motivo, 'una sonda vieja, que no los distingue').toMatch(/no dice qué modelo/);
  expect(S.juzgarManos([lectura({}, 0)], true, 'baja').motivo).toBe('no se dibujó ningún cuadro');
});

test('sin manos contra con manos: solo concluye con A-B-B-A, el mismo código, un APK de cada uno y temperaturas parecidas', () => {
  const H = (letra: string) => letra.repeat(64);
  const calor = (bateriaC: unknown, avisoTermico: unknown = 0) => [{ bateriaC, avisoTermico }];
  const corrida = (conManos: boolean, minuto: number, fps: number, otros: object = {}) => ({
    que: 'Paseo', fecha: `2026-12-30T10:${String(minuto).padStart(2, '0')}:00Z`, sesion: 's1', dispositivo: 'd1', etiqueta: conManos ? 'con' : 'sin', apk: H(conManos ? 'b' : 'a'), fuente: H('f'), conManos, motivo: null, termicos: calor(32), valores: { fps }, ...otros,
  });
  const una = (c: unknown[]) => S.comparar(c)[0];
  const buenas = [corrida(false, 0, 40), corrida(true, 10, 38), corrida(true, 20, 37.6), corrida(false, 30, 39.8)];
  expect(una(buenas)).toEqual({ que: 'Paseo', sesion: 's1', orden: 'ABBA', concluye: true, reparos: [], inconcluyentes: {}, valores: { fps: { sinManos: 39.9, conManos: 37.8, diferencia: -2.1, ruido: 0.4, seDistingue: true } } });
  // Una diferencia más chica que lo que cambia el mismo APK entre dos corridas no dice nada; y si cambia más que lo que hay que ver, tampoco.
  const revuelta = una([corrida(false, 0, 40), corrida(true, 10, 38), corrida(true, 20, 41), corrida(false, 30, 40)]);
  expect(revuelta.valores!.fps).toMatchObject({ ruido: 3, seDistingue: false });
  expect(revuelta.reparos.join()).toMatch(/«fps» cambia 3 entre corridas del mismo APK/);
  // El control de Codex: 0,1 de diferencia y 1 de variación. Ningún reparo, pero tampoco una conclusión, y lo dice.
  const control = [corrida(false, 0, 30), corrida(true, 10, 30.1), corrida(true, 20, 31.1), corrida(false, 30, 31)];
  expect(una(control)).toMatchObject({ concluye: false, reparos: [], inconcluyentes: { fps: 'las manos la cambian 0.1 y el mismo APK varía 1' } });
  // Las cuatro iguales sí concluyen: no cambió.
  expect(una(buenas.map((c) => ({ ...c, valores: { fps: 30 } })))).toMatchObject({ concluye: true, inconcluyentes: {} });
  // Una métrica que no decide se señala, y las que deciden siguen concluyendo. Una que falta, también se señala.
  const conOtra = una(buenas.map((c, i) => ({ ...c, valores: { ...c.valores, memoriaMB: [500, 505, 520, 515][i], graficosMB: i ? 90 : null } })));
  expect(conOtra).toMatchObject({ concluye: true, inconcluyentes: { memoriaMB: expect.stringContaining('varía 15') as unknown as string, graficosMB: 'falta en alguna corrida' }, valores: { graficosMB: null } });
  expect(una(buenas.map((c, i) => ({ ...c, valores: { fps: i ? c.valores.fps : NaN } }))).concluye, 'si falta la que decide, no').toBe(false);
  // Los mismos FPS, pero una corrida dibujó más chico.
  expect(una(buenas.map((c, i) => ({ ...c, valores: { ...c.valores, kilopixeles: i ? 211 : 119 } }))).reparos.join()).toMatch(/no dibujaron al mismo tamaño \(de 119 a 211 mil píxeles\)/);
  const reparo = (c: unknown[]) => una(c).reparos.join(' | ');
  expect(reparo([corrida(false, 0, 40), corrida(false, 10, 40), corrida(true, 20, 38), corrida(true, 30, 38)])).toMatch(/el orden fue AABB/);
  expect(reparo(buenas.slice(0, 2))).toMatch(/el orden fue AB:/);
  // Al revés también reparte el calor, pero no es lo que dice el plan (CX-47, R15).
  expect(una([corrida(true, 0, 38), corrida(false, 10, 40), corrida(false, 20, 39.8), corrida(true, 30, 37.6)])).toMatchObject({ orden: 'BAAB', concluye: false, reparos: [expect.stringContaining('A-B-B-A') as unknown as string] });
  expect(reparo([buenas[0], corrida(true, 10, 38, { apk: H('c') }), ...buenas.slice(2)])).toMatch(/más de una compilación/);
  expect(reparo([buenas[0], corrida(true, 10, 38, { fuente: H('e') }), ...buenas.slice(2)])).toMatch(/no salen del mismo código/);
  // Los datos que faltan se piden, aunque falten en todas por igual.
  for (const [falta, dice] of [
    [{ fuente: null }, /falta la huella del código/], [{ apk: null }, /falta la huella del APK/], [{ apk: H('a') }, /son el mismo APK/],
    [{ termicos: calor(null) }, /falta la temperatura/], [{ termicos: calor(undefined) }, /falta la temperatura/], [{ termicos: calor(NaN) }, /falta la temperatura/],
    [{ termicos: calor(0) }, /no es posible/], [{ termicos: calor(320) }, /no es posible/], [{ termicos: calor(34) }, /empezó caliente/],
    [{ termicos: calor(32, null) }, /falta el aviso térmico/], [{ termicos: calor(32, 0.5) }, /no es posible/], [{ termicos: calor(32, 1) }, /empezó con aviso térmico 1/],
    [{ termicos: undefined }, /falta la temperatura/], [{ termicos: [] }, /falta la temperatura/],
    [{ conManos: null }, /no dice si lleva manos/], [{ conManos: 'x' }, /no dice si lleva manos/], [{ conManos: 1 }, /no dice si lleva manos/], [{ fecha: null }, /no dice cuándo se hizo/], [{ fecha: 'ayer' }, /no dice cuándo se hizo/], [{ motivo: '' }, /no cuenta/],
    [{ fecha: buenas[0].fecha }, /la misma hora/],
    [{ dispositivo: null }, /no dicen en qué teléfono/], [{ sesion: null }, /no dicen de qué sesión/],
  ] as const) {
    const r = una(buenas.map((c) => ({ ...c, ...falta })));
    expect(r.reparos.join(' | ')).toMatch(dice);
    expect(r.concluye).toBe(false);
  }
  expect(reparo([...buenas.slice(0, 3), corrida(false, 30, 39.8, { dispositivo: 'd2' })])).toMatch(/no son del mismo teléfono/);
  // Dos tandas en la misma carpeta: cada una consigo misma. Media de una y media de otra no hacen una.
  expect(S.comparar([...buenas, ...buenas.map((c) => ({ ...c, sesion: 's2' }))]).map((r) => [r.sesion, r.orden, r.concluye])).toEqual([['s1', 'ABBA', true], ['s2', 'ABBA', true]]);
  expect(S.comparar(buenas.map((c, i) => ({ ...c, sesion: i < 2 ? 's1' : 's2' }))).map((r) => r.concluye)).toEqual([false, false]);
  expect(reparo([...buenas.slice(0, 3), corrida(false, 30, 39.8, { termicos: calor(29.5) })])).toMatch(/2.5 °C de diferencia/);
  expect(una([...buenas.slice(0, 3), corrida(false, 30, 39.8, { termicos: calor(30) })]).concluye, 'dos grados justos, sí').toBe(true);
  expect(reparo([...buenas.slice(0, 3), corrida(false, 30, 39.8, { termicos: calor(32, 1) })])).toMatch(/aviso térmico/);
  const rota = una([buenas[0], corrida(true, 10, 60, { motivo: 'no están las manos' }), ...buenas.slice(2)]);
  expect(rota.valores!.fps!.conManos, 'la que no vale no entra en la media').toBe(37.6);
  expect(rota.reparos.join()).toMatch(/no cuenta con de 10:10: no están las manos/);
  expect(una([buenas[0], buenas[3]])).toMatchObject({ valores: null });
});

const comparar = (archivos: unknown[]) => S.comparar(archivos.flatMap((a) => S.corridasDe(a)));
const deArranques = (archivos: unknown[]) => comparar(archivos).filter((r) => r.que.includes('arranque'));
const delPaseo = (archivos: unknown[]) => comparar(archivos).find((r) => r.que.startsWith('Paseo'))!;
/** Los cuatro archivos de arranques, o los cuatro paseos, de una tanda. */
const deEsos = (t: Archivo[], que: 'aperturas' | 'muestras') => t.filter((a) => a[que]);

test('una tanda completa y buena concluye en todo: si esto falla, lo que sigue no dice nada', () => {
  expect(comparar(tandaCompleta()).map((r) => [r.que, r.orden, r.concluye, r.reparos])).toEqual([
    ['Primer arranque, recién instalada, baja', 'ABBA', true, []], ['Los arranques siguientes, baja', 'ABBA', true, []], ['Paseo por piso1, baja, 5 min', 'ABBA', true, []],
  ]);
  expect(comparar(tandaCompleta('BAAB')).map((r) => [r.orden, r.concluye])).toEqual([['BAAB', false], ['BAAB', false], ['BAAB', false]]);
  expect(comparar(tandaCompleta('AB')).some((r) => r.concluye)).toBe(false);
  expect(comparar(tandaCompleta('ABBAABBA')).some((r) => r.concluye), 'dos tandas pegadas tampoco').toBe(false);
});

test('un arranque interrumpido no cuenta, aunque las aperturas que alcanzó a hacer estén bien', () => {
  const [r, p] = tandaCompleta();
  const motivos = (x: object) => S.corridasDe({ ...r, ...x }).map((c) => c.motivo);
  expect(S.corridasDe(r)).toMatchObject([
    { que: 'Primer arranque, recién instalada, baja', sesion: 's1', dispositivo: 'd1', motivo: null, valores: { deMaquinaMs: 1000 } },
    { que: 'Los arranques siguientes, baja', motivo: null },
  ]);
  expect(motivos({ interrumpida: 'La página se cerró', termino: undefined, aperturas: r.aperturas!.slice(0, 2) })).toEqual(['La página se cerró', 'La página se cerró']);
  // Cerraron la ventana del PC: nadie alcanzó a escribir que se interrumpió. O se interrumpió con un error sin mensaje: antes, contaba.
  for (const interrumpida of [undefined, '']) expect(motivos({ termino: undefined, interrumpida })).toEqual(['la corrida no terminó', 'la corrida no terminó']);
  expect(S.corridasDe(p)).toMatchObject([{ motivo: null, termicos: [{ bateriaC: 27, avisoTermico: 0 }], valores: { fps: 32, kilopixeles: 180, memoriaMB: 500 } }]);
  expect(S.corridasDe({ ...p, termino: undefined })[0].motivo).toBe('la corrida no terminó');
  expect(S.corridasDe({ ...p, termicoAntes: { bateriaC: null, avisoTermico: 0 } })[0].motivo).toBe('falta la temperatura al empezar');
  for (const roto of [{ ...r, aperturas: undefined }, { ...r, muestras: p.muestras }, {}]) expect(S.corridasDe(roto)[0].motivo, 'ni una cosa ni la otra, o las dos').toMatch(/ a la vez|no trae/);
});

test('las doce aperturas, una por una: con una sola mala no concluye ninguno de los arranques (CX-47, R15: 132 controles)', () => {
  const cambios: Array<[cambio: Partial<Apertura>, dice: string]> = [
    // Los tres de Codex R15.
    [{ termico: { bateriaC: null, avisoTermico: 0 } }, 'falta la temperatura al empezar'],
    [{ termico: { bateriaC: 35, avisoTermico: 0 } }, 'empezó caliente (35 °C'],
    [{ termico: { bateriaC: 27, avisoTermico: 2 } }, 'empezó con aviso térmico 2'],
    // Fresca y sin aviso, pero a tres grados de las demás.
    [{ termico: { bateriaC: 30, avisoTermico: 0 } }, 'empezaron con 3 °C de diferencia (máximo 2)'],
    // Y lo demás que trae cada una.
    [{ termico: undefined }, 'falta la temperatura al empezar'],
    [{ termico: { bateriaC: 27, avisoTermico: null } }, 'falta el aviso térmico al empezar'],
    [{ deMaquinaMs: null }, 'falta medir deMaquinaMs'],
    [{ hastaInicioMs: NaN, gestoAMenuMs: -5 }, 'falta medir hastaInicioMs, gestoAMenuMs'],
    [{ valido: false, motivo: 'no están las manos' }, 'no están las manos'],
    [{ valido: undefined }, 'no se comprobó'],
    [{ estreno: undefined }, 'no dice si era la primera'],
  ];
  let controles = 0;
  for (let bloque = 0; bloque < 4; bloque++) for (let k = 0; k < 3; k++) for (const [cambio, dice] of cambios) {
    const t = tandaCompleta();
    const suyo = deEsos(t, 'aperturas')[bloque];
    Object.assign(suyo.aperturas![k], cambio);
    const donde = `bloque ${bloque + 1}, apertura ${k + 1}: ${dice}`;
    const r = deArranques(t);
    expect(r.map((x) => x.concluye), donde).toEqual([false, false]);
    for (const x of r) expect(x.reparos.join(' | '), donde).toContain(dice.startsWith('empezaron') ? dice : `apertura ${k + 1}: ${dice}`);
    if (!dice.startsWith('empezaron')) expect(S.corridasDe(suyo).every((c) => c.motivo && Object.keys(c.valores).length === 0), 'ni siquiera saca la mediana').toBe(true);
    controles++;
  }
  expect(controles).toBe(132);
});

test('las doce aperturas juntas, y cada bloque con su primera y dos más (CX-47, R16)', () => {
  const con = (cambiar: (bloques: Archivo[]) => void) => {
    const t = tandaCompleta();
    cambiar(deEsos(t, 'aperturas'));
    return deArranques(t);
  };
  const grados = (r: ReturnType<typeof comparar>) => r.map((x) => [x.concluye, x.reparos]);
  // Cada estreno a 27 °C y las demás a 31: por separado, cada fila se veía pareja.
  const calientes = (estreno: number, otras: number) => con((b) => b.forEach((r) => r.aperturas!.forEach((a) => (a.termico = { bateriaC: a.estreno ? estreno : otras, avisoTermico: 0 }))));
  const cuatro = ['empezaron con 4 °C de diferencia (máximo 2)'];
  expect(grados(calientes(27, 31))).toEqual([[false, cuatro], [false, cuatro]]);
  expect(grados(calientes(31, 27))).toEqual([[false, cuatro], [false, cuatro]]);
  expect(calientes(27, 29).map((x) => x.concluye), 'dos grados justos, sí').toEqual([true, true]);
  expect(calientes(27, 29.1).map((x) => x.concluye)).toEqual([false, false]);
  // Un grado más en cada bloque: entre un bloque y el siguiente parece poco; de punta a punta son tres.
  expect(con((b) => b.forEach((r, i) => r.aperturas!.forEach((a) => (a.termico = { bateriaC: 27 + i, avisoTermico: 0 })))).map((x) => x.concluye)).toEqual([false, false]);

  // El estreno, primero y solo uno.
  for (const [van, dice] of [[[false, false, true], 'otra, otra, primera'], [[false, true, false], 'otra, primera, otra'], [[true, true, false], 'primera, primera, otra'], [[false, false, false], 'otra, otra, otra'], [[true, true, true], 'primera, primera, primera']] as const)
    for (const cual of [0, 1, 2, 3]) {
      const r = con((b) => b[cual].aperturas!.forEach((a, k) => (a.estreno = van[k])));
      expect(r.map((x) => x.concluye), dice).toEqual([false, false]);
      for (const x of r) expect(x.reparos.join()).toContain(`las aperturas fueron «${dice}» y el plan pide «primera, otra, otra»`);
    }
  // La cantidad: falta una, sobra una (en un bloque o en todos), o no se sabe cuántas eran.
  const cantidad = (cuales: number[], cambiar: (r: Archivo) => void) => con((b) => cuales.forEach((i) => cambiar(b[i])));
  const sinUna = (r: Archivo) => void r.aperturas!.pop();
  const conOtra = (r: Archivo) => void r.aperturas!.push(structuredClone(r.aperturas![2]));
  const alDia = (r: Archivo) => void (r.vecesPedidas = r.aperturas!.length);
  expect(cantidad([1], sinUna)[1].reparos.join()).toContain('se pidieron 3 aperturas y hay 2');
  for (const cuales of [[1], [0, 1, 2, 3]]) for (const mover of [sinUna, conOtra]) {
    expect(cantidad(cuales, mover).map((x) => x.concluye)).toEqual([false, false]);
    expect(cantidad(cuales, (r) => { mover(r); alDia(r); }).map((x) => x.concluye), 'aunque diga que eran esas').toEqual([false, false]);
    expect(cantidad(cuales, (r) => delete r.vecesPedidas).map((x) => x.concluye)).toEqual([false, false]);
  }
  // `conManos`, sí o no: con otra cosa el bloque ponía su letra en el orden y se quedaba por fuera del promedio.
  for (const raro of [null, undefined, 'x', 'false', 0, 1, -1]) for (const cual of [0, 1, 2, 3]) {
    const t = tandaCompleta();
    for (const a of t.slice(cual * 2, cual * 2 + 2)) a.compilacion.ficha.conManos = raro;
    expect(comparar(t).map((x) => x.concluye), `conManos = ${JSON.stringify(raro)} en el bloque ${cual + 1}`).toEqual([false, false, false]);
  }
});

test('el paseo se vuelve a juzgar con sus muestras: sin comprobar, a medias o contradictorio no concluye (CX-47, R16)', () => {
  for (const cual of [0, 1, 2, 3]) for (const [cambiar, dice] of [
    [(r) => delete r.recorrido, 'no se comprobó el recorrido'],
    [(r) => (r.recorrido = { valido: false, motivo: 'se trabó 2 veces' }), 'se trabó 2 veces'],
    [(r) => (r.recorrido = { motivo: null }), 'no se comprobó el recorrido'],
    [(r) => delete r.manos, 'no se comprobaron las manos'],
    [(r) => (r.valida = false), 'dice que vale y también que no'],
    [(r) => (r.lugar = 'azotea'), 'no dice por dónde fue el paseo'],
    // El resumen dice que sí, y las muestras que no.
    [(r) => r.muestras!.forEach((m) => (m.vuelta = 0)), 'no completó ni una vuelta'],
    [(r) => (r.muestras![4].metros = r.muestras![3].metros), 'casi sin moverse'],
    [(r) => (r.muestras![4].atascos = 1), 'se trabó una vez'],
    [(r) => delete r.muestras![4].metros, 'faltan datos del recorrido'],
    [(r) => delete r.muestras![4].manos, 'no hay sonda'],
    // Los de Codex R17. Los cuadros se cuentan dos veces: si una muestra no cuadra, el porcentaje de manos no se puede creer.
    [(r) => (r.muestras![5].manos = { cuadros: 0, conManos: 0, porModelo: {} }), 'en la muestra 6 se cronometraron 900 cuadros y la sonda de las manos contó 0'],
    [(r) => ((r.muestras![5].manos as S.Lectura).cuadros = 901), 'la sonda de las manos contó 901'],
    // El aviso severo que solo vio la lectura de la muestra (CX-50), y el que falta.
    [(r) => (r.muestras![5].avisoTermico = 3), 'aviso térmico severo (3) durante el paseo'],
    [(r) => (r.muestras![10].avisoTermico = 6), 'aviso térmico severo (6) durante el paseo'],
    [(r) => (r.muestras![5].avisoTermico = null), 'falta el aviso térmico en alguna muestra'],
    // Vueltas sin puntos que las sostengan.
    [(r) => r.muestras!.forEach((m) => (m.puntos = 0)), 'los puntos no cuadran con las vueltas'],
    [(r) => (r.muestras![5].puntos = 24), 'los puntos no cuadran con las vueltas'],
    [(r) => (r.muestras![10].vuelta = 4), 'los puntos no cuadran con las vueltas'],
    [(r) => (r.muestras![5].haciaPunto = 15), 'los puntos no cuadran con las vueltas'],
    [(r) => Object.assign(r.muestras![5], { vuelta: 1, puntos: 15, haciaPunto: 0 }), 'los puntos no cuadran con las vueltas'],
    [(r) => (r.lugar = '402'), 'los puntos no cuadran con las vueltas'],
    [(r) => (r.muestras![4].calidadEfectiva = 'media'), 'no estuvo todo el tiempo jugando en «baja»'],
    [(r) => (r.muestras![4].estado = 'pausa'), 'no estuvo todo el tiempo jugando en «baja»'],
    [(r) => r.muestras!.pop(), 'el total no sale de sus muestras'],
    [(r) => ((r.total as Record<string, number>).fps = 45), 'el total no sale de sus muestras'],
    [(r) => ((r.total as Record<string, number>)['pct>50ms'] = 0), 'el total no sale de sus muestras'],
    [(r) => (r.minutosPedidos = 12), 'midió 5.2 minutos de 12'],
    [(r) => (r.calidad = 'auto'), 'no se puede comparar en «auto»'],
  ] as Array<[(r: Archivo) => unknown, string]>) {
    const t = tandaCompleta();
    const suyo = deEsos(t, 'muestras')[cual];
    cambiar(suyo);
    expect(S.corridasDe(suyo)[0].motivo, `bloque ${cual + 1}`).toContain(dice);
    expect(comparar(t).filter((x) => x.que.startsWith('Paseo')).some((x) => x.concluye), dice).toBe(false);
    expect(deArranques(t).map((x) => x.concluye), 'los arranques son otra medición').toEqual([true, true]);
  }
  // Y los cuatro paseos, a no más de dos grados entre sí.
  const t = tandaCompleta();
  deEsos(t, 'muestras').forEach((r, i) => (r.termicoAntes = { bateriaC: i === 2 ? 30 : 27, avisoTermico: 0 }));
  expect(delPaseo(t)).toMatchObject({ concluye: false, reparos: ['empezaron con 3 °C de diferencia (máximo 2)'] });
});

test('una carga que dura menos que nada no sirve, en ninguna de las seis aperturas con manos (CX-47, R17)', () => {
  for (const bloque of [1, 2]) for (let k = 0; k < 3; k++) for (const cual of ['cargaMs', 'gestoAPrimerDibujoMs', 'trasElPrimerCuadroMs']) {
    const t = tandaCompleta();
    const manos = deEsos(t, 'aperturas')[bloque].aperturas![k].manos as Record<string, number>;
    manos[cual] = 0;
    expect(deArranques(t).map((x) => x.concluye), 'cero sí puede ser').toEqual([true, true]);
    manos[cual] = -500;
    for (const x of deArranques(t)) expect([x.concluye, x.reparos.join()]).toEqual([false, expect.stringContaining(`apertura ${k + 1}: dan negativo ${cual}`)]);
  }
});

test('la memoria a medias no da ningún número, y no tumba lo demás (R17)', () => {
  for (const [cambio, faltan] of [
    [{ totalMB: null }, 1], [{ totalMB: undefined }, 1], [{ totalMB: 0 }, 1], [{ totalMB: 'x' }, 1],
    // El total sin la página (o sin la app): parecía que gastaba la mitad.
    [{ renderizadorMB: null, totalMB: 200 }, 1], [{ appMB: 0, totalMB: 300 }, 1], [{ totalMB: 200 }, 1], [{ renderizadorMB: null, totalMB: 200 }, 11],
  ] as Array<[Record<string, unknown>, number]>) for (const cual of [0, 1, 2, 3]) {
    const t = tandaCompleta();
    deEsos(t, 'muestras')[cual].muestras!.slice(0, faltan).forEach((m) => Object.assign(m, cambio));
    const r = delPaseo(t);
    expect([r.concluye, r.reparos], 'los FPS no dependen de la memoria').toEqual([true, []]);
    expect(r.valores!.memoriaMB, JSON.stringify(cambio)).toBeNull();
    expect(r.inconcluyentes.memoriaMB).toBe(`medida a medias en ${faltan} de 11 muestras`);
    expect(r.valores!.fps).not.toBeNull();
  }
  expect(delPaseo(tandaCompleta()).valores!.memoriaMB).toMatchObject({ sinManos: 500, conManos: 500 });
});

test('la parada térmica: cualquier lectura severa, o que falte, cierra la app y para (CX-50), sin teléfono', () => {
  const lectura = (avisoTermico: unknown, bateriaC: unknown = 41) => ({ bateriaC, avisoTermico });
  for (const [aviso, para] of [[0, null], [1, null], [2, null], [3, /severo \(3, batería 41 °C\)/], [4, /severo/], [6, /severo/], [null, /Perdí el celular/], [undefined, /Perdí el celular/], [NaN, /Perdí el celular/], ['3', /Perdí el celular/]] as Array<[unknown, RegExp | null]>) {
    let cerradas = 0;
    const anotadas: unknown[] = [];
    const vigilar = S.vigilante(() => lectura(aviso), () => void cerradas++);
    if (para) expect(() => vigilar((t) => void anotadas.push(t)), String(aviso)).toThrow(para);
    else expect(vigilar((t) => void anotadas.push(t))).toEqual(lectura(aviso));
    expect(cerradas, String(aviso)).toBe(para ? 1 : 0);
    expect(anotadas, 'se anota también la que obliga a parar').toEqual([lectura(aviso)]);
  }
  expect(S.paradaTermica()).toMatch(/Perdí el celular/);
  // Y la herramienta no lee la temperatura por su cuenta mientras hay algo corriendo. Las lecturas directas que quedan son con la app cerrada
  // (antes de empezar, después de descansar y al final) y la de `revisar`, que no mide.
  const fuente = readFileSync(new URL('../../herramientas/android/medirAndroid.mjs', import.meta.url), 'utf8');
  const cuerpo = (nombre: string) => fuente.split(new RegExp(String.raw`^async function ${nombre}\(`, 'm'))[1].split(/^}/m)[0];
  for (const nombre of ['arranques', 'medir', 'funciones']) expect(cuerpo(nombre), nombre).not.toContain('estadoTermico(');
  for (const nombre of ['arranques', 'medir', 'soloViajes', 'funciones', 'reposar']) expect(cuerpo(nombre), nombre).toContain('vigilarTemperatura(');
  expect(cuerpo('medir')).toContain('vigilarTemperatura((t) => Object.assign(m, t))');
});

test('cada dato de los archivos, dañado: o no concluye, o es de los que no entran en la cuenta', () => {
  test.setTimeout(120_000);
  // Lo que no decide nada: nombres, lo que se anota para mirarlo después y lo que se vuelve a calcular. Lo que no esté aquí tiene que tumbar
  // la comparación al faltar o al traer otra cosa: si la herramienta anota un dato nuevo, hay que decidir en cuál de los dos lados va.
  const DE_AMBOS = String.raw`compilacion\.(etiqueta|guion|ficha\.(etiqueta|webSha256))`;
  const LIBRES = {
    // El calor de los arranques es el de cada apertura, no el de antes de empezar.
    arranque: new RegExp(String.raw`^(${DE_AMBOS}|termicoAntes(\..+)?|aperturas\.#\.(ventanaMs|paginaHastaInicioMs|etapas(\..+)?|gestoAJugableMs|termico\.(bateriaPct|enchufado)))$`),
    Paseo: new RegExp(String.raw`^(${DE_AMBOS}|carga|dispositivo|arranque(\..+)?|termicoAntes\.(bateriaPct|enchufado)|(muestras\.#|total)\.(msP\d\d|msMax|pct>(34|100)ms|tironesPorMin)|muestras\.#\.(seg|fps|puertasReabiertas|calidadPedida|resolucion|bateriaC|bateriaPct|enchufado|\w+MB|manos\.variante)|recorrido\.(vueltas|puntosDeControl|metros)|manos\.(llevaManos|variante|triangulosDelModelo|pctCuadrosConManos))$`),
  };
  const hojas = (o: unknown, p: string[] = []): string[][] => (o && typeof o === 'object' ? Object.entries(o).filter(([k]) => p.at(-1) !== 'muestras' || ['0', '5', '10'].includes(k)).flatMap(([k, v]) => [[...p, k], ...hojas(v, [...p, k])]) : []);
  type Caja = Record<string, unknown>;
  const danos: Record<string, (d: Caja, k: string) => void> = {
    borrado: (d, k) => (Array.isArray(d) ? void d.splice(Number(k), 1) : void delete d[k]), nulo: (d, k) => void (d[k] = null), 'de otro tipo': (d, k) => void (d[k] = typeof d[k] === 'number' ? 'x' : -1),
  };
  const buena = tandaCompleta();
  const corridas = buena.map((a) => S.corridasDe(a));
  const pasan = new Set<string>();
  let probados = 0;
  // Un bloque de cada clase (el primer B), y los cuatro a la vez: un dato que falta en todos por igual tampoco puede pasar.
  for (const [de, es] of [[2, 'arranque'], [3, 'Paseo']] as const) for (const p of hojas(buena[de])) for (const [dano, danar] of Object.entries(danos)) for (const cuales of [[de], [0, 2, 4, 6].map((i) => i + (de % 2))]) {
    const van = corridas.map((c, i) => {
      if (!cuales.includes(i)) return c;
      const a = structuredClone(buena[i]);
      const caja = p.slice(0, -1).reduce<unknown>((o, k) => (o as Caja | undefined)?.[k], a) as Caja | undefined;
      if (caja) danar(caja, p.at(-1)!);
      return S.corridasDe(a);
    });
    probados++;
    const campo = p.map((k) => (/^\d+$/.test(k) ? '#' : k)).join('.');
    // `motivo` es nulo cuando todo está bien: borrarlo o dejarlo nulo no cambia nada.
    const daIgual = LIBRES[es].test(campo) || (campo.endsWith('.motivo') && dano !== 'de otro tipo');
    if (!daIgual && S.comparar(van.flat()).some((r) => r.que.includes(es) && r.concluye)) pasan.add(`${es}: ${campo}, ${dano}`);
  }
  expect(probados).toBeGreaterThan(1000);
  expect([...pasan]).toEqual([]);
});
