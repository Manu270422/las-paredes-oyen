// Lo que la historia tiene cerrado, también está cerrado para ella (B3, D-008 y D-025), en el juego real. Lo que vigilo:
// 1) en todos los pisos, las zonas declaradas en el mapa son exactamente las que no se alcanzan caminando sin llaves;
// 2) APARECER: ni al azar ni por el guion sale adentro del 402 cerrado (ni en el cuarto tapiado), con cuerpo o de silueta;
// 3) PASAR: no abre ni atraviesa una puerta con llave; una ruta calculada antes deja de valer si algo se cerró;
// 4) LLEGAR: si el ruido o el jugador están adentro, espera del otro lado, y si no me oye se cansa;
// 5) el clímax del 402 sigue ocurriendo aunque la partida cargue adentro con la puerta cerrada, y no le da la llave;
// 6) abierta con su llave, todo vuelve a ser como en cualquier cuarto.
// El juego corre a paso fijo, sin esperar el reloj: son las mismas reglas de siempre, más rápido.
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

interface Interno {
  bucle: { detener(): void };
  actualizarJuego(dt: number): void;
  cargarDesdePunto(datos: unknown): void;
}
interface Ella {
  camino: Array<{ gx: number; gy: number }>;
  navegacion: unknown;
}

declare global {
  interface Window {
    __zona: {
      /** Avanzo el juego estos segundos, o hasta que se cumpla algo. Devuelve si se cumplió. */
      avanzar(segundos: number, hasta?: () => boolean): boolean;
      en(cuartos: readonly string[]): boolean;
      camino(): Array<{ gx: number; gy: number }>;
    };
  }
}

const C402 = ['sala402', 'dormitorio402', 'cuarto402'];

