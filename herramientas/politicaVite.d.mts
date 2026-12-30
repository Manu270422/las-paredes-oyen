// Tipos de herramientas/politicaVite.mjs (para vite.config.ts y las pruebas, que son TypeScript).
import type { Plugin, ResolvedConfig } from 'vite';

export declare const VERSION_MINIMA: string;
export declare const VERSIONES_APROBADAS: readonly string[];
export declare const RED_AUTORIZADA: boolean;
export declare const HOST_LOCAL: string;

export interface Modo { readonly subcomando: 'preview' | null; readonly puerto: number; readonly red: boolean }
export declare const MODOS: Readonly<Record<'dev' | 'preview' | 'pruebas' | 'dev:lan' | 'preview:lan', Modo>>;

export interface VersionAnalizada { mayor: number; menor: number; parche: number; preliminar: string | null; compilacion: string | null }
export interface Evaluacion { permitida: boolean; motivo: string }
export interface EvaluacionRed extends Evaluacion { version: boolean; permiso: boolean }
export type ViteResuelta =
  | { version: string; binario: string; paquete: string; error: null }
  | { version: null; binario: null; paquete: null; error: string };

export declare function analizarVersion(texto: unknown): VersionAnalizada | null;
export declare function compararVersiones(a: string, b: string): number;
export declare function evaluarVersion(version: unknown, politica?: { minima: string; aprobadas: readonly string[] }): Evaluacion;
export declare function evaluarRed(evaluacionVersion: Evaluacion | null | undefined, permisoDelCreador: unknown): EvaluacionRed;
export declare function resolverViteInstalada(raiz: string): ViteResuelta;
export declare function comprobarVersionParaRed(raiz: string): { codigo: 0 | 1 | 2; mensaje: string };
export declare function argumentosVite(modo: string, archivoConfig: string): string[];
export declare function problemasDeExposicion(config: Pick<ResolvedConfig, 'server' | 'preview'> | Record<string, unknown> | null | undefined, tipo: 'dev' | 'preview'): string[];
export declare function protegerServidorLocal(): Plugin;
