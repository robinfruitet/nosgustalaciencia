# Nos gusta la Ciencia

Sitio web de **Nos gusta la Ciencia**, programa voluntario de divulgación científica fundado en 2019 por Solimar Colque y Daniela Ramírez: talleres gratuitos de biología, robótica y programación para estudiantes de 15 a 18 años en Santa Cruz, Cochabamba, La Paz, Sucre y Tarija (Bolivia).

## Tecnología

- [Astro](https://astro.build): sitio estático, sin JavaScript innecesario (solo el menú móvil).
- Imágenes optimizadas automáticamente (AVIF / WebP, tamaños responsivos).
- Tipografías autoalojadas (Lexend y Kalam), sin llamadas a Google Fonts.
- SEO: metadatos, Open Graph, datos estructurados (schema.org), `sitemap.xml` y `robots.txt`.
- Tests con Playwright + axe (accesibilidad WCAG 2.2 AA) en escritorio, tablet y móvil.

## Comandos

```bash
npm install          # instalar dependencias
npm run dev          # servidor de desarrollo en http://localhost:4321
npm run build        # generar el sitio en dist/
npx playwright install chromium   # una sola vez, para los tests
npm test             # tests (accesibilidad, responsive, enlaces, menú móvil)
```

## Editar el contenido

El contenido vive en `src/data/`:

| Archivo | Contenido |
| --- | --- |
| `site.json` | nombre, descripción, redes sociales, enlace de contacto |
| `projects.json` | proyectos (título, etiqueta, descripción) |
| `partners.json` | aliados e instituciones |
| `news.json` | noticias y próximos talleres (`date`, `title`, `summary`, `url` opcional) |
| `stats.json` | estudiantes por año (la cifra total se calcula sola) |

## Próximos pasos

- Fotos reales de talleres, proyectos y mentores.
- Página de mentores editable sin tocar código (CMS ligero).
- Formulario de contacto (empresa / científico / otro).
- Versiones en inglés y francés.
- Dominio definitivo (configurable con la variable `SITE_URL`).
