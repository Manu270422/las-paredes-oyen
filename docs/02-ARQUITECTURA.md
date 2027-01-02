# Arquitectura

## Principios

1. **Cada cosa en su lugar**: una carpeta por responsabilidad, un archivo por concepto.
2. **Comunicación por eventos** (`nucleo/BusEventos.ts` + `nucleo/Eventos.ts`): el jugador emite `ruido`; la criatura, la grabadora y el HUD reaccionan sin conocerse.
3. **Contexto compartido** (`nucleo/ContextoJuego.ts`): referencias a todos los sistemas para eventos, estados de IA e interactuables.
4. **Pisos como paquetes** (`pisos/`): un piso es una carpeta con su mapa (rejilla de texto + habitaciones, puertas, luces, muebles e interactuables), objetivos, documentos, cintas, reglas y un guion opcional. El motor no nombra ningún piso; solo `pisos/catalogo.ts` los conoce.
5. **Estado derivado de banderas** (`narrativa/Progreso.ts`): puertas, luces y objetos se restauran leyendo banderas. Guardar = serializar banderas.
6. **Tiempo de juego, no reloj real** (`nucleo/Programador.ts`): los sustos programados se congelan al pausar.
7. **Nada temporal queda colgado** (`Programador.limpiarDespues`): una suscripción o efecto que debe durar N segundos registra su *limpieza*, que se ejecuta al vencer **o** al cancelar todo (muerte, menú, recarga). Antes, un eco del director podía quedar escuchando pasos para siempre.
8. **Cada ruido lleva su causa** (`Ruido.causa`, `Ruido.pared`): la criatura solo oye volumen, pero el juego sabe *qué* fue. Eso alimenta la muerte explicada, el mensaje de medición fallida y la telemetría.

## Estructura

```text
LasParedesOyen/
├─ index.html                  Contenedor: lienzo + capa de UI
├─ public/                     Manifiesto PWA (horizontal), ícono y audio/manifiesto.json (grabaciones reales)
├─ docs/                       Diseño, arquitectura, hoja de ruta
└─ src/
   ├─ main.ts                  Punto de entrada (estilos + arranque + errores)
   ├─ config/                  Constantes de diseño, perfiles de calidad, ajustes del jugador
   ├─ nucleo/                  Juego (orquestador), bucle, bus, eventos, programador, contexto
   ├─ plataforma/              Detección de dispositivo, pantalla, orientación, pantalla completa
   ├─ entrada/                 Acciones, teclado/ratón, mando, controles táctiles, glifos
   ├─ render/                  Renderizador, postprocesado, materiales
   │  ├─ shaders/              GLSL del postprocesado
   │  └─ texturas/             Generador procedural, recetas, cookie de la linterna, pintor de rastros
   ├─ audio/                   Motor, fuentes 3D, reverberación, ambiente, biblioteca
   │  └─ sintesis/             Sintetizador y recetas de los 45 sonidos
   ├─ mundo/                   Nivel, rejilla, geometría, puertas, lámparas, muebles, letreros, rastros, escaleras, ascensor, colisiones
   │  └─ datos/                Tipos de mapa (la forma; los mapas viven en cada piso)
   ├─ jugador/                 Jugador, cámara, respiración, corazón, linterna, grabadora
   ├─ interaccion/             Sistema de interacción e interactuables
   │  └─ objetos/              Puerta, documento, recogible, examinable, medición, tablero, radio, botones del ascensor, modelos
   ├─ ia/                      Entidad, modelo, navegación A*, percepción, memoria, FSM, imitador
   │  └─ estados/              Paredes, investigando (con encuentro), cazando, acechando, retirada
   ├─ director/                Director de terror, memoria del mundo, visibilidad
   │  └─ eventos/              13 eventos dinámicos + catálogo
   ├─ i18n/                    Idioma (t(), plantillas), traductor del DOM y catálogo inglés del motor
   ├─ voz/                     Hablantes, motor de voz (nativo / Web Speech / ninguno) y sistema de diálogo
   ├─ narrativa/               Progreso, acciones del guion, tipos de documento/objetivo/cinta, explicaciones de muerte
   ├─ pisos/                   Catálogo de pisos y la forma de un paquete (TiposPiso)
   │  ├─ piso4/                El Piso 4: mapa, objetivos, documentos, cintas, guion y secuencia final
   │  ├─ piso3/                El Piso 3: mapa, documentos, examinables y guion (la libreta de Andrés)
   │  ├─ piso2/                El Piso 2: mapa, documentos, cinta y guion (Hernando y el cuarto sordo)
   │  └─ piso1/                El Piso 1: la portería, don Aurelio, el citófono y la puerta principal
   │     (cada piso trae su ingles.ts; introduccion.ts e inglesIntro.ts son el guion de la intro)
   ├─ telemetria/              Telemetría LOCAL de playtesting: recolector, almacén, resumen, reacción, vigilancia, ?telemetria=1
   ├─ guardado/                Sistema de guardado versionado
   ├─ ui/                      Gestor de UI, íconos, navegación con mando
   │  ├─ componentes/          Botón, deslizador, interruptor, selector, diálogo
   │  ├─ pantallas/            Carga, inicio, menú, pausa, ajustes, documentos, muerte, fin…
   │  └─ hud/                  Subtítulos, objetivo, tarjeta, pistas, interacción, estado, REC, FPS
   ├─ estilos/                 CSS separado: variables, base, componentes, pantallas, HUD, táctil…
   └─ utilidades/              Matemáticas, ruido, aleatorio con semilla, almacenamiento
```

## Flujo de un fotograma (estado "jugando")

```
entrada → jugador (movimiento, ruido, respiración) → interacción → grabadora
→ criatura (FSM + imitador) → director → guion → memoria del mundo → linterna → nivel
→ audio (oyente, oclusión, reverb) → telemetría (solo si está activa) → HUD → postprocesado → dibujo
```

## Telemetría de pruebas (`telemetria/`)

- **Solo escucha el bus**: no llama ni modifica ningún sistema. Si se borra la carpeta, el juego funciona igual.
- `Telemetria.ts` recolecta eventos, muestrea la *curva del miedo* cada 5 s y autoguarda cada 20 s.
- `ReaccionJugador.ts` mide la reacción en los 3 s siguientes a un estímulo (giro, congelarse, escuchar, contener el aire).
- `VigilanciaEvento.ts` comprueba durante 45 s si el jugador llegó a *ver* lo que el director cambió.
- `ResumenSesion.ts` (función pura) calcula las métricas derivadas al cerrar la sesión.
- `AlmacenTelemetria.ts` guarda hasta 12 sesiones en `localStorage` y exporta `.json`.
- Apagada por defecto. Se enciende en Ajustes → Pruebas o con `?telemetria=1`. F9 = marca del observador.
- Una sesión va de *Nueva partida / Continuar* hasta el final, el menú o el cierre; los reintentos tras morir son la misma sesión.

## Eventos del bus añadidos en el Sprint 1

`evento-director`, `director-fase`, `grabadora`, `imitacion`, `encuentro`. Además se empezaron a emitir
`susto`, `jugador-atrapado` (con `motivo` y `enPared`), `fin-demo` y `documento`, que estaban declarados pero nadie publicaba.

## Añadidos en el Sprint 2

- Bus: `director-adaptacion` (estilo dominante del jugador y alivio), `grabacion-captada` (huellas y presencia de cada cinta);
  `evento-director` lleva la `carga` de tensión.
- `director/PresupuestoTension.ts` y `director/PerfilJugador.ts`: memoria de tensión y adaptación (el director se conecta al bus con `conectar`).
- `ia/FirmaSonora.ts`: tabla de datos con el sonido de cada estado de la criatura.
- `jugador/CapturaGrabadora.ts`: observa el motor de audio (`MotorAudio.observar`) mientras se mide.
- `nucleo/SecuenciaMuerte.ts` y `nucleo/Susto.ts`: fuera de `Juego.ts`; la muerte avanza en tiempo de juego.
- `audio/BibliotecaSonidos.ts`: sintetiza todo y luego carga las grabaciones de `public/audio/manifiesto.json`.

## Guardado versionado (Sprint 3, A2)

Todo lo que se guarda en el navegador (`localStorage`, prefijo `las-paredes-oyen:`) lleva versión y pasa por el mismo
cargador (`guardado/Versionado.ts` + `guardado/AlmacenVersionado.ts`):

| Clave | Qué es | Versión | Se borra |
|---|---|---|---|
| `partida` | Piso, punto de control, banderas, batería, tiempo, estadísticas, lo de los otros pisos visitados y los pisos completados (`guardado/SistemaGuardado.ts`) | 7 (v1 → v2: toda v1 es del Piso 4; v2 → v3: "Cosas que cambiaron" empieza en 0; v3 → v4: la dificultad, Normal; v4 → v5: dificultad inicial y más baja jugada; v5 → v6: sin otros pisos; v6 → v7: sin pisos completados) | Al terminar o con "Nueva partida". **Pesadilla no guarda ni borra**: la de otra dificultad queda intacta |
| `ajustes` | Ajustes del jugador (`config/Ajustes.ts`), con la dificultad preferida (la última elegida) | 1 (migra desde v0, sin versión; las claves nuevas toman su valor por defecto) | Nunca |
| `perfil` | Mejores marcas, totales y pisos completados con su dificultad más alta (`guardado/Perfil.ts`) | 2 (v1 → v2: si llegó al final, completó el Piso 4 en Normal) | Nunca |
| `telemetria` | Sesiones de prueba (`telemetria/`), con la dificultad y la versión de la compilación | 2 por sesión (las v1 se migran: Normal, compilación "desconocida") | Desde Ajustes → Pruebas |

Reglas del cargador:
- **Sin versión = v0.** Cada cambio de formato agrega un paso `{ desde: N, migrar }` en `MIGRACIONES`; los datos suben
  paso a paso y se guardan ya migrados.
- **Versión más nueva que la del juego** (se volvió a publicar una versión vieja): se usa lo de por defecto, pero **no se
  pisa ni se borra** lo guardado.
- **Dañado** (JSON roto o forma inesperada): se guarda una copia en `<clave>:respaldo` antes de reemplazarlo.
- Los ajustes solo aceptan claves conocidas con el tipo correcto: un valor raro vuelve al valor por defecto.
- El perfil premia jugar bien, no jugar más: mejor tiempo y menos muertes en una partida terminada, sin rachas.

## Pisos como paquetes (Sprint 4, A1)

Un piso = una carpeta en `src/pisos/` que exporta un `PaquetePiso` (`pisos/TiposPiso.ts`): `mapa`, `objetivos`, `documentos`,
`transcripciones`, `objetos` recogibles, `examinables`, `puntoInicial` y `puntosControl` (bandera → punto), `luzPorBandera`, `reglas`
(`directorDesde`, `despiertaCon`, `imitacionCompletaCon`), `menu` y un `guion` opcional (lo que no es dato). El juego lo
recibe del catálogo y lo deja en `ctx.piso`; la partida guarda su `id`.

Dos pruebas lo vigilan (`pruebas/unitarias/`):
- `motorSinPisos`: ningún archivo fuera de `src/pisos/` escribe 401, 402 o 403 en su código ni importa la carpeta de un piso.
- `motorSinContenido`: ningún archivo del motor escribe entre comillas un id o una bandera de un paquete del catálogo.
  Las palabras que también son vocabulario del motor (`'pasillo'` como reverberación, `'orden'` como tipo de papel…)
  están declaradas archivo por archivo con su cuenta exacta.

**Puntos de control con condición (2026-10-17).** Un punto del mapa puede pedir algo para reaparecer en él
(`requiere`, escrito como el requisito de un objetivo: `'objeto:llave_402'`) y decir adónde volver si no se cumple
(`sino`, otro punto del mapa). `Nivel.puntoControl` lo decide **al cargar**, con el progreso del guardado: no cambia lo
que se guarda, así que también repara las partidas que ya quedaron guardadas ahí. Si no se cumple y no hay `sino`, se
usa el punto inicial del piso. Lo pidió un error real: el apagón del Piso 4 guardaba adentro del 402 y los objetivos
mandan al tablero antes que a la llave; quien moría entonces, sin la llave, reaparecía encerrado. Lo vigilan
`puntosSinEncierro.test.ts` (en cada piso del catálogo recorre la rejilla desde el punto inicial con las puertas con
llave cerradas: un punto al que no se llega tiene que pedir esa llave y tener un `sino` alcanzable) y
`encierro402.spec.ts`, caminando.

## El hueco de una escalera (celda `E`)

La rejilla de un mapa tiene cuatro caracteres: `#` muro, `.` piso, `P` puerta y `E` hueco de escalera. El hueco es
**aire que no se pisa**: `Rejilla.esMuro` es falso (la vista, la oclusión del sonido y el viento lo atraviesan) y
`Rejilla.esTransitable` también (el jugador choca con él como con un muro, y ni la criatura ni el director lo usan).

- `mundo/HuecoEscalera.ts` (lógica pura, sin three.js) encuentra cada hueco y valida sus reglas: rectángulo de al menos
  2 × 2 celdas, **una sola boca** (un lado entero hacia celdas libres, sin puertas) y muro en los otros tres lados. Un mapa
  que las rompa falla al cargar con un error que dice dónde.
- `mundo/ConstructorEscalera.ts` dibuja la escalera en el marco local del hueco (u a lo largo de la boca, v hacia
  dentro): el pozo, dos tramos de ida y vuelta con sus descansos, la reja con cadena del tramo que baja, las tablas y
  escombros del que sube y la oscuridad del fondo (capas negras semitransparentes, sin un piso que la cierre).
- La reja es lo único que se mueve. Sus dos hojas, la cadena y el candado van aparte, cada uno con su eje, en un grupo
  `reja`, y los anima `mundo/RejaEscalera.ts`.
  - `Nivel` enlaza cada tramo cerrado (`requiere`) con la reja que tiene a menos de 2 m.
  - Con lo que pide el tramo, la primera E la abre. La llave gira, el candado cae (ruido de puerta: la criatura va a
    investigar) y la cadena se desliza. Las hojas se abren en 3.4 s y queda la bandera `abierta:<tramo>`.
  - Ya abierta, E baja. Al cargar, `TramoEscalera.restablecer` la pone abierta sin animación.
- `Rejilla.muroMasCercano` (de donde el director saca los golpes "dentro de la pared") acepta un muro que da al aire
  del hueco: es superficie igual. Por eso el director de Normal sigue idéntico al golden master de gate1.
