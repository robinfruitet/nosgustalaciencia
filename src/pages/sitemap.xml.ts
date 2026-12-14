// sitemap.xml con todas las URLs (portada + secciones + fichas de proyecto) en los tres idiomas, con sus equivalentes hreflang.
import type { APIRoute } from 'astro';
import { LOCALES, type Lang } from '../i18n';
import { SECTIONS, sectionPath, projectPath } from '../i18n/sections';
import projects from '../data/projects.json';
import { FEATURES } from '../features';

export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(p, site).toString();
  const pages: { path: (l: Lang) => string; priority: string }[] = [
    { path: (l) => sectionPath('inicio', l), priority: '1.0' },
    ...SECTIONS.map((s) => ({ path: (l: Lang) => sectionPath(s.id, l), priority: '0.8' })),
    ...(FEATURES.projectSheets ? projects : []).map((p) => ({ path: (l: Lang) => projectPath(p.id, l), priority: '0.7' })),
  ];
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = pages.flatMap((pg) =>
    LOCALES.map((lang) => {
      const alts = LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(pg.path(l))}"/>`).join('\n');
      return `  <url>
    <loc>${abs(pg.path(lang))}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${pg.priority}</priority>
${alts}
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(pg.path('es'))}"/>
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
