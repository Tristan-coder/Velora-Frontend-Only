# VELORA

**Every Flavor Tells a Story.**

A fictional contemporary fine-dining website designed for a restaurant portfolio. Explore a seasonal Philippine menu, walk through the dining room, and try a table reservation. No real venue, booking, payment, accounts, or database is connected.

![VELORA homepage](docs/VELORA-Homepage.png)
## Open the Windows demo

1. Install **Node.js 24 LTS** if needed.
2. Extract the complete VELORA ZIP to a normal folder. Keep `dist/`, `scripts/`, and the launcher together.
3. Double-click **Start VELORA.cmd**, then open **http://127.0.0.1:4180** in Edge or Chrome. Leave the launcher window open. The packaged preview does not require `npm install`.

**Client walkthrough:** Open Menu, select Seafood, search for “butter”, open Brown Butter Scallops, and save it. Then open Reservations, choose a future non-Monday and an available evening time, click **Use sample guest**, and confirm. Refresh the confirmation to see the same demo reference, or use **Print summary**. Try the Gallery’s arrow keys and Escape.

## Source setup

In PowerShell, inside this folder:

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd run check
npm.cmd test
npm.cmd run build
npm.cmd start
```

Stop the development server with Ctrl+C before entering further commands, or use a second terminal. The static deploy directory is `dist/`.

Run browser checks against `npm.cmd start` from a second terminal:

```powershell
npx.cmd playwright install chromium
npm.cmd run test:browser
```

## Cloudflare Pages

Import the GitHub repository in **Cloudflare → Workers & Pages → Pages**. Set the production branch to `main`, build command to `npm run build`, and output directory to `dist`. Set `NODE_VERSION` to `24` if the configured build image uses another Node version. Leave the repository root blank unless VELORA lives in a subfolder. See [Cloudflare Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/) and [build image settings](https://developers.cloudflare.com/pages/configuration/build-image/).

Alternatively, upload the prebuilt `dist/` contents as a Pages Direct Upload. Upload the contents of `dist/`, not the full source package. Verify the homepage, a deep link such as `/menu/`, and that a made-up path returns the custom 404. The project is not connected to a Cloudflare or GitHub account in the delivered demo.

Optional build variables:

- `SITE_URL` sets the public origin used for canonical tags.
- `PUBLIC_FORMSPREE_ENDPOINT` enables the inquiry form with a verified HTTPS Formspree endpoint, e.g. `https://formspree.io/f/FORMID`. Unset by default. Without it, the form only validates, never sends or stores an inquiry. Configure production privacy and abuse controls before enabling.

## How it is built

- **Astro:** eight pre-rendered routes, shared shell, responsive images, static gallery markup, SEO, and a real static 404.
- **React Islands:** the menu explorer and three-step reservation form hydrate only on their own routes. Gallery navigation, confirmation, and the contact preview use scoped scripts.
- **Tailwind CSS + TypeScript:** shared tokens, accessible native dialogs, keyboard controls, and reduced-motion styling. Manrope and Cormorant Garamond are self-hosted; included Open Font License copies are in `licenses/`.
- **Zod and browser storage:** schema validation for reservations and contact. Favorites and demo bookings stay in localStorage. The confirmation page only reveals the current tab’s booking via sessionStorage, never via a public booking ID or query parameter.
- **Fictional availability:** Tuesday–Sunday, 5:00–9:00 PM Manila time. Past dates/times and parties above 8 are rejected. Friday/Saturday at 7:00 PM and select large-party slots are unavailable by design. This is not shared inventory and does not guarantee a table.
- Use fictional guest details only. **Reset demo data** in the footer clears Velora’s local favorites and reservations on the current browser origin. Stylized restaurant and dish photos are AI-generated for this concept, not photos of an operating venue.

The brand wordmark and transparent PNG are in `public/brand/`; the square icon is `public/favicon.svg`.

## Verification

The automated suite checks the production preview: 12 domain tests; all eight route states at 320, 390, 820, and 1440 pixels; menu search and favorites; keyboard gallery; reservation validation, refresh, tab isolation and storage failure; inquiry preview; and automated axe checks on five pages. A local pre-release Lighthouse run scored the home and menu routes 99 and 100 in Performance, both 100 in Accessibility and SEO. Scores vary by environment and are not a full accessibility audit.

The packaged static preview was tested using Node and Chromium. A live Cloudflare deployment was not performed. The local Wrangler emulator parsed the Pages header rules but could not start in the build sandbox.
