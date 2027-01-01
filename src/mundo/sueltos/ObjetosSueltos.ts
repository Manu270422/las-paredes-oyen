// Aquí están los OBJETOS SUELTOS del piso (M31 como prototipo de F8; M39, de verdad): botellas y latas que suenan si las rozo, que puedo
// recoger con la mano izquierda, llevar, dejar en el piso sin ruido o lanzar para que El Inquilino vaya a ver qué fue.
//
// Lo que los hace justos, y de este juego:
// - No son armas. Lanzárselos a él no lo hiere ni lo espanta: le dice dónde estoy.
// - Suenan ELLOS, no yo: el ruido sale de donde caen, con la escala de siempre (`origen: 'entorno'`). Él viene a ver; no me caza por eso.
// - Una botella se rompe y no vuelve, y los pedazos crujen si alguien los pisa: él también. Una lata suena menos y se recoge otra vez.
// - A él también le estorban: si tiene cuerpo y pasa por encima, los tumba, y ese aviso es para mí.
// - Lanzar es la misma acción que el señuelo (G, X o el botón de la cinta) mientras lleve algo: ni una tecla ni un botón más.
// No se guardan: al cargar una partida, morir o volver a un piso, lo del mapa está otra vez en su sitio.
import { Euler, Group, Quaternion, Vector3, type LatheGeometry, type Mesh, type MeshStandardMaterial, type WebGLRenderer } from 'three';
import { novedadesActivas } from '../../config/Novedades';
import { CONFIG } from '../../config/ConfiguracionJuego';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { ICONOS } from '../../ui/Iconos';
import { t } from '../../i18n/Idioma';
import { resolverCirculo, type CajaColision } from '../Colisiones';
import type { DefSuelto, TipoSuelto } from '../datos/TiposMapa';
import type { Mueble } from '../Muebles';
import type { Nivel } from '../Nivel';
import { SonidosSueltos } from './SonidosSueltos';
import { modeloSuelto, Suelto, TUMBA, type Dueno, type Paso } from './Suelto';
import { Vidrios } from './Vidrios';

/** A él, que arrastra un pie, se le caen casi siempre (m/s). El ancho de su cuerpo a la altura del piso (m). */
const EL_TUMBA = 0.5;
const SU_PIE = 0.26;
/** Cómo sale de la mano (m/s): hacia donde miro, y un poco hacia arriba. */
const FUERZA = 6.6;
const ARRIBA = 1.5;
/** Pisar vidrio: caminando se oye más que un paso; agachado, casi como un paso agachado. */
const CRUJE = { fuerte: 0.46, suave: 0.14 };
/** Entre lanzar una cosa y recoger otra (s): que un toque doble no recoja lo que acabo de dejar. */
const DESPUES = 0.35;
/** Se dibuja, en la mano, en la misma franja de profundidad que las manos: no se mete en las paredes. */
const FRANJA = 0.02;
/** Lo que se explica una vez por partida abierta. */
const PISTA = 'Con {senuelo} lo lanzas: suena donde cae. Agachado, lo dejas en el piso sin ruido.';

type Modelos = Partial<Record<TipoSuelto, { geometria: LatheGeometry; material: MeshStandardMaterial }>>;

export class ObjetosSueltos implements Dueno {
  readonly grupo = new Group();
  /** Lo que tengo en la mano izquierda. */
  llevo: Suelto | null = null;
  private readonly todos: Suelto[] = [];
  private modelos: Modelos = {};
  private vidrios: Vidrios | null = null;
  private suyos: SonidosSueltos | null = null;
  private numero = 0;
  private libreDesde = 0;
  private readonly mio = new Vector3();
  private readonly suyo = new Vector3();
  private ctx: ContextoJuego | null = null;
  private explicado = false;
  private readonly altos = new WeakMap<Mueble, number>();
  /** Dónde se ve lo que llevo si no hay manos a la vista (marco de la cámara, m). */
  private readonly sinManos = { sitio: new Vector3(-0.2, -0.2, -0.42), giro: new Quaternion().setFromEuler(new Euler(-0.35, 0, -0.22)) };
  private readonly v = new Vector3();
  private readonly q = new Quaternion();

  constructor(private readonly nivel: Nivel, private readonly defs: readonly DefSuelto[]) {
    this.grupo.name = 'sueltos';
    this.poblar();
  }

