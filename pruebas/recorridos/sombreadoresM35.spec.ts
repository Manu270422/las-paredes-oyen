// LOS SMOOTHSTEP AL REVÉS (CL-09, M35), en el juego real. GLSL ES no dice qué sale cuando el primer borde es mayor que el segundo: en este
// PC sale lo que uno espera, y en un celular puede salir otra cosa. Diez efectos lo hacían así. Lo que vigilo, en las tres calidades:
// 1) con la expresión de ahora el cuadro es el mismo que con la de antes: la lluvia, la camioneta, el asfalto, la mirilla y el derrumbe;
// 2) la comparación los está viendo: al apagar cada efecto, la imagen cambia donde ese efecto se usa;
// 3) de todo lo que compila el juego (lo mío y lo de three.js), ningún smoothstep queda con los bordes al revés.
// Baja no lleva salpicaduras, ni gotas en la camioneta, ni posprocesado (la mirilla es un círculo de CSS): ahí solo quedan los del asfalto.
import { expect, test, type Page } from '@playwright/test';
import { calle, mirar } from './ayudasCalle';
import { abrir, type Interno } from './ayudasManos';

type Calidad = 'baja' | 'media' | 'alta';
/** Cada efecto: cómo lo dice ahora el sombreador (expresión regular), cómo lo decía antes y cómo queda apagado. */
const EFECTOS: Record<string, readonly [ahora: string, antes: string, apagado: string]> = {
  gotas: ['\\(1\\.0 - smoothstep\\(0\\.0, 0\\.3, length\\(o\\)\\)\\)', 'smoothstep(0.3, 0.0, length(o))', '0.0'],
  salpicaduras: ['1\\.0 - smoothstep\\(0\\.0, 0\\.16, (abs\\(r - \\(0\\.25 \\+ 0\\.6 \\* e\\)\\))\\)', 'smoothstep(0.16, 0.0, $1)', '0.0'],
  cebra: ['\\(1\\.0 - smoothstep\\(0\\.25 - w, 0\\.25 \\+ w, (abs\\(fract\\(.+?\\) - 0\\.5\\))\\)\\)', 'smoothstep(0.25 + w, 0.25 - w, $1)', '0.0'],
  gastoLinea: ['\\(1\\.0 - smoothstep\\(0\\.38, 0\\.6, gasto\\)\\)', 'smoothstep(0.6, 0.38, gasto)', '0.0'],
  gastoCebra: ['\\(1\\.0 - smoothstep\\(0\\.4, 0\\.64, gasto\\)\\)', 'smoothstep(0.64, 0.4, gasto)', '0.0'],
  dedo: ['\\(1\\.0 - smoothstep\\(0\\.1, 0\\.42, (length\\(.+?\\* vec2\\(1\\.0, 1\\.7\\)\\))\\)\\)', 'smoothstep(0.42, 0.1, $1)', '0.0'],
  otroDedo: ['\\(1\\.0 - smoothstep\\(0\\.05, 0\\.3, (length\\(.+?\\* vec2\\(1\\.6, 1\\.0\\)\\))\\)\\)', 'smoothstep(0.3, 0.05, $1)', '0.0'],
  rayon: ['\\(1\\.0 - smoothstep\\(0\\.0, 0\\.012, (abs\\(ojo\\.y .+?\\* 9\\.0\\)\\))\\)\\)', 'smoothstep(0.012, 0.0, $1)', '0.0'],
  tubo: ['1\\.0 - smoothstep\\(0\\.8, 1\\.0, r\\)', 'smoothstep(1.0, 0.8, r)', '1.0'],
  filo: ['\\(1\\.0 - smoothstep\\(0\\.0, 0\\.03, abs\\(r - 1\\.025\\)\\)\\)', 'smoothstep(0.03, 0.0, abs(r - 1.025))', '0.0'],
};
const DEL_ASFALTO = ['cebra', 'gastoLinea', 'gastoCebra'];
const DE_LA_MIRILLA = ['dedo', 'otroDedo', 'rayon', 'tubo', 'filo'];

type Medida = { distintos: number; notan: number; maximo: number };
type Foto = { tamano: string; otraVez: Medida; antes: Medida; cambiados: string[]; sin: Record<string, Medida> };
declare global {
  interface Window {
    /** Todo lo que se mandó a compilar, y lo que hay que cambiarle a lo próximo. */
    __glsl: { textos: Set<string>; cambios: Array<[string, string, string]>; aplicados: Set<string> };
  }
}

