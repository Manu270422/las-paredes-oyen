# C4 — El derrumbe: salir del Almendros y verlo caer

> **Decidido por el creador el 2026-12-08**, después de pasarse el juego completo por primera vez. Reemplaza el final
> de [C3](C3-salir-a-la-calle.md) (el respiro con la ventana del 401) y adelanta la calle sin esperar A4.
> Costos en días de una persona, con pruebas caminando.

## Estado

- **Tanda 1 (exterior, cielo, niebla y calle): hecha el 2026-12-08.** Ver la bitácora.
- **Tandas 2, 3 y 4: hechas el 2026-12-09** (la lluvia y el sonido de afuera; el edificio que cae, el montón y el
  polvo; la secuencia completa con accesibilidad, pruebas caminando y la medición por calidad). Ver la bitácora y
  02-ARQUITECTURA ("La calle").
- **2026-12-11:** la escena tras los créditos (la decisión 3 cambió, ver abajo) y las camionetas del creador en la
  calle (un modelo 3D, ver 02-ARQUITECTURA).
- **Falta:** medir en un celular real (en las pruebas el navegador dibuja sin GPU: sus milisegundos no dicen nada del
  teléfono), que el creador lo juegue y diga si se siente épico, y revisar los textos nuevos (borradores).

## La idea

Hoy, al abrir la tercera cerradura, la puerta se abre, se oye la lluvia y todo se va a negro con "Sobreviviste".
Con C4:

1. **Sales caminando** por la puerta principal: un andén, la calle mojada, lluvia y niebla, un poste con su lámpara
   de sodio, siluetas de carros, la otra acera perdida en la niebla (lo de C3, unos 20–25 m).
2. **Ella intenta seguirte.** Eres el último que la oía: se lanza por los muros hacia la fachada. Un golpe en el
   vidrio de la puerta, desde adentro, mientras te alejas (la decisión 1 de C3, que aquí tiene sentido: es lo que
   te hace voltear). Después, golpes cada vez más arriba, por dentro de la fachada; los vidrios revientan piso por
   piso.
3. **La cosa lo tumba.** Al llegar al poste (o a los ~20 s) quedas en "solo mirar" (puedes girar la cabeza, no
   caminar). La fachada se raja de abajo hacia arriba, la planta baja cede y el edificio se viene abajo sobre sí
   mismo: los pisos caen uno sobre otro, los pedazos ruedan hasta la calle, y una nube de polvo enorme avanza por la
   calle hasta tragarte. **Su grito se oye dentro del derrumbe, apagándose**: muere en sus propias paredes.
4. **Silencio.** El polvo se asienta; solo queda la lluvia sobre los escombros. Fundido a "Sobreviviste" y créditos.
   Final cerrado: el monstruo murió.

En primera persona y sin cortes, como todo el juego. La orden de trabajo del Piso 4 ya decía "medición acústica
previa a demolición": el edificio iba a caer de todas formas; lo tumbó ella.

## Decisiones del creador (2026-12-08)

1. **Por qué cae:** la cosa lo tumba intentando seguirte por los muros. Muere en el derrumbe.
2. **Cómo se juega:** caminas por la calle; un golpe en el vidrio te hace voltear; en el poste quedas en "solo mirar"
   mientras cae y el polvo te alcanza.
3. **Cierre:** silencio y "Sobreviviste". Sin gancho (la ventana del 401 de C3 queda fuera).
   **Cambiada por el creador el 2026-12-11:** el juego sigue como una serie. Tras "Sobreviviste" vienen los créditos
   y una **escena tras los créditos** (opción A): tres días después, una radio cuenta que no encontraron a nadie entre
   los escombros; la señal se pierde y **la misma voz del locutor**, muy despacio, pregunta "¿Sigues ahí?"; tres golpes
   dentro de tu pared. Ella no murió. La **temporada 2** arranca de ahí (opción B: otra orden de trabajo de la misma
   administración, otro edificio), sin insinuarla todavía. Código: `pisos/piso1/trasLosCreditos.ts`.
4. **Rendimiento:** construir ya, escalable por calidad, y medir en un celular real apenas esté (A4 queda después).