- Pruebas: `huecoEscalera.test.ts` (rejilla, navegación, reglas y marco), `paquetesDePiso.test.ts` (nada del mapa cae
  dentro de un hueco) y el recorrido `escalera.spec.ts` (empujar contra la boca no mete al jugador en el hueco).

## Rastros (sangre narrativa)

Un piso declara sus `rastros` como **datos** (`DefRastro` en `pisos/TiposPiso.ts`): `charco` en el piso; `mano`, `estatura`,
`conteo` y `frase` en un muro (con `rot`, `altura`, `ancho` y `alto`); `humedad` en el techo. No brillan ni salen en la
interfaz: sin linterna casi no se ven. Las letras de una `frase` las traza el navegador como máscara (`TrazarLetras`) y el
pintor las vuelve sangre escrita con el dedo; sin trazador, se niega a pintarla.

- `render/texturas/PintorRastros.ts` (lógica pura, sin navegador) pinta cada tipo píxel a píxel con el ruido de
  `utilidades/Ruido.ts`, con densidad fija en píxeles por metro y semilla sacada del `id`: el mismo rastro sale siempre
  igual. El borde del cuadro queda transparente (nunca se ve el rectángulo).
- `render/texturas/TexturasRastros.ts` lo pasa a `CanvasTexture`. Lo único que necesita navegador son las letras a lápiz
  de la estatura: van en una capa aparte, **debajo** de la mancha y el restregado (`ponerDebajo`).
- `mundo/Rastros.ts`: `ponerRastro` crea el plano (4 mm separado de la superficie, `polygonOffset`, sin escribir
  profundidad) y `VigiaRastros` avisa por el bus `rastro-visto` la primera vez que el jugador ve cada uno: a menos de
  4,5 m, a menos de 32° del centro de la vista, con línea de visión (las puertas cerradas tapan) y con la linterna o una
  lámpara encendida encima. La telemetría lo guarda en `rastrosVistos` del resumen.
- **Costo de carga** (se pintan al construir el nivel): la escala sigue `tamanoTextura` del perfil de calidad (`baja` →
  mitad de píxeles por lado). En mi PC, los cuatro del Piso 4 tardan ~440 ms a escala completa y ~75 ms a media; el charco
  es el más caro (~300 ms). En un móvil todavía no está medido.
- `Ruido.red` se salta los módulos cuando el periodo es múltiplo de 256 (`& 255` da lo mismo, también con negativos). La
  salida es idéntica bit a bit (`ruido.test.ts` lo compara contra la versión con módulos): no cambia ninguna textura.
- Pruebas: `rastros.test.ts` (cada rastro de muro pegado a un muro en todo su ancho y con aire delante, los charcos sobre
  celdas que se pisan, todo dentro de su cuadro, el pintor determinista y con borde transparente) y el recorrido
  `rastros.spec.ts`: camina hasta cada uno, lo mira con la linterna y cuenta cuántos píxeles cambian al quitarlo contra
  cuántos deberían cambiar (área del cuadro en pantalla × parte pintada). Debe superar 0,3 con linterna y verse menos
  sin ella. Comprobado que falla si los rastros quedan detrás de la superficie (bajan a 0).

## Cambio de piso (motor de la Tarea 3)

- Un tramo de escalera (`interaccion/objetos/TramoEscalera.ts`, datos en `escaleras` del paquete) pide el viaje por
  `ctx.viaje.cambiarDePiso`.
- `nucleo/ViajeEscalera.ts` hace la secuencia:
  - fundido a negro y pasos;
  - ya a oscuras, callar el piso que dejo, `progreso.cambiarPiso`, armar el destino, marcar sus `banderasAlLlegar` y
    ponerme en la llegada;
  - guardar según la dificultad y volver a jugar.

  Del juego solo pide lo suyo con `SalidaViaje` (su estado, `cambiarNivel`, `ponerEnPunto`, guardar), igual que
  `SecuenciaMuerte` con `SalidaMuerte`. Lo usa también el despertar tras el final del 402, sin pasos.
- `nucleo/FinDePiso.ts`: el fin de un piso.
  - Despertar: el piso queda completado y la partida sigue. No regala nada: lo que haga falta para seguir se
    encuentra jugando (un recogible puede `aparece`r con una bandera, también en plena partida: `Nivel.alBandera` avisa a cada interactuable). La primera vez que bajo de él, el viaje muestra su
    resumen en una tarjeta de capítulo **dentro del fundido**: solo se ve sobre el negro. El negro dura lo que la
    tarjeta (unos 3.5 s más); E o Esc la adelantan.
  - Terminar la partida (`terminarPartida`): la pantalla final, con una línea por piso si fueron varios; el juego
    deja de correr.

  Cada piso completado anota lo suyo (tiempo, muertes y cambios, restando lo de los pisos anteriores), viaja en la
  partida guardada (`pisosCompletados`, v7) y avisa con `piso-completado`, que la telemetría registra. Los guiones
  lo piden con `AccionesGuion`.
- `Juego.ts` tiene un tope de 700 líneas (A5), vigilado por `topeComplejidad.test.ts`. Lo que no cabe va a su propio
  archivo; por ejemplo, `ui/hud/AlimentarHUD.ts` pasa el estado del juego al HUD en cada fotograma, y desde el
  2026-10-12 `audio/MezclaFotograma.ts` (el audio de cada fotograma) y `render/EfectosFotograma.ts` (estrés, pulso e
  interferencia para el postprocesado). Con eso quedó en 674 líneas: hay margen para lo próximo.
- `Juego.cambiarNivel` suelta el nivel viejo (`Nivel.destruir`: geometrías y texturas propias, no las de la biblioteca
  compartida) y arma el nuevo. Lo comparten el viaje y cargar una partida guardada en otro piso.

## Escaleras que se caminan (C2 §1)

- El motor sigue siendo un plano: el pozo de una escalera (celdas `E`) es el único lugar donde el suelo sube y baja.
  `mundo/EscaleraCaminable.ts` (lógica pura, en el marco local del hueco) dice a qué altura están los pies en cada
  huella, qué frena dentro del pozo y cuándo se cruza el descanso. Usa las MISMAS medidas con que
  `ConstructorEscalera` dibuja los escalones (`medidasEscalera`): lo que se ve y lo que se pisa no se separan.
- Quien camina sabe por dónde va (`TramoPie`: `piso`, `bajando` o `subiendo`): en el mismo punto del plano hay dos
  descansos, uno encima del otro, y lo que se pisa depende de por dónde se llegó.
- `mundo/PozosCaminables.ts` junta los huecos de un piso: qué tramo lleva a qué piso (las `escaleras` del paquete,
  por el lado de la boca donde arrancan), qué los cierra (la reja hasta que termina de abrirse; tablas y escombros,
  siempre) y por qué celdas del pozo puede ir la criatura.
- **Cambiar de piso caminando:** al cruzar el descanso de lado a lado (con 25 cm de margen a cada lado de la mitad),
  `ViajeEscalera.revisarCruce` arma el piso vecino en un parpadeo y me pone en el mismo punto del descanso del otro
  piso, con la mirada y el impulso que traía (el pozo es idéntico en los dos). Si sale la tarjeta de un piso
  completado, el negro dura lo que ella.
- **Ella** puede seguirme por mi tramo hasta el descanso (`Navegacion` acepta celdas extra; sus pies también siguen
  los escalones), pero nunca cruza a otro piso. La distancia para atraparme cuenta la altura. Así el pozo no es
  refugio, y huir por la escalera cuesta unos segundos expuesto (la regla de la caza ya no hace falta caminando).
- **Accesibilidad:** "Escaleras con fundido" (Ajustes → Accesibilidad) devuelve el viaje con E y fundido, para quien
  se marea; en ese modo, durante una caza la cadena se traba.
- **Rapidez:** armar un piso era ~1.3 s (casi todo pintar rastros y letreros píxel por píxel). Los lienzos pintados
  quedan guardados (`render/texturas/LienzosGuardados.ts`) y los de los otros pisos se pintan durante la carga
  (`mundo/PrecalentarPiso.ts`): ahora se arma en ~0.1–0.3 s en el navegador de pruebas.

## El ascensor (C2 §3)

- **Una celda nueva en la rejilla: `A`, la cabina.** Se pisa como piso (`Rejilla.esCabina`; no es muro ni hueco), con
  tres lados de muro y una sola boca hacia una celda de piso. Entre la cabina y el pasillo, `ConstructorGeometria`
  levanta el muro con el vano de las puertas desde los dos lados (dintel y jambas, sin grosor) y sus colisiones.
  Para la vista y el sonido, la cabina con las puertas cerradas cuenta como una puerta cerrada (0.6 de oclusión,
  tapa la línea de visión): lo responde la misma `consultaPuertaCerrada` del nivel.
- `mundo/MarcoCabina.ts`: la cabina en su marco propio (u hacia afuera, v a la derecha de quien sale), dónde van el
  botón de llamar y el panel, y si alguien está adentro o cruzando el vano. `mundo/ModeloAscensor.ts` dibuja las
  hojas, el marco, el indicador de piso (afuera y adentro, con luz propia: `render/texturas/TexturasAscensor.ts`), el
  revestimiento de acero, el pasamanos y el panel. Su luz es una lámpara del mapa (tubo) que nombra el paquete.
  Sus materiales se piden con `BibliotecaMateriales.conservado`: se crean una vez y no se sueltan al cambiar de piso.
  Si se soltaran, el piso nuevo recompilaría sus shaders (en el navegador de pruebas, el cruce de la escalera llegó a
  5.8 s). Ojo: rótulos, placas, rastros y el fondo de la escalera todavía se sueltan y se recompilan en cada cambio.
- `mundo/Ascensor.ts` es la máquina: `muerto` (no cumple lo que pide el paquete) → `lejos` → `viniendo` (7 s; el
  motor zumba por los muros y hace ruido para ella cada 1.5 s) → `abriendo` → `abierto` → `cerrando` → `viajando`
  (6 s; vibra, el director se bloquea) → `reteniendo` → `abriendo`. Las puertas se vuelven a abrir si algo está en el
  vano (yo o ella); abiertas, la cabina es un cuarto más y ella entra (no es refugio).
- **El cambio de piso sin negro:** a la mitad del viaje el ascensor pide `ctx.viaje.porAscensor`. `ViajeEscalera`
  arma el piso de destino en el modo `cabina` (sin fundido, salvo la tarjeta de un piso completado), llega al punto
  inicial del piso (de ahí se reaparece si se muere) y me pone en el mismo punto de la cabina, mirando igual: la
  cabina está en la misma celda en todos los pisos y su panel es el mismo. El ascensor del piso nuevo retoma el
  viaje (`recibir`) y al llegar suena la campanilla (ruido fuerte, causa `maquina`).
- **Ella no viaja:** si tenía cuerpo cuando se cerraron las puertas, golpea el metal y vuelve a las paredes. Con las
  puertas cerradas, `Nivel.costoCriatura` le da costo infinito a la cabina y `Entidad.avanzar` no la atraviesa.
  **Justicia:** al llegar conmigo adentro, no abre con ella a menos de 4 m; si no se va en 6 s, va a las paredes.
- Datos: `ascensor` del paquete (`DefAscensor`: celda, número del indicador, paradas, `requiere`, mensaje de muerto
  y lámpara). `pisos/EnlacesAscensor.ts` valida el catálogo (una sola `A`, misma celda y mismo panel en cada parada,
  ida y vuelta, nada adentro de la cabina). Lo prueban `ascensor.test.ts` y, caminando, `ascensor.spec.ts`.
- `Ascensor.ts` pasa de 250 líneas (~445, casi un cuarto comentarios y blancos) a propósito: es una sola máquina de
  estados y sus reglas de justicia comparten estado; el porqué está en su cabecera. Si crece, el sonido sale primero.

## Lo que trajo el Piso 2 (P2-guion, tanda 1, 2026-10-13)

- **Botones que piden algo.** Una `ParadaAscensor` puede tener `requiere` y `cerrada`: sin eso, el botón dice por qué
  y las puertas siguen abiertas. Los botones que se repiten en varios pisos viven en `pisos/paradasAscensor.ts` (el
  panel es uno solo): al 2, `visitado:piso2`; al 1, `objeto:llave_servicio`.
- **`visitado:<piso>`** (`narrativa/Requisito.ts`): se cumple si ya estuve en ese piso (`Progreso.visitado`: el que
  juego o uno que dejé). Así, la primera bajada a un piso es siempre por la escalera.
- **Un piso que todavía no existía** (quitado el 2026-10-14, con el Piso 1): hasta entonces, la parada al 1 viajaba
  hasta el 2 y su guion cerraba la partida (`numero`, `pisoAntesDe`, `ascensor-fin-recorrido`). Con el Piso 1 en el
  catálogo, es un viaje normal y `EnlacesAscensor` vuelve a exigir que cada parada lleve a un piso que existe.
- **Escalera tapiada** (`opcionesEscalera.tapiadaAbajo`): un muro de ladrillo nuevo (material `ladrillo`, receta
  procedural) donde iría la reja. `PozosCaminables` lo cuenta como tramo tapado para siempre (ni yo ni ella).
- **La reja que se abre sola** (`DefEscaleraPiso.seAbreCon`): al marcarse esa bandera, `TramoEscalera.alBandera` la
  abre sin llave (`RejaEscalera.abrir(…, true)`: no suena la llave). Al cargar, abierta si la bandera ya está.
- **Completar sin moverme** (`AccionesGuion.completarPiso`, `FinDePiso.completarPiso`): el piso queda completado y la
  partida sigue donde estoy. Así termina ahora el Piso 3; su tarjeta sale al bajar, como la del 4.

## El cuarto sordo (P2-guion, tanda 2, 2026-10-13)

- **Un acabado de pared nuevo, `acolchado`** (colchones de pie con capitoné y espuma de cartón de huevos arriba:
  material `paredAcolchada`, receta `colchon`; eco `acolchado`, casi nada). En el Piso 2: la sala, el dormitorio y
  el cuarto del 202, y el archivo del 201.
- **La regla vive en un solo lugar:** `mundo/Aislamiento.ts` (`aislaAcolchado`) y `Nivel.consultaAislamiento`. Entre
  un cuarto acolchado y cualquier otro lugar (también un muro, que no es ningún cuarto) el sonido casi no pasa; dentro
  del mismo cuarto, normal (si ella entra conmigo, me oye y la oigo). La puerta abierta no cambia nada: lo que aísla
  son los colchones.
