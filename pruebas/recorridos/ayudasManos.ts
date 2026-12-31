// Lo que comparten las pruebas de las manos (manosM30.spec y instintoM31.spec): el juego a mis cuadros, sin dibujar, y las manos a la vista.
import type { Page } from '@playwright/test';
import { instalarPiloto } from './piloto';

export type V3 = { x: number; y: number; z: number };
export type Pieza = { name: string; visible: boolean; morphTargetInfluences?: number[]; geometry: { index: { count: number } } };
export type Lado = { visible: boolean; position: V3; children: Pieza[] };
export type Interno = { ctx: NonNullable<Window['__juego']>['ctx']; estado: string; bucle: { detener(): void; iniciar(): void }; actualizarJuego(dt: number): void };
declare global {
  interface Window {
    __man: {
      /** Un cuadro del juego y de las manos, sin dibujar. */
      paso(dt?: number): void;
      manos(): Lado[] | null;
      tecla(codigo: string, abajo?: boolean): void;
      /** Frente a un punto, a esa distancia, mirando hacia (dx, dz). */
      ante(x: number, z: number, dx: number, dz: number, lejos: number): void;
      mirar(p: V3): void;
    };
  }
}

export async function abrir(page: Page, errores: string[]): Promise<void> {
  page.on('console', (m) => {
    if (m.type() === 'error') errores.push(m.text());
  });
  page.on('pageerror', (e) => errores.push(String(e)));
  await page.goto('/');
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Nueva partida', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  await instalarPiloto(page);
  await page.evaluate(() => {
    const J = window.__juego as unknown as Interno;
    const { ctx } = J;
    ctx.entidad.puedeManifestarse = false;
    window.setInterval(() => ctx.director.bloquear(5), 300);
    const manos = () => (ctx.escena.getObjectByName('manos') as unknown as { children: Lado[] } | undefined)?.children ?? null;
    window.__man = {
      manos,
      // 1/64 se suma sin redondeo: a 1/60, una puerta a 0,7 s cae en el cuadro 42 o en el 43 según la hora a la que empiece la vuelta.
      paso(dt = 1 / 64) {
        ctx.director.bloquear(5);
        // Ella, en las paredes: atraída por mis golpes, abría puertas por su cuenta y las dos vueltas ya no eran la misma.
        if (ctx.entidad.estado !== 'paredes') ctx.entidad.cambiarEstado('paredes', ctx);
        J.actualizarJuego(dt);
        (ctx.escena.onBeforeRender as () => void)();
      },
      tecla: (code, abajo = true) => void window.dispatchEvent(new KeyboardEvent(abajo ? 'keydown' : 'keyup', { code })),
      ante(x, z, dx, dz, lejos) {
        const { jugador } = ctx;
        jugador.teletransportar(1, 1, 0);
        jugador.posicion.x = x - dx * lejos;
        jugador.posicion.z = z - dz * lejos;
        jugador.yaw = Math.atan2(-dx, -dz);
        jugador.pitch = 0;
      },
      mirar(p) {
        const { jugador, camara } = ctx;
        jugador.yaw = Math.atan2(-(p.x - jugador.posicion.x), -(p.z - jugador.posicion.z));
        jugador.pitch = Math.atan2(p.y - camara.position.y, Math.hypot(p.x - jugador.posicion.x, p.z - jugador.posicion.z));
      },
    };
  });
}

export async function panel(page: Page, cual: string, si: boolean): Promise<void> {
  await page.keyboard.press('F8');
  await page.locator(`input[data-manos="${cual}"]`).setChecked(si);
  await page.keyboard.press('F8');
  await page.locator('.pausa').getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.waitForFunction(() => window.__juego!.estado === 'jugando');
}
export const puestas = (page: Page) => page.waitForFunction(() => window.__juego!.ctx.escena.getObjectByName('manos'), null, { timeout: 30_000 });
