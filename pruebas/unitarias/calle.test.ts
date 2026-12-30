// La calle (C4, tanda 1) sin navegador: las celdas nuevas de la rejilla (el portal 'S' y afuera ','), la puerta
// principal que tapa el portal hasta abrirse del todo, y los datos de la calle del Piso 1 (que la entrada, la puerta,
// el farol, los carros y las vallas cuadren entre sí y con la rejilla). Lo que se ve se prueba caminando
// (pruebas/recorridos/piso1.spec.ts); aquí, que los números no se contradigan.
import { MeshStandardMaterial, ShaderLib, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { CONFIG } from '../../src/config/ConfiguracionJuego';
import { CERRADURAS, MEDIDAS_PUERTA_PRINCIPAL, PuertaPrincipal, banderaCerradura } from '../../src/interaccion/objetos/PuertaPrincipal';
import { columnasDeAfuera } from '../../src/mundo/Exterior';
import { ponerCosa } from '../../src/mundo/calle/Cosas';
import { entradaDeLuz } from '../../src/mundo/calle/LuzPuerta';
import { Piezas } from '../../src/mundo/calle/Piezas';
import { BRAZO_FAROL, RADIO_TENDIDO } from '../../src/mundo/calle/Postes';
import type { CajaColision } from '../../src/mundo/Colisiones';
import { crearAireMojado, empedrar, mojarSuelo } from '../../src/render/SueloMojado';
import { COLUMNAS_MURO, hastaColumna, medidasCalle } from '../../src/mundo/ModeloExterior';
import { Rejilla } from '../../src/mundo/Rejilla';
import type { DefInteractuable } from '../../src/mundo/datos/TiposMapa';
import { PISO_1 } from '../../src/pisos/piso1';
import { crearContextoFalso } from './contextoFalso';

const C = CONFIG.celda;

describe('Las celdas de la calle en la rejilla', () => {
  // Un vestíbulo (fila 1), el portal en medio de su muro (fila 2) y la calle (fila 3).
  const r = new Rejilla(['#####', '#...#', '##S##', '#,,,#', '#####']);

  it('afuera (",") no es muro (se ve y se oye a través) ni transitable (ni ella ni el director van), pero se pisa', () => {
    expect(r.esExterior(1, 3)).toBe(true);
    expect(r.esMuro(1, 3)).toBe(false);
    expect(r.esTransitable(1, 3)).toBe(false);
    expect(r.esPisable(1, 3)).toBe(true);
  });

  it('el portal ("S") se pisa y es transitable, pero para la vista y el sonido es una puerta', () => {
    expect(r.esPortal(2, 2)).toBe(true);
    expect(r.esMuro(2, 2)).toBe(false);
    expect(r.esTransitable(2, 2)).toBe(true);
    const cerrado = () => true;
    const abierto = () => false;
    // Del vestíbulo a la calle, cruzando el portal.
    const [ax, az, bx, bz] = [2.5 * C, 1.5 * C, 2.5 * C, 3.5 * C];
    expect(r.hayLineaDeVision(ax, az, bx, bz, cerrado)).toBe(false);
    expect(r.hayLineaDeVision(ax, az, bx, bz, abierto)).toBe(true);
    expect(r.contarObstaculos(ax, az, bx, bz, cerrado)).toBeCloseTo(0.6);
    expect(r.contarObstaculos(ax, az, bx, bz, abierto)).toBe(0);
  });

  it('un muro y el piso de siempre no cambian', () => {
    expect(r.esPisable(0, 0)).toBe(false);
    expect(r.esPisable(1, 1)).toBe(true);
    expect(r.esExterior(1, 1)).toBe(false);
  });
});

describe('La puerta principal tapa el portal hasta abrirse del todo', () => {
  const DEF: DefInteractuable = { tipo: 'salida', id: 'puerta', x: 16, y: 13.98, rot: 180, objeto: 'llaves', bandera: 'puerta:abierta' };

  function armar(banderas: string[]) {
    const marcadas = new Set(banderas);
    const falso = crearContextoFalso({ progreso: { tiene: (b: string) => marcadas.has(b), marcar: (b: string) => marcadas.add(b), tieneObjeto: () => true } });
    const puerta = new PuertaPrincipal(DEF);
    puerta.restablecer(falso.ctx);
    return { puerta, falso };
  }
  const todas = CERRADURAS.map((_, i) => banderaCerradura(i + 1));

  it('cerrada, y aun con las tres cerraduras abiertas (entreabierta), tapa el paso; abierta del todo, no', () => {
    const { puerta } = armar(todas);
    expect(puerta.pasable).toBe(false);
    const caja = puerta.cajaColision();
    expect(caja).not.toBeNull();
    // Tapa el hueco entre las jambas: todo el ancho de la puerta, del lado de afuera del vestíbulo.
    expect(caja!.maxX - caja!.minX).toBeCloseTo(MEDIDAS_PUERTA_PRINCIPAL.ancho);
    expect(caja!.minZ).toBeCloseTo(13.98 * C, 1);
    expect(caja!.maxZ).toBeGreaterThan(13.98 * C + 0.2);
    puerta.abrirDelTodo();
    expect(puerta.pasable).toBe(true);
    expect(puerta.cajaColision()).toBeNull();
  });

  it('no se abre del todo sin las tres cerraduras', () => {
    const { puerta } = armar(todas.slice(0, 2));
    puerta.abrirDelTodo();
    expect(puerta.pasable).toBe(false);
    expect(puerta.cajaColision()).not.toBeNull();
  });

  it('al cargar vuelve a quedar cerrada (abrirla del todo no se guarda)', () => {
    const { puerta, falso } = armar(todas);
    puerta.abrirDelTodo();
    puerta.restablecer(falso.ctx);
    expect(puerta.pasable).toBe(false);
  });

  it('las celdas que tiene detrás son las dos del portal del Piso 1', () => {
    const { puerta } = armar([]);
    const r = new Rejilla(PISO_1.mapa.rejilla);
    const celdas = puerta.celdasDetras(r).map((c) => `${c.gx},${c.gy}`).sort();
    expect(celdas).toEqual(['15,14', '16,14']);
    expect(celdas.every((k) => r.esPortal(Number(k.split(',')[0]), Number(k.split(',')[1])))).toBe(true);
  });
});

describe('La calle del Piso 1 cuadra con su rejilla', () => {
  const mapa = PISO_1.mapa;
  const ext = mapa.exterior!;
  const r = new Rejilla(mapa.rejilla);
  const m = medidasCalle(ext);
  const salida = mapa.interactuables.find((i) => i.tipo === 'salida')!;
  const farol = mapa.lamparas.find((l) => l.tipo === 'farol')!;

  it('el Piso 1 tiene calle, y la fachada es el borde sur del edificio (la primera fila de afuera)', () => {
    expect(ext).toBeDefined();
    for (let gx = 0; gx < r.ancho; gx++) {
      expect(r.esExterior(gx, ext.edificio.y1 - 1), `fila ${ext.edificio.y1 - 1} es del edificio`).toBe(false);
    }
    expect(r.esExterior(5, ext.edificio.y1)).toBe(true);
  });

  it('el hueco de la entrada son las celdas del portal, y la puerta principal está centrada en él', () => {
    for (let gx = ext.entrada.x0; gx < ext.entrada.x1; gx++) expect(r.esPortal(gx, ext.edificio.y1 - 1), `celda ${gx}`).toBe(true);
    expect(r.esPortal(ext.entrada.x0 - 1, ext.edificio.y1 - 1)).toBe(false);
    expect(r.esPortal(ext.entrada.x1, ext.edificio.y1 - 1)).toBe(false);
    expect(salida.x).toBeCloseTo((ext.entrada.x0 + ext.entrada.x1) / 2);
    // La puerta va en el muro del vestíbulo, justo antes del portal.
    expect(salida.y).toBeGreaterThan(ext.edificio.y1 - 1.1);
    expect(salida.y).toBeLessThan(ext.edificio.y1 - 1);
    expect(MEDIDAS_PUERTA_PRINCIPAL.ancho).toBeLessThan((ext.entrada.x1 - ext.entrada.x0) * C);
  });

  it('el muro del lote de enfrente cae en la primera fila de muro después de la calle', () => {
    const ultimaFila = Math.max(...Array.from({ length: r.alto }, (_, gy) => gy).filter((gy) => r.esExterior(5, gy)));
    expect(m.zFondo).toBeCloseTo((ultimaFila + 1) * C, 3);
  });

  it('toda celda de afuera es de la habitación "calle" (los pasos, la reverberación y el anuncio del lugar)', () => {
    const calle = mapa.habitaciones.find((h) => h.reverb === 'exterior')!;
    expect(calle).toBeDefined();
    const fuera: string[] = [];
    for (let gy = 0; gy < r.alto; gy++) {
      for (let gx = 0; gx < r.ancho; gx++) {
        if (r.esExterior(gx, gy) && !(gx >= calle.x0 && gx <= calle.x1 && gy >= calle.y0 && gy <= calle.y1)) fuera.push(`${gx},${gy}`);
      }
    }
    expect(fuera).toEqual([]);
  });

  it('las vallas van en los bordes de lo que se camina, más allá de la puerta y del farol', () => {
    const [gx0, gx1] = columnasDeAfuera(r);
    expect(gx0 * C).toBeLessThan(farol.x * C - 2);
    expect((gx1 + 1) * C).toBeGreaterThan(salida.x * C + 5);
  });

  it('el poste del farol está en el andén de enfrente, en una celda de afuera, y su brazo sobre la calle', () => {
    const giro = ((farol.rot ?? 0) * Math.PI) / 180;
    const pie = { x: farol.x * C + Math.sin(giro) * BRAZO_FAROL, z: farol.y * C + Math.cos(giro) * BRAZO_FAROL };
    expect(pie.z).toBeGreaterThan(m.zBordilloOpuesto);
    expect(pie.z).toBeLessThan(m.zFondo - 0.5);
    expect(r.esExterior(r.aCelda(pie.x), r.aCelda(pie.z))).toBe(true);
    // La cabeza alumbra la calzada (el brazo apunta hacia el edificio).
    expect(farol.y * C).toBeLessThan(m.zBordilloOpuesto);
    expect(farol.estado, 'se prende con la puerta abierta').toBe('apagada');
    expect(PISO_1.luzPorBandera[ext.visibleCon]?.lamparas?.[farol.id]).toBe('encendida');
  });

  it('los carros están en la calzada, dentro de lo que se camina, y ninguno tapa el camino recto de la puerta al farol', () => {
    const giro = ((farol.rot ?? 0) * Math.PI) / 180;
    const pie = { x: farol.x * C + Math.sin(giro) * BRAZO_FAROL, z: farol.y * C + Math.cos(giro) * BRAZO_FAROL };
    const puerta = { x: salida.x * C, z: ext.edificio.y1 * C };
    for (const c of ext.carros ?? []) {
      const [x, z] = [c.x * C, c.y * C];
      expect(z - 0.85, `carro en (${c.x}, ${c.y})`).toBeGreaterThan(m.zBordillo);
      expect(z + 0.85, `carro en (${c.x}, ${c.y})`).toBeLessThan(m.zBordilloOpuesto);
      // Distancia del centro del carro al segmento puerta → farol: más que medio carro y medio jugador.
      const [dx, dz] = [pie.x - puerta.x, pie.z - puerta.z];
      const t = Math.max(0, Math.min(1, ((x - puerta.x) * dx + (z - puerta.z) * dz) / (dx * dx + dz * dz)));
      const d = Math.hypot(x - (puerta.x + dx * t), z - (puerta.z + dz * t));
      expect(d, `carro en (${c.x}, ${c.y})`).toBeGreaterThan(2.1 + 0.5);
    }
  });
});

describe('Lo que hay en la calle (M32) no estorba', () => {
  const mapa = PISO_1.mapa;
  const ext = mapa.exterior!;
  const r = new Rejilla(mapa.rejilla);
  const m = medidasCalle(ext);
  const salida = mapa.interactuables.find((i) => i.tipo === 'salida')!;
  const farol = mapa.lamparas.find((l) => l.tipo === 'farol')!;
  const giro = ((farol.rot ?? 0) * Math.PI) / 180;
  const pie = { x: farol.x * C + Math.sin(giro) * BRAZO_FAROL, z: farol.y * C + Math.cos(giro) * BRAZO_FAROL };
  const puerta = { x: salida.x * C, z: ext.edificio.y1 * C };
  const util = { mate: new Piezas(), liso: new Piezas() };
  const cajas: Array<{ que: string; caja: CajaColision }> = [];
  for (const d of ext.cosas ?? []) {
    const caja = ponerCosa(util, d, d.x * C, d.y * C, 0);
    if (caja) cajas.push({ que: `${d.tipo} (${d.x}, ${d.y})`, caja });
  }
  const zPostes = m.zBordilloOpuesto + 0.42;
  for (const q of ext.tendido ?? []) cajas.push({ que: `poste ${q.x}`, caja: { minX: q.x * C - RADIO_TENDIDO, maxX: q.x * C + RADIO_TENDIDO, minZ: zPostes - RADIO_TENDIDO, maxZ: zPostes + RADIO_TENDIDO } });
  const distancia = (c: CajaColision, x: number, z: number) => Math.hypot(Math.max(c.minX - x, 0, x - c.maxX), Math.max(c.minZ - z, 0, z - c.maxZ));

  it('hay cosas, y ninguna queda a menos de un paso del camino recto de la puerta al farol', () => {
    expect(cajas.length).toBeGreaterThan(8);
    for (const { que, caja } of cajas) {
      for (let t = 0; t <= 1; t += 0.01) expect(distancia(caja, puerta.x + (pie.x - puerta.x) * t, puerta.z + (pie.z - puerta.z) * t), que).toBeGreaterThan(0.8);
    }
  });

  it('desde la puerta se llega caminando a todo lo que quedó libre: ni callejones cerrados ni un sitio donde quedarme atrapado', () => {
    const paso = 0.2;
    const radio = 0.32;
    const [gx0, gx1] = columnasDeAfuera(r);
    const libre = (x: number, z: number) =>
      x > gx0 * C + radio && x < (gx1 + 1) * C - radio && z > m.zFachada + radio && z < m.zFondo - radio && cajas.every(({ caja }) => distancia(caja, x, z) > radio);
    const clave = (i: number, j: number) => `${i},${j}`;
    const [i0, j0] = [Math.round(puerta.x / paso), Math.round((puerta.z + 0.8) / paso)];
    const vistos = new Set([clave(i0, j0)]);
    const cola = [[i0, j0]];
    while (cola.length) {
      const [i, j] = cola.pop()!;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = clave(i + a, j + b);
        if (vistos.has(k) || !libre((i + a) * paso, (j + b) * paso)) continue;
        vistos.add(k);
        cola.push([i + a, j + b]);
      }
    }
    let total = 0;
    for (let i = 0; i < 260; i++) for (let j = 0; j < 260; j++) if (libre(i * paso, j * paso)) total++;
    expect(vistos.size).toBeGreaterThan(2000);
    expect(vistos.size / total).toBeGreaterThan(0.99);
  });

  it('la luz del farol entra hacia adentro del vestíbulo, alejándose de él, y no más de unos pasos', () => {
    const { dx, dz } = entradaDeLuz(new Vector3(farol.x * C, 6, farol.y * C), salida.x * C, 18, 2.1);
    expect(dz).toBeLessThan(-1);
    expect(Math.sign(dx)).toBe(Math.sign(salida.x - farol.x));
    expect(Math.hypot(dx, dz)).toBeLessThanOrEqual(6.41);
  });

  it('los letreros traen lo que dicen desde el mapa, y ninguna columna del muro tapa la pintada ni los afiches', () => {
    const a = ext.avisos!;
    expect(a.nombre).toContain('_');
    expect(a.obra.length).toBeGreaterThan(2);
    const xC = ((ext.entrada.x0 + ext.entrada.x1) / 2) * C;
    for (const [x, medio] of [[a.xGrafiti, 1.8], ...a.xAfiches.map((x) => [x, 0.95])]) expect(hastaColumna(x * C, xC), `en x = ${x}`).toBeGreaterThan(medio + COLUMNAS_MURO.ancho);
  });
});

