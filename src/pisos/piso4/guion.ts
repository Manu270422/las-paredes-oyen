// Aquí está el GUION DEL PISO 4: los momentos escritos a mano, separados del
// director procedural. El director improvisa; el guion marca los golpes
// de la historia que deben ocurrir siempre:
// - La primera medición y los tres golpes que la interrumpen.
// - Lo que aparece en cada grabación.
// - El primer encuentro: al salir del 401 se desprende del muro y viene a escuchar (la regla, aprendida temprano).
// - La luz que vuelve... y el apagón que avanza hacia mí.
// - La llamada imposible: el teléfono del 401 suena en un edificio sin línea (llamadas.ts).
// - El final en el 402: mientras mido, sale del muro a mi espalda y se queda escuchando hasta que la cinta para.
//   Después: despierto sin la llave de la reja y la oigo caer en el 402.
// Todo se basa en condiciones y banderas, así funciona igual al cargar partida.
// Vive en el paquete del piso: el motor solo conoce el contrato GuionPiso. (La activación del
// director ya no está aquí: es la regla `directorDesde` del paquete y la aplica el propio director.)
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { AccionesGuion } from '../../narrativa/AccionesGuion';
import type { GuionPiso } from '../TiposPiso';
import { LlamadasDel401, TEXTOS_LLAMADA } from './llamadas';
import { ejecutarSecuenciaFinal } from './secuenciaFinal';
import { reproducirCinta } from '../../narrativa/Cinta';
import { muroCercano } from '../../director/eventos/Ayudas';
import { CONFIG } from '../../config/ConfiguracionJuego';

export class GuionPiso4 implements GuionPiso {
  private tiempo = 0;
  private tiempoTablero = -1;
  /**
   * Corre la secuencia final en este guion. Al despertar, el piso se arma de nuevo con otro guion: el de
   * después del final. Este no debe dar las pistas de la llave mientras la secuencia todavía se ve.
   */
  private enFinal = false;
  private readonly hechos = new Set<string>();
  /** Aire que contuve con ella encima (s), y cuánto falta para que lo diga. */
  private sinAire = 0;
  private respire = -1;
  private readonly llamadas = new LlamadasDel401();
  private readonly cancelaciones: Array<() => void> = [];

  constructor(private readonly acciones: AccionesGuion) {}

  /** Me engancho a los eventos del bus. Lo hago una vez al construir el juego. */
  conectar(ctx: ContextoJuego): void {
    this.cancelaciones.push(
      ctx.bus.on('medicion', (m) => {
        if (m.estado === 'inicio') this.alIniciarMedicion(m.apartamento, ctx);
      }),
      ctx.bus.on('bandera', ({ nombre }) => {
        this.alBandera(nombre, ctx);
        this.llamadas.alBandera(nombre, ctx);
      }),
      ctx.bus.on('ruido', ({ causa, pared }) => {
        if (causa === 'paso' && pared) this.llamadas.alPasoEnPared();
      }),
      ctx.bus.on('telefono', ({ accion }) => {
        if (accion === 'marcado') this.pista(ctx, 'telefono', TEXTOS_LLAMADA.pista);
      }),
    );
  }

  /** El jugador se fue a otro piso: me desengancho (si vuelve, el juego me arma de nuevo). */
  desconectar(): void {
    for (const cancelar of this.cancelaciones.splice(0)) cancelar();
  }

  reiniciar(ctx: ContextoJuego): void {
    // Una partida de antes de la nota (2026-10-09) tomó la llave en el estudio sin leer nada: sin esta bandera
    // el objetivo se quedaría en "busca la llave" y el 402 no se podría medir nunca. La marco en silencio.
    if (ctx.progreso.tiene('objeto:llave_402') && !ctx.progreso.tiene('leyo:nota_escritorio')) {
      ctx.progreso.marcarSilencioso('leyo:nota_escritorio');
    }
    this.tiempo = 0;
    this.tiempoTablero = ctx.progreso.tiene('tablero_activado') ? 0 : -1;
    this.sinAire = 0;
    this.respire = -1;
    this.enFinal = false;
    this.hechos.clear();
    this.llamadas.reiniciar(ctx);
  }

  private unaVez(id: string): boolean {
    if (this.hechos.has(id)) return false;
    this.hechos.add(id);
    return true;
  }

