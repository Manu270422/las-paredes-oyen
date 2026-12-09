// La introducción de cine y el cambio de idioma, en el juego real.
//
// La intro: se abre desde el menú, narra con subtítulos de cine (hablante con nombre, palabras que se revelan, barra
// de progreso), pone el juego en modo cine y se salta con Escape sin dejar nada colgado.
// El idioma: se cambia desde la pausa A MEDIA PARTIDA, sin reiniciar; la interfaz, el objetivo, los documentos y los
// subtítulos que vienen después salen en inglés, y se puede volver al español igual.
import { expect, test, type Page } from '@playwright/test';
import { abrirEleccion, elegirYEmpezar, esperarJugando, leerLaOrden } from './acciones';

async function irAlMenu(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => window.__juego?.estado === 'inicio', null, { timeout: 120_000 });
  await page.keyboard.press('Space');
  await page.waitForFunction(() => window.__juego?.estado === 'menu');
}

async function pausar(page: Page): Promise<void> {
  await page.evaluate(() => window.__piloto!.pulsar('Escape'));
  await page.waitForFunction(() => window.__juego?.estado === 'pausa');
}

test('la introducción narra con subtítulos de cine y se salta con Escape', async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await irAlMenu(page);
  await page.getByRole('button', { name: 'Ver la introducción', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'intro');

  // Franjas de cine, el HUD en modo cine y el botón para saltar.
  await expect(page.locator('.intro.intro--visible')).toBeVisible();
  await expect(page.locator('.hud')).toHaveClass(/hud--cine/);
  await expect(page.getByRole('button', { name: 'Saltar ›' })).toBeVisible();

  // La tarjeta del lugar y después la primera narración, con su hablante y su barra de progreso.
  await expect(page.locator('.intro__tarjeta')).toContainText('Bucaramanga, Colombia', { timeout: 10_000 });
  // Que se VEA: sale con la pantalla a negro, y el fundido no puede taparla (pasó: el texto estaba, pero no se veía).
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const h = document.querySelector('.intro__tarjeta h2');
          if (!h) return 'sin tarjeta';
          // elementFromPoint salta lo que tiene pointer-events: none (la intro, el fundido): lo activo un instante.
          const estilo = document.createElement('style');
          estilo.textContent = '* { pointer-events: auto !important; }';
          document.head.appendChild(estilo);
          const r = h.getBoundingClientRect();
          const arriba = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          estilo.remove();
          return arriba && h.contains(arriba) ? 'visible' : `tapada por ${arriba?.className}`;
        }),
      { timeout: 5000 },
    )
    .toBe('visible');
  const linea = page.locator('.subtitulo', { hasText: 'En el Edificio Almendros todo se oía.' });
  await expect(linea).toBeVisible({ timeout: 15_000 });
  await expect(linea.locator('.subtitulo__hablante')).toHaveText('Narración');
  await expect(linea.locator('.subtitulo__progreso')).toBeAttached();
  // Las palabras se revelan con el tiempo (con voz o sin ella): al rato hay palabras ya dichas.
  await expect.poll(() => linea.locator('.subtitulo__palabra--dicha').count(), { timeout: 8000 }).toBeGreaterThan(3);

  // Escape la salta: vuelve el menú y no queda nada de la intro.
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__juego?.estado === 'menu');
  await expect(page.locator('.intro')).toHaveCount(0, { timeout: 3000 });
  await expect(page.locator('.hud')).not.toHaveClass(/hud--cine/);
  await expect(page.getByRole('button', { name: 'Nueva partida', exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.__juego!.ctx.ajustes.valores.introVista), 'queda marcada como vista').toBe(true);
  expect(errores).toEqual([]);
});

test('el idioma se cambia desde la pausa a media partida, sin reiniciar, y vuelve igual', async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await abrirEleccion(page);
  await elegirYEmpezar(page, 'Normal');
  await esperarJugando(page);
  // Recorrido real: camino a la escalera y leo la orden de trabajo (en español).
  await leerLaOrden(page);
  const antes = await page.evaluate(() => {
    const { ctx } = window.__juego!;
    return { x: ctx.jugador.posicion.x, z: ctx.jugador.posicion.z, banderas: ctx.progreso.exportar().banderas.length };
  });

  // A inglés desde la pausa.
  await pausar(page);
  const pausa = page.locator('.pausa');
  await pausa.getByRole('radio', { name: 'English' }).click();
  await expect(pausa.getByRole('button', { name: 'Continue', exact: true })).toBeVisible();
  await expect(pausa.getByRole('button', { name: 'Documents', exact: true })).toBeVisible();
  await expect(pausa.getByRole('radiogroup', { name: 'Language' })).toBeVisible();
  await expect(pausa.locator('.pausa__objetivo')).toContainText('Measure the living room in apartment 401');
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('en');

  // Los documentos ya leídos, en inglés.
  await pausa.getByRole('button', { name: 'Documents', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Work Order No. 0413', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(pausa.getByRole('button', { name: 'Continue', exact: true })).toBeVisible();

  // La partida sigue donde estaba: nada se reinició.
  await pausa.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.waitForFunction(() => window.__juego?.estado === 'jugando');
  const despues = await page.evaluate(() => {
    const { ctx } = window.__juego!;
    return { x: ctx.jugador.posicion.x, z: ctx.jugador.posicion.z, banderas: ctx.progreso.exportar().banderas.length };
  });
  expect(despues.banderas).toBe(antes.banderas);
  expect(Math.hypot(despues.x - antes.x, despues.z - antes.z)).toBeLessThan(0.2);

  // Sigo caminando por el pasillo; lo que el guion diga ahora sale en inglés.
  await page.evaluate(async () => {
    await window.__piloto!.caminar([[3.6, 10.5], [6, 10.5]]);
    window.__juego!.ctx.bus.emit('subtitulo', { texto: 'Si la ves, no hagas ruido.', duracion: 3 });
  });
  await expect(page.locator('.subtitulos')).toContainText('If you see it, don’t make a sound.');

  // Y de vuelta al español, también desde la pausa.
  await pausar(page);
  await pausa.getByRole('radio', { name: 'Español' }).click();
  await expect(pausa.getByRole('button', { name: 'Continuar', exact: true })).toBeVisible();
  await expect(pausa.locator('.pausa__objetivo')).toContainText('Mide la sala del apartamento 401');
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('es');
  expect(errores).toEqual([]);
});
