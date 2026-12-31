// Aquí está la introducción: un minuto de cine antes del menú para que quien nunca jugó sepa de qué se trata.
// Se hace con el motor del juego, sobre el pasillo REAL del piso del menú: la cámara avanza despacio, suenan golpes
// dentro del muro (audio 3D, HRTF), la linterna se enciende, una voz de mujer pide que no le contesten, se dicen las
// reglas en tres frases y, al fondo del pasillo, ella aparece. Corte a negro y el título. Aquí están los momentos y
// el tiempo; el guion (qué se dice y en qué orden) es contenido y está en src/pisos/introduccion.ts.
//
// SINCRONÍA: cada momento con voz espera a que la voz TERMINE antes de seguir (con un tope, por si el motor de voz
// falla). Así la imagen, los sonidos y los subtítulos nunca se adelantan a lo que se está diciendo, sin importar
// cuánto tarde la voz del dispositivo. Todo corre con el reloj del juego (el bucle ya va al paso del tiempo real).
//
// Se puede saltar (botón, Esc, Enter, Espacio o cualquier botón del mando) y respeta "Sin sustos fuertes".
import { CONFIG } from '../config/ConfiguracionJuego';
import { GRADOS, amortiguar } from '../utilidades/Matematicas';
import type { IdHablante } from '../voz/Hablantes';
import type { HUD } from '../ui/hud/HUD';
import type { ContextoJuego } from './ContextoJuego';
import { INTRODUCCION } from '../pisos/catalogo';

/** Un momento del guion de la intro (el guion es contenido: src/pisos/introduccion.ts). */
export interface PasoIntro {
  /** Lo mínimo que dura el paso (s). Si narra, además espera a que termine la voz. */
  duracion: number;
  narrar?: string;
  hablante?: IdHablante;
  /** Tarjeta de título en el centro (título y, opcional, una línea debajo). */
  tarjeta?: readonly [string, string?];
  hacer?: (ctx: ContextoJuego, intro: Introduccion) => void;
}

/** Cuánto espero como mucho a que termine una voz antes de seguir (s). */
const TOPE_VOZ = 9;
/** Lo que avanza la cámara por el pasillo, en fracción de la distancia hasta la figura. */
const AVANCE = 0.32;

export class Introduccion {
  private activa = false;
  private hud: HUD | null = null;
  private alTerminar: (() => void) | null = null;
  private capa: HTMLDivElement | null = null;
  private tarjeta: HTMLDivElement | null = null;
  private paso = -1;
  private enPaso = 0;
  private vozTerminada = true;
  private tiempo = 0;
  private giro = 0;
  private giroObjetivo = 0;
  private figuraVisible = false;
  private alTeclado: ((e: KeyboardEvent) => void) | null = null;

  get enCurso(): boolean {
    return this.activa;
  }

  /**
   * ¿Sale sola al arrancar? La primera vez, sí. En las pruebas automáticas (servidor de desarrollo y navegador
   * manejado por Playwright) no: cada prueba espera el menú, y la intro tiene su propia prueba que la abre desde ahí.
   * En el juego publicado import.meta.env.DEV es falso: esto no cambia nada para quien juega.
   */
  saleSola(yaVista: boolean): boolean {
    if (import.meta.env.DEV && typeof navigator !== 'undefined' && navigator.webdriver) return false;
    return !yaVista;
  }

  /** Empiezo la intro sobre el piso del menú. El HUD pone el fundido, los subtítulos y la voz. */
  empezar(ctx: ContextoJuego, raizUI: HTMLElement, hud: HUD, alTerminar: () => void): void {
    this.activa = true;
    // La marco como vista al empezar: si algo falla a la mitad, no vuelve a salir sola en cada arranque.
    ctx.ajustes.cambiar('introVista', true);
    this.hud = hud;
    this.alTerminar = alTerminar;
    hud.limpiar();
    hud.modoCine(true);
    this.paso = -1;
    this.enPaso = 0;
    this.tiempo = 0;
    this.giro = this.giroObjetivo = 0;
    this.figuraVisible = false;
    this.vozTerminada = true;
    ctx.linterna.encendida = false;
    ctx.entidad.modelo.fijarVisible(false);
    this.construirCapa(raizUI);
    this.alTeclado = (e) => {
      if (['Escape', 'Enter', 'Space', 'NumpadEnter'].includes(e.code)) {
        e.preventDefault();
        this.saltar();
      }
    };
    window.addEventListener('keydown', this.alTeclado);
    this.siguiente(ctx);
  }

