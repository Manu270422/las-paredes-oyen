// LA RETIRADA (B4 y B5), en el juego real y con su cuerpo de verdad. Lo que vigilo, caminando él y mirando a todos lados:
// 1) en toda una retirada, ella se acerca por su cuenta 0,30 m como mucho (y 1 mm por redondeos), aunque replanee mil veces;
// 2) en el instante en que se hunde en la pared, ningún vértice de su cuerpo estaba a la vista: ni un brazo por el borde de
//    una puerta, ni en la esquina de la pantalla, ni por la mirilla, ni desde el escondite de desarrollo. Ni uno: los cuento
//    todos, y una franja de un píxel también es verla (las dos que se escaparon en M26 quedan aquí, una por una);
// 3) no elige un umbral, la cabina ni lo que hay que usar para quedarse de pie, aunque pase por ahí (B6);
// 4) y aun así se va: no se queda para siempre, tampoco pegada a la espalda de quien no se mueve (CX-36).
// Las cuentas (el tramo, la vista) están hechas aquí aparte, sin usar las del juego.
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ mode: 'parallel' });

declare global {
  interface Window {
    __ret: {
      /** Vértices de su cuerpo que se ven ahora mismo (se miran todos), sin márgenes; `lente`: además, dentro del círculo de la mirilla. */
      aLaVista(lente?: boolean): number;
      paso(dt: number, veces?: number): void;
      azar(): number;
    };
  }
}

type Juego = NonNullable<Window['__juego']> & { actualizarJuego(dt: number): void; bucle: { detener(): void }; cargarDesdePunto(d: unknown): void };

async function abrir(page: Page, piso: string, punto: string): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  if (piso !== 'piso4')
    await page.evaluate(([id, puntoControl]) => {
      (window.__juego as unknown as Juego).cargarDesdePunto({
        piso: id, dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl,
        progreso: { banderas: [`llego:${id}`], inventario: [], documentos: [] }, otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0,
        estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
      });
    }, [piso, punto]);
  await page.waitForFunction((id) => window.__juego!.ctx.piso.id === id, piso);
  await page.evaluate(() => {
    const J = window.__juego as unknown as Juego;
    const { ctx } = J;
    J.bucle.detener();
    ctx.ajustes.cambiar('movimientoCabeza', false);
    let semilla = 4242;
    const { rejilla } = ctx.nivel;
    const v = ctx.camara.position.clone();
    const tapa = (gx: number, gy: number) => {
      const puerta = ctx.nivel.puertaEn(gx, gy);
      return puerta ? puerta.hermetica : ctx.nivel.consultaPuertaCerrada(gx, gy);
    };
    window.__ret = {
      azar: () => (semilla = (semilla * 48271) % 2147483647) / 2147483647,
      paso(dt, veces = 1) {
        for (let i = 0; i < veces; i++) {
          ctx.director.bloquear(5);
          J.actualizarJuego(dt);
        }
      },
      aLaVista(lente = false) {
        const { camara, entidad } = ctx;
        const ojo = camara.position;
        const alto = 1 / camara.projectionMatrix.elements[5];
        let n = 0;
        camara.updateWorldMatrix(true, false);
        entidad.modelo.raiz.updateMatrixWorld(true);
        entidad.modelo.raiz.traverse((o) => {
          const malla = o as unknown as { isMesh?: boolean; geometry: { attributes: { position: { count: number } } }; matrixWorld: never; getVertexPosition(i: number, d: typeof v): typeof v };
          if (!malla.isMesh) return;
          for (let i = 0; i < malla.geometry.attributes.position.count; i++) {
            const { x, y, z } = malla.getVertexPosition(i, v).applyMatrix4(malla.matrixWorld);
            v.applyMatrix4(camara.matrixWorldInverse);
            if (v.z > 0) continue;
            const [px, py] = [v.x / -v.z, v.y / -v.z];
            if (Math.abs(px) > alto * camara.aspect || Math.abs(py) > alto) continue;
            const lejos = Math.hypot(px, py);
            if (lente && (ctx.renderizador.curvaLente ? Math.atan(lejos) / 1.06 : lejos / (0.94 * alto)) > 1) continue;
            if (ctx.jugador.refugio?.deVerdadSeVe?.(ojo, x, y, z) === false || !rejilla.hayLineaDeVision(ojo.x, ojo.z, x, z, tapa)) continue;
            n++;
          }
        });
        return n;
      },
    };
  });
}

