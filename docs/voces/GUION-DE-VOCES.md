# Guion de voces

Qué grabar o generar, con qué voz, en qué formato y dónde guardarlo. El juego ya sabe usar cada archivo: apenas está en
su carpeta, reemplaza a la voz del dispositivo. Lo que falte se sigue oyendo como hoy.

## Paso a paso

1. Genera o graba **una línea por archivo**, con el texto exacto de las tablas (cambiar una palabra desincroniza el
   subtítulo).
2. Entrégala **limpia**: sin eco, música, teléfono ni efectos de terror. El citófono, la cinta, la pared y las
   distorsiones de Ella los pone el juego.
3. Guárdala en `public/voces/es/` con el nombre de la tabla. Ejemplo: `public/voces/es/p1-citofono.mp3`. El inglés va en
   `public/voces/en/` con el mismo nombre y es opcional.
4. Ejecuta `node herramientas/voces.mjs`. Arma el manifiesto, dice qué falta y avisa si un archivo tiene problemas.
5. Escúchalas en el juego: `npm run dev`, F8, «Voces y efectos (A/B)».

**Las 46 ya tienen una voz en español** (sintética, [procedencia](PROCEDENCIA.md)). Una grabación con actores las reemplaza
solo con guardar el archivo con el mismo nombre.

## Formato

| | Para el juego | Original (guárdalo fuera del repositorio) |
|---|---|---|
| Archivo | MP3, 128 kbps constantes | WAV de 24 bits |
| Canales y frecuencia | Mono, 48 000 Hz (44 100 también sirve) | Mono, 48 000 Hz |
| Volumen | Unos −18 LUFS, con picos por debajo de −3 dB | Sin normalizar |
| Bordes | 0,1 s de silencio al principio y 0,2 s al final | Igual |
| Peso | Menos de 200 KB por línea | Sin límite |

Si grabas tú: cuarto con ropa o cobijas, micrófono a un palmo y de lado a la boca, tres tomas por línea. Los susurros
se graban más cerca, no más duro.

## Permisos

- El juego está publicado, así que la herramienta debe permitir **uso comercial** de lo que genera. Compruébalo en los
  términos de tu plan antes de generar: muchos planes gratuitos no lo permiten o exigen dar crédito.
- No imites la voz de una persona real sin su permiso por escrito. Para Andrés, usa una voz sintética infantil o una
  persona adulta que haga la voz.
- Anota de dónde salió cada una (herramienta, voz, plan y fecha) en `docs/voces/PROCEDENCIA.md`.

## Las nueve voces

El Inquilino no tiene voz propia: **siempre habla con la de otro**. Por eso sus frases se generan con la voz del
personaje que imita, y el juego le añade una segunda voz casi igual, un instante después.

<!-- perfiles -->

| Voz | Tipo y edad | Acento | Carácter | Ritmo |
|---|---|---|---|---|
| **Narrador** | masculina, 50 a 60 años | Colombiano neutro, bogotano o santandereano suave | Grave, seca, cansada. Cuenta algo que presenció y calló. Nada de voz de tráiler. | Pausado: unas 120 palabras por minuto |
| **Señora Rosalba (401)** | femenina, 60 a 70 años | Santandereano, trato de usted | Baja, prudente, con aire en la voz. Vive hablando pasito. | Lento |
| **Don Gustavo (403)** | masculina, 60 a 65 años | Colombiano, trato de usted | Profesor jubilado: ordenado, algo ronco. | Medio |
| **Andrés (302 y 402)** | infantil, 7 a 9 años | Colombiano | Bajita, clara, educada. Sin llanto ni voz de película de terror: la calma es lo que inquieta. | Medio |
| **Hernando, administrador** | masculina, 50 a 55 años | Santandereano, formal | Amable de oficina, redonda, con autoridad pequeña. | Medio, con pausas de cortesía |
| **Don Aurelio, portero** | masculina, 65 a 75 años | Santandereano popular, trato de usted | Áspera y cálida, de turno de noche y tinto recalentado. | Lento |
| **Señora Inés (301)** | femenina, 65 a 75 años | Colombiano | Frágil, culpable. Se le quiebra al final de las frases. | Lento |
| **Luz Dary, mamá de Andrés** | femenina, 30 a 38 años | Colombiano popular | Cansada y dulce. Habla como si alguien durmiera al lado. | Medio |
| **Locutor de radio** | masculina, 35 a 45 años | Colombiano neutro de noticiero | Firme, limpia, sin emoción. | Ágil: unas 155 palabras por minuto |
| **El que llama** | masculina, 45 a 60 años | Colombiano neutro | Alguien que sabe demasiado y tiene poco tiempo. Contenido, nunca amenazante. | Medio, con pausas |
| **Mujer de la cinta (Clínica San Gabriel)** | femenina, 40 a 50 años | Colombiano neutro | Precisa, de turno de noche. Deja constancia de algo que nadie le va a creer. | Medio |

