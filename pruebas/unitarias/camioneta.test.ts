// La camioneta de la calle (vehiculos/Camioneta): el modelo del creador de verdad (public/modelos/camioneta.glb)
// queda a su tamaño, con sus ruedas donde tocan el piso; la pintura por zonas se engancha en el shader de Three (si
// una versión nueva de Three cambia esos trozos, esto falla en vez de pintar mal en silencio); el carro choca con la
// medida de la camioneta; y ninguna marca de fábrica aparece en el juego. Que se vea en la calle lo prueba creador.spec.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { BufferAttribute, BufferGeometry, ShaderLib } from 'three';
import { describe, expect, it } from 'vitest';
import { construirCarro } from '../../src/mundo/ModeloExterior';
import { MEDIDAS_CAMIONETA, pinturaCamioneta, prepararCamioneta } from '../../src/mundo/vehiculos/Camioneta';
import { crearAireMojado } from '../../src/render/SueloMojado';

/** Leo la malla del GLB a mano (posiciones e índices): en node no hay fetch de archivos relativos. */
function leerGlb(ruta: string): BufferGeometry {
  const b = readFileSync(ruta);
  const largo = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + largo).toString('utf8'));
  const bin = b.subarray(20 + largo + 8);
  const acceso = (i: number) => {
    const a = j.accessors[i];
    const v = j.bufferViews[a.bufferView];
    const desde = bin.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const n = a.count * (a.type === 'VEC3' ? 3 : 1);
    const T = a.componentType === 5126 ? Float32Array : a.componentType === 5125 ? Uint32Array : Uint16Array;
    return new T(bin.buffer.slice(desde, desde + n * T.BYTES_PER_ELEMENT));
  };
  const primitiva = j.meshes[0].primitives[0];
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(acceso(primitiva.attributes.POSITION) as Float32Array, 3));
  geo.setIndex(new BufferAttribute(acceso(primitiva.indices) as Uint32Array, 1));
  return geo;
}

describe('La camioneta', () => {
  const geo = leerGlb('public/modelos/camioneta.glb');
  const forma = prepararCamioneta(geo);
  const caja = geo.boundingBox!;

  it('queda a su tamaño real, con el piso en y = 0 y centrada a lo largo', () => {
    expect(caja.max.z - caja.min.z).toBeCloseTo(MEDIDAS_CAMIONETA.largo, 1);
    expect(caja.min.y).toBeGreaterThanOrEqual(0);
    expect(caja.max.y).toBeGreaterThan(MEDIDAS_CAMIONETA.alto - 0.08);
    expect(caja.max.y).toBeLessThanOrEqual(MEDIDAS_CAMIONETA.alto + 0.01);
    expect(Math.abs(caja.max.z + caja.min.z)).toBeLessThan(0.05);
    // Con los espejos, algo más ancha que el cuerpo; sin pasarse.
    expect(caja.max.x - caja.min.x).toBeGreaterThan(MEDIDAS_CAMIONETA.ancho);
    expect(caja.max.x - caja.min.x).toBeLessThan(MEDIDAS_CAMIONETA.ancho + 0.4);
  });

  it('encuentra las ruedas donde tocan el piso: entre ejes como una de verdad (unos 2.75 m)', () => {
    expect(forma.ruedaDelante).toBeGreaterThan(0);
    expect(forma.ruedaAtras).toBeLessThan(0);
    expect(forma.ruedaDelante - forma.ruedaAtras).toBeGreaterThan(2.6);
    expect(forma.ruedaDelante - forma.ruedaAtras).toBeLessThan(2.9);
    expect(forma.xRueda).toBeGreaterThan(0.75);
    expect(forma.xRueda).toBeLessThan(MEDIDAS_CAMIONETA.ancho / 2 + 0.05);
    expect(forma.radioRueda).toBeGreaterThan(0.33);
    expect(forma.radioRueda).toBeLessThan(0.42);
  });

  it('trae normales (el archivo no las tiene) y ninguna posición rota', () => {
    const n = geo.getAttribute('normal');
    expect(n.count).toBe(geo.getAttribute('position').count);
    const p = geo.getAttribute('position').array as Float32Array;
    expect(p.every((v) => Number.isFinite(v))).toBe(true);
  });

  it('la pintura por zonas se engancha en todos sus puntos del shader de Three', () => {
    // Seca con barniz, seca sin él (calidad baja) y mojada por la lluvia de la calle (M32).
    const aire = crearAireMojado({ cenit: 0, horizonte: 0, resplandor: 0, sodio: 0 });
    for (const [barniz, mojada] of [[true, null], [false, null], [true, aire]] as const) {
      const material = pinturaCamioneta(forma, 0x6f7377, mojada, barniz);
      const shader = { vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader, uniforms: {} };
      material.onBeforeCompile(shader as never, null as never);
      expect(shader.vertexShader).toContain('vPosC = position;');
      for (const enganche of ['zonasCamioneta(diffuseColor.rgb);', 'roughnessFactor = zRugosa;', 'metalnessFactor = zMetal;', 'totalEmissiveRadiance += zEmision;', 'material.clearcoat *= zBarniz;']) {
        expect(shader.fragmentShader, enganche).toContain(enganche);
      }
      expect(material.clearcoat).toBe(barniz ? 1 : 0);
      // El reflejo del cielo solo va mojada, y lee lo mismo que el suelo.
      expect(shader.fragmentShader.includes('cieloMojado(normalize(r))')).toBe(mojada !== null);
      expect('uVelo' in shader.uniforms).toBe(mojada !== null);
    }
  });

  it('el carro choca con la medida de la camioneta, girado o no', () => {
    const recto = construirCarro({ x: 10, y: 10, rot: 0, color: 0 }, 0).caja;
    expect(recto.maxX - recto.minX).toBeCloseTo(MEDIDAS_CAMIONETA.largo, 5);
    expect(recto.maxZ - recto.minZ).toBeCloseTo(MEDIDAS_CAMIONETA.ancho, 5);
    const girado = construirCarro({ x: 10, y: 10, rot: 90, color: 0 }, 0).caja;
    expect(girado.maxZ - girado.minZ).toBeCloseTo(MEDIDAS_CAMIONETA.largo, 5);
  });
});

describe('Sin marcas de fábrica en el juego', () => {
  const archivos = (carpeta: string): string[] =>
    readdirSync(carpeta).flatMap((n) => {
      const ruta = join(carpeta, n);
      return statSync(ruta).isDirectory() ? archivos(ruta) : [ruta];
    });

  it('ni src/ ni public/ nombran una marca o un modelo de carro (el modelo es genérico: "camioneta")', () => {
    const marcas = /toyota|fortuner|chevrolet|mazda|renault|nissan|hyundai|\bkia\b/i;
    const con = [...archivos('src'), ...archivos('public')].filter((r) => marcas.test(r) || (/\.(ts|json|html|webmanifest)$/.test(r) && marcas.test(readFileSync(r, 'utf8'))));
    expect(con).toEqual([]);
  });
});
