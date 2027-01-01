// Este es mi punto de entrada. Cargo los estilos en orden y arranco el juego.
// Si algo falla al iniciar (por ejemplo, un navegador sin WebGL 2), muestro
// un mensaje claro en vez de una pantalla negra.
import './estilos/variables.css';
import './estilos/base.css';
import './estilos/componentes.css';
import './estilos/pantallas.css';
import './estilos/documento.css';
import './estilos/hud.css';
import './estilos/tactil.css';
import './estilos/orientacion.css';
import './estilos/intro.css';
import { SplashScreen } from '@capacitor/splash-screen';
import { Juego } from './nucleo/Juego';
import { atenderFalloDelBucle } from './nucleo/BucleJuego';
import { mostrarRescate } from './nucleo/Rescate';
import { vigilar } from './nucleo/Vigilancia';
import { cerrarEtapa, escucharAvance, prepararAntesDelMundo } from './nucleo/EtapasCarga';
import { prepararPiso } from './mundo/PrecalentarPiso';
import { PISO_INICIAL } from './pisos/catalogo';
import { conectarAppNativa } from './plataforma/AppNativa';
import { esIdioma, fijarIdioma, idiomaDelSistema } from './i18n/Idioma';
import { iniciarTraductorDOM } from './i18n/TraductorDOM';
import { leerJSON } from './utilidades/Almacenamiento';
import type { JuegoConManos } from './jugador/manos/Manos';

// El idioma, antes que nada: la pantalla de carga ya sale en el idioma del jugador.
const idiomaGuardado = leerJSON<{ valores?: { idioma?: unknown } }>('ajustes')?.valores?.idioma;
fijarIdioma(esIdioma(idiomaGuardado) ? idiomaGuardado : idiomaDelSistema());
iniciarTraductorDOM(document.body);

/** Espero un fotograma, para que se pinte la barra. Con la app en segundo plano no hay fotogramas: ahí sigo igual. */
function esperarFrame(): Promise<void> {
  return new Promise((resolve) => {
    const reloj = window.setTimeout(resolve, 250);
    requestAnimationFrame(() => {
      window.clearTimeout(reloj);
      setTimeout(resolve, 0);
    });
  });
}

/** Segundos a la vista sin avanzar nada, después de los cuales lo digo y ofrezco volver a cargar. */
const SEGUNDOS_ATASCADA = 20;

/** La barra y el texto de la portada: muestran el avance real, y avisan si la carga se quedó quieta. */
function seguirAvance(): { terminar(): void } {
  const barra = document.getElementById('barra-progreso');
  const estado = document.getElementById('texto-estado');
  let mejor = 0;
  let quieta = 0;
  let aviso: HTMLElement | null = null;
  const alAvanzar = (fraccion: number) => {
    if (fraccion <= mejor) return;
    mejor = fraccion;
    if (fraccion >= 1) window.clearInterval(reloj);
    quieta = 0;
    aviso?.remove();
    aviso = null;
    if (barra) barra.style.width = `${Math.round(10 + fraccion * 90)}%`;
    if (estado) estado.textContent = fraccion < 0.3 ? 'SINTETIZANDO LOS SONIDOS...' : fraccion < 0.85 ? 'PINTANDO EL EDIFICIO ALMENDROS...' : fraccion < 1 ? 'ARMANDO EL PISO 4...' : 'LISTO';
  };
  const reloj = window.setInterval(() => {
    // Con la app en segundo plano es normal que no avance: solo cuento el tiempo a la vista.
    if (document.hidden || aviso || ++quieta < SEGUNDOS_ATASCADA) return;
    aviso = document.createElement('div');
    aviso.id = 'carga-atascada';
    aviso.setAttribute('role', 'alert');
    aviso.style.cssText = 'margin-top:14px;font-size:13px;line-height:1.5';
    const texto = document.createElement('p');
    texto.style.margin = '0 0 10px';
    texto.textContent = 'La carga lleva un rato sin avanzar. Puedes esperar o volver a intentarlo; tu partida guardada no se pierde.';
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = 'Volver a cargar';
    boton.style.cssText = 'min-height:48px;padding:0 22px;font:inherit;color:#e5e0d8;background:#1c1512;border:1px solid #d24a3c;border-radius:4px';
    boton.addEventListener('click', () => window.location.reload());
    aviso.append(texto, boton);
    estado?.after(aviso);
  }, 1000);
  escucharAvance(alAvanzar);
  return {
    terminar: () => {
      window.clearInterval(reloj);
      escucharAvance(null);
      aviso?.remove();
    },
  };
}

