// LO QUE SE LANZA, CON CUERPO DE VERDAD (M40), en el juego real y con lo nuevo prendido. Son los casos de Codex R20 y sus vecinos:
// 1) CX-53: nada cruza una puerta cerrada, ni al salir de la mano ni pateado ni hecho pedazos; con ella abierta, pasa. Por los dos lados;
// 2) CX-56: con el audio cortado no queda ni un sonido esperando su turno, pero él lo oye igual;
// 3) un toque lanza, mantener lanza más lejos, y agacharme con el brazo atrás es arrepentirme;
// 4) una lata que se recoge no es un comodín: a mi lado, mientras él me escucha, la segunda me delata; lejos, se lo lleva una vez.
// 5) en algo blando una botella no se rompe y casi no llama; en el piso, sí;
// 6) al azar por los cuatro pisos, con las puertas como caigan: nada atraviesa nada, todo cae y todo suena.
import { expect, test, type Page } from '@playwright/test';
import { abrir, type Interno } from './ayudasManos';

type Ruido = { intensidad: number; origen: string; causa?: string; x: number; z: number };
interface Pieza {
  fase: string;
  activo: boolean;
  interactuar(ctx: unknown): void;
  raiz: { position: { x: number; y: number; z: number } };
}
interface Sueltos {
  llevo: Pieza | null;
  impulso: number;
  vidrios: { pedazos: Array<{ p: { x: number; z: number } }>; limpiar(): void } | null;
  agregar(tipo: string, x: number, z: number, ctx: unknown): Pieza;
  tomar(s: Pieza, ctx: unknown): void;
  quitarAgregados(): void;
}
type Hoja = { llave: string | null; fijarInstantaneo(abierta: boolean): void };
declare global {
  interface Window {
    __m40: {
      s(): Sueltos;
      ruidos: Ruido[];
      /** Un cuadro con ella donde esté (el de las manos la devuelve siempre a las paredes). */
      paso(): void;
      pasos(s: number): void;
      /** De pie en un punto, mirando hacia (dx, dz), con uno en la mano. */
      con(tipo: string, x: number, z: number, dx: number, dz: number): Pieza;
    };
  }
}

async function empezar(page: Page, errores: string[]): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('las-paredes-oyen:creador:novedades', 'true'));
  await abrir(page, errores);
  await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    J.bucle.detener();
    const s = () => (ctx.nivel as unknown as { sueltos: Sueltos }).sueltos;
    const paso = (): void => {
      ctx.director.bloquear(5);
      J.actualizarJuego(1 / 64);
      (ctx.escena.onBeforeRender as () => void)();
    };
    const pasos = (t: number): void => {
      for (let k = 0; k < t * 64; k++) paso();
    };
    window.__m40 = {
      s, paso, pasos, ruidos: [],
      con(tipo, x, z, dx, dz) {
        s().quitarAgregados();
        s().vidrios?.limpiar();
        window.__man.ante(x, z, dx, dz, 0);
        pasos(0.1);
        const o = s().agregar(tipo, x, z, ctx);
        s().tomar(o, ctx);
        pasos(0.1);
        window.__m40.ruidos.length = 0;
        return o;
      },
    };
    ctx.bus.on('ruido', (r) => void window.__m40.ruidos.push({ ...r }));
  });
}

