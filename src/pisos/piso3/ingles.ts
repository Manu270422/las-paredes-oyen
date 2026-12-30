// El inglés del Piso 3: la historia de Andrés, el niño del 302. Las hojas del cuaderno son de un niño de primaria:
// frases cortas y simples también en inglés.
// La clave es el texto español EXACTO de este piso. El catálogo de pisos (pisos/catalogo.ts) lo registra en el
// traductor; catalogoIngles.test.ts avisa si falta alguno.

export const INGLES_PISO_3: Readonly<Record<string, string>> = {
  // --- Objetivos ---
  'Averigua por qué cerraron este piso': 'Find out why this floor was closed',
  'Junta las hojas del cuaderno de Andrés, el niño del 302': 'Gather the pages from the notebook of Andrés, the boy from 302',
  'Graba la pared del cuarto de Andrés: la X está en el dormitorio del 302': 'Record the wall in Andrés’s room: the X is in the 302 bedroom',
  'Grabar la pared del cuarto (quédate quieto)': 'Record the bedroom wall (stay still)',
  'La cadena está dada vuelta con candado. Abajo no se ve nada.': 'The chain is wrapped around and padlocked. You can’t see anything below.',

  // --- Guion ---
  'Las hojas son del mismo cuaderno. La última página no la escribió Andrés.': 'The pages are from the same notebook. Andrés didn’t write the last one.',
  'Abajo, detrás de la reja, alguien golpea tres veces. Despacio. Para que sepas que oyó.':
    'Downstairs, behind the gate, someone knocks three times. Slowly. So you know it heard.',
  '[El candado cae. La reja de abajo se abre sola]': '[The padlock drops. The gate below swings open on its own]',
  'tres golpes, despacio, lejos': 'three knocks, slow, far away',
  'algo revienta, lejos, en la escalera': 'something bursts open, far away, in the stairwell',
  'algo espera en el pasillo, hacia la escalera': 'something waits in the hallway, toward the stairwell',
  'Está entre tú y la escalera. Deja la grabadora ({senuelo}) lejos de ella, o ilumínala quieto hasta que se vaya.':
    'It’s between you and the stairwell. Leave the recorder ({senuelo}) far from it, or keep your light on it without moving until it leaves.',

  // --- Lo que se examina ---
  'Mirar el palo de escoba': 'Look at the broomstick',
  'Un palo de escoba marcado con lápiz. Las últimas rayas no tienen número.': 'A broomstick marked in pencil. The last lines have no numbers.',
  'Mirar el carrito': 'Look at the toy car',
  'Un carrito de plástico. Le arrancaron las ruedas para que no hiciera ruido.': 'A plastic toy car. Someone pulled off its wheels so it wouldn’t make noise.',
  'Mirar el dibujo': 'Look at the drawing',
  'Un niño de palitos y, detrás, alguien muy alto sin cara. Abajo dice: «el que mide».': 'A stick-figure boy and, behind him, someone very tall with no face. Underneath it says: “the one who measures.”',

  'Mirar las rayas': 'Look at the lines',
  'Rayas a la altura del colchón, de los pies a la almohada. Las últimas siguen de largo.': 'Lines level with the mattress, from the feet to the pillow. The last ones keep going.',
  'Mirar los juguetes': 'Look at the toys',
  'Al tambor le metieron trapos. Al oso lo abrieron, le sacaron el pito y lo volvieron a coser.': 'They stuffed the drum with rags. They cut the bear open, took out its squeaker and sewed it back up.',
  'Leer la manilla del oso': 'Read the bear’s wristband',
  'Una manilla de hospital: «Clínica S. Gabriel. Andrés, 6 años. 3.er piso». Se la puso al oso.': 'A hospital wristband: “S. Gabriel Clinic. Andrés, age 6. 3rd floor.” He put it on the bear.',

  // --- El edificio recuerda ---
  'Empujar la canica': 'Push the marble',
  'algo pequeño rueda por el piso': 'something small rolls across the floor',
  'algo cae rebotando por dentro del muro': 'something falls, bouncing, down the inside of the wall',
  'Siempre termina contra la misma pared.': 'It always ends up against the same wall.',
  'Me la devolvió.': 'It gave it back.',
  'Darle cuerda a la caja de música': 'Wind up the music box',
  'Detener la caja de música': 'Stop the music box',
  '[Una caja de música. Le falta una nota]': '[A music box. One note is missing]',
  '[La caja de música se detiene sola]': '[The music box stops on its own]',
  'alguien tararea la nota que falta, dentro del muro': 'someone hums the missing note, inside the wall',
  'una caja de música: tres notas, y nada': 'a music box: three notes, then nothing',
  'Esa nota no salió de la caja.': 'That note didn’t come from the box.',
  'Se la sabe.': 'It knows the tune.',
  'Ahora no. Tengo que salir de aquí.': 'Not now. I have to get out of here.',
  // El coro (M27).
  'dos golpes muy abajo, y al rato otro, detrás de la pared': 'two knocks, very low, and after a while another, behind the wall',
  'un golpecito, muy abajo': 'a small knock, very low',
  'Por partes. Así golpeaba Andrés.': 'In parts. That’s how Andrés knocked.',
  'Él sí sabe contar.': 'He can count.',
  'un golpe, dentro del muro': 'a knock, inside the wall',
  'unos golpecitos en la puerta, muy abajo': 'soft knocks on the door, very low',

  // --- Transcripción ---
  '[Reproduces la grabación del cuarto de Andrés]': '[You play back the recording from Andrés’s room]',
  '[Tres golpes, despacio, desde adentro de la pared]': '[Three knocks, slow, from inside the wall]',
  'Una voz de niño, pegada al micrófono: «Hoy mi mamá me midió.»': 'A child’s voice, right up against the microphone: “Today my mom measured me.”',
  'La misma voz, más grave, con el ritmo de tu respiración: «Ya casi estoy completo.»':
    'The same voice, deeper, in the rhythm of your breathing: “I’m almost complete.”',

  // --- Documentos ---
  'Carta de la administración': 'Letter from building management',
  'Edificio Almendros — Administración\n28 de octubre\n\nSeñora Inés Cárdenas\nApartamento 301\n\nRespetada señora Inés:\n\nLe confirmo lo que hablamos en la portería. Los ruidos que usted reporta en las paredes son las tuberías. Ya vino el plomero dos veces.':
    'Almendros Building — Management\nOctober 28\n\nMrs. Inés Cárdenas\nApartment 301\n\nDear Mrs. Inés:\n\nI am writing to confirm what we discussed at the front desk. The noises you report in the walls are the pipes. The plumber has already come twice.',
  'Aun así, por razones de salubridad, el tercer piso queda cerrado a partir del 1 de noviembre. A usted la pasamos al quinto mientras se arregla.\n\nLa familia del 302 sube al 402: ya hablé con el señor.\n\nLe pido el favor de no comentar nada con los demás vecinos. La gente se asusta por nada.\n\n— Hernando, administración':
    'Even so, for health reasons, the third floor will be closed as of November 1. We are moving you to the fifth floor while it is repaired.\n\nThe family in 302 is moving up to 402: I have already spoken with the gentleman.\n\nI kindly ask that you not mention any of this to the other neighbors. People get scared over nothing.\n\n— Hernando, building manager',
  '(Al respaldo, con otra letra, temblorosa:)\n\nNo eran las tuberías.\nNunca fueron las tuberías.':
    '(On the back, in different handwriting, shaky:)\n\nIt wasn’t the pipes.\nIt was never the pipes.',
  'Hoja de cuaderno, junto a la puerta': 'Notebook page, by the door',
  '(Una hoja arrancada de un cuaderno de planas, doblada en cuatro. Letra de niño: grande, torcida, apretada contra el renglón.)\n\nSeñora del 301:\n\nUsted oye cuando mi papá se pone bravo. Yo sé porque después usted sube el televisor.\n\nNo le estoy pidiendo nada.\nSolo que no lo prenda tan duro.\n\nAndrés, del 302':
    '(A page torn from a handwriting practice notebook, folded in four. A child’s handwriting: big, crooked, pressed against the lines.)\n\nLady in 301:\n\nYou hear when my dad gets angry. I know because afterward you turn up the TV.\n\nI’m not asking you for anything.\nJust don’t turn it up so loud.\n\nAndrés, from 302',
  '(Por detrás, con letra de adulto, una respuesta que nadie terminó:)\n\nMijo, yo no me puedo meter en':
    '(On the back, in an adult’s handwriting, a reply nobody finished:)\n\nSweetheart, I can’t get involved in',
  '(Más abajo, la misma letra. La tinta está fresca.)\n\nSí podía.': '(Further down, the same handwriting. The ink is wet.)\n\nI could have.',

  // --- Las cuentas de doña Inés (M26) ---
  'Las cuentas de doña Inés': 'Mrs. Inés’s ledger',
  'Leer el cuaderno de cuentas': 'Read the ledger',
  '(Un cuaderno de contabilidad. En el DEBE y el HABER no hay plata: hay horas. Letra de modista, pequeña y derecha.)\n\nDon Hernando dice que si estoy tan segura, que lo anote.\n\n11:20 — El papá del 302.\n11:35 — El niño.\n11:36 — Prendo el televisor.\n3:00 — Mi reloj da la hora. Algo se arrima por dentro del muro a contar las campanadas. Siempre le sale una de más.':
    '(An accounts ledger. Under DEBIT and CREDIT there is no money: there are hours. A seamstress’s handwriting, small and straight.)\n\nMr. Hernando says if I’m so sure, I should write it down.\n\n11:20 — The father in 302.\n11:35 — The boy.\n11:36 — I turn on the TV.\n3:00 — My clock strikes. Something comes up close inside the wall to count the chimes. It always gets one too many.',
  '19 de mayo.\nHoy no prendí el televisor. Quise oír bien.\n\nEl niño llora y alguien le contesta desde la pared. No es el papá.\nLe contesta con la voz de la mamá.\n\nLa mamá estaba aquí, en mi sala, probándose un vestido.':
    'May 19.\nI didn’t turn on the TV today. I wanted to hear properly.\n\nThe boy cries and someone answers him from the wall. It’s not his father.\nIt answers in his mother’s voice.\n\nHis mother was here, in my living room, trying on a dress.',
  'Revisé las fechas. Hay renglones que no me acuerdo de haber escrito. Es mi letra.\n\nEl plato azul se quebró un jueves. Está anotado desde el lunes.\nLas mangas del niño: la medida de octubre está anotada en agosto.\n\nLa pared no adivina.\nCita.':
    'I went over the dates. There are lines I don’t remember writing. It’s my handwriting.\n\nThe blue plate broke on a Thursday. It’s been written down since Monday.\nThe boy’s sleeves: October’s measurement is written in August.\n\nThe wall doesn’t guess.\nIt makes appointments.',
  '(La última página. La misma letra, pero la tinta está fresca.)\n\nHoy. Uno solo, con linterna.':
    '(The last page. The same handwriting, but the ink is wet.)\n\nToday. Just one, with a flashlight.',
  '— Oye los tres golpes. Se queda quieto.': '— Hears the three knocks. Stands still.',
  '— Lee la carta de don Hernando.': '— Reads Mr. Hernando’s letter.',
  '— Lee la hoja del niño. Ve que no le contesté.': '— Reads the boy’s page. Sees I never answered him.',
  '— Lee el cuaderno del niño.': '— Reads the boy’s notebook.',
  '— Le da cuerda a la cajita. Oye la nota que falta.': '— Winds the music box. Hears the missing note.',
  '— Graba la pared del niño.': '— Records the boy’s wall.',
  '— Lo esperan en el pasillo.': '— Is being waited for in the hallway.',
  '— Lee esto.': '— Reads this.',
  '3:00 — No me esperó. Lo dejo para mañana.': '3:00 — Didn’t wait for me. I’ll leave it for tomorrow.',
  '3:00 — Me metí.': '3:00 — I got involved.',
  '— Prendo el televisor. Duro.': '— I turn on the TV. Loud.',
  '3:00 — Le da cuerda a mi reloj y se queda a oír. Esta vez sí me meto.': '3:00 — Winds my clock and stays to listen. This time I do get involved.',
  'Hoja de cuaderno, en el escritorio': 'Notebook page, on the desk',
  '(Otra hoja del mismo cuaderno de planas. La misma letra de niño, grande y torcida. En la esquina, un pasillo largo dibujado con muchas puertas.)\n\nEl de la pared me mide cuando duermo.\nEmpieza por los pies.\n\nDice que cuando esté completo ya no voy a tener que estar aquí.\n\nYo le dije que sí.':
    '(Another page from the same practice notebook. The same child’s handwriting, big and crooked. In the corner, a long hallway drawn with lots of doors.)\n\nThe one in the wall measures me when I sleep.\nHe starts with my feet.\n\nHe says when he’s complete I won’t have to be here anymore.\n\nI told him yes.',
  '(Engrapado atrás, un papelito con letra de adulto:)\n\nSe le cayó al niño del 302 en el ascensor. No sé a quién devolvérsela.\n\nAl papá no.':
    '(Stapled to the back, a scrap of paper in an adult’s handwriting:)\n\nThe boy from 302 dropped this in the elevator. I don’t know who to give it back to.\n\nNot the father.',
  'Cuaderno de Andrés': 'Andrés’s notebook',
  '(Un cuaderno de planas. Le arrancaron hojas: quedan los bordes. Letra de niño: grande, torcida, apretada contra el renglón.)\n\nMi casa es el 302.\nMi papá trabaja de noche y duerme de día. En el día no se puede hacer ruido.\n\nEn la noche tampoco.':
    '(A handwriting practice notebook. Pages have been torn out: only the edges are left. A child’s handwriting: big, crooked, pressed against the lines.)\n\nMy home is 302.\nMy dad works at night and sleeps in the day. In the day you can’t make noise.\n\nAt night you can’t either.',
  'En la pared de mi cuarto vive uno.\nYo no le tengo miedo. Él no grita.\n\nCuando mi papá se pone bravo, el de la pared se queda quietico, oyendo. Después golpea tres veces, despacio, para que yo sepa que oyó.':
    'Someone lives in the wall of my room.\nI’m not scared of him. He doesn’t yell.\n\nWhen my dad gets angry, the one in the wall stays really still, listening. Then he knocks three times, slowly, so I know he heard.',
  'Le escribí a la señora del 301 y le pasé la hoja por debajo de la puerta. No me contestó.\n\nOtra hoja se me cayó en el ascensor. Ojalá nadie la lea.\n\nYa no hablo en la casa. No hace falta.\nÉl habla por mí. Le sale igualito.':
    'I wrote to the lady in 301 and slid the page under her door. She didn’t answer.\n\nI dropped another page in the elevator. I hope nobody reads it.\n\nI don’t talk at home anymore. I don’t need to.\nHe talks for me. He sounds just like me.',
  '(La última página es una plana: la misma frase una y otra vez, con una letra pareja, muy cuidada. Ningún renglón se sale.)\n\nHOY MI MAMÁ ME MIDIÓ EN LA PARED DEL CUARTO\nHOY MI MAMÁ ME MIDIÓ EN LA PARED DEL CUARTO\nHOY MI MAMÁ ME MIDIÓ EN LA PARED DEL CUARTO\nHOY MI MAMÁ ME MIDIÓ EN LA PARED DEL CUARTO\n\nOTRAUC LED DERAP AL NE ÓIDIM EM ÁMAM IM YOH':
    '(The last page is a handwriting drill: the same sentence over and over, in even, very careful handwriting. Not one line strays.)\n\nTODAY MY MOM MEASURED ME ON MY BEDROOM WALL\nTODAY MY MOM MEASURED ME ON MY BEDROOM WALL\nTODAY MY MOM MEASURED ME ON MY BEDROOM WALL\nTODAY MY MOM MEASURED ME ON MY BEDROOM WALL\n\nLLAW MOORDEB YM NO EM DERUSAEM MOM YM YADOT',
  'Carta a la doctora, sin enviar': 'Unsent letter to the doctor',
  'Doctora Mantilla:\n\nLe escribo porque en la cita no me dejan hablar. Andrés lleva tres semanas sin dormir. Dice que alguien en la pared lo mide.\n\nSu papá dice que son mañas.':
    'Dr. Mantilla:\n\nI’m writing because they don’t let me speak at the appointments. Andrés hasn’t slept in three weeks. He says someone in the wall is measuring him.\n\nHis father says he’s just acting up.',
  'Anoche lo encontré parado contra la pared del cuarto, derechito, como cuando lo mido. Le pregunté qué hacía.\n\nMe contestó desde la cama.\n\nLa cama estaba a cuatro pasos, doctora. Él estaba ahí, contra la pared. Y la voz salió de la cama.':
    'Last night I found him standing against his bedroom wall, very straight, like when I measure him. I asked him what he was doing.\n\nHe answered me from the bed.\n\nThe bed was four steps away, doctor. He was right there, against the wall. And the voice came from the bed.',
  'Nos vamos a vivir al cuarto piso. Su papá dice que allá se le quitan las mañas.\n\nYo no sé a quién más decirle.\n\n— Luz Dary, mamá de Andrés\n\n(Dentro de un sobre sin estampilla. Nunca se envió.)':
    'We’re moving to the fourth floor. His father says he’ll get over it up there.\n\nI don’t know who else to tell.\n\n— Luz Dary, Andrés’s mother\n\n(Inside an envelope with no stamp. It was never sent.)',

  // --- La hora que falta (M26) ---
  'Darle cuerda al reloj': 'Wind the clock',
  'Una voz de mujer, detrás del reloj: «Mijo... Ya me metí.»': 'A woman’s voice, behind the clock: “Sweetheart... I’m in it now.”',
  '[El reloj vuelve a andar]': '[The clock starts ticking again]',
  'el reloj de la sala da las tres': 'the living room clock strikes three',
  'un golpe más, dentro del muro': 'one more knock, inside the wall',
  'el televisor se prende solo, un momento': 'the TV turns itself on for a moment',
  'el televisor del 301 se prende solo, a todo volumen': 'the TV in 301 turns itself on, full volume',
  'Falta poco para las tres.': 'It’s almost three.',
  'Se paró en las tres en punto.': 'It stopped at three o’clock sharp.',
  'Esta vez lo subió por mí.': 'This time she turned it up for me.',
  'Mirar la camisa': 'Look at the shirt',
  'Una camisa de colegio, talla ocho. Las mangas llegan al piso, y les dejó tela para alargarlas más.':
    'A school shirt, size eight. The sleeves reach the floor, and she left extra cloth to let them out further.',
  'Mirar la máquina de coser': 'Look at the sewing machine',
  'Otra manga, a medio coser. Al lado, las medidas del niño: 41, 44, 52, 71, 103.': 'Another sleeve, half sewn. Next to it, the boy’s measurements: 41, 44, 52, 71, 103.',
  'Mirar la mesa servida': 'Look at the set table',
  'Dos puestos. El pequeño está servido y nadie lo tocó.': 'Two places. The small one is served, and nobody touched it.',
  'Mirar la foto': 'Look at the photo',
  'Diciembre, en el pasillo. La mano en el hombro del niño no es de nadie de la foto.': 'December, in the hallway. The hand on the boy’s shoulder doesn’t belong to anyone in the photo.',
  'Mirar el vestido': 'Look at the dress',
  'Un vestido con el ruedo a medio coger. En el papelito: «Luz Dary, 302. Para el sábado».': 'A dress with its hem half pinned. The slip of paper says: “Luz Dary, 302. For Saturday.”',
  'Mirar la maleta': 'Look at the suitcase',
  'Una maleta hecha, para el quinto piso. Nunca la subió.': 'A suitcase, packed for the fifth floor. She never took it up.',
  'Mirar los platos': 'Look at the plates',
  'Falta un plato azul. Guardó los pedazos.': 'A blue plate is missing. She kept the pieces.',

  // --- Ecos ---
  'Una voz de niño, lejos, dentro del muro: «Uno. Dos. Tres. ...Tú golpeas ahora.»': 'A child’s voice, far off, inside the wall: “One. Two. Three. ...Your turn to knock.”',
  'Una voz de mujer, pegada a la pared: «Párese derechito, que lo voy a medir.»': 'A woman’s voice, right against the wall: “Stand up straight, I’m going to measure you.”',
};
