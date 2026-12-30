// El 401 amueblado (sprint «Un apartamento amueblado de verdad»), en el juego real y caminando:
// 1) cargan los nueve modelos realistas (sofá y televisor; y desde M16 la cama gótica, la mesa de comedor, el reloj de
//    pie, la silla de ruedas, la grabadora y la ratonera), los nuevos entran a escala 1 (sin deformarse), y la colisión
//    de cada mueble es idéntica con el modelo y sin él (las piezas provisionales siguen midiéndola); se entra, se rodea
//    el sofá, se choca contra el sofá y contra el televisor (no se atraviesan), se llega a las puertas del fondo, al
//    dormitorio, y se sale al pasillo;
// 2) el televisor: se enfoca y se apaga con E, vuelve a encenderse solo cuando no lo miro, siente a la criatura cerca
//    cuando se mueve, pero no es un detector (la recepción se corta aunque ella esté al lado, y a veces se altera sin
//    nadie cerca), y su brillo nunca salta de golpe (con "Reducir destellos" casi no cambia);
// 3) sobre la mesa nueva, las pilas se recogen y la radio (encendida) se enfoca y se apaga; el reloj anda (péndulo, agujas, tic-tac), se
//    mira con E, se detiene (el péndulo queda quieto y calla) y vuelve a andar solo cuando no lo miro;
// 4) si los modelos no cargan (sin red), quedan los muebles provisionales, con colisión, y el televisor y el reloj
//    funcionan igual.
import { expect, test, type Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

async function empezar(page: Page, errores: string[]): Promise<void> {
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
}

test.describe.serial('El 401 amueblado', () => {
  let page: Page;
  const errores: string[] = [];

  test.beforeAll(async ({ browser }, info) => {
    const contexto = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: { width: 1280, height: 720 } });
    page = await contexto.newPage();
    await empezar(page, errores);
  });

  test.afterEach(() => {
    expect(errores, 'errores de consola').toEqual([]);
  });

  test.afterAll(async () => {
    await page.context().close();
  });

  test('cargan los trece modelos del piso sin deformarse, la colisión no cambia, y se entra, se choca y se sale caminando', async () => {
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const P = window.__piloto!;
      const { ctx } = J;
      const C = 1.3;
      const R = 0.28;

      // Los modelos llegan solos (bajo demanda, al armar el piso).
      const limite = performance.now() + 20_000;
      const conModelo = () => ctx.nivel.muebles.filter((m) => m.modelo !== null);
      while (conModelo().length < ctx.piso.mapa.muebles.filter((m) => m.modelo).length && performance.now() < limite) await P.esperarReal(50);
      const tipos = conModelo()
        .map((m) => m.tipo)
        .sort();
      // Los del 401 completo tienen piezas provisionales con las medidas de su modelo: entran a escala 1.
      const nuevos = ['camaGotica', 'mesaComedor', 'reloj', 'sillaRuedas', 'grabadora', 'ratonera', 'telefono'];
      const escalas = conModelo()
        .filter((m) => nuevos.includes(m.tipo))
        .map((m) => m.modelo!.scale.x);

      // La colisión con el modelo y sin él: idéntica (al centímetro y más). Lo que no estorba (la grabadora, la
      // ratonera) no tiene colisión ni con modelo ni sin él.
      const diferencias: number[] = [];
      const cajaDe = (m: (typeof ctx.nivel.muebles)[number]) => {
        m.recalcularCaja();
        return m.caja ? { ...m.caja } : null;
      };
      for (const m of conModelo()) {
        const modelo = m.modelo!;
        const con = cajaDe(m);
        m.quitarModelo();
        const sin = cajaDe(m);
        // `modelo` es el encaje: lo que se vuelve a poner es el modelo que lleva adentro.
        m.ponerModelo(modelo.children[0]);
        m.recalcularCaja();
        if (!con || !sin) diferencias.push(con === sin ? 0 : Infinity);
        else diferencias.push(Math.max(Math.abs(con.minX - sin.minX), Math.abs(con.maxX - sin.maxX), Math.abs(con.minZ - sin.minZ), Math.abs(con.maxZ - sin.maxZ)));
      }
      const sofa = ctx.nivel.muebles.find((m) => m.tipo === 'sofa' && m.modelo)!;
      const tele = ctx.nivel.muebles.find((m) => m.tipo === 'televisor' && m.modelo)!;

      // Por el pasillo hasta la puerta del 401, se abre con E, y adentro.
      await P.caminar([[3.6, 10.5], [7.5, 10.5]]);
      const puerta = ctx.nivel.puertas.find((p) => p.id === 'p401')!;
      const hoja = puerta.puntoInteraccion();
      P.mirarA(hoja.x, hoja.y, hoja.z);
      await P.esperarJuego(0.3);
      await P.pulsar('KeyE');
      const limitePuerta = performance.now() + 5000;
      while (!puerta.abierta && performance.now() < limitePuerta) await P.esperarReal(30);
      await P.esperarJuego(0.8);
      await P.caminar([[7.5, 9.5], [7.5, 7.6]], 0.18);
      const adentro = ctx.memoria.habitacionActual;

      // Frente al sofá, empujo hacia él: me frena por delante (no lo atravieso).
      await P.caminar([[9.4, 7.9]], 0.15);
      P.mirarA(9.4 * C, 1.5, 9.4 * C);
      P.sostener('KeyW');
      await P.esperarJuego(1.5);
      P.soltar('KeyW');
      const frenoSofa = ctx.jugador.posicion.z <= sofa.caja!.minZ - R + 0.02;

      // Frente al televisor, lo mismo.
      await P.caminar([[9.9, 6.4]], 0.15);
      P.mirarA(9.9 * C, 1.5, 4.8 * C);
      P.sostener('KeyW');
      await P.esperarJuego(1.5);
      P.soltar('KeyW');
      const frenoTele = ctx.jugador.posicion.z >= tele.caja!.maxZ + R - 0.02;

      // Hasta la puerta del baño (al fondo, a la derecha del televisor; rodeando la silla por el este, como antes) y
      // por el dormitorio (a la izquierda).
      await P.caminar([[9.9, 7.2], [11.6, 7.2], [11.5, 5.6]], 0.2);
      const banoAlcanzado = Math.hypot(ctx.jugador.posicion.x / C - 11.5, ctx.jugador.posicion.z / C - 5.6) < 0.3;
      await P.caminar([[11.6, 7.2], [9.0, 7.2], [7.5, 7.6], [6.5, 7.6], [6.5, 6], [6.5, 4.5], [6.5, 3.5]], 0.2);
      const dormitorio = ctx.memoria.habitacionActual;

      // Y fuera del 401, por donde entré.
      await P.caminar([[6.5, 4.5], [6.5, 6], [6.5, 7.6], [7.5, 7.6], [7.5, 9.5], [7.5, 10.5]], 0.2);
      return {
        tipos,
        sinDeformar: escalas.length === 7 && escalas.every((e) => Math.abs(e - 1) < 0.005),
        colisionIgual: diferencias.length === 13 && diferencias.every((d) => d < 1e-6),
        adentro,
        frenoSofa,
        frenoTele,
        banoAlcanzado,
        dormitorio,
        afuera: ctx.memoria.habitacionActual,
        estado: J.estado,
      };
    });
    expect(r).toEqual({
      // Los nueve del 401 y, desde M24, los cuatro del 403 (los de metal y la estufa).
      tipos: ['butaco', 'camaGotica', 'escritorioMetal', 'estanteMetal', 'estufa', 'grabadora', 'mesaComedor', 'ratonera', 'reloj', 'sillaRuedas', 'sofa', 'telefono', 'televisor'],
      sinDeformar: true,
      colisionIgual: true,
      adentro: 'sala401',
      frenoSofa: true,
      frenoTele: true,
      banoAlcanzado: true,
      dormitorio: 'dormitorio401',
      afuera: 'pasillo',
      estado: 'jugando',
    });
  });

  test('el televisor se apaga con E, vuelve solo cuando no lo miro, la siente cerca y no destella', async () => {
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const P = window.__piloto!;
      const { ctx } = J;
      const C = 1.3;
      const tv = ctx.nivel.televisores[0];
      const subtitulos: string[] = [];
      ctx.bus.on('subtitulo', (s) => subtitulos.push(s.texto));

      // El brillo, cuadro a cuadro y en tiempo de juego: encendido, nunca cambia más rápido que ~2.5 por segundo (de
      // lo más oscuro a lo más claro tarda al menos un quinto de segundo, aun con ella cerca). Eso no es un destello.
      let tasaMaxima = 0;
      let anterior = tv.brilloActual;
      let antes = ctx.programador.ahora;
      let midiendo = true;
      const medir = async () => {
        while (midiendo) {
          await new Promise((r) => requestAnimationFrame(r));
          const ahora = ctx.programador.ahora;
          const brillo = tv.brilloActual;
          if (ahora > antes && tv.activo && anterior >= 0.3 && brillo >= 0.3) tasaMaxima = Math.max(tasaMaxima, Math.abs(brillo - anterior) / (ahora - antes));
          anterior = brillo;
          antes = ahora;
        }
      };
      void medir();

      await P.caminar([[7.5, 9.5], [7.5, 7.6], [9.9, 6.9]], 0.2);
      const pantalla = tv.objeto.getWorldPosition(tv.objeto.position.clone());
      P.mirarA(pantalla.x, 0.77, pantalla.z);
      await P.esperarJuego(0.4);
      const enfocado = J.interaccion.enfocado?.id ?? null;
      const texto = J.interaccion.enfocado?.texto(ctx) ?? null;
      const encendidoAntes = tv.encendido;
      await P.pulsar('KeyE');
      await P.esperarJuego(1.5);
      const apagado = !tv.encendido && tv.luz.brillo === 0;
      const sinFoco = J.interaccion.enfocado?.id !== tv.id;

      // Mientras lo miro no vuelve, aunque ya haya pasado su espera.
      (tv as unknown as { espera: number }).espera = 1;
      await P.esperarJuego(2);
      const noVuelveMirandolo = !tv.encendido;
      // Me doy vuelta (miro hacia la puerta): vuelve, y se calienta despacio.
      P.mirarA(7.5 * C, 1.2, 10 * C);
      await P.esperarJuego(1);
      const volvio = tv.encendido;
      await P.esperarJuego(2);

      // Ella cerca y moviéndose (dentro de la pared del fondo), con buena recepción: la pantalla la siente.
      type Interno = { recepcion: number; objetivoRecepcion: number; temporizadorRecepcion: number; temporizadorFantasma: number };
      const interno = tv as unknown as Interno;
      // Los ruidos dentro de los muros (ella, el edificio) también alteran la imagen, y son del juego: no los apago
      // (CX-14). Los anoto, y donde hace falta calma mido solo tras un rato seguido sin ninguno.
      let ultimoRuidoMuro = -Infinity;
      ctx.audio.observar((_id, o) => {
        if (o.dentroPared && o.posicion && Math.hypot(o.posicion.x - pantalla.x, o.posicion.z - pantalla.z) < 8.5) ultimoRuidoMuro = ctx.programador.ahora;
      });
      const ella = (x: number, z: number, recepcion: number | null, segundos: number, enCalma = false) => {
        const inicio = ctx.programador.ahora;
        const falta = () => ctx.programador.ahora < (enCalma ? Math.max(inicio, ultimoRuidoMuro) : inicio) + segundos;
        return (async () => {
          while (falta()) {
            if (ctx.programador.ahora > inicio + 45) throw new Error('45 s sin un rato de calma en los muros junto al televisor');
            const t = ctx.programador.ahora;
            ctx.entidad.posicion.set(x + 0.4 * Math.sin(t * 4), 0, z);
            if (recepcion !== null) {
              interno.objetivoRecepcion = recepcion;
              interno.temporizadorRecepcion = 99;
              interno.temporizadorFantasma = 99;
            }
            await P.esperarReal(16);
          }
        })();
      };
      interno.recepcion = 1;
      await ella(pantalla.x, pantalla.z - 0.9, 1, 2);
      const presencia = tv.presenciaActual;
      // No es un detector: con la recepción cortada, aunque ella siga al lado, la imagen se calma.
      await ella(pantalla.x, pantalla.z - 0.9, 0, 5.5, true);
      const presenciaCortada = tv.presenciaActual;
      // Y sin nadie cerca (lejos, a 20 m), a veces la imagen se altera igual.
      await ella(pantalla.x + 20, pantalla.z, 1, 8, true);
      const presenciaLejos = tv.presenciaActual;
      interno.temporizadorFantasma = 0;
      let fantasma = 0;
      const finFantasma = ctx.programador.ahora + 1.5;
      while (ctx.programador.ahora < finFantasma) {
        ctx.entidad.posicion.set(pantalla.x + 20, 0, pantalla.z);
        fantasma = Math.max(fantasma, tv.presenciaActual);
        await P.esperarReal(16);
      }

      // Y un ruido dentro del muro, cerca, a veces la altera (no siempre: uno de cada dos, más o menos); lejos, nunca.
      const sobresalto = () => (tv as unknown as { sobresalto: number }).sobresalto;
      const golpear = (lejos: number) => ctx.audio.reproducir('golpe', { posicion: { x: pantalla.x + lejos, y: 1, z: pantalla.z - 1 }, volumen: 0.02, dentroPared: true, decorativo: true });
      (tv as unknown as { sobresalto: number }).sobresalto = 0;
      for (let i = 0; i < 20; i++) golpear(12);
      const deLejos = sobresalto();
      let alterada = 0;
      for (let i = 0; i < 20 && alterada === 0; i++) {
        golpear(1);
        alterada = sobresalto();
      }

      // Con "Reducir destellos", el brillo casi no cambia.
      ctx.ajustes.cambiar('reducirDestellos', true);
      await P.esperarJuego(2.5);
      let minimo = 1;
      let maximo = 0;
      const finSuave = ctx.programador.ahora + 4;
      while (ctx.programador.ahora < finSuave) {
        minimo = Math.min(minimo, tv.brilloActual);
        maximo = Math.max(maximo, tv.brilloActual);
        await P.esperarReal(16);
      }
      ctx.ajustes.cambiar('reducirDestellos', false);
      midiendo = false;
      return {
        enfocado,
        texto,
        encendidoAntes,
        apagado,
        sinFoco,
        subtitulo: subtitulos.includes('Se apaga. El vidrio sigue tibio.'),
        noVuelveMirandolo,
        volvio,
        sintio: presencia > 0.5,
        cortada: presenciaCortada < 0.3,
        fantasma: presenciaLejos < 0.1 && fantasma > 0.1,
        muro: deLejos === 0 && alterada >= 0.3 && alterada <= 0.6,
        suave: maximo - minimo < 0.12,
        sinSaltos: tasaMaxima < 2.5,
        estado: J.estado,
      };
    });
    expect(r).toEqual({
      enfocado: 'televisor1',
      texto: 'Apagar el televisor',
      encendidoAntes: true,
      apagado: true,
      sinFoco: true,
      subtitulo: true,
      noVuelveMirandolo: true,
      volvio: true,
      sintio: true,
      cortada: true,
      fantasma: true,
      muro: true,
      suave: true,
      sinSaltos: true,
      estado: 'jugando',
    });
  });

  test('sobre la mesa se recogen las pilas y se enfoca la radio; el reloj anda, se mira, se detiene y vuelve solo', async () => {
    const r = await page.evaluate(async () => {
      const J = window.__juego!;
      const P = window.__piloto!;
      const { ctx } = J;
      const subtitulos: string[] = [];
      ctx.bus.on('subtitulo', (s) => subtitulos.push(s.texto));
      const tics: number[] = [];
      ctx.audio.observar((id) => {
        if (id === 'tictac') tics.push(ctx.programador.ahora);
      });
      const objeto = (id: string) => ctx.nivel.interactuables.find((i) => i.id === id)!;
      const apuntarA = async (id: string) => {
        const i = objeto(id);
        const p = i.puntoInteraccion ? i.puntoInteraccion(i.objeto.position.clone()) : i.objeto.getWorldPosition(i.objeto.position.clone());
        P.mirarA(p.x, p.y, p.z);
        await P.esperarJuego(0.4);
        return J.interaccion.enfocado?.id ?? null;
      };

      // Al este de la mesa (por fuera del televisor y de la silla tapada).
      await P.caminar([[9.9, 7.6], [8.4, 7.6], [8.4, 6.1]], 0.2);
      const enfocadoPilas = await apuntarA('pilas1');
      await P.pulsar('KeyE');
      await P.esperarJuego(0.4);
      const pilas = ctx.progreso.tiene('recogido:pilas1');
      // La radio solo se enfoca encendida (la enciende el director cuando no estoy): la enciendo igual que él, la
      // enfoco sobre la mesa nueva y la apago con E.
      ctx.nivel.radio!.encender(ctx);
      const enfocadoRadio = await apuntarA('radio401');
      await P.pulsar('KeyE');
      await P.esperarJuego(0.3);
      const radioApagada = !ctx.nivel.radio!.estaEncendida && subtitulos.includes('El silencio que queda es peor.');

      // Frente al reloj (rodeando la mesa por el sur).
      await P.caminar([[8.4, 7.6], [6.1, 7.6], [6.1, 7.3]], 0.2);
      const reloj = ctx.nivel.relojes[0];
      const internoReloj = reloj as unknown as { agujasProvisionales: { visible: boolean }; minutero: { rotation: { z: number } }; duracionParada: number; salto: boolean };
      // Las paradas solas son al azar (y más seguidas con ella cerca, como en la prueba anterior): parto de un reloj
      // andando y sin parada próxima, y la parada la pido yo. Si antes volvió solo marcando las once, al mirarlo lo
      // diría (es otro texto): lo olvido, para leer el de un reloj que sigue andando.
      reloj.eventosSueltos = false;
      reloj.reanudar();
      internoReloj.salto = false;
      const enfocadoReloj = await apuntarA('reloj1');
      const textoReloj = J.interaccion.enfocado?.texto(ctx) ?? null;
      await P.pulsar('KeyE');
      await P.esperarJuego(0.3);
      const miradoAndando = subtitulos.includes('Todavía anda. El péndulo va y viene, sin apuro.');

      // Andando: el péndulo va y viene, el minutero avanza y suena el tic-tac.
      let minimo = 1;
      let maximo = -1;
      const agujaAntes = internoReloj.minutero.rotation.z;
      const ticsAntes = tics.length;
      const finAndando = ctx.programador.ahora + 2.5;
      while (ctx.programador.ahora < finAndando) {
        minimo = Math.min(minimo, reloj.desvioPendulo);
        maximo = Math.max(maximo, reloj.desvioPendulo);
        await P.esperarReal(16);
      }
      const vaivien = maximo - minimo;
      const agujaMovio = internoReloj.minutero.rotation.z < agujaAntes;
      const ticsAndando = tics.length - ticsAntes;

      // Se detiene: el péndulo queda donde estaba y calla; mirándolo no vuelve a andar.
      reloj.detener();
      internoReloj.duracionParada = 0.5;
      const quieto = reloj.desvioPendulo;
      const ticsParado = tics.length;
      await P.esperarJuego(2.5);
      const sigueQuieto = !reloj.andando && reloj.desvioPendulo === quieto && tics.length === ticsParado;
      await P.pulsar('KeyE');
      await P.esperarJuego(0.3);
      const miradoParado = subtitulos.includes('Se detuvo. El péndulo quedó quieto, a un lado.');
      // Me doy vuelta: vuelve a andar (con sus acontecimientos sueltos otra vez).
      reloj.eventosSueltos = true;
      P.mirarA(9 * 1.3, 1.2, 9.4 * 1.3);
      await P.esperarJuego(1);
      const volvio = reloj.andando;
      await P.caminar([[7.5, 7.6], [7.5, 9.5], [7.5, 10.5]], 0.2);
      return {
        enfocadoPilas,
        pilas,
        enfocadoRadio,
        radioApagada,
        enfocadoReloj,
        textoReloj,
        agujasDelModelo: internoReloj.agujasProvisionales.visible === false,
        miradoAndando,
        vaivien: vaivien > 0.03,
        agujaMovio,
        ticTac: ticsAndando >= 2,
        sigueQuieto,
        miradoParado,
        volvio,
        afuera: ctx.memoria.habitacionActual,
        estado: J.estado,
      };
    });
    expect(r).toEqual({
      enfocadoPilas: 'pilas1',
      pilas: true,
      enfocadoRadio: 'radio401',
      radioApagada: true,
      enfocadoReloj: 'reloj1',
      textoReloj: 'Mirar el reloj',
      agujasDelModelo: true,
      miradoAndando: true,
      vaivien: true,
      agujaMovio: true,
      ticTac: true,
      sigueQuieto: true,
      miradoParado: true,
      volvio: true,
      afuera: 'pasillo',
      estado: 'jugando',
    });
  });
});

