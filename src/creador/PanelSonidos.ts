// Aquí está la vista «Voces y efectos» del modo creador: oír cada línea y cada efecto como sonarán en el juego, y
// compararlos con los del banco original (A = el banco, B = lo que trae el juego), al mismo volumen. Lo que se elija en
// «En la partida» se usa de verdad al jugar en este computador, hasta que se cambie: así se comparan dentro del juego.
// Los originales viven en recursos-originales/ (fuera del repositorio y de la versión publicada): si no están, solo hay B.
import type { MotorAudio } from '../audio/MotorAudio';
import type { IdSonido } from '../audio/TiposAudio';
import type { FuenteSonido } from '../audio/FuenteSonido';
import { borrar, escribirJSON, leerJSON } from '../utilidades/Almacenamiento';
import type { SistemaDialogo } from '../voz/SistemaDialogo';
import { claveDeFicha, type FichaVoz } from '../voz/VocesGrabadas';
import { BANCO_EFECTOS, SIN_USAR } from './Bancos';

interface LineaGuion {
  id: string;
  voz: string;
  donde: string;
  es: string;
  /** Su archivo en el banco original, si lo tiene. */
  banco?: string;
}

/** Las partes privadas que cambio al elegir (existen en ejecución; esto nunca sale de desarrollo). */
interface VocesPorDentro {
  fichas: Map<string, FichaVoz>;
}
interface SonidosPorDentro {
  buffers: Map<IdSonido, AudioBuffer[]>;
}

const CLAVE = 'creador:bancos';
const RAIZ = '/recursos-originales/m23/bancos/';
/** El banco viene a −20 LUFS y lo del juego a −18: los emparejo, o ganaría siempre el más fuerte. */
const GANANCIA_BANCO = 1.26;

type Elegidos = Record<string, true>;
const elegidos = (): Elegidos => leerJSON<Elegidos>(CLAVE) ?? {};

export class PanelSonidos {
  private readonly fichasB = new Map<string, FichaVoz>();
  private readonly efectosB = new Map<string, AudioBuffer[]>();
  private sonando: FuenteSonido | null = null;
  private guion: Promise<LineaGuion[]> | null = null;

  constructor(
    private readonly audio: () => MotorAudio,
    private readonly dialogo: SistemaDialogo,
    private readonly enPausa: () => boolean,
  ) {
    void this.aplicarElegidos();
  }

  private lineas(): Promise<LineaGuion[]> {
    this.guion ??= fetch('/docs/voces/guion.json').then(async (r) => ((await r.json()) as { lineas: LineaGuion[] }).lineas);
    return this.guion;
  }

  vista(): HTMLElement {
    const caja = document.createElement('div');
    caja.dataset.creador = 'sonidos';
    void this.llenar(caja);
    return caja;
  }

  /** Lo que se eligió otro día sigue puesto (cuando el juego ya cargó sus voces y sonidos). */
  private async aplicarElegidos(): Promise<void> {
    const lista = Object.keys(elegidos());
    if (lista.length === 0) return;
    while (!this.dialogo.grabadas) await new Promise((r) => setTimeout(r, 500));
    await this.dialogo.grabadas.lista;
    for (const id of lista) await this.poner(id, true);
  }

  private async llenar(caja: HTMLElement): Promise<void> {
    const lineas = await this.lineas();
    await this.dialogo.grabadas?.lista;
    const hayBanco = (await fetch(`${RAIZ}sfx/LEEME.txt`)).headers.get('content-type')?.startsWith('text/plain') ?? false;
    caja.append(this.nota('A = tu banco original · B = lo que trae el juego. Las dos a igual volumen; las voces ya pasadas por su cinta, teléfono o pared. «En la partida» cambia lo que suena al jugar, solo en este computador.'));
    if (!hayBanco) caja.append(this.nota('No encuentro recursos-originales/m23/bancos: solo se puede oír lo del juego.'));
    caja.append(this.boton('Todo como viene en el juego (B)', () => void this.volverTodo(caja)));

    caja.append(this.titulo(`Voces (${lineas.length})`));
    for (const l of lineas) {
      const banco = hayBanco ? l.banco : undefined;
      caja.append(this.fila(l.id, `${l.id} · ${l.voz}`, l.es, l.donde, banco ? () => this.oirVozBanco(banco) : null, () => this.oirVoz(l)));
    }
    caja.append(this.titulo('Efectos'));
    for (const [id, e] of Object.entries(BANCO_EFECTOS)) {
      caja.append(this.fila(`sfx:${id}`, e.nombre, e.nota, id, hayBanco ? () => void this.oirEfecto(`${RAIZ}sfx/${e.archivo}`) : null, () => this.oirDelJuego(id as IdSonido)));
    }
    if (!hayBanco) return;
    caja.append(this.titulo('Del banco, sin usar'));
    for (const s of SIN_USAR) caja.append(this.fila(null, s.nombre, s.razon, '', () => void this.oirEfecto(RAIZ + s.archivo), null));
  }

