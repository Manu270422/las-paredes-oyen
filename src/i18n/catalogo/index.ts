// El catálogo inglés del motor: la interfaz y lo común a todos los pisos. La clave es el texto español EXACTO, tal
// como está en el código; si se cambia el español, hay que cambiar aquí la clave (catalogoIngles.test.ts avisa).
//
// El inglés de cada piso vive en su carpeta (src/pisos/pisoN/ingles.ts) y el de la intro en src/pisos/introduccion.ts:
// el motor no conoce el contenido de los pisos. Los registra pisos/catalogo.ts con registrarCatalogo().
import { COMUN, PLANTILLAS_COMUNES } from './comun';
import { INTERFAZ, PLANTILLAS_INTERFAZ } from './interfaz';

export const CATALOGO_EN: Readonly<Record<string, string>> = { ...COMUN, ...INTERFAZ };

export const PLANTILLAS_EN: ReadonlyArray<readonly [string, string]> = [...PLANTILLAS_INTERFAZ, ...PLANTILLAS_COMUNES];
