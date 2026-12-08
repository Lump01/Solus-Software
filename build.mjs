// Builds the static site into public/. No dependencies: `node build.mjs`.
// Company facts live in site.config.json; change them there, rebuild, and commit public/.
import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';

const c = JSON.parse(readFileSync(new URL('./site.config.json', import.meta.url), 'utf8'));
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const year = new Date().getFullYear();
const tel = c.phone.replace(/[^\d+]/g, '');

const logo = `<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5eead4"/><stop offset="1" stop-color="#818cf8"/></linearGradient></defs><path d="M16 2 28 9v14l-12 7L4 23V9z" fill="none" stroke="url(#lg)" stroke-width="2"/><path d="M21 11.5c-1-1.3-2.7-2-4.6-2-2.8 0-4.6 1.4-4.6 3.4 0 4.6 9.6 2.3 9.6 6.6 0 2-1.9 3.4-4.8 3.4-2 0-3.8-.8-4.8-2.2" fill="none" stroke="url(#lg)" stroke-width="2" stroke-linecap="round"/></svg>`;

const nav = [
  ['/', 'Home'],
  ['/about/', 'About'],
  ['/products/', 'Products'],
  ['/contact/', 'Contact'],
];

function page({ path, title, description, body }) {
  const full = title ? `${title} · ${c.shortName}` : `${c.legalName} · ${c.tagline}`;
  const links = nav
    .map(([href, label]) => `<a href="${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#06080d">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/styles.css">
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: c.legalName,
    email: c.email,
    telephone: c.phone,
    address: c.address,
    ...(c.domain ? { url: `https://${c.domain}` } : {}),
  })}</script>
</head>
<body>
<div class="bg" aria-hidden="true"><div class="glow g1"></div><div class="glow g2"></div><div class="glow g3"></div></div>
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="/">${logo}<span>Solus<b>Software</b></span></a>
    <button class="menu" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
    <nav class="nav">${links}<a class="btn btn-sm" href="/contact/">Start a project</a></nav>
  </div>
</header>
<main>
${body}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <div>
      <a class="brand" href="/">${logo}<span>Solus<b>Software</b></span></a>
      <p class="muted small">${esc(c.legalName)}<br>${esc(c.address)}<br><a href="mailto:${c.email}">${esc(c.email)}</a> · <a href="tel:${tel}">${esc(c.phone)}</a></p>
    </div>
    <div class="foot-cols">
      <div><h4>Company</h4><a href="/about/">About</a><a href="/products/">Products</a><a href="/contact/">Contact</a></div>
      <div><h4>Legal</h4><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/refunds/">Refunds</a></div>
      <div><h4>Products</h4>${c.products.map((p) => `<a href="${p.url}" rel="noopener">${esc(p.name)}</a>`).join('')}</div>
    </div>
  </div>
  <div class="wrap foot-base small muted">© ${year} ${esc(c.legalName)}. All rights reserved.</div>
</footer>
<script src="/motion.js" defer></script>
<script src="/site.js" defer></script>
</body>
</html>
`;
}

const productCards = c.products
  .map(
    (p, i) => `<a class="card product" href="${p.url}" rel="noopener" data-tilt="4">
  ${p.preview ? `<div class="preview" aria-hidden="true"><div class="pv-bar"><i></i><i></i><i></i><span class="pv-url mono">🔒 ${esc(p.previewHost || p.host)}</span></div><iframe src="${p.preview}" title="${esc(p.name)} preview" loading="lazy" tabindex="-1" scrolling="no"></iframe></div>` : ''}
  <div class="product-top"><span class="chip">0${i + 1}</span><span class="mono small muted">${esc(p.host)} ↗</span></div>
  <h3>${esc(p.name)}</h3>
  <p class="muted">${esc(p.blurb)}</p>
</a>`,
  )
  .join('\n');

const services = [
  ['web', 'Web apps', 'Fast, secure products on modern stacks.'],
  ['mobile', 'Mobile apps', 'iOS and Android, one codebase.'],
  ['ai', 'AI features', 'Speech, text and image models, wired in.'],
  ['cloud', 'Cloud & DevOps', 'Hosting, CI/CD, monitoring, backups.'],
];
const icons = {
  web: '<path d="M3 5h18v14H3z M3 9h18 M6 7h.01 M8.5 7h.01"/>',
  mobile: '<path d="M7 2h10v20H7z M11 18h2"/>',
  ai: '<path d="M12 3v3 M12 18v3 M3 12h3 M18 12h3 M7 7h10v10H7z M10 10h4v4h-4z"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 8.5 4.5 4.5 0 0 1 17.5 18z"/>',
};
const icon = (k) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`;

const pages = {};

