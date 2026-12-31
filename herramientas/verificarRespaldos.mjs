#!/usr/bin/env node
// Inventario y verificación de los respaldos de Las Paredes Oyen (hallazgo CX-08; decisión del creador D-032).
//
// Un inventario (texto, una línea por archivo) guarda, de cada respaldo: todas sus rutas relativas, el tamaño y el
// SHA-256 de cada archivo, los recuentos y cuáles son sus manifiestos internos. La verificación de una copia falla con
// un código distinto de cero ante CUALQUIER problema: un archivo que falta, uno que sobra, uno con otro contenido o
// tamaño, rutas duplicadas (también si solo cambian mayúsculas), un enlace, un manifiesto interno que no cuadra, un
// inventario mal formado o alterado (su huella va aparte, en INVENTARIO.txt.sha256), o un error de lectura.
//
// Uso:
//   node verificarRespaldos.mjs inventariar <carpeta-raíz> <INVENTARIO.txt> <respaldo> [<respaldo>…]
//   node verificarRespaldos.mjs verificar   <carpeta-raíz> <INVENTARIO.txt>
// Códigos: 0 todo correcto · 1 la verificación encontró problemas · 2 uso incorrecto o error al leer.
//
// Límites: comprueba que la copia es idéntica al inventario, no que el inventario describa un respaldo útil (eso lo
// prueba la reconstrucción). Una huella guardada junto a la copia no protege contra quien cambie las dos a propósito:
// por eso la del inventario se anota también en el informe del repositorio. Solo lee; nunca modifica un respaldo.
import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync, writeFileSync, existsSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const FORMATO = 'inventario-respaldos v1';
const HASH = /^[0-9a-f]{64}$/;

export function sha256(datos) {
  return createHash('sha256').update(datos).digest('hex');
}

/** Ruta relativa segura (con "/"): sin vacíos, sin "." ni "..", sin unidad ni barra inicial, sin "\". */
export function rutaValida(ruta) {
  if (typeof ruta !== 'string' || ruta === '' || ruta.includes('\\') || ruta.startsWith('/') || /^[A-Za-z]:/.test(ruta)) return false;
  return ruta.split('/').every((s) => s !== '' && s !== '.' && s !== '..' && !/[\u0000-\u001f]/.test(s));
}

/** Recorro una carpeta: archivos (ruta relativa, tamaño, SHA-256), carpetas vacías y enlaces (que no deberían existir). */
export function recorrer(raiz) {
  const archivos = []; const vacias = []; const enlaces = [];
  const visitar = (dir, rel) => {
    const entradas = readdirSync(dir, { withFileTypes: true });
    if (entradas.length === 0 && rel !== '') vacias.push(rel);
    for (const e of entradas) {
      const r = rel === '' ? e.name : `${rel}/${e.name}`;
      const p = join(dir, e.name);
      const st = lstatSync(p);
      if (st.isSymbolicLink()) { enlaces.push(r); continue; }
      if (st.isDirectory()) { visitar(p, r); continue; }
      if (!st.isFile()) { enlaces.push(r); continue; } // dispositivos, tuberías…: tampoco deberían estar
      const datos = readFileSync(p);
      archivos.push({ ruta: r, bytes: datos.length, sha256: sha256(datos) });
    }
  };
  visitar(raiz, '');
  const orden = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  archivos.sort((a, b) => orden(a.ruta, b.ruta)); vacias.sort(orden); enlaces.sort(orden);
  return { archivos, vacias, enlaces };
}

