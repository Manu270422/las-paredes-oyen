// Aquí pongo lo que dejó quien vivía en un apartamento (M18; el 401 es la referencia): cuadros, fotos, el almanaque,
// el crucifijo sobre la cama, la repisa con su virgen y su veladora apagada, las pantuflas, el tapete, los periódicos.
// Va todo en una sola malla con un solo material (los dibujos salen de un atlas, ver TexturasCasa.ts): decorar un piso
// entero cuesta UNA llamada de dibujo. Es solo de mirar: sin colisión (lo del piso es plano) y sin interacción.
import { BoxGeometry, BufferGeometry, CylinderGeometry, Euler, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { BibliotecaMateriales } from '../render/Materiales';
import { pintarCasa, uvCelda, uvColor, type IdCeldaCasa, type IdColorCasa } from '../render/texturas/TexturasCasa';
import { GRADOS } from '../utilidades/Matematicas';
import type { DefAdorno } from './datos/TiposMapa';
import { ejesCara, puntoEnCara } from './Desgaste';
import { cenefa, cintaClausura, regla } from './TirasMuro';

export function materialCasa(m: BibliotecaMateriales): MeshStandardMaterial {
  return m.conservado('casa', () => new MeshStandardMaterial({ map: pintarCasa(m.detalle.tamano), roughness: 0.82, metalness: 0, alphaTest: 0.5 }));
}

/** Los dibujos con marco: cuánto miden (ancho y alto, m), qué marco llevan y cuánto margen blanco tienen. */
const ENMARCADOS = {
  sagradoCorazon: { ancho: 0.36, alto: 0.46, marco: 0.03, color: 'dorado' },
  fotoFamilia: { ancho: 0.3, alto: 0.24, marco: 0.018, color: 'maderaOscura' },
  fotoPareja: { ancho: 0.2, alto: 0.26, marco: 0.018, color: 'latonViejo' },
  fotoNino: { ancho: 0.17, alto: 0.21, marco: 0.015, color: 'maderaClara' },
  bordado: { ancho: 0.42, alto: 0.3, marco: 0.022, color: 'maderaClara' },
} as const satisfies Partial<Record<IdCeldaCasa, { ancho: number; alto: number; marco: number; color: IdColorCasa }>>;
type IdEnmarcado = keyof typeof ENMARCADOS;

/** Lo plano que va sobre el piso o sobre un mueble: medidas (m). */
const PLANOS = {
  carpeta: [0.34, 0.34],
  tapete: [1.25, 0.8],
  periodico: [0.56, 0.42],
  papeles: [0.15, 0.21],
  cobija: [1.3, 0.78],
  plana: [0.165, 0.21],
} as const satisfies Partial<Record<IdCeldaCasa, readonly [number, number]>>;
type IdPlano = keyof typeof PLANOS;

/** Las piezas de un adorno en su espacio: x a la derecha, y hacia arriba, z hacia afuera del muro (o hacia arriba, en lo plano). */
export class Armador {
  readonly piezas: BufferGeometry[] = [];

  /** Una geometría de un solo color. */
  color(g: BufferGeometry, id: IdColorCasa): this {
    const [u, v] = uvColor(id);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u, v);
    this.piezas.push(g);
    return this;
  }

  caja(ancho: number, alto: number, fondo: number, x: number, y: number, z: number, id: IdColorCasa): this {
    return this.color(new BoxGeometry(ancho, alto, fondo).translate(x, y, z), id);
  }

  /** Un plano que mira a +z con un dibujo del atlas. */
  dibujo(g: BufferGeometry, id: IdCeldaCasa): this {
    const [u0, v0, u1, v1] = uvCelda(id);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
    this.piezas.push(g);
    return this;
  }
}

/** Una de las seis etiquetas de casete del atlas, en un plano. */
function etiqueta(a: Armador, g: BufferGeometry, cual: number): void {
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (cual + 0.18 + (1 - uv.getY(i)) * 0.62) / 6);
  a.dibujo(g, 'etiquetas');
}

