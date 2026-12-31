// Aquí junto lo que hace VIEJO a un apartamento (M17; el 401 es la referencia y el modelo para los demás pisos):
// - las texturas reales de sus muros, pisos y techos: las pido al armar el piso, las subo a la GPU de a una por
//   fotograma (una textura de 1024 sube en pocos milisegundos; varias juntas serían un tirón) y, ya todas arriba,
//   las pongo en sus materiales. Mientras tanto (o si nunca llegan) se ven las procedurales;
// - el desgaste (bordes, rincones, marcas, sombras de contacto; ver Desgaste.ts) y lo eléctrico a la vista;
// - desde M18, las tuberías por fuera del muro y lo que dejó quien vivía ahí (una malla cada cosa);
// - al destruir el nivel, devuelvo las procedurales a los materiales compartidos y suelto las texturas reales (el
//   catálogo libera la GPU y cierra sus imágenes cuando nadie más las usa);
// - si una textura no se puede subir o poner (CX-15), ese conjunto se descarta entero, su material conserva el dibujo
//   procedural, suelto lo que alcanzó a subir y el juego sigue: esto corre dentro del bucle, y una excepción lo detenía.
import { Group, type Mesh, type Object3D, type Texture, type WebGLRenderer } from 'three';
import type { BibliotecaMateriales, IdMaterial } from '../render/Materiales';
import { catalogoTexturas, type ConjuntoFoto, type IdFoto } from '../render/texturas/TexturasFoto';
import type { TramoMuro } from './ConstructorGeometria';
import { construirDesgaste, type HuellaMueble } from './Desgaste';
import { construirElectricos } from './DetallesElectricos';
import { construirDecoracion } from './DecoracionCasa';
import { construirTuberias } from './Sanitarios';
import type { Lampara } from './Lampara';
import type { DefHabitacion, DefMapa } from './datos/TiposMapa';

interface Llegada {
  readonly id: IdFoto;
  readonly conjunto: ConjuntoFoto;
  readonly pendientes: Texture[];
}

export class AcabadosAntiguos {
  /** El desgaste y lo eléctrico (va dentro del grupo del nivel: el nivel libera sus geometrías). */
  readonly objeto = new Group();
  private readonly pedidas: IdFoto[] = [];
  private readonly llegadas: Llegada[] = [];
  private readonly aplicadas: IdFoto[] = [];
  /** Las que no llegaron o no se pudieron subir (sin red, imagen dañada, GPU): esos materiales se quedan con su procedural. */
  private readonly fallidas: IdFoto[] = [];
  /** Las que ya solté por fallidas: al destruir no se sueltan otra vez. */
  private readonly sueltas = new Set<IdFoto>();
  private destruido = false;

  /**
   * @param geometria el grupo de la geometría estática: de sus mallas saco qué materiales con textura real usa el piso.
   * @param habitacionEn a qué cuarto pertenece un punto (en metros).
   */
  constructor(
    def: DefMapa,
    geometria: Object3D,
    tramos: readonly TramoMuro[],
    lamparas: readonly Lampara[],
    muebles: readonly HuellaMueble[],
    habitacionEn: (x: number, z: number) => DefHabitacion | null,
    private readonly materiales: BibliotecaMateriales,
  ) {
    this.objeto.name = 'acabados-antiguos';
    const antiguo = (x: number, z: number) => habitacionEn(x, z)?.antiguo === true;
    const fotos = new Set<IdFoto>();
    geometria.traverse((o) => {
      const malla = o as Mesh;
      if (!malla.isMesh || Array.isArray(malla.material)) return;
      const foto = materiales.fotoDe(malla.material.name as IdMaterial);
      if (foto) fotos.add(foto);
    });
    if (fotos.size === 0 && !def.electricos?.length && !def.tuberias?.length && !def.adornos?.length) return;

    const desgaste = construirDesgaste(
      {
        tramos,
        marcas: def.marcas ?? [],
        bombillos: lamparas.filter((l) => l.tipo === 'bombillo' && antiguo(l.posicion.x, l.posicion.z)).map((l) => l.posicion),
        muebles: muebles.filter((m) => m.caja && antiguo((m.caja.minX + m.caja.maxX) / 2, (m.caja.minZ + m.caja.maxZ) / 2)),
      },
      materiales,
    );
    if (desgaste) {
      this.objeto.add(desgaste);
      fotos.add('suciedad');
    }
    const electricos = construirElectricos(def.electricos ?? [], materiales);
    if (electricos) this.objeto.add(electricos);
    const tuberias = construirTuberias(def.tuberias ?? [], materiales);
    if (tuberias) this.objeto.add(tuberias);
    // Los volteables se arman aparte, porque se mueven (ObjetosCuriosos.ts).
    const decoracion = construirDecoracion((def.adornos ?? []).filter((a) => !a.volteable), materiales);
    if (decoracion) this.objeto.add(decoracion);

    const { tamano, anisotropia } = materiales.detalle;
    for (const id of fotos) {
      this.pedidas.push(id);
      void catalogoTexturas.pedir(id, tamano, anisotropia).then((conjunto) => {
        if (this.destruido) return;
        if (!conjunto) {
          this.fallidas.push(id);
          return;
        }
        const pendientes = [conjunto.color, conjunto.normal, conjunto.rugosidad].filter((t): t is Texture => t !== null);
        this.llegadas.push({ id, conjunto, pendientes });
      });
    }
  }

  /** ¿Quedan texturas por subir o por poner? (Para las pruebas y las mediciones.) */
  get pendientes(): number {
    return this.pedidas.length - this.aplicadas.length - this.fallidas.length;
  }

  /** Las texturas reales ya puestas. */
  get puestas(): readonly IdFoto[] {
    return this.aplicadas;
  }

  /** Las que no llegaron. */
  get sinLlegar(): readonly IdFoto[] {
    return this.fallidas;
  }

  /**
   * Una cosa por fotograma: subo una textura que llegó o, si su conjunto ya está arriba, la pongo en sus materiales.
   * Devuelve true si hizo algo (para no juntarlo con otra subida en el mismo fotograma).
   */
  actualizar(webgl: WebGLRenderer): boolean {
    const llegada = this.llegadas[0];
    if (!llegada || this.destruido) return false;
    try {
      const textura = llegada.pendientes.shift();
      if (textura) {
        webgl.initTexture(textura);
        return true;
      }
      this.materiales.aplicarFoto(llegada.id, llegada.conjunto);
      this.llegadas.shift();
      this.aplicadas.push(llegada.id);
    } catch (causa) {
      this.descartar(llegada.id, causa);
    }
    return true;
  }

  /** Un conjunto que no se pudo subir o poner: vuelve el procedural y suelto sus texturas (una sola vez). */
  private descartar(id: IdFoto, causa: unknown): void {
    this.llegadas.shift();
    this.fallidas.push(id);
    this.materiales.aplicarFoto(id, null);
    this.sueltas.add(id);
    catalogoTexturas.soltar(id);
    console.warn(`No pude subir la textura «${id}»: se queda la procedural.`, causa);
  }

  /** El nivel se destruye: los materiales compartidos vuelven a sus procedurales y suelto lo pedido. */
  destruir(): void {
    this.destruido = true;
    this.llegadas.length = 0;
    for (const id of this.aplicadas.splice(0)) this.materiales.aplicarFoto(id, null);
    for (const id of this.pedidas.splice(0)) if (!this.sueltas.has(id)) catalogoTexturas.soltar(id);
  }
}