for (const [piso, punto] of [['piso4', 'inicio'], ['piso3', 'dormitorio302'], ['piso2', 'pasillo'], ['piso1', 'pasillo']] as const) {
  test(`${piso}: se acerca 0,30 m como mucho en toda la retirada y nunca desaparece a la vista`, async ({ page }) => {
    const errores: string[] = [];
    page.on('pageerror', (e) => errores.push(String(e)));
    await abrir(page, piso, punto);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const { azar, aLaVista } = window.__ret;
      const { entidad, jugador, camara, nivel } = ctx;
      const r = nivel.rejilla;
      const C = 1.3;
      const tapa = (gx: number, gy: number) => nivel.consultaPuertaCerrada(gx, gy);
      const libre = (x: number, z: number) => {
        const [gx, gy] = [r.aCelda(x), r.aCelda(z)];
        return r.esTransitable(gx, gy) && !r.esPuerta(gx, gy) && !r.esPortal(gx, gy) && !r.esCabina(gx, gy) && !nivel.zonaCerradaEn(gx, gy);
      };
      // Aquí no se trata de que lo cace: que se retire hasta el final.
      entidad.cazar = () => undefined;
      const malas: string[] = [];
      const total = { casos: 0, seFueron: 0, falsas: 0, masAcercada: 0, gastaronCasiTodo: 0 };
      for (let intentos = 0; total.casos < 110 && intentos < 8000; intentos++) {
        let [jx, jz] = [azar() * r.ancho * C, azar() * r.alto * C];
        const a = azar() * Math.PI * 2;
        const lejos = 1.5 + azar() * 3.2;
        const [ex, ez] = [jx + Math.sin(a) * lejos, jz + Math.cos(a) * lejos];
        // Las puertas, a veces abiertas: por los vanos es por donde asoma.
        const abiertas = azar() < 0.6;
        if (!libre(jx, jz) || !libre(ex, ez)) continue;
        for (const p of nivel.puertas) if (!p.cerradaConLlave) p.fijarInstantaneo(abiertas);
        if (!r.hayLineaDeVision(jx, jz, ex, ez, tapa)) continue;
        entidad.reiniciar(ex, ez, ctx);
        // Él ya está ahí, mirándola, antes de que ella decida por dónde irse.
        jugador.posicion.set(jx, 0, jz);
        camara.position.set(jx, 1.6, jz);
        camara.lookAt(ex, 1.45, ez);
        camara.updateWorldMatrix(true, false);
        if (!entidad.manifestar(ex, ez, ctx)) continue;
        entidad.modelo.raiz.position.set(ex, 0, ez);
        entidad.cambiarEstado('retirada', ctx);
        total.casos++;
        if ((entidad.maquina as unknown as { estados: Map<string, { falsa: boolean }> }).estados.get('retirada')!.falsa) total.falsas++;
        const dt = [1 / 60, 1 / 30, 0.05, 0.1][total.casos % 4];
        const camina = azar() < 0.65;
        const [vaiven, ritmo] = [0.5 + azar() * 1.5, 0.5 + azar() * 1.6];
        let rumbo = azar() * Math.PI * 2;
        let propio = 0;
        for (let t = 0; t < 40 && entidad.estado === 'retirada'; t += dt) {
          if (camina) {
            if (azar() < dt * 0.6) rumbo = azar() * Math.PI * 2;
            const [nx, nz] = [jx + Math.sin(rumbo) * 1.4 * dt, jz + Math.cos(rumbo) * 1.4 * dt];
            if (libre(nx, nz)) [jx, jz] = [nx, nz];
            else rumbo = azar() * Math.PI * 2;
          }
          jugador.posicion.set(jx, 0, jz);
          const e = entidad.posicion;
          const [x0, z0] = [e.x, e.z];
          const mira = Math.atan2(x0 - jx, z0 - jz) + Math.sin(t * ritmo) * vaiven;
          camara.position.set(jx, 1.6, jz);
          camara.lookAt(jx + Math.sin(mira), 1.45, jz + Math.cos(mira));
          for (const p of nivel.puertas) p.actualizar(dt);
          entidad.actualizar(dt, ctx);
          let menor = Infinity;
          for (let k = 0; k <= 40; k++) menor = Math.min(menor, Math.hypot(x0 + ((e.x - x0) * k) / 40 - jx, z0 + ((e.z - z0) * k) / 40 - jz));
          propio += Math.hypot(x0 - jx, z0 - jz) - menor;
          if (entidad.fisica) continue;
          total.seFueron++;
          const vertices = aLaVista();
          if (vertices > 0) malas.push(`desapareció con ${vertices} vértices a la vista: él en (${jx.toFixed(2)}, ${jz.toFixed(2)}), ella en (${x0.toFixed(2)}, ${z0.toFixed(2)})`);
        }
        total.masAcercada = Math.max(total.masAcercada, propio);
        if (propio > 0.25) total.gastaronCasiTodo++;
        if (propio > 0.301) malas.push(`se acercó ${propio.toFixed(3)} m`);
      }
      return { malas, ...total };
    });
    const caso = JSON.stringify(v);
    expect(v.malas, caso).toEqual([]);
    expect(v.casos, caso).toBe(110);
    expect(v.falsas, caso).toBeGreaterThan(15);
    // Se va casi siempre; las que siguen a los 40 s son las que él no dejó de mirar en un cuarto sin salida.
    expect(v.seFueron, caso).toBeGreaterThan(75);
    expect(errores).toEqual([]);
  });
}