pages['/'] = page({
  path: '/',
  title: '',
  description: `${c.legalName} builds web, mobile and AI software. Makers of ${c.products.map((p) => p.name).join(' and ')}.`,
  body: `
<section class="hero wrap">
  <div class="hero-copy" data-stagger>
    <p class="eyebrow mono"><span class="dot"></span> Abilene, Texas · Software studio</p>
    <h1>Software,<br><span class="grad">shipped.</span></h1>
    <p class="lead">We design, build and run web, mobile and AI products.</p>
    <div class="cta"><a class="btn" href="/contact/">Start a project</a><a class="btn btn-ghost" href="/products/">See our products</a></div>
  </div>
  <div class="term" aria-hidden="true" data-reveal data-tilt="5">
    <div class="term-bar"><i></i><i></i><i></i><span class="mono">solus ~ deploy</span></div>
    <pre class="mono" id="term"></pre>
  </div>
</section>

<section class="wrap section">
  <p class="eyebrow mono" data-reveal>// what we do</p>
  <h2 data-reveal>Build. Launch. Run.</h2>
  <div class="cards four" data-stagger>
    ${services.map(([k, t, d]) => `<div class="card" data-tilt="8">${icon(k)}<h3>${t}</h3><p class="muted">${d}</p></div>`).join('\n    ')}
  </div>
</section>

<section class="wrap section">
  <p class="eyebrow mono" data-reveal>// our products</p>
  <h2 data-reveal>We ship our own, too.</h2>
  <div class="cards two" data-stagger>
${productCards}
  </div>
</section>

<section class="wrap section">
  <div class="band" data-reveal>
    <div><h2>Have a project?</h2><p class="muted">Tell us what you need. We reply within two business days.</p></div>
    <a class="btn" href="/contact/">Contact us</a>
  </div>
</section>`,
});

pages['/about/'] = page({
  path: '/about/',
  title: 'About',
  description: `About ${c.legalName}.`,
  body: `
<section class="wrap section narrow">
  <p class="eyebrow mono">// about</p>
  <h1>Small team. Real products.</h1>
  <p class="lead">${esc(c.legalName)} is an independent software company in ${esc(c.state)}.</p>
  <p>We build and operate our own apps, and take on custom software work for clients.</p>
  <div class="facts" data-stagger>
    <div><span class="mono muted small">Legal name</span><b>${esc(c.legalName)}</b></div>
    <div><span class="mono muted small">Entity</span><b>Limited liability company, ${esc(c.state)}</b></div>
    <div><span class="mono muted small">Mailing address</span><b>${esc(c.address)}</b></div>
    <div><span class="mono muted small">Email</span><b><a href="mailto:${c.email}">${esc(c.email)}</a></b></div>
    <div><span class="mono muted small">Phone</span><b><a href="tel:${tel}">${esc(c.phone)}</a></b></div>
    <div><span class="mono muted small">Products</span><b>${c.products.map((p) => `<a href="${p.url}" rel="noopener">${esc(p.name)}</a>`).join(', ')}</b></div>
  </div>
</section>`,
});

pages['/products/'] = page({
  path: '/products/',
  title: 'Products',
  description: `Products built and operated by ${c.legalName}.`,
  body: `
<section class="wrap section" data-stagger>
  <p class="eyebrow mono">// products</p>
  <h1>Our products</h1>
  <p class="lead">Built, owned and operated by ${esc(c.legalName)}.</p>
  <div class="cards two" data-stagger>
${productCards}
  </div>
</section>`,
});

pages['/contact/'] = page({
  path: '/contact/',
  title: 'Contact',
  description: `Contact ${c.legalName} about software, apps or support.`,
  body: `
<section class="wrap section contact">
  <div>
    <p class="eyebrow mono">// contact</p>
    <h1>Let's talk.</h1>
    <p class="lead">Software projects, product support or anything else.</p>
    <div class="facts one" data-stagger>
      <div><span class="mono muted small">Email</span><b><a href="mailto:${c.email}">${esc(c.email)}</a></b></div>
      <div><span class="mono muted small">Phone</span><b><a href="tel:${tel}">${esc(c.phone)}</a></b></div>
      <div><span class="mono muted small">Mail</span><b>${esc(c.address)}</b></div>
      <div><span class="mono muted small">Hours</span><b>Mon–Fri, 9–5 Central</b></div>
    </div>
  </div>
  <form class="card form" id="contact" data-reveal data-email="${c.email}" data-endpoint="${c.contactEndpoint || ''}" novalidate>
    <label class="hp" aria-hidden="true">Company<input name="company" tabindex="-1" autocomplete="off"></label>
    <label>Name<input name="name" required autocomplete="name"></label>
    <label>Email<input name="email" type="email" required autocomplete="email"></label>
    <label>Topic<select name="topic">
      <option>New software project</option>
      <option>Existing app or website</option>
      <option>AI integration</option>
      ${c.products.map((p) => `<option>${esc(p.name)} support</option>`).join('')}
      <option>Something else</option>
    </select></label>
    <label>Message<textarea name="message" rows="5" required></textarea></label>
    ${c.turnstileSiteKey ? `<div class="cf-turnstile" data-sitekey="${c.turnstileSiteKey}" data-theme="dark" data-size="flexible"></div>` : ''}
    <button class="btn" type="submit">Send message</button>
    <p class="small muted form-status" id="form-status" role="status">${c.contactEndpoint ? 'We reply within two business days.' : 'Opens your email app with the message filled in.'}</p>
  </form>
</section>${c.turnstileSiteKey ? '\n<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>' : ''}`,
});

