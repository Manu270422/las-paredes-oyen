// Aquí muestro los subtítulos, con estilo de cine: fondo semitransparente desenfocado, el nombre de quien habla en
// su color y una barra de progreso fina con el tiempo que le queda a la línea. Máximo 3 líneas a la vez.
//
// SINCRONÍA: el reloj de los subtítulos es el del AUDIO (AudioContext.currentTime), no el del navegador. Si el audio
// se detiene (pausa, la app en segundo plano), los subtítulos se congelan con él; nunca se adelantan ni se atrasan
// respecto a lo que suena.
//
// Las líneas con voz se revelan PALABRA POR PALABRA al ritmo de la voz: con los avisos de palabra del motor de voz
// si los da, y si no, con un ritmo estimado desde que la voz empezó a sonar. Las demás salen frase por frase.
// Todo lo que llega aquí ya viene traducido (SistemaDialogo): el contenedor no pasa por el traductor del DOM.

const MAXIMO = 3;
/** Velocidad de lectura cómoda (caracteres por segundo): ninguna línea dura menos de lo que toma leerla. */
const LECTURA_CPS = 15;
const DURACION_MAXIMA_LECTURA = 9;
/** Lo que se queda en pantalla después de que la voz termina. */
const MARGEN_TRAS_VOZ = 1.3;
/** Si la voz no empieza en este tiempo (sin voces instaladas, red lenta), la línea se revela sola. */
const ESPERA_VOZ = 1.2;
const SALIDA = 0.45;

export interface OpcionesLinea {
  texto: string;
  duracion: number;
  efecto?: boolean;
  /** Quién habla (ya traducido) y su color. */
  hablante?: { nombre: string; color: string };
  /** Si la línea tiene cita, lo de antes y la cita por separado (la cita se revela palabra por palabra). */
  descripcion?: string;
  cita?: string;
  /** Velocidad de la voz (1 = normal), para estimar el ritmo de las palabras si el motor no avisa. */
  velocidadVoz?: number;
  /** ¿Va a sonar una voz? (si no, la cita se revela sola con el ritmo estimado). */
  conVoz?: boolean;
}

/** Lo que el sistema de diálogo le dice a una línea mientras su voz suena. */
export interface ControlLinea {
  /** Empezó a sonar. Si sé cuánto dura (una grabación), las palabras salen a su ritmo. */
  empezarVoz(duracion?: number): void;
  palabra(caracter: number): void;
  terminarVoz(): void;
}

interface Palabra {
  elemento: HTMLSpanElement;
  /** Dónde empieza en la cita (para los avisos de palabra del motor). */
  desde: number;
  /** Segundos desde el inicio de la voz en que se dice (estimado). */
  momento: number;
}

interface Linea {
  texto: string;
  elemento: HTMLDivElement;
  barra: HTMLElement;
  inicio: number;
  fin: number;
  palabras: Palabra[];
  dichas: number;
  /** Momento del reloj en que la voz empezó (null: todavía no). */
  inicioVoz: number | null;
  esperaVoz: number;
  velocidad: number;
  conVoz: boolean;
  vozTerminada: boolean;
  saliendo: boolean;
}

/** Segundos que una persona tarda en leer un texto, con un mínimo y un tope. */
export function duracionLectura(texto: string, pedida: number): number {
  return Math.max(pedida, Math.min(DURACION_MAXIMA_LECTURA, 0.8 + texto.length / LECTURA_CPS));
}

/** Momento estimado (s desde que empieza la voz) de cada palabra: el largo de lo dicho antes, a ritmo de habla. */
export function momentosPalabras(palabras: readonly string[], velocidad: number): number[] {
  // Unos 13 caracteres por segundo a velocidad 1 (habla pausada), más una pausa en cada signo.
  const cps = 13 * Math.max(0.3, velocidad);
  const momentos: number[] = [];
  let t = 0;
  for (const p of palabras) {
    momentos.push(t);
    t += (p.length + 1) / cps + (/[.,;:!?…]$/.test(p) ? 0.25 / Math.max(0.3, velocidad) : 0);
  }
  return momentos;
}

