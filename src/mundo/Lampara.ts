// Aquí está la lámpara: el objeto físico (bombillo, tubo o luz de emergencia)
// y su comportamiento eléctrico. Las luces en este juego son jugabilidad:
// - Parpadean cuando la criatura está cerca (una señal que el jugador aprende).
// - Mueren una por una, acercándose a mí.
// - La del 401 está encendida en un edificio sin luz, y nadie explica por qué.
// La luz real (PointLight) no vive aquí: la asigna el PoolLuces.
import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { DefLampara, EstadoLampara, TipoLampara } from './datos/TiposMapa';
import { GRADOS } from '../utilidades/Matematicas';
import { aleatorioDecorado, azarDecorado } from '../utilidades/Aleatorio';
import { BRAZO_FAROL, modeloFarol } from './calle/Postes';

/** Cuánto más arriba que su llama está la luz de una veladora (m). */
const LUZ_VELADORA = 0.42;

export class Lampara {
  readonly id: string;
  readonly circuito: string;
  readonly tipo: TipoLampara;
  readonly posicion: Vector3;
  readonly objeto = new Group();
  readonly color: Color;
  readonly intensidad: number;
  /** Dónde está el pie del poste (solo un farol): ahí choca y ahí se llega. */
  readonly pie: { readonly x: number; readonly z: number } | null;
  estado: EstadoLampara;
  /** Brillo actual entre 0 y 1 (incluye parpadeo). */
  factor = 0;
  /** Segundos de la llama (solo una veladora): se mece, no parpadea. */
  private llama = 0;

  private readonly emisivo: MeshStandardMaterial;
  private readonly estadoInicial: EstadoLampara;
  private temporizador = 0;
  private faseEncendida = true;
  private interferencia = 0;
  /** Alguien la maneja (0 apagada, 1 encendida); null: se porta como siempre (M24, recuerdos/LuzQueContesta.ts). */
  mando: number | null = null;
  /** Se ve como cuando había luz, aunque hoy esté apagada o rota; null: no (M25, recuerdos/DetrasDeLaPuerta.ts). */
  recuerdo: number | null = null;

  constructor(def: DefLampara) {
    const C = CONFIG.celda;
    this.id = def.id;
    this.circuito = def.circuito;
    this.tipo = def.tipo;
    this.estado = def.estado;
    this.estadoInicial = def.estado;
    this.color = new Color(def.color ?? (def.tipo === 'tubo' ? 0xdfeee6 : def.tipo === 'farol' ? 0xffa64d : def.tipo === 'veladora' ? 0xff9c50 : 0xffd9a8));
    this.intensidad = def.intensidad ?? (def.tipo === 'tubo' ? 1.2 : 1);
    const altura = def.altura ?? (def.tipo === 'farol' ? 6.2 : CONFIG.alturaTecho - (def.tipo === 'bombillo' ? 0.45 : 0.06));
    this.posicion = new Vector3(def.x * C, altura, def.y * C);
    this.objeto.position.copy(this.posicion);
    this.pie = null;

    this.emisivo = new MeshStandardMaterial({ color: 0x222222, emissive: this.color, emissiveIntensity: 0, roughness: 0.4 });
    const carcasa = new MeshStandardMaterial({ color: 0x2b2926, roughness: 0.7, metalness: 0.3 });

    if (def.tipo === 'bombillo') {
      // Cable colgando del techo + portalámparas + bombillo.
      const cable = new Mesh(new CylinderGeometry(0.006, 0.006, 0.42, 5), carcasa);
      cable.position.y = 0.26;
      const socket = new Mesh(new CylinderGeometry(0.025, 0.03, 0.07, 10), carcasa);
      socket.position.y = 0.05;
      const bombillo = new Mesh(new SphereGeometry(0.045, 14, 10), this.emisivo);
      bombillo.position.y = -0.02;
      // La roseta de baquelita donde el cable entra al techo (M17): sin ella el cable salía del yeso.
      const roseta = new Mesh(new CylinderGeometry(0.045, 0.05, 0.03, 12), carcasa);
      roseta.position.y = CONFIG.alturaTecho - altura - 0.015;
      this.objeto.add(cable, socket, bombillo, roseta);
    } else if (def.tipo === 'tubo') {
      // Lámpara fluorescente de pasillo pegada al techo.
      const base = new Mesh(new BoxGeometry(1.2, 0.05, 0.14), carcasa);
      const tubo = new Mesh(new CylinderGeometry(0.018, 0.018, 1.1, 8), this.emisivo);
      tubo.rotation.z = Math.PI / 2;
      tubo.position.y = -0.045;
      this.objeto.add(base, tubo);
      // Oriento el tubo a lo largo del pasillo (este-oeste).
    } else if (def.tipo === 'farol') {
      // El farol de la calle: la cabeza aquí arriba, el brazo y el poste detrás (hacia donde no mira).
      const giro = (def.rot ?? 0) * GRADOS;
      this.objeto.add(modeloFarol(altura, this.emisivo));
      this.objeto.rotation.y = giro;
      this.pie = { x: this.posicion.x + Math.sin(giro) * BRAZO_FAROL, z: this.posicion.z + Math.cos(giro) * BRAZO_FAROL };
    } else if (def.tipo === 'veladora') {
      // El vaso rojo encendido por dentro y la punta de la llama. La luz sale más arriba que la llama: si saliera de ella,
      // el mueble donde está quedaría a oscuras.
      this.posicion.y = altura + LUZ_VELADORA;
      const vaso = new Mesh(new CylinderGeometry(0.034, 0.033, 0.084, 18, 1, true), this.emisivo);
      const punta = new Mesh(new SphereGeometry(0.0085, 8, 8).scale(1, 2.3, 1), new MeshStandardMaterial({ color: 0x000000, emissive: 0xffc46a, emissiveIntensity: 2.4 }));
      vaso.position.y = -0.012;
      punta.position.y = 0.022;
      this.emisivo.emissive.set(0xb5210c);
      this.objeto.add(vaso, punta);
    } else {
      // Luz de emergencia: caja en la pared con dos focos.
      const caja = new Mesh(new BoxGeometry(0.34, 0.12, 0.08), carcasa);
      const foco1 = new Mesh(new SphereGeometry(0.035, 10, 8), this.emisivo);
      const foco2 = foco1.clone();
      foco1.position.set(-0.1, -0.04, 0.05);
      foco2.position.set(0.1, -0.04, 0.05);
      this.objeto.add(caja, foco1, foco2);
    }
    this.objeto.traverse((o) => {
      if (o instanceof Mesh) o.castShadow = false;
    });
  }

