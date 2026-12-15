import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Versiones en inglés y francés: mismo contenido traducido, accesible y sin desbordes.
const pages = [
  { path: '/en/', lang: 'en', title: /Nos gusta la Ciencia · STEM for all in Bolivia/, nav: 'Team', desc: /free biology/ },
  { path: '/fr/', lang: 'fr', title: /Nos gusta la Ciencia · STEM pour tous en Bolivie/, nav: 'Équipe', desc: /ateliers gratuits/ },
];

for (const p of pages) {
  test.describe(p.path, () => {
    test('idioma, título, descripción y menú traducidos', async ({ page }) => {
      await page.goto(p.path);
      await expect(page.locator('html')).toHaveAttribute('lang', p.lang);
      await expect(page).toHaveTitle(p.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', p.desc);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('#menu .links a').nth(1)).toHaveText(p.nav);
      await expect(page.locator(`link[rel="alternate"][hreflang="es"]`)).toHaveCount(1);
    });

    test('sin errores de accesibilidad ni desplazamiento horizontal', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(p.path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test('el selector de idioma lleva a cada versión', async ({ page }) => {
  await page.goto('/');
  // El selector lleva a la misma sección en el otro idioma (en el pie, la sección visible puede ser /impacto/)
  await page.locator('.footer a[hreflang="fr"]').click();
  await expect(page).toHaveURL(/\/fr\/([a-z-]+\/)?$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await page.locator('.footer a[hreflang="en"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