test('si los modelos no cargan, quedan los muebles de antes con la misma colisión y el televisor funciona', async ({ page }) => {
  test.setTimeout(240_000);
  const errores: string[] = [];
  // Sin red para los modelos: la descarga falla (el navegador lo anota en la consola; eso es lo esperado aquí).
  await page.route('**/modelos/muebles/*.glb', (ruta) => ruta.abort());
  await empezar(page, errores);
  const r = await page.evaluate(async () => {
    const J = window.__juego!;
    const P = window.__piloto!;
    const { ctx } = J;
    await P.esperarJuego(4);
    const sofa = ctx.nivel.muebles.find((m) => m.tipo === 'sofa' && Math.abs(m.objeto.position.x - 9.4 * 1.3) < 0.01)!;
    const tele = ctx.nivel.muebles.find((m) => m.tipo === 'televisor' && Math.abs(m.objeto.position.z - 5.2 * 1.3) < 0.01)!;
    const piezasVisibles = (o: typeof sofa.objeto) => o.children.every((c) => c.visible);
    const delTipo = (tipo: string) => ctx.nivel.muebles.find((m) => m.tipo === tipo)!;
    const nuevos = ['camaGotica', 'mesaComedor', 'reloj', 'sillaRuedas', 'grabadora', 'ratonera'].map(delTipo);
    const reloj = ctx.nivel.relojes[0];
    const desvio = reloj.desvioPendulo;
    await P.esperarJuego(0.5);
    return {
      sinModelos: ctx.nivel.muebles.every((m) => m.modelo === null),
      piezas: piezasVisibles(sofa.objeto) && piezasVisibles(tele.objeto) && nuevos.every((m) => piezasVisibles(m.objeto)),
      colisiones: sofa.caja !== null && tele.caja !== null && ['camaGotica', 'mesaComedor', 'reloj', 'sillaRuedas'].every((t) => delTipo(t).caja !== null),
      teleEncendido: ctx.nivel.televisores[0]?.encendido ?? false,
      relojAnda: reloj.andando && reloj.desvioPendulo !== desvio,
      estado: J.estado,
    };
  });
  expect(r).toEqual({ sinModelos: true, piezas: true, colisiones: true, teleEncendido: true, relojAnda: true, estado: 'jugando' });
  // Solo se aceptan los avisos de la descarga que bloqueé, ningún error del juego.
  expect(errores.filter((e) => !/Failed to load resource|ERR_FAILED/i.test(e))).toEqual([]);
});
