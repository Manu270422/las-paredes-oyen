// Aquí está mi motor de audio sobre la Web Audio API (nativa del navegador,
// sin librerías). Maneja: contexto, buses de mezcla, oyente 3D, reverberación
// por habitación, oclusión por muros y el modo "escuchar".
import type { Object3D } from 'three';
import { Vector3 } from 'three';
import { BibliotecaSonidos } from './BibliotecaSonidos';
import { FuenteSonido, type Trayecto } from './FuenteSonido';
import type { CaminoSonoro } from './Propagacion';
import { FUNDIDO_COMPUERTA, Salida } from './Salida';
import { VigiaAudio } from './VigiaAudio';
import { Reverberacion } from './Reverberacion';
import type { IdSonido, NombreBus, OpcionesSonido, Posicion3D } from './TiposAudio';
import type { TipoReverb } from '../mundo/datos/TiposMapa';
import { cerrarEtapa } from '../nucleo/EtapasCarga';
import type { AjustesJugador } from '../config/Ajustes';

/** Función que me dice cuántos obstáculos hay entre el oyente y un punto. */
export type ConsultaOclusion = (ax: number, az: number, bx: number, bz: number) => number;
export type ConsultaAislamiento = (ax: number, az: number, bx: number, bz: number) => boolean;

/** Por dónde me llega un sonido que tiene muros en medio (null: en línea recta). */
export type ConsultaCamino = (ax: number, az: number, bx: number, bz: number) => CaminoSonoro | null;

/** Quien quiere enterarse de cada sonido que suena en el mundo (la grabadora, al medir). */
export type ObservadorSonido = (id: IdSonido, opciones: OpcionesSonido) => void;

const BUSES: NombreBus[] = ['ambiente', 'efectos', 'entidad', 'voz', 'dialogo', 'interfaz'];

/** Cómo cambia cada bus al escuchar con atención. */
const MODO_ESCUCHA: Record<NombreBus, number> = { ambiente: 0.3, efectos: 1.15, entidad: 1.9, voz: 0.45, dialogo: 1, interfaz: 1 };

/** Cuando alguien habla, lo demás se aparta: el ambiente más, ella casi nada (sus pasos son información). */
const BAJO_LA_VOZ: Record<NombreBus, number> = { ambiente: 0.5, efectos: 0.65, entidad: 0.85, voz: 0.6, dialogo: 1, interfaz: 1 };
/** Cuántas fuentes sonando a la vez, como mucho. Más que eso es barro, y en un celular, cortes. */
const TOPE_FUENTES = 32;
/** Frecuencia del filtro de la cubierta: tapado y destapado (Hz). */
const CUBIERTO = 1100;
const DESCUBIERTO = 20_000;

/** El motor dueño de cada contexto (los diálogos solo reciben el contexto). */
const motores = new WeakMap<BaseAudioContext, MotorAudio>();
export const motorDe = (contexto: BaseAudioContext): MotorAudio | null => motores.get(contexto) ?? null;

export class MotorAudio {
  readonly contexto: AudioContext;
  readonly biblioteca = new BibliotecaSonidos();
  consultaOclusion: ConsultaOclusion | null = null;
  /** ¿Un cuarto acolchado separa al oyente de la fuente? (el nivel la pone; sin ella, nada aísla). */
  consultaAislamiento: ConsultaAislamiento | null = null;
  /** Por qué puerta o esquina entra lo que suena en otro cuarto (la pone la mezcla; sin ella, solo muros). */
  consultaCamino: ConsultaCamino | null = null;

