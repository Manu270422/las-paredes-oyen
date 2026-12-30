// Aquí está LA LLAMADA IMPOSIBLE (M23): quién llama al teléfono del 401 y qué dice. El edificio no tiene línea y el cable
// está cortado. El aparato (timbrar, contestar, colgar, hacerlo sonar) es de mundo/Telefono.ts.
// - La primera llamada llega cuando el jugador ya leyó la nota de la llave y tiene que volver al 401: el timbre se oye
//   desde el pasillo y desde el 403. Nunca mientras ella caza, ronda o se está midiendo, ni con una escena del guion
//   pendiente, ni encima de la cinta (CX-30). Si no contesta, llama una vez más; después, nunca. No hace falta para nada:
//   quien no conteste termina el piso igual.
// - Se puede colgar en cualquier momento. Contestar no protege: el timbre ya sonó y ella pudo oírlo. Quieto y en
//   silencio valen las reglas de siempre (las voces del auricular no hacen ruido para ella).
// - Si contengo el aire un rato mientras nadie habla, del otro lado se dan cuenta.
// - Lo de «pegado a la pared» solo lo dice si de verdad caminé pegado a la pared.
import type { FuenteSonido } from '../../audio/FuenteSonido';
import type { ContextoJuego } from '../../nucleo/ContextoJuego';
import type { Llamada, Telefono } from '../../mundo/Telefono';

/** Ya llamaron (una vez, o las dos). */
export const LLAMARON = 'telefono401:llamaron';
/** Contesté la primera llamada. */
export const CONTESTE = 'telefono401:conteste';

/** Desde cuándo puede llamar, y segundos que espera después (que el jugador salga del estudio). */
const DESDE = 'leyo:nota_escritorio';
const ESPERA = 7;
/** Si no contesto, cuánto tarda en insistir (s). */
const INSISTE = 45;
/** Con la cinta corriendo espera, y un poco más (s): que se alcance a pensar lo que se oyó. */
const TRAS_LA_CINTA = 6;
const TIMBRAZOS = 7;
/** Con esto de aire contenido (s) sin que nadie hable, lo notan. */
const NOTA_EL_SILENCIO = 2.4;
/** Si en el cuarto está hablando otra voz (la medición que se reproduce), del otro lado esperan hasta esto (s) (CX-33). */
const CEDE_LA_PALABRA = 6;
/** Pasos pegado a la pared para que la frase sea verdad. */
const PASOS_EN_PARED = 4;

/** Lo que se lee. Las citas son las del guion de voces (docs/voces/guion.json). */
export const TEXTOS_LLAMADA = {
  suena: '[Un teléfono suena en el 401. En este edificio no hay línea desde marzo]',
  respira: '[La línea está abierta. Alguien respira]',
  senora: 'Una voz de mujer mayor, bajito: «¿Aló? ...¿Ya se fue? ...No hable, que lo oye.»',
  noCuelgue: 'Otra voz, de hombre, encima de ella: «No cuelgue. Si deja de escucharme, va a empezar a escucharla a ella.»',
  alrededor: 'La voz del hombre: «Escúcheme bien. Eso no vive dentro del edificio. El edificio vive alrededor de eso.»',
  pared: 'Una voz de niño, muy cerca: «Tú caminas pegado a la pared cuando tienes miedo.»',
  respirar: 'Una voz de niño: «¿Por qué dejaste de respirar?»',
  muda: '[Se corta. No queda ni el zumbido]',
  cable: 'El cable del teléfono sale por detrás de la mesita. Está cortado.',
  obra: 'La voz de Hernando: «Ingeniero, ¿ya midió el 402? ...No, no, yo no lo he llamado. ¿Quién lo llamó?»',
  mismas: 'La voz del hombre, con prisa: «El Almendros no fue el primer edificio. Encontramos otro. Tiene exactamente las mismas grabaciones.»',
  porteria: 'Una voz de hombre viejo: «Portería, a la orden. ...¿Aló? ...Lo oigo respirar, joven.»',
  nadie: '[Nadie. Solo tu respiración, que te llega medio segundo tarde]',
  pista: 'El teléfono va a sonar aquí, y ella va a donde algo suena. Aléjate antes.',
} as const;

/** Cuando lo hago sonar yo y contesto: uno distinto cada vez. Después, nadie. */
const QUIEN_CONTESTA: ReadonlyArray<readonly [string, number]> = [
  [TEXTOS_LLAMADA.obra, 7.8],
  [TEXTOS_LLAMADA.porteria, 7],
  [TEXTOS_LLAMADA.mismas, 8.9],
];

interface Paso {
  /** Segundos desde el paso anterior. */
  readonly tras: number;
  readonly texto?: string;
  /** Cuánto dura lo que se dice (s): mientras tanto, alguien habla. */
  readonly dura?: number;
  readonly si?: () => boolean;
  readonly hacer?: (ctx: ContextoJuego) => void;
}

