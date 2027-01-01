// Aquí está el orquestador del juego: crea todos los sistemas en orden,
// maneja los estados de la aplicación (carga, menú, juego, pausa, lectura,
// muerte, final) y ejecuta el bucle principal. No tiene lógica de juego
// propia: solo conecta las piezas y decide qué se actualiza en cada estado.
import { Color, FogExp2, HemisphereLight, Scene } from 'three';
import { CONFIG } from '../config/ConfiguracionJuego';
import { GestorAjustes } from '../config/Ajustes';
import { CON_NOVEDADES } from '../config/Novedades';
import type { PerfilCalidad } from '../config/PerfilesCalidad';
import { DIFICULTAD_POR_DEFECTO, puntoDeControlDe, TABLA_DIFICULTAD, type IdDificultad } from '../config/Dificultad';
import { detectarDispositivo } from '../plataforma/DetectorDispositivo';
import { GestorCalidad } from '../render/GestorCalidad';
import { PolvoAmbiente } from '../render/PolvoAmbiente';
import { GestorPantalla } from '../plataforma/GestorPantalla';
import { GestorEntrada } from '../entrada/GestorEntrada';
import { soloMirada } from '../entrada/AccionesEntrada';
import { Renderizador } from '../render/Renderizador';
import { BibliotecaMateriales } from '../render/Materiales';
import { crearCookieLinterna } from '../render/texturas/CookieLinterna';
import { EfectosFotograma } from '../render/EfectosFotograma';
import { MotorAudio } from '../audio/MotorAudio';
import { AmbienteSonoro } from '../audio/AmbienteSonoro';
import { MezclaFotograma } from '../audio/MezclaFotograma';
import { Nivel } from '../mundo/Nivel';
import { PISO_INICIAL, PISOS, pisoPorId } from '../pisos/catalogo';
import { precalentarPiso } from '../mundo/PrecalentarPiso';
import type { GuionPiso, PaquetePiso } from '../pisos/TiposPiso';
import { Jugador } from '../jugador/Jugador';
import { Linterna } from '../jugador/Linterna';
import { Grabadora } from '../jugador/Grabadora';
import { Entidad } from '../ia/Entidad';
import { SistemaInteraccion } from '../interaccion/SistemaInteraccion';
import { Progreso } from '../narrativa/Progreso';
import { conectarAnuncioLugares } from '../narrativa/AnuncioLugares';
import type { AccionesGuion } from '../narrativa/AccionesGuion';
import { MemoriaMundo } from '../director/MemoriaMundo';
import { DirectorTerror } from '../director/DirectorTerror';
import { SistemaGuardado, type DatosPartida } from '../guardado/SistemaGuardado';
import { Perfil } from '../guardado/Perfil';
import { GestorUI } from '../ui/GestorUI';
import { alimentarHUD } from '../ui/hud/AlimentarHUD';
import { Telemetria } from '../telemetria/Telemetria';
import { aplicarParametroTelemetria } from '../telemetria/ParametroUrl';
import { BusEventos } from './BusEventos';
import type { MapaEventos } from './Eventos';
import { Programador } from './Programador';
import { BucleJuego } from './BucleJuego';
import { SecuenciaMuerte, type SalidaMuerte } from './SecuenciaMuerte';
import { ViajeEscalera } from './ViajeEscalera';
import { FinDePiso } from './FinDePiso';
import { FondoMenu } from './FondoMenu';
import { Introduccion } from './Introduccion';
import { conectarNavegador } from './EventosNavegador';
import { DificultadPartida } from './DificultadPartida';
import { mostrarSusto } from './Susto';
import type { ContextoJuego } from './ContextoJuego';

/** 'viaje': voy por una escalera a otro piso (a oscuras, unos segundos, sin poder moverme). */
type EstadoApp = 'cargando' | 'inicio' | 'intro' | 'menu' | 'jugando' | 'pausa' | 'documento' | 'muerte' | 'fin' | 'viaje';

/** Cómo empiezo a jugar: una partida nueva, continuar la guardada o reintentar tras morir. */
type OrigenPartida = 'nueva' | 'continuar' | 'reintento';