  private construirCapa(raiz: HTMLElement): void {
    this.capa?.remove();
    const capa = document.createElement('div');
    capa.className = 'intro';
    capa.innerHTML = '<div class="intro__franja intro__franja--arriba"></div><div class="intro__franja intro__franja--abajo"></div>';
    this.tarjeta = document.createElement('div');
    this.tarjeta.className = 'intro__tarjeta';
    const saltar = document.createElement('button');
    saltar.type = 'button';
    saltar.className = 'intro__saltar';
    saltar.textContent = 'Saltar ›';
    saltar.addEventListener('click', () => this.saltar());
    capa.append(this.tarjeta, saltar);
    raiz.appendChild(capa);
    this.capa = capa;
    requestAnimationFrame(() => capa.classList.add('intro--visible'));
  }

  // ---------------------------------------------------------------------------
  // Momentos (los usa el guion de arriba)
  // ---------------------------------------------------------------------------
  fundir(aNegro: boolean, segundos: number): void {
    this.hud?.fundir(aNegro, segundos);
  }

  /** Tres golpes dentro del muro de la izquierda, y la cámara gira un poco hacia ellos. */
  golpes(ctx: ContextoJuego, subtitulo: string): void {
    const p = ctx.camara.position;
    const posicion = { x: p.x + 2.4, y: 1.3, z: p.z - 1.3 };
    for (let i = 0; i < 3; i++) ctx.audio.reproducir('golpe', { bus: 'entidad', posicion, dentroPared: true, volumen: 0.9, retraso: i * 0.55, reverb: 0.6 });
    this.hud?.dialogo.decir(subtitulo, 2.4, true);
    this.giroObjetivo = 0.32;
  }

  encenderLinterna(ctx: ContextoJuego): void {
    ctx.audio.reproducir('clic', { bus: 'voz', volumen: 0.5 });
    ctx.linterna.encendida = true;
    this.giroObjetivo = 0;
  }

  /** Una voz (es ella, imitando) muy cerca, con el susurro espacial a la derecha. */
  susurro(ctx: ContextoJuego, linea: string): void {
    const p = ctx.camara.position;
    const posicion = { x: p.x + 0.6, y: 1.5, z: p.z + 0.9 };
    ctx.audio.reproducir('susurro', { bus: 'entidad', posicion, volumen: 0.55, reverb: 0.3 });
    this.hud?.dialogo.decir(linea, 3.2, false, posicion);
    this.giroObjetivo = -0.25;
  }

  /** Ella, de pie al fondo del pasillo. La luz se vuelve loca y se la oye respirar. */
  aparecer(ctx: ContextoJuego): void {
    const figura = ctx.piso.menu.figura;
    const modelo = ctx.entidad.modelo;
    modelo.raiz.position.set(figura.x * CONFIG.celda, 0, figura.y * CONFIG.celda);
    modelo.raiz.rotation.y = figura.angulo * GRADOS;
    modelo.forzarPose('quieto');
    modelo.fijarVisible(true);
    this.figuraVisible = true;
    this.giroObjetivo = 0;
    ctx.audio.reproducir('respira_entidad', { bus: 'entidad', posicion: { x: figura.x * CONFIG.celda, y: 1.6, z: figura.y * CONFIG.celda }, volumen: 0.9 });
    ctx.bus.emit('interferencia', { intensidad: 0.5, duracion: 2 });
  }

  /** Corte a negro. Con "Sin sustos fuertes", sin golpe fuerte ni sacudida. */
  corte(ctx: ContextoJuego): void {
    const suave = ctx.ajustes.valores.sinSustosFuertes;
    if (!suave) {
      ctx.audio.reproducir('portazo', { bus: 'efectos', volumen: 0.9, reverb: 0.5 });
      ctx.renderizador.efectos.susto = 0.7;
    }
    this.fundir(true, suave ? 0.8 : 0.05);
    ctx.linterna.encendida = false;
    window.setTimeout(() => ctx.entidad.modelo.fijarVisible(false), 400);
    this.figuraVisible = false;
  }

