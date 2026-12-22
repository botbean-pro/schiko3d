# schiko 3d

Shop site for schiko 3d. Built with React Router (framework mode), Vite and matter-js for the 2D physics.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build
npm run typecheck
```

## Publishing

Every push to `main` publishes the site to https://botbean-pro.github.io/schiko3d/ (`.github/workflows/pages.yml`, progress on the repo's Actions tab).

GitHub Pages only serves plain files, so `npm run build:pages` writes every page out as HTML. `npm run build` makes the normal version, which runs on a Node server (`npm start`, or the Dockerfile). Anything that needs a server, like taking payments, only works in that one.

## Where to change things

| I want to…                                 | Edit                                             |
| ------------------------------------------ | ------------------------------------------------ |
| Add products, prices, photos, shop sections | `app/data/products.ts` (photos go in `app/assets/products/`, see the README there) |
| Change the name, nav links, hero text, currency | `app/config/site.ts`                         |
| Change how things float, bounce and throw  | `physics` in `app/config/site.ts` (options documented in `FloatingBackground/physics.ts`) |
| Change what floats on phones               | `phoneItems` in `app/config/site.ts` (how many), `SPOTS` in `FloatingBackground.tsx` (where). They drift by themselves there: no physics, a tap opens them |
| Change colors and fonts                    | `:root` in `app/app.css`                         |
| Change corner sizes or curve smoothness    | `app/config/theme.ts`                            |
| Wire up a real Buy button / cart           | `app/lib/checkout.ts`                            |
| Write the About page                       | `app/pages/about/about.content.ts`               |

## Layout

```
app/
  config/      site.ts (words, links, physics) · theme.ts (radii, curve smoothness)
  data/        products.ts (products + shop sections)
  lib/         squircle.ts (G3 corner math) · curves.ts (waves, blobs) · checkout.ts · format.ts · scroll.ts
  components/  shared, reusable pieces
    Squircle/      any element with G3-smooth corners (style with --sq-fill, --sq-stroke, --sq-shadow)
    Button/        capsule button: renders a Link, <a> or <button>
    Navbar/        floating top bar
    ProductCard/   one product in the shop grid
    ProductModal/  the buy / more info popup
    BuyButton/     Buy button driven by lib/checkout.ts
    MediaFrame/    photo clipped to a squircle, with a placeholder until photos exist
    Shapes/        <Wave> and <Blob>
    Footer/
  pages/
    home/
      HomePage.tsx               decides what floats in the hero (buildFloatingItems)
      components/
        FloatingBackground/      physics layer: drag to throw, right-click or hold to inspect
        HeroTitle/               the big wobbly title
      sections/Hero, sections/Shop
    about/        AboutPage.tsx · AboutPage.css · about.content.ts
  routes/         thin route files that render pages/
```

## About the curves

Every rounded shape uses `Squircle`, which draws superellipse corners (exponent 4). Their curvature eases to zero where they meet the straight edges, so they are G3 continuous; CSS `border-radius` is only G1. Waves and blobs are built from sine waves, which are smooth everywhere.
