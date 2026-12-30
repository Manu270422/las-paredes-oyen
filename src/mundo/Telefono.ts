// Aquí está un teléfono de disco (M23). En reposo se puede levantar (no hay línea) y, sabiendo el truco, hacerlo sonar
// solo: se marca un número, se cuelga y al rato timbra. El guion del piso puede hacer que llame alguien.
// - Cada timbrazo es un ruido de verdad donde está el teléfono, con las reglas de los timbres del citófono: ella lo oye
//   si le llega, y va hacia allá. Por eso sirve de señuelo, y por eso contestar rápido importa.
// - Contestar calla el timbre. Mientras hablo con el auricular al oído sigo en mi sitio: puedo mirar, contener el aire,
//   colgar o irme. Si me alejo, el cordón no da más y el auricular se cae. No hay nada que me obligue a quedarme.
// - No abre, no cierra ni adelanta nada, y no se guarda: al cargar vuelve a estar colgado y callado.
// Quién llama y qué dice lo pone el guion; los textos propios del aparato vienen del mapa.
import { BufferGeometry, Float32BufferAttribute, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector3, type Object3D } from 'three';
import type { FuenteSonido } from '../audio/FuenteSonido';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { AccionTelefono } from '../nucleo/Eventos';
import { crearZonaToque, vincular, type Interactuable } from '../interaccion/Interactuable';
import { limitar, suavizar } from '../utilidades/Matematicas';
import type { DefTelefono } from './datos/TiposMapa';

/** Lo fuerte que timbra: como los timbres del citófono. */
export const RUIDO_TELEFONO = 0.8;
/** Marcar, y el auricular que se cae: ruidos míos, donde estoy. */
const RUIDO_DISCO = 0.15;
const RUIDO_CAIDA = 0.22;
/** Cada cuánto timbra (s). */
export const ENTRE_TIMBRAZOS = 4;
/** Cuántas veces suena cuando lo hago sonar yo, y cuánto tarda en empezar (s): el tiempo de irme de ahí. */
export const TIMBRAZOS_SENUELO = 5;
export const ANTES_DE_SONAR = 7;
/** Después de sonar, la línea da ocupado un rato (s): no es un botón para tenerla entretenida siempre. */
export const DESCANSO_LINEA = 50;
/** Hasta dónde da el cordón (m). */
export const LARGO_CORDON = 1.35;
/** Lo que tarda el auricular en llegar al oído o a la horquilla (s). */
const LEVANTAR = 0.45;
const SIN_TONO = '[No hay tono. Ni siquiera el soplo de la línea]';
/** Sin línea, cuelgo solo al rato (s). */
const SIN_LINEA = 4.2;

/** Dónde queda el auricular mientras escucho, respecto de mis ojos (m), y cómo está girado: pegado a una oreja (1: la derecha). */
const enElOido = (lado: 1 | -1) => {
  const x = new Vector3(0.16 * lado, 0.86, 0.48).normalize();
  const y = new Vector3(lado, -0.1, 0.25);
  y.addScaledVector(x, -y.dot(x)).normalize();
  const giro = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, new Vector3().crossVectors(x, y)));
  return { sitio: new Vector3(0.17 * lado, -0.085, -0.19), giro };
};
const DERECHO = enElOido(1);
const IZQUIERDO = enElOido(-1);
/** De dónde sale el cordón, en el aparato, y dónde entra al auricular (m). */
const SALIDA_CORDON = new Vector3(-0.055, 0.013, -0.1);
const ENTRADA_CORDON = new Vector3(-0.099, 0.002, 0);

export interface Llamada {
  /** Cuántas veces timbra antes de rendirse. */
  readonly timbrazos: number;
  alContestar(ctx: ContextoJuego): void;
  alIgnorar?(ctx: ContextoJuego): void;
  /** Colgué (o se me cayó el auricular). Lo que se oía por él se calla con `voz-cortada`, frase por frase. */
  alColgar?(ctx: ContextoJuego): void;
}

type Fase = 'reposo' | 'marcando' | 'esperando' | 'sonando' | 'descolgado';

/** El cordón de tela entre el aparato y mi mano: un tubo fino que cuelga y se mueve conmigo. */
class Cordon {
  readonly malla: Mesh;
  private static readonly TRAMOS = 18;
  private static readonly LADOS = 5;
  private readonly posiciones: Float32BufferAttribute;
  private readonly p = new Vector3();
  private readonly d = new Vector3();
  private readonly u = new Vector3();
  private readonly v = new Vector3();