  /** Los del mapa, si se está jugando con lo nuevo (config/Novedades.ts). Si no, ninguno: ni escondidos. */
  private poblar(): void {
    const hay = novedadesActivas();
    if (hay === this.todos.some((s) => s.sitio)) return;
    if (!hay) return this.quitar((s) => s.sitio !== null);
    const C = CONFIG.celda;
    for (const d of this.defs) this.crear(d.tipo, { x: d.x * C, y: d.altura ?? 0, z: d.y * C });
  }

  // --- Dueno ---
  get sonidos(): SonidosSueltos {
    return (this.suyos ??= new SonidosSueltos(this.ctx!.audio as unknown as ConstructorParameters<typeof SonidosSueltos>[0]));
  }

  get tengoLaMano(): boolean {
    return this.llevo !== null || (this.ctx !== null && this.ctx.programador.ahora < this.libreDesde);
  }

  choca(x: number, y: number, z: number, radio: number, ctx: ContextoJuego): { nx: number; nz: number } | null {
    const cajas = ctx.nivel.cajasCercanas(x, z, 0.3).filter((c) => y - radio < this.alto(c) - 0.01);
    const p = { x, z };
    if (!resolverCirculo(p, radio, cajas)) return null;
    const d = Math.hypot(p.x - x, p.z - z) || 1;
    return { nx: (p.x - x) / d, nz: (p.z - z) / d };
  }

  suelo(x: number, y: number, z: number): number {
    let suelo = 0;
    for (const mueble of this.nivel.muebles) {
      const { caja } = mueble;
      if (!caja || x < caja.minX || x > caja.maxX || z < caja.minZ || z > caja.maxZ) continue;
      const alto = this.altoDe(mueble);
      if (alto < y && alto > suelo) suelo = alto;
    }
    return suelo;
  }

  /** Hasta dónde llega lo que ocupa esa caja (m). Un muro o una puerta, hasta el techo. */
  private alto(caja: CajaColision): number {
    const mueble = this.nivel.muebles.find((m) => m.caja === caja);
    return mueble ? this.altoDe(mueble) : Infinity;
  }

  private altoDe(m: Mueble): number {
    let alto = this.altos.get(m);
    if (alto !== undefined) return alto;
    alto = 0;
    m.objeto.updateWorldMatrix(true, true);
    m.objeto.traverse((o) => {
      const g = (o as Mesh).geometry;
      if (!g || o.name === 'zona-toque') return;
      if (!g.boundingBox) g.computeBoundingBox();
      alto = Math.max(alto!, this.v.copy(g.boundingBox!.max).applyMatrix4(o.matrixWorld).y);
    });
    this.altos.set(m, alto);
    return alto;
  }

  // --- Poner y quitar ---
  private crear(tipo: TipoSuelto, sitio: { x: number; y: number; z: number } | null): Suelto {
    const s = new Suelto(tipo, ++this.numero, (this.modelos[tipo] ??= modeloSuelto(tipo)), this, sitio);
    // En la mano va en la franja de las manos; en el mundo, como todo.
    s.malla.onBeforeRender = (r: WebGLRenderer) => void (s === this.llevo && r.getContext().depthRange(0, FRANJA));
    s.malla.onAfterRender = (r: WebGLRenderer) => void (s === this.llevo && r.getContext().depthRange(0, 1));
    this.todos.push(s);
    this.nivel.interactuables.push(s);
    this.grupo.add(s.raiz);
    return s;
  }

  /** Uno que no es del mapa (el panel del creador). Se va al cargar una partida o cambiar de piso. */
  agregar(tipo: TipoSuelto, x: number, z: number, ctx: ContextoJuego): Suelto {
    this.empezar(ctx);
    const s = this.crear(tipo, null);
    s.parar(x, 0, z);
    return s;
  }

  /** ¿Cabe uno ahí, sin tocar un muro ni un mueble, y sin estorbar en una puerta? */
  libre(x: number, z: number, ctx: ContextoJuego): boolean {
    const { rejilla } = ctx.nivel;
    const gx = rejilla.aCelda(x);
    const gy = rejilla.aCelda(z);
    return rejilla.esTransitable(gx, gy) && !rejilla.esPuerta(gx, gy) && !resolverCirculo({ x, z }, 0.082, ctx.nivel.cajasCercanas(x, z));
  }

  /** Quito los que no son del mapa. */
  quitarAgregados(): void {
    this.quitar((s) => s.sitio === null);
  }

