// Aquí está la canica (M25). El piso del cuarto está vencido: ruede hacia donde ruede, termina siempre contra el mismo muro.
// La primera vez rueda sola, y casi siempre sin nadie en el cuarto. Después se puede empujar. A quien se queda jugando con
// ella, una vez, se la devuelven. Y la próxima que llega al muro ya no suena el toque: pasa por debajo del guardaescoba y se
// la oye caer por dentro.
//
// No estorba, no abre nada y no hace falta. Empujarla hace un poco de ruido de verdad; lo que rueda solo, no: ella no viene
// por algo que el jugador no hizo.
import { BufferAttribute, Color, Group, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3 } from 'three';
import type { FuenteSonido } from '../../audio/FuenteSonido';
import { CONFIG } from '../../config/ConfiguracionJuego';
import { crearZonaToque, vincular, type Interactuable } from '../../interaccion/Interactuable';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { aleatorioDecorado } from '../../utilidades/Aleatorio';
import { limitar } from '../../utilidades/Matematicas';
import type { DefCanica, DefHabitacion, DefMapa } from '../datos/TiposMapa';
import { ejesCara } from '../Desgaste';
import { enVista } from './Mirada';
import type { Calma, Recuerdo } from './Recuerdos';

const RADIO = 0.0135;
/** Un dedo la manda así de rápido (m/s); al tocar algo devuelve esto. */
const EMPUJON = 1.5;
const REBOTE = 0.34;
/** Lo que la baja el piso y lo que la frena rodar (m/s², y por segundo). El hundimiento está frente al muro y tiene este ancho (m). */
const CUESTA = 0.24;
const ROCE = 0.05;
const ARRASTRE = 0.42;
const HOYO = 0.9;
/** Rozando el guardaescoba pierde el resto: mucho, ya en el fondo; casi nada, si todavía va hacia él. */
const ROCE_MURO: [number, number] = [1.6, 0.3];
const PASO = 0.012;
/** El guardaescoba (m) y lo que mide una baldosa: en cada junta, un golpecito. */
const ZOCALO = 0.014;
const BALDOSA = 0.308;

/** Hasta que rueda sola (s, en el apartamento y en calma). */
const ESPERA: [number, number] = [14, 34];
/** Quieta contra el muro, antes de que la devuelvan (s). Los empujones que hacen falta, y dónde tengo que estar (m). */
const PIENSA: [number, number] = [8, 15];
const EMPUJONES = 2;
const DE_LEJOS: [number, number] = [1.1, 3.4];
/** Se detiene a esta distancia de mí (m), después de subir con esta cuesta en contra (m/s²). */
const A_MIS_PIES = 0.36;
const SUBE = 0.6;
const ALCANCE = 1.95;
const RUIDO = 0.16;

type Fase = 'quieta' | 'rueda' | 'sube' | 'ida';

/** Vidrio verde botella con una veta blanca y otra roja, torcidas: girando se ve que gira. */
function canica(): Mesh {
  const g = new SphereGeometry(RADIO, 26, 18);
  const p = g.getAttribute('position');
  const colores = new Float32Array(p.count * 3);
  const [vidrio, blanca, roja, c] = [new Color(0x1d5a4c), new Color(0xe9e4d2), new Color(0xa3241a), new Color()];
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)) + (p.getY(i) / RADIO) * 1.5;
    const veta = Math.cos(a * 2);
    c.copy(vidrio);
    if (veta > 0.72) c.copy(Math.cos(a) > 0 ? blanca : roja);
    c.toArray(colores, i * 3);
  }
  g.setAttribute('color', new BufferAttribute(colores, 3));
  return new Mesh(g, new MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.05 }));
}

