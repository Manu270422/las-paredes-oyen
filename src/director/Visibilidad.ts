// Aquí respondo la pregunta más importante para asustar bien:
// "¿El jugador está viendo este punto?". Casi todo lo que cambia en el mundo
// debe ocurrir cuando NO mira. Y lo poco que ocurre a la vista, debe ocurrir
// en el borde de su visión, para que dude de lo que vio.
import { type BufferGeometry, Mesh, Sphere, Vector3 } from 'three';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { ConsultaPuertaCerrada } from '../mundo/Rejilla';

const hacia = new Vector3();
const adelante = new Vector3();
const punto = new Vector3();

/** Ángulo (radianes) entre donde mira el jugador y un punto. */
export function anguloDesdeMirada(ctx: ContextoJuego, x: number, y: number, z: number): number {
  const camara = ctx.camara;
  hacia.set(x - camara.position.x, y - camara.position.y, z - camara.position.z);
  if (hacia.lengthSq() < 1e-6) return 0;
  camara.getWorldDirection(adelante);
  return hacia.normalize().angleTo(adelante);
}

/** Mitad del campo de visión horizontal real (depende de la forma de la pantalla). */
export function mitadCampoHorizontal(ctx: ContextoJuego): number {
  const camara = ctx.camara;
  const vertical = (camara.fov * Math.PI) / 360;
  return Math.atan(Math.tan(vertical) * camara.aspect);
}

/**
 * Las puertas cerradas que tapan la vista hacia un punto, SALVO la de la celda
 * del propio punto. La hoja de una puerta cerrada está dentro de su celda: si
 * contara como obstáculo, la puerta se taparía a sí misma y nunca estaría "a la
 * vista" (el mismo fallo que impedía abrirlas). Con esto el director ya no puede
 * cambiar una puerta cerrada mientras la estoy mirando.
 */
export function puertasQueTapan(ctx: ContextoJuego, x: number, z: number): ConsultaPuertaCerrada {
  const celda = ctx.nivel.rejilla.celda;
  const propioGx = Math.floor(x / celda);
  const propioGy = Math.floor(z / celda);
  return (gx, gy) => (gx === propioGx && gy === propioGy ? false : ctx.nivel.consultaPuertaCerrada(gx, gy));
}

/** ¿El punto está dentro de la vista y sin muros en medio? (con un margen de seguridad). */
export function puntoEnVista(ctx: ContextoJuego, x: number, y: number, z: number, margen = 0.12): boolean {
  if (anguloDesdeMirada(ctx, x, y, z) > mitadCampoHorizontal(ctx) + margen) return false;
  const c = ctx.camara.position;
  // Metido debajo de una mesa, lo que hay detrás de la tela no se ve (CX-22).
  if (ctx.jugador.refugio?.dejaVer?.(c, x, y, z) === false) return false;
  return ctx.nivel.rejilla.hayLineaDeVision(c.x, c.z, x, z, puertasQueTapan(ctx, x, z));
}

/**
 * ¿Se ve algo de un cuerpo de medio ancho `medio` puesto ahí? El centro y los bordes, con un margen generoso: es lo que
 * hay que preguntar antes de cambiar algo del tamaño de una persona (por el vano de una puerta asoma solo un borde).
 */
export function cuerpoEnVista(ctx: ContextoJuego, x: number, z: number, medio: number, altura = 1.2, margen = 0.3): boolean {
  for (const [dx, dz] of [[0, 0], [medio, 0], [-medio, 0], [0, medio], [0, -medio]]) if (puntoEnVista(ctx, x + dx, altura, z + dz, margen)) return true;
  return false;
}

/** Hasta dónde llega ella desde donde está parada (m): los brazos, a los lados; la cabeza, hacia adelante (medido en el modelo). */
const ALCANCE_CUERPO = 0.93;
/** Sus alturas (m). */
const TALLA = [0.03, 0.5, 1, 1.5, 1.95];
/** Los bordes de la pantalla, un poco más afuera de donde están: el miedo estira la imagen y la cámara nunca está quieta. */
const BORDE = 1.12;
/** A cada lado de una esquina se mira así de pegado a ella (rad). */
const AL_LADO = 1e-5;
/** Por la mirilla, la luz que se cuela bajo la puerta alarga su sombra por el piso: hasta dónde la cuento (m). */
const SOMBRA = [0.6, 1.2, 1.8, 2.4, 3];

