// El derrumbe del edificio y el final en la calle (C4, tandas 2 a 4) sin navegador:
// - los tiempos de la caída (lo que comparten la imagen y el sonido) y el polvo que sube y se asienta;
// - las piezas: parten exactamente donde estaba la fachada, caen hacia la calle, no atraviesan el suelo, se quedan
//   quietas y no llegan al farol donde estoy mirando;
// - la secuencia del final con un contexto falso: el golpe en el vidrio, las ventanas que revientan, el farol (solo
//   mirar), el derrumbe con lo de adentro oculto, "Sobreviviste" una vez y la pantalla final; y "Sin sustos fuertes"
//   baja su grito;
// - los sonidos nuevos: números finitos, no vacíos, sin pasarse de 1.
// Cómo se ve se prueba caminando (pruebas/recorridos/piso1.spec.ts).
import { Group, Texture, type Mesh } from 'three';
import { describe, expect, it } from 'vitest';
import { RECETAS_CALLE } from '../../src/audio/sintesis/RecetasCalle';
import type { IdSonido, OpcionesSonido } from '../../src/audio/TiposAudio';
import { AJUSTES_POR_DEFECTO } from '../../src/config/Ajustes';
import { CONFIG } from '../../src/config/ConfiguracionJuego';
import { EfectosCamara } from '../../src/jugador/EfectosCamara';
import { alturaMonton, Derrumbe, DERRUMBE, espesorPolvo, hundimiento, momentoDeCaida } from '../../src/mundo/Derrumbe';
import { altoEdificio, medidasCalle, panelesFachada, PISO_FACHADA } from '../../src/mundo/ModeloExterior';
import type { AccionesGuion } from '../../src/narrativa/AccionesGuion';
import { PISO_1 } from '../../src/pisos/piso1';
import type { TexturasSuperficie } from '../../src/render/texturas/TexturasExterior';
import { FinalCalle, SOBREVIVISTE, TEXTOS_FINAL, TIEMPOS_FINAL } from '../../src/pisos/piso1/finalCalle';
import { TEXTOS_TRAS_CREDITOS } from '../../src/pisos/piso1/trasLosCreditos';
import { CREDITOS } from '../../src/config/Creditos';
import { HABLANTES, hablanteDe, separarCita } from '../../src/voz/Hablantes';
import { crearContextoFalso } from './contextoFalso';

const def = PISO_1.mapa.exterior!;
const C = CONFIG.celda;
// Texturas vacías: en node no hay lienzo (el material solo las guarda).
const fachada = { color: new Texture(), rugosidad: new Texture() } as unknown as TexturasSuperficie;

interface PiezaVista {
  pos: { x: number; y: number; z: number };
  centro: { x: number; y: number; z: number };
  estado: string;
}
const piezasDe = (d: Derrumbe) => (d as unknown as { piezas: PiezaVista[]; escombros: PiezaVista[] });

describe('Los tiempos del derrumbe', () => {
  const alto = altoEdificio(def);

  it('la base cede primero; luego cada piso toca el suelo después del de abajo, y todo cae en menos de 5 s', () => {
    expect(momentoDeCaida(0)).toBeLessThan(DERRUMBE.baseCede);
    for (let k = 1; k <= def.edificio.pisos; k++) expect(momentoDeCaida(k)).toBeGreaterThan(momentoDeCaida(k - 1));
    expect(momentoDeCaida(def.edificio.pisos)).toBeLessThan(5);
    // Al tocar el suelo el piso k, la masa se hundió justo k pisos.
    expect(hundimiento(momentoDeCaida(3), alto)).toBeCloseTo(3 * PISO_FACHADA, 5);
    expect(hundimiento(100, alto)).toBe(alto);
    expect(hundimiento(DERRUMBE.baseCede, alto)).toBe(0);
  });

  it('los golpes del sonido del derrumbe caen cuando los pisos tocan el suelo (±0.05 s)', () => {
    // Los mismos números escritos en la receta (RecetasCalle: derrumbe).
    const fuente = [0.35, 2.22, 2.9, 3.41, 3.85, 4.24];
    fuente.forEach((t, k) => expect(Math.abs(t - momentoDeCaida(k))).toBeLessThan(0.05));
  });

  it('el polvo: nada al empezar, espeso cuando la nube llega, y se asienta sin irse del todo', () => {
    expect(espesorPolvo(0)).toBe(0);
    expect(espesorPolvo(1)).toBe(0);
    expect(espesorPolvo(7.5)).toBeGreaterThan(0.9);
    const tarde = espesorPolvo(TIEMPOS_FINAL.fundido - TIEMPOS_FINAL.derrumbe);
    expect(tarde).toBeLessThan(0.7);
    expect(tarde).toBeGreaterThan(0.38);
  });

  it('el montón: alto donde estaba el edificio, se derrama sobre el andén y no llega a la calzada de enfrente', () => {
    const m = medidasCalle(def);
    const xC = ((def.edificio.x0 + def.edificio.x1) / 2) * C;
    const xA = def.edificio.x0 * C;
    const xB = def.edificio.x1 * C;
    expect(alturaMonton(xC, m.zFachada - 2, xA, xB, m.zFachada)).toBeGreaterThan(2);
    expect(alturaMonton(xC, m.zFachada + 2, xA, xB, m.zFachada)).toBeGreaterThan(0.3);
    expect(alturaMonton(xC, m.zFachada + 6, xA, xB, m.zFachada)).toBe(0);
    expect(alturaMonton(xB + 5, m.zFachada - 2, xA, xB, m.zFachada)).toBe(0);
  });
});

