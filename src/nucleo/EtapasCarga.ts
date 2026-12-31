// Aquí mido la carga por etapas y aviso cuánto lleva. Los tiempos quedan en las medidas del navegador
// (performance.getEntriesByType('measure'), con el prefijo "carga:"): los lee la pestaña Rendimiento y la app de
// medición de Android, y no cuestan nada. Lo que se muestra es el avance REAL: aquí no hay esperas inventadas.

export type EtapaCarga = 'arranque' | 'sonidos' | 'texturas' | 'mundo' | 'sombreadores';

let anterior = 0;
let terminada = false;

/** Termina una etapa: va desde el final de la anterior (la primera, desde que abrió la página) hasta ahora. */
export function cerrarEtapa(nombre: EtapaCarga): void {
  if (terminada) return;
  const ahora = performance.now();
  performance.measure(`carga:${nombre}`, { start: anterior, end: ahora });
  anterior = ahora;
}

/** La carga entera, hasta que el jugador ya puede tocar la pantalla. */
export function cerrarCarga(): void {
  if (terminada) return;
  terminada = true;
  performance.measure('carga:total', { start: 0, end: performance.now() });
}

type AlAvanzar = (fraccion: number) => void;
let alAvanzar: AlAvanzar | null = null;

export function escucharAvance(f: AlAvanzar | null): void {
  alAvanzar = f;
}

export function avisarAvance(fraccion: number): void {
  alAvanzar?.(fraccion);
}

/** Lo que hay que tener pintado antes de armar el mundo (lo registra main.ts; corre junto con las texturas). */
type Preparacion = (detalle: { readonly tamano: number; readonly anisotropia: number }) => Promise<void>;
const preparaciones: Preparacion[] = [];

export function prepararAntesDelMundo(p: Preparacion): void {
  preparaciones.push(p);
}

export async function hacerPreparaciones(detalle: { readonly tamano: number; readonly anisotropia: number }): Promise<void> {
  await Promise.all(preparaciones.map((p) => p(detalle)));
}
