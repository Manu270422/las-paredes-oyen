// Aquí armo el nivel completo a partir de sus DATOS: geometría, puertas,
// lámparas, muebles e interactuables. También respondo consultas del mundo
// (¿en qué habitación estoy?, ¿qué me bloquea?) y restauro su estado
// según las banderas de progreso al cargar una partida.
import { Group, Texture, Vector3, type Light, type Material, type Object3D } from 'three';
import { CONFIG } from '../config/ConfiguracionJuego';
import type { BibliotecaMateriales } from '../render/Materiales';
import type { ContextoJuego } from '../nucleo/ContextoJuego';
import type { Interactuable } from '../interaccion/Interactuable';
import { InteractuablePuerta } from '../interaccion/objetos/InteractuablePuerta';
import type { PaquetePiso } from '../pisos/TiposPiso';
import { Documento } from '../interaccion/objetos/Documento';
import { Recogible } from '../interaccion/objetos/Recogible';
import { Examinable } from '../interaccion/objetos/Examinable';
import { PuntoMedicion } from '../interaccion/objetos/PuntoMedicion';
import { Tablero } from '../interaccion/objetos/Tablero';
import { MEDIDAS_PUERTA_PRINCIPAL, PuertaPrincipal } from '../interaccion/objetos/PuertaPrincipal';
import { Telefono } from './Telefono';
import { SitiosDePaso } from './SitiosDePaso';
import { Holgura } from './Holgura';
import { partesDeMueble, type ParteDeMueble } from './PartesDeMueble';
import { Citofono } from '../interaccion/objetos/Citofono';
import { Radio } from '../interaccion/objetos/Radio';
import { construirGeometria } from './ConstructorGeometria';
import { construirEscaleras, type OpcionesEscalera } from './ConstructorEscalera';
import { Rejilla, type ConsultaPuertaCerrada } from './Rejilla';
import { Puerta } from './Puerta';
import { Lampara } from './Lampara';
import { colgarPlaca, pintarRotulo } from './Letreros';
import { ponerRastro, VigiaRastros } from './Rastros';
import { TramoEscalera } from '../interaccion/objetos/TramoEscalera';
import { RejaEscalera } from './RejaEscalera';
import { aislaAcolchado, esAcolchado } from './Aislamiento';
import { cumpleRequisito } from '../narrativa/Requisito';
import type { Progreso } from '../narrativa/Progreso';
import { PozosCaminables } from './PozosCaminables';
import type { TramoPie } from './EscaleraCaminable';
import { PoolLuces, type FuenteLuz } from './PoolLuces';
import { agujasDe, catalogoModelos, pantallaDe, partesDe, type IdModelo } from './modelos/CatalogoModelos';
import { Televisor } from './Televisor';
import { Reloj } from './Reloj';
import { Ascensor, numerosDelPanel } from './Ascensor';
import { MarcoCabina } from './MarcoCabina';
import { ModeloAscensor } from './ModeloAscensor';
import { crearMueble, type Mueble } from './Muebles';
import { crearCuriosos } from './ObjetosCuriosos';
import { EscuchaMuro } from './EscuchaMuro';
import { Mirilla } from './Mirilla';
import { Recuerdos } from './recuerdos/Recuerdos';
import { FiguraInquieta } from './FiguraInquieta';
import { RumorVecinos } from './RumorVecinos';
import { Exterior } from './Exterior';
import { AcabadosAntiguos } from './AcabadosAntiguos';
import { construirColchones } from './Colchones';
import { EstrellasTecho } from './EstrellasTecho';
import { PreparadorModelos } from './PreparadorModelos';
import { CuartosConectados } from './CuartosConectados';
import { ClaridadCuartos } from './ClaridadCuartos';
import { LlaveGoteando } from './LlaveGoteando';
import { materialHerraje } from './Sanitarios';
import type { PlanoSonoro } from '../audio/Propagacion';
import type { CajaColision } from './Colisiones';
import { Escondite } from './Escondite';
import { ObjetosSueltos } from './sueltos/ObjetosSueltos';
import { CON_NOVEDADES } from '../config/Novedades';
import type { DefHabitacion, DefMapa, DefZonaCerrada, EstadoLampara, PuntoAparicion } from './datos/TiposMapa';

export class Nivel {
  readonly grupo = new Group();
  readonly rejilla: Rejilla;
  readonly puertas: Puerta[] = [];
  readonly mirillas: Mirilla[] = [];
  readonly lamparas: Lampara[] = [];
  readonly muebles: Mueble[] = [];
  /** Los televisores que se encienden solos (el del 401). También están en `interactuables`. */
  readonly televisores: Televisor[] = [];
  /** Los relojes de pie (el de la sala del 401). También están en `interactuables`. */
  readonly relojes: Reloj[] = [];
  readonly interactuables: Interactuable[] = [];
  readonly puntosMedicion: PuntoMedicion[] = [];
  /** Las rejas de los tramos que bajan (con cadena y candado): se abren con la llave de su tramo. */
  readonly rejas: RejaEscalera[] = [];
  /** Las escaleras que se caminan: lo que se pisa en un tramo, lo que frena y cuándo se cruza a otro piso. */
  readonly escaleras: PozosCaminables;
  radio: Radio | null = null;
  /** Las puertas principales (la salida del edificio): sus cerraduras tardan, y las actualizo cada fotograma. */
  readonly salidas: PuertaPrincipal[] = [];
  /** Los citófonos del piso (el de la portería): sus botones van en `interactuables`; el guion puede hacerlos sonar. */
  readonly citofonos: Citofono[] = [];
  /** Los teléfonos (el del 401). También están en `interactuables`; el guion puede hacer que llamen. */
  readonly telefonos: Telefono[] = [];
  readonly partes: ParteDeMueble[] = [];
  /** Dónde no se queda ella por su cuenta (B6). */
  readonly dePaso: SitiosDePaso;
  /** Por dónde cabe entre los muebles (B7). */
  readonly holgura: Holgura;
  /** Avisa la primera vez que el jugador ve cada rastro del piso (para la telemetría). */
  readonly vigiaRastros: VigiaRastros;

