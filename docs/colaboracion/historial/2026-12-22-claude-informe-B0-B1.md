# Fase 0 · B0 (respaldo) y B1 (servidor solo local) — informe para la revisión

Las Paredes Oyen, 2026-12-22. Hecho por Claude Code con la autorización del creador para B0, B1, sus pruebas cortas,
la preparación de B2 (sin instalar) y la documentación de B0 y B1. Sin commit, push, merge, stash, reset, cambio de
rama, despliegue ni dependencias nuevas. `Juego.ts` y `estructura.txt` sin tocar. B3–B9 sin empezar.

## 1. Git

| | Al empezar (22:29) | Al terminar |
|---|---|---|
| Rama | `sprint-5` | `sprint-5` |
| HEAD | `83864b6` (= `origin/sprint-5`) | `83864b6` (sin commits nuevos) |
| `origin/main...HEAD` | 0 detrás / 3 delante | igual |
| Preparados (staged) | 0 | 0 |
| Modificados | 4: `docs/05-ESTADO…`, `src/ia/Entidad.ts`, `src/ia/Navegacion.ts`, `src/ia/estados/EstadoRetirada.ts` | 9: los 4 de antes + `README.md`, `docs/04-PROTOCOLO-PLAYTESTING.md`, `package.json`, `pruebas/playwright.config.ts`, `vite.config.ts` |
| Sin seguimiento | `docs/auditorias/…`, 2 pruebas, `estructura.txt` | lo mismo + `pruebas/unitarias/servidorLocal.test.ts` + **`AGENTS.md` (ver 9)** |
| Stash | 1, antiguo, en `main` | el mismo |

## 2. Respaldo B0

Ubicación: `D:\Respaldos\LasParedesOyen\2026-12-22-fase0\` (no existía: nada se sobrescribió).

| Archivo | Qué es |
|---|---|
| `cambios-versionados.patch` | `git diff --binary HEAD` (los 4 modificados) |
| `archivos/modificados/…` | Copia íntegra de los 4, con su ruta relativa |
| `archivos/nuevos/…` | Los 3 nuevos de la Fase 0 |
| `aparte/estructura.txt` | Copia independiente (el original sigue igual: SHA-256 `e08b8a2a…ba0f4`) |
| `estado.txt` | Rama, HEAD, remotos, `status --porcelain=v2`, `diff --stat`, stashes |
| `SHA256SUMS-repositorio.txt` / `SHA256SUMS-respaldo.txt` | Hashes de los archivos en el repo y de los del respaldo |
| `RECONSTRUCCION.md` | Procedimiento de reconstrucción y verificación |
| `INFORME-B0-B1.md` | Este informe (escrito después de los SHA256SUMS: no está en ellos) |

Sin credenciales, `.env`, firmas de Android, `node_modules`, `dist` ni archivos ignorados.

## 3. Verificación SHA-256

- Reconstrucción fuera del repo: `git archive 83864b6` + parche + los 3 nuevos.
- **Primer intento: 4 de 7 fallaron.** El parche era correcto. Este equipo tiene `core.autocrlf=true` global, y fuera
  de un repositorio no rige el `.gitattributes` del proyecto: `git apply` escribió CRLF (un CR por línea).
- **Segundo intento, en carpeta nueva, con `git -c core.autocrlf=false apply`: 7 de 7 OK.**
- Copias íntegras contra el repositorio: 8 de 8 OK. Archivos del respaldo contra `SHA256SUMS-respaldo.txt`: 10 de 10 OK.
- Todos los archivos versionados de la reconstrucción contra el directorio de trabajo: 0 con contenido distinto.
- **Hallazgo previo (no de esta sesión, sin corregir):** 13 archivos de `src/` están en CRLF en el directorio de
  trabajo desde el 2026-12-08 (`git ls-files --eol`: `i/lf w/crlf`); mismo contenido que el commit, Git los da por sin
  cambios. Lista en `RECONSTRUCCION.md`.

## 4. Cambios de B1

| Archivo | Antes | Ahora |
|---|---|---|
| `package.json` | `dev`: `vite --host`; `preview`: `vite preview --host` | `dev`: `vite --host 127.0.0.1`; `preview`: `vite preview --host 127.0.0.1`; nuevos `dev:lan` (`vite --host`) y `preview:lan` (`vite preview --host`) |
| `vite.config.ts` | `server.host: true` | `server.host: '127.0.0.1'` y `preview.host: '127.0.0.1'` |
| `pruebas/playwright.config.ts` | `npx vite --port 5174 --strictPort` (heredaba `host: true`: la batería de 1 h quedaba abierta a la red); `http://localhost:5174` | `npx vite --host 127.0.0.1 --port 5174 --strictPort`; `http://127.0.0.1:5174` |
| `pruebas/unitarias/servidorLocal.test.ts` (nuevo) | — | 5 pruebas: config de Vite, `dev` y `preview` en `127.0.0.1`, `:lan` explícitos, ningún otro script abre la red, Playwright en `127.0.0.1` |
| `README.md`, `docs/04-PROTOCOLO-PLAYTESTING.md` | El celular por Wi-Fi con `npm run dev` | Con `npm run dev:lan`, solo en red de confianza |
| `docs/05-ESTADO-DEL-PROYECTO.md`, `docs/auditorias/2026-12-22-auditoria-integral.md` | — | Bitácora, "Cómo se trabaja" y seguimiento de la revisión de Codex (tabla H-01…H-09) |