export class Juego {
  private readonly bus = new BusEventos<MapaEventos>();
  private readonly programador = new Programador();
  private readonly ajustes = new GestorAjustes();
  private readonly pantalla = new GestorPantalla();
  private readonly dispositivo = detectarDispositivo();
  /**
   * El piso que se está jugando, como paquete de datos (mapa, objetivos, documentos, cintas). Cambia al bajar
   * o subir por una escalera, y al cargar una partida guardada en otro piso.
   */
  private piso: PaquetePiso = PISO_INICIAL;
  private readonly guardado = new SistemaGuardado();
  /** La dificultad de la partida en curso: la actual, con la que empezó y la más baja jugada. */
  private readonly dificultadPartida = new DificultadPartida(this.guardado);
  /** Mejores marcas y totales del jugador: sobrevive a todas las partidas. */
  private readonly perfilGuardado = new Perfil();
  private readonly escena = new Scene();
  /** El gestor dinámico de rendimiento: el perfil gráfico y la autodetección por FPS. */
  private readonly calidad = new GestorCalidad(this.ajustes, this.dispositivo);
  /** El polvo que flota en el haz de la linterna (la cantidad la pone el perfil). */
  private readonly polvo = new PolvoAmbiente(this.escena);
  private readonly interaccion = new SistemaInteraccion();
  /** Telemetría local de playtesting: escucha el bus, no toca la lógica de nadie. */
  private readonly telemetria = new Telemetria(this.bus, this.ajustes);
  private readonly muerte = new SecuenciaMuerte();
  /** El menú se dibuja sobre el pasillo real: cámara que respira y, a veces, algo al fondo. */
  private readonly fondoMenu = new FondoMenu();
  /** La introducción de cine: la primera vez sale sola antes del menú (después, desde el menú). */
  private readonly intro = new Introduccion();
  /** Lo que la secuencia de muerte le pide al juego. */
  private readonly salidaMuerte: SalidaMuerte = {
    fundir: (aNegro, segundos) => this.ui.hud.fundir(aNegro, segundos),
    apagarMundo: () => {
      this.audio.detenerTodo();
      this.ambiente.olvidarFuentes();
      this.guardarPartidaEstadisticas();
    },
    mostrarPantalla: (datos) => this.ui.mostrarMuerte(datos),
  };
  /** El viaje por una escalera a otro piso: la secuencia vive en ViajeEscalera; aquí, lo que es del juego. */
  private readonly viajeEscalera = new ViajeEscalera({
    puedeSalir: () => this.estado === 'jugando',
    salir: () => (this.estado = 'viaje'),
    fundir: (aNegro, segundos) => this.ui.hud.fundir(aNegro, segundos),
    armarPiso: (destino) => this.cambiarNivel(destino),
    ponerEn: (llegada) => {
      this.soloMirar = false;
      this.efectosPantalla.calmar();
      this.puntoControl = llegada;
      this.ponerEnPunto();
    },
    guardar: () => this.guardarPartida(),
    colocar: (x, y, z, yaw, pitch, pie) => this.jugador.colocarEnEscalera(x, y, z, yaw, pitch, pie),
    llegar: () => {
      this.estado = 'jugando';
      // Si mientras viajaba se ocultó la pestaña o se soltó el ratón, no pude pausar (no estaba jugando): ahora sí.
      if (document.hidden || (this.entrada.modo === 'teclado' && !this.entrada.teclado.bloqueado)) this.pausar();
    },
    resumenAlSalir: (desde) => this.finDePiso.tomarResumen(desde),
  });
  /** El fin de un piso (despertar o la pantalla final): vive en FinDePiso; aquí, lo que es del juego. */
  private readonly finDePiso = new FinDePiso(
    { perfil: this.perfilGuardado, dificultad: this.dificultadPartida, guardado: this.guardado, telemetria: this.telemetria, viaje: this.viajeEscalera },
    {
      tiempoJugado: () => this.tiempoJugado,
      terminar: () => (this.estado = 'fin'),
      mostrarFin: (datos) => this.ui.mostrarFin(datos),
      fundir: (aNegro, segundos) => this.ui.hud.fundir(aNegro, segundos),
    },
  );
  /** Lo que el guion de cualquier piso le puede pedir al juego. */
  private readonly accionesGuion: AccionesGuion = {
    mostrarSusto: () => mostrarSusto(this.ctx, 'final'),
    fundido: (aNegro, segundos, seLee) => this.ui.hud.fundir(aNegro, segundos, seLee),
    fijarSoloMirar: (activo) => (this.soloMirar = activo),
    terminarPartida: () => this.finDePiso.terminarPartida(this.ctx),
    despertar: () => this.finDePiso.despertar(this.ctx),
    completarPiso: () => this.finDePiso.completarPiso(this.ctx),
  };
  private readonly lienzo: HTMLCanvasElement;
  private readonly raizUI: HTMLElement;

