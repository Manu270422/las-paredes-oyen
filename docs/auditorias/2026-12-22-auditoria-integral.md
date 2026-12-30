# Auditoría integral — 2026-12-22

> Foto fija del proyecto el 22 de diciembre de 2026, hecha por Claude Code a pedido del creador, **sin cambios de
> código**. Es un registro histórico: no se corrige después. Lo que cambie se anota en la bitácora de
> [05-ESTADO](../05-ESTADO-DEL-PROYECTO.md) y en la sección "Seguimiento" al final de este archivo.
>
> Para continuar el trabajo (ChatGPT, Codex, Claude, Claude Code): leer primero 05-ESTADO; este documento explica
> el porqué de la Fase 0 y del plan de recursos.

## 1. Resumen

El proyecto es técnicamente sólido: ~30 800 líneas de TypeScript en 249 archivos, ~14 500 de pruebas, arquitectura
limpia (bus de eventos, pisos como paquetes, guardado versionado, reglas vigiladas por pruebas como `motorSinPisos`).
El juego se juega de principio a fin, del Piso 4 a la calle.

Lo que más pesaba el día de la auditoría:

1. Tres commits de `sprint-5` (derrumbe, inglés, voces, calidad, modo creador, camioneta) solo existían en un
   computador. **Resuelto el mismo día:** el creador hizo `git push` y `origin/sprint-5` quedó en `83864b6`.
2. Nada se había medido nunca en un celular real (A4), con el juego ya publicado en Google Play.
3. Lo publicado no es lo último: la web servía `0.1.0+c3e6392` (`origin/main`), sin el trabajo de diciembre.
4. Casi nada estaba validado con jugadores nuevos (una sola partida externa con el Piso 1).

El techo visual viene de que todo es geometría primitiva con texturas generadas por código. La base para assets
externos existe en parte (los decodificadores KTX2, Draco y Meshopt ya vienen con `three`), pero falta el cargador
general, los manifiestos y el registro de licencias.

## 2. Git y lo publicado (verificado el 2026-12-22)

| Qué | Estado |
|---|---|
| Rama de trabajo | `sprint-5` en `83864b6`, árbol limpio salvo `estructura.txt` (sin seguimiento: un volcado del árbol de carpetas) |
| `sprint-5` contra `origin/main` | 3 commits por delante, 0 por detrás (`d9b1648`, `e60b24b`, `83864b6`) |
| `origin/sprint-5` | Al empezar, en `73f975e`; después del push del creador, `83864b6` |
| `main` local | 33 commits detrás de `origin/main`: no sirve de referencia (comparar siempre con `origin/main`) |
| Otros | `sprint-4` local 1 por delante de su remota; un stash en `main` ("respaldo: arreglo de arranque Android…"); etiquetas `gate1-congelado`, `ronda2`, `ronda3` |
| Autoría | Los commits recientes son del creador, sin coautoría de Claude |
| Web pública | Comprobado descargando el bundle en vivo: `0.1.0+c3e6392` |
| Google Play | **Deducido, no verificado en la Play Console:** `origin/main` tiene `versionCode 3` / `1.0.2` y el workflow firma el AAB en cada push a `main` |
| Repositorio | Público (la API de GitHub responde sin autenticarse). Sin archivo LICENSE; `package.json` dice `UNLICENSED` (todos los derechos reservados). Los commits muestran un correo institucional |

## 3. Pruebas del 2026-12-22

| Prueba | Resultado |
|---|---|
| `npm run test:rapido` | 656/656 en 48 archivos (~31 s) |
| Compilación de producción (a una carpeta temporal) | Bien: 271 módulos; JS de 1,21 MB (348 KB comprimido) en un bloque; sin rastro del modo creador |
| `npm audit --omit=dev` (lo que llega al jugador) | 0 vulnerabilidades |
| `npm audit` completo | 20 (2 críticas, 10 altas, 8 moderadas), todas en herramientas de desarrollo |
| Batería caminando (91 recorridos, Chrome con SwiftShader) | 89 pasaron, 2 se saltaron (mediciones a pedido), 0 fallaron; 58,8 min |
| Medición en celular real (A4) | Nunca hecha |