export class Subtitulos {
  readonly elemento: HTMLDivElement;
  /** El reloj de los subtítulos (segundos). Juego lo conecta al del audio; sin audio, el del navegador. */
  reloj: () => number = () => performance.now() / 1000;
  private readonly lineas: Linea[] = [];
  private ultimoTexto = '';
  private ultimoMomento = -Infinity;
  private animando = false;

  constructor() {
    this.elemento = document.createElement('div');
    this.elemento.className = 'subtitulos';
    this.elemento.setAttribute('aria-live', 'polite');
    this.elemento.dataset.sinTraducir = '';
  }

  /** Una línea simple (efectos, pensamientos, sonidos con dirección). */
  mostrar(texto: string, duracion = 3, efecto = false): ControlLinea | null {
    return this.mostrarLinea({ texto, duracion, efecto });
  }

  mostrarLinea(o: OpcionesLinea): ControlLinea | null {
    if (!o.texto) return null;
    const ahora = this.reloj();
    // Evito repetir el mismo texto en ráfaga.
    if (o.texto === this.ultimoTexto && ahora - this.ultimoMomento < 1.5) return null;
    this.ultimoTexto = o.texto;
    this.ultimoMomento = ahora;

    const elemento = document.createElement('div');
    elemento.className = 'subtitulo';
    if (o.efecto) elemento.classList.add('subtitulo--efecto');
    if (o.hablante) {
      elemento.classList.add('subtitulo--voz');
      const nombre = document.createElement('span');
      nombre.className = 'subtitulo__hablante';
      nombre.textContent = o.hablante.nombre;
      nombre.style.color = o.hablante.color;
      elemento.style.setProperty('--color-hablante', o.hablante.color);
      elemento.appendChild(nombre);
    }
    const cuerpo = document.createElement('span');
    cuerpo.className = 'subtitulo__texto';
    const palabras: Palabra[] = [];
    if (o.cita !== undefined) {
      if (o.descripcion) {
        const descripcion = document.createElement('span');
        descripcion.className = 'subtitulo__descripcion';
        descripcion.textContent = o.descripcion + ' ';
        cuerpo.appendChild(descripcion);
      }
      const cita = document.createElement('q');
      cita.className = 'subtitulo__cita';
      // La narración no es una cita: sin comillas. Las voces, entre comillas del idioma (hud.css, por :lang).
      if (!o.descripcion) cita.classList.add('subtitulo__cita--narracion');
      const trozos = o.cita.split(/(\s+)/);
      const soloPalabras = trozos.filter((x) => x && !/^\s+$/.test(x));
      const momentos = momentosPalabras(soloPalabras, o.velocidadVoz ?? 1);
      let desde = 0;
      let i = 0;
      for (const trozo of trozos) {
        if (!trozo) continue;
        if (/^\s+$/.test(trozo)) {
          cita.appendChild(document.createTextNode(trozo));
        } else {
          const span = document.createElement('span');
          span.className = 'subtitulo__palabra';
          span.textContent = trozo;
          cita.appendChild(span);
          palabras.push({ elemento: span, desde, momento: momentos[i++] });
        }
        desde += trozo.length;
      }
      cuerpo.appendChild(cita);
    } else {
      cuerpo.textContent = o.texto;
    }
    elemento.appendChild(cuerpo);
    const progreso = document.createElement('div');
    progreso.className = 'subtitulo__progreso';
    const barra = document.createElement('i');
    progreso.appendChild(barra);
    elemento.appendChild(progreso);

    this.elemento.appendChild(elemento);
    const duracionVoz = palabras.length > 0 ? palabras[palabras.length - 1].momento + 0.8 : 0;
    const linea: Linea = {
      texto: o.texto,
      elemento,
      barra,
      inicio: ahora,
      fin: ahora + Math.max(duracionLectura(o.texto, o.duracion), duracionVoz + MARGEN_TRAS_VOZ),
      palabras,
      dichas: 0,
      inicioVoz: null,
      esperaVoz: ahora + ESPERA_VOZ,
      velocidad: o.velocidadVoz ?? 1,
      conVoz: o.conVoz ?? false,
      vozTerminada: false,
      saliendo: false,
    };
    // Sin voz, la cita arranca enseguida con su ritmo estimado.
    if (!linea.conVoz) linea.inicioVoz = ahora;
    this.lineas.push(linea);
    while (this.lineas.length > MAXIMO) this.quitar(this.lineas[0]);
    this.animar();

    return {
      empezarVoz: (dura) => {
        if (linea.inicioVoz === null || dura) linea.inicioVoz = this.reloj();
        if (!dura || linea.palabras.length === 0) return;
        // El reparto estimado, estirado o encogido a lo que de verdad dura la voz.
        const estimada = duracionVoz - 0.8 + linea.palabras[linea.palabras.length - 1].elemento.textContent!.length / 13;
        for (const p of linea.palabras) p.momento *= (dura * 0.94) / Math.max(0.3, estimada);
        linea.fin = Math.max(linea.fin, linea.inicioVoz + dura + MARGEN_TRAS_VOZ);
      },
      palabra: (caracter) => {
        // El motor dice qué palabra va a pronunciar: revelo hasta ella (nunca hacia atrás).
        let hasta = 0;
        while (hasta < linea.palabras.length && linea.palabras[hasta].desde <= caracter) hasta++;
        this.revelar(linea, hasta);
      },
      terminarVoz: () => {
        linea.vozTerminada = true;
        this.revelar(linea, linea.palabras.length);
        // La línea dura lo que de verdad duró la voz (más un margen), pero nunca menos de lo que toma leerla.
        linea.fin = Math.max(this.reloj() + MARGEN_TRAS_VOZ, linea.inicio + duracionLectura(o.texto, o.duracion));
      },
    };
  }

