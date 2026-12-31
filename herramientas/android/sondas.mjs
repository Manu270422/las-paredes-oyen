// Lo que las herramientas de Android le preguntan a la página, y cómo se juzga la respuesta (aparte de medirAndroid.mjs desde M31, para
// poder comprobarlo en un navegador del PC: pruebas/recorridos/medicionAndroid.spec.ts). Las funciones entre comillas viajan como texto y
// corren DENTRO del juego; las demás, aquí.
//
// Qué se cronometra al abrir (CX-47). Todo con el reloj de la página, para que el cable y ADB no cuenten:
//   inicio        se ve la pantalla de audífonos, y el juego espera el primer toque (lo mide él mismo: EtapasCarga.ts, «carga:total»);
//   gesto         ese toque;                    menú      responde con el menú;
//   empezar       el toque en «Empezar»;        jugable   salió el primer cuadro con el control en la mano;
//   manos         salió el primer cuadro que las pinta de verdad (lo dice three.js al dibujarlas, no que existan).
// Entre el menú y «Empezar» el que tarda es quien toca: por eso `deMaquina` suma gesto→menú y empezar→jugable, y es lo que se compara.

/** Los triángulos del modelo entero: lo que de verdad distingue una variante de la otra, diga lo que diga su nombre. */
const TRIANGULOS = { baja: 8958, media: 21196 };

/** Los cuadros en que las manos que tocaban se dibujaron, sobre el total: con menos, la corrida no vale. Se compara sin redondear (CX-47). */
const MINIMO_CON_MANOS = 0.95;

/**
 * La sonda: se pone apenas hay página (se puede pedir varias veces) y no cambia nada del juego. Anota los estados, los toques y el
 * primer cuadro jugable, y cuenta en cuáles se pintaron las manos y CUÁLES: cada malla lleva la cuenta de su modelo, así que un cambio
 * de calidad a mitad de camino no hace pasar unas por otras (CX-47). Devuelve el estado del juego.
 */
export const SONDA = `() => {
  if (window.__sonda) return window.__juego?.estado ?? null;
  const S = (window.__sonda = { estados: [], toques: [], jugable: null, manos: null, primeras: null, modelo: null, cuadros: 0, conManos: 0, porModelo: {} });
  // Los modelos que se dibujaron en este cuadro.
  const ahora = new Set();
  const ya = () => Math.round(performance.now());
  addEventListener('pointerdown', (e) => { if (e.isTrusted) S.toques.push(ya()); }, true);
  // Un cuadro después: cuando vuelve a tocar dibujar, el de antes ya salió.
  const alSalir = (cual) => { S[cual] = 0; requestAnimationFrame(() => (S[cual] = ya())); };
  const contar = (malla, de) => {
    if (malla.__contada) return;
    malla.__contada = true;
    const antes = malla.onAfterRender;
    malla.onAfterRender = function (...a) { ahora.add(de); return antes.apply(this, a); };
  };
  const mirarManos = (escena) => {
    const raiz = escena.children.find((o) => o.name === 'manos');
    if (!raiz) { S.modelo = null; return; }
    const mallas = raiz.children.flatMap((lado) => lado.children.filter((m) => m.isMesh));
    const triangulos = mallas.reduce((a, m) => a + (m.geometry.index?.count ?? 0) / 3, 0);
    S.modelo = { variante: raiz.userData.version ?? null, triangulos };
    const de = S.modelo.variante + '|' + triangulos;
    for (const m of mallas) contar(m, de);
  };
  const colgar = (J) => {
    const R = J.ctx.renderizador, dibujar = R.dibujar;
    R.dibujar = function (...a) {
      ahora.clear();
      mirarManos(J.ctx.escena);
      const r = dibujar.apply(this, a);
      if (J.estado === 'jugando') {
        S.cuadros++;
        if (S.jugable === null) alSalir('jugable');
        if (ahora.size) {
          S.conManos++;
          for (const de of ahora) S.porModelo[de] = (S.porModelo[de] ?? 0) + 1;
          if (S.manos === null) { S.primeras = Object.fromEntries([...ahora].map((de) => [de, 1])); alSalir('manos'); }
        }
      }
      return r;
    };
  };
  let colgada = false;
  const cadaCuadro = () => {
    const J = window.__juego;
    if (J && S.estados.at(-1)?.[0] !== J.estado) S.estados.push([J.estado, ya()]);
    if (!colgada && J?.ctx?.renderizador) { colgada = true; colgar(J); }
    requestAnimationFrame(cadaCuadro);
  };
  cadaCuadro();
  return window.__juego?.estado ?? null;
}`;

/** Lo que anotó la sonda desde que se abrió la página. */
export const LEER_SONDA = `() => { const S = window.__sonda, carga = performance.getEntriesByName('carga:total').at(-1), marca = (n) => { const m = performance.getEntriesByName(n).at(-1); return m ? Math.round(m.startTime) : null; };
  return { origen: performance.timeOrigin, inicio: carga ? Math.round(carga.duration) : null, estados: S.estados, toques: S.toques, jugable: S.jugable || null, manos: S.manos || null, primeras: S.primeras, modelo: S.modelo, pidioManos: marca('manos:pido'), manosListas: marca('manos:listas'), calidad: window.__juego.calidad.nivel }; }`;