  private pista(ctx: ContextoJuego, id: string, texto: string): void {
    if (ctx.progreso.tiene(`pista:${id}`)) return;
    ctx.progreso.marcar(`pista:${id}`);
    ctx.bus.emit('pista', { id, texto });
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    this.tiempo += dt;
    const p = ctx.progreso;
    if (!this.enFinal) {
      this.llamadas.actualizar(dt, ctx);
      this.dejameRespirar(dt, ctx);
    }

    if (this.tiempo > 1 && this.unaVez('tarjeta') && !p.tiene('leyo:orden_trabajo')) {
      ctx.bus.emit('tarjeta', { titulo: 'Edificio Almendros', subtitulo: 'Piso 4 · 11:48 p. m.' });
    }
    if (this.tiempo > 6 && !ctx.linterna.encendida) this.pista(ctx, 'linterna', 'Pulsa {linterna} para encender la linterna.');
    if (this.tiempo > 12 && p.tiene('leyo:orden_trabajo')) this.pista(ctx, 'agacharse', 'Agachado ({agacharse}) haces menos ruido y abres las puertas despacio.');

    // El primer encuentro: la cinta del 401 terminó (ya puede salir) y vuelvo al pasillo. Lo intento cada
    // fotograma hasta que haya por dónde salir sin que la vea; si muero, el punto de control es anterior y se repite.
    if (
      p.tiene('medido:401') &&
      !p.tiene('encuentro_pasillo') &&
      ctx.entidad.puedeManifestarse &&
      ctx.entidad.estado === 'paredes' &&
      ctx.memoria.habitacionActual === 'pasillo' &&
      !ctx.grabadora.midiendo
    ) {
      this.primerEncuentro(ctx);
    }

    // El apagón: la luz volvió, y al entrar al pasillo las lámparas mueren una por una hacia mí.
    if (this.tiempoTablero >= 0) this.tiempoTablero += dt;
    if (
      p.tiene('tablero_activado') &&
      !p.tiene('apagon_pasillo') &&
      this.tiempoTablero > 9 &&
      ctx.memoria.habitacionActual === 'pasillo' &&
      this.unaVez('apagon')
    ) {
      this.apagon(ctx);
    }

    // Después del final despierto sin la llave de la reja. Primero la oigo caer en el 402: es la pista que vale en
    // toda dificultad, y usa lo que el juego ya enseña (oír). Si tardo, una pista escrita (donde hay pistas).
    if (!this.enFinal && p.tiene('medido:402') && !p.tieneObjeto('llave_escalera')) {
      if (this.tiempo > 3 && this.unaVez('llave-cae')) this.oirLaLlave(ctx);
      if (this.tiempo > 75) this.pista(ctx, 'llave-escalera', 'Lo que cayó sonó en el 402. La reja de la escalera tiene candado.');
    }
  }

  /**
   * Contuve el aire con ella encima, y se fue. Cuando ya volvió a las paredes y estoy a salvo, una voz me da permiso.
   * Una vez en la partida: no es un aviso ni la trae de vuelta.
   */
  private dejameRespirar(dt: number, ctx: ContextoJuego): void {
    if (ctx.progreso.tiene('eco:respire')) return;
    const { entidad, jugador } = ctx;
    if (entidad.fisica) {
      this.respire = -1;
      const cerca = Math.hypot(entidad.posicion.x - jugador.posicion.x, entidad.posicion.z - jugador.posicion.z) < 4;
      if (cerca && jugador.respiracion.aguantando) this.sinAire += dt;
      return;
    }
    if (this.sinAire < 2) return;
    if (this.respire < 0) this.respire = 3;
    this.respire -= dt;
    if (this.respire > 0) return;
    this.sinAire = 0;
    this.respire = -1;
    const muro = muroCercano(ctx, { x: jugador.posicion.x, z: jugador.posicion.z });
    // Si en ese momento pasa otra cosa, no era el momento: queda para otra vez.
    if (!muro || ctx.grabadora.midiendo || ctx.nivel.ocupado || ctx.nivel.enEscena(ctx.progreso)) return;
    ctx.progreso.marcarSilencioso('eco:respire');
    ctx.bus.emit('subtitulo', { texto: 'Una voz de hombre, dentro del muro: «Respire.»', duracion: 2.5, tipo: 'voz', posicion: { x: muro.x, y: 1.5, z: muro.z } });
  }