  /** El ascensor del piso, si tiene (su cabina es la celda 'A' de la rejilla). */
  readonly ascensor: Ascensor | null = null;

  /** Lo de afuera (la calle, C4), si el mapa la trae. */
  readonly exterior: Exterior | null = null;
  /** Lo que oculté para el derrumbe (lo de adentro): vuelve a verse al restablecer. */
  private readonly ocultos: Object3D[] = [];

  /** La uso en toda consulta de visión y sonido: ¿hay una puerta cerrada en esta celda? (La cabina, con las suyas.) */
  readonly consultaPuertaCerrada: ConsultaPuertaCerrada = (gx, gy) => {
    const puerta = this.puertaEn(gx, gy);
    if (puerta) return !puerta.abierta;
    // El portal tapa mientras la puerta principal no se abra del todo.
    const salida = this.salidaPorCelda.get(this.clave(gx, gy));
    if (salida) return !salida.pasable;
    return this.ascensor?.tapa(gx, gy) ?? false;
  };

  /**
   * Lo que le cuesta a ella pasar por una celda: una puerta la retrasa (la abre) y un mueble la hace rodear, si hay por dónde. La
   * cabina cerrada no se pasa, y una puerta con llave tampoco: sin la llave es un muro, y la llave la usa el jugador (B3).
   */
  readonly costoCriatura = (gx: number, gy: number, ax?: number, ay?: number): number => {
    // Al portal no entra: de la puerta principal para afuera es la calle, y la calle no es suya.
    if (this.ascensor?.tapa(gx, gy) || this.rejilla.esPortal(gx, gy) || this.puertaEn(gx, gy)?.cerradaConLlave) return Infinity;
    return (this.consultaPuertaCerrada(gx, gy) ? 3 : 0) + this.holgura.costo(gx, gy, ax, ay);
  };

  /** Obstáculos entre dos puntos (para la oclusión del audio y la audición de la criatura). */
  readonly consultaOclusion = (ax: number, az: number, bx: number, bz: number): number =>
    this.rejilla.contarObstaculos(ax, az, bx, bz, this.consultaPuertaCerrada);

  /**
   * ¿Un cuarto acolchado separa estos dos puntos? Entonces el sonido casi no pasa, en ningún sentido (ver
   * mundo/Aislamiento.ts). Lo usan el audio, el oído de ella y los subtítulos de sonidos.
   */
  readonly consultaAislamiento = (ax: number, az: number, bx: number, bz: number): boolean =>
    aislaAcolchado(this.habitacionEn(ax, az), this.habitacionEn(bx, bz));

  /** Por dónde pasa el sonido hacia mis oídos (audio/Propagacion.ts): lo que se camina, menos las puertas cerradas. */
  get planoSonoro(): PlanoSonoro {
    const r = this.rejilla;
    return {
      ancho: r.ancho,
      alto: r.alto,
      celda: r.celda,
      pasa: (gx, gy) => r.esTransitable(gx, gy) && !this.consultaPuertaCerrada(gx, gy),
      libre: (ax, az, bx, bz) => this.consultaOclusion(ax, az, bx, bz) === 0,
    };
  }

  /** La parte de la historia que sigue cerrada en esa celda (null: ninguna). Se abre con su puerta, no con una bandera aparte. */
  zonaCerradaEn(gx: number, gy: number): DefZonaCerrada | null {
    const cuarto = this.habitacionDeCelda(gx, gy)?.id;
    const zona = cuarto === undefined ? undefined : this.zonas.get(cuarto);
    return zona && (zona.puerta?.cerradaConLlave ?? true) ? zona.def : null;
  }

  /** ¿Está pendiente una escena del guion? Mientras tanto no empieza nada que no sea suyo. */
  enEscena(progreso: Pick<Progreso, 'tiene'>): boolean {
    return this.def.escenas?.some(([desde, hasta]) => progreso.tiene(desde) && !progreso.tiene(hasta)) ?? false;
  }

  /** ¿Se está oyendo algo que pide atención? El teléfono (llamando, por sonar o en la mano), el citófono o la cinta que puse. */
  get ocupado(): boolean {
    return this.telefonos.some((t) => !t.libre) || this.citofonos.some((c) => c.conAlguien) || (this.recuerdos?.sonando ?? false);
  }

  /** ¿Ese punto está en un cuarto acolchado? */
  acolchadoEn(x: number, z: number): boolean {
    return esAcolchado(this.habitacionEn(x, z));
  }

