import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('tiene título, descripción y un único h1', async ({ page }) => {
  await expect(page).toHaveTitle(/Nos gusta la Ciencia/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /talleres gratuitos/i);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

test('no tiene errores de accesibilidad (axe, WCAG 2.2 AA)', async ({ page }) => {
  // Se analiza el estado final (sin animaciones a medio camino).
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

test('no hay desplazamiento horizontal', async ({ page }) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('todas las imágenes tienen alt y cargan', async ({ page }) => {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForLoadState('networkidle');
  const broken = await page.$$eval('img', (imgs) =>
    // Las imágenes externas (miniatura de YouTube) no se exigen: dependen de la red
    imgs.filter((i) => !i.hasAttribute('alt') || (i.complete && i.naturalWidth === 0 && new URL(i.currentSrc || i.src).origin === location.origin)).map((i) => i.currentSrc || i.src));
  expect(broken).toEqual([]);
});

test('redes sociales enlazan a las cuentas oficiales', async ({ page }) => {
  for (const url of ['facebook.com/nosgustalacienciabo', 'instagram.com/nosgustalaciencia', 'tiktok.com/@nosgustalaciencia']) {
    await expect(page.locator(`a[href*="${url}"]`).first()).toBeAttached();
  }
});

test('los enlaces internos apuntan a secciones existentes', async ({ page }) => {
  const missing = await page.$$eval('a[href^="#"]', (as) =>
    as.map((a) => a.getAttribute('href')!.slice(1)).filter((id) => id && !document.getElementById(id)));
  expect(missing).toEqual([]);
});

test('menú móvil accesible', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop', 'solo en pantallas pequeñas');
  const toggle = page.getByRole('button', { name: 'Abrir menú' });
  await expect(toggle).toBeVisible();
  await expect(page.getByRole('link', { name: 'Proyectos', exact: true })).toBeHidden();
  await toggle.click();
  await expect(page.getByRole('button', { name: 'Cerrar menú' })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('link', { name: 'Proyectos', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name: 'Proyectos', exact: true })).toBeHidden();
});

test('las animaciones al hacer scroll terminan mostrando todo el contenido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  const total = await page.locator('[data-reveal]').count();
  expect(total).toBeGreaterThan(10);
  for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 400) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(60);
  }
  // Los adornos ocultos en móvil (display:none) no cuentan
  await expect(page.locator('[data-reveal]:not(.is-visible) >> visible=true')).toHaveCount(0);
  await expect(page.locator('[data-count="3300"]')).toHaveText('3.300+', { timeout: 4000 });
});

test('con "reducir movimiento" todo es visible sin animación', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  const hidden = await page.$$eval('[data-reveal]', (els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
  expect(hidden).toBe(0);
  await expect(page.locator('[data-count="3300"]')).toHaveText('3.300+');
});

test('mapa: al elegir una ciudad la mascota viaja y se muestra su información', async ({ page }) => {
  const map = page.locator('[data-map]');
  await map.scrollIntoViewIfNeeded();
  const laPaz = page.getByRole('button', { name: 'La Paz', exact: true });
  await laPaz.click();
  await expect(laPaz).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#map-card [data-card]:not([hidden]) .city-name')).toHaveText('La Paz');
  const pinLeft = await laPaz.evaluate((el) => (el as HTMLElement).style.left);
  await expect(page.locator('[data-traveler]')).toHaveAttribute('style', new RegExp(`left:\\s*${pinLeft.replace('.', '\\.')}`));
});
