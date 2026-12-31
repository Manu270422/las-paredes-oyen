# Probar las manos, la botella y el escondite

> Para el creador. Escrita el 2026-12-31 (M37) y seguida paso a paso ese día en Chrome, sin errores. **Nada de esto está en la web ni en Google Play:** solo existe al jugar en tu computador con
> `npm run dev`. Probarlo no cambia el juego publicado ni la configuración de lanzamiento.

## 1. Abrir el juego

En PowerShell:

```powershell
cd C:\ElMundoDeManu_GameStudio\Proyectos\LasParedesOyen
npm run dev
```

Deja esa ventana abierta y entra en Chrome a **http://127.0.0.1:5173**. Para que se abra solo, en otra ventana de PowerShell:

```powershell
Start-Process http://127.0.0.1:5173
```

Para terminar, **Ctrl + C** en la primera ventana. Si dice que el puerto 5173 está ocupado, ya hay otra copia abierta: usa esa o ciérrala.

- Tu partida de la web **no aparece aquí**: son partidas separadas, y ninguna cambia la otra.
- Se juega con teclado y ratón o con mando. En el celular no se puede de esta forma.

## 2. El panel del creador

1. Nueva partida → Empezar.
2. Pulsa **F8**. En algunos portátiles es **Fn + F8**. También está el botón «Creador (F8)» en el menú y en la pausa.
3. Baja por la **columna derecha** hasta lo que quieras probar.
4. Cierra con **F8** y pulsa **Continuar**. Los botones que te llevan a un sitio cierran el panel solos, pero Continuar hay que pulsarlo igual.

**Empieza así:** marca **«Ella quieta»** para que nadie te moleste, y en «Ir a…» elige **Pasillo**. Te lleva allí con la linterna encendida. En la escalera del comienzo casi no se ven las manos.

## 3. Controles

| Acción | Teclado y ratón | Mando |
|---|---|---|
| Caminar · mirar | W A S D · ratón | Palancas |
| Usar, abrir, tomar, golpear | E o clic izquierdo | A |
| Linterna | F | Y |
| Agacharse | C | B |
| Correr | Shift | L3 |
| Contener el aire | Q | RB |
| Escuchar | Clic derecho | LB |
| Grabadora como señuelo | G | X |
| Pausa | Esc | Start |

## 4. Las manos

F8 → «Manos en primera persona» → marca **«Mostrar las manos»**. Queda marcado aunque recargues.

| Qué ver | Cómo |
|---|---|
| La linterna, en la derecha | F la enciende y la apaga: el pulgar oprime el botón. Camina, corre y agáchate: se mueve distinto |
| La grabadora, en la izquierda | Sube sola al medir. Para verla siempre, marca «La grabadora siempre a la vista» |
| Los nudillos | E muy cerca de una pared. En una puerta cerrada, mantén el clic derecho (escuchar) y pulsa E |
| Forcejear | E en una puerta con llave, como la del 402 al comienzo |
| Empujar y tirar | Abre una puerta: de pie la mano la suelta pronto; agachado va con ella. Los cajones, igual |
| Tomar | E sobre un documento, una pila o una llave |
| Girar una llave | La puerta del 402, con su llave |
| El teléfono | F8 → «Teléfono de disco» → «Ir al teléfono». La izquierda se lleva el auricular a la oreja |
| La puerta de la calle | F8 → Escenas → Piso 1 → «Abre la puerta principal»: la mano se queda en la cerradura hasta que cede |

**Verlas de una vez:** los botones «Ver el golpe con los nudillos» y «Ver empujar, tirar, tomar, forcejear y la llave» hacen los gestos en el aire, sin buscar dónde. Pulsa Continuar y mira.

**Las dos variantes:**

| Variante | Cuándo sale | Cómo probarla |
|---|---|---|
| Detallada | Calidad Media o Ultra. En Auto, si tu equipo no baja a Baja | Ajustes → Video → Calidad gráfica → Media o Ultra |
| Liviana, para celulares | Calidad Baja | Ajustes → Calidad Baja. O deja la calidad como está y marca «Usar el modelo liviano»: así comparas solo las manos |

Se nota sobre todo en el mango de la linterna: la detallada tiene anillos y la liviana es lisa. Hay un tercer modelo, el primero que se hizo (M29); se conserva como archivo y el juego ya no lo usa.

Las manos **solo se ven**: no cambian la luz, los sonidos, la dificultad ni lo que oye el Inquilino.

## 5. La botella

1. F8 → Pasillo → Continuar.
2. F8 → «Lo que suena si lo rozas» → **«Poner una botella delante de mí»** → Continuar.
3. Baja la mirada: está a un paso, en el piso.

| Qué hacer | Qué debe pasar |
|---|---|
| Pasarle por encima caminando | Se cae, rueda y suena |
| Pasar agachado (C) | Tintinea apenas y se aparta |
| Rodearla | Nada |
| Desmarcar «Ella quieta» y tumbarla | El Inquilino puede oírla y venir a mirar |

Puedes poner varias. Se quitan con «Quitar las botellas» o al cambiar de piso.

## 6. El escondite del 402

Solo en el **Piso 4**, y antes de medir el 402: después la mesa vuelve a ser una mesa.

1. F8 → «Escondite» → marca **«Permitir esconderse debajo de la mesa»**. Se apaga al recargar.
2. **«Ir a la mesa»** → Continuar.
3. **E** para meterte. La linterna se apaga sola; la vista se acostumbra en unos segundos.
4. Adentro: mueve el ratón para mirar, **Q** para contener el aire, y **E** para salir hacia donde mires.

Para sentirlo de verdad, vuelve a F8 estando adentro:

- **«Ella viene a escuchar en 5 s»**: se acerca. Quédate quieto y contén el aire.
- **«Ella me caza en 5 s»**: el escondite no te salva si ya te persigue.

Esos dos botones desmarcan «Ella quieta».

## 7. Lo demás que hay en F8

| Sección | Qué es |
|---|---|
| Escenas | Saltar a cualquier objetivo de los cuatro pisos |
| Teléfono, El edificio recuerda, La radio | **Ya están publicados.** Aquí ocurren cuando tú quieras, sin esperar |
| Verla moverse | Un maniquí del Inquilino que hace cada gesto. No oye ni ataca |
| Música, «Una de más» | **Prototipo.** Un tema propio, que no está en el juego. La primera vez tarda unos 15 segundos en componerse |
| ♪ Voces y efectos (A/B) | Comparar tus sonidos originales con los del juego |
| Diagnóstico | El registro de la partida |

## 8. Volver a lo normal

- **Tu partida local:** al saltar a una escena se guarda aparte. Vuelve con F8 → «Mi partida» → «Recuperar mi partida».
- **Desmarca «Ella quieta»** al terminar: se queda guardada, y sin ella el juego no da miedo.
- **Ver el juego como sale publicado**, sin prototipos ni F8:

```powershell
npm run build
npm run preview
```

Y abre **http://127.0.0.1:4173**. Se cierra igual, con Ctrl + C.

## 9. Qué me ayuda que anotes

- **Manos:** ¿estorban la vista?, ¿parecen tuyas?, ¿algún gesto llega tarde o se ve raro? ¿Prefieres la detallada o la liviana?
- **Botella:** ¿se ve a tiempo para rodearla?, ¿es justa?, ¿el ruido asusta o molesta?
- **Escondite:** ¿da miedo?, ¿se entiende cómo salir?, ¿lo usarías?

Con eso decides cuáles entran al juego. Ninguna entra sin tu aprobación.
