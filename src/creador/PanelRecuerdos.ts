// Aquí están las dos secciones del modo creador para M24: «El edificio recuerda» (ir a cada acontecimiento y hacerlo
// ocurrir ya, sin esperar a que se dé solo) y «Verla moverse» (un maniquí de ella que hace un gesto a unos pasos).
// El maniquí es solo su modelo: no oye, no caza y no cuenta para nada. Solo en desarrollo.
// Y «La radio» (M28), donde hay una: se enciende, y ella viene de verdad, con sus reglas, a callarla con la mano.
import { CONFIG } from '../config/ConfiguracionJuego';
import type { Gesto } from '../ia/GestosEntidad';
import type { PoseEntidad } from '../ia/ModeloEntidad';
import type { DefRecuerdos } from '../mundo/datos/TiposMapa';
import { ejesCara, puntoEnCara } from '../mundo/Desgaste';
import type { ContextoJuego } from '../nucleo/ContextoJuego';

/** Cuánto dura el gesto del maniquí (s), y qué hacía justo antes (para ver la transición). */
const GESTO_S = 14;
const ANTES_S = 1.6;
/** El radio de la vuelta que da el maniquí cuando camina (m). */
const RUEDO = 0.85;

/** `marcha`: los pasos que da por segundo. `oye`: cada tanto le llega un ruido. */
const GESTOS: ReadonlyArray<{ nombre: string; pose: PoseEntidad; gesto: Gesto; marcha?: number; oye?: boolean; id?: string }> = [
  { nombre: 'Quieta: respira y carga el peso', pose: 'quieto', gesto: 'ladeo', id: 'quieta' },
  { nombre: 'Camina, y oye algo', pose: 'caminar', gesto: 'ladeo', marcha: 1.5, oye: true, id: 'camina' },
  { nombre: 'Corre', pose: 'correr', gesto: 'ladeo', marcha: 2.7, id: 'corre' },
  { nombre: 'Escucha: ladea la cabeza', pose: 'escuchar', gesto: 'ladeo' },
  { nombre: 'Escucha: tantea el aire con la mano', pose: 'escuchar', gesto: 'mano' },
  { nombre: 'Escucha: el oído en el piso', pose: 'escuchar', gesto: 'piso' },
  { nombre: 'Escucha: la mano en el muro', pose: 'escuchar', gesto: 'muro' },
  { nombre: 'Encuentro: te acerca la cara', pose: 'escuchar', gesto: 'cara' },
  { nombre: 'Acecha', pose: 'quieto', gesto: 'acecho' },
  { nombre: 'Se yergue antes de cazar', pose: 'quieto', gesto: 'erguida' },
  { nombre: 'Se va, cojeando', pose: 'caminar', gesto: 'cojea', marcha: 1.3 },
];

interface Anfitrion {
  ctx(): ContextoJuego;
  cerrar(): void;
  /** Sin director ni criatura mientras miro. */
  calmar(): void;
  /** Que ella salga y venga a buscarme, con sus reglas de siempre (y cierra el panel). */
  traerla(): void;
  /** Desmarca «Ella quieta»: lo que viene es de verdad. */
  soltarla(): void;
}

export class PanelRecuerdos {
  private maniqui = 0;

  constructor(private readonly juego: Anfitrion) {}

