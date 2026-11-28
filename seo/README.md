# Giftora SEO — Keywords & Meta Tags

This folder is the **single source of truth** for Giftora's SEO. It keeps all
keywords in one place so they can be refreshed anytime and re-applied to every
page automatically.

## Files

| File | Purpose |
|------|---------|
| `keywords.json` | Fresh keywords, titles, descriptions and meta settings for every page |
| `apply-seo.js` | Reusable script that applies the keywords to all HTML pages |
| `generate-products.js` | Generates a dedicated SEO page for every product (in `products/`) |
| `render-product.js` | Builds a dynamic product page (Product + FAQPage JSON-LD, offers) from a product object (used by the live server) |
| `check-schema.js` | **Schema audit** — validates every Product JSON-LD on every page for Google-required fields. Fails the deploy on invalid schema. |
| `city-data.json` | City names, states, delivery zones, areas and hand-authored local FAQs/guides |
| `city-profiles.json` | Authored landmarks, city identity, festivals and nearby-city slugs used to differentiate city copy |
| `enrich-city-unique.js` | Regenerates marker-guarded local guides and FAQs, rewrites generic FAQ answers and syncs FAQPage JSON-LD |
| `check-city-uniqueness.js` | **City-copy audit** — verifies profiles, generated blocks, FAQ schema and pairwise text overlap |
| `google-search-console-guide.md` | Step-by-step guide to get the site indexed on Google/Bing |
| `README.md` | This guide |

## What the scripts do

Running `node seo/apply-seo.js` automatically updates every HTML page with:

- `<title>` and `<meta name="description">` (fresh, keyword-rich)
- `<meta name="keywords">`
- Canonical URL (`<link rel="canonical">`)
- Open Graph tags (`og:title`, `og:description`, `og:url`, `og:locale`, ...)
- Twitter card tags
- JSON-LD structured data (WebSite, Organization, BreadcrumbList, ItemList
  with product names/prices pulled from `js/products.js`, AboutPage, ContactPage)
- `robots.txt` and `sitemap.xml` at the site root

Running `node seo/generate-products.js` (after `apply-seo.js`) generates one
page per product in `products/<slug>.html` — each with unique title/description/
keywords, Product + FAQPage JSON-LD, breadcrumbs, related products and a working
Add to Cart — then re-writes `sitemap.xml` to include them.

Both scripts are **idempotent** — re-running replaces old blocks (identified by
`<!-- SEO-BLOCK-START/END -->` and `<!-- SEO-JSONLD-START/END -->` markers)
instead of duplicating them.

## How to refresh keywords (future use)

1. Edit `seo/keywords.json` — update the `keywords` arrays, `title` and
   `description` for any page. Per page you can also set:
   - `type`: `home`, `category`, `about`, `contact`, `page`, `admin`
   - `category`: the product category name (links JSON-LD products automatically)
   - `ogImage`: full URL of an image for social shares (optional, leave blank to omit)
   - `sitemap`: `{ priority, changefreq }` used for sitemap.xml (`null` to exclude)
2. Run `node seo/apply-seo.js`
3. Run `node seo/generate-products.js` (regenerates product pages + sitemap)
4. Commit the updated HTML files, `products/`, `js/product-pages.js`,
   `robots.txt` and `sitemap.xml`

## Pull the live catalog into the repo

`node seo/sync-from-server.js` fetches the authoritative product list from the
production site (`/js/products.js`, regenerated from PostgreSQL at boot),
updates `data/products.json`, regenerates all product pages, `js/product-pages.js`
and the sitemap, then runs the **pre-deploy gate**. Always run apply-seo BEFORE
generate-products (generate-products owns product sitemap priorities; running
apply-seo afterwards downgrades them to 0.5).

## When products change

- `js/products.js` is **tracked in git**. 318 pages load it with a plain
  `<script src="js/products.js">`, so a clone-based deploy that omits it renders
  an empty product catalog. The production server also regenerates it from
  PostgreSQL on every boot (`db.getProducts()` → `server.js`), *before* it starts
  accepting requests, so the file self-heals when the DB is reachable. Committing
  it is the safety net for the cases the boot repair cannot cover: Postgres
  unreachable, or a read-only container filesystem.
