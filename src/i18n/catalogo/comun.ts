// Inglés de lo que se repite en todos los pisos: lugares, objetos, viajes. Las partes con número (el piso, el
// apartamento) van como plantillas, así un piso nuevo no tiene que agregar "Bajar al Piso 0".

export const COMUN: Record<string, string> = {
  // Lugares
  Escalera: 'Stairwell',
  Pasillo: 'Hallway',
  Ascensor: 'Elevator',
  'Cuarto de servicio': 'Utility room',
  Vestíbulo: 'Lobby',
  Portería: 'Doorman’s booth',
  Administración: 'Management',

  // Objetos que se repiten
  'Recoger pilas': 'Pick up batteries',
  'Pilas. La linterna durará un poco más.': 'Batteries. The flashlight will last a little longer.',
  'Tomar la llave': 'Take the key',
  'Tomar las llaves': 'Take the keys',
  'Leer el cuaderno': 'Read the notebook',
  'Leer la nota': 'Read the note',
  'Vuelve a la escalera': 'Go back to the stairwell',
  'La cadena está dada vuelta con candado.': 'The chain is wrapped around and padlocked.',

  // Transcripciones (el comienzo de toda grabación)
  '[Siseo de cinta]': '[Tape hiss]',
};

export const PLANTILLAS_COMUNES: ReadonlyArray<readonly [string, string]> = [
  ['Piso {0}', 'Floor {0}'],
  ['Bajar al Piso {0}', 'Go down to Floor {0}'],
  ['Subir al Piso {0}', 'Go up to Floor {0}'],
  ['Baja al Piso {0}', 'Go down to Floor {0}'],
  ['Edificio Almendros — Piso {0}', 'The Almendros Building — Floor {0}'],
  ['Apartamento {0}', 'Apartment {0}'],
  ['Sala del {0}', '{0} living room'],
  ['Dormitorio del {0}', '{0} bedroom'],
  ['Baño del {0}', '{0} bathroom'],
  ['Cocina del {0}', '{0} kitchen'],
  ['Estudio del {0}', '{0} study'],
  ['Cuarto pequeño del {0}', '{0} small bedroom'],
  ['Archivo del {0}', '{0} records room'],
  ['Mide la sala del apartamento {0}', 'Measure the living room in apartment {0}'],
  ['Medir la sala del {0} (quédate quieto)', 'Measure the {0} living room (stay still)'],
  ['Timbrar al {0}', 'Ring {0}'],
  ['El botón del {0} no se enciende.', 'The {0} button doesn’t light up.'],
  ['El botón del {0} no se enciende desde este piso.', 'The {0} button doesn’t light up from this floor.'],
];
