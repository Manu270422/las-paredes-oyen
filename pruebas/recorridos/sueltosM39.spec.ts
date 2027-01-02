// LO QUE SE RECOGE Y SE LANZA (M39), en el juego real y con lo nuevo prendido. Lo que vigilo:
// 1) en los cuatro pisos: cada botella y cada lata está en un sitio libre, fuera del paso, de las puertas y de los puntos de control;
// 2) lanzar: suena donde cae, no donde estoy; la botella se rompe y no vuelve, la lata rebota y se recoge otra vez; nada cruza un muro;
// 3) él va a ver qué fue, no me caza por eso; si le doy a él, sabe dónde estoy, y no le pasa nada;
// 4) agachado la dejo sin que se oiga; el vidrio cruje; y con lo nuevo apagado no existe ni una.
import { expect, test, type Page } from '@playwright/test';
import { abrir, type Interno } from './ayudasManos';

type Ruido = { intensidad: number; origen: string; causa?: string; x: number; z: number };
interface Pieza {
  tipo: 'botella' | 'lata';
  fase: string;
  activo: boolean;
  sitio: object | null;
  raiz: { position: { x: number; y: number; z: number }; visible: boolean };
}
interface Sueltos {
  todos: Pieza[];
  llevo: Pieza | null;
  libre(x: number, z: number, ctx: unknown): boolean;
  suelo(x: number, y: number, z: number): number;
  agregar(tipo: string, x: number, z: number, ctx: unknown): Pieza;
}
declare global {
  interface Window {
    __s: { sueltos(): Sueltos; ruidos: Ruido[]; pasos(s: number): void; punto(piso: string): unknown; tecla(c: string): void };
  }
}

async function empezar(page: Page, errores: string[], novedades = true): Promise<void> {
  await page.addInitScript((si) => localStorage.setItem('las-paredes-oyen:creador:novedades', String(si)), novedades);
  await abrir(page, errores);
  await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const m = window.__man;
    J.bucle.detener();
    window.__s = {
      sueltos: () => (ctx.nivel as unknown as { sueltos: Sueltos }).sueltos,
      ruidos: [],
      pasos: (s) => {
        for (let k = 0; k < s * 64; k++) m.paso();
      },
      tecla: (c) => {
        m.tecla(c);
        m.paso();
        m.tecla(c, false);
        m.paso();
      },
      punto: (piso) => ({
        piso, dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas: [`llego:${piso}`], inventario: [], documentos: [] },
        otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
      }),
    };
    ctx.bus.on('ruido', (r) => void window.__s.ruidos.push({ ...r }));
  });
}

/** Con uno en la mano, en el pasillo del Piso 4, mirando a lo largo. */
const conUno = (page: Page, tipo: 'botella' | 'lata') => page.evaluate((tipo) => {
  const { ctx } = window.__juego as unknown as Interno;
  const m = window.__man;
  const s = window.__s;
  const p = ctx.nivel.puertas.find((q) => q.id === 'p402')!;
  m.ante(p.centro.x, p.centro.z - 1.3, -1, 0, 0);
  s.pasos(0.6);
  const yo = ctx.jugador.posicion;
  const b = s.sueltos().agregar(tipo, yo.x - 0.7, yo.z, ctx);
  m.mirar({ x: b.raiz.position.x, y: 0.15, z: b.raiz.position.z });
  s.pasos(0.2);
  s.tecla('KeyE');
  s.pasos(0.6);
  m.mirar({ x: yo.x - 5, y: 1.2, z: yo.z });
  s.pasos(0.1);
  s.ruidos.length = 0;
  return s.sueltos().llevo?.tipo ?? null;
}, tipo);

