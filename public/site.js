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

// Contact form: compose an email in the visitor's mail app
const form = document.getElementById('contact');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const subject = `${d.get('topic')} · ${d.get('name')}`;
  const body = `${d.get('message')}\n\n${d.get('name')}\n${d.get('email')}`;
  location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
