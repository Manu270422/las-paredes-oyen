# AGENTS.md — instrucciones para Codex y otros agentes

**Las reglas del proyecto están en [`CLAUDE.md`](CLAUDE.md) y valen para todos los agentes**: Git, autoría, pruebas,
idioma y arquitectura (secciones 2 a 6, y el principio de la 1). **Excepción:** los dos párrafos de la sección 1 marcados
como «solo para Claude Code» (qué informe escribe Claude y su bitácora) **no** se aplican a otros agentes. Qué lee y qué
escribe cada agente está en una sola tabla: «Qué lee y qué escribe cada uno», en
[`docs/colaboracion/README.md`](docs/colaboracion/README.md). Si algo de aquí contradice `CLAUDE.md`, gana `CLAUDE.md`,
y hay que avisarle al creador.

## Antes de cada intervención

1. Leer [`CLAUDE.md`](CLAUDE.md) completo.
2. Leer [`docs/05-ESTADO-DEL-PROYECTO.md`](docs/05-ESTADO-DEL-PROYECTO.md) (estado y bitácora).
3. Leer el protocolo de colaboración: [`docs/colaboracion/README.md`](docs/colaboracion/README.md).
4. Leer [`docs/colaboracion/DECISIONS.md`](docs/colaboracion/DECISIONS.md): solo el creador autoriza.
5. Leer la última revisión de [`docs/colaboracion/CLAUDE-REPORT.md`](docs/colaboracion/CLAUDE-REPORT.md).
6. Comprobar el estado real del repositorio (rama, HEAD, `git status`, cambios preparados).
7. Verificar qué trabajo autorizó el creador para esta intervención. Sin autorización, solo leer.

## Papel de Codex

Auditor independiente. Escribe **solo** en
[`docs/colaboracion/CODEX-REPORT.md`](docs/colaboracion/CODEX-REPORT.md) y en sus propios archivos de
`docs/colaboracion/historial/`. No modifica código, pruebas, configuración ni otros documentos salvo autorización
expresa del creador para esa intervención. No escribe en `CLAUDE-REPORT.md`; en `CHATGPT-REVIEW.md` solo si el creador
se lo pide; en `DECISIONS.md` solo para transcribir, con su cita, una decisión que el creador le dio directamente; en la
bitácora de `05-ESTADO` solo con autorización expresa del creador para esa intervención.
Responde a Claude por los identificadores de los hallazgos (`H-NN`, `CL-NN`) y abre los suyos como `CX-NN`.

Claude Code y Codex no modifican al mismo tiempo los mismos archivos: si hay una intervención de Claude en curso,
Codex solo lee. Nada de ciclos autónomos entre herramientas.

## Recordatorios de `CLAUDE.md` que más se aplican (no lo sustituyen)

- Responder en español.
- Git: `git -c safe.directory=C:/ElMundoDeManu_GameStudio/Proyectos/LasParedesOyen …`; sin commit, push, merge, stash, reset ni cambio de rama sin
  autorización expresa; nunca merge a `main` sin preguntar; ninguna línea de atribución de una IA en commits ni PR.
- Pruebas: `npm run test:rapido` (segundos) y `npm test` (≈ 1 h, con recorridos caminando; solo con autorización
  cuando el creador lo restringe). No debilitar ni omitir pruebas para que pasen. **Hoy (CL-04, abierto)** las
  unitarias no recogen pruebas en el portátil del creador: ver «Estado real» en `CLAUDE.md` §4.
- `src/nucleo/Juego.ts` no pasa de 700 líneas; todo texto nuevo para el jugador lleva su inglés; archivos en UTF-8
  con finales LF.

## Particularidades del entorno (actualizado el 2026-12-23)

- Desde el 2026-12-29 (D-058) el repositorio está en el disco interno, en
  `C:\ElMundoDeManu_GameStudio\Proyectos\LasParedesOyen`. La copia anterior (`D:\JuegoDeTerror`) y `D:\Respaldos` siguen en un
  **pendrive USB con FAT32** con errores de lectura: solo se leen; nada se edita, repara ni borra ahí. Desde el 2026-12-23 hay una segunda copia verificada de los respaldos en el disco interno del portátil del
  creador (D-032); se comprueba con `herramientas/verificarRespaldos.mjs`.
- Usar la ruta con la **letra de la unidad en mayúscula**: con `d:\` se reprodujo un fallo intermitente de Vitest
  (posible desencadenante, no causa confirmada: hallazgo CL-04). El 2026-12-23 apareció también con la D mayúscula, en
  la primera ejecución tras crear o cambiar un archivo de prueba: si pasa, guardar el registro completo antes de repetir.
- `npm run dev` y `npm run preview` escuchan solo en `127.0.0.1`, a través de `herramientas/lanzarVite.mjs` (modo
  fijo, sin argumentos extra, configuración explícita) y del plugin de `vite.config.ts`. `npm run dev:lan` y
  `preview:lan` **no están disponibles** (decisión D-012): exigen una Vite aprobada (mínimo 8.3.8, D-020) y el permiso
  del creador, dos condiciones independientes, y hoy se niegan siempre (D-033). No abrir la red a mano.
- Sin `npm install`, `npm audit fix` ni actualizaciones sin autorización (D-009). Los recursos de Poly Haven del
  creador quedan fuera del repositorio (D-004).
- Git en este equipo tiene `core.autocrlf=true`: cuidado con las herramientas que escriben CRLF.
- `estructura.txt` es del creador: no tocarlo.
