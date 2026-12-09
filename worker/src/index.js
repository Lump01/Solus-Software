/**
 * Contact form endpoint for solussoftware.com (and Jonathan's portfolio).
 * POST /contact  JSON { name, email, topic, message, site, turnstileToken }
 * Secrets: RESEND_API_KEY, TURNSTILE_SECRET_KEY. Vars: ALLOWED_ORIGINS, TO_EMAIL, FROM_EMAIL.
 * Optional binding RATE_LIMITER (Workers rate limiting): 5 messages per minute per IP.
 */
const SITES = {
  solus: 'Solus Software',
  portfolio: 'Portfolio',
};
const LIMITS = { name: 120, email: 200, topic: 120, message: 5000 };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    const cors = allowed.includes(origin)
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }
      : { Vary: 'Origin' };
    const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors } });

    if (url.pathname === '/health') return json(200, { ok: true });
    if (url.pathname !== '/contact') return json(404, { error: 'Not found' });
    if (request.method === 'OPTIONS') return new Response(null, { status: allowed.includes(origin) ? 204 : 403, headers: cors });
    if (request.method !== 'POST') return json(405, { error: 'Method not allowed' });
    if (!allowed.includes(origin)) return json(403, { error: 'Origin not allowed' });

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (env.RATE_LIMITER) {
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      if (!success) return json(429, { error: 'Too many messages. Try again in a minute.' });
    }

    let body;
    try {
      if (Number(request.headers.get('Content-Length') || 0) > 20000) throw new Error('too big');
      body = await request.json();
    } catch {
      return json(400, { error: 'Bad request' });
    }
    const field = (k) => (typeof body[k] === 'string' ? body[k].trim() : '');
    const data = Object.fromEntries(Object.keys(LIMITS).map((k) => [k, field(k)]));

    // The old "company" honeypot is ignored: browser autofill filled it for real visitors, and their
    // messages were dropped while the form showed success. Turnstile does the bot filtering.

    if (!data.name || !data.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return json(400, { error: 'Please fill in your name, a valid email and a message.' });
    for (const [k, max] of Object.entries(LIMITS)) if (data[k].length > max) return json(400, { error: `${k} is too long.` });

    if (env.TURNSTILE_SECRET_KEY) {
      const form = new FormData();
      form.append('secret', env.TURNSTILE_SECRET_KEY);
      form.append('response', field('turnstileToken'));
      form.append('remoteip', ip);
      const v = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form }).then((r) => r.json()).catch(() => ({ success: false }));
      if (!v.success) return json(400, { error: 'Spam check failed. Please try again.' });
    }

    const site = SITES[field('site')] || SITES.solus;
    const clean = (s) => s.replace(/[\r\n]+/g, ' ');
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const subject = `[${site}] ${clean(data.topic || 'Message')} from ${clean(data.name)}`;
    const text = `${data.message}\n\n${data.name} <${data.email}>\nTopic: ${data.topic || '-'}\nSite: ${site} (${origin})`;
    const html = `<p style="white-space:pre-wrap">${esc(data.message)}</p><hr><p>${esc(data.name)} &lt;${esc(data.email)}&gt;<br>Topic: ${esc(data.topic || '-')}<br>Site: ${esc(site)} (${esc(origin)})</p>`;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.FROM_EMAIL, to: [env.TO_EMAIL], reply_to: data.email, subject, text, html }),
    });
    if (!res.ok) {
      console.error('Resend failed', res.status, await res.text().catch(() => ''));
      return json(502, { error: 'Could not send right now. Please email us instead.' });
    }
    const sent = await res.json().catch(() => ({}));
    console.log('Sent', sent.id, site, data.topic);
    return json(200, { ok: true });
  },
};
