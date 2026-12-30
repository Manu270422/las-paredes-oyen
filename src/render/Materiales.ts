// Aquí creo y guardo todos los materiales del mundo. Cada material se
// arma con las texturas procedurales y se comparte entre todas las mallas
// que lo usan (así no multiplico memoria ni compilaciones de shader).
import {
  Color,
  DataTexture,
  MeshBasicMaterial,
  MeshStandardMaterial,
  MultiplyBlending,
  RGBAFormat,
  Vector2,
  type Material,
} from 'three';
import { cerrarEtapa, hacerPreparaciones } from '../nucleo/EtapasCarga';
import { taller } from '../taller/Taller';
import type { PixelesConjunto } from './texturas/CalculoTexturas';
import { texturasDeConjunto, type ConjuntoTexturas } from './texturas/GeneradorTexturas';
import type { ConjuntoFoto, IdFoto } from './texturas/TexturasFoto';
import { RECETAS, type IdTextura } from './texturas/RecetasTexturas';

export type IdMaterial =
  | 'paredPintura'
  | 'paredPapel'
  | 'paredAzulejo'
  | 'paredConcreto'
  | 'pisoGranito'
  | 'pisoParque'
  | 'pisoAzulejo'
  | 'pisoConcreto'
  | 'techo'
  | 'madera'
  | 'tela'
  | 'metal'
  | 'guardaescoba'
  | 'ladrillo'
  | 'paredAcolchada'
  // Los acabados de apartamento viejo (M17): texturas reales que llegan al armar el piso (ver TexturasFoto).
  | 'paredPapelViejo'
  | 'paredAzulejoRoto'
  | 'pisoBaldosa'
  | 'techoViejo'
  // El 402 (M19): los mismos dibujos, fríos y apagados. Ni una textura más en la memoria.
  | 'paredPapelFrio'
  | 'paredPapelHumo'
  | 'paredPapelMenta'
  | 'paredPapelRosa'
  | 'paredPapelSalvia'
  | 'paredPapelTabaco'
  | 'paredPinturaOcre'
  | 'paredPinturaVieja'
  | 'pisoParqueViejo';

interface DefMaterial {
  textura: IdTextura | null;
  /** Metros que cubre una repetición de la textura. */
  escala: number;
  metalico: number;
  relieve: number;
  color?: number;
  rugosidad?: number;
  /**
   * La textura real que lo reemplaza cuando llega (la procedural de `textura` queda de respaldo y se ve mientras
   * tanto, o siempre si no llega). `escala` es la de la real.
   */
  foto?: IdFoto;
  /** El relieve con la textura real (su mapa de normales es de verdad: suele pedir menos que el procedural). */
  relieveFoto?: number;
  /** Variación a gran escala aunque no tenga foto (los que tienen foto siempre la llevan). */
  variar?: boolean;
}

