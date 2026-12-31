// Aquí mando a pintar los dibujos de un piso (sus rastros, sus letreros y lo de afuera), lo más caro de armarlo. Los pinta
// el taller (taller/) y quedan guardados (LienzosGuardados): armar el piso solo los sube a la GPU.
// - Los del piso donde empieza el juego se esperan antes de armar el mundo (prepararPiso).
// - Los de los otros pisos van DE FONDO: el jugador ya está en el menú mientras se pintan (precalentarPiso). Si llegara
//   antes de que estén, el que falte se pinta en el momento, como siempre: nunca se entra a un piso incompleto.
import { PROPORCION_RENGLON } from '../interaccion/objetos/ModeloCitofono';
import type { PaquetePiso } from '../pisos/TiposPiso';
import { guardarLienzos, hayLienzos } from '../render/texturas/LienzosGuardados';
import { crearLienzoSuelto } from '../render/texturas/LienzoSuelto';
import { claveCitofono } from '../render/texturas/PintorLetreros';
import { claveExterior, escalaExterior, PIEZAS_EXTERIOR, type PiezaExterior } from '../render/texturas/PintorExterior';
import { taller } from '../taller/Taller';
import type { Bloque, Trabajo } from '../taller/Trabajos';
import { trabajosLetreros } from './Letreros';
import { trabajoRastro, type DetalleTexturas } from './Rastros';

function trabajosDePiso(piso: PaquetePiso, detalle: DetalleTexturas): [string, Trabajo][] {
  const afuera = piso.mapa.exterior ? (Object.keys(PIEZAS_EXTERIOR) as PiezaExterior[]) : [];
  const pintura = { escala: escalaExterior(detalle.tamano), textos: piso.mapa.exterior?.avisos };
  const citofonos = piso.mapa.interactuables.filter((d) => d.tipo === 'citofono').map((d) => (d.timbres ?? []).map((t) => t.rotulo));
  return [
    ...(piso.rastros ?? []).map((d) => trabajoRastro(d, detalle)),
    ...trabajosLetreros(piso.placas ?? [], piso.rotulos ?? []),
    ...citofonos.map((rotulos): [string, Trabajo] => [claveCitofono(rotulos, PROPORCION_RENGLON), { tipo: 'citofono', rotulos, proporcion: PROPORCION_RENGLON }]),
    ...afuera.map((pieza): [string, Trabajo] => [claveExterior(pieza, pintura), { tipo: 'exterior', pieza, pintura }]),
  ];
}

function aLienzo(b: Bloque): HTMLCanvasElement {
  const { lienzo, c } = crearLienzoSuelto(b.ancho, b.alto);
  c.putImageData(new ImageData(b.datos as Uint8ClampedArray<ArrayBuffer>, b.ancho, b.alto), 0, 0);
  return lienzo;
}

async function pintar(piso: PaquetePiso, detalle: DetalleTexturas, fondo: boolean): Promise<void> {
  await Promise.all(
    trabajosDePiso(piso, detalle).map(async ([clave, trabajo]) => {
      if (hayLienzos(clave)) return;
      const bloques = await taller.pedir(trabajo, fondo);
      if (!hayLienzos(clave)) guardarLienzos(clave, bloques.map(aLienzo));
    }),
  );
}

/** Durante la carga: espero los dibujos del piso que se va a armar enseguida. */
export function prepararPiso(piso: PaquetePiso, detalle: DetalleTexturas): Promise<void> {
  return pintar(piso, detalle, false);
}

/** De fondo: los dibujos de un piso al que todavía no llego. */
export function precalentarPiso(piso: PaquetePiso, detalle: DetalleTexturas): void {
  void pintar(piso, detalle, true).catch((causa: unknown) => console.warn(`No pude adelantar los dibujos de «${piso.id}».`, causa));
}