/** Los manifiestos internos que se comprueban contra la propia carpeta del respaldo (sus rutas son relativas a ella). */
export function esManifiestoInterno(rutaEnRespaldo) {
  return rutaEnRespaldo === 'SHA256SUMS-respaldo.txt' || rutaEnRespaldo === 'SHA256SUMS-contenido.txt';
}
/** Los archivos sin los que no se puede reconstruir (mensaje más claro si faltan). */
export function esNecesario(rutaEnRespaldo) {
  return /(^|\/)SHA256SUMS[^/]*\.txt$/.test(rutaEnRespaldo)
    || ['RECONSTRUCCION.md', 'FE-DE-ERRATAS.md', 'cambios-versionados.patch', 'base/repositorio.bundle', 'base/HEAD.txt'].includes(rutaEnRespaldo)
    || /^lista-[^/]+\.txt$/.test(rutaEnRespaldo);
}

/** Creo el texto del inventario de los respaldos indicados (carpetas dentro de `raiz`). */
export function crearInventario(raiz, respaldos, fecha = new Date().toISOString()) {
  if (!Array.isArray(respaldos) || respaldos.length === 0) throw new Error('No indicaste ningún respaldo.');
  const lineas = [`# ${FORMATO}`, `# creado ${fecha}`, '# ARCHIVO <sha256> <bytes> <respaldo>/<ruta> · VACIA <respaldo>/<ruta> · MANIFIESTO / NECESARIO <respaldo>/<ruta>'];
  let totalArchivos = 0; let totalBytes = 0;
  for (const nombre of respaldos) {
    if (!rutaValida(nombre) || nombre.includes('/')) throw new Error(`Nombre de respaldo no válido: ${nombre}`);
    const { archivos, vacias, enlaces } = recorrer(join(raiz, nombre));
    if (enlaces.length) throw new Error(`${nombre} contiene enlaces o archivos especiales: ${enlaces.join(', ')}`);
    const bytes = archivos.reduce((s, a) => s + a.bytes, 0);
    lineas.push(`RESPALDO ${nombre} archivos=${archivos.length} bytes=${bytes} vacias=${vacias.length}`);
    for (const a of archivos) {
      if (!rutaValida(a.ruta)) throw new Error(`Ruta no representable: ${nombre}/${a.ruta}`);
      lineas.push(`ARCHIVO ${a.sha256} ${a.bytes} ${nombre}/${a.ruta}`);
    }
    for (const v of vacias) lineas.push(`VACIA ${nombre}/${v}`);
    for (const a of archivos) if (esManifiestoInterno(a.ruta)) lineas.push(`MANIFIESTO ${nombre}/${a.ruta}`);
    for (const a of archivos) if (esNecesario(a.ruta)) lineas.push(`NECESARIO ${nombre}/${a.ruta}`);
    totalArchivos += archivos.length; totalBytes += bytes;
  }
  lineas.push(`FIN respaldos=${respaldos.length} archivos=${totalArchivos} bytes=${totalBytes}`);
  return lineas.join('\n') + '\n';
}

