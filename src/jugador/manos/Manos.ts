// Aquí están las MANOS EN PRIMERA PERSONA (M29, rehechas en M30; desde M39, fuera del modo creador): cómo se mueven. La derecha lleva la
// linterna; la izquierda, según haga falta: la grabadora, los nudillos que golpean, un objeto que recogí, la hoja que leo, o la mano
// abierta que empuja una puerta, tira de un cajón, toma algo o gira una llave. El modelo y sus materiales: ModeloManos.ts.
//
// Solo se ven: no cambian dónde nace la luz, cuándo suena algo, lo que ella oye ni el control. No esperan a nada y nada las espera.
// - Siguen lo que ya pasa: mis pasos, mi aire, mi miedo, el ruido de lo que toco. No emiten nada.
// - Llegan con lo que suena: el juego responde al pulsar, así que la mano ya está ahí en tres cuadros y el gesto SIGUE al sonido.
// - Tienen peso: lo que las mueve pasa por resortes, iguales a 30 que a 144 cuadros. Con «movimiento de cabeza» apagado, un cuarto.
// - Una sola izquierda: si la necesito para otra cosa, lo que llevaba se baja. Y la que llega sale de donde estaba la otra (M31).
// - Van con lo que muevo (M31): la mano sigue la hoja o el cajón mientras se mueva y lo alcance. Lo acompaña; no lo empuja ni lo espera.
// - Se muestran u ocultan en Ajustes → Video. Ocultarlas las quita de verdad (CX-43): no queda malla, ni suscripción, ni memoria en la
//   tarjeta gráfica, ni una muestra por sonar. Una carga que llegue tarde se tira.
import { Box3, Euler, Group, MathUtils, Quaternion, Vector3, type Mesh, type MeshStandardMaterial, type Object3D, type Scene, type WebGLRenderer } from 'three';
import { novedadesActivas } from '../../config/Novedades';
import { ALCANCE_MANO } from '../../interaccion/Golpear';
import { superficieEnfrente } from '../../interaccion/Superficie';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { MapaEventos } from '../../nucleo/Eventos';
import type { Suelto } from '../../mundo/sueltos/Suelto';
import { escribirJSON, leerJSON } from '../../utilidades/Almacenamiento';
import type { TipoSuelto } from '../../mundo/datos/TiposMapa';
import { cogerHoja, cogerPieza, type Agarre, type Pieza } from './Agarres';
import { Estorbos } from './Estorbos';
import { Lectura } from './Lectura';
import { armar, cargarModelo, FRANJA, soltarRecursos, type Conjunto, type Cual, type Lado, type LuzManos, type VersionManos } from './ModeloManos';
import { hacia, influir, Resorte, suave } from './Movimiento';

/** El campo de visión con el que se colocaron: con otro, se corren para quedar en el mismo lugar de la pantalla. */
const CAMPO = 72;
/** En reposo, en el marco de la cámara (m). */
const LINTERNA = new Vector3(0.205, -0.185, -0.37);
const GRABADORA = new Vector3(-0.185, -0.135, -0.36);
const GIRO_GRABADORA = new Euler(-0.62, -0.3, 0.12, 'YXZ');
/** Cómo se acomoda el cuerpo: al correr van contra el pecho; agachado, recogidas; junto a un muro, atrás; apagada, la linterna cuelga. */
const CORRIENDO = new Vector3(-0.02, -0.024, 0.05);
const AGACHADO = new Vector3(-0.014, -0.012, 0.034);
const PEGADO = new Vector3(-0.026, -0.036, 0.085);
const APAGADA = new Vector3(0.008, -0.034, 0.022);
/** Girando muy rápido la luz se queda atrás hasta 57°; la mano que la lleva, no más que esto (rad): el antebrazo no se despega. */
const TUERCE = 0.5;
/** Lista para golpear: los nudillos a esta distancia de lo que golpean, y la muñeca echada atrás (m, rad). */
const LISTA = { atras: 0.085, muneca: 0.42 };
/** Lo que tarda en caer y en volver, y lo que se queda en alto por si hay otro golpe (s). */
const GOLPE = { cae: 0.05, vuelve: 0.2, espera: 0.75 };
/** La grabadora sigue a la vista un momento después de medir (s). */
const DESPUES_DE_MEDIR = 1.4;
/** Y si la medición salió, mientras se reproduce: hasta la última línea de la cinta, y esto más (s). Si echo a correr, la guardo. */
const OYE_LA_CINTA = 2.6;
/** Hacia dónde estiro la mano, a lo más: nunca al centro de la mira ni pegada al ojo (m, en el marco de la cámara). */
const ALCANZA = { izq: -0.2, der: -0.02, abajo: -0.24, arriba: -0.05, cerca: -0.4, lejos: -0.62 };
/**
 * Hasta cuándo voy con lo que se mueve: a un brazo (m), sin que se quede atrás de mi vista (cuánto de lado, por cada metro al
 * frente), mientras no se esté deteniendo (menos de esta parte de lo más rápido que fue; y algo, en m/s), y nunca más de esto (s).
 */
const ACOMPANA = { brazo: 1.45, lado: 1.1, frena: 0.22, anda: 0.03, dura: 2.4 };
/** Al cambiar de mano, lo rápido que la nueva deja el sitio de la otra; y lo rápido que una misma va de un punto a otro (1/s). */
const RELEVO = 26;
const MUDA = 30;

/** El auricular en la mano (M32): dónde va la palma respecto de él (m, marco de la cámara) y cómo giran la muñeca y el antebrazo (rad). */
const AURICULAR = { sitio: new Vector3(0.012, 0.04, -0.015), giro: new Euler(0.9, -0.7, 0, 'YXZ'), antebrazo: 1.2 };

/** Lo que hace la mano abierta y cuánto se queda (s). La cerradura de la calle la retiene hasta que cede o la suelto. */
type Gesto = 'empuja' | 'tira' | 'toma' | 'forcejea' | 'abre' | 'lanza' | 'deja';
const DURA: Record<Gesto, number> = { empuja: 0.4, tira: 0.5, toma: 0.36, forcejea: 0.6, abre: 0.72, lanza: 0.3, deja: 0.42 };
/** Lo que se queda la mano donde estaba lo que voy a llevar, antes de traerlo (s). */
const COGIDO = 0.16;

/** Lo que llevo en la izquierda (M39): dónde va la mano y cómo se tuerce, con el pulgar arriba (marco de la cámara). */
const LLEVA = { sitio: new Vector3(-0.16, -0.12, -0.44), giro: new Euler(0.25, -0.3, 0, 'YXZ'), antebrazo: 1.35 };
/** Con el brazo atrás para lanzarlo (M40): cuánto se corre de ahí, y cuánto se echa atrás la muñeca. */
const ATRAS = { va: new Vector3(-0.055, 0.115, 0.1), muneca: 0.62 };
/**
 * Por dónde se coge cada cosa, medido sobre el modelo: `sitio`, el hueco del puño (marco de la mano); `alto`, a qué altura de la cosa (m);
 * `puno`, cuánto se cierra. La botella, por el cuello, colgando: es lo que cabe en una mano, y no se lleva como un garrote.
 */