// B6. Las cuentas de qué es un sitio de paso están hechas aquí aparte: con las puertas, la cabina y lo que hay en el mapa.
for (const [piso, punto] of [['piso4', 'inicio'], ['piso3', 'dormitorio302'], ['piso2', 'pasillo'], ['piso1', 'pasillo']] as const) {
  test(`${piso}: al retirarse pasa por las puertas, pero no se queda en un umbral, en la cabina ni sobre lo que hay que usar`, async ({ page }) => {
    await abrir(page, piso, punto);
    const v = await page.evaluate(() => {
      const { ctx } = window.__juego!;
      const { azar } = window.__ret;
      const { entidad, jugador, camara, nivel } = ctx;
      const r = nivel.rejilla;
      const C = 1.3;
      entidad.cazar = () => undefined;
      ctx.audio.reproducir = () => null;
      Math.random = azar;
      // Con el ascensor abierto: es cuando la cabina podía ser adonde se iba a parar.
      if (nivel.ascensor) nivel.ascensor.tapa = () => false;
      const { interactuables } = (nivel as unknown as { def: { interactuables: Array<{ tipo: string; x: number; y: number }> } }).def;
      const usar = interactuables.filter((d) => d.tipo !== 'examinable').map((d) => [d.x * C, d.y * C]);
      const estorba = (x: number, z: number) => {
        const [gx, gy] = [r.aCelda(x), r.aCelda(z)];
        if (r.esPuerta(gx, gy)) return 'en el vano de una puerta';
        if (r.esCabina(gx, gy)) return 'en la cabina';
        if (nivel.puertas.some((p) => Math.hypot(p.centro.x - x, p.centro.z - z) < 1.2)) return 'en un umbral';
        return usar.some(([ux, uz]) => Math.hypot(ux - x, uz - z) < 0.6) ? 'sobre algo que hay que usar' : null;
      };
      const libre = (x: number, z: number) => {
        const [gx, gy] = [r.aCelda(x), r.aCelda(z)];
        return r.esTransitable(gx, gy) && !r.esPuerta(gx, gy) && !r.esPortal(gx, gy) && !r.esCabina(gx, gy) && !nivel.zonaCerradaEn(gx, gy);
      };
      /** ¿Había otro sitio, sin estorbar, al que llegar desde ahí sin acercársele? (Un callejón no lo tiene.) */
      const habiaOtro = (x: number, z: number, jx: number, jz: number) => {
        const lejos = (gx: number, gy: number) => Math.hypot(r.centro(gx) - jx, r.centro(gy) - jz);
        const vistas = new Set([`${r.aCelda(x)},${r.aCelda(z)}`]);
        for (const c of vistas) {
          const [gx, gy] = c.split(',').map(Number);
          if (vistas.size > 1 && c !== [...vistas][0] && !estorba(r.centro(gx), r.centro(gy)) && !nivel.zonaCerradaEn(gx, gy)) return true;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const [nx, ny] = [gx + dx, gy + dy];
            if (r.esTransitable(nx, ny) && Number.isFinite(nivel.costoCriatura(nx, ny)) && lejos(nx, ny) >= lejos(gx, gy)) vistas.add(`${nx},${ny}`);
          }
        }
        return false;
      };
      const estado = (entidad.maquina as unknown as { estados: Map<string, { esperando: number | null }> }).estados.get('retirada')!;
      const malas: string[] = [];
      const total = { casos: 0, falsas: 0, seMovieron: 0, cruzaronPuerta: 0, quietas: 0 };
      for (let i = 0; total.casos < 220 && i < 9000; i++) {
        const [jx, jz] = [azar() * r.ancho * C, azar() * r.alto * C];
        const a = azar() * Math.PI * 2;
        const lejos = 1 + azar() * 6;
        const [ex, ez] = [jx + Math.sin(a) * lejos, jz + Math.cos(a) * lejos];
        const abiertas = azar() < 0.7;
        if (!libre(jx, jz) || !libre(ex, ez)) continue;
        for (const p of nivel.puertas) if (!p.cerradaConLlave) p.fijarInstantaneo(abiertas);
        if (!r.hayLineaDeVision(jx, jz, ex, ez, (gx, gy) => nivel.consultaPuertaCerrada(gx, gy))) continue;
        const mirar = () => {
          jugador.posicion.set(jx, 0, jz);
          camara.position.set(jx, 1.6, jz);
          camara.lookAt(entidad.posicion.x, 1.45, entidad.posicion.z);
          camara.updateMatrixWorld();
        };
        entidad.reiniciar(ex, ez, ctx);
        mirar();
        if (!entidad.manifestar(ex, ez, ctx)) continue;
        entidad.cambiarEstado('retirada', ctx);
        total.casos++;
        let quieta = 0;
        let cruzo = false;
        for (let t = 0; t < 30 && entidad.fisica; t += 0.05) {
          const { x, z } = entidad.posicion.clone();
          mirar();
          for (const p of nivel.puertas) p.actualizar(0.05);
          entidad.actualizar(0.05, ctx);
          const p = entidad.posicion;
          if (r.esPuerta(r.aCelda(p.x), r.aCelda(p.z))) cruzo = true;
          if (estado.esperando !== null) {
            total.falsas++;
            const donde = estorba(p.x, p.z);
            if (donde) malas.push(`falsa retirada ${donde}: (${(p.x / C).toFixed(2)}, ${(p.z / C).toFixed(2)})`);
            break;
          }
          quieta = Math.hypot(p.x - x, p.z - z) > 0.004 ? 0 : quieta + 0.05;
          if (quieta < 5) continue;
          // A la vista de él y quieta: solo donde ya estaba o en el fondo de un callejón, si no tenía otro sitio.
          total.quietas++;
          const donde = estorba(p.x, p.z);
          if (donde && Math.hypot(p.x - ex, p.z - ez) > C && habiaOtro(p.x, p.z, jx, jz)) malas.push(`fue a parar ${donde}: (${(p.x / C).toFixed(2)}, ${(p.z / C).toFixed(2)})`);
          break;
        }
        if (Math.hypot(entidad.posicion.x - ex, entidad.posicion.z - ez) > C) total.seMovieron++;
        if (cruzo) total.cruzaronPuerta++;
      }
      return { malas, ...total };
    });
    const caso = JSON.stringify(v);
    expect(v.malas, caso).toEqual([]);
    expect(v.casos, caso).toBe(220);
    expect(v.falsas, caso).toBeGreaterThan(15);
    // Y sigue siendo su casa: se mueve, y pasa por las puertas.
    expect(v.seMovieron, caso).toBeGreaterThan(80);
    expect(v.cruzaronPuerta, caso).toBeGreaterThan(20);
  });
}

