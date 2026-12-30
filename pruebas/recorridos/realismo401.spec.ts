// El 401 como referencia visual y técnica (M17, «Realismo ambiental del apartamento 401»), en el juego real:
// 1) la imagen del televisor está al derecho: la cabeza de la silueta queda arriba de los hombros y la franja baja;
// 2) preparar el fondo del menú no enciende el sonido del televisor (ni al arrancar ni al volver al menú), y en la
//    partida sí suena;
// 3) al cambiar de piso, las imágenes (ImageBitmap) de los modelos se cierran una vez, cuando el último las suelta,
//    nunca mientras se usan; y entrar y salir del 401 varias veces no hace crecer la memoria de la GPU;
// 4) un modelo con una textura que no se puede decodificar no reemplaza a su mueble provisional (los demás sí cargan);
// 5) los acabados antiguos: las texturas reales llegan y se ponen en sus materiales (sin compilar nada nuevo), el
//    desgaste y lo eléctrico son una llamada de dibujo cada uno, no estorban al caminar, y la frase del baño no queda
//    tapada; al dejar el piso, los materiales vuelven a sus procedurales y las imágenes reales se cierran;
// 6) sin red para las texturas reales, quedan las procedurales y el juego sigue sin errores.
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

const ERRORES_DE_TEXTURA_ROTA = /GLTFLoader: Couldn't load texture|Failed to load resource|ERR_FAILED|decode|InvalidStateError/i;

async function abrir(page: Page, errores: string[]): Promise<void> {
  page.on('console', (m) => {
    if (m.type() === 'error') errores.push(m.text());
  });
  page.on('pageerror', (e) => errores.push(String(e)));
  await page.goto('/');
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
}

async function jugar(page: Page): Promise<void> {
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  await instalarPiloto(page);
}

/** Espero a que lleguen los nueve modelos del 401. */
/** Todos los que pide el mapa del piso (los nueve del 401 y, desde M24, los cuatro del 403). */
const MODELOS_DEL_PISO = 13;

async function esperarModelos(page: Page): Promise<number> {
  return page.evaluate(async () => {
    const { ctx } = window.__juego!;
    const limite = performance.now() + 25_000;
    const cuantos = () => ctx.nivel.muebles.filter((m) => m.modelo !== null).length;
    const pedidos = ctx.piso.mapa.muebles.filter((m) => m.modelo).length;
    while (cuantos() < pedidos && performance.now() < limite) await new Promise((r) => setTimeout(r, 50));
    return cuantos();
  });
}

