// Aquí armo lo eléctrico a la vista de un piso (M17; el 401 es la referencia): interruptores y tomas de plástico
// amarillento, la canaleta por donde alguien pasó el cable por fuera del muro hasta el bombillo, y el cable negro del
// televisor. Piezas pequeñas (cajas), todas en una sola malla con un color por vértice: una sola llamada de dibujo.
// Son solo de mirar y no estorban (no tienen colisión); lo único que se toca es la tecla de los interruptores.
import { BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Mesh, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import type { DefElectrico } from './datos/TiposMapa';
import { ejesCara, puntoEnCara } from './Desgaste';

export const PLASTICO = 0xd6ccb0; // marfil que el humo y los años pusieron amarillo
const PLASTICO_SUCIO = 0xb9ae90;
const TORNILLO = 0x6b6358;
const NEGRO = 0x1a1816;
const CANALETA = 0xcfc6ac;

/** Grosor de la canaleta y del cable (son de sección cuadrada: miden lo mismo se vean de donde se vean). */
const GROSOR_CANALETA = 0.018;
const GROSOR_CABLE = 0.007;

export function construirElectricos(defs: readonly DefElectrico[], materiales: BibliotecaMateriales): Mesh | null {
  const piezas: BufferGeometry[] = [];
  const caja = (centro: Vector3, tam: Vector3, color: number) => {
    const g = new BoxGeometry(tam.x, tam.y, tam.z);
    g.translate(centro.x, centro.y, centro.z);
    const c = new Color(color);
    const colores = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colores.length; i += 3) colores.set([c.r, c.g, c.b], i);
    g.setAttribute('color', new Float32BufferAttribute(colores, 3));
    piezas.push(g);
  };

  for (const d of defs) {
    if (d.tipo === 'interruptor' || d.tipo === 'toma') {
      const { n, derecha, arriba } = ejesCara(d.cara);
      const base = puntoEnCara(d.cara, d.x, d.y, d.altura);
      /** Un punto de la placa: `a` a la derecha, `b` hacia arriba, `c` hacia afuera del muro (m). */
      const en = (a: number, b: number, c: number) => base.clone().addScaledVector(derecha, a).addScaledVector(arriba, b).addScaledVector(n, c);
      /** El tamaño de una pieza (ancho, alto, salida), girado según el muro. */
      const tam = (ancho: number, alto: number, salida: number) => {
        const v = derecha.clone().multiplyScalar(ancho).add(arriba.clone().multiplyScalar(alto)).add(n.clone().multiplyScalar(salida));
        return new Vector3(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z));
      };
      // La placa de 7 x 11.5 cm y sus dos tornillos.
      caja(en(0, 0, 0.004), tam(0.072, 0.115, 0.008), d.tipo === 'toma' ? PLASTICO_SUCIO : PLASTICO);
      caja(en(0, 0.044, 0.0085), tam(0.006, 0.006, 0.002), TORNILLO);
      caja(en(0, -0.044, 0.0085), tam(0.006, 0.006, 0.002), TORNILLO);
      // La tecla del interruptor se mueve: es una pieza aparte (ver ObjetosCuriosos.ts, M19).
      if (d.tipo === 'toma') {
        // Dos tomas de dos patas planas y una redonda (de tierra), como las de aquí.
        for (const dy of [0.026, -0.026]) {
          caja(en(-0.006, dy + 0.004, 0.0085), tam(0.0025, 0.009, 0.001), NEGRO);
          caja(en(0.006, dy + 0.004, 0.0085), tam(0.0025, 0.009, 0.001), NEGRO);
          caja(en(0, dy - 0.008, 0.0085), tam(0.0045, 0.0045, 0.001), NEGRO);
        }
      }
      continue;
    }
    if (d.tipo !== 'canaleta' && d.tipo !== 'cable') continue;
    // Canaleta o cable: tramos rectos entre puntos, pegados al muro de `cara` (y al techo, si el punto está arriba).
    const grosor = d.tipo === 'canaleta' ? GROSOR_CANALETA : GROSOR_CABLE;
    const color = d.tipo === 'canaleta' ? CANALETA : NEGRO;
    const { n } = ejesCara(d.cara);
    const H = CONFIG.alturaTecho;
    const C = CONFIG.celda;
    const puntos = d.puntos.map(([x, y, h]) => {
      const p = new Vector3(x * C, h, y * C);
      if (d.cara !== 'techo' && d.cara !== 'piso') p.addScaledVector(n, grosor / 2 + 0.001);
      if (h >= H - 0.02) p.y = H - grosor / 2 - 0.001;
      if (h <= 0.01) p.y = grosor / 2 + 0.001;
      return p;
    });
    for (let i = 1; i < puntos.length; i++) {
      const a = puntos[i - 1];
      const b = puntos[i];
      const centro = a.clone().add(b).multiplyScalar(0.5);
      const tam = new Vector3(Math.abs(b.x - a.x) + grosor, Math.abs(b.y - a.y) + grosor, Math.abs(b.z - a.z) + grosor);
      caja(centro, tam, color);
    }
  }

  if (piezas.length === 0) return null;
  const geometria = mergeGeometries(piezas);
  for (const g of piezas) g.dispose();
  if (!geometria) return null;
  const malla = new Mesh(geometria, materiales.electricos);
  malla.name = 'electricos';
  malla.castShadow = false;
  malla.receiveShadow = true;
  malla.matrixAutoUpdate = false;
  malla.updateMatrix();
  return malla;
}
