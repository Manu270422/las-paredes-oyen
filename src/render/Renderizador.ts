// Aquí envuelvo el WebGLRenderer de Three.js (lo uso como librería de
// dibujo, no como motor). Me encargo de: calidad, tamaño de pantalla,
// densidad de píxeles, sombras, postprocesado y RESOLUCIÓN DINÁMICA,
// que baja la resolución sola si el equipo no mantiene los FPS.
import {
  ACESFilmicToneMapping,
  NoToneMapping,
  PCFShadowMap,
  SRGBColorSpace,
  WebGLRenderer,
  type Camera,
  type Object3D,
  type Scene,
} from 'three';
import type { PerfilCalidad } from '../config/PerfilesCalidad';
import { EstrenoPorTandas } from './EstrenoPorTandas';
import { crearLente, MascaraLente } from './Lente';
import { cerrarEtapa } from '../nucleo/EtapasCarga';
import { ResolucionDinamica } from './ResolucionDinamica';
import { limiteFps } from './RitmoFotogramas';
import { PostProceso, type ParametrosEfectos } from './PostProceso';

export class Renderizador {
  readonly webgl: WebGLRenderer;
  readonly efectos: ParametrosEfectos = { estres: 0, escuchando: 0, interferencia: 0, pulso: 0, susto: 0, lente: crearLente() };
  brillo = 1;
  /** Mis ojos hechos a la oscuridad (1 = como siempre). Solo lo sube un refugio: a oscuras, o con el ojo en una mirilla. */
  adaptacion = 1;
  reducirDestellos = false;

  private perfil: PerfilCalidad;
  private post: PostProceso | null = null;
  private ancho = 1;
  private alto = 1;
  private readonly resolucion = new ResolucionDinamica();
  private tiempoTotal = 0;
  /** Un piso recién armado que se está dibujando por tandas (null: ya se dibuja todo). */
  private estreno: EstrenoPorTandas | null = null;
  private armando = false;
  private readonly mascara: MascaraLente;

  constructor(lienzo: HTMLCanvasElement, perfil: PerfilCalidad) {
    this.webgl = new WebGLRenderer({
      canvas: lienzo,
      antialias: false,
      powerPreference: 'high-performance',
      stencil: false,
    });
    this.webgl.outputColorSpace = SRGBColorSpace;
    this.webgl.shadowMap.type = PCFShadowMap;
    this.mascara = new MascaraLente(lienzo);
    this.perfil = perfil;
    this.aplicarPerfil(perfil);
  }

  /** Reviso si la GPU puede renderizar en buffers de media precisión (HDR). */
  private soportaHDR(): boolean {
    const ext = this.webgl.extensions;
    return ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float');
  }

  aplicarPerfil(perfil: PerfilCalidad): void {
    this.perfil = perfil;
    this.webgl.shadowMap.enabled = perfil.sombras;
    const quierePost = perfil.postproceso && this.soportaHDR();
    const opciones = { muestras: perfil.muestrasMSAA, bloom: perfil.bloom, ssao: perfil.ssao };
    if (quierePost && !this.post) this.post = new PostProceso(opciones);
    if (quierePost && this.post) this.post.fijarOpciones(opciones);
    if (!quierePost && this.post) {
      this.post.liberar();
      this.post = null;
    }
    // Sin postprocesado dejo que Three.js haga el tone mapping y uso un grano CSS barato.
    this.webgl.toneMapping = this.post ? NoToneMapping : ACESFilmicToneMapping;
    document.body.classList.toggle('sin-postproceso', !this.post);
    this.resolucion.reiniciar();
    this.redimensionar(this.ancho, this.alto);
  }

  redimensionar(ancho: number, alto: number): void {
    this.ancho = ancho;
    this.alto = alto;
    const densidad =
      Math.min(window.devicePixelRatio || 1, this.perfil.pixelRatioMaximo) *
      this.perfil.escalaResolucion *
      this.resolucion.actual;
    this.webgl.setPixelRatio(densidad);
    // false: no toco el estilo CSS del lienzo; el CSS ya lo estira al 100%.
    this.webgl.setSize(ancho, alto, false);
    this.post?.redimensionar(Math.floor(ancho * densidad), Math.floor(alto * densidad));
  }

  /** Mido el rendimiento real y ajusto la resolución cada 2 segundos (ver ResolucionDinamica). */
  private ajustarResolucion(dtReal: number): void {
    if (this.resolucion.medir(dtReal, limiteFps())) this.redimensionar(this.ancho, this.alto);
  }

  /** ¿La lente de una mirilla curva la imagen? (Sin posprocesado solo la recorta.) */
  get curvaLente(): boolean {
    return this.post !== null;
  }

  /** La escala de resolución que se está usando (0.5 a 1). */
  get escalaResolucion(): number {
    return this.resolucion.actual;
  }

