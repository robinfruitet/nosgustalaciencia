import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Interruptor de diseño: «clásico» por defecto, «Nova» como alternativa.
test('el botón cambia al diseño Nova y la elección se recuerda', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  const sw = page.locator('[data-theme-switch]');
  await expect(html).not.toHaveAttribute('data-theme', 'nova');
  await expect(sw).toHaveAttribute('aria-pressed', 'false');
  await sw.click();
  await expect(html).toHaveAttribute('data-theme', 'nova');
  await expect(sw).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'nova');
  await page.locator('[data-theme-switch]').click();
  await expect(html).not.toHaveAttribute('data-theme', 'nova');
});

for (const path of ['/', '/en/', '/fr/']) {
  for (const width of [1280, 390]) {
    test(`Nova ${path} ${width}px: accesible y sin desbordes`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`${path}?design=nova`);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'nova');
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test('Nova: el mapa se acerca y el botón «volver arriba» funciona', async ({ page }) => {
  await page.goto('/?design=nova');
  const zoom = page.locator('[data-zoom]');
  await zoom.scrollIntoViewIfNeeded();
  await zoom.click();
  await expect(zoom).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.map')).toHaveClass(/is-zoomed/);
  const top = page.locator('[data-to-top]');
  await expect(top).toHaveClass(/is-shown/);
  await top.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
});