  /** Quito los que digan, y suelto lo que ocupaban si no queda otro igual. */
  private quitar(cuales: (s: Suelto) => boolean): void {
    for (const s of this.todos.filter(cuales)) {
      s.callar();
      if (s === this.llevo) this.soltarMano();
      s.raiz.removeFromParent();
      this.todos.splice(this.todos.indexOf(s), 1);
      const i = this.nivel.interactuables.indexOf(s);
      if (i >= 0) this.nivel.interactuables.splice(i, 1);
    }
    for (const tipo of Object.keys(this.modelos) as TipoSuelto[]) {
      if (this.todos.some((s) => s.tipo === tipo)) continue;
      this.modelos[tipo]!.geometria.dispose();
      this.modelos[tipo]!.material.dispose();
      delete this.modelos[tipo];
    }
  }

  /** Todo en su sitio: al cargar, morir o llegar al piso. Y al prender o apagar lo nuevo en F8. */
  restablecer(ctx: ContextoJuego): void {
    this.empezar(ctx);
    this.quitarAgregados();
    this.soltarMano();
    this.vidrios?.limpiar();
    this.poblar();
    for (const s of this.todos) s.parar(s.sitio!.x, s.sitio!.y, s.sitio!.z);
  }

  private empezar(ctx: ContextoJuego): void {
    if (this.ctx === ctx) return;
    this.ctx = ctx;
    this.mio.copy(ctx.jugador.posicion);
    this.suyo.copy(ctx.entidad.posicion);
  }

  /** Me voy de este piso: lo que llevaba se queda. */
  destruir(): void {
    if (this.llevo) this.ctx?.bus.emit('subtitulo', { texto: this.llevo.tipo === 'botella' ? 'Dejas la botella atrás.' : 'Dejas la lata atrás.', duracion: 2 });
    this.soltarMano();
    for (const s of this.todos) s.callar();
    this.vidrios?.malla.dispose();
  }

  // --- La mano ---
  tomar(s: Suelto, ctx: ContextoJuego): void {
    if (this.llevo) return;
    const { x, y, z } = s.raiz.position;
    s.tomado();
    this.llevo = s;
    this.suenaMano(ctx, 0.3);
    ctx.bus.emit('suelto', { accion: 'toma', tipo: s.tipo, x, y, z });
    this.boton(ctx, true);
    if (!this.explicado) ctx.bus.emit('pista', { id: 'suelto', texto: PISTA });
    this.explicado = true;
  }

  private soltarMano(): void {
    this.llevo = null;
    if (this.ctx) this.boton(this.ctx, false);
  }

  private suenaMano(ctx: ContextoJuego, volumen: number): void {
    ctx.audio.reproducir('recoger', { bus: 'interfaz', volumen });
  }

  /** En pantalla táctil, el botón de la cinta dice lo que hace ahora. */
  private boton(ctx: ContextoJuego, lanza: boolean): void {
    const b = (ctx.entrada as { tactil?: { elemento: HTMLElement } } | undefined)?.tactil?.elemento.querySelector<HTMLElement>('.tactil__boton--senuelo');
    if (!b) return;
    b.innerHTML = lanza ? LANZAR : ICONOS.cinta;
    b.setAttribute('aria-label', t(lanza ? 'Lanzar' : 'Señuelo'));
    b.classList.toggle('tactil__boton--encendido', lanza);
  }

  /** La acción del señuelo, con algo en la mano. Devuelve si la gasté yo (si no llevo nada, es de la grabadora). */
  usar(ctx: ContextoJuego): boolean {
    const s = this.llevo;
    if (!s) return false;
    const { jugador, grabadora } = ctx;
    // Metido en un escondite o midiendo, no hay con qué.
    if (jugador.refugio || grabadora.midiendo) return true;
    if (jugador.agachado) this.dejar(s, ctx);
    else this.lanzar(s, ctx);
    return true;
  }

