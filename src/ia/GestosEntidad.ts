// Aquí está el lenguaje del cuerpo de «El Inquilino» (M24): qué hace con cada parte según la pose (la de siempre, la pide su
// cerebro) y el gesto (cómo la hace esta vez). El modelo va de una postura a la otra sin saltos y cada parte a su ritmo: las
// piernas paran primero, el torso después, y la cabeza de última. Es solo lo que se VE: ningún gesto cambia lo que oye, por
// dónde va, cuándo caza ni a qué distancia atrapa.
import type { PoseEntidad } from './ModeloEntidad';

/**
 * - ladeo: el de siempre, la cabeza caída hacia el sonido.
 * - mano: un brazo por delante, con los dedos abiertos, sintiendo el aire.
 * - piso: agachada, con las dos manos en el piso y los codos arriba: oye por la baldosa.
 * - muro: la mano apoyada en la pared que tiene al lado.
 * - cara: te tiene a dos metros. Se inclina hasta tu altura.
 * - acecho: te sigue. Más baja, sin un temblor, y la cabeza clavada en ti aunque el cuerpo vaya a otro lado.
 * - cojea: se va arrastrando un pie (lo que suena).
 * - erguida: ya te oyó. Se endereza del todo y abre la boca: es el aviso de la caza.
 */
export type Gesto = 'ladeo' | 'mano' | 'piso' | 'muro' | 'cara' | 'acecho' | 'cojea' | 'erguida';

/** Una postura completa: ángulos en radianes y distancias en metros. Los brazos: 0 el de su derecha, 1 el otro. */
export interface Postura {
  /** Cuánto abren las piernas al caminar, y cuánto queda abierto el paso si se detiene a la mitad. */
  zancada: number;
  /** Cuánto de esa zancada da la pierna que arrastra. */
  arrastre: number;
  rodilla: number;
  baja: number;
  torsoX: number;
  torsoY: number;
  torsoZ: number;
  cabezaX: number;
  cabezaY: number;
  cabezaZ: number;
  mandibula: number;
  desencaje: number;
  garra: number;
  /** Cuánto se acuestan los dedos hacia adelante (con la mano en el piso, quedan planos sobre él). */
  palma: number;
  balanceo: number;
  hombro0: number;
  aparte0: number;
  codo0: number;
  hombro1: number;
  aparte1: number;
  codo1: number;
  giro1: number;
}

/** Cuánto se acerca cada parte a su sitio en cada una de las 12 poses por segundo. */
const RITMO: Record<keyof Postura, number> = {
  zancada: 0.5, arrastre: 0.4, rodilla: 0.4, baja: 0.2,
  torsoX: 0.24, torsoY: 0.14, torsoZ: 0.24,
  cabezaX: 0.24, cabezaY: 0.17, cabezaZ: 0.26,
  mandibula: 0.4, desencaje: 1, garra: 0.3, palma: 0.3, balanceo: 0.16,
  hombro0: 0.2, aparte0: 0.2, codo0: 0.2, hombro1: 0.17, aparte1: 0.17, codo1: 0.17, giro1: 0.17,
};
const PARTES = Object.keys(RITMO) as (keyof Postura)[];

/** Hasta dónde gira el cuello para seguir algo (radianes). */
const CUELLO = 1.25;

