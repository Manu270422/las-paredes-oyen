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
};
