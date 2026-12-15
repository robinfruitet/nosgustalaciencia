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

// Vista previa al compartir el enlace (WhatsApp, Facebook, X…): imagen 1200x630 con logo + nombre, por idioma
for (const lang of ['es', 'en', 'fr'] as const) {
  test(`vista previa al compartir (${lang}): Open Graph + Twitter con imagen propia`, async ({ page, request }) => {
    await page.goto(lang === 'es' ? '/' : `/${lang}/`);
    const meta = (sel: string) => page.locator(`meta[${sel}]`).getAttribute('content');
    const img = await meta(`property="og:image"`);
    expect(img).toMatch(new RegExp(`/og/nos-gusta-la-ciencia-${lang}-v2\\.png$`));
    expect(await meta('name="twitter:image"')).toBe(img);
    expect(await meta('name="twitter:card"')).toBe('summary_large_image');
    expect(await meta('property="og:image:width"')).toBe('1200');
    expect(await meta('property="og:image:height"')).toBe('630');
    expect(await meta('property="og:image:alt"')).toContain('Nos Gusta La Ciencia');
    const tag = { es: 'STEM para todos en Bolivia', en: 'STEM for all in Bolivia', fr: 'STEM pour tous en Bolivie' }[lang];
    expect(await meta('property="og:title"')).toBe(`Nos Gusta La Ciencia · ${tag}`);
    expect(await meta('name="twitter:title"')).toContain('Nos Gusta La Ciencia');
    expect(await meta('property="og:description"')).toBeTruthy();
    const res = await request.get(new URL(img!).pathname);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('image/png');
  });
}