  /** Brillo efectivo para asignar a una luz real. */
  get brillo(): number {
    return this.factor * this.intensidad;
  }

  fijarEstado(estado: EstadoLampara): void {
    this.estado = estado;
    this.temporizador = 0;
    this.faseEncendida = true;
  }

  /** La criatura cerca altera la electricidad durante unos segundos. */
  interferir(segundos: number): void {
    this.interferencia = Math.max(this.interferencia, segundos);
  }

  restablecer(): void {
    this.fijarEstado(this.estadoInicial);
    this.interferencia = 0;
    this.mando = this.recuerdo = null;
  }

  actualizar(dt: number): void {
    let objetivo = 0;
    switch (this.estado) {
      case 'encendida':
        objetivo = 0.96 + azarDecorado() * 0.04;
        break;
      case 'parpadeante':
        objetivo = this.parpadeo(dt);
        break;
      default:
        objetivo = 0;
    }
    // Con ella cerca, la luz es de ella: el mando no la tapa.
    if (this.mando !== null && this.interferencia <= 0 && this.estado !== 'apagada' && this.estado !== 'rota') objetivo = this.mando;
    if (this.interferencia > 0 && (this.estado === 'encendida' || this.estado === 'parpadeante')) {
      this.interferencia -= dt;
      // Interferencia: cortes erráticos y rápidos, más violentos que el parpadeo normal.
      objetivo = azarDecorado() < 0.45 ? 0.03 : objetivo * aleatorioDecorado(0.3, 1.1);
    }
    if (this.tipo === 'veladora') objetivo = this.arder(dt);
    if (this.recuerdo !== null && this.interferencia <= 0) objetivo = this.recuerdo;
    this.factor = objetivo;
    this.emisivo.emissiveIntensity = this.factor * (this.tipo === 'veladora' ? 1.1 : 3.2);
  }

  /** Una llama se mece despacio; con ella cerca, se encoge y tiembla, pero no se apaga. */
  private arder(dt: number): number {
    if (this.estado === 'apagada' || this.estado === 'rota') return 0;
    this.llama += dt;
    const t = this.llama;
    const mece = 0.86 + 0.07 * Math.sin(t * 2.3) * Math.sin(t * 0.71) + 0.05 * Math.sin(t * 7.9 + 2 * Math.sin(t * 1.3));
    const objetivo = this.interferencia > 0 ? 0.3 + 0.06 * Math.sin(t * 13) : mece;
    return this.factor + (objetivo - this.factor) * Math.min(1, dt * 5);
  }

  /** Parpadeo realista: largos tramos encendida, cortes breves, y de vez en cuando un apagón largo. */
  private parpadeo(dt: number): number {
    this.temporizador -= dt;
    if (this.temporizador <= 0) {
      this.faseEncendida = !this.faseEncendida;
      if (this.faseEncendida) this.temporizador = azarDecorado() < 0.3 ? aleatorioDecorado(0.04, 0.15) : aleatorioDecorado(0.6, 3.5);
      else this.temporizador = azarDecorado() < 0.12 ? aleatorioDecorado(0.8, 2.2) : aleatorioDecorado(0.03, 0.2);
    }
    return this.faseEncendida ? aleatorioDecorado(0.82, 1) : aleatorioDecorado(0, 0.06);
  }
}