<!-- /perfiles -->

## Lo que ya suena en el juego

<!-- juego -->

### Narrador

| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |
|---|---|---|---|---|
| `intro-01.mp3` | En el Edificio Almendros todo se oía. Los platos del 301. El televisor del 401. Los gritos del 402. | Contando algo que da vergüenza. Pausa clara antes de «Los gritos del 402», y esa parte más baja. | Introducción, antes del menú | ninguno |
| `intro-02.mp3` | Durante años, todos oyeron. Y todos subieron el volumen del televisor. | Sin reproche, que es peor. Media pausa entre las dos frases. | Introducción, antes del menú | ninguno |
| `intro-03.mp3` | Lo que nadie dijo no se fue a ningún lado. Se quedó en las paredes. | Más despacio. Baja al final. | Introducción, antes del menú | ninguno |
| `intro-04.mp3` | Escuchando. Aprendiendo. | Casi un susurro. Un segundo entero entre las dos palabras. | Introducción, antes del menú | ninguno |
| `intro-05.mp3` | Hoy el edificio está vacío. Te contrataron para medir su silencio antes de la demolición. | Vuelve a un tono de oficio, como leyendo una orden de trabajo. | Introducción, antes del menú | ninguno |
| `intro-06.mp3` | Pero algo vive dentro de los muros. No ve. Solo oye. Y aprende de todo lo que escucha. | Frases cortas y secas, con aire entre una y otra. | Introducción, antes del menú | ninguno |

### Señora Rosalba (401)

| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |
|---|---|---|---|---|
| `intro-07.mp3` | No le contestes. | Susurro muy cerca del micrófono, sin emoción. No es una advertencia: es una repetición. | Introducción, antes del menú (Ella, al oído) | Ella imitando |
| `p4-cinta-401.mp3` | ...no le contestes... | Muy despacio, como dormida. Las palabras se arrastran. | Piso 4, la cinta del 401 | cinta de la grabadora |
| `rosalba-centro.mp3` | Aprendí a caminar por el centro de la casa. Por el centro no me oye. Pegada a las paredes, sí. Las paredes le llevan todo. | En voz baja, como quien da una receta. | Al leer su diario (botón Escuchar) | ninguno |
| `rosalba-repite.mp3` | Si hablo, al rato lo repite. Con mi voz. Y lo repite mejor que yo. | Agotada. La última frase, casi con envidia. | Al leer su diario (botón Escuchar) | ninguno |
| `rosalba-imitada.mp3` | Mijo, venga. Aquí no se oye nada. | Cariñosa, con las pausas en los lugares equivocados. | Piso 2, eco en el pasillo, antes de entrar al 202 | dentro de la pared |
| `llamada-senora.mp3` | ¿Aló? ...¿Ya se fue? ...No hable, que lo oye. | Escondida. Mucho aire y pocas palabras. | Piso 4, el teléfono del 401 | teléfono |
| `rosalba-mirilla.mp3` | No mire por la mirilla. Por favor, no mire. | Pegada a la puerta, bajito, para que no la oiga nadie más. La segunda frase ya no es un consejo: es un ruego. | Piso 4, detrás de una puerta cerrada, después de tres golpes | ninguno |
| `rosalba-no-mirara.mp3` | Le dije que no mirara. | Sin rabia. Como quien constata algo que ya no tiene arreglo. | Piso 4, desde el muro, si el jugador miró | dentro de la pared |

### Don Gustavo (403)

| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |
|---|---|---|---|---|
| `p4-cinta-403.mp3` | ¿Quién es? | Plano, idéntico cada vez. Alguien que repite el sonido sin saber que es una pregunta. | Piso 4, la cinta del 403 | cinta de la grabadora |
| `gustavo-prueba.mp3` | Prueba. Catorce de noviembre, once y veinte de la noche. Voy a golpear tres veces. | Metódico, algo nervioso. | El casete del 403 (botón Escuchar) | cinta de la grabadora |
| `gustavo-nudillos.mp3` | No es Rosalba. Ella golpea con los nudillos. Esto no tiene nudillos. | Va entendiendo mientras habla. | El casete del 403 (botón Escuchar) | cinta de la grabadora |
| `gustavo-mi-voz.mp3` | Esa fue mi voz. Pero yo no lo dije. Yo no lo dije. | Susurrando, casi mordiendo el micrófono. | El casete del 403 (botón Escuchar) | cinta de la grabadora |
| `inquilino-respira.mp3` | Respire. | Una sola palabra, dicha como una orden médica. | Piso 4, después de contener el aire con ella cerca | dentro de la pared |

