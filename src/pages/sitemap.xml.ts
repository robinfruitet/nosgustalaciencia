// sitemap.xml con todas las URLs (portada + secciones) en los tres idiomas, con sus equivalentes hreflang.
import type { APIRoute } from 'astro';
import { LOCALES } from '../i18n';
import { SECTIONS, sectionPath } from '../i18n/sections';

export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(p, site).toString();
  const ids = ['inicio', ...SECTIONS.map((s) => s.id)];
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = ids.flatMap((id) =>
    LOCALES.map((lang) => {
      const alts = LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(sectionPath(id, l))}"/>`).join('\n');
      return `  <url>
    <loc>${abs(sectionPath(id, lang))}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${id === 'inicio' ? '1.0' : '0.8'}</priority>
${alts}
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(sectionPath(id, 'es'))}"/>
  </url>`;
    }),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
