// Aquí está el televisor del 401: un aparato viejo de tubo, encendido en un edificio sin luz (como la lámpara de la
// sala). Muestra nieve, zumba, y su luz azulada respira despacio sobre el sofá. Se puede apagar. Tarde o temprano,
// cuando no lo estoy mirando, vuelve a estar encendido.
// Cuando ella anda cerca (en el pasillo o dentro de las paredes), la nieve se ordena: una franja oscura que baja, la
// imagen que se rasga, y en medio de la estática, apenas, una silueta de cabeza y hombros. No la anuncia con texto:
// el jugador aprende a leerlo, como el parpadeo de las lámparas.
// Pero no es un detector (decisión del creador, M16): la señal es ambigua e irregular. La recepción va y viene (a veces
// se cae del todo unos segundos aunque ella esté al lado), la reacción es mayor cuando ella se mueve que cuando espera
// quieta, algunos ruidos dentro de los muros la alteran y otros no (también los del edificio, que no son ella), y muy de
// vez en cuando la imagen se perturba sin que haya nada cerca. La silueta sale siempre en el centro: nunca dice dónde.
// Lo que NO hace: no emite ruido para la criatura (no cambia cómo caza) y no se guarda en la partida (al cargar, vuelve
// a estar encendido). Sin destellos: el brillo cambia despacio (nunca más de unas pocas veces por segundo), y con
// "Reducir destellos" casi no cambia.
import {
  Color,
  DataTexture,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  RGBAFormat,
  SRGBColorSpace,
  Vector3,
  type Object3D,
} from 'three';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { FuenteSonido } from '../audio/FuenteSonido';
import type { OpcionesSonido } from '../audio/TiposAudio';
import { crearZonaToque, vincular, type Interactuable } from '../interaccion/Interactuable';
import { puntoEnVista } from '../director/Visibilidad';
import { aleatorioDecorado, azarDecorado } from '../utilidades/Aleatorio';
import { amortiguar } from '../utilidades/Matematicas';
import type { FuenteLuz } from './PoolLuces';
import { puntoEncajado, type PantallaModelo } from './modelos/CatalogoModelos';

/** Resolución de la imagen de la pantalla (nieve de tubo: no necesita más). */
const ANCHO_IMAGEN = 96;
const ALTO_IMAGEN = 72;
/**
 * A cuántos metros de ella empieza a notarse en la pantalla. Su guarida del Piso 4 ("el hueco") queda a 5.4 m: con
 * más alcance, la pantalla la sentiría siempre y la señal dejaría de decir algo.
 */
const ALCANCE_PRESENCIA = 5;
/** Segundos apagado, como mínimo, antes de que pueda volver a encenderse solo. */
const ESPERA_MINIMA = 45;
const ESPERA_MAXIMA = 110;
/** La recepción: cada cuánto cambia (s), entre qué valores, y la probabilidad y el largo máximo de un corte. */
const CAMBIO_RECEPCION: [number, number] = [2, 6];
const RECEPCION: [number, number] = [0.55, 1];
const PROBABILIDAD_CORTE = 0.18;
const CORTE_MAXIMO = 4;
/** Un ruido dentro de los muros a menos de esto (m) puede alterar la imagen (no siempre). */
const ALCANCE_RUIDO_MURO = 8;
const PROBABILIDAD_RUIDO_MURO = 0.55;
/** Cada cuánto, como mucho, la imagen se perturba sin que ella esté cerca (s). */
const FANTASMA: [number, number] = [70, 180];
/** La pantalla del aparato provisional (la caja de plástico sobre el mueble), si el modelo no carga. */
const PANTALLA_PROVISIONAL: PantallaModelo = { x: 0, y: 0.72, z: 0.2415, ancho: 0.46, alto: 0.34, curvaX: 0, curvaY: 0 };

/** La estática: como siempre, y a todo volumen (M26). */
const VOLUMEN = 0.2;
const VOLUMEN_GRITO = 0.95;

type Estado = 'encendido' | 'apagandose' | 'apagado';

/** El vidrio de la pantalla: un plano que se curva hacia atrás como el del tubo. */
function geometriaPantalla(p: PantallaModelo): PlaneGeometry {
  const geometria = new PlaneGeometry(p.ancho, p.alto, 12, 9);
  const pos = geometria.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, -(p.curvaX * x * x + p.curvaY * y * y));
  }
  geometria.computeVertexNormals();
  return geometria;
}

