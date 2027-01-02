# Probar lo nuevo: manos, escondites y objetos que se lanzan

> Para el creador. Puesta al día el 2027-01-01 con las mejoras de M40. **Nada de esto está en la web ni en el paquete de Google Play:** solo existe en tu computador. Probarlo no cambia el juego publicado.

## Lo nuevo de M40, en diez minutos

Abre el juego como dice la sección 1 y haz estas siete cosas. Con eso sientes todo lo que cambió.

1. **Lanza cerca y lanza lejos.** Coge la botella del pasillo del Piso 4, junto a la bolsa. Un **toque de G** la manda a unos pasos; **mantén G** y suelta: llega bastante más lejos. Con el brazo atrás puedes arrepentirte: agáchate (C).
2. **Tírala contra la puerta del 402,** que empieza con llave, pegado a ella. Antes caía del otro lado; ahora choca y se rompe de este.
3. **Tírala a la bolsa de basura.** No se rompe y casi no suena. En el piso sí. Lo blando se traga el golpe.
4. **Patea una lata** contra una pared o una puerta: se devuelve, no se pierde. Para tener una a mano: F8 → «Poner una lata delante de mí». **Mira al piso** para recogerla.
5. **Métete bajo la cama del 203** (cómo llegar rápido: sección 4) y pulsa F8 → «Ella viene a escuchar en 5 s». Mírale las piernas: rodea la cama en vez de atravesarla, se agacha solo si le cabe el cuerpo, y el ruido sale de donde pone la mano.
6. **Lo mismo en el ropero:** E lo abre y E otra vez te mete. Los dedos entran por la rendija. Contén el aire (Q) **cuando la tengas encima, no antes:** dura unos 8 segundos y, si se acaba, el jadeo te delata. Después haz ruido: cuando salga «[Sabe que estás aquí. Sal]», pulsa E y **corre hacia el lado que te queda libre**. Antes podías morir sin poder salir. Si te quedas quieto, sigues muriendo.
7. **Haz trampa con la lata:** con él escuchando a tu lado, lánzala a tus pies, recógela y repite. A la segunda sabe que estás ahí.

**La pregunta que importa:** cuando te atrapó, ¿sentiste que fue culpa tuya o del juego?

## 1. Abrir el juego

En PowerShell:

```powershell
cd C:\ElMundoDeManu_GameStudio\Proyectos\LasParedesOyen
npm run dev
```

Deja esa ventana abierta y entra en Chrome a **http://127.0.0.1:5173/?novedades=1**. Con eso queda todo prendido y se recuerda. Para terminar, **Ctrl + C**.

- **Volver al juego publicado:** entra a `http://127.0.0.1:5173/?novedades=0`, o desmarca «Jugar con lo nuevo de la 1.2.0» en F8.
- Tu partida de la web **no aparece aquí**: son partidas separadas.
- Si dice que el puerto 5173 está ocupado, ya hay otra copia abierta: usa esa o ciérrala.

**Lo mejor es jugar una partida normal desde el Piso 4,** sin F8, y ver si lo nuevo aparece solo cuando hace falta. Las secciones que siguen sirven para mirar cada cosa por separado.

## 2. Controles

Solo cambia la **G**: con algo en la mano, lo lanza. Abajo de la pantalla sale un momento qué va a hacer.

| Acción | Teclado y ratón | Mando | Pantalla táctil |
|---|---|---|---|
| Usar, abrir, recoger, esconderse, salir | E o clic izquierdo | A | Botón de interactuar |
| **Lanzar lo que llevo** | G; mantenla para llegar más lejos | X; igual | El botón de la grabadora; igual |
| **Arrepentirme** con el brazo atrás | C, sin soltar G | B | Agacharse |
| **Dejarlo en el piso sin ruido** | Agachado (C) y G | B y X | Agachado, el mismo botón |
| Poner la grabadora de señuelo | G, con las manos vacías | X | El botón de la grabadora |
| Contener el aire | Q | RB | Botón de aire |
| Escuchar | Clic derecho | LB | Botón de escuchar |

## 3. Las manos

Vienen prendidas. **Se quitan y se ponen en Ajustes → Video → «Manos en primera persona»,** y se recuerda.

| Qué ver | Cómo |
|---|---|
| Caminar, correr y agacharse | Al correr, los brazos bombean. Agachado, se recogen. Al parar, respiran |
| La linterna | F: el pulgar oprime el botón |
| Las paredes | Camina hasta pegar la cara: las manos se recogen antes de tocarla |
| La grabadora | Sube al medir y se queda en la mano hasta que termina la cinta |
| Puertas y cajones | Ábrelos de pie y agachado: la mano va con lo que mueves |
| Una puerta con llave | La del 402 al comienzo: forcejea |
| Recoger algo | Unas pilas o una llave se ven un momento en la mano |
| Leer | La izquierda sostiene la hoja y la derecha acerca la linterna |
| El teléfono | F8 → «Teléfono de disco» → «Ir al teléfono». La izquierda se lleva el auricular a la oreja |
| Llevar una botella o una lata | Se queda en la mano izquierda hasta que la lanzas o la dejas |

