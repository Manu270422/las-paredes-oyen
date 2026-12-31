// Aquí construyo los controles táctiles para celulares y tabletas:
// - Mitad izquierda: joystick dinámico (aparece donde pongo el pulgar y lo sigue si me salgo del círculo).
// - Mitad derecha: arrastrar para mirar.
// - Botones grandes y separados para el pulgar derecho, con un toque de vibración al pulsarlos.
// Uso Pointer Events para soportar varios dedos a la vez sin conflictos.
//
// En un juego de sigilo, correr sin querer mata. Por eso:
// - el joystick tiene zona muerta (un pulgar apoyado no camina solo) y una curva suave (caminar despacio es fácil);
// - para correr hay que empujar hasta el borde y SOSTENERLO un instante; se deja de correr apenas se afloja.
import type { EstadoEntrada } from './AccionesEntrada';
import { ICONOS, type NombreIcono } from '../ui/Iconos';

/** Radianes por píxel arrastrado con sensibilidad 1 (en táctil se gira más). */
const RADIANES_POR_PIXEL = 0.0048;
/** Por debajo de esto (fracción del radio) el joystick no mueve: el pulgar apoyado tiembla. */
export const ZONA_MUERTA = 0.14;
/** Empujado más allá de esto, y sostenido TIEMPO_PARA_CORRER, corro. */
export const UMBRAL_CORRER = 0.95;
/** Al aflojar por debajo de esto dejo de correr (histéresis: no parpadea entre caminar y correr). */
export const UMBRAL_DEJAR_CORRER = 0.82;
/** Milisegundos sosteniendo el borde antes de correr. */
export const TIEMPO_PARA_CORRER = 220;
/** Si el pulgar se aleja más que esto (en radios), el joystick lo sigue en vez de quedarse atrás. */
const ARRASTRE_BASE = 1.35;

type AccionBoton = 'interactuar' | 'linterna' | 'agacharse' | 'aguantar' | 'escuchar' | 'senuelo' | 'pausa';

interface DefBoton {
  accion: AccionBoton;
  icono: NombreIcono;
  etiqueta: string;
  mantener: boolean;
}

const BOTONES: DefBoton[] = [
  { accion: 'interactuar', icono: 'mano', etiqueta: 'Interactuar', mantener: false },
  { accion: 'aguantar', icono: 'respiracion', etiqueta: 'Contener la respiración', mantener: true },
  { accion: 'escuchar', icono: 'oido', etiqueta: 'Escuchar', mantener: true },
  { accion: 'linterna', icono: 'linterna', etiqueta: 'Linterna', mantener: false },
  { accion: 'agacharse', icono: 'agacharse', etiqueta: 'Agacharse', mantener: false },
  { accion: 'senuelo', icono: 'cinta', etiqueta: 'Señuelo', mantener: false },
  { accion: 'pausa', icono: 'pausa', etiqueta: 'Pausa', mantener: false },
];

/**
 * Del desplazamiento del pulgar (en radios, ya limitado a 1) al movimiento: zona muerta, reescala al rango completo
 * y curva suave (la mitad del recorrido es un paso lento; el final, caminar normal).
 */
export function respuestaJoystick(x: number, y: number): { x: number; y: number; magnitud: number } {
  const bruto = Math.min(1, Math.hypot(x, y));
  if (bruto <= ZONA_MUERTA) return { x: 0, y: 0, magnitud: 0 };
  const lineal = (bruto - ZONA_MUERTA) / (1 - ZONA_MUERTA);
  const magnitud = lineal * (0.55 + 0.45 * lineal);
  const escala = magnitud / bruto;
  return { x: x * escala, y: y * escala, magnitud };
}

export class ControlesTactiles {
  readonly elemento: HTMLDivElement;
  private readonly base: HTMLDivElement;
  private readonly palanca: HTMLDivElement;
  private readonly botones = new Map<AccionBoton, HTMLButtonElement>();

  // Estado del joystick (valorX/valorY: el desplazamiento crudo en radios, -1..1).
  private punteroMover: number | null = null;
  private origenX = 0;
  private origenY = 0;
  private valorX = 0;
  private valorY = 0;
  private radio = 60;
  private desdeBorde = 0;
  private corriendo = false;

  // Estado de la mirada.
  private punteroMirar: number | null = null;
  private ultimoX = 0;
  private ultimoY = 0;
  private deltaX = 0;
  private deltaY = 0;

  // Estado de botones.
  private readonly mantenidos = new Set<AccionBoton>();
  private readonly pulsados = new Set<AccionBoton>();