/** Lo que mide la pantalla a un metro (m, hacia cada lado), con el borde de más. */
function bordes(ctx: ContextoJuego): [number, number] {
  const { camara } = ctx;
  camara.updateWorldMatrix(true, false);
  return [BORDE / camara.projectionMatrix.elements[0], BORDE / camara.projectionMatrix.elements[5]];
}

/** Lo que tapa: los muros y las puertas cerradas del todo. La de la celda (x, z) no se tapa a sí misma. */
function queTapa(ctx: ContextoJuego, x: number, z: number): { tapa: ConsultaPuertaCerrada; libre(px: number, pz: number): boolean } {
  const { nivel } = ctx;
  const { rejilla } = nivel;
  const c = ctx.camara.position;
  const cerrada = (gx: number, gy: number): boolean => nivel.puertaEn(gx, gy)?.hermetica ?? nivel.consultaPuertaCerrada(gx, gy);
  const [suyoX, suyoY] = [rejilla.aCelda(x), rejilla.aCelda(z)];
  return {
    tapa: (gx, gy) => rejilla.esMuro(gx, gy) || cerrada(gx, gy),
    libre(px, pz) {
      const [gx, gy] = [rejilla.aCelda(px), rejilla.aCelda(pz)];
      const suya = gx === suyoX && gy === suyoY;
      // Lo que daría dentro del vano de una puerta cerrada no está ahí: está de su lado de la hoja, y los demás puntos lo cuentan.
      if (!suya && cerrada(gx, gy)) return false;
      return rejilla.hayLineaDeVision(c.x, c.z, px, pz, (a, b) => !(suya && a === gx && b === gy) && cerrada(a, b));
    },
  };
}

/**
 * ¿Llega alguna mirada a un bulto redondo de radio `radio` parado en (x, z)? Desde arriba, él es un círculo y lo que tapa,
 * celdas: lo que se ve solo cambia en las esquinas de las celdas y donde el círculo cruza una de sus rayas. Por eso no
 * barro cada tantos centímetros (se me iba la franja entre dos vanos): miro a cada lado de esas esquinas, y entre una y
 * otra. Si una mirada llega al borde de acá del círculo, lo ve; si algo la corta antes, tampoco ve lo que hay detrás.
 * `alcanza`: si en esa dirección (sx, sz), entre `entra` y `sale` metros, algo de él cabe en la pantalla.
 */