const COGE: Record<TipoSuelto, { sitio: Vector3; alto: number; puno: number }> = {
  botella: { sitio: new Vector3(0, -0.004, 0.045), alto: 0.268, puno: 1 },
  lata: { sitio: new Vector3(-0.012, -0.033, 0.055), alto: 0.054, puno: 0.48 },
};
/** Corriendo con la izquierda libre, el brazo se balancea: alrededor de dónde, cuánto (m) y cómo va el puño (marco de la cámara). */
const BRACEA = { sitio: new Vector3(-0.2, -0.235, -0.38), va: new Vector3(0.03, 0.06, -0.075), giro: new Euler(0.75, -0.25, 0, 'YXZ'), antebrazo: 1.25, puno: 0.95 };
/** La boca hacia el pulgar. */
const BOCA = new Quaternion().setFromEuler(new Euler(0, 0, -Math.PI / 2));
/** Lo que acabo de recoger se ve en la mano hasta que baja: dónde queda (marco de la mano), y lo que cabe (m). */
const PRENDA = { sitio: new Vector3(0, -0.012, 0.042), cabe: 0.07 };
/** Leyendo: la derecha acerca la linterna a la hoja, y el papel devuelve luz. */
const LEE = { linterna: new Vector3(0.012, 0.03, 0.02), luz: 0.8 };

const CLAVE = 'creador:manos';

/** Lo que guarda el panel. */
interface Opciones {
  /** A la vista aunque lo nuevo esté apagado (config/Novedades.ts): para mirarlas en desarrollo. */
  ver: boolean;
  grabadora: boolean;
  /** El modelo de Baja aunque la calidad sea otra, para compararlos. */
  liviano: boolean;
}

/** Lo que miro del juego. */
export interface JuegoConManos {
  readonly estado: string;
  readonly ctx: ContextoJuego;
  readonly calidad: { readonly nivel: string };
  readonly interaccion: { readonly enfocado: object | null };
}

export class Manos {
  private opciones: Opciones;
  private readonly raiz = new Group();
  private manos: Conjunto | null = null;
  private version: VersionManos = 'media';
  /** Cada vez que se prenden es otra: lo que quede de una anterior (una carga, una muestra) ya no cuenta. */
  private vez = 0;
  private cargando = false;
  /** Lo que hay que deshacer al apagarlas. */
  private deshacer: Array<() => void> = [];
  private muestras: number[] = [];
  private readonly luz: LuzManos = { rebote: { value: 0 }, roja: { value: 0 } };

  /** El reloj del juego la última vez: en pausa no corre, y ellas tampoco. */
  private antes = -1;
  private yaw = 0;
  private pitch = 0;
  private readonly giro = new Resorte(150, 17);
  private readonly alza = new Resorte(150, 17);
  private readonly peso = new Resorte(260, 22);
  private readonly pesoLado = new Resorte(200, 20);
  private anda = 0;
  private corre = 0;
  private agacha = 0;
  private aire = 0.5;
  private miedo = 0;
  private cerca = 0;
  private apagada = 0;
  private boton = 0;
  private encendida = false;
  private midio = -99;
  private apartamento = '';
  private oyeHasta = -99;
  private media = false;
  private oprime = -99;

  private golpeo = -99;
  private readonly toca = new Vector3(-0.07, -0.1, -0.6);
  private gesto: Gesto = 'empuja';
  private alcanzo = -99;
  /** El último gesto que hizo la mano: lo que suene por esa pulsación, o por una anterior, ya no la mueve (CX-45). */
  private hecho = -1;
  /** La cerradura que tengo entre manos: mientras gire, no la suelto. Le pregunto a ella: así no me quedo con una que ya no es (CX-46). */
  private cerrojo: { readonly girando: boolean } | null = null;
  /** Mi tarea en el programador: se cumple cuando el juego lo cancela todo (cargar una partida, salir al menú, cambiar de piso). */
  private aviso: number | null = null;
  /** La puerta que acabo de abrir con llave (el aviso del progreso llega antes que su ruido). */
  private conLlave = -99;
  /** Lo que alcanzo, en el mundo: si me muevo, la mano sigue ahí. Sin punto, al frente. */
  private readonly punto = new Vector3();
  private hayPunto = false;
  /** Lo que muevo, mientras lo lleve: dónde estaba, cuándo se movió por última vez y desde cuándo lo tengo. */
  private agarre: Agarre | null = null;
  private readonly estaba = new Vector3();
  private seMovio = -99;
  private rapido = 0;
  private cogido = -99;
  /** Dónde va la mano abierta (marco de la cámara). `llega`: no estaba a la vista, así que aparece ya en su sitio. */
  private readonly lugar = new Vector3();
  private llega = true;
  /** El auricular que sostengo, y cuánto lo tengo ya cogido (0 a 1). */
  private auricular: Object3D | null = null;
  private habla = 0;
  /** La izquierda que se vio en el cuadro anterior, dónde, y lo que le falta a la nueva para irse de ahí. */
  private vista: Lado | null = null;
  private readonly donde = new Vector3();
  private readonly arrastre = new Vector3();

  /** Lo que llevo (mundo/sueltos/), lo que acabo de recoger y lo que leo: cuánto de cada cosa hay en la mano (0 a 1). */
  private carga = 0;
  private coge = COGE.botella;
  private trae = false;
  private lee = 0;
  private leia = false;
  private readonly prenda = new Group();
  private readonly lectura = new Lectura();
  /** El reloj de verdad: leyendo, el del juego está quieto. */
  private real = 0;

  private readonly estorbos = new Estorbos();
  private readonly q = new Quaternion();
  private readonly v = new Vector3();
  private readonly e = new Euler();
  private readonly p = new Vector3();

  constructor(private readonly juego: JuegoConManos, opciones?: Partial<Opciones>) {
    // Lo que guardó el panel del creador solo vale donde existe el panel: en otra compilación mandaría más que Ajustes → Video (M40).
    this.opciones = { ver: false, grabadora: false, liviano: false, ...(opciones ?? (import.meta.env.DEV ? leerJSON<Opciones>(CLAVE) : null)) };
    juego.ctx.ajustes.suscribir(() => this.refrescar());
    this.refrescar();
  }

  /** Las pongo o las quito, según lo que diga el jugador en Ajustes (o el panel del creador). */
  refrescar(): void {
    if (this.opciones.ver || (novedadesActivas() && this.juego.ctx.ajustes.valores.manos !== false)) this.poner();
    else this.quitar();
  }

  /** Lo que muestra y cambia el panel del creador (creador/PanelManos.ts). */
  opcion(cual: keyof Opciones): boolean {
    return this.opciones[cual];
  }

  fijar(cual: keyof Opciones, si: boolean): void {
    this.opciones[cual] = si;
    escribirJSON(CLAVE, this.opciones);
    this.refrescar();
  }

  /** Unos gestos de muestra, cada uno a su hora (s). */
  muestra(pasos: ReadonlyArray<readonly [number, 'golpe' | Gesto]>): void {
    this.fijar('ver', true);
    this.sinMuestras();
    this.muestras = pasos.map(([s, que]) => this.juego.ctx.programador.despues(s, () => (que === 'golpe' ? this.golpear(true) : this.alcanzar(que, null))));
  }

  private sinMuestras(): void {
    for (const id of this.muestras) this.juego.ctx.programador.cancelar(id);
    this.muestras = [];
  }