  private readonly puertaPorCelda = new Map<number, Puerta>();
  /** Por cuarto: la zona cerrada a la que pertenece y la puerta que la abre. */
  private readonly zonas = new Map<string, { readonly def: DefZonaCerrada; readonly puerta: Puerta | null }>();
  /** Las celdas del portal y la puerta principal que las tapa. */
  private readonly salidaPorCelda = new Map<number, PuertaPrincipal>();
  private readonly habitacionPorCelda: Array<DefHabitacion | null>;
  private readonly cajasEstaticas: CajaColision[];
  private readonly cajasTemporales: CajaColision[] = [];
  private readonly pool: PoolLuces;
  /** Lo que alumbra: las lámparas y las pantallas de los televisores. */
  private readonly fuentesLuz: FuenteLuz[];
  /** Los modelos realistas que pedí al catálogo (uno por mueble): los suelto al destruir el nivel. */
  private readonly modelosPedidos: IdModelo[] = [];
  /** Prepara los modelos que llegan (texturas, sombreadores, primer dibujo): un paso por fotograma dibujado. */
  readonly preparador = new PreparadorModelos(() => this.cuartos.invalidar());
  /** Qué cuartos se pueden ver desde la cámara: lo de los demás no se dibuja (M18). */
  readonly cuartos: CuartosConectados;
  /** Lo que la vista se acostumbra a los cuartos sin lámpara. */
  readonly claridad = new ClaridadCuartos();
  private claridadPedida = 1;
  /** Las llaves que gotean (la tina del 401). También están en `interactuables`. */
  readonly llaves: LlaveGoteando[] = [];
  /** Interruptores y fotos que se tocan por curiosidad (M19). También están en `interactuables`. */
  readonly curiosos: ReturnType<typeof crearCuriosos>;
  /** El televisor de los vecinos detrás del muro (el 402). */
  readonly rumor: RumorVecinos | null;
  /** Lo que se oye debajo de ese televisor (el enigma del 402). */
  readonly escucha: EscuchaMuro | null;
  /** Las figuras cubiertas que cambian de sitio cuando no las miro. */
  readonly inquietas: FiguraInquieta[] = [];
  /** Lo que el edificio recuerda del jugador (M24). */
  readonly recuerdos: Recuerdos | null;
  /** Las estrellas fosforescentes de un techo (M25). */
  readonly estrellas: EstrellasTecho | null;
  /** Lo viejo de los cuartos antiguos (M17): texturas reales, desgaste y lo eléctrico. */
  readonly acabados: AcabadosAntiguos;
  /** Lo que se recoge y se lanza (M39). En la versión publicada no existe. */
  declare readonly sueltos: ObjetosSueltos;
  private destruido = false;

  private readonly def: DefMapa;