export class CanicaQueVuelve implements Recuerdo, Interactuable {
  readonly id = 'canica';
  readonly objeto = new Group();
  readonly objetos = [this.objeto];
  readonly interactuables = [this];
  fase: Fase = 'quieta';
  /** Las veces que la empujé (las que cuentan para que vuelva). */
  empujones = 0;
  private readonly bola = canica();
  private readonly cuarto: DefHabitacion;
  /** Donde termina siempre; hacia dónde da ese muro y qué es ir a lo largo de él. */
  private readonly fondo: Vector3;
  private readonly afuera: Vector3;
  private readonly alLado: Vector3;
  private readonly v = new Vector3();
  private readonly eje = new Vector3();
  private readonly giro = new Quaternion();
  private readonly punto = new Vector3();
  private suena: FuenteSonido | null = null;
  /** Lo último que programé (la caída por dentro del muro). */
  private caida: FuenteSonido[] = [];
  private baldosa = '';
  private falta = 0;
  private toque = 0;
  /** Ya rodó una vez: desde ahí se la ve y se la puede tocar. */
  private salio = false;
  /** La siguiente vez que llegue al muro, no se queda. */
  private seVa = false;
  private subida: { readonly de: Vector3; readonly a: Vector3; readonly dura: number; t: number } | null = null;
  private pienso: { texto: string; falta: number } | null = null;
  private dicho = false;
  /** Se la puede oír; y, si además nadie tiene la palabra, puede pasar lo que no debería. */
  private seOye = false;
  private quieto = false;

  constructor(
    private readonly def: DefCanica,
    mapa: DefMapa,
  ) {
    const cuarto = mapa.habitaciones.find((h) => h.id === def.cuarto);
    if (!cuarto) throw new Error(`La canica nombra el cuarto "${def.cuarto}", que no está en el mapa.`);
    this.cuarto = cuarto;
    const { n, derecha } = ejesCara(def.fondo.cara);
    this.afuera = n;
    this.alLado = derecha;
    this.fondo = new Vector3(def.fondo.x * CONFIG.celda, RADIO, def.fondo.y * CONFIG.celda).addScaledVector(n, RADIO + ZOCALO);
    this.objeto.add(this.bola, crearZonaToque(0.17));
    vincular(this.objeto, this);
    this.poner(def.x * CONFIG.celda, def.y * CONFIG.celda);
  }

  get activo(): boolean {
    return this.salio && this.fase !== 'ida';
  }

  enfocable(ctx: ContextoJuego): boolean {
    return this.fase !== 'sube' && !ctx.grabadora.midiendo && ctx.camara.position.distanceTo(this.objeto.position) < ALCANCE + 0.4;
  }

  texto(): string {
    return this.def.empujar;
  }

  /** La mando hacia donde miro. */
  interactuar(ctx: ContextoJuego): void {
    const yaw = ctx.jugador.yaw;
    this.v.set(-Math.sin(yaw), 0, -Math.cos(yaw)).multiplyScalar(EMPUJON);
    this.fase = 'rueda';
    this.subida = null;
    this.empujones++;
    this.seVa = ctx.progreso.tiene('recuerdo:canica_vuelve');
    this.tocar(ctx, 0.28, 1.12, true);
    const { x, z } = this.objeto.position;
    ctx.bus.emit('ruido', { x, z, intensidad: RUIDO, origen: 'jugador', causa: 'otro' });
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    this.seOye = calma.seOye;
    this.quieto = calma.quieto;
    this.pensar(dt, ctx, calma);
    if (this.fase === 'ida') return;
    if (this.fase === 'rueda') this.rodar(dt, ctx, calma);
    else if (this.fase === 'sube') this.subir(dt, ctx);
    else this.esperar(dt, ctx, calma);
    this.sonar(ctx);
  }

