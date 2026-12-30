// Aquí está la mirilla de una puerta (M25): un aro de latón en la cara de adentro. Pego el ojo y veo el pasillo DE VERDAD,
// como lo muestran esas lentes: ancho, curvo y oscuro hacia el borde. Casi nunca hay nada, y de eso se trata.
//
// Lo que no cambia, a propósito:
// - Mi cuerpo sigue de este lado: respira, contiene el aire, y ella me oye y me alcanza igual que a quien está quieto ahí.
// - Lo que se ve está ahí. Si ella aparece por la mirilla es porque está en ese pasillo.
// - Nada me retiene: E, un paso o agacharme me sueltan en el mismo fotograma; y me suelto solo si la puerta se mueve, si ella
//   me empieza a cazar o si la partida cambia.
// - Mi linterna y mis oídos se quedan conmigo: el pasillo se ve con la luz que haya, y se oye a través de la puerta. Prendida,
//   algo de su luz se cuela por debajo: alumbra el piso de enfrente, y alarga la sombra de lo que haya ahí.
import { Camera, Color, CylinderGeometry, Group, Mesh, SphereGeometry, Vector3, type BufferGeometry } from 'three';
import type { EstadoEntrada } from '../entrada/AccionesEntrada';
import { crearZonaToque, vincular, type Interactuable } from '../interaccion/Interactuable';
import type { Jugador } from '../jugador/Jugador';
import type { Refugio, VistaRefugio } from '../jugador/Refugio';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { LENTE, radioEnLente, SE_DISTINGUE } from '../render/Lente';
import type { BibliotecaMateriales } from '../render/Materiales';
import { amortiguar, GRADOS, interpolar, limitar, normalizarAngulo, suavizar } from '../utilidades/Matematicas';
import type { Puerta } from './Puerta';
import { materialHerraje, pintada, unir } from './Sanitarios';

/** Lo que tardo en pegar el ojo y lo que tarda en aclararse la imagen (s). Salir no tarda nada. */
const ACERCAR = 0.24;
const ACLARAR = 0.34;
/** Desde cuántos metros de la hoja alcanzo. */
const ALCANCE = 1.15;
/** La hoja, de cara a cara (m), y lo que asoma el ojo de cada lado. */
const HOJA = 0.047;
const ADENTRO = 0.035;
const AFUERA = 0.02;
/** Radio de la zona de toque: pequeño, para no estorbar a quien solo quiere abrir la puerta. Si acaban de tocar, más. */
const ZONA = 0.075;
const ZONA_INVITA = 1.7;
/** Cuánto puedo mover el ojo: a los lados, hacia arriba y hacia abajo (radianes). */
const LADO = 0.52;
const ARRIBA = 0.2;
const ABAJO = 0.44;
/** Lo que abarca la cámara (grados, en vertical): lo que la lente curva y, sin posprocesado, lo que se ve derecho. */
const CAMPO = (2 * LENTE.angulo) / GRADOS + 1;
const CAMPO_PLANO = 92;
/** Pegado a la lente, el ojo se va haciendo a la oscuridad: primero, casi nada; al rato, el pasillo. Con luz, no hace falta. */
const CLARIDAD = 30;
const OJO_HECHO = 2.4;
const RAPIDEZ_OJO = 0.9;
/** Una lámpara encendida a menos de esto (m) del otro lado de la puerta deslumbra. */
const DESLUMBRA = 7;
/** Lo negro que queda al apartarme, y se va solo. */
const AL_SALIR = 0.8;

const LATON = new Color(0x9a8453);
const VIDRIO = new Color(0x050607);

/** El aro, su vidrio y su tapita corrida; y por fuera, el ojo de pescado. Todo junto: un solo dibujo por puerta. */
function geometriaMirilla(): BufferGeometry {
  const disco = (radio: number, grueso: number, x: number, y: number, z: number, color: Color, base = radio) =>
    pintada(new CylinderGeometry(radio, base, grueso, 20).rotateX(-Math.PI / 2).translate(x, y, z), color);
  const cara = -HOJA;
  return unir([
    disco(0.0165, 0.005, 0, 0, cara - 0.0025, LATON, 0.0185),
    disco(0.009, 0.001, 0, 0, cara - 0.0055, VIDRIO),
    // La tapita cuelga a un lado, de su remache: alguien la dejó corrida.
    disco(0.0155, 0.0018, 0.019, -0.027, cara - 0.0042, LATON),
    disco(0.0032, 0.004, 0.0125, -0.0135, cara - 0.0065, LATON),
    disco(0.0135, 0.004, 0, 0, 0.002, LATON, 0.0115),
    pintada(new SphereGeometry(0.0095, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.55).translate(0, 0, 0.0035), VIDRIO),
  ]);
}

