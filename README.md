# Solus Software Solutions LLC website

Static company site: Home, About, Products, Contact, Privacy, Terms, Refunds.

No framework and no dependencies. The built site is committed in `public/`, so any static host can serve it as is.

## Change company details

Edit `site.config.json` (name, email, phone, address, domain, products), then:

```sh
node build.mjs
```

Commit `public/`. Setting `domain` also writes `public/CNAME` for GitHub Pages.

## Files

- `build.mjs` - page templates and copy
- `src/` - styles, script and favicon, copied into `public/`
- `public/` - the site to deploy (publish directory)

## Motion

`src/motion.js` is dependency-free and reusable: a mouse-ripple dot background, `data-reveal` / `data-stagger` scroll reveals, `data-tilt` cards with a pointer glow and `data-count` count-ups. Its CSS is the "Motion" section of `src/styles.css`. Everything turns off under prefers-reduced-motion.

## Contact form

The form posts to a Cloudflare Worker (`worker/`) at `https://api.solussoftware.com/contact`. The Worker checks a Cloudflare Turnstile token, rate-limits (5 a minute per IP), drops honeypot bots and sends the message through Resend to support@solussoftware.com, with reply-to set to the visitor. If the endpoint can't be reached, the form opens the visitor's email app instead. The same Worker also accepts `site: "portfolio"` from jonathanlumpkin.com.

One-time setup:
1. **Resend**: add the domain `solussoftware.com` and add the DNS records it shows in Cloudflare (DNS only). Create an API key with "Sending access".
2. **Turnstile**: in Cloudflare, go to Turnstile → Add widget, add hostnames `solussoftware.com` and `jonathanlumpkin.com`, and pick Managed mode. Put the site key in `site.config.json` as `turnstileSiteKey`.
3. **Cloudflare API token**: My Profile → API Tokens → "Edit Cloudflare Workers" template. Note your Account ID.
4. **GitHub secrets** (Settings → Secrets and variables → Actions): `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`.
5. Run the **Deploy contact worker** workflow. It creates `api.solussoftware.com` and stores the two keys as Worker secrets.

Change recipients or allowed sites in `worker/wrangler.toml`.

## Hosting (GitHub Pages)

`.github/workflows/pages.yml` builds and deploys `public/` on every push to `main`.

One-time setup:
1. Settings → Pages → Source: **GitHub Actions**. (Pages on a private repo needs GitHub Pro; otherwise make the repo public. Nothing in it is secret.)
2. Settings → Pages → Custom domain: `solussoftware.com`, then tick **Enforce HTTPS** once the certificate is issued.
3. DNS for solussoftware.com:
   - `A` records on `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` on `www`: `lump01.github.io`
   - Keep the existing MX/TXT records for email.
