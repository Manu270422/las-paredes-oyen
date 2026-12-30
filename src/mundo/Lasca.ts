// Aquí está la lasca: un pedacito de pañete (o de óxido) que cuelga del muro por su borde de arriba y salta con cada golpe que
// llega desde adentro. Es la manera de VER que alguien golpea (M20, enigma del muro; M27, las voces).
import { BoxGeometry, Color, Float32BufferAttribute, Group, Mesh, type BufferGeometry, type Vector3 } from 'three';
import type { BibliotecaMateriales } from '../render/Materiales';
import { amortiguar } from '../utilidades/Matematicas';
import type { CaraSuperficie } from './datos/TiposMapa';
import { ejesCara } from './Desgaste';

/** Una pieza de color liso para el material de colores por vértice. */
export function piezaLisa(ancho: number, alto: number, fondo: number, color: number): BufferGeometry {
  const g = new BoxGeometry(ancho, alto, fondo);
  const c = new Color(color);
  const colores = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < colores.length; i += 3) colores.set([c.r, c.g, c.b], i);
  g.setAttribute('color', new Float32BufferAttribute(colores, 3));
  return g;
}

export class Lasca {
  readonly objeto = new Group();
  private readonly hoja = new Group();
  private salto = 0;

  constructor(cara: CaraSuperficie, punto: Vector3, color: number, materiales: BibliotecaMateriales) {
    const { n } = ejesCara(cara);
    this.objeto.position.copy(punto);
    this.objeto.rotation.y = Math.atan2(n.x, n.z);
    const malla = new Mesh(piezaLisa(0.05, 0.075, 0.005, color), materiales.electricos);
    // Cuelga de su borde de arriba.
    malla.position.y = -0.0375;
    this.hoja.position.set(0.012, 0.035, 0.005);
    this.hoja.rotation.z = 0.22;
    this.hoja.add(malla);
    this.objeto.add(this.hoja);
  }

  saltar(): void {
    this.salto = 1;
  }

  actualizar(dt: number): void {
    if (this.salto === 0) return;
    this.salto = this.salto < 0.01 ? 0 : amortiguar(this.salto, 0, 7, dt);
    this.hoja.rotation.x = -0.75 * this.salto;
  }

  quieta(): void {
    this.salto = 0;
    this.hoja.rotation.x = 0;
  }
}
