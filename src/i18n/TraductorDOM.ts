// Aquí traduzco la interfaz en el DOM: todo texto (y las etiquetas aria-label, title y placeholder) que entra a la
// página pasa por t(). Recuerdo el original español de cada nodo para retraducir en vivo al cambiar de idioma desde
// la pausa: la partida sigue y la interfaz entera cambia al instante.
//
// Un MutationObserver avisa antes de que el navegador pinte, así que el texto nunca se ve en el idioma equivocado.
// Lo que ya viene traducido o se arma palabra por palabra (los subtítulos con voz) lleva data-sin-traducir.
import { alCambiarIdioma, t } from './Idioma';

const ATRIBUTOS = ['aria-label', 'title', 'placeholder', 'alt'] as const;

/** Original español de cada nodo de texto, y lo último que escribí en él (para distinguir mis cambios de los del juego). */
const originales = new WeakMap<Text, string>();
const aplicados = new WeakMap<Text, string>();
const originalesAtributo = new WeakMap<Element, Map<string, string>>();
const aplicadosAtributo = new WeakMap<Element, Map<string, string>>();

function excluido(elemento: Element | null): boolean {
  if (!elemento) return true;
  const etiqueta = elemento.tagName;
  if (etiqueta === 'SCRIPT' || etiqueta === 'STYLE' || etiqueta === 'TEXTAREA') return true;
  return elemento.closest('[data-sin-traducir]') !== null;
}

function traducirTexto(nodo: Text, forzar = false): void {
  if (excluido(nodo.parentElement)) return;
  const actual = nodo.data;
  const aplicado = aplicados.get(nodo);
  // Si el texto no es lo que yo dejé, el juego lo cambió: ese es el nuevo original.
  if (aplicado === undefined || actual !== aplicado) originales.set(nodo, actual);
  else if (!forzar) return;
  const traducido = t(originales.get(nodo)!);
  aplicados.set(nodo, traducido);
  if (nodo.data !== traducido) nodo.data = traducido;
}

function traducirAtributo(elemento: Element, nombre: string, forzar = false): void {
  if (excluido(elemento)) return;
  const actual = elemento.getAttribute(nombre);
  if (actual === null) return;
  let origen = originalesAtributo.get(elemento);
  let hecho = aplicadosAtributo.get(elemento);
  if (!origen || !hecho) {
    origen = new Map();
    hecho = new Map();
    originalesAtributo.set(elemento, origen);
    aplicadosAtributo.set(elemento, hecho);
  }
  if (hecho.get(nombre) === undefined || actual !== hecho.get(nombre)) origen.set(nombre, actual);
  else if (!forzar) return;
  const traducido = t(origen.get(nombre)!);
  hecho.set(nombre, traducido);
  if (actual !== traducido) elemento.setAttribute(nombre, traducido);
}

function recorrer(raiz: Node, forzar = false): void {
  if (raiz.nodeType === Node.TEXT_NODE) {
    traducirTexto(raiz as Text, forzar);
    return;
  }
  if (raiz.nodeType !== Node.ELEMENT_NODE && raiz.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
  if (raiz.nodeType === Node.ELEMENT_NODE) {
    const elemento = raiz as Element;
    if (excluido(elemento)) return;
    for (const nombre of ATRIBUTOS) if (elemento.hasAttribute(nombre)) traducirAtributo(elemento, nombre, forzar);
  }
  const caminante = document.createTreeWalker(raiz, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let nodo = caminante.nextNode();
  while (nodo) {
    if (nodo.nodeType === Node.TEXT_NODE) traducirTexto(nodo as Text, forzar);
    else {
      const elemento = nodo as Element;
      for (const nombre of ATRIBUTOS) if (elemento.hasAttribute(nombre)) traducirAtributo(elemento, nombre, forzar);
    }
    nodo = caminante.nextNode();
  }
}

let observador: MutationObserver | null = null;

/** Empiezo a traducir todo lo que hay y lo que llegue bajo la raíz. Llamarlo dos veces no hace nada. */
export function iniciarTraductorDOM(raiz: Node = document.body): void {
  if (observador || typeof MutationObserver === 'undefined') return;
  observador = new MutationObserver((cambios) => {
    for (const cambio of cambios) {
      if (cambio.type === 'childList') {
        cambio.addedNodes.forEach((nodo) => recorrer(nodo));
      } else if (cambio.type === 'characterData') {
        traducirTexto(cambio.target as Text);
      } else if (cambio.type === 'attributes' && cambio.attributeName) {
        traducirAtributo(cambio.target as Element, cambio.attributeName);
      }
    }
  });
  observador.observe(raiz, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATRIBUTOS] });
  recorrer(raiz);
  alCambiarIdioma(() => {
    recorrer(raiz, true);
    document.title = t('Las Paredes Oyen');
  });
}