  private dejar(s: Suelto, ctx: ContextoJuego): void {
    const { x, y, z } = ctx.jugador.posicion;
    const { yaw } = ctx.jugador;
    // Delante; si ahí no cabe, un poco a los lados.
    for (const [d, giro] of [[0.62, 0], [0.5, 0], [0.4, 0], [0.5, 0.6], [0.5, -0.6], [0.45, 1.1], [0.45, -1.1]]) {
      const px = x - Math.sin(yaw + giro) * d;
      const pz = z - Math.cos(yaw + giro) * d;
      if (y > 0.05 || !this.libre(px, pz, ctx)) continue;
      this.soltarMano();
      this.libreDesde = ctx.programador.ahora + DESPUES;
      s.parar(px, 0, pz);
      this.sonidos.toque(s.clase.toque, s.raiz.position, 0.08, s.clase.tono * 1.2);
      ctx.bus.emit('suelto', { accion: 'deja', tipo: s.tipo, x: px, y: 0, z: pz });
      return;
    }
    ctx.bus.emit('subtitulo', { texto: 'Aquí no hay dónde dejarlo.', duracion: 1.6 });
  }

  private lanzar(s: Suelto, ctx: ContextoJuego): void {
    const { camara } = ctx;
    const mira = camara.getWorldDirection(new Vector3());
    // Sale de la mano; si ahí hay un muro, de donde estoy.
    const desde = new Vector3(-0.16, -0.04, -0.4).applyQuaternion(camara.quaternion).add(camara.position);
    if (this.choca(desde.x, desde.y, desde.z, s.clase.radio, ctx)) desde.copy(camara.position);
    this.soltarMano();
    this.libreDesde = ctx.programador.ahora + DESPUES;
    s.raiz.visible = true;
    s.lanzar(desde, mira.multiplyScalar(FUERZA).add(new Vector3(0, ARRIBA, 0)));
    ctx.audio.reproducir('tela', { bus: 'voz', volumen: 0.22, tono: 1.6 });
    ctx.bus.emit('suelto', { accion: 'lanza', tipo: s.tipo, x: desde.x, y: desde.y, z: desde.z });
  }

  // --- Cada cuadro ---
  actualizar(dt: number, ctx: ContextoJuego): void {
    this.empezar(ctx);
    if (this.todos.length === 0) return;
    this.suyos?.preparar();
    if (!this.suyos && this.todos.some((s) => s.raiz.visible)) this.sonidos.preparar();
    const { jugador, entidad } = ctx;
    const yo = this.andar(this.mio, jugador.posicion, dt);
    const ella = this.andar(this.suyo, entidad.posicion, dt);
    if (dt === 0) return;
    for (const s of this.todos) {
      if (s === this.llevo) {
        this.enMano(s, ctx);
        continue;
      }
      if (s.fase === 'roto' || !s.raiz.visible) continue;
      if (s.fase === 'aire') {
        this.volar(s, dt, ctx);
        continue;
      }
      const { x, z } = s.raiz.position;
      // Lo de un cuarto que no se alcanza a ver no se dibuja.
      s.malla.visible = this.nivel.cuartos.distancia(x, z) < Infinity;
      if (!jugador.refugio && jugador.posicion.y < 0.05) {
        const suena = s.tocar(jugador.posicion.x, jugador.posicion.z, CONFIG.radioJugador, yo, TUMBA, dt);
        // Suena el objeto, no yo: sin `mano` ni origen «jugador», él viene a ver qué fue, como con cualquier ruido del edificio.
        if (suena > 0) ctx.bus.emit('ruido', { x, z, intensidad: suena, origen: 'entorno', causa: 'otro' });
      }
      // Él lo tumba: no se oye a sí mismo (no hay `ruido`), pero yo sí, y quien juega sin sonido lo lee.
      if (entidad.fisica && s.tocar(entidad.posicion.x, entidad.posicion.z, SU_PIE, ella, EL_TUMBA, dt) >= s.clase.ruido.rueda) ctx.bus.emit('sonido-relevante', { descripcion: s.clase.rueda, x, z });
      s.actualizar(dt, ctx);
    }
    if (this.vidrios) this.pisarVidrio(this.vidrios, dt, ctx, yo, ella);
  }

  /** Dónde va lo que llevo. Con las manos a la vista, ellas lo acomodan después (jugador/manos). */
  private enMano(s: Suelto, ctx: ContextoJuego): void {
    s.raiz.visible = ctx.jugador.refugio === null;
    const { camara } = ctx;
    s.malla.visible = true;
    s.llevar(this.v.copy(this.sinManos.sitio).applyQuaternion(camara.quaternion).add(camara.position), this.q.copy(camara.quaternion).multiply(this.sinManos.giro));
  }