## 4. Estado de cada parte del juego

| Parte | Implementado | Validado con personas | Nota |
|---|---|---|---|
| Intro | Sí (solo en `sprint-5`) | No | Voz sintetizada |
| Piso 4 | Completo, con P4-ritmo | Ronda 1 (conocían el juego) y un amigo | El ritmo nuevo es hipótesis |
| Piso 3 | Completo | Un amigo (0 muertes) | Seguirla en retirada puede sentirse injusto |
| Piso 2 | Completo (4 tandas) | El creador (4:01) y un amigo (0 muertes) | Muy corto frente a los 12–18 min del diseño |
| Piso 1 | Completo (4 tandas) | Un amigo (8 muertes, abandonó) | Final medido con un robot; pico de dificultad |
| La calle y el derrumbe (C4) | Sí (solo en `sprint-5`) | Solo el creador | 46 → 33 FPS con el polvo en su PC; escombros blanquecinos |
| Tras los créditos | Sí (solo en `sprint-5`) | No | Textos en borrador; no se puede saltar al rejugar |
| Sótano, azotea, "El hueco", calle 1.1 | No | — | Fuera de la 1.0 |

Personajes: El Inquilino (procedural, ~48 mallas). Rosalba, don Gustavo, M., Andrés y Luz Dary, Hernando, don Aurelio
y el locutor solo existen en documentos y voces sintetizadas; ningún humano tiene modelo 3D.

## 5. Sistemas revisados en el código

- **IA de El Inquilino:** máquina de 5 estados (paredes, investigando con encuentro, cazando con 0,8 s de aviso,
  acechando, retirada con 35 % de falsas), solo oído con atenuación por rejilla (×0,82 por muro dentro de las paredes,
  ×0,45 con cuerpo), A* en la rejilla, abre y fuerza puertas, imitador en 3 etapas, firma sonora por estado.
  - **Error (sin reproducir ese día):** `EstadoRetirada.entrar` solo cambiaba el camino si `buscarPuntoSalida` hallaba
    salida; si no (el vestíbulo abierto), seguía el camino viejo **hacia el jugador**. Es el hallazgo del 2026-10-18.
  - **Riesgo (sin reproducir ese día):** `Entidad.avanzar` desbloquea las puertas con llave que cruza; para ella esas
    puertas solo cuestan 3. Si cruzara la del 402 antes de que el jugador tenga la llave, quedaría abierta.
- **Director:** fases, 13 eventos ponderados por novedad, presupuesto de tensión, adaptación al estilo, alivio tras
  muertes; golden master contra `gate1-congelado`. Falta afinarlo con datos de personas.
- **Render:** WebGL 2 con Three r186; `MeshStandardMaterial` con 12 recetas procedurales (color, normal, rugosidad en
  lienzo 2D); linterna con cookie y sombras PCF; grupo fijo de 2/4/6 luces sin sombra; postproceso propio (HDR, bloom,
  SSAO en Ultra, grano, VHS); niebla; resolución dinámica. Sin iluminación precalculada, mapas de oclusión, reflejos,
  texturas comprimidas ni LOD; muebles de primitivas (18 tipos). Estimación teórica sin medir: en Ultra las texturas
  (1024², 36 mapas con mipmaps) rondarían 200 MB de memoria de video, más las copias de los lienzos.
- **Audio:** Web Audio con buses y compresor, HRTF (siempre para ella), oclusión por rejilla, reverberación por
  convolución; 54 recetas sintetizadas al cargar; `public/audio/manifiesto.json` permite grabaciones pero está vacío.
  Las voces son el TTS del dispositivo: no pasan por Web Audio (sin HRTF ni oclusión), cambian según el teléfono y no
  tienen acento colombiano.
- **Assets:** `GLTFLoader` solo para la camioneta (preparación hecha a mano para ella). Sin KTX2, Draco ni Meshopt
  conectados, sin `SkinnedMesh`/`AnimationMixer`, sin manifiesto de recursos ni registro de licencias. Puntos de
  enganche: `crearMueble` (`mundo/Muebles.ts`), `BibliotecaMateriales` (`render/Materiales.ts`) y la interfaz de
  `ModeloEntidad` (`raiz`, `actualizar`, `cara`, `aperturaMandibula`, `fijarVisible`, `forzarPose`).
