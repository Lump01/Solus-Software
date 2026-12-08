// Mobile menu
const menu = document.querySelector('.menu');
menu?.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  menu.setAttribute('aria-expanded', String(open));
});

// Terminal typing on the home page
const term = document.getElementById('term');
if (term) {
  const lines = [
    ['$ ', 'solus build --prod'],
    ['', '✓ compiled 412 modules in 3.1s'],
    ['', '✓ tests 186 passed'],
    ['$ ', 'solus deploy'],
    ['', '→ uploading release 2026.12'],
    ['', '→ migrating database … ok'],
    ['', '✓ release live'],
    ['$ ', 'solus status'],
    ['', 'web ● mobile ● ai ● cloud ●'],
  ];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const render = (done, partial) =>
    done.map(([p, t]) => `<span class="p">${p}</span>${t}`).join('\n') + (partial ?? '') + '<span class="caret"></span>';
  if (reduce) term.innerHTML = render(lines);
  else {
    let i = 0, j = 0;
    const tick = () => {
      if (i >= lines.length) { setTimeout(() => { i = 0; j = 0; tick(); }, 4000); return; }
      const [p, t] = lines[i];
      const prefix = i ? '\n' : '';
      if (p) {
        term.innerHTML = render(lines.slice(0, i), `${prefix}<span class="p">${p}</span>${t.slice(0, j)}`);
        if (j++ < t.length) return setTimeout(tick, 45);
      }
      i++; j = 0;
      term.innerHTML = render(lines.slice(0, i));
      setTimeout(tick, p ? 350 : 220);
    };
    tick();
  }
}

// Contact form: send through the contact endpoint; fall back to the visitor's email app if it can't.
const form = document.getElementById('contact');
form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const status = document.getElementById('form-status');
  const btn = form.querySelector('button[type=submit]');
  const d = new FormData(form);
  const say = (msg, kind) => { status.textContent = msg; status.dataset.kind = kind || ''; };
  if (!form.checkValidity()) {
    say('Please fill in your name, email and message.', 'error');
    form.reportValidity();
    return;
  }
  const mailto = () => {
    const subject = `${d.get('topic')} · ${d.get('name')}`;
    const body = `${d.get('message')}\n\n${d.get('name')}\n${d.get('email')}`;
    location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  if (!form.dataset.endpoint) return mailto();
  btn.disabled = true;
  btn.textContent = 'Sending…';
  say('');
  try {
    const res = await fetch(form.dataset.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: d.get('name'), email: d.get('email'), topic: d.get('topic'), message: d.get('message'),
        company: d.get('company'), site: 'solus', turnstileToken: d.get('cf-turnstile-response') || '',
      }),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(out.error || 'Could not send.');
    form.reset();
    btn.textContent = 'Sent ✓';
    say('Thanks! We got your message and will reply within two business days.', 'ok');
    setTimeout(() => { btn.textContent = 'Send message'; btn.disabled = false; }, 4000);
  } catch (err) {
    btn.textContent = 'Send message';
    btn.disabled = false;
    window.turnstile?.reset();
    if (err instanceof TypeError) {
      say('Could not reach our server, so we opened your email app instead.', 'error');
      mailto();
    } else say(err.message, 'error');
  }
});