  constructor(
    private readonly alActividad: () => void,
    /** Un toque de vibración (respeta el ajuste del jugador; quien me crea decide). */
    private readonly tocar: () => void = () => {},
  ) {
    this.elemento = document.createElement('div');
    this.elemento.className = 'tactil';
    // Mantener el dedo en Android abre el menú contextual o selecciona: aquí nunca.
    this.elemento.addEventListener('contextmenu', (e) => e.preventDefault());

    const zonaMover = document.createElement('div');
    zonaMover.className = 'tactil__zona tactil__zona--mover';
    const zonaMirar = document.createElement('div');
    zonaMirar.className = 'tactil__zona tactil__zona--mirar';

    this.base = document.createElement('div');
    this.base.className = 'tactil__joystick';
    this.palanca = document.createElement('div');
    this.palanca.className = 'tactil__palanca';
    this.base.appendChild(this.palanca);
    zonaMover.appendChild(this.base);

    const grupo = document.createElement('div');
    grupo.className = 'tactil__botones';
    for (const def of BOTONES) grupo.appendChild(this.crearBoton(def));

    this.elemento.append(zonaMover, zonaMirar, grupo);
    this.configurarJoystick(zonaMover);
    this.configurarMirada(zonaMirar);
  }

  private crearBoton(def: DefBoton): HTMLButtonElement {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = `tactil__boton tactil__boton--${def.accion}`;
    boton.setAttribute('aria-label', def.etiqueta);
    boton.innerHTML = ICONOS[def.icono];
    const soltar = (e: PointerEvent) => {
      e.preventDefault();
      this.mantenidos.delete(def.accion);
      boton.classList.remove('tactil__boton--activo');
    };
    boton.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      boton.setPointerCapture(e.pointerId);
      boton.classList.add('tactil__boton--activo');
      if (def.mantener) this.mantenidos.add(def.accion);
      else this.pulsados.add(def.accion);
      this.tocar();
      this.alActividad();
    });
    boton.addEventListener('pointerup', soltar);
    boton.addEventListener('pointercancel', soltar);
    this.botones.set(def.accion, boton);
    return boton;
  }

  private colocarBase(zona: HTMLElement): void {
    const caja = zona.getBoundingClientRect();
    this.base.style.left = `${this.origenX - caja.left}px`;
    this.base.style.top = `${this.origenY - caja.top}px`;
  }

  private configurarJoystick(zona: HTMLDivElement): void {
    zona.addEventListener('pointerdown', (e) => {
      if (this.punteroMover !== null) return;
      e.preventDefault();
      zona.setPointerCapture(e.pointerId);
      this.punteroMover = e.pointerId;
      // El joystick aparece exactamente donde apoyo el pulgar: más cómodo que uno fijo.
      this.radio = this.base.offsetWidth / 2 || 60;
      this.origenX = e.clientX;
      this.origenY = e.clientY;
      this.colocarBase(zona);
      this.base.classList.add('tactil__joystick--visible');
      this.alActividad();
    });
    zona.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.punteroMover) return;
      let dx = e.clientX - this.origenX;
      let dy = e.clientY - this.origenY;
      let distancia = Math.hypot(dx, dy);
      // Si el pulgar se fue muy lejos, el joystick lo sigue: así nunca queda "perdido" al cambiar de dirección.
      const maximo = this.radio * ARRASTRE_BASE;
      if (distancia > maximo) {
        const sobra = distancia - maximo;
        this.origenX += (dx / distancia) * sobra;
        this.origenY += (dy / distancia) * sobra;
        this.colocarBase(zona);
        dx = e.clientX - this.origenX;
        dy = e.clientY - this.origenY;
        distancia = maximo;
      }
      const limite = Math.min(distancia, this.radio);
      const angulo = Math.atan2(dy, dx);
      const px = Math.cos(angulo) * limite;
      const py = Math.sin(angulo) * limite;
      this.valorX = px / this.radio;
      this.valorY = -py / this.radio;
      this.palanca.style.transform = `translate(${px}px, ${py}px)`;
    });
    const terminar = (e: PointerEvent) => {
      if (e.pointerId !== this.punteroMover) return;
      this.soltarJoystick();
    };
    zona.addEventListener('pointerup', terminar);
    zona.addEventListener('pointercancel', terminar);
  }

  private soltarJoystick(): void {
    this.punteroMover = null;
    this.valorX = 0;
    this.valorY = 0;
    this.desdeBorde = 0;
    this.corriendo = false;
    this.palanca.style.transform = 'translate(0px, 0px)';
    this.base.classList.remove('tactil__joystick--visible', 'tactil__joystick--correr');
  }

  private configurarMirada(zona: HTMLDivElement): void {
    zona.addEventListener('pointerdown', (e) => {
      if (this.punteroMirar !== null) return;
      e.preventDefault();
      zona.setPointerCapture(e.pointerId);
      this.punteroMirar = e.pointerId;
      this.ultimoX = e.clientX;
      this.ultimoY = e.clientY;
      this.alActividad();
    });
    zona.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.punteroMirar) return;
      // Los eventos agrupados (getCoalescedEvents) dan el recorrido completo en pantallas de 120 Hz; el último basta
      // para la posición, que es lo que acumulo.
      this.deltaX += e.clientX - this.ultimoX;
      this.deltaY += e.clientY - this.ultimoY;
      this.ultimoX = e.clientX;
      this.ultimoY = e.clientY;
    });
    const terminar = (e: PointerEvent) => {
      if (e.pointerId === this.punteroMirar) this.punteroMirar = null;
    };
    zona.addEventListener('pointerup', terminar);
    zona.addEventListener('pointercancel', terminar);
  }

  /** Muestro u oculto todo el control táctil. */
  fijarVisible(visible: boolean): void {
    this.elemento.classList.toggle('tactil--visible', visible);
    if (!visible) this.soltarTodo();
  }

  /** El botón de interactuar solo aparece cuando hay algo con qué interactuar (tenue: algo que se puede, pero no se anuncia). */
  fijarInteraccionDisponible(disponible: boolean, texto: string, tenue = false): void {
    const boton = this.botones.get('interactuar');
    if (!boton) return;
    boton.classList.toggle('tactil__boton--oculto', !disponible);
    boton.classList.toggle('tactil__boton--tenue', disponible && tenue);
    boton.setAttribute('aria-label', texto || 'Interactuar');
  }

  /** Marco visualmente botones de estado (agachado, linterna encendida). */
  fijarEstadoBoton(accion: 'agacharse' | 'linterna', encendido: boolean): void {
    this.botones.get(accion)?.classList.toggle('tactil__boton--encendido', encendido);
  }

  soltarTodo(): void {
    this.mantenidos.clear();
    this.pulsados.clear();
    this.punteroMirar = null;
    this.deltaX = 0;
    this.deltaY = 0;
    this.soltarJoystick();
    for (const boton of this.botones.values()) boton.classList.remove('tactil__boton--activo');
  }

  /** ¿Corro? Hay que sostener el borde un instante; se deja apenas se afloja. */
  private revisarCorrer(magnitudBruta: number): boolean {
    const ahora = performance.now();
    if (this.corriendo) {
      if (magnitudBruta < UMBRAL_DEJAR_CORRER) {
        this.corriendo = false;
        this.desdeBorde = 0;
      }
    } else if (magnitudBruta >= UMBRAL_CORRER) {
      if (this.desdeBorde === 0) this.desdeBorde = ahora;
      if (ahora - this.desdeBorde >= TIEMPO_PARA_CORRER) this.corriendo = true;
    } else {
      this.desdeBorde = 0;
    }
    this.base.classList.toggle('tactil__joystick--correr', this.corriendo);
    return this.corriendo;
  }

  volcar(estado: EstadoEntrada, sensibilidad: number, invertirY: boolean): void {
    const movimiento = respuestaJoystick(this.valorX, this.valorY);
    estado.moverX += movimiento.x;
    estado.moverY += movimiento.y;
    estado.correr ||= this.punteroMover !== null && this.revisarCorrer(Math.hypot(this.valorX, this.valorY));
    estado.mirarX += this.deltaX * RADIANES_POR_PIXEL * sensibilidad;
    estado.mirarY += this.deltaY * RADIANES_POR_PIXEL * sensibilidad * (invertirY ? -1 : 1);
    this.deltaX = 0;
    this.deltaY = 0;

    estado.aguantar ||= this.mantenidos.has('aguantar');
    estado.escuchar ||= this.mantenidos.has('escuchar');
    estado.interactuar ||= this.pulsados.has('interactuar');
    estado.linterna ||= this.pulsados.has('linterna');
    estado.agacharse ||= this.pulsados.has('agacharse');
    estado.senuelo ||= this.pulsados.has('senuelo');
    estado.pausa ||= this.pulsados.has('pausa');
    this.pulsados.clear();
  }
}
