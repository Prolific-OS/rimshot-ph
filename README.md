# Rimshot PH website

Storefront UI for Rimshot Drumsticks ("The Philippines' No.1 drumstick brand").
Front end only: the cart, checkout and catalog will come from **open_carts**
once the Rimshot store is set up there.

Live: https://rimshot-ph.vercel.app

```bash
npm install
npm run dev        # http://localhost:4120
npm run typecheck && npm test
```

## Where things are

| Path | What |
| --- | --- |
| `data/catalog.ts` | Products copied from rimshot.ph (2026-12-02), shaped like open_carts products: prices in centavos, `options`, `variants`, `media` |
| `lib/commerce.ts` | The only place pages read the catalog. Swap to `OpenCart.products.list()` here |
| `data/site.ts` | Stores, artists, socials, the five shop steps |
| `lib/stick.ts` | Draws a stick's profile from its specs (used by the size guide and product pages) |
| `components/cart/*` | Client cart in `localStorage`; checkout sends the order by email for now |
| `public/media` | Photos (WebP) and shop clips (MP4) picked from the owner's Drive |

## Wiring open_carts later

1. Create the Rimshot store in open_carts and import the catalog.
2. Load the SDK (`OpenCart.init({ storeId, publicKey, apiBase })`) and make
   `lib/commerce.ts` call `OpenCart.products.list()` / `.get(slug)`.
3. Replace the `mailto:` in `components/cart/CheckoutForm.tsx` with the open_carts
   checkout, and fire `OpenCart.track()` on product view, add to cart and checkout.
