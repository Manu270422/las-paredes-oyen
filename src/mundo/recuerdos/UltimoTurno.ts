// Aquí está EL ÚLTIMO TURNO (M28): un registro de visitas con salidas que nadie firmó. Quien entraba dejaba su documento en la
// portería y lo recogía al salir; hay documentos que siguen ahí. Con el lapicero puedo firmar esas salidas, una por una.
//
// - Firmar es un momento, como abrir una cerradura: si me aparto, el renglón queda a medias y hay que empezarlo otra vez.
// - Cada salida firmada se cumple: el documento ya no está, y unos pasos salen de al lado mío, cruzan y siguen del otro lado de la
//   puerta, que no se abre. Cada quien camina a su manera. No son un ruido del mundo: a ella ni la traen ni la distraen.
// - Cuando no falta nadie, queda el portero. Con su salida la silla se corre y su lámpara deja de titilar, y así se queda.
// - Si ella toma cuerpo, o empieza algo que va primero, me callo: lo firmado, firmado está (la bandera ya quedó).
// Nada de esto hace falta para la historia, ni abre la salida, ni cambia el final. Lo que se sigue escribiendo está en el documento.
import { BoxGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, type Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from '../../config/ConfiguracionJuego';
import { nuevoGesto } from '../../interaccion/Gesto';
import { crearZonaToque, vincular, type Interactuable } from '../../interaccion/Interactuable';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { GRADOS } from '../../utilidades/Matematicas';
import type { DefTurno, DefVisita } from '../datos/TiposMapa';
import type { Lampara } from '../Lampara';
import type { Mueble } from '../Muebles';
import type { Calma, PiezasRecuerdos, Recuerdo } from './Recuerdos';
import { otroVaPrimero } from './Turno';

const ALCANCE = 1.7;
/** Lo que tarda una firma (s), y cuánto me puedo mover sin soltarla (m). */
const FIRMA = 2.4;
const FIRMA_PORTERO = 3.4;
const SUELTA = 0.75;
/** De la firma al primer paso (s): lo bastante para levantar la cabeza. */
const ANTES = 1.5;
/** El largo de un paso (m) y los que se oyen ya del otro lado. */
const PASO = 0.74;
const AFUERA = 5;
/** La lámpara se cae este rato (s): cuando vuelve, el documento ya no está. */
const PARPADEO = 0.5;
const APAGON = 1.1;

type Fase = 'quieto' | 'firma' | 'sale' | 'entrega';

/** Un punto del camino: dónde pisa y si ya es del otro lado. */
interface Pisada {
  readonly x: number;
  readonly z: number;
  readonly afuera: boolean;
}

function coloreada(g: BoxGeometry | CylinderGeometry, color: number): BoxGeometry | CylinderGeometry {
  const c = new Color(color);
  const n = g.attributes.position.count;
  const colores = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) colores.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new Float32BufferAttribute(colores, 3));
  return g;
}

export class UltimoTurno implements Recuerdo, Interactuable {
  readonly id = 'turno';
  readonly objeto = new Group();
  readonly objetos: readonly Object3D[];
  readonly interactuables = [this];
  readonly activo = true;
  private readonly lapicero: Mesh;
  /** Uno por visita, en el mismo orden. */
  private readonly documentos: Mesh[] = [];
  private readonly lampara: Lampara;
  private readonly silla: Mueble;
  private readonly pisadas: readonly Pisada[];
  private fase: Fase = 'quieto';
  private reloj = 0;
  private quien: DefVisita | null = null;
  private firmoDesde = { x: 0, z: 0 };
  private siguiente = 0;
  private hecho = 0;
  private aviso = false;
  private puede = false;

