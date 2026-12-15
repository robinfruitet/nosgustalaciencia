// Textos de los formularios de contacto (ES/EN/FR). El correo que recibe el equipo usa siempre el español.
const cities = {
  es: { 'santa-cruz': 'Santa Cruz', cochabamba: 'Cochabamba', 'la-paz': 'La Paz', sucre: 'Sucre', tarija: 'Tarija', todas: 'En todas las ciudades', otra: 'Otra ciudad o país' },
  en: { 'santa-cruz': 'Santa Cruz', cochabamba: 'Cochabamba', 'la-paz': 'La Paz', sucre: 'Sucre', tarija: 'Tarija', todas: 'In every city', otra: 'Another city or country' },
  fr: { 'santa-cruz': 'Santa Cruz', cochabamba: 'Cochabamba', 'la-paz': 'La Paz', sucre: 'Sucre', tarija: 'Tarija', todas: 'Dans toutes les villes', otra: 'Une autre ville ou un autre pays' },
};

export const CONTACT_T = {
  es: {
    profiles: {
      empresa: { title: 'Soy una empresa', intro: 'Cuéntanos cómo te gustaría apoyar los talleres gratuitos.' },
      cientifico: { title: 'Soy científico/a', intro: 'Comparte tu experiencia con jóvenes que sueñan con la ciencia: una charla, un taller o una mentoría.' },
      otro: { title: 'Otro motivo', intro: '¿Un colegio, un medio, ganas de ser voluntario/a? Escríbenos.' },
    },
    labels: {
      name: 'Nombre y apellido', email: 'Correo electrónico', org: { empresa: 'Empresa o institución', cientifico: 'Universidad, centro o empresa' },
      position: 'Tu cargo', phone: 'Teléfono o WhatsApp', support: '¿Cómo te gustaría apoyar?', city: '¿En qué ciudad?',
      message: { empresa: 'Mensaje', cientifico: 'Cuéntanos un poco sobre ti', otro: 'Tu mensaje' },
      field: 'Área o especialidad', participation: '¿Cómo te gustaría participar?', mode: 'Modalidad', link: 'LinkedIn o página web', topic: 'Motivo',
    },
    hints: {
      field: 'Ej.: biotecnología, ingeniería de software, medicina…', link: 'Empieza por https://', phone: 'Con el código del país, ej.: +591 …',
    },
    options: {
      support: { funding: 'Financiar talleres o becas', materials: 'Donar materiales o equipos', venue: 'Prestar un espacio o laboratorio', volunteering: 'Voluntariado de nuestro equipo', other: 'Otra forma' },
      participation: { talk: 'Dar una conferencia', workshop: 'Dar un taller práctico', mentoring: 'Ser mentor/a', other: 'Otra idea' },
      mode: { inperson: 'Presencial', online: 'Virtual', both: 'Ambas' },
      topic: { school: 'Soy de un colegio y queremos un taller', volunteer: 'Quiero ser voluntario/a', press: 'Prensa o medios', student: 'Soy estudiante y quiero participar', other: 'Otro' },
      city: cities.es,
    },
    choose: 'Elige una opción', optional: 'opcional', requiredNote: 'Los campos con * son obligatorios.',
    privacy: 'Solo usamos tus datos para responderte. No los compartimos con nadie.',
    send: 'Enviar mensaje', sending: 'Enviando…', replyNote: 'Te respondemos en pocos días.', close: 'Cerrar',
    errors: {
      required: 'Este campo es obligatorio.', email: 'Escribe un correo válido, ej.: nombre@correo.com.', url: 'Escribe un enlace válido que empiece por https://.',
      too_long: 'Este texto es demasiado largo.', invalid: 'Elige una opción de la lista.', summary: 'Revisa los campos marcados para poder enviar el formulario.',
    },
    success: { title: '¡Gracias! Mensaje enviado.', text: 'Lo recibimos y te responderemos a tu correo en los próximos días.', again: 'Cerrar' },
    failure: 'No pudimos enviar tu mensaje. Inténtalo de nuevo en unos minutos o escríbenos por',
  },
  en: {
    profiles: {
      empresa: { title: "I'm a company", intro: "Tell us how you'd like to support our free workshops." },
      cientifico: { title: "I'm a scientist", intro: 'Share your experience with young people who dream of science: a talk, a workshop or mentoring.' },
      otro: { title: 'Something else', intro: 'A school, the press, want to volunteer? Write to us.' },
    },
    labels: {
      name: 'Full name', email: 'Email', org: { empresa: 'Company or institution', cientifico: 'University, institute or company' },
      position: 'Your position', phone: 'Phone or WhatsApp', support: 'How would you like to help?', city: 'Which city?',
      message: { empresa: 'Message', cientifico: 'Tell us a little about yourself', otro: 'Your message' },
      field: 'Field or specialty', participation: 'How would you like to take part?', mode: 'Format', link: 'LinkedIn or website', topic: 'Reason',
    },
    hints: {
      field: 'E.g. biotechnology, software engineering, medicine…', link: 'Starts with https://', phone: 'Include the country code, e.g. +591 …',
    },
    options: {
      support: { funding: 'Fund workshops or scholarships', materials: 'Donate materials or equipment', venue: 'Lend a space or a lab', volunteering: 'Volunteering by our team', other: 'Another way' },
      participation: { talk: 'Give a talk', workshop: 'Run a hands-on workshop', mentoring: 'Be a mentor', other: 'Another idea' },
      mode: { inperson: 'In person', online: 'Online', both: 'Both' },
      topic: { school: "I'm from a school and we'd like a workshop", volunteer: "I'd like to volunteer", press: 'Press or media', student: "I'm a student and want to take part", other: 'Other' },
      city: cities.en,
    },
    choose: 'Choose an option', optional: 'optional', requiredNote: 'Fields marked * are required.',
    privacy: 'We only use your details to reply to you. We never share them.',
    send: 'Send message', sending: 'Sending…', replyNote: "We'll get back to you within a few days.", close: 'Close',
    errors: {
      required: 'This field is required.', email: 'Enter a valid email, e.g. name@example.com.', url: 'Enter a valid link starting with https://.',
      too_long: 'This text is too long.', invalid: 'Choose an option from the list.', summary: 'Please check the highlighted fields to send the form.',
    },
    success: { title: 'Thank you! Message sent.', text: "We've received it and will reply to your email within the next few days.", again: 'Close' },
    failure: "We couldn't send your message. Please try again in a few minutes or write to us on",
  },
  fr: {
    profiles: {
      empresa: { title: 'Je suis une entreprise', intro: 'Dites-nous comment vous aimeriez soutenir nos ateliers gratuits.' },
      cientifico: { title: 'Je suis scientifique', intro: 'Partagez votre expérience avec des jeunes qui rêvent de science : une conférence, un atelier ou du mentorat.' },
      otro: { title: 'Autre motif', intro: 'Un établissement scolaire, un média, envie de devenir bénévole ? Écrivez-nous.' },
    },
    labels: {
      name: 'Prénom et nom', email: 'Adresse e-mail', org: { empresa: 'Entreprise ou institution', cientifico: 'Université, centre ou entreprise' },
      position: 'Votre fonction', phone: 'Téléphone ou WhatsApp', support: 'Comment aimeriez-vous nous soutenir ?', city: 'Dans quelle ville ?',
      message: { empresa: 'Message', cientifico: 'Parlez-nous un peu de vous', otro: 'Votre message' },
      field: 'Domaine ou spécialité', participation: 'Comment aimeriez-vous participer ?', mode: 'Format', link: 'LinkedIn ou site web', topic: 'Motif',
    },
    hints: {
      field: 'Ex. : biotechnologie, génie logiciel, médecine…', link: 'Commence par https://', phone: 'Avec l’indicatif du pays, ex. : +591 …',
    },
    options: {
      support: { funding: 'Financer des ateliers ou des bourses', materials: 'Donner du matériel ou des équipements', venue: 'Prêter un espace ou un laboratoire', volunteering: 'Bénévolat de notre équipe', other: 'Autre façon' },
      participation: { talk: 'Donner une conférence', workshop: 'Animer un atelier pratique', mentoring: 'Devenir mentor', other: 'Autre idée' },
      mode: { inperson: 'En présentiel', online: 'En ligne', both: 'Les deux' },
      topic: { school: 'Je représente un établissement et nous voulons un atelier', volunteer: 'Je veux devenir bénévole', press: 'Presse ou médias', student: 'Je suis élève et je veux participer', other: 'Autre' },
      city: cities.fr,
    },
    choose: 'Choisissez une option', optional: 'facultatif', requiredNote: 'Les champs marqués * sont obligatoires.',
    privacy: 'Nous utilisons vos données uniquement pour vous répondre. Nous ne les partageons avec personne.',
    send: 'Envoyer le message', sending: 'Envoi…', replyNote: 'Nous vous répondons sous quelques jours.', close: 'Fermer',
    errors: {
      required: 'Ce champ est obligatoire.', email: 'Saisissez une adresse valide, ex. : nom@exemple.com.', url: 'Saisissez un lien valide commençant par https://.',
      too_long: 'Ce texte est trop long.', invalid: 'Choisissez une option dans la liste.', summary: 'Vérifiez les champs signalés pour envoyer le formulaire.',
    },
    success: { title: 'Merci ! Message envoyé.', text: 'Nous l’avons bien reçu et vous répondrons par e-mail dans les prochains jours.', again: 'Fermer' },
    failure: 'Nous n’avons pas pu envoyer votre message. Réessayez dans quelques minutes ou écrivez-nous sur',
  },
};

/** Libellé d'un champ (certains changent selon le profil). */
export const labelOf = (lang, name, profile) => {
  const l = CONTACT_T[lang].labels[name];
  return typeof l === 'object' ? l[profile] : l;
};
