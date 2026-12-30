// LO QUE MIDE EL TELÉFONO, COMPROBADO AQUÍ (CX-47, M31): los mismos guiones que medirAndroid.mjs mete en la página
// (herramientas/android/sondas.mjs), en el juego real y en este navegador. Los tiempos y los FPS de este PC no dicen nada del teléfono:
// lo que vigilo es que cada tiempo sea lo que dice ser, que se sepa qué manos se pintaron, y que una corrida sin las que tocan NO valga.
// Los controles de Codex R14 (M33) están aquí tal como él los corrió: el modelo que cambia a mitad de camino, el 94,96 % que se
// redondeaba a 95, la diferencia más chica que lo que varía el mismo APK, los datos que faltan y los arranques interrumpidos.
// Los de R15 (M34) también: una sola apertura de doce sin temperatura, caliente o con aviso térmico, y el orden del plan al revés.
import { expect, test, type Page } from '@playwright/test';
import * as S from '../../herramientas/android/sondas.mjs';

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
const leer = async (page: Page): Promise<S.Lectura> => ((await page.evaluate(`(${S.LEER})()`)) as { manos: S.Lectura }).manos;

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
    const bien = await leer(page);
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

test('un arranque interrumpido no cuenta, aunque las aperturas que alcanzó a hacer estén bien', () => {
  const apertura = (estreno: boolean) => ({ estreno, valido: true, motivo: null, desdeElIconoMs: 9000, hastaInicioMs: 7000, gestoAMenuMs: 100, empezarAJugableMs: 900, deMaquinaMs: 1000, manos: null, termico: { bateriaC: 30, avisoTermico: 0 } });
  const r = { fecha: '2026-12-30T10:00:00Z', sesion: 's1', dispositivoSesion: 'd1', calidad: 'baja', vecesPedidas: 3, termino: true, compilacion: { etiqueta: 'sin', apkSha256: 'a'.repeat(64), ficha: { fuenteSha256: 'f'.repeat(64), conManos: false } }, aperturas: [apertura(true), apertura(false), apertura(false)] };
  const motivos = (x: object) => S.corridasDe({ ...r, ...x }).map((c) => c.motivo);
  expect(S.corridasDe(r)).toMatchObject([
    { que: 'Primer arranque, recién instalada, baja', sesion: 's1', dispositivo: 'd1', motivo: null, valores: { deMaquinaMs: 1000 } },
    { que: 'Los arranques siguientes, baja', motivo: null },
  ]);
  expect(motivos({ interrumpida: 'La página se cerró', termino: undefined, aperturas: r.aperturas.slice(0, 2) })).toEqual(['La página se cerró', 'La página se cerró']);
  // Cerraron la ventana del PC: nadie alcanzó a escribir que se interrumpió.
  expect(motivos({ termino: undefined })).toEqual(['la corrida no terminó', 'la corrida no terminó']);
  const paseo = { ...r, aperturas: undefined, lugar: 'piso1', minutosPedidos: 5, muestras: [{ lienzo: '600x300', totalMB: 500, graficosMB: 90 }], total: { fps: 40 }, recorrido: { motivo: null }, manos: { motivo: null }, termicoAntes: { bateriaC: 30, avisoTermico: 0 } };
  expect(S.corridasDe(paseo)).toMatchObject([{ motivo: null, termicos: [{ bateriaC: 30, avisoTermico: 0 }], valores: { fps: 40, kilopixeles: 180, memoriaMB: 500 } }]);
  expect(S.corridasDe({ ...paseo, termino: undefined })[0].motivo).toBe('la corrida no terminó');
  expect(S.corridasDe({ ...paseo, termicoAntes: { bateriaC: null, avisoTermico: 0 } })[0].motivo).toBe('falta la temperatura al empezar');
});

