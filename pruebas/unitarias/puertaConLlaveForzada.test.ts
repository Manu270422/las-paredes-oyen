// Ella y las puertas con llave (B3, corregido en M25). Hasta entonces las forzaba: con un ruido en la sala del 401 salía del
// muro adentro del 402 (un caso de los 23 que encontró un barrido de 1368 búsquedas, 2026-12-22), su camino cruzaba la puerta
// del 402, le quitaba la llave y la dejaba abierta antes de que el jugador tuviera la suya. Aquí queda, con el mapa real:
//   1. No sale en una zona que la historia tiene cerrada, ni la cruza, ni le quita la llave a su puerta.
//   2. Con la llave usada, ese apartamento vuelve a ser del edificio.
//   3. La escena que la zona admite sí puede ponerla adentro, y solo eso.
import { PerspectiveCamera, Scene } from 'three';
import { describe, expect, it } from 'vitest';
import { CONFIG } from '../../src/config/ConfiguracionJuego';
import { Entidad } from '../../src/ia/Entidad';
import { Rejilla } from '../../src/mundo/Rejilla';
import type { DefMapa } from '../../src/mundo/datos/TiposMapa';
import { PISOS } from '../../src/pisos/catalogo';
import { PISO_4 } from '../../src/pisos/piso4';
import { crearContextoFalso, sinMuebles, sitiosDePasoDe, zonasCerradasDe } from './contextoFalso';

const C = CONFIG.celda;
const P402 = PISO_4.mapa.puertas.find((p) => p.id === 'p402')!;

function armar(mapa: DefMapa = PISO_4.mapa) {
  const rejilla = new Rejilla(mapa.rejilla);
  // Las puertas del mapa, como las deja al empezar: las que tienen llave, cerradas con ella.
  const puertas = mapa.puertas.map((d) => {
    const puerta = {
      id: d.id,
      x: d.x,
      y: d.y,
      llave: d.llave ?? null,
      abierta: false,
      enMovimiento: false,
      abriendose: false,
      get despejada(): boolean {
        return puerta.abierta;
      },
      centro: { x: (d.x + 0.5) * C, z: (d.y + 0.5) * C },
      get cerradaConLlave(): boolean {
        return puerta.llave !== null && !puerta.abierta;
      },
      desbloquear() {
        puerta.llave = null;
      },
      abrir() {
        puerta.abierta = true;
      },
    };
    return puerta;
  });
  const puertaEn = (gx: number, gy: number) => puertas.find((p) => p.x === gx && p.y === gy);
  const nivel = {
    rejilla,
    costoCriatura: (gx: number, gy: number) =>
      rejilla.esPortal(gx, gy) || puertaEn(gx, gy)?.cerradaConLlave ? Infinity : rejilla.esPuerta(gx, gy) && !puertaEn(gx, gy)?.abierta ? 3 : 0,
    consultaPuertaCerrada: (gx: number, gy: number) => rejilla.esPuerta(gx, gy) && !puertaEn(gx, gy)?.abierta,
    puertaEn,
    zonaCerradaEn: zonasCerradasDe(mapa, (id) => puertas.find((p) => p.id === id)!.cerradaConLlave),
    acolchadoEn: () => false,
    dePaso: sitiosDePasoDe(rejilla),
    holgura: sinMuebles(rejilla),
    escaleras: { pisableCriatura: () => false },
  };
  const camara = new PerspectiveCamera(72, 16 / 9, 0.05, 60);
  const falso = crearContextoFalso({ nivel, camara });
  const jugador = falso.ctx.jugador as unknown as { posicion: { x: number; y: number; z: number }; rapidez: number; pie: string };
  jugador.rapidez = 0;
  jugador.pie = 'piso';
  /** El jugador en esa celda (puede tener decimales), mirando hacia (dx, dy). */
  const poner = (x: number, y: number, dx: number, dy: number) => {
    jugador.posicion.x = x * C;
    jugador.posicion.z = y * C;
    camara.position.set(jugador.posicion.x, 1.6, jugador.posicion.z);
    camara.lookAt(jugador.posicion.x + dx * 5, 1.6, jugador.posicion.z + dy * 5);
    camara.updateMatrixWorld();
  };
  // En la sala del 401, junto a su pared sur, mirando hacia esa pared (al sur, hacia el 402).
  if (mapa === PISO_4.mapa) poner(11.5, 8.5, 0, 1);
  const ella = new Entidad(new Scene(), rejilla);
  const vedada = (p: { x: number; z: number }) => nivel.zonaCerradaEn(rejilla.aCelda(p.x), rejilla.aCelda(p.z)) !== null;
  const camino = () => (ella as unknown as { camino: Array<{ gx: number; gy: number }> }).camino;
  const cruza402 = () => camino().some((c) => c.gx === P402.x && c.gy === P402.y);
  const andar = (segundos: number) => {
    for (let t = 0; t < segundos; t += 0.05) ella.avanzar(0.05, CONFIG.entidad.velocidadInvestigar, falso.ctx);
  };
  return { ella, falso, jugador, poner, rejilla, nivel, vedada, cruza402, andar, p402: puertas.find((p) => p.id === 'p402')!, salida: (minima = 5) => ella.buscarPuntoSalida(jugador.posicion.x, jugador.posicion.z, falso.ctx, minima, 6) };
}

