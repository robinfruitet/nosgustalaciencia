// Secciones con URL propia (SEO). La experiencia sigue siendo una sola página:
// /nuestro-equipo muestra la página completa y baja hasta la sección «Nuestro equipo».
import type { Lang, Tr } from './index';

export type Section = { id: string; slug: Tr; title: Tr; description: Tr; hidden?: boolean };

const ALL_SECTIONS: Section[] = [
  {
    id: 'areas',
    slug: { es: 'areas', en: 'areas', fr: 'domaines' },
    title: { es: 'Nuestras áreas: biología, robótica y programación', en: 'Our areas: biology, robotics and programming', fr: 'Nos domaines : biologie, robotique et programmation' },
    description: {
      es: 'Talleres gratuitos de biología, robótica y programación para estudiantes de colegio en Bolivia.',
      en: 'Free biology, robotics and programming workshops for high school students in Bolivia.',
      fr: 'Des ateliers gratuits de biologie, robotique et programmation pour les lycéens en Bolivie.',
    },
  },
  {
    id: 'nosotras',
    slug: { es: 'nuestro-equipo', en: 'our-team', fr: 'notre-equipe' },
    title: { es: 'Nuestro equipo', en: 'Our team', fr: 'Notre équipe' },
    description: {
      es: 'Conoce a las fundadoras y a la directora de Nos gusta la Ciencia, programa voluntario de divulgación científica en Bolivia desde 2019.',
      en: 'Meet the founders and the director of Nos gusta la Ciencia, a volunteer science outreach program in Bolivia since 2019.',
      fr: 'Découvrez les fondatrices et la directrice de Nos gusta la Ciencia, programme bénévole de vulgarisation scientifique en Bolivie depuis 2019.',
    },
  },
  {
    id: 'mision',
    slug: { es: 'mision', en: 'mission', fr: 'mission' },
    title: { es: 'Nuestra misión', en: 'Our mission', fr: 'Notre mission' },
    description: {
      es: 'Despertar vocaciones científicas en jóvenes de Bolivia: descubre, elige, vuela y comparte.',
      en: 'Sparking science careers among young people in Bolivia: discover, choose, fly and share.',
      fr: 'Éveiller des vocations scientifiques chez les jeunes de Bolivie : découvrir, choisir, s’envoler et partager.',
    },
  },
  {
    id: 'proyectos',
    slug: { es: 'proyectos', en: 'projects', fr: 'projets' },
    title: { es: 'Proyectos de ciencia gratuitos', en: 'Free science projects', fr: 'Projets scientifiques gratuits' },
    description: {
      es: 'Cinco proyectos gratuitos para descubrir la ciencia: Club de Chicas Programadoras, ROBOweek, BIOweek, Ciencia en Ciudadela y Ciencia en Casa.',
      en: 'Five free projects to discover science: Club de Chicas Programadoras, ROBOweek, BIOweek, Ciencia en Ciudadela and Ciencia en Casa.',
      fr: 'Cinq projets gratuits pour découvrir la science : Club de Chicas Programadoras, ROBOweek, BIOweek, Ciencia en Ciudadela et Ciencia en Casa.',
    },
  },
  {
    id: 'mentores',
    slug: { es: 'mentores', en: 'mentors', fr: 'mentors' },
    title: { es: 'Mentores', en: 'Mentors', fr: 'Mentors' },
    description: {
      es: 'Estudiantes, científicos y profesionales que comparten su conocimiento con jóvenes de Bolivia.',
      en: 'Students, scientists and professionals who share their knowledge with young people in Bolivia.',
      fr: 'Des étudiants, scientifiques et professionnels qui partagent leurs connaissances avec les jeunes de Bolivie.',
    },
  },
  {
    id: 'impacto',
    slug: { es: 'impacto', en: 'impact', fr: 'impact' },
    title: { es: 'Nuestro impacto en Bolivia', en: 'Our impact in Bolivia', fr: 'Notre impact en Bolivie' },
    description: {
      es: 'Más de 3.300 estudiantes desde 2019, en La Paz, Cochabamba, Santa Cruz, Sucre y Tarija. 100 % gratuito.',
      en: 'More than 3,300 students since 2019 in La Paz, Cochabamba, Santa Cruz, Sucre and Tarija. 100% free.',
      fr: 'Plus de 3 300 élèves depuis 2019 à La Paz, Cochabamba, Santa Cruz, Sucre et Tarija. 100 % gratuit.',
    },
  },
  {
    id: 'testimonios',
    // Oculta hasta tener testimonios reales (el componente Testimonials.astro sigue listo)
    hidden: true,
    slug: { es: 'testimonios', en: 'testimonials', fr: 'temoignages' },
    title: { es: 'Testimonios', en: 'Testimonials', fr: 'Témoignages' },
    description: {
      es: 'Historias de exalumnos de Nos gusta la Ciencia: mentores, becas y carreras científicas.',
      en: 'Stories from Nos gusta la Ciencia alumni: mentors, scholarships and science careers.',
      fr: 'Des histoires d’anciens élèves de Nos gusta la Ciencia : mentors, bourses et carrières scientifiques.',
    },
  },
  {
    id: 'aliados',
    slug: { es: 'aliados', en: 'partners', fr: 'partenaires' },
    title: { es: 'Aliados', en: 'Partners', fr: 'Partenaires' },
    description: {
      es: 'Instituciones y organizaciones que apoyan a Nos gusta la Ciencia: Fondo de Mujeres Bolivia, WWF Bolivia, universidades y más.',
      en: 'Institutions and organizations supporting Nos gusta la Ciencia: Fondo de Mujeres Bolivia, WWF Bolivia, universities and more.',
      fr: 'Les institutions et organisations qui soutiennent Nos gusta la Ciencia : Fondo de Mujeres Bolivia, WWF Bolivia, universités et plus.',
    },
  },
  {
    id: 'apoyar',
    slug: { es: 'apoyanos', en: 'support-us', fr: 'soutenez-nous' },
    title: { es: 'Apóyanos', en: 'Support us', fr: 'Soutenez-nous' },
    description: {
      es: 'Empresas, científicos y voluntarios: súmate para llevar la ciencia más lejos en Bolivia.',
      en: 'Companies, scientists and volunteers: join us to take science further in Bolivia.',
      fr: 'Entreprises, scientifiques et bénévoles : aidez-nous à porter la science plus loin en Bolivie.',
    },
  },
];

/** Secciones visibles (las ocultas no tienen página, ni entrada en el menú ni en el sitemap). */
export const SECTIONS: Section[] = ALL_SECTIONS.filter((s) => !s.hidden);
/** ¿La sección se muestra en la página? */
export const isShown = (id: string) => SECTIONS.some((s) => s.id === id);

const prefix = (lang: Lang) => (lang === 'es' ? '/' : `/${lang}/`);
/** URL de una sección (o de la portada si id es 'inicio' o no existe). */
export function sectionPath(id: string, lang: Lang): string {
  const s = SECTIONS.find((x) => x.id === id);
  return s ? `${prefix(lang)}${s.slug[lang]}/` : prefix(lang);
}

/** URL de la ficha de un proyecto: /proyectos/<id>/, /en/projects/<id>/, /fr/projets/<id>/ */
export function projectPath(id: string, lang: Lang): string {
  return `${sectionPath('proyectos', lang)}${id}/`;
}