function armar({ tipo, largo = 1 }: DefAdorno): BufferGeometry[] {
  const a = new Armador();
  if (tipo in ENMARCADOS) {
    const { ancho, alto, marco, color } = ENMARCADOS[tipo as IdEnmarcado];
    a.dibujo(new PlaneGeometry(ancho, alto).translate(0, 0, 0.008), tipo as IdEnmarcado);
    const f = 0.02;
    a.caja(ancho + 2 * marco, marco, f, 0, (alto + marco) / 2, f / 2, color).caja(ancho + 2 * marco, marco, f, 0, -(alto + marco) / 2, f / 2, color);
    a.caja(marco, alto, f, -(ancho + marco) / 2, 0, f / 2, color).caja(marco, alto, f, (ancho + marco) / 2, 0, f / 2, color);
    return a.piezas;
  }
  if (tipo in PLANOS) {
    const [ancho, alto] = PLANOS[tipo as IdPlano];
    // Un poco ondulado: la tela y el papel viejos no quedan planos.
    const g = tipo === 'cobija' ? new PlaneGeometry(ancho, alto, 26, 16) : new PlaneGeometry(ancho, alto, 6, 6);
    const p = g.getAttribute('position');
    const onda = tipo === 'periodico' ? 0.012 : tipo === 'tapete' || tipo === 'plana' ? 0.004 : 0.0015;
    if (tipo === 'cobija') {
      // Una cobija de niño, como quedó: arrugada, y recogida en la punta donde iba la cabeza.
      for (let i = 0; i < p.count; i++) {
        const [x, y] = [p.getX(i), p.getY(i)];
        const arruga = Math.pow(0.5 + 0.5 * Math.sin(x * 9 + Math.sin(y * 7) * 1.6 + y * 5), 3) * 0.035;
        const punta = Math.exp(-((x - 0.5) ** 2 + (y - 0.1) ** 2) / 0.03) * 0.07;
        const orilla = Math.min(1, Math.min(ancho / 2 - Math.abs(x), alto / 2 - Math.abs(y)) / 0.08);
        p.setXYZ(i, x + Math.sin(y * 8) * 0.03, y + Math.sin(x * 6) * 0.035, 0.004 + (arruga + punta) * orilla);
      }
    } else for (let i = 0; i < p.count; i++) p.setZ(i, 0.003 + onda * (0.5 + 0.5 * Math.sin(p.getX(i) * 13 + 1) * Math.cos(p.getY(i) * 11)));
    g.computeVertexNormals();
    return a.dibujo(g, tipo as IdPlano).piezas;
  }
  switch (tipo) {
    case 'cenefa':
      cenefa(a, largo);
      break;
    case 'regla':
      regla(a, largo);
      break;
    case 'cintaClausura':
      cintaClausura(a, largo);
      break;
    case 'laminaOido':
      // De papelería, con sus dos varillas; la de abajo se soltó de una punta y la lámina se tuerce.
      a.dibujo(new PlaneGeometry(0.44, 0.52, 6, 6).translate(0, 0, 0.004), 'laminaOido');
      a.caja(0.47, 0.014, 0.012, 0, 0.262, 0.008, 'maderaOscura').caja(0.47, 0.014, 0.012, 0, -0.262, 0.01, 'maderaOscura');
      a.caja(0.004, 0.004, 0.016, 0, 0.3, 0.008, 'latonViejo');
      for (const s of [-1, 1]) a.color(new BoxGeometry(0.0015, 0.115, 0.0015).rotateZ(s * 1.24).translate(s * 0.055, 0.281, 0.008), 'cera');
      break;
    case 'umbral':
      // El palo del umbral de una puerta: donde tropieza una canica.
      a.caja(largo, 0.075, 0.018, 0, 0, 0.009, 'maderaOscura');
      break;
    case 'repisita':
      // A la altura de un niño: una tabla y dos escuadras.
      a.caja(0.36, 0.018, 0.17, 0, -0.009, 0.086, 'maderaClara');
      for (const x of [-0.13, 0.13]) a.caja(0.018, 0.085, 0.018, x, -0.06, 0.01, 'maderaClara').caja(0.018, 0.018, 0.12, x, -0.027, 0.06, 'maderaClara');
      break;
    case 'avisoClausura':
      a.dibujo(new PlaneGeometry(0.26, 0.34, 3, 3).translate(0, 0, 0.003), 'avisoClausura');
      for (const [x, y, r] of [[-0.12, 0.16, 0.7], [0.12, 0.162, -0.7], [-0.122, -0.158, -0.8]] as const) a.color(new BoxGeometry(0.06, 0.018, 0.001).rotateZ(r).translate(x, y, 0.0045), 'cera');
      break;
    case 'aviso':
      // Una hoja de cuaderno con dos pedazos de cinta y una punta despegada.
      a.dibujo(new PlaneGeometry(0.16, 0.16, 4, 4).translate(0, 0, 0.003), 'aviso');
      a.caja(0.05, 0.016, 0.001, -0.05, 0.078, 0.0045, 'cera').caja(0.05, 0.016, 0.001, 0.055, 0.077, 0.0045, 'cera');
      break;
    case 'almanaque': {
      a.dibujo(new PlaneGeometry(0.27, 0.4).translate(0, 0, 0.004), 'almanaque');
      a.caja(0.28, 0.014, 0.008, 0, 0.203, 0.005, 'negro').caja(0.006, 0.006, 0.014, 0, 0.225, 0.007, 'latonViejo');
      break;
    }
    case 'crucifijo':
      a.caja(0.03, 0.34, 0.016, 0, 0, 0.01, 'maderaOscura').caja(0.19, 0.03, 0.016, 0, 0.07, 0.0105, 'maderaOscura');
      // La figura, apenas insinuada.
      a.caja(0.017, 0.12, 0.012, 0, 0.005, 0.022, 'latonViejo').caja(0.13, 0.012, 0.01, 0, 0.066, 0.021, 'latonViejo');
      a.color(new SphereGeometry(0.012, 8, 6).translate(0.003, 0.086, 0.024), 'latonViejo');
      break;
    case 'repisa': {
      a.caja(0.44, 0.02, 0.15, 0, 0, 0.076, 'maderaOscura');
      for (const x of [-0.16, 0.16]) a.caja(0.02, 0.1, 0.1, x, -0.06, 0.05, 'maderaOscura');
      // La virgen de yeso: túnica, manto azul y cabeza.
      a.color(new CylinderGeometry(0.02, 0.042, 0.17, 12).translate(-0.05, 0.098, 0.075), 'yesoAzul');
      a.color(new CylinderGeometry(0.014, 0.026, 0.13, 10).translate(-0.05, 0.085, 0.09), 'yeso');
      a.color(new SphereGeometry(0.019, 10, 8).scale(1, 1.2, 1).translate(-0.05, 0.196, 0.075), 'yesoAzul');
      a.color(new SphereGeometry(0.014, 10, 8).scale(1, 1.2, 1).translate(-0.05, 0.195, 0.083), 'carne');
      // La veladora, consumida: un fondo de cera en su vaso.
      a.color(new CylinderGeometry(0.03, 0.026, 0.075, 14).translate(0.09, 0.048, 0.08), 'vidrioRojo');
      a.color(new CylinderGeometry(0.024, 0.024, 0.002, 14).translate(0.09, 0.0868, 0.08), 'cera');
      a.color(new CylinderGeometry(0.0015, 0.0015, 0.014, 5).translate(0.092, 0.094, 0.08), 'negro');
      // Y otra que se derramó sobre la madera.
      a.color(new CylinderGeometry(0.014, 0.024, 0.03, 10).translate(0.16, 0.025, 0.07), 'cera');
      a.color(new CylinderGeometry(0.04, 0.046, 0.004, 12).translate(0.165, 0.012, 0.075), 'cera');
      break;
    }
    case 'toalla': {
      const g = new PlaneGeometry(0.36, 0.62, 12, 8);
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const abajo = 0.5 - p.getY(i) / 0.62;
        p.setZ(i, 0.018 + (0.004 + 0.012 * abajo) * Math.sin(p.getX(i) * 42 + abajo * 1.5));
      }
      g.computeVertexNormals();
      a.dibujo(g.translate(0, -0.31, 0), 'toalla');
      a.color(new CylinderGeometry(0.016, 0.016, 0.36, 8, 1).rotateZ(Math.PI / 2).translate(0, 0.0, 0), 'yeso');
      break;
    }
    case 'marcoVacio': {
      // El marco se quedó; la foto se la llevaron. Detrás, el cartón.
      a.caja(0.3, 0.38, 0.004, 0, 0, 0.004, 'suela');
      for (const s of [-1, 1]) a.caja(0.34, 0.022, 0.02, 0, s * 0.19, 0.01, 'maderaOscura').caja(0.022, 0.4, 0.02, s * 0.16, 0, 0.01, 'maderaOscura');
      break;
    }
    case 'dibujoFamilia':
    case 'dibujoCasa':
    case 'dibujoOreja':
    case 'dibujoBocas':
    case 'dibujoCama':
      // Hojas de cuaderno pegadas con cinta, a la altura de un niño.
      a.dibujo(new PlaneGeometry(0.27, 0.2).translate(0, 0, 0.003), tipo);
      a.caja(0.05, 0.018, 0.001, -0.1, 0.1, 0.0045, 'cera').caja(0.05, 0.018, 0.001, 0.1, 0.098, 0.0045, 'cera');
      break;
    case 'pasador': {
      // Un pasador de hierro, corrido hacia la puerta: en el lado de la sala.
      a.caja(0.22, 0.07, 0.004, 0, 0, 0.003, 'suela');
      for (const x of [-0.08, 0, 0.08]) a.caja(0.018, 0.056, 0.026, x, 0, 0.015, 'negro');
      a.color(new CylinderGeometry(0.009, 0.009, 0.34, 8).rotateZ(Math.PI / 2).translate(0.07, 0, 0.018), 'acero');
      a.color(new CylinderGeometry(0.007, 0.007, 0.04, 8).rotateX(Math.PI / 2).translate(0.04, 0, 0.04), 'acero');
      break;
    }
    case 'botellas':
      // En lo plano, z es hacia arriba: dos de pie y una que rodó.
      for (const [x, y] of [[0, 0], [0.1, 0.05]] as const) {
        a.color(new CylinderGeometry(0.031, 0.031, 0.17, 12).rotateX(Math.PI / 2).translate(x, y, 0.085), 'vidrioVerde');
        a.color(new CylinderGeometry(0.012, 0.03, 0.05, 12).rotateX(Math.PI / 2).translate(x, y, 0.195), 'vidrioVerde');
        a.color(new CylinderGeometry(0.012, 0.012, 0.05, 10).rotateX(Math.PI / 2).translate(x, y, 0.24), 'vidrioVerde');
      }
      a.color(new CylinderGeometry(0.031, 0.031, 0.17, 12).rotateZ(0.5).translate(0.04, -0.2, 0.032), 'vidrioVerde');
      a.color(new CylinderGeometry(0.012, 0.03, 0.09, 12).rotateZ(0.5).translate(-0.022, -0.086, 0.032), 'vidrioVerde');
      break;
    case 'vaso': {
      // Un vaso con la boca contra el muro, sostenido con cinta: el fonendoscopio de los pobres. Al lado, lo que anotó.
      a.color(new CylinderGeometry(0.03, 0.037, 0.1, 16, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.05), 'vidrio');
      a.color(new CylinderGeometry(0.029, 0.029, 0.006, 16).rotateX(Math.PI / 2).translate(0, 0, 0.098), 'vidrio');
      for (const giro of [0.5, -0.75]) {
        // La cinta sube por el vaso y vuelve al muro.
        a.color(new BoxGeometry(0.07, 0.02, 0.0012).translate(0.066, 0, 0.003).rotateZ(giro), 'cera');
        a.color(new BoxGeometry(0.07, 0.02, 0.0012).translate(-0.066, 0, 0.003).rotateZ(giro), 'cera');
        a.color(new BoxGeometry(0.078, 0.02, 0.0012).translate(0, 0, 0.05).rotateZ(giro).translate(0, 0, 0.0526), 'cera');
      }
      a.dibujo(new PlaneGeometry(0.062, 0.085).rotateZ(-0.06).translate(0.012, -0.115, 0.002), 'papeles');
      break;
    }
    case 'cubetas': {
      // Seis cubetas de huevos clavadas al muro, para que no saliera (o no entrara) el sonido. Una se cayó.
      const [columnas, filas, paso] = [12, 10, 0.0272];
      for (let k = 0; k < 6; k++) {
        if (k === 4) continue;
        const g = new PlaneGeometry(columnas * paso, filas * paso, columnas, filas).toNonIndexed();
        const p = g.getAttribute('position');
        // (Con índice, para poder unirla con lo demás; las caras quedan planas porque no comparte vértices.)
        g.setIndex(Array.from({ length: p.count }, (_, i) => i));
        for (let i = 0; i < p.count; i++) {
          const [cx, cy] = [Math.round(p.getX(i) / paso + columnas / 2), Math.round(p.getY(i) / paso + filas / 2)];
          p.setZ(i, cx % 2 === 1 && cy % 2 === 1 ? 0.045 : cx % 2 === 0 && cy % 2 === 0 ? 0.004 : 0.012);
        }
        g.computeVertexNormals();
        const torcida = [0.02, -0.03, 0.015, -0.01, 0, 0.05][k];
        a.dibujo(g.rotateZ(torcida).translate(((k % 3) - 1) * 0.345, (k < 3 ? 1 : -1) * 0.137, 0.002), 'cubeta');
      }
      // Los clavos de la que se cayó, y un pedazo que se quedó.
      a.caja(0.004, 0.004, 0.02, -0.12, -0.03, 0.01, 'negro').caja(0.004, 0.004, 0.02, 0.13, -0.02, 0.01, 'negro');
      a.caja(0.05, 0.034, 0.008, -0.12, -0.04, 0.008, 'suela');
      break;
    }
    case 'planoPiso':
      a.dibujo(new PlaneGeometry(0.62, 0.62, 1, 1).translate(0, 0, 0.003), 'planoPiso');
      for (const [x, y, r] of [[-0.29, 0.29, 0.7], [0.29, 0.295, -0.7], [-0.295, -0.29, -0.8], [0.29, -0.29, 0.8]] as const) a.color(new BoxGeometry(0.09, 0.022, 0.001).rotateZ(r).translate(x, y, 0.0045), 'cera');
      break;
    case 'casetes': {
      // En lo plano, z es hacia arriba y −y es el frente: una fila de casetes de pie con el lomo afuera, y tres acostados.
      let x = -0.16;
      for (let k = 0; k < 14; k++) {
        const grueso = 0.0165;
        // Falta uno: alguien se lo llevó. El de al lado se recostó en el hueco.
        if (k === 9) {
          x += 0.028;
          continue;
        }
        const g = new BoxGeometry(grueso - 0.0012, 0.07, 0.109);
        if (k === 10) g.rotateY(-0.24).translate(-0.006, 0, 0.003);
        a.color(g.translate(x, 0.02, 0.055), k % 5 === 3 ? 'yeso' : 'negro');
        const lomo = new PlaneGeometry(0.096, grueso - 0.004).rotateZ(Math.PI / 2).rotateX(Math.PI / 2);
        if (k === 10) lomo.rotateY(-0.24).translate(-0.006, 0, 0.003);
        etiqueta(a, lomo.translate(x, -0.0157, 0.055), k % 6);
        x += grueso;
      }
      for (let k = 0; k < 3; k++) {
        const giro = [0.1, -0.16, 0.3][k];
        a.color(new BoxGeometry(0.109, 0.07, 0.0155).rotateZ(giro).translate(0.2, 0.01, 0.008 + k * 0.0162), 'negro');
        etiqueta(a, new PlaneGeometry(0.096, 0.0125).rotateX(Math.PI / 2).translate(0, -0.0355, 0).rotateZ(giro).translate(0.2, 0.01, 0.008 + k * 0.0162), (k * 2 + 1) % 6);
      }
      break;
    }
    case 'carrito': {
      // Un carrito de madera al que le falta una rueda.
      a.caja(0.13, 0.055, 0.028, 0, 0, 0.034, 'rojoViejo').caja(0.06, 0.048, 0.026, -0.008, 0, 0.06, 'rojoViejo');
      for (const [x, y] of [[0.04, 0.032], [-0.042, 0.032], [-0.042, -0.032]] as const) a.color(new CylinderGeometry(0.017, 0.017, 0.01, 12).translate(x, y, 0.017), 'negro');
      break;
    }
    case 'pantuflas':
      // En lo plano, z es hacia arriba: dos pantuflas de paño, una un poco corrida.
      for (const [x, y, giro] of [[-0.065, 0, 0.05], [0.07, -0.05, -0.22]] as const) {
        const m = new Matrix4().makeRotationZ(giro).setPosition(x, y, 0);
        const suela = new CylinderGeometry(0.045, 0.045, 0.014, 16).rotateX(Math.PI / 2).scale(1, 2.75, 1).translate(0, 0, 0.009);
        const empeine = new SphereGeometry(0.046, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1.45, 1.15).translate(0, 0.055, 0.012);
        a.color(suela.applyMatrix4(m), 'suela').color(empeine.applyMatrix4(m), 'pantufla');
      }
      break;
  }
  return a.piezas;
}

