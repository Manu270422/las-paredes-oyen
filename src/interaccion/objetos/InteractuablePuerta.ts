// Aquí conecto la puerta con el jugador: abrir, cerrar, cerradura y llave.
// Regla de diseño: agachado abro y cierro despacio y casi sin ruido. De pie,
// la bisagra cruje y la criatura lo oye. Cada puerta es una decisión.
import type { Object3D, Vector3 } from 'three';
import type { FuenteSonido } from '../../audio/FuenteSonido';
import { CONFIG } from '../../config/ConfiguracionJuego';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { Puerta } from '../../mundo/Puerta';
import { nuevoGesto } from '../Gesto';
import { vincular, type Interactuable } from '../Interactuable';

/** Lo que alcanza a moverse la hoja antes de dar contra alguien (s). */
const REBOTE = 0.07;

export class InteractuablePuerta implements Interactuable {
  readonly id: string;
  readonly objeto: Object3D;
  readonly activo = true;
  readonly celdaPropia: { readonly gx: number; readonly gy: number };

  /** Lo que está sonando de esta puerta, y el golpe agendado para cuando toque el marco. */
  private sonando: FuenteSonido | null = null;
  private golpe: FuenteSonido | null = null;

  constructor(readonly puerta: Puerta) {
    this.id = puerta.id;
    this.objeto = puerta.pivote;
    vincular(puerta.pivote, this);
    this.celdaPropia = { gx: puerta.gx, gy: puerta.gy };
  }

  puntoInteraccion(destino: Vector3): Vector3 {
    return this.puerta.puntoInteraccion(destino);
  }

  texto(ctx: ContextoJuego): string {
    const p = this.puerta;
    if (p.cerradaConLlave) return ctx.progreso.tieneObjeto(p.llave ?? '') ? 'Abrir con la llave' : 'Está cerrada con llave';
    if (p.abierta) return ctx.jugador.agachado ? 'Cerrar despacio' : 'Cerrar la puerta';
    return ctx.jugador.agachado ? 'Abrir despacio' : 'Abrir la puerta';
  }

  /** Cambié de idea a medio camino: lo que sonaba se corta y el golpe que faltaba ya no llega. */
  private callar(): void {
    this.sonando?.detener(0.1);
    this.golpe?.detener(0.02);
    this.sonando = null;
    this.golpe = null;
  }

  /** ¿Está ella parada en el vano, con cuerpo? */
  private estaEnElVano(ctx: ContextoJuego): boolean {
    const { entidad: e } = ctx;
    const { rejilla } = ctx.nivel;
    return e.fisica && rejilla.aCelda(e.posicion.x) === this.celdaPropia.gx && rejilla.aCelda(e.posicion.z) === this.celdaPropia.gy;
  }

  interactuar(ctx: ContextoJuego): void {
    const p = this.puerta;
    const posicion = { x: p.centro.x, y: 1.1, z: p.centro.z };
    const mano = nuevoGesto();
    const ruido = (intensidad: number) => ctx.bus.emit('ruido', { x: p.centro.x, z: p.centro.z, intensidad, origen: 'puerta', causa: 'puerta', mano });

    if (p.cerradaConLlave) {
      if (p.llave && ctx.progreso.tieneObjeto(p.llave)) {
        p.desbloquear();
        ctx.progreso.marcar(`abierta:${p.id}`);
        ctx.audio.reproducir('llave', { posicion, volumen: 0.8 });
        ctx.bus.emit('subtitulo', { texto: 'La llave entra. Gira con dificultad.', duracion: 3 });
        ctx.programador.despues(0.7, () => {
          p.abrir('lento');
          ctx.audio.reproducir('puerta_lenta', { posicion, volumen: 0.5 });
        });
        ruido(0.2);
      } else {
        ctx.audio.reproducir('cerradura', { posicion, volumen: 0.8 });
        ctx.bus.emit('subtitulo', { texto: 'Está cerrada con llave.', duracion: 2.5 });
        ruido(0.25);
      }
      return;
    }

    const lento = ctx.jugador.agachado;
    if (p.abierta && this.estaEnElVano(ctx)) {
      // La hoja le da y vuelve: un cuerpo no se atraviesa (B7).
      this.callar();
      p.cerrar('normal');
      ctx.programador.despues(REBOTE, () => p.abrir('normal'));
      this.sonando = ctx.audio.reproducir('puerta_cerrar', { posicion, volumen: 0.45, tono: 0.72 });
      ruido(CONFIG.ruido.puertaCerrada);
    } else if (p.abierta) {
      // El golpe suena cuando la hoja toca el marco, no cuando la empujo (antes sonaba cerrada con la hoja todavía
      // abierta). Lo que oye la criatura no cambia: su ruido sale aquí, como siempre.
      const contacto = p.cerrar(lento ? 'lento' : 'normal');
      this.callar();
      if (lento) {
        this.sonando = ctx.audio.reproducir('puerta_lenta', { posicion, volumen: 0.25 });
        const chirrido = this.sonando;
        this.golpe = ctx.audio.reproducir('puerta_cerrar', { posicion, volumen: 0.16, tono: 0.9, retraso: contacto, decorativo: true });
        ctx.programador.despues(contacto, () => chirrido?.detener(0.2));
      } else {
        this.golpe = ctx.audio.reproducir('puerta_cerrar', { posicion, volumen: 0.7, retraso: contacto });
        this.sonando = ctx.audio.reproducir('puerta_crujido', { posicion, volumen: 0.2, tono: 1.25, decorativo: true });
        const chirrido = this.sonando;
        ctx.programador.despues(contacto, () => chirrido?.detener(0.08));
      }
      ruido(lento ? CONFIG.ruido.puertaLenta : CONFIG.ruido.puertaCerrada);
    } else {
      this.callar();
      p.abrir(lento ? 'lento' : 'normal');
      // La manija y el pestillo, antes que la bisagra. Solo para mis oídos: lo que ella oye es el ruido de abajo.
      ctx.audio.reproducir('pestillo', { posicion, volumen: lento ? 0.12 : 0.4, variacion: 0.03, decorativo: true });
      this.sonando = ctx.audio.reproducir(lento ? 'puerta_lenta' : 'puerta_crujido', { posicion, volumen: lento ? 0.3 : 0.75 });
      ruido(lento ? CONFIG.ruido.puertaLenta : CONFIG.ruido.puertaNormal);
    }
    ctx.memoria.registrarPuertaUsada(p.id);
  }
}