export class LlamadasDel401 {
  /** Segundos que faltan para que llame (null: no va a llamar). */
  private llamaEn: number | null = null;
  private intentos = 0;
  private pasos: readonly Paso[] = [];
  private espera = 0;
  private hablan = 0;
  private sinAire = 0;
  private notaron = false;
  /** Llegó la advertencia: colgar después tiene consecuencia. */
  private advertido = false;
  private terminada = false;
  private enPared = 0;
  private contestadas = 0;
  /** Lo que respira en el auricular (también lo que todavía no suena): se va al colgar. */
  private alientos: FuenteSonido[] = [];
  /** Lo que se ha dicho por el auricular en esta llamada. */
  private dichos: string[] = [];

  /** Un paso pegado a la pared (lo cuento desde que se arma el piso). */
  alPasoEnPared(): void {
    this.enPared++;
  }

  alBandera(nombre: string, ctx: ContextoJuego): void {
    if (nombre === DESDE && !ctx.progreso.tiene(LLAMARON)) this.llamaEn = ESPERA;
  }

  /** Otra partida, u otro intento: no recuerdan nada de la anterior (tampoco por dónde caminaba: CX-29). */
  reiniciar(ctx: ContextoJuego): void {
    this.empezar([]);
    this.intentos = 0;
    this.contestadas = 0;
    this.enPared = 0;
    this.llamaEn = ctx.progreso.tiene(DESDE) && !ctx.progreso.tiene(LLAMARON) && !ctx.progreso.tiene('medido:402') ? ESPERA : null;
    const telefono = this.telefono(ctx);
    if (telefono) telefono.alHacerloSonar = () => this.siguiente();
  }

  actualizar(dt: number, ctx: ContextoJuego): void {
    this.llamar(dt, ctx);
    if (this.pasos.length > 0) this.conversar(dt, ctx);
  }

  /** Empieza la medición del 402: ni suena ni vuelve a llamar, y ella olvida el timbre. */
  callar(ctx: ContextoJuego): void {
    this.llamaEn = null;
    this.cortarAlientos();
    this.telefono(ctx)?.callar();
    const { memoria } = ctx.entidad;
    if (memoria.ultimoRuido?.timbre) memoria.ultimoRuido = null;
  }

  private telefono(ctx: ContextoJuego): Telefono | undefined {
    return ctx.nivel.telefonos[0];
  }

  // --- La primera llamada ---
  private llamar(dt: number, ctx: ContextoJuego): void {
    if (this.llamaEn === null) return;
    this.llamaEn -= dt;
    if (this.llamaEn > 0) return;
    if (ctx.progreso.tiene('medido:402')) {
      this.llamaEn = null;
      return;
    }
    if (ctx.nivel.recuerdos?.sonando) {
      this.llamaEn = TRAS_LA_CINTA;
      return;
    }
    // Que se oiga de lejos: nunca con el jugador ya parado al lado. Y nunca encima de algo que ya está pasando.
    const j = ctx.jugador.posicion;
    const telefono = this.telefono(ctx);
    if (!telefono || !telefono.libre || ctx.nivel.enEscena(ctx.progreso) || ctx.grabadora.midiendo || ctx.entidad.fisica || ctx.jugador.refugio || ctx.memoria.habitacionActual === 'sala402') return;
    if (Math.hypot(j.x - telefono.objeto.position.x, j.z - telefono.objeto.position.z) < 3.5) return;
    this.llamaEn = null;
    this.intentos++;
    if (this.intentos > 1) ctx.progreso.marcarSilencioso(LLAMARON);
    const insistir = (): void => {
      if (this.intentos < 2) this.llamaEn = INSISTE;
    };
    if (telefono.llamar(ctx, { timbrazos: TIMBRAZOS, alContestar: (c) => this.primera(c), alIgnorar: insistir, alColgar: (c) => this.alColgar(c) })) {
      ctx.bus.emit('subtitulo', { texto: TEXTOS_LLAMADA.suena, duracion: 4, tipo: 'efecto' });
    }
  }

  private primera(ctx: ContextoJuego): void {
    ctx.progreso.marcarSilencioso(LLAMARON);
    ctx.progreso.marcarSilencioso(CONTESTE);
    this.empezar([
      { tras: 0.7, texto: TEXTOS_LLAMADA.respira, hacer: (c) => this.respirar(c, 0.35) },
      { tras: 3, texto: TEXTOS_LLAMADA.senora, dura: 6.6 },
      { tras: 9.4, texto: TEXTOS_LLAMADA.noCuelgue, dura: 5.3, hacer: () => (this.advertido = true) },
      { tras: 9.2, texto: TEXTOS_LLAMADA.alrededor, dura: 7.6 },
      { tras: 11, texto: TEXTOS_LLAMADA.pared, dura: 3.3, si: () => this.enPared >= PASOS_EN_PARED },
      { tras: 5.2, texto: TEXTOS_LLAMADA.muda, hacer: (c) => this.cortar(c) },
    ]);
  }

