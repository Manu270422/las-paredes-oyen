// Aquí está cómo golpea cada quien (M27): cuándo cae cada golpe, con cuánta fuerza y con qué. Es lo que hace que a alguien se
// le reconozca sin verlo y sin que diga nada. La misma manera suena en su muro, por un tubo o por la escalera.
import type { FuenteSonido } from '../../audio/FuenteSonido';
import type { OpcionesSonido, Posicion3D } from '../../audio/TiposAudio';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { DefManera } from '../datos/TiposMapa';

/** Lo que dura (s), hasta que cae el último. */
export const loQueDura = (m: DefManera): number => m.golpes[m.golpes.length - 1][0];

/** Suenan esos golpes. Devuelvo lo que puse a sonar, para poder cortarlo. `cuantos`: solo los primeros. */
export function sonarManera(ctx: ContextoJuego, m: DefManera, posicion: Posicion3D, volumen: number, opciones: OpcionesSonido = {}, cuantos = m.golpes.length): FuenteSonido[] {
  const salida: FuenteSonido[] = [];
  const espera = opciones.retraso ?? 0;
  for (const [cuando, fuerza] of m.golpes.slice(0, cuantos)) {
    // Más flojo también es más opaco: baja un poco el tono.
    const tono = (opciones.tono ?? 1) * m.tono * (0.97 + 0.03 * fuerza);
    const f = ctx.audio.reproducir(m.sonido, { variacion: 0.015, reverb: 0.35, distanciaReferencia: 1.3, decorativo: true, ...opciones, posicion, volumen: volumen * m.volumen * fuerza, tono, retraso: espera + cuando });
    if (f) salida.push(f);
  }
  return salida;
}

/** Los corto: lo que ya cayó se apaga solo y lo que faltaba no llega. */
export function cortar(fuentes: FuenteSonido[]): void {
  for (const f of fuentes.splice(0)) f.detener(0.08);
}