  constructor() {
    const { TRAMOS, LADOS } = Cordon;
    const g = new BufferGeometry();
    this.posiciones = new Float32BufferAttribute(new Float32Array((TRAMOS + 1) * LADOS * 3), 3);
    g.setAttribute('position', this.posiciones);
    g.setAttribute('normal', new Float32BufferAttribute(new Float32Array((TRAMOS + 1) * LADOS * 3), 3));
    const indices: number[] = [];
    for (let i = 0; i < TRAMOS; i++)
      for (let k = 0; k < LADOS; k++) {
        const a = i * LADOS + k;
        const b = i * LADOS + ((k + 1) % LADOS);
        indices.push(a, b, a + LADOS, b, b + LADOS, a + LADOS);
      }
    g.setIndex(indices);
    this.malla = new Mesh(g, new MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.95 }));
    this.malla.frustumCulled = false;
    this.malla.visible = false;
  }

  tender(a: Vector3, b: Vector3): void {
    const { TRAMOS, LADOS } = Cordon;
    const { p, d, u, v, posiciones } = this;
    const normales = this.malla.geometry.getAttribute('normal');
    const cuelga = 0.32 * Math.max(0.15, 1 - a.distanceTo(b) / (LARGO_CORDON + 0.6));
    const punto = (t: number, destino: Vector3) => destino.lerpVectors(a, b, t).setY(a.y + (b.y - a.y) * t * t - Math.sin(Math.PI * t) * cuelga * 0.4);
    for (let i = 0; i <= TRAMOS; i++) {
      punto(Math.min(1, (i + 0.5) / TRAMOS), d).sub(punto(Math.max(0, (i - 0.5) / TRAMOS), p)).normalize();
      punto(i / TRAMOS, p);
      u.set(d.z, 0, -d.x);
      if (u.lengthSq() < 1e-6) u.set(1, 0, 0);
      u.normalize();
      v.crossVectors(d, u);
      for (let k = 0; k < LADOS; k++) {
        const ang = (k / LADOS) * Math.PI * 2;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        const n = i * LADOS + k;
        normales.setXYZ(n, u.x * c + v.x * s, u.y * c + v.y * s, u.z * c + v.z * s);
        posiciones.setXYZ(n, p.x + normales.getX(n) * 0.0026, p.y + normales.getY(n) * 0.0026, p.z + normales.getZ(n) * 0.0026);
      }
    }
    posiciones.needsUpdate = true;
    normales.needsUpdate = true;
  }
}

export class Telefono implements Interactuable {
  readonly objeto = new Group();
  readonly activo = true;
  /** Con qué oreja escucho. Con las manos a la vista, con la izquierda: la derecha lleva la linterna. */
  oreja: 'derecha' | 'izquierda' = 'derecha';
  /** Lo que hay al otro lado cuando lo hago sonar yo y además contesto (lo pone el guion). */
  alHacerloSonar: (() => Llamada) | null = null;

  private fase: Fase = 'reposo';
  private llamada: Llamada | null = null;
  private quedan = 0;
  private reloj = 0;
  private descanso = 0;
  /** Hasta dónde puedo irme ahora (m): si lo alcancé estirando el brazo, un paso más de donde estaba. */
  private tope = LARGO_CORDON;
  /** 0: en la horquilla; 1: en el oído. */
  private alzado = 0;
  private linea: FuenteSonido | null = null;
  private timbrazo: FuenteSonido | null = null;
  /** Lo que falta por marcar: a qué hora (s) gira y vuelve cada cifra. */
  private giros: Array<{ desde: number; vuelve: number; hasta: number; angulo: number }> = [];
  private pulsos: number[] = [];

  private auricular: Object3D | null = null;
  private disco: Object3D | null = null;
  private cordonQuieto: Object3D | null = null;
  private readonly cordon = new Cordon();
  private readonly lugar = new Vector3();
  private readonly giro = new Quaternion();
  private readonly giroDisco = new Quaternion();
  private readonly a = new Vector3();
  private readonly b = new Vector3();
  private readonly q = new Quaternion();
  private readonly q2 = new Quaternion();

  constructor(
    readonly id: string,
    private readonly aparato: Object3D,
    private readonly def: DefTelefono,
  ) {
    aparato.updateWorldMatrix(true, false);
    aparato.getWorldPosition(this.objeto.position);
    const zona = crearZonaToque(0.2);
    zona.position.y = 0.08;
    this.objeto.add(zona);
    vincular(this.objeto, this);
  }

  /** El cordón va suelto en el nivel (se tiende en coordenadas del mundo). */
  get suelto(): Object3D {
    return this.cordon.malla;
  }