/** @param atencion hacia dónde queda lo que le interesa, desde su frente (radianes, + a su izquierda). @param lado a cuántos metros tiene el muro (+ a su izquierda; 0: ninguno). @param oido qué oído pone hacia el sonido (1 o −1). */
export function posturaPara(pose: PoseEntidad, gesto: Gesto, atencion: number, lado: number, ladeo: number, oido = 1): Postura {
  const correr = pose === 'correr';
  const susto = pose === 'susto';
  const escuchar = pose === 'escuchar';
  const moviendo = pose === 'caminar' || correr;
  const mira = susto || correr ? 0 : Math.max(-CUELLO, Math.min(CUELLO, atencion));
  const p: Postura = {
    zancada: correr ? 0.6 : pose === 'caminar' ? 0.42 : 0,
    arrastre: 1,
    rodilla: correr ? 1.1 : 0.7,
    baja: 0,
    torsoX: escuchar ? 0.8 : correr ? 0.85 : susto ? 0.25 : 0.55,
    torsoY: mira * 0.28,
    torsoZ: 0,
    // Compenso la inclinación del torso para que la "cara" apunte hacia adelante.
    cabezaX: susto ? 0.2 : -0.75,
    cabezaY: mira * 0.8,
    // Escuchando compara un oído con el otro: la cabeza cae hacia un lado, espera, y cae hacia el otro.
    cabezaZ: escuchar ? 0.75 * oido : 0.35 + ladeo * 0.5,
    mandibula: { quieto: 0.04, caminar: 0.08, escuchar: 0.3, correr: 0.75, susto: 1.2 }[pose],
    desencaje: susto ? 0.02 : 0,
    // Cuánto se cierran los dedos (0 abiertos, 1 garra). En el susto se abren.
    garra: { quieto: 0.45, caminar: 0.4, escuchar: 0.3, correr: 0.8, susto: 0.05 }[pose],
    palma: 0,
    balanceo: correr ? 0.3 : moviendo ? 0.2 : 0,
    // Un brazo cuelga recto; el otro, doblado hacia adentro como si no le perteneciera. Cuelgan hacia el piso, no hacia donde se
    // inclina la espalda: por eso le quedan por delante.
    // Corriendo no van iguales: uno por delante, con la garra a la altura del pecho; el otro, bajo y abierto.
    hombro0: correr ? -0.28 : susto ? 0 : escuchar ? -0.6 : -0.42,
    aparte0: correr ? 0.2 : 0.08 * (susto ? -6 : 1),
    codo0: correr ? -0.95 : susto ? -1.2 : -0.1,
    hombro1: correr ? -0.5 : susto ? 0 : escuchar ? -0.5 : -0.28,
    aparte1: 0.08 * (susto ? -6 : 1),
    codo1: correr ? -1.35 : susto ? -1.2 : escuchar ? -0.5 : -0.38,
    giro1: correr ? 0.15 : 0.35,
  };
  if (susto || correr) return p;
  switch (gesto) {
    case 'mano':
      if (!escuchar) break;
      Object.assign(p, { torsoX: 0.7, cabezaZ: 0.5 * oido, hombro1: -1.75, codo1: -0.55, aparte1: 0.12, giro1: 0, garra: 0.02 });
      break;
    case 'piso':
      if (!escuchar) break;
      Object.assign(p, { baja: 0.36, torsoX: 1.2, torsoY: 0, cabezaX: -0.95, cabezaZ: 0.95, hombro0: -0.45, codo0: -1.1, hombro1: -0.56, codo1: -1.02, aparte0: 0.3, aparte1: 0.36, giro1: 0, garra: 0.06, palma: 1.12 });
      break;
    case 'muro':
      if (!escuchar || lado === 0) break;
      // El brazo de ese lado, por delante y abierto lo justo para que la palma quede sobre el muro; la cabeza, hacia él.
      Object.assign(p, { torsoX: 0.5, hombro0: -0.4, hombro1: -0.35, torsoZ: -0.08 * Math.sign(lado), cabezaY: 0.5 * Math.sign(lado), cabezaZ: -0.55 * Math.sign(lado), garra: 0.02 });
      {
        const abre = Math.asin(Math.max(0, Math.min(0.75, (Math.abs(lado) - 0.26) / 1.1)));
        if (lado < 0) Object.assign(p, { hombro0: -1.8, aparte0: abre, codo0: -0.1 });
        else Object.assign(p, { hombro1: -1.8, aparte1: abre, codo1: -0.1, giro1: 0 });
      }
      break;
    case 'cara':
      Object.assign(p, { baja: 0.12, torsoX: 1.02, cabezaX: -1.0, cabezaZ: 1.05, garra: 0.15, hombro0: -0.35, codo0: -0.72, hombro1: -0.45, codo1: -0.85, mandibula: 0.4 });
      break;
    case 'acecho':
      // Si se detiene, se queda a mitad del paso.
      Object.assign(p, { baja: 0.1, torsoX: 0.8, cabezaX: -0.98, cabezaZ: 0.12, zancada: Math.max(p.zancada * 0.95, 0.24), balanceo: 0.04, hombro0: -0.55, codo0: -0.5, hombro1: -0.62, codo1: -0.62, garra: 0.55, mandibula: 0.03 });
      break;
    case 'cojea':
      Object.assign(p, { arrastre: 0.4, torsoZ: 0.16, torsoX: 0.68, cabezaZ: -0.35, hombro0: -0.55, hombro1: -0.3 });
      break;
    case 'erguida':
      Object.assign(p, { torsoX: 0.08, cabezaX: -0.12, cabezaY: 0, torsoY: 0, cabezaZ: 0, mandibula: 0.85, garra: 0.02, hombro0: -0.15, hombro1: -0.15, aparte0: 0.3, aparte1: 0.3, codo0: -0.25, codo1: -0.3, giro1: 0 });
      break;
  }
  return p;
}

/**
 * De una postura hacia otra: una sola de las 12 poses por segundo. `prisa` acelera lo que no puede esperar (correr); `cuello`, solo
 * la cabeza: al oír algo, ella va primero y el cuerpo la sigue.
 */
export function acercar(actual: Postura, meta: Postura, prisa: number, cuello = 1): void {
  for (const k of PARTES) actual[k] += (meta[k] - actual[k]) * Math.min(1, RITMO[k] * prisa * (k.startsWith('cabeza') ? cuello : 1));
}