## Cómo se construye

| Pieza | Qué hay que hacer | Costo |
|---|---|---|
| **El exterior** | Una zona "exterior" al sur del vestíbulo: sin techo, asfalto, andén y bordillo, la fachada del Almendros (5 pisos, unos 14 m) con sus ventanas. El mapa del Piso 1 crece hacia el sur | 1–1.5 días |
| **Cielo y niebla de afuera** | Cúpula con degradé (nubes y resplandor naranja de la ciudad), niebla gris azulada menos densa afuera, con la transición en la puerta | 0.5–1 día |
| **La lluvia** | Gotas alrededor de la cámara en un solo dibujo animado en el shader, asfalto brillante (sin reflejos reales), su sonido sintetizado | 1 día |
| **El edificio que cae** | La fachada y el volumen del edificio partidos en pedazos al armar el piso (sin física general: cada pedazo con su caída, giro y choque con el suelo, calculados en el shader o por pedazo). Caída progresiva de abajo hacia arriba, piso sobre piso, con escombros que ruedan a la calle | 1.5–2 días |
| **El polvo** | Una nube de partículas grandes y blandas que nace en la base, sube y avanza por la calle hasta tragar la cámara; la luz del poste la ilumina | 1 día |
| **El sonido** | Sintetizado como el resto: golpes subiendo por la fachada, vidrios, el crujido del concreto, el retumbo grave, escombros, su grito apagándose dentro, y el silencio con lluvia. Todo en 3D (HRTF) | 1 día |
| **La secuencia y el final** | El guion del final (golpe en el vidrio, "solo mirar" en el poste, tiempos), temblor de cámara, telemetría (cuánto caminó, si miró), accesibilidad | 0.5–1 día |
| **Pruebas** | Recorrido caminando de la puerta al poste, el derrumbe completo, "Sobreviviste" visible, en las tres calidades; capturas en teléfono, tableta y PC | 0.5–1 día |

**Total: 7–9.5 días**, en 4 tandas: (1) exterior, cielo, niebla y calle; (2) lluvia y sonido de afuera; (3) el
edificio que cae y el polvo; (4) la secuencia, el sonido del derrumbe, accesibilidad, pruebas y medición.

## Rendimiento: es lo más pesado del juego

Afuera se ve más (no hay muros que tapen), la lluvia y el polvo son transparentes (lo más caro para la GPU de un
celular) y cientos de pedazos se mueven a la vez. Cómo lo mantengo jugable:

- **Por calidad:** Baja con pocos pedazos grandes y una nube de polvo de pocas partículas grandes; Media en el medio;
  Ultra con el máximo de pedazos, polvo denso y escombros chicos. Sin sombras nuevas en Baja.
- **Nada se compila ni se arma en el momento:** los pedazos y los shaders se preparan al armar el Piso 1 (un tirón
  justo en el derrumbe arruinaría el final).
- **El exterior no se dibuja hasta que se abre la puerta.**
- **El polvo tapa:** cuando la nube traga la cámara, dejo de dibujar los pedazos lejanos.
- **Presupuesto:** el derrumbe no debería bajar de ~24 FPS en un celular de gama media en Auto. Sin medición real
  todavía (A4 pendiente): **hay que medirlo en un celular apenas esté la tanda 3.**

## Accesibilidad

- **Sin sustos fuertes:** sin el grito fuerte (se oye lejano y apagado) y con el retumbo más suave.
- **Reducir destellos y sacudidas:** sin temblor de cámara ni parpadeo del poste.
- **Subtítulos con dirección:** los golpes por la fachada, los vidrios, el derrumbe y el grito, con su dirección.

## Riesgos

- **Arte:** un edificio que cae se ve falso con facilidad. Lo que más lo vende es el orden de la caída (la base cede
  primero), el polvo y el sonido; los pedazos solos, no.
- **Celular:** si no da en gama baja ni en Baja, el plan B es que la nube de polvo llegue antes y tape más del
  derrumbe.
- **`Juego.ts` está en 700/700 líneas:** todo esto va en archivos propios (el exterior en `mundo/`, el derrumbe en
  `render/` y el guion en `pisos/piso1/`).
