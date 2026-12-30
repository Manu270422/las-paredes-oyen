// Aquí está la bitácora técnica (M29): qué le pasó al juego por fuera del juego. Existe porque el navegador se cerró solo tres
// veces en una madrugada y no quedó nada con qué saber por qué.
//
// Un proceso que muere no avisa, así que lo que cuenta es lo último que alcanzó a decir: cada pocos segundos escribo que sigo
// aquí, en qué fase y con cuánta memoria. Si la sesión siguiente encuentra una que nunca se despidió, esa se cortó de golpe.
// Distingo cuatro cosas: la página se cerró, el proceso del navegador se cayó, el audio perdió su dispositivo y la tarjeta
// gráfica perdió su contexto. No digo de quién fue la culpa: digo qué se vio y a qué hora.
//
// Vive solo en este dispositivo, en unos pocos kilobytes, sin nada de quien juega. No se envía a ninguna parte.
import { COMPILACION } from '../config/Compilacion';
import { borrar, escribirJSON, leerJSON } from '../utilidades/Almacenamiento';

const CLAVE = 'diagnostico';
const SESIONES = 5;
const SUCESOS = 40;
const PASOS = 12;
/** Cada cuánto digo que sigo aquí (ms), y con cuánto silencio ya no estoy. */
export const LATIDO = 5000;
export const SIN_LATIDO = 3 * LATIDO;

export interface Suceso {
  readonly hora: number;
  readonly fase: string;
  readonly que: string;
  readonly dato?: string;
  /** Cuántas veces seguidas pasó lo mismo. */
  veces?: number;
}

/** Cómo estaba el juego en su último latido. */
export type EstadoTecnico = Readonly<Record<string, string | number | null>>;

export interface SesionTecnica {
  readonly id: string;
  readonly inicio: number;
  readonly version: string;
  /** La última señal de vida. */
  visto: number;
  /** Si se despidió (se cerró o se recargó la página). */
  cerrada: boolean;
  /** Si la última vez estaba tapada (otra pestaña, la app en segundo plano): ahí el sistema cierra cosas sin avisar. */
  oculta: boolean;
  ultimo: EstadoTecnico | null;
  /** Lo último que pasó en la partida, para saber qué se estaba haciendo. */
  pasos: string[];
  sucesos: Suceso[];
}

export type Final = 'abierta' | 'página cerrada' | 'cerrada en segundo plano' | 'cortada de golpe';

/** Cómo terminó una sesión, según lo que alcanzó a escribir. */
export function final(s: SesionTecnica, ahora = Date.now()): Final {
  if (s.cerrada) return 'página cerrada';
  if (ahora - s.visto < SIN_LATIDO) return 'abierta';
  return s.oculta ? 'cerrada en segundo plano' : 'cortada de golpe';
}

export const leerDiagnostico = (): SesionTecnica[] => {
  const datos = leerJSON<SesionTecnica[]>(CLAVE);
  return Array.isArray(datos) ? datos.filter((s) => s && typeof s.visto === 'number' && Array.isArray(s.sucesos)) : [];
};

const hora = (ms: number): string => new Date(ms).toLocaleTimeString('es-CO', { hour12: false });

/** En palabras, para copiarlo y mandarlo. */
export function contarSesion(s: SesionTecnica, ahora = Date.now()): string {
  const f = final(s, ahora);
  const estado = s.ultimo ? Object.entries(s.ultimo).map(([k, v]) => `${k}: ${v ?? '—'}`).join(' · ') : 'sin datos';
  const lineas = [
    `${new Date(s.inicio).toLocaleDateString('es-CO')} ${hora(s.inicio)} → ${hora(s.visto)} · ${f}${f === 'cortada de golpe' ? ' (el proceso del navegador se cayó, lo cerraron a la fuerza o se apagó el equipo)' : ''} · ${s.version}`,
    `  último latido: ${estado}`,
  ];
  if (s.pasos.length > 0) lineas.push(`  lo último en la partida: ${s.pasos.join(' → ')}`);
  for (const x of s.sucesos) lineas.push(['  ' + hora(x.hora), `[${x.fase}]`, x.que, x.dato ? `(${x.dato})` : '', x.veces ? `×${x.veces}` : ''].filter(Boolean).join(' '));
  return lineas.join('\n');
}

export class Diagnostico {
  private readonly sesion: SesionTecnica;
  private pendiente: number | null = null;

  constructor(
    private readonly fase: () => string,
    private readonly estado: () => EstadoTecnico,
  ) {
    const ahora = Date.now();
    this.sesion = { id: `${ahora.toString(36)}${Math.floor(performance.now() * 1000).toString(36)}`, inicio: ahora, version: COMPILACION, visto: ahora, cerrada: false, oculta: document.hidden, ultimo: null, pasos: [], sucesos: [] };
    const previa = leerDiagnostico().at(-1);
    if (previa && final(previa) === 'cortada de golpe') this.anotar('la sesión anterior se cortó de golpe', `última señal a las ${hora(previa.visto)}`);
    this.latir();
  }

  /** Algo que no debía pasar (o que ayuda a entenderlo). Lo mismo muchas veces es una sola línea. */
  anotar(que: string, dato?: string): void {
    const { sucesos } = this.sesion;
    const fase = this.fase();
    const corto = dato?.slice(0, 220);
    const u = sucesos[sucesos.length - 1];
    if (u && u.que === que && u.dato === corto && u.fase === fase) u.veces = (u.veces ?? 1) + 1;
    else sucesos.push({ hora: Date.now(), fase, que, ...(corto && { dato: corto }) });
    if (sucesos.length > SUCESOS) sucesos.shift();
    // Una ráfaga se escribe una sola vez; si el proceso se está muriendo, un cuarto de segundo es lo que pierdo.
    this.pendiente ??= window.setTimeout(() => this.latir(), 250);
  }

  /** Lo que va pasando en la partida. Se escribe con el siguiente latido. */
  paso(que: string): void {
    const { pasos } = this.sesion;
    if (pasos[pasos.length - 1] === que) return;
    pasos.push(que);
    if (pasos.length > PASOS) pasos.shift();
  }

  latir(): void {
    if (this.pendiente !== null) window.clearTimeout(this.pendiente);
    this.pendiente = null;
    this.sesion.visto = Date.now();
    this.sesion.oculta = document.hidden;
    try {
      this.sesion.ultimo = this.estado();
    } catch {
      // Todavía cargando: no hay nada que contar.
    }
    this.escribir();
  }

  despedir(si: boolean): void {
    this.sesion.cerrada = si;
    this.latir();
  }

  private escribir(): void {
    // Otra pestaña pudo escribir mientras tanto: solo cambio la mía.
    const otras = leerDiagnostico().filter((s) => s.id !== this.sesion.id);
    escribirJSON(CLAVE, [...otras, this.sesion].slice(-SESIONES));
  }
}

export const borrarDiagnostico = (): void => borrar(CLAVE);