test('en los cuatro pisos, cada botella y cada lata está donde no estorba; y con lo nuevo apagado no hay ninguna', async ({ page, browser }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await empezar(page, errores);
  for (const piso of ['piso4', 'piso3', 'piso2', 'piso1']) {
    const r = await page.evaluate((piso) => {
      const J = window.__juego as unknown as Interno & { cargarDesdePunto(p: unknown): void };
      const { ctx } = J;
      J.cargarDesdePunto(window.__s.punto(piso));
      J.bucle.detener();
      const { nivel } = ctx;
      const todos = window.__s.sueltos().todos;
      const otros = (nivel as unknown as { interactuables: Array<{ id: string; activo: boolean; puntoInteraccion(v: object): { x: number; z: number } }> }).interactuables.filter((i) => !(todos as unknown[]).includes(i));
      const puntos = Object.values(ctx.piso.mapa.puntosControl ?? {}).map((p) => ({ x: p.x * 1.3, z: p.y * 1.3 }));
      return todos.map((s) => {
        const { x, y, z } = s.raiz.position;
        const lejos = (p: { x: number; z: number }) => Math.hypot(p.x - x, p.z - z);
        // Pegado a algo por algún lado: nadie deja una botella en la mitad del cuarto.
        const junto = [0, 1, 2, 3, 4, 5, 6, 7].some((k) => !window.__s.sueltos().libre(x + Math.sin((k * Math.PI) / 4) * 0.34, z + Math.cos((k * Math.PI) / 4) * 0.34, ctx));
        return {
          tipo: s.tipo, x: +(x / 1.3).toFixed(2), y, zz: +(z / 1.3).toFixed(2), cuarto: nivel.habitacionEn(x, z)?.id ?? null, junto,
          libre: window.__s.sueltos().libre(x, z, ctx), visible: s.raiz.visible,
          cosa: otros.filter((i) => i.puntoInteraccion && lejos(i.puntoInteraccion(ctx.camara.position.clone())) < 0.3).map((i) => i.id),
          puerta: Math.min(...nivel.puertas.map((p) => lejos(p.centro))), punto: Math.min(9, ...puntos.map(lejos)),
        };
      });
    }, piso);
    expect(r.length, piso).toBeGreaterThanOrEqual(4);
    expect(new Set(r.map((q) => q.tipo)), piso).toEqual(new Set(['botella', 'lata']));
    for (const q of r) {
      expect(q, `${piso}: ${JSON.stringify(q)}`).toMatchObject({ libre: true, visible: true, junto: true, cosa: [], y: 0 });
      expect(q.cuarto, `${piso}: ${JSON.stringify(q)}`).not.toBeNull();
      expect(q.puerta, `${piso}: ${JSON.stringify(q)}`).toBeGreaterThan(1);
      expect(q.punto, `${piso}: ${JSON.stringify(q)}`).toBeGreaterThan(0.6);
    }
  }
  expect(errores).toEqual([]);
  const otra = await browser.newPage();
  await empezar(otra, errores, false);
  expect(await otra.evaluate(() => {
    let hay = 0;
    window.__juego!.ctx.escena.traverse((o) => void (/^(botella|lata|vidrios)$/.test(o.name) && hay++));
    return { hay, manos: Boolean(window.__juego!.ctx.escena.getObjectByName('manos')) };
  }), 'apagado, es el juego publicado').toEqual({ hay: 0, manos: false });
  await otra.close();
});