- **Guardado:** `localStorage` versionado (partida v8, migraciones, respaldo si se daña, no pisa lo más nuevo). Solo
  vive en el WebView.
- **Accesibilidad:** subtítulos con dirección, sin sustos fuertes, reducir destellos, ayuda visual del aire, escaleras
  con fundido, FOV, brillo, sensibilidad, Y invertida, tamaño de controles, mando, español e inglés, 4 dificultades.
  **Falta:** reasignar teclas, tamaño de subtítulos, audio mono, alternar en vez de sostener "aguantar el aire".
- **Android y CI:** Capacitor 8.5, compile/target SDK 36, minSdk 24, AGP 8.13, Gradle 8.14, horizontal, inmersivo.
  El workflow firma el AAB en cada push a `main` con `npm install` (no `npm ci`), **sin correr pruebas**, con versión
  `+local` (solo lee `VERCEL_GIT_COMMIT_SHA`) y `versionCode` a mano. Los archivos de Capacitor en el repo no listan los
  plugins de splash ni de voz (en CI no importa: `cap sync` los regenera).

## 6. Problemas por gravedad

| # | Gravedad | Problema |
|---|---|---|
| 1 | Alta | Trabajo sin copia remota (resuelto el mismo día) |
| 2 | Alta | Sin medición en celular real con el juego publicado; el derrumbe es lo más pesado |
| 3 | Alta | La retirada va hacia el jugador en espacios abiertos (vestíbulo del Piso 1) |
| 4 | Media | CI de publicación sin pruebas y con versión `+local` |
| 5 | Media | Vite 8.3.1 con avisos críticos (servidor de desarrollo expuesto en la red con `--host`) |
| 6 | Media | El bundle no lleva los avisos de licencia MIT (Three.js, Capacitor, plugin de voz) |
| 7 | Media | Procedencia sin documentar: `camioneta.glb` (generación con Meshy AI: revisar los términos del plan), `splash-bg.jpg`, `icon.png` |
| 8 | Media | Fuentes del sistema sin incluir en el juego |
| 9 | Media | Memoria de texturas en Ultra y síntesis de 54 sonidos al cargar: sin medir en celular |
| 10 | Media | Faltan opciones de accesibilidad (sección 5) |
| 11 | Baja | Posible salto de secuencia por puertas con llave forzadas |
| 12 | Baja | `splash-bg.jpg` de 2,9 MB por CSS en la web, con ruta `/` (el resto usa `./`) |
| 13 | Baja | Barra de carga falsa; "Registro descargado" donde se abre Compartir; tras los créditos no saltable |
| 14 | Baja | 8 shaders recompilados por cambio de piso; `PintorRastros.ts` de 724 líneas; `Juego.ts` en 700/700 |
| 15 | Baja | Documentación desfasada (README "vertical slice v0.1", 06-ANDROID, la Fase 15 de la hoja de ruta, "45 sonidos" en 01) |

## 7. Viabilidad de assets externos

| Tipo | Viabilidad | Condición |
|---|---|---|
| Muebles y objetos (GLB) | Alta | Enganche en `crearMueble`; respaldo procedural si falta el archivo |
| Texturas PBR (KTX2) | Alta | Extender `BibliotecaMateriales`; mapa combinado oclusión/rugosidad/metal |
| Puertas, ventanas, escaleras | Media | Salen de la rejilla con colisiones y oclusión: respetar medidas |
| El Inquilino con esqueleto | Media | Adaptador con la misma interfaz; animación a 12 fps a saltos; LOD |
| Foley grabado | Alta | El manifiesto existe; faltan formatos alternativos, carga por piso, licencia y volumen |
| Voces grabadas | Alta, lo que más suma | Actores de la región, mono, por Web Audio (HRTF, oclusión, reverberación) |
| Ambientes largos | Media | Un minuto estéreo decodificado ocupa ~23 MB: streaming o bucles cortos |

