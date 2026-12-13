// @ts-check
import { defineConfig } from 'astro/config';

// TODO: reemplazar por el dominio definitivo cuando esté elegido.
const SITE_URL = process.env.SITE_URL ?? 'https://nosgustalaciencia.org';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'always' },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en', 'fr'],
    routing: { prefixDefaultLocale: false },
  },
});