- **Quién la usa:**
  - el audio (`MotorAudio.consultaAislamiento` → `FuenteSonido.aplicarOclusion`): lo aislado llega a ×0.03 y solo
    por debajo de 160 Hz, también en modo escuchar; adentro, el ambiente del edificio baja a ×0.12;
  - el oído de ella (`Percepcion`): ×0.01, que deja aun el ruido más fuerte en un tercio de su umbral;
  - los subtítulos de sonidos (`HUD.oyeDesde`): lo que no me llega no sale escrito.
- **Ella** (`EstadoParedes`, `Entidad.buscarPuntoSalida`): medir en un cuarto acolchado no la atrae; nunca sale de un
  muro acolchado. **No es refugio:** con el jugador 25 s seguidos en un cuarto acolchado (`ENTRA_A_BUSCAR`) y el
  director dejándola salir, sale afuera, lo más cerca que pueda y fuera de la vista, y va caminando al centro de ese
  cuarto, a buscar. Adentro solo la delatan la linterna (9 m) y las lámparas (7 m), que ya parpadeaban con ella cerca.
  El aviso de la caza sigue siendo justo sin sonido: trae interferencia en la imagen y el sobresalto.
- Pruebas: `aislamiento.test.ts` y el recorrido `cuartoSordo.spec.ts`.

## La cabina que se detiene (P2-guion, tanda 3, 2026-10-14)

- **El sonido del ascensor salió de la máquina** (`mundo/SonidoAscensor.ts`: motor, ruido para ella, puertas,
  campanilla y golpes), como pedía la cabecera de `Ascensor.ts` antes de agregarle algo. Mismos sonidos y valores:
  lo comprueba `ascensor.test.ts` sin cambios.
- **Un guion puede detener la cabina entre pisos** (`Ascensor.detener` / `reanudar`, fase `detenido`): puertas
  cerradas, motor apagado, sin vibración, y al soltarla sigue desde el mismo punto del viaje. El guion mira
  `viajandoHacia` y `avanceViaje`.
- **Un encuentro sin cuerpo** (`ia/EncuentroSinCuerpo.ts`): ella escucha desde un punto fijo donde no se la ve (el
  techo). Son las reglas del encuentro de `EstadoInvestigando`: mientras se arrastra, su ruido tapa mi respiración y
  solo lo fuerte (`umbralCaza`) me delata; quieta, la gracia y la duración de la dificultad, y cualquier ruido mío
  que le llegue me delata. **La justicia del aire:** no se pone a escuchar mientras aguanto ni con menos de 0.95 de
  aire (con miedo máximo el aire alcanza para el encuentro más largo por 0.35 s); tope de 9 s.
- **Mientras avisa, no atrapa** (`Entidad.avisando`, que marca `EstadoCazando`; `Juego` lo respeta al atrapar). Antes,
  una caza que empezaba a menos de 0.85 m mataba sin el aviso que promete la regla de justicia. En el juego normal
  casi no pasaba; cayendo dentro de la cabina, pasaba siempre.
- **La escena** (`pisos/piso2/cabinaDetenida.ts`): frena al 30 % del viaje al 1 (antes de la mitad, cuando ya se
  arma el piso de destino; hasta el 2026-10-14 frenaba al 55 %, cuando el 1 no existía), algo cae sobre el techo, se
  arrastra, se queda a escuchar (la luz de la cabina titila todo el rato). Superada: trepa por el pozo, se marca
  `cabina:superada`, el Piso 2 queda completado y la cabina sigue al Piso 1. Fallida: revienta la trampilla, cae adentro (`Entidad.caerDesde`) y
  caza con la causa que me delató; reaparezco en el 202 con la llave.
- Pruebas: `cabinaDetenida.test.ts`, `ascensor.test.ts` (detener y reanudar) y el recorrido `cabinaDetenida.spec.ts`
  (los dos caminos, cada uno en su partida).

## El pulido del Piso 2 (tanda 4, 2026-10-14)

- **La trampilla del techo de la cabina** (`ModeloAscensor`: marco de caucho negro y tapa de acero con bisagra;
  `VistaAscensor.fijarTrampilla`). Va corrida 34 cm del centro, en el eje que se aleja del tubo de la lámpara (que
  siempre va a lo largo de X): en el centro quedaba debajo del tubo. `Ascensor.sacudirTrampilla` la hace temblar
  (se calma sola) y `reventarTrampilla` la deja colgando hasta restablecer la cabina. La escena de la cabina la sacude
  con el golpe y cada rasguño, y la revienta antes de que ella caiga.
- **El frenazo suena** (`SonidoAscensor.freno`: fricción de metal grave y los cables sacudiéndose arriba).
- **El Piso 2 tiene rastros** (frase, mano y humedad: solo datos) y **la radio** de Hernando en el pasillo, sobre la
  caja del fondo: es la radio genérica del nivel; el director la puede encender y la atrae lejos del 202.
- Pruebas: `ascensor.test.ts` (la trampilla), `cabinaDetenida.spec` (tiembla al caer encima; abierta al caer adentro)
  y `rastrosPiso2.spec`.

## El Piso 1 (P1-guion, tanda 1, 2026-10-14)

- **El último piso del catálogo** (`pisos/piso1/`): no tiene `siguiente`, así que su `terminarPartida` es el final del
  juego. Mapa propio de 32×20 (no el esqueleto de los apartamentos): vestíbulo, portería, el cuarto de don Aurelio
  (101), contadores y el pasillo de la escalera; la cabina en la misma celda (5, 11).
- **El ascensor se queda sin corriente al llegar:** el guion, la primera vez que las puertas se abren, revienta el tubo
  y marca `ascensor:sin_corriente` (la luz se aplica en vivo con `aplicarLuzDe`). El panel es el mismo de siempre, pero
  todas sus paradas piden `corriente:ascensor`, que nunca se cumple. La escalera, tapada arriba y con la reja abajo.
- **Las paradas al 1** (`pisos/paradasAscensor.ts`): desde el 2, con la llave de servicio; desde el 3 y el 4
  (`PARADA_AL_1_DESDE_ARRIBA`), solo después de haber estado en el 1, que en la práctica nunca pasa (no se sube).
- **La puerta principal** (`interaccion/objetos/PuertaPrincipal.ts`, tipo de interactuable `salida`; el nivel las
  guarda en `Nivel.salidas` y las actualiza en cada fotograma): tres cerraduras en orden, cada una con su momento
  (1.2–1.8 s) y un ruido que a ella le llega como una puerta (0.35–0.5: va a investigar, no sale cazando). Cada una
  queda en `cerradura:1..3`; la última pide el objeto del paquete (`llaves_aurelio`). Abiertas las tres, marca la
  bandera del paquete (`puerta:abierta`) y el guion hace la salida: lluvia, fundido, la tarjeta "Sobreviviste" con la
  ventana del 401 y `terminarPartida`.
- **Puntos de control:** al llegar (el pasillo), al leer el libro de minuta (la portería) y al tomar las llaves (el
  vestíbulo, frente a la puerta). Los dos últimos son mayores (cuentan en Difícil); en Pesadilla, ninguno. Las
  cerraduras no guardan: morir las vuelve a cerrar.
- **El final del juego** (`PantallaFin`): sin piso siguiente, el título es "Sobreviviste", no hay "Próximamente" y
  salen los créditos de `config/Creditos.ts` (también en la pantalla de créditos del menú).
- **Lo que falta** (tandas 3–4 del P1-guion): afinar la dificultad de las cerraduras con ella cerca y el pulido.

## El citófono (P1-guion, tanda 2, 2026-10-14)

- **Una pieza del motor** (`interaccion/objetos/Citofono.ts`, tipo de interactuable `citofono`; el dibujo en
  `ModeloCitofono.ts` y la tira de papel en `texturaEtiquetasCitofono`). El mapa dice dónde está el panel y sus
  `timbres` (`DefTimbre`: rótulo, texto del indicador, subtítulo y dónde suena). El panel no se enfoca: se enfocan sus
  botones, que el nivel mete en `interactuables` como los del ascensor (`Nivel.citofonos`).
- **Pulsar un botón:** un clic donde estoy (ruido mío de 0.15, causa `citofono`: menos que un paso), y medio segundo
  después su timbre suena tres veces donde está (ruido del entorno de 0.8, como la campanilla del ascensor). Ella lo
  oye como cualquier ruido: desde los muros va hacia allá, y si ya investigaba, la distrae (lo mismo que la radio o la
  grabadora). Después la línea queda ocupada 15 s: los botones dicen "Línea ocupada" y no hacen nada, ni ruido.
- **Llamadas que entran** (`Citofono.llamarDesde`): el panel timbra sin ser un ruido para ella, la luz de esa línea
  parpadea y su botón dice "Contestar". Si nadie contesta, suena 6 veces y avisa al guion; contestar es el mismo clic, y
  la línea queda abierta hasta que el guion cuelga (`colgar`).
- **La llamada de ella en el Piso 1** (`pisos/piso1/guion.ts`): una vez, 4 s después de tomar las llaves, desde la
  línea del ascensor. Contestar usa `EncuentroSinCuerpo` en el panel: mientras habla (la voz de Hernando), solo lo
  fuerte me delata; cuando escucha, las reglas de cualquier encuentro, con la justicia del aire. Superada, se corta; si
  me oye, sale del muro más cercano (a 4–8 m) y caza con su aviso. Durante la llamada, ella y el director son de este
  momento. Al cargar con las llaves, ya no llama.
