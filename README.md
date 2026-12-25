# FreeitOver static site

Multi-page static storefront generated from `../freeitover-migration/catalog.json`
(400 makitcustom products + 1 tulip birthstone necklace preview listing).
Every category and product is its own `.html` file with plain links - no JS
routing - so it works on GitHub Pages, any static host, or opened from disk.

## Structure

- `index.html` - homepage (hero + six product rails)
- `category/<slug>.html` - 41 catalog categories + 2 aggregate parents
  (Keepsake Decor, Birth Flower Gifts), paginated at 48 items
  (`<slug>-2.html`, ...)
- `product/<SKU>.html` - one page per product, with options, live price,
  required-field validation and add-to-cart
- `cart.html` / `wishlist.html` - stored in the visitor's browser
  (localStorage); checkout is not open, cart inquiry goes by email to freeitover@outlook.com
- `about/terms/privacy/cookie/shipping/returns/track/contact/faq/account/
  search/404.html` - info pages (entity/shipping/returns still
  [To be confirmed])
- `assets/style.css`, `assets/app.js`, `assets/search-index.js`
- Product images are hot-linked from makitcustom.com (original URL, with the
  cached derivative as onerror fallback). They are not copied into this repo.

## Preview locally

```bash
cd freeitover-site
python3 -m http.server 8000
# open http://localhost:8000
```

## Regenerate after catalog updates

```bash
cd ../freeitover-migration
python3 build.py     # rebuilds ../freeitover-site from catalog.json
python3 verify.py    # dead-link scan + category count reconciliation
```

## Publish to GitHub Pages later (not done yet)

1. Create the repository (private while preparing; Pages on a private repo
   needs a paid plan, a public repo works on the free plan).
2. Push the contents of this folder to the repo root (or `/docs`).
3. Repo Settings -> Pages -> Deploy from branch -> `main` / root.
4. Site appears at `https://<username>.github.io/<repo>/`.
   All links are relative, so subpath hosting works unchanged.

Before real selling: confirm entity/address, shipping regions/times/costs,
returns policy, payment/checkout, production times, and replace the tulip
necklace preview image/materials. Consider copying product images into the
repo (or a CDN) so the site does not depend on makitcustom.com staying up.