test('la silueta del televisor está al derecho y el fondo del menú no lo hace sonar', async ({ page }) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
  await abrir(page, errores);

  // En la pantalla de inicio (el fondo ya se preparó al arrancar): el televisor está encendido pero callado.
  const menu = await page.evaluate(async () => {
    const J = window.__juego!;
    const { ctx } = J;
    const tele = ctx.nivel.televisores[0];
    const interno = tele as unknown as { estatica: unknown; zumbido: unknown };
    const oidos: string[] = [];
    const dejar = ctx.audio.observar((id) => oidos.push(id));
    // Vuelvo a preparar el fondo como al volver al menú (el mismo camino que usa el juego).
    (J as unknown as { fondoMenu: { preparar(c: unknown): void } }).fondoMenu.preparar(ctx);
    await new Promise((r) => setTimeout(r, 1500));
    dejar();
    return {
      encendido: tele.encendido,
      callado: interno.estatica === null && interno.zumbido === null,
      sonidosTele: oidos.filter((id) => id === 'estatica_tv' || id === 'zumbido').length,
    };
  });
  expect(menu).toEqual({ encendido: true, callado: true, sonidosTele: 0 });

  await jugar(page);
  const r = await page.evaluate(async () => {
    const J = window.__juego!;
    const P = window.__piloto!;
    const { ctx } = J;
    const tele = ctx.nivel.televisores[0];
    const interno = tele as unknown as {
      estatica: unknown;
      presencia: number;
      franja: number;
      suave: boolean;
      pixeles: Uint8Array;
      dibujar(): void;
    };
    await P.esperarJuego(0.5);
    const sonando = interno.estatica !== null;

    // La silueta, con ella «encima» (fuerzo la presencia y dibujo muchas veces para promediar la nieve).
    const ANCHO = 96;
    const ALTO = 72;
    interno.suave = false;
    const suma = new Float64Array(ALTO);
    const veces = 120;
    for (let k = 0; k < veces; k++) {
      interno.presencia = 1;
      interno.franja = 0.7; // la franja, lejos de las tres filas que comparo
      interno.dibujar();
      for (let y = 0; y < ALTO; y++) {
        let fila = 0;
        for (let x = 44; x < 52; x++) fila += interno.pixeles[(y * ANCHO + x) * 4 + 2];
        suma[y] += fila / 8;
      }
    }
    const brillo = (desdeArriba: number) => suma[Math.round((1 - desdeArriba) * ALTO - 0.5)] / veces;
    // Arriba de todo, sobre la cabeza: nieve sola. A la altura de la cabeza y abajo (hombros): más oscuro.
    const sobreLaCabeza = brillo(0.12);
    const cabeza = brillo(0.4);
    const hombros = brillo(0.85);

    // La franja baja: con el tiempo, su fila oscura avanza hacia abajo (en la textura, hacia la fila 0).
    interno.presencia = 0;
    const filaFranja = (f: number) => {
      interno.franja = f;
      const s = new Float64Array(ALTO);
      for (let k = 0; k < 60; k++) {
        interno.dibujar();
        for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x += 4) s[y] += interno.pixeles[(y * ANCHO + x) * 4 + 2];
      }
      let min = 0;
      for (let y = 1; y < ALTO; y++) if (s[y] < s[min]) min = y;
      return min;
    };
    const franjaAntes = filaFranja(0.3);
    const franjaDespues = filaFranja(0.6);
    return {
      sonando,
      cabezaOscura: cabeza < sobreLaCabeza - 20,
      hombrosOscuros: hombros < sobreLaCabeza - 20,
      franjaBaja: franjaDespues < franjaAntes,
      estado: J.estado,
    };
  });
  expect(r).toEqual({ sonando: true, cabezaOscura: true, hombrosOscuros: true, franjaBaja: true, estado: 'jugando' });
  expect(errores).toEqual([]);
});