  /** Quién está al otro lado cuando lo hago sonar yo y contesto. */
  private siguiente(): Llamada {
    const n = this.contestadas;
    return {
      timbrazos: 1,
      alContestar: () => {
        this.contestadas++;
        const [texto, dura] = QUIEN_CONTESTA[Math.min(n, QUIEN_CONTESTA.length - 1)];
        this.empezar(
          n < QUIEN_CONTESTA.length
            ? [{ tras: 1.6, texto, dura }, { tras: dura + 1.6, texto: TEXTOS_LLAMADA.muda, hacer: (c) => this.cortar(c) }]
            : [{ tras: 0.8, texto: TEXTOS_LLAMADA.nadie, hacer: (c) => this.respirar(c, 0.5) }, { tras: 7, hacer: (c) => this.cortar(c) }],
        );
      },
      alColgar: (c) => this.alColgar(c),
    };
  }

  private empezar(pasos: readonly Paso[]): void {
    this.cortarAlientos();
    this.dichos = [];
    this.pasos = pasos;
    this.espera = pasos[0]?.tras ?? 0;
    this.hablan = 0;
    this.sinAire = 0;
    this.notaron = false;
    this.advertido = false;
    this.terminada = false;
  }

  private conversar(dt: number, ctx: ContextoJuego): void {
    this.hablan -= dt;
    this.espera -= dt;
    // Entre una frase y otra, el silencio del que contiene el aire también se oye.
    this.sinAire = this.hablan < 0 && !ctx.audio.hablando && ctx.jugador.respiracion.aguantando ? this.sinAire + dt : 0;
    if (!this.notaron && this.sinAire > NOTA_EL_SILENCIO) {
      this.notaron = true;
      this.decir(ctx, TEXTOS_LLAMADA.respirar, 3, 'voz');
      ctx.jugador.sumarEstres(0.15);
      this.hablan = 2.4;
      this.espera = Math.max(this.espera, 4.2);
      return;
    }
    if (this.espera > 0) return;
    if (this.pasos[0].dura && ctx.audio.hablando && this.espera > -CEDE_LA_PALABRA) return;
    const [paso, ...resto] = this.pasos;
    this.pasos = resto;
    if (paso.si?.() ?? true) {
      if (paso.texto) this.decir(ctx, paso.texto, Math.max(3, paso.dura ?? 0), paso.dura ? 'voz' : 'efecto');
      paso.hacer?.(ctx);
      this.hablan = paso.dura ?? 0;
    }
    if (resto.length > 0) this.espera = resto[0].tras;
  }

  private decir(ctx: ContextoJuego, texto: string, duracion: number, tipo: 'voz' | 'efecto'): void {
    this.dichos.push(texto);
    ctx.bus.emit('subtitulo', { texto, duracion, tipo });
  }

  /** Alguien respira en el auricular (o soy yo, tarde). */
  private respirar(ctx: ContextoJuego, volumen: number): void {
    this.cortarAlientos();
    for (const [id, fuerza, retraso] of [['respira_out', 1, 0.5], ['respira_in', 0.8, 2]] as const) {
      const aliento = ctx.audio.reproducir(id, { bus: 'efectos', volumen: volumen * fuerza, tono: 0.8, retraso, reverb: 0, decorativo: true });
      if (aliento) this.alientos.push(aliento);
    }
  }

  private cortarAlientos(): void {
    for (const a of this.alientos) a.detener(0.04);
    this.alientos = [];
  }

  private cortar(ctx: ContextoJuego): void {
    this.terminada = true;
    this.cortarAlientos();
    this.telefono(ctx)?.enmudecer();
    ctx.audio.reproducir('clic', { volumen: 0.35, tono: 0.7, reverb: 0, decorativo: true });
  }

  /** Colgué. Si la dejé terminar, miro el cable; si colgué después de la advertencia, empiezo a escucharla a ella. */
  private alColgar(ctx: ContextoJuego): void {
    const primera = this.advertido;
    // Colgado no se oye a nadie, tampoco lo que ya estaba por sonar (CX-28). Lo demás que suene en el cuarto, sí (CX-33).
    this.cortarAlientos();
    for (const texto of this.dichos) ctx.bus.emit('voz-cortada', { texto });
    this.dichos = [];
    this.pasos = [];
    this.advertido = false;
    if (!primera || ctx.entidad.estado === 'cazando') return;
    if (this.terminada) {
      ctx.programador.despues(0.8, () => ctx.bus.emit('subtitulo', { texto: TEXTOS_LLAMADA.cable, duracion: 3.5 }));
      return;
    }
    const telefono = this.telefono(ctx);
    if (!telefono) return;
    const { x, z } = telefono.objeto.position;
    // Detrás del teléfono está el muro de las tres celdas. No es ella saliendo: es lo que oye quien cuelga.
    ctx.programador.despues(1.2, () => {
      ctx.audio.reproducir('rasguno', { bus: 'entidad', posicion: { x: x + 0.9, y: 0.9, z }, dentroPared: true, volumen: 0.85, decorativo: true });
      ctx.bus.emit('sonido-relevante', { descripcion: 'algo rasca detrás del teléfono, dentro del muro', x: x + 0.9, z });
      ctx.jugador.sumarEstres(0.25);
    });
  }
}