export class Televisor implements Interactuable {
  readonly id: string;
  readonly objeto = new Group();
  /** La luz que echa la pantalla (la reparte el PoolLuces; en calidad Baja no tiene luz real, solo brilla el vidrio). */
  readonly luz: FuenteLuz;
  /** La misma luz, con el brillo que le voy poniendo. */
  private readonly fuente = { posicion: new Vector3(), color: new Color(0x9fb4d8), intensidad: 0.55, tipo: 'pantalla' as const, brillo: 0 };

  private readonly pantalla: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private readonly textura: DataTexture;
  private readonly pixeles = new Uint8Array(ANCHO_IMAGEN * ALTO_IMAGEN * 4);
  private readonly zona: Mesh;
  private readonly conLuz: boolean;
  private estado: Estado = 'encendido';
  /** Brillo de la pantalla entre 0 y 1 (lo que se ve y lo que alumbra). */
  private brillo = 0;
  private objetivoBrillo = 0.62;
  private temporizadorBrillo = 0;
  private temporizadorImagen = 0;
  private temporizadorChasquido = 0;
  /** Segundos que lleva apagado (para volver a encenderse) y los que debe esperar esta vez. */
  private apagadoHace = 0;
  private espera = ESPERA_MINIMA;
  /** 0 a 1: lo cerca que está ella. Sube rápido y baja despacio (la pantalla "se acuerda"). */
  private presencia = 0;
  /** Lo que llega a la pantalla, de 0 a 1 (la presencia la multiplica): va y viene, y a veces se corta. */
  private recepcion = 0.8;
  private objetivoRecepcion = 0.8;
  private temporizadorRecepcion = 0;
  /** Cuánto se mueve ella (0 a 1): quieta, la pantalla la siente menos. */
  private actividad = 0;
  private readonly ultimaPosicion = new Vector3(Number.NaN, 0, 0);
  /** Una alteración suelta (un ruido en el muro, o nada) que se va apagando. */
  private sobresalto = 0;
  /** false: sin cortes de recepción, sin alteraciones sueltas y sin volver a encenderse solo (para las pruebas; CX-14). */
  eventosSueltos = true;
  private temporizadorFantasma = aleatorioDecorado(FANTASMA[0], FANTASMA[1]);
  private dejarDeOir: (() => void) | null = null;
  /** Dónde baja la franja oscura (0 a 1, de arriba abajo). */
  private franja = azarDecorado();
  private colapso = 1;
  private suave = false;
  private estatica: FuenteSonido | null = null;
  private zumbido: FuenteSonido | null = null;
  private readonly puntoSonido = new Vector3();
  private volumen = VOLUMEN;
  /** Segundos que le quedan encendido, si solo se asomó. */
  private asomado = 0;

  /**
   * @param base el grupo del mueble: copio su posición y su giro (el televisor no se mueve).
   * @param conLuz si el perfil gráfico tiene luces de sobra para darle una real.
   * @param dormido empieza apagado y no vuelve solo: lo prende un acontecimiento (`asomar`, `gritar`).
   */
  constructor(
    id: string,
    base: Object3D,
    conLuz: boolean,
    private readonly dormido = false,
  ) {
    this.id = id;
    this.conLuz = conLuz;
    this.objeto.position.copy(base.position);
    this.objeto.rotation.copy(base.rotation);
    this.textura = new DataTexture(this.pixeles, ANCHO_IMAGEN, ALTO_IMAGEN, RGBAFormat);
    this.textura.colorSpace = SRGBColorSpace;
    this.textura.magFilter = LinearFilter;
    this.textura.minFilter = LinearFilter;
    this.textura.needsUpdate = true;
    const material = new MeshBasicMaterial({ map: this.textura, color: 0x000000 });
    this.pantalla = new Mesh(geometriaPantalla(PANTALLA_PROVISIONAL), material);
    this.pantalla.name = 'pantalla-televisor';
    this.zona = crearZonaToque(0.3);
    this.objeto.add(this.pantalla, this.zona);
    this.luz = this.fuente;
    this.colocarPantalla(PANTALLA_PROVISIONAL, null);
    vincular(this.objeto, this);
    if (dormido) this.quedarApagado();
  }