  constructor(
    private readonly def: DefTurno,
    { muebles, lamparas }: PiezasRecuerdos,
  ) {
    const silla = muebles.find((m) => m.id === def.silla);
    const lampara = lamparas.find((l) => l.id === def.lampara);
    if (!silla || !lampara) throw new Error(`El último turno nombra "${def.silla}" y "${def.lampara}", y no están en el mapa.`);
    this.silla = silla;
    this.lampara = lampara;
    const C = CONFIG.celda;
    const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
    const cuerpo = coloreada(new CylinderGeometry(0.0042, 0.0042, 0.125, 8), 0x1c2a55);
    const punta = coloreada(new CylinderGeometry(0.0042, 0.0008, 0.014, 8).translate(0, -0.0695, 0), 0x8d8a80);
    const tapa = coloreada(new CylinderGeometry(0.0048, 0.0048, 0.03, 8).translate(0, 0.055, 0), 0x0d1226);
    this.lapicero = new Mesh(mergeGeometries([cuerpo, punta, tapa]), material);
    for (const g of [cuerpo, punta, tapa]) g.dispose();
    this.objeto.position.set(def.x * C, def.altura, def.y * C);
    this.objeto.rotation.y = def.rot * GRADOS;
    this.objeto.add(this.lapicero, crearZonaToque(0.18));
    vincular(this.objeto, this);
    // Los documentos: la cartulina, la foto y dos renglones.
    const partes = [coloreada(new BoxGeometry(0.086, 0.0014, 0.054), 0xa89f82), coloreada(new BoxGeometry(0.022, 0.0016, 0.03).translate(-0.027, 0, 0.004), 0x3a322a), ...[-0.012, 0.001, 0.014].map((z) => coloreada(new BoxGeometry(0.042, 0.0016, 0.004).translate(0.014, 0, z), 0x5a5344))];
    const ficha = mergeGeometries(partes);
    for (const g of partes) g.dispose();
    def.salen.forEach((_, i) => {
      const d = new Mesh(ficha, material);
      const giro = (def.rot + [8, -13, 27][i % 3]) * GRADOS;
      d.position.set(def.documentos.x * C + 0.012 * Math.sin(i * 4), def.altura + 0.001 + i * 0.0016, def.documentos.y * C + (i - 1) * 0.1);
      d.rotation.y = giro;
      d.receiveShadow = true;
      this.documentos.push(d);
    });
    this.objetos = [this.objeto, ...this.documentos];
    this.pisadas = this.andar(def.camino.map(([x, y]) => ({ x: x * C, z: y * C })));
    this.posarLapicero(0);
  }

  /** El camino, paso a paso; y unos cuantos más, del otro lado, en la misma dirección. */
  private andar(puntos: readonly { x: number; z: number }[]): Pisada[] {
    const salida: Pisada[] = [];
    let sobra = 0;
    let ultimo = { x: 0, z: 1 };
    for (let i = 0; i + 1 < puntos.length; i++) {
      const [a, b] = [puntos[i], puntos[i + 1]];
      const largo = Math.hypot(b.x - a.x, b.z - a.z);
      ultimo = { x: (b.x - a.x) / largo, z: (b.z - a.z) / largo };
      let t = sobra;
      for (; t < largo; t += PASO) salida.push({ x: a.x + ultimo.x * t, z: a.z + ultimo.z * t, afuera: false });
      sobra = t - largo;
    }
    const fin = puntos[puntos.length - 1];
    for (let i = 1; i <= AFUERA; i++) salida.push({ x: fin.x + ultimo.x * PASO * i, z: fin.z + ultimo.z * PASO * i, afuera: true });
    return salida;
  }

  /** Alguien está saliendo: lo demás (y el citófono) espera. */
  get sonando(): boolean {
    return this.fase === 'sale' || this.fase === 'entrega';
  }

  /** ¿Va por la mitad de una firma? (Para las pruebas.) */
  get firmando(): boolean {
    return this.fase === 'firma';
  }

  /** De quién es la salida que sigue; null: ya salieron todos. */
  private falta(ctx: ContextoJuego): DefVisita | null {
    return this.def.salen.find((v) => !ctx.progreso.tiene(v.bandera)) ?? null;
  }

  private terminado(ctx: ContextoJuego): boolean {
    return ctx.progreso.tiene(this.def.entrega.bandera);
  }

  enfocable(ctx: ContextoJuego): boolean {
    return this.puede && this.fase === 'quieto' && !ctx.grabadora.midiendo && ctx.progreso.tiene(this.def.desde) && !this.terminado(ctx) && ctx.camara.position.distanceTo(this.objeto.position) < ALCANCE;
  }

  texto(ctx: ContextoJuego): string {
    return this.falta(ctx)?.firmar ?? this.def.entrega.firmar;
  }

  interactuar(ctx: ContextoJuego): void {
    if (ctx.entidad.fisica || otroVaPrimero(ctx)) return ctx.bus.emit('subtitulo', { texto: this.def.dice.ahora, duracion: 2.4 });
    this.quien = this.falta(ctx);
    this.fase = 'firma';
    this.reloj = 0;
    this.firmoDesde = { x: ctx.jugador.posicion.x, z: ctx.jugador.posicion.z };
    const { x, y, z } = this.objeto.position;
    ctx.audio.reproducir('papel', { posicion: { x, y, z }, volumen: 0.4, tono: 1.35, decorativo: true });
    ctx.bus.emit('ruido', { x, z, intensidad: CONFIG.ruido.mueble.lento, origen: 'jugador', causa: 'mueble', mano: nuevoGesto() });
    ctx.bus.emit('subtitulo', { texto: this.def.lee.firma, duracion: 2, tipo: 'efecto' });
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    this.puede = calma.hay || this.fase !== 'quieto';
    if (this.aviso && calma.hay) {
      this.aviso = false;
      ctx.bus.emit('subtitulo', { texto: this.def.dice.falta, duracion: 4 });
    }
    if (this.fase === 'quieto') return;
    this.reloj += dt;
    if (this.fase === 'firma') return this.firmar(ctx);
    if (!calma.seOye || otroVaPrimero(ctx)) return this.callar();
    if (this.fase === 'sale') this.salir(ctx, calma);
    else this.entregar(ctx, calma);
  }