/**
 * Oculta y elimina la pantalla de carga panorámica suavemente.
 */
function cerrarPantallaCarga(): void {
  const pantalla = document.getElementById('pantalla-carga');
  if (!pantalla) return;
  pantalla.style.opacity = '0';
  pantalla.style.pointerEvents = 'none';
  setTimeout(() => pantalla.remove(), 600);
}

function mostrarError(mensaje: string): void {
  // Si ocurre un error fatal, retiramos la pantalla de carga para que se vea el mensaje
  cerrarPantallaCarga();

  const ui = document.getElementById('ui');
  if (!ui) return;
  ui.innerHTML = `<div class="pantalla carga" style="pointer-events:auto">
    <p class="inicio__texto">No se pudo iniciar el juego.</p>
    <p class="inicio__nota"></p></div>`;
  const nota = ui.querySelector('.inicio__nota');
  if (nota) nota.textContent = mensaje;
}

function soportaWebGL2(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

async function iniciarJuego(): Promise<void> {
  // Oculto el fondo negro nativo de Capacitor; el jugador ya ve la portada. No lo espero: si el complemento no
  // contesta, la carga no puede quedarse aquí para siempre. En el navegador no existe y no pasa nada.
  SplashScreen.hide().catch(() => undefined);

  const contenedor = document.getElementById('juego');
  if (!contenedor) {
    throw new Error('Falta el contenedor #juego en index.html');
  }

  if (!soportaWebGL2()) {
    mostrarError(
      'Tu navegador o tu tarjeta gráfica no soportan WebGL 2. Prueba con Chrome, Edge, Firefox o Safari actualizados.'
    );
    return;
  }

  const avance = seguirAvance();
  // Los dibujos del primer piso se pintan junto con las texturas, antes de armarlo.
  prepararAntesDelMundo((detalle) => prepararPiso(PISO_INICIAL, detalle));

  try {
    await esperarFrame();
    cerrarEtapa('arranque');
    const juego = new Juego(contenedor);
    // La app de medición de Android (herramientas/android): el juego de producción, pero visible para medirlo por USB.
    // Solo con `vite build --mode medicion`; en la versión publicada esta línea desaparece.
    if (import.meta.env.MODE === 'medicion') (window as unknown as { __juego: unknown }).__juego = juego;
    conectarAppNativa(() => juego.atras());
    // Lo que se rompe por fuera del juego: el audio, la tarjeta gráfica, el proceso del navegador (M29).
    vigilar(juego);
    // Si el juego falla sin parar (CX-18): pausa, silencio y una salida que no depende de WebGL.
    atenderFalloDelBucle((fallo, seguir) => {
      const estaba = juego['estado'];
      // Jugando, la pausa de siempre: al seguir, el jugador vuelve cuando esté listo. En lo demás, solo callo el audio.
      if (estaba === 'jugando') juego.atras();
      else void juego['audio']?.suspender();
      mostrarRescate(fallo, () => {
        if (estaba !== 'jugando' && estaba !== 'pausa') void juego['audio']?.reanudar();
        seguir();
      });
    });

    await juego.arrancar();
    // Lo que viene en la próxima versión (config/Novedades.ts) y el modo creador (F8): en la versión publicada Vite quita estas ramas al
    // compilar y no queda ni una línea de ellas. La candidata (`--mode candidata`) lleva lo nuevo, pero no el modo creador.
    if (import.meta.env.DEV || import.meta.env.MODE === 'candidata') {
      const manos = import('./jugador/manos/Manos').then(({ Manos }) => new Manos(juego as unknown as JuegoConManos));
      // Los dos a la vez: uno detrás del otro, F8 tardaba más en estar listo al abrir el juego.
      if (import.meta.env.DEV) void import('./creador/ModoCreador').then(async (m) => m.instalarModoCreador(juego, await manos));
    }
    // Las manos en el APK de medición, solo si se pide (VITE_MANOS=1, ver herramientas/android/LEEME.md): para compararlo con el de
    // referencia. Ni la versión publicada ni el de referencia las llevan.
    if (import.meta.env.MODE === 'medicion' && import.meta.env.VITE_MANOS === '1') void import('./jugador/manos/Manos').then((m) => new m.Manos(juego as unknown as JuegoConManos, { ver: true }));
  } catch (error: unknown) {
    avance.terminar();
    console.error(error);
    mostrarError(error instanceof Error ? error.message : String(error));
  }
}

// Arrancamos el flujo apenas carga el módulo
void iniciarJuego();