  constructor(
    private readonly piso: PaquetePiso,
    materiales: BibliotecaMateriales,
    lucesMaximas: number,
  ) {
    const def = piso.mapa;
    this.def = def;
    this.grupo.name = 'nivel';
    this.rejilla = new Rejilla(def.rejilla);

    // Precalculo a qué habitación pertenece cada celda (consulta muy frecuente).
    this.habitacionPorCelda = new Array(this.rejilla.ancho * this.rejilla.alto).fill(null);
    for (const h of def.habitaciones) {
      for (let y = h.y0; y <= h.y1; y++) for (let x = h.x0; x <= h.x1; x++) this.habitacionPorCelda[y * this.rejilla.ancho + x] = h;
    }

    const { grupo, cajasEstaticas, tramosAntiguos } = construirGeometria(this.rejilla, (gx, gy) => this.habitacionDeCelda(gx, gy), materiales);
    this.cajasEstaticas = cajasEstaticas;
    this.grupo.add(grupo);
    // Los huecos de escalera (celdas 'E'): el pozo, los tramos, la reja y los escombros (opcionales por piso).
    const escaleras = construirEscaleras(this.rejilla, materiales, piso.opcionesEscalera as OpcionesEscalera | undefined);
    this.grupo.add(escaleras);
    escaleras.traverse((o) => {
      if (o.name === 'reja') this.rejas.push(new RejaEscalera(o as Group));
    });
    this.escaleras = new PozosCaminables(this.rejilla, piso, this.rejas);

    for (const d of def.puertas) {
      const pasoEnZ = this.rejilla.esMuro(d.x - 1, d.y) && this.rejilla.esMuro(d.x + 1, d.y);
      const puerta = new Puerta(d, pasoEnZ, materiales.obtener('madera'), materialHerraje(materiales));
      this.puertas.push(puerta);
      this.puertaPorCelda.set(this.clave(d.x, d.y), puerta);
      this.grupo.add(puerta.pivote);
      this.interactuables.push(new InteractuablePuerta(puerta));
      if (d.mirilla) this.mirillas.push(new Mirilla(puerta, d.mirilla, materiales));
    }
    this.interactuables.push(...this.mirillas);

    for (const zona of def.zonasCerradas ?? []) {
      const puerta = this.puertas.find((p) => p.id === zona.puerta) ?? null;
      if (zona.puerta !== undefined && !puerta) throw new Error(`Una zona cerrada nombra la puerta "${zona.puerta}", que no existe.`);
      for (const cuarto of zona.cuartos) {
        if (!this.habitacionPorId(cuarto)) throw new Error(`Una zona cerrada nombra el cuarto "${cuarto}", que no existe.`);
        this.zonas.set(cuarto, { def: zona, puerta });
      }
    }

    // Los letreros: la placa de cada apartamento cuelga de la hoja de su puerta (se mueve con ella).
    for (const d of piso.placas ?? []) {
      const puerta = this.puertas.find((p) => p.id === d.puerta);
      if (!puerta) throw new Error(`La placa "${d.texto}" nombra la puerta "${d.puerta}", que no existe.`);
      colgarPlaca(d, puerta);
    }
    for (const d of piso.rotulos ?? []) this.grupo.add(pintarRotulo(d));
    // Los rastros de lo que pasó: sangre vieja, lápiz, rayas. Se descubren con la linterna.
    for (const d of piso.rastros ?? []) this.grupo.add(ponerRastro(d, materiales.detalle));
    this.vigiaRastros = new VigiaRastros(piso.rastros ?? [], this.rejilla, this.lamparas, this.consultaPuertaCerrada);

    for (const d of def.lamparas) {
      const lampara = new Lampara(d);
      this.lamparas.push(lampara);
      this.grupo.add(lampara.objeto);
    }

    for (const d of def.muebles) {
      const mueble = crearMueble(d, materiales);
      this.muebles.push(mueble);
      this.grupo.add(mueble.objeto);
      // Un televisor encendido: su pantalla, su luz y su interacción (con pocas luces, en Baja, solo brilla el vidrio).
      let televisor: Televisor | null = null;
      if (d.tipo === 'televisor' && d.encendido && !d.cubierto) {
        televisor = new Televisor(d.id ?? `televisor${this.televisores.length + 1}`, mueble.objeto, lucesMaximas > 2, d.encendido === 'luego');
        this.televisores.push(televisor);
        this.interactuables.push(televisor);
        this.grupo.add(televisor.objeto);
      }
      // Un reloj de pie: camina, suena y a veces se detiene.
      let reloj: Reloj | null = null;
      if (d.tipo === 'reloj' && !d.cubierto) {
        reloj = new Reloj(`reloj${this.relojes.length + 1}`, mueble.objeto);
        this.relojes.push(reloj);
        this.interactuables.push(reloj);
        this.grupo.add(reloj.objeto);
      }
      let telefono: Telefono | null = null;
      if (d.telefono && d.id) {
        telefono = new Telefono(d.id, mueble.objeto, d.telefono);
        this.telefonos.push(telefono);
        this.interactuables.push(telefono);
        this.grupo.add(telefono.objeto, telefono.suelto);
      }
      if (d.gotea) {
        // El pico queda en la cabecera de la tina (-z), a 65 cm del centro.
        const llave = new LlaveGoteando(`llave${this.llaves.length + 1}`, mueble.objeto.localToWorld(new Vector3(0, 0.62, -0.7)));
        this.llaves.push(llave);
        this.interactuables.push(llave);
        this.grupo.add(llave.objeto);
      }
      // Lo nuevo (config/Novedades.ts): en la versión publicada esta rama y su módulo desaparecen.
      if (CON_NOVEDADES && d.escondite) {
        const escondite = new Escondite(d.escondite, mueble, materiales);
        this.interactuables.push(escondite);
        this.grupo.add(escondite.objeto);
      }
      const id = d.modelo;
      // Los cajones y las hojas que se abren: son piezas del modelo.
      const partes = id && d.partes && !d.cubierto ? partesDeMueble(mueble, partesDe(id), d.partes) : [];
      this.partes.push(...partes);
      this.interactuables.push(...partes);
      if (id && !d.cubierto) {
        this.pedirModelo(mueble, id, (encaje) => {
          televisor?.ajustarAlModelo(encaje, pantallaDe(id));
          reloj?.ajustarAlModelo(encaje, agujasDe(id));
          telefono?.ajustarAlModelo(encaje);
          for (const parte of partes) parte.ajustarAlModelo(encaje);
        });
      }
    }

    for (const d of def.interactuables) {
      let objeto: Interactuable;
      switch (d.tipo) {
        case 'documento':
          objeto = new Documento(d, piso.documentos);
          break;
        case 'recogible':
          objeto = new Recogible(d, piso.objetos);
          break;
        case 'examinable':
          objeto = new Examinable(d, piso.examinables ?? {});
          break;
        case 'medicion': {
          const punto = new PuntoMedicion(d);
          this.puntosMedicion.push(punto);
          objeto = punto;
          break;
        }
        case 'tablero':
          objeto = new Tablero(d);
          break;
        case 'radio':
          this.radio = new Radio(d);
          objeto = this.radio;
          break;
        case 'salida': {
          const salida = new PuertaPrincipal(d, materiales);
          this.salidas.push(salida);
          objeto = salida;
          break;
        }
        case 'citofono': {
          // El panel no se enfoca: se enfocan sus botones, uno por timbre (como los del ascensor).
          const citofono = new Citofono(d);
          this.citofonos.push(citofono);
          this.interactuables.push(...citofono.botones);
          this.grupo.add(citofono.objeto);
          continue;
        }
      }
      this.interactuables.push(objeto);
      this.grupo.add(objeto.objeto);
    }

    // Los tramos de escalera: zonas que llevan a otro piso al pulsar E. Uno cerrado (pide algo) se queda con la
    // reja que tiene delante, si hay una a menos de 2 m: esa es la que se abre con su llave.
    for (const d of piso.escaleras ?? []) {
      const tramo = new TramoEscalera(d);
      if (d.requiere) {
        const p = tramo.objeto.position;
        const cerca = this.rejas
          .map((reja) => ({ reja, d: Math.hypot(reja.posicion().x - p.x, reja.posicion().z - p.z) }))
          .filter((r) => r.d < 2)
          .sort((a, b) => a.d - b.d)[0];
        if (cerca) tramo.enlazarReja(cerca.reja);
      }
      this.interactuables.push(tramo);
      this.grupo.add(tramo.objeto);
    }

    // El ascensor: la cabina, sus puertas y sus botones. Su luz es una lámpara del mapa (la nombra el paquete).
    if (piso.ascensor) {
      const d = piso.ascensor;
      const marco = new MarcoCabina(d.x, d.y, this.rejilla);
      const numeros = numerosDelPanel(d);
      const modelo = new ModeloAscensor(marco, materiales, numeros);
      this.grupo.add(modelo.raiz);
      this.ascensor = new Ascensor(d, marco, modelo, numeros, d.lampara ? (this.lampara(d.lampara) ?? null) : null);
      for (const boton of this.ascensor.botones) {
        this.interactuables.push(boton);
        this.grupo.add(boton.objeto);
      }
    }

    // La puerta principal tapa las celdas del portal que tiene detrás, hasta abrirse del todo.
    for (const salida of this.salidas) {
      for (const c of salida.celdasDetras(this.rejilla)) if (this.rejilla.esPortal(c.gx, c.gy)) this.salidaPorCelda.set(this.clave(c.gx, c.gy), salida);
    }
    // Lo de afuera (la calle): se arma ahora, oculto hasta que se abra la puerta.
    if (def.exterior) {
      this.exterior = new Exterior(def.exterior, this.rejilla, materiales, this.lamparas, MEDIDAS_PUERTA_PRINCIPAL);
      this.grupo.add(this.exterior.portal, this.exterior.afuera);
      this.cajasEstaticas.push(...this.exterior.cajas);
    }

    // Lo viejo de los cuartos antiguos (M17): texturas reales, desgaste y lo eléctrico a la vista.
    const C = CONFIG.celda;
    this.acabados = new AcabadosAntiguos(
      def,
      grupo,
      tramosAntiguos,
      this.lamparas,
      this.muebles,
      (x, z) => this.habitacionDeCelda(Math.floor(x / C), Math.floor(z / C)),
      materiales,
    );
    this.grupo.add(this.acabados.objeto);
    if (def.colchones) this.grupo.add(...construirColchones(def.colchones, tramosAntiguos, (x, z) => this.habitacionEn(x, z), materiales));
    this.rumor = def.rumor ? new RumorVecinos(def.rumor, def.escucha ? `escucha:${def.escucha.id}` : null) : null;
    this.escucha = def.escucha ? new EscuchaMuro(def.escucha, this.rumor, materiales) : null;
    for (const i of this.escucha?.interactuables ?? []) {
      this.interactuables.push(i);
      this.grupo.add(i.objeto);
    }
    def.muebles.forEach((d, i) => {
      if (d.sitios) this.inquietas.push(new FiguraInquieta(this.muebles[i], d, this.muebles));
    });
    this.curiosos = crearCuriosos(def.electricos ?? [], def.adornos ?? [], materiales);
    for (const curioso of this.curiosos) {
      this.interactuables.push(curioso);
      this.grupo.add(curioso.objeto);
    }

    this.recuerdos = def.recuerdos ? new Recuerdos(def.recuerdos, def, { materiales, curiosos: this.curiosos, lamparas: this.lamparas, mirillas: this.mirillas, muebles: this.muebles, televisores: this.televisores }) : null;
    for (const r of this.recuerdos?.todos ?? []) {
      this.interactuables.push(...(r.interactuables ?? []));
      for (const o of r.objetos) this.grupo.add(o);
    }

    this.estrellas = def.estrellas ? new EstrellasTecho(def.estrellas) : null;
    if (this.estrellas) this.grupo.add(this.estrellas.objeto);

    // Lo que hay que poder usar para seguir: lo del mapa (menos lo que solo se mira), los tramos y los botones del ascensor.
    this.holgura = new Holgura(this.rejilla, () => this.muebles.map((m) => m.caja));
    this.dePaso = new SitiosDePaso(
      this.rejilla,
      this.puertas,
      [
        ...def.interactuables.filter((d) => d.tipo !== 'examinable').map((d) => ({ x: d.x * C, z: d.y * C, radio: 1 })),
        ...(piso.escaleras ?? []).map((d) => ({ x: d.x * C, z: d.y * C, radio: 1.6 })),
        ...(this.ascensor?.botones ?? []).map((b) => ({ x: b.objeto.position.x, z: b.objeto.position.z, radio: 1.1 })),
      ],
      (gx, gy) => this.holgura.paso(gx, gy),
    );
    for (const m of this.muebles)
      m.alMoverse = () => {
        this.holgura.olvidar();
        this.dePaso.olvidar();
      };

    this.pool = new PoolLuces(this.grupo, lucesMaximas);
    this.fuentesLuz = [...this.lamparas, ...this.televisores.map((t) => t.luz)];

    // Lo que se deja de dibujar cuando su cuarto no se puede ver: todo lo suelto del nivel, menos los muros (una sola
    // malla por material), los acabados, la calle y sus faroles.
    this.cuartos = new CuartosConectados(this.rejilla, (gx, gy) => this.puertaEn(gx, gy)?.hermetica ?? false);
    const fuera = new Set<Object3D>([grupo, this.acabados.objeto]);
    if (this.exterior) fuera.add(this.exterior.portal).add(this.exterior.afuera);
    for (const l of this.lamparas) if (l.pie) fuera.add(l.objeto);
    // Las pantuflas del 401 cambian de cuarto.
    const movibles = new Set<Object3D>([...this.muebles.filter((m) => m.movible).map((m) => m.objeto), ...(this.recuerdos?.todos ?? []).flatMap((r) => r.objetos)]);
    for (const o of this.grupo.children) if (!fuera.has(o) && !(o as Light).isLight) this.cuartos.agregar(o, movibles.has(o));
    // Lo que se recoge y se lanza cambia de cuarto: mira por su cuenta si se alcanza a ver.
    if (CON_NOVEDADES) {
      this.sueltos = new ObjetosSueltos(this, def.sueltos ?? []);
      this.grupo.add(this.sueltos.grupo);
    }
  }

