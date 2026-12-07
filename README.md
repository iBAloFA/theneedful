# The Needful — pantry, cold room & admin

A production storefront for **The Needful**: West African pantry staples shipped door-to-door to the UK, US and Canada, plus a 24-hour Lagos cold room selling ice and renting ice machines. The whole site — copy, products, prices, ice lines, rentals, logistics and FAQs — is editable from a built-in admin panel that publishes straight to this repository. There is no server to run.

## Stack

- Vite 8, React 19, TypeScript
- `HashRouter` (safe deep links on GitHub Pages)
- Static content published to `public/data/content.json`
- GitHub Contents API as the CMS — publishing = one commit, Pages rebuilds automatically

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

Naira is the base currency, so every catalogue amount and admin price field is entered in ₦. Display in GBP, USD and CAD is converted with the admin-editable `currencies.rates`, where each rate is the number of Naira one unit of that currency is worth (e.g. `GBP: 1764.41`). Visitors see Naira by default and can switch currency in the header.

## Admin panel

Open `/#/admin` and sign in with a **fine-grained GitHub token from your own account**. The token is kept in `sessionStorage` for that tab only and is sent only to `api.github.com`.

Token requirements:

- Repository access: **only select repositories → `iBAloFA/theneedful`**
- Permissions: **Contents — Read and write**
- A short expiry is fine; generate a new one when it lapses

What the admin can do:

- Edit brand, announcement, contact details, currency rates, hero, stats, features and about copy
- Add, edit, duplicate, reorder-by-search and delete pantry lines; upload product images
- Manage cold-room copy, ice lines, delivery zones and machine rentals
- Edit logistics steps, delivery markets, FAQs, packaging and restrictions
- Paste raw JSON in **Advanced JSON** and validate before applying

Publishing:

1. Edits save to a local draft in this browser automatically.
2. **Publish** commits `public/data/content.json` to `main`.
3. GitHub Pages redeploys in about a minute.
4. Uploaded images are committed immediately to `public/images/uploads/` (separate from content publish).

If two people publish at once, GitHub returns a conflict; the panel asks you to reload the published content and re-apply your changes.

## Contact details

No phone/email/WhatsApp is hard-coded. Until they are set in **Admin → Site & contact**:

- "WhatsApp" CTAs fall back to `https://wa.me/?text=…` (the share picker)
- Email buttons are hidden
- The admin overview flags the missing contact details as storefront-health warnings

## Deployment

`.github/workflows/deploy.yml` builds the site on every push to `main` and publishes `dist/` with GitHub Pages.

One-time setup after the repository exists:

1. **Settings → Pages → Build and deployment → Source: GitHub Actions**
2. Push to `main` (or run the workflow manually). The site publishes at
   `https://ibalofa.github.io/theneedful/`

`vite.config.ts` uses `base: './'`, so the build also works from a project sub-path or a custom domain without changes. To point the admin at a different repository, set `VITE_GITHUB_OWNER`, `VITE_GITHUB_REPO` and `VITE_GITHUB_BRANCH` at build time (defaults: `iBAloFA/theneedful/main`). Users can also override the repo under **Repository settings** on the login screen.

## Repository map

```
public/data/content.json      live content (edited by the admin)
public/images/                site imagery (WebP) + uploads/
public/favicon.svg
src/components/               layout, UI primitives, icons, product card
src/pages/                    Home, Pantry, ProductPage, ColdRoom, Shipping, Contact, Admin
src/admin/                    admin shell tabs, field components, context
src/lib/                      content store, GitHub client, formatting, message builders
src/styles/global.css         design system (storefront + admin)
src/data/defaultContent.json  bundled fallback content
.github/workflows/deploy.yml  GitHub Pages build & deploy
```