- **Telemetría:** el evento `citofono` (timbre, ocupado, llamada, contestada, ignorada, colgada) con el estado de
  peligro, y el clic cuenta como `ruido:citofono`. La muerte por el clic tiene su explicación ("Oyó el botón del
  citófono").
- Pruebas: `citofono.test.ts` y el recorrido `citofono.spec.ts`.

## El final: "la puerta la llama" (P1-guion, tanda 3, 2026-10-15)

Medido con un robot antes de cambiar nada ([informe](pruebas/cerraduras-robot-2026-10-15.md)): abrir las tres
seguidas ganaba en 6 s y alejarla con el citófono perdía. Lo que cambió:
- **Las cerraduras son ruido mío** (causa `cerradura`, origen `jugador`; `PuertaPrincipal`): bajito al empezar
  (`RUIDO_EMPEZAR`, 0.2) y fuerte al ceder (0.35–0.5). Durante un encuentro me delatan como cualquier ruido mío; antes,
  con origen `puerta`, nunca cazaban y durante un encuentro contaban como "un ruido ajeno": el encuentro se superaba.
  La muerte tiene su explicación ("Oyó la cerradura.").
- **Abrir una es un momento** (cadena 3 s, cerrojo 2.5 s, llave 3.5 s). Alejarme más de `ALEJARSE_LA_SUELTA` (0.9 m)
  la suelta a medias: no cede y no suena su final.
- **"La puerta la llama"** (`EstadoParedes`): si lo último que oyó fue una cerradura, va por los muros con prisa
  (`LLEGADA_PUERTA`, 3 s, como cuando él mide), con un roce y rasguños que se oyen (y su subtítulo), y junto a la
  puerta sale aunque el director no lo permita, a `DISTANCIA_SALIDA_PUERTA` (3.5 m) del jugador y con poca pausa. Una
  vez por cerradura: si vuelve al muro, se queda vigilando.
- **"El timbre la ocupa"** (`Memoria.registrarRuido`): el último ruido guarda su causa; un timbre del citófono (origen
  del entorno) la ocupa `OCUPADA_POR_TIMBRE` s (10): un ruido más débil que el timbre o que `SACA_DEL_TIMBRE` (0.15) no
  cambia adónde va, ni en los muros ni investigando (`atendioUltimo`). Los demás señuelos, como estaban.
- **La salida espera si me caza** (guion del Piso 1): si la última cerradura cede con ella cazándome, salgo cuando
  sobreviva y vuelva a la puerta. Antes, la puerta abierta la mandaba a las paredes en el mismo instante.
- **La caza da el último paso** (`EstadoCazando`): en la celda del jugador, si sabe dónde está, se desliza hasta él (el
  camino termina en el centro de la celda, y una esquina queda a 0.92 m; atrapa a 0.85). Cambia todas las cazas del
  juego: solo en ese caso, que antes dejaba una caza sin final.
- La primera cerradura que suena trae la pista de la regla. Los botones del citófono van a 10 cm.
- **El pulido (tanda 4, 2026-10-17):** el evento `cerradura` (empieza, suelta, cede; lo registra la telemetría con el
  estado del peligro); dos modelos nuevos para lo que se examina: `sobres` y `ninguno` (solo la zona de toque, para
  mirar un mueble que ya está); en el Piso 1, tres rastros, dos examinables y el viento en la rendija de la puerta
  principal. Pruebas: `rastrosPiso1.spec.ts`. La calle caminable al salir es una propuesta aparte
  ([C3](propuestas/C3-salir-a-la-calle.md)).
- Pruebas: `puertaPrincipal.test.ts`, `puertaLaLlama.test.ts` (las dos reglas, con una entidad falsa),
  `cazaUltimoPaso.test.ts` y el recorrido `cerraduras.spec.ts`. La medición con el robot, a pedido:
  `medirCerraduras.spec.ts` (con `robotFinal.ts` y `ayudasFinal.ts`).
- Pruebas: `puertaPrincipal.test.ts` y el recorrido `piso1.spec.ts` (llegar en la cabina desde el 4, el libro, las
  llaves, las tres cerraduras y "Sobreviviste"); `piso2.spec` y `cabinaDetenida.spec` ahora terminan en el Piso 1.

## Tiempo real, calidad, idioma y voz (2026-12-08)

- **Bucle con pasos fijos** (`nucleo/BucleJuego.ts`): cada fotograma se reparte en pasos de simulación de hasta 1/20 s
  (`repartirPasos`; como mucho 5 pasos y 0,25 s de atraso) y se dibuja una vez. Antes, un fotograma lento se recortaba y
  el juego iba en cámara lenta mientras el audio (que corre con su propio reloj) seguía: esa era la desincronía.
  `Juego.dibujar()` hace lo que va una vez por imagen (efectos, polvo, medición de FPS, dibujo).
- **Audio en tiempo real** (`audio/MotorAudio.ts`): con el contexto suspendido (pausa, app en segundo plano) los sonidos
  de un solo golpe se descartan en vez de acumularse y salir todos juntos al volver. La criatura (bus `entidad`) usa
  siempre HRTF, también en calidad Baja: es el sonido que dice dónde está.
- **Calidad** (`config/PerfilesCalidad.ts`, `render/GestorCalidad.ts`): Auto / Baja (75 % de resolución, pixelRatio 1,
  sin sombras ni posproceso) / Media (nativa, 1,5, sombras 1024, halo básico) / Ultra (hasta 2, sombras 2048, MSAA,
  halo de dos escalas, SSAO, polvo denso). En Auto, `MedidorFps` mira ventanas de 4 s: si con la resolución dinámica ya
  en el piso sigue por debajo de 24 FPS, baja un nivel en vivo; si sobra (más de 55 FPS a resolución completa por 10
  ventanas), sube solo para el próximo arranque (`calidad-medida` en el almacenamiento). El posproceso
  (`render/PostProceso.ts`) hace halo por umbral y desenfoque separable, y SSAO a media resolución con la profundidad.
  No hay reflejos especulares en tiempo real (SSR): los brillos de la linterna salen del PBR.
- **Idioma** (`i18n/`): el texto fuente es el español. `t(texto)` lo traduce con el catálogo (exacto → con mayúscula →
  plantillas `{0}` que traducen también lo capturado → partes separadas por " · "). `TraductorDOM` traduce todo texto
  que entra a la interfaz y lo retraduce en vivo al cambiar de idioma (también desde la pausa, sin reiniciar). El
  inglés del motor está en `i18n/catalogo/`; el de cada piso, en `pisos/pisoN/ingles.ts` (campo `ingles` del paquete,
  registrado por `pisos/catalogo.ts`): el motor sigue sin conocer el contenido de un piso. `catalogoIngles.test.ts`
  exige traducción para todo texto del juego, comillas inglesas en las voces y las teclas `{…}` intactas. El texto
  pintado en las texturas (pintadas, estaturas, la placa del ascensor) queda en español a propósito.
- **Voz y diálogo** (`voz/`): `SistemaDialogo` escucha `subtitulo` y la narración de la intro. Si la línea tiene una
  cita con una voz reconocible en su descripción española («Una voz de mujer…»), la dice con la voz sintetizada del
  dispositivo en el idioma elegido y el subtítulo revela la cita palabra por palabra (por los límites de palabra de la
  voz, o estimados si el motor no los da), con el nombre del hablante en su color y una barra de progreso. Motores:
  el plugin nativo `TextToSpeech` de Capacitor en Android (la Web Speech API del WebView de Android no es confiable),
  `speechSynthesis` en navegadores, o ninguno (solo subtítulos). La voz se calla al suspenderse el audio. **Límite:**
  la voz del sistema no pasa por Web Audio, así que no tiene HRTF; la dirección la dan los efectos 3D que la acompañan.
- **Táctil** (`entrada/ControlesTactiles.ts`): joystick con zona muerta (0,14) y curva, base que sigue al pulgar si se
  pasa del borde, y correr solo al sostenerlo en el borde 220 ms (con histéresis). Con controles táctiles, los
  subtítulos se centran a la izquierda del grupo de botones.
- **Intro** (`nucleo/Introduccion.ts` + `pisos/introduccion.ts`): un minuto de cine sobre el pasillo del piso del menú;
  cada narración espera a que la voz termine (tope 9 s). Su capa va sobre el fundido del HUD (z-index 31 > 30).

## Lo que se lee y lo que se examina

- **Documentos** (`interaccion/objetos/Documento.ts`): abren el lector y **pausan** el mundo (estado `documento`).
  La forma del papel (`narrativa/TiposNarrativa.ts`) decide el modelo y la letra: `orden` y `cinta` a máquina;
  `diario`, `nota` (de pie, pegada) y `hoja` (suelta, acostada) a mano; `carta` en tinta. El indicador dice lo de su
  tipo ("Leer", "Leer el diario") salvo que el documento declare su `accion` ("Leer el cuaderno"). Leer marca `leyo:<id>`.
- **Examinables** (`interaccion/objetos/Examinable.ts`, datos en `examinables` del paquete): algo que se mira y no se
  lleva (modelos `palo`, `carrito`, `dibujo`). Con E flota una línea en la tarjeta `nota`: sin panel, **no pausa** (la
  criatura sigue oyendo), se queda según lo larga que sea (`duracionTarjeta`) y marca `examinado:<id>`. En PC va entre
  el indicador y los subtítulos; en un teléfono acostado no cabe ahí y va encima de la mira (`notaExaminar.spec.ts`).
- `paquetesDePiso.test.ts` exige que todo documento y examinable del mapa exista en su paquete y que no sobre ninguno:
  antes, un id mal escrito se veía como una nota en blanco.

## Estados de la aplicación

`cargando → inicio (gesto: audio + pantalla completa) → [intro, la primera vez] → menú ⇄ jugando ⇄ pausa / documento / viaje → muerte | fin`

La intro también se abre desde el menú ("Ver la introducción"). En las pruebas automáticas (servidor de desarrollo y
`navigator.webdriver`) no sale sola: cada recorrido espera el menú; `idiomaEIntro.spec.ts` la abre desde ahí.

## Extensibilidad prevista (sin implementar todavía)

| Futuro | Dónde encaja |
|---|---|
| Perfiles / nube | `guardado/` (formato versionado con migraciones; el perfil ya existe localmente) |
| Logros / estadísticas | Suscriptores del bus (`bandera`, `entidad-estado`) |
| Contenido adicional | Una carpeta nueva en `pisos/` + su línea en `pisos/catalogo.ts` (A1) |
| Cooperativo | El bus y las banderas ya separan "qué pasó" de "quién lo muestra"; faltaría red (WebRTC) |
| Audio grabado real | **Ya implementado**: una línea en `public/audio/manifiesto.json` por `IdSonido` (reemplaza o suma variantes, con ganancia) |
| Modelos 3D | Muebles: **en marcha** (`mundo/modelos/`, una línea `modelo:` en el mapa; ver «Muebles con modelo realista»). Falta `ia/ModeloEntidad.ts` |

## Multiplataforma

- **Hoy:** cualquier navegador con WebGL 2 (Chrome, Edge, Firefox, Safari 15+), Windows/macOS/Linux/Android/iOS.
- **Publicado:** Vercel ejecuta `npm run build` y sirve `dist/` en `almendros.elmundodemanu.com` (dominio en Hostinger).
- **PC nativo:** Tauri 2 (ejecutable ~10 MB).
- **Móvil nativo:** Capacitor (Android/iOS, con orientación horizontal forzada desde el manifiesto nativo).

## La calle (C4, desde 2026-12-08)

- **Celdas nuevas de la rejilla:** `S` (portal: se pisa; para la vista y el sonido es una puerta que la puerta principal tapa hasta abrirse del todo; ella no entra) y `,` (afuera: no es muro ni transitable; solo el jugador la pisa, `Rejilla.esPisable`). La rejilla no dibuja piso ni techo en `,`.
- **`DefMapa.exterior`** (solo el Piso 1): el edificio visto desde afuera, el hueco de la entrada, las medidas de la calle y los carros. `Nivel` arma un `Exterior` (`mundo/Exterior.ts`): `portal` (jambas y dintel, siempre) y `afuera` (oculto hasta la bandera `visibleCon`; Three compila también lo oculto, así que no hay tirón al abrir).
- **Las piezas** salen de `mundo/ModeloExterior.ts` (fachada por módulos de 2.6 × 2.9 m, calle, vallas, carros, vecinos, faroles) con texturas de lienzo 2D (`render/texturas/TexturasExterior.ts`, guardadas y precalentadas en la carga) y el cielo de `render/CieloExterior.ts`. Desde M32 (2026-12-30), lo pequeño vive en
  `mundo/calle/`: `Postes.ts` (postes, cables y transformador), `Cosas.ts` (lo de la obra, bolsas, hidrante, con sus cajas de choque),
  `Vecinos.ts` (casas con ventanas encendidas y locales), `Piezas.ts` (las formas que comparten) y `LuzPuerta.ts`. Los pintores van en
  `render/texturas/PintorExterior.ts`. **Los letreros y dónde va cada cosa son del mapa del piso** (`avisos`, `tendido`, `cosas`, `cebra`),
  no del motor. El detalle (0, 1 o 2) sale de la calidad con la que se cargó: para ver Baja de verdad hay que recargar.
- **El suelo mojado** (`render/SueloMojado.ts`, M32): un solo material para calzada y andenes que calcula en el shader charcos, huellas, raya,
  cebra, la sombra de los carros y lo que se refleja (luces, fachada, cielo). No hay segunda cámara ni reflejo real. `SalpicadurasLluvia.ts`
  pone los golpes de las gotas (0 / 420 / 900). `empedrar(material)` vuelve escombro el montón del derrumbe.
- **El cielo se dibuja de último,** pegado al fondo, para no pintar lo que las casas van a tapar. En Baja, Three aplica la niebla después del
  tono, así que el velo de polvo del cielo también va después: si no, queda un hueco claro u oscuro en medio del polvo.
- **Los bordes de `smoothstep`, de menor a mayor** (CX-49, CL-09): al revés, GLSL ES no dice qué sale, y un celular puede pintar otra cosa que el PC.
  Para bajar en vez de subir, `1.0 - smoothstep(menor, mayor, x)`. Lo vigila `sombreadores.test.ts` en todo `src`, y `sombreadoresM35.spec.ts` compara
  el cuadro con la expresión de antes.
- **La luz del farol por la puerta** (`mundo/calle/LuzPuerta.ts`, M32): una lámina que suma color en el piso del vestíbulo cuando se abre la
  puerta. Es solo dibujo: no alumbra al jugador ni cuenta para la visibilidad.
- **El aire:** `Exterior` toma la niebla (`FogExp2`) y la luz hemisférica de la escena y las mezcla con las de afuera según la cámara; al ocultarse o al soltar el piso, las devuelve como estaban.
- **El farol** es una lámpara del mapa (`tipo: 'farol'`, con `rot`): su luz sale del pool (cantidad fija de luces), su poste choca (`Lampara.pie`).
- **La lluvia** (`render/LluviaExterior.ts`, desde 2026-12-09): una sola malla de trazos en una caja que sigue a la cámara; cada gota tiene su lugar en el mundo y todo lo calcula el shader. Se descarta detrás de la línea de la fachada (adentro no llueve; desde el vestíbulo se ve por la puerta) y brilla cerca del farol. Gotas por calidad: 700 / 1500 / 2600. Su sonido (`lluvia`) y el de la ciudad lejos (`ciudad`) son bucles del bus de ambiente que suben al salir.
- **El derrumbe** (`mundo/Derrumbe.ts`): armado oculto con el piso; lo empieza el guion. La fachada fija se cambia por piezas (los mismos paneles: `ModeloExterior.panelesFachada`, partidos 2×2 en media y alta, enteros en baja) en UNA `InstancedMesh` con el atlas por instancia (atributo `atlasUv` metido con `onBeforeCompile`). La base cede (0.6 s) y la masa se hunde acelerando (2.2 m/s²), inclinándose hacia la calle; cada pieza se suelta al tocar el montón y cae con cinemática en la CPU (gravedad, aire, rebote, fricción). Detrás, un núcleo oscuro que se hunde; escombros de concreto en cada golpe; un montón (malla de alturas) que crece. Los tiempos de los golpes (`momentoDeCaida`) los comparte el sonido `derrumbe`. Unas 4 llamadas de dibujo más el polvo y los vidrios.
- **Partículas en la GPU** (`render/NubeParticulas.ts`): cuadros instanciados que se mueven solos con la edad (arrastre, gravedad, crecer, aparecer, apagarse); la CPU solo escribe cada una al nacer, en un anillo. Dos usos: el polvo (340 / 680 / 1100 motas según la calidad; en baja más grandes) y los vidrios que revientan. Se iluminan a mano (la luz del aire y la del farol) y llevan la niebla de la escena.
- **El polvo te traga:** `Derrumbe.espesor` (0..1) espesa la niebla de `Exterior` (color de polvo, +0.2 de densidad) y tapa la lluvia y los halos; se asienta sin irse del todo. Ojo con el brillo: el tono del juego aclara mucho lo oscuro, así que el polvo va tan oscuro como la niebla de la calle (más claro, todo se veía crema; más oscuro que la niebla, cada mota era una mancha).
- **`Nivel.ocultarAdentro()`:** al empezar a caer, oculta todo lo de adentro (menos la calle, el farol y las luces del pool) y apaga sus lámparas; `restablecer` lo devuelve.
- **La secuencia** es contenido del Piso 1 (`pisos/piso1/finalCalle.ts`): el golpe en el vidrio, las ventanas que revientan subiendo, el farol (solo mirar y la vista que gira despacio hacia el edificio), el crujido, su grito apagado (`dentroPared`), el derrumbe, el temblor (con "Reducir destellos y sacudidas", al 30 %), la vibración (si está activa), el polvo, el fundido, "Sobreviviste" y la pantalla final. Con "Sin sustos fuertes", su grito suena a un tercio.
- **Sonidos sintetizados nuevos** en `audio/sintesis/RecetasCalle.ts` (para no engordar `RecetasSonidos.ts`): `lluvia`, `ciudad`, `vidrio_golpe`, `vidrios`, `crujido_concreto`, `derrumbe`, `escombros`.
- **Medir:** `MEDIR_DERRUMBE=1 npx playwright test --config pruebas/playwright.config.ts medirDerrumbe` recarga el juego en baja, media y alta, para frente al farol, guarda capturas y anota el tiempo entre fotogramas (en SwiftShader: sirve para comparar, no para el celular).

## El modo creador (solo en desarrollo, 2026-12-10)

Para que el creador pruebe cualquier parte del juego sin jugar todo lo anterior. **No existe en la versión publicada:**
`main.ts` lo importa con `import('./creador/ModoCreador')` dentro de `if (import.meta.env.DEV)`, y Vite quita esa rama
al compilar (comprobado: `dist/` no contiene "Modo creador"; `creador.test.ts` vigila que nadie más lo importe).

- **Se abre con F8** (o el botón "Creador (F8)" abajo a la izquierda, visible en el menú, la pausa y la muerte). Abrirlo
  jugando pausa el juego. Esc o F8 lo cierran.
- **Escenas** (`creador/EscenasCreador.ts`): una por objetivo de cada piso, armadas solo con los datos de los paquetes
  (no nombra pisos ni banderas: lo vigilan `motorSinPisos` y `motorSinContenido`). Los pisos de antes quedan completos
  (`otrosPisos` y `pisosCompletados`); en el piso elegido, la partida se guarda hasta el último punto de control ya
  pasado y lo que viene después se marca **en vivo** al llegar (`vivas`), para que el guion reaccione (así la escena
  "Sal a la calle" abre la puerta y empieza el final). El estado que no es objetivo pero un objetivo arrastra también
  va: pasada la bandera de una `salida`, sus cerraduras quedan abiertas. Elegir una escena la **guarda** (morir o
  "Reintentar" vuelve a ella) y la carga por el mismo camino que "Continuar".
- **Límite conocido:** lo que no es objetivo (una nota leída de paso, una cinta ya oída, el citófono visto) no está en
  la escena; si el guion lo vuelve a contar, es por eso.
- **Herramientas:** "Ella quieta" (sin director ni criatura, se guarda en `creador:quieta`); "Ir a…" (en la pausa) lleva
  a la celda libre más cercana al centro de cada habitación del piso.
- **Marcadores** (`creador:marcadores`, hasta 30): guardan el último punto de control con un nombre.
- **Mi partida:** antes de la primera escena, la partida real se guarda aparte (`creador:respaldo`); "Recuperar mi
  partida" la devuelve.
- Usa partes privadas de `Juego` (`comenzar`, `guardado`, `pausar`) a propósito, para no agrandar `Juego.ts` (700/700).
- **Pruebas:** `creador.test.ts` (7: las escenas en orden, que el guardado las acepte, puntos de control válidos, pisos de
  antes completos, banderas guardadas y en vivo, las cerraduras de la salida, y que solo main.ts lo importe detrás de
  `DEV`) y `creador.spec.ts` (4, caminando: la escena del cuarto sordo del Piso 2 y el camino del 201 al 202, "Ir a…",
  la escena de la calle hasta que el edificio cae, y "Recuperar mi partida").

## La camioneta: el primer modelo 3D del juego (2026-12-11)

Hasta aquí todo el juego era procedural. Los carros de la calle ahora son un **modelo del creador**
(`public/modelos/camioneta.glb`, una sola malla de 10.000 triángulos, sin colores, UV ni normales), cargado con
`GLTFLoader` (`mundo/vehiculos/Camioneta.ts`):

- **Preparación** (una vez, compartida): tamaño real de una camioneta de 7 puestos (4.74 × 1.88 × 1.84 m; la distancia
  entre ejes sale en 2.75 m, como una de verdad), origen en el piso y frente en +Z; las ruedas se encuentran donde la
  malla toca el piso; suavizado de Taubin (alisa las ondas sin encoger, menos en las ruedas) y normales.
- **Pintura por zonas en la GPU**: un `MeshPhysicalMaterial` con `onBeforeCompile`. Cada píxel calcula, con su posición en
  metros en el espacio de la camioneta, si es pintura (el color de cada carro, con barniz), vidrio y parales negros,
  parabrisas, llanta, rin de seis rayos dobles, faros, parrilla de panal, tomas y exploradoras, protector, stops, cromos,
  juntas de puertas, manijas, molduras de los arcos, estribos o la placa amarilla con caracteres inventados. Los bordes
  salen nítidos aunque la malla sea liviana, y cada camioneta es **una sola llamada de dibujo**. Abajo se ensucia (barro)
  y lo que mira al cielo brilla mojado. En calidad baja, sin barniz. Desde M32, en Media y Alta lleva `mojarCarroceria` (cielo reflejado y
  gotas); el barro mojado va siempre.
- **Sin marcas:** ni logo ni nombre de fábrica (`camioneta.test.ts` revisa que ninguna marca aparezca en `src/` ni en
  `public/`).
- **Cómo entra a la calle:** `Exterior` construye primero el carro de cajas de siempre (`construirCarro`) y, cuando el
  modelo llega, lo cambia por la camioneta (`ponerCamioneta`), con el mismo lugar y giro. Si el archivo no carga, quedan
  los de cajas. La caja de choque ya tiene la medida de la camioneta desde el principio.
- **Pruebas:** `camioneta.test.ts` (6: tamaño, ruedas, normales, que la pintura se enganche en el shader de Three, la caja
  de choque, sin marcas) y `creador.spec.ts` (caminando en la calle: las tres son la camioneta, con captura).
- **Para el próximo modelo:** metros, origen en el piso al centro, frente hacia +Z (o decirlo), sin logos. Si trae sus
  propios materiales y UV, conviene usarlos en vez de las zonas.

## Tras los créditos (2026-12-11)

`pisos/piso1/trasLosCreditos.ts`: sobre el negro, después de "Sobreviviste", créditos cortos (dos tarjetas), "Tres días
después", la radio (lluvia y estática; el locutor, un hablante nuevo de `voz/Hablantes.ts`), el silencio, "La misma voz de
la radio" (la voz de ella) y tres golpes dentro de la pared con el ritmo de los del vidrio. `FinalCalle` la programa con su
mismo reloj (`TIEMPOS_FINAL.fin` es ahora el final de esta escena, unos 47 s después de "Sobreviviste"). Con "Sin sustos
fuertes", los golpes más bajos y sin vibrar. Los subtítulos pasan por encima del negro (M30): sin eso, quien
juega leyendo no veía nada de esta escena.

## Muebles con modelo realista y el televisor del 401 (2026-12-23)

Primer paso del sprint «Un apartamento amueblado de verdad» (D-041): el sofá y el televisor de la sala del 401 usan
modelos de Poly Haven (CC0) convertidos con Blender a GLB con materiales PBR y texturas WebP de 1024 (procedencia,
licencia y receta en `herramientas/modelos/LEEME.md`).

- **`mundo/modelos/CatalogoModelos.ts`:** la lista de modelos y su carga bajo demanda (un nivel los pide al armarse).
  Una copia por modelo, compartida por clones; cuenta los usos y libera geometría, materiales y texturas cuando el
  último nivel que lo usaba se destruye (también si se destruye mientras el modelo todavía llega). Si no carga, null.
- **`Mueble.ponerModelo`:** el modelo se escala igual en los tres ejes para caber en el hueco de las piezas
  provisionales que reemplaza, y se centra y se apoya abajo. Las piezas quedan **ocultas pero presentes**: la caja de
  colisión (`Box3.setFromObject`, que no mira la visibilidad) sigue saliendo de ellas, así que es idéntica antes,
  durante y después de la carga, y si la carga falla se ven las piezas. En el televisor, la pieza `base` (el mueble de
  madera) se queda y el modelo reemplaza solo al aparato. Un mueble cubierto no pide modelo. `Nivel.destruir` quita los
  modelos y los suelta al catálogo antes de recorrer su grupo (el recorrido liberaría recursos compartidos).
- **`mundo/Televisor.ts`:** interactuable con su pantalla (un plano curvo sobre el vidrio medido en el modelo; si el
  modelo no carga, sobre la caja provisional), su imagen (`DataTexture` de 96 × 72 con nieve y una franja que baja) y
  su luz (una `FuenteLuz` que reparte el `PoolLuces` junto con las lámparas; solo con más de 2 luces, es decir, no en
  Baja, donde brilla solo el vidrio). Suena con `estatica` y `zumbido` sintetizados. E lo apaga; vuelve a encenderse
  solo, a los 45–110 s, cuando su pantalla no está a la vista. Con ella a menos de 5 m (con cuerpo o en las paredes) la
  imagen se rasga, aparece una silueta en la nieve y crujen chasquidos. **No** emite `ruido` para la criatura y no se
  guarda (al cargar vuelve encendido). El brillo cambia sin saltos (la prueba exige menos de 2,5 unidades de brillo por segundo); con
  «Reducir destellos» casi no cambia y la imagen se refresca a 4 cuadros por segundo.
- **Pruebas:** `apartamento401.spec.ts` (caminando: modelos cargados, colisión idéntica con y sin modelo, choque contra
  el sofá y el televisor, puertas del fondo, entrada y salida; el ciclo del televisor; y el respaldo sin modelos).
  `herramientas/medir401.mjs` repite la medición de rendimiento y las capturas del antes y el después.

### El 401 completo (M16, 2026-12-23)

- **Muebles nuevos** (`TipoMueble`): `camaGotica`, `mesaComedor`, `reloj`, `sillaRuedas`, `grabadora` y `ratonera`. Sus
  piezas provisionales miden exactamente lo que su modelo, así que el modelo entra a **escala 1** (no se deforma) y la
  colisión es la del mueble real. `DefMueble.altura` sube lo que va encima de otro mueble (la grabadora, sobre el
  mantel a 0,81 m, medido con rayos).
- **La colisión se mide solo con las piezas** (`Mueble.recalcularCaja` recorre los hijos menos el modelo). Antes se
  medía todo el grupo: con un giro que no es recto (la silla de ruedas, a 165°), la caja del modelo sobresalía y la
  colisión cambiaba al cargarlo.
- **Sin tirón al aparecer:** `Nivel` no pone el modelo en cuanto llega. Lo encola y, uno por fotograma, sube sus
  texturas (`initTexture`) y compila sus sombreadores con las luces de la escena (`compileAsync`); recién entonces lo
  pone. Sin contexto de juego (el menú), espera.
- **`mundo/Reloj.ts`:** el reloj de pie. Agujas del modelo (nodos con nombre, `MODELOS.reloj_pie_01.agujas`), que giran
  con la hora; un péndulo de segundos que se ve por una ventanita redonda en la puerta del tronco (el modelo es de
  madera maciza), tic-tac espacial (`tictac`) y una campanada sorda en punto (`campanada`). A veces se detiene: más
  seguido con ella a menos de 7 m, pero también sin ella. El péndulo queda quieto a un lado y calla, y vuelve a andar
  cuando no se lo mira, a veces marcando las once. E lo mira, con un subtítulo. No emite `ruido`, no se guarda, no se
  mueve y no cambia de brillo. Tiene `detener()` y `reanudar()` para eventos futuros.
- **El televisor no es un detector** (decisión del creador, M16). La señal es la cercanía multiplicada por cuánto se
  mueve ella y por una recepción que cambia cada 2–6 s y a veces se corta (hasta 4 s). Se suman alteraciones sueltas:
  los ruidos dentro de los muros a menos de 8 m (de ella o del director) la alteran el 55 % de las veces, y cada
  70–180 s se altera sin nadie cerca. La silueta sale siempre en el centro: nunca dice dónde está ella.
- **Sonidos nuevos** (`RecetasSonidos.ts`):
  - `estatica_tv`: la estática del televisor, ancha, sin 60 Hz y con el pitido del tubo. La grabadora la nombra
    «Estática de televisor», distinta de la de la radio.
  - `tictac` y `campanada`: la grabadora solo nombra la campanada, porque el tic-tac llenaría la transcripción.
- **Pruebas:** `apartamento401.spec.ts` pasa a 4 recorridos:
  - los ocho modelos, a escala 1, con la colisión idéntica;
  - el televisor, con la recepción cortada y la alteración sin nadie cerca;
  - las pilas, la radio y el reloj (anda, se detiene, vuelve);
  - el respaldo sin modelos, con el reloj andando.

### El 401 antiguo: realismo ambiental (M17, 2026-12-23)

El 401 pasa a ser la referencia visual y técnica para los demás pisos.

- **`DefHabitacion.antiguo`:** un cuarto de apartamento viejo y abandonado. `ConstructorGeometria` le da materiales con
  texturas reales: `paredPapelViejo` (papel de colgadura sobre revoque y ladrillo), `pisoBaldosa` (baldosa de granito),
  `paredAzulejoRoto` (muros y piso del baño) y `techoViejo`. Lo que no tiene versión vieja queda igual. Cada plano de
  muro corre la textura (u y v) para que dos paredes no muestren lo mismo. El acabado acústico sigue siendo `pared` y
  `piso`: la sala y el dormitorio del 401 pasan de `parque` a `granito` (pasos de piedra; su factor de ruido baja de
  1.1 a 1.0).
- **Texturas reales** (`render/texturas/TexturasFoto.ts`): derivadas de originales CC0 de ambientCG (procedencia en
  `herramientas/texturas/LEEME.md`). El catálogo es como el de modelos:
  - se piden al armar el piso y se cuentan los usos;
  - las tres imágenes de un conjunto llegan o no llega ninguna, y se validan al decodificar;
  - con el último uso se liberan, y sus ImageBitmap se cierran una vez.
  - Una textura soltada (foto o de un modelo) pasa por `olvidarTextura()`: `dispose()` y versión en 0. El material
    de profundidad de las sombras de three es compartido y conserva el último `map`; sin esto, al primer pase de
    sombras del piso nuevo volvía a subir la imagen ya cerrada (0 × 0) y quedaba huérfana en la GPU.
  Tamaños: Baja usa color 512, relieve y rugosidad 256. Media y Ultra usan color 1024, relieve 512 y rugosidad 256.
- **Sin recompilar:** los materiales nacen con la textura procedural en las mismas ranuras. `BibliotecaMateriales
  .aplicarFoto` solo cambia texturas, así que el programa de sombreado es el mismo. Mientras llegan, o si no llegan, se
  ven las procedurales. `mundo/AcabadosAntiguos.ts` sube una textura por fotograma (nunca en el mismo que un modelo)
  y, con el conjunto arriba, lo pone. Al destruir el nivel devuelve las procedurales y suelta todo.
- **Variación en el mundo:** un ruido de 1 a 3 m aclara y oscurece el color de los cuatro materiales, para que la
  repetición no se lea. Es un solo programa (`customProgramCacheKey`).
- **Desgaste** (`mundo/Desgaste.ts`): una malla y una llamada de dibujo para todo el piso. Se multiplica sobre lo
  dibujado (`BibliotecaMateriales.suciedad`), así que solo oscurece. Incluye:
  - polvo y sombra en las uniones piso-muro y muro-techo y en los rincones, que hacen de oclusión de contacto en las
    calidades sin SSAO;
  - la sombra bajo cada mueble fijo;
  - el hollín sobre cada bombillo;
  - las marcas del mapa (`DefMapa.marcas`: goteras, chorreos, humedad que sube, grietas, moho, desprendimientos). Los
    desprendimientos van puestos a mano: un hueco que se repite cada 2 m se lee como estampado.
  Un atlas de 4 × 3 celdas.
- **Lo eléctrico** (`mundo/DetallesElectricos.ts`, `DefMapa.electricos`): interruptores, tomas de patas planas con
  tierra, canaletas por fuera del muro y cables. Son cajas con color por vértice en una malla y una llamada, sin
  colisión. Además, cada bombillo trae su roseta en el techo (`Lampara`).
- **Arreglos de los hallazgos de Codex:**
  - CX-09: el catálogo de modelos cierra los ImageBitmap una vez, solo con el último dueño.
  - CX-10: un GLB con una textura que no se decodifica no reemplaza al mueble provisional.
  - CX-11: la silueta del televisor estaba de cabeza; la fila 0 de la DataTexture es la de abajo.
  - El televisor ya no suena al preparar el fondo del menú (`restablecer` lo enciende sin contexto).
- **Pruebas:** `realismo401.spec.ts`, con 5 recorridos:
  - la silueta y el menú callado;
  - las imágenes cerradas al cambiar de piso, con la memoria estable en 3 vueltas;
  - la textura rota;
  - los acabados (texturas puestas sin compilar, dos mallas, recorrido completo, frase libre, materiales devueltos);
  - el respaldo sin red.

### Consolidación del 401 y optimización (M18, 2026-12-23)

- **Preparar modelos** (`mundo/PreparadorModelos.ts`, antes dentro de `Nivel`): cada modelo que llega sube sus
  texturas de a una, compila, se pone en su mueble y se dibuja una vez aunque no esté a la vista (sube la geometría y
  las sombras). Es **un paso por fotograma dibujado** (`webgl.info.render.frame`), no por paso de simulación (CX-13).
  Si algo falla en cualquier paso, el modelo se descarta y el mueble queda con sus piezas (CX-12). Las texturas de los
  muros comparten ese turno.
- **`Renderizador.compilar`** restaura el destino de dibujo con `try/finally` y rechaza la promesa en lugar de lanzar.
  `precalentar` (durante la carga) compila y dibuja la escena entera una vez.
- **Encaje** (CX-14): `Mueble.ponerModelo` mete el modelo en un grupo `encaje` que lleva la escala y la posición. La raíz
  del archivo no se toca. `Mueble.modelo` es ese grupo.
- **`eventosSueltos`** en `Reloj` y `Televisor`: en `false` no pasa nada al azar. Es para las pruebas.
- **No dibujar lo que no se ve** (`mundo/CuartosConectados.ts`): una inundación por la rejilla desde la celda de la
  cámara, que se detiene en las puertas cerradas del todo (`Puerta.hermetica`). Lo que no se alcanza (muebles, puertas,
  lámparas, objetos, el ascensor, la escalera) sale de la capa 0 de three. No toca `visible`, que es de los sustos, el
  director y las colisiones. Vale para todos los pisos. En el menú y la introducción se dibuja todo.
- **Luz que atraviesa muros:** las luces del pool no tienen sombras. En los cuartos `antiguo`, una fuente sin camino
  hasta la cámara se apaga despacio (la roja de la escalera teñía la sala). En los demás cuartos queda como estaba.
- **`DefHabitacion.claridad`** (`mundo/ClaridadCuartos.ts`): multiplica la luz ambiente mientras el jugador está en ese
  cuarto, con transición, y la devuelve al salir. Para cuartos sin lámpara.
- **`DefHabitacion.ruidoPasos`:** cuánto oye ella los pasos, aparte de cómo suenan. La sala y el dormitorio del 401 usan
  1.1: suenan a granito y se oyen como el parqué de antes.
- **Baño** (`mundo/Sanitarios.ts`): tina, inodoro, lavamanos y espejo hechos por código (anillos de superelipse apilados,
  mugre y óxido por vértice), y las tuberías del mapa (`DefMapa.tuberias`). Dos materiales compartidos (`loza`,
  `herraje`) y el del espejo. La tina nueva también sale en los pisos 2 y 3. `mundo/LlaveGoteando.ts`: la gotera de la
  tina, que se cierra con E y vuelve; no hace ruido para ella ni se guarda.
- **Adornos** (`mundo/DecoracionCasa.ts`, `render/texturas/TexturasCasa.ts`, `DefMapa.adornos`): cuadros, fotos,
  almanaque, crucifijo, repisa, tapete, periódicos. Un atlas dibujado por código y **una** llamada de dibujo.
- **Puertas y marcos** (todos los pisos): hoja de seis tableros hundidos (`mundo/HojaPuerta.ts`, con las mismas medidas
  exteriores), bisagras en una malla y un herraje compartido (de 8 llamadas por puerta a 3); marco con cordón, cornisa y
  taco. Sin cambios de colisión.
- **Marcas:** el atlas estrena dibujos de grietas, goteras y moho, con dos variantes de grieta y de gotera, y cada marca
  se espeja según dónde está.
- **Azar aparte** (`azarDecorado`, `utilidades/Aleatorio.ts`): lo que solo decora (reloj, televisor, llave) no usa
  `Math.random`. Así no corre la secuencia del director, que `directorNormal` compara con semilla. Un objeto decorativo
  nuevo debe usar este.
- **Pruebas:** `consolidacion401.spec.ts` (6 recorridos). La del descarte compara la imagen píxel a píxel con y sin él.

### Ampliación del realismo: sábanas, 402 y Android (M19, 2026-12-24)

- **Sábanas** (`mundo/Sabanas.ts`): la tela sigue los bultos del mueble que hay debajo (`FORMAS`), dobla en el borde y
  cuelga con pliegues que se abren al bajar. Polvo, manchas, ruedo sucio y sombra del pliegue van en el color de cada
  vértice, con un solo material (`sabana`). `HUELLAS` guarda la caja exacta de la tela anterior: de ahí sale la colisión,
  que no cambió. Sirven para todo mueble con `cubierto`, en cualquier piso. En Baja llevan menos vértices.
- **`ClaridadCuartos`:** la transición es proporcional (en logaritmos), pareja para el ojo. En el vano de una puerta se
  mantiene la claridad que traía; antes bajaba a 1 y volvía a subir.
- **`CuartosConectados`:** la firma de los muebles movibles usa décimas de metro y el giro. Antes redondeaba a metros, y
  algo movido medio metro podía quedar mal clasificado. El descarte solo quita el dibujo: simulación, audio, colisiones
  e interacción siguen, y la criatura no pasa por él (está fuera del grupo del nivel).
- **Objetos curiosos** (`mundo/ObjetosCuriosos.ts`): `InterruptorViejo` (cada `interruptor` de `electricos`; `dice` es su
  frase) y `FotoVolteable` (un adorno `fotoFamilia` con `volteable`). Solo se enfocan a menos de 1,45 m, no hacen ruido
  para ella, no se guardan y usan `azarDecorado`.
- **El 402:** `antiguo` con `tono: 'frio'`, que cambia papel, pintura y parqué por versiones frías de las mismas texturas
  (`paredPapelFrio`, `paredPinturaVieja`, `pisoParqueViejo`; nada nuevo en memoria). El acabado acústico no cambia.
  Adornos nuevos en el mismo atlas: marcos vacíos, dos dibujos, cobija, carrito, botellas y pasador.
- **`mundo/RumorVecinos.ts`** (`DefMapa.rumor`): el televisor de los vecinos detrás del muro. Suena solo dentro de su
  apartamento, calla al grabar y no vuelve después de medir (`termina`). No hace ruido para ella.
- **Silla y mesita** (`Muebles.ts`): con espaldar de tablas, cajón y patas, en una sola malla y con la misma caja.
- **`window.__juego` en el modo `medicion`** (`main.ts`): lo usa la copia de prueba de Android. No existe en producción.
- **Android de prueba** (`herramientas/android/`, ver su LEEME): compila una copia con otro identificador en la carpeta
  temporal y la mide por el cable. No cambia `android/`, las dependencias ni la firma.
- **Pruebas:** `ampliacion401.spec.ts` (4) y `apartamento402.spec.ts` (2).

### Carga, eco, cambio de piso y lo nuevo del 402 (M20, 2026-12-24)

- **El taller** (`src/taller/`): los trabajos pesados de la carga (texturas, sonidos, ecos, letreros, rastros, la calle)
  corren en hasta 4 Web Workers. `Trabajos.ts` es la lista: cada trabajo se pide con datos y devuelve números, sin three ni
  DOM. **Nada depende de los obreros:** si no existen, fallan o callan 25 s, el mismo código corre en el hilo principal.
  Para añadir uno: el pintor en un archivo sin three, un caso en `hacerTrabajo` y `taller.pedir`.
- **`nucleo/EtapasCarga.ts`:** mide la carga real (`performance.measure`, `carga:*`) y mueve la barra con el avance real.
  A los 20 s a la vista sin avanzar aparece «Volver a cargar» (`main.ts`). Las esperas que podían ser eternas (la pantalla
  de inicio nativa, las grabaciones, el fotograma de la app oculta) tienen límite.
- **Eco** (`audio/Reverberacion.ts`): un convolver por espacio, listo desde la carga. Cruzar una puerta solo mueve
  ganancias. **No asignar `convolver.buffer` durante la partida:** calcula en el hilo principal.
- **Cambio de piso** (`render/EstrenoPorTandas.ts`): el piso nuevo se arma entero, se piden todos sus programas a la vez
  (espera máxima de 1,8 s) y se DIBUJA por tandas, detrás del negro y solo lo que está a la vista. `ViajeEscalera` no
  devuelve el control hasta un dibujo completo; a los 6 s deja las tandas y lo pide entero (CX-19). Esconde solo durante el dibujo: `visible` no cambia para el resto
  del juego.
- **Los lienzos 2D de la carga, siempre por software** (`LienzoSuelto.ts`, M21). Acelerados y leídos de vuelta dejaban lento
  el proceso gráfico de la WebView en el emulador de Android para toda la sesión (en el Realme C55 no se notó). Un pintor nuevo debe usar `crearLienzoSuelto`.
- **Refugio y escondite** (prototipo E1, M21). `jugador/Refugio.ts` es el contrato: si `Jugador.refugio` existe, él decide la
  cámara, `SistemaInteraccion` solo ofrece su acción y `Percepcion` multiplica por `tapado` lo que hace el jugador. Con
  `refugio = null` todo es como antes. `teletransportar` y `colocarEnEscalera` lo sueltan, así que cargar, morir o cambiar de
  piso nunca dejan a nadie adentro, y no se guarda. `Nivel` crea los escondites solo con `CON_NOVEDADES` y un mueble con
  `escondite` en su mapa, y no entran en `dist`. La posición del jugador sigue siendo real (el centro del mueble). Desde M39 son
  tres y la criatura los ronda: ver «Sobrevivir a oscuras (M39)».
- **Fallo permanente** (M21, CX-18): tras 8 fotogramas fallidos seguidos, `BucleJuego` se detiene y `nucleo/Rescate.ts`
  lo dice con HTML, sin WebGL. Se conecta en `main.ts`.
- **Resolución dinámica** (`render/ResolucionDinamica.ts`): decide con la mediana de 2 s, deshace una bajada que no ayudó
  y espera cada vez más antes de reintentar. `Renderizador.escalaResolucion` es la real; `resolucionDinamica`, el margen
  que mira `GestorCalidad`.
- **`limitarFps`** (Ajustes, apagado): 30 cuadros por segundo. El tiempo del juego no cambia (`RitmoFotogramas.ts`).
- **Si algo falla al subir a la GPU** (CX-15): `AcabadosAntiguos` y `PreparadorModelos` descartan ese conjunto o ese modelo,
  lo sueltan una vez y dejan lo procedural. `BucleJuego` pide el siguiente fotograma aunque uno lance una excepción; el
  error sale igual en la consola.
- **`OpcionesSonido.decorativo`** (CX-14): la variante y el tono salen de `azarDecorado`. Lo usan los sonidos de objetos y
  de ambiente. Los del director y la criatura siguen con `Math.random` a propósito: la referencia con semilla depende de su
  orden. Todo sonido decorativo nuevo debe llevarlo.
- **`mundo/EscuchaMuro.ts`** (`DefMapa.escucha`): el enigma de oído. Pegar la grabadora al muro, oír grupos de golpes y
  contestarlos en otro muro. Solo deja la bandera `escucha:<id>`, que **ninguna regla, puerta ni objetivo debe leer**. No
  hace ruido para ella, calla al medir y desaparece después de `termina`. Los grupos también salen en subtítulos y los
  golpes mueven una lasca.
- **`mundo/FiguraInquieta.ts`** (`DefMueble.sitios`): un mueble que cambia entre sitios del mapa cuando nadie lo mira: tuvo
  que verse de cerca y con luz, estar fuera de la vista 1,2 s y a más de 2,4 m; de 75 a 170 s entre cambios, máximo tres.
  Es un mueble, no la criatura: no pasa por el director ni usa su azar.
- **Pruebas:** `robustezM20.spec.ts` (6) y `muro402.spec.ts` (3). La del televisor (`apartamento401`) ya no depende de que
  no haya ruidos en los muros: los observa y mide cuando hay calma.

### Sonido y voces (M22, 2026-12-25)

- **`audio/FuenteSonido.ts`:** un sonido nace con su posición y sus muros ya puestos (`trayecto`); lo que cambia después se
  suaviza. Mientras se apaga, nada le cambia el volumen. El envío al eco baja con la distancia, menos que lo directo.
- **`audio/Salida.ts`:** lo último antes del parlante: compresor, limitador, techo suave y compuerta. La salida no pasa de
  0,98. `MotorAudio.suspender` funde 50 ms antes de detener el reloj.
- **`audio/Propagacion.ts`:** lo que suena en otro cuarto entra por la puerta abierta si así pierde menos que por el muro.
  **Solo cambia lo que oye el jugador:** la criatura usa `ia/Percepcion.ts`, que no lo consulta. La conecta
  `MezclaFotograma`. Lo de `dentroPared` y lo de otra planta siguen en línea recta.
- **Buses:** cada uno manda su propia señal al eco, así que los volúmenes y los silencios también lo afectan. `dialogo` es
  el de las voces grabadas. `fijarHablando` aparta lo demás mientras alguien habla. Tope de 32 fuentes a la vez.
- **`Puerta.cerrar()` devuelve los segundos hasta tocar el marco:** el golpe se agenda para ese instante. El ruido para la
  criatura sigue saliendo al empujarla.
- **Pisadas:** el jugador cuenta pasos (`Jugador.marcha`), no metros. **No volver a dividir una distancia acumulada entre
  una zancada que cambia:** eso dejaba mudas las carreras. Las piernas de la criatura siguen la misma cuenta que su sonido.
- **Voces grabadas** (`voz/VocesGrabadas.ts`): si la línea está en `public/voces/manifiesto.json`, suena la grabación; si
  no, la voz del dispositivo; si no, el subtítulo. Se reconoce por el texto español exacto. `voz/Tratamiento.ts` le pone el
  aparato (cinta, citófono, radio, pared, Ella imitando) una vez, al decodificar: después es un sonido más del motor, con
  posición, muros y pausa. Los bytes se traen de a uno; se guardan cuatro decodificadas.
- **Agregar una voz no toca código:** `docs/voces/guion.json` es la fuente, `node herramientas/voces.mjs` arma el manifiesto
  y [GUION-DE-VOCES](voces/GUION-DE-VOCES.md) dice qué grabar. F8, «Voces», las hace sonar.
- El evento `subtitulo` acepta `posicion`: de dónde sale la voz.
- **Pruebas:** `audioM22.spec.ts` (9).

### Teléfono, ecos y documentos hablados (M23, 2026-12-25)

- **`mundo/Telefono.ts`** (`DefMueble.telefono`): el aparato. Timbra, se contesta, se cuelga y se hace sonar solo. Cada
  timbrazo emite un `ruido` del entorno de 0,8 con causa `telefono`, igual que el citófono: la criatura lo oye con sus reglas
  de siempre. Contestar, irse o ignorarlo siempre se puede. No se guarda.
- **`pisos/piso4/llamadas.ts`:** quién llama y qué dice. La primera llamada llega después de leer la nota del estudio, lejos
  del teléfono y con ella en las paredes; si no se contesta, insiste una vez. **Ninguna regla, puerta ni objetivo debe leer
  sus banderas.** Al medir el 402 el teléfono se calla: su timbre la ocuparía y ella no llegaría al clímax.
- **`narrativa/Ecos.ts`:** frases que una pared repite una sola vez, cuando el jugador lleva un rato en un lugar en calma. Cada
  guion declara las suyas. No hacen ruido para ella ni suenan mientras está afuera.
- **Documentos hablados:** el lector muestra «Escuchar» si la página contiene una línea marcada `lectura` en el manifiesto y
  grabada en el idioma del jugador. Nunca suena sola.
- **Muestras de efectos** (`public/audio/manifiesto.json`): `sumar` las agrega a las variantes sintetizadas y `reemplazar` las
  sustituye. Solo se suma a sonidos que ya tenían más de una variante: si no, cambia el orden del azar del director.
- **`creador/PanelSonidos.ts`** (solo desarrollo): compara cada voz y efecto con el banco original y deja elegir cuál suena
  en la partida.
- **Pruebas:** `telefono401.spec.ts` (7) y, en `escondite402.spec.ts`, tres de CX-22 a CX-25.

### El edificio recuerda (M24, 2026-12-25)

- **`mundo/recuerdos/`:** un archivo por acontecimiento y `Recuerdos.ts`, que los reparte. Qué dicen y dónde ocurren está en el
  mapa del piso (`DefRecuerdos`), no en el motor.
- **Cuándo pueden ocurrir** (`Calma`): ella dentro de las paredes, sin medir, sin escondite, sin teléfono y sin escena del guion.
  Entre uno y otro pasa un rato. Lo que cambia a escondidas pregunta a `Mirada.ts` si el jugador podría verlo.
- **Banderas `recuerdo:…`:** guardan lo que ya pasó. **Ningún objetivo, puerta ni guion debe leerlas.**
- **Azar:** solo `aleatorioDecorado`. **No crear objetos ni texturas de three a media partida:** cada uno gasta números del azar
  de las reglas para su identificador. La foto usa una sola textura, hecha al cargar, que se repinta.
- **La cinta hace ruido de verdad** (como la radio), y se puede parar.
- **`ia/GestosEntidad.ts`:** las posturas de la criatura como funciones puras. Solo cambian el dibujo: ni la velocidad, ni el
  alcance, ni lo que oye. Al agacharse, la flexión de las rodillas sale de cuánto baja la cadera: así los pies no se despegan.
- **`tono: 'humo'`** en una zona: papel amarillento de fumador. Es del 403.
- **Modo creador:** `PanelRecuerdos.ts` (acontecimientos y maniquí de gestos) y `MusicaDemo.ts` (música). No van en producción.
- **Pruebas:** `recuerdos.spec.ts` (6) y `apartamento403.spec.ts` (1).

### No estás solo (M25, 2026-12-26)

- **Quién va primero:** la escena del guion, la medición, el teléfono, la cinta o la caja de música y, al final, los comentarios y
  los acontecimientos. Cada mapa lista sus escenas (`DefMapa.escenas`: la bandera que la abre y la que la cierra). **Nadie lleva una
  lista propia:** todos preguntan a `Nivel.enEscena` y a `Nivel.ocupado`.
- **Zonas cerradas (B3):** `DefMapa.zonasCerradas` dice qué cuartos siguen cerrados y con qué puerta. Se abren con esa puerta, no con
  una bandera. Son tres preguntas distintas, y cada una tiene un solo sitio:
  - *Aparecer:* `Entidad.manifestar` devuelve `false` si ahí no puede estar, y quien la llama **no sigue con lo suyo**.
    `salvo` nombra las escenas que sí pueden ponerla adentro.
  - *Pasar:* `Nivel.costoCriatura` da infinito en una puerta con llave, y cada paso se vuelve a comprobar: un camino viejo no vale.
  - *Llegar:* `Entidad.acercarse` la deja lo más cerca posible, del otro lado. Si no puede entrar, a los 9 s se rinde.
- **La mirilla** (`DefPuerta.mirilla`, `mundo/Mirilla.ts`, `render/Lente.ts`): es un `Refugio`, como el escondite, pero no tapa nada.
  El cuerpo sigue detrás de la puerta; la cámara pasa al otro lado y la lente curva la imagen. La linterna alumbra por debajo de la
  puerta (`Refugio.rendija`) con la misma luz de siempre. Lo que ocurre ahí es de `mundo/recuerdos/DetrasDeLaPuerta.ts`. **A ella solo
  se la ve si de verdad está en ese pasillo.**
- **El ritmo** (`director/Ritmo.ts`): un solo reloj para los recuerdos y los ecos. Después de cada uno hay de 22 a 45 s de silencio
  sin eventos del director, y una pausa irregular de 75 a 330 s hasta el siguiente. En ese silencio ella se queda quieta en el muro
  si no ha oído nada (`EstadoParedes`). **El silencio no protege:** un ruido o una medición lo rompen, y puede salir igual. Lo que
  contesta a algo que hace el jugador (el espejo) y lo que ocurre una sola vez (la caída) no espera la pausa, pero sí el silencio
  (`Calma.puedeContestar`). El teléfono es una escena: puede sonar.
- **La canica y la caja de música** (`CanicaQueVuelve.ts`, `CajaDeMusica.ts`): solo hace ruido de verdad lo que el jugador pone a
  sonar. Lo que ocurre solo es ambiente y no la atrae.
- **Las estrellas del techo** (`EstrellasTecho.ts`) guardan la luz de la linterna. Son un solo dibujo y no alumbran.
- **Créditos:** `config/Creditos.ts` y `public/licencias.html`. Una pieza de terceros nueva se agrega en los dos.
- **Pruebas:** `zonasCerradas.spec.ts` (6), `mirilla.spec.ts` (7), `cuarto302.spec.ts` (5) y cuatro más en `recuerdos.spec.ts`.
  Las de la mirilla fijan la calidad: en Auto puede bajar a mitad de una prueba. En `ritmoPiso4.spec.ts` cada prueba abre su
  propia partida: ya no dependen del orden.

### Los secretos de Los Almendros (M26, 2026-12-26)

- **Documentos que se siguen escribiendo** (`narrativa/Renglones.ts`): un documento puede tener `renglones`, cada uno con la bandera
  que lo hace aparecer. Las banderas de una partida ya están en el orden en que ocurrieron, y ese es el orden en que se leen. No se
  guarda nada nuevo. El lector pone cada pedazo en su nodo, para que se traduzca por separado.
- **La hora pendiente** (`mundo/recuerdos/HoraPendiente.ts`, `DefRecuerdos.hora`): un reloj sin cuerda y un televisor. Cede el paso a
  escenas, medición y teléfono, y mientras da la hora ocupa el turno (`sonando`). Las campanadas son ruido de verdad.
- **Un televisor a todo volumen** (`causa: 'televisor'`) ocupa a la criatura como un timbre (`ia/Memoria.ts`). Es la misma regla, con
  un sonido más. El murmullo de siempre no.
- **Un ruido ajeno en un encuentro** (`EstadoInvestigando.distraida`): va hacia él y no empieza otro encuentro hasta alejarse, llegar o
  volver a atender al jugador. Antes empezaba otro en el mismo instante y no se iba.
- **B4** (`ia/Acercamiento.ts`): en una retirada solo cuenta lo que se acerca **ella**, no lo que se acerca el jugador. Presupuesto de
  0,30 m con tolerancia de 0,001 m, para toda la retirada.
- **B5** (`director/Visibilidad.podriaVerse`): antes de desaparecer pregunta si el jugador **podría** verla desde donde está, contando
  puertas entreabiertas, la mirilla y la lente. En la duda, espera. Las excepciones son del guion y están escritas en su sitio.
- **Quien habla** (CX-33): si una voz protegida está sonando, el teléfono espera; si algo corta una voz, avisa (`voz-cortada`).
- **La mirilla** (CX-34): se siente mirada solo si su cuerpo cae dentro del círculo que se ve, no de la pantalla.
- **`tono: 'rosa'`** y la lámpara **`veladora`**: papel viejo y una vela que tiembla. La luz no cambia la dificultad: ella es ciega.
- **Pruebas:** `cuentas301.spec.ts` (6), `retirada.spec.ts` (5) y casos nuevos en `telefono401.spec.ts` y `mirilla.spec.ts`; unitarias en
  `renglones.test.ts`, `retiradaSinSalida.test.ts` y `progresoYMemoria.test.ts`.

### El edificio responde (M27, 2026-12-27)

- **Golpear** (`interaccion/Golpear.ts` y `Superficie.ts`): un interactuable más, el último de la fila. Se ofrece cuando no hay nada que
  usar enfrente, así que no hizo falta otra tecla. `superficieEnfrente` dice de qué está hecho lo que tengo delante; todo sale del
  mapa. Es un ruido **del jugador** (`CONFIG.ruido.golpe`), con la percepción de siempre: la trae, no la distrae. El letrero solo
  aparece donde golpear significa algo (`Recuerdos.esperaGolpe`).
- **El coro** (`pisos/coro.ts`): cómo golpea cada quien y su bandera, una sola vez para los cuatro mapas. `VozDelMuro` (en cada piso),
  `ElTubo` y `VanBajando` (solo en el 1) y `AlgoContesta` (cualquier muro) son recuerdos como los demás.
- **Lo que cruza de un piso a otro:** `Progreso.pasoAlgunaVez(bandera)` pregunta también en los pisos ya dejados, que la partida guarda
  desde antes. **No hubo que cambiar el guardado** (sigue en la v8). Una bandera que cruza no puede repetir nombre: `coro:…`.
- **Quién va primero** (`mundo/recuerdos/Turno.ts`, CX-35): una sola pregunta para todo lo que suena por gusto, y se hace **en cada
  fotograma**, no solo al empezar.
- **¿Podría verse?** (`director/Visibilidad.ts`): `podriaVerse` mira en cada esquina de lo que tapa, no cada tantos centímetros.
  `suCuerpoPodriaVerse` (CX-36) pregunta por su cuerpo como está. La retirada usa la segunda solo cuando la primera no alcanza.
- **Sitios de paso** (`mundo/SitiosDePaso.ts`, B6): dónde no se queda ella por su cuenta. **Destino prohibido no es tránsito
  prohibido:** `Nivel.dePaso.estorba` solo lo consulta quien elige dónde quedarse.
- **Holgura** (`mundo/Holgura.ts`, B7): el punto de paso de cada celda y lo que cuesta cruzarla con muebles. Suma costo, nunca cierra.
  Si un mueble se mueve (`Mueble.alMoverse`), se vuelve a calcular lo suyo.
- **Muebles que se abren** (`mundo/PartesDeMueble.ts`): el catálogo de modelos dice qué piezas se mueven (`DefModelo.partes`) y el mapa,
  qué dicen (`DefMueble.partes`). La colisión no cambia y no hay física: la hoja cede si uno la empuja.
- **Colchones** (`mundo/Colchones.ts`): el forro del 202 y del archivo del 201 es geometría, unida en pocas mallas. Los huecos y el
  ladrillo a la vista salen del mapa.
- **Pruebas:** `coro.spec.ts`, `muebles.spec.ts`, `cuerpo.spec.ts` y casos nuevos en `retirada.spec.ts` y `cuentas301.spec.ts`;
  unitarias en `coro.test.ts`, `holgura.test.ts` y `retiradaSinSalida.test.ts`.

### Los últimos habitantes (M28, 2026-12-28)

- **Ruido de mano** (`Ruido.mano`, CX-38): puertas, muebles, palancas y tramos avisan que el ruido lo hizo una mano. Investigando, ella
  da una sola gracia por acercamiento: el primer toque a su lado la pone alerta y el segundo es la persona (`EstadoInvestigando`). Lo
  que suena solo (radio, teléfono, citófono) no lleva mano y sigue siendo señuelo.
- **El tubo pregunta en vivo** (`VanBajando`, CX-37): quién falta por bajar se calcula al momento, no al cargar el piso.
- **Callar la radio** (`ia/estados/ApagarRadio.ts`): acercarse, escuchar, estirar la mano y quedarse oyendo. Es un tramo de investigar,
  no un estado aparte: cualquier cosa que ya interrumpía a investigar lo interrumpe. El brazo (`ModeloEntidad`) llega por dos puntos
  de paso para no cruzar la mesa.
- **Piezas de mueble** (`PartesDeMueble.ts`): además de cajones y hojas, **ruedas** y **palancas**. `detrasDe` pide otra pieza abierta;
  `despierta` hace alumbrar un momento lámparas muertas. Los letreros son del catálogo de modelos.
- **Un interruptor puede servir** (`DefElectrico.prende`): apaga y prende esa lámpara.
- **La puerta principal** (`ModeloPuertaPrincipal.ts`) es solo dibujo: colisión, tiempos y banderas siguen en `PuertaPrincipal.ts`.
- **El último turno** (`recuerdos/UltimoTurno.ts`, datos en `pisos/piso1/turno.ts`): un recuerdo que también se usa con la mano. La
  bandera se marca al terminar la firma; lo que se oye después se puede interrumpir sin perderla. Entregar el turno guarda la partida
  (`puntosControl`). Los renglones `fijo` no dependen del orden en que ocurrieron las cosas (`Renglones.ts`).
- **Sitios de paso** (B6): se miden donde ella de verdad se queda de pie (`Holgura.paso`), además del centro de la celda.
- **Pruebas:** `porteriaM28.spec.ts`, `inquilinoM28.spec.ts` y un caso nuevo en `coro.spec.ts`.

### El sonido del miedo (M29, 2026-12-29)

- **El gesto** (`interaccion/Gesto.ts`, CX-39): cada pulsación lleva un número, y todos los ruidos que salgan de ella, el mismo
  (`Ruido.mano`). Quien escucha de cerca cuenta gestos, no sonidos: la chispa del breaker suena y se percibe igual, pero no es otra mano.
- **El interruptor lee la lámpara** (`ObjetosCuriosos.InterruptorViejo`, CX-40): no guarda si está prendida; lo mira al usarlo.
- **El audio se recupera solo** (`audio/VigiaAudio.ts`): vigila el estado del contexto y que su reloj avance. Si el sistema lo corta,
  reintenta; si no puede, una sola pausa con aviso y el siguiente toque lo reanuda. Reanuda el mismo contexto: no crea fuentes ni nodos.
- **Registro técnico** (`nucleo/Diagnostico.ts`, `nucleo/Vigilancia.ts`): cortes de audio, pérdida de la tarjeta gráfica, errores y un
  latido con lo último que pasaba. Distingue una página cerrada de una que se cortó de golpe. Vive en el equipo, no sale en la
  telemetría y se lee en F8 → «Diagnóstico».
- **Un cuerpo vivo** (`ia/CuerpoVivo.ts`): respiración, peso y paradas, encima de las posturas de `GestosEntidad.ts`. El pie que carga
  está siempre en el piso y es la cadera la que sube y baja; con las manos en el piso, el codo cede para que no se despeguen. Solo dibujo: no mueve a la
  criatura ni toca lo que oye. La retirada (B5) pregunta por ese cuerpo, el que de verdad se ve.
- **Sonido:** recetas nuevas en `audio/sintesis/RecetasPasos.ts`, `RecetasPuertas.ts` y `RecetasEdificio.ts`. `AmbienteSonoro` tiene un
  aire por tipo de cuarto y elige lo lejano según dónde suena. Un silencio del director y un descanso al azar suenan igual, así que el
  silencio no anuncia nada. `audio/Goteras.ts` (`DefMapa.goteras`) deja una gotera en un sitio fijo. Nada de esto es ruido para ella.
- **Las manos** (hoy en `jugador/manos/`): entonces, prototipo de F8. Se dibujan dentro de la escena, en su propia franja de profundidad (no atraviesan
  las paredes), y escuchan lo que el juego ya hace; no lo cambian.
- **La linterna** (`Linterna.ts`): la sombra cubre todo el cono (`shadow.focus`); antes dejaba escapar cuatro arcos de luz junto a los muros.
- **Pruebas:** `vigilanciaM29.spec.ts`, `manosM29.spec.ts`, `sonidoM29.spec.ts` y dos casos nuevos en `porteriaM28.spec.ts`.

### La última noche en Los Almendros (M30, 2026-12-29)

- **Un audio perdido donde no se puede pausar queda pendiente** (`Vigilancia.pausaPendiente`, CX-41): se vuelve a mirar cuando el jugador
  recupera el control. Si sigue perdido, una pausa; si ya volvió, nada. Dos miradas seguidas, porque el mismo gesto que cierra un
  documento puede recuperarlo.
- **El escondite del 402 está apagado hasta prenderlo en F8** (`Escondite.habilitado`, CX-42). No se guarda. Desde M39 también se prende con lo nuevo.
- **La gotera calla también en los descansos del ambiente** (`AmbienteSonoro.descansando`, CX-44); su reloj sigue corriendo.
- **Las manos** (en `jugador/manos/` desde M39): `ModeloManos.ts` arma el modelo (media o el liviano, según la calidad) y `Manos.ts` lo mueve.
  - Escuchan lo que ya pasa (`ruido` con `mano`, `bandera`, `cerradura`, la linterna, la grabadora, los pasos y el aire) y no emiten nada.
    El juego responde al pulsar, así que la mano llega en cuatro cuadros como mucho y su gesto sigue al sonido: **nada las espera**.
  - Las mueven resortes en pasos de 1/240 s, para que se vean igual a 30 que a 144 cuadros. Con «movimiento de cabeza» apagado, un cuarto.
  - Una sola izquierda a la vez, manda la última que hizo falta. Los documentos se leen a pantalla completa: ahí no hay manos.
  - Apagarlas lo deshace todo (CX-43): cada encendido es un número, y una carga o una muestra de otro número se tira.
  - `VITE_MANOS=1` las pone en el APK de medición. Ni la versión publicada ni el APK de referencia las llevan.
- **Leer sobre el negro** (`HUD.fundir(…, seLee)`): el fundido tapaba los subtítulos, y toda la escena tras los créditos pasaba sin
  texto. Ahora, con la pantalla ya a negro, pasan por encima. Lo pide solo el final.
- **Solo mirar** (`data-solo-mirar` en la interfaz): mientras una escena solo deja mirar, se apartan el punto del centro y los botones
  táctiles que no harían nada.
- **Pruebas:** `correccionesM30.spec.ts`, `manosM30.spec.ts`, y comprobaciones nuevas en `piso1.spec.ts` y `derrumbe.test.ts`.

### El instinto de supervivencia (M31, 2026-12-29)

- **Una pulsación, un gesto** (CX-45): las manos recuerdan el último `mano` que animaron. Los dos ruidos de la palanca siguen saliendo, con
  el mismo número; la mano se mueve con el primero. La cuenta solo sube, así que tampoco atienden un número menor: la chispa que llega cuando
  ya se tocó otra cosa suena, pero no mueve la mano (M33).
- **Soltar es preguntar, no esperar un aviso** (CX-46): `Manos.cerrojo` es la cerradura misma, y la retiene solo mientras `girando` sea
  cierto. Además, una tarea en el programador la avisa cuando el juego lo cancela todo (morir, cargar, cambiar de piso, salir al menú).
- **Perder la tarjeta gráfica** (`Vigilancia`): el aviso dice «Puse la pausa» solo si la puso. Donde no se puede, dice que se está
  recuperando y la pausa queda pendiente, igual que con el audio (CX-41) pero con su propia cuenta.
- **Parado, también va** (`EstadoInvestigando`, D-059): al terminar de escuchar elegía siempre un punto al azar, aunque acabara de oír algo y ya
  tuviera el camino. Ahora solo lo elige si no va a otra parte (`Entidad.vaAOtraParte`; un camino a la celda donde ya está no cuenta, para que un
  timbre no lo deje pegado). `inquilinoParado.spec.ts`.
- **Medir con honestidad** (`herramientas/android/`, CX-47): `sondas.mjs` separa la pantalla inicial, del primer toque al primer cuadro
  jugable, y la carga de las manos y su primer dibujo; una corrida sin el modelo que toca no vale, y `comparar` dice «NO CONCLUYE» en vez de
  dar un número dudoso. Desde M33 cuenta los cuadros por modelo dibujado (si se mezclan, no vale), no redondea antes de exigir el 95 %, y solo
  compara corridas terminadas, de la misma sesión y del mismo teléfono. Desde M34 revisa **cada apertura por separado antes de la mediana** (cuántas
  son, sus tiempos, su temperatura y su aviso térmico: `juzgarApertura` y `juzgarCalor`) y solo acepta el orden del plan, A-B-B-A. Desde M35 no se
  fía del resumen que trae cada archivo: **vuelve a juzgar** el recorrido, las manos y el total con las muestras. Mira las doce aperturas juntas (2 °C
  como mucho entre todas) y exige en cada bloque la primera y dos más. Una prueba daña cada dato de los archivos: o la comparación deja de concluir, o ese
  dato está en la lista de los que no cuentan.
- **Entonces solo en F8** (hoy, parte de lo nuevo de M39):
  - *La mano va con lo que mueve* (`Manos.seguir`): lee dónde está la hoja o el cajón y va con él mientras lo alcance. No lo empuja ni lo
    espera: con las manos apagadas, la puerta gira igual.
  - *La que llega sale de donde estaba la otra* (`Manos.relevar`), y la linterna se tuerce medio radián como mucho al girar rápido.
  - *La botella* (`creador/Roce.ts`, reemplazado en M39 por `mundo/sueltos/`): suena ella (`origen: 'entorno'`), no yo. Dos cuentas, sin motor de física.
- **Pruebas:** `correccionesM31.spec.ts`, `instintoM31.spec.ts`, `medicionAndroid.spec.ts`; lo común de las manos, en `ayudasManos.ts`; una tanda
  inventada para probar cómo se juzga, en `tandaAndroid.ts`.

### Sobrevivir a oscuras (M39, 2026-12-31, sin publicar)

- **Lo nuevo no está en la versión publicada** (`config/Novedades.ts`). `CON_NOVEDADES` dice si la compilación lo lleva: solo `npm run dev` y la
  candidata (`vite build --mode candidata`). En la publicada vale `false` y Vite quita ramas, textos y modelos: el resultado es **idéntico, byte a
  byte,** al de la 1.1.0. `novedadesActivas()` dice si se está jugando con ello; en desarrollo se pide con `?novedades=1` o en F8, y apagado se
  juega lo publicado. Así corren las pruebas de siempre.
  - Lo que cambia el resultado sin querer: una variable intermedia, un campo de instancia, un método nuevo en una clase publicada o el orden de los
    `import`. La condición va en línea y lo nuevo, en archivos aparte.
- **Las manos** (`jugador/manos/`): `Manos.ts` decide y coloca; `Movimiento.ts` tiene los resortes; `Agarres.ts`, de dónde cogen una puerta, un
  cajón o una llave de paso; `Estorbos.ts` las recoge frente a un muro, una puerta cerrada o un mueble alto; `Lectura.ts`, la hoja que sostienen. Siguen sin emitir ruido ni frenar nada.
  Se ocultan en Ajustes → Video (`ajustes.manos`, opcional en el guardado). Metido en un escondite no hay manos.
- **Los escondites** (`mundo/Escondite.ts`): lo que vale para todos. Lo que distingue a cada uno está en `mundo/escondites/` (`FormaMesa`, `FormaCama`,
  `FormaRopero`), con el contrato de `Forma.ts`: medidas, textos, por dónde se entra, qué se ve y cómo responde cuando ella lo toca.
  - **No dan invulnerabilidad:** me oye, me siente y me alcanza con las reglas de siempre, multiplicadas por `tapado`. Entrar y salir hace ruido.
    Si me persigue, me sigue persiguiendo.
  - **La ronda** (`Ronda.ts`): si va a escuchar cerca, camina hasta el borde y lo toca, con la misma paciencia que tendría afuera. Solo entonces
    sale por escrito lo que se oye.
  - **Descubierto:** aviso, y una demora propia de cada forma antes de que arranque la caza: alcanza para salir y correr, no para quedarse.
  - **Aprende** (`APRENDE`): desde la segunda vez en el mismo sitio, crece la probabilidad de que vaya a mirar ahí (0,18 por vez, 0,55 como mucho, a
    menos de 12 m). Se olvida al cargar.
  - No hay escondites en el dormitorio del 302: ahí se mide y pasa la historia.
- **Lo que se recoge y se lanza** (`mundo/sueltos/`): botellas y latas puestas en el mapa (`DefMapa.sueltos`). Se lleva una. La botella se rompe y deja
  vidrios que crujen; la lata rebota. Suenan ellas (`origen: 'entorno'`): él va a donde sonó, no adonde estoy. Si se la tiro a él, no le pasa
  nada y sabe de dónde salió. No se guarda.
- **Pruebas:** `manosM39.spec.ts`, `esconditesM39.spec.ts`, `sueltosM39.spec.ts` y las de antes sobre las manos, la botella y el 402. Qué lleva cada
  compilación, en `creador.test.ts`.

### Con cuerpo de verdad (M40, 2027-01-01, sin publicar)

- **Nada que se lance cruza nada** (CX-53). `ObjetosSueltos.llevarHasta` recorre de mi cuerpo a la mano cada 2 cm; `Suelto.volar` integra a 240 pasos
  por segundo y `Suelto.correr` empuja por el piso cada 2 cm (una hoja cerrada mide 7). Lo que frena incluye la hoja abierta (`contraHoja`).
  Las esquirlas siguen la misma regla (`Vidrios.romper`).
- **Lanzar es mantener** (`brazo`, `impulso`, `FUERZA`): un toque, 6 m/s; con el brazo atrás del todo, 9,2. Agacharme, esconderme, medir o una pausa lo
  cancelan. `LoQueLlevo.ts` dice abajo qué hará la tecla.
- **Lo blando** (`BLANDOS`): sofá, sillón, camas, bolsas y los muros con colchones. No rompe una botella y suena 0,16.
- **Su ronda, entera** (CX-54). `Escondite.rodeo` busca por dónde le cabe el cuerpo: derecho o por las esquinas del mueble. `Forma.puesto.lejos` es dónde se
  para, y `Forma.mano`, dónde apoya la mano: el modelo la estira hasta ahí (`Ronda.estirar`) y el toque suena al llegar. `refugio.abajo` (ella con las manos
  en el piso) solo vale cuando llegó y tiene sitio.
- **Descubierto** (CX-55). `Refugio.ceder?` corre durante el aviso de siempre: si su cuerpo tapa todas las salidas, se echa atrás hasta dejar una
  (`Ronda.haciaAtras`). `Escondite.mejorSalida` prefiere la salida a la que ella tarda más en llegar; la mirada solo desempata. No alarga el aviso, no corta
  la caza y nunca le paso por dentro.
- **Ver desde adentro:** los ojos se adaptan según la forma (`ojosHechos`) y menos si hay una lámpara prendida cerca.
- **Audio** (CX-56): `SonidosSueltos.tocar` no crea fuentes con el contexto detenido. El evento `ruido` sale siempre: ella oye aunque yo no.
- **La versión publicada no cambia.** Se coló dos veces y se corrigió: una constante de módulo que leía `CONFIG` y un `import` de `Glifos.ts` que movía el
  orden de los módulos. Compararla es obligatorio al final de cada intervención.
- **Pruebas:** `sueltosM40.spec.ts`, `esconditesM40.spec.ts` y `vigilanciaM29.spec.ts`, que ahora reconoce cada sonido continuo por lo que es y dónde está.