/** Me pongo entre el juego y la tarjeta gráfica: lo que se compila pasa por aquí, ya armado por three.js. */
async function espiar(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const G: Window['__glsl'] = (window.__glsl = { textos: new Set(), cambios: [], aplicados: new Set() });
    const { shaderSource } = WebGL2RenderingContext.prototype;
    WebGL2RenderingContext.prototype.shaderSource = function (s, texto) {
      let t = texto;
      for (const [nombre, busco, pongo] of G.cambios) {
        const otro = t.replace(new RegExp(busco, 'g'), pongo);
        if (otro !== t) G.aplicados.add(nombre);
        t = otro;
      }
      if (!G.cambios.length) G.textos.add(t);
      shaderSource.call(this, s, t);
    };
  });
}

/**
 * El cuadro que hay, con el juego congelado: dos veces igual, con las expresiones de antes, y sin cada uno de `efectos`. Contra el de
 * siempre: cuántos píxeles son distintos, en cuántos se nota (más de 3 niveles de 255) y cuánto cambia el que más. `luz`: cuánto más
 * claro se dibuja (a oscuras, dos imágenes negras también son iguales).
 */
const comparar = (page: Page, efectos: readonly string[], luz = 1): Promise<Foto> => page.evaluate(({ tabla, efectos, luz }) => {
  type Material = { customProgramCacheKey(): string; needsUpdate: boolean };
  const J = window.__juego as unknown as Interno & { dibujar(a: number, b: number): void };
  const { ctx } = J;
  J.bucle.detener();
  const R = ctx.renderizador as unknown as { webgl: { getContext(): WebGL2RenderingContext }; post: { material: Material } | null; adaptacion: number };
  const gl = R.webgl.getContext();
  const deAntes = R.adaptacion;
  R.adaptacion *= luz;
  const materiales = new Set<Material>(R.post ? [R.post.material] : []);
  ctx.escena.getObjectByName('exterior')?.traverse((o) => {
    if (/^exterior-(camioneta|salpicaduras|calzada)$/.test(o.name)) materiales.add((o as unknown as { material: Material }).material);
  });
  const deSiempre = new Map([...materiales].map((m) => [m, m.customProgramCacheKey]));
  const pintar = (clave: string, cambios: Array<[string, string, string]>) => {
    window.__glsl.cambios = cambios;
    for (const [m, suya] of deSiempre) {
      m.customProgramCacheKey = clave ? () => `${suya.call(m)}|${clave}` : suya;
      m.needsUpdate = true;
    }
    for (let k = 0; k < 2; k++) J.dibujar(0, 0);
    window.__glsl.cambios = [];
    const px = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return px;
  };
  const base = pintar('', []);
  const contra = (otro: Uint8Array) => {
    const r = { distintos: 0, notan: 0, maximo: 0 };
    if (otro.length !== base.length) throw new Error('cambió el tamaño del cuadro');
    for (let i = 0; i < base.length; i += 4) {
      const d = Math.max(Math.abs(base[i] - otro[i]), Math.abs(base[i + 1] - otro[i + 1]), Math.abs(base[i + 2] - otro[i + 2]));
      if (d > 0) r.distintos++;
      if (d > 3) r.notan++;
      r.maximo = Math.max(r.maximo, d);
    }
    return r;
  };
  const otraVez = contra(pintar('', []));
  window.__glsl.aplicados.clear();
  // Otra clave cada vez: con la misma, three.js usaría el que ya compiló y no quedaría constancia de con qué se comparó.
  const antes = contra(pintar(`antes-${performance.now()}`, Object.entries(tabla).map(([n, [ahora, vieja]]) => [n, ahora, vieja])));
  const cambiados = [...window.__glsl.aplicados].sort();
  const sin = Object.fromEntries(efectos.map((n) => [n, contra(pintar(`sin-${n}`, [[n, tabla[n][0], tabla[n][2]]]))]));
  R.adaptacion = deAntes;
  pintar('', []);
  return { tamano: `${gl.drawingBufferWidth}x${gl.drawingBufferHeight}`, otraVez, antes, cambiados, sin };
}, { tabla: EFECTOS, efectos, luz });

/** Los smoothstep con dos números por bordes, y el primero no es el menor. */
const alReves = (page: Page) => page.evaluate(() => {
  const n = '(-?\\d*\\.?\\d+(?:[eE]-?\\d+)?)';
  return { textos: window.__glsl.textos.size, malos: [...window.__glsl.textos].flatMap((t) => [...t.matchAll(new RegExp(`smoothstep\\(\\s*${n}\\s*,\\s*${n}\\s*,.{0,60}`, 'g'))].filter((m) => Number(m[1]) >= Number(m[2])).map((m) => m[0])) };
});

let errores: string[];
test.beforeEach(() => {
  errores = [];
});
test.afterEach(() => {
  expect(errores, 'errores de consola').toEqual([]);
});

