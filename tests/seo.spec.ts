import { test, expect } from '@playwright/test';
import { FEATURES } from '../src/features';

// SEO: cada sección tiene su URL (una sola página que baja hasta la sección), con metadatos propios.
const cases = [
  { url: '/nuestro-equipo/', id: 'nosotras', lang: 'es', fr: '/fr/notre-equipe/' },
  { url: '/en/projects/', id: 'proyectos', lang: 'en', fr: '/fr/projets/' },
  { url: '/fr/impact/', id: 'impacto', lang: 'fr', fr: '/fr/impact/' },
];

for (const c of cases) {
  test(`${c.url}: metadatos propios y baja a la sección`, async ({ page }) => {
    await page.goto(c.url);
    await expect(page.locator('html')).toHaveAttribute('lang', c.lang);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${c.url.replace(/\//g, '\\/')}$`));
    await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute('href', new RegExp(`${c.fr.replace(/\//g, '\\/')}$`));
    const title = await page.title();
    expect(title).toContain('Nos gusta la Ciencia');
    expect(title.length).toBeLessThan(80);
    const top = await page.evaluate((id) => document.getElementById(id)!.getBoundingClientRect().top, c.id);
    expect(Math.abs(top)).toBeLessThan(120);
  });
}

test('el menú usa URLs reales y la dirección sigue al scroll', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'en móvil el menú está plegado');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await page.locator('.links a[data-to="impacto"]').click();
  await expect(page).toHaveURL(/\/impacto\/$/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page).toHaveURL(/\/$/);
});

test('sitemap.xml lista todas las URLs con sus equivalentes', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  expect((xml.match(/<loc>/g) ?? []).length).toBe(FEATURES.projectSheets ? 45 : 30);
  expect(xml).toContain('/en/our-team/</loc>');
  expect(xml).toContain('hreflang="x-default"');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: ');
});
