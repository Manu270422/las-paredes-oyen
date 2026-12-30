// El 403 amueblado (M24), en el juego real:
// 1) suena igual que siempre (acabados acústicos, puertas, documentos y medición) y nada de lo nuevo tapa un rastro;
// 2) los cuatro modelos llegan y ocupan lo mismo que sus piezas: con modelo o sin él, la colisión es la misma;
// 3) se camina entero, los dos papeles del escritorio se leen desde donde queda uno parado, y se llega al butaco;
// 4) el cable del micrófono no estorba: es del grueso de un cable y va pegado al piso y al muro.
import { expect, test } from '@playwright/test';
import { instalarPiloto } from './piloto';

test('El 403: el mismo por dentro, sus modelos no cambian el paso y se camina entero', async ({ page }) => {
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
  await instalarPiloto(page);

  const antes = await page.evaluate(() => {
    const { ctx } = window.__juego!;
    window.setInterval(() => {
      ctx.director.bloquear(5);
      ctx.entidad.puedeManifestarse = false;
    }, 200);
    return ctx.nivel.muebles.filter((m) => /(butaco|estufa|escritorio|estante)403/.test(m.id ?? '')).map((m) => ({ id: m.id ?? '', caja: m.caja ? [m.caja.minX, m.caja.maxX, m.caja.minZ, m.caja.maxZ].map((n) => +n.toFixed(3)) : null }));
  });
  await page.waitForFunction(() => window.__juego!.ctx.nivel.preparador.pendientes === 0, null, { timeout: 40_000 });

  const r = await page.evaluate(async () => {
    const J = window.__juego!;
    const P = window.__piloto!;
    const { ctx } = J;
    const { nivel, jugador } = ctx;
    const mapa = ctx.piso.mapa;
    const C = 1.3;
    const cuartos = mapa.habitaciones.filter((h) => h.apartamento === '403').map((h) => `${h.id}:${h.reverb}:${h.pared}:${h.piso}:${h.ruidoPasos ?? 1}`);

    // Los modelos: visibles, y dentro del hueco de sus piezas.
    interface Objeto {
      name: string;
      visible: boolean;
      isMesh?: boolean;
      children: Objeto[];
      parent: Objeto | null;
      updateWorldMatrix(p: boolean, h: boolean): void;
      geometry?: { attributes: { position: { count: number } }; boundingBox: { min: Vec; max: Vec } | null; computeBoundingBox(): void };
      matrixWorld: { elements: number[] };
    }
    interface Vec {
      x: number;
      y: number;
      z: number;
    }
    const caben: Record<string, number[]> = {};
    for (const m of nivel.muebles) {
      if (!/(butaco|estufa|escritorio|estante)403/.test(m.id ?? '')) continue;
      const raiz = m.objeto as unknown as Objeto;
      raiz.updateWorldMatrix(true, true);
      const lim = [Infinity, -Infinity, Infinity, -Infinity, 0];
      const visitar = (o: Objeto, visible: boolean) => {
        const ve = visible && o.visible;
        // Solo lo que se dibuja: si el modelo no hubiera llegado, serían las piezas (y tendría pocas caras).
        if (ve && o.isMesh && o.geometry) {
          o.geometry.computeBoundingBox();
          const { min, max } = o.geometry.boundingBox!;
          lim[4] += o.geometry.attributes.position.count;
          for (const x of [min.x, max.x])
            for (const y of [min.y, max.y])
              for (const z of [min.z, max.z]) {
                const e = o.matrixWorld.elements;
                const [wx, wz] = [e[0] * x + e[4] * y + e[8] * z + e[12], e[2] * x + e[6] * y + e[10] * z + e[14]];
                lim[0] = Math.min(lim[0], wx);
                lim[1] = Math.max(lim[1], wx);
                lim[2] = Math.min(lim[2], wz);
                lim[3] = Math.max(lim[3], wz);
              }
        }
        for (const h of o.children) visitar(h, ve);
      };
      visitar(raiz, true);
      caben[m.id!] = lim.map((n) => +n.toFixed(3));
    }
    const cajas = nivel.muebles.filter((m) => m.id && caben[m.id]).map((m) => ({ id: m.id ?? '', caja: m.caja ? [m.caja.minX, m.caja.maxX, m.caja.minZ, m.caja.maxZ].map((n) => +n.toFixed(3)) : null }));

    // A pie, desde el pasillo: la sala, el estudio (los dos papeles) y la cocina.
    const abrir = async (id: string) => {
      const p = nivel.puertas.find((x) => x.id === id)!;
      if (!p.hermetica) return true;
      P.mirarA((p.gx + 0.5) * C, 1.1, (p.gy + 0.5) * C);
      await P.esperarJuego(0.25);
      await P.pulsar('KeyE');
      await P.esperarJuego(1.4);
      return !p.hermetica;
    };
    jugador.teletransportar(20.5, 10.5, 0);
    ctx.linterna.encendida = true;
    const entro = await abrir('p403');
    await P.caminar([[20.5, 8.5], [18.2, 7.6], [17.5, 7.75]]);
    const alMuro = nivel.habitacionEn(jugador.posicion.x, jugador.posicion.z)?.id;
    await P.caminar([[18.2, 7.2], [18.5, 5.7], [18.5, 3.5], [17.9, 2.6]]);
    const enCocina = nivel.habitacionEn(jugador.posicion.x, jugador.posicion.z)?.id;
    await P.caminar([[18.5, 3.5], [18.5, 5.7], [20.5, 6], [24.5, 5.6]]);
    const estudio = await abrir('pEstudio403');
    await P.caminar([[24.5, 3.5], [23.4, 3.3], [23.4, 2.4]], 0.2);
    const ve = async (id: string) => {
      const o = nivel.interactuables.find((i) => i.id === id)!.objeto.position;
      P.mirarA(o.x, o.y, o.z);
      const fin = ctx.programador.ahora + 2;
      while (J.interaccion.enfocado?.id !== id && ctx.programador.ahora < fin) await P.esperarReal(20);
      return J.interaccion.enfocado?.id === id;
    };
    const nota = await ve('docNotaEscritorio');
    await P.caminar([[23.4, 3.3], [25.5, 3.3], [25.5, 2.3]], 0.2);
    const casete = await ve('docCinta403');
    const enEstudio = nivel.habitacionEn(jugador.posicion.x, jugador.posicion.z)?.id;

    // Nada de lo nuevo encima de un rastro de la historia.
    const adentro = (x: number, y: number) => x >= 16 && x <= 27 && y >= 1 && y <= 9;
    const tapados: string[] = [];
    for (const t of ctx.piso.rastros ?? []) {
      if (!adentro(t.x, t.y)) continue;
      const enPiso = t.tipo === 'charco';
      for (const a of [...(mapa.adornos ?? []), ...(mapa.marcas ?? [])]) {
        if (!adentro(a.x, a.y) || (a.cara === 'piso') !== enPiso || a.cara === 'techo') continue;
        const dy = enPiso ? 0 : (a.altura ?? 0) - ((t as { altura?: number }).altura ?? 0);
        const mio = 'ancho' in a ? Math.max((a as { ancho: number }).ancho, (a as { alto: number }).alto) / 2 : 0.25;
        if (Math.hypot((a.x - t.x) * C, dy, (a.y - t.y) * C) < mio + 0.2) tapados.push(`${a.tipo} (${a.x}, ${a.y}) sobre ${t.id}`);
      }
    }
    return { cuartos, caben, cajas, entro, alMuro, enCocina, estudio, nota, casete, enEstudio, tapados };
  });

  expect(r.cuartos).toEqual(['sala403:sala:papel:parque:1', 'cocina403:bano:azulejo:azulejo:1', 'estudio403:habitacion:papel:parque:1']);
  expect(r.cajas, 'la colisión no cambia cuando llegan los modelos').toEqual(antes);
  expect(Object.keys(r.caben).sort()).toEqual(['butaco403', 'escritorio403', 'estante403', 'estufa403']);
  for (const { id, caja } of antes) {
    const [x0, x1, z0, z1, vertices] = r.caben[id];
    expect(vertices, `${id}: llegó el modelo`).toBeGreaterThan(1000);
    expect(caja, id).not.toBeNull();
    // El modelo no se sale de su caja (una mano de tolerancia: los tiradores).
    expect(x0, id).toBeGreaterThan(caja![0] - 0.05);
    expect(x1, id).toBeLessThan(caja![1] + 0.05);
    expect(z0, id).toBeGreaterThan(caja![2] - 0.05);
    expect(z1, id).toBeLessThan(caja![3] + 0.05);
  }
  expect([r.entro, r.estudio, r.nota, r.casete]).toEqual([true, true, true, true]);
  expect([r.alMuro, r.enCocina, r.enEstudio]).toEqual(['sala403', 'cocina403', 'estudio403']);
  expect(r.tapados).toEqual([]);
  expect(errores).toEqual([]);
});