### Andrés (302 y 402)

| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |
|---|---|---|---|---|
| `p3-cinta-nino.mp3` | Hoy mi mamá me midió. | Pegado al micrófono, contento, como contando un secreto bueno. | Piso 3, la cinta del cuarto de Andrés | cinta de la grabadora |
| `p3-cinta-crecido.mp3` | Ya casi estoy completo. | La misma voz del niño, más lenta y sin nada de alegría. No la agraves tú: de eso se encarga el juego. | Piso 3, la misma cinta, después | más grave, Ella imitando |
| `andres-hoja-301.mp3` | No le estoy pidiendo nada. Solo que no lo prenda tan duro. | Educado, ensayado. Un niño que aprendió a no molestar. | Al leer su hoja en el 301 (botón Escuchar) | ninguno |
| `andres-pared.mp3` | En la pared de mi cuarto vive uno. Yo no le tengo miedo. Él no grita. | Tranquilo, con toda naturalidad. | Al leer su cuaderno (botón Escuchar) | ninguno |
| `andres-habla-por-mi.mp3` | Ya no hablo en la casa. No hace falta. Él habla por mí. | Bajito y sereno. | Al leer su cuaderno (botón Escuchar) | ninguno |
| `andres-cuenta.mp3` | Uno. Dos. Tres. ...Tú golpeas ahora. | Jugando. Cuatro segundos de silencio antes de «Tú golpeas ahora». | Piso 3, eco en el pasillo tras los tres golpes | dentro de la pared |
| `llamada-tu.mp3` | Tú caminas pegado a la pared cuando tienes miedo. | Amable. Un dato, no una amenaza. | Piso 4, el teléfono del 401 | teléfono |
| `tel-respirar.mp3` | ¿Por qué dejaste de respirar? | Curiosidad de niño. Nada más. | Piso 4, el teléfono del 401 | teléfono |

### Hernando, administrador

| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |
|---|---|---|---|---|
| `p2-colchones.mp3` | Son las tuberías. | Muy cerca, amable, con paciencia de administrador. Como quien ya lo dijo mil veces. | Piso 2, la cinta del cuarto forrado | dentro de la pared |
| `p1-citofono.mp3` | Don Aurelio. Ábrame, que aquí adentro no se oye nada. | Educado y con prisa contenida. Que suene razonable: el miedo es que dan ganas de abrirle. | Piso 1, al contestar el citófono | citófono |
| `hernando-cobro.mp3` | Doña Rosalba. Es por lo de este mes. | Cobrador amable, a las tres de la mañana. | Piso 2, eco en el pasillo, después de la cinta del 202 | dentro de la pared |
| `hernando-colchones.mp3` | Aquí adentro no se oye nada. Ni mi respiración. Lo malo es que yo tampoco lo oigo a él. | Orgulloso al principio. Se le acaba el orgullo en la última frase. | Al leer su cuaderno (botón Escuchar) | ninguno |
| `llamada-obra.mp3` | Ingeniero, ¿ya midió el 402? ...No, no, yo no lo he llamado. ¿Quién lo llamó? | Normal hasta la pausa. Después, miedo de verdad. | Piso 4, el teléfono del 401 | teléfono |

### Don Aurelio, portero

| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |
|---|---|---|---|---|
| `aurelio-conteste.mp3` | Hoy contesté. Era la voz de mi señora, que se murió hace seis años. Me dijo que bajara a abrirle. | Cansado. No llora: lo está anotando. | Al leer la última página de la minuta (botón Escuchar) | ninguno |
| `aurelio-no-le-abri.mp3` | No le abrí. Cerré la puerta con cadena, cerrojo y llave. Que nadie salga y que nadie entre. Yo me quedo aquí, contestando. | Decisión tomada hace rato. | Al leer la última página de la minuta (botón Escuchar) | ninguno |
| `aurelio-tuberias.mp3` | Las tuberías no dicen mi nombre. | Seco, para sí mismo. | Al leer la minuta (botón Escuchar) | ninguno |
| `aurelio-citofono.mp3` | Portería, a la orden. ...¿Aló? ...Lo oigo respirar, joven. | Voz de turno de noche. Baja en «Lo oigo respirar». | Piso 4, el teléfono del 401 | teléfono |
| `aurelio-senuelo.mp3` | Truco de portero: cuando los muchachos se meten a jugar al vestíbulo, les timbro a los contadores. Van a ver qué suena y me dejan la entrada en paz. | Divertido, de otra época. Se le oye la sonrisa. | Al leer la minuta (botón Escuchar) | ninguno |

### Señora Inés (301)

| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |
|---|---|---|---|---|
| `ines-tuberias.mp3` | No eran las tuberías. Nunca fueron las tuberías. | Temblorosa. La segunda frase, más firme. | Al leer la carta de la administración (botón Escuchar) | ninguno |
| `ines-mijo.mp3` | Mijo, yo no me puedo meter en | Se corta sola, a mitad de la palabra siguiente. No la termines. | Al leer la respuesta sin terminar (botón Escuchar) | ninguno |
| `ines-si-podia.mp3` | Sí podía. | Muy bajito. Se lo dice a ella misma. | Al leer la respuesta, cuando ya la terminó (botón Escuchar) | ninguno |
| `ines-cita.mp3` | La pared no adivina. Cita. | Haciendo cuentas. La última palabra, sola. | Al leer su cuaderno de cuentas (botón Escuchar) | ninguno |
| `ines-ya-me-meti.mp3` | Mijo... Ya me metí. | Desde adentro del muro. Tranquila, por fin. | Piso 3, 301: a las tres, detrás del reloj | dentro de la pared |

### Luz Dary, mamá de Andrés

| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |
|---|---|---|---|---|
| `luzdary-cama.mp3` | Él estaba ahí, contra la pared. Y la voz salió de la cama. | Contándoselo a alguien que no le va a creer. | Al leer la carta a la doctora (botón Escuchar) | ninguno |
| `luzdary-imitada.mp3` | Párese derechito, que lo voy a medir. | Dulce. Una frase normal, dicha a la nada. | Piso 3, eco en el cuarto de Andrés | Ella imitando |

### Locutor de radio

| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |
|---|---|---|---|---|
| `radio-01.mp3` | …y en Bucaramanga, los rescatistas terminaron de remover los escombros del Edificio Almendros. | Noticiero de radio de verdad, parejo y ágil. Empieza a mitad de frase. | Tras los créditos, la radio | radio |
| `radio-02.mp3` | No encontraron a nadie. Del portero, don Aurelio, todavía no se sabe nada. | Igual de parejo. No subrayes nada. | Tras los créditos, la radio | radio |
| `radio-03.mp3` | La demolición estaba programada para el lunes. Ya no hará falta. | Cierre de nota, con un respiro antes de «Ya no hará falta». | Tras los créditos, la radio | radio |
| `radio-04.mp3` | …¿Sigues ahí? | La misma voz del noticiero, despacio y bajito, sin tono de locutor. Le habla a una sola persona. | Tras los créditos, con la radio ya apagada | Ella imitando |

### El que llama

| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |
|---|---|---|---|---|
| `tel-no-cuelgue.mp3` | No cuelgue. Si deja de escucharme, va a empezar a escucharla a ella. | Rápido y bajo. La segunda frase es una regla, no una amenaza. | Piso 4, el teléfono del 401 | teléfono |
| `tel-alrededor.mp3` | Escúcheme bien. Eso no vive dentro del edificio. El edificio vive alrededor de eso. | Despacio. Que se entienda cada palabra. | Piso 4, el teléfono del 401 | teléfono |
| `tel-mismas.mp3` | El Almendros no fue el primer edificio. Encontramos otro. Tiene exactamente las mismas grabaciones. | Un informe, no una revelación. | Piso 4, el teléfono del 401 | teléfono |

### Mujer de la cinta (Clínica San Gabriel)

| Archivo | Texto exacto | Cómo decirlo | Dónde suena | Efecto que pone el juego |
|---|---|---|---|---|
| `sg-prueba.mp3` | Prueba. Catorce de noviembre, once y veinte de la noche. Voy a golpear tres veces. | Palabra por palabra lo de don Gustavo, sin saberlo. Metódica. | Piso 4, la cinta que se pone en la grabadora del 401 | cinta de la grabadora |
| `sg-otro-lado.mp3` | Del otro lado ya no hay clínica. Hay una sala. Se oye un televisor... y alguien está oyendo esta cinta. | Describe lo que oye contra el muro. Al final baja la voz: se da cuenta mientras lo dice. | Piso 4, la cinta que se pone en la grabadora del 401 | cinta de la grabadora |
| `sg-muro.mp3` | Alguien está oyendo esta cinta. | La misma frase, repetida desde adentro del muro. Sin emoción: así la aprendió. | Piso 4, la cinta que se pone en la grabadora del 401 | dentro de la pared |

<!-- /juego -->

## Propuestas

Escritas para el catálogo, **todavía no suenan en ninguna escena**. No hace falta grabarlas hasta que elijamos cuáles
entran. Las de «al leer» acompañarían un papel que ya existe; las llamadas necesitan un teléfono que timbre, que es
parte de la expansión por decidir.

<!-- propuestas -->


<!-- /propuestas -->