function igual(f: Foto, donde: string, debian: readonly string[]): void {
  console.log(donde, JSON.stringify(f));
  expect(f.otraVez, `${donde}: el mismo cuadro dos veces es el mismo`).toEqual({ distintos: 0, notan: 0, maximo: 0 });
  for (const n of debian) expect(f.cambiados, `${donde}: se comparó con la expresión de antes`).toContain(n);
  // El redondeo de 1 − x puede mover un píxel suelto un nivel de 255: eso no se ve.
  expect(f.antes.maximo, `${donde}: igual que antes`).toBeLessThanOrEqual(1);
  for (const [n, m] of Object.entries(f.sin)) expect(m.distintos, `${donde}: sin «${n}» se nota`).toBeGreaterThan(20);
}

for (const calidad of ['baja', 'media', 'alta'] as const satisfies readonly Calidad[]) {
  const conTodo = calidad !== 'baja';

  test(`la calle en ${calidad}: la lluvia, la camioneta, el asfalto mojado y el derrumbe, iguales que antes`, async ({ page }, info) => {
    test.setTimeout(300_000);
    await espiar(page);
    await calle(page, calidad, errores);
    const foto = (nombre: string) => page.screenshot({ path: info.outputPath(`${nombre}-${calidad}.png`) });
    const debian = conTodo ? [...DEL_ASFALTO, 'gotas', 'salpicaduras'] : DEL_ASFALTO;

    await mirar(page, [14.2, 23.6, 17.4, -0.1, 27.2], 20);
    igual(await comparar(page, conTodo ? [...DEL_ASFALTO, 'salpicaduras'] : DEL_ASFALTO), `asfalto y lluvia, ${calidad}`, debian);
    await foto('asfalto');

    await mirar(page, [26.2, 26.6, 28.2, 1.0, 29], 20);
    igual(await comparar(page, conTodo ? ['gotas'] : []), `camioneta, ${calidad}`, debian);
    await foto('camioneta');

    // El desenlace: cayendo, con el polvo encima y asentado.
    await page.evaluate(() => {
      const { nivel } = window.__juego!.ctx;
      nivel.exterior!.derrumbe.iniciar();
      nivel.ocultarAdentro();
    });
    for (const [cuando, cuadros] of [['cayendo', 60], ['polvo', 195], ['asentado', 600]] as const) {
      await mirar(page, [13, 31.2, 21, 3, 19.5], cuadros);
      igual(await comparar(page, []), `derrumbe ${cuando}, ${calidad}`, debian);
      await foto(`derrumbe-${cuando}`);
    }
    const g = await alReves(page);
    expect(g.textos).toBeGreaterThan(20);
    expect(g.malos).toEqual([]);
  });

  test(`la mirilla en ${calidad}: ${conTodo ? 'el vidrio, el tubo y su filo, iguales que antes' : 'un círculo de CSS, sin sombreador'}`, async ({ page }, info) => {
    test.setTimeout(240_000);
    await espiar(page);
    await abrir(page, errores);
    await page.evaluate((c) => window.__juego!.ctx.ajustes.cambiar('calidad', c as never), calidad);
    await page.waitForTimeout(1500);
    const mira = await page.evaluate(async () => {
      const { ctx } = window.__juego!;
      const P = window.__piloto!;
      const m = ctx.nivel.mirillas.find((x) => x.id === 'mirilla:p401') as unknown as { mirando: number; frente(l: number, a: number): { x: number; z: number }; puntoInteraccion(d: unknown): { x: number; y: number; z: number } };
      const p = m.frente(-0.8, 0);
      ctx.jugador.teletransportar(p.x / 1.3, p.z / 1.3, 0);
      await P.esperarJuego(0.25);
      const ojo = m.puntoInteraccion(ctx.jugador.posicion.clone());
      P.mirarA(ojo.x, ojo.y, ojo.z);
      await P.esperarJuego(0.15);
      await P.pulsar('KeyE');
      await P.esperarJuego(2.5);
      return { mirando: m.mirando, mira: ctx.renderizador.efectos.lente.mira, velo: ctx.renderizador.efectos.lente.velo };
    });
    expect(mira).toMatchObject({ mira: 1, velo: 0 });
    const suyos = conTodo ? DE_LA_MIRILLA : [];
    const f = await comparar(page, suyos);
    igual(f, `mirilla, ${calidad}`, suyos);
    // Los dedos y el rayón solo se notan contra la luz: el mismo cuadro, veinte veces más claro.
    igual(await comparar(page, suyos, 20), `mirilla a plena luz, ${calidad}`, suyos);
    await page.screenshot({ path: info.outputPath(`mirilla-${calidad}.png`) });
    if (!conTodo) {
      expect(f.cambiados, 'ninguno de los diez se usa aquí').toEqual([]);
      await expect(page.locator('.lente')).toBeVisible();
    }
    expect((await alReves(page)).malos).toEqual([]);
  });
}