  private readonly maestro: GainNode;
  readonly salida: Salida;
  private readonly buses = {} as Record<NombreBus, GainNode>;
  /** Lo que cada bus manda al eco: sigue su volumen (antes, con los efectos en 0 se seguía oyendo su eco). */
  private readonly ecos = {} as Record<NombreBus, GainNode>;
  private readonly volumenBus: Record<NombreBus, number> = { ambiente: 1, efectos: 1, entidad: 1, voz: 1, dialogo: 1, interfaz: 1 };
  private readonly reverb: Reverberacion;
  private readonly activas = new Set<FuenteSonido>();
  private readonly oyente = new Vector3();
  private readonly adelante = new Vector3();
  private readonly arriba = new Vector3();
  private escucha = 0;
  private silencioAmbiente = 1;
  /** Silencio que impone la criatura cuando acecha cerca. Va aparte para no pisar el de los eventos. */
  private silencioEntidad = 1;
  /** Dentro de un cuarto acolchado, el ambiente del edificio casi no llega (1 = normal). Va aparte de los otros dos. */
  private silencioAcolchado = 1;
  /** Algo me cubre (una tela): el filtro del ambiente y los efectos. Solo existe mientras hace falta. */
  private cubierta: BiquadFilterNode | null = null;
  private cubiertaEco: BiquadFilterNode | null = null;
  private cubierto = false;
  private quitarCubierta: number | null = null;
  /** ¿Alguien está hablando? */
  private hablan = false;
  private suspension: number | null = null;
  private temporizadorOclusion = 0;
  private readonly observadores = new Set<ObservadorSonido>();
  /** Se cortó todo (morir, cambiar de piso, cargar): quien tenga algo pendiente de sonar, que lo suelte. */
  alDetenerTodo: (() => void) | null = null;
  /** Si el dispositivo falla o el sistema me calla, vuelvo a este mismo contexto (M29). */
  private readonly vigia: VigiaAudio;
  /** El navegador puede exigir un gesto para sonar: mientras lo espero, escucho el siguiente. */
  private esperandoGesto = false;
  private readonly conGesto = (evento: Event): void => {
    if (evento.isTrusted && this.vigia.quiere) this.reanudar();
  };

  constructor(private hrtf: boolean) {
    const Contexto = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.contexto = new Contexto({ latencyHint: 'interactive' });

    motores.set(this.contexto, this);
    this.vigia = new VigiaAudio(this.contexto, () => this.reanudar());
    this.salida = new Salida(this.contexto);
    this.maestro = this.contexto.createGain();
    this.maestro.connect(this.salida.entrada);
    this.reverb = new Reverberacion(this.contexto, this.maestro);
    for (const nombre of BUSES) {
      const bus = this.contexto.createGain();
      bus.connect(this.maestro);
      this.buses[nombre] = bus;
      const eco = this.contexto.createGain();
      eco.connect(this.reverb.entrada);
      this.ecos[nombre] = eco;
    }
  }

  async generarSonidos(alProgreso: (p: number) => void): Promise<void> {
    await Promise.all([this.biblioteca.generar(this.contexto, alProgreso), this.reverb.preparar()]);
    cerrarEtapa('sonidos');
  }

  /** Solicito la reanudación. El navegador puede dejarla pendiente hasta recibir un gesto. */
  reanudar(): void {
    if (this.suspension !== null) {
      window.clearTimeout(this.suspension);
      this.suspension = null;
    }
    this.salida.abrir(true);
    this.vigia.querer(true);
    if (this.contexto.state === 'running' || this.contexto.state === 'closed') {
      this.esperarGesto(false);
      return;
    }
    this.esperarGesto(true);
    void this.contexto.resume().then(
      () => {
        this.esperarGesto(false);
        // Pedí volver y, antes de que contestara, llegó la pausa.
        if (!this.vigia.quiere && this.suspension === null) void this.contexto.suspend();
      },
      () => {
        if (this.contexto.state === 'closed') this.esperarGesto(false);
      },
    );
  }

  private esperarGesto(si: boolean): void {
    if (si === this.esperandoGesto) return;
    this.esperandoGesto = si;
    for (const evento of ['pointerup', 'keydown'] as const) {
      if (si) window.addEventListener(evento, this.conGesto, true);
      else window.removeEventListener(evento, this.conGesto, true);
    }
  }

  /** ¿El reloj del audio está detenido, o a punto? Lo que empezara ahora sonaría a destiempo. */
  get detenido(): boolean {
    return this.contexto.state !== 'running' || this.suspension !== null;
  }

  /** Callo todo con un fundido corto y detengo el reloj del audio (cortar la onda en seco chasquea). */
  suspender(): Promise<void> {
    this.vigia.querer(false);
    this.esperarGesto(false);
    if (this.contexto.state !== 'running' || this.suspension !== null) return Promise.resolve();
    this.salida.abrir(false);
    return new Promise((listo) => {
      this.suspension = window.setTimeout(() => {
        this.suspension = null;
        void this.contexto.suspend().then(listo, listo);
      }, FUNDIDO_COMPUERTA * 1000 + 15);
    });
  }