/** Los tiempos de un arranque, en ms, y si vale. `conManos`: lo que la compilación dice llevar. */
export function juzgarArranque(l, conManos) {
  const cuando = (estado, desde = 0) => l.estados.find(([e, t]) => e === estado && t >= desde)?.[1] ?? null;
  const menos = (a, b) => (a === null || a === undefined || b === null || b === undefined ? null : a - b);
  const { inicio } = l;
  const gesto = l.toques.find((t) => inicio !== null && t >= inicio) ?? null;
  const menu = gesto === null ? null : cuando('menu', gesto);
  const jugando = cuando('jugando');
  const empezar = jugando === null ? null : l.toques.filter((t) => t <= jugando).at(-1) ?? null;
  const gestoAMenu = menos(menu, gesto);
  const empezarAJugable = menos(l.jugable, empezar);
  const r = {
    hastaInicioMs: inicio,
    gestoAMenuMs: gestoAMenu,
    empezarAJugableMs: empezarAJugable,
    deMaquinaMs: gestoAMenu === null || empezarAJugable === null ? null : gestoAMenu + empezarAJugable,
    gestoAJugableMs: menos(l.jugable, gesto),
    manos: conManos ? { cargaMs: menos(l.manosListas, l.pidioManos), gestoAPrimerDibujoMs: menos(l.manos, gesto), trasElPrimerCuadroMs: menos(l.manos, l.jugable) } : null,
  };
  const falta = Object.entries({ ...r, ...r.manos, manos: 0 }).filter(([, v]) => v === null).map(([k]) => k);
  // Las que se cronometraron son las del primer cuadro, no las que haya al leer.
  const deManos = juzgarManos([{ cuadros: 1, conManos: l.manos ? 1 : 0, porModelo: (l.manos && l.primeras) || {}, ...l.modelo }], conManos, l.calidad);
  const alReves = Object.entries({ ...r, ...r.manos, manos: 0 }).filter(([, v]) => v < 0).map(([k]) => k);
  const motivo = falta.length ? `falta medir ${falta.join(', ')}` : alReves.length ? `dan negativo ${alReves.join(', ')}` : deManos.motivo;
  return { ...r, variante: l.modelo?.variante ?? null, calidad: l.calidad, valido: motivo === null, motivo };
}

/** Cuadros contados de verdad: enteros, y nunca más con manos (ni con un modelo) que en total. */
const cuentaBien = ({ cuadros, conManos, porModelo }) => [cuadros, conManos, ...Object.values(porModelo)].every((n) => Number.isInteger(n) && n >= 0) && conManos <= cuadros && Object.values(porModelo).every((n) => n <= conManos);

/** Las manos que tocan en cada calidad. */
const variantePara = (calidad) => (calidad === 'baja' ? 'baja' : 'media');

/**
 * ¿Se midió con las manos que tocaban, o sin ellas? `lecturas`: lo que trae cada muestra (LEER → manos). Solo cuentan los cuadros que
 * dibujaron el modelo de esa calidad (`porModelo`: «variante|triángulos» → cuadros), no los que dibujaron cualquiera (CX-47).
 */
export function juzgarManos(lecturas, conManos, calidad) {
  const cuadros = lecturas.reduce((a, m) => a + (m?.cuadros ?? 0), 0);
  const con = lecturas.reduce((a, m) => a + (m?.conManos ?? 0), 0);
  const quiere = variantePara(calidad);
  const dibujados = lecturas.flatMap((m) => Object.entries(m?.porModelo ?? {})).filter(([, n]) => n > 0).map(([de, n]) => [...de.split('|'), n]);
  const buenos = dibujados.reduce((a, [v, t, n]) => a + (v === quiere && Number(t) === TRIANGULOS[quiere] ? n : 0), 0);
  // Hacia abajo: 94,96 no se anuncia como 95.
  const pct = cuadros ? Math.floor((1000 * buenos) / cuadros) / 10 : 0;
  // Los que se dibujaron, y los que estaban aunque no se dibujaran.
  const estaban = lecturas.filter((m) => m?.variante).map((m) => [m.variante, m.triangulos]);
  const variantes = [...new Set([...dibujados, ...estaban].map(([v]) => v))];
  const triangulos = [...new Set([...dibujados, ...estaban].map(([, t]) => Number(t)))];
  const motivo =
    typeof conManos !== 'boolean' ? 'esta compilación no dice si lleva manos'
    : lecturas.length === 0 || lecturas.some((m) => !m) ? 'no hay sonda: no sé si se pintaron las manos'
    : lecturas.some((m) => !m.porModelo) ? 'la sonda no dice qué modelo se dibujó (herramienta anterior a M33)'
    : !lecturas.every(cuentaBien) ? 'las cuentas de la sonda no cuadran'
    : !cuadros ? 'no se dibujó ningún cuadro'
    : !conManos ? (variantes.length || con ? 'aparecieron las manos en la compilación que no las lleva' : null)
    : variantes.length === 0 ? 'no están las manos'
    : variantes.length > 1 || variantes[0] !== quiere ? `las manos son las de «${variantes.join(' y ')}» y en ${calidad} tocaban las de «${quiere}»`
    : triangulos.length !== 1 || triangulos[0] !== TRIANGULOS[quiere] ? `el modelo tiene ${triangulos.join(' y ')} triángulos y esperaba ${TRIANGULOS[quiere]}`
    : buenos < cuadros * MINIMO_CON_MANOS ? `las manos solo se pintaron en el ${pct} % de los cuadros`
    : null;
  return { valido: motivo === null, motivo, llevaManos: conManos ?? null, variante: variantes.join('+') || null, triangulosDelModelo: triangulos[0] ?? 0, pctCuadrosConManos: pct };
}

/**
 * Los paseos: vueltas a paso de jugador por lo más cargado de cada piso. Las puertas se abren y se mantienen abiertas; los
 * puntos van en celdas. `piso`: se llega como si se cargara una partida guardada ahí. Los del 1, el 2 y el 3 se comprobaron
 * en el PC (vueltas completas, sin trabarse) antes de llevarlos a un teléfono.
 */