test('cada apertura se mira por separado, antes de la mediana: una mala entre doce basta para no concluir (CX-47, R15)', () => {
  const H = (letra: string) => letra.repeat(64);
  type Apertura = Record<string, unknown>;
  const apertura = (estreno: boolean): Apertura => ({ estreno, valido: true, motivo: null, desdeElIconoMs: 9000, hastaInicioMs: 7000, gestoAMenuMs: 100, empezarAJugableMs: 900, deMaquinaMs: 1000, termico: { bateriaC: 27, avisoTermico: 0 } });
  // Los cuatro archivos que escribe una tanda, tal como los deja la herramienta.
  const tanda = (orden = 'ABBA') => [...orden].map((x, i) => ({
    fecha: `2026-12-30T10:${i}0:00Z`, sesion: 's1', dispositivoSesion: 'd1', calidad: 'baja', vecesPedidas: 3, termino: true,
    compilacion: { etiqueta: x === 'B' ? 'con' : 'sin', apkSha256: H(x.toLowerCase()), ficha: { fuenteSha256: H('f'), conManos: x === 'B' } }, aperturas: [apertura(true), apertura(false), apertura(false)],
  }));
  const comparar = (archivos: unknown[]) => S.comparar(archivos.flatMap((a) => S.corridasDe(a)));
  const siguientes = (archivos: unknown[]) => comparar(archivos).find((r) => r.que === 'Los arranques siguientes, baja')!;
  expect(comparar(tanda()).map((r) => [r.que, r.orden, r.concluye, r.reparos])).toEqual([['Primer arranque, recién instalada, baja', 'ABBA', true, []], ['Los arranques siguientes, baja', 'ABBA', true, []]]);

  // Cambia solo la tercera apertura del primer B: la mediana y la primera del grupo siguen igual de bien.
  const tercera = (cambio: Apertura) => {
    const t = tanda();
    Object.assign(t[1].aperturas[2], cambio);
    return t;
  };
  for (const [cambio, dice] of [
    // Los tres de Codex.
    [{ termico: { bateriaC: null, avisoTermico: 0 } }, 'apertura 3: falta la temperatura al empezar'],
    [{ termico: { bateriaC: 35, avisoTermico: 0 } }, 'apertura 3: empezó caliente (35 °C'],
    [{ termico: { bateriaC: 27, avisoTermico: 2 } }, 'apertura 3: empezó con aviso térmico 2'],
    // Y lo demás que trae cada una.
    [{ termico: undefined }, 'apertura 3: falta la temperatura al empezar'],
    [{ termico: { bateriaC: 27, avisoTermico: null } }, 'apertura 3: falta el aviso térmico al empezar'],
    [{ deMaquinaMs: null }, 'apertura 3: falta medir deMaquinaMs'],
    [{ hastaInicioMs: NaN, gestoAMenuMs: -5 }, 'apertura 3: falta medir hastaInicioMs, gestoAMenuMs'],
    [{ valido: false, motivo: 'no están las manos' }, 'apertura 3: no están las manos'],
    [{ valido: undefined }, 'apertura 3: no se comprobó'],
    [{ estreno: undefined }, 'apertura 3: no dice si era la primera'],
  ] as const) {
    const r = siguientes(tercera(cambio));
    expect(r.concluye, dice).toBe(false);
    expect(r.reparos.join(' | ')).toContain(dice);
    expect(S.corridasDe(tercera(cambio)[1]).every((c) => c.motivo && Object.keys(c.valores).length === 0), 'ni siquiera saca la mediana').toBe(true);
  }
  // Fresca y sin aviso, pero a tres grados de las demás: también es la tercera, no la primera del grupo.
  expect(siguientes(tercera({ termico: { bateriaC: 30, avisoTermico: 0 } }))).toMatchObject({ concluye: false, orden: 'ABBA', reparos: ['empezaron con 3 °C de diferencia (máximo 2)'] });

  // La cantidad: falta una, no se sabe cuántas eran, o un bloque pidió otras.
  const sinUna = tanda();
  sinUna[1].aperturas.pop();
  expect(siguientes(sinUna).reparos.join()).toContain('se pidieron 3 aperturas y hay 2');
  expect(siguientes(tanda().map((a) => ({ ...a, vecesPedidas: undefined })))).toMatchObject({ concluye: false, valores: null });
  const conOtra = tanda();
  conOtra[1].aperturas.push(apertura(false));
  conOtra[1].vecesPedidas = 4;
  expect(siguientes(conOtra)).toMatchObject({ concluye: false, reparos: ['unas corridas tienen más aperturas que otras'] });
  expect(siguientes(tanda('BAAB'))).toMatchObject({ orden: 'BAAB', concluye: false });
});
