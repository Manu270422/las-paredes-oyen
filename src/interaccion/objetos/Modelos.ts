// Aquí construyo los modelos 3D pequeños de los objetos interactivos:
// hojas de papel, un diario, un casete, pilas, una llave, lo que se examina
// (un palo con rayas, un carrito, un dibujo), la cinta roja del punto de
// medición, el tablero eléctrico y la radio.
import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import type { TipoDocumento } from '../../narrativa/TiposNarrativa';
import type { DefExaminable } from '../../pisos/TiposPiso';

const cache = new Map<string, MeshStandardMaterial>();
function mat(nombre: string, color: number, rugosidad = 0.8, metalico = 0, emisivo = 0): MeshStandardMaterial {
  let m = cache.get(nombre);
  if (!m) {
    m = new MeshStandardMaterial({ color, roughness: rugosidad, metalness: metalico, emissive: emisivo });
    cache.set(nombre, m);
  }
  return m;
}

function caja(a: number, h: number, p: number, material: MeshStandardMaterial, x = 0, y = 0, z = 0): Mesh {
  const m = new Mesh(new BoxGeometry(a, h, p), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function modeloDocumento(tipo: TipoDocumento): Group {
  const g = new Group();
  const papel = mat('papel', 0xc9c1ad, 0.95);
  switch (tipo) {
    case 'orden': {
      // Tabla con pinza y hoja.
      g.add(caja(0.24, 0.008, 0.33, mat('tabla', 0x5a4632, 0.7), 0, 0.004, 0));
      g.add(caja(0.21, 0.002, 0.29, papel, 0, 0.009, 0.01));
      g.add(caja(0.08, 0.012, 0.03, mat('pinza', 0x777777, 0.4, 0.8), 0, 0.012, -0.15));
      g.rotation.y = 0.3;
      break;
    }
    case 'diario':
      g.add(caja(0.15, 0.03, 0.21, mat('tapa', 0x3b1d18, 0.6), 0, 0.015, 0));
      g.add(caja(0.14, 0.026, 0.2, papel, 0.004, 0.015, 0));
      g.rotation.y = -0.4;
      break;
    case 'cinta':
      g.add(caja(0.1, 0.012, 0.064, mat('casete', 0x1c1c1c, 0.5), 0, 0.006, 0));
      g.add(caja(0.07, 0.013, 0.025, mat('etiqueta', 0xb9ad8e, 0.9), 0, 0.007, -0.01));
      break;
    case 'nota': {
      const hoja = new Mesh(new PlaneGeometry(0.12, 0.15), papel);
      g.add(hoja);
      break;
    }
    case 'hoja': {
      // Una hoja de cuaderno suelta, acostada, que estuvo doblada: dos mitades con el pliegue un poco levantado.
      const cuaderno = mat('cuaderno', 0xd2cbb6, 0.95);
      for (const lado of [-1, 1]) {
        const mitad = new Mesh(new PlaneGeometry(0.105, 0.15), cuaderno);
        // Cada mitad baja hacia su borde de afuera: el pliegue queda arriba, como una hoja que estuvo doblada.
        mitad.rotation.set(-Math.PI / 2, lado * 0.06, 0);
        mitad.position.set(lado * 0.052, 0.004, 0);
        mitad.receiveShadow = true;
        g.add(mitad);
      }
      g.rotation.y = 0.35;
      break;
    }
    case 'carta': {
      // La carta abierta: el sobre y, encima, la hoja desdoblada. Solo el sobre (café sobre madera oscura) se
      // perdía en la penumbra; la hoja clara es lo que la linterna encuentra primero.
      g.add(caja(0.22, 0.004, 0.11, mat('sobre', 0xb8ad94, 0.95), 0, 0.002, -0.05));
      const hoja = caja(0.19, 0.002, 0.25, mat('cartaAbierta', 0xddd6c3, 0.95), 0.03, 0.005, 0.04);
      hoja.rotation.y = -0.25;
      g.add(hoja);
      g.rotation.y = 0.7;
      break;
    }
  }
  return g;
}

export function modeloPilas(): Group {
  const g = new Group();
  const cuerpo = mat('pila', 0x9a7a22, 0.4, 0.5);
  for (const x of [-0.018, 0.018]) {
    const pila = new Mesh(new CylinderGeometry(0.016, 0.016, 0.065, 12), cuerpo);
    pila.rotation.z = Math.PI / 2;
    pila.position.set(0, 0.016, x);
    g.add(pila);
  }
  return g;
}

export function modeloLlave(): Group {
  const g = new Group();
  const bronce = mat('bronce', 0xa08040, 0.35, 0.9);
  const aro = new Mesh(new TorusGeometry(0.014, 0.004, 6, 14), bronce);
  aro.rotation.x = Math.PI / 2;
  aro.position.set(-0.03, 0.004, 0);
  g.add(aro, caja(0.05, 0.004, 0.008, bronce, 0.01, 0.004, 0), caja(0.006, 0.004, 0.014, bronce, 0.03, 0.004, 0.006));
  // Una etiqueta de cartón que dice "402".
  g.add(caja(0.03, 0.002, 0.02, mat('etiqueta', 0xb9ad8e, 0.9), -0.06, 0.003, 0.01));
  return g;
}

/** Un trazo de crayón sobre un papel que mira hacia +z: no proyecta sombra (sería ruido sobre la hoja). */
function trazo(largo: number, grosor: number, material: MeshStandardMaterial, x: number, y: number, angulo = 0): Mesh {
  const m = new Mesh(new BoxGeometry(largo, grosor, 0.001), material);
  m.position.set(x, y, 0.0055);
  m.rotation.z = angulo;
  return m;
}

/** Una cabeza de crayón: un círculo sin nada adentro. */
function cabeza(radio: number, material: MeshStandardMaterial, x: number, y: number): Mesh {
  const m = new Mesh(new TorusGeometry(radio, 0.0016, 4, 18), material);
  m.position.set(x, y, 0.0055);
  return m;
}

/**
 * Algo para mirar (y no llevarse). El palo se apoya en un muro que queda hacia -z (su base va a 23 cm del muro);
 * el dibujo es una hoja pegada en un muro que queda detrás (mira hacia +z); el carrito va en el piso. Devuelvo
 * también el punto (en el marco del objeto) donde cae la mirada: ahí va la zona de toque.
 */
export function modeloExaminable(modelo: DefExaminable['modelo']): { grupo: Group; mirada: Vector3 } {
  const g = new Group();
  switch (modelo) {
    case 'palo': {
      // Un palo de escoba recostado al muro, con rayas de lápiz cerca de la punta.
      const palo = new Group();
      palo.add(caja(0.028, 1.25, 0.028, mat('escoba', 0x8a6a45, 0.85), 0, 0.625, 0));
      const lapiz = mat('lapiz', 0x2e2e33, 0.7);
      for (const y of [0.98, 1.02, 1.06, 1.1, 1.14]) palo.add(caja(0.03, 0.004, 0.03, lapiz, 0, y, 0));
      const inclinacion = 0.18;
      palo.rotation.x = -inclinacion;
      g.add(palo);
      return { grupo: g, mirada: new Vector3(0, 0.75 * Math.cos(inclinacion), -0.75 * Math.sin(inclinacion)) };
    }
    case 'carrito': {
      // Un carrito de plástico sin ruedas: le quedan los ejes pelados.
      const pintura = mat('carrito', 0x7a2a22, 0.55);
      g.add(caja(0.12, 0.035, 0.055, pintura, 0, 0.022, 0), caja(0.06, 0.03, 0.05, pintura, -0.01, 0.052, 0));
      const eje = mat('ejeCarrito', 0x777777, 0.4, 0.7);
      for (const x of [-0.04, 0.04]) g.add(caja(0.006, 0.006, 0.07, eje, x, 0.008, 0));
      g.rotation.y = 0.8;
      return { grupo: g, mirada: new Vector3(0, 0.05, 0) };
    }
    case 'dibujo': {
      // Una hoja de cuaderno pegada al muro con dos tiras de cinta, un poco torcida. Con crayón: un niño de
      // palitos abajo a la izquierda y, detrás, alguien muy alto, sin cara, con un brazo largo sobre él.
      const hoja = new Group();
      const papel = new Mesh(new PlaneGeometry(0.21, 0.28), mat('papelDibujo', 0xd8d1bd, 0.95));
      papel.position.z = 0.004;
      hoja.add(papel);
      const azul = mat('crayonAzul', 0x2c3f78, 0.9);
      hoja.add(
        cabeza(0.011, azul, -0.05, -0.02),
        trazo(0.0022, 0.035, azul, -0.05, -0.048),
        trazo(0.034, 0.0022, azul, -0.05, -0.04),
        trazo(0.0022, 0.03, azul, -0.0551, -0.0796, -0.35),
        trazo(0.0022, 0.03, azul, -0.0449, -0.0796, 0.35),
      );
      const negro = mat('crayonNegro', 0x141414, 0.9);
      hoja.add(
        cabeza(0.016, negro, 0.035, 0.1),
        trazo(0.0035, 0.15, negro, 0.035, 0.008),
        trazo(0.0035, 0.07, negro, 0.0287, -0.1014, -0.18),
        trazo(0.0035, 0.07, negro, 0.0413, -0.1014, 0.18),
        // El brazo largo baja hasta quedar encima de la cabeza del niño.
        trazo(0.1, 0.003, negro, -0.007, 0.032, 0.62),
      );
      hoja.rotation.z = 0.05;
      const cinta = mat('cintaPegante', 0xb7a679, 0.6);
      g.add(hoja, caja(0.06, 0.018, 0.002, cinta, -0.07, 0.135, 0.006), caja(0.06, 0.018, 0.002, cinta, 0.07, 0.14, 0.006));
      return { grupo: g, mirada: new Vector3(0, 0, 0.01) };
    }
    case 'sobres': {
      // Cartas que nadie recogió: un fajo de sobres acostados, corridos uno sobre otro, y uno parado que asoma.
      const papel = mat('sobre', 0xcfc6ad, 0.92);
      const viejo = mat('sobreViejo', 0xa99f84, 0.95);
      for (let i = 0; i < 6; i++) {
        const sobre = caja(0.16, 0.004, 0.1, i % 2 ? viejo : papel, (i % 3) * 0.012 - 0.012, 0.002 + i * 0.005, (i % 2) * 0.01 - 0.005);
        sobre.rotation.y = (i - 2.5) * 0.06;
        g.add(sobre);
      }
      const parado = caja(0.15, 0.1, 0.004, papel, 0.01, 0.05, -0.06);
      parado.rotation.x = -0.12;
      g.add(parado);
      return { grupo: g, mirada: new Vector3(0, 0.04, 0) };
    }
    case 'manilla': {
      // Una manilla de hospital, de plástico, cerrada alrededor de algo delgado y ladeada con él.
      const aro = new Group();
      const plastico = mat('manilla', 0xd6d3c6, 0.45);
      const tinta = mat('tintaManilla', 0x2b3d66, 0.7);
      plastico.side = DoubleSide;
      const banda = (radio: number, alto: number, material: MeshStandardMaterial, y: number, desde = 0, largo = Math.PI * 2): Mesh => {
        const m = new Mesh(new CylinderGeometry(radio, radio, alto, 28, 1, true, desde, largo), material);
        m.position.y = y;
        return m;
      };
      aro.add(banda(0.029, 0.0165, plastico, 0), banda(0.0293, 0.0022, tinta, 0.0034, 1.7, 2.5), banda(0.0293, 0.0022, tinta, -0.001, 1.7, 1.7), caja(0.01, 0.0185, 0.004, plastico, 0, 0, 0.03));
      aro.rotation.z = 0.686;
      g.add(aro);
      return { grupo: g, mirada: new Vector3(0, 0, 0) };
    }
    case 'ninguno':
      // Se mira algo que ya está en el cuarto (un mueble): solo pongo la zona de toque.
      return { grupo: g, mirada: new Vector3(0, 0, 0) };
  }
}

/** La "X" de cinta roja en el piso que marca dónde medir. Visible solo con la linterna. */
export function modeloMarcaMedicion(): Group {
  const g = new Group();
  const cinta = mat('cintaRoja', 0x8a1a14, 0.6);
  const a = caja(0.5, 0.004, 0.05, cinta, 0, 0.002, 0);
  const b = caja(0.5, 0.004, 0.05, cinta, 0, 0.0025, 0);
  a.rotation.y = Math.PI / 4;
  b.rotation.y = -Math.PI / 4;
  g.add(a, b);
  return g;
}

export function modeloTablero(): { grupo: Group; palanca: Group; piloto: MeshStandardMaterial } {
  const grupo = new Group();
  const metal = mat('tableroMetal', 0x4b5357, 0.55, 0.6);
  grupo.add(caja(0.42, 0.6, 0.12, metal, 0, 0, 0.06));
  grupo.add(caja(0.36, 0.5, 0.01, mat('tableroInterior', 0x1a1b1c, 0.8), 0, 0, 0.125));
  // Fila de breakers.
  for (let i = 0; i < 6; i++) grupo.add(caja(0.035, 0.07, 0.03, mat('breaker', 0x0d0d0d, 0.5), -0.12 + i * 0.048, 0.12, 0.14));
  const palanca = new Group();
  palanca.add(caja(0.06, 0.14, 0.04, mat('palanca', 0x7a1510, 0.5), 0, 0.07, 0));
  palanca.position.set(0, -0.12, 0.15);
  palanca.rotation.x = 0.5;
  grupo.add(palanca);
  const piloto = new MeshStandardMaterial({ color: 0x220000, emissive: 0xff2200, emissiveIntensity: 0 });
  const luz = new Mesh(new CylinderGeometry(0.012, 0.012, 0.01, 10), piloto);
  luz.rotation.x = Math.PI / 2;
  luz.position.set(0.15, -0.2, 0.13);
  grupo.add(luz);
  return { grupo, palanca, piloto };
}

export function modeloRadio(): { grupo: Group; dial: MeshStandardMaterial } {
  const grupo = new Group();
  grupo.add(caja(0.3, 0.17, 0.12, mat('radioCaja', 0x3d2a1c, 0.6), 0, 0.085, 0));
  grupo.add(caja(0.12, 0.1, 0.005, mat('rejilla', 0x14110e, 0.9), -0.07, 0.09, 0.061));
  const dial = new MeshStandardMaterial({ color: 0x302010, emissive: 0xffa040, emissiveIntensity: 0 });
  grupo.add(caja(0.1, 0.03, 0.005, dial, 0.08, 0.12, 0.061));
  const perilla = new Mesh(new CylinderGeometry(0.015, 0.015, 0.02, 10), mat('perilla', 0x111111, 0.4));
  perilla.rotation.x = Math.PI / 2;
  perilla.position.set(0.08, 0.06, 0.065);
  grupo.add(perilla);
  return { grupo, dial };
}