export const PASEOS = {
  // Pasillo, sala, dormitorio, sala, baño, sala y pasillo.
  401: {
    puertas: ['p401', 'pDormitorio401', 'pBano401'],
    ruta: [[13, 10.5], [7.5, 10.5], [7.5, 7.7], [6.3, 7.4], [6.3, 5.4], [6.5, 3.5], [7.9, 3.4], [6.5, 3.6], [6.3, 5.5], [6.3, 7.5], [8.7, 7.4], [11.5, 7.2], [11.5, 5.4], [11.5, 2.9], [11.5, 5.4], [11.5, 7.2], [8.7, 7.4], [7.5, 7.7], [7.5, 10.5]],
  },
  // La sala, el dormitorio y el cuarto pequeño.
  402: {
    puertas: ['p402', 'pDormitorio402', 'pCuarto402'],
    ruta: [[14.5, 10.5], [14.5, 12.8], [10.9, 13.6], [10.7, 15.3], [10.5, 17.5], [12.2, 18.0], [10.5, 17.5], [10.7, 15.3], [15.5, 15.3], [18.5, 15.2], [18.5, 17.4], [16.9, 17.9], [18.5, 17.4], [18.5, 15.2], [15.8, 13.2], [14.5, 12.6]],
  },
  // Pasillo, vestíbulo entero, portería, el cuarto de don Aurelio, y de vuelta.
  piso1: {
    piso: 'piso1',
    banderas: ['ascensor:sin_corriente'],
    puertas: ['pPorteria', 'pCuarto101'],
    ruta: [[7.5, 10.5], [11.5, 10.5], [11.5, 7.5], [16.5, 7.5], [21.3, 7.5], [21.3, 10.5], [24.5, 10.5], [26.5, 9.2], [26.5, 5.4], [26.5, 9.2], [24.5, 10.5], [21.3, 10.5], [16.5, 11.8], [11.5, 11.8], [11.5, 10.5]],
  },
  // La administración, el archivo forrado y el baño; y el 202, el cuarto sordo, con sus dos cuartos.
  piso2: {
    piso: 'piso2',
    puertas: ['p201', 'pArchivo201', 'pBano201', 'p202', 'pDorm202', 'pCuarto202'],
    ruta: [[12, 10.5], [7.5, 10.5], [7.5, 7.4], [6.5, 7.2], [6.5, 5.4], [6.5, 3.3], [7.6, 2.9], [6.5, 3.3], [6.5, 5.4], [6.5, 7.2], [11.4, 7.3], [11.5, 5.3], [11.5, 3.2], [11.5, 5.3], [11.4, 7.3], [7.5, 7.4], [7.5, 10.5], [14.5, 10.5], [14.5, 12.8], [10.6, 13.6], [10.5, 15.3], [10.5, 17.5], [12.2, 18.0], [10.5, 17.5], [10.5, 15.3], [18.5, 15.3], [18.5, 17.4], [18.5, 15.3], [14.5, 13.2], [14.5, 10.5]],
  },
  // El 301 entero, y el 302 con sus dos cuartos.
  piso3: {
    piso: 'piso3',
    puertas: ['p301', 'pDorm301', 'pBano301', 'p302', 'pDorm302', 'pCuarto302'],
    ruta: [[10, 10.5], [7.5, 10.5], [7.5, 7.5], [6.1, 7.3], [6.1, 5.7], [6.5, 5.1], [6.5, 3.3], [7.6, 2.9], [6.5, 3.3], [6.5, 5.1], [6.1, 5.7], [6.1, 7.3], [11.5, 7.3], [11.5, 5.3], [11.5, 3.2], [11.5, 5.3], [11.5, 7.3], [7.5, 7.5], [7.5, 10.5], [14.5, 10.5], [14.5, 12.8], [14.2, 15.3], [10.5, 15.3], [10.5, 17.5], [12.2, 18.0], [10.5, 17.5], [10.5, 15.3], [18.5, 15.3], [18.5, 17.4], [18.5, 15.3], [14.5, 13.2], [14.5, 10.5]],
  },
};

/**
 * Dentro del juego: cronómetro de fotogramas y un paseo continuo por el 401 y el pasillo, a paso de jugador. Cuento los
 * puntos de control y los metros de verdad: en M19 el paseo se quedó trabado a los dos minutos y nadie lo notó (CX-16).
 * Si no llego al punto siguiente en ATASCO ms, lo anoto y salto a él: la sesión sigue, pero ya no vale como limpia.
 */
