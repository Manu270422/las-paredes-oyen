// Aquí está el MODO CREADOR: el panel para probar el juego de punta a punta sin jugar todo lo anterior.
// SOLO EN DESARROLLO: main.ts lo carga detrás de `import.meta.env.DEV`, así que la versión publicada (la de la Play
// Store y la web) ni siquiera lo trae en su código. El jugador juega como siempre, piso por piso.
//
// Se abre con F8 (o con el botón "Creador" de la esquina, en el menú y en la pausa). Trae:
// - ESCENAS: una por objetivo de cada piso (EscenasCreador). Elegir una arma esa partida, la guarda (así, morir o
//   "Reintentar" vuelve a ella) y la carga por el mismo camino que "Continuar". Lo que una partida real no habría
//   guardado todavía se marca en vivo al llegar.
// - MARCADORES: guardo el último punto de control con un nombre y vuelvo a él cuando quiera.
// - MI PARTIDA: antes de la primera escena, guardo aparte la partida que tenía; "Recuperar mi partida" la devuelve.
// - HERRAMIENTAS: "Ella quieta" (sin director ni criatura, para mirar con calma) e "Ir a…" una habitación del piso.
// - LO NUEVO (PanelNovedades, M39): el interruptor de lo que viene en la 1.2.0 (manos, escondites y objetos que se lanzan), sus muestras
//   y poner una botella o una lata.
// - ESCONDITE: ir a uno y hacer que ella venga. Con lo nuevo apagado, se puede prender solo él.
// - TELÉFONO: ir al del 401, hacer que llame ya, y ensayar el señuelo.
// - EL EDIFICIO RECUERDA y VERLA MOVERSE (PanelRecuerdos): cada acontecimiento a pedido, y un maniquí de ella.
// - MÚSICA (MusicaDemo): una pieza original de prueba, que en la versión publicada no existe.
// - VOCES Y EFECTOS (PanelSonidos): oír cada voz y cada efecto, y compararlos con los del banco original.
// - DIAGNÓSTICO (PanelDiagnostico): cómo terminó cada sesión y qué falló por fuera del juego; y provocarlo para ver que vuelve.
// Usa partes privadas del juego (comenzar, el guardado, la pausa): es a propósito y solo aquí, para no agrandar
// Juego.ts (su tope es 700 líneas). La prueba creador.spec lo vigila caminando.
import type { DatosPartida, SistemaGuardado } from '../guardado/SistemaGuardado';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { PISOS } from '../pisos/catalogo';
import { borrar, leerJSON, escribirJSON } from '../utilidades/Almacenamiento';
import type { HUD } from '../ui/hud/HUD';
import { novedadesActivas } from '../config/Novedades';
import type { Manos } from '../jugador/manos/Manos';
import { Escondite } from '../mundo/Escondite';
import { MusicaDemo } from './MusicaDemo';
import { PanelDiagnostico } from './PanelDiagnostico';
import { PanelNovedades } from './PanelNovedades';
import { PanelRecuerdos } from './PanelRecuerdos';
import { PanelSonidos } from './PanelSonidos';
import { escenasCreador, type EscenaCreador } from './EscenasCreador';

/** Lo que uso del juego (algunas partes son privadas: en tiempo de ejecución están). */
interface JuegoParaCreador {
  estado: string;
  ctx: ContextoJuego;
  guardado: SistemaGuardado;
  ui: { hud: HUD };
  /** El del Piso 4 sabe quién llama por teléfono. */
  guion: { llamadas?: { llamaEn: number | null; intentos: number } } | null;
  comenzar(datos: DatosPartida | null, origen: 'continuar'): void;
  pausar(): void;
}

interface Marcador {
  nombre: string;
  fecha: number;
  datos: DatosPartida;
}

const CLAVES = {
  marcadores: 'creador:marcadores',
  respaldo: 'creador:respaldo',
  quieta: 'creador:quieta',
} as const;

/** Segundos de juego tras cargar una escena antes de marcar sus banderas en vivo (que pase el primer fotograma). */
const ANTES_DE_LAS_VIVAS_MS = 450;
/** Segundos de juego que tengo para esconderme antes de que ella salga. */
const ANTES_DE_ELLA = 5;