  /** Como si nunca hubieran estado. */
  private quitar(): void {
    this.vez++;
    this.cargando = false;
    this.sinMuestras();
    for (const f of this.deshacer.splice(0)) f();
    this.raiz.removeFromParent();
    this.raiz.clear();
    this.manos = null;
    for (const t of this.juego.ctx.nivel.telefonos) t.oreja = 'derecha';
    this.estorbos.olvidar();
    this.lectura.quitar();
    this.leia = false;
    if (this.aviso !== null) this.juego.ctx.programador.cancelar(this.aviso);
    this.aviso = null;
    this.soltar();
    this.boton = 0;
    this.antes = -1;
    for (const r of [this.giro, this.alza, this.peso, this.pesoLado]) r.quieto();
  }

  private get retiene(): boolean {
    return this.cerrojo !== null && this.cerrojo.girando;
  }

  /** Lo que tenga la izquierda, suelto y ya: morí, cargué otra partida, salí al menú o estoy en otro piso (CX-46). */
  private soltar(): void {
    this.golpeo = this.midio = this.oyeHasta = this.alcanzo = this.oprime = this.conLlave = -99;
    this.cerrojo = null;
    this.agarre = null;
    this.auricular = null;
    this.habla = 0;
    this.vista = null;
    this.llega = true;
    this.arrastre.set(0, 0, 0);
    this.media = false;
    this.carga = this.lee = 0;
    this.sinPrenda();
    if (!this.manos) return;
    for (const l of [this.manos.golpe, this.manos.alcanza, this.manos.grabadora]) {
      l.sube = 0;
      l.raiz.visible = false;
    }
  }

  private poner(): void {
    if (this.cargando || this.manos) return;
    this.cargando = true;
    const vez = ++this.vez;
    this.version = this.quiere();
    // Lo que tardan en llegar se mide aparte del arranque (herramientas/android/sondas.mjs).
    performance.mark('manos:pido');
    cargarModelo(this.version).then(
      (modelo) => {
        if (vez !== this.vez) return soltarRecursos(modelo);
        performance.mark('manos:listas');
        this.cargando = false;
        const { ctx } = this.juego;
        this.raiz.name = 'manos';
        this.raiz.userData.version = this.version;
        this.raiz.visible = true;
        this.manos = armar(modelo, this.raiz, this.luz);
        this.prenda.name = 'prenda';
        this.prenda.visible = false;
        this.raiz.add(this.prenda);
        this.encendida = ctx.linterna.encendida;
        this.apagada = this.encendida ? 0 : 1;
        ctx.escena.add(this.raiz);
        const { bus } = ctx;
        this.deshacer = [
          antesDeDibujar(ctx.escena, () => this.cuadro()),
          bus.on('ruido', (r) => this.alOir(r)),
          bus.on('bandera', ({ nombre }) => this.alMarcar(nombre)),
          bus.on('cerradura', ({ accion }) => this.alCerrojo(accion)),
          // La grabadora que dejo en el piso, y lo que recojo, lanzo o dejo.
          bus.on('grabadora', ({ accion }) => this.alcanzar(accion === 'senuelo-colocado' ? 'deja' : 'toma', null)),
          bus.on('suelto', ({ accion, x, y, z }) => this.alcanzar(accion, accion === 'lanza' ? null : { x, y, z })),
          // Las piezas ya no cuelgan del modelo: están repartidas entre las cuatro manos.
          // (Lo que recogí y se ve en la mano es del nivel: eso no lo suelto yo.)
          () => (this.sinPrenda(), soltarRecursos(this.raiz)),
        ];
        ctx.renderizador.compilar(this.raiz, ctx.camara, ctx.escena).catch(() => undefined);
      },
      (causa: unknown) => {
        if (vez !== this.vez) return;
        this.cargando = false;
        console.warn('[manos] No pude cargar el modelo.', causa);
      },
    );
  }

  private quiere(): VersionManos {
    return this.opciones.liviano || this.juego.calidad.nivel === 'baja' ? 'baja' : 'media';
  }

  // --- Lo que toco --------------------------------------------------------------------------------------------------
  private alOir(r: MapaEventos['ruido']): void {
    if (r.causa === 'golpe' && r.origen === 'jugador') return this.golpear(false);
    // `mano`: lo toqué yo, con una pulsación. (Lo que se mueve solo, o por ella, no lo trae.)
    // La cuenta solo sube: la chispa de una palanca que llega cuando ya toco otra cosa trae un número menor.
    if (r.mano === undefined || r.mano <= this.hecho) return;
    // Lo que ya lancé suena allá (`entorno`), por mi gesto: la mano no va a buscarlo.
    if (r.causa === 'otro' && r.origen === 'entorno') return;
    this.hecho = r.mano;
    const enfocado = this.juego.interaccion.enfocado as Pieza | null;
    if (r.causa === 'mueble') return this.alcanzar(enfocado?.hacia === 0 ? 'empuja' : 'tira', r, enfocado && cogerPieza(enfocado));
    if (r.causa !== 'puerta') return this.alcanzar('empuja', r);
    const { nivel, camara, programador } = this.juego.ctx;
    const puerta = nivel.puertas.find((p) => p.centro.x === r.x && p.centro.z === r.z);
    if (!puerta) return this.alcanzar('empuja', r);
    const gesto: Gesto = puerta.cerradaConLlave ? 'forcejea' : this.conLlave === programador.ahora ? 'abre' : puerta.abriendose ? 'empuja' : 'tira';
    this.alcanzar(gesto, r, cogerHoja(puerta, camara.position, gesto === 'empuja'));
  }

  private alMarcar(nombre: string): void {
    if (nombre.startsWith('abierta:')) this.conLlave = this.juego.ctx.programador.ahora;
    else if (nombre.startsWith('recogido:')) this.recoger();
    // Un objeto que me llega sin recogerlo de ningún sitio.
    else if (nombre.startsWith('objeto:') && this.alcanzo !== this.juego.ctx.programador.ahora) this.alcanzar('toma', null);
  }

  /** Lo que recojo desaparece de su sitio y se ve en la mano mientras la bajo: unas pilas, una llave, un casete. */
  private recoger(): void {
    const cosa = (this.juego.interaccion.enfocado as { objeto?: Object3D } | null)?.objeto;
    const modelo = cosa?.children[0];
    if (!cosa || !modelo) return this.alcanzar('toma', null);
    const { x, y, z } = cosa.position;
    this.alcanzar('toma', { x, y, z });
    this.sinPrenda();
    this.prenda.add(enMiniatura(modelo, PRENDA.cabe));
    this.prenda.visible = true;
  }

  private sinPrenda(): void {
    this.prenda.traverse((o) => void ((o as Mesh).material as MeshStandardMaterial | undefined)?.dispose());
    this.prenda.clear();
    this.prenda.visible = false;
  }

  private alCerrojo(accion: MapaEventos['cerradura']['accion']): void {
    if (accion !== 'empieza') {
      this.cerrojo = null;
      return;
    }
    const { interactuables } = this.juego.ctx.nivel as unknown as { interactuables: ReadonlyArray<{ girando?: boolean; esLaDeLlave?(): boolean }> };
    const puerta = interactuables.find((i) => i.girando);
    this.cerrojo = (puerta as { girando: boolean } | undefined) ?? null;
    this.alcanzar(puerta?.esLaDeLlave?.() ? 'abre' : 'forcejea', null);
  }