  /** Llegó el modelo: sus piezas que se mueven. */
  ajustarAlModelo(encaje: Object3D): void {
    this.auricular = encaje.getObjectByName('telefono_auricular') ?? null;
    this.disco = encaje.getObjectByName('telefono_disco') ?? null;
    this.cordonQuieto = encaje.getObjectByName('telefono_cordon') ?? null;
    if (this.auricular) {
      this.lugar.copy(this.auricular.position);
      this.giro.copy(this.auricular.quaternion);
    }
    if (this.disco) this.giroDisco.copy(this.disco.quaternion);
  }

  /** Nadie lo está usando ni está sonando (una llamada puede entrar). */
  get libre(): boolean {
    return this.fase === 'reposo';
  }

  get sonando(): boolean {
    return this.fase === 'sonando';
  }

  get descolgado(): boolean {
    return this.fase === 'descolgado';
  }

  get discreto(): boolean {
    return this.fase === 'descolgado';
  }

  /** El auricular mientras no está en la horquilla: lo que mi mano sostiene, o lleva de vuelta. */
  get enMano(): Object3D | null {
    return this.alzado > 0 ? this.auricular : null;
  }

  enfocable(): boolean {
    return this.fase !== 'marcando' && this.fase !== 'esperando';
  }

  puntoInteraccion(destino: Vector3): Vector3 {
    return destino.copy(this.objeto.position).setY(this.objeto.position.y + 0.08);
  }

  texto(ctx: ContextoJuego): string {
    if (this.fase === 'sonando') return 'Contestar el teléfono';
    if (this.fase === 'descolgado') return 'Colgar';
    return this.conoceElTruco(ctx) ? this.def.marcar : 'Levantar el auricular';
  }

  private conoceElTruco(ctx: ContextoJuego): boolean {
    return ctx.progreso.tiene(`telefono:${this.id}`);
  }

  interactuar(ctx: ContextoJuego): void {
    if (this.fase === 'sonando') this.contestar(ctx);
    else if (this.fase === 'descolgado') this.colgar(ctx);
    else if (this.fase === 'reposo') {
      if (!this.conoceElTruco(ctx)) this.probar(ctx);
      else if (this.descanso > 0) {
        this.sonarAuricular(ctx, 0.4);
        ctx.bus.emit('subtitulo', { texto: '[Da ocupado]', duracion: 2, tipo: 'efecto' });
      } else this.marcar(ctx);
    }
  }

  /** Alguien llama. Devuelve false si ahora no puede sonar (quien llama puede volver a intentarlo). */
  llamar(ctx: ContextoJuego, llamada: Llamada): boolean {
    if (!this.libre) return false;
    this.llamada = llamada;
    this.fase = 'sonando';
    this.quedan = llamada.timbrazos;
    this.reloj = 0;
    this.avisar(ctx, 'llamada');
    return true;
  }

  /** La línea se corta del otro lado: queda el auricular en la mano, sin nada. */
  enmudecer(): void {
    this.linea?.detener(0.05);
    this.linea = null;
  }

  /** Deja de sonar (o ya no va a sonar) de golpe, sin que nadie haya contestado. Lo pide el guion. */
  callar(): void {
    if (this.fase !== 'sonando' && this.fase !== 'esperando' && this.fase !== 'marcando') return;
    this.fase = 'reposo';
    this.llamada = null;
    this.timbrazo?.detener(0.04);
    this.timbrazo = null;
    this.disco?.quaternion.copy(this.giroDisco);
  }

  colgar(ctx: ContextoJuego, seCae = false): void {
    if (this.fase !== 'descolgado') return;
    const llamada = this.llamada;
    this.llamada = null;
    this.fase = 'reposo';
    this.enmudecer();
    // Solo lo del auricular: en el cuarto puede estar sonando otra voz, y esa no se cuelga (CX-33).
    if (!llamada) ctx.bus.emit('voz-cortada', { texto: SIN_TONO });
    this.sonarAuricular(ctx, seCae ? 0.8 : 0.5, seCae ? 0.8 : 0.92);
    if (seCae) {
      const j = ctx.jugador.posicion;
      ctx.bus.emit('ruido', { x: j.x, z: j.z, intensidad: RUIDO_CAIDA, origen: 'jugador', causa: 'telefono' });
      ctx.bus.emit('subtitulo', { texto: '[El cordón no da más. El auricular golpea la mesa]', duracion: 2.5, tipo: 'efecto' });
    }
    this.avisar(ctx, seCae ? 'caida' : 'colgada');
    llamada?.alColgar?.(ctx);
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    if (this.descanso > 0) this.descanso -= dt;
    this.reloj += dt;
    if (this.fase === 'marcando') this.girarDisco(ctx);
    else if (this.fase === 'esperando' && this.reloj >= ANTES_DE_SONAR) this.sonarSolo(ctx);
    else if (this.fase === 'sonando') this.timbrar(ctx);
    else if (this.fase === 'descolgado') this.sostener(ctx);
    this.moverAuricular(dt, ctx);
  }

