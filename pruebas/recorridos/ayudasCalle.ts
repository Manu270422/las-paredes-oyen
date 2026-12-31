// La calle del final, para las pruebas que la miran (calleM32.spec y sombreadoresM35.spec): llegar, cargar el Piso 1 y pararse a mirar.
import type { Page } from '@playwright/test';
import { abrir, type Interno, type V3 } from './ayudasManos';

type Cosa = { visible: boolean; name: string; position: V3; material: { opacity: number; uniforms: Record<string, { value: { r: number; g: number; b: number } & number }> }; children: Cosa[] };

/** El piso de abajo con la puerta abierta, y las herramientas para mirar la calle a mis cuadros. */
export async function calle(page: Page, calidad: string, errores: string[]): Promise<void> {
  await abrir(page, errores);
  // La calidad de las texturas se elige al cargar: la cambio y entro de nuevo.
  await page.evaluate((c) => window.__juego!.ctx.ajustes.cambiar('calidad', c as never), calidad);
  await page.waitForTimeout(300);
  await abrir(page, errores);
  await cargar(page, ['cerradura:1', 'cerradura:2', 'cerradura:3', 'puerta:abierta']);
  // Cada mueble recién llegado se dibuja una vez aunque no se vea (PreparadorModelos): espero a que acaben, y a la camioneta, para
  // contar solo lo de la calle.
  await page.waitForFunction(() => {
    const { nivel, piso, escena } = window.__juego!.ctx;
    const conModelo = piso.mapa.muebles.filter((m) => m.modelo).length;
    return nivel.preparador.pendientes === 0 && nivel.acabados.pendientes === 0 && nivel.muebles.filter((m) => m.modelo).length === conModelo && !!escena.getObjectByName('exterior-camioneta');
  }, null, { timeout: 40_000 });
  await page.waitForTimeout(500);
}
export async function cargar(page: Page, banderas: string[]): Promise<void> {
  await page.evaluate((banderas) => {
    const J = window.__juego as unknown as Interno & { cargarDesdePunto(p: unknown): void };
    J.bucle.iniciar();
    J.cargarDesdePunto({
      piso: 'piso1', dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas: ['llego:piso1', 'ascensor:sin_corriente', ...banderas], inventario: [], documentos: [] },
      otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
    });
    J.ctx.entidad.puedeManifestarse = false;
  }, banderas);
  await page.waitForFunction(() => window.__juego!.ctx.piso.id === 'piso1' && window.__juego!.estado === 'jugando');
  await page.waitForTimeout(1500);
}
/** Me paro en (x, z) mirando a (tx, ty, tz), dejo pasar esos cuadros y congelo el juego ahí. Devuelve lo que se dibujó. */
export const mirar = (page: Page, v: number[], cuadros: number) => page.evaluate(([v, cuadros]) => {
  const J = window.__juego as unknown as Interno & { dibujar(a: number, b: number): void };
  const { ctx } = J;
  J.bucle.detener();
  const info = (ctx.renderizador as unknown as { webgl: { info: { autoReset: boolean; reset(): void; render: { calls: number } } } }).webgl.info;
  const cam = ctx.camara;
  const linterna = ctx.linterna as unknown as { actualizar(dt: number, luz: number, c: unknown): void };
  const [x, z, tx, ty, tz] = v as number[];
  for (let k = 0; k < (cuadros as number); k++) {
    ctx.jugador.posicion.x = x;
    ctx.jugador.posicion.z = z;
    cam.position.set(x, 1.62, z);
    cam.rotation.set(0, 0, 0);
    cam.lookAt(tx, ty, tz);
    cam.updateMatrixWorld(true);
    // La linterna mira a donde miro, como en el juego. Congelada, se quedaba apuntando al vestíbulo y contaba sus sombras.
    linterna.actualizar(1 / 30, Infinity, ctx);
    ctx.nivel.actualizar(1 / 30, ctx, x, z);
  }
  info.autoReset = false;
  J.dibujar(1 / 60, 1 / 60);
  info.reset();
  J.dibujar(1 / 60, 1 / 60);
  const dibujos = info.render.calls;
  info.autoReset = true;
  const afuera = ctx.escena.getObjectByName('exterior') as unknown as Cosa;
  const cosa = (n: string) => ctx.escena.getObjectByName(n) as unknown as Cosa;
  const cielo = cosa('cielo-exterior').material.uniforms;
  const niebla = ctx.escena.fog as unknown as { color: { r: number; g: number; b: number } };
  const { r, g, b } = cielo.polvo.value;
  return {
    dibujos, visible: afuera.visible, velo: cielo.velo.value as number, polvo: [r, g, b], niebla: [niebla.color.r, niebla.color.g, niebla.color.b],
    relieve: { visible: cosa('exterior-relieve').visible, y: cosa('exterior-relieve').position.y }, luz: { visible: cosa('exterior-luz-puerta').visible, cuanto: cosa('exterior-luz-puerta').material.opacity },
    salpica: !!ctx.escena.getObjectByName('exterior-salpicaduras'), mallas: afuera.children.length,
  };
}, [v, cuadros] as const);
