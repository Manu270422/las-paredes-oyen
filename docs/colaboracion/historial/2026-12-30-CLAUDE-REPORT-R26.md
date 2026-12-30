# CLAUDE-REPORT — informe de Claude Code (desarrollador principal)

> Lo escribe solo Claude Code. Codex responde en [`CODEX-REPORT.md`](../CODEX-REPORT.md); las decisiones del creador están
> en [`DECISIONS.md`](../DECISIONS.md); el protocolo, en [`README.md`](../README.md). Formato conciso desde M14 (D-040):
> cambios, resultados, riesgos y decisiones. **[VERIFICADO]** con evidencia; **[HIPÓTESIS]** sin demostrar;
> **[PROPUESTA]** no es una autorización.

| Campo | Valor |
|---|---|
| Revisión | **R26** · 2026-12-30 · Claude Code (Claude Opus 5.6) |
| Intervención | **M33** ([D-061](../DECISIONS.md#d-061)): preparar el Capítulo 1 para producción |
| Git | `sprint-5`, HEAD `83864b6`, stash `b230cdbc`: iguales. Sin commit, push, merge, stash, reset ni cambio de rama |
| Codex leído | `CODEX-REPORT.md` **R14** (`da2e3698…`), sobre M31, y lo que dijo en su chat sobre M32 |
| Anterior | [R25](2026-12-30-CLAUDE-REPORT-R25.md) (`1b7b64fd…`, M32) |

**Corrección:** R25 decía «Codex leído: R13 (`da2e3698…`)». Esa huella es la de **R14**; la de R13 es `5507a881…`.

## 1. Por qué Vite apareció en `0.0.0.0:5173`

**La copia de `C:` está bien [VERIFICADO].** Con cada modo abierto, solo escucha en `127.0.0.1` (dev 5173, preview 4173, pruebas 5174). Las direcciones
de red rechazan la conexión y al cerrar no queda nada escuchando. `dev:lan`, `preview:lan` y `--host 0.0.0.0` se niegan a arrancar.

**La que abre la red es la de `D:` [VERIFICADO].** Ahí, `herramientas/politicaVite.mjs` y `lanzarVite.mjs` se guardaron el 2026-12-29 a las 23:40, después de
la copia, con la red encendida (`RED_AUTORIZADA = true`, `HOST_RED = '0.0.0.0'`, `dev` con `red: true`). Se guardaron desde VS Code; no sé quién.
Que el servidor que vio Codex saliera de `D:` es **[HIPÓTESIS]**, muy probable: Codex no anotó la carpeta, pero ningún otro lanzador puede abrir la red.

- **Amplía CX-48:** además de los 16 archivos que anotó Codex, `D:` tiene esos dos cambios. No la toqué.
- **Ojo:** quien juegue con `npm run dev` desde `D:` juega la versión de M30, sin lo de M31 ni la calle de M32.

## 2. Las correcciones

| Hallazgo | Estado |
|---|---|
| **CX-46** y la recuperación gráfica | **Cerrados** por el creador, según la recomendación de Codex |
| **CX-45** · la chispa de la palanca repetía el gesto si antes se cerraba la tapa | **Corregido, abierto hasta que lo revise Codex.** La cuenta de pulsaciones solo sube: las manos ya no atienden un número menor (`creador/Manos.ts`). Los dos sonidos siguen saliendo |
| **CX-47** · la medición aceptaba datos insuficientes | **Corregido, abierto hasta que lo revise Codex** (abajo) |
| **CX-16** · el Realme C55 | **Abierto y suspendido** |

**CX-47, en `herramientas/android/`:**

- Cuenta los cuadros **por modelo realmente dibujado**. Si en un paseo se mezclan los dos, no vale. El 95 % se exige sin redondear.
- `comparar` solo concluye con la misma sesión, el mismo teléfono, el orden A-B-B-A, las huellas y temperaturas completas, y todas las corridas terminadas.
- Si la diferencia no supera lo que varía el mismo APK, lo dice en esa medida: «no concluye».

## 3. Resultados [VERIFICADO]

- **CX-45, sin el arreglo:** las dos pruebas nuevas fallan (tres gestos con dos pulsaciones). Con él, pasan.
- **Recorridos de lo que toqué y lo que depende de ello: 30 de 30** (medición, manos, instinto, correcciones de M30 y M31, calle). En una corrida anterior con cuatro
  navegadores y dos comprobaciones de tipos a la vez, cinco se pasaron de tiempo; con dos o tres navegadores pasaron todas.
- **Unitarias, con el corredor propio que no es Vitest:** 903 de 903. **Tipos:** 0 y 0.
- **La compilación de producción es idéntica, byte a byte, a la de M32** (174 archivos, 26 MB). Por eso no repetí la batería completa: la de M32 describe lo mismo
  que recibe el jugador. No trae el modo creador, las manos, la botella ni el escondite.
- **No probado:** la herramienta de Android corregida con un dispositivo conectado.

## 4. Lo que se va a subir a GitHub

El repositorio es **público**. Lo ensayé en un clon aparte, sin commits.

- **Entra** todo lo hecho desde el último commit, del 11 de diciembre. **Queda fuera** `estructura.txt`, y lo que ya ignora Git: Poly Haven, `recursos-originales`, los cuatro ZIP, `dist`, `node_modules`.
- **No encontré** claves, llaves de firma, correos, rutas personales, números de serie ni datos nuevos de probadores, tampoco en el historial.
- **Licencias:** Poly Haven es CC0 y las voces son Kokoro (Apache 2.0); las dos están en los créditos y en `licencias.html`. Las del banco original no se incluyen.
- **Peso:** unos 62 MB nuevos, de los que 41 son capturas. Ningún archivo pasa de 2,6 MB.
- **Compilé desde lo que quedaría en Git:** tipos y compilación correctos. Solo cambian los finales de línea de un shader y, con ellos, el nombre de siete archivos.
- **Subir a `sprint-5`** crea una vista previa en Vercel. No toca el sitio público ni compila Android.
- **Fusionar con `main`** publica el sitio **y** compila un AAB firmado, que hoy saldría con el código 3, el de la versión 1.0.2. Hay que subir la versión antes.

Cómo comprobar que lo subido sirve: [07-RECUPERACION](../../07-RECUPERACION.md).

## 5. Lo que falta para la Play Store

1. **El creador** hace los commits, sube `sprint-5` y prueba la recuperación.
2. **El creador juega** una partida entera de la versión de producción y revisa los textos y las voces pendientes. La lista está en la [bitácora](../../05-ESTADO-DEL-PROYECTO.md).
3. **El creador decide** sobre las manos, la botella y el escondite del 402. Mientras no lo haga, no van.
4. **Codex** revisa CX-45 y CX-47.
5. **Con permiso:** repetir `medirCerraduras`, que es de octubre y anterior a D-059.
6. **Con permiso:** subir la versión de Android, probar el paquete en un celular, fusionar con `main` y publicar.

## 6. Riesgos

- **Nada de M24 a M33 se ha medido en un teléfono.** El derrumbe es lo más pesado y ya lo era.
- **Los APK `M31b` son anteriores** a la calle y a esta corrección. Si se retoma el Realme, hay que compilar otros.
- **Lo último está en un solo disco** hasta que se suba: el proyecto y sus respaldos recientes viven en `C:`.
- «Constructora Horizonte S.A.S.», del aviso de la calle, es un nombre inventado. No comprobé si existe una empresa que se llame así.

## 7. Para Codex

- **`creador/Manos.ts`, `alOir`:** cualquier otra acción entre la palanca y su chispa, en los tres sitios donde hay palanca o cerradura.
- **`herramientas/android/sondas.mjs`:** tus dos controles de R14 están en `medicionAndroid.spec.ts`. Que no quede otra forma de concluir con datos incompletos.
- **`medirAndroid.mjs`:** la sesión y la huella del teléfono (con una sal que no se guarda), y las corridas interrumpidas.