  ocultarTarjeta(): void {
    this.tarjeta?.classList.remove('intro__tarjeta--visible');
  }

  private mostrarTarjeta(titulo: string, linea?: string): void {
    if (!this.tarjeta) return;
    this.tarjeta.classList.remove('intro__tarjeta--visible');
    this.tarjeta.replaceChildren();
    const h = document.createElement('h2');
    h.textContent = titulo;
    this.tarjeta.appendChild(h);
    if (linea) {
      const p = document.createElement('p');
      p.textContent = linea;
      this.tarjeta.appendChild(p);
    }
    // Un fotograma para que la transición de entrada arranque desde oculta.
    requestAnimationFrame(() => this.tarjeta?.classList.add('intro__tarjeta--visible'));
  }

  // ---------------------------------------------------------------------------
  // El tiempo
  // ---------------------------------------------------------------------------
  private siguiente(ctx: ContextoJuego): void {
    this.paso++;
    this.enPaso = 0;
    const paso = INTRODUCCION[this.paso];
    if (!paso) {
      this.terminar();
      return;
    }
    if (paso.tarjeta) this.mostrarTarjeta(paso.tarjeta[0], paso.tarjeta[1]);
    else if (this.tarjeta?.classList.contains('intro__tarjeta--visible') && !paso.hacer) this.ocultarTarjeta();
    paso.hacer?.(ctx, this);
    if (paso.narrar) {
      this.ocultarTarjeta();
      this.vozTerminada = false;
      this.hud?.dialogo.narrar(paso.narrar, paso.hablante ?? 'narrador', paso.duracion, () => (this.vozTerminada = true));
    } else {
      this.vozTerminada = true;
    }
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    if (!this.activa) return;
    this.tiempo += dt;
    this.enPaso += dt;
    const paso = INTRODUCCION[this.paso];
    if (paso && this.enPaso >= paso.duracion && (this.vozTerminada || this.enPaso >= paso.duracion + TOPE_VOZ)) this.siguiente(ctx);
    if (!this.activa) return;

    // Cualquier botón del mando también salta.
    if (ctx.entrada.leerMando(dt)) this.saltar();

    // La cámara avanza por el pasillo hacia donde aparecerá ella, respirando, y gira hacia lo que suena.
    const { camara: vista, figura } = ctx.piso.menu;
    const progreso = Math.min(1, this.tiempo / 60);
    const suave = progreso * progreso * (3 - 2 * progreso);
    const x = (vista.x + (figura.x - vista.x) * AVANCE * suave) * CONFIG.celda;
    const z = (vista.y + (figura.y - vista.y) * AVANCE * suave) * CONFIG.celda;
    this.giro = amortiguar(this.giro, this.giroObjetivo, 1.6, dt);
    const camara = ctx.camara;
    camara.position.set(x, 1.55 + Math.sin(this.tiempo * 0.6) * 0.012, z);
    camara.rotation.set(Math.sin(this.tiempo * 0.23) * 0.02 - 0.03, vista.angulo * GRADOS + this.giro + Math.sin(this.tiempo * 0.17) * 0.03, 0);

    const distancia = this.figuraVisible ? Math.hypot(figura.x * CONFIG.celda - x, figura.y * CONFIG.celda - z) : Infinity;
    ctx.linterna.actualizar(dt, distancia, ctx);
    ctx.linterna.bateria = 1;
    ctx.nivel.actualizar(dt, null, x, z);
    ctx.ambiente.actualizar(dt, x, z, ctx.nivel.rejilla);
    ctx.audio.actualizarOyente(camara);
    ctx.audio.actualizar(dt);
  }

  saltar(): void {
    if (!this.activa) return;
    this.terminar();
  }

  private terminar(): void {
    if (!this.activa) return;
    this.activa = false;
    if (this.alTeclado) window.removeEventListener('keydown', this.alTeclado);
    this.alTeclado = null;
    const capa = this.capa;
    capa?.classList.remove('intro--visible');
    window.setTimeout(() => capa?.remove(), 700);
    this.capa = null;
    this.tarjeta = null;
    this.hud?.limpiar();
    this.hud?.modoCine(false);
    this.hud = null;
    const alTerminar = this.alTerminar;
    this.alTerminar = null;
    alTerminar?.();
  }
}
