// Aquí está cómo se ve la puerta principal (M28): dos hojas de tablero con vidrio esmerilado y reja, sus bisagras, y las tres
// cerraduras de verdad: una cadena de eslabones con candado, un cerrojo que corre por sus grapas y la chapa de la llave grande.
// Es solo lo que se ve. Cuándo se abre cada una, cuánto ruido hace y por dónde se pasa está en PuertaPrincipal.ts.
// Un solo material de metal con el color en los vértices (hierro y latón): cada hoja son tres llamadas de dibujo.
import { BoxGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, Matrix4, Mesh, MeshStandardMaterial, TorusGeometry, Vector3, type BufferGeometry, type Material } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { BibliotecaMateriales } from '../../render/Materiales';

export interface MedidasPuerta {
  readonly hoja: number;
  readonly alto: number;
  readonly grosor: number;
}

export interface PiezasPuerta {
  /** Cada una gira sobre su bisagra (la izquierda, la derecha). Lo que va clavado en una hoja se mueve con ella. */
  readonly hojas: readonly [Group, Group];
  /** Puesta, de una hoja a la otra; y en el piso, a un lado, cuando ya cayó. */
  readonly cadena: Group;
  readonly caida: Mesh;
  /** Corre hacia x positivas (m). */
  readonly cerrojo: Group;
  /** La llave, que se queda en la chapa. */
  readonly llave: Mesh;
}

const HIERRO = new Color(0x6f6d69);
const OXIDO = new Color(0x6a4230);
const LATON = new Color(0x8d6c34);

function pintar(g: BufferGeometry, c: Color): BufferGeometry {
  const n = g.attributes.position.count;
  const colores = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) colores.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new Float32BufferAttribute(colores, 3));
  return g;
}

/** Una tabla: la veta va a lo largo, y la textura mide lo mismo en todas (1 m por repetición). */
function tabla(ancho: number, alto: number, fondo: number, x: number, y: number, z: number): BufferGeometry {
  const g = new BoxGeometry(ancho, alto, fondo).translate(x, y, z);
  const [p, uv] = [g.attributes.position, g.attributes.uv];
  for (let i = 0; i < p.count; i++) {
    const [a, b] = [p.getX(i) + p.getZ(i), p.getY(i)];
    if (alto > ancho) uv.setXY(i, a, b);
    else uv.setXY(i, b, a);
  }
  return g;
}

const caja = (ancho: number, alto: number, fondo: number, x: number, y: number, z: number, c = HIERRO): BufferGeometry => pintar(new BoxGeometry(ancho, alto, fondo).translate(x, y, z), c);
/** Un cilindro acostado en x, de pie en y, o hacia el frente en z. */
function vara(eje: 'x' | 'y' | 'z', radio: number, largo: number, x: number, y: number, z: number, c = HIERRO, lados = 8): BufferGeometry {
  const g = new CylinderGeometry(radio, radio, largo, lados);
  if (eje === 'x') g.rotateZ(Math.PI / 2);
  else if (eje === 'z') g.rotateX(Math.PI / 2);
  return pintar(g.translate(x, y, z), c);
}
const aro = (radio: number, grueso: number, x: number, y: number, z: number, c = HIERRO, lados = 14): BufferGeometry => pintar(new TorusGeometry(radio, grueso, 5, lados).translate(x, y, z), c);

function juntar(partes: BufferGeometry[], material: Material): Mesh {
  const malla = new Mesh(mergeGeometries(partes), material);
  for (const g of partes) g.dispose();
  malla.castShadow = malla.receiveShadow = true;
  return malla;
}

/** Un eslabón alargado, que mira hacia `d` y va girado sobre su eje. */
function eslabon(centro: Vector3, d: Vector3, vuelta: number, c: Color): BufferGeometry {
  const g = new TorusGeometry(0.0125, 0.0036, 5, 10).scale(1.55, 1, 1);
  const x = d.clone().normalize();
  const y = new Vector3(0, 0, 1).cross(x).normalize();
  const z = x.clone().cross(y);
  const m = new Matrix4().makeBasis(x, y, z).multiply(new Matrix4().makeRotationX(vuelta)).setPosition(centro);
  return pintar(g.applyMatrix4(m), c);
}