  /** La llave cae y rebota en el piso del cuarto del 402: lejos, apagada por los muros, pero con su dirección. */
  private oirLaLlave(ctx: ContextoJuego): void {
    const llave = ctx.nivel.interactuables.find((i) => i.id === 'llaveEscalera')?.objeto.position;
    if (!llave) return;
    ctx.bus.emit('sonido-relevante', { descripcion: 'algo metálico cae', x: llave.x, z: llave.z });
    for (let i = 0; i < 2; i++) {
      ctx.audio.reproducir('llave', { posicion: { x: llave.x, y: 0.1, z: llave.z }, volumen: 1, retraso: i * 0.22, tono: 1.15 - i * 0.1 });
    }
  }

  /**
   * Sale del muro a 5–9 m de mí, en el pasillo y fuera de mi vista, y viene a escuchar donde estoy: SALIR A
   * BUSCAR, nunca a cazar. Quieto y sin respirar, el encuentro se supera y se va. Es la regla del juego, dicha
   * por ella en vez de por un texto, cuando todavía estoy cerca de la escalera.
   */
  private primerEncuentro(ctx: ContextoJuego): void {
    const j = ctx.jugador.posicion;
    const C = CONFIG.celda;
    // Hacia el 403 primero (es a donde voy); si por ahí la vería, desde el otro lado.
    const destinos = [j.x + 7, j.x - 7].map((x) => Math.min(Math.max(x, 4.5 * C), 27.5 * C));
    for (const x of destinos) {
      const salida = ctx.entidad.buscarPuntoSalida(x, j.z, ctx, 5, 2.5);
      if (!salida || Math.hypot(salida.x - j.x, salida.z - j.z) > 9 || !this.salirAEscuchar(ctx, salida, 1.5)) continue;
      ctx.progreso.marcar('encuentro_pasillo');
      ctx.director.bloquear(25);
      ctx.bus.emit('sonido-relevante', { descripcion: 'algo se desprende de la pared', x: salida.x, z: salida.z });
      this.pista(ctx, 'verla', 'Si la ves, no hagas ruido.');
      return;
    }
  }

  /** Aparece en ese punto y camina hacia donde estoy ahora, como si me hubiera oído ahí: llega a escuchar. false: ahí no puede. */
  private salirAEscuchar(ctx: ContextoJuego, salida: { x: number; z: number }, pausa: number, escena?: string): boolean {
    const j = ctx.jugador.posicion;
    const entidad = ctx.entidad;
    if (!entidad.manifestar(salida.x, salida.z, ctx, escena)) return false;
    entidad.memoria.registrarRuido(j.x, j.z, 0.2, ctx.programador.ahora, null);
    entidad.pausaSalida = pausa;
    entidad.cambiarEstado('investigando', ctx);
    return true;
  }

  /**
   * El clímax: mientras mido el 402, sale del muro a mi espalda y llega a escuchar antes de que la cinta pare. Es la única
   * escena que puede traerla adentro con la puerta todavía cerrada (si cargué ahí): la zona la nombra en el mapa.
   */
  private climax402(ctx: ContextoJuego): void {
    if (!ctx.grabadora.midiendo || ctx.progreso.tiene('medido:402')) return;
    const j = ctx.jugador.posicion;
    const atras = { x: j.x + Math.sin(ctx.jugador.yaw) * 4.5, z: j.z + Math.cos(ctx.jugador.yaw) * 4.5 };
    const salida = ctx.entidad.buscarPuntoSalida(atras.x, atras.z, ctx, 3.8, 3, 'climax') ?? ctx.entidad.buscarPuntoSalida(j.x, j.z, ctx, 3.8, 6, 'climax');
    if (!salida || !this.salirAEscuchar(ctx, salida, 0.3, 'climax')) return;
    ctx.entidad.puedeManifestarse = true;
    ctx.bus.emit('sonido-relevante', { descripcion: 'algo sale de la pared, detrás', x: salida.x, z: salida.z });
  }

