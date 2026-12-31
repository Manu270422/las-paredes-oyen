// Una `tanda` de medirAndroid.mjs, entera y buena, INVENTADA para probar cómo se juzga (CX-47): no es una medición de ningún teléfono.
// Son los ocho archivos que deja, en su orden (en cada bloque, los arranques y el paseo), con sus mismos campos y hechos con las mismas
// funciones que usa la herramienta: si uno de estos archivos no concluye, uno de verdad tampoco concluiría.
import * as S from '../../herramientas/android/sondas.mjs';

export type Apertura = Record<string, unknown> & { estreno: unknown; termico: unknown };
export type Archivo = Record<string, unknown> & { compilacion: { ficha: Record<string, unknown> }; aperturas?: Apertura[]; muestras?: Array<Record<string, unknown>> };

const H = (letra: string) => letra.repeat(64);
/** Los puntos de una vuelta por el Piso 1. */
const PUNTOS = S.PASEOS.piso1.ruta.length;
const calor = (bateriaC: number) => ({ bateriaC, bateriaPct: 80, enchufado: true, avisoTermico: 0 });

/** `orden`: una letra por bloque; A no lleva las manos y B sí. */
export function tandaCompleta(orden = 'ABBA'): Archivo[] {
  const dts = Array.from({ length: 900 }, (_, k) => (k % 100 === 0 ? 60 : 31));
  const total = S.resumir(Array.from({ length: 11 }, () => dts).flat());
  const parte = S.resumir(dts);
  const archivos = [...orden].flatMap((letra, i) => {
    const conManos = letra === 'B';
    const etiqueta = conManos ? 'con' : 'sin';
    const base = { sesion: 's1', dispositivoSesion: 'd1', compilacion: { etiqueta, apkSha256: H(letra.toLowerCase()), guion: 'index-abc.js', ficha: { etiqueta, conManos, webSha256: H(conManos ? '2' : '1'), fuenteSha256: H('f') } }, calidad: 'baja' };
    const sonda = {
      origen: 1, inicio: 7000, estados: [['cargando', 100], ['inicio', 7000], ['menu', 9100], ['jugando', 11_500]], toques: [9000, 10_000, 11_000], jugable: 11_900, calidad: 'baja',
      ...(conManos ? { manos: 12_400, primeras: { 'baja|8958': 1 }, modelo: { variante: 'baja', triangulos: 8958 }, pidioManos: 9200, manosListas: 10_100 } : { manos: null, primeras: null, modelo: null, pidioManos: null, manosListas: null }),
    };
    const apertura = (estreno: boolean) => ({ estreno, ventanaMs: 600, paginaHastaInicioMs: 7000, desdeElIconoMs: 9000, etapas: { total: 7000 }, ...S.juzgarArranque(sonda, conManos), termico: calor(27) });
    const manos: S.Lectura = conManos ? { cuadros: 900, conManos: 900, porModelo: { 'baja|8958': 900 }, variante: 'baja', triangulos: 8958 } : { cuadros: 900, conManos: 0, porModelo: {} };
    const muestras = Array.from({ length: 11 }, (_, k) => ({
      seg: 28 * (k + 1), ...parte, manos, vuelta: Math.floor((5 * k) / PUNTOS), puntos: 5 * k, haciaPunto: (5 * k) % PUNTOS, metros: 40 * (k + 1), atascos: 0, puertasReabiertas: 0, estado: 'jugando', calidadPedida: 'baja', calidadEfectiva: 'baja',
      limiteFps: 0, resolucion: 0.75, lienzo: '600x300', ...calor(28), appMB: 200, graficosMB: 90, renderizadorMB: 300, totalMB: 500,
    }));
    return [
      { fecha: `2026-12-30T10:${i}0:00.000Z`, ...base, vecesPedidas: 3, termicoAntes: calor(27), aperturas: [apertura(true), apertura(false), apertura(false)], termino: true },
      {
        fecha: `2026-12-30T10:${i}4:00.000Z`, ...base, minutosPedidos: 5, lugar: 'piso1', carga: {}, termicoAntes: calor(27), muestras, cierres: 0, dispositivo: {}, arranque: S.juzgarArranque(sonda, conManos),
        total, recorrido: S.juzgarRecorrido(muestras, [], PUNTOS), manos: S.juzgarManos(muestras.map((m) => m.manos), conManos, 'baja'), valida: true, termino: true,
      },
    ];
  });
  // Como sale del disco.
  return JSON.parse(JSON.stringify(archivos)) as Archivo[];
}