  fijarHRTF(activo: boolean): void {
    this.hrtf = activo;
  }

  aplicarVolumenes(ajustes: Readonly<AjustesJugador>): void {
    const t = this.contexto.currentTime;
    this.maestro.gain.setTargetAtTime(ajustes.volumenMaestro, t, 0.05);
    this.volumenBus.ambiente = ajustes.volumenAmbiente;
    this.volumenBus.efectos = ajustes.volumenEfectos;
    this.volumenBus.entidad = ajustes.volumenEfectos;
    this.volumenBus.voz = ajustes.volumenEfectos;
    this.volumenBus.interfaz = ajustes.volumenEfectos;
    this.volumenBus.dialogo = ajustes.volumenVoces;
    this.refrescarBuses(0.05);
  }

  private refrescarBuses(transicion: number): void {
    const t = this.contexto.currentTime;
    for (const nombre of BUSES) {
      const escucha = 1 + (MODO_ESCUCHA[nombre] - 1) * this.escucha;
      const silencio = nombre === 'ambiente' ? this.silencioAmbiente * this.silencioEntidad * this.silencioAcolchado : 1;
      const voz = this.hablan ? BAJO_LA_VOZ[nombre] : 1;
      const nivel = this.volumenBus[nombre] * escucha * silencio * voz;
      this.buses[nombre].gain.setTargetAtTime(nivel, t, transicion);
      this.ecos[nombre].gain.setTargetAtTime(nivel, t, transicion);
    }
  }

  /** ¿Alguien está hablando? Quien pueda esperar su turno, espera. */
  get hablando(): boolean {
    return this.hablan;
  }

  /** Alguien empieza (o termina) de hablar: lo demás se aparta y vuelve. */
  fijarHablando(si: boolean): void {
    if (si === this.hablan) return;
    this.hablan = si;
    this.refrescarBuses(si ? 0.12 : 0.5);
  }

  /** Una voz grabada (voz/VocesGrabadas.ts). Con posición sale de ahí; sin ella, de mis audífonos. */
  reproducirVoz(buffer: AudioBuffer, posicion: Posicion3D | null): FuenteSonido {
    return this.sonar(buffer, { bus: 'dialogo', posicion, variacion: 0, decorativo: true, reverb: posicion ? 0.35 : 0.04, distanciaReferencia: 1.6 });
  }

  /** Nodo de un bus (para el ambiente, que crea sus propios osciladores). */
  bus(nombre: NombreBus): GainNode {
    return this.buses[nombre];
  }

  reproducir(id: IdSonido, opciones: OpcionesSonido = {}): FuenteSonido | null {
    // Quien escucha el mundo (la grabadora) se entera siempre, suene o no por los parlantes.
    for (const observador of this.observadores) observador(id, opciones);
    if (this.contexto.state === 'closed') return null;
    // Con el contexto suspendido (sin gesto todavía, la app en segundo plano) el reloj del audio está detenido: un
    // sonido suelto pedido ahora sonaría al reanudar, junto con todos los demás y fuera de tiempo. Lo descarto.
    // Los bucles sí se crean: deben estar sonando cuando el audio vuelva.
    if (this.contexto.state !== 'running' && !opciones.bucle) return null;
    const buffer = this.biblioteca.obtener(id, opciones.decorativo);
    return buffer && this.sonar(buffer, opciones);
  }

  private sonar(buffer: AudioBuffer, opciones: OpcionesSonido): FuenteSonido {
    const destino = this.buses[opciones.bus ?? 'efectos'];
    // Ella siempre suena binaural (HRTF), también en gama baja: ubicarla de oído es la regla del juego. El resto
    // usa HRTF solo si el perfil lo permite (cuesta CPU en celulares modestos).
    const hrtf = this.hrtf || opciones.bus === 'entidad';
    const fuente = new FuenteSonido(this.contexto, buffer, destino, this.ecos[opciones.bus ?? 'efectos'], opciones, hrtf, this.trayectoDe);
    this.activas.add(fuente);
    if (this.activas.size > TOPE_FUENTES) this.hacerLugar(fuente);
    return fuente;
  }