  /**
   * Pido el modelo realista de un mueble. Mientras llega (o si nunca llega) se ven las piezas provisionales; la
   * colisión es la misma antes, durante y después. Si el nivel se destruyó mientras cargaba, no lo pongo.
   */
  private pedirModelo(mueble: Mueble, id: IdModelo, alPoner: ((encaje: Object3D) => void) | null): void {
    this.modelosPedidos.push(id);
    void catalogoModelos.pedir(id).then((modelo) => {
      if (!modelo || this.destruido) return;
      this.preparador.agregar(mueble, modelo, alPoner, () => {
        const i = this.modelosPedidos.indexOf(id);
        if (i < 0) return;
        this.modelosPedidos.splice(i, 1);
        catalogoModelos.soltar(id);
      });
    });
  }

  private clave(gx: number, gy: number): number {
    return gy * 1000 + gx;
  }

  habitacionDeCelda(gx: number, gy: number): DefHabitacion | null {
    if (gx < 0 || gy < 0 || gx >= this.rejilla.ancho || gy >= this.rejilla.alto) return null;
    return this.habitacionPorCelda[gy * this.rejilla.ancho + gx];
  }

  habitacionEn(x: number, z: number): DefHabitacion | null {
    return this.habitacionDeCelda(this.rejilla.aCelda(x), this.rejilla.aCelda(z));
  }