  /** El modelo realista cargó (o se quitó): la pantalla va sobre su vidrio, con su curva. */
  ajustarAlModelo(modelo: Object3D | null, pantalla: PantallaModelo | undefined): void {
    if (modelo && pantalla) this.colocarPantalla(pantalla, modelo);
    else this.colocarPantalla(PANTALLA_PROVISIONAL, null);
  }

  private colocarPantalla(p: PantallaModelo, modelo: Object3D | null): void {
    this.pantalla.geometry.dispose();
    this.pantalla.geometry = geometriaPantalla(p);
    const centro = modelo ? puntoEncajado(modelo, p.x, p.y, p.z) : new Vector3(p.x, p.y, p.z);
    this.pantalla.position.copy(centro);
    this.pantalla.scale.setScalar(modelo ? modelo.scale.x : 1);
    this.zona.position.copy(centro);
    // La luz sale un poco por delante del vidrio (el PoolLuces la baja 10 cm): así alumbra el cuarto y no el aparato.
    this.objeto.updateMatrixWorld(true);
    this.luz.posicion.set(centro.x, centro.y + 0.1, centro.z + 0.35);
    this.objeto.localToWorld(this.luz.posicion);
    this.puntoSonido.copy(centro);
    this.objeto.localToWorld(this.puntoSonido);
  }

  get activo(): boolean {
    return this.estado === 'encendido';
  }

  get encendido(): boolean {
    return this.estado !== 'apagado';
  }

  /** Brillo de la pantalla ahora (0 a 1): lo leen las pruebas y el modo creador. */
  get brilloActual(): number {
    return this.brillo;
  }

  /** Cuánto la siente ahora (0 a 1). */
  get presenciaActual(): number {
    return this.presencia;
  }

  texto(): string {
    return 'Apagar el televisor';
  }

  interactuar(ctx: ContextoJuego): void {
    if (this.estado !== 'encendido') return;
    this.estado = 'apagandose';
    this.colapso = 1;
    this.detenerSonidos(0.25);
    const p = this.puntoSonido;
    ctx.audio.reproducir('clic', { posicion: { x: p.x, y: p.y, z: p.z }, volumen: 0.7, tono: 0.8, decorativo: true });
    ctx.bus.emit('subtitulo', { texto: 'Se apaga. El vidrio sigue tibio.', duracion: 2.8 });
  }

  /** Lo vuelvo a encender (solo, o al restablecer). */
  encender(ctx: ContextoJuego | null): void {
    this.estado = 'encendido';
    this.colapso = 1;
    this.brillo = 0;
    this.temporizadorBrillo = 0;
    if (ctx) this.iniciarSonidos(ctx);
  }

  /** Se prende un momento, él solo, y se vuelve a apagar (s). */
  asomar(segundos: number): void {
    if (this.estado === 'encendido') return;
    this.encender(null);
    this.volumen = VOLUMEN;
    this.asomado = segundos;
  }

  /** Se prende a todo volumen. El ruido para ella lo hace quien lo prendió (recuerdos/HoraPendiente.ts), no el aparato. */
  gritar(ctx: ContextoJuego): void {
    this.detenerSonidos(0.05);
    this.asomado = 0;
    this.volumen = VOLUMEN_GRITO;
    this.encender(ctx);
  }

  /** Vuelve al volumen de siempre. */
  bajar(): void {
    this.volumen = VOLUMEN;
    this.estatica?.fijarVolumen(VOLUMEN, 1.2);
  }

  private quedarApagado(): void {
    this.estado = 'apagado';
    this.colapso = 0;
    this.brillo = 0;
    this.aplicarBrillo(0);
  }

  private iniciarSonidos(ctx: ContextoJuego): void {
    const p = this.puntoSonido;
    const posicion = { x: p.x, y: p.y, z: p.z };
    if (!this.estatica || this.estatica.terminada) this.estatica = ctx.audio.reproducir('estatica_tv', { posicion, bucle: true, volumen: this.volumen, reverb: 0.45, decorativo: true });
    if (!this.zumbido || this.zumbido.terminada) this.zumbido = ctx.audio.reproducir('zumbido', { posicion, bucle: true, volumen: 0.07, tono: 1, reverb: 0.3, decorativo: true });
  }