  alcanzar(gesto: Gesto, donde: { x: number; y?: number; z: number } | null, agarre: Agarre | null = null): void {
    this.gesto = gesto;
    this.alcanzo = this.cogido = this.seMovio = this.juego.ctx.programador.ahora;
    this.golpeo = -99;
    this.hayPunto = donde !== null;
    if (donde) this.punto.set(donde.x, donde.y ?? 1.05, donde.z);
    this.agarre = agarre;
    this.rapido = 0;
    agarre?.punto(this.estaba);
    if (!this.manos || this.manos.alcanza.sube < 0.06) this.llega = true;
  }

  /** ¿Sigo con lo que cogí? Lo suelto cuando se detiene, se me va del brazo o dejo de tenerlo delante; y ya no lo vuelvo a coger. */
  private seguir(ahora: number, dt: number): boolean {
    const { agarre, p } = this;
    if (!agarre || dt === 0) return agarre !== null;
    agarre.punto(p);
    const v = p.distanceTo(this.estaba) / dt;
    this.rapido = Math.max(this.rapido, v);
    if (v > Math.max(ACOMPANA.anda, this.rapido * ACOMPANA.frena)) this.seMovio = ahora;
    this.estaba.copy(p);
    // Con la llave, la hoja empieza a moverse cuando termino de girarla: ahí la suelto y sigo con la puerta.
    const t = ahora - this.alcanzo;
    const termino = t > DURA[this.gesto] + (this.gesto === 'abre' ? 0.15 : 0);
    if (this.gesto === 'abre' && t > DURA.abre && this.seMovio === ahora) {
      this.gesto = 'empuja';
      this.alcanzo = ahora;
    }
    this.aCamara(p);
    const seFue = p.z > -0.12 || Math.abs(p.x) > -p.z * ACOMPANA.lado || p.length() > ACOMPANA.brazo;
    if ((termino && (seFue || ahora - this.seMovio > 0.1)) || ahora - this.cogido > ACOMPANA.dura) {
      // Se queda donde iba, y se baja.
      this.agarre = null;
      return false;
    }
    return true;
  }

  /** Un golpe: ¿dónde cae la mano? `muestra`: el de F8, al aire si no hay nada enfrente. */
  golpear(muestra: boolean): void {
    const { ctx } = this.juego;
    const s = superficieEnfrente(ctx, ALCANCE_MANO);
    const { toca } = this;
    if (s) {
      this.aCamara(toca.copy(s.punto));
      // Un poco hacia su lado, y a un palmo por lo menos: ni pegada al ojo ni en el centro de la mira.
      toca.set(MathUtils.clamp(toca.x - 0.07, -0.16, -0.03), MathUtils.clamp(toca.y + 0.03, -0.2, 0.02), Math.min(-0.4, toca.z));
    } else toca.set(-0.07, -0.1, -0.62);
    if (muestra) ctx.audio.reproducir('toque_puerta', { bus: 'interfaz', volumen: 0.35 });
    this.golpeo = ctx.programador.ahora;
    this.alcanzo = -99;
    this.agarre = null;
  }

  private aCamara(p: Vector3): Vector3 {
    const { camara } = this.juego.ctx;
    return p.sub(camara.position).applyQuaternion(this.q.copy(camara.quaternion).invert());
  }

  // --- Cada cuadro --------------------------------------------------------------------------------------------------
  /** Justo antes de dibujar: con la cámara ya en su sitio. */
  private cuadro(): void {
    const { manos, raiz } = this;
    if (!manos) return;
    const { ctx, estado } = this.juego;
    if (this.version !== this.quiere()) {
      // Cambió la calidad: el otro modelo. Fuera del dibujo, que ya empezó.
      this.version = this.quiere();
      window.setTimeout(() => {
        if (this.manos === manos) {
          this.quitar();
          this.poner();
        }
      });
    }
    this.aviso ??= ctx.programador.limpiarDespues(Infinity, () => {
      this.aviso = null;
      this.soltar();
    });
    raiz.visible = estado === 'jugando' || estado === 'pausa' || estado === 'documento';
    if (!raiz.visible) return this.soltar();
    const { ahora } = ctx.programador;
    // Otra partida, u otro piso: el reloj vuelve a empezar.
    if (ahora < this.antes) {
      this.golpeo = this.midio = this.oyeHasta = this.alcanzo = this.oprime = -99;
      this.agarre = null;
    }
    // Leyendo, el juego está quieto y las manos no: van con el reloj de verdad.
    const leyendo = estado === 'documento';
    const real = performance.now() / 1000;
    const dt = Math.min(0.05, Math.max(0, leyendo ? real - this.real : ahora - this.antes));
    this.real = real;
    this.antes = ahora;
    if (leyendo !== this.leia) {
      this.leia = leyendo;
      if (leyendo) this.lectura.poner();
      else this.lectura.quitar();
    }
    this.lee = hacia(this.lee, leyendo ? 1 : 0, leyendo ? 9 : 14, dt);
    const { camara, jugador } = ctx;
    if (dt > 0) this.sentir(dt);
    this.yaw = jugador.yaw;
    this.pitch = jugador.pitch;

    // Con otro campo de visión, el mismo lugar de la pantalla. En una pantalla angosta, más al centro.
    const k = Math.tan((camara.fov * Math.PI) / 360) / Math.tan((CAMPO * Math.PI) / 360);
    this.escala.set(k * Math.min(1, camara.aspect / 1.6), k, 1);
    this.mecer(ahora);
    this.derecha(dt, manos.linterna);
    this.izquierda(dt, ahora, manos);
    // Lo que devuelve el cuarto: más, si alumbro algo cerca.
    this.luz.rebote.value = Math.max(ctx.linterna.factor * (0.1 + 0.16 * this.cerca), this.lee * LEE.luz * (0.35 + 0.65 * ctx.linterna.factor));
    raiz.position.copy(camara.position);
    raiz.quaternion.copy(camara.quaternion);
    raiz.updateMatrixWorld(true);
  }

  private readonly escala = new Vector3(1, 1, 1);
  private readonly vaiven = new Vector3();
  /** Cuánto gira la muñeca con el paso y el miedo (rad): cabeceo, alabeo. */
  private cabeceo = 0;
  private alabeo = 0;
  private balanceo = 0;

