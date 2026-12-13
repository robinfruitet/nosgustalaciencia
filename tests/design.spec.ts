import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Diseño único (Nova): accesible y sin desbordes en los tres idiomas, en móvil y escritorio.
for (const path of ['/', '/en/', '/fr/']) {
  for (const width of [1280, 390]) {
    test(`${path} ${width}px: accesible y sin desbordes`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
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

test('al bajar por el mapa se viaja de ciudad en ciudad', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const track = page.locator('[data-map-track]');
  const { top, run } = await track.evaluate((t) => ({ top: t.getBoundingClientRect().top + scrollY, run: t.offsetHeight - document.querySelector<HTMLElement>('[data-map]')!.offsetHeight }));
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + run * 0.9));
  await expect(page.locator('[data-city]').last()).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(top + run * 0.1));
  await expect(page.locator('[data-city]').first()).toHaveAttribute('aria-pressed', 'true');
});

test('el botón «volver arriba» aparece y sube al inicio', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 3000));
  const top = page.locator('[data-to-top]');
  await expect(top).toHaveClass(/is-shown/);
  await top.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
});

test('un clic en una ciudad sincroniza el scroll: al seguir bajando no salta a otra ciudad', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto('/');
  const top = await page.locator('[data-map-track]').evaluate((t) => t.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => window.scrollTo(0, y), top + 40);
  const sucre = page.getByRole('button', { name: 'Sucre', exact: true });
  await sucre.click();
  await expect(sucre).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(1600);
  await page.mouse.wheel(0, 40);
  await page.waitForTimeout(400);
  await expect(sucre).toHaveAttribute('aria-pressed', 'true');
  // el escenario sigue fijado bajo la cabecera
  expect(Math.round(await page.locator('[data-map]').evaluate((el) => el.getBoundingClientRect().top))).toBe(96);
});

test('el menú sigue la sección visible al hacer scroll (escritorio)', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'en móvil el menú está plegado');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await expect(page.locator('.links a[data-to="inicio"]')).toHaveAttribute('aria-current', 'location');
  await page.evaluate(() => { const el = document.getElementById('impacto')!; window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 100); });
  await expect(page.locator('.links a[data-to="impacto"]')).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('.links a[aria-current]')).toHaveCount(1);
  await page.evaluate(() => { const el = document.getElementById('proyectos')!; window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 100); });
  await expect(page.locator('.links a[data-to="proyectos"]')).toHaveAttribute('aria-current', 'location');
});

test('mapa: el panel de la ciudad se ve entero en escritorios bajos (zoom 110–150 %)', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'solo escritorio');
  for (const [w, h] of [[1280, 700], [1152, 640], [960, 600], [1280, 520]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    await page.evaluate(() => { const el = document.querySelector('[data-map-track]')!; window.scrollTo(0, el.getBoundingClientRect().top + scrollY); });
    for (let i = 0; i < 5; i++) {
      await page.locator('[data-map] .pin').nth(i).click();
      await page.waitForTimeout(900);
      const over = await page.evaluate(() => {
        const wrap = document.querySelector('.map-wrap')!.getBoundingClientRect();
        const city = [...document.querySelectorAll<HTMLElement>('.card .city')].find((x) => !x.hidden)!.getBoundingClientRect();
        return city.bottom - wrap.bottom;
      });
      expect(over, `${w}x${h} ciudad ${i}`).toBeLessThanOrEqual(0);
    }
  }
});