  // Sistemas que creo durante la carga (por eso el "!").
  private perfil!: PerfilCalidad;
  private renderizador!: Renderizador;
  private entrada!: GestorEntrada;
  private ui!: GestorUI;
  private audio!: MotorAudio;
  private ambiente!: AmbienteSonoro;
  private materiales!: BibliotecaMateriales;
  private nivel!: Nivel;
  private jugador!: Jugador;
  private linterna!: Linterna;
  private grabadora!: Grabadora;
  private entidad!: Entidad;
  private progreso!: Progreso;
  private memoria!: MemoriaMundo;
  private director!: DirectorTerror;
  /** El guion del piso, si tiene (los momentos escritos a mano). */
  private guion: GuionPiso | null = null;
  /** Desengancha el anuncio de lugares del piso armado (sus placas son de ese piso). */
  private cancelarAnuncioLugares: () => void = () => {};
  private ctx!: ContextoJuego;
  private bucle!: BucleJuego;

  private estado: EstadoApp = 'cargando';
  private estadoAntesDePausa: EstadoApp = 'jugando';
  private soloMirar = false;
  private puntoControl = this.piso.puntoInicial;
  private tiempoJugado = 0;
  /** El audio de cada fotograma de juego (ambiente, oyente, oclusión). */
  private readonly mezcla = new MezclaFotograma();
  /** Lo que el postprocesado muestra del jugador y de ella (estrés, pulso, interferencia). */
  private readonly efectosPantalla = new EfectosFotograma(this.bus);

  constructor(contenedor: HTMLElement) {
    this.lienzo = contenedor.querySelector('#lienzo') as HTMLCanvasElement;
    this.raizUI = contenedor.querySelector('#ui') as HTMLElement;
  }

  // ---------------------------------------------------------------------------
  // ARRANQUE
  // ---------------------------------------------------------------------------
  async arrancar(): Promise<void> {
    aplicarParametroTelemetria(this.ajustes);
    this.perfil = this.calidad.perfil;
    this.renderizador = new Renderizador(this.lienzo, this.perfil);
    Object.assign(this.renderizador, { brillo: this.ajustes.valores.brillo, reducirDestellos: this.ajustes.valores.reducirDestellos });
    this.entrada = new GestorEntrada(this.lienzo, this.raizUI, this.ajustes, this.dispositivo.esTactil);
    document.documentElement.dataset.modoEntrada = this.entrada.modo;
    this.jugador = new Jugador(1);

    this.ui = new GestorUI(
      this.raizUI,
      this.bus,
      this.ajustes,
      this.entrada,
      {
        documento: (id) => this.progreso.documento(this.piso.documentos[id]),
        hayPartida: () => this.guardado.hayPartida(),
        continuar: () => this.comenzar(this.guardado.cargar(), 'continuar'),
        nuevaPartida: (dificultad) => this.nuevaPartida(dificultad),
        reanudar: () => this.reanudar(),
        // En Pesadilla no hay punto de control: reintentar es una partida nueva (sin tocar la guardada).
        reiniciarPunto: () => (this.guardado.sinGuardado ? this.nuevaPartida(this.dificultadPartida.actual, 'reintento') : this.comenzar(this.guardado.cargar(), 'reintento')),
        salirAlMenu: () => this.salirAlMenu(),
        verIntro: () => this.verIntro(),
        objetivo: () => this.progreso.objetivoActual()?.texto ?? null,
        documentosLeidos: () => this.progreso.documentosLeidos,
        sonar: (tipo) => this.audio?.reproducir('ui', { bus: 'interfaz', volumen: tipo === 'pasar' ? 0.25 : 0.5, tono: tipo === 'volver' ? 0.8 : 1 }),
        pisoDelMenu: () => ({ nombre: this.piso.nombre, completado: this.perfilGuardado.completado(this.piso.id) }),
        dificultadEnJuego: () => this.ctx.dificultad,
        dificultad: {
          enCurso: () => (this.estado === 'pausa' ? this.dificultadPartida.actual : null),
          enCursoSinGuardado: () => this.guardado.sinGuardado,
          guardada: () => this.guardado.cargar()?.dificultad ?? null,
          pesadillaDesbloqueada: () => this.perfilGuardado.algunoCompletado,
          cambiarEnCurso: (id, motivo) => this.dificultadPartida.cambiar(id, this.ctx, motivo),
          ofertaTrasMorir: () => (this.memoria.muertesSinProgreso === 3 ? this.ctx.dificultad.ofrecerBajarA : null),
        },
        telemetria: this.telemetria.puente,
      },
      (x, z) => this.jugador.direccionHacia(x, z),
    );
    this.ui.mostrarCarga();
    this.redimensionar();

    // 1) Sonidos (0% → 30%).
    this.audio = new MotorAudio(this.perfil.audioHRTF);
    this.audio.aplicarVolumenes(this.ajustes.valores);
    this.ui.hud.conectarAudio(this.audio.contexto);
    await this.audio.generarSonidos((p) => this.ui.carga.fijarProgreso(p * 0.3));

    // 2) Texturas y materiales (30% → 85%).
    this.materiales = new BibliotecaMateriales();
    await this.materiales.generar(this.perfil.tamanoTextura, this.perfil.anisotropia, (p) => this.ui.carga.fijarProgreso(0.3 + p * 0.55));

    // 3) Mundo (85% → 100%).
    this.construirMundo();
    this.ui.carga.fijarProgreso(0.95);
    this.conectarEventos();
    this.precompilar();
    // Los dibujos de los otros pisos, ya pintados: cruzar a ellos caminando por la escalera es un parpadeo.
    for (const p of PISOS) if (p.id !== this.piso.id) precalentarPiso(p, this.materiales.detalle);
    this.ui.carga.fijarProgreso(1);

    this.bucle = new BucleJuego((dt) => this.fotograma(dt), (dt, dtReal) => this.dibujar(dt, dtReal));
    this.bucle.iniciar();
    // Solo en desarrollo: expongo el juego en la consola para depurar (window.__juego).
    if (import.meta.env.DEV) (window as unknown as { __juego: unknown }).__juego = this;
    this.fondoMenu.preparar(this.ctx);

    // Pantalla de audífonos: espero el primer gesto para activar audio y pantalla completa.
    this.estado = 'inicio';
    this.ui.mostrarInicio();
    await this.ui.inicio.esperarGesto(() => this.entrada.mando.sondear());
    await this.audio.reanudar();
    this.ambiente.iniciar();
    if (this.dispositivo.esTactil) void this.pantalla.entrarPantallaCompleta();
    if (this.intro.saleSola(this.ajustes.valores.introVista)) this.verIntro();
    else this.irAlMenu();
  }

