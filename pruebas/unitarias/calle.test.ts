// La calle (C4, tanda 1) sin navegador: las celdas nuevas de la rejilla (el portal 'S' y afuera ','), la puerta
// principal que tapa el portal hasta abrirse del todo, y los datos de la calle del Piso 1 (que la entrada, la puerta,
// el farol, los carros y las vallas cuadren entre sí y con la rejilla). Lo que se ve se prueba caminando
// (pruebas/recorridos/piso1.spec.ts); aquí, que los números no se contradigan.
import { describe, expect, it } from 'vitest';
import { CONFIG } from '../../src/config/ConfiguracionJuego';
import { CERRADURAS, MEDIDAS_PUERTA_PRINCIPAL, PuertaPrincipal, banderaCerradura } from '../../src/interaccion/objetos/PuertaPrincipal';
import { columnasDeAfuera } from '../../src/mundo/Exterior';
import { BRAZO_FAROL, medidasCalle } from '../../src/mundo/ModeloExterior';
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