test('al dejar el piso, las imágenes de los modelos se cierran una vez y entrar y salir no hace crecer la memoria', async ({ page }) => {
  test.setTimeout(300_000);
  const errores: string[] = [];
  await abrir(page, errores);
  await jugar(page);
  expect(await esperarModelos(page)).toBe(MODELOS_DEL_PISO);

  const r = await page.evaluate(async () => {
    const J = window.__juego!;
    const P = window.__piloto!;
    const { ctx } = J;
    const ruta = '/pruebas/recorridos/pisoDePrueba.ts';
    const { PISO_DE_PRUEBA } = (await import(/* @vite-ignore */ ruta)) as typeof import('./pisoDePrueba');
    const rutaCatalogo = '/src/pisos/catalogo.ts';
    const { pisoPorId } = (await import(/* @vite-ignore */ rutaCatalogo)) as typeof import('../../src/pisos/catalogo');
    const viaje = (J as unknown as { viajeEscalera: { viajar(p: unknown, l: string, c: unknown): void } }).viajeEscalera;
    const llegarA = async (id: string) => {
      const limite = performance.now() + 20_000;
      while (!(J.estado === 'jugando' && ctx.piso.id === id) && performance.now() < limite) await P.esperarReal(30);
      await P.esperarJuego(0.3);
    };
    const esperarModelos = async () => {
      const limite = performance.now() + 25_000;
      while (ctx.nivel.muebles.filter((m) => m.modelo !== null).length < ctx.piso.mapa.muebles.filter((m) => m.modelo).length && performance.now() < limite) await P.esperarReal(50);
      // Y que se hayan dibujado (los modelos entran de a uno por cuadro).
      await P.esperarJuego(1);
    };
    /** Las ImageBitmap de los modelos puestos, cada una una vez. */
    const imagenes = () => {
      const s = new Set<ImageBitmap>();
      for (const m of ctx.nivel.muebles)
        m.modelo?.traverse((o) => {
          const malla = o as unknown as { isMesh?: boolean; material?: Record<string, unknown> | Record<string, unknown>[] };
          if (!malla.isMesh || !malla.material) return;
          for (const mat of Array.isArray(malla.material) ? malla.material : [malla.material])
            for (const v of Object.values(mat)) {
              const img = (v as { isTexture?: boolean; image?: unknown } | null)?.isTexture ? (v as { image: unknown }).image : null;
              if (img instanceof ImageBitmap) s.add(img);
            }
        });
      return [...s];
    };
    /** Lo que ocupa la escena en la GPU (dibujo una vez sin descartar lo que queda fuera de la cámara). */
    const memoriaGPU = () => {
      const webgl = ctx.renderizador.webgl;
      // También lo de los cuartos con la puerta cerrada, que no se dibuja solo (M18): si no, la cuenta depende de cuánto
      // alcanzó a estrenarse antes de medir.
      ctx.nivel.cuartos.mostrarTodo();
      const descartables: Array<{ frustumCulled: boolean }> = [];
      ctx.escena.traverse((o) => {
        if (o.frustumCulled) {
          o.frustumCulled = false;
          descartables.push(o);
        }
      });
      webgl.setRenderTarget(null);
      webgl.render(ctx.escena, ctx.camara);
      for (const o of descartables) o.frustumCulled = true;
      return { geometrias: webgl.info.memory.geometries, texturas: webgl.info.memory.textures };
    };

    // Calidad fija: con el equipo muy ocupado, la automática baja a mitad de la prueba, suelta los lienzos del posproceso
    // y la cuenta de texturas cambia sin que haya ninguna fuga (M20).
    ctx.ajustes.cambiar('calidad', 'media');
    // Cuento los cierres: ninguna imagen debe cerrarse dos veces, ni mientras su modelo sigue puesto.
    const cierres = new Map<ImageBitmap, number>();
    const cerrarOriginal = ImageBitmap.prototype.close;
    ImageBitmap.prototype.close = function (this: ImageBitmap) {
      cierres.set(this, (cierres.get(this) ?? 0) + 1);
      cerrarOriginal.call(this);
    };

    // Las texturas reales del 401 (M17): las de sus materiales compartidos y la del desgaste.
    const materiales = (J as unknown as { materiales: { obtener(id: string): { map: { image: unknown } | null }; suciedad: { map: { image: unknown } | null } } })
      .materiales;
    const fotos = () =>
      ['paredPapelViejo', 'paredAzulejoRoto', 'pisoBaldosa', 'techoViejo']
        .map((id) => materiales.obtener(id).map?.image)
        .concat(materiales.suciedad.map?.image)
        .filter((i): i is ImageBitmap => i instanceof ImageBitmap);
    const limiteFotos = performance.now() + 20_000;
    while (fotos().length < 5 && performance.now() < limiteFotos) await P.esperarReal(50);
    const fotosAntes = fotos();
    const primeras = imagenes();
    const vivasAntes = primeras.every((i) => i.width > 0);
    const memorias: Array<{ geometrias: number; texturas: number }> = [memoriaGPU()];
    let cerradasAlSalir = true;
    let dobles = 0;
    let nuevasVivas = true;
    let actuales = primeras;
    let fotosCerradas = true;
    let fotosDevueltas = true;
    let fotosActuales = fotosAntes;
    for (let vuelta = 0; vuelta < 3; vuelta++) {
      viaje.viajar(PISO_DE_PRUEBA, 'escalera', ctx);
      await llegarA('pruebaAbajo');
      cerradasAlSalir &&= actuales.every((i) => i.width === 0 && cierres.get(i) === 1);
      fotosCerradas &&= fotosActuales.every((i) => i.width === 0 && cierres.get(i) === 1);
      // El piso de prueba usa el plano del Piso 4 (con el 401): pide sus texturas de nuevo. Ninguna imagen cerrada
      // queda puesta en un material.
      fotosDevueltas &&= fotos().every((i) => i.width > 0);
      viaje.viajar(pisoPorId('piso4'), 'escalera', ctx);
      await llegarA('piso4');
      await esperarModelos();
      actuales = imagenes();
      const limite = performance.now() + 20_000;
      while (fotos().length < 5 && performance.now() < limite) await P.esperarReal(50);
      fotosActuales = fotos();
      nuevasVivas &&= actuales.length === primeras.length && actuales.every((i) => i.width > 0 && !cierres.has(i));
      memorias.push(memoriaGPU());
    }
    for (const n of cierres.values()) if (n > 1) dobles++;
    ImageBitmap.prototype.close = cerrarOriginal;
    return {
      imagenes: primeras.length,
      vivasAntes,
      cerradasAlSalir,
      dobles,
      nuevasVivas,
      memorias,
      fotos: fotosAntes.length,
      fotosCerradas,
      fotosDevueltas,
      fotosVuelven: fotosActuales.length === 5 && fotosActuales.every((i) => i.width > 0),
      estado: J.estado,
    };
  });
  console.log('memoria por vuelta', JSON.stringify(r.memorias), 'imágenes', r.imagenes);
  expect(r.imagenes).toBeGreaterThan(8);
  expect({
    vivasAntes: r.vivasAntes,
    cerradasAlSalir: r.cerradasAlSalir,
    dobles: r.dobles,
    nuevasVivas: r.nuevasVivas,
    fotos: r.fotos,
    fotosCerradas: r.fotosCerradas,
    fotosDevueltas: r.fotosDevueltas,
    fotosVuelven: r.fotosVuelven,
    estado: r.estado,
  }).toEqual({
    vivasAntes: true,
    cerradasAlSalir: true,
    dobles: 0,
    nuevasVivas: true,
    fotos: 5,
    fotosCerradas: true,
    fotosDevueltas: true,
    fotosVuelven: true,
    estado: 'jugando',
  });
  // De la segunda vuelta en adelante, la memoria no crece (la primera puede diferir por lo que el arranque dejó).
  const [, segunda, ...resto] = r.memorias;
  for (const m of resto) expect(m).toEqual(segunda);
  expect(errores).toEqual([]);
});

