// Idiomas del sitio. El español es el idioma por defecto (sin prefijo en la URL);
// inglés y francés viven en /en/ y /fr/. Cada texto existe en los tres idiomas.
export const LOCALES = ['es', 'en', 'fr'] as const;
export type Lang = (typeof LOCALES)[number];
export type Tr<T = string> = Record<Lang, T>;

export const LANG_NAMES: Tr = { es: 'Español', en: 'English', fr: 'Français' };
export const OG_LOCALE: Tr = { es: 'es_BO', en: 'en_US', fr: 'fr_FR' };

export function getLang(astro: { currentLocale?: string }): Lang {
  const l = astro.currentLocale as Lang | undefined;
  return l && (LOCALES as readonly string[]).includes(l) ? l : 'es';
}

/** Devuelve el valor en el idioma pedido si `v` es { es, en, fr }; si es un texto simple, lo devuelve tal cual. */
export function tr<T>(v: T | Tr<T>, lang: Lang): T {
  if (v && typeof v === 'object' && !Array.isArray(v) && 'es' in (v as object)) {
    const o = v as Tr<T>;
    return o[lang] ?? o.es;
  }
  return v as T;
}

export const homePath = (lang: Lang) => (lang === 'es' ? '/' : `/${lang}/`);

/** Separador de miles: 3.300 (es), 3,300 (en), 3 300 (fr). */
export const THOUSANDS: Tr = { es: '.', en: ',', fr: ' ' };
export const fmtNumber = (n: number, lang: Lang) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS[lang]);

/** Textos generales del sitio (metadatos, pie de página, etc.). */
export const SITE: Tr<{ tagline: string; country: string; short: string; description: string; skip: string; videoTitle: string }> = {
  es: {
    tagline: 'STEM para todos en Bolivia',
    /** Palabra destacada con los colores de la bandera en el título del inicio. */
    country: 'Bolivia',
    short: 'STEM para todos',
    description: 'Desde 2019, acercamos la ciencia y la tecnología a jóvenes de Bolivia con talleres gratuitos de biología, robótica y programación para estudiantes de colegio.',
    skip: 'Saltar al contenido',
    videoTitle: 'Video de Nos gusta la Ciencia',
  },
  en: {
    tagline: 'STEM for all in Bolivia',
    /** Palabra destacada con los colores de la bandera en el título del inicio. */
    country: 'Bolivia',
    short: 'STEM for all',
    description: 'Since 2019, we have been bringing science and technology closer to young people in Bolivia through free biology, robotics and programming workshops for high school students.',
    skip: 'Skip to content',
    videoTitle: 'Nos gusta la Ciencia video',
  },
  fr: {
    tagline: 'STEM pour tous en Bolivie',
    /** Palabra destacada con los colores de la bandera en el título del inicio. */
    country: 'Bolivie',
    short: 'STEM pour tous',
    description: 'Depuis 2019, nous rapprochons la science et la technologie des jeunes de Bolivie grâce à des ateliers gratuits de biologie, de robotique et de programmation pour les lycéens.',
    skip: 'Aller au contenu',
    videoTitle: 'Vidéo de Nos gusta la Ciencia',
  },
};
