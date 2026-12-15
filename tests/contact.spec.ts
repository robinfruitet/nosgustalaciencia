import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { validateContact } from '../src/lib/contact-core.js';
import handler, { buildEmail } from '../api/contact.js';

const axe = (page: import('@playwright/test').Page) =>
  new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();

test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); });

test('«Soy una empresa» abre su formulario (no Instagram), valida y se envía', async ({ page }) => {
  let sent: any = null;
  await page.route('**/api/contact', async (route) => { sent = route.request().postDataJSON(); await route.fulfill({ json: { ok: true } }); });
  await page.goto('/apoyanos/');
  await page.getByRole('button', { name: 'Soy una empresa' }).click();
  const dlg = page.getByRole('dialog', { name: 'Soy una empresa' });
  await expect(dlg).toBeVisible();
  expect((await axe(page)).violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);

  // Envío vacío: mensajes de error y foco en el primer campo con error
  await dlg.getByRole('button', { name: 'Enviar' }).click();
  await expect(dlg.getByRole('alert').first()).toContainText('Revisa los campos');
  const name = dlg.getByLabel('Nombre y apellido');
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(name).toHaveAccessibleDescription('Este campo es obligatorio.');
  await expect(dlg.getByRole('group', { name: '¿Cómo te gustaría apoyar?' })).toContainText('Este campo es obligatorio.');
  await expect(dlg.getByText('Te respondemos en pocos días.')).toBeVisible();

  await name.fill('Ana Pérez');
  await dlg.getByLabel('Correo electrónico').fill('ana@');
  await dlg.getByLabel('Empresa o institución').fill('Laboratorios Andes');
  await dlg.getByRole('checkbox', { name: 'Donar materiales o equipos' }).check();
  await dlg.getByRole('button', { name: 'Enviar' }).click();
  await expect(dlg.getByLabel('Correo electrónico')).toHaveAccessibleDescription(/correo válido/);
  await dlg.getByLabel('Correo electrónico').fill('ana@andes.bo');
  await dlg.getByRole('button', { name: 'Enviar' }).click();

  await expect(dlg.getByRole('heading', { name: '¡Gracias! Mensaje enviado.' })).toBeVisible();
  expect(sent).toMatchObject({ profile: 'empresa', lang: 'es', name: 'Ana Pérez', email: 'ana@andes.bo', org: 'Laboratorios Andes', support: ['materials'] });
  expect(Object.keys(sent).sort()).toEqual(['email', 'lang', 'message', 'name', 'org', 'profile', 'support', 'website']);
  await dlg.getByRole('button', { name: 'Cerrar' }).first().click();
  await expect(dlg).toBeHidden();
  await expect(page.getByRole('button', { name: 'Soy una empresa' })).toBeFocused();
});

test('científico/a: campos propios; si el envío falla se ofrece Instagram', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.fulfill({ status: 503, json: { ok: false, error: 'not_configured' } }));
  await page.goto('/apoyanos/');
  await page.getByRole('button', { name: 'Soy científico/a' }).click();
  const dlg = page.getByRole('dialog', { name: 'Soy científico/a' });
  await expect(dlg.getByLabel('Área o especialidad')).toBeVisible();
  await expect(dlg.getByRole('group', { name: '¿Cómo te gustaría participar?' })).toBeVisible();
  await dlg.getByLabel('Nombre y apellido').fill('Luis Mamani');
  await dlg.getByLabel('Correo electrónico').fill('luis@umsa.bo');
  await dlg.getByLabel('Área o especialidad').fill('Biotecnología');
  await dlg.getByRole('checkbox', { name: 'Dar una conferencia' }).check();
  await dlg.getByRole('radio', { name: 'Virtual' }).check();
  await dlg.getByRole('button', { name: 'Enviar' }).click();
  await expect(dlg.getByRole('alert').filter({ hasText: 'No pudimos enviar' })).toBeVisible();
  await expect(dlg.getByRole('link', { name: 'Instagram' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
});

test('formularios traducidos (EN y FR)', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('button', { name: 'Something else' }).click();
  await expect(page.getByRole('dialog', { name: 'Something else' }).getByLabel('Reason')).toBeVisible();
  await page.goto('/fr/');
  await page.getByRole('button', { name: 'Je suis une entreprise' }).click();
  await expect(page.getByRole('dialog', { name: 'Je suis une entreprise' }).getByLabel('Entreprise ou institution')).toBeVisible();
});