  private detenerSonidos(fundido = 0.08): void {
    this.estatica?.detener(fundido);
    this.zumbido?.detener(fundido);
    this.estatica = null;
    this.zumbido = null;
  }

  /** Cada fotograma. Sin contexto (el menú, la introducción) se ve igual pero no suena. */
  actualizar(dt: number, ctx: ContextoJuego | null): void {
    if (ctx) this.suave = ctx.ajustes.valores.reducirDestellos;
    if (this.estado === 'apagado') {
      this.fuente.brillo = 0;
      if (ctx) this.quizasVolver(dt, ctx);
      return;
    }
    if (this.estado === 'apagandose') {
      this.apagarse(dt);
      return;
    }
    if (ctx) {
      // Si un "detener todo" (cargar, cambiar de piso) cortó sus bucles, vuelven.
      if (!this.estatica || this.estatica.terminada || !this.zumbido || this.zumbido.terminada) this.iniciarSonidos(ctx);
      this.sentirla(dt, ctx);
    }
    if (this.asomado > 0) {
      this.asomado -= dt;
      if (this.asomado <= 0) {
        this.estado = 'apagandose';
        this.detenerSonidos(0.25);
        return;
      }
    }
    this.respirar(dt);
    this.temporizadorImagen -= dt;
    if (this.temporizadorImagen <= 0) {
      // La nieve cambia a 12 cuadros por segundo; con "Reducir destellos", a 4 y con menos contraste.
      this.temporizadorImagen = this.suave ? 0.25 : 1 / 12;
      this.dibujar();
    }
    this.franja = (this.franja + dt * (0.05 + this.presencia * 0.22)) % 1;
    this.aplicarBrillo(this.brillo);
  }

  /**
   * ¿Está cerca ella? Con cuerpo o dentro de las paredes el aparato la siente igual, pero mal: la señal es la cercanía
   * por lo que ella se mueve, por la recepción del momento, más las alteraciones sueltas. Nunca dice dónde.
   */
  private sentirla(dt: number, ctx: ContextoJuego): void {
    if (!this.dejarDeOir) this.dejarDeOir = ctx.audio.observar((_id, opciones) => this.oirMuro(opciones));
    const e = ctx.entidad.posicion;
    const d = Math.hypot(e.x - this.puntoSonido.x, e.z - this.puntoSonido.z);
    const cerca = Math.max(0, 1 - d / ALCANCE_PRESENCIA);
    // Cuánto se mueve (con un tope: si ella aparece en otro lado de golpe, no cuenta como "mucho movimiento").
    const ultima = this.ultimaPosicion;
    const paso = Number.isNaN(ultima.x) || dt <= 0 ? 0 : Math.hypot(e.x - ultima.x, e.z - ultima.z) / dt;
    ultima.set(e.x, 0, e.z);
    this.actividad = amortiguar(this.actividad, Math.min(1, paso / 1.5), 1.5, dt);
    if (this.eventosSueltos) {
      this.cambiarRecepcion(dt);
      this.quizasFantasma(dt, cerca);
    }
    this.sobresalto = amortiguar(this.sobresalto, 0, 0.6, dt);
    const senal = Math.min(1, cerca * (0.6 + 0.4 * this.actividad) * this.recepcion + this.sobresalto);
    this.presencia = senal > this.presencia ? amortiguar(this.presencia, senal, 2.5, dt) : amortiguar(this.presencia, senal, 0.35, dt);
    if (this.presencia < 0.15) return;
    // Chasquidos en la estática, más seguidos cuanto más cerca.
    this.temporizadorChasquido -= dt;
    if (this.temporizadorChasquido <= 0) {
      this.temporizadorChasquido = aleatorioDecorado(1.2, 3.5) / (0.5 + this.presencia);
      const p = this.puntoSonido;
      ctx.audio.reproducir('siseo_cinta', { posicion: { x: p.x, y: p.y, z: p.z }, volumen: 0.12 + this.presencia * 0.25, tono: aleatorioDecorado(0.6, 0.8), reverb: 0.4, decorativo: true });
    }
  }

