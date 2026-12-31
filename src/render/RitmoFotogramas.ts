// Aquí vive el límite de fotogramas por segundo (un ajuste del jugador, apagado por defecto). A 30, el procesador y la
// GPU descansan la mitad del tiempo: menos consumo y menos calor en un teléfono, y la resolución se sostiene mejor.
// El juego simula igual (el tiempo del juego va con el reloj, no con los fotogramas): solo se dibuja menos seguido.

let limite = 0;

/** 0 = sin límite (los que dé la pantalla). */
export function fijarLimiteFps(fps: number): void {
  limite = fps;
}

export function limiteFps(): number {
  return limite;
}

/**
 * ¿Me salto este aviso de la pantalla? Con un margen de unos ms: los avisos llegan con un poco de temblor, y sin margen
 * uno que llega apenas antes se perdería y el fotograma saldría un refresco tarde.
 */
export function saltarFotograma(msDesdeElAnterior: number): boolean {
  return limite > 0 && msDesdeElAnterior < 1000 / limite - 4;
}