export const PASEO = `({ puertas: cuales, ruta }) => {
  const J = window.__juego, { ctx } = J, C = 1.3, ATASCO = 9000;
  ctx.progreso.marcar('leyo:orden_trabajo');
  const puertas = cuales.map((id) => ctx.nivel.puertas.find((p) => p.id === id));
  for (const p of puertas) p?.fijarInstantaneo(true);
  const M = (window.__medida = { dts: [], ultimo: performance.now(), activo: true, vuelta: 0, puntos: 0, punto: 0, porVuelta: ruta.length, metros: 0, reabiertas: 0, atascos: [], empezo: performance.now() });
  let i = 0, giro = 0, sinLlegar = 0;
  const j = ctx.jugador;
  let ax = 0, az = 0;
  const paso = (t) => {
    if (!M.activo) return;
    const dt = t - M.ultimo;
    M.ultimo = t;
    if (J.estado === 'jugando') {
      // Ella no sale: mido el dibujo y la simulación, no una muerte.
      ctx.entidad.puedeManifestarse = false;
      ctx.linterna.bateria = 1;
      ctx.linterna.encendida = true;
      // El director cierra puertas: en M19 cerró la del baño y el paseo se quedó empujándola diez minutos. Las reabro.
      for (const p of puertas) if (p && !p.abierta) { M.reabiertas++; p.fijarInstantaneo(true); }
      // Lo que anduve de verdad (después de los choques), no lo que quise andar.
      M.metros += Math.min(0.5, Math.hypot(j.posicion.x - ax, j.posicion.z - az));
      const [x, z] = [ruta[i][0] * C, ruta[i][1] * C];
      const d = Math.hypot(x - j.posicion.x, z - j.posicion.z);
      const av = Math.min(d, 1.5 * Math.min(dt, 100) / 1000);
      const llegar = () => { i = (i + 1) % ruta.length; M.punto = i; sinLlegar = 0; if (i === 0) M.vuelta++; };
      sinLlegar += dt;
      if (d < 0.1) { M.puntos++; llegar(); }
      else if (sinLlegar > ATASCO) {
        M.atascos.push({ seg: Math.round((t - M.empezo) / 1000), hacia: i, x: Math.round(j.posicion.x * 100) / 100, z: Math.round(j.posicion.z * 100) / 100, falta: Math.round(d * 100) / 100, puertas: puertas.map((p) => (p ? p.id + (p.abierta ? ' abierta' : ' CERRADA') : '?')) });
        for (const p of puertas) p?.fijarInstantaneo(true);
        j.teletransportar(ruta[i][0], ruta[i][1], (j.yaw * 180) / Math.PI);
        llegar();
      }
      ax = j.posicion.x; az = j.posicion.z;
      if (d >= 0.1 && sinLlegar > 0) { j.posicion.x += ((x - j.posicion.x) / d) * av; j.posicion.z += ((z - j.posicion.z) / d) * av; }
      // Miro hacia donde voy, barriendo a los lados como quien alumbra un cuarto.
      giro += dt / 1000;
      const quiero = Math.atan2(-(x - j.posicion.x), -(z - j.posicion.z)) + Math.sin(giro * 0.9) * 0.7;
      const dif = Math.atan2(Math.sin(quiero - j.yaw), Math.cos(quiero - j.yaw));
      j.yaw += dif * Math.min(1, dt / 250);
      j.pitch = Math.sin(giro * 0.5) * 0.18;
    }
    requestAnimationFrame(paso);
  };
  // Los cuadros son los DIBUJOS del juego, no los refrescos de la pantalla: con el límite de 30 se salta la mitad.
  const R = ctx.renderizador;
  if (!R.__medido) {
    const dibujar = R.dibujar.bind(R);
    let u = 0;
    R.__medido = true;
    R.dibujar = (...a) => { const t = performance.now(), W = window.__medida; if (u && W?.activo) W.dts.push(Math.round((t - u) * 10) / 10); u = t; return dibujar(...a); };
  }
  j.teletransportar(ruta[0][0], ruta[0][1], 90);
  ax = j.posicion.x; az = j.posicion.z;
  requestAnimationFrame(paso);
}`;
export const LEER = `() => { const M = window.__medida, J = window.__juego, r = J.ctx.renderizador, i = r.webgl.info, c = r.webgl.domElement, a = J.ctx.ajustes.valores;
  const S = window.__sonda, manos = S ? { cuadros: S.cuadros, conManos: S.conManos, porModelo: S.porModelo, ...S.modelo } : null; if (S) { S.cuadros = S.conManos = 0; S.porModelo = {}; }
  return { manos, dts: M.dts.splice(0), vuelta: M.vuelta, puntos: M.puntos, haciaPunto: M.punto, metros: Math.round(M.metros * 10) / 10, atascos: M.atascos.length, puertasReabiertas: M.reabiertas, estado: J.estado,
    calidadPedida: a.calidad, calidadEfectiva: J.calidad.nivel, limiteFps: a.limitarFps ? 30 : 0, resolucion: (r.escalaResolucion ?? r.resolucionDinamica), lienzo: c.width + 'x' + c.height,
    dibujos: i.render.calls, triangulos: i.render.triangles, geometrias: i.memory.geometries, texturas: i.memory.textures, programas: i.programs.length, montonMB: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e5) / 10 }; }`;

/** A un piso sin jugar los anteriores: como si se cargara una partida guardada ahí. */
export const AL_PISO = `async (piso, banderas) => { const J = window.__juego;
  J.cargarDesdePunto({ piso, dificultad: 'normal', dificultadInicial: 'normal', dificultadMasBaja: 'normal', puntoControl: 'nada', progreso: { banderas: ['llego:' + piso, ...banderas], inventario: [], documentos: [] }, otrosPisos: {}, pisosCompletados: [], bateria: 1, tiempoJugado: 0, estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 } });
  const t0 = performance.now(); while (!(J.estado === 'jugando' && J.ctx.piso.id === piso)) { if (performance.now() - t0 > 40000) throw new Error('No llegué a ' + piso); await new Promise((r) => setTimeout(r, 50)); }
  await new Promise((r) => setTimeout(r, 4000)); }`;

/**
 * ¿Fue un paseo de verdad? Solo así sus FPS hablan de recorrer el apartamento. `porVuelta`: los puntos que tiene la ruta. Sin trabarse, los
 * que lleva son siempre los de sus vueltas más los de la que va andando (`haciaPunto`): si no, alguno de los tres no es verdad (R17).
 */
export function juzgarRecorrido(muestras, atascos, porVuelta) {
  const u = muestras.at(-1);
  if (!u) return { valido: false, motivo: 'sin muestras' };
  if (!Array.isArray(atascos) || !muestras.every((m) => esNumero(m.metros) && m.metros >= 0 && [m.vuelta, m.puntos, m.haciaPunto, m.atascos].every((n) => Number.isInteger(n) && n >= 0))) return { valido: false, motivo: 'faltan datos del recorrido' };
  // En cada muestra tengo que haber andado: quieto, el dibujo cuesta otra cosa.
  const quietas = muestras.filter((m, i) => m.metros - (muestras[i - 1]?.metros ?? 0) < 3).length;
  const trabas = Math.max(atascos.length, ...muestras.map((m) => m.atascos));
  const noCuadran = !Number.isInteger(porVuelta) || muestras.some((m, i) => m.haciaPunto >= porVuelta || m.puntos !== m.vuelta * porVuelta + m.haciaPunto || m.puntos < (muestras[i - 1]?.puntos ?? 0));
  const motivo = u.vuelta < 1 ? 'no completó ni una vuelta' : trabas ? `se trabó ${trabas === 1 ? 'una vez' : `${trabas} veces`}` : noCuadran ? 'los puntos no cuadran con las vueltas' : quietas ? `${quietas} muestras casi sin moverse` : null;
  return { valido: motivo === null, motivo, vueltas: u.vuelta, puntosDeControl: u.puntos, metros: u.metros, atascos };
}