const ESTILO = `
.creador-boton { position: fixed; left: 10px; bottom: 10px; z-index: 60; font: 600 12px system-ui, sans-serif;
  background: #2a1d10; color: #f2c58a; border: 1px solid #a8743a; border-radius: 6px; padding: 6px 10px; cursor: pointer;
  pointer-events: auto; opacity: .85; }
.creador-boton:hover { opacity: 1; }
.creador { position: fixed; inset: 4vh 4vw; z-index: 61; display: flex; flex-direction: column; gap: 10px;
  background: rgba(14, 12, 10, .97); color: #e8e1d6; border: 1px solid #a8743a; border-radius: 10px; padding: 16px 18px;
  font: 14px/1.4 system-ui, sans-serif; pointer-events: auto; box-shadow: 0 10px 50px #000; }
.creador[hidden] { display: none; }
.creador__cabeza { display: flex; align-items: baseline; gap: 12px; }
.creador__titulo { font-size: 18px; font-weight: 700; color: #f2c58a; margin: 0; }
.creador__nota { color: #9a8f80; font-size: 12px; flex: 1; }
.creador__cuerpo { display: grid; grid-template-columns: 2fr 1fr; gap: 18px; overflow: auto; min-height: 0; flex: 1; }
.creador h3 { margin: 10px 0 6px; font-size: 13px; letter-spacing: .06em; text-transform: uppercase; color: #c9a06a; }
.creador__lista { display: flex; flex-direction: column; gap: 4px; }
.creador button { font: inherit; text-align: left; background: #1f1a15; color: #e8e1d6; border: 1px solid #3a3027;
  border-radius: 6px; padding: 6px 10px; cursor: pointer; }
.creador button:hover, .creador button:focus-visible { background: #33281c; border-color: #a8743a; outline: none; }
.creador__fila { display: flex; gap: 4px; }
.creador__fila > button:first-child { flex: 1; }
.creador__ab { display: grid; grid-template-columns: 1fr auto auto 150px; gap: 6px; align-items: center; padding: 4px 0; border-top: 1px solid #2a231c; }
.creador__ab button:disabled { opacity: .25; cursor: default; }
.creador select { font: inherit; background: #1f1a15; color: #e8e1d6; border: 1px solid #3a3027; border-radius: 6px; padding: 5px; }
.creador label { display: flex; gap: 8px; align-items: center; cursor: pointer; }
.creador__vivas { color: #9a8f80; font-size: 11px; }
`;