**La liviana** sale sola en calidad Baja. Para compararla sin cambiar la calidad: F8 → «Usar el modelo liviano».

## 4. Los escondites

| Dónde | Cómo se usa |
|---|---|
| **Debajo de la mesa,** Piso 4, apartamento 402 | Con la tela. No sirve mientras mides, ni entre el tablero y el apagón, ni después de medir el 402 |
| **Debajo de la cama,** Piso 2, apartamento 203 | Ves el piso y sus pies. Tapa menos el ruido |
| **Dentro del ropero,** Piso 2, apartamento 203 | Primero ábrelo con E; después, E otra vez. Miras por la rendija. Es el que más tapa y en el que más se tarda en entrar |

**Para llegar rápido:** F8 → Escenas → elige una del Piso 2 → Continuar. Después, F8 → «Escondites» → **«Ir a la cama»** o **«Ir al ropero»**. En el Piso 4, **«Ir a la mesa»**.

**Para sentirlo:** métete, vuelve a F8 y pulsa **«Ella viene a escuchar en 5 s»**. Rodea el mueble, se para donde cabe y toca la tela, el colchón o la puerta. Después se queda respirando ahí.

- **Quieto y con el aire contenido (Q),** se va. Ella tarda varios segundos en llegar y el aire dura unos 8: espera a oírla cerca.
- **Si haces ruido,** sale «[Sabe que estás aquí. Sal]». Ella se echa atrás para lanzarse y te deja por dónde salir: E y corre. Correr a ciegas hacia la puerta todavía puede matarte; fíjate dónde está.
- **«Ella me caza en 5 s»:** esconderse no corta la persecución. Te saca de ahí.
- **Si repites el mismo escondite,** ella aprende y a veces va a mirar ahí. Se le olvida al cargar.

## 5. Botellas y latas

Hay entre cuatro y cinco en cada piso, contra las paredes. En el Piso 4: una botella en el pasillo junto a la bolsa, una lata en el 401 después del sofá, una botella en la cocina del 403, una lata en el cuarto de servicio y una botella al fondo del 402.

| Qué hacer | Qué debe pasar |
|---|---|
| **Lanzar una botella** (G) lejos de ti | Se rompe. El Inquilino va a mirar **allá**, no adonde estás |
| Lanzarla a una cama, un sofá o una bolsa | No se rompe y casi no llama |
| Lanzarla a una puerta cerrada o abierta | Choca con la hoja. Solo pasa si hay por dónde |
| Pisar los vidrios | Crujen: de pie se oye; agachado, poco |
| **Lanzar una lata** | Rebota, suena menos y la puedes recoger otra vez |
| Pasarles por encima de pie | Se caen y suenan |
| Pasar agachado | Tintinean apenas |
| Lanzársela a él | No le hace daño y ahora sabe de dónde salió. No es un arma |

Solo se lleva una. En la escalera no se puede lanzar: lo dice. Las rotas vuelven al cargar la partida. Al salir de debajo de la mesa o de la cama quedas agachado: ponte de pie (C) si quieres lanzar.

**Para tenerlas a mano:** F8 → «Objetos que suenan» → «Poner una botella delante de mí» o «Poner una lata delante de mí». Quedan en el piso: mira hacia abajo y pulsa E.

## 6. El panel del creador (F8)

En algunos portátiles es **Fn + F8**. Cierra con F8 y pulsa **Continuar**.

- **«Ella quieta»** sirve para mirar las manos con calma. **Desmárcala al terminar:** se queda guardada, y sin ella el juego no da miedo.
- Al saltar a una escena, tu partida local se guarda aparte. Vuelve con «Mi partida» → «Recuperar mi partida».
- «Ver el golpe con los nudillos» y «Ver empujar, tirar, tomar…» hacen los gestos en el aire.

## 7. Jugarla como la jugaría un jugador (la candidata)

Es el juego terminado con lo nuevo puesto y sin F8, a la velocidad de verdad:

```powershell
npx vite build --mode candidata --outDir dist-candidata
npx vite preview --outDir dist-candidata --port 4174
```

Entra a **http://127.0.0.1:4174**. Ctrl + C para cerrar. Esa carpeta no se sube a GitHub ni a la web.

**Para ver el juego publicado,** sin nada de lo nuevo: `npm run build`, `npm run preview` y http://127.0.0.1:4173.

En el celular no se puede de esta forma, y las pruebas en teléfonos siguen en pausa (D-067).

## 8. Qué me ayuda que anotes

- **Manos:** ¿estorban la vista?, ¿parecen tuyas?, ¿algún gesto llega tarde o se ve raro?
- **Escondites:** ¿dan miedo?, ¿entendiste solo cómo entrar y salir?, ¿sentiste que fue justo cuando te descubrió?
- **Botellas y latas:** ¿las viste sin que te dijeran?, ¿te salvaron alguna vez?, ¿hay muchas o pocas?, ¿mantener G se siente natural?
- **El miedo:** ¿seguiste teniéndole miedo, o con la lata en la mano dejó de importarte?

Con eso decides qué entra en la 1.2.0. Ninguna entra sin tu aprobación.