export function resumir(dts) {
  const o = [...dts].sort((a, b) => a - b);
  const total = dts.reduce((a, b) => a + b, 0);
  const pc = (q) => o[Math.min(o.length - 1, Math.floor(q * o.length))] ?? NaN;
  const masDe = (ms) => Math.round((1000 * dts.filter((d) => d > ms).length) / dts.length) / 10;
  const r1 = (v) => Math.round(v * 10) / 10;
  return { cuadros: dts.length, segundos: r1(total / 1000), fps: r1((1000 * dts.length) / total), msP50: pc(0.5), msP90: pc(0.9), msP95: pc(0.95), msP99: pc(0.99), msMax: o.at(-1), 'pct>34ms': masDe(34), 'pct>50ms': masDe(50), 'pct>100ms': masDe(100), tironesPorMin: r1((60_000 * dts.filter((d) => d > 100).length) / total) };
}

export const mediana = (v) => {
  const o = v.filter((x) => typeof x === 'number' && Number.isFinite(x)).sort((a, b) => a - b);
  if (!o.length) return null;
  const m = o.length >> 1;
  return o.length % 2 ? o[m] : Math.round((o[m - 1] + o[m]) * 5) / 10;
};

/** La diferencia de temperatura con la que dos corridas ya no se comparan (°C, al empezar). */
export const GRADOS = 2;
/** Lo que hace falta poder ver para decidir (los criterios del plan): si el mismo APK varía más que esto, las corridas no alcanzan. */
const MARGEN = { fps: 2, 'pct>50ms': 1, hastaInicioMs: 500, deMaquinaMs: 500 };
/** El único orden que vale, el del plan: sin manos, con, con, sin. */
const ORDEN = 'ABBA';
/** Lo que abre cada bloque del plan: la primera vez desde que se instaló y dos más. */
const APERTURAS = [true, false, false];
/** Lo que se le puede pedir al juego para comparar. En «auto» él elige, y puede elegir distinto en cada corrida. */
const CALIDAD = /^(baja|media|alta)(30)?$/;
/** El juego baja su resolución cuando va justo: a distinto tamaño, los FPS ya no hablan de lo mismo. */
const TAMANO = 0.05;
const promedio = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const a1 = (v) => Math.round(v * 10) / 10;
const esNumero = (v) => typeof v === 'number' && Number.isFinite(v);
const esFecha = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v) && !Number.isNaN(Date.parse(v));
const esHuella = (v) => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);

/** Lo que se le pide al teléfono para empezar (medirAndroid.mjs no arranca desde aquí) y para comparar: sin aviso térmico y por debajo de esto. */
const CALIENTE = { bateriaC: 34, avisoTermico: 1 };
/** Desde aquí se para todo: el aviso «severo» de Android. */
const AVISO_SEVERO = 3;
const esAviso = (v) => Number.isInteger(v) && v >= 0 && v <= 6;

/** Por qué no se puede seguir midiendo con esta lectura, o null: el teléfono avisa «severo» o dejé de verlo (sin su temperatura no lo cuido). */
export function paradaTermica({ bateriaC, avisoTermico } = {}) {
  return !esAviso(avisoTermico) ? 'Perdí el celular (¿se soltó el cable?): sin su temperatura no sigo'
    : avisoTermico >= AVISO_SEVERO ? `Aviso térmico severo (${avisoTermico}, batería ${bateriaC} °C): cerré la app para que el celular se enfríe`
    : null;
}

/**
 * La única forma de leer la temperatura mientras se mide (CX-50): cada lectura pasa por la parada, también la que se guarda en la muestra.
 * Antes esa no la miraba nadie. `anotar` recibe la lectura antes de parar, para que quede escrito por qué. `leer` y `cerrar` vienen de fuera
 * para poder probarlo sin teléfono.
 */
export const vigilante = (leer, cerrar) => (anotar) => {
  const t = leer();
  anotar?.(t);
  const malo = paradaTermica(t);
  if (malo) {
    cerrar();
    throw new Error(malo);
  }
  return t;
};

/** La parte de los minutos pedidos que un paseo tiene que haber medido: entre muestra y muestra se va un momento preguntando la memoria. */
const COMPLETO = 0.9;
/** Los tiempos de cada apertura que entran en la mediana. */
const TIEMPOS = ['desdeElIconoMs', 'hastaInicioMs', 'gestoAMenuMs', 'empezarAJugableMs', 'deMaquinaMs'];
const TIEMPOS_MANOS = ['cargaMs', 'gestoAPrimerDibujoMs', 'trasElPrimerCuadroMs'];

/** Por qué no sirve una temperatura al empezar, o null. Un dato que falta no es un teléfono frío (CX-47). */
export function juzgarCalor(t) {
  const { bateriaC, avisoTermico } = t ?? {};
  return !esNumero(bateriaC) ? 'falta la temperatura al empezar'
    : bateriaC <= 0 || bateriaC > 70 ? `la temperatura no es posible (${bateriaC} °C)`
    : !esNumero(avisoTermico) ? 'falta el aviso térmico al empezar'
    : !esAviso(avisoTermico) ? `el aviso térmico no es posible (${avisoTermico})`
    : avisoTermico >= CALIENTE.avisoTermico ? `empezó con aviso térmico ${avisoTermico}`
    : bateriaC >= CALIENTE.bateriaC ? `empezó caliente (${bateriaC} °C; tiene que ser menos de ${CALIENTE.bateriaC})`
    : null;
}

