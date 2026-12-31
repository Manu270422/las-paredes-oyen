// Aquí conecto el juego con lo que se rompe por fuera de él (M29): el dispositivo de audio, la tarjeta gráfica, los errores que
// nadie atrapó y el cierre de la página. Anoto lo que pasa (Diagnostico.ts) y, si el jugador se queda sin oír o sin ver, pongo la
// pausa y se lo digo: este juego se juega de oído, y ella no espera.
import { atenderAudio, type SucesoAudio } from '../audio/VigiaAudio';
import type { MotorAudio } from '../audio/MotorAudio';
import type { Renderizador } from '../render/Renderizador';
import { Diagnostico, LATIDO, type EstadoTecnico } from './Diagnostico';
import type { BusEventos } from './BusEventos';
import type { MapaEventos } from './Eventos';
import type { Juego } from './Juego';
import { mostrarRescate } from './Rescate';

/** Lo que miro del juego (partes privadas: solo las leo). */
interface JuegoVigilado {
  readonly estado: string;
  readonly bus: BusEventos<MapaEventos>;
  readonly lienzo: HTMLCanvasElement;
  readonly renderizador?: Renderizador;
  readonly audio?: MotorAudio;
  readonly piso: { readonly id: string };
  readonly puntoControl: string;
  readonly entidad?: { readonly estado: string | null };
  atras(): void;
}

/** Lo que espero a que la tarjeta gráfica vuelva antes de ofrecer recargar (ms). */
const ESPERA_GRAFICA = 6000;
const LO_DEL_AUDIO: Record<SucesoAudio, string> = {
  error: 'error del dispositivo de audio',
  cortado: 'el audio se cortó',
  'reloj quieto': 'el audio dice que suena, pero su reloj no avanza',
  dispositivos: 'cambiaron los dispositivos de audio',
  perdido: 'el audio no vuelve solo',
  recuperado: 'el audio volvió',
};

/** Lo que se perdió. Cada cosa vuelve por su cuenta: que vuelva el sonido no quita el aviso de la imagen, ni al revés. */
type Perdida = 'sonido' | 'imagen';

function quitarAviso(de: Perdida): void {
  const aviso = document.getElementById('aviso-tecnico');
  if (aviso?.dataset.de === de) aviso.remove();
}

/** Una línea arriba de todo, unos segundos. No bloquea nada. */
function avisar(texto: string, de: Perdida): void {
  document.getElementById('aviso-tecnico')?.remove();
  const aviso = document.createElement('div');
  aviso.id = 'aviso-tecnico';
  aviso.dataset.de = de;
  aviso.setAttribute('role', 'status');
  aviso.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:9000;max-width:min(560px,92vw);padding:10px 18px;font:15px/1.45 sans-serif;text-align:center;color:#e5e0d8;background:rgba(20,14,12,.94);border:1px solid #8a4a3c;border-radius:4px;pointer-events:none';
  aviso.textContent = texto;
  document.body.append(aviso);
  window.setTimeout(() => aviso.remove(), 9000);
}

/** Cada cuánto miro si ya le devolvieron el control al jugador (ms). */
const CADA_MIRADA = 250;

/**
 * Una pausa que ahora quizá no se puede poner: en un viaje, un documento o una escena sin control. Queda pendiente (CX-41): al
 * devolver el control la pongo, una vez, si nadie la soltó antes. Espero dos miradas seguidas, porque el mismo gesto que cierra
 * un documento puede ser el que devuelva el sonido.
 */
function pausaPendiente(j: JuegoVigilado, de: Perdida, texto: string): { pedir(): void; soltar(): void } {
  let reloj: number | null = null;
  const soltar = (): void => {
    if (reloj !== null) window.clearInterval(reloj);
    reloj = null;
  };
  const pausar = (): void => {
    soltar();
    j.atras();
    avisar(texto, de);
  };
  return {
    soltar,
    pedir() {
      soltar();
      if (j.estado === 'jugando') return pausar();
      let conControl = false;
      reloj = window.setInterval(() => {
        if (j.estado !== 'jugando') conControl = false;
        else if (conControl) pausar();
        else conControl = true;
      }, CADA_MIRADA);
    },
  };
}