describe('Ella no fuerza la puerta del 402 (B3)', () => {
  it('para salir del muro hacia un ruido en el 401, elige otro lugar: el 402 sigue cerrado', () => {
    const m = armar();
    const salida = m.salida();
    expect(salida, 'encontró dónde salir').not.toBeNull();
    expect(m.vedada(salida!), `salió en (${(salida!.x / C).toFixed(1)}, ${(salida!.z / C).toFixed(1)})`).toBe(false);
    expect(m.ella.manifestar(salida!.x, salida!.z, m.falso.ctx)).toBe(true);
    expect(m.ella.irHacia(m.jugador.posicion.x, m.jugador.posicion.z, m.falso.ctx), 'y desde ahí llega caminando').toBe(true);
    expect(m.cruza402(), 'sin pasar por el 402').toBe(false);
  });

  it('adentro del 402 con llave (el error de antes), la puerta conserva su llave y ella no sale por ahí', () => {
    const m = armar();
    m.ella.posicion.set((P402.x + 0.5) * C, 0, (P402.y + 1.5) * C);
    m.ella.fisica = true;
    expect(m.vedada(m.ella.posicion), 'está adentro').toBe(true);
    expect(m.ella.irHacia(m.jugador.posicion.x, m.jugador.posicion.z, m.falso.ctx), 'no hay camino').toBe(false);
    m.ella.acercarse(m.jugador.posicion.x, m.jugador.posicion.z, m.falso.ctx);
    m.andar(15);
    expect(m.p402.llave, 'la puerta del 402 conserva su llave').toBe('llave_402');
    expect(m.p402.abierta, 'y sigue cerrada').toBe(false);
    expect(m.vedada(m.ella.posicion), 'y ella, adentro').toBe(true);
  });

  it('desde el pasillo, hacia un ruido adentro, llega hasta la puerta y se queda del otro lado', () => {
    const m = armar();
    m.ella.posicion.set((P402.x + 3.5) * C, 0, (P402.y - 0.5) * C);
    m.ella.fisica = true;
    const adentro = { x: (P402.x + 0.5) * C, z: (P402.y + 2.5) * C };
    expect(m.ella.vedado(adentro.x, adentro.z, m.falso.ctx)).toBe(true);
    expect(m.ella.acercarse(adentro.x, adentro.z, m.falso.ctx), 'no puede llegar').toBe(false);
    m.andar(15);
    expect(m.p402.llave).toBe('llave_402');
    expect(m.p402.abierta).toBe(false);
    expect(m.vedada(m.ella.posicion), 'afuera').toBe(false);
    expect(Math.hypot(m.ella.posicion.x - m.p402.centro.x, m.ella.posicion.z - m.p402.centro.z), 'pero ahí mismo').toBeLessThan(C * 1.5);
  });

  it('si la puerta deja de tener paso mientras viene, se detiene: el camino viejo no vale', () => {
    const m = armar();
    m.p402.llave = null;
    m.ella.posicion.set((P402.x + 3.5) * C, 0, (P402.y - 0.5) * C);
    m.ella.fisica = true;
    expect(m.ella.irHacia((P402.x + 0.5) * C, (P402.y + 2.5) * C, m.falso.ctx)).toBe(true);
    expect(m.cruza402()).toBe(true);
    m.p402.llave = 'llave_402';
    m.andar(15);
    expect(m.p402.abierta).toBe(false);
    expect(m.vedada(m.ella.posicion)).toBe(false);
    expect(m.ella.tieneCamino, 'y lo olvida').toBe(false);
  });

  it('con la llave ya usada, el 402 vuelve a ser del edificio: puede salir ahí y abrir su puerta', () => {
    const m = armar();
    m.p402.desbloquear();
    const salida = m.salida();
    expect(m.vedada(salida!)).toBe(false);
    const sala = PISO_4.mapa.habitaciones.find((h) => h.id === 'sala402')!;
    const gy = m.rejilla.aCelda(salida!.z);
    expect(gy >= sala.y0 && gy <= sala.y1, 'el mismo caso de antes: sale en la sala del 402').toBe(true);
    m.ella.manifestar(salida!.x, salida!.z, m.falso.ctx);
    m.ella.irHacia(m.jugador.posicion.x, m.jugador.posicion.z, m.falso.ctx);
    m.andar(8);
    expect(m.p402.abierta).toBe(true);
  });

  it('solo la escena que la zona admite la pone adentro; sin ella, no toma cuerpo', () => {
    const m = armar();
    const adentro = { x: (P402.x + 0.5) * C, z: (P402.y + 2.5) * C };
    expect(m.ella.manifestar(adentro.x, adentro.z, m.falso.ctx)).toBe(false);
    expect(m.ella.manifestar(adentro.x, adentro.z, m.falso.ctx, 'otra')).toBe(false);
    expect(m.ella.fisica, 'ni aparece ni se mueve').toBe(false);
    expect(m.ella.manifestar(adentro.x, adentro.z, m.falso.ctx, 'climax')).toBe(true);
    expect(m.ella.fisica).toBe(true);
    expect(m.p402.llave, 'y su puerta, igual').toBe('llave_402');
  });

  // El barrido que encontró el problema, sobre los cuatro pisos: el jugador en cada celda, mirando a cada lado.
  it('en ningún piso, desde ninguna celda, sale en una zona cerrada, en una puerta ni en la calle', () => {
    const malas: string[] = [];
    let casos = 0;
    for (const piso of PISOS) {
      const m = armar(piso.mapa);
      const r = m.rejilla;
      for (let gy = 0; gy < r.alto; gy++) {
        for (let gx = 0; gx < r.ancho; gx++) {
          if (!r.esTransitable(gx, gy) || r.esPuerta(gx, gy)) continue;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            m.poner(gx + 0.5, gy + 0.5, dx, dy);
            const salida = m.salida();
            casos++;
            if (!salida) continue;
            const sx = r.aCelda(salida.x);
            const sy = r.aCelda(salida.z);
            if (m.vedada(salida) || r.esPuerta(sx, sy) || r.esPortal(sx, sy) || !r.esTransitable(sx, sy)) malas.push(`${piso.id}: jugador (${gx}, ${gy}) → (${sx}, ${sy})`);
          }
        }
      }
    }
    expect(casos, 'el barrido probó algo').toBeGreaterThan(1000);
    expect(malas.slice(0, 10), `${malas.length} de ${casos}`).toEqual([]);
  }, 60_000);
});