describe('El suelo mojado se engancha en el sombreador de Three (M32)', () => {
  const aire = crearAireMojado({ cenit: 0, horizonte: 0, resplandor: 0, sodio: 0 });
  const armar = (material: MeshStandardMaterial) => {
    const s = { vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader, uniforms: {} as Record<string, unknown> };
    material.onBeforeCompile(s as never, null as never);
    return s;
  };

  for (const detalle of [0, 1, 2] as const) {
    it(`(detalle ${detalle}) la calzada lleva sus líneas, los dos llevan charcos y reflejos, y en Baja no se calculan los faroles`, () => {
      const [calzada, anden] = [new MeshStandardMaterial(), new MeshStandardMaterial()];
      mojarSuelo(calzada, aire, { calzada: { zBordillo: 23, zOpuesto: 30, cebra: [16, 19] }, detalle });
      mojarSuelo(anden, aire, { detalle });
      for (const [cual, m] of [['calzada', calzada], ['anden', anden]] as const) {
        const s = armar(m);
        expect(s.vertexShader).toContain('pSuelo = (modelMatrix');
        for (const e of ['charcoSuelo = smoothstep', 'roughnessFactor = mix(roughnessFactor, 0.07, charcoSuelo);', 'reflejoSuelo(pSuelo, nSuelo, material.roughness)', `#define FAROLES_SUELO ${[0, 4, 7][detalle]}`]) expect(s.fragmentShader, `${cual}: ${e}`).toContain(e);
        expect(s.fragmentShader.includes('enCebra')).toBe(cual === 'calzada');
        expect(s.uniforms.uVelo).toBe(aire.uVelo);
      }
      expect(calzada.customProgramCacheKey()).not.toBe(anden.customProgramCacheKey());
    });
  }

  it('el escombro también', () => {
    const m = new MeshStandardMaterial({ vertexColors: true });
    empedrar(m);
    expect(armar(m).fragmentShader).toContain('pedazoSuelo(g * 2.3)');
  });
});