const DEFINICIONES: Record<IdMaterial, DefMaterial> = {
  paredPintura: { textura: 'pinturaPasillo', escala: 2.7, metalico: 0, relieve: 0.8 },
  paredPapel: { textura: 'papelTapiz', escala: 2.7, metalico: 0, relieve: 0.6 },
  paredAzulejo: { textura: 'azulejo', escala: 2.7, metalico: 0, relieve: 1 },
  paredConcreto: { textura: 'concreto', escala: 2.7, metalico: 0, relieve: 1 },
  pisoGranito: { textura: 'granito', escala: 1.3, metalico: 0, relieve: 0.5 },
  pisoParque: { textura: 'parque', escala: 2.0, metalico: 0, relieve: 0.8 },
  pisoAzulejo: { textura: 'azulejo', escala: 1.3, metalico: 0, relieve: 1 },
  pisoConcreto: { textura: 'concreto', escala: 3, metalico: 0, relieve: 1 },
  techo: { textura: 'yeso', escala: 3, metalico: 0, relieve: 0.6 },
  madera: { textura: 'madera', escala: 1, metalico: 0, relieve: 0.7 },
  tela: { textura: 'tela', escala: 1.5, metalico: 0, relieve: 1 },
  metal: { textura: 'metal', escala: 1.5, metalico: 0.6, relieve: 0.6 },
  guardaescoba: { textura: null, escala: 1, metalico: 0, relieve: 0, color: 0x2a1c14, rugosidad: 0.6 },
  // Una repetición son 5 ladrillos de ancho (24 cm cada uno) y 16 hiladas.
  ladrillo: { textura: 'ladrillo', escala: 1.2, metalico: 0, relieve: 1.2 },
  // Colchones de pie, uno junto al otro: una repetición son dos colchones de ancho y uno de alto.
  paredAcolchada: { textura: 'colchon', escala: 2.7, metalico: 0, relieve: 1.6 },
  // Apartamento viejo (M17). Escalas de las texturas reales: el papel cubre 2.12 m (cuatro rollos de 53 cm), la
  // baldosa de granito 1.85 m (6 x 6 baldosas de 31 cm), el azulejo 1.8 m (12 x 12 de 15 cm), el techo 2.4 m.
  paredPapelViejo: { textura: 'papelTapiz', escala: 2.12, metalico: 0, relieve: 0.6, foto: 'papel', relieveFoto: 0.9 },
  paredAzulejoRoto: { textura: 'azulejo', escala: 1.8, metalico: 0, relieve: 1, foto: 'bano', relieveFoto: 1 },
  pisoBaldosa: { textura: 'granito', escala: 1.85, metalico: 0, relieve: 0.5, foto: 'baldosa', relieveFoto: 1 },
  techoViejo: { textura: 'yeso', escala: 2.4, metalico: 0, relieve: 0.6, foto: 'techo', relieveFoto: 0.8 },
  paredPapelFrio: { textura: 'papelTapiz', escala: 2.12, metalico: 0, relieve: 0.6, foto: 'papel', relieveFoto: 0.9, color: 0xbccbd0 },
  // Años de cigarrillo con las ventanas tapadas (M24).
  paredPapelHumo: { textura: 'papelTapiz', escala: 2.12, metalico: 0, relieve: 0.6, foto: 'papel', relieveFoto: 0.9, color: 0xcdbd96 },
  // Azul verdoso, de cuarto de niño, lavado por la humedad (M25).
  paredPapelMenta: { textura: 'papelTapiz', escala: 2.12, metalico: 0, relieve: 0.6, foto: 'papel', relieveFoto: 0.9, color: 0xbfd5d3 },
  // Rosa viejo, de la casa de una señora sola (M26).
  paredPapelRosa: { textura: 'papelTapiz', escala: 2.12, metalico: 0, relieve: 0.6, foto: 'papel', relieveFoto: 0.9, color: 0xe2b7a6 },
  // Verde salvia, percudido por el sol donde no había muebles (M27).
  paredPapelSalvia: { textura: 'papelTapiz', escala: 2.12, metalico: 0, relieve: 0.6, foto: 'papel', relieveFoto: 0.9, color: 0xc6d0b2 },
  // La planta baja (M28): papel color tabaco, y el zócalo y la pared de una portería que nadie volvió a pintar.
  paredPapelTabaco: { textura: 'papelTapiz', escala: 2.12, metalico: 0, relieve: 0.6, foto: 'papel', relieveFoto: 0.9, color: 0xbfa98e },
  paredPinturaOcre: { textura: 'pinturaPasillo', escala: 2.7, metalico: 0, relieve: 0.9, color: 0xf3cb95, variar: true },
  paredPinturaVieja: { textura: 'pinturaPasillo', escala: 2.7, metalico: 0, relieve: 0.8, color: 0xc0cbdb, variar: true },
  pisoParqueViejo: { textura: 'parque', escala: 2.0, metalico: 0, relieve: 0.8, color: 0xc9beb2, variar: true },
};

