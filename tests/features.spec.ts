import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { FEATURES } from '../src/features';
import cities from '../src/data/cities.json' with { type: 'json' };

type Team = { name: string | null }[] | undefined;
const santaCruz = (cities as { name: string; team?: Team }[]).find((c) => c.name === 'Santa Cruz')!;
const named = (t: Team) => !!t?.some((m) => m.name);
const teamShown = (t: Team) => FEATURES.cityTeams && !!t?.length && (FEATURES.cityTeamsPlaceholders || named(t));

const axe = (page: import('@playwright/test').Page) =>
  new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();

// Fichas de proyecto: «Ver más» abre el panel, la URL cambia, Escape cierra y vuelve a /proyectos/
test('ficha de proyecto: se abre con «Ver más», tiene URL propia y se cierra con Escape', async ({ page }) => {
  test.skip(!FEATURES.projectSheets, 'fichas desactivadas en src/features.ts');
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
  test.skip(!FEATURES.projectSheets, 'fichas desactivadas en src/features.ts');
  await page.goto('/en/projects/bioweek/');
  await expect(page.locator('#ficha-bioweek')).toBeVisible();
  await expect(page).toHaveTitle(/^BIOweek · Nos gusta la Ciencia$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/en\/projects\/bioweek\/$/);
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute('href', /\/fr\/projets\/bioweek\/$/);
  await page.locator('#ficha-bioweek [data-sheet-close]').click();
  await expect(page.locator('#ficha-bioweek')).toBeHidden();
  await expect(page).toHaveURL(/\/en\/projects\/$/);
});

// Equipo por ciudad: el botón abre un panel (ventana en PC, panel que sube en móvil) que se cierra con ✕ y Escape
test('equipo de la ciudad: botón «Equipo en …» muestra a los directores y se cierra', async ({ page }) => {
  test.skip(!teamShown(santaCruz.team), 'Santa Cruz aún sin equipo con nombre (ver src/features.ts)');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/impacto/');
  await page.locator('#mapa').scrollIntoViewIfNeeded();
  const btn = page.locator('#map-card [data-card]:not([hidden]) [data-team-open]');
  await expect(btn).toHaveText(/Ver el equipo/);
  await expect(btn).toHaveAccessibleName(/Ver el equipo en/);
  await btn.click();
  const sheet = page.locator('dialog.team-sheet[open]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('.team li')).toHaveCount(santaCruz.team!.length);
  await expect(sheet).not.toContainText(/lorem|ipsum/i);
  const results = await axe(page);
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  await sheet.locator('[data-sheet-close]').click();
  await expect(sheet).toHaveCount(0);
  await expect(btn).toBeFocused();
  await btn.click();
  await expect(page.locator('dialog.team-sheet[open]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.team-sheet[open]')).toHaveCount(0);
});

// Testimonios: solo testimonios reales (tarjetas con foto en burbuja y etiqueta de perfil; sin lorem ipsum)
test('testimonios: testimonio real con foto, en ES/EN/FR, con página y en el sitemap', async ({ page, request }) => {
  await page.goto('/testimonios/');
  const sec = page.locator('#testimonios');
  await expect(sec).toBeVisible();
  await expect(sec).toContainText('Innovación Digital e Inteligencia Artificial');
  await expect(sec).not.toContainText(/lorem|ipsum/i);
  await expect(sec).toContainText('Nataly Sami Romero Janco');
  // Tres perfiles → filtros Todos / Alumnos / Mentores / Coordinadores, y el filtro deja solo el testimonio de esa categoría
  await expect(sec.locator('[data-filter]')).toHaveText(['Todos', 'Alumnos', 'Mentores', 'Coordinadores']);
  await sec.locator('[data-filter="coordinador"]').click();
  await expect(sec.locator('.track > li:visible')).toHaveCount(2);
  await expect(sec.locator('.track > li:visible .badge')).toHaveText(['Coordinadora', 'Coordinadora']);
  await sec.locator('[data-filter="all"]').click();
  // «Todos» muestra los 5 y las tarjetas no bloquean el deslizamiento horizontal (iPhone)
  await expect(sec.locator('.track > li:visible')).toHaveCount(6);
  expect(await sec.locator('.t-card').first().evaluate((e) => getComputedStyle(e).touchAction)).toBe('auto');
  await expect(sec.locator('.bubble img[alt*="taller de programación"]')).toHaveCount(1);
  await expect(sec.locator('.track > li').first()).toContainText('Nataly Sami Romero Janco');
  await page.goto('/en/testimonials/');
  await expect(page.locator('#testimonios')).toContainText('Digital Innovation and Artificial Intelligence');
  await page.goto('/fr/temoignages/');
  await expect(page.locator('#testimonios')).toContainText('innovation numérique et l’intelligence artificielle');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const u of ['/testimonios/', '/en/testimonials/', '/fr/temoignages/']) expect(sitemap).toContain(u);
});