  /** La recepción cambia cada pocos segundos; a veces se corta (nunca dos cortes seguidos). */
  private cambiarRecepcion(dt: number): void {
    this.temporizadorRecepcion -= dt;
    if (this.temporizadorRecepcion <= 0) {
      const venimosDeUnCorte = this.objetivoRecepcion < RECEPCION[0];
      if (!venimosDeUnCorte && azarDecorado() < PROBABILIDAD_CORTE) {
        this.objetivoRecepcion = aleatorioDecorado(0, 0.08);
        this.temporizadorRecepcion = aleatorioDecorado(1.5, CORTE_MAXIMO);
      } else {
        this.objetivoRecepcion = aleatorioDecorado(RECEPCION[0], RECEPCION[1]);
        this.temporizadorRecepcion = aleatorioDecorado(CAMBIO_RECEPCION[0], CAMBIO_RECEPCION[1]);
      }
    }
    this.recepcion = amortiguar(this.recepcion, this.objetivoRecepcion, 0.8, dt);
  }

  /** Muy de vez en cuando, la imagen se altera sin que ella esté cerca (si está cerca, el reloj vuelve a empezar). */
  private quizasFantasma(dt: number, cerca: number): void {
    this.temporizadorFantasma -= dt;
    if (this.temporizadorFantasma > 0) return;
    this.temporizadorFantasma = aleatorioDecorado(FANTASMA[0], FANTASMA[1]);
    if (cerca < 0.1) this.sobresalto = Math.max(this.sobresalto, aleatorioDecorado(0.25, 0.45));
  }

  /** Un ruido dentro de los muros, cerca (de ella o del edificio, el aparato no distingue): a veces lo altera. */
  private oirMuro(opciones: OpcionesSonido): void {
    const p = opciones.posicion;
    if (!this.eventosSueltos || !opciones.dentroPared || !p || this.estado !== 'encendido') return;
    if (Math.hypot(p.x - this.puntoSonido.x, p.z - this.puntoSonido.z) > ALCANCE_RUIDO_MURO) return;
    if (azarDecorado() < PROBABILIDAD_RUIDO_MURO) this.sobresalto = Math.max(this.sobresalto, aleatorioDecorado(0.3, 0.6));
  }

  /** La luz de un televisor: cambia de escena cada tanto, sin saltos (se acerca a cada brillo nuevo en fracciones de segundo). */
  private respirar(dt: number): void {
    this.temporizadorBrillo -= dt;
    if (this.temporizadorBrillo <= 0) {
      if (this.suave) {
        this.temporizadorBrillo = aleatorioDecorado(1.5, 3);
        this.objetivoBrillo = aleatorioDecorado(0.58, 0.64);
      } else {
        // Con ella cerca, los cambios son más hondos, pero nunca más de unos 3 por segundo.
        const hondo = this.presencia;
        this.temporizadorBrillo = aleatorioDecorado(0.35 + 0.5 * (1 - hondo), 1.4);
        this.objetivoBrillo = aleatorioDecorado(0.48 - hondo * 0.22, 0.72);
      }
    }
    // Al encender, el tubo tarda en calentarse (sube despacio desde negro).
    const rapidez = this.suave ? 1.2 : 4.5;
    this.brillo = amortiguar(this.brillo, this.objetivoBrillo, this.brillo < 0.3 ? 1.5 : rapidez, dt);
  }

  /** El tubo se apaga: la imagen se aplasta en una raya y la raya se apaga (con "Reducir destellos", solo se funde). */
  private apagarse(dt: number): void {
    this.colapso = Math.max(0, this.colapso - dt / (this.suave ? 0.9 : 0.4));
    if (!this.suave) this.pantalla.scale.y = this.pantalla.scale.x * Math.max(0.02, this.colapso);
    this.brillo = amortiguar(this.brillo, 0, this.suave ? 3 : 6, dt);
    this.aplicarBrillo(this.brillo * (this.suave ? 1 : 0.6 + 0.4 * this.colapso));
    if (this.colapso <= 0 && this.brillo < 0.02) {
      this.estado = 'apagado';
      this.apagadoHace = 0;
      this.espera = aleatorioDecorado(ESPERA_MINIMA, ESPERA_MAXIMA);
      this.pantalla.scale.y = this.pantalla.scale.x;
      this.aplicarBrillo(0);
    }
  }

