// Aquí está el reloj de pie de la sala del 401: camina, hace tic-tac, da la hora con una campanada sorda. Su caja de
// madera es maciza (el modelo no tiene vidrio en el tronco), así que el péndulo se ve por la ventanita redonda de la
// puerta (la "lenteja" de los relojes de pie de verdad): un disco de bronce que va y viene, un segundo por lado.
// Lo raro, sin anunciarlo: a veces se detiene. El péndulo queda quieto a un lado (no se va frenando: se queda) y el
// silencio se nota más que el tic-tac. Con ella cerca se detiene más seguido, pero también sin ella. Vuelve a andar
// cuando no lo estoy mirando, y a veces vuelve marcando las once ("Siempre después de las once", el diario de
// Rosalba), o con una campanada fuera de hora.
// Lo que NO hace: no emite ruido para la criatura, no se guarda en la partida, no se mueve de su sitio y no tiene
// destellos (nada en él cambia de brillo). Está listo para eventos futuros: `detener()` y `reanudar()`.
import {
  BoxGeometry,
  CircleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RingGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { crearZonaToque, vincular, type Interactuable } from '../interaccion/Interactuable';
import { puntoEnVista } from '../director/Visibilidad';
import { aleatorioDecorado, azarDecorado } from '../utilidades/Aleatorio';
import { puntoEncajado, type DefModelo } from './modelos/CatalogoModelos';

/** Medio periodo del péndulo (s): un péndulo de segundos, como el de un reloj de pie de verdad. */
const MEDIO_PERIODO = 1;
/** Cuánto se corre el disco del péndulo a cada lado dentro de la ventanita (m). */
const AMPLITUD = 0.022;
/** Segundos andando, entre una parada y la siguiente (con ella a menos de CERCA_ELLA, el reloj corre más rápido). */
const ENTRE_PARADAS: [number, number] = [90, 220];
const CERCA_ELLA = 7;
const PRISA_CON_ELLA = 2.5;
/** Cuánto dura parado, como mínimo (después espera a que no lo mire). */
const PARADA: [number, number] = [12, 35];
const PROBABILIDAD_ONCE = 0.35;
const PROBABILIDAD_CAMPANADA = 0.3;
/** Más lejos que esto no suena el tic-tac (no gasto nodos de audio en otro extremo del piso). */
const ALCANCE_TICTAC = 16;

/** Dónde va cada cosa, en el espacio del modelo realista (medido con rayos en Blender, ver LEEME de modelos). */
const EJE_ESFERA = { x: 0, y: 1.7319, z: 0.1255 };
const VENTANA_MODELO = { x: 0, y: 1.05, z: 0.1302 };
/** Lo mismo sobre la caja provisional (0,626 × 2,191 × 0,427 m), si el modelo no carga. */
const EJE_PROVISIONAL = new Vector3(0, 1.73, 0.2135);
const VENTANA_PROVISIONAL = new Vector3(0, 1.05, 0.2135);

type Estado = 'andando' | 'parado';

export class Reloj implements Interactuable {
  readonly id: string;
  readonly objeto = new Group();
  readonly activo = true;
  private estado: Estado = 'andando';
  /** La hora que marca, en minutos sobre la esfera de 12 horas (600 = las diez). */
  private minutos = 0;
  /** Segundos del péndulo (su fase) y el último medio periodo en que sonó el tic. */
  private fase = 0;
  private ultimoTic = 0;
  private hastaParar = 0;
  /** false: no se detiene solo ni vuelve solo (las pruebas lo apagan para medir una cosa a la vez; CX-14). */
  eventosSueltos = true;
  private paradoHace = 0;
  private duracionParada = 0;
  /** Volvió marcando las once (lo dice al mirarlo, una vez). */
  private salto = false;

  private minutero: Object3D;
  private horario: Object3D;
  private baseMinutero = 0;
  private baseHorario = 0;
  private readonly agujasProvisionales: Group;
  private readonly ventana = new Group();
  private readonly lenteja = new Group();
  private readonly zona: Mesh;
  private readonly puntoSonido = new Vector3();
  private readonly puntoEsfera = new Vector3();
  private readonly geometrias: BufferGeometry[] = [];
  private readonly materiales: Material[] = [];

  /** @param base el grupo del mueble: copio su posición y su giro (el reloj no se mueve). */
  constructor(id: string, base: Object3D) {
    this.id = id;
    this.objeto.position.copy(base.position);
    this.objeto.rotation.copy(base.rotation);
    const bronce = this.material(new MeshStandardMaterial({ color: 0x8a6a2a, metalness: 0.8, roughness: 0.38 }));
    const oscuro = this.material(new MeshBasicMaterial({ color: 0x050304 }));
    const vidrio = this.material(new MeshStandardMaterial({ color: 0xffffff, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false }));

    // La ventanita: bisel de bronce, el fondo oscuro de la caja, el péndulo (disco y varilla) y el vidrio encima.
    const fondo = new Mesh(this.geometria(new CircleGeometry(0.068, 32)), oscuro);
    const bisel = new Mesh(this.geometria(new RingGeometry(0.068, 0.078, 32)), bronce);
    const disco = new Mesh(this.geometria(new CircleGeometry(0.045, 24)), bronce);
    const varilla = new Mesh(this.geometria(new PlaneGeometry(0.008, 0.05)), bronce);
    varilla.position.y = 0.025;
    this.lenteja.add(disco, varilla);
    this.lenteja.position.z = 0.002;
    const cristal = new Mesh(this.geometria(new CircleGeometry(0.068, 32)), vidrio);
    cristal.position.z = 0.004;
    fondo.position.z = 0.0005;
    bisel.position.z = 0.001;
    this.ventana.add(fondo, bisel, this.lenteja, cristal);

    // Agujas simples para la caja provisional (si el modelo no carga): dos varillas oscuras que giran en el eje.
    const negro = this.material(new MeshStandardMaterial({ color: 0x0b0a09, roughness: 0.6 }));
    this.minutero = this.aguja(0.15, 0.008, negro);
    this.horario = this.aguja(0.09, 0.012, negro);
    this.agujasProvisionales = new Group();
    this.agujasProvisionales.add(this.minutero, this.horario);

    this.zona = crearZonaToque(0.4);
    this.objeto.add(this.ventana, this.agujasProvisionales, this.zona);
    this.colocar(null);
    this.ponerEnHora();
    vincular(this.objeto, this);
  }

  private material<M extends Material>(m: M): M {
    this.materiales.push(m);
    return m;
  }

  private geometria<G extends BufferGeometry>(g: G): G {
    this.geometrias.push(g);
    return g;
  }

  /** Una aguja provisional: su origen en el eje y la punta hacia las 12. */
  private aguja(largo: number, ancho: number, material: Material): Group {
    const pivote = new Group();
    const malla = new Mesh(this.geometria(new BoxGeometry(ancho, largo, 0.004)), material);
    malla.position.y = largo / 2 - 0.015;
    pivote.add(malla);
    return pivote;
  }

  /** El modelo realista cargó: uso sus agujas y pongo la ventanita sobre su puerta. */
  ajustarAlModelo(modelo: Object3D, agujas: DefModelo['agujas']): void {
    const minutero = agujas ? modelo.getObjectByName(agujas.minutero) : undefined;
    const horario = agujas ? modelo.getObjectByName(agujas.horario) : undefined;
    if (minutero && horario) {
      this.minutero = minutero;
      this.horario = horario;
      this.baseMinutero = minutero.rotation.z;
      this.baseHorario = horario.rotation.z;
      this.agujasProvisionales.visible = false;
      // Como las piezas de los muebles: ocultas no se dibujan, así que libero lo que alcanzaron a subir a la GPU.
      this.agujasProvisionales.traverse((o) => (o as Mesh).geometry?.dispose());
    }
    this.colocar(modelo);
    this.mostrarHora();
  }

  private colocar(modelo: Object3D | null): void {
    const eje = modelo ? puntoEncajado(modelo, EJE_ESFERA.x, EJE_ESFERA.y, EJE_ESFERA.z) : EJE_PROVISIONAL.clone();
    const ventana = modelo ? puntoEncajado(modelo, VENTANA_MODELO.x, VENTANA_MODELO.y, VENTANA_MODELO.z) : VENTANA_PROVISIONAL.clone();
    this.agujasProvisionales.position.copy(eje).setZ(eje.z + 0.003);
    this.ventana.position.copy(ventana);
    this.ventana.scale.setScalar(modelo ? modelo.scale.x : 1);
    this.zona.position.set(eje.x, 1.35, eje.z);
    this.objeto.updateMatrixWorld(true);
    this.puntoSonido.copy(ventana).setY(1.2);
    this.objeto.localToWorld(this.puntoSonido);
    this.puntoEsfera.copy(eje);
    this.objeto.localToWorld(this.puntoEsfera);
  }

  /** La hora de cuando entro: las once menos algo. */
  private ponerEnHora(): void {
    this.estado = 'andando';
    this.minutos = 600 + aleatorioDecorado(38, 52);
    this.fase = 0;
    this.ultimoTic = 0;
    this.hastaParar = aleatorioDecorado(ENTRE_PARADAS[0], ENTRE_PARADAS[1]);
    this.salto = false;
    this.mostrarHora();
  }

  get andando(): boolean {
    return this.estado === 'andando';
  }

  /** La hora que marca, en minutos sobre la esfera de 12 horas (para las pruebas y el modo creador). */
  get horaActual(): number {
    return this.minutos;
  }

  /** Dónde está el disco del péndulo, en metros a un lado o al otro del centro. */
  get desvioPendulo(): number {
    return this.lenteja.position.x;
  }

  /** Se mira a la altura de la esfera, no al pie del mueble. */
  puntoInteraccion(destino: Vector3): Vector3 {
    return this.zona.getWorldPosition(destino);
  }

  texto(): string {
    return 'Mirar el reloj';
  }

  interactuar(ctx: ContextoJuego): void {
    let texto = 'Todavía anda. El péndulo va y viene, sin apuro.';
    if (this.estado === 'parado') texto = 'Se detuvo. El péndulo quedó quieto, a un lado.';
    else if (this.salto) texto = 'Marca las once. Hace un rato marcaba otra hora.';
    this.salto = false;
    ctx.bus.emit('subtitulo', { texto, duracion: 3.2 });
  }

  /** Se detiene ya (la parada "inexplicable"; también para un evento futuro). */
  detener(): void {
    if (this.estado === 'parado') return;
    this.estado = 'parado';
    this.paradoHace = 0;
    this.duracionParada = aleatorioDecorado(PARADA[0], PARADA[1]);
  }

  /** Vuelve a andar desde donde quedó. */
  reanudar(): void {
    this.estado = 'andando';
    this.hastaParar = aleatorioDecorado(ENTRE_PARADAS[0], ENTRE_PARADAS[1]);
  }

  /** Cada fotograma. Sin contexto (el menú) el péndulo se mueve igual pero no suena ni se detiene. */
  actualizar(dt: number, ctx: ContextoJuego | null): void {
    if (this.estado === 'parado') {
      if (ctx) this.quizasReanudar(dt, ctx);
      return;
    }
    const antes = this.minutos;
    this.minutos = (this.minutos + dt / 60) % 720;
    this.fase += dt;
    this.lenteja.position.x = AMPLITUD * Math.sin((Math.PI * this.fase) / MEDIO_PERIODO);
    this.mostrarHora();
    if (!ctx) return;
    const tic = Math.floor(this.fase / MEDIO_PERIODO);
    if (tic !== this.ultimoTic) {
      this.ultimoTic = tic;
      this.sonarTic(ctx, tic % 2 === 0);
    }
    // En punto: una campanada sorda (una sola, no las doce: no tapa lo que importa oír).
    if (Math.floor(this.minutos / 60) !== Math.floor(antes / 60)) this.sonar(ctx, 'campanada', 0.42);
    const e = ctx.entidad.posicion;
    const cerca = Math.hypot(e.x - this.puntoSonido.x, e.z - this.puntoSonido.z) < CERCA_ELLA;
    this.hastaParar -= dt * (cerca ? PRISA_CON_ELLA : 1);
    if (this.hastaParar <= 0 && this.eventosSueltos) this.detener();
  }

  /** Parado, cuento. Pasado el rato, si no lo estoy mirando, vuelve a andar (a veces marcando las once). */
  private quizasReanudar(dt: number, ctx: ContextoJuego): void {
    this.paradoHace += dt;
    if (this.paradoHace < this.duracionParada || !this.eventosSueltos) return;
    const p = this.puntoEsfera;
    if (puntoEnVista(ctx, p.x, p.y, p.z)) return;
    if (azarDecorado() < PROBABILIDAD_ONCE) {
      this.minutos = 660 + aleatorioDecorado(0, 4);
      this.salto = true;
      this.mostrarHora();
    }
    if (azarDecorado() < PROBABILIDAD_CAMPANADA) this.sonar(ctx, 'campanada', 0.28);
    this.reanudar();
  }

  private sonarTic(ctx: ContextoJuego, tic: boolean): void {
    const c = ctx.camara.position;
    if (Math.hypot(c.x - this.puntoSonido.x, c.z - this.puntoSonido.z) > ALCANCE_TICTAC) return;
    this.sonar(ctx, 'tictac', 0.3, tic ? 1 : 0.88);
  }

  private sonar(ctx: ContextoJuego, id: 'tictac' | 'campanada', volumen: number, tono = 1): void {
    const p = this.puntoSonido;
    ctx.audio.reproducir(id, { bus: 'ambiente', posicion: { x: p.x, y: p.y, z: p.z }, volumen, tono, variacion: 0.01, reverb: 0.4, decorativo: true });
  }

  /** Las agujas: giran hacia la derecha mirando la esfera de frente (el frente mira a +z: giro negativo en z). */
  private mostrarHora(): void {
    const minuto = (this.minutos % 60) / 60;
    const hora = (this.minutos % 720) / 720;
    this.minutero.rotation.z = this.baseMinutero - minuto * Math.PI * 2;
    this.horario.rotation.z = this.baseHorario - hora * Math.PI * 2;
  }

  restablecer(): void {
    this.ponerEnHora();
  }

  /** El nivel se destruye: libero lo que es mío (las agujas del modelo son del catálogo). */
  destruir(): void {
    for (const g of this.geometrias) g.dispose();
    for (const m of this.materiales) m.dispose();
  }
}
