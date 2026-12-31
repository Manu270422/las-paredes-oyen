// Aquí calculo la acústica de cada espacio: su respuesta al impulso, muestra por muestra. Es pura cuenta, para poder
// hacerla en un obrero durante la carga (taller/); Reverberacion la pone a sonar.
import type { TipoReverb } from '../../mundo/datos/TiposMapa';

export interface PresetReverb {
  duracion: number;
  /** 0 = brillante, 1 = muy apagado (absorción de muebles y telas). */
  amortiguacion: number;
  /** Nivel de la señal reverberada. */
  mezcla: number;
  metalico?: boolean;
}

export const PRESETS_REVERB: Record<TipoReverb, PresetReverb> = {
  pasillo: { duracion: 1.8, amortiguacion: 0.5, mezcla: 0.42 },
  sala: { duracion: 1.1, amortiguacion: 0.65, mezcla: 0.3 },
  habitacion: { duracion: 0.6, amortiguacion: 0.75, mezcla: 0.22 },
  bano: { duracion: 1.4, amortiguacion: 0.2, mezcla: 0.48 },
  escalera: { duracion: 3.4, amortiguacion: 0.45, mezcla: 0.55 },
  ducto: { duracion: 2.3, amortiguacion: 0.3, mezcla: 0.5, metalico: true },
  // Colchones en las paredes: casi no hay eco. Mis pasos suenan secos, pegados, como dentro de una almohada.
  acolchado: { duracion: 0.22, amortiguacion: 0.95, mezcla: 0.04 },
  // La calle (C4): al aire libre casi no hay cola; solo el rebote corto de las fachadas mojadas.
  exterior: { duracion: 0.9, amortiguacion: 0.8, mezcla: 0.07 },
};

/** Los dos canales (izquierdo y derecho) de la respuesta al impulso de un espacio. */
export function calcularImpulso(tipo: TipoReverb, tasa: number): Float32Array<ArrayBuffer>[] {
  const preset = PRESETS_REVERB[tipo];
  const largo = Math.floor(preset.duracion * tasa);
  const canales = [new Float32Array(largo), new Float32Array(largo)];
  const predelay = Math.floor(0.012 * tasa);
  // Primeras reflexiones: rebotes discretos en las paredes cercanas.
  const reflexiones = Array.from({ length: 6 }, () => ({ i: Math.floor((0.008 + Math.random() * 0.04) * tasa), a: 0.3 + Math.random() * 0.4 }));
  for (let canal = 0; canal < 2; canal++) {
    const datos = canales[canal];
    let filtrado = 0;
    for (let i = 0; i < largo; i++) {
      const t = i / tasa;
      if (i < predelay) continue;
      const caida = Math.exp((-6.9 * t) / preset.duracion);
      // Con el tiempo la cola pierde agudos: filtro cada vez más cerrado.
      const coef = Math.min(0.97, preset.amortiguacion * 0.6 + (t / preset.duracion) * 0.5 * preset.amortiguacion);
      filtrado = (1 - coef) * (Math.random() * 2 - 1) + coef * filtrado;
      datos[i] = filtrado * caida;
    }
    for (const r of reflexiones) {
      const i = r.i + (canal === 0 ? 0 : Math.floor(Math.random() * 60));
      if (i < largo) datos[i] += r.a * (Math.random() < 0.5 ? -1 : 1);
    }
    if (preset.metalico) {
      // Filtro peine: resonancias cortas que suenan a lámina y tubería.
      const retardo = Math.floor(0.0047 * tasa);
      for (let i = retardo; i < largo; i++) datos[i] += datos[i - retardo] * 0.55;
    }
  }
  return canales;
}