  secciones(boton: (texto: string, alPulsar: () => void) => HTMLButtonElement): HTMLElement[] {
    const ctx = this.juego.ctx();
    const def = ctx.piso.mapa.recuerdos;
    const nodos: HTMLElement[] = [];
    if (def && ctx.nivel.recuerdos) {
      nodos.push(titulo('El edificio recuerda'));
      const lista = caja();
      for (const [texto, id] of this.acontecimientos(def)) {
        const b = boton(texto, () => this.probar(id, def));
        b.dataset.recuerdo = id;
        lista.append(b);
      }
      nodos.push(lista, nota('Elige y pulsa Continuar. La foto y las pantuflas dan un paso más cada vez que las eliges; en la partida solo cambian cuando no las miras. En medio de una escena de la historia no ocurre nada de esto.'));
    }
    if (ctx.nivel.radio) {
      nodos.push(titulo('La radio'));
      const lista = caja();
      const b = boton('Ella viene a apagarla (quédate quieto y mira)', () => this.verRadio());
      b.dataset.escena = 'radio';
      lista.append(b);
      nodos.push(lista, nota('Es ella de verdad: si haces ruido, deja la radio y va por ti. Para verla sin riesgo, no te muevas y contén el aire (Q) si se acerca.'));
    }
    nodos.push(titulo('Verla moverse (maniquí)'));
    const lista = caja();
    for (const g of GESTOS) {
      const b = boton(g.nombre, () => this.verGesto(g.pose, g.gesto, g.marcha ?? 0, g.oye));
      b.dataset.gesto = g.id ?? g.gesto;
      lista.append(b);
    }
    nodos.push(lista, nota(`Aparece a unos pasos, ${GESTO_S} s. No oye ni ataca.`));
    return nodos;
  }

  private acontecimientos(def: DefRecuerdos): Array<[string, string]> {
    const todos: Array<[string, string, unknown]> = [
      ['La foto: el siguiente cambio', 'foto', def.foto],
      ['Las pantuflas: el siguiente paso', 'zapatos', def.zapatos],
      ['El espejo: acércate y contén el aire (Q)', 'espejo', def.espejo],
      ['La luz: que repita tres teclazos', 'luz', def.luz],
      ['Algo se cae en el cuarto de al lado', 'caida', def.caida],
      ['La cinta: ponla en la grabadora (E)', 'cinta', def.cinta],
      ['La mirilla: tocan a la puerta', 'mirilla:visita', def.mirilla],
      ['La mirilla: nada', 'mirilla:nada', def.mirilla],
      ['La mirilla: el vidrio está tapado', 'mirilla:tapada', def.mirilla],
      ['La mirilla: algo cruza', 'mirilla:sombra', def.mirilla],
      ['La mirilla: el pasillo encendido', 'mirilla:prendida', def.mirilla],
      ['La mirilla: tocan y no hay nadie', 'mirilla:golpes', def.mirilla],
      ['La mirilla: algo frente a la puerta (con la linterna prendida)', 'mirilla:frente', def.mirilla],
      ['La canica: rueda sola en el cuarto de al lado', 'canica:rueda', def.canica],
      ['La canica: empújala dos veces y espera', 'canica:vuelve', def.canica],
      ['La canica: empújala y óyela irse', 'canica:cae', def.canica],
      ['La caja de música: primera vez', 'cajita:0', def.cajita],
      ['La caja de música: segunda vez', 'cajita:1', def.cajita],
      ['La caja de música: suena sola', 'cajita:sola', def.cajita],
      ['Las tres: quédate a oír', 'hora:da', def.hora],
      ['El televisor: lo que se debe (ella viene)', 'hora:tele', def.hora],
      ['El coro: quien golpea en este piso (contéstale con E)', 'voz', def.voz],
      ['El coro: por el tubo, los cuatro (y contéstales)', 'tubo', def.tubo],
      ['El coro: los cuatro bajan', 'bajan', def.bajan],
      ['El último turno: firma la salida que sigue', 'turno-firma', def.turno],
      ['El último turno: firma la de don Aurelio', 'turno-entrega', def.turno],
      ['Un muro que contesta: golpéalo dos veces y espera', 'contesta', def.contesta],
    ];
    return todos.filter(([, , d]) => d).map(([texto, id]) => [texto, id]);
  }