  /** Un perfil gráfico nuevo (lo eligió el jugador o lo bajó la autodetección): se aplica a todo lo que depende de él. */
  private aplicarPerfil(perfil: PerfilCalidad): void {
    this.perfil = perfil;
    this.renderizador.aplicarPerfil(perfil);
    this.linterna.aplicarPerfil(perfil);
    this.audio.fijarHRTF(perfil.audioHRTF);
    this.materiales.marcarParaRecompilar();
    this.polvo.fijarCantidad(perfil.particulas);
    this.redimensionar();
  }

  private construirMundo(): void {
    // Negro absoluto con niebla densa: el fondo del pasillo desaparece.
    this.escena.background = new Color(0x000000);
    this.escena.fog = new FogExp2(0x010101, 0.075);
    // Luz ambiente mínima: solo para intuir siluetas. Todo lo demás es linterna y lámparas.
    this.escena.add(new HemisphereLight(0x2a3242, 0x0d0a08, 0.22));

    this.escena.add(this.jugador.camara);
    this.linterna = new Linterna(this.escena, this.perfil, crearCookieLinterna());
    this.polvo.fijarCantidad(this.perfil.particulas);
    this.grabadora = new Grabadora(this.escena);
    this.nivel = this.crearNivel(this.piso);
    this.entidad = new Entidad(this.escena, this.nivel.rejilla);
    this.ambiente = new AmbienteSonoro(this.audio);
    this.progreso = new Progreso(this.bus, this.piso.objetivos, this.piso.reglas);
    this.memoria = new MemoriaMundo();
    this.director = new DirectorTerror();
    this.director.conectar(this.bus, this.piso.reglas.directorDesde);

    this.ctx = {
      bus: this.bus,
      programador: this.programador,
      ajustes: this.ajustes,
      entrada: this.entrada,
      audio: this.audio,
      ambiente: this.ambiente,
      renderizador: this.renderizador,
      escena: this.escena,
      piso: this.piso,
      dificultad: TABLA_DIFICULTAD[DIFICULTAD_POR_DEFECTO],
      camara: this.jugador.camara,
      nivel: this.nivel,
      jugador: this.jugador,
      linterna: this.linterna,
      grabadora: this.grabadora,
      entidad: this.entidad,
      progreso: this.progreso,
      memoria: this.memoria,
      director: this.director,
      ui: { abrirDocumento: (id) => this.abrirDocumento(id) },
      viaje: this.viajeEscalera.puente(() => this.ctx),
    };
    this.conectarPiso();
    this.redimensionar();
  }