test('un modelo con una textura rota no reemplaza a su mueble provisional', async ({ page }) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
  // La ratonera, con los bytes de su primera imagen dañados (el archivo llega entero; la imagen no se decodifica).
  const glb = readFileSync(new URL('../../public/modelos/muebles/ratonera_01.glb', import.meta.url));
  const largoJson = glb.readUInt32LE(12);
  const json = JSON.parse(glb.subarray(20, 20 + largoJson).toString('utf8')) as {
    images: Array<{ bufferView: number }>;
    bufferViews: Array<{ byteOffset?: number; byteLength: number }>;
  };
  const inicioBin = 20 + largoJson + 8;
  const vista = json.bufferViews[json.images[0].bufferView];
  const danado = Buffer.from(glb);
  danado.fill(0, inicioBin + (vista.byteOffset ?? 0), inicioBin + (vista.byteOffset ?? 0) + 64);
  await page.route('**/modelos/muebles/ratonera_01.glb', (ruta) => ruta.fulfill({ body: danado, contentType: 'model/gltf-binary' }));

  await abrir(page, errores);
  await jugar(page);
  const r = await page.evaluate(async () => {
    const J = window.__juego!;
    const P = window.__piloto!;
    const { ctx } = J;
    const limite = performance.now() + 25_000;
    const conModelo = () => ctx.nivel.muebles.filter((m) => m.modelo !== null);
    while (conModelo().length < ctx.piso.mapa.muebles.filter((m) => m.modelo).length - 1 && performance.now() < limite) await P.esperarReal(50);
    await P.esperarJuego(2);
    const ratonera = ctx.nivel.muebles.find((m) => m.tipo === 'ratonera')!;
    return {
      conModelo: conModelo().length,
      ratoneraProvisional: ratonera.modelo === null && ratonera.objeto.children.every((c) => c.visible),
      estado: J.estado,
    };
  });
  expect(r).toEqual({ conModelo: MODELOS_DEL_PISO - 1, ratoneraProvisional: true, estado: 'jugando' });
  // Solo los avisos de la imagen dañada, ningún error del juego.
  expect(errores.filter((e) => !ERRORES_DE_TEXTURA_ROTA.test(e))).toEqual([]);
});