  /** Lo que cambia despacio: cómo voy, cómo respiro, qué tengo cerca. */
  private sentir(dt: number): void {
    const { jugador, linterna } = this.juego.ctx;
    // El giro las deja atrás un instante, y al parar se pasan un poco.
    const giro = MathUtils.clamp(Math.atan2(Math.sin(jugador.yaw - this.yaw), Math.cos(jugador.yaw - this.yaw)) / dt, -6, 6);
    const alza = MathUtils.clamp((jugador.pitch - this.pitch) / dt, -5, 5);
    this.giro.a(giro * 0.0065, dt);
    this.alza.a(-alza * 0.0055, dt);
    this.anda = hacia(this.anda, Math.min(1, jugador.rapidez / 1.5), 8, dt);
    this.corre = hacia(this.corre, jugador.corriendo && jugador.rapidez > 1.2 ? 1 : 0, 5.5, dt);
    this.agacha = hacia(this.agacha, jugador.agachado ? 1 : 0, 6.5, dt);
    this.miedo = hacia(this.miedo, jugador.estres, 2, dt);
    this.cerca = hacia(this.cerca, this.estorbos.cerca(this.juego.ctx), 7, dt);
    this.apagada = hacia(this.apagada, linterna.encendida ? 0 : 1, linterna.encendida ? 14 : 5, dt);
    if (linterna.encendida !== this.encendida) {
      this.encendida = linterna.encendida;
      this.boton = 1;
    }
    this.boton = Math.max(0, this.boton - dt / 0.22);
    // El pecho sube al tomar aire: con la respiración que se oye, no con otra. Contenerla lo deja donde esté.
    const { aguantando, inhalando } = jugador.respiracion as unknown as { aguantando: boolean; inhalando: boolean };
    if (!aguantando) this.aire = hacia(this.aire, inhalando ? 0 : 1, 1.5 + this.miedo * 3 + this.corre * 2, dt);
    // Cada pisada les llega un poco después que a la cabeza: el resorte es el brazo.
    const fase = this.fase;
    const quieto = this.quieto;
    const amplitud = this.anda * (1 + 1.15 * this.corre) * (1 - 0.45 * this.agacha) * (1 - 0.4 * jugador.nivelEscucha) * quieto;
    this.balanceo = amplitud;
    this.peso.a(-(0.5 + 0.5 * Math.cos(2 * fase)) * 0.0105 * amplitud, dt);
    this.pesoLado.a(Math.sin(fase) * 0.0095 * amplitud, dt);
  }

  private get fase(): number {
    return (this.juego.ctx.jugador as unknown as { marcha: number }).marcha * Math.PI;
  }

  private get quieto(): number {
    return this.juego.ctx.ajustes.valores.movimientoCabeza ? 1 : 0.25;
  }

  /** Lo que comparten las dos: el paso, el giro, el aire y el temblor. */
  private mecer(ahora: number): void {
    const { quieto, miedo, corre, balanceo, fase } = this;
    const nervio = Math.max(0, miedo - 0.3) / 0.7;
    // Un temblor de músculo: varias ondas que no se repiten juntas.
    const tiembla = (a: number): number => (Math.sin(ahora * 21.7 + a) + Math.sin(ahora * 33.1 + a * 2.3) * 0.6 + Math.sin(ahora * 9.4 + a * 0.7) * 0.8) * 0.4 * nervio * nervio * quieto;
    const respira = (this.aire - 0.5) * (0.004 + 0.004 * miedo) * (1 - 0.5 * corre) * (0.4 + 0.6 * quieto);
    this.vaiven.set(
      this.giro.x * quieto + this.pesoLado.x + tiembla(0) * 0.0011,
      this.alza.x * quieto + this.peso.x + respira + tiembla(2) * 0.0013 - this.anda * 0.004,
      this.balanceo * Math.sin(2 * fase + 0.6) * 0.0035,
    );
    this.cabeceo = respira * 1.6 + tiembla(4) * 0.006 + this.peso.x * 1.1;
    this.alabeo = -this.giro.x * 2.2 * quieto + Math.sin(fase - 0.35) * 0.016 * balanceo + tiembla(5) * 0.005;
  }

  /** Coloco una mano: `p`, en el marco de la cámara y con el campo de visión de fábrica. */
  private colocar(l: Lado, p: Vector3): void {
    l.raiz.position.copy(p).multiply(this.escala);
  }

  /** La derecha: la linterna. */
  private derecha(dt: number, mano: Lado): void {
    const { ctx } = this.juego;
    const { linterna, camara, jugador } = ctx;
    const { p, vaiven, corre, agacha, cerca, apagada } = this;
    const escondido = jugador.refugio !== null;
    mano.sube = hacia(mano.sube, escondido ? 0 : 1, escondido ? 14 : 6, dt);
    const bajo = 1 - mano.sube;
    // El pulgar oprime en dos cuadros (el clic suena al pulsar) y vuelve despacio.
    const aprieta = suave((1 - this.boton) * 9) * suave(this.boton * 1.6);
    p.copy(LINTERNA).add(vaiven).addScaledVector(CORRIENDO, corre).addScaledVector(AGACHADO, agacha).addScaledVector(PEGADO, cerca).addScaledVector(APAGADA, apagada);
    p.y -= bajo * 0.3 + aprieta * 0.004;
    if (this.lee > 0.001) p.addScaledVector(LEE.linterna, this.lee);
    // Corriendo, los brazos bombean: uno va cuando el otro viene.
    const bombea = Math.sin(this.fase) * corre * this.quieto;
    p.z += bajo * 0.1 + bombea * 0.03;
    p.y -= bombea * 0.01;
    this.colocar(mano, p);
    // Apunta a donde de verdad alumbra: la luz ya sigue a la mirada con retraso.
    this.v.copy(linterna.objetivo.position).sub(linterna.luz.position).applyQuaternion(this.q.copy(camara.quaternion).invert()).normalize();
    if (escondido) this.v.set(0, 0, -1);
    const tuerce = this.v.angleTo(ADELANTE);
    mano.raiz.quaternion.setFromUnitVectors(ADELANTE, this.v);
    if (tuerce > TUERCE) mano.raiz.quaternion.slerp(DERECHO, 1 - TUERCE / tuerce);
    // Lo que la aparta del haz solo se nota cuando no lo hay, o muy poco.
    mano.raiz.rotateX(-bajo * 0.9 - apagada * 0.26 - aprieta * 0.03 + this.cabeceo * (0.35 + 0.65 * apagada));
    mano.raiz.rotateZ(this.alabeo + agacha * 0.05 - cerca * 0.08);
    influir(mano.mano, 0, aprieta);
    mano.raiz.visible = mano.sube > 0.02;
  }