  restablecer(): void {
    this.fase = 'reposo';
    this.llamada = null;
    this.descanso = 0;
    this.alzado = 0;
    this.giros = [];
    this.pulsos = [];
    this.enmudecer();
    this.timbrazo?.detener(0.05);
    this.timbrazo = null;
    this.cordon.malla.visible = false;
    if (this.cordonQuieto) this.cordonQuieto.visible = true;
    this.auricular?.position.copy(this.lugar);
    this.auricular?.quaternion.copy(this.giro);
    this.disco?.quaternion.copy(this.giroDisco);
  }

  // --- Levantarlo, contestar ---
  private contestar(ctx: ContextoJuego): void {
    this.timbrazo?.detener(0.03);
    this.timbrazo = null;
    this.levantar(ctx);
    this.avisar(ctx, 'contestada');
    this.llamada?.alContestar(ctx);
  }

  /** La primera vez: no hay línea... y el papel que explica cómo hacerlo sonar. */
  private probar(ctx: ContextoJuego): void {
    this.levantar(ctx);
    this.enmudecer();
    ctx.bus.emit('subtitulo', { texto: SIN_TONO, duracion: 2.6, tipo: 'efecto' });
    ctx.programador.despues(1.9, () => {
      if (this.fase !== 'descolgado' || this.llamada) return;
      ctx.progreso.marcarSilencioso(`telefono:${this.id}`);
      ctx.bus.emit('subtitulo', { texto: this.def.papel, duracion: 5 });
    });
  }

  private levantar(ctx: ContextoJuego): void {
    this.fase = 'descolgado';
    this.reloj = 0;
    this.tope = Math.max(LARGO_CORDON, this.distancia(ctx) + 0.35);
    this.sonarAuricular(ctx, 0.55);
    this.linea = ctx.audio.reproducir('linea_telefono', { bucle: true, volumen: 0.11, variacion: 0, reverb: 0, decorativo: true });
  }

  private sostener(ctx: ContextoJuego): void {
    if (this.distancia(ctx) > this.tope || ctx.jugador.refugio || ctx.grabadora.midiendo) this.colgar(ctx, true);
    else if (!this.llamada && this.reloj > SIN_LINEA) this.colgar(ctx);
  }

  private distancia(ctx: ContextoJuego): number {
    const j = ctx.jugador.posicion;
    return Math.hypot(j.x - this.objeto.position.x, j.z - this.objeto.position.z);
  }

  // --- Hacerlo sonar ---
  private marcar(ctx: ContextoJuego): void {
    this.fase = 'marcando';
    this.reloj = 0;
    this.giros = [];
    this.pulsos = [];
    let t = 0.35;
    for (const cifra of this.def.numero) {
      const n = Number(cifra) || 10;
      // El dedo lleva el hueco hasta el tope; al soltarlo, el disco vuelve a diez pulsos por segundo.
      const ida = 0.24 + n * 0.035;
      const vuelta = 0.12 + n * 0.1;
      this.giros.push({ desde: t, vuelve: t + ida, hasta: t + ida + vuelta, angulo: ((60 + 30 * (n - 1)) * Math.PI) / 180 });
      for (let k = 0; k < n; k++) this.pulsos.push(t + ida + 0.1 + k * 0.1);
      t += ida + vuelta + 0.22;
    }
    this.sonarAuricular(ctx, 0.35);
    const j = ctx.jugador.posicion;
    ctx.bus.emit('ruido', { x: j.x, z: j.z, intensidad: RUIDO_DISCO, origen: 'jugador', causa: 'telefono' });
    this.avisar(ctx, 'marcado');
  }

  private girarDisco(ctx: ContextoJuego): void {
    while (this.pulsos.length > 0 && this.reloj >= this.pulsos[0]) {
      this.pulsos.shift();
      this.sonar(ctx, 'disco_telefono', 0.3);
    }
    const g = this.giros.find((x) => this.reloj < x.hasta);
    if (!g) {
      this.disco?.quaternion.copy(this.giroDisco);
      this.fase = 'esperando';
      this.reloj = 0;
      this.sonarAuricular(ctx, 0.4, 0.92);
      return;
    }
    const cuanto = this.reloj < g.vuelve ? suavizar(limitar((this.reloj - g.desde) / (g.vuelve - g.desde), 0, 1)) : 1 - (this.reloj - g.vuelve) / (g.hasta - g.vuelve);
    // El eje del disco es el «arriba» de su nodo; en el sentido del reloj, visto de frente.
    this.disco?.quaternion.copy(this.giroDisco).multiply(this.q.setFromAxisAngle(this.a.set(0, 1, 0), -g.angulo * cuanto));
  }