  /** Armo el nivel de un piso y lo pongo en la escena. La grabadora tirada en el suelo se recoge en cualquier piso. */
  private crearNivel(piso: PaquetePiso): Nivel {
    const nivel = new Nivel(piso, this.materiales, this.perfil.lucesMaximas);
    nivel.interactuables.push(this.grabadora.interactuable);
    this.escena.add(nivel.grupo);
    return nivel;
  }

  /** Engancho lo que depende del piso armado: la oclusión del sonido, el anuncio de lugares y el guion. */
  private conectarPiso(): void {
    this.audio.consultaOclusion = this.nivel.consultaOclusion;
    this.audio.consultaAislamiento = this.nivel.consultaAislamiento;
    this.ui.hud.oyeDesde = (x, z) => !this.nivel.consultaAislamiento(this.jugador.posicion.x, this.jugador.posicion.z, x, z);
    this.cancelarAnuncioLugares = conectarAnuncioLugares(this.bus, this.piso, this.nivel, this.progreso);
    this.guion = this.piso.guion?.(this.accionesGuion) ?? null;
    this.guion?.conectar(this.ctx);
  }

  /**
   * Cambio el piso armado por otro: desengancho el viejo, suelto su nivel (y lo que ocupaba en la GPU) y armo
   * el nuevo. No coloca a nadie: eso lo hace quien me llama (llegar por una escalera o cargar una partida).
   * El nivel nuevo trae las mismas luces que el viejo (PoolLuces es de tamaño fijo): los shaders ya compilados
   * sirven, y lo que falta lo compilo aquí, que se hace siempre a oscuras.
   */
  private cambiarNivel(piso: PaquetePiso): void {
    this.guion?.desconectar?.();
    this.cancelarAnuncioLugares();
    this.escena.remove(this.nivel.grupo);
    this.nivel.destruir(this.materiales);
    this.piso = piso;
    this.nivel = this.crearNivel(piso);
    this.ctx.piso = piso;
    this.ctx.nivel = this.nivel;
    this.entidad.cambiarRejilla(this.nivel.rejilla);
    this.director.fijarInicio(piso.reglas.directorDesde);
    this.conectarPiso();
    this.renderizador.compilar(this.escena, this.jugador.camara).catch(() => undefined);
  }

  /** Compilo los shaders durante la carga para evitar tirones la primera vez que algo aparece. */
  private precompilar(): void {
    this.entidad.modelo.fijarVisible(true);
    this.linterna.encendida = true;
    this.linterna.actualizar(0.016, Infinity, this.ctx);
    void this.renderizador.precalentar(this.escena, this.jugador.camara);
    this.entidad.modelo.fijarVisible(false);
    this.linterna.encendida = false;
  }

  private conectarEventos(): void {
    // La criatura oye TODO ruido del mundo; la grabadora solo el mío.
    this.bus.on('ruido', (ruido) => {
      if (this.estado !== 'jugando') return;
      this.entidad.oir(ruido, this.ctx);
      if (ruido.origen === 'jugador') this.grabadora.alRuidoJugador(ruido, this.ctx);
    });
    this.bus.on('bandera', ({ nombre }) => {
      this.nivel.alBandera(nombre, this.ctx);
      const punto = puntoDeControlDe(this.piso, this.ctx.dificultad, nombre);
      if (punto) {
        // Avancé en la historia: el alivio por muertes seguidas se reinicia.
        this.memoria.muertesSinProgreso = 0;
        this.puntoControl = punto;
        this.guardarPartida();
      }
    });
    this.perfilGuardado.conectar(this.bus);

    const { lienzo, entrada, pantalla } = this;
    conectarNavegador({ lienzo, entrada, pantalla, jugando: () => this.estado === 'jugando', pausar: () => this.pausar(), redimensionar: () => this.redimensionar() });

    this.ajustes.suscribir((valores) => {
      this.audio.aplicarVolumenes(valores);
      Object.assign(this.renderizador, { brillo: valores.brillo, reducirDestellos: valores.reducirDestellos });
    });
    this.calidad.alCambiar = (perfil) => this.aplicarPerfil(perfil);
  }

  private redimensionar(): void {
    const { ancho, alto } = this.pantalla;
    this.renderizador?.redimensionar(ancho, alto);
    if (this.jugador) {
      this.jugador.camara.aspect = ancho / alto;
      this.jugador.camara.updateProjectionMatrix();
    }
    // El juego es horizontal: en vertical (celulares y tabletas) muestro el aviso y pauso.
    const vertical = this.pantalla.esVertical && this.dispositivo.esTactil;
    this.ui?.aviso.fijarVisible(vertical);
    if (vertical) this.pausar();
  }