  private volar(s: Suelto, dt: number, ctx: ContextoJuego): void {
    const choque = s.volar(dt, ctx);
    if (!choque) return;
    const p = s.raiz.position;
    const { clase } = s;
    const primero = s.rebotes === 0;
    const fuerza = s.impulso;
    if (choque === 'ella') {
      // No la hiere: ahora sabe de dónde salió. Con sus reglas de siempre, según lo que esté haciendo.
      const j = ctx.jugador.posicion;
      ctx.bus.emit('ruido', { x: j.x, z: j.z, intensidad: 0.6, origen: 'jugador', causa: 'otro' });
    }
    if (clase.seRompe && fuerza > 2) {
      this.vidrios ??= this.crearVidrios(s);
      this.vidrios.romper(p, fuerza, this.suelo(p.x, p.y, p.z));
      this.sonidos.rotura(p);
      s.romper();
      this.sonar(s, clase.ruido.golpe, ctx);
      return;
    }
    // Cada golpe, la mitad que el de antes: el primero es el que llama.
    const suena = clase.ruido.golpe * 0.5 ** s.rebotes;
    this.sonidos.toque(clase.toque, p, Math.min(1, 0.35 + fuerza * 0.1) * 0.7 ** s.rebotes, clase.tono * (0.9 + Math.random() * 0.2));
    if (choque === 'piso') s.tocarPiso();
    else s.rebotes++;
    if (primero) this.sonar(s, suena, ctx);
    else if (suena > 0.12) ctx.bus.emit('ruido', { x: p.x, z: p.z, intensidad: suena, origen: 'entorno', causa: 'otro' });
  }

  private sonar(s: Suelto, intensidad: number, ctx: ContextoJuego): void {
    const { x, z } = s.raiz.position;
    ctx.bus.emit('ruido', { x, z, intensidad, origen: 'entorno', causa: 'otro' });
    ctx.bus.emit('sonido-relevante', { descripcion: s.clase.choca, x, z });
  }

  private crearVidrios(s: Suelto): Vidrios {
    const v = new Vidrios(s.malla.material as MeshStandardMaterial);
    this.grupo.add(v.malla);
    return v;
  }

  private pisarVidrio(vidrios: Vidrios, dt: number, ctx: ContextoJuego, yo: Paso, ella: Paso): void {
    vidrios.actualizar(dt);
    const { jugador, entidad } = ctx;
    const mio = !jugador.refugio && jugador.posicion.y < 0.05 ? vidrios.pisa(jugador.posicion.x, jugador.posicion.z, yo.v) : null;
    if (mio) {
      const fuerte = yo.v >= TUMBA;
      this.sonidos.crujido(mio, fuerte ? 0.7 : 0.2);
      // Esto sí lo hago yo, con los pies.
      ctx.bus.emit('ruido', { x: jugador.posicion.x, z: jugador.posicion.z, intensidad: fuerte ? CRUJE.fuerte : CRUJE.suave, origen: 'jugador', causa: 'paso' });
    }
    const suyo = entidad.fisica ? vidrios.pisa(entidad.posicion.x, entidad.posicion.z, ella.v) : null;
    if (suyo) {
      this.sonidos.crujido(suyo, 0.9);
      ctx.bus.emit('sonido-relevante', { descripcion: 'vidrio que cruje', x: suyo.x, z: suyo.z });
    }
  }

  /** A cuánto va alguien (m/s), por lo que se movió. Un salto (me teletransportan, ella sale del muro) no es andar. */
  private andar(antes: Vector3, ahora: Vector3, dt: number): Paso {
    if (dt === 0) return { x: 0, z: 0, v: 0 };
    const x = (ahora.x - antes.x) / dt;
    const z = (ahora.z - antes.z) / dt;
    antes.copy(ahora);
    const v = Math.hypot(x, z);
    return v > 8 ? { x: 0, z: 0, v: 0 } : { x, z, v };
  }
}

/** Una botella que sale volando. */
const LANZAR = /*@__PURE__*/ ICONOS.cinta.replace(/>.*<\/svg>/s, '><path d="M13.6 8.2l4.6-4.6 2.2 2.2-4.6 4.6"/><path d="M13.6 8.2l2.2 2.2-5.6 7.2a2 2 0 0 1-2.9.3l-1.2-1.2a2 2 0 0 1 .3-2.9z"/><path d="M3 9.5c1.6-2.6 4-4.4 7-5.3M3.4 5.2 3 9.5l4.2-.7"/></svg>');