  /** La izquierda: lo último que hizo falta. */
  private izquierda(dt: number, ahora: number, manos: Conjunto): void {
    const { grabadora, jugador } = this.juego.ctx;
    const escondido = jugador.refugio !== null;
    const mide = grabadora.midiendo !== null;
    this.auricular = escondido || mide ? null : this.elAuricular();
    const golpea = ahora - this.golpeo < GOLPE.espera && !escondido && !this.auricular;
    const cosa = this.juego.ctx.nivel.sueltos?.llevo ?? null;
    if (cosa) this.coge = COGE[cosa.tipo];
    // Medir pide la mano: no sigo llevando la puerta. Y el teléfono, lo mismo.
    if (escondido || mide || this.auricular) this.agarre = null;
    const alcanza = this.auricular !== null || !golpea && (this.seguir(ahora, dt) || this.retiene || ahora - this.alcanzo < (cosa && this.gesto === 'toma' ? COGIDO : DURA[this.gesto])) && !escondido;
    if (grabadora.midiendo) {
      this.midio = ahora;
      this.apartamento = grabadora.midiendo.apartamento;
    }
    if (mide !== this.media) {
      this.media = mide;
      this.oprime = ahora;
      const cinta = !mide && grabadora.progresoMedicion >= 1 ? this.juego.ctx.piso.transcripciones[this.apartamento] : undefined;
      this.oyeHasta = cinta ? ahora + OYE_LA_CINTA + cinta[cinta.length - 1].t : -99;
    }
    if (this.corre > 0.3) this.oyeHasta = -99;
    const lleva = !golpea && !alcanza && !escondido && grabadora.enMano && (mide || ahora - this.midio < DESPUES_DE_MEDIR || ahora < this.oyeHasta || this.opciones.grabadora);
    // Con las dos manos libres de lo demás: la hoja que leo, o lo que recogí.
    // Lo que acabo de coger ya viene en el puño.
    this.trae = alcanza && this.gesto === 'toma' && cosa !== null;
    const sostiene = this.leia || (cosa !== null && !escondido && !golpea && !alcanza && !lleva);
    this.carga = this.trae ? 1 : hacia(this.carga, cosa && sostiene && !this.leia ? 1 : 0, cosa && sostiene ? 9 : 22, dt);
    const duena: Cual | null = golpea ? 'golpe' : alcanza || sostiene ? 'alcanza' : lleva ? 'grabadora' : null;
    const { golpe, alcanza: abierta, grabadora: cinta } = manos;
    // Sin «movimiento de cabeza» no: es un vaivén de adorno.
    const bracea = !duena && !escondido && this.corre > 0.3 && this.quieto === 1 && cinta.sube < 0.06;
    // El que toca sale de abajo y ya cae: el juego responde al pulsar, y la mano no puede llegar tarde.
    golpe.sube = hacia(golpe.sube, golpea ? 1 : 0, golpea ? 52 : duena ? 26 : 5.5, dt);
    abierta.sube = hacia(abierta.sube, alcanza || sostiene || bracea ? 1 : 0, alcanza ? 46 : sostiene ? 9 : duena ? 26 : 6.5, dt);
    // La grabadora espera a que la mano vuelva vacía.
    const libre = golpe.sube < 0.06 && abierta.sube < 0.06;
    cinta.sube = hacia(cinta.sube, lleva && libre ? 1 : 0, lleva && libre ? 6.5 : duena ? 30 : 7.5, dt);
    this.nudillos(golpe, ahora - this.golpeo, golpea);
    if (bracea) this.bracear(abierta, dt);
    else if (sostiene && !alcanza && !golpea) this.sostener(abierta, dt);
    else this.alcanzarCuadro(abierta, ahora - this.alcanzo, alcanza, dt);
    this.cinta(cinta, ahora, mide);
    // Nunca dos izquierdas: manda la más arriba.
    let manda = cinta;
    for (const l of [golpe, abierta]) if (l.sube > manda.sube) manda = l;
    for (const l of [cinta, golpe, abierta]) l.raiz.visible = l === manda && l.sube > 0.02;
    this.relevar(manda.raiz.visible ? manda : null, dt);
    this.enLaPalma(abierta, cosa);
  }

  /** Llevo algo, o leo: la mano cerrada, quieta en su sitio, con el vaivén del cuerpo. */
  private sostener(mano: Lado, dt: number): void {
    const { p, vaiven, corre, agacha, cerca, lee } = this;
    const abajo = 1 - mano.sube;
    p.copy(LLEVA.sitio).add(vaiven);
    p.x += -corre * CORRIENDO.x - agacha * AGACHADO.x * 0.5 - cerca * PEGADO.x;
    p.y += corre * CORRIENDO.y + agacha * AGACHADO.y + cerca * PEGADO.y;
    p.z += corre * CORRIENDO.z + agacha * AGACHADO.z + cerca * PEGADO.z - Math.sin(this.fase) * 0.017 * corre * this.quieto;
    // El brazo atrás: sube junto a la cabeza y, con toda la fuerza, no se queda quieto del todo.
    const atras = this.juego.ctx.nivel.sueltos?.impulso ?? 0;
    p.addScaledVector(ATRAS.va, atras);
    p.y += Math.sin(this.antes * 31) * 0.0016 * atras * atras * this.quieto;
    p.multiply(this.escala);
    if (lee > 0.001) p.lerp(this.lectura.borde('izquierdo', this.juego.ctx.camara, this.v).add(HOJA.sitio), suave(lee));
    // De donde venga (de tomar algo, de una puerta), va; no salta.
    if (this.llega) this.lugar.copy(p);
    else this.lugar.lerp(p, 1 - Math.exp(-(atras > 0 ? 24 : 16) * dt));
    this.llega = false;
    this.echa = hacia(this.echa, atras, 22, dt);
    mano.raiz.position.set(this.lugar.x - abajo * 0.1, this.lugar.y - abajo * 0.32, this.lugar.z + abajo * 0.14);
    const { giro } = LLEVA;
    const k = suave(lee);
    mano.raiz.rotation.set(MathUtils.lerp(giro.x, HOJA.giro.x, k) + abajo * 0.5 + this.cabeceo + this.echa * ATRAS.muneca, MathUtils.lerp(giro.y, HOJA.giro.y, k), MathUtils.lerp(giro.z, HOJA.giro.z, k) - this.alabeo, 'YXZ');
    this.vuelta = hacia(this.vuelta, MathUtils.lerp(LLEVA.antebrazo, HOJA.antebrazo, k), 14, dt);
    mano.raiz.rotateOnAxis(ANTEBRAZO, this.vuelta);
    this.puno = hacia(this.puno, MathUtils.lerp(this.coge.puno, HOJA.puno, k), 18, dt);
    this.pinza = 0;
    influir(mano.mano, 0, this.puno);
    influir(mano.mano, 1, 0);
    if (mano.llave) mano.llave.visible = false;
  }

  /** Corriendo, la mano libre sube y baja al revés que la de la linterna. */
  private bracear(mano: Lado, dt: number): void {
    const { p, vaiven } = this;
    const abajo = 1 - mano.sube;
    const s = -Math.sin(this.fase) * this.corre;
    p.copy(BRACEA.sitio).addScaledVector(BRACEA.va, s).add(vaiven).multiply(this.escala);
    if (this.llega) this.lugar.copy(p);
    else this.lugar.lerp(p, 1 - Math.exp(-22 * dt));
    this.llega = false;
    mano.raiz.position.set(this.lugar.x - abajo * 0.08, this.lugar.y - abajo * 0.26, this.lugar.z + abajo * 0.12);
    const { giro } = BRACEA;
    mano.raiz.rotation.set(giro.x + s * 0.28 + abajo * 0.4 + this.cabeceo, giro.y, giro.z - this.alabeo, 'YXZ');
    this.vuelta = hacia(this.vuelta, BRACEA.antebrazo, 14, dt);
    mano.raiz.rotateOnAxis(ANTEBRAZO, this.vuelta);
    this.puno = hacia(this.puno, BRACEA.puno, 14, dt);
    this.pinza = 0;
    influir(mano.mano, 0, this.puno);
    influir(mano.mano, 1, 0);
    if (mano.llave) mano.llave.visible = false;
  }

