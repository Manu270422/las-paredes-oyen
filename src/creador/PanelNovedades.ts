// Aquí está la parte del panel del creador (F8) para lo que viene en la próxima versión (M39): el interruptor de todo junto, y lo que
// sirve para mirarlo por separado: las manos (sus muestras y el modelo liviano) y los objetos sueltos (poner uno delante y quitarlos).
// Jugando de verdad no hace falta nada de esto: las manos están en Ajustes → Video y los objetos, en el piso.
import { activarNovedades, novedadesActivas } from '../config/Novedades';
import type { Manos } from '../jugador/manos/Manos';
import type { TipoSuelto } from '../mundo/datos/TiposMapa';
import type { ContextoJuego } from '../nucleo/ContextoJuego';

type Boton = (texto: string, alPulsar: () => void) => HTMLButtonElement;

export class PanelNovedades {
  constructor(private readonly ctx: () => ContextoJuego, private readonly manos: Manos, private readonly alCambiar: () => void) {}

  /** El interruptor general: arriba del todo, también en el menú. */
  interruptor(): HTMLElement[] {
    const permiso = casilla('Jugar con lo nuevo de la 1.2.0: manos, escondites y objetos que se lanzan', novedadesActivas(), (si) => {
      activarNovedades(si);
      this.manos.refrescar();
      this.ctx().nivel.sueltos.restablecer(this.ctx());
      this.alCambiar();
    });
    permiso.querySelector('input')!.dataset.novedades = 'si';
    return [titulo('Lo nuevo'), permiso, nota('Se recuerda en este navegador. Apagado, es el juego que está publicado. También con ?novedades=1 o ?novedades=0 en la dirección.')];
  }

  seccionManos(boton: Boton, cerrar: () => void): HTMLElement[] {
    const { manos } = this;
    const lista = lista_();
    const opcion = (texto: string, cual: 'ver' | 'grabadora' | 'liviano'): HTMLLabelElement => {
      const l = casilla(texto, manos.opcion(cual), (si) => manos.fijar(cual, si));
      l.querySelector('input')!.dataset.manos = cual;
      return l;
    };
    const muestra = (cual: string, texto: string, pasos: Parameters<Manos['muestra']>[0]): HTMLButtonElement => {
      const b = boton(texto, () => {
        cerrar();
        manos.muestra(pasos);
      });
      b.dataset.manos = cual;
      return b;
    };
    lista.append(
      opcion('Mostrar las manos aunque lo nuevo esté apagado', 'ver'),
      opcion('La grabadora siempre a la vista', 'grabadora'),
      opcion('Usar el modelo liviano (el de Baja) en cualquier calidad', 'liviano'),
      muestra('golpe', 'Ver el golpe con los nudillos (tres toques)', [0.9, 1.25, 1.6].map((s) => [s, 'golpe'] as const)),
      muestra('gestos', 'Ver empujar, tirar, tomar, forcejear, la llave, dejar y lanzar', (['empuja', 'tira', 'toma', 'forcejea', 'abre', 'deja', 'lanza'] as const).map((g, i) => [0.9 + i * 1.3, g] as const)),
    );
    return [titulo('Manos en primera persona'), lista, nota('La linterna: F. La grabadora sube sola al medir. Los nudillos: E frente a una pared o una puerta cerrada. La mano abierta: puertas, cajones, objetos y llaves. Al leer, sostienen la hoja. Solo se ven: ni la luz, ni los sonidos, ni lo que ella oye cambian.')];
  }

  seccionSueltos(boton: Boton, cerrar: () => void): HTMLElement[] {
    const lista = lista_();
    const poner = (texto: string, tipo: TipoSuelto): HTMLButtonElement => {
      const b = boton(texto, () => {
        if (this.poner(tipo)) cerrar();
      });
      b.dataset.roce = tipo === 'botella' ? 'poner' : `poner-${tipo}`;
      return b;
    };
    const quitar = boton('Quitar las que puse', () => this.ctx().nivel.sueltos.quitarAgregados());
    quitar.dataset.roce = 'quitar';
    lista.append(poner('Poner una botella delante de mí', 'botella'), poner('Poner una lata delante de mí', 'lata'), quitar);
    return [titulo('Objetos que suenan'), lista, nota('De pie se caen, ruedan y él los oye; agachado, casi nada. E los recoge; G los lanza; G agachado los deja sin ruido. Si él los tumba, lo oyes tú. Lo que pongas aquí no se guarda.')];
  }

  /** Delante de mí, donde quepa: a un paso largo, o más cerca si hay algo en medio. Devuelve si cupo. */
  private poner(tipo: TipoSuelto, lejos = 1.5): boolean {
    const ctx = this.ctx();
    const { x, z } = ctx.jugador.posicion;
    const { yaw } = ctx.jugador;
    for (let d = lejos; d >= 0.6; d -= 0.15) {
      const p = { x: x - Math.sin(yaw) * d, z: z - Math.cos(yaw) * d };
      if (!ctx.nivel.sueltos.libre(p.x, p.z, ctx)) continue;
      ctx.nivel.sueltos.agregar(tipo, p.x, p.z, ctx);
      return true;
    }
    return false;
  }
}

function titulo(texto: string): HTMLElement {
  const h = document.createElement('h3');
  h.textContent = texto;
  return h;
}

function nota(texto: string): HTMLElement {
  const p = document.createElement('p');
  p.className = 'creador__vivas';
  p.textContent = texto;
  return p;
}

function lista_(): HTMLElement {
  const d = document.createElement('div');
  d.className = 'creador__lista';
  return d;
}

function casilla(texto: string, valor: boolean, alCambiar: (si: boolean) => void): HTMLLabelElement {
  const l = document.createElement('label');
  const c = document.createElement('input');
  c.type = 'checkbox';
  c.checked = valor;
  c.addEventListener('change', () => alCambiar(c.checked));
  l.append(c, document.createTextNode(texto));
  return l;
}