  // ---------------------------------------------------------------------------
  // ESTADOS DE LA APLICACIÓN
  // ---------------------------------------------------------------------------
  private irAlMenu(): void {
    this.estado = 'menu';
    this.soloMirar = false;
    this.entrada.fijarEnJuego(false);
    this.ui.hud.fundir(false, 0.8);
    this.ui.mostrarMenu();
  }

  private verIntro(): void {
    this.estado = 'intro';
    this.ui.cerrarTodo();
    this.fondoMenu.preparar(this.ctx);
    this.intro.empezar(this.ctx, this.raizUI, this.ui.hud, () => {
      this.fondoMenu.preparar(this.ctx);
      this.irAlMenu();
    });
  }

  private nuevaPartida(dificultad: IdDificultad, origen: OrigenPartida = 'nueva'): void {
    this.dificultadPartida.empezar(dificultad, this.ctx, origen === 'reintento');
    this.guardado.borrar();
    this.memoria.reiniciarEstadisticas();
    this.perfilGuardado.registrarInicio();
    this.director.olvidarPerfil();
    this.tiempoJugado = 0;
    this.comenzar(null, origen);
  }

  /** Empiezo (o retomo) una partida desde un punto de control. */
  private comenzar(datos: DatosPartida | null, origen: OrigenPartida): void {
    this.ui.cerrarTodo();
    this.ui.hud.limpiar();
    this.ui.hud.fundir(true, 0);
    void this.audio.reanudar();
    this.cargarDesdePunto(datos);
    this.estado = 'jugando';
    this.entrada.volverAlJuego();
    window.setTimeout(() => this.ui.hud.fundir(false, 1.6), 60);
    if (this.dispositivo.esTactil && !this.pantalla.esPantallaCompleta) void this.pantalla.entrarPantallaCompleta();
    const { ancho, alto } = this.pantalla;
    this.telemetria.empezarPartida(origen === 'reintento', this.ctx, this.puntoControl, {
      entrada: this.entrada.modo,
      tactil: this.dispositivo.esTactil,
      calidad: this.calidad.nivel,
      aspecto: Math.round((ancho / Math.max(1, alto)) * 100) / 100,
      hrtf: this.perfil.audioHRTF,
      dificultad: this.dificultadPartida.actual,
    });
  }

  private cargarDesdePunto(datos: DatosPartida | null): void {
    const ctx = this.ctx;
    // La partida dice en qué piso iba. Si ese piso no está en el catálogo (no debería pasar: solo una partida
    // hecha a mano), la trato como si no hubiera partida y empiezo en el piso inicial.
    const pisoGuardado = datos ? pisoPorId(datos.piso) : undefined;
    const partida = pisoGuardado ? datos : null;
    const piso = pisoGuardado ?? PISO_INICIAL;
    this.programador.cancelarTodo();
    this.audio.detenerTodo();
    this.audio.fijarSilencioAmbiente(1);
    this.ambiente.olvidarFuentes();
    this.soloMirar = false;
    this.efectosPantalla.calmar();
    if (piso.id !== this.piso.id) this.cambiarNivel(piso);

    // "Continuar" y reintentar retoman la dificultad de la partida guardada; una partida nueva ya fijó la suya.
    if (partida) this.dificultadPartida.retomar(partida, ctx);
    this.progreso.usarPiso(piso);
    this.progreso.importar(partida?.progreso ?? null, partida?.otrosPisos);
    this.finDePiso.importar(partida?.pisosCompletados ?? []);
    this.puntoControl = partida?.puntoControl ?? piso.puntoInicial;
    this.tiempoJugado = partida?.tiempoJugado ?? this.tiempoJugado;
    if (partida) this.memoria.restaurarEstadisticas(partida.estadisticas);
    this.linterna.reiniciar(partida?.bateria ?? 1);
    // Si retomo más adelante en la historia, llego con la linterna encendida.
    this.linterna.encendida = this.puntoControl !== piso.puntoInicial;
    this.director.reiniciar(this.memoria.muertesSinProgreso, ctx.dificultad.alivio);
    this.ponerEnPunto();
  }

