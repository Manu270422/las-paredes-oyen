// El inglés del Piso 4: la orden de trabajo, el diario del 401, la nota y el casete del 403, la carta sin enviar, el
// guion y los objetivos. Las voces van entre “comillas inglesas” (el sistema de diálogo separa así lo que se dice).
// La clave es el texto español EXACTO de este piso. El catálogo de pisos (pisos/catalogo.ts) lo registra en el
// traductor; catalogoIngles.test.ts avisa si falta alguno.

export const INGLES_PISO_4: Readonly<Record<string, string>> = {
  // --- Objetivos ---
  'Lee la orden de trabajo en la escalera': 'Read the work order in the stairwell',
  'Restablece la luz: el tablero está en el cuarto de servicio, al fondo del pasillo':
    'Restore the power: the breaker panel is in the utility room, at the end of the hallway',
  'Busca la llave del 402: Hernando se la dejó al vecino del 403': 'Find the key to 402: Hernando left it with the neighbor in 403',
  'La llave del 402 está en el cajón de la mesita del 401': 'The key to 402 is in the nightstand drawer in 401',
  'Encuentra cómo bajar': 'Find a way down',

  // --- Guion ---
  'Piso 4 · 11:48 p. m.': 'Floor 4 · 11:48 p.m.',
  'Pulsa {linterna} para encender la linterna.': 'Press {linterna} to turn on the flashlight.',
  'Agachado ({agacharse}) haces menos ruido y abres las puertas despacio.': 'Crouching ({agacharse}) makes less noise and opens doors slowly.',
  'Lo que cayó sonó en el 402. La reja de la escalera tiene candado.': 'Whatever fell landed in 402. The stairwell gate is padlocked.',
  'algo metálico cae': 'something metal falls',
  'Si la ves, no hagas ruido.': 'If you see it, don’t make a sound.',
  'algo sale de la pared, detrás': 'something comes out of the wall, behind you',
  'No te muevas. Si respiras agitado, la grabadora lo capta: mantén {aguantar} para contener la respiración.':
    'Don’t move. If you breathe hard, the recorder picks it up: hold {aguantar} to hold your breath.',
  'Pulsa {senuelo} para dejar la grabadora reproduciendo tus pasos. Te buscará a ella.':
    'Press {senuelo} to leave the recorder playing your footsteps. It’ll go after the recorder instead of you.',
  'Mantén {escuchar} para escuchar con atención: oirás a través de los muros.': 'Hold {escuchar} to listen closely: you’ll hear through the walls.',
  'La luz vuelve. Por un momento, el edificio parece solo un edificio.': 'The power comes back. For a moment, the building looks like just a building.',

  // --- Objetos y puertas ---
  'Tomar la llave del 402': 'Take the key to 402',
  'En el cajón, debajo de unas cartas: una llave con una etiqueta de cartón. «402».': 'In the drawer, under some letters: a key with a cardboard tag. “402.”',
  'Una llave pequeña, oxidada, con un hilo rojo amarrado. Es de un candado.': 'A small, rusty key with a red thread tied to it. It’s for a padlock.',
  'El botón no se enciende. El ascensor está muerto, como todo el edificio.': 'The button doesn’t light up. The elevator is dead, like the rest of the building.',
  'Despiertas en el descanso. No recuerdas haber salido del 402.': 'You wake up on the landing. You don’t remember leaving 402.',

  // --- Transcripciones de las mediciones ---
  '[Reproduces la medición del 401]': '[You play back the 401 measurement]',
  '[Tres golpes. Muy cerca del micrófono]': '[Three knocks. Very close to the microphone]',
  '[Algo respira junto al micrófono]': '[Something breathes next to the microphone]',
  'Una voz de mujer, muy despacio: «...no le contestes...»': 'A woman’s voice, very slowly: “...don’t answer it...”',
  '[Reproduces la medición del 403]': '[You play back the 403 measurement]',
  '[Pasos. Tus pasos. Pero estabas quieto]': '[Footsteps. Your footsteps. But you were standing still]',
  'Una voz de hombre, idéntica a la del casete: «¿Quién es?»': 'A man’s voice, identical to the one on the cassette: “Who’s there?”',
  '[Reproduces la medición del 402]': '[You play back the 402 measurement]',
  '[Pasos en la grabación. Se acercan al micrófono.]': '[Footsteps on the recording. They come closer to the microphone.]',
  '[Los pasos ya no vienen de la grabadora]': '[The footsteps aren’t coming from the recorder anymore]',
  '[Algo respira detrás de ti]': '[Something breathes behind you]',

  // --- Lo que el televisor tapaba (el muro del 402) ---
  'Pegar la grabadora al muro': 'Hold the recorder against the wall',
  'Golpear despacio': 'Knock softly',
  'Mirar el papel': 'Look at the paper',
  '«Señora Rosalba: él ya se aprendió los tres golpes. Si es así, por partes, soy yo. Él no sabe contar.»':
    '“Mrs. Rosalba: it already learned the three knocks. If it’s like this, in parts, it’s me. It doesn’t know how to count.”',
  'algo golpea bajito, detrás del televisor': 'something knocks softly, behind the TV',
  'El televisor queda atrás. Debajo hay algo más.': 'The TV fades back. There’s something else underneath.',
  'Una mano pequeña. Golpea por grupos, como si contara. Viene del cuarto del pasador.':
    'A small hand. It knocks in groups, as if counting. It comes from the room with the bolt.',
  'Nada. El televisor sigue.': 'Nothing. The TV goes on.',
  'Alguien bajó el volumen.': 'Someone turned the volume down.',
  'un papel roza el piso': 'a piece of paper brushes the floor',

  // --- Documentos ---
  'Orden de trabajo N.º 0413': 'Work Order No. 0413',
  'CONSTRUCTORA HORIZONTE S.A.S.\nORDEN DE TRABAJO N.º 0413\n\nEdificio Almendros — Cra. 27 con Calle 41, Bucaramanga.\nServicio: medición acústica previa a demolición.\nPiso 4: apartamentos 401, 402 y 403.\n\nProcedimiento: registrar seis (6) segundos de tono de sala en el punto marcado con cinta roja en cada sala. El técnico debe permanecer inmóvil y en silencio durante toda la grabación.\n\nEl edificio se encuentra desocupado desde marzo.':
    'CONSTRUCTORA HORIZONTE S.A.S.\nWORK ORDER No. 0413\n\nAlmendros Building — Carrera 27 & Calle 41, Bucaramanga.\nService: acoustic survey prior to demolition.\nFloor 4: apartments 401, 402 and 403.\n\nProcedure: record six (6) seconds of room tone at the point marked with red tape in each living room. The technician must remain motionless and silent for the entire recording.\n\nThe building has been unoccupied since March.',
  'Ingeniero:\n\nLa luz del piso está cortada. El tablero queda en el cuarto de servicio, al fondo del pasillo.\n\nLa llave del 402 se la dejé a don Gustavo, el del 403: él guardaba las de todo el piso. Búsquela en su estudio.\n\nSi oye golpes, son las tuberías.\n\nSon las tuberías.\n\n— Hernando, administración':
    'Engineer:\n\nThe power on this floor is cut. The breaker panel is in the utility room, at the end of the hallway.\n\nI left the key to 402 with Don Gustavo, in 403: he kept the keys for the whole floor. Look for it in his study.\n\nIf you hear knocking, it’s the pipes.\n\nIt’s the pipes.\n\n— Hernando, building manager',
  'Diario — apartamento 401': 'Diary — apartment 401',
  '12 de agosto\n\nOtra vez los tres golpes. Siempre después de las once. Don Hernando dice que es el calentador del 402.\n\nEl 402 no tiene calentador. El 402 no tiene a nadie desde que se llevaron al muchacho.':
    'August 12\n\nThe three knocks again. Always after eleven. Don Hernando says it’s the water heater in 402.\n\n402 doesn’t have a water heater. 402 hasn’t had anyone in it since they took the boy away.',
  '3 de septiembre\n\nLe contesté. No sé por qué lo hice. Golpeé tres veces en la pared del cuarto y paró. Toda la noche paró.\n\nDormí como no dormía desde hace años.':
    'September 3\n\nI answered it. I don’t know why I did it. I knocked three times on the bedroom wall and it stopped. It stopped all night.\n\nI slept like I haven’t slept in years.',
  '4 de septiembre\n\nHoy golpearon desde el otro lado. Desde el lado donde no hay nada.\n\nEntre mi cuarto y el 403 no hay apartamento. Hay pared. Medí con la cinta de costura: casi cuatro metros de pared.\n\nAlgo vive en cuatro metros de pared.':
    'September 4\n\nToday the knocking came from the other side. From the side where there’s nothing.\n\nBetween my bedroom and 403 there is no apartment. There’s wall. I measured it with my sewing tape: almost four meters of wall.\n\nSomething lives in four meters of wall.',
  '19 de septiembre\n\nAprendí a caminar por el centro de la casa. Por el centro no me oye. Pegada a las paredes, sí. Las paredes le llevan todo.\n\nYa no hablo en la casa. Si hablo, al rato lo repite. Con mi voz.\n\nY lo repite mejor que yo.':
    'September 19\n\nI’ve learned to walk through the middle of the house. In the middle, it can’t hear me. Close to the walls, it can. The walls carry everything to it.\n\nI don’t talk in the house anymore. If I talk, a little later it repeats it. In my voice.\n\nAnd it says it better than I do.',
  '(La última página está escrita con otra letra. Temblorosa.)\n\nno le conteste\nno le conteste\nno le conteste\nno le conteste':
    '(The last page is in different handwriting. Shaky.)\n\ndon’t answer it\ndon’t answer it\ndon’t answer it\ndon’t answer it',
  'Nota sobre el escritorio': 'Note on the desk',
  'Papá:\n\nNo deje la radio prendida cuando salga.\n\nÉl aprende las voces.\nYa se sabe la suya.\n\nLa llave del 402 se la devolví a doña Rosalba. Está en el cajón de su mesita. No la vuelva a traer a esta casa.\n\n— M.':
    'Dad:\n\nDon’t leave the radio on when you go out.\n\nIt learns voices.\nIt already knows yours.\n\nI gave the key to 402 back to Doña Rosalba. It’s in her nightstand drawer. Don’t ever bring it back into this house.\n\n— M.',
  // El teléfono del 401 (M23).
  'En el papel, con letra temblorosa: «117 y colgar. Suena solo. Él viene a contestar.»':
    'On the slip of paper, in shaky handwriting: “117 and hang up. It rings by itself. He comes to answer.”',
  'Marcar 117 y colgar': 'Dial 117 and hang up',
  '[Un teléfono suena en el 401. En este edificio no hay línea desde marzo]': '[A phone is ringing in 401. This building has had no phone line since March]',
  '[La línea está abierta. Alguien respira]': '[The line is open. Someone is breathing]',
  'Una voz de mujer mayor, bajito: «¿Aló? ...¿Ya se fue? ...No hable, que lo oye.»': 'An older woman’s voice, hushed: “Hello? ...Is it gone? ...Don’t speak, it’ll hear you.”',
  'Otra voz, de hombre, encima de ella: «No cuelgue. Si deja de escucharme, va a empezar a escucharla a ella.»':
    'Another voice, a man’s, over hers: “Don’t hang up. If you stop hearing me, you’ll start hearing her.”',
  'La voz del hombre: «Escúcheme bien. Eso no vive dentro del edificio. El edificio vive alrededor de eso.»':
    'The man’s voice: “Listen to me. It doesn’t live inside the building. The building lives around it.”',
  'Una voz de niño, muy cerca: «Tú caminas pegado a la pared cuando tienes miedo.»': 'A child’s voice, very close: “You walk close to the wall when you’re scared.”',
  'Una voz de niño: «¿Por qué dejaste de respirar?»': 'A child’s voice: “Why did you stop breathing?”',
  '[Se corta. No queda ni el zumbido]': '[It cuts off. Not even the hum is left]',
  'El cable del teléfono sale por detrás de la mesita. Está cortado.': 'The phone cord runs out behind the little table. It’s been cut.',
  'La voz de Hernando: «Ingeniero, ¿ya midió el 402? ...No, no, yo no lo he llamado. ¿Quién lo llamó?»':
    'Hernando’s voice: “Sir, have you measured 402 yet? ...No, no, I haven’t called you. Who called you?”',
  'La voz del hombre, con prisa: «El Almendros no fue el primer edificio. Encontramos otro. Tiene exactamente las mismas grabaciones.»':
    'The man’s voice, hurried: “The Almendros wasn’t the first building. We found another one. It has the exact same recordings.”',
  'Una voz de hombre viejo: «Portería, a la orden. ...¿Aló? ...Lo oigo respirar, joven.»': 'An old man’s voice: “Front desk, at your service. ...Hello? ...I can hear you breathing, young man.”',
  'Una voz de hombre, dentro del muro: «Respire.»': 'A man’s voice, inside the wall: “Breathe.”',
  '[Nadie. Solo tu respiración, que te llega medio segundo tarde]': '[No one. Just your own breathing, reaching you half a second late]',
  'El teléfono va a sonar aquí, y ella va a donde algo suena. Aléjate antes.': 'The phone will ring here, and she goes to whatever makes a sound. Get away first.',
  'algo rasca detrás del teléfono, dentro del muro': 'something scratches behind the phone, inside the wall',
  // Lo que el edificio recuerda (M24).
  'Una familia. Cinco, contando a los niños.': 'A family. Five of them, counting the children.',
  'Eran cinco. Estoy seguro de que eran cinco.': 'There were five. I’m sure there were five.',
  'Hay alguien detrás de ellos. Antes no estaba.': 'There’s someone behind them. That wasn’t there before.',
  'Soy yo, de espaldas, con los audífonos. ¿Quién tomó esta foto?': 'It’s me, from behind, with the headphones on. Who took this picture?',
  'unas pantuflas se arrastran': 'a pair of slippers shuffling',
  'Esas pantuflas estaban junto a la cama.': 'Those slippers were beside the bed.',
  'Como si alguien estuviera contestando el teléfono.': 'As if someone were answering the phone.',
  'Miran hacia la puerta.': 'They’re facing the door.',
  'Frente al 402. Hasta aquí llegó.': 'Outside 402. This is as far as she got.',
  'Al final sí vino por él.': 'She came for him after all.',
  'Ese vaho no es mío.': 'That breath isn’t mine.',
  '[Una mano se apoya en el vidrio, por el otro lado]': '[A hand presses against the glass, from the other side]',
  'Igual que lo hice yo.': 'Exactly the way I did it.',
  // El coro (M27).
  'tres golpes pasito, con los nudillos, detrás de la pared': 'three soft knocks, with the knuckles, behind the wall',
  'un golpe, uno solo, detrás de la pared': 'a knock, just one, behind the wall',
  'Esto sí tiene nudillos.': 'This one does have knuckles.',
  'Paró. Solo quería que le contestaran.': 'It stopped. She just wanted someone to answer.',
  'un golpe, dentro del muro': 'a knock, inside the wall',
  'Una de más. Se lo aprende, pero no sabe contar.': 'One too many. It learns it by heart, but it can’t count.',
  'algo de plástico cae en el estudio': 'something plastic falls in the study',
  'Recoger el casete': 'Pick up the cassette',
  '«Clínica S. Gabriel · 3.er piso · 02:10». No es la letra de don Gustavo. En la mesa del 401 había una grabadora.':
    '“S. Gabriel Clinic · 3rd floor · 02:10”. That isn’t Don Gustavo’s handwriting. There was a tape recorder on the table in 401.',
  'Poner la cinta en la grabadora': 'Put the tape in the recorder',
  'Parar la cinta': 'Stop the tape',
  '[La cinta corre. Un pasillo muy largo, vacío]': '[The tape runs. A very long, empty hallway]',
  'Una voz de mujer, en la cinta: «Prueba. Catorce de noviembre, once y veinte de la noche. Voy a golpear tres veces.»':
    'A woman’s voice, on the tape: “Testing. November fourteenth, eleven twenty at night. I’m going to knock three times.”',
  'La voz de mujer, más bajo: «Del otro lado ya no hay clínica. Hay una sala. Se oye un televisor... y alguien está oyendo esta cinta.»':
    'The woman’s voice, lower: “On the other side there’s no clinic anymore. There’s a living room. I can hear a TV... and someone is listening to this tape.”',
  'La misma voz, dentro del muro: «Alguien está oyendo esta cinta.»': 'The same voice, inside the wall: “Someone is listening to this tape.”',
  '[La cinta se detiene sola]': '[The tape stops on its own]',
  'Con ese teléfono no voy a oír nada.': "I won't hear a thing over that phone.",
  'Después. Volvió la luz: primero, el 402.': 'Later. The power is back: 402 comes first.',
  'Leer el papel': 'Read the note',
  'Con letra de señora: «Cierre siempre. Si tocan, no abra. Y no mire.»': 'In an old lady’s handwriting: “Always lock up. If they knock, don’t open. And don’t look.”',
  'tres golpes en la puerta, con los nudillos': 'three knocks on the door, with bare knuckles',
  'Una voz de mujer, detrás de la puerta: «No mire por la mirilla. Por favor, no mire.»':
    'A woman’s voice, behind the door: “Don’t look through the peephole. Please, don’t look.”',
  'La voz de mujer, dentro del muro: «Le dije que no mirara.»': 'The woman’s voice, inside the wall: “I told you not to look.”',
  'La misma noche. La misma hora. Otro edificio.': 'The same night. The same hour. Another building.',
  'Casete — «PARED NORTE 14/XI»': 'Cassette — “NORTH WALL 14/XI”',
  '[Transcripción del casete]\n\n[Siseo de cinta]\n\nHOMBRE (403): Prueba. Catorce de noviembre, once y veinte de la noche. Voy a golpear tres veces.\n\n[Tres golpes secos]\n\n[Silencio: cuarenta segundos]':
    '[Cassette transcript]\n\n[Tape hiss]\n\nMAN (403): Testing. November fourteenth, eleven twenty at night. I’m going to knock three times.\n\n[Three sharp knocks]\n\n[Silence: forty seconds]',
  '[Tres golpes. Más lejos. Como si vinieran desde adentro del muro.]\n\nHOMBRE: ¿Rosalba? ¿Es usted?\n\n[Silencio]\n\nHOMBRE: No es Rosalba. Ella golpea con los nudillos.\nEsto no tiene nudillos.':
    '[Three knocks. Farther away. As if they came from inside the wall.]\n\nMAN: Rosalba? Is that you?\n\n[Silence]\n\nMAN: It’s not Rosalba. She knocks with her knuckles.\nThis has no knuckles.',
  'HOMBRE: ¿Quién es?\n\n[Pausa larga]\n\nVOZ IDÉNTICA A LA DEL HOMBRE: ¿Quién es?\n\n[La grabación se corta y vuelve: ruido de muebles arrastrados]\n\nHOMBRE (susurrando, muy cerca del micrófono): Esa fue mi voz. Pero yo no lo dije. Yo no lo dije.':
    'MAN: Who’s there?\n\n[Long pause]\n\nA VOICE IDENTICAL TO THE MAN’S: Who’s there?\n\n[The recording cuts out and comes back: the sound of furniture being dragged]\n\nMAN (whispering, very close to the microphone): That was my voice. But I didn’t say it. I didn’t say it.',
  '[Escrito a mano en la carátula del casete]\n\nAprende de lo que oye. No hay que darle nada.\nNi pasos. Ni voces.\n\nNi luz: la linterna zumba cuando la pila está baja,\ny ÉL LO OYE.':
    '[Handwritten on the cassette label]\n\nIt learns from what it hears. Don’t give it anything.\nNo footsteps. No voices.\n\nNo light either: the flashlight buzzes when the battery is low,\nand IT HEARS THAT.',
  'Carta sin enviar': 'Unsent letter',
  'Señores de la Constructora:\n\nUstedes preguntan por qué nadie quiere quedarse en el Almendros. Les contesto yo, que viví aquí veintidós años.\n\nEn este edificio todo se oye. Los platos del 301. La tos del 503. El televisor del 401 a todo volumen.':
    'To the Construction Company:\n\nYou ask why nobody wants to stay in the Almendros. I’ll answer you, since I lived here twenty-two years.\n\nIn this building you can hear everything. The dishes in 301. The cough in 503. The TV in 401 at full volume.',
  'Y se oía también lo del 402. Los gritos del señor. Los golpes contra la pared. El niño llorando despacito para que no le pegaran más.\n\nTodos lo oímos. Durante años.\n\nY todos subimos el volumen del televisor.':
    'And you could hear what went on in 402, too. The man shouting. The blows against the wall. The boy crying softly so they wouldn’t hit him anymore.\n\nWe all heard it. For years.\n\nAnd we all turned up the TV.',
  'Nadie dijo nada. Ni una vez.\n\nYo creo que todo eso que nos callamos no se fue a ningún lado. Se quedó en las paredes. Oyendo. Aprendiendo.\n\nY ahora que ya no queda nadie a quien escuchar...\n\ntiene hambre.\n\n— (firma ilegible)':
    'Nobody said anything. Not once.\n\nI believe everything we kept quiet about didn’t go anywhere. It stayed in the walls. Listening. Learning.\n\nAnd now that there’s nobody left to listen to...\n\nit’s hungry.\n\n— (illegible signature)',
};