- Because `jsVersion()` derives the `?v=` cache-buster from this file's mtime,
  after editing it run `node seo/generate-products.js` so the product pages pick
  up a fresh version string instead of serving a 30-day-cached stale catalog.
- `data/products.json` is the repo's canonical product snapshot (also the seed
  for a fresh database). Keep it current whenever the catalog changes.
- After updating `data/products.json` (or `js/products.js` locally), re-run
  `node seo/generate-products.js` to refresh the product pages, 
  `js/product-pages.js` and the sitemap. `loadProducts()` falls back to
  `data/products.json` when `js/products.js` is absent (e.g. a fresh clone).
- Products added via the admin panel exist only in Postgres until that data is
  exported to `data/products.json` and pages are regenerated; until then their
  cards render via the dynamic route and are not in the sitemap.

## Schema audit — run before every deploy

Google requires Product rich results to include an `image`, `name` and an
`offers` block with `price`/`priceCurrency`/`availability`. Missing any of
these blocks the schema (this is the exact issue we previously fixed across
all category + product pages).

To verify everything is valid at any time:

```
node seo/check-schema.js        # or: npm test / npm run seo:check
```

- **exit 0** = all Product schema valid
- **exit 1** = error(s) found — must be fixed before deploying

The script checks:
- every root `.html` page AND every `products/*.html` page
- every Product node has `name`, `image` (absolute URL) and `offers`
- every Offer has `price`, `priceCurrency`, `availability`
- AggregateOffer uses `lowPrice`/`highPrice` and each sub-offer has `price`
- every product in `data/products.json` has an `image` (protects the dynamic
  server-rendered pages too)

**Enforced automatically:**
- `npm test` and `npm run seo:apply` run it
- `render.yaml` build command runs it before deploy — an invalid schema now
  **blocks the deployment**
- GitHub Actions (`.github/workflows/schema-audit.yml`) runs it on every push/PR

If the audit reports a missing `image` on a root category page, you can
auto-fix it from the product data and regenerate the individual pages:

```
node seo/check-schema.js --fix   # auto-fills image from data/products.json (root pages)
node seo/generate-products.js     # regenerate products/*.html (already has image)
node seo/check-schema.js          # re-verify -> should be exit 0
```

## City copy differentiation

The 99 `gift-delivery-<city>.html` pages generated from `city-data.json` use
`city-profiles.json` for authored local facts. Delivery promises still come from
`city-data.json` and `data/pincodes.json`; no product, price or service claim is
invented by the generator.

```bash
node seo/enrich-city-unique.js            # regenerate all 99 city pages
node seo/enrich-city-unique.js --check    # fail if generated copy is stale
node seo/check-city-uniqueness.js         # full integrity + overlap audit
```

The generator replaces, rather than duplicates, the `CITY-LOCAL` and
`CITY-LOCAL-FAQ` marker regions. It also rewrites the four standard generic FAQ
answers and rebuilds FAQPage JSON-LD from the visible `<details>` items. Durgapur
keeps its hand-authored `localGuide` and `localFaqs`; the custom Delhi NCR page is
included in overlap and schema checks but does not require a generated profile.

`check-city-uniqueness.js` compares every pair of the 100 city pages using
five-word-shingle containment over visible `<main>` text. It also measures only
`#about-city`, `#city-local-guide` and `#faq`, so shared navigation, category cards
and footer copy cannot hide thin local content. Current release limits are:

| Scope | Median containment | Maximum pair containment |
|-------|-------------------:|-------------------------:|
| Full visible page | 50% | 70% |
| City-specific sections | 30% | 60% |

The audit fails on missing/extra profiles, invalid nearby slugs, missing generated
markers, stale generator output, absent profile facts or nearby links, duplicate
city/state wording, double-escaped entities, FAQ schema drift, or exceeded
overlap limits.