/**
 * Por qué no sirve UNA apertura, o null: su propio veredicto, cada uno de sus tiempos, las manos que tenía que llevar (`conManos`, en esa
 * `calidad`) y su calor.
 */
export function juzgarApertura(a, conManos, calidad) {
  if (a?.valido !== true) return a?.motivo || 'no se comprobó';
  if (a.motivo) return `dice que vale y también que ${a.motivo}`;
  if (typeof a.estreno !== 'boolean') return 'no dice si era la primera desde que se instaló';
  const sin = TIEMPOS.filter((k) => !esNumero(a[k]) || a[k] < 0);
  if (sin.length) return `falta medir ${sin.join(', ')}`;
  if (a.gestoAMenuMs + a.empezarAJugableMs !== a.deMaquinaMs || a.desdeElIconoMs < a.hastaInicioMs) return 'sus tiempos no cuadran entre sí';
  if (a.calidad !== calidad) return `se abrió en «${a.calidad}» y se pidió «${calidad}»`;
  const deManos = conManos ? a.variante === variantePara(calidad) && TIEMPOS_MANOS.every((k) => esNumero(a.manos?.[k])) : (a.variante ?? a.manos ?? null) === null;
  const alReves = conManos ? TIEMPOS_MANOS.filter((k) => a.manos?.[k] < 0) : [];
  if (alReves.length) return `dan negativo ${alReves.join(', ')}`;
  if (!deManos) return 'no lleva las manos que dice la compilación';
  return juzgarCalor(a.termico);
}

/** Por qué no sirven los arranques de un archivo, o null. Se miran todas, una por una, antes de sacar ninguna mediana (CX-47). */
function juzgarArranques(r, conManos, calidad) {
  const { vecesPedidas: pedidas, aperturas } = r;
  if (!Number.isInteger(pedidas)) return 'no dice cuántas aperturas se pidieron';
  if (aperturas.length !== pedidas) return `se pidieron ${pedidas} aperturas y hay ${aperturas.length}`;
  const malas = aperturas.flatMap((a, i) => { const m = juzgarApertura(a, conManos, calidad); return m ? [`apertura ${i + 1}: ${m}`] : []; });
  if (malas.length) return malas.join('; ');
  const como = (v) => v.map((estreno) => (estreno ? 'primera' : 'otra')).join(', ');
  const van = como(aperturas.map((a) => a.estreno));
  return van === como(APERTURAS) ? null : `las aperturas fueron «${van}» y el plan pide «${como(APERTURAS)}»`;
}

/**
 * Por qué no sirve un paseo, o null. No me quedo con el resumen que dejó escrito: vuelvo a juzgar el recorrido y las manos con sus
 * muestras, y compruebo que el total salga de ellas y dure lo que se pidió (CX-47, R16).
 */
function juzgarPaseo(r, conManos, calidad) {
  const { muestras, total, recorrido, manos, minutosPedidos: minutos } = r;
  if (!Object.hasOwn(PASEOS, r.lugar ?? '')) return 'no dice por dónde fue el paseo';
  if (!esNumero(minutos) || minutos <= 0) return 'no dice cuántos minutos se pidieron';
  if (recorrido?.valido !== true) return recorrido?.motivo || 'no se comprobó el recorrido';
  if (manos?.valido !== true) return manos?.motivo || 'no se comprobaron las manos';
  if (recorrido.motivo || manos.motivo || r.valida !== true || r.cierres !== 0) return 'dice que vale y también que no (o que la app se cerró)';
  if (!muestras.length || !muestras.every((m) => m && [m.cuadros, m.segundos, m['pct>50ms']].every(esNumero) && /^[1-9]\d*x[1-9]\d*$/.test(m.lienzo))) return 'faltan datos en alguna muestra';
  if (muestras.some((m) => m.estado !== 'jugando' || m.calidadEfectiva !== calidad || m.limiteFps !== (r.calidad.endsWith('30') ? 30 : 0))) return `no estuvo todo el tiempo jugando en «${r.calidad}»`;
  if (!muestras.every((m) => esAviso(m.avisoTermico))) return 'falta el aviso térmico en alguna muestra';
  const peor = Math.max(...muestras.map((m) => m.avisoTermico));
  if (peor >= AVISO_SEVERO) return `el teléfono dio aviso térmico severo (${peor}) durante el paseo`;
  // Los dibujos se cuentan dos veces, por separado: en el cronómetro y en la sonda de las manos. Se vacían a la vez, así que en cada muestra
  // tienen que dar lo mismo; si no, el porcentaje de manos saldría de menos cuadros de los que hubo (R17).
  const sinCotejar = muestras.findIndex((m) => m.manos && m.manos.cuadros !== m.cuadros);
  if (sinCotejar >= 0) return `en la muestra ${sinCotejar + 1} se cronometraron ${muestras[sinCotejar].cuadros} cuadros y la sonda de las manos contó ${muestras[sinCotejar].manos.cuadros}`;
  const otraVez = juzgarRecorrido(muestras, recorrido.atascos, PASEOS[r.lugar].ruta.length).motivo ?? juzgarManos(muestras.map((m) => m.manos), conManos, calidad).motivo;
  if (otraVez) return otraVez;
  const suma = (de) => muestras.reduce((a, m) => a + de(m), 0);
  const cuadros = suma((m) => m.cuadros);
  const cuadra = (v, esperado, margen = 0.15) => esNumero(v) && Math.abs(v - esperado) <= margen;
  if (total?.cuadros !== cuadros || !cuadra(total.segundos, suma((m) => m.segundos), 0.1 * muestras.length) || !cuadra(total.fps, cuadros / total.segundos) || !cuadra(total['pct>50ms'], suma((m) => m['pct>50ms'] * m.cuadros) / cuadros)) return 'el total no sale de sus muestras';
  if (total.segundos < minutos * 60 * COMPLETO) return `midió ${a1(total.segundos / 60)} minutos de ${minutos}`;
  return juzgarCalor(r.termicoAntes);
}