describe('Las piezas del derrumbe', () => {
  const m = medidasCalle(def);

  for (const detalle of [0, 2] as const) {
    it(`(detalle ${detalle}) parten donde estaba la fachada, caen a la calle, se quedan quietas y no cruzan la calzada`, () => {
      const edificio = new Group();
      const d = new Derrumbe(def, fachada, edificio, detalle);
      const { piezas, escombros } = piezasDe(d);
      // Tantas piezas como paneles (por 1 o 4) más la marquesina.
      const paneles = panelesFachada(def).length;
      expect(piezas.length).toBeGreaterThanOrEqual(paneles + 1);
      expect(edificio.visible).toBe(true);
      d.iniciar();
      expect(edificio.visible).toBe(false);
      for (const p of piezas) expect(p.pos.z).toBeCloseTo(p.centro.z, 5);
      let minY = Infinity;
      for (let t = 0; t < 20; t += 1 / 30) {
        d.actualizar(1 / 30);
        for (const p of piezas) minY = Math.min(minY, p.pos.y);
      }
      expect(minY).toBeGreaterThan(-0.3);
      const todas = [...piezas, ...escombros];
      const quietas = todas.filter((p) => p.estado === 'quieta').length;
      expect(quietas / todas.length).toBeGreaterThan(0.9);
      expect(piezas.every((p) => p.estado !== 'pegada')).toBe(true);
      // Hacia la calle, no hacia adentro; y sin pasar mucho del bordillo: el farol donde miro queda al otro lado de la
      // calzada (yo, a ~2 m de él) y nada debe caerme a los pies.
      const enLaCalle = piezas.filter((p) => p.pos.z > m.zFachada - 0.5).length;
      expect(enLaCalle / piezas.length).toBeGreaterThan(0.6);
      const lejos = todas.reduce((a, p) => (p.pos.z > a.pos.z ? p : a));
      expect(lejos.pos.z, `la que más lejos llegó: ${lejos.estado} en z=${lejos.pos.z.toFixed(2)}`).toBeLessThan(m.zBordillo + 2.5);
      // Reiniciar: todo como antes.
      d.reiniciar();
      expect(edificio.visible).toBe(true);
      expect(d.empezado).toBe(false);
      for (const p of piezas) expect(p.pos.y).toBeCloseTo(p.centro.y, 5);
    });
  }
});