**El repositorio es público:** todo lo que entre a `public/` se puede redistribuir. Solo CC0, CC-BY (con atribución)
o propio.

## 8. Estructura de recursos propuesta

```
public/
  audio/manifiesto.json        ← existe; se amplía (formatos, piso, licencia, volumen)
  audio/{pasos,puertas,cerraduras,voces,ambiente}/*.ogg + *.m4a
  modelos/manifiesto.json      ← nuevo: id, archivo, presupuesto, calidad mínima, licencia
  modelos/{muebles,arquitectura,personajes,vehiculos}/*.glb   (Meshopt, metros, +Z al frente, origen en el piso)
  texturas/<material>/<id>_{color,normal,orm}.ktx2
docs/recursos/REGISTRO.md      ← archivo, autor, fuente, licencia, fecha, cambios
(fuera del repo) los .blend, .wav y .psd originales
```

Presupuestos iniciales, a confirmar con A4: mueble ≤ 3 000 triángulos; criatura ≤ 20 000 triángulos y ≤ 50 huesos;
texturas de 512 (Baja) a 1024 (Ultra); el APK crece ≤ 20 MB.

## 9. Plan por fases

- **Fase 0 — Estabilizar:** respaldo remoto; arreglar la retirada; medir en celular; actualizar dependencias de
  desarrollo; CI con `npm ci`, pruebas y commit en la versión; licencias de terceros; registro de assets;
  documentación al día; decidir la 1.0.3 para Play.
- **Fase 1 — Cargador de recursos:** GLTF + KTX2 + Meshopt con los decodificadores de `three`; manifiestos; respaldo
  procedural obligatorio; liberar al cambiar de piso; carga por piso; pruebas de archivo faltante o dañado. La
  camioneta, primer cliente.
- **Fase 2 — Piloto visual:** el 401, un material PBR y 3 muebles, sin tocar colisiones, navegación, pistas, guardado
  ni narrativa. Comparar en las 3 calidades y medir en celular.
- **Fase 3 — Audio real:** foley mono, voces grabadas con identidad colombiana, carga por piso, normalización.
- **Fase 4 — El Inquilino original:** modelo y esqueleto propios, animaciones a 12 fps, misma interfaz.
- **Fase 5 — Sistemas nuevos por tandas:** escondites acústicos, inventario visible, el televisor que distrae,
  rompecabezas acústicos, circuitos eléctricos.
- **Fase 6 — Contenido:** "El hueco", sótano, azotea, calle 1.1, finales alternativos.
- Siempre: ronda de jugadores nuevos antes de cerrar una fase.

## 10. Riesgos

| Riesgo | Mitigación |
|---|---|
| Rendimiento y temperatura en gama media | Medir primero; presupuestos por calidad; KTX2; LOD |
| Tamaño del APK y carga | Carga por piso, compresión, peso vigilado en CI |
| Mezcla de estilos | Piloto acotado en el 401 y decisión con capturas |
| Licencias en un repo público | Solo CC0, CC-BY o propio; registro obligatorio; prueba que exija licencia por archivo |
| Romper justicia o equilibrio | Sin cambios de IA sin datos; golden master del director; recorridos caminando |
| Regresiones | `test:rapido` en cada cambio; `npm test` completo al cerrar cada fase |

## Seguimiento

Lo que pasó después de la foto, con fecha. Los detalles viven en la bitácora de 05-ESTADO.

- **2026-12-22:** el creador respaldó `sprint-5` en GitHub (`origin/sprint-5` = `83864b6`). Autorizó la Fase 0
  empezando por la retirada; los 47 recursos de Poly Haven que descargó quedan fuera del repositorio hasta tener la
  infraestructura y revisar sus licencias (las armas, en cuarentena).
- **2026-12-22, problema 3 (la retirada) arreglado, sin commit.** Causa: el camino viejo hacia el ruido sobrevivía si
  no había salida, y el camino al rincón "fuera de la vista" nunca se revisaba (podía pasar junto al jugador). Ahora
  ella solo acepta caminos que no la acerquen más de 0,3 m; si no hay salida, se aleja lo que pueda o se queda quieta
  y vuelve a planear; las falsas no cambian. Pruebas nuevas en `retiradaSinSalida.test.ts` (4 de 5 fallaban antes;
  5/5 después). `test:rapido`: 662 + 1 falla esperada. Caminando: 89 pasaron, 2 se saltaron, 0 fallaron (1,1 h),
  igual que antes. Detalle y cifras en la bitácora de 05-ESTADO.