test('los acabados antiguos del 401: texturas reales, desgaste y lo eléctrico, sin estorbar ni tapar la frase', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  await abrir(page, errores);
  await jugar(page);
  const r = await page.evaluate(async () => {
    const J = window.__juego!;
    const P = window.__piloto!;
    const { ctx } = J;
    const webgl = ctx.renderizador.webgl;
    const acabados = ctx.nivel.acabados;
    const limite = performance.now() + 25_000;
    while ((acabados.pendientes > 0 || ctx.nivel.muebles.filter((m) => m.modelo).length < ctx.piso.mapa.muebles.filter((m) => m.modelo).length) && performance.now() < limite) await P.esperarReal(50);
    await P.esperarJuego(1);
    type Mat = { map: { image: unknown } | null; normalMap: unknown; roughnessMap: unknown };
    const materiales = (J as unknown as { materiales: { obtener(id: string): Mat; suciedad: Mat; aplicarFoto(id: string, c: null): void } }).materiales;
    /** Dibujo toda la escena (sin descartar lo que queda fuera de la cámara) y cuento los programas de shader. */
    const programas = () => {
      const desc: Array<{ frustumCulled: boolean }> = [];
      ctx.escena.traverse((o) => {
        if (o.frustumCulled) {
          o.frustumCulled = false;
          desc.push(o);
        }
      });
      webgl.render(ctx.escena, ctx.camara);
      for (const o of desc) o.frustumCulled = true;
      return webgl.info.programs?.length ?? 0;
    };
    // Cambiar de texturas no compila nada: quito las reales (vuelven las procedurales), dibujo, y las devuelvo.
    const ids = ['paredPapelViejo', 'paredAzulejoRoto', 'pisoBaldosa', 'techoViejo'];
    const p1 = programas();
    const guardadas = ids.map((id) => ({ ...materiales.obtener(id) }));
    const atlas = materiales.suciedad.map;
    for (const f of ['papel', 'bano', 'baldosa', 'techo', 'suciedad']) materiales.aplicarFoto(f, null);
    const p2 = programas();
    ids.forEach((id, i) => Object.assign(materiales.obtener(id), { map: guardadas[i].map, normalMap: guardadas[i].normalMap, roughnessMap: guardadas[i].roughnessMap }));
    materiales.suciedad.map = atlas;
    const p3 = programas();
    const puestas = [...acabados.puestas].sort();
    const conFoto = ['paredPapelViejo', 'paredAzulejoRoto', 'pisoBaldosa', 'techoViejo'].filter(
      (id) => materiales.obtener(id).map?.image instanceof ImageBitmap,
    );
    const mallas = acabados.objeto.children.map((o) => o.name).sort();

    // Lo dibujado: el desgaste, lo eléctrico, las tuberías y los adornos (M18) son una malla cada uno (una llamada).
    const desgaste = acabados.objeto.children.find((o) => o.name === 'desgaste') as unknown as { geometry: { index: { count: number } } };
    const cuadros = desgaste.geometry.index.count / 6;

    // La frase del baño: ninguna marca del mapa cae sobre ella (x 11.5, a 1.5 m, 0.95 x 0.42 en el muro y = 1).
    const C = 1.3;
    const frase = { x0: 11.5 * C - 0.475, x1: 11.5 * C + 0.475, y0: 1.5 - 0.21, y1: 1.5 + 0.21 };
    const marcas = ctx.piso.mapa.marcas ?? [];
    const tapan = marcas.filter((m) => {
      if (m.cara !== '+z' || m.y !== 1) return false;
      const r = Math.hypot(m.ancho, m.alto) / 2;
      const cx = m.x * C;
      const cy = m.altura ?? 1.35;
      return cx + r > frase.x0 && cx - r < frase.x1 && cy + r > frase.y0 && cy - r < frase.y1;
    }).length;

    // Camino por el 401 (lo eléctrico y el desgaste no tienen colisión: no estorban).
    // (Los mismos tramos del recorrido del 401 amueblado, más la entrada al baño.)
    /** Abro una puerta como el jugador: la miro y pulso E. */
    const abrirPuerta = async (id: string) => {
      const puerta = ctx.nivel.puertas.find((p) => p.id === id)!;
      const hoja = puerta.puntoInteraccion();
      P.mirarA(hoja.x, hoja.y, hoja.z);
      await P.esperarJuego(0.3);
      await P.pulsar('KeyE');
      const limitePuerta = performance.now() + 5000;
      while (!puerta.abierta && performance.now() < limitePuerta) await P.esperarReal(30);
      await P.esperarJuego(0.8);
    };
    await P.caminar([[3.6, 10.5], [7.5, 10.5]]);
    await abrirPuerta('p401');
    await P.caminar([[7.5, 9.5], [7.5, 7.6], [9.9, 7.2], [11.6, 7.2], [11.5, 5.6]], 0.2);
    await abrirPuerta('pBano401');
    await P.caminar([[11.5, 4.4], [11.5, 3.2]], 0.2);
    const enBano = ctx.memoria.habitacionActual;
    await P.caminar([[11.5, 4.4], [11.5, 5.6], [11.6, 7.2], [9.0, 7.2], [7.5, 7.6], [6.5, 7.6], [6.5, 6], [6.5, 4.5], [6.5, 3.5]], 0.2);
    const enDormitorio = ctx.memoria.habitacionActual;
    await P.caminar([[6.5, 4.5], [6.5, 6], [6.5, 7.6], [7.5, 7.6], [7.5, 9.5], [7.5, 10.5]], 0.2);
    const afuera = ctx.memoria.habitacionActual;
    // Al destruirse los acabados (lo que pasa al cambiar de piso), los materiales compartidos vuelven a sus
    // texturas procedurales (un lienzo) y la capa de desgaste a su blanco.
    acabados.destruir();
    const devueltas =
      ['paredPapelViejo', 'paredAzulejoRoto', 'pisoBaldosa', 'techoViejo'].every((id) => materiales.obtener(id).map?.image instanceof HTMLCanvasElement) &&
      !((J as unknown as { materiales: { suciedad: { map: { image: unknown } } } }).materiales.suciedad.map.image instanceof ImageBitmap);
    return {
      programasNuevos: Math.max(p2, p3) - p1,
      conFoto,
      puestas,
      sinLlegar: acabados.sinLlegar.length,
      mallas,
      cuadros: cuadros > 100,
      tapan,
      recorrido: [enBano, enDormitorio],
      afuera,
      devueltas,
      superficie: ctx.piso.mapa.habitaciones.find((h) => h.id === 'sala401')?.piso,
      estado: J.estado,
    };
  });
  console.log('cuadros de desgaste y programas nuevos', JSON.stringify(r));
  expect(r).toEqual({
    programasNuevos: 0,
    conFoto: ['paredPapelViejo', 'paredAzulejoRoto', 'pisoBaldosa', 'techoViejo'],
    puestas: ['baldosa', 'bano', 'papel', 'suciedad', 'techo'],
    sinLlegar: 0,
    mallas: ['decoracion', 'desgaste', 'electricos', 'tuberias'],
    cuadros: true,
    tapan: 0,
    recorrido: ['bano401', 'dormitorio401'],
    afuera: 'pasillo',
    devueltas: true,
    superficie: 'granito',
    estado: 'jugando',
  });
  expect(errores).toEqual([]);
});