  private probar(id: string, def: DefRecuerdos): void {
    const ctx = this.juego.ctx();
    const { recuerdos } = ctx.nivel;
    const { mapa } = ctx.piso;
    if (!recuerdos) return;
    this.juego.calmar();
    if (id === 'foto' && def.foto) {
      this.avanzar(ctx, id, 3);
      const foto = ctx.nivel.curiosos.find((c) => c.id === def.foto!.cual)?.objeto;
      if (foto) {
        const frente = foto.localToWorld(foto.position.clone().set(0, 0, 1.05));
        this.pararme(ctx, frente.x, frente.z, foto.position);
      }
    } else if (id === 'zapatos' && def.zapatos) {
      const n = this.avanzar(ctx, id, def.zapatos.sitios.length - 1);
      const s = def.zapatos.sitios[n];
      this.cerca(ctx, s.x * CONFIG.celda, s.altura ?? 0, s.y * CONFIG.celda, 1.6);
    } else if (id === 'espejo') {
      const espejo = recuerdos.todos.find((r) => r.id === id)?.objetos[0];
      if (espejo) {
        const frente = espejo.localToWorld(espejo.position.clone().set(0, 0, 0.85));
        this.pararme(ctx, frente.x, frente.z, espejo.position);
      }
      recuerdos.apurar(id, ctx);
    } else if (id === 'luz' && def.luz) {
      const lampara = mapa.lamparas.find((l) => l.id === def.luz!.lampara);
      if (lampara) this.cerca(ctx, lampara.x * CONFIG.celda, 1.9, lampara.y * CONFIG.celda, 2.2);
      recuerdos.apurar(id, ctx);
    } else if (id === 'caida' && def.caida) {
      // En el cuarto de al lado, de espaldas a donde cae.
      olvidar(ctx, def.caida.bandera);
      recuerdos.todos.find((r) => r.id === id)?.restablecer(ctx);
      const { x, y } = def.caida;
      const otro = mapa.habitaciones.filter((h) => h.id !== def.caida!.cuarto && !h.paso).sort((a, b) => Math.hypot((a.x0 + a.x1) / 2 - x, (a.y0 + a.y1) / 2 - y) - Math.hypot((b.x0 + b.x1) / 2 - x, (b.y0 + b.y1) / 2 - y))[0];
      this.cerca(ctx, ((otro.x0 + otro.x1 + 1) / 2) * CONFIG.celda, 1.2, ((otro.y0 + otro.y1 + 1) / 2) * CONFIG.celda, 0.6);
      recuerdos.apurar(id, ctx);
    } else if (id === 'cinta') {
      recuerdos.apurar(id, ctx);
      const aparato = recuerdos.todos.find((r) => r.id === id)?.objetos[0];
      if (aparato) this.cerca(ctx, aparato.position.x, aparato.position.y, aparato.position.z, 1.1);
    } else if (id.startsWith('canica:') && def.canica) {
      const cual = id.slice('canica:'.length);
      const canica = recuerdos.todos.find((r) => r.id === 'canica')!;
      for (const b of ['recuerdo:canica', 'recuerdo:canica_vuelve', 'recuerdo:canica_ida']) olvidar(ctx, b);
      if (cual !== 'rueda') ctx.progreso.marcarSilencioso('recuerdo:canica');
      if (cual === 'cae') ctx.progreso.marcarSilencioso('recuerdo:canica_vuelve');
      canica.restablecer(ctx);
      ctx.progreso.marcarSilencioso(def.canica.desde);
      const { x, z } = canica.objetos[0].position;
      if (cual === 'rueda') this.alLado(ctx, def.canica.cuarto);
      else this.cerca(ctx, x, 0.02, z, 1.3);
      recuerdos.apurar('canica', ctx, cual === 'vuelve' ? undefined : cual);
    } else if (id.startsWith('cajita:') && def.cajita) {
      const cual = id.slice('cajita:'.length);
      const caja = recuerdos.todos.find((r) => r.id === 'cajita')!;
      for (const b of ['recuerdo:cajita1', 'recuerdo:cajita2', 'recuerdo:cajita_sola']) olvidar(ctx, b);
      caja.restablecer(ctx);
      const p = caja.objetos[0].position;
      const C = CONFIG.celda;
      const cuarto = mapa.habitaciones.find((h) => p.x >= h.x0 * C && p.x < (h.x1 + 1) * C && p.z >= h.y0 * C && p.z < (h.y1 + 1) * C);
      if (cual === 'sola' && cuarto) this.alLado(ctx, cuarto.id);
      else this.cerca(ctx, p.x, p.y, p.z, 0.95);
      recuerdos.apurar('cajita', ctx, cual);
    } else if (id.startsWith('hora:')) {
      const cual = id.slice('hora:'.length);
      const reloj = recuerdos.todos.find((r) => r.id === 'hora')!;
      for (const b of ['recuerdo:hora', 'recuerdo:hora_tele', 'recuerdo:hora_perdida']) olvidar(ctx, b);
      reloj.restablecer(ctx);
      const p = reloj.objetos[0].position;
      if (cual === 'da') this.cerca(ctx, p.x, p.y, p.z, 1.5);
      recuerdos.apurar('hora', ctx, cual);
      if (cual === 'tele') {
        // En el pasillo, donde ella pueda alcanzarme y el televisor me quede lejos.
        const pasillo = mapa.habitaciones.find((h) => h.paso)!;
        this.cerca(ctx, (pasillo.x0 + 9) * CONFIG.celda, 1.2, (pasillo.y0 + 0.5) * CONFIG.celda, 0.6);
        return this.juego.traerla();
      }
    } else if ((id === 'voz' && def.voz) || (id === 'tubo' && def.tubo)) {
      const d = (id === 'voz' ? def.voz : def.tubo)!;
      olvidar(ctx, d.bandera);
      // De frente, a un brazo del muro.
      const { n } = ejesCara(d.cara);
      const p = puntoEnCara(d.cara, d.x, d.y, d.altura);
      this.pararme(ctx, p.x + n.x * 0.8, p.z + n.z * 0.8, p);
      recuerdos.apurar(id, ctx);
    } else if (id === 'bajan') {
      const puerta = ctx.nivel.salidas[0]?.objeto.position;
      if (puerta) this.cerca(ctx, puerta.x, 1.3, puerta.z, 1.4);
      recuerdos.apurar(id, ctx);
    } else if (id.startsWith('turno-') && def.turno) {
      const cual = id.slice('turno-'.length);
      const turno = recuerdos.todos.find((r) => r.id === 'turno')!;
      const banderas = def.turno.salen.map((v) => v.bandera);
      // Ya salieron todos: vuelve a empezar.
      if (cual === 'entrega' || banderas.every((b) => ctx.progreso.tiene(b))) for (const b of [...banderas, def.turno.entrega.bandera]) olvidar(ctx, b);
      turno.restablecer(ctx);
      const p = turno.objetos[0].position;
      const a = (def.turno.rot * Math.PI) / 180;
      this.pararme(ctx, p.x + Math.sin(a) * 0.85, p.z + Math.cos(a) * 0.85, p);
      recuerdos.apurar('turno', ctx, cual);
    } else if (id === 'contesta') recuerdos.apurar(id, ctx);
    else if (id.startsWith('mirilla:')) {
      const cual = id.slice('mirilla:'.length);
      // La más baja del piso (en el 3, la del 302: la altura de un niño); si todas son iguales, la primera.
      const altura = (x: (typeof ctx.nivel.mirillas)[number]): number => Math.round(x.puntoInteraccion(x.frente(0, 0)).y * 100);
      const m = [...ctx.nivel.mirillas].sort((a, b) => altura(a) - altura(b))[0];
      m.puerta.desbloquear();
      m.puerta.fijarInstantaneo(false);
      // Para oír que tocan, en medio del cuarto y de espaldas; para mirar, frente a la puerta.
      const ojo = m.puntoInteraccion(m.frente(0, 0));
      const p = m.frente(cual === 'visita' ? -3.1 : -0.75, 0);
      if (cual === 'visita') this.pararme(ctx, p.x, p.z, { x: 2 * p.x - ojo.x, y: 1.5, z: 2 * p.z - ojo.z });
      else this.pararme(ctx, p.x, p.z, ojo);
      recuerdos.apurar('mirilla', ctx, cual);
    }
    this.juego.cerrar();
  }

