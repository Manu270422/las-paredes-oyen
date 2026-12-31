// Aquí armo las ESCENAS del modo creador: partidas hechas a la medida para saltar a cualquier parte de la historia
// sin jugar todo lo anterior. Solo existe en desarrollo (ModoCreador lo carga con import.meta.env.DEV): el jugador
// nunca lo ve.
//
// No nombro ningún piso ni ninguna bandera (lo vigilan motorSinPisos y motorSinContenido): todo sale de los datos
// de cada paquete. La historia de un piso ES su lista de objetivos, cada uno con su bandera. Para el objetivo k:
// - los pisos de antes (en el orden del catálogo, que es el de la historia) quedan completos: sus banderas de
//   objetivos en `otrosPisos` y su línea en `pisosCompletados`, como si ya los hubiera jugado;
// - en este piso, las banderas de llegada y las de los objetivos anteriores a k. Pero una partida de verdad solo se
//   guarda en un punto de control: las banderas que vienen DESPUÉS del último punto de control no se guardan, se
//   marcan EN VIVO al llegar (`vivas`), en orden, para que el guion reaccione como si las hiciera yo (así, por
//   ejemplo, "abrir la puerta principal" la abre de verdad y empieza lo que sigue);
// - el inventario: lo que dicen las banderas `objeto:` (las que marca Progreso al recoger algo);
// - el ESTADO que un objetivo arrastra y que no es objetivo: si ya pasó la bandera de una salida (la puerta principal,
//   que la marca al ceder su última cerradura), sus cerraduras van abiertas en lo guardado, como las tendría quien la
//   abrió; si no, la puerta no se abre al marcar su bandera en vivo (abrirse del todo pide las tres).
// Lo que no es objetivo (una nota leída de paso, una cinta ya oída) no está: si el guion lo repite, es eso.
import type { DatosPartida } from '../guardado/SistemaGuardado';
import { banderaCerradura, CERRADURAS } from '../interaccion/objetos/PuertaPrincipal';
import type { PaquetePiso } from '../pisos/TiposPiso';

/** Lo que marca Progreso al recoger un objeto (`objeto:<id>`). */
const PREFIJO_OBJETO = 'objeto:';

export interface EscenaCreador {
  /** Único: piso e índice del objetivo. */
  id: string;
  /** El piso (su id) y su nombre, para agrupar en el panel. */
  piso: string;
  nombrePiso: string;
  /** Lo que se lee en el botón: el objetivo con el que empiezo. */
  nombre: string;
  /** La partida que se carga (sin versión ni fecha: las pone el guardado). */
  datos: Omit<DatosPartida, 'version' | 'fecha'>;
  /** Banderas que se marcan en vivo al llegar, en orden (lo que una partida real no habría guardado todavía). */
  vivas: string[];
}

/** Las banderas de los objetivos de un piso, en orden (sin repetir). */
function banderasDeObjetivos(piso: PaquetePiso): string[] {
  return [...new Set(piso.objetivos.map((o) => o.bandera).filter((b): b is string => typeof b === 'string' && b.length > 0))];
}

/** Lo que dicen las banderas `objeto:` que tengo. */
function objetosDe(banderas: readonly string[]): string[] {
  return banderas.filter((b) => b.startsWith(PREFIJO_OBJETO)).map((b) => b.slice(PREFIJO_OBJETO.length));
}

/** Las banderas de estado que deja en el piso haber pasado por `bandera` (hoy: las cerraduras de su salida). */
function estadoQueDeja(piso: PaquetePiso, bandera: string): string[] {
  const esSalida = piso.mapa.interactuables.some((i) => i.tipo === 'salida' && i.bandera === bandera);
  return esSalida ? CERRADURAS.map((_, i) => banderaCerradura(i + 1)) : [];
}

/** Una partida vacía con los campos que exige el guardado. */
function partidaBase(piso: PaquetePiso): Omit<DatosPartida, 'version' | 'fecha'> {
  return {
    piso: piso.id,
    dificultad: 'normal',
    dificultadInicial: 'normal',
    dificultadMasBaja: 'normal',
    puntoControl: piso.puntoInicial,
    progreso: { banderas: [], inventario: [], documentos: [] },
    otrosPisos: {},
    pisosCompletados: [],
    bateria: 1,
    tiempoJugado: 0,
    estadisticas: { persecuciones: 0, muertes: 0, sustos: 0, cambiosMundo: 0 },
  };
}

/**
 * Todas las escenas: una por objetivo de cada piso, en el orden de la historia. `pisos` es el catálogo en ese orden
 * (el primero es donde empieza una partida nueva).
 */
export function escenasCreador(pisos: readonly PaquetePiso[]): EscenaCreador[] {
  const escenas: EscenaCreador[] = [];
  const otrosPisos: DatosPartida['otrosPisos'] = {};
  const pisosCompletados: DatosPartida['pisosCompletados'] = [];
  const inventarioDeAntes: string[] = [];
  for (const piso of pisos) {
    const objetivos = banderasDeObjetivos(piso);
    const llegada = [...(piso.banderasAlLlegar ?? [])];
    piso.objetivos.forEach((objetivo, k) => {
      // Si el objetivo es el de llegar (su bandera es de llegada), empezar con él es lo mismo que el siguiente.
      if (objetivo.bandera && llegada.includes(objetivo.bandera) && k < piso.objetivos.length - 1) return;
      // Lo que ya pasó: la llegada y los objetivos anteriores.
      const previos = piso.objetivos.slice(0, k).map((o) => o.bandera).filter((b): b is string => typeof b === 'string' && b.length > 0);
      const antes = [...new Set([...llegada, ...previos])];
      // El último punto de control de lo que ya pasó: hasta ahí se guarda; lo de después se marca en vivo.
      let corte = -1;
      antes.forEach((b, i) => {
        if (piso.puntosControl[b] !== undefined) corte = i;
      });
      const guardadas = antes.slice(0, corte + 1);
      const vivas = antes.slice(corte + 1).filter((b) => !llegada.includes(b));
      const estado = antes.flatMap((b) => estadoQueDeja(piso, b));
      const guardadasConLlegada = [...new Set([...llegada, ...guardadas, ...estado])];
      const punto = corte >= 0 ? piso.puntosControl[antes[corte]] : piso.puntoInicial;
      const base = partidaBase(piso);
      escenas.push({
        id: `${piso.id}#${k}`,
        piso: piso.id,
        nombrePiso: piso.nombre,
        nombre: objetivo.texto,
        datos: {
          ...base,
          puntoControl: punto,
          progreso: {
            banderas: guardadasConLlegada,
            inventario: [...new Set([...inventarioDeAntes, ...objetosDe(guardadasConLlegada)])],
            documentos: [],
          },
          otrosPisos: structuredClone(otrosPisos),
          pisosCompletados: structuredClone(pisosCompletados),
        },
        vivas,
      });
    });
    // Este piso, completo, para los que siguen.
    const todas = [...new Set([...llegada, ...objetivos])];
    otrosPisos[piso.id] = { banderas: todas, documentos: [] };
    pisosCompletados.push({ piso: piso.id, nombre: piso.nombre, tiempo: 0, muertes: 0, persecuciones: 0, cambiosMundo: 0, mejorTiempo: false, tarjetaVista: true });
    inventarioDeAntes.push(...objetosDe(todas).filter((o) => !inventarioDeAntes.includes(o)));
  }
  return escenas;
}