/** Leo y valido el inventario. Devuelvo { respaldos, errores }: cualquier rareza del formato es un error. */
export function leerInventario(texto) {
  const errores = [];
  const respaldos = new Map(); // nombre → { declarados, archivos: Map(ruta → {sha256, bytes}), vacias, manifiestos, necesarios }
  const vistas = new Map(); // ruta en minúsculas → ruta (duplicados, también por mayúsculas)
  let fin = null; let actual = null;
  if (typeof texto !== 'string' || texto.includes('\r')) errores.push('El inventario no es texto LF (¿lo cambió una copia en modo texto?).');
  const lineas = String(texto).split('\n');
  if (lineas.at(-1) === '') lineas.pop(); else errores.push('El inventario no termina en salto de línea (¿está cortado?).');
  if (lineas[0] !== `# ${FORMATO}`) errores.push(`Formato desconocido: se esperaba «# ${FORMATO}».`);
  const delRespaldo = (ruta, n) => {
    const nombre = ruta.split('/')[0];
    const r = respaldos.get(nombre);
    if (!r) { errores.push(`Línea ${n}: «${ruta}» no pertenece a ningún respaldo declarado antes.`); return null; }
    if (r !== actual) errores.push(`Línea ${n}: «${ruta}» está fuera del bloque de su respaldo.`);
    return { r, rel: ruta.slice(nombre.length + 1) };
  };
  lineas.forEach((l, i) => {
    const n = i + 1;
    if (fin !== null) { errores.push(`Línea ${n}: hay contenido después de FIN.`); return; }
    if (l.startsWith('# ')) { if (n > 3) errores.push(`Línea ${n}: comentario fuera de la cabecera.`); return; }
    let m;
    if ((m = /^RESPALDO (\S+) archivos=(\d+) bytes=(\d+) vacias=(\d+)$/.exec(l))) {
      if (!rutaValida(m[1]) || m[1].includes('/')) errores.push(`Línea ${n}: nombre de respaldo no válido.`);
      if (respaldos.has(m[1])) errores.push(`Línea ${n}: respaldo duplicado ${m[1]}.`);
      actual = { declarados: { archivos: +m[2], bytes: +m[3], vacias: +m[4] }, archivos: new Map(), vacias: new Set(), manifiestos: new Set(), necesarios: new Set() };
      respaldos.set(m[1], actual);
    } else if ((m = /^ARCHIVO ([0-9a-f]{64}) (\d+) (.+)$/.exec(l))) {
      if (!rutaValida(m[3])) { errores.push(`Línea ${n}: ruta no válida «${m[3]}».`); return; }
      const clave = m[3].toLowerCase();
      if (vistas.has(clave)) { errores.push(`Línea ${n}: ruta duplicada «${m[3]}» (ya estaba como «${vistas.get(clave)}»).`); return; }
      vistas.set(clave, m[3]);
      const d = delRespaldo(m[3], n); if (!d) return;
      if (d.rel === '') { errores.push(`Línea ${n}: archivo sin ruta dentro del respaldo.`); return; }
      d.r.archivos.set(d.rel, { sha256: m[1], bytes: +m[2] });
    } else if ((m = /^(VACIA|MANIFIESTO|NECESARIO) (.+)$/.exec(l))) {
      if (!rutaValida(m[2])) { errores.push(`Línea ${n}: ruta no válida «${m[2]}».`); return; }
      const d = delRespaldo(m[2], n); if (!d) return;
      const conjunto = { VACIA: d.r.vacias, MANIFIESTO: d.r.manifiestos, NECESARIO: d.r.necesarios }[m[1]];
      if (conjunto.has(d.rel)) errores.push(`Línea ${n}: ${m[1]} duplicado «${m[2]}».`);
      conjunto.add(d.rel);
      if (m[1] !== 'VACIA' && !d.r.archivos.has(d.rel)) errores.push(`Línea ${n}: ${m[1]} de un archivo que no está en el inventario «${m[2]}».`);
    } else if ((m = /^FIN respaldos=(\d+) archivos=(\d+) bytes=(\d+)$/.exec(l))) {
      fin = { respaldos: +m[1], archivos: +m[2], bytes: +m[3] };
    } else errores.push(`Línea ${n}: no la entiendo: «${l.slice(0, 80)}».`);
  });
  if (fin === null) errores.push('Falta la línea FIN: el inventario está incompleto.');
  if (respaldos.size === 0) errores.push('El inventario no declara ningún respaldo.');
  let totalA = 0; let totalB = 0;
  for (const [nombre, r] of respaldos) {
    const bytes = [...r.archivos.values()].reduce((s, a) => s + a.bytes, 0);
    if (r.archivos.size !== r.declarados.archivos) errores.push(`${nombre}: declara ${r.declarados.archivos} archivos y lista ${r.archivos.size}.`);
    if (bytes !== r.declarados.bytes) errores.push(`${nombre}: declara ${r.declarados.bytes} bytes y suma ${bytes}.`);
    if (r.vacias.size !== r.declarados.vacias) errores.push(`${nombre}: declara ${r.declarados.vacias} carpetas vacías y lista ${r.vacias.size}.`);
    totalA += r.archivos.size; totalB += bytes;
  }
  if (fin && (fin.respaldos !== respaldos.size || fin.archivos !== totalA || fin.bytes !== totalB)) errores.push('La línea FIN no cuadra con lo listado.');
  return { respaldos, errores };
}