  /**
   * Pongo al jugador en su punto de control del piso armado, con el piso como lo dejó la historia: puertas y
   * luces según el progreso, la criatura en su guarida, el director y el guion al día, el viento. Lo comparten
   * cargar una partida y llegar a otro piso por una escalera.
   */
  private ponerEnPunto(): void {
    const ctx = this.ctx;
    this.memoria.reiniciarSesion();
    this.nivel.restablecer(ctx);
    this.grabadora.reiniciar();
    const punto = this.nivel.puntoControl(this.puntoControl, this.piso.puntoInicial, this.progreso);
    this.jugador.teletransportar(punto.x, punto.y, punto.angulo);
    const guarida = this.piso.mapa.guaridaEntidad;
    this.entidad.reiniciar(guarida.x * CONFIG.celda, guarida.y * CONFIG.celda, ctx);
    this.entidad.puedeManifestarse = this.progreso.criaturaDespierta;
    this.director.activo = this.progreso.tiene(this.piso.reglas.directorDesde);
    this.guion?.reiniciar(ctx);
    if (this.piso.mapa.viento) this.ambiente.iniciarViento(this.piso.mapa.viento.x * CONFIG.celda, this.piso.mapa.viento.y * CONFIG.celda);
    Object.assign(this.renderizador.efectos, { susto: 0, interferencia: 0 });
    this.progreso.anunciarObjetivo();
  }

  private guardarPartida(): void {
    // Un punto de control: desde aquí la partida tiene guardado propio (también si venía bajada de Pesadilla).
    this.guardado.fijarSinGuardado(false);
    this.guardado.guardar({
      piso: this.piso.id,
      ...this.dificultadPartida.campos,
      puntoControl: this.puntoControl,
      progreso: this.progreso.exportar(),
      otrosPisos: this.progreso.exportarOtros(),
      pisosCompletados: this.finDePiso.exportar(),
      bateria: Math.max(0.35, this.linterna.bateria),
      tiempoJugado: this.tiempoJugado,
      estadisticas: this.memoria.estadisticas,
    });
  }

  /** El botón "atrás" de Android: en juego, pausa; en los menús, vuelve. */
  atras(): void {
    if (this.estado === 'jugando') this.pausar();
    else this.ui.volver();
  }

  private pausar(): void {
    if (this.estado !== 'jugando') return;
    this.estadoAntesDePausa = this.estado;
    this.estado = 'pausa';
    this.entrada.fijarEnJuego(false);
    void this.audio.suspender();
    this.ui.mostrarPausa();
    this.telemetria.registrarPausa(true);
  }

  private reanudar(): void {
    if (this.estado !== 'pausa') return;
    if (this.pantalla.esVertical && this.dispositivo.esTactil) return;
    this.ui.cerrarTodo();
    this.estado = this.estadoAntesDePausa;
    this.entrada.volverAlJuego();
    void this.audio.reanudar();
    this.telemetria.registrarPausa(false);
  }

  private abrirDocumento(id: string): void {
    this.bus.emit('documento', { id });
    this.estado = 'documento';
    this.entrada.fijarEnJuego(false);
    this.ui.hud.fijarVisible(false);
    this.ui.mostrarDocumento(id, () => {
      this.estado = 'jugando';
      this.ui.hud.fijarVisible(true);
      this.entrada.volverAlJuego();
    });
  }

  private salirAlMenu(): void {
    this.telemetria.cerrarSesion('menu');
    this.programador.cancelarTodo();
    this.audio.detenerTodo();
    this.ambiente.olvidarFuentes();
    this.audio.fijarSilencioAmbiente(1);
    void this.audio.reanudar();
    this.ui.hud.limpiar();
    this.fondoMenu.preparar(this.ctx);
    this.irAlMenu();
  }

  /** La criatura me atrapó: la secuencia (susto → negro → por qué morí) vive en SecuenciaMuerte. */
  private atrapado(): void {
    this.estado = 'muerte';
    this.entrada.fijarEnJuego(false);
    this.muerte.iniciar(this.ctx);
  }

  /** Guardo solo las estadísticas nuevas sin mover el punto de control. */
  private guardarPartidaEstadisticas(): void {
    const datos = this.guardado.cargar();
    if (datos) this.guardado.guardar({ ...datos, estadisticas: this.memoria.estadisticas });
  }

