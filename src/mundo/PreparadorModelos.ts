// Aquí preparo los modelos que van llegando para que verlos por primera vez no trabe el juego (M18; antes vivía en
// Nivel.ts). Cada modelo pasa por pasos, y hago UN paso por fotograma dibujado:
//   1. subo sus texturas a la GPU, de a una;
//   2. compilo sus sombreadores, con las luces de la escena y para el destino en que se dibuja de verdad;
//   3. lo pongo en su mueble y lo dibujo una vez aunque no esté a la vista (así su geometría y sus sombras también
//      quedan en la GPU antes de que el jugador se dé vuelta y lo mire).
// Dos reglas:
// - Por fotograma DIBUJADO, no por paso de simulación: cuando el equipo se atrasa, el bucle simula varios pasos antes
//   de dibujar, y hacer una subida en cada uno alargaba justo el fotograma que ya venía lento (CX-13).
// - Si algo falla en cualquier paso (al subir, al compilar o al encajar), ese modelo se descarta y su mueble se queda
//   con las piezas provisionales. Nunca se pone un modelo a medio preparar ni se cae el juego (CX-12).
import { Texture, type Camera, type Mesh, type Object3D, type Scene, type WebGLRenderer } from 'three';
import type { Mueble } from './Muebles';

/** Lo que necesito de quien dibuja (el Renderizador del juego). */
export interface Compilador {
  readonly webgl: Pick<WebGLRenderer, 'initTexture' | 'info'>;
  compilar(objeto: Object3D, camara: Camera, escena?: Scene | null): Promise<unknown>;
}

interface Llegado {
  readonly mueble: Mueble;
  readonly modelo: Object3D;
  /** Lo que ajusto cuando ya está puesto (la pantalla del televisor, las agujas del reloj). Recibe el encaje. */
  readonly alPoner: ((encaje: Object3D) => void) | null;
  /** Las texturas que le faltan por subir. */
  readonly texturas: Texture[];
  /** Se descartó: quien lo pidió lo suelta ya (sus texturas y su geometría no esperan al cambio de piso). */
  readonly alDescartar: (() => void) | null;
}

/** Las texturas de un modelo, una vez cada una. */
function texturasDe(objeto: Object3D): Texture[] {
  const texturas = new Set<Texture>();
  objeto.traverse((o) => {
    const malla = o as Mesh;
    if (!malla.isMesh) return;
    for (const m of Array.isArray(malla.material) ? malla.material : [malla.material])
      for (const valor of Object.values(m as unknown as Record<string, unknown>)) if (valor instanceof Texture) texturas.add(valor);
  });
  return [...texturas];
}

export class PreparadorModelos {
  private readonly llegados: Llegado[] = [];
  /** Compilados y listos para ponerse. */
  private readonly listos: Llegado[] = [];
  /** Los que mandé a compilar y no han vuelto. */
  private compilando = 0;
  private descartados = 0;
  private ultimoCuadro = -1;
  /** Lo que se está dibujando este fotograma aunque no se vea (ver `estrenar`): cada malla vuelve a lo suyo después. */
  private estrenando: Mesh[] = [];
  private readonly porEstrenar: Object3D[] = [];
  private destruido = false;

  /** @param alEstrenar avisa cuando algo ya se dibujó una vez (vuelve a mandar quién se ve desde dónde). */
  constructor(private readonly alEstrenar: () => void = () => undefined) {}

  /** Llegó un modelo del catálogo: espera su turno. */
  agregar(mueble: Mueble, modelo: Object3D, alPoner: Llegado['alPoner'], alDescartar: Llegado['alDescartar'] = null): void {
    if (this.destruido) return;
    this.llegados.push({ mueble, modelo, alPoner, texturas: texturasDe(modelo), alDescartar });
  }

  /** Cosas del nivel que conviene dibujar una vez antes de que el jugador las mire (ya están en la escena). */
  estrenar(objeto: Object3D): void {
    if (!this.destruido) this.porEstrenar.push(objeto);
  }