test('la botella se rompe donde cae y no vuelve; la lata rebota, se queda y se recoge otra vez; ninguna cruza un muro', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await empezar(page, errores);
  const lanzar = (hacia: number) => page.evaluate(({ hacia }) => {
    const { ctx } = window.__juego as unknown as Interno;
    const s = window.__s;
    const b = s.sueltos().llevo!;
    const yo = { ...ctx.jugador.posicion };
    ctx.jugador.yaw += hacia;
    s.pasos(0.1);
    s.tecla('KeyG');
    let muro = 0;
    let alto = 0;
    for (let k = 0; k < 64 * 4; k++) {
      window.__man.paso();
      const { x, y, z } = b.raiz.position;
      const r = ctx.nivel.rejilla;
      if (b.raiz.visible && r.esMuro(r.aCelda(x), r.aCelda(z))) muro++;
      alto = Math.max(alto, y);
    }
    const primero = s.ruidos.find((r) => r.causa === 'otro')!;
    const { x, y, z } = b.raiz.position;
    return { fase: b.fase, activo: b.activo, muro, alto, sobre: Math.abs(y - s.sueltos().suelo(x, y + 0.05, z)), primero, lejos: Math.hypot(primero.x - yo.x, primero.z - yo.z), llevo: s.sueltos().llevo, ruidos: s.ruidos.filter((r) => r.causa === 'otro').map((r) => r.intensidad) };
  }, { hacia });

  expect(await conUno(page, 'botella')).toBe('botella');
  const botella = await lanzar(0);
  expect(botella).toMatchObject({ fase: 'roto', activo: false, muro: 0, llevo: null, primero: { origen: 'entorno', intensidad: 0.8 }, ruidos: [0.8] });
  expect(botella.lejos, 'llama lejos de mí').toBeGreaterThan(3);

  expect(await conUno(page, 'lata')).toBe('lata');
  const lata = await lanzar(0);
  expect(lata).toMatchObject({ fase: 'tumbado', activo: true, muro: 0, llevo: null, primero: { origen: 'entorno', intensidad: 0.58 } });
  // En el piso, o encima de algo donde se queda (la bolsa del pasillo): nunca en el aire.
  expect(lata.sobre).toBeLessThan(0.02);
  expect(lata.lejos).toBeGreaterThan(3);
  // Cada rebote, menos que el anterior.
  for (let i = 1; i < lata.ruidos.length; i++) expect(lata.ruidos[i]).toBeLessThan(lata.ruidos[i - 1]);
  expect(lata.ruidos.length).toBeGreaterThan(1);

  // Contra el muro que tengo al lado, de cerca: tampoco lo cruza.
  expect(await conUno(page, 'lata')).toBe('lata');
  const cerca = await lanzar(Math.PI / 2);
  expect(cerca).toMatchObject({ muro: 0, fase: 'tumbado' });
  expect(cerca.sobre).toBeLessThan(0.02);
  // Una botella más en el pasillo: el vidrio de la primera cruje bajo mis zapatos, y es ruido MÍO.
  const cruje = await page.evaluate(() => {
    const { ctx } = window.__juego as unknown as Interno;
    const s = window.__s;
    const mancha = (s.sueltos() as unknown as { vidrios: { manchas: Array<{ x: number; z: number }> } }).vidrios.manchas[0];
    const pasar = (agachado: boolean): number[] => {
      window.__man.ante(mancha.x, mancha.z, 1, 0, 1.2);
      ctx.jugador.posicion.z = 10.5 * 1.3;
      if (agachado) s.tecla('KeyC');
      s.pasos(0.5);
      s.ruidos.length = 0;
      window.__man.tecla('KeyW');
      s.pasos(agachado ? 2.6 : 1.3);
      window.__man.tecla('KeyW', false);
      if (agachado) s.tecla('KeyC');
      s.pasos(0.3);
      return [...new Set(s.ruidos.filter((r) => r.origen === 'jugador').map((r) => r.intensidad))];
    };
    return { depie: pasar(false), agachado: pasar(true) };
  });
  expect(cruje.depie).toContain(0.46);
  expect(cruje.agachado).toContain(0.14);
  expect(cruje.agachado).not.toContain(0.46);
  expect(errores).toEqual([]);
});

