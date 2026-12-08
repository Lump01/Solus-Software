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