  /** Lo hice sonar yo: timbra, y si contesto, hay alguien. */
  private sonarSolo(ctx: ContextoJuego): void {
    this.fase = 'reposo';
    this.descanso = DESCANSO_LINEA;
    const otra = this.alHacerloSonar?.() ?? { alContestar: () => undefined };
    this.llamar(ctx, { ...otra, timbrazos: TIMBRAZOS_SENUELO });
  }

  private timbrar(ctx: ContextoJuego): void {
    if (this.reloj < 0) return;
    if (this.quedan <= 0) {
      const llamada = this.llamada;
      this.llamada = null;
      this.fase = 'reposo';
      this.avisar(ctx, 'ignorada');
      llamada?.alIgnorar?.(ctx);
      return;
    }
    const { x, y, z } = this.objeto.position;
    this.timbrazo = ctx.audio.reproducir('timbre_telefono', { posicion: { x, y: y + 0.05, z }, volumen: 0.85, variacion: 0.004, distanciaReferencia: 2.2, reverb: 0.6, decorativo: true });
    ctx.bus.emit('ruido', { x, z, intensidad: RUIDO_TELEFONO, origen: 'entorno', causa: 'telefono' });
    if (this.quedan % 3 === (this.llamada?.timbrazos ?? 0) % 3) ctx.bus.emit('sonido-relevante', { descripcion: 'un teléfono suena', x, z });
    this.quedan--;
    this.reloj = -ENTRE_TIMBRAZOS;
  }

  // --- Lo que se ve ---
  private moverAuricular(dt: number, ctx: ContextoJuego): void {
    const pieza = this.auricular;
    const arriba = this.fase === 'descolgado';
    this.alzado = limitar(this.alzado + (arriba ? dt : -dt) / LEVANTAR, 0, 1);
    if (!pieza?.parent) return;
    const suelto = this.alzado > 0;
    this.cordon.malla.visible = suelto;
    if (this.cordonQuieto) this.cordonQuieto.visible = !suelto;
    if (!suelto) {
      // La campana lo hace temblar en la horquilla.
      const tiembla = this.fase === 'sonando' && this.reloj < -ENTRE_TIMBRAZOS + 1.8 && this.reloj > -ENTRE_TIMBRAZOS;
      pieza.position.copy(this.lugar);
      if (tiembla) pieza.position.y += Math.abs(Math.sin(this.reloj * 119)) * 0.0012;
      pieza.quaternion.copy(this.giro);
      return;
    }
    const t = suavizar(this.alzado);
    const padre = pieza.parent;
    padre.updateWorldMatrix(true, false);
    const camara = ctx.camara;
    // El oído, en el espacio del aparato.
    const { sitio, giro } = this.oreja === 'derecha' ? DERECHO : IZQUIERDO;
    this.a.copy(sitio).applyQuaternion(camara.quaternion).add(camara.position);
    padre.worldToLocal(this.a);
    this.q.copy(camara.quaternion).multiply(giro);
    this.q.premultiply(padre.getWorldQuaternion(this.q2).invert());
    pieza.position.lerpVectors(this.lugar, this.a, t);
    pieza.quaternion.slerpQuaternions(this.giro, this.q, t);
    pieza.updateWorldMatrix(false, false);
    this.cordon.tender(this.aparato.localToWorld(this.b.copy(SALIDA_CORDON)), pieza.localToWorld(this.a.copy(ENTRADA_CORDON)));
  }

  private sonar(ctx: ContextoJuego, id: 'auricular' | 'disco_telefono', volumen: number, tono = 1): void {
    const { x, y, z } = this.objeto.position;
    ctx.audio.reproducir(id, { posicion: { x, y, z }, volumen, tono, reverb: 0.3, decorativo: true });
  }

  private sonarAuricular(ctx: ContextoJuego, volumen: number, tono = 1): void {
    this.sonar(ctx, 'auricular', volumen, tono);
  }

  private avisar(ctx: ContextoJuego, accion: AccionTelefono): void {
    ctx.bus.emit('telefono', { id: this.id, accion });
  }
}
