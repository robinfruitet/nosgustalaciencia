import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const axe = (page: import('@playwright/test').Page) =>
  new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();

// Fichas de proyecto: «Ver más» abre el panel, la URL cambia, Escape cierra y vuelve a /proyectos/
test('ficha de proyecto: se abre con «Ver más», tiene URL propia y se cierra con Escape', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/proyectos/');
  await page.locator('a.more[data-project-open="roboweek"]').click();
  const sheet = page.locator('#ficha-roboweek');
  await expect(sheet).toBeVisible();
  await expect(page).toHaveURL(/\/proyectos\/roboweek\/$/);
  await expect(sheet.getByRole('heading', { level: 2, name: 'ROBOweek' })).toBeVisible();
  const results = await axe(page);
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(page).toHaveURL(/\/proyectos\/$/);
});

test('URL directa de un proyecto: abre su ficha, con metadatos propios', async ({ page }) => {
  await page.goto('/en/projects/bioweek/');
  await expect(page.locator('#ficha-bioweek')).toBeVisible();
  await expect(page).toHaveTitle(/^BIOweek · Nos gusta la Ciencia$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/projects\/bioweek\/$/);
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute('href', /\/fr\/projets\/bioweek\/$/);
  await page.locator('#ficha-bioweek [data-sheet-close]').click();
  await expect(page.locator('#ficha-bioweek')).toBeHidden();
  await expect(page).toHaveURL(/\/en\/projects\/$/);
});

// Equipo por ciudad: en PC la postal se da vuelta; en móvil sube un panel
test('equipo de la ciudad: botón «Equipo en …» muestra a los directores', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/impacto/');
  await page.locator('#mapa').scrollIntoViewIfNeeded();
  const card = page.locator('#map-card [data-card]:not([hidden])');
  const btn = card.locator('[data-team-open]');
  await expect(btn).toHaveText(/Equipo en/);
  await btn.click();
  if (info.project.name === 'mobile') {
    const sheet = page.locator('dialog.team-sheet[open]');
    await expect(sheet).toBeVisible();
    await expect(sheet.locator('.team li')).toHaveCount(2);
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
  } else {
    await expect(card).toHaveAttribute('data-flipped', 'true');
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await expect(card.locator('[data-back] .team li').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(card).toHaveAttribute('data-flipped', 'false');
    await expect(btn).toBeFocused();
  }
});

// Testimonios: carrusel con filtros
test('testimonios: diez tarjetas y filtros por recorrido', async ({ page }) => {
  await page.goto('/testimonios/');
  const items = page.locator('#testimonios-lista > li');
  await expect(items).toHaveCount(10);
  await page.locator('.testimonials [data-filter="beca"]').click();
  await expect(page.locator('.testimonials [data-filter="beca"]')).toHaveAttribute('aria-pressed', 'true');
  const visible = page.locator('#testimonios-lista > li:not([hidden])');
  const n = await visible.count();
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThan(10);
  for (let i = 0; i < n; i++) await expect(visible.nth(i)).toHaveAttribute('data-cat', 'beca');
  await page.locator('.testimonials [data-filter="all"]').click();
  await expect(visible).toHaveCount(10);
});