  /** Marco el siguiente cambio y lo pongo, como al cargar una partida guardada. Vuelve a empezar después del último. */
  private avanzar(ctx: ContextoJuego, id: string, ultimo: number): number {
    const recuerdo = ctx.nivel.recuerdos?.todos.find((r) => r.id === id);
    let n = 1;
    while (n <= ultimo && ctx.progreso.tiene(`recuerdo:${id}${n}`)) n++;
    if (n > ultimo) {
      for (let i = 1; i <= ultimo; i++) olvidar(ctx, `recuerdo:${id}${i}`);
      n = 0;
    } else ctx.progreso.marcarSilencioso(`recuerdo:${id}${n}`);
    recuerdo?.restablecer(ctx);
    return n;
  }

  /** Me paro en el cuarto más cercano del mismo apartamento, mirando hacia el que nombro. */
  private alLado(ctx: ContextoJuego, cuarto: string): void {
    const { habitaciones } = ctx.piso.mapa;
    const centro = (h: (typeof habitaciones)[number]): [number, number] => [((h.x0 + h.x1 + 1) / 2) * CONFIG.celda, ((h.y0 + h.y1 + 1) / 2) * CONFIG.celda];
    const aqui = habitaciones.find((h) => h.id === cuarto);
    if (!aqui) return;
    const [x, z] = centro(aqui);
    const lejos = (h: (typeof habitaciones)[number]): number => Math.hypot(centro(h)[0] - x, centro(h)[1] - z);
    const otro = habitaciones.filter((h) => h.id !== cuarto && h.apartamento === aqui.apartamento).sort((a, b) => lejos(a) - lejos(b))[0];
    if (!otro) return;
    const [ox, oz] = centro(otro);
    this.cerca(ctx, ox, 1.2, oz, 0.6);
    const j = ctx.jugador.posicion;
    this.pararme(ctx, j.x, j.z, { x, y: 1.2, z });
  }