`dev:lan` y `preview:lan` **no se ejecutaron** (Vite 8.3.1 sigue instalado).

## 5. Pruebas (resultados exactos)

| Prueba | Resultado |
|---|---|
| `npm run test:rapido`, 1.ª corrida tras los cambios | **Falló en masa** (decenas de archivos con FAIL; no guardé el mensaje de error). Probablemente el incidente intermitente de Vitest, pero sin el registro no está demostrado |
| `vitest run` directo, justo después | 51 archivos, 667 pasaron + 1 falla esperada (668) |
| `npm run test:rapido` ×3 seguidas, con registro completo | Las 3: 51 archivos, 667 + 1 falla esperada; 0 errores "failed to find the current suite" |
| `npm run test:rapido` final (tras la documentación) | 51 archivos, 667 + 1 falla esperada |
| Recorridos `ratonLibre` y `tarjetaLugar` (Playwright, servidor en `127.0.0.1:5174`) | 2 de 2 pasaron (2,0 min) |

667 = las 662 de antes + las 5 de `servidorLocal.test.ts`. La falla esperada es la de `puertaConLlaveForzada.test.ts`
(el problema del 402, aún sin corregir). No se corrieron baterías largas.

## 6. Interfaces de escucha (Windows, `Get-NetTCPConnection -State Listen`)

| Servidor | Escucha | Nota |
|---|---|---|
| Antes de empezar | Nada en 5173, 5174, 5175 ni 4173 | |
| Playwright (durante los 2 recorridos) | `127.0.0.1:5174` (node, pid 24948), única escucha del proceso | 3 muestras; sin `0.0.0.0` ni `::` |
| `npm run dev` | `127.0.0.1:5173` | Vite muestra solo `Local: http://127.0.0.1:5173/`, sin línea "Network" |
| `npm run preview` (sobre una compilación en carpeta temporal) | `127.0.0.1:4173` | Solo `Local:` |
| Tras detener los dos (solo los procesos que inicié, por pid) | 0 escuchas en 5173 y 4173 | |

## 7. Evidencia oficial para B2 (Vite 8.3.8, sin instalar)