  /** Segundos de audio que todavía no salen por el parlante (el búfer de salida del sistema). */
  get latenciaSalida(): number {
    return (this.contexto.outputLatency || 0) + (this.contexto.baseLatency || 0);
  }

  /** Me suscribo a cada sonido que se reproduzca. Devuelve la función para desuscribirme. */
  observar(observador: ObservadorSonido): () => void {
    this.observadores.add(observador);
    return () => this.observadores.delete(observador);
  }

  /** Demasiadas a la vez: se va la que menos se nota (primero lo decorativo). Los bucles y la recién llegada, no. */
  private hacerLugar(nueva: FuenteSonido): void {
    let sobra: FuenteSonido | null = null;
    let nota = Infinity;
    for (const f of this.activas) {
      if (f === nueva || f.bucle || f.terminada) continue;
      const n = f.presencia + (f.decorativo ? 0 : 1);
      if (n < nota) {
        nota = n;
        sobra = f;
      }
    }
    if (!sobra) return;
    sobra.detener(0.04);
    this.activas.delete(sobra);
  }

  /** Lo que hay entre una fuente y mis oídos: los muros en línea recta o, si se pierde menos, la puerta por donde entra. */
  readonly trayectoDe = (fuente: { readonly posicion: Posicion3D | null; readonly dentroPared: boolean }): Trayecto | null => {
    const p = fuente.posicion;
    if (!p || !this.consultaOclusion) return null;
    const { x, y, z } = this.oyente;
    const aislado = this.consultaAislamiento?.(x, z, p.x, p.z) ?? false;
    const recto = { obstaculos: this.consultaOclusion(x, z, p.x, p.z), reduccion: this.escucha * 0.5, aislado, distancia: Math.hypot(p.x - x, p.y - y, p.z - z) };
    // Lo que suena dentro de un muro no entra por la puerta; ni lo de otra planta.
    if (recto.obstaculos < 1 || aislado || fuente.dentroPared || Math.abs(p.y - y) > 2.4) return recto;
    const camino = this.consultaCamino?.(x, z, p.x, p.z);
    if (!camino || camino.perdida >= recto.obstaculos) return recto;
    return { ...recto, obstaculos: camino.perdida, distancia: Math.hypot(camino.x - x, camino.z - z), desde: camino };
  };

  private aplicarOclusion(fuente: FuenteSonido): void {
    const trayecto = this.trayectoDe(fuente);
    if (trayecto) fuente.aplicarTrayecto(trayecto);
  }

  /** Copio la posición y orientación de la cámara al oyente de Web Audio. */
  actualizarOyente(camara: Object3D): void {
    camara.getWorldPosition(this.oyente);
    camara.getWorldDirection(this.adelante);
    this.arriba.set(0, 1, 0).applyQuaternion(camara.quaternion);
    const l = this.contexto.listener;
    const t = this.contexto.currentTime;
    if (l.positionX) {
      l.positionX.setTargetAtTime(this.oyente.x, t, 0.01);
      l.positionY.setTargetAtTime(this.oyente.y, t, 0.01);
      l.positionZ.setTargetAtTime(this.oyente.z, t, 0.01);
      l.forwardX.setTargetAtTime(this.adelante.x, t, 0.01);
      l.forwardY.setTargetAtTime(this.adelante.y, t, 0.01);
      l.forwardZ.setTargetAtTime(this.adelante.z, t, 0.01);
      l.upX.setTargetAtTime(this.arriba.x, t, 0.01);
      l.upY.setTargetAtTime(this.arriba.y, t, 0.01);
      l.upZ.setTargetAtTime(this.arriba.z, t, 0.01);
    } else {
      // Firefox todavía usa la API antigua del oyente.
      const antigua = l as AudioListener & {
        setPosition(x: number, y: number, z: number): void;
        setOrientation(x: number, y: number, z: number, ux: number, uy: number, uz: number): void;
      };
      antigua.setPosition(this.oyente.x, this.oyente.y, this.oyente.z);
      antigua.setOrientation(this.adelante.x, this.adelante.y, this.adelante.z, this.arriba.x, this.arriba.y, this.arriba.z);
    }
  }