  private alIniciarMedicion(apartamento: string, ctx: ContextoJuego): void {
    if (apartamento === '402' && !ctx.progreso.tiene('medido:402')) {
      // El teléfono se calla justo aquí. Si siguiera sonando, ella iría hacia allá y no vendría a escucharme.
      this.llamadas.callar(ctx);
      ctx.director.bloquear(12);
      ctx.programador.despues(0.6, () => this.climax402(ctx));
    }
    if (apartamento === '401' && !ctx.progreso.tiene('medido:401')) {
      this.pista(ctx, 'respirar', 'No te muevas. Si respiras agitado, la grabadora lo capta: mantén {aguantar} para contener la respiración.');
      // La lección: tres golpes, justo a mi lado, mientras no me puedo mover.
      ctx.programador.despues(2.6, () => {
        if (!ctx.grabadora.midiendo) return;
        const j = ctx.jugador.posicion;
        const muro = muroCercano(ctx, { x: j.x, z: j.z });
        if (!muro) return;
        ctx.bus.emit('sonido-relevante', { descripcion: 'tres golpes en la pared', x: muro.x, z: muro.z });
        for (let i = 0; i < 3; i++) {
          ctx.audio.reproducir('golpe', { bus: 'entidad', posicion: { x: muro.x, y: 1.3, z: muro.z }, dentroPared: true, volumen: 0.9, retraso: i * 0.36 });
        }
        ctx.jugador.sumarEstres(0.25);
      });
    }
  }

  private alBandera(nombre: string, ctx: ContextoJuego): void {
    switch (nombre) {
      case 'medido:401':
        reproducirCinta('401', ctx, () => {
          ctx.entidad.puedeManifestarse = true;
          this.pista(ctx, 'paredes', 'Las paredes llevan el sonido. Camina por el centro de los cuartos.');
          ctx.programador.despues(20, () => this.pista(ctx, 'senuelo', 'Pulsa {senuelo} para dejar la grabadora reproduciendo tus pasos. Te buscará a ella.'));
        });
        break;
      case 'medido:403':
        reproducirCinta('403', ctx, () => {
          this.pista(ctx, 'escuchar', 'Mantén {escuchar} para escuchar con atención: oirás a través de los muros.');
        });
        break;
      case 'tablero_activado':
        this.tiempoTablero = 0;
        ctx.nivel.aplicarLuzDe(nombre);
        ctx.bus.emit('subtitulo', { texto: 'La luz vuelve. Por un momento, el edificio parece solo un edificio.', duracion: 4 });
        break;
      case 'medido:402':
        this.enFinal = true;
        ejecutarSecuenciaFinal(ctx, this.acciones);
        break;
    }
  }

  /** Las lámparas del pasillo revientan una a una, desde la más lejana hacia mí. */
  private apagon(ctx: ContextoJuego): void {
    const j = ctx.jugador.posicion;
    // Las lámparas que revientan son las que el paquete rompe con esta bandera.
    const reventadas = ctx.piso.luzPorBandera.apagon_pasillo?.lamparas ?? {};
    const lamparas = ctx.nivel.lamparas
      .filter((l) => l.id in reventadas)
      .sort((a, b) => b.posicion.distanceTo(j) - a.posicion.distanceTo(j));
    ctx.director.bloquear(20);
    lamparas.forEach((lampara, i) => {
      ctx.programador.despues(1 + i * 0.95, () => {
        lampara.interferir(0.3);
        const p = lampara.posicion;
        ctx.audio.reproducir('chispa', { posicion: { x: p.x, y: p.y, z: p.z }, volumen: 0.9 });
        ctx.programador.despues(0.3, () => lampara.fijarEstado('rota'));
      });
    });
    const final = 1 + lamparas.length * 0.95 + 0.8;
    ctx.programador.despues(final, () => {
      ctx.progreso.marcar('apagon_pasillo');
      ctx.bus.emit('momento-guion', { id: 'apagon' });
      // Aparece en el extremo del pasillo más lejano al jugador.
      const C = CONFIG.celda;
      const extremos = [{ x: 5.5 * C, z: 10.5 * C }, { x: 26.5 * C, z: 10.5 * C }];
      const pj = ctx.jugador.posicion;
      const lejos = extremos.sort((a, b) => Math.hypot(b.x - pj.x, b.z - pj.z) - Math.hypot(a.x - pj.x, a.z - pj.z))[0];
      ctx.entidad.puedeManifestarse = true;
      if (ctx.entidad.manifestar(lejos.x, lejos.z, ctx)) ctx.entidad.cambiarEstado('acechando', ctx);
      ctx.director.forzarFase('pico', ctx);
      this.pista(ctx, 'verla', 'Si la ves, no hagas ruido.');
    });
  }
}