test.describe('Lo que está cerrado, está cerrado para ella', () => {
  test.describe.configure({ mode: 'parallel' });
  let page: Page;
  let errores: string[];

  test.beforeEach(async ({ browser }, info) => {
    errores = [];
    const contexto = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: { width: 960, height: 540 } });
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
    await page.evaluate(() => {
      const J = window.__juego as unknown as Interno;
      const { ctx } = window.__juego!;
      J.bucle.detener();
      window.__zona = {
        avanzar(segundos, hasta = () => false) {
          for (let t = 0; t < segundos; t += 0.05) {
            if (window.__juego!.estado !== 'jugando') return false;
            J.actualizarJuego(0.05);
            if (hasta()) return true;
          }
          return false;
        },
        en: (cuartos) => cuartos.includes(ctx.nivel.habitacionEn(ctx.entidad.posicion.x, ctx.entidad.posicion.z)?.id ?? ''),
        camino: () => (ctx.entidad as unknown as Ella).camino,
      };
      // Con la historia avanzada: ya encontró su primer encuentro y tiene permiso de salir.
      for (const b of ['leyo:orden_trabajo', 'medido:401', 'encuentro_pasillo', 'medido:403', 'leyo:nota_escritorio', 'telefono401:llamaron']) ctx.progreso.marcarSilencioso(b);
      ctx.entidad.puedeManifestarse = true;
    });
  });

  test.afterEach(async () => {
    await page.context().close();
    expect(errores, 'errores de consola').toEqual([]);
  });

  test('en cada piso, lo que no se alcanza sin llaves es justo lo que el mapa declara cerrado', async () => {
    const pisos = await page.evaluate(async () => {
      const { PISOS } = (await import(/* @vite-ignore */ '/src/pisos/catalogo.ts' as string)) as typeof import('../../src/pisos/catalogo');
      const { Rejilla } = (await import(/* @vite-ignore */ '/src/mundo/Rejilla.ts' as string)) as typeof import('../../src/mundo/Rejilla');
      return PISOS.map((piso) => {
        const m = piso.mapa;
        const r = new Rejilla(m.rejilla);
        const clave = (x: number, y: number) => y * 1000 + x;
        const conLlave = new Set(m.puertas.filter((d) => d.llave).map((d) => clave(d.x, d.y)));
        const inicio = m.puntosControl[piso.puntoInicial];
        const pisables: Array<[number, number]> = [];
        for (let y = 0; y < r.alto; y++) for (let x = 0; x < r.ancho; x++) if (r.esTransitable(x, y) && !r.esPortal(x, y)) pisables.push([x, y]);
        const lejos = ([x, y]: [number, number]) => Math.hypot(x + 0.5 - inicio.x, y + 0.5 - inicio.y);
        const cola = [[...pisables].sort((a, b) => lejos(a) - lejos(b))[0]];
        const vistas = new Set(cola.map(([x, y]) => clave(x, y)));
        while (cola.length > 0) {
          const [x, y] = cola.pop()!;
          for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
            if (!r.esTransitable(a, b) || r.esPortal(a, b) || conLlave.has(clave(a, b)) || vistas.has(clave(a, b))) continue;
            vistas.add(clave(a, b));
            cola.push([a, b]);
          }
        }
        const cuarto = (x: number, y: number) => m.habitaciones.find((h) => x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1)?.id;
        const inalcanzables = new Set(pisables.filter(([x, y]) => !vistas.has(clave(x, y)) && !r.esPuerta(x, y)).map(([x, y]) => cuarto(x, y) ?? `(${x}, ${y})`));
        const alcanzables = new Set(pisables.filter(([x, y]) => vistas.has(clave(x, y))).map(([x, y]) => cuarto(x, y)));
        const declaradas = (m.zonasCerradas ?? []).flatMap((z) => z.cuartos);
        return { id: piso.id, inalcanzables: [...inalcanzables].sort(), declaradas: [...declaradas].sort(), aMedias: declaradas.filter((d) => alcanzables.has(d)) };
      });
    });
    expect(pisos.map((p) => p.id)).toEqual(['piso4', 'piso3', 'piso2', 'piso1']);
    for (const p of pisos) {
      expect(p.declaradas, p.id).toEqual(p.inalcanzables);
      expect(p.aMedias, p.id).toEqual([]);
    }
    expect(pisos[0].declaradas).toEqual(['cuarto402', 'dormitorio402', 'sala402']);
  });

  test('con el 402 cerrado no aparece adentro, ni con cuerpo ni de silueta; abierto con su llave, sí puede', async () => {
    const v = await page.evaluate((cuartos) => {
      const { ctx } = window.__juego!;
      const { entidad, nivel, jugador } = ctx;
      const C = 1.3;
      const puerta = nivel.puertas.find((p) => p.cerradaConLlave)!;
      const dentro = (p: { x: number; z: number } | null) => p !== null && cuartos.includes(nivel.habitacionEn(p.x, p.z)?.id ?? '');
      // Desde cada lugar del piso donde puedo hacer ruido, ¿dónde sale?
      const salidas = (): { veces: number; adentro: number } => {
        let veces = 0;
        let adentro = 0;
        for (let x = 5; x <= 27; x += 2) {
          for (const y of [2, 6.5, 8.5, 10.5]) {
            if (!nivel.rejilla.esTransitable(Math.floor(x), Math.floor(y))) continue;
            jugador.teletransportar(x + 0.5, y, 180);
            window.__zona.avanzar(0.05);
            const p = entidad.buscarPuntoSalida(jugador.posicion.x, jugador.posicion.z, ctx, 5, 6);
            if (p) veces++;
            if (dentro(p)) adentro++;
          }
        }
        return { veces, adentro };
      };
      const cerrado = salidas();
      jugador.teletransportar(14.5, 10.5, 180);
      window.__zona.avanzar(0.05);
      const pedida = entidad.manifestar(12.5 * C, 13.5 * C, ctx);
      const sinCuerpo = [entidad.fisica, entidad.modelo.raiz.visible, String(entidad.estado)];
      const enMuro = entidad.manifestar(14.5 * C, 9.5 * C, ctx);
      const enPuerta = entidad.manifestar(puerta.centro.x, puerta.centro.z, ctx);
      // Abierta como la abre el jugador.
      ctx.progreso.agregarObjeto('llave_402');
      nivel.interactuables.find((i) => i.id === puerta.id)!.interactuar(ctx);
      window.__zona.avanzar(2);
      const bandera = ctx.progreso.tiene(`abierta:${puerta.id}`);
      const abierto = salidas();
      jugador.teletransportar(6, 10.5, 90);
      const ahora = entidad.manifestar(12.5 * C, 13.5 * C, ctx);
      return { cerrado, pedida, sinCuerpo, enMuro, enPuerta, bandera, abierto, ahora };
    }, C402);
    expect(v.cerrado.veces, 'sí encuentra por dónde salir').toBeGreaterThan(20);
    expect(v.cerrado.adentro).toBe(0);
    expect(v.pedida).toBe(false);
    expect(v.sinCuerpo).toEqual([false, false, 'paredes']);
    expect([v.enMuro, v.enPuerta]).toEqual([false, false]);
    expect(v.bandera).toBe(true);
    expect(v.abierto.adentro, 'ya abierto, es un cuarto más').toBeGreaterThan(0);
    expect(v.ahora).toBe(true);
  });

  test('cazándome no abre la puerta con llave: se queda del otro lado y, aunque me oiga respirar, al rato se va', async () => {
    const v = await page.evaluate((cuartos) => {
      const { ctx } = window.__juego!;
      const { entidad, nivel, jugador } = ctx;
      const Z = window.__zona;
      const C = 1.3;
      const puerta = nivel.puertas.find((p) => p.cerradaConLlave)!;
      ctx.director.bloquear(200);
      // La partida cargó adentro (el punto de control del apagón), con la llave en la mano y la puerta sin abrir.
      jugador.teletransportar(14.5, 13.4, 0);
      Z.avanzar(0.2);
      // Un ruido adentro la acerca, sin pasar.
      entidad.manifestar(20.5 * C, 10.5 * C, ctx);
      entidad.memoria.registrarRuido(12.5 * C, 13.5 * C, 0.6, ctx.programador.ahora, null, { origen: 'entorno', causa: 'otro' });
      entidad.cambiarEstado('investigando', ctx);
      const llego = Z.avanzar(14, () => Math.hypot(entidad.posicion.x - 12.5 * C, entidad.posicion.z - 10.5 * C) < 0.6);
      entidad.cambiarEstado('paredes', ctx);
      // Y yo adentro, cazándome.
      const salio = entidad.manifestar(18.5 * C, 10.5 * C, ctx);
      const ruta = entidad.irHacia(jugador.posicion.x, jugador.posicion.z, ctx);
      const cerca = entidad.acercarse(jugador.posicion.x, jugador.posicion.z, ctx);
      const fin = Z.camino().at(-1);
      entidad.cazar('otro', ctx);
      let adentro = false;
      let minimo = Infinity;
      let espero = false;
      const inicio = ctx.programador.ahora;
      const seCanso = Z.avanzar(40, () => {
        adentro ||= Z.en(cuartos);
        minimo = Math.min(minimo, entidad.distanciaAlJugador(ctx));
        espero ||= entidad.estado === 'cazando' && entidad.velocidadActual === 0 && !entidad.avisando;
        return entidad.estado !== 'cazando' && entidad.estado !== 'investigando';
      });
      const tardo = ctx.programador.ahora - inicio;
      const despues = { conLlave: puerta.cerradaConLlave, abierta: puerta.abierta, adentro, seCanso, tardo, espero, vivo: window.__juego!.estado, minimo };
      return { salio, ruta, cerca, fin, despues, llego, sigueCerrada: puerta.cerradaConLlave && !puerta.abierta };
    }, C402);
    expect(v).toMatchObject({ salio: true, ruta: false, cerca: false, fin: { gx: 14, gy: 10 }, llego: true, sigueCerrada: true });
    expect(v.despues).toMatchObject({ conLlave: true, abierta: false, adentro: false, seCanso: true, espero: true, vivo: 'jugando' });
    expect(v.despues.minimo, 'nunca más cerca que la puerta').toBeGreaterThan(2);
    expect(v.despues.tardo, 'espera, pero no me asedia para siempre').toBeLessThan(39);
  });

  test('una ruta calculada antes no vale después: se cierra con llave a mitad de camino, o la historia la abre', async () => {
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const { entidad, nivel, jugador } = ctx;
      const Z = window.__zona;
      const C = 1.3;
      ctx.director.bloquear(200);
      ctx.progreso.agregarObjeto('llave_402');
      const puerta = nivel.puertas.find((p) => p.cerradaConLlave)!;
      const llave = puerta.llave;
      // Abierta: el camino la cruza. La cierro con llave cuando ella ya viene.
      puerta.desbloquear();
      jugador.teletransportar(9.5, 14.5, 0);
      Z.avanzar(0.1);
      entidad.manifestar(18.5 * C, 10.5 * C, ctx);
      const ruta = entidad.irHacia(12.5 * C, 13.5 * C, ctx);
      const cruza = Z.camino().some((c) => c.gx === puerta.gx && c.gy === puerta.gy);
      const camina = (segundos: number): string => {
        let r = '';
        for (let t = 0; t < segundos && r !== 'llego' && r !== 'sin-camino'; t += 0.05) r = entidad.avanzar(0.05, 1.6, ctx);
        return r;
      };
      camina(1);
      puerta.llave = llave;
      const seDetuvo = camina(12);
      const donde = { gx: nivel.rejilla.aCelda(entidad.posicion.x), gy: nivel.rejilla.aCelda(entidad.posicion.z), camino: entidad.tieneCamino, abierta: puerta.abierta, conLlave: puerta.cerradaConLlave };
      // La abre el jugador con su llave mientras ella espera afuera: la ruta aparece sola.
      entidad.cazar('otro', ctx);
      Z.avanzar(2);
      const esperaba = nivel.rejilla.aCelda(entidad.posicion.z);
      nivel.interactuables.find((i) => i.id === puerta.id)!.interactuar(ctx);
      const entro = Z.avanzar(9, () => Z.en(['sala402']) || window.__juego!.estado !== 'jugando') || window.__juego!.estado !== 'jugando';
      // Otro plano: ningún camino del de antes.
      if (window.__juego!.estado === 'jugando') entidad.cambiarEstado('paredes', ctx);
      entidad.manifestar(18.5 * C, 10.5 * C, ctx);
      entidad.irHacia(6.5 * C, 10.5 * C, ctx);
      const antes = entidad.tieneCamino;
      entidad.cambiarRejilla(nivel.rejilla);
      return { ruta, cruza, seDetuvo, donde, esperaba, entro, cambio: [antes, entidad.tieneCamino] };
    });
    expect(v).toEqual({
      ruta: true,
      cruza: true,
      seDetuvo: 'sin-camino',
      donde: { gx: 14, gy: 10, camino: false, abierta: false, conLlave: true },
      esperaba: 10,
      entro: true,
      cambio: [true, false],
    });
  });

  test('el clímax ocurre aunque cargue adentro con la puerta cerrada, y ella no la abre para irse', async () => {
    const v = await page.evaluate((cuartos) => {
      const { ctx } = window.__juego!;
      const { entidad, nivel, jugador } = ctx;
      const Z = window.__zona;
      for (const b of ['tablero_activado', 'apagon_pasillo']) ctx.progreso.marcarSilencioso(b);
      ctx.progreso.agregarObjeto('llave_402');
      ctx.director.bloquear(200);
      const puerta = nivel.puertas.find((p) => p.cerradaConLlave)!;
      const medir = nivel.puntosMedicion.find((p) => p.apartamento === '402')!;
      const { x, z } = medir.objeto.position;
      jugador.teletransportar(x / 1.3, z / 1.3, 0);
      Z.avanzar(0.3);
      // Sin la escena, ni con el jugador adentro.
      const porquesi = entidad.manifestar(9.5 * 1.3, 12.5 * 1.3, ctx);
      ctx.bus.emit('ruido', { x, z, intensidad: 0.9, origen: 'entorno', causa: 'otro' });
      let azar = false;
      Z.avanzar(12, () => (azar ||= entidad.fisica && Z.en(cuartos)));
      if (entidad.fisica) entidad.cambiarEstado('paredes', ctx);
      jugador.respiracion.reiniciar?.();
      ctx.grabadora.iniciarMedicion(medir, ctx);
      const aparece = Z.avanzar(3, () => entidad.fisica);
      const adentro = Z.en(cuartos);
      // Se va: por adentro, sin tocar la puerta.
      ctx.grabadora.cancelarMedicion(ctx, null);
      entidad.cambiarEstado('retirada', ctx);
      let salio = false;
      Z.avanzar(16, () => {
        salio ||= entidad.fisica && !Z.en([...cuartos]) && nivel.rejilla.aCelda(entidad.posicion.z) < 12;
        return !entidad.fisica;
      });
      return { porquesi, azar, aparece, adentro, salio, conLlave: puerta.cerradaConLlave, abierta: puerta.abierta };
    }, C402);
    expect(v).toEqual({ porquesi: false, azar: false, aparece: true, adentro: true, salio: false, conLlave: true, abierta: false });
  });

  test('en el Piso 3 tampoco sale en el cuarto tapiado', async () => {
    await page.evaluate(() => (window.__juego as unknown as { bucle: { iniciar(): void } }).bucle.iniciar());
    await page.keyboard.press('F8');
    await page.getByRole('button', { name: 'Junta las hojas del cuaderno de Andrés, el niño del 302' }).click();
    await page.waitForFunction(() => window.__juego?.estado === 'jugando' && window.__juego.ctx.piso.id === 'piso3');
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const { entidad, jugador, nivel } = ctx;
      const cuarto = nivel.habitacionPorId('servicio')!;
      // Pegado al muro que lo tapia.
      jugador.teletransportar(27.5, 10.5, 90);
      await window.__piloto!.esperarJuego(0.3);
      const centro = { x: ((cuarto.x0 + cuarto.x1 + 1) / 2) * 1.3, z: ((cuarto.y0 + cuarto.y1 + 1) / 2) * 1.3 };
      const salidas = [1.5, 3, 5].map((d) => entidad.buscarPuntoSalida(centro.x, centro.z, ctx, d, 8)).filter((p) => p !== null);
      return { salidas: salidas.map((p) => nivel.habitacionEn(p.x, p.z)?.id), pedida: entidad.manifestar(centro.x, centro.z, ctx), fisica: entidad.fisica };
    });
    expect(v.salidas.length).toBeGreaterThan(0);
    expect(v.salidas).not.toContain('servicio');
    expect([v.pedida, v.fisica]).toEqual([false, false]);
  });
});
