# The Needful — pantry & cold room storefront

A production storefront for **The Needful**: West African pantry staples shipped door-to-door to the UK, US and Canada, plus a 24-hour Lagos cold room selling ice and renting ice machines. Copy, products, prices, ice lines, rentals, logistics and FAQs are all data-driven. There is no server to run.

## Stack

- Vite 8, React 19, TypeScript
- `HashRouter` (safe deep links on GitHub Pages)
- Static content published to `public/data/content.json`

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
```

## Content model

`public/data/content.json` is the live content file. `src/data/defaultContent.json` is the bundled fallback used if the live file cannot be fetched. Both share the same shape (`src/lib/types.ts`):

- `brand`, `announcement`, `contact`, `currencies`
- `hero`, `stats`, `features`
- `categories[]`, `products[]` (prices stored in **Naira**)
- `coldRoom` (copy, ice lines, delivery zones), `rentals[]`
- `markets[]`, `logistics` (steps, FAQs, packaging, restrictions), `about`

Naira is the base currency, so every catalogue amount and price field is entered in ₦. Display in GBP, USD and CAD is converted with the editable `currencies.rates`, where each rate is the number of Naira one unit of that currency is worth (e.g. `GBP: 1764.41`). Visitors see Naira by default and can switch currency in the header.

## Contact details

No phone/email/WhatsApp is hard-coded. Until they are set in the content file:

- "WhatsApp" CTAs fall back to `https://wa.me/?text=…` (the share picker)
- Email buttons are hidden

## Deployment

`.github/workflows/deploy.yml` builds the site on every push to `main` and publishes `dist/` with GitHub Pages.

One-time setup after the repository exists:

1. **Settings → Pages → Build and deployment → Source: GitHub Actions**
2. Push to `main` (or run the workflow manually). The site publishes at
   `https://ibalofa.github.io/theneedful/`

`vite.config.ts` uses `base: './'`, so the build also works from a project sub-path or a custom domain without changes.

## Repository map

```
public/data/content.json      live content
public/images/                site imagery (WebP) + uploads/
public/favicon.svg
src/components/               layout, UI primitives, icons, product card
src/pages/                    Home, Pantry, ProductPage, ColdRoom, Shipping, Contact
src/lib/                      content store, formatting, message builders
src/styles/global.css         design system (storefront)
src/data/defaultContent.json  bundled fallback content
.github/workflows/deploy.yml  GitHub Pages build & deploy
```