test.describe('Objetos que se lanzan (M40)', () => {
  test.describe.configure({ mode: 'parallel', timeout: 240_000 });

  for (const estado of ['con llave', 'cerrada', 'abierta'] as const)
    test(`una puerta ${estado}: lanzar contra ella desde los dos lados, de frente y de lado, y patear algo contra ella`, async ({ page }) => {
      const errores: string[] = [];
      await empezar(page, errores);
      const r = await page.evaluate((estado) => {
        const { ctx } = window.__juego as unknown as Interno;
        const M = window.__m40;
        const p = ctx.nivel.puertas.find((q) => q.id === 'p402')! as unknown as Hoja & { centro: { x: number }; cajaColision(): { minZ: number; maxZ: number } | null };
        // Donde está la tabla, no el medio del marco.
        p.fijarInstantaneo(false);
        const hoja = p.cajaColision()!;
        const plano = (hoja.minZ + hoja.maxZ) / 2;
        const { x } = p.centro;
        const malos: unknown[] = [];
        const pasan = { lata: 0, botella: 0 };
        let n = 0;
        // (Con 0,32 m quedo en el sitio exacto de Codex: de pie, con la nariz casi en la puerta.)
        const otroLado = (z: number, lado: number) => (z - plano) * lado > 0;
        for (const lado of [1, -1])
          for (const tipo of ['lata', 'botella'] as const)
            for (const giro of [0, 0.6, -0.6, 1.1])
              for (const mantiene of [false, true]) {
                p.llave = estado === 'con llave' ? 'llave402' : null;
                p.fijarInstantaneo(estado === 'abierta');
                const o = M.con(tipo, x, plano - lado * 0.32, Math.sin(giro), lado * Math.cos(giro));
                window.__man.tecla('KeyG');
                for (let k = 0; k < (mantiene ? 56 : 1); k++) M.paso();
                window.__man.tecla('KeyG', false);
                let cruza = 0;
                let dentro = 0;
                for (let k = 0; k < 64 * 2.5; k++) {
                  M.paso();
                  const q = o.raiz.position;
                  if (o.fase === 'roto' || M.s().llevo) continue;
                  if (otroLado(q.z, lado)) cruza++;
                  // Ni por un cuadro con el centro dentro de un muro, una puerta o un mueble (a la altura del piso, que arriba de una mesa sí).
                  if (q.y < 0.2 && ctx.nivel.cajasCercanas(q.x, q.z).some((c) => q.x > c.minX && q.x < c.maxX && q.z > c.minZ && q.z < c.maxZ)) dentro++;
                }
                n++;
                const suena = M.ruidos.filter((q) => q.origen === 'entorno' && otroLado(q.z, lado)).length;
                const esquirlas = o.fase === 'roto' ? M.s().vidrios!.pedazos.filter((e) => otroLado(e.p.z, lado)).length : 0;
                if (estado === 'abierta') {
                  if (giro === 0 && (cruza || suena)) pasan[tipo]++;
                  if (dentro) malos.push({ lado, tipo, giro, mantiene, dentro });
                } else if (cruza || suena || esquirlas || dentro || M.ruidos.length === 0) malos.push({ lado, tipo, giro, mantiene, cruza, suena, esquirlas, dentro, ruidos: M.ruidos.length });
              }
        // Y pateada contra la puerta: antes se le colaba por debajo.
        let patadas = 0;
        if (estado !== 'abierta')
          for (const lado of [1, -1])
            for (const tipo of ['lata', 'botella'])
              for (const lejos of [0.1, 0.2]) {
                M.s().quitarAgregados();
                const cara = lado > 0 ? hoja.minZ : hoja.maxZ;
                window.__man.ante(x, cara - lado * 1.2, 0, lado, 0);
                M.pasos(0.1);
                const o = M.s().agregar(tipo, x, cara - lado * lejos, ctx);
                window.__man.tecla('KeyW');
                window.__man.tecla('ShiftLeft');
                for (let k = 0; k < 64 * 1.6; k++) {
                  M.paso();
                  if (otroLado(o.raiz.position.z, lado)) patadas++;
                }
                window.__man.tecla('KeyW', false);
                window.__man.tecla('ShiftLeft', false);
              }
        return { n, malos, pasan, patadas };
      }, estado);
      expect(r.n).toBe(32);
      expect(r.malos, JSON.stringify(r.malos)).toEqual([]);
      expect(r.patadas, 'pateada, tampoco').toBe(0);
      // Con la puerta abierta el paso es paso: de frente, los dos lados y las dos fuerzas.
      if (estado === 'abierta') expect(r.pasan).toEqual({ lata: 4, botella: 4 });
      expect(errores).toEqual([]);
    });

  test('con el audio cortado no se acumula ni un sonido, y él lo oye igual; al volver, suena lo nuevo y nada de lo viejo', async ({ page }) => {
    const errores: string[] = [];
    await empezar(page, errores);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego as unknown as Interno;
      const M = window.__m40;
      const { audio } = ctx;
      const c = audio.contexto;
      const sueltas = () => [...(audio as unknown as { activas: Set<{ bucle: boolean; terminada: boolean }> }).activas].filter((f) => !f.bucle && !f.terminada);
      const p = ctx.nivel.puertas.find((q) => q.id === 'p402')!;
      const [x, z] = [p.centro.x, p.centro.z - 1];
      const tira = (tipo: string) => {
        M.con(tipo, x, z, -1, 0);
        const antes = new Set(sueltas());
        window.__man.tecla('KeyG');
        M.paso();
        window.__man.tecla('KeyG', false);
        // Lo que se crea en cualquier momento del vuelo, no solo lo que queda al final.
        let nuevas = 0;
        for (let k = 0; k < 64 * 3; k++) {
          M.paso();
          for (const f of sueltas())
            if (!antes.has(f)) {
              antes.add(f);
              nuevas++;
            }
        }
        return { nuevas, ruidos: M.ruidos.filter((q) => q.origen === 'entorno').map((q) => q.intensidad) };
      };
      // La primera, con sonido: la muestra está lista y suena.
      const conSonido = { botella: tira('botella'), lata: tira('lata') };
      // Me lo quitan, y que el vigía no lo devuelva a mitad de la cuenta.
      (audio as unknown as { vigia: { dejar(): void } }).vigia.dejar();
      await c.suspend();
      const cortado = { estado: c.state, botella: tira('botella'), lata: tira('lata') };
      const esperando = sueltas().length;
      await c.resume();
      const vuelve = { estado: c.state, lata: tira('lata') };
      return { conSonido, cortado, esperando, vuelve };
    });
    expect(r.conSonido.botella.nuevas).toBeGreaterThan(0);
    expect(r.conSonido.lata.nuevas).toBeGreaterThan(1);
    expect(r.cortado, JSON.stringify(r)).toMatchObject({ estado: 'suspended', botella: { nuevas: 0, ruidos: [0.8] }, lata: { nuevas: 0 } });
    // Para él no cambió nada: el primer golpe y los rebotes.
    expect(r.cortado.lata.ruidos[0]).toBe(0.58);
    expect(r.cortado.lata.ruidos.length).toBeGreaterThan(1);
    expect(r.vuelve.estado).toBe('running');
    expect(r.vuelve.lata.nuevas).toBeGreaterThan(1);
    expect(errores).toEqual([]);
  });

  test('un toque la manda a unos pasos y mantener, más lejos; agacharme con el brazo atrás es arrepentirme; volver de una pausa no la lanza', async ({ page }) => {
    const errores: string[] = [];
    await empezar(page, errores);
    const r = await page.evaluate(async () => {
      const { ctx } = window.__juego as unknown as Interno;
      const M = window.__m40;
      const p = ctx.nivel.puertas.find((q) => q.id === 'p402')!;
      const [x, z] = [p.centro.x, p.centro.z - 1];
      const lanzar = (s: number) => {
        M.con('lata', x, z, -1, 0);
        window.__man.tecla('KeyG');
        M.pasos(s);
        const brazo = M.s().impulso;
        window.__man.tecla('KeyG', false);
        for (let k = 0; k < 64 * 3 && !M.ruidos.length; k++) M.paso();
        const [q] = M.ruidos;
        return { brazo, lejos: q ? Math.hypot(q.x - x, q.z - z) : -1 };
      };
      const toque = lanzar(1 / 64);
      const medio = lanzar(0.4);
      const lleno = lanzar(0.9);
      // Con el brazo atrás, me agacho: la sigo llevando, y al soltar la tecla no sale.
      const o = M.con('lata', x, z, -1, 0);
      window.__man.tecla('KeyG');
      M.pasos(0.4);
      window.__man.tecla('KeyC');
      M.paso();
      window.__man.tecla('KeyC', false);
      M.pasos(0.2);
      window.__man.tecla('KeyG', false);
      M.pasos(0.4);
      const arrepentido = { llevo: M.s().llevo === o, brazo: M.s().impulso, ruidos: M.ruidos.length };
      window.__man.tecla('KeyC');
      M.paso();
      window.__man.tecla('KeyC', false);
      // Con el brazo atrás, el juego se detiene un rato y la tecla se suelta mientras tanto.
      M.con('lata', x, z, -1, 0);
      window.__man.tecla('KeyG');
      M.pasos(0.3);
      await new Promise((f) => setTimeout(f, 900));
      window.__man.tecla('KeyG', false);
      M.pasos(0.5);
      const pausa = { llevo: M.s().llevo !== null, ruidos: M.ruidos.length };
      // El aviso de abajo nombra la misma tecla que el señuelo, con teclado y con mando.
      const glifos = '/src/entrada/Glifos.ts';
      const { glifo } = (await import(glifos)) as { glifo(modo: string, accion: string): string };
      const teclas = ['teclado', 'mando'].map((modo) => {
        Object.defineProperty(ctx.entrada, 'modo', { value: modo, configurable: true });
        M.con('lata', x, z, -1, 0);
        const aviso = document.querySelector('[data-lleva]')!;
        return [aviso.firstElementChild!.textContent, glifo(modo, 'senuelo'), aviso.classList.contains('interaccion--visible')];
      });
      delete (ctx.entrada as { modo?: string }).modo;
      return { toque, medio, lleno, arrepentido, pausa, teclas };
    });
    expect(r.toque.lejos, JSON.stringify(r)).toBeGreaterThan(2.6);
    expect(r.medio.lejos).toBeGreaterThan(r.toque.lejos + 0.4);
    expect(r.lleno.lejos).toBeGreaterThan(r.medio.lejos + 0.4);
    expect(r.toque.brazo).toBeLessThan(0.3);
    expect(r.lleno.brazo).toBeGreaterThan(0.98);
    expect(r.arrepentido).toEqual({ llevo: true, brazo: 0, ruidos: 0 });
    expect(r.pausa).toEqual({ llevo: true, ruidos: 0 });
    expect(r.teclas).toEqual([['G', 'G', true], ['X', 'X', true]]);
    expect(errores).toEqual([]);
  });

  test('la lata no es un comodín: a mi lado, a la segunda sabe que estoy; lejos, se lo lleva sin cazarme', async ({ page }) => {
    const errores: string[] = [];
    await empezar(page, errores);
    const probar = (pitch: number) => page.evaluate((pitch) => {
      const J = window.__juego as unknown as Interno;
      const { ctx } = J;
      const M = window.__m40;
      const { entidad, jugador } = ctx;
      const p = ctx.nivel.puertas.find((q) => q.id === 'p402')!;
      const lata = M.con('lata', p.centro.x, p.centro.z - 1, -1, 0);
      const oido: string[] = [];
      const deja = ctx.bus.on('sonido-relevante', (s) => void oido.push(s.descripcion));
      window.__man.tecla('KeyQ');
      entidad.puedeManifestarse = true;
      entidad.manifestar(jugador.posicion.x + 2.3, jugador.posicion.z, ctx);
      entidad.cambiarEstado('investigando', ctx);
      M.pasos(0.2);
      const enEncuentro = entidad.enEncuentro;
      const estados: string[] = [];
      let tiros = 0;
      let lejos = 0;
      // Sin moverme: la lanzo y, si me queda a mano, la recojo y otra vez.
      for (let k = 0; k < 64 * 5 && estados.at(-1) !== 'cazando' && J.estado === 'jugando'; k++) {
        jugador.respiracion.aire = 1;
        jugador.pitch = pitch;
        if (M.s().llevo && M.s().impulso === 0 && tiros < 6 && k % 48 === 0) {
          window.__man.tecla('KeyG');
          tiros++;
        } else window.__man.tecla('KeyG', false);
        if (!M.s().llevo && lata.activo && Math.hypot(lata.raiz.position.x - jugador.posicion.x, lata.raiz.position.z - jugador.posicion.z) < 1.2) lata.interactuar(ctx);
        M.paso();
        if (estados.at(-1) !== entidad.estado) estados.push(entidad.estado ?? 'ninguno');
        lejos = Math.max(lejos, entidad.distanciaAlJugador(ctx));
      }
      window.__man.tecla('KeyQ', false);
      window.__man.tecla('KeyG', false);
      deja();
      const r = { enEncuentro, tiros, estados, gira: oido.filter((o) => o.startsWith('gira la cabeza')).length, motivo: entidad.motivoCaza, lejos };
      entidad.cambiarEstado('paredes', ctx);
      entidad.puedeManifestarse = false;
      return r;
    }, pitch);
    // Casi a mis pies.
    const cerca = await probar(-1.25);
    expect(cerca, JSON.stringify(cerca)).toMatchObject({ enEncuentro: true, tiros: 2, gira: 1, estados: ['investigando', 'cazando'] });
    // Pasillo abajo: va a ver, y no me caza.
    const lejos = await probar(0);
    expect(lejos, JSON.stringify(lejos)).toMatchObject({ enEncuentro: true, tiros: 1, gira: 0 });
    expect(lejos.estados).not.toContain('cazando');
    expect(errores).toEqual([]);
  });

  test('en la bolsa de basura la botella no se rompe y casi no suena; un paso más allá, en el piso, sí', async ({ page }) => {
    const errores: string[] = [];
    await empezar(page, errores);
    const r = await page.evaluate(() => {
      const { ctx } = window.__juego as unknown as Interno;
      const M = window.__m40;
      const nivel = ctx.nivel as unknown as { muebles: Array<{ tipo: string; caja: { minX: number; maxX: number; minZ: number; maxZ: number } | null }> };
      const { caja } = nivel.muebles.find((m) => m.tipo === 'bolsa' && m.caja && m.caja.minX < 26)!;
      const x = (caja!.minX + caja!.maxX) / 2;
      const z = (caja!.minZ + caja!.maxZ) / 2;
      return [0, 0.35].map((pitch) => {
        // Desde el pasillo, a cuatro metros. De frente cae en la bolsa; hacia arriba, la pasa de largo.
        const o = M.con('botella', x + 3.9, z, -1, 0);
        ctx.jugador.pitch = pitch;
        window.__man.tecla('KeyG');
        M.paso();
        window.__man.tecla('KeyG', false);
        M.pasos(2.5);
        return { fase: o.fase, primero: M.ruidos.filter((q) => q.origen === 'entorno')[0]?.intensidad };
      });
    });
    expect(r).toEqual([{ fase: 'tumbado', primero: 0.16 }, { fase: 'roto', primero: 0.8 }]);
    expect(errores).toEqual([]);
  });

  test('al azar por los cuatro pisos: nada atraviesa nada, todo cae y todo suena', async ({ page }) => {
    const errores: string[] = [];
    await empezar(page, errores);
    for (const piso of ['piso4', 'piso3', 'piso2', 'piso1']) {
      const r = await page.evaluate((piso) => {
        const J = window.__juego as unknown as Interno & { cargarDesdePunto(p: unknown): void };
        const { ctx } = J;
        const M = window.__m40;
        J.cargarDesdePunto({
          piso, dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas: [`llego:${piso}`], inventario: [], documentos: [] },
          otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
        });
        J.bucle.detener();
        M.pasos(0.3);
        interface Caja { minX: number; maxX: number; minZ: number; maxZ: number }
        const nivel = ctx.nivel as unknown as { rejilla: { esTransitable(x: number, y: number): boolean }; cajasCercanas(x: number, z: number, r?: number): Caja[]; puertas: Array<{ abierta: boolean; fijarInstantaneo(a: boolean): void }> };
        const altoDe = (c: Caja): number => (M.s() as unknown as { alto(c: Caja): number }).alto(c);
        // Siempre los mismos: si uno falla, se repite igual.
        let semilla = 2027;
        const azar = (): number => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
        /** Cuánto se mete en lo que hay a esa altura (m). Menos de 0: cuánto le sobra. */
        const metido = (x: number, y: number, z: number): number => {
          let m = -9;
          for (const c of nivel.cajasCercanas(x, z, 0.4)) if (y < altoDe(c) - 0.03) m = Math.max(m, Math.min(x - c.minX, c.maxX - x, z - c.minZ, c.maxZ - z));
          return m;
        };
        const celdas: Array<[number, number]> = [];
        for (let y = 1; y < 24; y++) for (let x = 1; x < 30; x++) if (nivel.rejilla.esTransitable(x, y)) celdas.push([x, y]);
        const malos: unknown[] = [];
        let n = 0;
        for (let intento = 0; n < 24 && intento < 200; intento++) {
          const [cx, cy] = celdas[Math.floor(azar() * celdas.length)];
          const x = (cx + 0.15 + azar() * 0.7) * 1.3;
          const z = (cy + 0.15 + azar() * 0.7) * 1.3;
          for (const p of nivel.puertas) if (azar() < 0.3) p.fijarInstantaneo(!p.abierta);
          if (metido(x, 0, z) > -0.3) continue;
          const giro = azar() * Math.PI * 2;
          const o = M.con(azar() < 0.5 ? 'lata' : 'botella', x, z, Math.sin(giro), Math.cos(giro));
          ctx.jugador.pitch = (azar() - 0.5) * 1.6;
          window.__man.tecla('KeyG');
          const mantiene = azar() < 0.5 ? 1 : 55;
          for (let k = 0; k < mantiene; k++) M.paso();
          window.__man.tecla('KeyG', false);
          // Desde mi cuerpo hasta donde quede, tramo a tramo.
          let a = { x: ctx.jugador.posicion.x, y: ctx.camara.position.y, z: ctx.jugador.posicion.z };
          let peor = -9;
          for (let k = 0; k < 64 * 4; k++) {
            M.paso();
            if (M.s().llevo || o.fase === 'roto') continue;
            const { x: bx, y: by, z: bz } = o.raiz.position;
            const pasos = Math.ceil(Math.hypot(bx - a.x, by - a.y, bz - a.z) / 0.01) || 1;
            for (let q = 1; q <= pasos; q++) peor = Math.max(peor, metido(a.x + ((bx - a.x) * q) / pasos, a.y + ((by - a.y) * q) / pasos, a.z + ((bz - a.z) * q) / pasos));
            a = { x: bx, y: by, z: bz };
          }
          n++;
          const suena = M.ruidos.some((q) => q.origen === 'entorno');
          if (peor > 0.012 || !suena || (o.fase !== 'tumbado' && o.fase !== 'roto')) malos.push({ x, z, giro, pitch: ctx.jugador.pitch, mantiene, peor, suena, fase: o.fase });
        }
        return { n, malos };
      }, piso);
      expect(r, `${piso}: ${JSON.stringify(r)}`).toEqual({ n: 24, malos: [] });
    }
    expect(errores).toEqual([]);
  });
});
