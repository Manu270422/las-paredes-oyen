// El inglés del Piso 1: la portería, don Aurelio (el portero), el citófono y la puerta principal. Más las paradas del
// ascensor, que hablan de todos los pisos.
// La clave es el texto español EXACTO de este piso. El catálogo de pisos (pisos/catalogo.ts) lo registra en el
// traductor; catalogoIngles.test.ts avisa si falta alguno.

export const INGLES_PISO_1: Readonly<Record<string, string>> = {
  // --- Objetivos ---
  'Averigua qué pasó con el portero: la portería está al fondo del vestíbulo': 'Find out what happened to the doorman: his booth is at the back of the lobby',
  'Busca las llaves de la puerta: don Aurelio vivía detrás de la portería': 'Find the keys to the front door: Don Aurelio lived behind the doorman’s booth',
  'Abre la puerta principal: la cadena, el cerrojo y la llave. Cada una hace ruido': 'Open the front door: the chain, the bolt and the key. Each one makes noise',

  // --- Lugares ---
  'Cuarto de don Aurelio': 'Don Aurelio’s room',
  'Cuarto de contadores': 'Meter room',
  Contadores: 'Meters',
  'Timbrar a los contadores': 'Ring the meter room',
  'Timbrar al parlante del vestíbulo': 'Ring the lobby speaker',
  'el parlante del vestíbulo': 'the lobby speaker',
  'Timbrar al ascensor': 'Ring the elevator',
  'el citófono del ascensor': 'the elevator intercom',

  // --- Objetos ---
  'Ningún botón se enciende. El ascensor se quedó sin corriente.': 'None of the buttons light up. The elevator has lost power.',
  'El llavero de don Aurelio. La grande dice «PUERTA».': 'Don Aurelio’s key ring. The big one says “DOOR.”',
  'Mirar los buzones': 'Look at the mailboxes',
  'Cartas que nadie recogió desde marzo. La casilla del 402 ya no cierra de tantas.': 'Letters nobody has collected since March. The 402 box won’t even close anymore, there are so many.',
  'Mirar el televisor': 'Look at the TV',
  'Un televisor pequeño, apagado. El volumen quedó en el máximo.': 'A small TV, switched off. The volume was left at maximum.',

  // --- Guion ---
  '[La puerta se abre. Afuera llueve]': '[The door opens. Outside, it’s raining]',
  // --- El final en la calle (finalCalle.ts) ---
  '[Golpean el vidrio de la puerta. Desde adentro]': '[Someone bangs on the door’s glass. From inside]',
  'golpes en el vidrio de la puerta, desde adentro': 'banging on the door’s glass, from inside',
  '[Algo sube por dentro del edificio, golpeando. Revientan los vidrios]': '[Something climbs up inside the building, pounding. The windows burst]',
  'un vidrio revienta, cada vez más arriba': 'a window bursts, higher each time',
  '[El edificio cruje entero]': '[The whole building groans]',
  'el edificio cruje': 'the building groans',
  '[Su grito, adentro, entre el concreto]': '[Its scream, inside, in the concrete]',

  // --- Tras los créditos (2026-12-11) ---
  'Tres días después': 'Three days later',
  '[Una radio, en otro cuarto. Afuera llueve]': '[A radio, in another room. It’s raining outside]',
  'La radio, la voz del locutor: «…y en Bucaramanga, los rescatistas terminaron de remover los escombros del Edificio Almendros.»':
    'The radio, the announcer’s voice: “…and in Bucaramanga, rescue crews have finished clearing the rubble of the Almendros Building.”',
  'La radio, la voz del locutor: «No encontraron a nadie. Del portero, don Aurelio, todavía no se sabe nada.»':
    'The radio, the announcer’s voice: “They found no one. There is still no word on the doorman, Don Aurelio.”',
  'La radio, la voz del locutor: «La demolición estaba programada para el lunes. Ya no hará falta.»':
    'The radio, the announcer’s voice: “The demolition was scheduled for Monday. It won’t be needed now.”',
  '[La señal se pierde. Silencio]': '[The signal drops. Silence]',
  'La misma voz de la radio, muy despacio: «…¿Sigues ahí?»': 'The same voice from the radio, very slowly: “…Are you still there?”',
  '[Tres golpes. Dentro de tu pared]': '[Three knocks. Inside your wall]',
  'tres golpes, dentro de tu pared': 'three knocks, inside your wall',
  'su grito, dentro del edificio': 'its scream, inside the building',
  '[El edificio se viene abajo]': '[The building comes down]',
  'el edificio se derrumba': 'the building collapses',
  '[El polvo te alcanza. Después, solo la lluvia]': '[The dust reaches you. Then, only the rain]',
  'Entrada del edificio': 'Building entrance',
  'Calle': 'Street',
  'Sal a la calle y aléjate del edificio: hasta el farol de enfrente': 'Go out into the street and get away from the building: as far as the streetlight across the road',
  'El citófono hace sonar un timbre lejos de aquí, y ella va hacia lo que suena. El botón también se oye, bajito, donde estás. Después, la línea queda ocupada un rato.':
    'The intercom rings a bell far from here, and it goes toward whatever makes a sound. The button can be heard too, softly, right where you are. Afterward, the line stays busy for a while.',
  '[El citófono suena solo. La luz del ascensor parpadea]': '[The intercom rings by itself. The elevator light flickers]',
  '[Contestas. Solo estática]': '[You answer. Only static]',
  'Por el citófono, la voz de Hernando: «Don Aurelio. Ábrame, que aquí adentro no se oye nada.»':
    'Over the intercom, Hernando’s voice: “Don Aurelio. Let me in, I can’t hear a thing in here.”',
  'alguien respira en la línea y escucha': 'someone breathes on the line and listens',
  'Te está escuchando por el citófono. No te muevas y aguanta el aire ({aguantar}).': 'It’s listening to you through the intercom. Don’t move and hold your breath ({aguantar}).',
  '[La línea se corta]': '[The line goes dead]',
  '[El citófono se queda mudo. Algo se desprende del muro]': '[The intercom goes silent. Something peels away from the wall]',
  '[El citófono deja de sonar]': '[The intercom stops ringing]',
  'Cada cerradura que suena la llama hacia la puerta. Aléjala antes con el citófono y abre una por vez. Si la oyes venir, apártate de la puerta: la cerradura se suelta.':
    'Every lock that makes a sound calls it to the door. Lure it away with the intercom first and open them one at a time. If you hear it coming, step away from the door: the lock slips back.',

  // --- Documentos ---
  'Libro de minuta de la portería': 'Doorman’s logbook',
  'Leer el libro de minuta': 'Read the logbook',
  '(Un libro de minuta de tapa dura, con el sello del edificio. Turnos, visitas, recibos. La letra es pareja, de alguien que escribió ahí treinta años.)\n\n03:10 — Llamó el 402 por el citófono. Nadie habló. Se oía un niño respirando.\n03:40 — Subí. En el 402 dormían todos. Bajé.\n\n02:14 — Llamó el 302. Ese piso está cerrado desde el primero.':
    '(A hardcover logbook stamped with the building’s seal. Shifts, visitors, deliveries. The handwriting is even, from someone who wrote in it for thirty years.)\n\n03:10 — 402 called on the intercom. Nobody spoke. You could hear a child breathing.\n03:40 — Went up. Everyone in 402 was asleep. Came back down.\n\n02:14 — 302 called. That floor has been closed since the first.',
  '(Al margen, con otra tinta, de cuando todo era normal:) Truco de portero: cuando los muchachos se meten a jugar al vestíbulo, les timbro a los contadores. Van a ver qué suena y me dejan la entrada en paz.\n\nDon Hernando dice que no conteste el citófono de los pisos cerrados. Que son las tuberías.\n\nLas tuberías no dicen mi nombre.\n\n(Las páginas siguientes son solo horas, sin nada al lado: 01:12, 01:40, 02:14, 02:14, 02:14.)':
    '(In the margin, in different ink, from when everything was normal:) Doorman’s trick: when the kids sneak into the lobby to play, I ring the meter room. They go see what’s ringing and leave the entrance alone.\n\nDon Hernando says not to answer the intercom from the closed floors. That it’s the pipes.\n\nThe pipes don’t say my name.\n\n(The following pages are just times, with nothing next to them: 01:12, 01:40, 02:14, 02:14, 02:14.)',
  '(La última anotación. La misma letra, temblando:)\n\nHoy contesté.\nEra la voz de mi señora, que se murió hace seis años. Me dijo que bajara a abrirle.\n\nNo le abrí.\nCerré la puerta con cadena, cerrojo y llave. Que nadie salga y que nadie entre.\nYo me quedo aquí, contestando.':
    '(The last entry. The same handwriting, trembling:)\n\nToday I answered.\nIt was my wife’s voice, and she died six years ago. She told me to come down and let her in.\n\nI didn’t let her in.\nI locked the door with the chain, the bolt and the key. Nobody gets out and nobody gets in.\nI’m staying here, answering.',
  'Nota de don Aurelio': 'Don Aurelio’s note',
  '(Un papel doblado junto a la cama, con la misma letra pareja del libro.)\n\nSi alguien lee esto: las llaves quedaron en la cama, con el cinturón. La de la puerta es la grande.\n\nSi el citófono suena, no conteste. Sabe hablar como mi señora.':
    '(A folded piece of paper by the bed, in the same even handwriting as the logbook.)\n\nIf anyone reads this: the keys are on the bed, with the belt. The one for the door is the big one.\n\nIf the intercom rings, don’t answer. It knows how to talk like my wife.',

  // --- Paradas del ascensor ---
  'El botón del 1 tiene una cerradura. Hace falta una llave de servicio.': 'The 1 button has a lock on it. You need a service key.',
};