/** Compruebo un manifiesto interno estilo sha256sum («hash  ruta» o «hash *ruta») contra la carpeta del respaldo. */
export function comprobarManifiestoInterno(dirRespaldo, rutaManifiesto, nombre) {
  const errores = [];
  const texto = readFileSync(join(dirRespaldo, rutaManifiesto), 'utf8');
  const vistas = new Set();
  const lineas = texto.split('\n'); if (lineas.at(-1) === '') lineas.pop();
  if (lineas.length === 0) errores.push(`${nombre}/${rutaManifiesto}: el manifiesto está vacío.`);
  for (const l of lineas) {
    const m = /^([0-9a-f]{64}) [ *](.+)$/.exec(l);
    // `find . | xargs sha256sum` escribe las rutas como «./ruta» (así es el manifiesto de la Fase 0): es válido.
    const ruta = m ? m[2].replace(/^\.\//, '') : '';
    if (!m || !rutaValida(ruta)) { errores.push(`${nombre}/${rutaManifiesto}: línea no válida «${l.slice(0, 80)}».`); continue; }
    if (vistas.has(ruta.toLowerCase())) { errores.push(`${nombre}/${rutaManifiesto}: ruta duplicada «${ruta}».`); continue; }
    vistas.add(ruta.toLowerCase());
    const p = join(dirRespaldo, ruta);
    if (!existsSync(p)) { errores.push(`${nombre}/${rutaManifiesto}: falta «${ruta}».`); continue; }
    if (sha256(readFileSync(p)) !== m[1]) errores.push(`${nombre}/${rutaManifiesto}: «${ruta}» no coincide.`);
  }
  return { errores, lineas: lineas.length };
}

/** Verifico los respaldos de `raiz` contra el inventario. Devuelvo { errores, avisos, resumen }. */
export function verificar(raiz, rutaInventario) {
  const errores = []; const avisos = []; const resumen = [];
  const textoInv = readFileSync(rutaInventario);
  const rutaHuella = `${rutaInventario}.sha256`;
  if (!existsSync(rutaHuella)) errores.push(`Falta la huella del inventario (${rutaHuella}): no puedo saber si el inventario está intacto.`);
  else {
    const m = /^([0-9a-f]{64}) [ *](.+)\n?$/.exec(readFileSync(rutaHuella, 'utf8'));
    if (!m) errores.push('La huella del inventario está mal formada.');
    else if (m[1] !== sha256(textoInv)) errores.push('El inventario NO coincide con su huella: está alterado o es otro.');
  }
  const { respaldos, errores: deFormato } = leerInventario(textoInv.toString('utf8'));
  errores.push(...deFormato);
  for (const [nombre, r] of respaldos) {
    const dir = join(raiz, nombre);
    if (!existsSync(dir)) { errores.push(`${nombre}: la carpeta del respaldo no existe.`); continue; }
    const real = recorrer(dir);
    for (const e of real.enlaces) errores.push(`${nombre}: «${e}» es un enlace o un archivo especial.`);
    const enDisco = new Map(real.archivos.map((a) => [a.ruta, a]));
    const minusculas = new Map();
    for (const a of real.archivos) {
      const k = a.ruta.toLowerCase();
      if (minusculas.has(k)) errores.push(`${nombre}: rutas que solo difieren en mayúsculas: «${minusculas.get(k)}» y «${a.ruta}».`);
      minusculas.set(k, a.ruta);
    }
    let correctos = 0;
    for (const [ruta, esperado] of r.archivos) {
      const a = enDisco.get(ruta);
      if (!a) { errores.push(`${nombre}: FALTA «${ruta}»${r.necesarios.has(ruta) ? ' (necesario para reconstruir)' : ''}.`); continue; }
      if (a.bytes !== esperado.bytes) errores.push(`${nombre}: «${ruta}» tiene ${a.bytes} bytes y debería tener ${esperado.bytes}.`);
      else if (a.sha256 !== esperado.sha256) errores.push(`${nombre}: «${ruta}» tiene OTRO contenido (SHA-256 distinto).`);
      else correctos++;
    }
    for (const a of real.archivos) if (!r.archivos.has(a.ruta)) errores.push(`${nombre}: SOBRA «${a.ruta}» (no está en el inventario).`);
    for (const v of r.vacias) if (!real.vacias.includes(v)) errores.push(`${nombre}: falta la carpeta vacía «${v}».`);
    for (const v of real.vacias) if (!r.vacias.has(v)) errores.push(`${nombre}: sobra la carpeta vacía «${v}».`);
    let internos = 0;
    for (const man of r.manifiestos) {
      if (!enDisco.has(man)) continue; // ya contado como faltante
      const c = comprobarManifiestoInterno(dir, man, nombre);
      errores.push(...c.errores); internos += c.lineas;
    }
    resumen.push(`${nombre}: ${correctos}/${r.archivos.size} archivos correctos en disco (${real.archivos.length} presentes), ${r.manifiestos.size} manifiestos internos con ${internos} entradas comprobadas.`);
  }
  try {
    for (const e of readdirSync(raiz, { withFileTypes: true })) {
      if (e.isDirectory() && !respaldos.has(e.name) && !resolve(join(raiz, e.name)).startsWith(resolve(rutaInventario, '..'))) avisos.push(`En la raíz hay otra carpeta que el inventario no cubre: ${e.name}`);
    }
  } catch { /* la raíz ya dio error arriba */ }
  return { errores, avisos, resumen };
}

function principal(args) {
  const [orden, raiz, inventario, ...resto] = args;
  if (orden === 'inventariar' && raiz && inventario && resto.length) {
    const texto = crearInventario(raiz, resto);
    if (existsSync(inventario)) throw new Error(`No sobrescribo un inventario que ya existe: ${inventario}`);
    writeFileSync(inventario, texto, { flag: 'wx' });
    writeFileSync(`${inventario}.sha256`, `${sha256(Buffer.from(texto))}  ${inventario.split(/[\\/]/).at(-1)}\n`, { flag: 'wx' });
    console.log(`Inventario creado: ${inventario} (${texto.split('\n').length - 1} líneas), huella en ${inventario}.sha256`);
    return 0;
  }
  if (orden === 'verificar' && raiz && inventario && resto.length === 0) {
    const { errores, avisos, resumen } = verificar(raiz, inventario);
    for (const r of resumen) console.log(r);
    for (const a of avisos) console.log(`AVISO: ${a}`);
    for (const e of errores) console.error(`ERROR: ${e}`);
    console.log(errores.length === 0 ? 'VERIFICACIÓN CORRECTA: la copia es idéntica al inventario.' : `VERIFICACIÓN FALLIDA: ${errores.length} problema(s).`);
    return errores.length === 0 ? 0 : 1;
  }
  console.error('Uso: node verificarRespaldos.mjs inventariar <raíz> <INVENTARIO.txt> <respaldo>…\n     node verificarRespaldos.mjs verificar <raíz> <INVENTARIO.txt>');
  return 2;
}

// Solo corro como programa si me invocan directamente (importarme no hace nada). No hay marca para saltarse nada:
// si me ejecutan, verifico o termino con error.
const invocado = process.argv[1] && (() => { try { return pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url; } catch { return false; } })();
if (invocado) {
  let codigo = 2;
  try { codigo = principal(process.argv.slice(2)); } catch (e) { console.error(`ERROR: ${e instanceof Error ? e.message : String(e)}`); codigo = 2; }
  process.exitCode = codigo;
}