  private revelar(linea: Linea, hasta: number): void {
    while (linea.dichas < Math.min(hasta, linea.palabras.length)) {
      linea.palabras[linea.dichas].elemento.classList.add('subtitulo__palabra--dicha');
      linea.dichas++;
    }
  }

  private quitar(linea: Linea): void {
    const i = this.lineas.indexOf(linea);
    if (i >= 0) this.lineas.splice(i, 1);
    linea.elemento.remove();
  }

  /** Un fotograma de los subtítulos (con su propio requestAnimationFrame: corren también en menús y viajes). */
  private animar(): void {
    if (this.animando) return;
    this.animando = true;
    const paso = () => {
      const ahora = this.reloj();
      for (const linea of [...this.lineas]) {
        if (linea.inicioVoz === null && ahora >= linea.esperaVoz) linea.inicioVoz = linea.esperaVoz;
        if (linea.inicioVoz !== null && !linea.vozTerminada) {
          const transcurrido = ahora - linea.inicioVoz;
          let hasta = linea.dichas;
          while (hasta < linea.palabras.length && linea.palabras[hasta].momento <= transcurrido) hasta++;
          this.revelar(linea, hasta);
        }
        const total = Math.max(0.001, linea.fin - linea.inicio);
        linea.barra.style.transform = `scaleX(${Math.max(0, 1 - (ahora - linea.inicio) / total)})`;
        if (!linea.saliendo && ahora >= linea.fin) {
          linea.saliendo = true;
          linea.elemento.classList.add('subtitulo--saliendo');
        }
        if (ahora >= linea.fin + SALIDA) this.quitar(linea);
      }
      if (this.lineas.length === 0) {
        this.animando = false;
        return;
      }
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  /** Quito una línea a medias: callaron a quien la decía. Las demás siguen. */
  borrar(texto: string): void {
    for (const linea of [...this.lineas]) if (linea.texto === texto) this.quitar(linea);
  }

  limpiar(): void {
    this.lineas.length = 0;
    this.elemento.replaceChildren();
  }
}
