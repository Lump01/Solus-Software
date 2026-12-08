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

## Contact form

The form opens the visitor's email app with the message filled in, so no backend is needed. To receive messages without email apps, point the form at a static form service such as Formspree or Web3Forms.

## Hosting (GitHub Pages)

`.github/workflows/pages.yml` builds and deploys `public/` on every push to `main`.

One-time setup:
1. Settings → Pages → Source: **GitHub Actions**. (Pages on a private repo needs GitHub Pro; otherwise make the repo public. Nothing in it is secret.)
2. Settings → Pages → Custom domain: `solussoftware.com`, then tick **Enforce HTTPS** once the certificate is issued.
3. DNS for solussoftware.com:
   - `A` records on `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` on `www`: `lump01.github.io`
   - Keep the existing MX/TXT records for email.