test('las dos franjas entre un vano y un muro por las que se la veía desaparecer: ahora cuentan, y espera', async ({ page }) => {
  const salida: Record<string, unknown> = {};
  // Dónde estaba él y dónde ella (m), y la puerta por la que se veían. Las encontré al azar en M26, de 3 400 retiradas.
  for (const [piso, punto, puerta, jx, jz, ex, ez] of [
    ['piso4', 'inicio', 'p401', 14.124981146850686, 7.903522424246766, 8.25434371860617, 13.643480129397373],
    ['piso2', 'pasillo', 'p201', 15.280455558463, 6.772583643496037, 8.403671141362278, 13.642743443507499],
  ] as const) {
    await abrir(page, piso, punto);
    salida[piso] = await page.evaluate(([puerta, jx, jz, ex, ez]) => {
      const { ctx } = window.__juego!;
      const { entidad, jugador, camara, nivel } = ctx;
      entidad.cazar = () => undefined;
      nivel.puertas.find((p) => p.id === puerta)!.fijarInstantaneo(true);
      const r: unknown[] = [];
      for (const giro of [0, 0.3, -0.3]) {
        const mirar = (a: number) => {
          jugador.posicion.set(jx, 0, jz);
          camara.position.set(jx, 1.6, jz);
          camara.lookAt(jx + Math.sin(a), 1.45, jz + Math.cos(a));
          camara.updateWorldMatrix(true, false);
        };
        const haciaElla = Math.atan2(ex - jx, ez - jz) + giro;
        entidad.reiniciar(ex, ez, ctx);
        mirar(haciaElla);
        entidad.manifestar(ex, ez, ctx);
        entidad.cambiarEstado('retirada', ctx);
        // Sin camino y con el tiempo cumplido: lo único que la detiene es que se la podría ver.
        const E = (entidad.maquina as unknown as { estados: Map<string, { falsa: boolean; limite: number }> }).estados.get('retirada')!;
        E.falsa = false;
        E.limite = 0;
        entidad.olvidarCamino();
        entidad.retirarseSinAcercarme = () => false;
        entidad.irSinAcercarme = () => false;
        entidad.posicion.set(ex, 0, ez);
        entidad.modelo.raiz.position.set(ex, 0, ez);
        const seVen = window.__ret.aLaVista();
        for (let i = 0; i < 200 && entidad.fisica; i++) entidad.actualizar(0.05, ctx);
        const sigue = entidad.fisica;
        // Miro para otro lado: se va.
        mirar(haciaElla + Math.PI);
        for (let i = 0; i < 60 && entidad.fisica; i++) entidad.actualizar(0.05, ctx);
        r.push([seVen > 0, sigue, entidad.fisica]);
        delete (entidad as unknown as Record<string, unknown>).retirarseSinAcercarme;
        delete (entidad as unknown as Record<string, unknown>).irSinAcercarme;
      }
      return r;
    }, [puerta, jx, jz, ex, ez] as const);
  }
  // Se le ve algo, espera, y al dejar de mirarla se va.
  const bien = [[true, true, false], [true, true, false], [true, true, false]];
  expect(salida).toEqual({ piso4: bien, piso2: bien });
});