  /** Lo que queda por bajar de resolución (0.5: nada). Lo usa el gestor de calidad para decidir si baja un nivel. */
  get resolucionDinamica(): number {
    return this.resolucion.margen;
  }

  /**
   * Compilo los sombreadores de lo que se va a ver (`objeto`, con las luces de `escena`) PARA EL MISMO DESTINO en que
   * se dibuja: con posproceso, la escena va a una textura intermedia (salida lineal, sin tono) y Three compila otro
   * programa que para la pantalla. Compilar para la pantalla no servía: el programa de verdad se compilaba al primer
   * vistazo (un tirón de ~160 ms en Media, M16).
   * Si falla, la promesa se rechaza (nunca lanza en medio del bucle) y el destino de dibujo vuelve a ser el de antes
   * (CX-12): sin eso, el fotograma siguiente se dibujaba en la textura intermedia.
   */
  compilar(objeto: Object3D, camara: Camera, escena: Scene | null = null): Promise<unknown> {
    // Armando un piso en un viaje: sus programas los pide el estreno, de a pocos por fotograma.
    if (this.armando) return Promise.resolve();
    const anterior = this.webgl.getRenderTarget();
    try {
      this.webgl.setRenderTarget(this.post?.destinoEscena ?? null);
      // La parte síncrona (crear y enlazar los programas) ocurre ya; la promesa solo espera a que estén listos.
      return this.webgl.compileAsync(objeto, camara, escena);
    } catch (causa) {
      return Promise.reject(causa instanceof Error ? causa : new Error(String(causa)));
    } finally {
      this.webgl.setRenderTarget(anterior);
    }
  }

  /** Durante la carga: compilo los sombreadores de la escena y, ya listos, la dibujo entera una vez. Nunca lanza. */
  precalentar(escena: Scene, camara: Camera): Promise<void> {
    cerrarEtapa('mundo');
    return this.compilar(escena, camara).then(
      () => this.calentar(escena, camara),
      (causa: unknown) => console.warn('No pude compilar los sombreadores por adelantado.', causa),
    );
  }

  /**
   * Dibujo la escena una vez con TODO (también lo que queda fuera de la vista): su geometría, sus texturas y sus
   * sombras suben a la GPU ahora, durante la carga, y no en el primer vistazo del jugador. Si falla, el juego sigue:
   * solo se pierde la ventaja.
   */
  private calentar(escena: Scene, camara: Camera): void {
    const anterior = this.webgl.getRenderTarget();
    const recortados: Object3D[] = [];
    try {
      escena.traverseVisible((o) => {
        if (!o.frustumCulled) return;
        o.frustumCulled = false;
        recortados.push(o);
      });
      this.webgl.setRenderTarget(this.post?.destinoEscena ?? null);
      this.webgl.render(escena, camara);
    } catch (causa) {
      console.warn('No pude dibujar la escena por adelantado.', causa);
    } finally {
      for (const o of recortados) o.frustumCulled = true;
      this.webgl.setRenderTarget(anterior);
    }
  }

  /**
   * Cambio de piso: `armar` pone el piso nuevo, `grupo` lo devuelve ya armado, y desde el próximo fotograma lo dibujo
   * por tandas (ver EstrenoPorTandas).
   */
  estrenarPiso(armar: () => void, grupo: () => Object3D, camara: Camera): void {
    this.armando = true;
    try {
      armar();
    } finally {
      this.armando = false;
    }
    // Las luces salen de la escena: con otras, el programa sería otro.
    const nivel = grupo();
    const escena = nivel.parent as Scene | null;
    this.estreno = new EstrenoPorTandas(nivel, camara, (o) => this.compilar(o, camara, escena));
  }

  /** Se acabó el plazo: el próximo dibujo muestra el piso entero (y solo si sale bien termina el estreno). */
  apurarEstreno(): void {
    this.estreno?.apurar();
  }

  /** ¿Se está estrenando un piso todavía? */
  get estrenando(): boolean {
    return this.estreno !== null;
  }

  dibujar(escena: Scene, camara: Camera, dt: number, dtReal: number): void {
    const estreno = this.estreno;
    if (!estreno) {
      this.dibujarEscena(escena, camara, dt, dtReal);
      return;
    }
    estreno.dibujar(() => this.dibujarEscena(escena, camara, dt, 1));
    if (estreno.terminado) this.estreno = null;
  }

  private dibujarEscena(escena: Scene, camara: Camera, dt: number, dtReal: number): void {
    this.tiempoTotal += dt;
    this.ajustarResolucion(dtReal);
    this.mascara.actualizar(this.post ? null : this.efectos.lente);
    if (this.post) {
      this.post.dibujar(this.webgl, escena, camara, this.tiempoTotal, this.brillo * this.adaptacion, this.reducirDestellos, this.efectos);
    } else {
      this.webgl.toneMappingExposure = this.brillo * this.adaptacion;
      this.webgl.render(escena, camara);
    }
  }
}