/** Los eslabones por una línea de puntos, uno de canto y otro de plano. */
function eslabones(linea: (t: number) => Vector3, cuantos: number): BufferGeometry[] {
  const partes: BufferGeometry[] = [];
  for (let i = 0; i < cuantos; i++) {
    const [a, b] = [linea(i / cuantos), linea((i + 1) / cuantos)];
    partes.push(eslabon(a.clone().add(b).multiplyScalar(0.5), b.clone().sub(a), i % 2 ? Math.PI / 2 : 0.15 * Math.sin(i * 3), i % 5 === 2 ? OXIDO : HIERRO));
  }
  return partes;
}

function candado(x: number, y: number, z: number): BufferGeometry[] {
  return [caja(0.052, 0.046, 0.02, x, y, z, LATON), caja(0.054, 0.006, 0.022, x, y + 0.02, z), aro(0.017, 0.0042, x, y + 0.028, z), vara('z', 0.006, 0.003, x, y - 0.004, z + 0.011, OXIDO, 10)];
}

export function construirPuertaPrincipal(m: MedidasPuerta, materiales: BibliotecaMateriales | null): PiezasPuerta {
  const madera = materiales?.obtener('madera') ?? new MeshStandardMaterial({ color: 0x4a3322, roughness: 0.8 });
  const vidrio = new MeshStandardMaterial({ color: 0x8c9aa4, roughness: 0.25, metalness: 0.1, emissive: 0x1a2430, emissiveIntensity: 0.6 });
  const metal = new MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0.65 });
  const { hoja: W, alto: H, grosor: G } = m;
  /** El vidrio, donde siempre: su centro y su tamaño. */
  const v = { ancho: W * 0.6, alto: H * 0.42, y: H * 0.68 };
  const [v0, v1] = [v.y - v.alto / 2, v.y + v.alto / 2];
  const canto = (W - 0.01 - v.ancho) / 2;

  const hoja = (lado: number): Group => {
    const bisagra = new Group();
    bisagra.position.set(lado * W, 0, G / 2);
    const c = -lado * (W / 2);
    // Dos largueros y tres travesaños; abajo, un tablero hundido con su bocel; alrededor del vidrio, un junquillo.
    const palos = [
      ...[-1, 1].map((s) => tabla(canto, H, G, c + s * (v.ancho / 2 + canto / 2), H / 2, 0)),
      tabla(v.ancho, 0.2, G, c, 0.1, 0),
      tabla(v.ancho, 0.16, G, c, v0 - 0.08, 0),
      tabla(v.ancho, H - v1, G, c, (H + v1) / 2, 0),
      tabla(v.ancho, v0 - 0.36, 0.026, c, (v0 - 0.16 + 0.2) / 2, 0),
      tabla(v.ancho - 0.12, v0 - 0.48, 0.044, c, (v0 - 0.16 + 0.2) / 2, 0),
    ];
    for (const z of [G / 2 + 0.004, -G / 2 - 0.004]) {
      for (const [y, alto] of [[v.y, v.alto], [(v0 + 0.04) / 2, v0 - 0.36]] as const) {
        for (const s of [-1, 1]) palos.push(tabla(0.018, alto + 0.018, 0.012, c + s * (v.ancho / 2), y, z), tabla(v.ancho, 0.018, 0.012, c, y + (s * alto) / 2, z));
      }
    }
    // La reja del vidrio, la platina contra las patadas y las tres bisagras.
    const frente = G / 2 + 0.014;
    const hierros = [caja(W - 0.05, 0.15, 0.003, c, 0.095, G / 2 + 0.003)];
    for (let i = 0; i < 5; i++) hierros.push(vara('y', 0.0055, v.alto + 0.02, c - v.ancho / 2 + ((i + 0.5) * v.ancho) / 5, v.y, frente, i === 3 ? OXIDO : HIERRO, 6));
    for (const y of [v0 + 0.1, v1 - 0.1]) hierros.push(caja(v.ancho + 0.03, 0.016, 0.006, c, y, frente + 0.006));
    for (let i = 0; i < 4; i++) hierros.push(aro(0.036, 0.0042, c - v.ancho / 2 + ((i + 1) * v.ancho) / 5, v.y, frente));
    for (const y of [0.3, 1.1, H - 0.3]) hierros.push(vara('y', 0.011, 0.11, lado * -0.004, y, G / 2 + 0.008), caja(0.07, 0.08, 0.004, -lado * 0.04, y, G / 2 + 0.002));
    const cristal = new Mesh(new BoxGeometry(v.ancho, v.alto, 0.012), vidrio);
    cristal.position.set(c, v.y, 0);
    bisagra.add(juntar(palos, madera), juntar(hierros, metal), cristal);
    return bisagra;
  };
  const hojas = [hoja(-1), hoja(1)] as const;

  // Lo que va clavado en cada hoja lo mido desde el centro de la puerta (x a la derecha, z hacia el vestíbulo).
  const clavar = (lado: 0 | 1, ...cosas: (Mesh | Group)[]): void => {
    const g = new Group();
    g.position.set(lado === 0 ? W : -W, 0, -G / 2);
    g.add(...cosas);
    hojas[lado].add(g);
  };
  const z = G + 0.004;

  // La cadena: de una argolla a la otra, vencida por su peso, con el candado colgando.
  const [xa, ya] = [0.21, 1.575];
  const linea = (t: number): Vector3 => new Vector3(-xa + 2 * xa * t, ya - 0.13 * (1 - (2 * t - 1) ** 2) - 0.02 * t, z + 0.02 + 0.012 * Math.sin(t * Math.PI));
  const cadena = new Group();
  cadena.add(juntar([...eslabones(linea, 21), ...candado(0.02, ya - 0.205, z + 0.036)], metal));
  const argolla = (x: number, y: number): BufferGeometry[] => [caja(0.05, 0.075, 0.004, x, y, z - 0.002, OXIDO), aro(0.017, 0.0048, x, y, z + 0.008)];

  // En el piso, contra el muro: el arrume que dejó al caer.
  const monton = (t: number): Vector3 => {
    const a = t * 13;
    const r = 0.03 + 0.075 * t + 0.02 * Math.sin(a * 2.3);
    return new Vector3(-W - 0.2 + r * Math.cos(a), 0.007 + 0.009 * (0.5 + 0.5 * Math.sin(a * 1.7)) * (1 - t), 0.2 + r * 0.8 * Math.sin(a));
  };
  const caida = juntar([...eslabones(monton, 30), pintar(new BoxGeometry(0.052, 0.02, 0.046).translate(-W - 0.09, 0.011, 0.31), LATON), pintar(new TorusGeometry(0.017, 0.0042, 5, 12).rotateX(Math.PI / 2).translate(-W - 0.09, 0.01, 0.28), HIERRO)], metal);

  // El cerrojo: la barra corre por tres grapas; la cuarta está en la otra hoja.
  const yc = 1.15;
  const grapa = (x: number): BufferGeometry => caja(0.018, 0.052, 0.03, x, yc, z + 0.013, OXIDO);
  const cerrojo = new Group();
  cerrojo.add(juntar([vara('x', 0.0105, 0.29, 0.045, yc, z + 0.014, HIERRO, 10), vara('z', 0.006, 0.04, 0.12, yc, z + 0.034), vara('z', 0.012, 0.012, 0.12, yc, z + 0.056, LATON, 12)], metal));

  // La chapa de la llave grande, con su bocallave, y la manija.
  const chapa = [
    caja(0.09, 0.17, 0.016, 0.095, 0.965, z + 0.006),
    caja(0.055, 0.12, 0.004, 0.095, 0.965, z + 0.0155, LATON),
    vara('z', 0.009, 0.003, 0.095, 0.945, z + 0.018, OXIDO, 12),
    caja(0.007, 0.022, 0.003, 0.095, 0.93, z + 0.018, OXIDO),
    vara('z', 0.009, 0.05, 0.095, 1.01, z + 0.04, LATON, 10),
    vara('x', 0.0085, 0.11, 0.14, 1.01, z + 0.064, LATON, 10),
  ];
  const llave = juntar(
    [vara('z', 0.0045, 0.05, 0.095, 0.945, z + 0.04, LATON), aro(0.019, 0.0036, 0.095, 0.945, z + 0.082, LATON), aro(0.03, 0.0022, 0.095, 0.9, z + 0.082), caja(0.006, 0.055, 0.0025, 0.083, 0.846, z + 0.082), caja(0.006, 0.05, 0.0025, 0.107, 0.85, z + 0.083, OXIDO)],
    metal,
  );
  clavar(0, juntar([...argolla(-xa, ya), grapa(-0.07)], metal));
  clavar(1, juntar([...argolla(xa, ya - 0.02), grapa(0.035), grapa(0.17), grapa(0.36), ...chapa], metal), cerrojo, llave);
  return { hojas, cadena, caida, cerrojo, llave };
}
