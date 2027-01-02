// Aquí están los pedazos de una botella rota (M39): saltan, caen y se quedan en el piso. No estorban, pero crujen si los piso: dónde rompo
// una botella también importa después. Una sola malla repetida; quietos, no cuestan nada.
import { BufferGeometry, DynamicDrawUsage, Euler, Float32BufferAttribute, InstancedMesh, Matrix4, Quaternion, Vector3, type Material } from 'three';

/** Pedazos por botella, y cuántos caben: si se rompen más, los nuevos usan los de la más vieja. */
const POR_BOTELLA = 16;
const BOTELLAS = 5;
/** Lo que tardan en quedarse quietos, a lo más (s). */
const DURAN = 1.4;
/** Desde el centro de la rotura, hasta dónde cruje (m), y cada cuánto (s). */
const ALCANCE = 0.46;
const CADA = 0.42;

interface Pedazo {
  readonly p: Vector3;
  readonly v: Vector3;
  readonly q: Quaternion;
  readonly giro: Vector3;
  suelo: number;
  talla: number;
  quieto: boolean;
}
export interface Mancha {
  x: number;
  y: number;
  z: number;
  callada: number;
}

export class Vidrios {
  readonly malla: InstancedMesh;
  readonly manchas: Mancha[] = [];
  private readonly pedazos: Pedazo[] = [];
  private siguiente = 0;
  private quedan = 0;
  private libre: (x: number, z: number) => boolean = () => true;
  private readonly m = new Matrix4();
  private readonly t = new Vector3();
  private readonly dq = new Quaternion();

  constructor(material: Material) {
    // Una esquirla: un triángulo curvo de vidrio grueso.
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute([0, 0, 0.026, -0.016, 0.003, -0.014, 0.018, 0.001, -0.01, 0.001, 0.007, 0], 3));
    g.setIndex([0, 3, 1, 1, 3, 2, 2, 3, 0, 0, 1, 2]);
    g.computeVertexNormals();
    this.malla = new InstancedMesh(g, material, POR_BOTELLA * BOTELLAS);
    this.malla.name = 'vidrios';
    this.malla.instanceMatrix.setUsage(DynamicDrawUsage);
    this.malla.count = 0;
    this.malla.frustumCulled = false;
  }

  /** `impulso`: con cuánta fuerza dio (m/s). `suelo`: a qué altura caen los pedazos (m). `libre`: ¿cabe uno ahí? */
  romper(p: Vector3, impulso: number, suelo: number, libre: (x: number, z: number) => boolean): void {
    const fuerza = Math.min(2.2, 0.7 + impulso * 0.18);
    for (let i = 0; i < POR_BOTELLA; i++) {
      const k = this.siguiente++ % (POR_BOTELLA * BOTELLAS);
      const a = Math.random() * Math.PI * 2;
      const v = fuerza * (0.25 + 0.75 * Math.random());
      this.pedazos[k] = {
        p: new Vector3(p.x, p.y + Math.random() * 0.05, p.z),
        v: new Vector3(Math.sin(a) * v * 0.55, v * (0.3 + Math.random() * 0.5), Math.cos(a) * v * 0.55),
        q: new Quaternion().setFromEuler(new Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)),
        giro: new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(24),
        suelo: suelo + 0.004,
        talla: 0.45 + Math.random() * 1.05,
        quieto: false,
      };
    }
    this.malla.count = Math.min(this.siguiente, POR_BOTELLA * BOTELLAS);
    this.quedan = DURAN;
    this.libre = libre;
    this.manchas.push({ x: p.x, y: suelo, z: p.z, callada: 0 });
    if (this.manchas.length > BOTELLAS) this.manchas.shift();
    this.pintar(0);
  }

  /** Alguien pisa: ¿cruje ahora? */
  pisa(x: number, z: number, rapidez: number): Mancha | null {
    if (rapidez < 0.05) return null;
    for (const m of this.manchas) {
      if (m.callada > 0 || m.y > 0.05 || Math.hypot(m.x - x, m.z - z) > ALCANCE) continue;
      m.callada = CADA;
      return m;
    }
    return null;
  }

  actualizar(dt: number): void {
    for (const m of this.manchas) m.callada = Math.max(0, m.callada - dt);
    if (this.quedan <= 0) return;
    this.quedan -= dt;
    this.pintar(dt);
  }

  private pintar(dt: number): void {
    this.pedazos.forEach((e, i) => {
      if (!e.quieto) {
        e.v.y -= 9.8 * dt;
        const { x, z } = e.p;
        e.p.addScaledVector(e.v, dt);
        if (dt > 0 && !this.libre(e.p.x, e.p.z)) {
          // Da contra la puerta o el muro donde se rompió: se queda de este lado.
          e.p.x = x;
          e.p.z = z;
          e.v.x *= -0.25;
          e.v.z *= -0.25;
        }
        this.dq.setFromEuler(new Euler(e.giro.x * dt, e.giro.y * dt, e.giro.z * dt));
        e.q.multiply(this.dq);
        if (e.p.y <= e.suelo && e.v.y < 0) {
          e.p.y = e.suelo;
          e.v.multiplyScalar(0.3);
          e.v.y = -e.v.y * 0.6;
          e.giro.multiplyScalar(0.4);
          if (e.v.length() < 0.12 || this.quedan <= dt) {
            e.quieto = true;
            // Se queda acostado.
            e.q.setFromEuler(new Euler((Math.random() - 0.5) * 0.4, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.4));
          }
        }
      }
      this.malla.setMatrixAt(i, this.m.compose(e.p, e.q, this.t.setScalar(e.talla)));
    });
    this.malla.instanceMatrix.needsUpdate = true;
  }

  limpiar(): void {
    this.pedazos.length = this.manchas.length = 0;
    this.siguiente = this.quedan = 0;
    this.malla.count = 0;
  }
}
