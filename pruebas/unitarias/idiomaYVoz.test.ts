// El idioma, las voces y el joystick, sin navegador: que el traductor arme bien los textos compuestos, que se elija
// la voz correcta del sistema, que la cita de una línea se separe igual en los dos idiomas, que los subtítulos
// estimen bien el ritmo de la voz y que el joystick táctil responda con zona muerta y curva.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { alCambiarIdioma, compilarPlantilla, fijarIdioma, idiomaActual, idiomaDelSistema, t, tieneTraduccion } from '../../src/i18n/Idioma';
import { elegirVoz } from '../../src/voz/MotorVoz';
import { HABLANTES, hablanteDe, lineaConVoz, separarCita } from '../../src/voz/Hablantes';
import { duracionLectura, momentosPalabras } from '../../src/ui/hud/Subtitulos';
import { respuestaJoystick, ZONA_MUERTA } from '../../src/entrada/ControlesTactiles';
// Cargar el catálogo de pisos registra su inglés en el traductor, como en el juego.
import '../../src/pisos/catalogo';

afterEach(() => {
  fijarIdioma('es');
  vi.unstubAllGlobals();
});

describe('El traductor', () => {
  it('en español devuelve el texto tal cual', () => {
    fijarIdioma('es');
    expect(t('Continuar')).toBe('Continuar');
  });

  it('en inglés traduce y conserva los espacios de los bordes (el DOM los usa)', () => {
    fijarIdioma('en');
    expect(t('Continuar')).toBe('Continue');
    expect(t('  Nueva partida ')).toBe('  New game ');
  });

  it('un texto sin traducción se queda en español: mejor eso que un hueco', () => {
    fijarIdioma('en');
    expect(t('Una frase que no existe en el catálogo')).toBe('Una frase que no existe en el catálogo');
    expect(t('12:03')).toBe('12:03');
  });

  it('al volver a español no queda nada del inglés en la memoria', () => {
    fijarIdioma('en');
    expect(t('Ajustes')).toBe('Settings');
    fijarIdioma('es');
    expect(t('Ajustes')).toBe('Ajustes');
  });

  it('avisa a quien escucha el cambio de idioma, una vez por cambio', () => {
    const oyente = vi.fn();
    const quitar = alCambiarIdioma(oyente);
    fijarIdioma('en');
    fijarIdioma('en');
    quitar();
    fijarIdioma('es');
    expect(oyente).toHaveBeenCalledTimes(1);
    expect(oyente).toHaveBeenCalledWith('en');
    expect(idiomaActual()).toBe('es');
  });

  it('conserva las teclas {…} para que los glifos se pongan después', () => {
    fijarIdioma('en');
    expect(t('Pulsa {linterna} para encender la linterna.')).toBe('Press {linterna} to turn on the flashlight.');
  });

  it('arma los textos compuestos traduciendo también sus partes', () => {
    fijarIdioma('en');
    expect(t('Ahora juegas en Difícil. La partida se guarda desde el próximo punto de control.')).toBe(
      'You’re now playing on Hard. The game will save from the next checkpoint.',
    );
    expect(t('Ahora juegas en Historia.')).toBe('You’re now playing on Story.');
    expect(t('Edificio Almendros · Piso 4')).toBe('The Almendros Building · Floor 4');
    expect(t('Bajar al Piso 3')).toBe('Go down to Floor 3');
    expect(t('Sala del 401')).toBe('401 living room');
    expect(t('te oyó 3 veces')).toBe('it heard you 3 times');
  });

  it('un objetivo metido a mitad de frase (en minúscula) se encuentra igual', () => {
    fijarIdioma('en');
    expect(t('Todavía no. Antes: lee la orden de trabajo en la escalera.')).toBe('Not yet. First: read the work order in the stairwell.');
  });

  it('la línea de un piso en el final se traduce por partes', () => {
    fijarIdioma('en');
    expect(t('12:03 · nunca lo pasaste tan rápido · no te cazó · te oyó 3 veces')).toBe(
      '12:03 · your fastest ever · it never hunted you · it heard you 3 times',
    );
  });

  it('tieneTraduccion no depende del idioma en juego', () => {
    fijarIdioma('es');
    expect(tieneTraduccion('Créditos')).toBe(true);
    expect(tieneTraduccion('Algo que no está')).toBe(false);
  });

  it('las plantillas escapan los signos especiales del texto', () => {
    const p = compilarPlantilla('¿{0}? (sí) [x] $1', '{0}!');
    expect(p.patron.exec('¿hola? (sí) [x] $1')?.[1]).toBe('hola');
    expect(p.patron.test('¿hola? (si) [x] $1')).toBe(false);
  });
});

describe('El idioma del sistema', () => {
  it('español si el sistema está en cualquier español', () => {
    vi.stubGlobal('navigator', { languages: ['es-CO'], language: 'es-CO' });
    expect(idiomaDelSistema()).toBe('es');
  });

  it('el primero de la lista que el juego tenga', () => {
    vi.stubGlobal('navigator', { languages: ['pt-BR', 'en-GB', 'es-ES'], language: 'pt-BR' });
    expect(idiomaDelSistema()).toBe('en');
  });

  it('inglés si el juego no tiene ninguno de los del sistema', () => {
    vi.stubGlobal('navigator', { languages: ['fr-FR'], language: 'fr-FR' });
    expect(idiomaDelSistema()).toBe('en');
  });
});