/** Por qué no se puede ni empezar a mirar un archivo, o null: si terminó, de cuándo es, con qué se compiló y en qué calidad. */
function juzgarArchivo(r) {
  return r.termino !== true || r.interrumpida ? r.interrumpida || 'la corrida no terminó'
    : !esFecha(r.fecha) ? 'no dice cuándo se hizo'
    : typeof r.compilacion?.ficha?.conManos !== 'boolean' ? 'esta compilación no dice si lleva manos'
    : !CALIDAD.test(r.calidad) ? `no se puede comparar en «${r.calidad}»: tiene que ser una calidad fija`
    : null;
}

/**
 * Lo que un archivo de resultados (`medir` o `primera`) aporta a la comparación. Una corrida que no terminó no cuenta, aunque lo que
 * alcanzó a medir se vea bien: un arranque interrumpido deja aperturas válidas a medias (CX-47). Tampoco cuenta si una sola de sus
 * aperturas no sirve: la mediana la escondería. `termicos` lleva el calor de TODAS las del bloque, también en la fila que solo resume la
 * primera o solo las demás: separadas, cada fila se veía pareja aunque entre las dos hubiera más grados de los que se admiten (R16).
 */
export function corridasDe(r) {
  const { etiqueta, apkSha256, ficha: de } = r.compilacion ?? {};
  const texto = (v) => (typeof v === 'string' && v ? v : null);
  const base = { fecha: r.fecha ?? null, sesion: texto(r.sesion), dispositivo: texto(r.dispositivoSesion), etiqueta: etiqueta ?? '¿?', apk: apkSha256 ?? null, fuente: de?.fuenteSha256 ?? null, conManos: de?.conManos ?? null };
  const calor = (t) => ({ bateriaC: t?.bateriaC ?? null, avisoTermico: t?.avisoTermico ?? null });
  const calidad = String(r.calidad).replace(/30$/, '');
  const [paseo, arranque] = [Array.isArray(r.muestras), Array.isArray(r.aperturas)];
  if (paseo === arranque) return [{ ...base, que: 'No se sabe qué se midió', motivo: paseo ? 'trae un paseo y unos arranques a la vez' : 'no trae ni un paseo ni unos arranques', termicos: [], valores: {} }];
  if (paseo) {
    const motivo = juzgarArchivo(r) ?? juzgarPaseo(r, de?.conManos, calidad);
    const fila = { ...base, que: `Paseo por ${r.lugar}, ${r.calidad}, ${r.minutosPedidos} min`, motivo, termicos: [calor(r.termicoAntes)] };
    if (motivo) return [{ ...fila, valores: {} }];
    // La memoria se juzga aparte: no decide los FPS, pero con una sola muestra a medias no se dice ningún número (la mediana de las demás lo
    // escondería). El total solo vale con sus dos partes, la app y la página: sin una, parece que gasta la mitad.
    const conMemoria = { totalMB: (m) => [m.appMB, m.renderizadorMB, m.totalMB].every((v) => esNumero(v) && v > 0) && Math.abs(m.appMB + m.renderizadorMB - m.totalMB) <= 0.15, graficosMB: (m) => esNumero(m.graficosMB) && m.graficosMB >= 0 };
    const incompletas = {};
    const central = (k, como) => {
      const faltan = r.muestras.filter((m) => !conMemoria[k](m)).length;
      if (faltan) incompletas[como] = `medida a medias en ${faltan} de ${r.muestras.length} muestras`;
      return faltan ? null : mediana(r.muestras.map((m) => m[k]));
    };
    const kilopixeles = mediana(r.muestras.map((m) => { const [w, h] = m.lienzo.split('x').map(Number); return Math.round((w * h) / 1000); }));
    return [{ ...fila, incompletas, valores: { ...Object.fromEntries(['fps', 'msP50', 'msP95', 'msP99', 'pct>34ms', 'pct>50ms', 'pct>100ms'].map((k) => [k, r.total[k]])), kilopixeles, memoriaMB: central('totalMB', 'memoriaMB'), graficosMB: central('graficosMB', 'graficosMB') } }];
  }
  const motivo = juzgarArchivo(r) ?? juzgarArranques(r, de?.conManos, calidad);
  const termicos = r.aperturas.map((a) => calor(a?.termico));
  return [['Primer arranque, recién instalada', true], ['Los arranques siguientes', false]].map(([que, estreno]) => {
    const cuales = motivo ? [] : r.aperturas.filter((a) => a.estreno === estreno);
    return { ...base, que: `${que}, ${r.calidad}`, motivo, termicos, valores: motivo ? {} : Object.fromEntries(TIEMPOS.map((k) => [k, mediana(cuales.map((a) => a[k]))])) };
  });
}

/** Un dato que tiene que estar en todas y ser el mismo. */
const unico = (van, k, vale, falta, varios) => (van.some((c) => !vale(c[k])) ? [falta] : new Set(van.map((c) => c[k])).size > 1 ? [varios] : []);

/**
 * Sin manos contra con manos (CX-47). `corridas`: lo que da `corridasDe`; `que` junta lo que se mide igual (recorrido, calidad y lugar) y
 * cada tanda (`sesion`) se compara solo consigo misma. Hacen falta los dos APK del mismo código, en el mismo teléfono, con todas las
 * corridas válidas, sus datos completos, dos bloques de cada uno exactamente en el orden del plan (A-B-B-A: sin, con, con, sin) y las doce
 * aperturas (o los cuatro paseos) a no más de 2 °C entre sí: lo que no cuadre sale en `reparos`.
 * `inconcluyentes`: las métricas que no dicen nada, y por qué. `concluye`: no hay reparos y ninguna de las que deciden (MARGEN) está ahí.
 */