function llegaLaMirada(ctx: ContextoJuego, x: number, z: number, radio: number, alcanza: (sx: number, sz: number, entra: number, medio: number, sale: number) => boolean): boolean {
  const c = ctx.camara.position;
  const { rejilla } = ctx.nivel;
  const d = Math.hypot(x - c.x, z - c.z);
  if (d <= radio) return true;
  const { tapa, libre } = queTapa(ctx, x, z);
  const rumbo = Math.atan2(x - c.x, z - c.z);
  const abre = Math.asin(radio / d) * 0.999;
  const angulos = [-abre, 0, abre];
  const anotar = (px: number, pz: number): void => {
    let a = Math.atan2(px - c.x, pz - c.z) - rumbo;
    if (a > Math.PI) a -= Math.PI * 2;
    else if (a < -Math.PI) a += Math.PI * 2;
    if (Math.abs(a) < abre) angulos.push(a);
  };
  const { celda } = rejilla;
  const [x0, x1] = [rejilla.aCelda(Math.min(c.x, x - radio)), rejilla.aCelda(Math.max(c.x, x + radio))];
  const [y0, y1] = [rejilla.aCelda(Math.min(c.z, z - radio)), rejilla.aCelda(Math.max(c.z, z + radio))];
  for (let gy = y0; gy <= y1; gy++)
    for (let gx = x0; gx <= x1; gx++)
      if (tapa(gx, gy)) for (const [ox, oy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) anotar((gx + ox) * celda, (gy + oy) * celda);
  for (let g = rejilla.aCelda(x - radio) + 1; g * celda < x + radio; g++) {
    const h = Math.sqrt(radio ** 2 - (g * celda - x) ** 2);
    anotar(g * celda, z - h);
    anotar(g * celda, z + h);
  }
  for (let g = rejilla.aCelda(z - radio) + 1; g * celda < z + radio; g++) {
    const h = Math.sqrt(radio ** 2 - (g * celda - z) ** 2);
    anotar(x - h, g * celda);
    anotar(x + h, g * celda);
  }
  angulos.sort((a, b) => a - b);
  const mira = (a: number): boolean => {
    if (Math.abs(a) > abre) return false;
    const [sx, sz] = [Math.sin(rumbo + a), Math.cos(rumbo + a)];
    const medio = d * Math.cos(a);
    const media = Math.sqrt(Math.max(0, radio ** 2 - (d * Math.sin(a)) ** 2));
    return alcanza(sx, sz, medio - media, medio, medio + media) && libre(c.x + sx * (medio - media), c.z + sz * (medio - media));
  };
  return angulos.some((a, i) => mira(a - AL_LADO) || mira(a + AL_LADO) || (i > 0 && mira((a + angulos[i - 1]) / 2)));
}

/**
 * ¿Podría estar viéndose ALGO de ella, de pie en (x, z)? Es lo que hay que preguntar antes de hacerla desaparecer (B5), y ante
 * la duda responde que sí: cuenta el cuerpo con los brazos abiertos, los muebles no la tapan, la oscuridad tampoco, y una
 * puerta solo tapa si está cerrada del todo. No sirve para saber si la vio: eso es `entidadVisibleParaJugador`.
 */
export function podriaVerse(ctx: ContextoJuego, x: number, z: number, suelo = 0): boolean {
  const c = ctx.camara.position;
  const refugio = ctx.jugador.refugio;
  const [ancho, alto] = bordes(ctx);
  const cabe = (px: number, y: number, pz: number): boolean => {
    const v = punto.set(px, y, pz).applyMatrix4(ctx.camara.matrixWorldInverse);
    if (v.z > 0 || Math.abs(v.x) > -v.z * ancho + 0.05 || Math.abs(v.y) > -v.z * alto + 0.05) return false;
    return refugio?.dejaVer?.(c, px, y, pz) !== false && refugio?.quizaSeVe?.(px, y, pz) !== false;
  };
  // De alto, lo de más atrás puede caber en la pantalla aunque lo de adelante no.
  const asoma = (sx: number, sz: number, ...lejos: number[]): boolean => lejos.some((l) => TALLA.some((y) => cabe(c.x + sx * l, suelo + y, c.z + sz * l)));
  if (llegaLaMirada(ctx, x, z, ALCANCE_CUERPO, asoma)) return true;
  const rendija = refugio?.rendija;
  if (!rendija || !ctx.linterna.iluminando) return false;
  const { libre } = queTapa(ctx, x, z);
  const lejos = Math.hypot(x - rendija.de.x, z - rendija.de.z) || 1;
  return SOMBRA.some((k) => {
    const [px, pz] = [x + ((x - rendija.de.x) / lejos) * k, z + ((z - rendija.de.z) / lejos) * k];
    return cabe(px, 0.02, pz) && libre(px, pz);
  });
}

const esquina = new Vector3();
const bulto = new Sphere();

/**
 * La misma pregunta sobre su cuerpo como está AHORA, pieza por pieza y en la postura en que quedó (CX-36). `podriaVerse` la
 * supone con los brazos abiertos hacia todos lados: parada junto a mi espalda respondía que sí para siempre. Una pieza no se
 * ve si su caja entera queda fuera de un mismo borde de la pantalla (o detrás de mí), o si ninguna mirada le llega. Las
 * cajas contienen todos sus vértices, así que aquí tampoco se escapa nada: ante la duda, sigue siendo que sí.
 */
export function suCuerpoPodriaVerse(ctx: ContextoJuego): boolean {
  const [ancho, alto] = bordes(ctx);
  const { raiz } = ctx.entidad.modelo;
  raiz.updateWorldMatrix(true, true);
  let seVe = false;
  raiz.traverseVisible((o) => {
    if (seVe || !(o instanceof Mesh)) return;
    const g = o.geometry as BufferGeometry;
    if (!g.boundingBox) g.computeBoundingBox();
    if (!g.boundingSphere) g.computeBoundingSphere();
    const { min, max } = g.boundingBox!;
    // Cuántas esquinas quedan detrás de mí y fuera de cada borde: las ocho fuera del mismo, y no cabe nada.
    const fuera = [0, 0, 0, 0, 0];
    for (let i = 0; i < 8; i++) {
      const v = esquina.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(o.matrixWorld).applyMatrix4(ctx.camara.matrixWorldInverse);
      if (v.z > 0) fuera[0]++;
      if (v.x > -v.z * ancho) fuera[1]++;
      if (-v.x > -v.z * ancho) fuera[2]++;
      if (v.y > -v.z * alto) fuera[3]++;
      if (-v.y > -v.z * alto) fuera[4]++;
    }
    if (fuera.includes(8)) return;
    bulto.copy(g.boundingSphere!).applyMatrix4(o.matrixWorld);
    seVe = llegaLaMirada(ctx, bulto.center.x, bulto.center.z, bulto.radius, () => true);
  });
  return seVe;
}

/** ¿Hay luz suficiente en ese punto para ver algo? */
export function puntoIluminado(ctx: ContextoJuego, x: number, y: number, z: number): boolean {
  punto.set(x, y, z);
  if (ctx.linterna.ilumina(punto)) return true;
  return ctx.nivel.lamparas.some((l) => l.brillo > 0.3 && l.posicion.distanceTo(punto) < 3.5);
}

/** Lo que miro de su cuerpo desde un refugio: alturas, y cuánto a cada lado (m). De los pies a la cabeza. */
const ALTURAS = [0.03, 0.12, 0.3, 0.55, 0.85, 1.2, 1.5, 1.8, 2.05];
const ANCHOS = [0, 0.13, -0.13, 0.26, -0.26];

/**
 * Metido debajo de una mesa, o por una mirilla: ¿asoma de verdad algo de ella, iluminado y dentro de lo que se ve? Con un
 * solo punto y el margen de «por si acaso», se retiraba al sentirse mirada estando entera detrás de la tela (CX-22).
 */
function algoDeEllaAsoma(ctx: ContextoJuego, seVe: (x: number, y: number, z: number) => boolean): boolean {
  const c = ctx.camara.position;
  const p = ctx.entidad.posicion;
  const d = Math.hypot(p.x - c.x, p.z - c.z) || 1;
  // La mirada de este paso, no la del último fotograma dibujado.
  ctx.camara.updateWorldMatrix(true, false);
  for (const y of ALTURAS)
    for (const k of ANCHOS) {
      const x = p.x - ((p.z - c.z) / d) * k;
      const z = p.z + ((p.x - c.x) / d) * k;
      if (!seVe(x, y, z)) continue;
      const cuadro = punto.set(x, y, z).project(ctx.camara);
      if (Math.abs(cuadro.x) > 1 || Math.abs(cuadro.y) > 1 || cuadro.z > 1) continue;
      if (ctx.nivel.rejilla.hayLineaDeVision(c.x, c.z, x, z, puertasQueTapan(ctx, x, z)) && puntoIluminado(ctx, x, y, z)) return true;
    }
  return false;
}

/** ¿El jugador está viendo a la criatura (en vista, iluminada y a menos de 14 m)? */
export function entidadVisibleParaJugador(ctx: ContextoJuego): boolean {
  const e = ctx.entidad;
  if (!e.fisica || e.distanciaAlJugador(ctx) > 14) return false;
  const p = e.posicion;
  const refugio = ctx.jugador.refugio;
  if (refugio?.deVerdadSeVe) return algoDeEllaAsoma(ctx, (x, y, z) => refugio.deVerdadSeVe!(ctx.camara.position, x, y, z));
  return puntoEnVista(ctx, p.x, 1.5, p.z, 0) && puntoIluminado(ctx, p.x, 1.4, p.z);
}