  habitacionPorId(id: string): DefHabitacion | undefined {
    return this.def.habitaciones.find((h) => h.id === id);
  }

  puertaEn(gx: number, gy: number): Puerta | undefined {
    return this.puertaPorCelda.get(this.clave(gx, gy));
  }

  mueblePorId(id: string): Mueble | undefined {
    return this.muebles.find((m) => m.id === id);
  }

  /**
   * El punto de control con ese nombre; si no existe (una partida vieja), el de respaldo (el inicial del piso). Si pide
   * algo que no tengo (`requiere`), sigo a su `sino`: un punto detrás de una puerta con llave, sin la llave, me deja
   * encerrado (pasó en el 402: el apagón guardaba adentro antes de tener su llave). Se decide al cargar, así que
   * también arregla las partidas que ya quedaron guardadas ahí.
   */
  puntoControl(nombre: string, respaldo: string, progreso?: Pick<Progreso, 'tiene' | 'tieneObjeto' | 'visitado'>): PuntoAparicion {
    const puntos = this.def.puntosControl;
    let actual: string | undefined = nombre;
    for (let vueltas = 0; actual !== undefined && vueltas < 5; vueltas++) {
      const punto: PuntoAparicion | undefined = puntos[actual];
      if (!punto) break;
      if (!punto.requiere || !progreso || cumpleRequisito(progreso, punto.requiere)) return punto;
      actual = punto.sino;
    }
    return puntos[respaldo];
  }