## Pre-deploy gate — runs on every push

`node seo/pre-deploy-check.js` is wired as a **pre-push hook** (`hooks/pre-push`)
and must pass before any push is accepted. It re-checks the bug classes that
have previously hit the live site:

| # | Check | Catches |
|---|-------|---------|
| 1 | Every sitemap `<loc>` resolves to a real file in an **allowed dir** (repo root `*.html` or `products/*.html`), no duplicates | dead URLs from stray folders outside the allow-list (rejected even if a matching file exists) |
| 2 | `#products/*.html` count == `js/product-pages.js` == `data/products.json`, every slug has a page on disk | catalog drift between Postgres and the repo |
| 3 | Every sitemap page has internal inbound links and every local link target exists | orphan pages and broken navigation |
| 4 | No forbidden files staged or in the pushed range (`data/backups/`, `previews/`, `artifacts/`, `*.exe`/`*.ps1`, credential scripts). `js/products.js` is allowed — it is intentionally tracked | committing secret/scratch files |
| 5 | Delegates to `seo/check-schema.js` | invalid/truncated structured data |
| 6 | `robots.txt` does not block all; no sitemap page is `noindex`; `server.js` sends no `X-Robots-Tag: noindex`; no still-live page is dropped from the sitemap | sitewide deindexing |
| 7 | Delegates to `seo/refresh-sitemap-lastmod.js --check` | stale `<lastmod>` dates (Google sees no freshness signal) |
| 8 | Delegates to `seo/check-city-uniqueness.js` | missing city facts, FAQ schema drift and template-like city copy |

### Sitemap lastmod freshness

Each `<lastmod>` must be the page file's last git commit date (uncommitted page
edits count as today). Run the refresh before the gate on every release:

```bash
node seo/refresh-sitemap-lastmod.js          # rewrite sitemap.xml lastmod lines only
node seo/refresh-sitemap-lastmod.js --dry    # preview the dates
node seo/refresh-sitemap-lastmod.js --check  # exit 1 if any date is stale
```

The script touches only `<lastmod>` values, never titles/meta/URLs, and it is
also what the `[7/8]` gate section runs. On a shallow clone the gate warns and
skips instead of failing, because full history is needed to resolve dates.

Skip it once with `GIFTORA_SKIP_CHECK=1 git push`. Install into any clone with
`git config core.hooksPath hooks`.

## AEO baseline + Search Console tracking

`node seo/aio-baseline.js` prints a per-page manifest of the deployed markup —
Speakable / FAQPage / HowTo presence, title and description lengths,
`dateModified` — plus the copy-integrity checks a ranking scare would come from
(duplicate titles/descriptions, lengths outside range, unresolved Speakable
selectors).

```
node seo/aio-baseline.js          # or: npm run seo:baseline  (regenerates the JSON)
```

The manifest is written to `seo/aio-baseline.json` and committed, so a future
diff shows exactly what changed. Integrity checks are scoped to **indexable**
pages — `admin`, the Google verification file, `checkout-preview` and the
template scaffolding are not in the sitemap and are not judged as if they
competed for a query. The 27 pages that gained Speakable in `e4384a09` are read
from git, not hardcoded, so the list cannot drift from what shipped.

`node seo/track.js` (or `npm run seo:track`) compares two consecutive Search
Console windows and can break the 27 new pages out individually
(`--pages`, `--days 90`, `--site "sc-domain:gift-ora.online"`). It needs a
service account saved as `seo/gsc-service-account.json` (gitignored) or
`GSC_CLIENT_EMAIL` + `GSC_PRIVATE_KEY`; with none present it prints the setup
steps and exits 0. See `seo/google-search-console-guide.md`.

## Tips

- Keep titles under ~60 characters and descriptions under ~160 characters.
- `admin.html` is automatically set to `noindex, nofollow` and excluded from
  the sitemap.
- After deploying, verify with Google Search Console (or any rich-result
  validator) that the new sitemap URL is picked up:
  `https://gift-ora.online/sitemap.xml`
