// Función de Vercel: recibe los formularios de «Súmate» y los envía por correo con Resend.
// Variables de entorno (Vercel → Settings → Environment Variables):
//   RESEND_API_KEY  clave de Resend (la integración de Resend en Vercel la añade sola)
//   CONTACT_TO      correo(s) del equipo que recibe los mensajes, separados por comas
//   CONTACT_FROM    opcional; si no, formulario@RESEND_EMAIL_DOMAIN (dominio que añade la integración de Resend)
//                   y, si ese dominio aún no está verificado, «onboarding@resend.dev»
import { validateContact, FIELDS, HONEYPOT } from '../src/lib/contact-core.js';
import { CONTACT_T, labelOf } from '../src/lib/contact-i18n.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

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
  const who = data.org ? `${data.name} (${data.org})` : data.name;
  const subject = `[Web · ${t.profiles[data.profile].title}] ${who}`.slice(0, 200);
  const html = `<h2 style="font-family:sans-serif;color:#0f2c3a">${esc(t.profiles[data.profile].title)}</h2>
<table style="font-family:sans-serif;border-collapse:collapse">${rows.map(([k, v]) => `<tr><th style="text-align:left;vertical-align:top;padding:6px 12px 6px 0;color:#0e6670">${esc(k)}</th><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>
<p style="font-family:sans-serif;color:#555">Responde a este correo para contestar directamente a ${esc(data.name)}.</p>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  return { subject, html, text };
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

  const { subject, html, text } = buildEmail(result.data);
  const send = (from) => fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from, to, reply_to: result.data.email, subject, html, text }),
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