  /** Lo que va en la palma: lo que llevo (mientras lo sostengo) o lo que acabo de recoger (hasta que la mano baja). */
  private enLaPalma(mano: Lado, cosa: Suelto | null): void {
    const { camara } = this.juego.ctx;
    const { p, v, q, carga } = this;
    if (this.prenda.children.length > 0) {
      if (!mano.raiz.visible || this.gesto !== 'toma' || cosa) this.sinPrenda();
      this.prenda.position.copy(PRENDA.sitio).applyQuaternion(mano.raiz.quaternion).add(mano.raiz.position);
      this.prenda.quaternion.copy(mano.raiz.quaternion);
    }
    if (!cosa) return;
    // En otra cosa, guardada: no se queda flotando.
    cosa.raiz.visible = carga > 0.03;
    const { sitio, alto } = this.coge;
    q.copy(mano.raiz.quaternion).multiply(BOCA);
    p.copy(sitio).applyQuaternion(mano.raiz.quaternion).add(mano.raiz.position).add(v.set(0, cosa.clase.alto / 2 - alto, 0).applyQuaternion(q));
    p.y -= (1 - carga) * 0.35;
    cosa.llevar(p.applyQuaternion(camara.quaternion).add(camara.position), q.premultiply(camara.quaternion));
  }

  /** El auricular que no está en su horquilla. Con las manos a la vista voy a escuchar con la izquierda: la derecha lleva la linterna. */
  private elAuricular(): Object3D | null {
    let suyo: Object3D | null = null;
    for (const t of this.juego.ctx.nivel.telefonos) {
      t.oreja = 'izquierda';
      // De vuelta a la horquilla, solo mientras la tenga delante: colgar de espaldas no me tuerce el brazo.
      if (t.enMano && (t.descolgado || this.aCamara(t.enMano.getWorldPosition(this.p)).z < -0.12)) suyo ??= t.enMano;
    }
    return suyo;
  }

  /** Cambió la mano que se ve: la nueva sale de donde estaba la otra y se va a su sitio, en vez de aparecer en él. */
  private relevar(ahora: Lado | null, dt: number): void {
    if (!ahora || !this.vista) this.arrastre.set(0, 0, 0);
    else if (ahora !== this.vista) this.arrastre.copy(this.donde).sub(ahora.raiz.position);
    this.vista = ahora;
    if (!ahora) return;
    this.arrastre.multiplyScalar(Math.exp(-RELEVO * dt));
    this.donde.copy(ahora.raiz.position.add(this.arrastre));
  }

  private suelta = 1;
  private nudillos(mano: Lado, desde: number, golpea: boolean): void {
    const cae = desde < GOLPE.cae ? desde / GOLPE.cae : Math.max(0, 1 - (desde - GOLPE.cae) / GOLPE.vuelve);
    const contacto = suave(cae);
    const lejos = 1 - contacto;
    const abajo = 1 - mano.sube;
    this.suelta = golpea ? 0 : 1 - mano.sube;
    const { p, toca, vaiven } = this;
    p.set(toca.x - abajo * 0.12 + vaiven.x * 0.5, toca.y - lejos * 0.018 - abajo * 0.28 + vaiven.y * 0.5, toca.z + lejos * LISTA.atras + abajo * 0.2);
    this.colocar(mano, p);
    mano.raiz.rotation.set(lejos * LISTA.muneca + abajo * 0.5, 0.1 - abajo * 0.2, 0);
    influir(mano.mano, 0, this.suelta);
  }

  /** La mano abierta. El gesto empieza donde ya sonó y va con lo que se mueve; al soltarlo se baja desde ahí. */
  private alcanzarCuadro(mano: Lado, desde: number, alcanza: boolean, dt: number): void {
    const { gesto, p, vaiven, agarre } = this;
    this.habla = hacia(this.habla, this.auricular ? 1 : 0, this.auricular ? 16 : 30, dt);
    if (this.auricular) return this.sostenerAuricular(mano, this.auricular, dt);
    const t = Math.max(0, desde);
    const va = suave(t / DURA[gesto]);
    const abajo = 1 - mano.sube;
    if (this.hayPunto) this.aCamara(agarre ? agarre.punto(p) : p.copy(this.punto));
    else p.set(-0.09, -0.13, -0.56);
    // Más lejos que el brazo, en la misma línea en que lo veo: la mano queda encima de lo que toca.
    if (p.z < ALCANZA.lejos) p.multiplyScalar(ALCANZA.lejos / p.z);
    p.set(MathUtils.clamp(p.x - 0.06, ALCANZA.izq - (agarre ? 0.1 : 0), ALCANZA.der), MathUtils.clamp(p.y + 0.12, ALCANZA.abajo, ALCANZA.arriba), MathUtils.clamp(p.z + 0.1, ALCANZA.lejos, ALCANZA.cerca));
    // Lo que de verdad se mueve ya la lleva: el ademán, solo un poco.
    const ademan = agarre ? 0.35 : 1;
    let cabeceo = 0.18;
    let vuelta = agarre ? MathUtils.clamp(agarre.vuelta() * 0.6, -0.8, 0.8) : 0;
    let agarra = 0;
    const llave = gesto === 'abre';
    if (gesto === 'empuja') {
      // La palma contra la hoja, y la hoja se va.
      p.z -= va * 0.12 * ademan;
      cabeceo = 0.62 - va * 0.25;
    } else if (gesto === 'tira') {
      agarra = suave(t / 0.07);
      p.z += va * 0.13 * ademan;
      p.y -= va * 0.02;
    } else if (gesto === 'toma') {
      agarra = suave((t - 0.04) / 0.12);
      if (this.trae) {
        // El pulgar arriba, como lo voy a llevar.
        agarra = this.coge.puno;
        vuelta = LLEVA.antebrazo;
      } else {
        p.z += va * 0.1;
        p.y -= 0.03 + va * 0.05;
      }
      cabeceo = 0.02;
    } else if (gesto === 'forcejea') {
      // El pomo no cede: dos sacudidas cortas. (En la cerradura de la calle, mientras dure.)
      agarra = suave(t / 0.07);
      const sacude = Math.sin(t * 27) * (this.retiene ? 0.5 : Math.max(0, 1 - t / DURA.forcejea));
      vuelta = sacude * 0.17;
      p.z += Math.abs(sacude) * 0.006;
    } else if (gesto === 'lanza') {
      // Ya salió de la mano: de atrás hacia adelante, se abre, y el brazo cae por su propio peso. La muñeca no pasa de la horizontal:
      // con los dedos hacia abajo, el antebrazo quedaba a la altura de los ojos y la manga tapaba media pantalla.
      const sale = suave(t / 0.07);
      const cae = suave((t - 0.08) / 0.22);
      p.set(-0.2 + sale * 0.09, -0.02 - sale * 0.055 - cae * 0.13, -0.36 - sale * 0.22 + cae * 0.1);
      agarra = 0.9 - suave(t / 0.05) * 0.9 + cae * 0.3;
      cabeceo = 0.9 - sale * 0.52 - cae * 0.1;
      this.echa = 0;
    } else if (gesto === 'deja') {
      // Baja con ella, la suelta y vuelve vacía.
      agarra = 0.9 - suave((t - 0.12) / 0.1) * 0.9;
      p.y -= 0.03 + suave(t / 0.12) * 0.04;
      cabeceo = -0.15;
      vuelta = LLEVA.antebrazo * (1 - suave((t - 0.16) / 0.2));
    } else {
      // Entra con el pulgar arriba, y gira.
      p.z -= suave(t / 0.12) * 0.022;
      vuelta = 1.15 - suave((t - 0.14) / 0.42) * 0.85;
    }
    // De un gesto a otro con la mano ya arriba, va; no salta. Y al soltar se queda donde iba.
    if (this.llega) this.lugar.copy(p);
    else if (alcanza) this.lugar.lerp(p, 1 - Math.exp(-MUDA * dt));
    if (alcanza) this.llega = false;
    p.copy(this.lugar);
    this.colocar(mano, p.set(p.x - abajo * 0.15 + vaiven.x * 0.5, p.y - abajo * 0.3 + vaiven.y * 0.5, p.z + abajo * 0.2));
    this.vuelta = alcanza && mano.sube > 0.5 && !llave ? vuelta : hacia(this.vuelta, alcanza ? vuelta : 0, llave && t < 0.1 ? 60 : 14, dt);
    mano.raiz.rotation.set(cabeceo + abajo * 0.45, 0.06 - abajo * 0.2, 0);
    // Gira el antebrazo sobre sí mismo, no el brazo entero.
    mano.raiz.rotateOnAxis(ANTEBRAZO, this.vuelta);
    // Se cierra al llegar y se abre al irse: nunca salta de una forma a la otra.
    this.puno = hacia(this.puno, alcanza ? agarra : 0.35, alcanza ? 40 : 8, dt);
    this.pinza = llave && (alcanza || mano.sube > 0.05) ? 1 : hacia(this.pinza, 0, 30, dt);
    influir(mano.mano, 0, this.puno * (1 - this.pinza));
    influir(mano.mano, 1, this.pinza);
    if (mano.llave) mano.llave.visible = this.pinza > 0.9;
  }