const legal = (path, title, description, html) =>
  (pages[path] = page({
    path,
    title,
    description,
    body: `<section class="wrap section narrow legal" data-reveal><p class="eyebrow mono">// legal</p><h1>${title}</h1><p class="muted small">Last updated ${esc(c.updated)}</p>${html}</section>`,
  }));

const productPolicyList = c.products
  .filter((p) => p.terms || p.privacy)
  .map(
    (p) =>
      `<li><b>${esc(p.name)}</b>: ${[p.terms && `<a href="${p.terms}">Terms</a>`, p.privacy && `<a href="${p.privacy}">Privacy Policy</a>`].filter(Boolean).join(' · ')}</li>`,
  )
  .join('');
const productNote = `<p>Each of our products has its own terms and privacy policy, which apply when you use it.</p>${productPolicyList ? `<ul>${productPolicyList}</ul>` : ''}`;

legal(
  '/privacy/',
  'Privacy Policy',
  `How ${c.legalName} handles personal information on this website.`,
  `
<p>This policy covers this website. ${esc(c.legalName)} ("we") operates it.</p>
<h2>What we collect</h2>
<p>This site has no accounts, no ads, no tracking cookies and no analytics. If you email or call us, we receive what you send: usually your name, email address and message.</p>
<h2>How we use it</h2>
<p>Only to reply to you and to provide any service you ask for. We do not sell or rent personal information.</p>
<h2>Sharing</h2>
<p>We share it only with providers that run our email and hosting, or when the law requires it.</p>
<h2>Retention</h2>
<p>We keep messages as long as needed to help you and meet legal obligations, then delete them.</p>
<h2>Your rights</h2>
<p>You can ask to see, correct or delete your information. Email <a href="mailto:${c.email}">${esc(c.email)}</a>.</p>
<h2>Children</h2>
<p>This site is not directed at children under 13.</p>
<h2>Our products</h2>
${productNote}
<h2>Contact</h2>
<p>${esc(c.legalName)}, ${esc(c.address)} · <a href="mailto:${c.email}">${esc(c.email)}</a></p>`,
);

legal(
  '/terms/',
  'Terms of Use',
  `Terms for using the ${c.legalName} website.`,
  `
<p>By using this website you agree to these terms.</p>
<h2>The website</h2>
<p>Content here is for general information. We may change or remove it at any time.</p>
<h2>Intellectual property</h2>
<p>The site, our names and logos belong to ${esc(c.legalName)}. Don't copy them without permission.</p>
<h2>Client work</h2>
<p>Custom software work is done under a separate written agreement or statement of work. That agreement controls scope, price, payment and ownership.</p>
<h2>Our products</h2>
${productNote}
<h2>No warranty</h2>
<p>The site is provided "as is", without warranties of any kind.</p>
<h2>Limitation of liability</h2>
<p>To the extent the law allows, we are not liable for indirect or consequential damages from using this site.</p>
<h2>Governing law</h2>
<p>${esc(c.state)} law governs these terms. Disputes go to the courts of ${esc(c.venue)}.</p>
<h2>Contact</h2>
<p><a href="mailto:${c.email}">${esc(c.email)}</a> · <a href="tel:${tel}">${esc(c.phone)}</a></p>`,
);

legal(
  '/refunds/',
  'Refund & Cancellation Policy',
  `How refunds and cancellations work at ${c.legalName}.`,
  `
<h2>App subscriptions and purchases</h2>
<p>Refunds and cancellations for our apps follow each product's own terms.</p>
${productPolicyList ? `<ul>${productPolicyList}</ul>` : ''}
<p>You can cancel a subscription any time. Access continues until the end of the paid period.</p>
<p>Purchases made through the Apple App Store or Google Play are refunded by Apple or Google under their policies.</p>
<h2>Client projects</h2>
<p>Deposits, milestones and refunds are set in each project's written agreement.</p>
<h2>How to ask</h2>
<p>Email <a href="mailto:${c.email}">${esc(c.email)}</a> with your account email and order details. We reply within two business days.</p>`,
);

pages['/404'] = page({
  path: '/404',
  title: 'Not found',
  description: 'Page not found.',
  body: `<section class="wrap section narrow center"><p class="eyebrow mono">// 404</p><h1>Nothing here.</h1><p><a class="btn" href="/">Go home</a></p></section>`,
});

mkdirSync('public', { recursive: true });
cpSync('src', 'public', { recursive: true });
for (const [path, html] of Object.entries(pages)) {
  if (path === '/404') {
    writeFileSync('public/404.html', html);
    continue;
  }
  const dir = `public${path}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}index.html`, html);
}
if (c.domain) writeFileSync('public/CNAME', `${c.domain}\n`);
console.log(`Built ${Object.keys(pages).length} pages into public/`);
