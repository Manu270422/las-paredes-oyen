// Aquí está el gestor dinámico de rendimiento (el "QualityManager"). Decide qué perfil gráfico se usa y lo aplica a
// todo lo que depende de él (render, linterna, audio, materiales, polvo).
//
// Con la calidad en "Auto":
// 1. Al arrancar uso lo que ya medí en partidas anteriores en este dispositivo; si nunca medí, una heurística
//    conservadora (DetectorDispositivo).
// 2. Mientras se JUEGA (no en menús: ahí no hay nada que dibujar y los FPS mienten) mido los FPS en ventanas de
//    4 s. La resolución dinámica del Renderizador reacciona primero (baja hasta el 50 %). Si aun con la resolución
//    al mínimo el juego sigue por debajo de 24 FPS dos ventanas seguidas, bajo un nivel en vivo: cambiar las sombras
//    recompila shaders y da un tirón, pero jugar a 15 FPS es peor.
// 3. Si va sobrado (más de 55 FPS a resolución completa durante 40 s), anoto que el dispositivo aguanta el nivel de
//    arriba y lo uso en la próxima partida. Nunca subo en vivo: un tirón en medio del silencio de un piso es un
//    susto que nadie pidió.
// Con un nivel elegido a mano no mido nada: el jugador manda.
import type { GestorAjustes } from '../config/Ajustes';
import { NIVELES_CALIDAD, PERFILES, nivelInferior, nivelSuperior, type NivelCalidad, type PerfilCalidad } from '../config/PerfilesCalidad';
import { sugerirCalidad, type InfoDispositivo } from '../plataforma/DetectorDispositivo';
import { fijarLimiteFps } from './RitmoFotogramas';
import { escribirJSON, leerJSON } from '../utilidades/Almacenamiento';

const CLAVE_MEDIDA = 'calidad-medida';

/** Lo que el medidor recomienda después de una ventana. */
export type DecisionCalidad = 'bajar-nivel' | 'subir-proxima' | null;

export const UMBRALES_FPS = {
  ventana: 4,
  lento: 24,
  /** Resolución dinámica a partir de la cual ya no queda margen para bajarla más. */
  resolucionMinima: 0.65,
  ventanasLentas: 2,
  rapido: 55,
  ventanasRapidas: 10,
} as const;

/** La medición sola, sin efectos, para poder probarla. */
export class MedidorFps {
  private tiempo = 0;
  private fotogramas = 0;
  private lentas = 0;
  private rapidas = 0;

  /** Cuento un fotograma. Devuelvo una decisión al cerrar cada ventana (si hay). */
  contar(dtReal: number, resolucionDinamica: number): DecisionCalidad {
    // Un tirón enorme (pestaña oculta, el sistema que congela la app) no es el rendimiento del juego.
    if (dtReal <= 0 || dtReal > 0.5) return null;
    this.tiempo += dtReal;
    this.fotogramas++;
    if (this.tiempo < UMBRALES_FPS.ventana) return null;
    const fps = this.fotogramas / this.tiempo;
    this.tiempo = 0;
    this.fotogramas = 0;
    const sinMargen = resolucionDinamica <= UMBRALES_FPS.resolucionMinima;
    this.lentas = fps < UMBRALES_FPS.lento && sinMargen ? this.lentas + 1 : 0;
    this.rapidas = fps > UMBRALES_FPS.rapido && resolucionDinamica >= 0.99 ? this.rapidas + 1 : 0;
    if (this.lentas >= UMBRALES_FPS.ventanasLentas) {
      this.reiniciar();
      return 'bajar-nivel';
    }
    if (this.rapidas >= UMBRALES_FPS.ventanasRapidas) {
      this.reiniciar();
      return 'subir-proxima';
    }
    return null;
  }

  reiniciar(): void {
    this.tiempo = 0;
    this.fotogramas = 0;
    this.lentas = 0;
    this.rapidas = 0;
  }
}

/** El techo de la autodetección: en un celular modesto no subo a Ultra aunque un menú vacío vaya rápido. */
export function techoAutomatico(info: InfoDispositivo): NivelCalidad {
  if (!info.esMovil) return 'alta';
  return info.memoriaGB >= 8 && info.nucleos >= 8 ? 'alta' : 'media';
}

function esNivel(valor: unknown): valor is NivelCalidad {
  return typeof valor === 'string' && (NIVELES_CALIDAD as readonly string[]).includes(valor);
}

export class GestorCalidad {
  private nivelActual: NivelCalidad;
  private readonly medidor = new MedidorFps();
  /** Lo que hay que hacer con un perfil nuevo (lo pone el juego cuando ya existen render, linterna y audio). */
  alCambiar: (perfil: PerfilCalidad, nivel: NivelCalidad) => void = () => {};

  constructor(
    private readonly ajustes: GestorAjustes,
    private readonly dispositivo: InfoDispositivo,
  ) {
    this.nivelActual = this.calcularNivel();
    fijarLimiteFps(ajustes.valores.limitarFps ? 30 : 0);
    ajustes.suscribir((valores, clave) => {
      fijarLimiteFps(valores.limitarFps ? 30 : 0);
      if (clave !== 'calidad' && clave !== null) return;
      this.medidor.reiniciar();
      this.aplicar(this.calcularNivel());
    });
  }

  get nivel(): NivelCalidad {
    return this.nivelActual;
  }

  get perfil(): PerfilCalidad {
    return PERFILES[this.nivelActual];
  }

  get automatico(): boolean {
    return this.ajustes.valores.calidad === 'auto';
  }

  private calcularNivel(): NivelCalidad {
    const elegida = this.ajustes.valores.calidad;
    if (elegida !== 'auto') return elegida;
    const medida = leerJSON<unknown>(CLAVE_MEDIDA);
    return esNivel(medida) ? medida : sugerirCalidad(this.dispositivo);
  }

  private aplicar(nivel: NivelCalidad): void {
    if (nivel === this.nivelActual) return;
    this.nivelActual = nivel;
    this.alCambiar(PERFILES[nivel], nivel);
  }

  /** Cada fotograma dibujado. Solo mide en Auto y mientras se juega. */
  medir(dtReal: number, jugando: boolean, resolucionDinamica: number): void {
    if (!this.automatico || !jugando) return;
    const decision = this.medidor.contar(dtReal, resolucionDinamica);
    if (decision === 'bajar-nivel' && this.nivelActual !== 'baja') {
      const nivel = nivelInferior(this.nivelActual);
      escribirJSON(CLAVE_MEDIDA, nivel);
      this.aplicar(nivel);
    } else if (decision === 'subir-proxima') {
      const techo = techoAutomatico(this.dispositivo);
      const siguiente = nivelSuperior(this.nivelActual);
      if (NIVELES_CALIDAD.indexOf(siguiente) <= NIVELES_CALIDAD.indexOf(techo)) escribirJSON(CLAVE_MEDIDA, siguiente);
    }
  }
}