  /** La mano va donde vaya el auricular: de la horquilla a la oreja, y de vuelta. */
  private sostenerAuricular(mano: Lado, auricular: Object3D, dt: number): void {
    const { p, e, habla } = this;
    const abajo = 1 - mano.sube;
    this.aCamara(auricular.getWorldPosition(p));
    // Más lejos que el brazo, en la misma línea en que lo veo.
    if (p.z < ALCANZA.lejos) p.multiplyScalar(ALCANZA.lejos / p.z);
    p.add(AURICULAR.sitio);
    this.lugar.copy(p);
    this.llega = false;
    mano.raiz.position.set(p.x - abajo * 0.12, p.y - abajo * 0.24, p.z + abajo * 0.12);
    e.copy(AURICULAR.giro);
    mano.raiz.rotation.set(e.x * habla + 0.18 * (1 - habla), e.y * habla, e.z * habla, 'YXZ');
    this.vuelta = hacia(this.vuelta, AURICULAR.antebrazo, 16, dt);
    mano.raiz.rotateOnAxis(ANTEBRAZO, this.vuelta);
    this.puno = hacia(this.puno, 0.95, 40, dt);
    this.pinza = 0;
    influir(mano.mano, 0, this.puno);
    influir(mano.mano, 1, 0);
    if (mano.llave) mano.llave.visible = false;
  }
  private vuelta = 0;
  /** Cuánto está echada atrás la muñeca para lanzar. */
  private echa = 0;
  private puno = 0;
  private pinza = 0;

  /** La grabadora: sale de abajo girando, y al medir la sostengo quieta, un poco más arriba (es lo que pide la medición). */
  private cinta(mano: Lado, ahora: number, mide: boolean): void {
    const { p, e, vaiven, corre, agacha, cerca } = this;
    const guarda = 1 - mano.sube;
    const arco = Math.sin(Math.PI * guarda);
    const firme = mide ? 0.35 : 1;
    p.copy(GRABADORA).addScaledVector(vaiven, firme);
    p.x += -guarda * 0.05 - arco * 0.022 - corre * CORRIENDO.x - agacha * AGACHADO.x * 0.5 - cerca * PEGADO.x;
    p.y += -guarda * 0.32 + corre * CORRIENDO.y + agacha * AGACHADO.y + cerca * PEGADO.y + (mide ? 0.008 : 0);
    p.z += guarda * 0.06 + corre * CORRIENDO.z + agacha * AGACHADO.z + cerca * PEGADO.z - Math.sin(this.fase) * 0.017 * corre * this.quieto;
    this.colocar(mano, p);
    e.copy(GIRO_GRABADORA);
    e.x += -guarda * 0.95 + this.cabeceo * firme;
    e.y -= guarda * 0.35;
    e.z += guarda * 0.42 - this.alabeo * firme;
    mano.raiz.rotation.copy(e);
    // El pulgar oprime al empezar y al terminar.
    const desde = ahora - this.oprime;
    influir(mano.mano, 0, suave(desde / 0.05) * suave((0.34 - desde) / 0.2));
    this.luz.roja.value = mide ? (Math.sin(ahora * 7) > -0.3 ? 2.6 : 0.4) : 0.25;
  }

}

/** Cómo sostengo la hoja: la palma detrás de su borde, con los dedos por dentro. */
const HOJA = { sitio: new Vector3(0.07, 0, 0.02), giro: new Euler(0.9, -0.1, 0, 'YXZ'), antebrazo: 1, puno: 0.5 };

const ADELANTE = new Vector3(0, 0, -1);
const DERECHO = new Quaternion();
/** Hacia el codo, en la mano que alcanza (ya reflejada). */
const ANTEBRAZO = new Vector3(-0.27, -0.37, 0.89).normalize();

/** Una copia de algo, centrada y del tamaño de una mano, con un poco de la luz que devuelve el cuarto. La malla sigue siendo del nivel. */
function enMiniatura(modelo: Object3D, cabe: number): Group {
  const copia = modelo.clone();
  copia.position.set(0, 0, 0);
  copia.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    alFrente(o, () => true);
    const material = (m.material as MeshStandardMaterial).clone();
    // Sin mapa: el mismo sombreador que ya estaba, sin compilar nada en este momento.
    material.emissive?.copy(material.color).multiplyScalar(0.12).addScalar(0.012);
    m.material = material;
  });
  const caja = new Box3().setFromObject(copia);
  const largo = caja.getSize(new Vector3());
  const grupo = new Group();
  grupo.add(copia);
  copia.position.sub(caja.getCenter(new Vector3()));
  grupo.scale.setScalar(Math.min(1, cabe / Math.max(largo.x, largo.y, largo.z, 0.001)));
  return grupo;
}

/** Una malla que se dibuja en la franja de las manos mientras `si` diga que sí: por delante de todo, sin meterse en nada. */
function alFrente(o: Object3D, si: () => boolean): void {
  if (!(o as Mesh).isMesh) return;
  o.castShadow = false;
  o.onBeforeRender = (r: WebGLRenderer) => void (si() && r.getContext().depthRange(0, FRANJA));
  o.onAfterRender = (r: WebGLRenderer) => void (si() && r.getContext().depthRange(0, 1));
}

/** Engancho algo justo antes de cada dibujo, sin quitar lo que hubiera. Lo que devuelvo lo desengancha y deja lo de antes. */
function antesDeDibujar(escena: Scene, hacer: () => void): () => void {
  const antes = escena.onBeforeRender;
  let puesto = true;
  const mio: Scene['onBeforeRender'] = (...a) => {
    antes.apply(escena, a);
    if (puesto) hacer();
  };
  escena.onBeforeRender = mio;
  return () => {
    puesto = false;
    // Si alguien se enganchó encima, no le quito lo suyo: lo mío ya no hace nada.
    if (escena.onBeforeRender === mio) escena.onBeforeRender = antes;
  };
}