describe('La voz del sistema', () => {
  const voces = [
    { lang: 'es-ES', name: 'Microsoft Helena - Spanish (Spain)' },
    { lang: 'es-MX', name: 'Microsoft Raul - Spanish (Mexico)' },
    { lang: 'es_CO', name: 'Microsoft Salome - Spanish (Colombia)', localService: true },
    { lang: 'en-US', name: 'Microsoft Zira - English (United States)' },
    { lang: 'en-US', name: 'Microsoft David - English (United States)' },
    { lang: 'en-GB', name: 'Google UK English Female' },
  ];

  it('prefiere el español de Colombia para una voz de mujer (aunque el sistema escriba es_CO)', () => {
    expect(elegirVoz(voces, 'es', 'femenino')?.name).toContain('Salome');
  });

  it('una voz de hombre en español, aunque sea de otro país', () => {
    expect(elegirVoz(voces, 'es', 'masculino')?.name).toContain('Raul');
  });

  it('"Female" no cuenta como voz de hombre por llevar "male" adentro', () => {
    expect(elegirVoz(voces, 'en', 'masculino')?.name).toContain('David');
    expect(elegirVoz(voces.filter((v) => !v.name.includes('David')), 'en', 'masculino')?.name).not.toContain('Female');
  });

  it('sin voces del idioma no elige ninguna (y el diálogo sale solo en subtítulos)', () => {
    expect(elegirVoz(voces.filter((v) => v.lang.startsWith('es')), 'en', 'femenino')).toBeNull();
    expect(elegirVoz([], 'es', 'femenino')).toBeNull();
  });
});

describe('Las líneas con voz', () => {
  it('separa la cita en español y en inglés', () => {
    expect(separarCita('Una voz de mujer, muy cerca: «No le contestes.»')).toEqual({
      descripcion: 'Una voz de mujer, muy cerca:',
      cita: 'No le contestes.',
      resto: '',
    });
    expect(separarCita('A woman’s voice, very close: “Don’t answer it.”')?.cita).toBe('Don’t answer it.');
    expect(separarCita('[Tres golpes]')).toBeNull();
  });

  it('reconoce quién habla en la descripción española', () => {
    expect(hablanteDe('Una voz de niño, pegada al micrófono:')).toBe(HABLANTES.nino);
    expect(hablanteDe('La misma voz, más grave:')).toBe(HABLANTES.ninoGrave);
    expect(hablanteDe('Por el citófono, la voz de Hernando:')).toBe(HABLANTES.hernando);
    expect(hablanteDe('Una voz de hombre, idéntica a la del casete:')).toBe(HABLANTES.hombre);
    expect(hablanteDe('La radio, la voz del locutor:')).toBe(HABLANTES.locutor);
    // La de ella, imitando al locutor, es la misma voz de siempre.
    expect(hablanteDe('La misma voz de la radio, muy despacio:')).toBe(HABLANTES.ninoGrave);
    expect(hablanteDe('Algo respira:')).toBeNull();
  });

  it('reconoce la voz en el español y dice el inglés', () => {
    fijarIdioma('en');
    const es = 'Una voz de mujer, muy despacio: «...no le contestes...»';
    const linea = lineaConVoz(es, t(es));
    expect(linea?.hablante).toBe(HABLANTES.mujer);
    expect(linea?.cita).toBe('...don’t answer it...');
    expect(linea?.descripcion).toBe('A woman’s voice, very slowly:');
  });
});

describe('El ritmo de los subtítulos', () => {
  it('una línea larga se queda más, pero nunca más de 9 segundos; nunca menos de lo pedido', () => {
    expect(duracionLectura('Hola.', 3)).toBe(3);
    expect(duracionLectura('x'.repeat(90), 1)).toBeGreaterThan(5);
    expect(duracionLectura('x'.repeat(900), 1)).toBe(9);
    expect(duracionLectura('x'.repeat(900), 12)).toBe(12);
  });

  it('las palabras se revelan en orden, con una pausa en cada signo y más despacio a menos velocidad', () => {
    const palabras = ['No', 'le', 'contestes.', 'Nunca.'];
    const normal = momentosPalabras(palabras, 1);
    expect(normal[0]).toBe(0);
    for (let i = 1; i < normal.length; i++) expect(normal[i]).toBeGreaterThan(normal[i - 1]);
    // La pausa del punto: el salto tras "contestes." es mayor que su largo a ritmo de habla.
    expect(normal[3] - normal[2]).toBeGreaterThan(11 / 13);
    const lenta = momentosPalabras(palabras, 0.5);
    expect(lenta[3]).toBeCloseTo(normal[3] * 2, 5);
  });
});

describe('El joystick táctil', () => {
  it('dentro de la zona muerta no mueve nada (un pulgar apoyado no camina solo)', () => {
    expect(respuestaJoystick(ZONA_MUERTA * 0.9, 0)).toEqual({ x: 0, y: 0, magnitud: 0 });
  });

  it('al borde da todo, y nunca más de 1 aunque el dedo se pase', () => {
    expect(respuestaJoystick(1, 0).magnitud).toBeCloseTo(1, 5);
    expect(respuestaJoystick(3, 4).magnitud).toBeCloseTo(1, 5);
  });

  it('la curva es suave cerca del centro (precisión para caminar despacio) y creciente', () => {
    const medio = respuestaJoystick(0.5, 0).magnitud;
    expect(medio).toBeLessThan((0.5 - ZONA_MUERTA) / (1 - ZONA_MUERTA));
    let anterior = 0;
    for (let r = ZONA_MUERTA + 0.01; r <= 1; r += 0.05) {
      const m = respuestaJoystick(0, r).magnitud;
      expect(m).toBeGreaterThan(anterior);
      anterior = m;
    }
  });

  it('respeta la dirección del dedo', () => {
    const r = respuestaJoystick(-0.6, 0.6);
    expect(r.x).toBeLessThan(0);
    expect(r.y).toBeGreaterThan(0);
    expect(Math.abs(r.x)).toBeCloseTo(Math.abs(r.y), 10);
  });
});