test('pegada a la espalda de quien no se mueve, en un callejón sin salida, también se va; si asoma, espera (CX-36)', async ({ page }) => {
  await abrir(page, 'piso3', 'dormitorio302');
  const v = await page.evaluate(() => {
    const { ctx } = window.__juego!;
    const { aLaVista, paso } = window.__ret;
    const { entidad, jugador } = ctx;
    const { respiracion } = jugador as unknown as { respiracion: { actualizar(dt: number, quiere: boolean, ...x: unknown[]): void; reiniciar(): void } };
    const respirar = respiracion.actualizar.bind(respiracion);
    let aguanta = true;
    respiracion.actualizar = (dt, _q, ...x) => respirar(dt, aguanta, ...x);
    entidad.cazar = () => undefined;
    const E = (entidad.maquina as unknown as { estados: Map<string, { falsa: boolean; esperando: number | null }> }).estados.get('retirada')!;
    const salida: Record<string, unknown> = {};
    // Donde lo encontró Codex: ella en (35,49, 13,39) y él 0,89 m al oeste, mirando al oeste.
    for (const falsa of [false, true]) {
      entidad.reiniciar(35.49, 13.39, ctx);
      jugador.teletransportar((35.49 - 0.89) / 1.3, 13.39 / 1.3, 90);
      respiracion.reiniciar();
      aguanta = true;
      paso(1 / 60, 3);
      entidad.manifestar(35.49, 13.39, ctx);
      const ruido = { x: 34.6, z: 13.39, intensidad: 0.4, origen: 'jugador', causa: 'otro' } as const;
      entidad.memoria.registrarRuido(ruido.x, ruido.z, 0.4, ctx.programador.ahora, ruido, ruido);
      entidad.cambiarEstado('investigando', ctx);
      let seRetira = -1;
      let seFue = -1;
      let espera = false;
      let vertices = 0;
      let masCerca = Infinity;
      for (let i = 0; i < 75 * 60 && seFue < 0; i++) {
        if (i === 5 * 60) aguanta = false;
        paso(1 / 60);
        const t = i / 60;
        if (entidad.estado === 'retirada' && seRetira < 0) {
          seRetira = t;
          E.falsa = falsa;
        }
        if (entidad.estado === 'retirada') {
          espera ||= E.esperando !== null;
          masCerca = Math.min(masCerca, entidad.distanciaAlJugador(ctx));
        }
        if (seRetira >= 0 && !entidad.fisica) {
          seFue = t;
          vertices = aLaVista();
        }
      }
      salida[falsa ? 'falsa' : 'cierta'] = { seRetira: seRetira >= 0, dura: seFue - seRetira, espera, vertices, seAcerco: entidad.acercadoAlRetirarme };
    }
    // De frente, a esa misma distancia: ahí se queda mientras la miren, y se va cuando dejan de mirarla un momento.
    entidad.reiniciar(35.49, 13.39, ctx);
    jugador.teletransportar((35.49 - 0.89) / 1.3, 13.39 / 1.3, -90);
    paso(1 / 60, 3);
    entidad.manifestar(35.49, 13.39, ctx);
    entidad.cambiarEstado('retirada', ctx);
    E.falsa = false;
    paso(0.05, 30 * 20);
    const deFrente = [entidad.fisica, aLaVista() > 0];
    jugador.yaw += Math.PI;
    // Un vistazo atrás de menos de un segundo no la hace desaparecer.
    paso(0.05, 16);
    const vistazo = entidad.fisica;
    paso(0.05, 60);
    return { ...salida, deFrente, vistazo, alFin: entidad.fisica };
  });
  const caso = JSON.stringify(v);
  type Una = { seRetira: boolean; dura: number; espera: boolean; vertices: number };
  const { cierta, falsa } = v as unknown as { cierta: Una; falsa: Una };
  for (const una of [cierta, falsa]) {
    expect(una.seRetira, caso).toBe(true);
    expect(una.vertices, caso).toBe(0);
  }
  expect(cierta.dura, caso).toBeGreaterThan(0);
  expect(cierta.dura, caso).toBeLessThan(16);
  expect(falsa.espera, 'la falsa conserva su espera').toBe(true);
  expect(falsa.dura, caso).toBeGreaterThan(10);
  expect(falsa.dura, caso).toBeLessThan(34);
  expect([v.deFrente, v.vistazo, v.alFin], caso).toEqual([[true, true], true, false]);
});

