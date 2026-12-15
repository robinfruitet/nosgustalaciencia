// Formularios de contacto por perfil («Súmate»): campos y validación compartidos
// entre el navegador (src/components/ContactForms.astro) y la función de Vercel (api/contact.js).

export const PROFILES = ['empresa', 'cientifico', 'otro'];
export const CITIES = ['santa-cruz', 'cochabamba', 'la-paz', 'sucre', 'tarija', 'todas', 'otra'];

/** Campos por perfil. `required` = obligatorio; `options` = valores permitidos (select, casillas, radios). */
export const FIELDS = {
  empresa: [
    { name: 'name', type: 'text', required: true, max: 120, autocomplete: 'name' },
    { name: 'email', type: 'email', required: true, max: 160, autocomplete: 'email' },
    { name: 'org', type: 'text', required: true, max: 160, autocomplete: 'organization' },
    { name: 'position', type: 'text', max: 120, autocomplete: 'organization-title' },
    { name: 'phone', type: 'tel', max: 40, autocomplete: 'tel' },
    { name: 'support', type: 'checkbox', options: ['funding', 'materials', 'venue', 'volunteering', 'other'] },
    { name: 'city', type: 'select', options: CITIES },
    { name: 'message', type: 'textarea', max: 3000 },
  ],
  cientifico: [
    { name: 'name', type: 'text', required: true, max: 120, autocomplete: 'name' },
    { name: 'email', type: 'email', required: true, max: 160, autocomplete: 'email' },
    { name: 'field', type: 'text', required: true, max: 160 },
    { name: 'org', type: 'text', max: 160, autocomplete: 'organization' },
    { name: 'participation', type: 'checkbox', options: ['talk', 'workshop', 'mentoring', 'other'] },
    { name: 'mode', type: 'radio', options: ['inperson', 'online', 'both'] },
    { name: 'city', type: 'select', options: CITIES },
    { name: 'link', type: 'url', max: 300, autocomplete: 'url' },
    { name: 'message', type: 'textarea', max: 3000 },
  ],
  otro: [
    { name: 'name', type: 'text', required: true, max: 120, autocomplete: 'name' },
    { name: 'email', type: 'email', required: true, max: 160, autocomplete: 'email' },
    { name: 'topic', type: 'select', required: true, options: ['school', 'volunteer', 'press', 'student', 'other'] },
    { name: 'city', type: 'select', options: CITIES },
    { name: 'message', type: 'textarea', required: true, max: 3000 },
  ],
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Valida un envío. Devuelve { ok: true, data } con los valores limpios,
 * o { ok: false, errors: { campo: 'required' | 'email' | 'url' | 'too_long' | 'invalid' } }.
 */
export function validateContact(input) {
  const profile = input?.profile;
  if (!PROFILES.includes(profile)) return { ok: false, errors: { profile: 'invalid' } };
  const errors = {};
  const data = { profile };
  for (const f of FIELDS[profile]) {
    let v = input[f.name];
    if (f.type === 'checkbox') {
      const list = (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).map(String);
      if (list.some((x) => !f.options.includes(x))) errors[f.name] = 'invalid';
      data[f.name] = [...new Set(list)];
      if (f.required && !list.length) errors[f.name] = 'required';
      continue;
    }
    v = typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim();
    if (!v) { if (f.required) errors[f.name] = 'required'; data[f.name] = ''; continue; }
    if (f.max && v.length > f.max) errors[f.name] = 'too_long';
    else if (f.options && !f.options.includes(v)) errors[f.name] = 'invalid';
    else if (f.type === 'email' && !EMAIL.test(v)) errors[f.name] = 'email';
    else if (f.type === 'url' && !/^https?:\/\/\S+\.\S+/i.test(v)) errors[f.name] = 'url';
    data[f.name] = v;
  }
  data.lang = ['es', 'en', 'fr'].includes(input.lang) ? input.lang : 'es';
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

/** Un campo trampa (invisible para las personas) que solo rellenan los robots. */
export const HONEYPOT = 'website';
