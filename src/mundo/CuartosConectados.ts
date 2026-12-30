// Aquí decido qué cuartos se pueden llegar a ver desde donde está la cámara (M18). Un apartamento con la puerta
// cerrada no se ve, pero la GPU igual dibujaba sus muebles, sus puertas y sus lámparas detrás del muro: en la sala del
// 401, más de la mitad de las llamadas de dibujo eran del 403 y del 402.
// Es una inundación por la rejilla: sale de la celda de la cámara, pasa por todo lo que no es muro y se detiene en las
// puertas cerradas DEL TODO (una rendija ya deja ver). Lo que no se alcanza deja de dibujarse con las capas de three
// (`layers`): no toco `visible`, que es de los sustos, del director y de las colisiones.
// La cuenta es conservadora: ante la duda (un ascensor, el portal, una escalera) la celda se alcanza y se dibuja.
import { Box3, Matrix4, type Mesh, type Object3D } from 'three';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { Rejilla } from './Rejilla';

interface Pieza {
  readonly raiz: Object3D;
  /** Los muebles que el director cambia de lugar: vuelvo a mirar dónde están. */
  readonly movible: boolean;
  celdas: number[];
  /** Dónde y cómo estaba (los movibles) la última vez que miré qué celdas toca. */
  readonly puesto: Object3D['matrix'];
}

export class CuartosConectados {
  private readonly piezas: Pieza[] = [];
  /** Pasos desde la cámara hasta cada celda (-1: no se alcanza). */
  private readonly pasos: Int16Array;
  private readonly cola: number[] = [];
  private firma = '';
  private activo = false;

  /** @param sellada ¿la puerta de esta celda está cerrada del todo? */
  constructor(
    private readonly rejilla: Rejilla,
    private readonly sellada: (gx: number, gy: number) => boolean,
  ) {
    this.pasos = new Int16Array(rejilla.ancho * rejilla.alto).fill(-1);
  }

  agregar(raiz: Object3D, movible = false): void {
    this.piezas.push({ raiz, movible, celdas: [], puesto: new Matrix4() });
  }

  /** Lo de la escena cambió (llegó un modelo, se movió un mueble): vuelvo a aplicar la próxima vez. */
  invalidar(): void {
    this.firma = '';
  }

  /** ¿A cuántas celdas de camino está ese punto? (Infinity si no hay camino con las puertas como están.) */
  distancia(x: number, z: number): number {
    if (!this.activo) return 0;
    const p = this.pasosEn(this.rejilla.aCelda(x), this.rejilla.aCelda(z));
    return p < 0 ? Infinity : p;
  }

  /** @param estado lo que cambia lo que se alcanza (qué puertas están cerradas), en un texto corto. */
  actualizar(x: number, z: number, estado: string): void {
    const gx = this.rejilla.aCelda(x);
    const gy = this.rejilla.aCelda(z);
    // La cámara dentro de un muro (una escena especial): no descarto nada.
    if (this.rejilla.esMuro(gx, gy)) {
      this.mostrarTodo();
      return;
    }
    const firma = `${gx},${gy}|${estado}`;
    if (firma === this.firma) {
      // Un movible que cambió algo, por poco que sea, puede asomarse a otra celda (CX-17): antes redondeaba a la décima
      // y 4 cm bastaban para dejarlo escondido. Comparo exacto y miro otra vez solo ese.
      for (const p of this.piezas) if (p.movible && this.cambio(p)) this.revisar(p);
      return;
    }
    this.firma = firma;
    this.activo = true;
    this.inundar(gx, gy);
    for (const p of this.piezas) {
      if (p.movible) this.cambio(p);
      this.revisar(p);
    }
  }

  private revisar(p: Pieza): void {
    if (p.movible || p.celdas.length === 0) p.celdas = this.celdasDe(p.raiz);
    this.dibujar(p.raiz, p.celdas.length === 0 || p.celdas.some((c) => this.pasos[c] >= 0));
  }

  /** ¿Se movió, giró o cambió de tamaño desde la última vez? (Y anoto cómo está ahora.) */
  private cambio(p: Pieza): boolean {
    p.raiz.updateMatrix();
    if (p.puesto.equals(p.raiz.matrix)) return false;
    p.puesto.copy(p.raiz.matrix);
    return true;
  }

  /** El menú, la introducción o una cámara suelta: se dibuja todo. */
  mostrarTodo(): void {
    if (!this.activo) return;
    this.activo = false;
    this.firma = '';
    for (const p of this.piezas) this.dibujar(p.raiz, true);
  }

  private pasosEn(gx: number, gy: number): number {
    if (gx < 0 || gy < 0 || gx >= this.rejilla.ancho || gy >= this.rejilla.alto) return -1;
    return this.pasos[gy * this.rejilla.ancho + gx];
  }

  private inundar(gx0: number, gy0: number): void {
    const { rejilla, pasos, cola } = this;
    const w = rejilla.ancho;
    pasos.fill(-1);
    cola.length = 0;
    cola.push(gy0 * w + gx0);
    pasos[cola[0]] = 0;
    for (let i = 0; i < cola.length; i++) {
      const c = cola[i];
      const gx = c % w;
      const gy = (c - gx) / w;
      // La hoja cerrada se ve (la celda cuenta), pero no lo de atrás. Si estoy en su mismo vano, veo a los dos lados.
      if (i > 0 && rejilla.esPuerta(gx, gy) && this.sellada(gx, gy)) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= rejilla.alto || rejilla.esMuro(nx, ny)) continue;
        const n = ny * w + nx;
        if (pasos[n] >= 0) continue;
        pasos[n] = pasos[c] + 1;
        cola.push(n);
      }
    }
  }

  /** Las celdas (que no son muro) que toca lo que se ve de un objeto. Vacío: no sé dónde está, se dibuja siempre. */
  private celdasDe(raiz: Object3D): number[] {
    raiz.updateWorldMatrix(true, true);
    const caja = new Box3();
    raiz.traverse((o) => {
      const malla = o as Mesh;
      if (!malla.isMesh || malla.name === 'zona-toque') return;
      malla.geometry.computeBoundingBox();
      if (malla.geometry.boundingBox) caja.union(malla.geometry.boundingBox.clone().applyMatrix4(malla.matrixWorld));
    });
    if (caja.isEmpty()) return [];
    const C = CONFIG.celda;
    const celdas: number[] = [];
    for (let gy = Math.floor(caja.min.z / C); gy <= Math.floor(caja.max.z / C); gy++)
      for (let gx = Math.floor(caja.min.x / C); gx <= Math.floor(caja.max.x / C); gx++)
        if (!this.rejilla.esMuro(gx, gy)) celdas.push(gy * this.rejilla.ancho + gx);
    return celdas;
  }

  private dibujar(raiz: Object3D, si: boolean): void {
    raiz.traverse((o) => (si ? o.layers.enable(0) : o.layers.disable(0)));
  }
}