/**
 * Variación a gran escala en el mundo (M17): un ruido suave de 1 a 3 m que aclara y oscurece el color. Así una
 * textura que se repite cada 2 m no dibuja la misma mancha en el mismo tono a lo largo de una pared. Un solo
 * programa para todos los materiales de foto (la misma clave).
 */
function variarEnElMundo(material: MeshStandardMaterial): void {
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundoVariacion;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMundoVariacion = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vMundoVariacion;
float hashVariacion(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruidoVariacion(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hashVariacion(i), hashVariacion(i + vec2(1.0, 0.0)), f.x), mix(hashVariacion(i + vec2(0.0, 1.0)), hashVariacion(i + vec2(1.0, 1.0)), f.x), f.y);
}`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
{
  vec3 m = vMundoVariacion;
  vec2 q = vec2(m.x + m.z, m.y + (m.x - m.z) * 0.37);
  float n = ruidoVariacion(q * 0.8) * 0.65 + ruidoVariacion(q * 2.1 + 7.3) * 0.35;
  diffuseColor.rgb *= mix(0.82, 1.08, n);
}`,
      );
  };
  material.customProgramCacheKey = () => 'variacionMundo';
}

export class BibliotecaMateriales {
  private readonly materiales = new Map<IdMaterial, MeshStandardMaterial>();
  /** Materiales propios de piezas del motor que se repiten en varios pisos (el ascensor), por clave. */
  private readonly conservados = new Map<string, Material>();
  private readonly texturas = new Map<IdTextura, ConjuntoTexturas>();
  /** La textura blanca de respaldo del atlas de suciedad (mientras no llega, la capa no oscurece nada). */
  private readonly blanco = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, RGBAFormat);
  private detalleTexturas = { tamano: 512, anisotropia: 4 };

  /** Con qué detalle se generaron las texturas (del perfil de calidad): lo que se pinte aparte lo sigue. */
  get detalle(): { readonly tamano: number; readonly anisotropia: number } {
    return this.detalleTexturas;
  }

  /** Genero todas las texturas y materiales. Reporto el progreso de 0 a 1. */
  async generar(tamano: number, anisotropia: number, alProgreso: (p: number) => void): Promise<void> {
    this.detalleTexturas = { tamano, anisotropia };
    const ids = Object.keys(RECETAS) as IdTextura[];
    // Las pinta el taller, varias a la vez; a la vez van también los dibujos del piso donde empiezo.
    let listas = 0;
    const conjuntos = ids.map(async (id) => {
      const [color, normal, rugosidad] = (await taller.pedir({ tipo: 'conjunto', id, tamano })).map((b) => b.datos);
      this.texturas.set(id, texturasDeConjunto({ color, normal, rugosidad } as PixelesConjunto, tamano, anisotropia));
      alProgreso((++listas / ids.length) * 0.8);
    });
    await Promise.all([...conjuntos, hacerPreparaciones(this.detalleTexturas)]);
    alProgreso(1);
    for (const [id, def] of Object.entries(DEFINICIONES) as [IdMaterial, DefMaterial][]) {
      const conjunto = def.textura ? this.texturas.get(def.textura) : undefined;
      const material = new MeshStandardMaterial({
        color: new Color(def.color ?? 0xffffff),
        map: conjunto?.color ?? null,
        normalMap: conjunto?.normal ?? null,
        normalScale: new Vector2(def.relieve, def.relieve),
        roughnessMap: conjunto?.rugosidad ?? null,
        roughness: def.rugosidad ?? 1,
        metalness: def.metalico,
      });
      material.name = id;
      if (def.foto || def.variar) variarEnElMundo(material);
      this.materiales.set(id, material);
    }
    this.blanco.needsUpdate = true;
    cerrarEtapa('texturas');
  }

  /**
   * La capa de desgaste (M17): bordes, rincones, humedad, goteras, sombras de contacto. Se MULTIPLICA sobre lo ya
   * dibujado (solo oscurece: nunca brilla ni ilumina), sin escribir profundidad y un poco por delante de su superficie.
   * Sin niebla: lo que oscurece a lo lejos ya está oscuro.
   */
  get suciedad(): MeshBasicMaterial {
    return this.conservado(
      'suciedad',
      () =>
        new MeshBasicMaterial({
          map: this.blanco,
          blending: MultiplyBlending,
          premultipliedAlpha: true,
          transparent: true,
          depthWrite: false,
          fog: false,
          toneMapped: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
    );
  }

  /** Lo eléctrico a la vista (M17): plástico envejecido, tornillos y cables, con un color por vértice. */
  get electricos(): MeshStandardMaterial {
    return this.conservado('electricos', () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0 }));
  }

  /** ¿Qué textura real usa este material? (null si es solo procedural.) */
  fotoDe(id: IdMaterial): IdFoto | null {
    return DEFINICIONES[id].foto ?? null;
  }

  /**
   * Pongo (o quito, con null) un conjunto de texturas reales en los materiales que lo usan. Las ranuras ya tenían
   * textura (la procedural): el programa de shader no cambia, solo sus texturas (nada que recompilar).
   */
  aplicarFoto(id: IdFoto, conjunto: ConjuntoFoto | null): void {
    if (id === 'suciedad') {
      this.suciedad.map = conjunto?.color ?? this.blanco;
      return;
    }
    for (const [idMaterial, def] of Object.entries(DEFINICIONES) as [IdMaterial, DefMaterial][]) {
      if (def.foto !== id) continue;
      const material = this.obtener(idMaterial);
      const respaldo = def.textura ? this.texturas.get(def.textura) : undefined;
      material.map = conjunto?.color ?? respaldo?.color ?? null;
      material.normalMap = conjunto?.normal ?? respaldo?.normal ?? null;
      material.roughnessMap = conjunto?.rugosidad ?? respaldo?.rugosidad ?? null;
      const relieve = conjunto ? (def.relieveFoto ?? def.relieve) : def.relieve;
      material.normalScale.set(relieve, relieve);
    }
  }

  obtener(id: IdMaterial): MeshStandardMaterial {
    const material = this.materiales.get(id);
    if (!material) throw new Error(`El material "${id}" no existe o no se ha generado.`);
    return material;
  }

  escala(id: IdMaterial): number {
    return DEFINICIONES[id].escala;
  }

  /**
   * Un material propio de una pieza del motor que aparece en varios pisos (el ascensor): lo creo la primera vez y lo
   * guardo aquí. Al cambiar de piso no se suelta, así su programa de shader no se vuelve a compilar. Soltarlo hacía
   * que cada cambio de piso recompilara los del ascensor: en el navegador de las pruebas (sin GPU) el cruce de la
   * escalera pasó de ~1.3 s a 3–6 s, y en un celular también sería un tirón.
   */
  conservado<T extends Material>(clave: string, crear: () => T): T {
    let material = this.conservados.get(clave) as T | undefined;
    if (!material) {
      material = crear();
      this.conservados.set(clave, material);
    }
    return material;
  }

  /** Cuando cambio sombras en caliente, los shaders deben recompilarse. */
  marcarParaRecompilar(): void {
    for (const material of this.materiales.values()) material.needsUpdate = true;
    for (const material of this.conservados.values()) material.needsUpdate = true;
  }

  /** Lo que es de la biblioteca compartida (materiales y sus texturas): no se dispone al cambiar de piso. */
  propios(): ReadonlySet<unknown> {
    const todos = new Set<unknown>();
    for (const m of this.materiales.values()) for (const r of [m, m.map, m.normalMap, m.roughnessMap]) if (r) todos.add(r);
    for (const m of this.conservados.values()) {
      todos.add(m);
      for (const v of Object.values(m)) if (typeof v === 'object' && v !== null) todos.add(v);
    }
    return todos;
  }
}