export function instalarModoCreador(juegoSinTipo: unknown, manos: Manos): void {
  const juego = juegoSinTipo as JuegoParaCreador;
  const escenas = escenasCreador(PISOS);

  const estilo = document.createElement('style');
  estilo.textContent = ESTILO;
  document.head.append(estilo);

  const boton = document.createElement('button');
  boton.className = 'creador-boton';
  boton.type = 'button';
  boton.textContent = 'Creador (F8)';
  boton.addEventListener('click', () => abrir());
  document.body.append(boton);

  const panel = document.createElement('div');
  panel.className = 'creador';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Modo creador');
  document.body.append(panel);

  const sonidos = new PanelSonidos(() => juego.ctx.audio, juego.ui.hud.dialogo, () => juego.estado === 'pausa');
  const recuerdos = new PanelRecuerdos({ ctx: () => juego.ctx, cerrar, calmar: () => calmar(juego.ctx), traerla: () => llamarla(false), soltarla });
  const musica = new MusicaDemo(() => (juego.estado === 'jugando' ? juego.ctx : null));
  const diagnostico = new PanelDiagnostico(() => juego.ctx, cerrar);
  const nuevo = new PanelNovedades(() => juego.ctx, manos, () => dibujar());
  let vista: 'escenas' | 'sonidos' | 'diagnostico' = 'escenas';
  let quieta = leerJSON<boolean>(CLAVES.quieta) === true;

  function abrir(): void {
    if (juego.estado === 'jugando') juego.pausar();
    dibujar();
    panel.hidden = false;
    panel.querySelector<HTMLButtonElement>('button')?.focus();
  }

  function cerrar(): void {
    panel.hidden = true;
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'F8') {
      e.preventDefault();
      if (panel.hidden) abrir();
      else cerrar();
    } else if (e.code === 'Escape' && !panel.hidden) {
      e.stopPropagation();
      cerrar();
    }
  }, true);

  // El botón de la esquina solo fuera del juego (en el juego estorba la vista): menú, pausa, muerte, final.
  window.setInterval(() => {
    boton.hidden = juego.estado === 'jugando' || juego.estado === 'viaje' || !panel.hidden;
    if (quieta && juego.estado === 'jugando') calmar(juego.ctx);
  }, 400);

  function dibujar(): void {
    panel.replaceChildren();
    const cabeza = elemento('div', 'creador__cabeza');
    const titulo = elemento('h2', 'creador__titulo', 'Modo creador');
    const nota = elemento('span', 'creador__nota', 'Solo en desarrollo (npm run dev): la versión publicada no lo trae. F8 o Esc para cerrar.');
    const ir = (texto: string, a: typeof vista) => accion(texto, () => {
      vista = a;
      dibujar();
    });
    const otras = vista === 'escenas' ? [ir('♪ Voces y efectos (A/B)', 'sonidos'), ir('Diagnóstico', 'diagnostico')] : [ir('← Escenas y herramientas', 'escenas')];
    cabeza.append(titulo, nota, ...otras, accion('Cerrar', cerrar));
    const cuerpo = elemento('div', 'creador__cuerpo');
    if (vista !== 'escenas') {
      cuerpo.style.gridTemplateColumns = '1fr';
      cuerpo.append(vista === 'sonidos' ? sonidos.vista() : diagnostico.vista(accion, dibujar));
    } else cuerpo.append(columnaEscenas(), columnaHerramientas());
    panel.append(cabeza, cuerpo);
  }

  function columnaEscenas(): HTMLElement {
    const columna = elemento('div');
    let pisoActual = '';
    let lista: HTMLElement | null = null;
    for (const e of escenas) {
      if (e.piso !== pisoActual) {
        pisoActual = e.piso;
        columna.append(elemento('h3', undefined, e.nombrePiso));
        lista = elemento('div', 'creador__lista');
        columna.append(lista);
      }
      const b = accion(e.nombre, () => cargarEscena(e));
      b.dataset.escena = e.id;
      b.title = `Empiezo en "${e.datos.puntoControl}"${e.vivas.length ? ` y al llegar se marca: ${e.vivas.join(', ')}` : ''}`;
      lista!.append(b);
    }
    return columna;
  }

  function columnaHerramientas(): HTMLElement {
    const columna = elemento('div');

    columna.append(...nuevo.interruptor());
    columna.append(elemento('h3', undefined, 'Herramientas'));
    const etiqueta = document.createElement('label');
    const casilla = document.createElement('input');
    casilla.type = 'checkbox';
    casilla.checked = quieta;
    casilla.addEventListener('change', () => {
      quieta = casilla.checked;
      escribirJSON(CLAVES.quieta, quieta);
    });
    etiqueta.append(casilla, document.createTextNode('Ella quieta (sin director ni criatura)'));
    columna.append(etiqueta);

    if (juego.estado === 'pausa') {
      columna.append(elemento('h3', undefined, `Ir a… (${juego.ctx.piso.nombre})`));
      const lista = elemento('div', 'creador__lista');
      for (const h of juego.ctx.piso.mapa.habitaciones) lista.append(accion(h.nombre, () => irA(h.id)));
      columna.append(lista);
    }

    const refugios = juego.estado === 'pausa' ? juego.ctx.nivel.interactuables.filter((i): i is Escondite => i instanceof Escondite) : [];
    if (refugios.length > 0) {
      columna.append(elemento('h3', undefined, 'Escondites'));
      const prendido = Escondite.habilitado || novedadesActivas();
      const lista = elemento('div', 'creador__lista');
      const permiso = document.createElement('label');
      const si = document.createElement('input');
      si.type = 'checkbox';
      si.checked = prendido;
      si.disabled = novedadesActivas();
      si.dataset.escondite = 'si';
      si.addEventListener('change', () => {
        Escondite.habilitado = si.checked;
        dibujar();
      });
      permiso.append(si, document.createTextNode('Permitir esconderse aunque lo nuevo esté apagado (se apaga al recargar)'));
      lista.append(permiso);
      if (prendido) lista.append(
        ...refugios.map((r) => accion({ mesa: 'Ir a la mesa', cama: 'Ir a la cama', ropero: 'Ir al ropero' }[r.tipo], () => irAlEscondite(r))),
        accion(`Ella viene a escuchar en ${ANTES_DE_ELLA} s`, () => llamarla(false)),
        accion(`Ella me caza en ${ANTES_DE_ELLA} s`, () => llamarla(true)),
      );
      columna.append(lista, elemento('p', 'creador__vivas', prendido ? 'Elige y pulsa Continuar. Al ropero se entra con una hoja abierta. Con ella cerca: contén el aire; si te descubre, sal y corre. Para ensayar con ella se desmarca «Ella quieta».' : 'Apagado: en el juego los muebles son muebles.'));
    }

    if (juego.estado === 'pausa' && juego.ctx.nivel.telefonos.length > 0) {
      columna.append(elemento('h3', undefined, 'Teléfono de disco'));
      const lista = elemento('div', 'creador__lista');
      lista.append(
        accion('Ir al teléfono', irAlTelefono),
        accion('Que me llame ya, desde el pasillo (la llamada imposible)', llamame),
        accion('Ya sé el truco: marcar 117 para usarlo de señuelo', () => {
          juego.ctx.progreso.marcarSilencioso(`telefono:${ctxTelefono().id}`);
          irAlTelefono();
        }),
      );
      columna.append(lista, elemento('p', 'creador__vivas', 'Elige y pulsa Continuar. Para verla ir al teléfono, desmarca «Ella quieta».'));
    }

    if (juego.estado === 'pausa') columna.append(...nuevo.seccionManos(accion, cerrar), ...nuevo.seccionSueltos(accion, cerrar), ...recuerdos.secciones(accion));
    columna.append(...musica.seccion(accion));

    columna.append(elemento('h3', undefined, 'Marcadores'));
    const marcadores = leerMarcadores();
    const listaM = elemento('div', 'creador__lista');
    listaM.append(accion('＋ Guardar el último punto de control', guardarMarcador));
    marcadores.forEach((m, i) => {
      const fila = elemento('div', 'creador__fila');
      fila.append(accion(m.nombre, () => cargarDatos(m.datos, [])), accion('✕', () => borrarMarcador(i)));
      listaM.append(fila);
    });
    columna.append(listaM);

    columna.append(elemento('h3', undefined, 'Mi partida'));
    const respaldo = leerJSON<DatosPartida>(CLAVES.respaldo);
    columna.append(
      respaldo
        ? accion(`Recuperar mi partida (${respaldo.piso}, ${respaldo.puntoControl})`, recuperar)
        : elemento('p', 'creador__vivas', 'Al cargar la primera escena, tu partida queda guardada aparte y se puede recuperar aquí.'),
    );
    return columna;
  }

  function cargarEscena(e: EscenaCreador): void {
    // La partida de verdad, aparte (una sola vez: la siguiente escena no pisa el respaldo).
    const actual = juego.guardado.cargar();
    if (actual && !leerJSON(CLAVES.respaldo)) escribirJSON(CLAVES.respaldo, actual);
    cargarDatos(e.datos, e.vivas);
  }

  /** Guardo la partida (así reintentar vuelve aquí) y la cargo como "Continuar"; luego, las banderas en vivo. */
  function cargarDatos(datos: Omit<DatosPartida, 'version' | 'fecha'>, vivas: readonly string[]): void {
    cerrar();
    juego.guardado.fijarSinGuardado(false);
    juego.guardado.guardar(structuredClone(datos));
    juego.comenzar(juego.guardado.cargar(), 'continuar');
    if (quieta) calmar(juego.ctx);
    if (vivas.length === 0) return;
    window.setTimeout(() => {
      const { progreso } = juego.ctx;
      for (const b of vivas) {
        if (progreso.tiene(b)) continue;
        if (b.startsWith('objeto:')) progreso.agregarObjeto(b.slice('objeto:'.length));
        else progreso.marcar(b);
      }
    }, ANTES_DE_LAS_VIVAS_MS);
  }

  function irA(idHabitacion: string): void {
    const ctx = juego.ctx;
    const h = ctx.piso.mapa.habitaciones.find((x) => x.id === idHabitacion);
    if (!h) return;
    const celda = celdaLibreCerca(ctx, (h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2);
    if (!celda) return;
    ctx.jugador.teletransportar(celda[0] + 0.5, celda[1] + 0.5, ctx.jugador.yaw / (Math.PI / 180));
    ctx.linterna.encendida = true;
    cerrar();
  }

  /** Frente a un escondite, a un paso, mirándolo. */
  function irAlEscondite(escondite: Escondite): void {
    const { jugador, linterna } = juego.ctx;
    const { centro, tipo } = escondite;
    const p = escondite.enfrente(0.75, jugador.posicion, juego.ctx);
    if (!p) return;
    jugador.teletransportar(p.x / 1.3, p.z / 1.3, (Math.atan2(p.x - centro.x, p.z - centro.z) * 180) / Math.PI);
    jugador.pitch = tipo === 'ropero' ? -0.15 : -0.75;
    // De frente, la mira caía en la rendija entre las dos hojas: un poco a la derecha, en una de ellas.
    if (tipo === 'ropero') jugador.yaw -= 0.2;
    linterna.encendida = true;
    cerrar();
  }

  const ctxTelefono = () => juego.ctx.nivel.telefonos[0];

  /** Frente al teléfono, a un paso. */
  function irAlTelefono(): void {
    const { jugador, linterna } = juego.ctx;
    const p = ctxTelefono().objeto.position;
    jugador.teletransportar(p.x / 1.3 - 0.65, p.z / 1.3, -90);
    jugador.pitch = -0.75;
    linterna.encendida = true;
    cerrar();
  }

  /** La primera llamada, sin esperar a leer la nota: desde el pasillo, para buscarla de oído. */
  function llamame(): void {
    const deTodos = juego.ctx.piso.mapa.habitaciones.find((h) => h.paso);
    if (deTodos) irA(deTodos.id);
    ctxTelefono().restablecer();
    const llamadas = juego.guion?.llamadas;
    if (llamadas) Object.assign(llamadas, { llamaEn: 2, intentos: 0 });
  }

  /** Ella sale de un muro que no veo y viene hacia donde estoy: a escuchar, o ya cazándome. Con sus reglas de siempre. */
  function soltarla(): void {
    quieta = false;
    escribirJSON(CLAVES.quieta, false);
  }

  function llamarla(cazando: boolean): void {
    soltarla();
    const { ctx } = juego;
    ctx.programador.despues(ANTES_DE_ELLA, () => {
      const { entidad, jugador } = ctx;
      const { x, z } = jugador.posicion;
      const salida = entidad.buscarPuntoSalida(x, z, ctx, 3.9, 9);
      if (!salida) return;
      if (entidad.fisica) entidad.desvanecer();
      if (!entidad.manifestar(salida.x, salida.z, ctx)) return;
      const ruido = { x, z, intensidad: 0.4, origen: 'jugador', causa: 'otro' } as const;
      entidad.memoria.registrarRuido(x, z, 0.4, ctx.programador.ahora, ruido, ruido);
      if (cazando) entidad.cazar('otro', ctx);
      else entidad.cambiarEstado('investigando', ctx);
    });
    cerrar();
  }

  function guardarMarcador(): void {
    const datos = juego.guardado.cargar();
    if (!datos) {
      window.alert('Todavía no hay un punto de control guardado en esta partida.');
      return;
    }
    const piso = PISOS.find((p) => p.id === datos.piso)?.nombre ?? datos.piso;
    const sugerido = `${piso} · ${datos.puntoControl} · ${new Date().toLocaleString()}`;
    const nombre = window.prompt('Nombre del marcador:', sugerido);
    if (nombre === null) return;
    const marcadores = leerMarcadores();
    marcadores.unshift({ nombre: nombre.trim() || sugerido, fecha: Date.now(), datos });
    escribirJSON(CLAVES.marcadores, marcadores.slice(0, 30));
    dibujar();
  }

  function borrarMarcador(i: number): void {
    const marcadores = leerMarcadores();
    marcadores.splice(i, 1);
    escribirJSON(CLAVES.marcadores, marcadores);
    dibujar();
  }

  function recuperar(): void {
    const respaldo = leerJSON<DatosPartida>(CLAVES.respaldo);
    if (!respaldo) return;
    borrar(CLAVES.respaldo);
    cargarDatos(respaldo, []);
  }
}