test('él va a ver qué se rompió y no me caza por eso; si le doy a él, no le pasa nada y sabe dónde estoy', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await empezar(page, errores);
  const probar = (alCuerpo: boolean) => page.evaluate((alCuerpo) => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    const s = window.__s;
    const m = window.__man;
    const { entidad, jugador } = ctx;
    const paso = (): void => {
      ctx.director.bloquear(5);
      J.actualizarJuego(1 / 64);
      (ctx.escena.onBeforeRender as () => void)();
    };
    ctx.progreso.marcar?.('medido:401');
    const p = ctx.nivel.puertas.find((q) => q.id === 'p403')!;
    m.ante(p.centro.x, p.centro.z + 1.3, -1, 0, 0);
    s.pasos(0.4);
    const yo = { x: jugador.posicion.x, z: jugador.posicion.z };
    const b = s.sueltos().agregar('botella', yo.x - 0.7, yo.z, ctx);
    m.mirar({ x: b.raiz.position.x, y: 0.15, z: b.raiz.position.z });
    s.pasos(0.2);
    s.tecla('KeyE');
    s.pasos(0.5);
    // Él, en el pasillo: lejos, más allá de donde va a caer, o justo enfrente.
    entidad.puedeManifestarse = true;
    entidad.manifestar(yo.x + (alCuerpo ? -3 : -13), yo.z, ctx);
    entidad.cambiarEstado('investigando', ctx);
    entidad.irHacia(entidad.posicion.x, entidad.posicion.z, ctx);
    // (Más arriba que de frente: a cuatro metros hay una bolsa de basura, y en ella no se rompe; sueltosM40.)
    m.mirar({ x: yo.x - 5, y: alCuerpo ? 1.3 : 2.6, z: yo.z });
    paso();
    s.ruidos.length = 0;
    m.tecla('KeyG');
    paso();
    m.tecla('KeyG', false);
    let cae: { x: number; z: number } | null = null;
    const estados = new Set<string>();
    let cerca = 99;
    for (let k = 0; k < 64 * (alCuerpo ? 1 : 12); k++) {
      paso();
      const r = s.ruidos.find((q) => q.origen === 'entorno' && q.intensidad === 0.8);
      if (r) cae ??= { x: r.x, z: r.z };
      estados.add(entidad.estado ?? 'ninguno');
      if (cae) cerca = Math.min(cerca, Math.hypot(entidad.posicion.x - cae.x, entidad.posicion.z - cae.z));
    }
    const mios = s.ruidos.filter((r) => r.origen === 'jugador' && r.causa === 'otro').map((r) => ({ i: r.intensidad, d: Math.hypot(r.x - yo.x, r.z - yo.z) }));
    const r = { roto: b.fase, cae: cae && Math.hypot(cae.x - yo.x, cae.z - yo.z), cerca, estados: [...estados], mios, fisica: entidad.fisica };
    entidad.cambiarEstado('paredes', ctx);
    entidad.puedeManifestarse = false;
    return r;
  }, alCuerpo);
  const lejos = await probar(false);
  expect(lejos.roto).toBe('roto');
  expect(lejos.mios, 'romperla lejos no me delata').toEqual([]);
  expect(lejos.estados).not.toContain('cazando');
  expect(lejos.cerca, `fue a ver: ${JSON.stringify(lejos)}`).toBeLessThan(3.4);
  const encima = await probar(true);
  expect(encima.roto).toBe('roto');
  expect(encima.fisica, 'no es un arma').toBe(true);
  expect(encima.mios, 'ahora sabe de dónde salió').toEqual([{ i: 0.6, d: 0 }]);
  expect(errores).toEqual([]);
});

test('agachado la dejo en el piso sin que nadie la oiga; con las manos ocultas también se lleva; y no se guarda', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await empezar(page, errores);
  expect(await conUno(page, 'botella')).toBe('botella');
  const r = await page.evaluate(() => {
    const J = window.__juego as unknown as Interno & { cargarDesdePunto(p: unknown): void };
    const { ctx } = J;
    const s = window.__s;
    const b = s.sueltos().llevo!;
    const senuelos: string[] = [];
    ctx.bus.on('grabadora', (g) => void senuelos.push(g.accion));
    // Sin manos a la vista, lo que llevo se ve igual.
    ctx.ajustes.cambiar('manos' as never, false as never);
    s.pasos(0.3);
    const manos = Boolean(ctx.escena.getObjectByName('manos'));
    const seVe = b.raiz.visible && Math.hypot(b.raiz.position.x - ctx.camara.position.x, b.raiz.position.y - ctx.camara.position.y, b.raiz.position.z - ctx.camara.position.z) < 0.8;
    s.tecla('KeyC');
    s.pasos(0.6);
    s.ruidos.length = 0;
    s.tecla('KeyG');
    s.pasos(0.5);
    const dejada = { fase: b.fase, y: b.raiz.position.y, activo: b.activo, lejos: Math.hypot(b.raiz.position.x - ctx.jugador.posicion.x, b.raiz.position.z - ctx.jugador.posicion.z), ruidos: s.ruidos.length, llevo: s.sueltos().llevo };
    s.tecla('KeyC');
    const delMapa = s.sueltos().todos.filter((q) => q.sitio).length;
    J.cargarDesdePunto(s.punto('piso4'));
    return { manos, seVe, dejada, senuelos, antes: delMapa, despues: s.sueltos().todos.length };
  });
  expect(r).toMatchObject({ manos: false, seVe: true, senuelos: [], dejada: { fase: 'parado', y: 0, activo: true, ruidos: 0, llevo: null } });
  expect(r.dejada.lejos).toBeLessThan(0.7);
  expect(r.despues, 'al cargar vuelve lo del mapa y nada más').toBe(r.antes);
  expect(errores).toEqual([]);
});
