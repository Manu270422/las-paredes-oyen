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
// Usa partes privadas del juego (comenzar, el guardado, la pausa): es a propósito y solo aquí, para no agrandar
// Juego.ts (su tope es 700 líneas). La prueba creador.spec lo vigila caminando.
import type { DatosPartida, SistemaGuardado } from '../guardado/SistemaGuardado';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { PISOS } from '../pisos/catalogo';
import { borrar, leerJSON, escribirJSON } from '../utilidades/Almacenamiento';
import { escenasCreador, type EscenaCreador } from './EscenasCreador';

/** Lo que uso del juego (algunas partes son privadas: en tiempo de ejecución están). */
interface JuegoParaCreador {
  estado: string;
  ctx: ContextoJuego;
  guardado: SistemaGuardado;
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
.creador label { display: flex; gap: 8px; align-items: center; cursor: pointer; }
.creador__vivas { color: #9a8f80; font-size: 11px; }
`;

export function instalarModoCreador(juegoSinTipo: unknown): void {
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
    cabeza.append(titulo, nota, accion('Cerrar', cerrar));
    const cuerpo = elemento('div', 'creador__cuerpo');
    cuerpo.append(columnaEscenas(), columnaHerramientas());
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