/** La malla con todos los adornos del piso, o null si no tiene. */
export function construirDecoracion(defs: readonly DefAdorno[], materiales: BibliotecaMateriales): Mesh | null {
  const piezas: BufferGeometry[] = [];
  for (const d of defs) {
    const { n, derecha, arriba } = ejesCara(d.cara);
    const plano = d.cara === 'piso';
    const p = puntoEnCara(d.cara, d.x, d.y, d.altura ?? 0);
    if (plano) p.y = d.altura ?? 0.003;
    const base = new Matrix4().makeBasis(derecha, arriba, n);
    const giro = new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromEuler(new Euler(0, 0, (d.giro ?? 0) * GRADOS)));
    const m = new Matrix4().makeTranslation(p.x + n.x * 0.001, p.y, p.z + n.z * 0.001).multiply(base).multiply(giro);
    for (const g of armar(d)) piezas.push(g.applyMatrix4(m));
  }
  if (piezas.length === 0) return null;
  const geometria = mergeGeometries(piezas);
  for (const g of piezas) g.dispose();
  if (!geometria) return null;
  const malla = new Mesh(geometria, materialCasa(materiales));
  malla.name = 'decoracion';
  malla.castShadow = true;
  malla.receiveShadow = true;
  malla.matrixAutoUpdate = false;
  malla.updateMatrix();
  return malla;
}

/** El lienzo del cuadro de la sala (el mueble `cuadro`): el mismo atlas, un plano que mira a +z. */
export function lienzoPaisaje(ancho: number, alto: number, materiales: BibliotecaMateriales): Mesh {
  const a = new Armador().dibujo(new PlaneGeometry(ancho, alto), 'paisaje');
  return new Mesh(a.piezas[0], materialCasa(materiales));
}

/** Hacia dónde queda "afuera" de una cara (para las pruebas). */
export function normalCara(cara: DefAdorno['cara']): Vector3 {
  return ejesCara(cara).n;
}