  // --- Quieta ---
  private esperar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    const p = ctx.progreso;
    const j = ctx.jugador.posicion;
    const donde = ctx.nivel.habitacionEn(j.x, j.z);
    if (!this.salio) {
      // Rueda sola: estoy en el apartamento, y no mirando debajo de donde está.
      if (!p.tiene(this.def.desde) || !calma.hay || !donde?.apartamento || donde.apartamento !== this.cuarto.apartamento) return;
      this.falta -= dt;
      if (this.falta > 0 || !calma.turno || enVista(ctx, this.objeto.position, 0.05)) return;
      this.arrancar(ctx, calma);
      return;
    }
    if (p.tiene('recuerdo:canica_vuelve') || this.empujones < EMPUJONES || donde?.id !== this.cuarto.id) return;
    this.falta -= dt;
    if (this.falta > 0 || !calma.puedeContestar) return;
    this.devolver(ctx, calma);
  }

  private arrancar(ctx: ContextoJuego, calma: Calma): void {
    this.salio = true;
    this.fase = 'rueda';
    this.v.copy(this.fondo).sub(this.objeto.position).setY(0).setLength(0.34);
    ctx.progreso.marcarSilencioso('recuerdo:canica');
    calma.gastar();
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.suena, x: this.objeto.position.x, z: this.objeto.position.z });
    ctx.jugador.sumarEstres(0.12);
  }

  /** Alguien la empuja de vuelta: cuesta arriba, y se queda donde el piso no la dejaría quedarse. */
  private devolver(ctx: ContextoJuego, calma: Calma): void {
    const de = this.objeto.position;
    const a = this.punto.set(ctx.jugador.posicion.x, RADIO, ctx.jugador.posicion.z);
    const d = Math.hypot(a.x - de.x, a.z - de.z);
    if (d < DE_LEJOS[0] || d > DE_LEJOS[1]) return;
    a.lerp(de, A_MIS_PIES / d).setY(RADIO);
    if (!this.libre(de, a)) return;
    this.fase = 'sube';
    this.subida = { de: de.clone(), a: a.clone(), dura: Math.sqrt((2 * (d - A_MIS_PIES)) / SUBE), t: 0 };
    ctx.progreso.marcarSilencioso('recuerdo:canica_vuelve');
    calma.gastar();
    this.tocar(ctx, 0.35, 0.86);
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.suena, x: de.x, z: de.z });
    ctx.jugador.sumarEstres(0.2);
  }

  private subir(dt: number, ctx: ContextoJuego): void {
    const s = this.subida;
    if (!s) return;
    s.t = Math.min(s.dura, s.t + dt);
    const u = 1 - (1 - s.t / s.dura) ** 2;
    this.v.copy(s.a).sub(s.de).multiplyScalar((2 * (1 - s.t / s.dura)) / s.dura);
    this.mover(ctx, s.de.x + (s.a.x - s.de.x) * u, s.de.z + (s.a.z - s.de.z) * u);
    if (s.t < s.dura) return;
    this.fase = 'quieta';
    this.subida = null;
    this.v.set(0, 0, 0);
    if (this.quieto) this.pienso = { texto: this.def.dice.devuelta, falta: 1.1 };
  }

  // --- Rodando ---
  private rodar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    let { x, z } = this.objeto.position;
    for (let queda = dt; queda > 0 && this.fase === 'rueda'; queda -= PASO) {
      const h = Math.min(PASO, queda);
      const [haciaX, haciaZ] = [this.fondo.x - x, this.fondo.z - z];
      const lado = haciaX * this.alLado.x + haciaZ * this.alLado.z;
      const lejos = -(haciaX * this.afuera.x + haciaZ * this.afuera.z);
      // El hundimiento: primero la lleva frente a las rayas; ahí, cuesta abajo hasta el muro.
      const baja = CUESTA * (0.2 + 0.8 * Math.exp(-((lado / HOYO) ** 2)));
      const lleva = CUESTA * limitar(lado / 0.2, -1, 1);
      this.v.x += (this.alLado.x * lleva - this.afuera.x * baja) * h;
      this.v.z += (this.alLado.z * lleva - this.afuera.z * baja) * h;
      const rapidez = Math.hypot(this.v.x, this.v.z);
      const pegada = lejos < 0.004;
      let frena = Math.max(0, 1 - (ROCE * h) / Math.max(rapidez, 1e-4) - ARRASTRE * h);
      if (pegada) frena *= Math.exp(-ROCE_MURO[Math.abs(lado) < 0.3 ? 0 : 1] * h);
      this.v.multiplyScalar(frena);
      x += this.v.x * h;
      z += this.v.z * h;
      [x, z] = this.rebotar(ctx, x, z);
      if (pegada && Math.abs(lado) < 0.06 && rapidez < 0.05) {
        this.objeto.position.set(x, RADIO, z);
        this.quedarse(calma);
        return;
      }
    }
    if (this.fase === 'rueda') this.mover(ctx, x, z);
  }

  /** Contra los muros del cuarto y lo que hay en el piso. Devuelve dónde queda. */
  private rebotar(ctx: ContextoJuego, x: number, z: number): [number, number] {
    const C = CONFIG.celda;
    const r = this.cuarto;
    const m = RADIO + ZOCALO;
    const [x0, x1, z0, z1] = [r.x0 * C + m, (r.x1 + 1) * C - m, r.y0 * C + m, (r.y1 + 1) * C - m];
    if (x < x0 || x > x1) [x, this.v.x] = [limitar(x, x0, x1), this.chocar(ctx, x, z, this.v.x, this.afuera.x !== 0)];
    if (z < z0 || z > z1) [z, this.v.z] = [limitar(z, z0, z1), this.chocar(ctx, x, z, this.v.z, this.afuera.z !== 0)];
    for (const [ax, ay, bx, by] of this.def.estorban ?? []) {
      const [ox0, oz0, ox1, oz1] = [ax * C - RADIO, ay * C - RADIO, bx * C + RADIO, by * C + RADIO];
      if (x <= ox0 || x >= ox1 || z <= oz0 || z >= oz1) continue;
      // Sale por el lado más cercano.
      const [dx, dz] = [x - ox0 < ox1 - x ? ox0 - x : ox1 - x, z - oz0 < oz1 - z ? oz0 - z : oz1 - z];
      if (Math.abs(dx) < Math.abs(dz)) [x, this.v.x] = [x + dx, this.chocar(ctx, x, z, this.v.x, false)];
      else [z, this.v.z] = [z + dz, this.chocar(ctx, x, z, this.v.z, false)];
    }
    return [x, z];
  }

  /** Lo que queda de la velocidad al chocar, y cómo suena. En el muro del fondo, la última vez, no suena: se va. */
  private chocar(ctx: ContextoJuego, x: number, z: number, v: number, enElFondo: boolean): number {
    if (enElFondo && this.seVa && this.quieto && Math.hypot(this.fondo.x - x, this.fondo.z - z) < 0.6) {
      this.irse(ctx);
      return 0;
    }
    const golpe = Math.abs(v);
    if (golpe > 0.05) this.tocar(ctx, limitar(golpe * 1.3, 0.16, 1), 1);
    return -v * REBOTE;
  }

  private quedarse(calma: Calma): void {
    this.fase = 'quieta';
    this.v.set(0, 0, 0);
    this.falta = aleatorioDecorado(PIENSA[0], PIENSA[1]);
    if (this.dicho || this.empujones === 0 || !calma.hay) return;
    this.dicho = true;
    this.pienso = { texto: this.def.dice.siempre, falta: 0.8 };
  }

  /** Pasa por debajo del guardaescoba. Lo demás solo se oye. */
  private irse(ctx: ContextoJuego): void {
    this.fase = 'ida';
    this.v.set(0, 0, 0);
    this.objeto.visible = false;
    this.callar();
    ctx.progreso.marcarSilencioso('recuerdo:canica_ida');
    const { x, z } = this.fondo;
    [0.75, 1.3, 1.68, 1.95, 2.14].forEach((retraso, i) => {
      const golpe = ctx.audio.reproducir('canica_toca', { posicion: { x: x - this.afuera.x * 0.3, y: 0.1 - i * 0.55, z: z - this.afuera.z * 0.3 }, dentroPared: true, volumen: 0.95 - i * 0.13, tono: 0.86 - i * 0.05, retraso, reverb: 0.6, decorativo: true });
      if (golpe) this.caida.push(golpe);
    });
    ctx.bus.emit('sonido-relevante', { descripcion: this.def.cae, x, z });
    ctx.director.ocurrio();
    ctx.jugador.sumarEstres(0.18);
  }

  // --- Lo que se oye y se ve ---
  private mover(ctx: ContextoJuego, x: number, z: number): void {
    const o = this.objeto.position;
    const [dx, dz] = [x - o.x, z - o.z];
    const d = Math.hypot(dx, dz);
    if (d > 1e-6) {
      this.eje.set(dz / d, 0, -dx / d);
      this.bola.quaternion.premultiply(this.giro.setFromAxisAngle(this.eje, d / RADIO));
    }
    this.poner(x, z);
    const baldosa = `${Math.floor(x / BALDOSA)},${Math.floor(z / BALDOSA)}`;
    const rapidez = Math.hypot(this.v.x, this.v.z);
    if (this.baldosa && baldosa !== this.baldosa && rapidez > 0.12) this.tocar(ctx, Math.min(0.3, rapidez * 0.24), 1.35);
    this.baldosa = baldosa;
  }

  private poner(x: number, z: number): void {
    this.objeto.position.set(x, RADIO, z);
    this.objeto.updateMatrixWorld(true);
  }

  private tocar(ctx: ContextoJuego, volumen: number, tono: number, siempre = this.seOye): void {
    const { ahora } = ctx.programador;
    if (!siempre || (ahora - this.toque < 0.05 && ahora >= this.toque)) return;
    this.toque = ahora;
    const { x, y, z } = this.objeto.position;
    ctx.audio.reproducir('canica_toca', { posicion: { x, y, z }, volumen, tono, variacion: 0.05, reverb: 0.45, distanciaReferencia: 1.5, decorativo: true });
  }

  private sonar(ctx: ContextoJuego): void {
    const rapidez = this.fase === 'rueda' || this.fase === 'sube' ? Math.hypot(this.v.x, this.v.z) : 0;
    // Con ella afuera, midiendo o en una escena, rueda callada.
    if (rapidez < 0.02 || !this.seOye) return this.callar();
    const { x, y, z } = this.objeto.position;
    const volumen = 1.15 * Math.min(1, rapidez / 0.8) ** 0.7;
    const tono = 0.62 + Math.min(1.5, rapidez) * 0.5;
    if (!this.suena || this.suena.terminada) {
      this.suena = ctx.audio.reproducir('canica_rueda', { posicion: { x, y, z }, bucle: true, volumen, tono, variacion: 0, reverb: 0.4, distanciaReferencia: 1.4, decorativo: true });
      return;
    }
    this.suena.moverA(x, y, z);
    this.suena.fijarVolumen(volumen, 0.05);
    this.suena.fijarTono(tono);
  }

  private callar(): void {
    this.suena?.detener(0.06);
    this.suena = null;
  }

  private pensar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    if (!this.pienso || !calma.despejado) return;
    this.pienso.falta -= dt;
    if (this.pienso.falta > 0) return;
    ctx.bus.emit('subtitulo', { texto: this.pienso.texto, duracion: 3.2 });
    this.pienso = null;
  }

  /** Nada en el piso entre un punto y otro. */
  private libre(a: Vector3, b: Vector3): boolean {
    const C = CONFIG.celda;
    for (let i = 0; i <= 12; i++) {
      const [x, z] = [(a.x + ((b.x - a.x) * i) / 12) / C, (a.z + ((b.z - a.z) * i) / 12) / C];
      if (this.def.estorban?.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && z > y0 && z < y1)) return false;
    }
    return true;
  }

  restablecer(ctx: ContextoJuego): void {
    const p = ctx.progreso;
    this.callar();
    for (const g of this.caida) g.detener(0.05);
    this.caida = [];
    this.pienso = this.subida = null;
    this.v.set(0, 0, 0);
    this.salio = p.tiene('recuerdo:canica');
    this.fase = p.tiene('recuerdo:canica_ida') ? 'ida' : 'quieta';
    this.objeto.visible = this.fase !== 'ida';
    this.seVa = false;
    this.empujones = 0;
    // Lo que ya pensé no lo repito al cargar.
    this.dicho = p.tiene('recuerdo:canica_vuelve');
    this.baldosa = '';
    this.falta = aleatorioDecorado(ESPERA[0], ESPERA[1]);
    if (this.salio) this.poner(this.fondo.x, this.fondo.z);
    else this.poner(this.def.x * CONFIG.celda, this.def.y * CONFIG.celda);
  }

  destruir(): void {
    this.callar();
  }

  /** `cual`: 'rueda' (por defecto), 'vuelve' o 'cae' (la próxima vez que la empuje). */
  apurar(ctx: ContextoJuego, cual?: string): void {
    this.falta = 0;
    if (cual === 'vuelve') this.empujones = EMPUJONES;
    if (cual && cual !== 'rueda' && !this.salio) {
      this.salio = true;
      ctx.progreso.marcarSilencioso('recuerdo:canica');
      this.poner(this.fondo.x, this.fondo.z);
    }
  }
}