- **GHSA-p4f5-76q4-ffq7 / CVE-2026-140097** (crítico, CVSS 4.0 9.1; https://github.com/advisories/GHSA-p4f5-76q4-ffq7):
  una petición manipulada al servidor de desarrollo inyecta código en módulos virtuales; permite leer archivos fuera
  de `server.fs.allow` y ejecutar código en el servidor. **Solo afecta si el servidor se expone a la red** (`--host` o
  `server.host`): B1 quita esa condición por defecto. Afectadas `>=8.3.0 <8.3.7` (y otras líneas); corregida en
  **8.3.7**. El aviso dice que el arreglo de Vite 8.3.7 depende del de Rolldown 1.2.17.
- Los otros 6 avisos de 8.3.1 (base de npm, `registry.npmjs.org/-/npm/v1/security/advisories/bulk`) cubren
  `>=8.3.0 <=8.3.2`: launch-editor en Windows (uno alto), middleware entre orígenes y archivos fuera de `server.fs`.
  Algunos no necesitan `--host`: **B1 no basta; B2 sigue siendo necesario.**
- La misma base de npm: **vite 8.3.8: 0 avisos**; vite 8.4.5: 0; rolldown 1.2.19: ninguno.
- CHANGELOG (etiqueta `v8.3.8`): 8.3.7 (2026-11-09) "update Rolldown to v1.2.18"; 8.3.8 (2026-11-11) correcciones
  menores, sin cambios de Rolldown ni cambios incompatibles anunciados.
- `vite@8.3.8`: `rolldown ~1.2.18` → hoy instalaría **1.2.19** (la última 1.2.x; verificar con `npm ls` tras instalar).
  Hoy: vite 8.3.1 con rolldown 1.2.11 (lockfile). Node `^20.19.0 || >=22.12.0`; este equipo tiene **v26.14.0** (npm 11.21.3).
- Compatibilidad: `vitest@5.0.2` pide `vite ^6.4.0 || ^7.0.0 || ^8.0.0` y `@vitest/mocker@5.0.2` `^6 || ^7 || ^8`.

**Conclusión:** 8.3.8 cumple las condiciones pedidas; no hace falta otra alternativa.

## 8. Recomendación para B2

1. `npm install --save-dev --save-exact vite@8.3.8` (fija la versión; cambia solo `package.json` y `package-lock.json`).
2. `npm ls vite rolldown`: una sola vite 8.3.8 (vitest la comparte) y rolldown ≥ 1.2.18 (se espera 1.2.19).
3. `npm audit --json`: ningún aviso de vite; el resto (transitivos y Capacitor) se presenta sin tocar (sin `audit fix`).
4. `npm run build` a una carpeta temporal: tamaño del paquete contra el de la auditoría (1,21 MB / 348 KB comprimido)
   y el modo creador ausente.
5. `test:rapido`, recorridos cortos y, con autorización, la batería completa (~1 h).
6. Recién con 8.3.8 instalada: probar `dev:lan` una vez y comprobar que escucha en la red solo cuando se pide.
7. Vuelta atrás: restaurar `package.json` y `package-lock.json` (de Git) y `npm ci`.

## 9. Riesgos y pendientes

- **Vite 8.3.1 sigue instalado** hasta B2. Mientras tanto, nada de `dev:lan` ni `preview:lan`.
- **`AGENTS.md` vacío (0 bytes) apareció en la raíz a las 22:34:48**, durante B1. Ninguno de mis comandos lo crea;
  quizá una extensión del editor (Codex) o el creador. No lo toqué y no está en el respaldo.
- **Incidente de Vitest:** pasó otra vez en la primera corrida tras cambiar archivos (como las veces anteriores: tras la
  batería, con un archivo de prueba nuevo). Sin el mensaje de esa corrida. Queda para B8, con la comparación `D:` / `d:`.
- La regrabación manual de `directorNormal` (comentario del spec) levanta un Vite con la config de una etiqueta vieja
  (`host: true`): al hacerla, pasarle `--host 127.0.0.1`.
- Probar en el celular por Wi-Fi ahora pide `npm run dev:lan` (documentado).
- 13 archivos de `src/` en CRLF (hallazgo previo) y los hallazgos H-02…H-09 (B3–B9), abiertos.