  /** ¿Cuántos modelos siguen en camino? (Para las pruebas y las mediciones.) */
  get pendientes(): number {
    return this.llegados.length + this.compilando + this.listos.length;
  }

  /** Los que no se pudieron preparar: sus muebles se quedaron con las piezas provisionales. */
  get fallidos(): number {
    return this.descartados;
  }

  /**
   * Un paso. Se puede llamar en cada paso de simulación: hago como mucho uno por fotograma dibujado. `despues` es lo
   * que hago si no hay modelos esperando (las texturas de los muros): también sube a la GPU, así que comparte el turno.
   */
  actualizar(r: Compilador, camara: Camera, escena: Scene, despues: () => void): void {
    const cuadro = r.webgl.info.render.frame;
    if (cuadro === this.ultimoCuadro || this.destruido) return;
    this.ultimoCuadro = cuadro;
    this.terminarEstreno();
    const listo = this.listos.shift();
    if (listo) {
      this.poner(listo);
      return;
    }
    const llegado = this.llegados[0];
    if (llegado) {
      this.preparar(llegado, r, camara, escena);
      return;
    }
    const objeto = this.porEstrenar.shift();
    if (objeto) this.empezarEstreno(objeto);
    else {
      // Lo de después también corre en el bucle: si falla, lo digo y el juego sigue (CX-15).
      try {
        despues();
      } catch (causa) {
        console.warn('Falló un paso de la preparación del nivel: sigo sin él.', causa);
      }
    }
  }

  private preparar(llegado: Llegado, r: Compilador, camara: Camera, escena: Scene): void {
    try {
      const textura = llegado.texturas.shift();
      if (textura) {
        r.webgl.initTexture(textura);
        return;
      }
      this.llegados.shift();
      this.compilando++;
      r.compilar(llegado.modelo, camara, escena).then(
        () => {
          this.compilando--;
          if (!this.destruido) this.listos.push(llegado);
        },
        (causa: unknown) => {
          this.compilando--;
          this.descartar(llegado, causa);
        },
      );
    } catch (causa) {
      const i = this.llegados.indexOf(llegado);
      if (i >= 0) this.llegados.splice(i, 1);
      this.descartar(llegado, causa);
    }
  }

  private poner(llegado: Llegado): void {
    const { mueble, modelo, alPoner } = llegado;
    try {
      if (!mueble.ponerModelo(modelo) || !mueble.modelo) throw new Error('El modelo no cabe en el hueco de su mueble');
      alPoner?.(mueble.modelo);
      this.empezarEstreno(mueble.modelo);
    } catch (causa) {
      mueble.quitarModelo();
      this.descartar(llegado, causa);
    }
  }

  private descartar(llegado: Llegado, causa: unknown): void {
    if (this.destruido) return;
    this.descartados++;
    llegado.alDescartar?.();
    console.warn(`No pude preparar el modelo de un mueble (${llegado.mueble.tipo}): se queda con sus piezas.`, causa);
  }

  /** Por un fotograma, three lo dibuja aunque esté fuera de la vista (la GPU descarta lo que queda detrás). */
  private empezarEstreno(objeto: Object3D): void {
    objeto.traverse((o) => {
      const malla = o as Mesh;
      if (!malla.isMesh || !malla.frustumCulled) return;
      malla.frustumCulled = false;
      malla.layers.enable(0);
      this.estrenando.push(malla);
    });
  }

  private terminarEstreno(): void {
    if (this.estrenando.length === 0) return;
    for (const malla of this.estrenando) malla.frustumCulled = true;
    this.estrenando = [];
    this.alEstrenar();
  }

  destruir(): void {
    this.destruido = true;
    this.terminarEstreno();
    this.llegados.length = 0;
    this.listos.length = 0;
    this.porEstrenar.length = 0;
  }
}