export function comparar(corridas) {
  const grupos = [...new Map(corridas.map((c) => [JSON.stringify([c.que, c.sesion ?? null]), [c.que, c.sesion ?? null]])).values()];
  return grupos.map(([que, sesion]) => {
    // Lo miro también aquí por si las corridas no vienen de `corridasDe`: un `conManos` que no sea sí o no aportaba una A al orden y se
    // quedaba por fuera del promedio (R16).
    const todas = corridas.filter((c) => c.que === que && (c.sesion ?? null) === sesion)
      .map((c) => ({ ...c, motivo: c.motivo ?? (typeof c.conManos !== 'boolean' ? 'esta compilación no dice si lleva manos' : esFecha(c.fecha) ? null : 'no dice cuándo se hizo') }))
      .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
    const van = todas.filter((c) => c.motivo === null);
    const reparos = todas.filter((c) => c.motivo !== null).map((c) => `no cuenta ${c.etiqueta} de ${String(c.fecha ?? '¿?').slice(11, 16) || '¿?'}: ${c.motivo}`);
    if (!sesion) reparos.push('no dicen de qué sesión son: solo se comparan las de una misma `tanda`');
    const sin = van.filter((c) => c.conManos === false);
    const con = van.filter((c) => c.conManos === true);
    if (!sin.length || !con.length) return { que, sesion, orden: '', concluye: false, reparos: [...reparos, 'faltan corridas válidas de los dos APK'], inconcluyentes: {}, valores: null };
    reparos.push(...unico(van, 'dispositivo', (v) => typeof v === 'string' && v !== '', 'no dicen en qué teléfono se midió', 'no son del mismo teléfono'));
    if (van.some((c) => !esHuella(c.apk))) reparos.push('falta la huella del APK en alguna corrida');
    else if (new Set(sin.map((c) => c.apk)).size > 1 || new Set(con.map((c) => c.apk)).size > 1) reparos.push('hay más de una compilación con la misma etiqueta: no se mezclan');
    else if (sin[0].apk === con[0].apk) reparos.push('las dos son el mismo APK');
    reparos.push(...unico(van, 'fuente', esHuella, 'falta la huella del código en alguna corrida', 'los dos APK no salen del mismo código'));
    const orden = van.map((c) => (c.conManos ? 'B' : 'A')).join('');
    if (new Set(van.map((c) => c.fecha)).size < van.length) reparos.push('hay dos corridas con la misma hora: no se sabe cuál fue primero');
    if (orden !== ORDEN) reparos.push(`el orden fue ${orden}: el plan pide A-B-B-A, para que el calor quede repartido`);
    // El calor de todas las aperturas de la tanda (o de todos sus paseos), no el de la primera de cada bloque.
    const termicos = van.flatMap((c) => (c.termicos?.length ? c.termicos : [null]));
    const malos = [...new Set(termicos.map(juzgarCalor).filter(Boolean))];
    if (malos.length) reparos.push(...malos);
    else {
      const grados = termicos.map((t) => t.bateriaC);
      const salto = Math.max(...grados) - Math.min(...grados);
      if (salto > GRADOS + 1e-9) reparos.push(`empezaron con ${a1(salto)} °C de diferencia (máximo ${GRADOS})`);
    }
    if (new Set(van.map((c) => c.termicos?.length)).size > 1) reparos.push('unas corridas tienen más aperturas que otras');
    const inconcluyentes = {};
    const valores = Object.fromEntries([...new Set(van.flatMap((c) => Object.keys(c.valores)))].map((k) => {
      const [a, b] = [sin, con].map((g) => g.map((c) => c.valores[k]));
      if (![...a, ...b].every(esNumero)) {
        inconcluyentes[k] = [...new Set(van.flatMap((c) => c.incompletas?.[k] ?? []))].join('; ') || 'falta en alguna corrida';
        if (k === 'kilopixeles') reparos.push('no se sabe a qué tamaño dibujaron');
        return [k, null];
      }
      // Lo que cambia entre dos corridas del MISMO APK: una diferencia que no lo pase no dice nada. Se compara sin redondear.
      const ruido = Math.max(Math.max(...a) - Math.min(...a), Math.max(...b) - Math.min(...b));
      const diferencia = promedio(b) - promedio(a);
      const seDistingue = Math.abs(diferencia) > ruido + 1e-9;
      if (k === 'kilopixeles') {
        if (Math.max(...a, ...b) > Math.min(...a, ...b) * (1 + TAMANO)) reparos.push(`no dibujaron al mismo tamaño (de ${Math.min(...a, ...b)} a ${Math.max(...a, ...b)} mil píxeles)`);
      } else {
        if (MARGEN[k] && ruido > MARGEN[k] + 1e-9) reparos.push(`«${k}» cambia ${a1(ruido)} entre corridas del mismo APK, y hay que poder ver ${MARGEN[k]}`);
        // Las cuatro iguales sí dicen algo: que no cambió.
        if (!seDistingue && ruido > 1e-9) inconcluyentes[k] = `las manos la cambian ${a1(diferencia)} y el mismo APK varía ${a1(ruido)}`;
      }
      return [k, { sinManos: a1(promedio(a)), conManos: a1(promedio(b)), diferencia: a1(diferencia), ruido: a1(ruido), seDistingue }];
    }));
    const deciden = Object.keys(MARGEN).filter((k) => inconcluyentes[k]);
    return { que, sesion, orden, concluye: reparos.length === 0 && deciden.length === 0, reparos, inconcluyentes, valores };
  });
}
