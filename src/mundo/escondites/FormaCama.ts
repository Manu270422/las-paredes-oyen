// Aquí está el escondite de debajo de una cama (M39), con el modelo de siempre: boca abajo en el piso, bajo el larguero solo se ven los pies
// de quien pase. No hay tela: casi todo lo que hago se oye. A cambio, se sale por cualquiera de los dos lados.
import { Mesh, MeshBasicMaterial, PlaneGeometry, type Object3D } from 'three';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { BibliotecaMateriales } from '../../render/Materiales';
import type { CajaColision } from '../Colisiones';
import type { Mueble } from '../Muebles';
import { LADOS, type Lado } from '../TelaEscondite';
import { cruza, type Forma, type Medidas, type Ojos, type Textos } from './Forma';

/** Hasta dónde baja el larguero (m): por ahí debajo miro. */
const LARGUERO = 0.27;
/** Cuando ella se apoya, el colchón baja esto (m), y vuelve en esto (s). */
const HUNDE = 0.035;
const VUELVE = 1.1;
/** El modelo no tiene nada por debajo (nadie miraba ahí): sin esto, junto a las patas se ve el cuarto a través del colchón. */
const FONDO = 0.31;

export class FormaCama implements Forma {
  readonly medidas: Medidas = {
    entrar: 1.7, salir: 1.45, huir: 0.95, demora: 1.1, ruido: 0.13,
    ojos: 0.17, borde: 0.42, cruce: 0.19, levanta: 0.68,
    giro: 1.15, arriba: 0.12, abajo: 0.2, asomo: [0.05, 0.05],
    deEspaldas: true, respiro: 1.35, cubre: false,
  };
  readonly textos: Textos = {
    entrar: 'Esconderte debajo de la cama',
    salir: 'Salir de debajo',
    pista: 'Aquí abajo no hay nada que tape lo que se te oye. Contén el aire con {aguantar}; sales con {interactuar}, hacia donde mires.',
    pasos: 'pasos pesados, junto a la cama',
    toca: 'el colchón se hunde encima de ti',
  };
  readonly aRas = true;
  readonly lados: readonly Lado[];
  /** Los listones, en sombra. */
  readonly interior: Mesh;
  readonly zona = { alto: 0.75, hondo: 1 };
  readonly puesto = { lejos: 0.62, costado: 0 };
  /** Sobre el colchón, junto a la orilla. */
  readonly mano = { alto: 0.52, sale: -0.1, alMedio: 0.3 };
  /** Aquí abajo no hay ninguna luz cerca: con lo de la mesa, sus piernas a medio metro se perdían en lo negro (M40). */
  readonly ojosHechos = 4;
  readonly toque = { id: 'crujido_madera', volumen: 0.8, tono: 1.3 } as const;
  private hundido = 0;

  constructor(private readonly mueble: Mueble, private readonly caja: CajaColision, materiales: BibliotecaMateriales) {
    this.interior = new Mesh(new PlaneGeometry(caja.maxX - caja.minX - 0.05, caja.maxZ - caja.minZ - 0.05), materiales.conservado('debajo-cama', () => new MeshBasicMaterial({ color: 0x060505 })));
    this.interior.rotation.x = Math.PI / 2;
    this.interior.position.y = FONDO;
    this.interior.visible = false;
    // Por los largos: en la cabecera y a los pies hay tablas.
    const aLoLargoDeX = caja.maxX - caja.minX > caja.maxZ - caja.minZ;
    this.lados = LADOS.filter((l) => (aLoLargoDeX ? l.nz !== 0 : l.nx !== 0));
  }

  fondo(lado: Lado): number {
    return (lado.nx ? this.caja.maxX - this.caja.minX : this.caja.maxZ - this.caja.minZ) / 2 - 0.2;
  }

  lista(): boolean {
    return true;
  }

  empezar(que: 'entra' | 'sale', ctx: ContextoJuego): void {
    this.interior.visible = true;
    // La ropa contra el piso.
    ctx.audio.reproducir('tela', { bus: 'voz', volumen: 0.4, tono: 0.82, variacion: 0.08, retraso: que === 'entra' ? 0.45 : 0.05 });
    ctx.audio.reproducir('friccion_muro', { bus: 'voz', volumen: 0.1, tono: 1.5, retraso: que === 'entra' ? 0.85 : 0.1 });
  }

  mover(): void {}
  poner(): void {}

  tocar(): void {
    this.hundido = 1;
  }

  vivir(dt: number): void {
    if (this.hundido <= 0) return;
    this.hundido = Math.max(0, this.hundido - dt / VUELVE);
    this.objeto.position.y = -HUNDE * Math.sin(Math.PI * this.hundido ** 0.6);
    this.interior.position.y = FONDO + this.objeto.position.y;
  }

  arrancar(ctx: ContextoJuego): void {
    ctx.audio.reproducir('arrastre', { bus: 'voz', volumen: 0.9, tono: 1.3 });
  }

  soltar(): void {
    if (this.hundido > 0) this.objeto.position.y = 0;
    this.hundido = 0;
    this.interior.visible = false;
    this.interior.position.y = FONDO;
  }

  dejaVer(): boolean {
    // De lo que hay de pie en el cuarto, los pies se ven siempre por debajo.
    return true;
  }

  pasa(_lado: Lado, ojos: Ojos, x: number, y: number, z: number): boolean {
    for (const l of LADOS) {
      const c = cruza(this.caja, l, ojos, x, y, z);
      if (c && Math.abs(c.largo) <= (l.nx ? this.caja.maxZ - this.caja.minZ : this.caja.maxX - this.caja.minX) / 2) return c.alto < LARGUERO;
    }
    return true;
  }

  private get objeto(): Object3D {
    return this.mueble.objeto;
  }
}