  /** Reúno las cajas de colisión cercanas a un punto (muros, huecos de escalera, jambas, puertas cerradas, muebles). */
  /**
   * Lo que frena a un círculo en (x, z). Con `pie` (el jugador cuando las escaleras se caminan), el hueco de una
   * escalera deja de ser un muro: lo que frena ahí lo dicen sus tramos (el ojo, la reja, el tramo del piso vecino).
   */
  cajasCercanas(x: number, z: number, radio = 1.2, pie?: TramoPie): readonly CajaColision[] {
    const C = CONFIG.celda;
    const salida = this.cajasTemporales;
    salida.length = 0;
    const gx = this.rejilla.aCelda(x);
    const gy = this.rejilla.aCelda(z);
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = gx + ox;
        const cy = gy + oy;
        // Un hueco de escalera bloquea igual que un muro (por ahí se cae), salvo para quien camina sus tramos.
        const hueco = pie !== undefined && this.rejilla.esHueco(cx, cy);
        if (!hueco && !this.rejilla.esPisable(cx, cy)) salida.push({ minX: cx * C, maxX: (cx + 1) * C, minZ: cy * C, maxZ: (cy + 1) * C });
        const puerta = this.puertaEn(cx, cy);
        const caja = puerta?.cajaColision();
        if (caja) salida.push(caja);
      }
    }
    const puertasCabina = this.ascensor?.cajaColision();
    const cerca = (c: CajaColision) => x > c.minX - radio && x < c.maxX + radio && z > c.minZ - radio && z < c.maxZ + radio;
    for (const c of this.cajasEstaticas) if (cerca(c)) salida.push(c);
    for (const m of this.muebles) if (m.caja && cerca(m.caja)) salida.push(m.caja);
    if (puertasCabina && cerca(puertasCabina)) salida.push(puertasCabina);
    for (const principal of this.salidas) {
      const caja = principal.cajaColision();
      if (caja && cerca(caja)) salida.push(caja);
    }
    if (pie !== undefined) salida.push(...this.escaleras.cajas(pie, x, z));
    return salida;
  }

  /** Enciendo, apago o rompo todas las lámparas de un circuito. */
  fijarCircuito(circuito: string, estado: EstadoLampara): void {
    for (const l of this.lamparas) if (l.circuito === circuito) l.fijarEstado(estado);
  }

  /** Aplico los cambios de luz que el paquete del piso asocia a una bandera de progreso. */
  aplicarLuzDe(bandera: string): void {
    const cambio = this.piso.luzPorBandera[bandera];
    if (!cambio) return;
    for (const [circuito, estado] of Object.entries(cambio.circuitos ?? {})) this.fijarCircuito(circuito, estado);
    for (const [id, estado] of Object.entries(cambio.lamparas ?? {})) this.lampara(id)?.fijarEstado(estado);
  }

  lampara(id: string): Lampara | undefined {
    return this.lamparas.find((l) => l.id === id);
  }

  actualizar(dt: number, ctx: ContextoJuego | null, jugadorX: number, jugadorZ: number): void {
    for (const puerta of this.puertas) puerta.actualizar(dt);
    for (const lampara of this.lamparas) lampara.actualizar(dt);
    for (const televisor of this.televisores) televisor.actualizar(dt, ctx);
    for (const reloj of this.relojes) reloj.actualizar(dt, ctx);
    // Un modelo o una textura real por fotograma dibujado, nunca los dos (cada uno sube cosas a la GPU).
    if (ctx) this.preparador.actualizar(ctx.renderizador, ctx.camara, ctx.escena, () => this.acabados.actualizar(ctx.renderizador.webgl));
    if (ctx) for (const llave of this.llaves) llave.actualizar(dt, ctx);
    if (ctx) for (const curioso of this.curiosos) curioso.actualizar(dt, ctx);
    if (ctx) this.rumor?.actualizar(ctx, this.habitacionEn(jugadorX, jugadorZ)?.apartamento);
    if (ctx) this.escucha?.actualizar(dt, ctx, this.habitacionEn(jugadorX, jugadorZ)?.apartamento);
    if (ctx) for (const figura of this.inquietas) figura.actualizar(dt, ctx);
    if (ctx) this.recuerdos?.actualizar(dt, ctx);
    if (ctx) this.estrellas?.actualizar(dt, ctx);
    this.actualizarVista(dt, ctx, jugadorX, jugadorZ);
    if (ctx) this.radio?.actualizar(dt, ctx);
    if (ctx) this.vigiaRastros.actualizar(dt, ctx);
    if (ctx) for (const reja of this.rejas) reja.actualizar(dt, ctx);
    if (ctx) for (const salida of this.salidas) salida.actualizar(dt, ctx);
    if (ctx) for (const citofono of this.citofonos) citofono.actualizar(dt, ctx);
    if (ctx) for (const telefono of this.telefonos) telefono.actualizar(dt, ctx);
    if (ctx) for (const parte of this.partes) parte.actualizar(dt, ctx);
    if (ctx) this.ascensor?.actualizar(dt, ctx);
    if (ctx) this.exterior?.actualizar(dt, ctx);
    if (CON_NOVEDADES && ctx) this.sueltos.actualizar(dt, ctx);
  }

  /** Lo que se dibuja, lo que alumbra y lo que se distingue desde donde estoy. */
  private actualizarVista(dt: number, ctx: ContextoJuego | null, x: number, z: number): void {
    if (!ctx) {
      this.cuartos.mostrarTodo();
      this.claridad.restablecer();
      this.claridadPedida = 1;
      this.pool.actualizar(this.fuentesLuz, x, z);
      return;
    }
    let estado = '';
    for (const p of this.puertas) estado += p.hermetica ? '1' : '0';
    // Lo que el director mueve o gira lo vigila CuartosConectados, pieza por pieza.
    this.cuartos.actualizar(ctx.camara.position.x, ctx.camara.position.z, estado);
    // Con el ojo en una mirilla, la luz que cuenta es la de allá afuera.
    const { refugio } = ctx.jugador;
    if (refugio) ({ x, z } = ctx.camara.position);
    const cuarto = this.habitacionEn(x, z);
    // En el vano de una puerta (no es de ningún cuarto) sigo como venía: si no, cada cruce daba un bajón y volvía a subir.
    const enVano = this.rejilla.esPuerta(this.rejilla.aCelda(x), this.rejilla.aCelda(z));
    if (!enVano) this.claridadPedida = Math.max(cuarto?.claridad ?? 1, refugio?.claridad ?? 1);
    this.claridad.actualizar(dt, ctx.escena, this.claridadPedida);
    // En los cuartos antiguos la luz de otro lado no atraviesa los muros. En los demás queda como siempre: ahí ver el
    // resplandor de una lámpara a través de una puerta es parte de cómo se juega el piso.
    // Dentro del mismo apartamento basta con que haya camino (el televisor se ve desde el otro extremo de la sala); la
    // de afuera, además, tiene que alcanzar a llegar por ese camino.
    const llega = (l: FuenteLuz) => {
      const d = this.cuartos.distancia(l.posicion.x, l.posicion.z) * CONFIG.celda;
      const suyo = this.habitacionEn(l.posicion.x, l.posicion.z)?.apartamento;
      return suyo !== undefined && suyo === cuarto?.apartamento ? d < Infinity : d <= PoolLuces.alcance(l);
    };
    this.pool.actualizar(this.fuentesLuz, x, z, dt, cuarto?.antiguo ? llega : null);
  }

  /** Se marcó una bandera en plena partida: aviso a los objetos que dependen de ella. */
  alBandera(nombre: string, ctx: ContextoJuego): void {
    for (const i of this.interactuables) i.alBandera?.(nombre, ctx);
    this.ascensor?.alBandera(nombre, ctx);
    this.exterior?.alBandera(nombre);
  }

  /**
   * El derrumbe (C4): oculto todo lo de adentro (desde la calle no se ve, y dibujarlo cuesta) y apago sus lámparas
   * (no deben alumbrar los pedazos que caen). Quedan la calle, sus faroles y las luces del pool.
   */
  ocultarAdentro(): void {
    if (!this.exterior) return;
    const quedan = new Set<Object3D>([this.exterior.afuera]);
    for (const l of this.lamparas) {
      if (l.pie) quedan.add(l.objeto);
      else l.fijarEstado('apagada');
    }
    for (const o of this.grupo.children) {
      if (quedan.has(o) || (o as Light).isLight || !o.visible) continue;
      o.visible = false;
      this.ocultos.push(o);
    }
  }

  /** Dejo el mundo como corresponde a las banderas de progreso actuales. */
  restablecer(ctx: ContextoJuego): void {
    const p = ctx.progreso;
    for (const o of this.ocultos.splice(0)) o.visible = true;
    for (const puerta of this.puertas) {
      puerta.restablecer();
      if (p.tiene(`abierta:${puerta.id}`)) puerta.desbloquear();
    }
    for (const lampara of this.lamparas) lampara.restablecer();
    for (const mueble of this.muebles) mueble.restablecer();
    for (const figura of this.inquietas) figura.restablecer();
    this.escucha?.restablecer(ctx);
    for (const i of this.interactuables) i.restablecer?.(ctx);
    this.recuerdos?.restablecer(ctx);
    this.estrellas?.restablecer();
    for (const citofono of this.citofonos) citofono.restablecer();
    this.ascensor?.restablecer(ctx);
    this.exterior?.restablecer((bandera) => p.tiene(bandera));
    if (CON_NOVEDADES) this.sueltos.restablecer(ctx);

    for (const bandera of Object.keys(this.piso.luzPorBandera)) if (p.tiene(bandera)) this.aplicarLuzDe(bandera);
  }

  /**
   * Libero la memoria de la GPU que le pertenece a este nivel. Llamo esto al cambiar de piso.
   * Solo dispongo los recursos propios; los materiales de BibliotecaMateriales son compartidos.
   */
  destruir(materiales: BibliotecaMateriales): void {
    // La niebla y la luz ambiente son de la escena: si la calle las cambió, las devuelve.
    this.exterior?.destruir();
    if (CON_NOVEDADES) this.sueltos.destruir();
    // Los modelos realistas son del catálogo (compartidos): los quito antes de recorrer el grupo y los suelto.
    this.destruido = true;
    for (const parte of this.partes) parte.destruir();
    for (const televisor of this.televisores) televisor.destruir();
    for (const reloj of this.relojes) reloj.destruir();
    this.rumor?.callar(0.05);
    this.recuerdos?.destruir();
    this.preparador.destruir();
    this.claridad.restablecer();
    this.acabados.destruir();
    for (const mueble of this.muebles) mueble.quitarModelo();
    for (const id of this.modelosPedidos.splice(0)) catalogoModelos.soltar(id);
    const propios = materiales.propios();
    this.grupo.traverse((objeto) => {
      const mesh = objeto as { geometry?: { dispose(): void }; material?: Material | Material[] };
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          // Solo dispongo lo que NO pertenece a la biblioteca compartida.
          if (!propios.has(m)) {
            // Dispongo todas las ranuras de textura del material, no solo map.
            for (const valor of Object.values(m as unknown as Record<string, unknown>)) {
              if (valor instanceof Texture && !propios.has(valor)) valor.dispose();
            }
            m.dispose();
          }
        }
      }
    });
  }
}
