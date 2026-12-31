// Aquí está el espejo del baño del 401. El azogue se cayó y no refleja nada, pero el vidrio está helado: si me acerco, mi
// aliento lo empaña cada vez que suelto el aire. Al rato hay otro vaho, más arriba y a destiempo. Contener la respiración
// lo comprueba: el mío se borra y el otro sigue. Y si aguanto lo suficiente, sabe que lo descubrí.
// La mano queda en el vidrio para siempre: es grasa, no vaho. Ocurre una vez.
import { Group, Mesh, MeshStandardMaterial, PlaneGeometry, Vector3, type Texture } from 'three';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import { texturaMano, texturaVaho, texturaVidrioEmpanado } from '../../render/texturas/TexturasRecuerdos';
import { limitar } from '../../utilidades/Matematicas';
import type { DefRecuerdos } from '../datos/TiposMapa';
import { ejesCara, puntoEnCara } from '../Desgaste';
import { mirandolo } from './Mirada';
import type { Calma, Recuerdo } from './Recuerdos';

/** Medio vidrio (m). */
const MEDIO_ANCHO = 0.205;
const MEDIO_ALTO = 0.275;
/** Desde dónde lo empaño (m), y cuánto me demoro en ver el otro vaho (exhalaciones mías). */
const CERCA = 1.15;
const ANTES_DEL_OTRO = 2;
/** Cada cuánto respira (s): más lento que yo. */
const SU_RITMO = 3.1;
/** Con el aire contenido este rato (s), mirando su vaho, pone la mano. */
const AGUANTE = 2.2;
/** Lo que se nota la mano cuando ya solo queda la grasa. */
const GRASA = 0.2;

/** Un aliento sobre el vidrio: aparece rápido, se queda un poco y se va. */
class Vaho {
  readonly malla: Mesh<PlaneGeometry, MeshStandardMaterial>;
  private t = Infinity;
  private fuerza = 0;

  constructor(tamano: number, textura: Texture) {
    this.malla = new Mesh(new PlaneGeometry(tamano, tamano), materialVidrio(textura));
    this.malla.visible = false;
    this.malla.renderOrder = 2;
  }

  soplar(x: number, y: number, fuerza: number): void {
    const medio = this.malla.geometry.parameters.width / 2;
    // Adentro del marco: un vaho en el aire delataría el truco.
    this.malla.position.x = limitar(x, medio - MEDIO_ANCHO, MEDIO_ANCHO - medio);
    this.malla.position.y = limitar(y, medio - MEDIO_ALTO, MEDIO_ALTO - medio);
    this.t = 0;
    this.fuerza = fuerza;
  }

  apagar(): void {
    this.t = Infinity;
    this.malla.visible = false;
  }

  actualizar(dt: number): void {
    if (this.t === Infinity) return;
    this.t += dt;
    const sube = Math.min(1, this.t / 0.55);
    const baja = Math.max(0, 1 - Math.max(0, this.t - 0.9) / 2.4);
    this.malla.material.opacity = this.fuerza * sube * baja;
    this.malla.visible = this.malla.material.opacity > 0.01;
    if (baja === 0) this.apagar();
  }
}

