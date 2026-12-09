// Aquí defino los perfiles gráficos. Mi regla: el hardware limitado baja la
// resolución y quita efectos caros, pero NUNCA quita lo que genera miedo
// (oscuridad, linterna, audio espacial de ella, niebla).
//
// Los tres niveles (el id 'alta' se conserva por los ajustes y registros guardados; en pantalla se llama "Ultra"):
// - Baja: 75 % de resolución con pixelRatio 1, sin sombras ni postprocesado (el grano va por CSS).
// - Media: resolución nativa con pixelRatio hasta 1.5, sombras dinámicas, bloom básico, PBR estándar.
// - Ultra: pixelRatio hasta min(devicePixelRatio, 2), sombras 2048, SSAO, bloom cinematográfico, MSAA y polvo denso.

export type NivelCalidad = 'baja' | 'media' | 'alta';

export const NIVELES_CALIDAD: readonly NivelCalidad[] = ['baja', 'media', 'alta'];

/** Bloom: 0 sin, 1 básico (un pase a 1/4), 2 cinematográfico (dos escalas, más ancho). */
export type NivelBloom = 0 | 1 | 2;

export interface PerfilCalidad {
  /** Multiplicador de la resolución interna. */
  escalaResolucion: number;
  /** Límite de densidad de píxeles (en móviles con DPR 3 esto ahorra muchísimo). */
  pixelRatioMaximo: number;
  /** Sombras dinámicas de la linterna. */
  sombras: boolean;
  tamanoSombra: number;
  /** Tamaño en píxeles de las texturas procedurales. */
  tamanoTextura: number;
  anisotropia: number;
  /** Luces puntuales simultáneas (el resto se apagan por distancia). */
  lucesMaximas: number;
  /** Postprocesado HDR con grano, viñeta y aberración. */
  postproceso: boolean;
  /** Muestras de antialiasing en el render intermedio. */
  muestrasMSAA: number;
  /**
   * Audio 3D binaural (HRTF) para TODOS los sonidos. Los de ella son binaurales siempre, también en gama baja
   * (ver MotorAudio.reproducir): con esto apagado, el resto usa paneo simple.
   */
  audioHRTF: boolean;
  /** Halo de las luces fuertes (lámparas, la linterna de frente). Necesita postprocesado. */
  bloom: NivelBloom;
  /** Oclusión ambiental en pantalla (rincones y uniones más oscuros). Necesita postprocesado. */
  ssao: boolean;
  /** Motas de polvo que flotan en el haz de la linterna (0 = sin polvo). */
  particulas: number;
}

export const PERFILES: Record<NivelCalidad, PerfilCalidad> = {
  baja: {
    escalaResolucion: 0.75,
    pixelRatioMaximo: 1,
    sombras: false,
    tamanoSombra: 256,
    tamanoTextura: 256,
    anisotropia: 1,
    lucesMaximas: 2,
    postproceso: false,
    muestrasMSAA: 0,
    audioHRTF: false,
    bloom: 0,
    ssao: false,
    particulas: 0,
  },
  media: {
    escalaResolucion: 1,
    pixelRatioMaximo: 1.5,
    sombras: true,
    tamanoSombra: 1024,
    tamanoTextura: 512,
    anisotropia: 4,
    lucesMaximas: 4,
    postproceso: true,
    muestrasMSAA: 0,
    audioHRTF: true,
    bloom: 1,
    ssao: false,
    particulas: 140,
  },
  alta: {
    escalaResolucion: 1,
    pixelRatioMaximo: 2,
    sombras: true,
    tamanoSombra: 2048,
    tamanoTextura: 1024,
    anisotropia: 8,
    lucesMaximas: 6,
    postproceso: true,
    muestrasMSAA: 4,
    audioHRTF: true,
    bloom: 2,
    ssao: true,
    particulas: 420,
  },
};

/** El nivel de abajo (o el mismo, si ya es el más bajo). */
export function nivelInferior(nivel: NivelCalidad): NivelCalidad {
  return NIVELES_CALIDAD[Math.max(0, NIVELES_CALIDAD.indexOf(nivel) - 1)];
}

/** El nivel de arriba (o el mismo, si ya es el más alto). */
export function nivelSuperior(nivel: NivelCalidad): NivelCalidad {
  return NIVELES_CALIDAD[Math.min(NIVELES_CALIDAD.length - 1, NIVELES_CALIDAD.indexOf(nivel) + 1)];
}
