# CASENED — Concept Phone Case Store (Phase 1 MVP Demo)

A mobile-first storefront demo for **CASENED**, built from the 60-page *CASENED.com Website Design Brief & Wireframes*.
It covers the Phase 1 MVP shopper journey end to end: **find your phone → see only what fits → quick add with model check → bag → guest checkout preview**.

- **Live demo:** https://eunbino.github.io/casened-store-demo/
- **Stack:** React 19 · Vite 8 · Tailwind CSS 4 · `@fontsource/inter` (self-hosted, zero external requests)
- **Hosting:** GitHub Pages (`gh-pages` branch), static build only — no backend, no tracking, no payment

> **Concept Demo · No payment processed.** Product data, prices, reviews and seller details are realistic placeholders for showcase purposes.

---

## What is in the demo

### Home
| Block | What it does |
| --- | --- |
| Announcement bar | One line of live offer text, 36 px tall, dismissible, no carousel |
| Header | Logo, search (always visible), account (demo), bag with item count; hides on scroll down, returns on scroll up. Under it: the remembered-phone chip `Your phone: iPhone 16 Pro (change)` stored in `localStorage` |
| Hero | One static image (preloaded LCP element, WebP), a 6-word headline and the `Shop cases` CTA — no slider, no autoplay |
| **Find your case** | Directly under the hero: **Brand → Model → Show cases**. Filters the catalogue to that model and remembers it on the device |
| Category tiles | Cases · Screen Protectors · Camera Lens Protectors · MagSafe · Bundles · New — 2 columns on mobile, 3 on tablet, 6 on desktop |
| Catalogue | Fixed **4:5** cards, 20 products (iPhone & Galaxy cases, tempered glass, camera lens protectors, MagSafe accessories, bundles). Badges (New / % OFF), title in at most 2 lines, rating + review count, **₹ price · MRP struck through · % off**, and **Quick add** |
| Quick add | With a remembered phone that fits, adds straight to the bag. Otherwise opens the **model bottom sheet** — nothing can be added without choosing a model |
| Product detail | Model selector pre-filled from the remembered phone (required — shows `Choose your phone model` instead of a disabled button), colour swatches, quantity, **Add to bag / Buy now**, trust icons (Free shipping · COD · 7-day returns · Warranty) and spec accordions (Description, Material & protection, Compatibility, What's in the box, Warranty & returns) |
| Bag drawer | Quantity ±, remove, **selected model on every line**, free-shipping progress bar, one add-on suggestion, collapsible coupon field (`CASENEW10`), totals, trust line |
| Guest checkout preview | Contact and address fields, **PIN code fills city and state**, delivery estimate dates, **UPI (default) / Cards & netbanking / Cash on delivery (+₹49)** and EMI hint above ₹3,000 — clearly labelled **Concept Demo · No payment processed** |
| Offers & bundles | Live bundle deal block plus two bundle cards |
| Trust row, reviews, footer | Four-column footer (Shop, Support, Company, Policies), WhatsApp link, seller & grievance details, payment badges, `Concept Demo · Built for Showcase` |

### Predictive search
- Starts at **3 characters** and prioritises **model collections**, then products, then pages.
- Shorthand and synonyms: `16pro`, `ip 16 pro`, `s25 ultra`, `iphone 16 series`, `samsung`.
- Typo tolerance (`iphnoe 16 pro` → iPhone 16 Pro collections), with a “Showing closest matches” line.
- No-result searches never dead-end: they show the **model finder shortcuts + bestsellers**.

---

## Design system

| Token | Value |
| --- | --- |
| Layout | Mobile-first at 390 px · breakpoints 768 px / 1280 px · container max 1200 px · 8 px spacing grid |
| Type | `Inter` self-hosted via `@fontsource/inter` — body 16 px, H1 28 px (scales to 42 px on desktop hero), H2 22 px, price 20 px bold, line-height 1.5 |
| Controls | Buttons 48 px tall, 8 px radius; touch targets 44 × 44 px minimum |
| Colour | Off-white paper `#faf8f4` + surface white, charcoal ink `#17181c`, brand blue `#1e46c4`, sale orange `#c2410c` — all text pairs above WCAG AA (4.5:1) |
| Currency | INR only — `₹799`, `₹1,299`, `38% OFF` |

Colour tokens live in `src/index.css` under `@theme`.

## Catalogue model

Products follow the brief’s recommended structure (**one product per design per series**):

- `tags` are modelled as fields: `category`, `features` (magsafe, anti-yellow, camera-protection, wireless-charging-friendly), `models`
- **SKU pattern:** `CN-TYPE-DESIGN-MODEL-COLOR` (e.g. `CN-CLR-AIR-IP16S-CLR`)
- Product attributes feed the spec accordions: material, thickness, weight, MagSafe, warranty, what’s in the box
- Collections are **rules, not lists**: category tiles and model filters are derived from the same data

Everything lives in `src/data/catalog.js` — adding a model or product needs no component changes.

## Project structure

```
src/
  App.jsx                 state: remembered phone, bag, overlays, filters, coupon
  data/catalog.js         brands, models, products (tags, SKU, attributes, copy)
  data/content.js         trust points, reviews, offer lines
  lib/search.js           predictive search: synonyms, typo tolerance, ranking
  lib/format.js           INR formatting, shipping/COD rules, PIN → city/state
  components/             AnnouncementBar, Header, Hero, ModelFinder, SearchOverlay,
                          CategoryTiles, Catalog, ProductCard, ProductModal,
                          ModelSheet, CartDrawer, Offers, TrustRow, Reviews,
                          Footer, Toast, icons
public/images/            studio product shots (800×1000 WebP, 4:5) + hero
scripts/process_images.py crops the generated studio shots to 4:5 and exports WebP
scripts/deploy.sh         builds and pushes dist/ to the gh-pages branch
qa_live.py                Playwright check of the live URL (desktop 1440 px + mobile 390 px)
```

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173/casened-store-demo/
npm run build      # static build into dist/
npm run preview    # serve the production build
npm run deploy     # build + publish dist/ to gh-pages
```

### Live verification

```bash
python qa_live.py
```

Runs the full flow on https://eunbino.github.io/casened-store-demo/ at 1440 px and 390 px: asset status codes, console errors, broken images, horizontal overflow, finder filter + `localStorage`, sticky header, predictive search cases, model sheet rule, modal validation, bag, coupon, checkout preview, PIN lookup, COD fee, footer and demo labels.

## Phase 1 scope vs. later phases

**In scope here:** the shopper-facing Phase 1 MVP above, as a static demo.

**Not in this demo (by design):** real payments/UPI intent or QR, order placement, admin panel & CSV import, WhatsApp/email automation, GA4/Meta Pixel, policy pages beyond footer links, accounts/OTP sign-in, reviews with photos, wholesale enquiry. The 60-page brief describes these as Phase 2 or launch work; the UI is laid out so they can be added without redesigning the system above.

## Images

All product and lifestyle images were generated for this demo in a consistent warm off-white studio style (no text, no logos in-image) and cropped to 4:5 WebP. Alt text follows the brief’s naming pattern, e.g. “CASENED clear case for iPhone 16 Pro, back view”.