export function vigilar(juego: Juego): Diagnostico {
  const j = juego as unknown as JuegoVigilado;
  const estado = (): EstadoTecnico => {
    const { memory, render } = j.renderizador?.webgl.info ?? {};
    const js = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    const c = j.audio?.contexto;
    return {
      fase: j.estado,
      piso: j.piso.id,
      punto: j.puntoControl,
      ella: j.entidad?.estado ?? null,
      audio: c ? c.state : null,
      'reloj del audio': c ? Math.round(c.currentTime) : null,
      'memoria (MB)': js ? Math.round(js.usedJSHeapSize / 1048576) : null,
      geometrías: memory?.geometries ?? null,
      texturas: memory?.textures ?? null,
      dibujos: render?.calls ?? null,
    };
  };
  const d = new Diagnostico(() => `${j.estado}, ${j.piso.id}`, estado);

  // Los latidos. Si uno llega muy tarde, el juego estuvo congelado (y no porque lo taparan).
  let ultimo = performance.now();
  window.setInterval(() => {
    const falta = performance.now() - ultimo;
    ultimo = performance.now();
    if (falta > LATIDO * 2 && !document.hidden) d.anotar('la página se congeló', `${(falta / 1000 - LATIDO / 1000).toFixed(0)} s`);
    d.latir();
  }, LATIDO);

  // La página: se tapa, vuelve, se cierra.
  document.addEventListener('visibilitychange', () => {
    ultimo = performance.now();
    d.anotar(document.hidden ? 'la página se ocultó' : 'la página volvió a verse');
    d.latir();
  });
  window.addEventListener('pagehide', () => d.despedir(true));
  window.addEventListener('pageshow', (e) => e.persisted && d.despedir(false));

  // Errores que nadie atrapó.
  window.addEventListener('error', (e) => {
    const donde = e.error instanceof Error ? (e.error.stack ?? '').split('\n')[1]?.trim() : undefined;
    if (e.message) d.anotar('error', [e.message, donde].filter(Boolean).join(' @ '));
  });
  window.addEventListener('unhandledrejection', (e) => d.anotar('promesa rechazada', e.reason instanceof Error ? e.reason.message : String(e.reason)));

  // El audio. Que vuelva es cosa de VigiaAudio; si tarda, pauso: continuar es, además, el gesto que el navegador puede pedir.
  const sinSonido = pausaPendiente(j, 'sonido', 'Se cortó el sonido del dispositivo. Puse la pausa: al continuar lo intento otra vez.');
  atenderAudio((que, detalle) => {
    d.anotar(LO_DEL_AUDIO[que], detalle);
    if (que === 'perdido') sinSonido.pedir();
    if (que !== 'recuperado') return;
    sinSonido.soltar();
    quitarAviso('sonido');
  });

  // La tarjeta gráfica. three.js vuelve a subir todo cuando el contexto regresa; mientras tanto el mundo no sigue a ciegas.
  // Donde no se puede pausar (un viaje, un documento) no digo que pausé: queda pendiente, como con el sonido.
  const sinVer = pausaPendiente(j, 'imagen', 'La tarjeta gráfica se reinició. Puse la pausa: la imagen vuelve en un momento.');
  let sinImagen: number | null = null;
  j.lienzo.addEventListener('webglcontextlost', () => {
    d.anotar('la tarjeta gráfica perdió el contexto');
    if (j.estado !== 'jugando') avisar('La tarjeta gráfica se reinició. La imagen vuelve en un momento.', 'imagen');
    sinVer.pedir();
    sinImagen ??= window.setTimeout(() => {
      d.anotar('el contexto gráfico no volvió');
      mostrarRescate({ primero: new Error('La tarjeta gráfica dejó de responder.'), donde: 'dibujar', cuantos: 1 }, () => undefined);
    }, ESPERA_GRAFICA);
  });
  j.lienzo.addEventListener('webglcontextrestored', () => {
    d.anotar('la tarjeta gráfica recuperó el contexto');
    if (sinImagen !== null) window.clearTimeout(sinImagen);
    sinImagen = null;
    sinVer.soltar();
    document.getElementById('rescate')?.remove();
    quitarAviso('imagen');
  });

  // Lo que se estaba haciendo.
  const { bus } = j;
  bus.on('bandera', ({ nombre }) => d.paso(nombre));
  bus.on('momento-guion', ({ id }) => d.paso(`escena ${id}`));
  bus.on('habitacion-cambiada', ({ actual }) => d.paso(`en ${actual}`));
  bus.on('encuentro', ({ estado: e }) => d.paso(`encuentro ${e}`));
  bus.on('jugador-atrapado', () => d.paso('atrapado'));
  return d;
}