  // ---------------------------------------------------------------------------
  // BUCLE PRINCIPAL
  // ---------------------------------------------------------------------------
  private fotograma(dt: number): void {
    switch (this.estado) {
      case 'jugando':
        this.actualizarJuego(dt);
        break;
      case 'muerte':
        // Solo animo la cámara y la luz durante el susto. Después, en la pantalla
        // de muerte, ya no respiro ni late mi corazón: estoy muerto.
        if (this.muerte.enSusto) {
          this.jugador.actualizar(dt, this.entrada.estado, this.ctx, false);
          this.linterna.actualizar(dt, Infinity, this.ctx);
        }
        this.muerte.actualizar(dt, this.ctx, this.salidaMuerte);
        break;
      case 'intro':
        this.intro.actualizar(dt, this.ctx);
        break;
      case 'menu':
      case 'inicio':
        this.fondoMenu.actualizar(dt, this.ctx, this.estado === 'menu');
        this.navegarMenus(dt);
        break;
      case 'pausa':
      case 'documento':
      case 'fin':
        this.navegarMenus(dt);
        break;
      case 'viaje':
        // A oscuras en la escalera: no me muevo ni interactúo. Leo la entrada y la descarto, para que nada de
        // lo que pulse mientras tanto se dispare al llegar (salvo E o Esc, que adelantan la tarjeta de un piso).
        this.entrada.actualizar(dt);
        if (this.entrada.estado.interactuar || this.entrada.estado.pausa) this.viajeEscalera.adelantar();
        break;
      case 'cargando':
        break;
    }
  }

  /** Una vez por fotograma, después de simular (los pasos que hicieran falta para ir al tiempo real). */
  private dibujar(dt: number, dtReal: number): void {
    if (this.estado === 'cargando') return;
    const enJuego = this.estado === 'jugando' || this.estado === 'muerte' || this.estado === 'viaje';
    this.efectosPantalla.actualizar(dt, this.renderizador.efectos, enJuego, this.ctx);
    this.polvo.actualizar(dt, this.jugador.camara, this.linterna.luz, this.linterna.factor, this.lienzo.height);
    this.calidad.medir(dtReal, this.estado === 'jugando', this.renderizador.resolucionDinamica);
    this.renderizador.dibujar(this.escena, this.jugador.camara, dt, dtReal);
  }

  private navegarMenus(dt: number): void {
    const boton = this.entrada.leerMando(dt);
    if (boton) this.ui.navegar(boton);
  }

  private actualizarJuego(dt: number): void {
    const ctx = this.ctx;
    this.entrada.actualizar(dt);
    const e = this.entrada.estado;
    if (e.pausa) {
      this.pausar();
      return;
    }
    if (this.soloMirar) soloMirada(e);
    if (e.linterna) this.linterna.alternar(ctx);
    if (e.senuelo && !(CON_NOVEDADES && this.nivel.sueltos.usar(ctx))) {
      if (this.grabadora.puedeUsarSenuelo(ctx)) this.grabadora.colocarSenuelo(ctx);
      else if (!this.progreso.criaturaDespierta) this.bus.emit('subtitulo', { texto: 'Todavía no he grabado nada.', duracion: 2 });
    }

    this.tiempoJugado += dt;
    this.programador.actualizar(dt);
    this.jugador.actualizar(dt, e, ctx, true);
    this.interaccion.actualizar(ctx, e.interactuar);
    this.viajeEscalera.revisarCruce(ctx);
    // Si abrí un documento (o crucé un descanso hacia otro piso), este fotograma termina aquí.
    if (this.estado !== 'jugando') return;
    this.grabadora.actualizar(dt, ctx);
    this.entidad.actualizar(dt, ctx);
    this.director.actualizar(dt, ctx);
    this.guion?.actualizar(dt, ctx);
    this.progreso.actualizar(dt);
    this.memoria.actualizar(dt, ctx);
    const distanciaEntidad = this.entidad.fisica ? this.entidad.distanciaAlJugador(ctx) : Infinity;
    this.linterna.actualizar(dt, distanciaEntidad, ctx);
    const j = this.jugador.posicion;
    this.nivel.actualizar(dt, ctx, j.x, j.z);
    this.mezcla.actualizar(dt, ctx);
    this.telemetria.actualizar(dt, this.bucle.dtReal);

    // ¿Me atrapó? Regla de justicia: SOLO mata cuando está cazando. La caza
    // siempre tiene aviso (su respiración, la interferencia, el sobresalto) y
    // siempre tiene una causa que la pantalla de muerte puede explicar. Durante el aviso no atrapa, aunque esté encima.
    if (this.entidad.fisica && !this.soloMirar && this.entidad.estado === 'cazando' && !this.entidad.avisando && distanciaEntidad < CONFIG.entidad.distanciaAtrapar) {
      this.atrapado();
      return;
    }

    alimentarHUD(this.ui.hud, ctx, this.interaccion.enfocado, this.bucle.dtReal, this.soloMirar);
  }
}