test('sin red para las texturas reales, quedan las procedurales y el juego sigue', async ({ page }) => {
  test.setTimeout(180_000);
  const errores: string[] = [];
  await page.route('**/texturas/apartamento/*.webp', (ruta) => ruta.abort());
  await abrir(page, errores);
  await jugar(page);
  const r = await page.evaluate(async () => {
    const J = window.__juego!;
    const P = window.__piloto!;
    const { ctx } = J;
    const acabados = ctx.nivel.acabados;
    const limite = performance.now() + 20_000;
    while (acabados.pendientes > 0 && performance.now() < limite) await P.esperarReal(50);
    await P.esperarJuego(1);
    const materiales = (J as unknown as { materiales: { obtener(id: string): { map: { image: unknown } | null } } }).materiales;
    const procedurales = ['paredPapelViejo', 'paredAzulejoRoto', 'pisoBaldosa', 'techoViejo'].every(
      (id) => materiales.obtener(id).map?.image instanceof HTMLCanvasElement,
    );
    return { sinLlegar: acabados.sinLlegar.length, puestas: acabados.puestas.length, procedurales, estado: J.estado };
  });
  expect(r).toEqual({ sinLlegar: 5, puestas: 0, procedurales: true, estado: 'jugando' });
  expect(errores.filter((e) => !/Failed to load resource|ERR_FAILED/i.test(e))).toEqual([]);
});