  private fila(id: string | null, nombre: string, texto: string, donde: string, a: (() => void) | null, b: (() => void) | null): HTMLElement {
    const f = document.createElement('div');
    f.className = 'creador__ab';
    if (id) f.dataset.sonido = id;
    const rotulo = document.createElement('div');
    const fuerte = document.createElement('strong');
    fuerte.textContent = nombre;
    const detalle = document.createElement('div');
    detalle.className = 'creador__vivas';
    detalle.textContent = donde ? `${texto} — ${donde}` : texto;
    rotulo.append(fuerte, detalle);
    f.append(rotulo);
    for (const [letra, oir] of [['A ▶', a], ['B ▶', b]] as const) {
      const boton = this.boton(letra, oir ?? (() => undefined));
      boton.disabled = !oir;
      f.append(boton);
    }
    if (id && a) {
      const cual = document.createElement('select');
      cual.title = 'Cuál suena en la partida';
      cual.append(new Option('En la partida: B', 'b'), new Option('En la partida: A', 'a'));
      cual.value = elegidos()[id] ? 'a' : 'b';
      cual.addEventListener('change', () => void this.poner(id, cual.value === 'a'));
      f.append(cual);
    }
    return f;
  }

  private async volverTodo(caja: HTMLElement): Promise<void> {
    for (const id of Object.keys(elegidos())) await this.poner(id, false);
    borrar(CLAVE);
    caja.replaceChildren();
    await this.llenar(caja);
  }

  /** Cambio lo que usa el juego: la voz o el efecto del banco, o vuelvo a lo de siempre. */
  private async poner(id: string, delBanco: boolean): Promise<void> {
    const guardados = elegidos();
    if (delBanco) guardados[id] = true;
    else delete guardados[id];
    escribirJSON(CLAVE, guardados);
    if (id.startsWith('sfx:')) return this.ponerEfecto(id.slice(4), delBanco);
    const fichas = (this.dialogo.grabadas as unknown as VocesPorDentro | null)?.fichas;
    const banco = (await this.lineas()).find((l) => l.id === id)?.banco;
    if (!fichas || !banco) return;
    const actual = this.fichasB.get(id) ?? [...fichas.values()].find((f) => f.id === id);
    if (!actual) return;
    this.fichasB.set(id, actual);
    fichas.set(claveDeFicha(actual), delBanco ? this.fichaBanco(actual, banco) : actual);
  }

  /** Las del banco ya traen su cinta, su teléfono o su radio grabados encima: van «naturales». */
  private fichaBanco(de: FichaVoz, archivo: string): FichaVoz {
    return { ...de, trato: 'natural', ganancia: GANANCIA_BANCO, archivos: { es: `..${RAIZ}${archivo}` } };
  }

  private async ponerEfecto(id: string, delBanco: boolean): Promise<void> {
    const buffers = (this.audio() as unknown as { biblioteca: SonidosPorDentro }).biblioteca.buffers;
    const actual = this.efectosB.get(id) ?? buffers.get(id as IdSonido);
    const banco = BANCO_EFECTOS[id];
    if (!actual || !banco) return;
    this.efectosB.set(id, actual);
    buffers.set(id as IdSonido, delBanco ? [await this.traer(`${RAIZ}sfx/${banco.archivo}`)] : actual);
  }

  // --- Oír ---
  private oirVoz(l: LineaGuion): void {
    // Por su nombre: dos personas pueden decir lo mismo.
    const fichas = (this.dialogo.grabadas as unknown as VocesPorDentro | null)?.fichas;
    const ficha = this.fichasB.get(l.id) ?? [...(fichas?.values() ?? [])].find((f) => f.id === l.id);
    if (ficha) this.hablar(ficha);
  }

  private oirVozBanco(archivo: string): void {
    this.hablar(this.fichaBanco({ id: archivo, es: '', trato: 'natural', prioridad: 2, ganancia: 1, archivos: {} }, archivo));
  }

  private hablar(ficha: FichaVoz): void {
    this.parar();
    this.dialogo.grabadas?.hablar(ficha, { idioma: 'es', alTerminar: () => this.dormir(), alFallar: () => this.dormir() });
  }

  private async oirEfecto(ruta: string): Promise<void> {
    this.parar();
    this.sonar(await this.traer(ruta));
  }

  private oirDelJuego(id: IdSonido): void {
    this.parar();
    const lista = this.efectosB.get(id) ?? (this.audio() as unknown as { biblioteca: SonidosPorDentro }).biblioteca.buffers.get(id) ?? [];
    if (lista.length > 0) this.sonar(lista[Math.floor(performance.now()) % lista.length]);
  }

  private sonar(buffer: AudioBuffer): void {
    this.sonando = this.audio().reproducirVoz(buffer, null);
    this.sonando.alTerminar = () => this.dormir();
  }

  private parar(): void {
    this.dialogo.callar();
    if (this.sonando) {
      this.sonando.alTerminar = null;
      this.sonando.detener(0.03);
      this.sonando = null;
    }
    // En pausa el audio está detenido: lo despierto para oír y al terminar lo vuelvo a dormir.
    this.audio().reanudar();
  }

  private dormir(): void {
    if (this.enPausa() && !this.dialogo.grabadas?.hablando) void this.audio().suspender();
  }

  private async traer(ruta: string): Promise<AudioBuffer> {
    return this.audio().contexto.decodeAudioData(await (await fetch(ruta)).arrayBuffer());
  }

  private titulo(texto: string): HTMLElement {
    const h = document.createElement('h3');
    h.textContent = texto;
    return h;
  }

  private nota(texto: string): HTMLElement {
    const p = document.createElement('p');
    p.className = 'creador__vivas';
    p.textContent = texto;
    return p;
  }

  private boton(texto: string, alPulsar: () => void): HTMLButtonElement {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = texto;
    b.addEventListener('click', alPulsar);
    return b;
  }
}