test('por la mirilla y desde el escondite de desarrollo tampoco desaparece a la vista, y se va cuando no se la ve', async ({ page }) => {
  await abrir(page, 'piso4', 'inicio');
  const v = await page.evaluate(async () => {
    const { ctx } = window.__juego!;
    const { azar, aLaVista, paso } = window.__ret;
    const { entidad, jugador, nivel } = ctx;
    entidad.cazar = () => undefined;
    entidad.puedeManifestarse = false;
    const malas: string[] = [];
    const cuenta = { mirilla: 0, escondite: 0 };
    const mirilla = nivel.mirillas.find((m) => m.id === 'mirilla:p401')! as unknown as { lado: number; mirando: number; frente(l: number, a: number): { x: number; z: number }; interactuar(c: unknown): void };
    const irse = (donde: 'mirilla' | 'escondite', x: number, z: number, cadaPaso: (t: number) => void) => {
      entidad.reiniciar(x, z, ctx);
      if (!entidad.manifestar(x, z, ctx)) return;
      entidad.cambiarEstado('retirada', ctx);
      for (let t = 0; t < 30 && entidad.estado === 'retirada'; t += 0.05) {
        cadaPaso(t);
        paso(0.05);
        if (entidad.fisica) continue;
        cuenta[donde]++;
        const n = aLaVista(donde === 'mirilla');
        if (n > 0) malas.push(`${donde}: ${n} vértices, ella en (${entidad.posicion.x.toFixed(2)}, ${entidad.posicion.z.toFixed(2)})`);
      }
    };
    for (const calidad of ['media', 'baja'] as const) {
      ctx.ajustes.cambiar('calidad', calidad);
      for (let i = 0; i < 200 && ctx.renderizador.curvaLente !== (calidad === 'media'); i++) await new Promise((r) => window.setTimeout(r, 50));
      const q = mirilla.frente(-0.8, 0);
      jugador.teletransportar(q.x / 1.3, q.z / 1.3, 0);
      paso(0.05, 4);
      mirilla.interactuar(ctx);
      paso(0.05, 20);
      if (!mirilla.mirando) malas.push('no miraba');
      const f = mirilla.frente(1, 0);
      for (let i = 0; i < 14; i++) {
        const lado = (azar() - 0.5) * 5;
        const gira = 0.3 + azar();
        irse('mirilla', f.x + lado, f.z, (t) => (mirilla.lado = Math.sin(t * gira) * 0.52));
      }
      jugador.dejarRefugio();
      paso(0.05, 4);
    }
    // El escondite: debajo de la mesa del 402, con ella alrededor.
    nivel.puertas.find((p) => p.id === 'p402')!.desbloquear();
    ctx.progreso.marcarSilencioso('abierta:p402');
    const e = nivel.interactuables.find((i) => i.id === 'escondite402') as unknown as { fase: string; caja: { minX: number; maxX: number; minZ: number; maxZ: number }; interactuar(c: unknown): void };
    (e.constructor as unknown as { habilitado: boolean }).habilitado = true;
    const [cx, cz] = [(e.caja.minX + e.caja.maxX) / 2, (e.caja.minZ + e.caja.maxZ) / 2];
    entidad.reiniciar(26 * 1.3, 8 * 1.3, ctx);
    jugador.teletransportar(cx / 1.3, (e.caja.maxZ + 0.7) / 1.3, 0);
    paso(0.05, 12);
    e.interactuar(ctx);
    paso(0.05, 50);
    const adentro = e.fase;
    for (let i = 0; i < 16 && jugador.refugio; i++) {
      const a = azar() * Math.PI * 2;
      const d = 2 + azar() * 2;
      const yaw = azar() * 6;
      irse('escondite', cx + Math.sin(a) * d, cz + Math.cos(a) * d, (t) => (jugador.yaw = yaw + Math.sin(t * 0.7) * 1.2));
    }
    return { malas, cuenta, adentro };
  });
  const caso = JSON.stringify(v);
  expect(v.malas, caso).toEqual([]);
  expect(v.adentro, caso).toBe('dentro');
  expect(v.cuenta.mirilla, caso).toBeGreaterThan(12);
  expect(v.cuenta.escondite, caso).toBeGreaterThan(4);
});
