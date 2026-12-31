// Aquí centralizo las constantes de diseño del juego.
// Si quiero que el jugador camine más lento o que la criatura oiga mejor,
// lo cambio aquí y no tengo que buscar números sueltos por el código.

export const CONFIG = {
  // --- Mundo ---
  /** Tamaño de cada celda del mapa en metros. 1.3 m hace pasillos estrechos y opresivos. */
  celda: 1.3,
  /** Altura del techo en metros (edificio viejo de techos altos). */
  alturaTecho: 2.7,
  /** Altura del vano de las puertas. */
  alturaPuerta: 2.1,
  /** Ancho libre de las puertas (el resto de la celda es muro). */
  anchoVano: 0.95,

  // --- Jugador ---
  alturaOjos: 1.62,
  alturaOjosAgachado: 1.0,
  radioJugador: 0.28,
  velocidadCaminar: 1.85,
  velocidadCorrer: 3.6,
  velocidadAgachado: 0.9,
  velocidadEscuchando: 0.6,
  /** Segundos de carrera antes de agotarme. */
  duracionEstamina: 6,
  /** Segundos que aguanto la respiración estando tranquilo. */
  duracionAire: 9,
  /** Metros que avanzo por cada paso (define el ritmo de los pasos). */
  longitudPaso: 0.72,
  distanciaInteraccion: 2.3,

  // La batería de la linterna depende de la dificultad: config/Dificultad.ts.

  // --- Ruido (0..1): cuánto ruido hago con cada acción ---
  ruido: {
    pasoAgachado: 0.12,
    pasoCaminando: 0.38,
    pasoCorriendo: 0.9,
    /** Multiplicador si estoy pegado a una pared: la regla central del juego. */
    multiplicadorPared: 1.6,
    distanciaPared: 0.55,
    puertaNormal: 0.4,
    puertaLenta: 0.12,
    puertaCerrada: 0.3,
    clicLinterna: 0.1,
    zumbidoLinterna: 0.16,
    jadeo: 0.7,
    /** Soltar el aire tras aguantar mucho: se oye, pero mucho menos que un jadeo. */
    exhalacionHonda: 0.14,
    senuelo: 0.85,
    /**
     * Golpear lo que tengo enfrente (M27), según lo que conteste. Un muro suena como caminar sin cuidado (0.38); un tubo de
     * hierro lleva el golpe más lejos; un colchón se lo traga. Agachado, la mitad.
     */
    golpe: { muro: 0.4, hueco: 0.48, azulejo: 0.42, blando: 0.1, madera: 0.44, metal: 0.6 },
    /** Un cajón o la hoja de un ropero (M27): algo menos que una puerta. Agachado, como una puerta despacio. */
    mueble: { abre: 0.34, cierra: 0.32, trabado: 0.26, lento: 0.1 },
  },

  // --- Criatura ---
  entidad: {
    velocidadParedes: 1.6,
    velocidadInvestigar: 1.15,
    velocidadAcechar: 1.25,
    velocidadRetirada: 1.0,
    distanciaAtrapar: 0.85,
    /** Por debajo de este valor percibido ignoro el ruido. */
    umbralAudicion: 0.05,
    /** Ruido percibido a partir del cual empiezo a cazar. */
    umbralCaza: 0.3,
    // La velocidad de caza, la presencia, el aviso y el encuentro dependen de la dificultad: config/Dificultad.ts.
    alturaModelo: 2.25,
  },
} as const;