test.describe('validación y función /api/contact', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'sin navegador: una vez basta'));

  test('validateContact', () => {
    expect(validateContact({ profile: 'x' }).ok).toBe(false);
    expect(validateContact({ profile: 'otro', name: 'A', email: 'a@b.co', topic: 'press', message: 'Hola' })).toEqual({ ok: true, data: { profile: 'otro', name: 'A', email: 'a@b.co', topic: 'press', message: 'Hola', lang: 'es' } });
    const r = validateContact({ profile: 'cientifico', name: 'A', email: 'a@b.co', field: 'x', participation: ['hack'], link: 'www' });
    expect(r).toMatchObject({ ok: false, errors: { participation: 'invalid', link: 'url' } });
    expect(validateContact({ profile: 'empresa', name: 'x'.repeat(200), email: 'a@b.co', org: 'O', support: ['funding'] })).toMatchObject({ errors: { name: 'too_long' } });
    expect(validateContact({ profile: 'empresa', name: 'A', email: 'a@b.co', org: 'O' })).toMatchObject({ errors: { support: 'required' } });
  });

  test('correo en español, en texto simple (sin HTML) y con un asunto personal', () => {
    const mail: any = buildEmail({ profile: 'empresa', name: 'Ana\nPérez', email: 'a@b.co', org: 'Andes', support: ['funding', 'venue'], message: '', lang: 'fr' });
    expect(mail.subject).toBe('Nuevo mensaje de Ana Pérez (Andes) – Empresa');
    expect(mail.html).toBeUndefined();
    expect(mail.text).toContain('¿Cómo te gustaría apoyar?: Financiar talleres o becas, Prestar un espacio o laboratorio');
    expect(mail.text).toContain('Idioma del formulario: FR');
    expect(mail.text).not.toMatch(/https?:/);
  });

  const call = async (method: string, body?: unknown) => {
    const res: any = { headers: {} as Record<string, string>, statusCode: 0, out: '', setHeader(k: string, v: string) { this.headers[k] = v; }, end(s: string) { this.out = s; } };
    await handler({ method, body } as any, res);
    return { status: res.statusCode, json: JSON.parse(res.out) };
  };
  test('handler: método, robots, validación, configuración y envío', async () => {
    expect((await call('GET')).status).toBe(405);
    expect(await call('POST', { website: 'spam', profile: 'otro' })).toEqual({ status: 200, json: { ok: true } });
    expect((await call('POST', { profile: 'otro' })).status).toBe(422);
    const ok = { profile: 'otro', name: 'A', email: 'a@b.co', topic: 'school', message: 'Hola' };
    delete process.env.RESEND_API_KEY;
    expect((await call('POST', ok)).json.error).toBe('not_configured');
    process.env.RESEND_API_KEY = 're_test'; process.env.CONTACT_TO = 'equipo@example.org';
    const real = globalThis.fetch;
    let req: any;
    globalThis.fetch = (async (url: string, init: any) => { req = { url, ...init, body: JSON.parse(init.body) }; return new Response('{"id":"1"}'); }) as any;
    try {
      expect(await call('POST', ok)).toEqual({ status: 200, json: { ok: true } });
      expect(req.url).toBe('https://api.resend.com/emails');
      expect(req.body).toMatchObject({ to: ['equipo@example.org'], reply_to: 'a@b.co', from: 'Nos gusta la Ciencia <onboarding@resend.dev>' });
      // Con el dominio de la integración de Resend: remitente propio; si Resend lo rechaza, se reintenta con onboarding@resend.dev
      process.env.RESEND_EMAIL_DOMAIN = 'example.org';
      const froms: string[] = [];
      globalThis.fetch = (async (_u: string, init: any) => { const f = JSON.parse(init.body).from; froms.push(f); return new Response('{}', { status: f.includes('example.org') ? 403 : 200 }); }) as any;
      expect(await call('POST', ok)).toEqual({ status: 200, json: { ok: true } });
      expect(froms).toEqual(['Nos gusta la Ciencia <formulario@example.org>', 'Nos gusta la Ciencia <onboarding@resend.dev>']);
    } finally { globalThis.fetch = real; delete process.env.RESEND_API_KEY; delete process.env.CONTACT_TO; delete process.env.RESEND_EMAIL_DOMAIN; }
  });
});