describe('Lo que sale de la fachada (alféizares, rejas, el nombre, los tanques) cae con ella (M32)', () => {
  it('se hunde lo mismo que la masa, desaparece al terminar de caer y vuelve a su sitio al reiniciar', () => {
    const relieve = new Group();
    const d = new Derrumbe(def, fachada, new Group(), 0, relieve);
    expect([relieve.visible, relieve.position.y, relieve.rotation.x]).toEqual([true, 0, 0]);
    d.iniciar();
    let antes = 0;
    let conFachada = 0;
    for (let t = 0; t < 8; t += 1 / 60) {
      d.actualizar(1 / 60);
      const s = hundimiento(d.tiempo, altoEdificio(def));
      expect(relieve.position.y).toBeLessThanOrEqual(antes + 1e-6);
      antes = relieve.position.y;
      if (s < altoEdificio(def)) {
        conFachada++;
        expect(relieve.visible).toBe(true);
        expect(-relieve.position.y, `a los ${d.tiempo.toFixed(2)} s`).toBeGreaterThan(s * 0.9 - 2);
      }
    }
    expect(conFachada).toBeGreaterThan(60);
    expect(relieve.visible).toBe(false);
    d.reiniciar();
    expect(relieve.visible).toBe(true);
    expect(relieve.position.y).toBeCloseTo(0, 6);
    expect(relieve.position.z).toBeCloseTo(0, 6);
    expect(relieve.rotation.x).toBeCloseTo(0, 6);
  });

  it('el montón trae lo mismo en las tres calidades: posición, normal, color y textura', () => {
    for (const detalle of [0, 1, 2] as const) {
      const d = new Derrumbe(def, fachada, new Group(), detalle);
      const monton = d.grupo.getObjectByName('derrumbe-monton') as Mesh;
      expect(Object.keys(monton.geometry.attributes).sort()).toEqual(['color', 'normal', 'position', 'uv']);
      const y = monton.geometry.getAttribute('position').array as Float32Array;
      expect(y.every((v) => Number.isFinite(v))).toBe(true);
    }
  });
});

