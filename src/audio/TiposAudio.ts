// Aquí defino los nombres de todos los sonidos y las opciones para reproducirlos.
// Tener los IDs tipados evita errores de "sonido que no existe" en tiempo de juego.

export type IdSonido =
  | 'paso_granito'
  | 'paso_parque'
  | 'paso_azulejo'
  | 'paso_concreto'
  | 'paso_entidad'
  | 'golpe'
  | 'puerta_crujido'
  | 'puerta_lenta'
  | 'puerta_cerrar'
  | 'portazo'
  | 'cerradura'
  | 'pestillo'
  | 'llave'
  | 'candado'
  | 'cadena'
  | 'clic'
  | 'respira_in'
  | 'respira_out'
  | 'jadeo'
  | 'latido'
  | 'estatica'
  | 'estatica_tv'
  | 'susurro'
  | 'zumbido'
  | 'goteo'
  | 'crujido_madera'
  | 'tuberia'
  | 'respira_entidad'
  | 'jadeo_entidad'
  | 'respira_acecho'
  | 'chasquido'
  | 'friccion_muro'
  | 'arrastre'
  | 'chillido'
  | 'siseo_cinta'
  | 'bip'
  | 'chispa'
  | 'rasguno'
  | 'papel'
  | 'recoger'
  | 'tablero'
  | 'viento'
  | 'motor_ascensor'
  | 'campanilla'
  | 'puertas_ascensor'
  | 'timbre'
  // El reloj de pie del 401 (mundo/Reloj.ts).
  | 'tictac'
  | 'campanada'
  // Las cosas de la casa (M23, sintesis/RecetasCasa.ts): el teléfono del 401 y la sábana.
  | 'timbre_telefono'
  | 'auricular'
  | 'disco_telefono'
  | 'linea_telefono'
  | 'tela'
  // La caja de un casete contra el parqué (M24, recuerdos/AlgoSeCae.ts).
  | 'caja_cae'
  // Nudillos contra una puerta de madera (M25, recuerdos/DetrasDeLaPuerta.ts).
  | 'toque_puerta'
  // El cuarto de un niño (M25, sintesis/RecetasJuguetes.ts): la canica, la caja de música y quien tararea desde el muro.
  | 'canica_rueda'
  | 'canica_toca'
  | 'cuerda_cajita'
  | 'nota_cajita'
  | 'nota_muro'
  // Golpear con la mano (M27, sintesis/RecetasGolpes.ts): lo que contesta cada cosa, y dos maneras más de llamar.
  | 'toque_muro'
  | 'toque_hueco'
  | 'toque_azulejo'
  | 'toque_blando'
  | 'toque_tubo'
  | 'puno_muro'
  | 'llave_tubo'
  // Los muebles que se abren (M27, sintesis/RecetasMuebles.ts).
  | 'cajon_abre'
  | 'cajon_cierra'
  | 'cajon_lento'
  | 'cajon_trabado'
  | 'hoja_abre'
  | 'hoja_cierra'
  | 'ui'
  // El edificio cuando no pasa nada (M29, sintesis/RecetasEdificio.ts).
  | 'agua_baja'
  | 'camion_lejos'
  | 'asiento'
  // La calle y el derrumbe (C4, sintesis/RecetasCalle.ts).
  | 'lluvia'
  | 'ciudad'
  | 'vidrio_golpe'
  | 'vidrios'
  | 'crujido_concreto'
  | 'derrumbe'
  | 'escombros';

/**
 * Grupos de mezcla. Cada uno tiene su volumen y reacciona distinto al "escuchar". 'voz' es MI cuerpo (pasos, aire,
 * corazón); 'dialogo' son las voces grabadas.
 */
export type NombreBus = 'ambiente' | 'efectos' | 'entidad' | 'voz' | 'dialogo' | 'interfaz';

export interface Posicion3D {
  x: number;
  y: number;
  z: number;
}

export interface OpcionesSonido {
  bus?: NombreBus;
  volumen?: number;
  /** Velocidad de reproducción (1 = normal). Cambia el tono. */
  tono?: number;
  /** Variación aleatoria de tono (0.05 = ±5 %) para que nada suene repetido. */
  variacion?: number;
  /** Si hay posición, el sonido es 3D. Si no, suena "en mi cabeza". */
  posicion?: Posicion3D | null;
  /** Sonido dentro de la pared: amortiguado, grave y sin dirección clara. */
  dentroPared?: boolean;
  bucle?: boolean;
  /** Segundos de espera antes de sonar. */
  retraso?: number;
  /** Cuánto se envía a la reverberación de la habitación (0..1). */
  reverb?: number;
  /** Distancia a la que el sonido está a volumen completo. */
  distanciaReferencia?: number;
  /** Solo decora (el televisor, el reloj, el edificio lejano): su variación sale del azar decorativo, no del de las reglas. */
  decorativo?: boolean;
  /** Qué tan rápido cae el volumen con la distancia. */
  caida?: number;
}
