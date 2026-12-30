// Aquí están las estrellas fosforescentes del techo de un cuarto de niño (M25). De día no son nada: plástico crema. Se cargan
// con la linterna, cada una con la luz que le tocó, y al quitársela quedan encendidas un rato, en verde, cada vez menos.
// Con la linterna apuntando al techo se ven regadas; a oscuras se ve qué dibujan. El juego no lo dice nunca.
// No alumbran nada, no cambian lo que ve ni lo que oye nadie, y cuestan una llamada de dibujo.
import { BufferGeometry, DataTexture, Float32BufferAttribute, FloatType, Mesh, MeshStandardMaterial, NearestFilter, RGBAFormat, Vector3 } from 'three';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import { crearGenerador } from '../utilidades/Aleatorio';

/** Dónde va cada una: [x, y] en celdas, y su tamaño de punta a punta (m; 4,5 cm por defecto). */
export type DefEstrellas = readonly (readonly [x: number, y: number, tamano?: number])[];

/** Lo que tarda en cargarse una con la linterna de lleno (s), y en qué tiempo se le va casi toda la luz (s). */
const CARGAR = 1.1;
const SE_APAGA = 16;
/** Con la linterna encendida en el cuarto, aunque no les apunte, algo reciben. */
const DE_REBOTE = 0.13;
/** Más lejos no se distinguen (m). */
const SE_VEN = 11;

const PLASTICO = 0xc9cba4;
const BRILLO = 0x35d47c;

export class EstrellasTecho {
  readonly objeto: Mesh<BufferGeometry, MeshStandardMaterial>;
  /** La luz que guarda cada una (0..1). */
  readonly carga: Float32Array;
  /** La misma carga como la lee la tarjeta: un punto por estrella, y cada estrella mira solo el suyo. */
  private readonly brillo: DataTexture;
  private readonly centros: Vector3[];
  private readonly hacia = new Vector3();
  private readonly eje = new Vector3();
  private quietas = false;

  constructor(def: DefEstrellas) {
    const azar = crearGenerador(26);
    const posiciones: number[] = [];
    const normales: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const y = CONFIG.alturaTecho - 0.004;
    this.centros = def.map(([x, z]) => new Vector3(x * CONFIG.celda, y, z * CONFIG.celda));
    def.forEach(([, , tamano = 0.045], k) => {
      const c = this.centros[k];
      const giro = azar() * Math.PI;
      const base = posiciones.length / 3;
      const punto = (x: number, z: number): void => {
        posiciones.push(x, y, z);
        normales.push(0, -1, 0);
        uvs.push((k + 0.5) / def.length, 0.5);
      };
      punto(c.x, c.z);
      for (let i = 0; i < 10; i++) {
        const r = (tamano / 2) * (i % 2 ? 0.45 : 1);
        const a = giro + (i / 10) * Math.PI * 2;
        punto(c.x + Math.cos(a) * r, c.z + Math.sin(a) * r);
        // Miran hacia abajo.
        indices.push(base, base + 1 + i, base + 1 + ((i + 1) % 10));
      }
    });
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(posiciones, 3));
    g.setAttribute('normal', new Float32BufferAttribute(normales, 3));
    g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    this.brillo = new DataTexture(new Float32Array(def.length * 4), def.length, 1, RGBAFormat, FloatType);
    this.brillo.magFilter = this.brillo.minFilter = NearestFilter;
    this.objeto = new Mesh(g, new MeshStandardMaterial({ color: PLASTICO, roughness: 0.5, metalness: 0, emissive: BRILLO, emissiveMap: this.brillo }));
    this.objeto.name = 'estrellas';
    this.carga = new Float32Array(def.length);
    this.pintar();
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    const ojo = ctx.camara.position;
    const { linterna } = ctx;
    const cerca = ojo.distanceTo(this.centros[0]) < SE_VEN;
    if (!cerca && this.quietas) return;
    const cuarto = ctx.nivel.habitacionEn(this.centros[0].x, this.centros[0].z)?.id;
    const adentro = ctx.nivel.habitacionEn(ojo.x, ojo.z)?.id === cuarto;
    this.eje.copy(linterna.objetivo.position).sub(linterna.luz.position).normalize();
    const bordeCos = Math.cos(linterna.luz.angle);
    let alguna = false;
    this.centros.forEach((c, k) => {
      let luz = 0;
      if (adentro && linterna.iluminando) {
        const d = this.hacia.copy(c).sub(linterna.luz.position).length();
        const cos = this.hacia.dot(this.eje) / d;
        if (cos > bordeCos) luz = linterna.factor * Math.min(1, ((cos - bordeCos) / (1 - bordeCos)) * 2.2) * Math.min(1, 7 / (d * d));
      }
      const tope = Math.max(luz, adentro && linterna.iluminando ? DE_REBOTE * linterna.factor : 0);
      if (this.carga[k] < tope) this.carga[k] = Math.min(tope, this.carga[k] + (dt * Math.max(luz, 0.05)) / CARGAR);
      // Se va rápido al principio y muy despacio al final, como las de verdad.
      else this.carga[k] *= Math.exp((-dt / SE_APAGA) * (0.45 + 1.6 * this.carga[k]));
      if (this.carga[k] > 0.004) alguna = true;
      else this.carga[k] = 0;
    });
    this.quietas = !alguna;
    this.pintar();
  }

  private pintar(): void {
    const d = this.brillo.image.data as Float32Array;
    this.carga.forEach((f, k) => d.fill(f, k * 4, k * 4 + 3));
    this.brillo.needsUpdate = true;
  }

  restablecer(): void {
    this.carga.fill(0);
    this.quietas = false;
    this.pintar();
  }
}