describe('El final en la calle', () => {
  function armar(sinSustosFuertes = false) {
    const edificio = new Group();
    const derrumbe = new Derrumbe(def, fachada, edificio, 0);
    const cola: Array<{ t: number; fn: () => void }> = [];
    let ahora = 0;
    const sonidos: Array<{ id: IdSonido; opciones: OpcionesSonido }> = [];
    const registro: string[] = [];
    let ocultos = 0;
    const oidos: number[] = [];
    const farol = { pie: { x: 12, z: 30 }, mando: null as number | null, estado: 'encendida', fijarEstado: (e: string) => void (farol.estado = e) };
    /** Cuántos sonidos iban cuando la escena tras los créditos calló la calle. */
    let desdeSilencio = Infinity;
    const vibraciones: Array<[number, number]> = [];
    const efectos = new EfectosCamara();
    const falso = crearContextoFalso({
      programador: {
        get ahora() {
          return ahora;
        },
        despues: (s: number, fn: () => void) => cola.push({ t: ahora + s, fn }),
      },
      audio: {
        reproducir: (id: IdSonido, opciones: OpcionesSonido) => {
          sonidos.push({ id, opciones });
          return null;
        },
        fijarSilencioAmbiente: (f: number) => oidos.push(f),
        detenerTodo: () => {
          registro.push('silencio');
          desdeSilencio = sonidos.length;
        },
      },
      ambiente: { olvidarFuentes: () => undefined },
      jugador: { posicion: { x: 12, y: 0, z: 28 }, yaw: 0, pitch: 0, efectos },
      ajustes: { valores: { ...AJUSTES_POR_DEFECTO, sinSustosFuertes } },
      entrada: { vibrar: (i: number, ms: number) => vibraciones.push([i, ms]) },
      nivel: {
        exterior: { derrumbe },
        salidas: [{ objeto: { position: { x: 21, y: 0, z: 19.5 } } }],
        ocultarAdentro: () => ocultos++,
        lamparas: [{ pie: null }, farol],
      },
    });
    falso.bus.on('subtitulo', ({ texto }) => registro.push(`sub:${texto}`));
    falso.bus.on('sonido-relevante', ({ descripcion }) => registro.push(`sonido:${descripcion}`));
    falso.bus.on('tarjeta', ({ titulo }) => registro.push(`tarjeta:${titulo}`));
    const acciones: AccionesGuion = {
      mostrarSusto: () => registro.push('susto'),
      fundido: (aNegro, _s, seLee) => registro.push(`fundido:${aNegro}${seLee ? ' y se lee' : ''}`),
      fijarSoloMirar: (si) => registro.push(`soloMirar:${si}`),
      terminarPartida: () => registro.push('fin'),
      despertar: () => registro.push('despertar'),
      completarPiso: () => registro.push('completar'),
    };
    const final = new FinalCalle(acciones);
    const correr = (segundos: number, anden: boolean, llegue: () => boolean) => {
      let marcas = 0;
      for (let t = 0; t < segundos; t += 0.05) {
        ahora += 0.05;
        for (const e of cola.splice(0).sort((a, b) => a.t - b.t)) {
          if (e.t <= ahora) e.fn();
          else cola.push(e);
        }
        derrumbe.actualizar(0.05);
        if (final.actualizar(0.05, falso.ctx, anden, llegue())) marcas++;
      }
      return marcas;
    };
    return { final, derrumbe, sonidos, registro, correr, efectos, vibraciones, oidos, farol, ocultos: () => ocultos, ctx: falso.ctx, trasElSilencio: () => sonidos.slice(desdeSilencio) };
  }

  it('en el andén: golpean el vidrio y revientan las ventanas, cada vez más arriba; sin llegar, no pasa nada más', () => {
    const f = armar();
    f.final.empezar();
    // Adentro todavía (no en el andén): no cuenta.
    f.correr(5, false, () => false);
    expect(f.sonidos.filter((s) => s.id === 'vidrio_golpe')).toHaveLength(0);
    f.correr(12, true, () => false);
    expect(f.sonidos.filter((s) => s.id === 'vidrio_golpe')).toHaveLength(3);
    const vidrios = f.sonidos.filter((s) => s.id === 'vidrios').map((s) => s.opciones.posicion!.y);
    expect(vidrios).toHaveLength(4);
    for (let i = 1; i < vidrios.length; i++) expect(vidrios[i]).toBeGreaterThan(vidrios[i - 1]);
    expect(f.registro).toContain(`sub:${TEXTOS_FINAL.golpeVidrio}`);
    expect(f.registro).toContain(`sub:${TEXTOS_FINAL.sube}`);
    expect(f.registro).not.toContain('soloMirar:true');
    expect(f.derrumbe.empezado).toBe(false);
  });

  it('en el farol: solo mirar, la vista gira al edificio, se cae (lo de adentro oculto), "Sobreviviste" una vez y fin', () => {
    const f = armar();
    f.final.empezar();
    f.correr(12, true, () => false);
    let enElFarol = false;
    const marcas = f.correr(0.2, true, () => (enElFarol = true));
    expect(marcas).toBe(1);
    expect(enElFarol).toBe(true);
    expect(f.registro).toContain('soloMirar:true');
    f.correr(3, true, () => true);
    // Mira hacia el edificio (que queda hacia −z desde el farol): yaw ≈ atan2(−dx, −dz) y hacia arriba.
    const c = f.derrumbe.centro();
    const j = f.ctx.jugador;
    expect(Math.abs(j.yaw - Math.atan2(-(c.x - j.posicion.x), -(c.z - j.posicion.z)))).toBeLessThan(0.2);
    expect(j.pitch).toBeGreaterThan(0.3);
    f.correr(TIEMPOS_FINAL.fin + 2, true, () => true);
    expect(f.derrumbe.empezado).toBe(true);
    expect(f.ocultos()).toBe(1);
    // El teléfono vibra al empezar y en cada piso que toca el suelo (el ajuste de vibración lo filtra GestorEntrada).
    expect(f.vibraciones.length).toBeGreaterThanOrEqual(1 + f.derrumbe.pisosConRemate + 1);
    expect(f.sonidos.map((s) => s.id)).toEqual(expect.arrayContaining(['crujido_concreto', 'chillido', 'derrumbe', 'escombros']));
    expect(f.registro.filter((r) => r === `tarjeta:${SOBREVIVISTE}`)).toHaveLength(1);
    expect(f.registro.filter((r) => r === 'fin')).toHaveLength(1);
    const orden = ['soloMirar:true', `sub:${TEXTOS_FINAL.cae}`, 'fundido:true y se lee', `tarjeta:${SOBREVIVISTE}`, 'soloMirar:false', 'fin'].map((r) => f.registro.indexOf(r));
    for (let i = 1; i < orden.length; i++) expect(orden[i]).toBeGreaterThan(orden[i - 1]);
    // Un sonido, una línea (M30): solo las tres ventanas de después de la primera llevan la suya con flecha.
    expect(f.registro.filter((r) => r.startsWith('sonido:'))).toEqual(Array(3).fill(`sonido:${TEXTOS_FINAL.ventana}`));
    // El farol se apaga con el edificio, sin quedarse a medias; el polvo tapa los oídos y la lluvia vuelve entera.
    expect(f.farol).toMatchObject({ estado: 'apagada', mando: null });
    expect(f.oidos[0]).toBeLessThan(0.1);
    expect(f.oidos.at(-1)).toBe(1);
    expect(f.oidos).toEqual([...f.oidos].sort((a, b) => a - b));
  });

  it('si llego al farol antes de tiempo, los golpes que faltaban llegan seguidos y después se cae igual', () => {
    const f = armar();
    f.final.empezar();
    f.correr(2, true, () => false);
    expect(f.sonidos.filter((s) => s.id === 'vidrios')).toHaveLength(0);
    f.correr(6, true, () => true);
    expect(f.sonidos.filter((s) => s.id === 'vidrios')).toHaveLength(4);
    f.correr(TIEMPOS_FINAL.fin, true, () => true);
    expect(f.registro.filter((r) => r === 'fin')).toHaveLength(1);
  });

  it('tras "Sobreviviste": los créditos, tres días después, la radio, la misma voz y tres golpes en tu pared; y fin', () => {
    const f = armar();
    f.final.empezar();
    f.correr(12, true, () => false);
    f.correr(TIEMPOS_FINAL.fin + 2, true, () => true);
    const T = TEXTOS_TRAS_CREDITOS;
    const orden = [
      `tarjeta:${SOBREVIVISTE}`,
      'silencio',
      `tarjeta:${CREDITOS.titulo}`,
      `tarjeta:${T.tresDias}`,
      `sub:${T.radio}`,
      `sub:${T.noticia1}`,
      `sub:${T.noticia2}`,
      `sub:${T.noticia3}`,
      `sub:${T.seCorta}`,
      `sub:${T.sigues}`,
      `sub:${T.golpes}`,
      'fin',
    ].map((r) => [r, f.registro.indexOf(r)] as const);
    for (const [r, i] of orden) expect(i, r).toBeGreaterThanOrEqual(0);
    for (let i = 1; i < orden.length; i++) expect(orden[i][1], `${orden[i][0]} después de ${orden[i - 1][0]}`).toBeGreaterThan(orden[i - 1][1]);
    // Los golpes en tu pared: tres, dentro de la pared, con el ritmo de los del vidrio (los de antes, los del
    // edificio que sube golpeando, son otros: cuento desde que se calla la calle).
    const golpes = f.trasElSilencio().filter((s) => s.id === 'golpe');
    expect(golpes).toHaveLength(3);
    expect(golpes.every((g) => g.opciones.dentroPared === true)).toBe(true);
    expect(golpes.map((g) => g.opciones.retraso)).toEqual([0, 0.42, 0.78]);
    // La radio habla con la voz del locutor; la pregunta, con la de ella.
    expect(hablanteDe(separarCita(T.noticia1)!.descripcion)).toBe(HABLANTES.locutor);
    expect(hablanteDe(separarCita(T.sigues)!.descripcion)).toBe(HABLANTES.ninoGrave);
  });

  it('"Sin sustos fuertes": los golpes en la pared suenan más bajo y sin vibrar', () => {
    const golpes = (suave: boolean) => {
      const f = armar(suave);
      f.final.empezar();
      f.correr(12, true, () => false);
      f.correr(TIEMPOS_FINAL.derrumbe + 6, true, () => true);
      const vibrabaAntes = f.vibraciones.length;
      f.correr(TIEMPOS_FINAL.fin, true, () => true);
      return { volumen: Math.max(...f.trasElSilencio().filter((s) => s.id === 'golpe').map((s) => s.opciones.volumen ?? 1)), vibro: f.vibraciones.length - vibrabaAntes };
    };
    expect(golpes(true).volumen).toBeLessThan(golpes(false).volumen * 0.6);
    expect(golpes(true).vibro).toBe(0);
    expect(golpes(false).vibro).toBe(3);
  });

  it('"Sin sustos fuertes": su grito suena mucho más bajo', () => {
    const volumenGrito = (suave: boolean) => {
      const f = armar(suave);
      f.final.empezar();
      f.correr(12, true, () => false);
      f.correr(TIEMPOS_FINAL.fin + 2, true, () => true);
      return Math.max(...f.sonidos.filter((s) => s.id === 'chillido').map((s) => s.opciones.volumen ?? 1));
    };
    expect(volumenGrito(true)).toBeLessThan(volumenGrito(false) / 2);
  });
});

describe('Los sonidos de la calle', () => {
  for (const [id, receta] of Object.entries(RECETAS_CALLE)) {
    it(`${id}: muestras finitas, no vacías y sin pasarse de 1`, () => {
      for (let v = 0; v < receta.variantes; v++) {
        const datos = receta.generar(22050, v);
        expect(datos.length).toBeGreaterThan(1000);
        let pico = 0;
        let finitas = true;
        for (const x of datos) {
          if (!Number.isFinite(x)) finitas = false;
          else pico = Math.max(pico, Math.abs(x));
        }
        expect(finitas).toBe(true);
        expect(pico).toBeGreaterThan(0.1);
        expect(pico).toBeLessThanOrEqual(1);
      }
    });
  }
});