  private firmar(ctx: ContextoJuego): void {
    const { x, z } = ctx.jugador.posicion;
    const dura = this.quien ? FIRMA : FIRMA_PORTERO;
    if (ctx.entidad.fisica || otroVaPrimero(ctx)) return this.callar();
    if (Math.hypot(x - this.firmoDesde.x, z - this.firmoDesde.z) > SUELTA) {
      ctx.bus.emit('subtitulo', { texto: this.def.lee.suelta, duracion: 2.4 });
      return this.callar();
    }
    this.posarLapicero(this.reloj / dura);
    if (this.reloj < dura) return;
    this.posarLapicero(0);
    if (this.quien) ctx.progreso.marcarSilencioso(this.quien.bandera);
    // Entregado el turno, avisa: el piso puede guardar ahí la partida (puntosControl).
    else ctx.progreso.marcar(this.def.entrega.bandera);
    this.fase = this.quien ? 'sale' : 'entrega';
    this.reloj = -ANTES;
    this.siguiente = this.hecho = 0;
  }

  /** El lapicero, acostado al lado; o en la mano, recorriendo el renglón (0..1). */
  private posarLapicero(t: number): void {
    const l = this.lapicero;
    if (t <= 0 || t >= 1) {
      l.position.set(0.035, 0.006, 0.05);
      l.rotation.set(Math.PI / 2, 0, 0.5);
      return;
    }
    const entra = Math.min(1, t * 6, (1 - t) * 6);
    l.position.set(-0.07 + t * 0.12 + 0.004 * Math.sin(t * 90), 0.03 + 0.045 * entra, 0.02 + 0.006 * Math.sin(t * 61));
    l.rotation.set(0.5 * entra, 0, -0.6 + 0.09 * Math.sin(t * 75));
  }

  /** La lámpara se cae un momento, si todavía alumbra. */
  private bajarLuz(cuanto: number | null): void {
    if (this.lampara.estado !== 'apagada' && this.lampara.estado !== 'rota') this.lampara.mando = cuanto;
  }

  private salir(ctx: ContextoJuego, calma: Calma): void {
    const quien = this.quien!;
    if (this.reloj < 0) return;
    if (this.hecho === 0) {
      this.hecho = 1;
      calma.gastar();
      this.bajarLuz(0.03);
      const p = this.pisadas[0];
      ctx.bus.emit('sonido-relevante', { descripcion: quien.suena, x: p.x, z: p.z });
      ctx.jugador.sumarEstres(0.12);
    }
    if (this.hecho === 1 && this.reloj >= PARPADEO) {
      this.hecho = 2;
      this.documentos[this.def.salen.indexOf(quien)].visible = false;
      this.bajarLuz(null);
    }
    while (this.siguiente < this.pisadas.length && this.reloj >= this.siguiente * quien.cada) this.pisar(ctx, quien, this.siguiente++);
    if (this.siguiente < this.pisadas.length || this.reloj < this.pisadas.length * quien.cada + 0.9) return;
    if (quien === this.def.salen[0]) ctx.bus.emit('subtitulo', { texto: this.def.dice.primera, duracion: 3.4 });
    this.callar();
  }

  private pisar(ctx: ContextoJuego, quien: DefVisita, i: number): void {
    const { x, z, afuera } = this.pisadas[i];
    const lejos = afuera ? 0.55 ** (i - (this.pisadas.length - AFUERA) + 1) : 1;
    // Un pie y el otro no suenan igual.
    const tono = quien.tono * (i % 2 ? 0.96 : 1.03);
    ctx.audio.reproducir(quien.sonido, { posicion: { x, y: 0.05, z }, volumen: quien.volumen * lejos, tono, variacion: 0.03, reverb: 0.55, distanciaReferencia: 3, dentroPared: afuera, decorativo: true });
    if (quien.lleva && i % 2 === 0) ctx.audio.reproducir(quien.lleva.sonido, { posicion: { x, y: 0.7, z }, volumen: quien.lleva.volumen * lejos, tono: quien.lleva.tono, variacion: 0.08, reverb: 0.5, distanciaReferencia: 3, dentroPared: afuera, decorativo: true });
    if (i === this.pisadas.length - AFUERA) ctx.bus.emit('sonido-relevante', { descripcion: this.def.lee.sale, x, z });
  }

