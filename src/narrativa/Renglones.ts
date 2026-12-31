// Aquí están los documentos que se siguen escribiendo solos (M26): renglones que aparecen al final de una página cuando pasa
// lo suyo. Las banderas de la partida ya vienen en el orden en que ocurrieron, y ese es el orden en que se leen.
import type { Documento } from './TiposNarrativa';

/** Separa los pedazos de una página (el lector pone cada uno en su nodo; ver LectorDocumento). No se ve. */
export const CORTE = '\u2029';

export function escribir(doc: Pick<Documento, 'paginas' | 'renglones'>, banderas: ReadonlySet<string>): string[] {
  const orden = [...banderas];
  const vale = (doc.renglones ?? []).filter((r) => (!r.si || banderas.has(r.si)) && !(r.sin && banderas.has(r.sin)));
  const cuando = (r: (typeof vale)[number]) => (r.fijo ? -1 : r.alFinal ? orden.length : r.si ? orden.indexOf(r.si) : -1);
  const puestos = vale.map((r, i) => ({ r, i, t: cuando(r) })).sort((a, b) => a.t - b.t || a.i - b.i);
  return doc.paginas.map((pagina, n) => [pagina, ...puestos.filter((p) => p.r.pagina === n).map((p) => p.r.texto)].join(CORTE));
}
