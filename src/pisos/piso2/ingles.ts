// El inglés del Piso 2: Hernando, el administrador, y su cuarto forrado de colchones (el "cuarto sordo": en inglés,
// "padded room").
// La clave es el texto español EXACTO de este piso. El catálogo de pisos (pisos/catalogo.ts) lo registra en el
// traductor; catalogoIngles.test.ts avisa si falta alguno.

export const INGLES_PISO_2: Readonly<Record<string, string>> = {
  // --- Objetivos ---
  'Averigua quién tapó todo esto: la administración es el 201': 'Find out who covered all this up: building management is 201',
  'Graba el cuarto sordo: la X está en la sala del 202': 'Record the padded room: the X is in the 202 living room',
  'En la cinta sonó algo de metal, en el rincón de la sala del 202. Búscalo': 'Something metal sounded on the tape, in the corner of the 202 living room. Find it',
  'Baja al Piso 1 en el ascensor: el botón del 1 pide la llave de servicio': 'Take the elevator down to Floor 1: the 1 button needs the service key',
  'Grabar el cuarto sordo (quédate quieto)': 'Record the padded room (stay still)',

  // --- Lugares ---
  'Oficina de la administración': 'Building management office',

  // --- Objetos ---
  'Una llave pequeña con una etiqueta: «Ascensor — servicio».': 'A small key with a tag: “Elevator — service.”',

  // --- Lo que se mira, y los interruptores (M27) ---
  'Mirar el sello': 'Look at the stamp',
  'Un sello de caucho: «SON LAS TUBERÍAS». Mandó hacer un sello.': 'A rubber stamp: “IT’S THE PIPES.” He had a stamp made.',
  'Mirar el tablero de las llaves': 'Look at the key board',
  'Las llaves de todos, menos una. El gancho del ascensor está vacío.': 'Everyone’s keys but one. The elevator hook is empty.',
  'Mirar la jaula': 'Look at the birdcage',
  'La jaula, abierta. El canario se fue primero.': 'The cage, open. The canary left first.',
  'Leer el papelito de la nevera': 'Read the note on the fridge',
  '«Arroz. Alpiste. Cambiar la chapa.» Lo último, subrayado.': '“Rice. Birdseed. Change the lock.” The last one, underlined.',
  'Mirar los tapones': 'Look at the earplugs',
  'Del tercer piso no quedó ni una carpeta.': 'Not one folder left from the third floor.',
  'Quejas del cuarto piso. Todas con el mismo sello.': 'Fourth-floor complaints. Every one with the same stamp.',
  'Con llave. El rótulo dice «5.º». Este edificio tiene cuatro.': 'Locked. The label says “5th.” This building has four.',
  'Los rayones vienen de atrás. La madera está levantada hacia acá.': 'The scratches come from behind. The wood is raised toward me.',
  'Algodón y cera. Con todo y los colchones, dormía con los oídos tapados.': 'Cotton and wax. Even with the mattresses, he slept with his ears plugged.',
  'Mirar la cama': 'Look at the bed',
  'Dormía en el puro alambre. Su colchón también está en la pared.': 'He slept on bare wire. His own mattress is on the wall too.',
  'El tubo ni se entera.': 'The light tube doesn’t even notice.',
  'Nada. Le cortaron la luz antes de que se fuera.': 'Nothing. They cut her power before she left.',
  'Nada.': 'Nothing.',

  // --- Guion ---
  'Colchones clavados en todas las paredes. Aquí adentro no se oye nada de afuera.': 'Mattresses nailed to every wall. In here you can’t hear anything from outside.',
  'En un cuarto acolchado no la oyes, y ella tampoco a ti. Si entra, solo la delatan la linterna y las lámparas.':
    'In a padded room you can’t hear it, and it can’t hear you either. If it comes in, only the flashlight and the lamps give it away.',

  'Una voz de mujer, detrás de la puerta: «Mijo, venga. Aquí no se oye nada.»': 'A woman’s voice, behind the door: “Come here, son. You can’t hear a thing in here.”',
  'La voz de Hernando, dentro del muro: «Doña Rosalba. Es por lo de este mes.»': 'Hernando’s voice, inside the wall: “Doña Rosalba. It’s about this month’s rent.”',

  // --- La cabina detenida ---
  '[La cabina frena de golpe entre dos pisos]': '[The car jolts to a stop between two floors]',
  '[Se va trepando por el pozo, hacia arriba]': '[It climbs away up the shaft]',
  '[La trampilla del techo revienta]': '[The roof hatch bursts open]',
  'Está encima de ti. Cuando se quede quieta escuchando, no te muevas y aguanta el aire ({aguantar}).':
    'It’s right above you. When it goes still to listen, don’t move and hold your breath ({aguantar}).',

  // --- Transcripción ---
  '[Reproduces la grabación del cuarto sordo]': '[You play back the recording from the padded room]',
  '[Nada. Ni siquiera el siseo de la cinta]': '[Nothing. Not even the tape hiss]',
  'Una voz de hombre, desde adentro de los colchones, muy cerca: «Son las tuberías.»': 'A man’s voice, from inside the mattresses, very close: “It’s the pipes.”',
  '[Algo de metal cae entre los colchones, en el rincón de la sala]': '[Something metal drops between the mattresses, in the corner of the living room]',

  // --- Documentos ---
  'Libro de quejas del edificio': 'Building complaints book',
  'Leer el libro de quejas': 'Read the complaints book',
  '(Un libro de actas de tapa dura. En la primera hoja, a máquina: EDIFICIO ALMENDROS — QUEJAS Y RECLAMOS. Cada queja tiene otra letra. Las respuestas, siempre la misma.)\n\n14 de marzo — 302: «Golpes en la pared del cuarto del niño, de noche.»\nRespuesta: Son las tuberías. — H.\n\n2 de abril — 402: «Se oye a alguien caminando adentro del muro.»\nRespuesta: Son las tuberías. — H.':
    '(A hardcover minutes book. On the first page, typewritten: ALMENDROS BUILDING — COMPLAINTS AND CLAIMS. Every complaint is in different handwriting. The replies, always the same.)\n\nMarch 14 — 302: “Knocking on the wall of the boy’s room, at night.”\nReply: It’s the pipes. — H.\n\nApril 2 — 402: “You can hear someone walking inside the wall.”\nReply: It’s the pipes. — H.',
  '19 de mayo — 301: «El niño del 302 llora y alguien le contesta desde la pared. No es el papá.»\nRespuesta: Son las tuberías. — H.\n\n7 de junio — 403: «La radio repite lo que digo. Con mi voz.»\nRespuesta: Son las tuberías. — H.\n\n(La tinta de las respuestas está más fresca que la de las quejas. Como si las hubiera escrito todas el mismo día.)':
    'May 19 — 301: “The boy in 302 cries and someone answers him from the wall. It’s not his father.”\nReply: It’s the pipes. — H.\n\nJune 7 — 403: “The radio repeats what I say. In my voice.”\nReply: It’s the pipes. — H.\n\n(The ink of the replies is fresher than the ink of the complaints. As if they had all been written on the same day.)',
  '28 de octubre — 302: (la queja está tachada hasta no poder leerse)\nRespuesta: Se cierra el tercer piso. La familia del 302 sube al 402.\n\n(La última hoja escrita no tiene fecha. Es la letra de las respuestas, pero torcida:)\n\nYa no lo oigo.\nTapié la escalera para que no baje.\nO para que no suba. Ya no sé de qué lado está.':
    'October 28 — 302: (the complaint is crossed out until it can’t be read)\nReply: The third floor will be closed. The family in 302 moves up to 402.\n\n(The last written page has no date. It’s the handwriting of the replies, but crooked:)\n\nI can’t hear it anymore.\nI walled up the stairs so it can’t come down.\nOr so it can’t come up. I don’t know which side it’s on anymore.',
  'Lista de llaves de la administración': 'Building management key list',
  'Leer la lista de las llaves': 'Read the key list',
  '(Una hoja pegada con cinta junto a la puerta, a máquina. Las llaves que guarda la administración.)\n\n301 · 302 · 303\n401 · 402 · 403\nCuarto de servicio · Terraza · Contadores\nAscensor (servicio)\n\n(La del ascensor está tachada. Al lado, a lápiz: «La tengo yo. Que nadie baje. — H.»)':
    '(A typewritten sheet taped next to the door. The keys kept by building management.)\n\n301 · 302 · 303\n401 · 402 · 403\nUtility room · Rooftop · Meters\nElevator (service)\n\n(The elevator one is crossed out. Next to it, in pencil: “I have it. Nobody goes down. — H.”)',
  'Carta del 203, sin enviar': 'Unsent letter from 203',
  'Don Hernando:\n\nDesde que usted forró el 202, lo de arriba se oye más en mi pared. Antes rascaba. Ahora camina, de un lado al otro, como buscando por dónde.\n\nUsted dirá que son las tuberías. Ya no le creo.':
    'Don Hernando:\n\nEver since you padded 202, the thing upstairs is louder in my wall. It used to scratch. Now it walks, back and forth, as if it were looking for a way through.\n\nYou’ll say it’s the pipes. I don’t believe you anymore.',
  'Anoche dijo mi nombre. Con la voz suya, don Hernando. Despacio, como cuando viene a cobrar.\n\nMe voy donde mi hermana. Las llaves se las dejo al portero, que es el único que todavía contesta.\n\n— Rosalba, 203':
    'Last night it said my name. In your voice, Don Hernando. Slowly, the way you say it when you come to collect the rent.\n\nI’m going to stay with my sister. I’m leaving the keys with the doorman, the only one who still answers.\n\n— Rosalba, 203',
  // --- El coro (M27) ---
  'alguien golpea con el puño, sin parar, detrás de los colchones': 'someone pounds with a fist, nonstop, behind the mattresses',
  'un golpe sordo, y nada más': 'a dull thud, and nothing more',
  'Eso no son las tuberías.': 'That’s not the pipes.',
  'Ya lo oí, don Hernando.': 'I heard you, Don Hernando.',
  'un golpe, dentro del muro': 'a knock, inside the wall',

  'Cuaderno de Hernando': 'Hernando’s notebook',
  '(Un cuaderno de cuentas. Las primeras hojas son de la administración: recibos, pagos, el plomero. Después la letra cambia.)\n\nLo oigo arriba, en el 302. Rasca como si buscara por dónde salir.\n\nCompré los primeros colchones en la plaza y los clavé en la pared del cuarto. Esa noche dormí.':
    '(An accounts notebook. The first pages are building business: receipts, payments, the plumber. Then the handwriting changes.)\n\nI hear it upstairs, in 302. It scratches as if it were looking for a way out.\n\nI bought the first mattresses at the market and nailed them to the bedroom wall. That night I slept.',
  'Ya forré la sala y el techo. Aquí adentro no se oye nada. Ni mi respiración.\n\nLo malo es que yo tampoco lo oigo a él. No sé si está en la pared o en la puerta.\n\nDejé la radio a todo volumen en el pasillo, para que crea que estoy allá.':
    'I’ve padded the living room and the ceiling now. In here you can’t hear anything. Not even my breathing.\n\nThe trouble is I can’t hear it either. I don’t know if it’s in the wall or at the door.\n\nI left the radio on full blast in the hallway, so it thinks I’m out there.',
  'Hoy me habló desde el colchón. Con mi voz.\n\nMe dijo: «Son las tuberías.»\n\nEscondí la llave del ascensor entre los colchones, donde no la pueda oír. Que nadie baje.':
    'Today it spoke to me from the mattress. In my voice.\n\nIt told me: “It’s the pipes.”\n\nI hid the elevator key between the mattresses, where it can’t hear it. Nobody goes down.',
};
