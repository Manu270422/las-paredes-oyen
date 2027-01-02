// Aquí está el escondite de debajo de una mesa cubierta (E1; desde M39, una forma más): el revés de la tela, su abertura y el paño que me
// pasa por la cara (TelaEscondite.ts). Tapa a medias y tiene cuatro salidas.
import type { Object3D } from 'three';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { BibliotecaMateriales } from '../../render/Materiales';
import { limitar } from '../../utilidades/Matematicas';
import type { CajaColision } from '../Colisiones';
import type { Mueble } from '../Muebles';
import { LADOS, TelaEscondite, type Lado } from '../TelaEscondite';
import type { Forma, Medidas, Ojos, Textos } from './Forma';

/** La tela sale esto más allá de la tabla: mis ojos van por dentro de la tabla. */
const VUELO = 0.16;

export class FormaMesa implements Forma {
  readonly medidas: Medidas = {
    entrar: 1.25, salir: 1.05, huir: 0.78, demora: 0.9, ruido: 0.1,
    ojos: 0.4, borde: 0.62, cruce: 0.5, levanta: 0.5,
    giro: 1.1, arriba: 0.42, abajo: 0.5, asomo: [0.07, 0.07],
    deEspaldas: false, respiro: 1.6, cubre: true,
  };
  readonly textos: Textos = {
    entrar: 'Esconderte debajo de la mesa',
    salir: 'Salir de debajo',
    pista: 'La tela tapa algo de lo que se te oye, no todo. Contén el aire con {aguantar}; sales con {interactuar}, hacia donde mires.',
    pasos: 'pasos pesados, cerca de la mesa',
    toca: 'una mano recorre la tela',
  };
  readonly aRas = true;
  readonly lados = LADOS;
  readonly zona = { alto: 0.95, hondo: 1 };
  readonly puesto = { lejos: 0.8, costado: 0 };
  readonly mano = { alto: 0.42, sale: 0.01, alMedio: 0.5 };
  readonly ojosHechos = 2.1;
  readonly toque = { id: 'tela', volumen: 0.75, tono: 0.72 } as const;
  readonly tela: TelaEscondite;
  private readonly sabana: Object3D;
  private readonly centro: { x: number; z: number };

  constructor(mueble: Mueble, caja: CajaColision, materiales: BibliotecaMateriales) {
    this.sabana = mueble.objeto.children[0];
    this.centro = { x: (caja.minX + caja.maxX) / 2, z: (caja.minZ + caja.maxZ) / 2 };
    this.tela = new TelaEscondite((caja.maxX - caja.minX) / 2 - VUELO, (caja.maxZ - caja.minZ) / 2 - VUELO, materiales);
  }

  get interior(): Object3D {
    return this.tela.interior;
  }

  fondo(lado: Lado): number {
    return (lado.nx ? this.tela.a : this.tela.b) - 0.27;
  }

  lista(): boolean {
    return true;
  }

  empezar(que: 'entra' | 'sale', ctx: ContextoJuego): void {
    if (que === 'entra') {
      ctx.camara.add(this.tela.roce);
      this.tela.rozar(0);
    }
    ctx.audio.reproducir('tela', { bus: 'voz', volumen: 0.5, variacion: 0.08, retraso: que === 'entra' ? 0.25 : 0 });
  }

  mover(que: 'entra' | 'sale', t: number): void {
    if (que === 'entra' && t >= 1) this.tela.roce.visible = false;
    else this.tela.rozar(limitar(que === 'entra' ? (t - 0.26) / 0.62 : t / 0.84, 0, 1));
  }

  poner(adentro: boolean, lado: Lado): void {
    this.sabana.visible = !adentro;
    this.tela.mostrar(adentro ? lado : null);
  }

  tocar(): void {
    this.tela.empujar();
  }

  vivir(dt: number): void {
    this.tela.vivir(dt);
  }

  arrancar(ctx: ContextoJuego): void {
    this.tela.arrancar();
    this.tela.roce.visible = false;
    ctx.audio.reproducir('tela', { bus: 'voz', volumen: 0.9, tono: 1.25 });
  }

  soltar(): void {
    this.tela.mostrar(null);
    this.tela.roce.visible = false;
    this.tela.roce.removeFromParent();
    this.sabana.visible = true;
  }

  dejaVer(lado: Lado, ojos: Ojos, x: number, y: number, z: number): boolean {
    // Mientras la tela no esté puesta (todavía afuera) no tapa nada.
    return !this.tela.interior.visible || this.tela.dejaVer(lado, this.centro, ojos, x, y, z);
  }

  pasa(lado: Lado, ojos: Ojos, x: number, y: number, z: number): boolean {
    return !this.tela.interior.visible || this.tela.pasa(lado, this.centro, ojos, x, y, z);
  }
}