function leerMarcadores(): Marcador[] {
  const m = leerJSON<Marcador[]>(CLAVES.marcadores);
  return Array.isArray(m) ? m : [];
}

/** Sin director ni criatura (lo mismo que hacen las pruebas para mirar con calma). */
function calmar(ctx: ContextoJuego): void {
  ctx.director.bloquear(5);
  ctx.entidad.puedeManifestarse = false;
  if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
}

/** La celda pisable más cercana a (x, y) (en celdas), sin muebles encima. */
function celdaLibreCerca(ctx: ContextoJuego, x: number, y: number): [number, number] | null {
  const r = ctx.nivel.rejilla;
  const muebles = new Set((ctx.piso.mapa.muebles ?? []).map((m) => `${Math.floor(m.x)},${Math.floor(m.y)}`));
  let mejor: [number, number] | null = null;
  let distancia = Infinity;
  for (let gy = 0; gy < r.alto; gy++) {
    for (let gx = 0; gx < r.ancho; gx++) {
      if (!r.esTransitable(gx, gy) || muebles.has(`${gx},${gy}`)) continue;
      const d = Math.hypot(gx + 0.5 - x, gy + 0.5 - y);
      if (d < distancia) {
        distancia = d;
        mejor = [gx, gy];
      }
    }
  }
  return mejor;
}

function elemento(etiqueta: string, clase?: string, texto?: string): HTMLElement {
  const e = document.createElement(etiqueta);
  if (clase) e.className = clase;
  if (texto) e.textContent = texto;
  return e;
}

function accion(texto: string, alPulsar: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = texto;
  b.addEventListener('click', alPulsar);
  return b;
}
