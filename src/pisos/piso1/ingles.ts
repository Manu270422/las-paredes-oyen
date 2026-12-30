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
  '[Algo sube por dentro del edificio, golpeando. Revientan los vidrios]': '[Something climbs up inside the building, pounding. The windows burst]',
  'un vidrio revienta, cada vez más arriba': 'a window bursts, higher each time',
  '[El edificio cruje entero]': '[The whole building groans]',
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
  '[El edificio se viene abajo]': '[The building comes down]',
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

  // --- El coro (M27) ---
  'una llave golpea el tubo: dos, y dos': 'a key taps the pipe: two, and two',
  'un toque de llave en el tubo': 'one tap of a key on the pipe',
  'De a dos, con la llave. Don Aurelio.': 'Two at a time, with the key. Don Aurelio.',
  'Todavía contesta.': 'He still answers.',
  'por el tubo, desde el cuarto piso: tres golpes, pasito': 'through the pipe, from the fourth floor: three soft knocks',
  'por el tubo, desde el tercero: dos golpes, y otro': 'through the pipe, from the third: two knocks, and another',
  'por el tubo, desde el segundo: un puño, sin parar': 'through the pipe, from the second: a fist, nonstop',
  'el tubo, aquí mismo: dos, y dos': 'the pipe, right here: two, and two',
  'Sí eran las tuberías. Y están esperando.': 'It was the pipes after all. And they’re waiting.',
  'golpean todos a la vez, en todos los pisos': 'they all knock at once, on every floor',
  'la llave golpea, y se oye en todo el edificio': 'the key taps, and the whole building carries it',
  'Nunca les había contestado nadie.': 'No one had ever answered them.',
  'en la escalera, muy arriba: tres golpes, pasito': 'in the stairwell, far above: three soft knocks',
  'en la escalera, en el tercero: dos golpes, y otro': 'in the stairwell, on the third floor: two knocks, and another',
  'en la escalera, un piso arriba: un puño contra el muro': 'in the stairwell, one floor up: a fist against the wall',
  'en la portería: la llave contra el tubo': 'in the doorman’s booth: the key against the pipe',
  'Ya pueden salir.': 'You can leave now.',
  'un golpe, dentro del muro': 'a knock, inside the wall',

  // --- La planta baja (M28) ---
  'Mirar el directorio': 'Look at the directory',
  'Al 302 se le cayeron las letras. Nadie las volvió a poner.': 'The letters for 302 fell off. No one put them back.',
  'Mirar el almanaque': 'Look at the calendar',
  'Tachó marzo completo. Después siguió contando en la pared.': 'He crossed out all of March. Then he kept counting on the wall.',
  'Mirar los contadores': 'Look at the meters',
  'Nueve contadores quietos. El del 402 llegó hasta donde dan los números.': 'Nine meters, all still. The one for 402 went as high as the numbers go.',
  'Mirar el retrato': 'Look at the portrait',
  'Su señora. La cinta negra tiene seis años de polvo; las flores, no.': 'His wife. The black ribbon has six years of dust on it; the flowers don’t.',
  'Un periódico enrollado. Es de marzo.': 'A rolled-up newspaper. It’s from March.',
  'Un paquete para el 302. Nadie lo reclamó.': 'A package for 302. No one ever claimed it.',
  'Pastillas para dormir. Las cajas están sin abrir.': 'Sleeping pills. The boxes haven’t been opened.',
  'La camisa del uniforme, doblada. Y una foto de los dos.': 'His uniform shirt, folded. And a photo of the two of them.',
  'El uniforme de gala. Los zapatos están embolados.': 'The dress uniform. The shoes are polished.',
  'Con esa llave de tubo contestaba.': 'That’s the pipe wrench he used to answer with.',
  'Casi todos los ganchos están vacíos. Por dentro anotó a quién no contestarle.': 'Almost every hook is empty. On the inside he wrote down who not to answer.',
  'Un solo abrigo. La otra mitad la dejó libre.': 'A single coat. He left the other half empty.',
  'Aire. Hace meses que por aquí no sube agua.': 'Air. No water has come up through here in months.',
  'Nada. El vestíbulo sigue a oscuras.': 'Nothing. The lobby stays dark.',

  // --- El último turno (M28) ---
  'Registro de visitas': 'Visitors’ register',
  'Leer el registro de visitas': 'Read the visitors’ register',
  '(Un libro grande, con columnas: quién viene, a dónde, a qué horas entra y a qué horas sale. En la primera hoja, con letra de portero: «El que entra deja el documento. Cuando firma la salida, se lo lleva.»)\n\n21 de octubre — El plomero, al 302.\nEntró 9:00. Salió 9:40.\n\n22 de octubre — Una clienta de la señora Inés, al 301.\nEntró 3:00. Salió 4:10.':
    '(A big book, ruled in columns: who’s visiting, where, what time they come in and what time they leave. On the first page, in a doorman’s handwriting: “Whoever comes in leaves their ID. When they sign out, they get it back.”)\n\nOctober 21 — The plumber, to 302.\nIn 9:00. Out 9:40.\n\nOctober 22 — A client of Miss Inés, to 301.\nIn 3:00. Out 4:10.',
  '(Más adelante hay tres renglones sin terminar. Junto al libro siguen los tres documentos.)': '(Further on, three lines were never finished. The three IDs are still next to the book.)',
  '(La última hoja. La misma letra pareja. La tinta está fresca.)\n\nHoy — Técnico de la constructora, con orden. A todos los pisos.\nNo dejó documento.':
    '(The last page. The same even handwriting. The ink is fresh.)\n\nToday — Technician from the construction company, with a work order. To every floor.\nLeft no ID.',
  '26 de octubre — El plomero, otra vez, al 302. Dice que lo llamó don Hernando.\nEntró 3:10. Salió ________': 'October 26 — The plumber, again, to 302. Says don Hernando called him.\nIn 3:10. Out ________',
  '26 de octubre — El plomero, otra vez, al 302. Dice que lo llamó don Hernando.\nEntró 3:10. Salió hoy. (Es mi letra.)': 'October 26 — The plumber, again, to 302. Says don Hernando called him.\nIn 3:10. Out today. (It’s my handwriting.)',
  '12 de noviembre — La doctora Mantilla, al 402. Dice que la llamó la mamá del niño.\nEntró 5:30. Salió ________': 'November 12 — Doctor Mantilla, to 402. Says the boy’s mother called her.\nIn 5:30. Out ________',
  '12 de noviembre — La doctora Mantilla, al 402. Dice que la llamó la mamá del niño.\nEntró 5:30. Salió hoy. (Es mi letra.)': 'November 12 — Doctor Mantilla, to 402. Says the boy’s mother called her.\nIn 5:30. Out today. (It’s my handwriting.)',
  '20 de noviembre — La hija de don Gustavo, al 403. Dice que la llamó el papá.\nEntró 7:05. Salió ________': 'November 20 — Don Gustavo’s daughter, to 403. Says her father called her.\nIn 7:05. Out ________',
  '20 de noviembre — La hija de don Gustavo, al 403. Dice que la llamó el papá.\nEntró 7:05. Salió hoy. (Es mi letra.)': 'November 20 — Don Gustavo’s daughter, to 403. Says her father called her.\nIn 7:05. Out today. (It’s my handwriting.)',
  '(Al margen, a lápiz:) Les pregunté a los tres que los llamaron. Ninguno llamó a nadie.': '(In the margin, in pencil:) I asked the three who supposedly called them. None of them called anyone.',
  '— Me lee la minuta.': '— Reads my logbook.',
  '— Coge mis llaves de la cama.': '— Takes my keys off the bed.',
  '— Le timbran del ascensor. Yo no fui.': '— Gets a ring from the elevator. It wasn’t me.',
  '— Contesta por el tubo.': '— Answers through the pipe.',
  '— Le quita la cadena a la puerta.': '— Takes the chain off the door.',
  '— Le corre el cerrojo.': '— Slides the bolt.',
  '— Lee esto.': '— Reads this.',
  '— Despacha al plomero.': '— Signs out the plumber.',
  '— Despacha a la doctora.': '— Signs out the doctor.',
  '— Despacha a la hija de don Gustavo.': '— Signs out don Gustavo’s daughter.',
  'Entrega el turno: ________\nRecibe: ________': 'Shift handed over by: ________\nTaken over by: ________',
  'Entrega el turno: Aurelio. (Es mi letra.)\nRecibe: ________': 'Shift handed over by: Aurelio. (It’s my handwriting.)\nTaken over by: ________',
  'Firmar la salida del plomero': 'Sign out the plumber',
  'Firmar la salida de la doctora': 'Sign out the doctor',
  'Firmar la salida de la hija de don Gustavo': 'Sign out don Gustavo’s daughter',
  'Firmar la salida de don Aurelio': 'Sign out don Aurelio',
  'pasos de botas y una caja de herramientas, hacia la puerta': 'boots and a rattling toolbox, heading for the door',
  'pasos de tacón, sin afán, hacia la puerta': 'heels, unhurried, heading for the door',
  'pasos de tenis, casi corriendo, hacia la puerta': 'sneakers, almost running, heading for the door',
  'los pasos siguen del otro lado de la puerta, y se pierden': 'the footsteps go on past the door, and fade away',
  '[Firmas en el renglón vacío]': '[You sign on the empty line]',
  'Dejaste la firma a medias.': 'You left the signature unfinished.',
  'la silla del portero se corre': 'the doorman’s chair slides back',
  'un llavero, junto a la puerta principal': 'a key ring, by the front door',
  'El bombillo ya no titila. Entregó el turno.': 'The bulb has stopped flickering. His shift is over.',
  'Donde dice «Recibe» no voy a firmar.': 'Where it says “Taken over by,” I’m not signing.',
  'Tres entraron y nunca firmaron la salida. El lapicero está ahí.': 'Three people came in and never signed out. The pen is right there.',
  'Su documento ya no está. Y la puerta no se abrió.': 'The ID is gone. And the door never opened.',
  'Ahora no. Algo se mueve en el edificio.': 'Not now. Something is moving in the building.',

  // --- Paradas del ascensor ---
  'El botón del 1 tiene una cerradura. Hace falta una llave de servicio.': 'The 1 button has a lock on it. You need a service key.',
};
