// Aquí está la ESCENA TRAS LOS CRÉDITOS del Piso 1. Decisión del creador (2026-12-11, opción A): cambia la decisión 3
// de C4 ("final cerrado, sin gancho"). El edificio cayó y saliste vivo... pero ella no se quedó entre los escombros.
// Todo pasa sobre el negro, después de "Sobreviviste", sin mover la cámara:
// 1. los créditos, cortos (el título, el estudio y quién lo creó);
// 2. "Tres días después";
// 3. una radio en otro cuarto, con lluvia: el locutor cuenta que removieron los escombros del Edificio Almendros y
//    no encontraron a nadie; de don Aurelio no se sabe nada; la demolición ya no hará falta;
// 4. la señal se pierde y queda el silencio;
// 5. LA MISMA VOZ del locutor, muy despacio, pregunta si sigues ahí: es ella, que imita todo lo que oye (la voz grave
//    de "La misma voz", la de siempre);
// 6. tres golpes DENTRO DE TU PARED, con el ritmo de los del vidrio de la puerta; y la pantalla final.
// Con "Sin sustos fuertes", los golpes suenan más bajo y sin vibración.
// La temporada 2 (opción B, otra orden de trabajo de la misma administración) arranca de aquí; no se insinúa todavía.
import { CREDITOS, lineasDeAutoria } from '../../config/Creditos';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { FuenteSonido } from '../../audio/FuenteSonido';

/** Lo que se lee. BORRADOR (2026-12-11): lo revisa el creador. */
export const TEXTOS_TRAS_CREDITOS = {
  tresDias: 'Tres días después',
  radio: '[Una radio, en otro cuarto. Afuera llueve]',
  noticia1: 'La radio, la voz del locutor: «…y en Bucaramanga, los rescatistas terminaron de remover los escombros del Edificio Almendros.»',
  noticia2: 'La radio, la voz del locutor: «No encontraron a nadie. Del portero, don Aurelio, todavía no se sabe nada.»',
  noticia3: 'La radio, la voz del locutor: «La demolición estaba programada para el lunes. Ya no hará falta.»',
  seCorta: '[La señal se pierde. Silencio]',
  sigues: 'La misma voz de la radio, muy despacio: «…¿Sigues ahí?»',
  golpes: '[Tres golpes. Dentro de tu pared]',
} as const;

/** Cuándo pasa cada cosa (s, en el mismo reloj del final: desde el crujido). Empieza cuando "Sobreviviste" se va. */
export const TIEMPOS_TRAS_CREDITOS = {
  creditos: 23.5,
  autor: 27.3,
  tresDias: 31.5,
  radio: 34.5,
  noticia1: 36,
  noticia2: 42,
  noticia3: 47.5,
  seCorta: 52,
  silencio: 53.5,
  sigues: 56,
  golpes: 60.5,
  fin: 65.5,
} as const;

/** El ritmo de los tres golpes (s): el mismo de los del vidrio de la puerta. */
const RITMO_GOLPES = [0, 0.42, 0.78] as const;

/** Los momentos de la escena, para el reloj del final. */
export function momentosTrasLosCreditos(ctx: ContextoJuego): Array<[number, () => void]> {
  const T = TIEMPOS_TRAS_CREDITOS;
  const textos = TEXTOS_TRAS_CREDITOS;
  const sonando: FuenteSonido[] = [];
  /** Un punto junto a mí (la cámara no se mueve: estoy "en mi cuarto"). */
  const cerca = (dx: number, dy: number, dz: number) => {
    const p = ctx.jugador.posicion;
    return { x: p.x + dx, y: dy, z: p.z + dz };
  };
  const voz = (texto: string, duracion: number, deLaRadio = true): [number, () => void] => [0, () => ctx.bus.emit('subtitulo', { texto, duracion, tipo: 'voz', posicion: deLaRadio ? cerca(3, 1, -2) : undefined })];
  const en = (t: number, [, fn]: [number, () => void]): [number, () => void] => [t, fn];
  return [
    [
      T.creditos,
      () => {
        // Otro lugar, otro día: callo la calle (la lluvia y la ciudad) y lo que quedara sonando.
        ctx.audio.detenerTodo();
        ctx.ambiente.olvidarFuentes();
        const [estudio] = lineasDeAutoria();
        ctx.bus.emit('tarjeta', { titulo: CREDITOS.titulo, subtitulo: estudio, estilo: 'capitulo' });
      },
    ],
    // Quién lo creó, en su propia tarjeta (cada línea se traduce sola: juntas no).
    ...lineasDeAutoria()
      .slice(1)
      .map((linea): [number, () => void] => [T.autor, () => ctx.bus.emit('tarjeta', { titulo: linea, subtitulo: '', estilo: 'capitulo' })]),
    [T.tresDias, () => ctx.bus.emit('tarjeta', { titulo: textos.tresDias, subtitulo: '', estilo: 'capitulo' })],
    [
      T.radio,
      () => {
        const lluvia = ctx.audio.reproducir('lluvia', { bus: 'ambiente', bucle: true, volumen: 0.18 });
        const radio = ctx.audio.reproducir('estatica', { bus: 'ambiente', bucle: true, volumen: 0.16, posicion: cerca(3, 1, -2), reverb: 0.35 });
        for (const s of [lluvia, radio]) if (s) sonando.push(s);
        ctx.bus.emit('subtitulo', { texto: textos.radio, duracion: 3, tipo: 'efecto' });
      },
    ],
    en(T.noticia1, voz(textos.noticia1, 5.5)),
    en(T.noticia2, voz(textos.noticia2, 5)),
    en(T.noticia3, voz(textos.noticia3, 4.2)),
    [
      T.seCorta,
      () => {
        ctx.audio.reproducir('estatica', { bus: 'ambiente', volumen: 0.5, posicion: cerca(3, 1, -2), tono: 0.8 });
        ctx.bus.emit('subtitulo', { texto: textos.seCorta, duracion: 3, tipo: 'efecto' });
      },
    ],
    // De golpe, nada: ni la radio ni la lluvia.
    [T.silencio, () => sonando.splice(0).forEach((s) => s.detener(0.05))],
    // Con la radio ya muda, la misma voz no sale de la radio: sale de ningún lado.
    en(T.sigues, voz(textos.sigues, 3.5, false)),
    [
      T.golpes,
      () => {
        const suave = ctx.ajustes.valores.sinSustosFuertes;
        const pared = cerca(-0.9, 1.2, 0);
        RITMO_GOLPES.forEach((dt, i) => {
          ctx.audio.reproducir('golpe', { posicion: pared, dentroPared: true, volumen: suave ? 0.45 : 1, tono: 0.85 + i * 0.03, retraso: dt });
          if (!suave) ctx.programador.despues(dt, () => ctx.entrada.vibrar(0.35, 120));
        });
        ctx.bus.emit('subtitulo', { texto: textos.golpes, duracion: 3.5, tipo: 'efecto' });
      },
    ],
  ];
}