  /** Apagado, cuento. Pasado el rato, si no lo estoy mirando, vuelve a estar encendido. */
  private quizasVolver(dt: number, ctx: ContextoJuego): void {
    this.apagadoHace += dt;
    if (this.dormido || this.apagadoHace < this.espera || !this.eventosSueltos) return;
    const p = this.puntoSonido;
    if (puntoEnVista(ctx, p.x, p.y, p.z)) return;
    // Se calienta despacio, como al principio: su luz entra al cuarto de a poco (nunca de golpe, aunque no lo mire).
    this.encender(ctx);
  }

  private aplicarBrillo(brillo: number): void {
    this.pantalla.visible = brillo > 0.005;
    this.pantalla.material.color.setScalar(brillo);
    this.fuente.brillo = this.conLuz ? brillo : 0;
  }

  /** La imagen: nieve, una franja oscura que baja, y con ella cerca, la imagen rasgada y una silueta. */
  private dibujar(): void {
    const px = this.pixeles;
    const contraste = this.suave ? 0.45 : 1;
    const presencia = this.presencia;
    const silueta = presencia * (this.suave ? 0.5 : 0.65);
    for (let y = 0; y < ALTO_IMAGEN; y++) {
      // v va de arriba (0) abajo (1). La fila 0 de la textura es la de ABAJO de la pantalla (una DataTexture no se
      // voltea y el plano tiene v = 0 abajo): sin invertirla, la silueta salía de cabeza y la franja subía.
      const v = 1 - (y + 0.5) / ALTO_IMAGEN;
      // La franja: una banda más oscura que baja (el "rolling" de un canal mal sintonizado).
      const dist = Math.abs(v - this.franja);
      const banda = 1 - 0.35 * Math.max(0, 1 - Math.min(dist, 1 - dist) * 7);
      // Con ella cerca, algunas líneas se corren a un lado.
      const corrimiento = presencia > 0.3 && azarDecorado() < presencia * 0.12 ? Math.floor(aleatorioDecorado(-10, 10) * presencia) : 0;
      for (let x = 0; x < ANCHO_IMAGEN; x++) {
        const u = (x + corrimiento) / ANCHO_IMAGEN;
        let valor = 0.5 + (azarDecorado() - 0.5) * contraste;
        // La silueta: cabeza y hombros, un poco más oscura y con menos nieve. Casi no se ve. Casi.
        if (silueta > 0) {
          const dx = (u - 0.5) / 0.11;
          const dy = (v - 0.4) / 0.15;
          const cabeza = dx * dx + dy * dy < 1;
          const hombros = v > 0.55 && Math.abs(u - 0.5) < 0.12 + (v - 0.55) * 1.1;
          if (cabeza || hombros) valor = valor * (1 - silueta) + 0.12 * silueta;
        }
        const gris = Math.max(0, Math.min(255, valor * banda * 255));
        const i = (y * ANCHO_IMAGEN + x) * 4;
        // Un poco azul: así se ve la nieve de un tubo viejo.
        px[i] = gris * 0.86;
        px[i + 1] = gris * 0.93;
        px[i + 2] = gris;
        px[i + 3] = 255;
      }
    }
    this.textura.needsUpdate = true;
  }

  /**
   * Vuelve a empezar encendido, pero sin sonar: el fondo del menú también restablece el nivel, y ahí no debe oírse.
   * En la partida, el primer actualizar con contexto arranca la estática y el zumbido.
   */
  restablecer(): void {
    this.detenerSonidos(0.05);
    this.presencia = 0;
    this.sobresalto = 0;
    this.actividad = 0;
    this.ultimaPosicion.x = Number.NaN;
    this.pantalla.scale.y = this.pantalla.scale.x;
    this.volumen = VOLUMEN;
    this.asomado = 0;
    if (this.dormido) this.quedarApagado();
    else this.encender(null);
  }

  /** El nivel se destruye: callo sus sonidos y libero su imagen (la geometría y el material los libera el nivel). */
  destruir(): void {
    this.dejarDeOir?.();
    this.dejarDeOir = null;
    this.detenerSonidos(0.05);
    this.textura.dispose();
  }
}