  /** Cada 0.1 s recalculo la oclusión de los sonidos 3D activos. */
  actualizar(dt: number): void {
    this.vigia.latir();
    this.temporizadorOclusion -= dt;
    const recalcular = this.temporizadorOclusion <= 0;
    if (recalcular) this.temporizadorOclusion = 0.1;
    for (const fuente of this.activas) {
      if (fuente.terminada) {
        this.activas.delete(fuente);
        continue;
      }
      if (recalcular) this.aplicarOclusion(fuente);
    }
  }

  fijarReverb(tipo: TipoReverb): void {
    this.reverb.fijar(tipo);
  }

  /** Modo escuchar: 0 = normal, 1 = concentrado. Acepto valores intermedios para transiciones suaves. */
  fijarEscucha(nivel: number): void {
    if (Math.abs(nivel - this.escucha) < 0.01) return;
    this.escucha = nivel;
    this.refrescarBuses(0.15);
  }

  /** Silencio dinámico: bajo el ambiente casi a cero. El silencio también asusta. */
  fijarSilencioAmbiente(factor: number): void {
    this.silencioAmbiente = factor;
    this.refrescarBuses(0.6);
  }

  /** El edificio contiene el aliento mientras ella acecha cerca (1 = normal). */
  fijarSilencioEntidad(factor: number): void {
    if (Math.abs(factor - this.silencioEntidad) < 0.02) return;
    this.silencioEntidad = factor;
    this.refrescarBuses(0.9);
  }

  /** Estoy en un cuarto acolchado (o salí): el ambiente del edificio se apaga o vuelve, despacio. */
  fijarAcolchado(adentro: boolean): void {
    const factor = adentro ? 0.12 : 1;
    if (factor === this.silencioAcolchado) return;
    this.silencioAcolchado = factor;
    this.refrescarBuses(0.8);
  }

  /**
   * Me cubre una tela: el ambiente y los efectos pierden el brillo. Ella no pasa por aquí: sus pasos se tienen
   * que reconocer. Al destaparme el filtro se abre despacio y después se quita: sin cubierta, la mezcla es la de siempre.
   */
  fijarCubierta(si: boolean): void {
    if (si === this.cubierto) return;
    this.cubierto = si;
    if (this.quitarCubierta !== null) {
      window.clearTimeout(this.quitarCubierta);
      this.quitarCubierta = null;
    }
    if (!this.cubierta) {
      this.cubierta = this.contexto.createBiquadFilter();
      this.cubierta.type = 'lowpass';
      this.cubierta.Q.value = 0.4;
      this.cubierta.frequency.value = DESCUBIERTO;
      this.cubierta.connect(this.maestro);
      // El eco del cuarto también está del otro lado de la tela (CX-24).
      this.cubiertaEco = this.contexto.createBiquadFilter();
      this.cubiertaEco.type = 'lowpass';
      this.cubiertaEco.Q.value = 0.4;
      this.cubiertaEco.frequency.value = DESCUBIERTO;
      this.cubiertaEco.connect(this.reverb.entrada);
      this.desviar(this.cubierta, this.cubiertaEco);
    }
    for (const f of [this.cubierta, this.cubiertaEco]) f?.frequency.setTargetAtTime(si ? CUBIERTO : DESCUBIERTO, this.contexto.currentTime, 0.12);
    if (si) return;
    this.quitarCubierta = window.setTimeout(() => {
      this.quitarCubierta = null;
      this.desviar(this.maestro, this.reverb.entrada);
      this.cubierta?.disconnect();
      this.cubiertaEco?.disconnect();
      this.cubierta = this.cubiertaEco = null;
    }, 900);
  }

  /** El ambiente y los efectos (y su eco), a otro nodo. */
  private desviar(destino: AudioNode, eco: AudioNode): void {
    for (const nombre of ['ambiente', 'efectos'] as const) {
      this.buses[nombre].disconnect();
      this.buses[nombre].connect(destino);
      this.ecos[nombre].disconnect();
      this.ecos[nombre].connect(eco);
    }
  }

  detenerTodo(): void {
    for (const fuente of this.activas) fuente.detener(0.05);
    this.activas.clear();
    this.alDetenerTodo?.();
  }
}