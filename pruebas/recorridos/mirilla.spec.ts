// LA MIRILLA (M25), en el juego real. Lo que vigilo:
// 1) se mira y casi siempre no hay nada; se sale en el acto (E, un paso, agacharse) y no queda nada cambiado;
// 2) mi cuerpo sigue detrás de la puerta: ahí respira, ahí lo oyen y desde ahí se mide la distancia. Mirar no la trae, no
//    la mueve y no la deja aparecer delante del vidrio; si está en el pasillo, se la ve donde de verdad está;
// 3) nada me retiene: me suelta si la puerta se mueve, si me caza, si cargo; y solo se puede con la puerta cerrada;
// 4) tocan una vez, una voz pide que no mire, y lo que hay frente a la puerta no está al abrir. Nada de eso hace ruido;
// 5) con ella afuera o la historia pendiente no tocan; y si algo así empieza a la mitad, se callan;
// 6) las rarezas son pocas, una vez cada una por partida, y la primera mirada nunca trae ninguna;
// 7) con los dedos y sin posprocesado (Baja) funciona igual.
import { expect, test, type Browser, type BrowserContextOptions, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

interface MirillaVista {
  id: string;
  mirando: number;
  puerta: { hermetica: boolean; abrir(como: string): void; fijarInstantaneo(abierta: boolean): void };
  frente(lejos: number, altura: number): { x: number; y: number; z: number };
  puntoInteraccion(destino: unknown): { x: number; y: number; z: number };
  interactuar(ctx: unknown): void;
}

declare global {
  interface Window {
    __mir: {
      /** La mirilla del 401. */
      m: MirillaVista;
      /** Lo que ocurre detrás de las puertas. */
      d: { mirada: { que: string; t: number } | null; cosa: { visible: boolean; position: { x: number; z: number } }; invita: unknown };
      quieta: boolean;
      /** Me paro por dentro, a tantos metros de la hoja, mirando la mirilla (o de espaldas a ella). */
      junto(metros: number, deEspaldas?: boolean): Promise<void>;
      mirar(): Promise<boolean>;
      apurar(cual: string): void;
      hasta(condicion: () => boolean, segundos: number): Promise<boolean>;
      dichos: string[];
      oidos: string[];
      ruidos: Array<{ x: number; z: number; causa: string }>;
    };
  }
}

async function abrir(browser: Browser, baseURL: string | undefined, errores: string[], opciones: BrowserContextOptions = {}): Promise<Page> {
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
  await instalarPiloto(page);
  await page.evaluate(() => {
    const { ctx } = window.__juego!;
    const P = window.__piloto!;
    const m = ctx.nivel.mirillas.find((x) => x.id === 'mirilla:p401') as unknown as MirillaVista;
    window.setInterval(() => {
      ctx.director.bloquear(5);
      if (!window.__mir.quieta) return;
      ctx.entidad.puedeManifestarse = false;
      if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
    }, 100);
    const dichos: string[] = [];
    const oidos: string[] = [];
    const ruidos: Array<{ x: number; z: number; causa: string }> = [];
    ctx.bus.on('subtitulo', (s) => void dichos.push(s.texto));
    ctx.bus.on('sonido-relevante', (s) => void oidos.push(s.descripcion));
    ctx.bus.on('ruido', (r) => void ruidos.push({ x: r.x, z: r.z, causa: r.causa }));
    window.__mir = {
      m,
      d: ctx.nivel.recuerdos!.todos.find((r) => r.id === 'mirilla') as unknown as Window['__mir']['d'],
      quieta: true,
      dichos,
      oidos,
      ruidos,
      async junto(metros, deEspaldas = false) {
        const p = m.frente(-metros, 0);
        ctx.jugador.teletransportar(p.x / 1.3, p.z / 1.3, 0);
        await P.esperarJuego(0.25);
        const ojo = m.puntoInteraccion(ctx.jugador.posicion.clone());
        P.mirarA(deEspaldas ? 2 * p.x - ojo.x : ojo.x, ojo.y, deEspaldas ? 2 * p.z - ojo.z : ojo.z);
        await P.esperarJuego(0.15);
      },
      async mirar() {
        await window.__mir.junto(0.8);
        await P.pulsar('KeyE');
        return window.__mir.hasta(() => m.mirando > 0.5, 3);
      },
      apurar: (cual) => ctx.nivel.recuerdos!.apurar('mirilla', ctx, cual),
      async hasta(condicion, segundos) {
        const fin = ctx.programador.ahora + segundos;
        while (!condicion() && ctx.programador.ahora < fin && window.__juego!.estado === 'jugando') await P.esperarReal(15);
        return condicion();
      },
    };
    ctx.linterna.encendida = true;
    // Fija: en Auto, una máquina cargada baja a Baja a mitad de la prueba, y ahí la lente no curva y abarca menos.
    ctx.ajustes.cambiar('calidad', 'media');
  });
  return page;
}

test.describe('La mirilla', () => {
  // Cada una abre su partida: pueden ir a la vez.
  test.describe.configure({ mode: 'parallel' });
  let page: Page;
  let errores: string[];

  test.beforeEach(() => {
    errores = [];
  });

  test.afterEach(async () => {
    await page.context().close();
    expect(errores, 'errores de consola').toEqual([]);
  });

  test('miro, veo el pasillo vacío, y salgo en el acto por cualquier camino sin que quede nada cambiado', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const J = window.__juego!;
      const { ctx } = J;
      const P = window.__piloto!;
      const M = window.__mir;
      const { camara, jugador } = ctx;
      const lente = ctx.renderizador.efectos.lente;
      // Mis ojos respecto a mi cuerpo: quien sale con «atrás» ya va caminando en ese mismo fotograma.
      const foto = () => ({
        x: camara.position.x - jugador.posicion.x,
        y: camara.position.y,
        z: camara.position.z - jugador.posicion.z,
        yaw: jugador.yaw,
        pitch: jugador.pitch,
        fov: camara.fov,
        cuerpo: jugador.posicion.clone(),
        reloj: ctx.programador.ahora,
      });
      const vueltas: Array<Record<string, unknown>> = [];
      for (const codigo of ['KeyE', 'KeyS', 'KeyA', 'KeyC', 'KeyE', 'KeyD']) {
        await M.junto(0.8);
        const enfocado = J.interaccion.enfocado?.id;
        const texto = J.interaccion.enfocado?.texto(ctx);
        const antes = foto();
        const cuerpo = { x: jugador.posicion.x, z: jugador.posicion.z };
        await P.pulsar('KeyE');
        const miro = await M.hasta(() => M.m.mirando > 0.6, 3);
        const cuarto = ctx.nivel.habitacionEn(camara.position.x, camara.position.z)?.id;
        const adentro = { mira: lente.mira, fov: camara.fov, salir: J.interaccion.enfocado?.texto(ctx), que: M.d.mirada?.que, sinLuz: ctx.linterna.iluminando };
        const movido = Math.hypot(jugador.posicion.x - cuerpo.x, jugador.posicion.z - cuerpo.z);
        // Cuento los fotogramas desde que aprieto la tecla hasta que vuelvo a mis ojos.
        const alSalir = foto();
        P.sostener(codigo);
        let fotogramas = 0;
        while (jugador.refugio && fotogramas < 30) {
          await new Promise((r) => requestAnimationFrame(r));
          fotogramas++;
        }
        const d = foto();
        P.soltar(codigo);
        const lejos = Math.hypot(d.x - antes.x, d.y - antes.y, d.z - antes.z);
        const camino = d.cuerpo.distanceTo(alSalir.cuerpo);
        const deMas = camino - (d.reloj - alSalir.reloj) * 1.9;
        const giro = Math.abs(d.yaw - antes.yaw) + Math.abs(d.pitch - antes.pitch);
        await P.esperarJuego(0.7);
        vueltas.push({ codigo, enfocado, texto, miro, cuarto, ...adentro, movido, fotogramas, lejos, camino, deMas, giro, fovAfuera: d.fov - antes.fov, resto: { mira: lente.mira, velo: lente.velo, tapa: lente.mancha.fuerza, adaptacion: ctx.renderizador.adaptacion, agachado: jugador.agachado } });
        if (jugador.agachado) await P.pulsar('KeyC');
      }
      return { vueltas, dichos: M.dichos, ruidos: M.ruidos.filter((r) => r.causa !== 'pasos' && r.causa !== 'respiracion') };
    });
    for (const w of v.vueltas) {
      const caso = JSON.stringify(w);
      expect(w.enfocado, caso).toBe('mirilla:p401');
      expect(w.miro, caso).toBe(true);
      expect(w.cuarto, caso).toBe('pasillo');
      // La linterna se queda conmigo; el pasillo se ve por la lente.
      expect(w, caso).toMatchObject({ mira: 1, texto: 'Mirar por la mirilla', salir: 'Dejar de mirar', sinLuz: false, que: 'nada' });
      expect(w.fov as number, caso).toBeGreaterThan(90);
      expect(w.movido as number, caso).toBeLessThan(0.02);
      expect(w.fotogramas as number, caso).toBeLessThanOrEqual(3);
      expect(w.lejos as number, caso).toBeLessThan(0.12);
      // Y mi cuerpo no saltó a ninguna parte: como mucho, lo que se camina en ese rato.
      expect(w.deMas as number, caso).toBeLessThan(0.03);
      expect(w.giro as number, caso).toBeLessThan(0.03);
      expect(Math.abs(w.fovAfuera as number), caso).toBeLessThan(1);
      // Ni siquiera agachado: agacharse solo me aparta.
      expect(w.resto, caso).toEqual({ mira: 0, velo: 0, tapa: 0, adaptacion: 1, agachado: false });
    }
    expect(v.ruidos).toEqual([]);
  });

  test('mi cuerpo sigue detrás de la puerta, y mirar no la trae: si está en el pasillo, se la ve donde está', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const M = window.__mir;
      const { jugador, camara, entidad } = ctx;
      await M.mirar();
      // Las rarezas, una tras otra: ella ni se entera.
      const aparecio: boolean[] = [];
      for (const cual of ['sombra', 'golpes', 'prendida', 'tapada']) {
        jugador.dejarRefugio();
        M.apurar(cual);
        await M.mirar();
        await M.hasta(() => entidad.fisica, 5);
        aparecio.push(entidad.fisica || entidad.estado !== 'paredes');
      }
      // Lo que respiro sale de donde estoy yo, no de donde miro.
      M.ruidos.length = 0;
      jugador.estres = 1;
      await M.hasta(() => M.ruidos.some((r) => r.causa === 'respiracion'), 6);
      const aire = M.ruidos.find((r) => r.causa === 'respiracion');
      const delCuerpo = aire ? Math.hypot(aire.x - jugador.posicion.x, aire.z - jugador.posicion.z) : -1;
      const delOjo = aire ? Math.hypot(aire.x - camara.position.x, aire.z - camara.position.z) : -1;
      jugador.estres = 0;
      // ¿Por dónde podría salir ella, pidiéndole que sea justo ahí delante? Nunca donde lo estoy viendo.
      const f = M.m.frente(0.65, 0);
      const delante: Array<{ x: number; z: number; aLaVista: boolean }> = [];
      for (const lado of [0, -1.3, 1.3, -2.6, 2.6]) {
        const s = entidad.buscarPuntoSalida(f.x + lado, f.z, ctx, 0, 3);
        if (!s) continue;
        const p = camara.position.clone().set(s.x, 1.2, s.z).project(camara);
        delante.push({ ...s, aLaVista: ctx.nivel.habitacionEn(s.x, s.z)?.id === 'pasillo' && Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1 });
      }
      // Y si está ahí, está: con su cuerpo y en su sitio. La distancia se cuenta desde mí, no desde el ojo.
      M.quieta = false;
      const g = M.m.frente(1, 0);
      const puesta = entidad.manifestar(g.x + 0.6, g.z, ctx);
      entidad.pausaSalida = 5;
      entidad.cambiarEstado('investigando', ctx);
      await P.esperarJuego(0.4);
      /** ¿Cae dentro del círculo? Curva, la lente llega hasta su ángulo; en Baja, hasta donde deja ver la máscara. */
      const seVe = () => {
        const eje = camara.getWorldDirection(camara.position.clone());
        const ella = camara.position.clone().set(entidad.posicion.x, 1.4, entidad.posicion.z).sub(camara.position);
        const medio = (camara.fov * Math.PI) / 360;
        return eje.angleTo(ella) < (ctx.renderizador.curvaLente ? medio - 0.01 : Math.atan(0.94 * Math.tan(medio)));
      };
      const r = {
        aparecio, delCuerpo, delOjo, delante, puesta,
        fisica: entidad.fisica,
        corrida: Math.hypot(entidad.posicion.x - g.x - 0.6, entidad.posicion.z - g.z),
        aLaVista: seVe(),
        distancia: entidad.distanciaAlJugador(ctx),
        delCuerpoAElla: Math.hypot(entidad.posicion.x - jugador.posicion.x, entidad.posicion.z - jugador.posicion.z),
        mirando: M.m.mirando > 0,
        curva: ctx.renderizador.curvaLente,
      };
      // En Baja, igual: es lo que verá un celular modesto.
      ctx.ajustes.cambiar('calidad', 'baja');
      await M.hasta(() => !ctx.renderizador.curvaLente, 10);
      entidad.pausaSalida = 5;
      await P.esperarJuego(0.3);
      const enBaja = { aLaVista: seVe(), curva: ctx.renderizador.curvaLente, mirando: M.m.mirando > 0, fisica: entidad.fisica };
      M.quieta = true;
      return { ...r, enBaja };
    });
    const caso = JSON.stringify(v);
    expect(v.aparecio, caso).toEqual([false, false, false, false]);
    expect(v.delCuerpo, caso).toBeGreaterThanOrEqual(0);
    expect(v.delCuerpo, caso).toBeLessThan(0.3);
    expect(v.delOjo, caso).toBeGreaterThan(0.4);
    expect(v.delante.filter((d) => d.aLaVista), caso).toEqual([]);
    expect(v, caso).toMatchObject({ puesta: true, fisica: true, aLaVista: true, mirando: true, curva: true });
    expect(v.enBaja, caso).toEqual({ aLaVista: true, curva: false, mirando: true, fisica: true });
    expect(v.corrida, caso).toBeLessThan(0.05);
    expect(v.distancia, caso).toBeCloseTo(v.delCuerpoAElla, 1);
  });

  test('se siente mirada solo si su cuerpo cae dentro del círculo, en Media, en Baja, en una ventana angosta y si la calidad cambia mirando (CX-34)', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    // Tres formas de pantalla: la de siempre, la de un celular apaisado y una ventana más alta que ancha.
    for (const [width, height] of [[1280, 720], [960, 432], [576, 720]] as const) {
      await page.setViewportSize({ width, height });
      const casos = await page.evaluate(async () => {
        const J = window.__juego! as unknown as Window['__juego'] & { actualizarJuego(dt: number): void; bucle: { detener(): void; iniciar(): void } };
        const { ctx } = J!;
        const M = window.__mir;
        const mirilla = M.m as unknown as { lado: number; frente(lejos: number, altura: number): { x: number; z: number }; interactuar(c: unknown): void };
        const { entidad, jugador, camara, renderizador } = ctx;
        const v = camara.position.clone();
        ctx.ajustes.cambiar('movimientoCabeza', false);
        // Encendidas y sin que ella las haga parpadear: aquí se mide lo que se ve, no la luz.
        for (const lampara of ctx.nivel.lamparas.filter((l) => l.id.startsWith('pasillo'))) {
          lampara.fijarEstado('encendida');
          lampara.interferir = () => undefined;
        }
        const paso = (n: number) => {
          for (let i = 0; i < n; i++) {
            ctx.director.bloquear(5);
            J!.actualizarJuego(1 / 60);
          }
        };
        const calidad = async (cual: 'media' | 'baja') => {
          ctx.ajustes.cambiar('calidad', cual);
          await M.hasta(() => renderizador.curvaLente === (cual === 'media'), 10);
          await window.__piloto!.esperarReal(120);
        };
        /** Dónde se dibuja de verdad, punto por punto de su cuerpo: 0 el centro del círculo, 1 su borde, más de 1 afuera. */
        const masAdentro = () => {
          const alto = 1 / camara.projectionMatrix.elements[5];
          let mejor = Infinity;
          camara.updateWorldMatrix(true, false);
          entidad.modelo.raiz.updateMatrixWorld(true);
          entidad.modelo.raiz.traverse((o) => {
            const malla = o as unknown as { isMesh?: boolean; geometry: { attributes: { position: { count: number } } }; matrixWorld: never; getVertexPosition(i: number, d: typeof v): typeof v };
            if (!malla.isMesh) return;
            for (let i = 0; i < malla.geometry.attributes.position.count; i++) {
              malla.getVertexPosition(i, v).applyMatrix4(malla.matrixWorld).applyMatrix4(camara.matrixWorldInverse);
              if (v.z > -0.01) continue;
              const [x, y] = [v.x / -v.z, v.y / -v.z];
              const lejos = Math.hypot(x, y);
              if (Math.abs(x) > alto * camara.aspect || Math.abs(y) > alto) continue;
              const r = renderizador.curvaLente ? Math.atan(lejos) / 1.06 : lejos / (0.94 * alto);
              // Curvada, lo de los lados se aprieta hacia el centro; aun así puede salirse de una ventana angosta.
              if (((r * Math.abs(x)) / lejos) * 0.47 * 2 <= camara.aspect) mejor = Math.min(mejor, r);
            }
          });
          return mejor;
        };
        /** La pongo ahí y miro hacia ese lado: ¿en qué paso decide irse? (null: en 110, nunca). `cambio`: baja la calidad a mitad. */
        const probar = async (x: number, z: number, lado: number, cambio = false) => {
          entidad.reiniciar(26, 8, ctx);
          mirilla.lado = lado;
          paso(2);
          entidad.manifestar(x, z, ctx);
          entidad.cambiarEstado('acechando', ctx);
          let seFue: number | null = null;
          let r = Infinity;
          for (let i = 1; i <= 110 && seFue === null; i++) {
            if (cambio && i === 60) await calidad('baja');
            paso(1);
            if (i % 20 === 0) r = Math.min(r, masAdentro());
            if (entidad.estado !== 'acechando') seFue = i;
          }
          return { lado: +lado.toFixed(2), r: +r.toFixed(2), seFue };
        };
        J!.bucle.detener();
        M.quieta = false;
        entidad.puedeManifestarse = false;
        await calidad('media');
        const lejos = { x: 12.5 * 1.3, z: 10.5 * 1.3 };
        const frente = mirilla.frente(1, 0);
        const salida: Record<string, Array<{ lado: number; r: number; seFue: number | null }>> = {};
        for (const cual of ['media', 'baja'] as const) {
          await calidad(cual);
          jugador.dejarRefugio();
          const q = mirilla.frente(-0.8, 0);
          jugador.teletransportar(q.x / 1.3, q.z / 1.3, 0);
          paso(6);
          mirilla.interactuar(ctx);
          paso(50);
          salida[cual] = [];
          for (const lado of [0, 0.13, 0.215, 0.29, 0.42, 0.52, -0.42]) salida[cual].push(await probar(lejos.x, lejos.z, lado));
          salida[`${cual} de frente`] = [await probar(frente.x, frente.z, 0)];
        }
        await calidad('media');
        paso(2);
        salida['cambia mirando'] = [await probar(lejos.x, lejos.z, 0.5, true)];
        await calidad('media');
        jugador.dejarRefugio();
        entidad.reiniciar(26, 8, ctx);
        M.quieta = true;
        J!.bucle.iniciar();
        return salida;
      });
      const caso = `${width}×${height} ${JSON.stringify(casos)}`;
      for (const [cual, filas] of Object.entries(casos)) {
        for (const f of filas) {
          // Entera fuera del círculo: no la vi, y ella lo sabe. Con el cuerpo bien adentro: 1,4 s y se va.
          if (f.r >= 1) expect(f.seFue, `${cual} ${caso}`).toBeNull();
          else if (f.r < 0.75 && cual !== 'cambia mirando') expect(f.seFue, `${cual} ${caso}`).not.toBeNull();
        }
      }
      expect(casos['media de frente'][0].seFue, caso).not.toBeNull();
      expect(casos['baja de frente'][0].seFue, caso).not.toBeNull();
      // Lo de Codex: con la imagen curvada y con la máscara, girando hacia ella sin que llegue a asomar.
      expect(casos.media.find((f) => f.lado === 0.22 || f.lado === 0.21), caso).toMatchObject({ seFue: null });
      expect(casos.baja.find((f) => f.lado === 0.42), caso).toMatchObject({ seFue: null });
      // La lente la enseñaba y la máscara ya no: lo que llevaba mirándola se le pasa.
      if (width > height) expect(casos.media.find((f) => f.lado === 0.52)!.seFue, caso).not.toBeNull();
      expect(casos['cambia mirando'][0].seFue, caso).toBeNull();
    }
  });

  test('me suelta sola: la puerta que se abre, ella que me caza, cargar la partida; y abierta no se puede', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const J = window.__juego! as unknown as Window['__juego'] & { cargarDesdePunto(p: null): void; pausar?(): void };
      const { ctx } = J;
      const P = window.__piloto!;
      const M = window.__mir;
      const { jugador, entidad } = ctx;
      const lente = ctx.renderizador.efectos.lente;
      const fovMio = ctx.camara.fov;
      const suelta = async (que: () => void) => {
        const miraba = await M.mirar();
        que();
        let fotogramas = 0;
        while (jugador.refugio && fotogramas < 30) {
          await new Promise((r) => requestAnimationFrame(r));
          fotogramas++;
        }
        await P.esperarReal(80);
        return { miraba, fotogramas, mira: lente.mira, fov: Math.abs(ctx.camara.fov - fovMio) < 12, adentro: ctx.nivel.habitacionEn(ctx.camara.position.x, ctx.camara.position.z)?.id !== 'pasillo' };
      };
      const puerta = await suelta(() => M.m.puerta.abrir('normal'));
      await P.esperarJuego(1.2);
      await M.junto(0.8);
      const abierta = J.interaccion.enfocado?.id ?? null;
      M.m.puerta.fijarInstantaneo(false);
      const caza = await suelta(() => {
        M.quieta = false;
        entidad.cazar('ruido' as never, ctx);
      });
      await M.junto(0.8);
      const cazando = entidad.estado === 'cazando' ? (J.interaccion.enfocado?.id ?? null) : 'ya no caza';
      M.quieta = true;
      entidad.reiniciar(26, 8, ctx);
      await P.esperarJuego(0.3);
      const carga = await suelta(() => J.cargarDesdePunto(null));
      return { puerta, abierta, caza, cazando, carga, estado: J.estado };
    });
    const caso = JSON.stringify(v);
    for (const s of [v.puerta, v.caza, v.carga]) {
      expect(s, caso).toMatchObject({ miraba: true, mira: 0, fov: true, adentro: true });
      expect(s.fotogramas, caso).toBeLessThanOrEqual(3);
    }
    expect(v.abierta, caso).not.toBe('mirilla:p401');
    expect(v.cazando, caso).not.toBe('mirilla:p401');
    expect(v.estado, caso).toBe('jugando');
  });

  test('tocan, una voz pide que no mire, y si miro hay algo; al abrir, no está. Ocurre una sola vez y no hace ruido', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const M = window.__mir;
      const def = ctx.piso.mapa.recuerdos!.mirilla!;
      const banderas: string[] = [];
      ctx.bus.on('bandera', (b) => void banderas.push(b.nombre));
      const objetivo = ctx.progreso.objetivoActual()?.id;
      // En medio de la sala, de espaldas a la puerta.
      await M.junto(3.2, true);
      M.ruidos.length = 0;
      M.apurar('visita');
      const golpes = await M.hasta(() => M.oidos.includes(def.visita.golpes), 5);
      const antesDeHablar = M.dichos.includes(def.visita.voz!);
      const hablo = await M.hasta(() => M.dichos.includes(def.visita.voz!), 6);
      const invita = await M.hasta(() => M.d.invita !== null, 9);
      const oculta = M.d.cosa.visible;
      const miro = await M.mirar();
      await P.esperarJuego(1.4);
      const cosa = M.d.cosa.position;
      const f = M.m.frente(def.frente.lejos, 0);
      const vista = { que: M.d.mirada?.que, visible: M.d.cosa.visible, enSuSitio: Math.hypot(cosa.x - f.x, cosa.z - f.z) < 0.02, cuarto: ctx.nivel.habitacionEn(cosa.x, cosa.z)?.id };
      await P.pulsar('KeyE');
      await P.esperarJuego(0.2);
      const alApartarme = M.d.cosa.visible;
      const reproche = await M.hasta(() => M.dichos.includes(def.visita.despues!), 9);
      const cuando = M.dichos.lastIndexOf(def.visita.despues!) > M.dichos.lastIndexOf(def.visita.voz!);
      M.m.puerta.abrir('normal');
      await P.esperarJuego(1.2);
      const alAbrir = M.d.cosa.visible;
      M.m.puerta.fijarInstantaneo(false);
      // Otra vez encerrado, un buen rato: no vuelven.
      await M.junto(3.2, true);
      ctx.nivel.recuerdos!.calma.apurar();
      M.oidos.length = 0;
      await P.esperarJuego(4);
      const otraVez = M.oidos.includes(def.visita.golpes);
      return {
        golpes, antesDeHablar, hablo, invita, oculta, miro, vista, alApartarme, reproche, cuando, alAbrir, otraVez,
        guardada: ctx.progreso.tiene('recuerdo:visita'),
        silenciosa: !banderas.includes('recuerdo:visita'),
        mismoObjetivo: ctx.progreso.objetivoActual()?.id === objetivo,
        ruidos: M.ruidos.filter((r) => r.causa !== 'pasos' && r.causa !== 'respiracion' && r.causa !== 'puerta'),
      };
    });
    const caso = JSON.stringify(v);
    expect(v, caso).toMatchObject({ golpes: true, antesDeHablar: false, hablo: true, invita: true, oculta: false, miro: true });
    expect(v.vista, caso).toEqual({ que: 'frente', visible: true, enSuSitio: true, cuarto: 'pasillo' });
    expect(v, caso).toMatchObject({ alApartarme: false, reproche: true, cuando: true, alAbrir: false, otraVez: false });
    expect(v, caso).toMatchObject({ guardada: true, silenciosa: true, mismoObjetivo: true, ruidos: [] });
  });

  test('con ella afuera o la historia pendiente nadie toca; y si empieza a la mitad, se callan', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const M = window.__mir;
      const { entidad, progreso } = ctx;
      const def = ctx.piso.mapa.recuerdos!.mirilla!;
      const toco = () => M.oidos.includes(def.visita.golpes);
      const hablo = () => M.dichos.includes(def.visita.voz!);
      const lejos = ctx.nivel.rejilla.centro(24);
      const salga = () => {
        M.quieta = false;
        entidad.manifestar(lejos, ctx.nivel.rejilla.centro(6), ctx);
        entidad.pausaSalida = 30;
        entidad.cambiarEstado('investigando', ctx);
      };
      const vuelva = async () => {
        entidad.reiniciar(lejos, ctx.nivel.rejilla.centro(6), ctx);
        M.quieta = true;
        await P.esperarJuego(0.3);
      };
      // Ella está en el 403, lejos: aun así, aquí no toca nadie.
      await M.junto(3.2, true);
      salga();
      await P.esperarJuego(0.2);
      M.apurar('visita');
      await P.esperarJuego(2.5);
      const conElla = toco();
      await vuelva();
      // Una escena de la historia a medias.
      progreso.marcarSilencioso('tablero_activado');
      M.apurar('visita');
      await P.esperarJuego(2);
      const conHistoria = toco();
      // Ni la rareza que tocaba por la mirilla.
      M.apurar('sombra');
      await M.mirar();
      const enEscena = M.d.mirada?.que;
      ctx.jugador.dejarRefugio();
      progreso.marcarSilencioso('apagon_pasillo');
      await M.junto(3.2, true);
      // Ahora sí tocan... pero ella sale antes de la voz.
      M.apurar('visita');
      const tocan = await M.hasta(toco, 6);
      salga();
      await P.esperarJuego(6);
      const seCallo = !hablo();
      await vuelva();
      return { conElla, conHistoria, enEscena, tocan, seCallo, invita: M.d.invita !== null };
    });
    expect(v, JSON.stringify(v)).toEqual({ conElla: false, conHistoria: false, enEscena: 'nada', tocan: true, seCallo: true, invita: false });
  });

  test('las rarezas son pocas: la primera mirada nada, después una vez cada una, y casi todas las miradas, nada', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores);
    const v = await page.evaluate(async () => {
      const J = window.__juego! as unknown as Window['__juego'] & { actualizarJuego(dt: number): void; bucle: { detener(): void; iniciar(): void } };
      const { ctx } = J;
      const M = window.__mir;
      await M.junto(0.8);
      // Muchas miradas de siete segundos, a mano: en tiempo real serían minutos.
      J.bucle.detener();
      const partidas: string[][] = [];
      const luces: number[] = [];
      for (let partida = 0; partida < 3; partida++) {
        ctx.nivel.recuerdos!.restablecer(ctx);
        for (const id of ['tapada', 'sombra', 'golpes', 'prendida']) (ctx.progreso as unknown as { banderas: Set<string> }).banderas.delete(`recuerdo:mirilla_${id}`);
        const vistas: string[] = [];
        for (let i = 0; i < 18; i++) {
          // Entre una y otra pasa un buen rato: que el turno no sea lo que las frena.
          for (let k = 0; k < 6; k++) J.actualizarJuego(0.05);
          ctx.nivel.recuerdos!.calma.apurar();
          J.actualizarJuego(0.05);
          M.m.interactuar(ctx);
          for (let k = 0; k < 140; k++) J.actualizarJuego(0.05);
          vistas.push(M.d.mirada?.que ?? 'nadie mira');
          M.m.interactuar(ctx);
          // Me aparté: en el fotograma siguiente, ni la luz ni nada. (Antes miraba en el mismo instante, sin que el juego hubiera
          // corrido: si «prendida» empezaba tarde, la prueba fallaba sola, una de cada tantas veces.)
          J.actualizarJuego(0.05);
          luces.push(ctx.nivel.lamparas.filter((l) => l.id.startsWith('pasillo') && l.recuerdo !== null).length);
        }
        partidas.push(vistas);
      }
      J.bucle.iniciar();
      return { partidas, luces: Math.max(...luces), tapa: ctx.renderizador.efectos.lente.mancha.fuerza };
    });
    for (const vistas of v.partidas) {
      const caso = vistas.join(' ');
      expect(vistas[0], caso).toBe('nada');
      const raras = vistas.filter((x) => x !== 'nada');
      expect(new Set(raras).size, caso).toBe(raras.length);
      expect(raras.every((x) => ['tapada', 'sombra', 'golpes', 'prendida'].includes(x)), caso).toBe(true);
      expect(vistas.length - raras.length, caso).toBeGreaterThanOrEqual(14);
    }
    expect(v.partidas.flat().some((x) => x !== 'nada')).toBe(true);
    // Lo que se vio no se queda: ni la luz encendida ni nada en el vidrio.
    expect(v).toMatchObject({ luces: 0, tapa: 0 });
  });

  test('con los dedos y en calidad Baja: la lente se dibuja sin posprocesado, y el mando me saca', async ({ browser }, info) => {
    page = await abrir(browser, info.project.use.baseURL, errores, { hasTouch: true, isMobile: true, viewport: { width: 915, height: 412 } });
    await page.evaluate(() => window.__juego!.ctx.ajustes.cambiar('calidad', 'baja'));
    await expect.poll(() => page.evaluate(() => window.__juego!.ctx.renderizador.curvaLente), { timeout: 20_000 }).toBe(false);
    await page.evaluate(() => window.__mir.junto(0.8));
    await page.getByRole('button', { name: 'Mirar por la mirilla' }).tap();
    expect(await page.evaluate(() => window.__mir.hasta(() => window.__mir.m.mirando > 0.6, 3))).toBe(true);
    const lente = page.locator('.lente');
    await expect(lente).toBeVisible();
    const dejar = page.getByRole('button', { name: 'Dejar de mirar' });
    await expect(dejar).toBeVisible();
    await dejar.tap();
    // En el acto: el toque se atiende en el fotograma siguiente (medido: siempre uno).
    expect(await page.evaluate(() => window.__mir.hasta(() => window.__juego!.ctx.jugador.refugio === null, 0.25))).toBe(true);
    await expect(lente).toBeHidden();
    // Otra vez, y ahora salgo con el mando de caminar.
    await page.evaluate(() => window.__mir.junto(0.8));
    await page.getByRole('button', { name: 'Mirar por la mirilla' }).tap();
    expect(await page.evaluate(() => window.__mir.hasta(() => window.__mir.m.mirando > 0.6, 3))).toBe(true);
    const cdp = await page.context().newCDPSession(page);
    const dedo = (type: 'touchStart' | 'touchMove' | 'touchEnd', y: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 150, y }] });
    await dedo('touchStart', 280);
    for (let i = 1; i <= 8; i++) await dedo('touchMove', 280 + i * 9);
    const salio = await page.evaluate(() => window.__mir.hasta(() => window.__juego!.ctx.jugador.refugio === null, 1.5));
    await dedo('touchEnd', 0);
    expect(salio).toBe(true);
    await expect(lente).toBeHidden();
  });
});