// Contenido aún no listo (Robin, 14/12): oculto sin borrar los componentes
// Regla de Robin: nada inventado. Una ciudad sin ningún nombre real no muestra «Ver el equipo» (salvo cityTeamsPlaceholders)
test('equipos: el enlace solo aparece en las ciudades con nombres reales, sin lorem ipsum', async ({ page }) => {
  await page.goto('/');
  const shown = (cities as { team?: Team }[]).filter((c) => teamShown(c.team)).length;
  await expect(page.locator('[data-team-open]')).toHaveCount(shown);
  await expect(page.locator('dialog.team-sheet')).toHaveCount(shown);
  expect(await page.locator('dialog.team-sheet').allTextContents()).not.toContainEqual(expect.stringMatching(/lorem|ipsum/i));
});

test('equipo: Emily, directora nacional, con su foto (ES/EN/FR)', async ({ page }) => {
  for (const [url, role, alt] of [['/', 'Directora nacional', 'Retrato de Emily Zabaleta'], ['/en/', 'National Director', 'Portrait of Emily Zabaleta'], ['/fr/', 'Directrice nationale', 'Portrait d’Emily Zabaleta']]) {
    await page.goto(url);
    await expect(page.locator('#nosotras .cards > li')).toHaveCount(3);
    await expect(page.locator('#nosotras .cards > li').nth(2)).toContainText(role);
    await expect(page.locator(`#nosotras img[alt="${alt}"]`)).toHaveCount(1);
  }
});

test('fichas ocultas: sin «Ver más» ni URLs de fichas', async ({ page, request }) => {
  test.skip(FEATURES.projectSheets, 'interruptor activado');
  await page.goto('/');
  await expect(page.locator('#proyectos a.more')).toHaveCount(0);
  await expect(page.locator('dialog.project-sheet')).toHaveCount(0);
  expect((await request.get('/proyectos/roboweek/')).status()).toBe(404);
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('/proyectos/roboweek/');
});

// Fichas con los textos reales de Robin (15/12): «Ver más» en cada tarjeta (el botón «+» se quitó, Robin 15/12), sin lorem ni cifras/miniaturas inventadas
for (const vp of [{ name: 'PC', width: 1280, height: 800 }, { name: 'móvil', width: 390, height: 844 }]) {
  test(`«Ver más» abre la ficha con el texto real (${vp.name})`, async ({ page }) => {
    test.skip(!FEATURES.projectSheets, 'fichas desactivadas en src/features.ts');
    await page.setViewportSize(vp);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/proyectos/');
    await expect(page.locator('#proyectos a.plus')).toHaveCount(0);
    await expect(page.locator('#proyectos a.more')).toHaveCount(5);
    const more = page.locator('a.more[data-project-open="club-chicas-programadoras"]');
    await more.scrollIntoViewIfNeeded();
    await expect(more).toBeVisible();
    await more.click();
    const sheet = page.locator('#ficha-club-chicas-programadoras');
    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText('chicas de 14 a 18 años');
    await expect(sheet).toContainText('defienden un proyecto tecnológico');
    await expect(sheet).not.toContainText(/lorem|ipsum/i);
    await expect(sheet.locator('.ps-figs, .ps-gallery')).toHaveCount(0);
  });
}

test('fichas traducidas en EN y FR y presentes en el sitemap', async ({ page, request }) => {
  test.skip(!FEATURES.projectSheets, 'fichas desactivadas en src/features.ts');
  await page.goto('/en/projects/ciencia-en-ciudadela/');
  await expect(page.locator('#ficha-ciencia-en-ciudadela')).toContainText("very first project");
  await page.goto('/fr/projets/ciencia-en-casa/');
  await expect(page.locator('#ficha-ciencia-en-casa')).toContainText('jury en ligne');
  const xml = await (await request.get('/sitemap.xml')).text();
  for (const u of ['/proyectos/roboweek/', '/en/projects/bioweek/', '/fr/projets/club-chicas-programadoras/']) expect(xml).toContain(u);
});