/** Claro, mate y encima del vidrio: solo se ve con luz, como el vaho de verdad. */
function materialVidrio(alphaMap: Texture): MeshStandardMaterial {
  return new MeshStandardMaterial({ color: 0xb9c6c4, alphaMap, roughness: 1, metalness: 0, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}

export class EspejoQueRespira implements Recuerdo {
  readonly id = 'espejo';
  readonly objeto = new Group();
  readonly objetos = [this.objeto];
  /** 'mano': ya pasó; queda la huella. */
  fase: 'solo' | 'acompanado' | 'mano' = 'solo';
  private readonly mio: Vaho;
  private readonly suyo: Vaho;
  private readonly empanado: Mesh<PlaneGeometry, MeshStandardMaterial>;
  private readonly huella: Mesh<PlaneGeometry, MeshStandardMaterial>;
  private readonly delante = new Vector3();
  private readonly ojos = new Vector3();
  private exhaladas = 0;
  private mias = 0;
  private suTurno = 0;
  private suyas = 0;
  private aguante = 0;
  private velo = 0;
  private dicho = false;
  private apurado = false;

  constructor(private readonly def: NonNullable<DefRecuerdos['espejo']>) {
    const { n } = ejesCara(def.cara);
    this.objeto.position.copy(puntoEnCara(def.cara, def.x, def.y, def.altura)).addScaledVector(n, 0.0165);
    this.objeto.rotation.y = Math.atan2(n.x, n.z);
    const vaho = texturaVaho();
    this.mio = new Vaho(0.29, vaho);
    this.suyo = new Vaho(0.24, vaho);
    const vidrio = (mapa: Texture, orden: number): Mesh<PlaneGeometry, MeshStandardMaterial> => {
      const m = new Mesh(new PlaneGeometry(MEDIO_ANCHO * 2, MEDIO_ALTO * 2), materialVidrio(mapa));
      m.renderOrder = orden;
      m.visible = false;
      return m;
    };
    this.empanado = vidrio(texturaVidrioEmpanado(), 3);
    this.huella = vidrio(texturaMano(), 4);
    this.huella.material.color.set(0x8f9a94);
    this.huella.material.roughness = 0.5;
    this.objeto.add(this.mio.malla, this.suyo.malla, this.empanado, this.huella);
  }

  actualizar(dt: number, ctx: ContextoJuego, calma: Calma): void {
    this.mio.actualizar(dt);
    this.suyo.actualizar(dt);
    if (this.velo > 0) {
      this.velo = Math.max(0, this.velo - dt / 9);
      this.empanado.material.opacity = 0.8 * Math.min(1, this.velo * 1.6);
      this.empanado.visible = this.velo > 0;
      // La grasa no se ve hasta que se va el vaho.
      this.huella.material.opacity = GRASA * (1 - this.velo);
    }
    const { respiracion } = ctx.jugador;
    const solto = respiracion.exhalaciones !== this.exhaladas;
    this.exhaladas = respiracion.exhalaciones;
    const p = this.objeto.localToWorld(this.delante.set(0, 0, 0.1));
    const cerca = mirandolo(ctx, p, CERCA, 0.75);
    if (!cerca) {
      this.mias = 0;
      this.aguante = 0;
      this.suyas = 0;
      return;
    }
    // Mi boca, sobre el vidrio.
    const boca = this.objeto.worldToLocal(this.ojos.copy(ctx.camara.position));
    if (solto) {
      this.mio.soplar(boca.x * 0.4, boca.y - 0.17, 0.7);
      this.mias++;
    }
    if (this.fase === 'mano') return;
    // El otro contesta a mi aliento, así que no espera toda la pausa; pero no empieza mientras el edificio está callado.
    if (!calma.hay || (this.fase === 'solo' && !calma.puedeContestar)) {
      this.aguante = 0;
      return;
    }
    if (this.mias >= ANTES_DEL_OTRO || this.apurado) this.responder(dt, ctx, calma, boca, respiracion.aguantando);
  }

  private responder(dt: number, ctx: ContextoJuego, calma: Calma, boca: Vector3, aguantando: boolean): void {
    this.fase = 'acompanado';
    this.suTurno -= dt;
    if (this.suTurno <= 0) {
      this.suTurno = SU_RITMO;
      this.suyas++;
      // Más alto que yo, y al otro lado del vidrio: enfrente.
      this.suyo.soplar(-boca.x * 0.4 + 0.05, boca.y + 0.14, aguantando ? 0.85 : 0.62);
      if (aguantando) ctx.audio.reproducir('respira_out', { bus: 'efectos', posicion: this.sonido(), volumen: 0.28, tono: 0.62, reverb: 0.1, decorativo: true });
      if (this.suyas === 2 && !this.dicho) {
        this.dicho = true;
        ctx.bus.emit('subtitulo', { texto: this.def.dice.ajeno, duracion: 3 });
        ctx.jugador.sumarEstres(0.08);
      }
    }
    this.aguante = aguantando && this.suyas > 0 ? this.aguante + dt : 0;
    if (this.aguante < AGUANTE) return;
    this.apoyar(ctx, true);
    calma.gastar();
  }

  private sonido(): { x: number; y: number; z: number } {
    const { x, y, z } = this.objeto.position;
    return { x, y, z };
  }

  /** La mano, desde adentro. Todo el vidrio se empaña de golpe y queda el hueco de cuatro dedos muy largos. */
  private apoyar(ctx: ContextoJuego, ahora: boolean): void {
    this.fase = 'mano';
    this.apurado = false;
    this.huella.visible = true;
    this.huella.material.opacity = ahora ? 0 : GRASA;
    if (!ahora) return;
    this.suyo.apagar();
    this.velo = 1;
    ctx.progreso.marcarSilencioso('recuerdo:mano');
    ctx.audio.reproducir('vidrio_golpe', { bus: 'efectos', posicion: this.sonido(), volumen: 0.5, tono: 0.7, reverb: 0.35, decorativo: true });
    ctx.bus.emit('subtitulo', { texto: this.def.dice.mano, duracion: 3, tipo: 'efecto' });
    ctx.jugador.sumarEstres(0.35);
  }

  restablecer(ctx: ContextoJuego): void {
    this.mio.apagar();
    this.suyo.apagar();
    this.velo = 0;
    this.empanado.visible = false;
    this.huella.visible = false;
    this.exhaladas = ctx.jugador.respiracion.exhalaciones;
    this.mias = this.suyas = this.aguante = this.suTurno = 0;
    this.dicho = this.apurado = false;
    this.fase = 'solo';
    if (ctx.progreso.tiene('recuerdo:mano')) this.apoyar(ctx, false);
  }

  apurar(ctx: ContextoJuego): void {
    this.restablecer(ctx);
    this.fase = 'solo';
    this.huella.visible = false;
    this.apurado = true;
  }
}