- **2026-12-22, problema 11 (puertas con llave) reproducido, sin arreglar:** ella puede cruzar `p402` y dejarla sin
  llave (23 de 1368 apariciones con el jugador en la sala del 401; 25 de 444 retiradas después del arreglo, 22 antes).
  Lo deja escrito `puertaConLlaveForzada.test.ts` con `it.fails`. Espera la decisión del creador.
- **Pruebas omitidas:** `medirCerraduras.spec` (`MEDIR_CERRADURAS=1`) queda como **verificación complementaria
  prioritaria** de la retirada en el vestíbulo; `medirDerrumbe.spec` (`MEDIR_DERRUMBE=1`), como referencia controlada,
  a completar con mediciones reales en PC y Android. Ninguna se corrió (el creador lo pidió así).

### Revisión independiente de Codex (2026-12-22)

Codex revisó la corrección de la retirada; ChatGPT comparó ambas revisiones. Veredicto conjunto: **requiere
correcciones adicionales**. Codex confirmó los 2258 casos centrados (572 incumplimientos → 0) y 662 pruebas + 1 falla
esperada. El creador aprobó el plan B0–B9 por etapas, con autorización bloque a bloque.

| Hallazgo | Qué | Estado |
|---|---|---|
| H-01 | Vite 8.3.1 con aviso crítico y servidor abierto a la red (`--host`, `host: true`; también Playwright) | **Mitigado (B1):** todo escucha solo en `127.0.0.1`; la red es `dev:lan`/`preview:lan`. **Abierto:** actualizar a Vite 8.3.8 (B2, decidido, sin instalar) |
| H-02 | Puede aparecer detrás de cerraduras, atravesarlas y desbloquearlas | Abierto (B3). Regla del creador: ni las cruza, ni las abre, ni aparece donde el jugador aún no puede entrar |
| H-03 | El margen de 0,3 m se mide en los centros de celda, no en el movimiento continuo | Abierto (B4) |
| H-04 | Al terminar una retirada falsa puede hundirse a la vista | Abierto (B5; ya pasaba antes de la corrección) |
| H-05 | La ruta no se revisa cuando el jugador se mueve | Abierto (B4) |
| H-06 | El margen se reinicia en cada replanificación | Abierto (B4) |
| H-07 | Permanencia indefinida a la vista; destinos protegidos u obligatorios | Abierto (B6). Decisión: se queda mientras él la mira (opción A), sin volverse inofensiva |
| H-08 | Puertas en movimiento y muebles: no choca con ellos | Abierto (B7: medir primero) |
| H-09 | Puede reanudar la marcha con la pose de quieta | Abierto (B4; lo introdujo la corrección) |

- **B0 (hecho):** respaldo verificado en `D:\Respaldos\LasParedesOyen\2026-12-22-fase0\` (fuera del repo). Reconstruido
  desde `83864b6`: 7 de 7 SHA-256 coinciden. Fuera de un repositorio hay que aplicar el parche con
  `git -c core.autocrlf=false apply` (este equipo tiene `core.autocrlf=true`). Aparte: 13 archivos de `src/` están en
  CRLF en el directorio de trabajo desde el 2026-12-08, con el mismo contenido que el commit (sin tocar).
- **B1 (hecho):** ver H-01. Verificado con las escuchas reales (dev 5173, preview 4173 y Playwright 5174 solo en
  `127.0.0.1`), `servidorLocal.test.ts`, `test:rapido` (667 + 1 falla esperada) y 2 recorridos cortos.
- **Incidente de Vitest:** Codex lo reprodujo con la ruta `d:\JuegoDeTerror` (minúscula). Es un posible
  desencadenante, no la causa demostrada: en una corrida fallida de esta sesión Vitest mostraba `D:/JuegoDeTerror`. Se
  compara a propósito (B8), con autorización.