export class Mirilla implements Interactuable, Refugio {
  readonly id: string;
  /** Cuelga de la hoja; su +z mira hacia el pasillo. */
  readonly objeto = new Group();
  readonly celdaPropia: { readonly gx: number; readonly gy: number };
  readonly activo = true;
  readonly tapado = 1;
  readonly sinLuz = true;
  readonly claridad = CLARIDAD;
  readonly rendija = { de: new Vector3(), hacia: new Vector3() };
  readonly oidos = new Camera();
  /** Segundos con el ojo en la lente; 0: nadie mira. */
  mirando = 0;
  private readonly zona = crearZonaToque(ZONA);
  private readonly desde = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };
  private readonly dentro = new Vector3();
  private readonly fuera = new Vector3();
  private readonly punto = new Vector3();
  private rumbo = 0;
  private t = 0;
  private lado = 0;
  private alto = 0;
  /** Ya solté el movimiento con el que llegué a la puerta: desde ahí, cualquier paso me suelta. */
  private solte = false;
  private jugador: Jugador | null = null;
  private ctx: ContextoJuego | null = null;

  constructor(
    readonly puerta: Puerta,
    altura: number,
    materiales: BibliotecaMateriales,
  ) {
    this.id = `mirilla:${puerta.id}`;
    this.celdaPropia = { gx: puerta.gx, gy: puerta.gy };
    const malla = new Mesh(geometriaMirilla(), materialHerraje(materiales));
    malla.name = 'mirilla';
    this.zona.position.z = -HOJA - 0.02;
    this.objeto.add(malla, this.zona);
    puerta.colgarEnCaraDeEmpuje(this.objeto, altura, 0);
    vincular(this.objeto, this);
  }

  /** Acaban de tocar: apuntarle es más fácil. */
  set invita(si: boolean) {
    this.zona.scale.setScalar(si ? ZONA_INVITA : 1);
  }

  /** Un punto a `lejos` metros de la hoja (positivo: en el pasillo) y a esa altura del piso. */
  frente(lejos: number, altura: number, destino = new Vector3()): Vector3 {
    this.objeto.updateWorldMatrix(true, false);
    this.objeto.localToWorld(destino.set(0, 0, lejos));
    destino.y = altura;
    return destino;
  }

  // --- Lo que ve el sistema de interacción ---
  get discreto(): boolean {
    return this.jugador !== null;
  }

  enfocable(ctx: ContextoJuego): boolean {
    if (!this.puerta.hermetica || ctx.grabadora.midiendo || ctx.entidad.estado === 'cazando') return false;
    this.objeto.updateWorldMatrix(true, false);
    const p = this.objeto.worldToLocal(this.punto.copy(ctx.jugador.posicion));
    return p.z < 0 && p.z > -HOJA - ALCANCE && Math.abs(p.x) < 0.7;
  }

  puntoInteraccion(destino: Vector3): Vector3 {
    return this.zona.getWorldPosition(destino);
  }

  texto(): string {
    return this.jugador ? 'Dejar de mirar' : 'Mirar por la mirilla';
  }

  interactuar(ctx: ContextoJuego): void {
    if (this.jugador) return this.jugador.dejarRefugio();
    if (!this.enfocable(ctx)) return;
    const j = ctx.jugador;
    const c = ctx.camara.position;
    this.jugador = j;
    this.ctx = ctx;
    this.t = this.mirando = this.lado = this.alto = 0;
    this.solte = false;
    Object.assign(this.desde, { x: c.x, y: c.y, z: c.z, yaw: j.yaw, pitch: j.pitch });
    this.objeto.localToWorld(this.dentro.set(0, 0, -HOJA - ADENTRO));
    this.objeto.localToWorld(this.fuera.set(0, 0, AFUERA));
    this.rumbo = Math.atan2(this.dentro.x - this.fuera.x, this.dentro.z - this.fuera.z);
    this.frente(0.035, 0.075, this.rendija.de);
    this.frente(1.2, 0, this.rendija.hacia);
    this.oidos.position.copy(c);
    this.oidos.rotation.set(0, this.rumbo, 0);
    this.oidos.updateMatrixWorld(true);
    j.refugio = this;
    ctx.audio.reproducir('clic', { bus: 'voz', volumen: 0.07, tono: 2.1, decorativo: true });
  }

  restablecer(): void {
    if (this.jugador?.refugio === this) this.jugador.dejarRefugio();
    this.invita = false;
  }

  // --- Lo que ve el jugador (Refugio) ---
  get accion(): Interactuable {
    return this;
  }

  actualizar(dt: number, entrada: EstadoEntrada | null, j: Jugador, ctx: ContextoJuego): VistaRefugio {
    if (!entrada || !this.puedeSeguir(ctx) || this.quiereSalir(entrada)) {
      const { x, y, z } = this.desde;
      j.dejarRefugio();
      return { x, y, z, giro: 0 };
    }
    this.t += dt;
    const { lente } = ctx.renderizador.efectos;
    const { desde, dentro, fuera, rumbo } = this;
    if (this.t < ACERCAR) {
      const k = suavizar(this.t / ACERCAR);
      lente.velo = k;
      j.yaw = desde.yaw + normalizarAngulo(rumbo - desde.yaw) * k;
      j.pitch = interpolar(desde.pitch, 0, k);
      return { x: interpolar(desde.x, dentro.x, k), y: interpolar(desde.y, dentro.y, k), z: interpolar(desde.z, dentro.z, k), giro: 0 };
    }
    this.mirando = this.t - ACERCAR + 1e-3;
    lente.mira = 1;
    lente.velo = Math.max(0, 1 - this.mirando / ACLARAR);
    const conLuz = ctx.nivel.lamparas.some((l) => l.brillo > 0.25 && Math.hypot(l.posicion.x - fuera.x, l.posicion.z - fuera.z) < DESLUMBRA && ctx.nivel.habitacionEn(l.posicion.x, l.posicion.z) === ctx.nivel.habitacionEn(fuera.x, fuera.z));
    ctx.renderizador.adaptacion = amortiguar(ctx.renderizador.adaptacion, conLuz ? 1 : OJO_HECHO, conLuz ? 9 : RAPIDEZ_OJO, dt);
    this.lado = limitar(this.lado - entrada.mirarX, -LADO, LADO);
    this.alto = limitar(this.alto - entrada.mirarY, -ABAJO, ARRIBA);
    // El vaivén de quien respira contra una puerta: con el aire contenido, nada.
    const v = ctx.ajustes.valores.movimientoCabeza && !j.respiracion.aguantando ? 0.004 + j.estres * 0.005 : 0;
    j.yaw = rumbo + this.lado + Math.sin(this.t * 1.3) * v;
    j.pitch = this.alto + Math.sin(this.t * (1.9 + j.estres * 2)) * v;
    return { x: fuera.x, y: fuera.y, z: fuera.z, giro: 0.02, campo: ctx.renderizador.curvaLente ? CAMPO : CAMPO_PLANO };
  }

  /** Solo se ve lo que cae dentro del círculo, no todo lo que abarca la cámara (CX-34). */
  deVerdadSeVe(_ojos: unknown, x: number, y: number, z: number): boolean {
    if (!this.ctx || this.mirando === 0) return true;
    return radioEnLente(this.ctx.camara, this.ctx.renderizador.curvaLente, x, y, z) < SE_DISTINGUE;
  }

  quizaSeVe(x: number, y: number, z: number): boolean {
    if (!this.ctx || this.mirando === 0) return true;
    return radioEnLente(this.ctx.camara, this.ctx.renderizador.curvaLente, x, y, z) < 1.08;
  }

  private puedeSeguir(ctx: ContextoJuego): boolean {
    return this.puerta.hermetica && ctx.entidad.estado !== 'cazando' && !ctx.grabadora.midiendo;
  }

  private quiereSalir(e: EstadoEntrada): boolean {
    const empuje = Math.hypot(e.moverX, e.moverY);
    if (empuje < 0.2) this.solte = true;
    return e.agacharse || e.moverY < -0.3 || (this.solte && empuje > 0.3);
  }

  /** Vuelvo a mis ojos, donde estaban y mirando a donde miraban, en este mismo fotograma. */
  soltar(): void {
    const j = this.jugador;
    if (!j || !this.ctx) return;
    const { lente } = this.ctx.renderizador.efectos;
    if (lente.mira > 0) lente.velo = AL_SALIR;
    lente.mira = 0;
    lente.mancha.fuerza = 0;
    this.ctx.renderizador.adaptacion = 1;
    const { x, y, z, yaw, pitch } = this.desde;
    j.yaw = yaw;
    j.pitch = pitch;
    j.camara.position.set(x, y, z);
    j.camara.rotation.set(pitch, yaw, 0);
    this.mirando = 0;
    this.jugador = null;
    this.ctx = null;
  }
}