  /** El portero: la silla, la luz, las llaves en la puerta; y un renglón que no voy a firmar. */
  private entregar(ctx: ContextoJuego, calma: Calma): void {
    const { entrega } = this.def;
    const pasos: ReadonlyArray<readonly [number, () => void]> = [
      [0, () => {
        calma.gastar();
        this.bajarLuz(0.02);
        const { x, z } = this.silla.objeto.position;
        ctx.audio.reproducir('crujido_madera', { posicion: { x, y: 0.4, z }, volumen: 0.8, reverb: 0.35, decorativo: true });
        ctx.bus.emit('sonido-relevante', { descripcion: entrega.lee.silla, x, z });
        ctx.jugador.sumarEstres(0.15);
      }],
      [APAGON, () => {
        this.correrSilla();
        for (const d of this.documentos) d.visible = false;
        this.lampara.mando = null;
        ctx.nivel.aplicarLuzDe(entrega.bandera);
      }],
      [APAGON + 1.6, () => {
        const p = this.pisadas[this.pisadas.length - AFUERA - 1];
        ctx.audio.reproducir('llave', { posicion: { x: p.x, y: 1, z: p.z }, volumen: 0.7, tono: 0.9, reverb: 0.6, distanciaReferencia: 4, decorativo: true });
        ctx.bus.emit('sonido-relevante', { descripcion: entrega.lee.llaves, x: p.x, z: p.z });
      }],
      [APAGON + 3.8, () => ctx.bus.emit('subtitulo', { texto: entrega.dice[0], duracion: 3.6 })],
      [APAGON + 8, () => ctx.bus.emit('subtitulo', { texto: entrega.dice[1], duracion: 3.8 })],
    ];
    while (this.hecho < pasos.length && this.reloj >= pasos[this.hecho][0]) pasos[this.hecho++][1]();
    if (this.hecho >= pasos.length) this.callar();
  }

  /** Como la deja quien se levanta: un poco atrás y de medio lado. */
  private correrSilla(): void {
    // Desde donde la puso el mapa: correrla dos veces no la lleva más lejos.
    this.silla.restablecer();
    const { objeto } = this.silla;
    const { dx, dy, giro } = this.def.corrida;
    objeto.position.x += dx * CONFIG.celda;
    objeto.position.z += dy * CONFIG.celda;
    objeto.rotation.y += giro * GRADOS;
    this.silla.recalcularCaja();
  }

  /** Se acabó, o algo va primero. Lo firmado queda como si se hubiera oído entero. */
  private callar(): void {
    if (this.fase === 'sale' && this.quien) this.documentos[this.def.salen.indexOf(this.quien)].visible = false;
    if (this.lampara.mando !== null && this.sonando) this.lampara.mando = null;
    if (this.fase === 'entrega' && this.hecho < 2) {
      this.correrSilla();
      for (const d of this.documentos) d.visible = false;
      // Fija y prendida, aunque yo la hubiera apagado: igual que si se oye entero y que al volver a cargar (CX-40).
      this.lampara.fijarEstado('encendida');
    }
    this.fase = 'quieto';
    this.quien = null;
    this.posarLapicero(0);
  }

  /** Lo acabo de leer: al cerrarlo, caigo en la cuenta. */
  alBandera(nombre: string, ctx: ContextoJuego): void {
    if (nombre === this.def.desde && this.falta(ctx)) this.aviso = true;
  }

  restablecer(ctx: ContextoJuego): void {
    this.fase = 'quieto';
    this.quien = null;
    this.aviso = this.puede = false;
    this.posarLapicero(0);
    const fin = this.terminado(ctx);
    this.def.salen.forEach((v, i) => (this.documentos[i].visible = !fin && !ctx.progreso.tiene(v.bandera)));
    if (fin) this.correrSilla();
  }

  /** Modo creador: firmo ya la siguiente, o la del portero (como si ya hubieran salido todos). */
  apurar(ctx: ContextoJuego, cual = 'firma'): void {
    ctx.progreso.marcarSilencioso(this.def.desde);
    if (cual === 'entrega') for (const v of this.def.salen) ctx.progreso.marcarSilencioso(v.bandera);
    this.callar();
    this.quien = this.falta(ctx);
    this.fase = 'firma';
    this.reloj = 0;
    this.firmoDesde = { x: ctx.jugador.posicion.x, z: ctx.jugador.posicion.z };
  }
}
