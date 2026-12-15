// Función de Vercel: recibe los formularios de «Súmate» y los envía por correo con Resend.
// Variables de entorno (Vercel → Settings → Environment Variables):
//   RESEND_API_KEY  clave de Resend (la integración de Resend en Vercel la añade sola)
//   CONTACT_TO      correo(s) del equipo que recibe los mensajes, separados por comas
//   CONTACT_FROM    opcional; si no, formulario@RESEND_EMAIL_DOMAIN (dominio que añade la integración de Resend)
//                   y, si ese dominio aún no está verificado, «onboarding@resend.dev»
import { validateContact, FIELDS, HONEYPOT } from '../src/lib/contact-core.js';
import { CONTACT_T, labelOf } from '../src/lib/contact-i18n.js';

export function buildEmail(data) {
  const t = CONTACT_T.es;
  const rows = [];
  for (const f of FIELDS[data.profile]) {
    let v = data[f.name];
    if (Array.isArray(v)) v = v.map((x) => t.options[f.name]?.[x] ?? x).join(', ');
    else if (v && t.options[f.name]) v = t.options[f.name][v] ?? v;
    if (!v) continue;
    rows.push([labelOf('es', f.name, data.profile), v]);
  }
  rows.push(['Idioma del formulario', data.lang.toUpperCase()]);
  // Correo personal y sobrio (texto simple, sin HTML, enlaces ni imágenes) para que Gmail
  // lo trate como un mensaje normal y no como «Promociones».
  const kind = { empresa: 'Empresa', cientifico: 'Científico/a', otro: 'Otro motivo' }[data.profile];
  const subject = `Nuevo mensaje de ${data.name}${data.org ? ` (${data.org})` : ''} – ${kind}`.replace(/[\r\n]+/g, ' ').slice(0, 200);
  const text = [
    `Hola,`,
    ``,
    `${data.name} escribió desde el formulario «${t.profiles[data.profile].title}» del sitio web:`,
    ``,
    ...rows.map(([k, v]) => `${k}: ${v}`),
    ``,
    `Para contestar, responde directamente a este correo: la respuesta le llega a ${data.name}.`,
  ].join('\n');
  return { subject, text };
}

const json = (res, status, body) => { res.statusCode = status; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.end(JSON.stringify(body)); };

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 50_000) throw new Error('too_large'); }
  return JSON.parse(raw || '{}');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('allow', 'POST'); return json(res, 405, { ok: false, error: 'method_not_allowed' }); }
  let body;
  try { body = await readBody(req); } catch { return json(res, 400, { ok: false, error: 'bad_request' }); }
  // Robot: se finge que todo salió bien, sin enviar nada.
  if (body?.[HONEYPOT]) return json(res, 200, { ok: true });
  const result = validateContact(body);
  if (!result.ok) return json(res, 422, { ok: false, error: 'invalid', fields: result.errors });

  const key = process.env.RESEND_API_KEY;
  const to = (process.env.CONTACT_TO || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!key || !to.length) { console.error('contact: falta RESEND_API_KEY o CONTACT_TO'); return json(res, 503, { ok: false, error: 'not_configured' }); }

  const { subject, text } = buildEmail(result.data);
  const send = (from) => fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from, to, reply_to: result.data.email, subject, text }),
  }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
  const fallback = 'Nos gusta la Ciencia <onboarding@resend.dev>';
  const domain = process.env.RESEND_EMAIL_DOMAIN?.trim();
  const from = process.env.CONTACT_FROM || (domain ? `Nos gusta la Ciencia <formulario@${domain}>` : fallback);
  let r = await send(from);
  if (!r.ok && from !== fallback && (r.status === 403 || r.status === 422)) {
    console.error('contact: remitente rechazado', from, r.status, await r.text());
    r = await send(fallback);
  }
  if (!r.ok) { console.error('contact: Resend', r.status, await r.text()); return json(res, 502, { ok: false, error: 'send_failed' }); }
  return json(res, 200, { ok: true });
}
