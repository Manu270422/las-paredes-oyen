// Tipos de sondas.mjs para su prueba (pruebas/recorridos/medicionAndroid.spec.ts), que es TypeScript.
export interface Lectura { cuadros: number; conManos: number; porModelo?: Record<string, number>; variante?: string | null; triangulos?: number }
export interface Arranque {
  hastaInicioMs: number; gestoAMenuMs: number; empezarAJugableMs: number; deMaquinaMs: number; gestoAJugableMs: number;
  manos: { cargaMs: number; gestoAPrimerDibujoMs: number; trasElPrimerCuadroMs: number } | null;
  variante: string | null; valido: boolean; motivo: string | null;
}
export interface Juicio { valido: boolean; motivo: string | null; variante: string | null; triangulosDelModelo: number; pctCuadrosConManos: number }
export interface Comparacion {
  que: string; sesion: string | null; orden: string; concluye: boolean; reparos: string[]; inconcluyentes: Record<string, string>;
  valores: Record<string, { sinManos: number; conManos: number; diferencia: number; ruido: number; seDistingue: boolean } | null> | null;
}
export declare const SONDA: string;
export declare const LEER_SONDA: string;
export declare const LEER: string;
export declare const PASEO: string;
export declare const AL_PISO: string;
export declare const PASEOS: Readonly<Record<string, { ruta: ReadonlyArray<readonly [number, number]>; puertas: readonly string[] }>>;
export declare function juzgarArranque(l: unknown, conManos: boolean | undefined): Arranque;
export declare function juzgarManos(lecturas: ReadonlyArray<Lectura | null>, conManos: boolean | undefined, calidad: string): Juicio;
export interface Calor { bateriaC: number | null; avisoTermico: number | null }
export interface Corrida { que: string; incompletas?: Record<string, string>; fecha: string; sesion: string | null; dispositivo: string | null; motivo: string | null; termicos: Calor[]; valores: Record<string, number | null | undefined> }
export declare function juzgarCalor(t: unknown): string | null;
export declare function paradaTermica(t?: { bateriaC?: unknown; avisoTermico?: unknown }): string | null;
export declare function vigilante<T extends object>(leer: () => T, cerrar: () => void): (anotar?: (t: T) => void) => T;
export declare function juzgarApertura(a: unknown, conManos: boolean, calidad: string): string | null;
export declare function juzgarRecorrido(muestras: readonly unknown[], atascos: readonly unknown[], porVuelta: number): { valido: boolean; motivo: string | null };
export declare function resumir(dts: readonly number[]): Record<string, number>;
export declare const GRADOS: number;
export declare function corridasDe(r: unknown): Corrida[];
export declare function comparar(corridas: readonly unknown[]): Comparacion[];