  /** Me paro cerca de un punto, donde quepa y se vea, mirándolo. */
  private cerca(ctx: ContextoJuego, x: number, y: number, z: number, distancia: number): boolean {
    const r = ctx.nivel.rejilla;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const [px, pz] = [x + Math.sin(a) * distancia, z + Math.cos(a) * distancia];
      if (!r.esTransitable(r.aCelda(px), r.aCelda(pz)) || !r.hayLineaDeVision(px, pz, x, z, () => true)) continue;
      if (ctx.nivel.cajasCercanas(px, pz).some((c) => px > c.minX - 0.3 && px < c.maxX + 0.3 && pz > c.minZ - 0.3 && pz < c.maxZ + 0.3)) continue;
      this.pararme(ctx, px, pz, { x, y, z });
      return true;
    }
    return false;
  }

  private pararme(ctx: ContextoJuego, px: number, pz: number, a: { x: number; y: number; z: number }): void {
    ctx.jugador.teletransportar(px / CONFIG.celda, pz / CONFIG.celda, (Math.atan2(-(a.x - px), -(a.z - pz)) * 180) / Math.PI);
    ctx.jugador.pitch = Math.atan2(a.y - 1.62, Math.hypot(a.x - px, a.z - pz));
    ctx.linterna.encendida = true;
  }

  private verRadio(): void {
    const ctx = this.juego.ctx();
    const { radio } = ctx.nivel;
    if (!radio) return;
    this.juego.calmar();
    this.juego.soltarla();
    radio.restablecer();
    const p = radio.objeto.position;
    for (const lejos of [4.6, 4, 3.4]) if (this.cerca(ctx, p.x, p.y + 0.3, p.z, lejos)) break;
    radio.encender(ctx);
    const e = ctx.entidad;
    e.memoria.reiniciar();
    e.memoria.registrarRuido(p.x, p.z, 0.4, ctx.programador.ahora, null, { origen: 'radio', causa: 'radio' });
    const salida = e.buscarPuntoSalida(p.x, p.z, ctx, 5, 9);
    if (salida && e.manifestar(salida.x, salida.z, ctx)) e.cambiarEstado('investigando', ctx);
    this.juego.cerrar();
  }

  private verGesto(pose: PoseEntidad, gesto: Gesto, marcha: number, oye = false): void {
    const ctx = this.juego.ctx();
    this.juego.calmar();
    this.juego.cerrar();
    const { modelo } = ctx.entidad;
    const { jugador } = ctx;
    const frente = { x: jugador.posicion.x - Math.sin(jugador.yaw) * 2.6, z: jugador.posicion.z - Math.cos(jugador.yaw) * 2.6 };
    jugador.pitch = -0.12;
    ctx.linterna.encendida = true;
    window.clearInterval(this.maniqui);
    // De medio lado: así se le ven los brazos y la espalda.
    modelo.raiz.position.set(frente.x, 0, frente.z);
    modelo.raiz.rotation.y = jugador.yaw + (marcha > 0 ? 1.3 : 0.65);
    modelo.forzarPose('quieto');
    modelo.fijarVisible(true);
    const inicio = ctx.programador.ahora;
    let antes = inicio;
    let pasos = 0;
    modelo.atencion = 0;
    let oido = 0;
    this.maniqui = window.setInterval(() => {
      const { ahora } = ctx.programador;
      const t = ahora - inicio;
      // Si aparece la de verdad, el cuerpo es suyo.
      if (ctx.entidad.fisica || t > GESTO_S || t < 0) {
        window.clearInterval(this.maniqui);
        if (!ctx.entidad.fisica) modelo.fijarVisible(false);
        return;
      }
      if (ahora === antes) return;
      const dt = ahora - antes;
      antes = ahora;
      const ya = t > ANTES_S;
      modelo.gesto = ya ? gesto : 'ladeo';
      modelo.lado = ya && gesto === 'muro' ? 0.7 : 0;
      if (ya && marcha > 0) {
        // En redondo, delante de mí: se le ve de frente, de lado y de espaldas, y no se mete en un muro.
        const metros = marcha * dt * 0.75;
        modelo.raiz.rotation.y += metros / RUEDO;
        modelo.raiz.position.x += Math.sin(modelo.raiz.rotation.y) * metros;
        modelo.raiz.position.z += Math.cos(modelo.raiz.rotation.y) * metros;
      }
      if (ya && t - oido > 1.8) {
        oido = t;
        modelo.oido = -modelo.oido;
      }
      if (ya && oye && Math.floor(t / 3.5) !== Math.floor((t - dt) / 3.5)) {
        modelo.notar();
        modelo.atencion = modelo.atencion > 0 ? -1.1 : 1.1;
      }
      pasos += ya ? marcha * dt : 0;
      modelo.actualizar(dt, pasos, ya ? pose : 'quieto');
    }, 16);
  }
}

/** Como si nunca hubiera pasado (el juego no sabe quitar banderas: aquí hace falta para repetir). */
function olvidar(ctx: ContextoJuego, bandera: string): void {
  (ctx.progreso as unknown as { banderas: Set<string> }).banderas.delete(bandera);
}

function titulo(texto: string): HTMLElement {
  const h = document.createElement('h3');
  h.textContent = texto;
  return h;
}

function caja(): HTMLElement {
  const d = document.createElement('div');
  d.className = 'creador__lista';
  return d;
}

function nota(texto: string): HTMLElement {
  const p = document.createElement('p');
  p.className = 'creador__vivas';
  p.textContent = texto;
  return p;
}
