// Aquí está la radio de un piso. El director puede encenderla cuando no estoy:
// estática y una voz que casi se entiende. Es una fuente de ruido real:
// la criatura la oye. Apagarla es una decisión: ¿vuelvo a ese cuarto o no?
// También la puedo encender yo, para que la oiga (M28): la prendo y me escondo. Pero viene, la escucha y la apaga con la mano
// (ia/estados/ApagarRadio.ts), y la perilla que ella tocó no vuelve a girar para mí. Y si no viene, el aparato se ahoga solo.
// Así aleja un rato y nunca la deja atrapada en un ciclo.
import { Group, Vector3, type MeshStandardMaterial } from 'three';
import { CONFIG } from '../../config/ConfiguracionJuego';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { DefInteractuable } from '../../mundo/datos/TiposMapa';
import type { FuenteSonido } from '../../audio/FuenteSonido';
import { crearZonaToque, vincular, type Interactuable } from '../Interactuable';
import { modeloRadio } from './Modelos';
import { GRADOS } from '../../utilidades/Matematicas';

/** Las veces que la puedo encender yo en un piso, y lo que aguanta cada vez antes de ahogarse (s). */
export const VECES = 2;
export const AGUANTA = 45;
/** Después de que ella la apaga, el director no la vuelve a encender en este rato (s). */
const DESCANSA = 240;
/** Donde pone el dedo quien la apaga: la perilla, por delante. */
const PERILLA = new Vector3(0.08, 0.06, 0.08);

export class Radio implements Interactuable {
  readonly id: string;
  readonly objeto = new Group();
  private readonly dial: MeshStandardMaterial;
  private estatica: FuenteSonido | null = null;
  private encendida = false;
  private temporizadorVoz = 0;
  private temporizadorRuido = 0;
  /** Lo que le queda sonando si la encendí yo (null: la encendió el edificio, y no se cansa). */
  private aguanta: number | null = null;
  private veces = 0;
  /** Ella la apagó: la perilla quedó suelta. Y desde cuándo. */
  private suelta: number | null = null;

  constructor(def: DefInteractuable) {
    this.id = def.id;
    const { grupo, dial } = modeloRadio();
    this.dial = dial;
    this.objeto.add(grupo, crearZonaToque(0.22));
    this.objeto.position.set(def.x * CONFIG.celda, def.altura ?? 0.76, def.y * CONFIG.celda);
    this.objeto.rotation.y = (def.rot ?? 0) * GRADOS;
    vincular(this.objeto, this);
  }

  get activo(): boolean {
    return this.encendida || (this.suelta === null && this.veces < VECES);
  }

  get estaEncendida(): boolean {
    return this.encendida;
  }

  /** Dónde está la perilla, en el mundo. */
  get perilla(): Vector3 {
    this.objeto.updateWorldMatrix(true, false);
    return this.objeto.localToWorld(PERILLA.clone());
  }

  /** Hacia dónde mira la radio. */
  get frente(): Vector3 {
    return new Vector3(0, 0, 1).applyQuaternion(this.objeto.quaternion);
  }

  /** ¿El edificio puede encenderla sola? No si ella acaba de callarla. */
  descansada(ctx: ContextoJuego): boolean {
    return this.suelta === null || ctx.programador.ahora - this.suelta > DESCANSA;
  }

  texto(): string {
    return this.encendida ? 'Apagar la radio' : 'Encender la radio';
  }

  encender(ctx: ContextoJuego): void {
    if (this.encendida) return;
    this.encendida = true;
    this.aguanta = null;
    this.dial.emissiveIntensity = 1.4;
    const p = this.objeto.position;
    this.estatica = ctx.audio.reproducir('estatica', { posicion: { x: p.x, y: p.y, z: p.z }, bucle: true, volumen: 0.55, reverb: 0.5 });
    this.temporizadorVoz = 2;
    this.temporizadorRuido = 0;
  }

  apagar(): void {
    this.encendida = false;
    this.dial.emissiveIntensity = 0;
    this.estatica?.detener(0.05);
    this.estatica = null;
  }

  interactuar(ctx: ContextoJuego): void {
    const p = this.objeto.position;
    ctx.audio.reproducir('clic', { posicion: { x: p.x, y: p.y, z: p.z }, volumen: 0.6 });
    if (!this.encendida) {
      this.encender(ctx);
      this.veces++;
      this.aguanta = AGUANTA;
      return;
    }
    this.apagar();
    ctx.bus.emit('subtitulo', { texto: 'El silencio que queda es peor.', duracion: 2.5 });
  }

  /** Ella la apaga con la mano. No dice nada de dónde estoy: solo queda el silencio. */
  callar(ctx: ContextoJuego): void {
    if (!this.encendida) return;
    this.apagar();
    this.suelta = ctx.programador.ahora;
    const { x, y, z } = this.perilla;
    ctx.audio.reproducir('clic', { posicion: { x, y, z }, volumen: 0.85, tono: 0.72, reverb: 0.3 });
    ctx.bus.emit('sonido-relevante', { descripcion: 'la radio se apaga', x, z });
  }

  /** Mientras suena, emite ruido real que la criatura puede oír, y a veces una voz. */
  actualizar(dt: number, ctx: ContextoJuego): void {
    if (!this.encendida) return;
    const p = this.objeto.position;
    if (this.aguanta !== null && (this.aguanta -= dt) <= 0) {
      this.apagar();
      ctx.bus.emit('sonido-relevante', { descripcion: 'la radio se ahoga', x: p.x, z: p.z });
      return;
    }
    this.temporizadorRuido -= dt;
    if (this.temporizadorRuido <= 0) {
      this.temporizadorRuido = 1.5;
      ctx.bus.emit('ruido', { x: p.x, z: p.z, intensidad: 0.45, origen: 'radio', causa: 'radio' });
    }
    this.temporizadorVoz -= dt;
    if (this.temporizadorVoz <= 0) {
      this.temporizadorVoz = 5 + Math.random() * 6;
      ctx.audio.reproducir('susurro', { posicion: { x: p.x, y: p.y, z: p.z }, volumen: 0.5, tono: 0.85, reverb: 0.4 });
      ctx.bus.emit('sonido-relevante', { descripcion: 'una voz en la radio', x: p.x, z: p.z });
    }
  }

  restablecer(): void {
    this.apagar();
    this.veces = 0;
    this.suelta = null;
  }
}
