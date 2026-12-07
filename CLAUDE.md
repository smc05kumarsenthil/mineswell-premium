# CLAUDE.md

Marketing site for Mineswell Services, a mining equipment maintenance and field-support company. It's a small React 18 + Vite 5 single-page app. See README.md for user-facing docs.

## Commands
- `npm run dev`: dev server on http://localhost:5173 (launch config in `.claude/launch.json` uses `--port 5173 --strictPort`)
- `npm run build`: builds into `dist/`
- `npm run format`: Prettier (`.prettierrc.json`: 4 spaces, single quotes, width 100). Run it after editing. Long prose strings are intentionally left unsplit.
- No tests, linter or TypeScript. `typescript` is in deps but unused; everything is `.jsx`.

## Layout (the whole app is 3 source files)
- `src/App.jsx`: **all** content, routing and components (`App`, `Footer`). Data lives at the top as constants: `services`, `serviceDetails` (keyed by slug), `capabilities`, `sections`, `whatsapp`, `email`.
- `src/styles.css`: all styling and theme variables (`[data-theme]` on `<html>`).
- `src/main.jsx`: entry point only.
- `index.html`: meta tags, plus an inline script that sets the theme before first paint.
- `public/`: `hero-drill.jpg`, `logo.svg`, `web.png`. Referenced by absolute paths (`/logo.svg`).

## How it works
- The home page is one scrolling page with sections `home | services | clients | contact` (nav also lists `about` and `projects`, which are sub-pages). Navigation uses `go(id)` → `scrollIntoView`.
- Sub-pages use hash routes. `routeFromHash()` + a `hashchange` listener drive the `route` state: `null` is home, `'about'` is the `#/about` page (sub-pages are listed in the `pages` array), and `'service:<slug>'` is `#/services/<slug>`. `servicePage` is derived from `route`. Sub-pages hide the section nav, and nav entries listed in `pages` route to the page instead of scrolling (handled in `go`).
  - The home page has **no** about section. "About" is its own page with company values (`values`) and a Leadership section with two profiles side by side (`.leaders` grid).
  - The profile data is in the `leaders` array (name, `focus`, optional `photo`, `highlights`, `bio`, `career`). No job titles: the user removed "Managing Director". Facts the user supplied, don't add beyond these without asking:
    - Sumeet Kumar (sales side): close to 24 years in surface drilling equipment maintenance and service; started in technical support; held management roles at Sandvik and Revathi Equipment India Limited (exact name confirmed); led service teams; worked with sales teams on business development.
    - Dasmat Majhi (service side): almost 22 years of experience, all with Sandvik before Mineswell, on surface drill rigs (Down the Hole (DTH) and Top Hammer). At Sandvik: service engineer, then specialist, then led the technical team at site level. Pronouns not stated, so the copy uses the name instead of "he". Photo `/dasmat-majhi.jpeg`.
  - "Projects" is its own page (`#/projects`): an interactive map (`ProjectMap` component) plus the site list, followed by the "Field capability" block (`capabilities`), which used to be the home `#projects` section. The data is in `projects` (name, site, district, state, `coords` [lat, lng]) and `hq` (the Rourkela base marker). The names and locations were supplied by the user; the `coords` are **approximate** (town level) and still need confirming. The view buttons are derived from the states in `projects`. Optional fields: `type` (e.g. 'Iron ore') and `status: 'completed'` for closed projects. Completed sites get a muted, non-pulsing pin and a "Completed" tag in the list, and the intro counts only current sites (`currentProjects`). KCCL, Rowghat (Chhattisgarh, iron ore) is a closed project. Its district (Narayanpur) and coords are my guess and still need confirming.
  - Between the map and the capability block there is a "Contract types" section (`contracts` array, `.contractGrid`). The 8 contract types were supplied by the user. The expansions of AMC, FMC, CPM and CPH are the standard industry terms.
  - The map uses Leaflet (npm `leaflet`) with OpenStreetMap tiles. It is loaded with a dynamic `import()` so it ships as a separate chunk and only on that page. Dark theme inverts the tile pane with a CSS filter. Markers are `L.divIcon`s styled by `.mapPin` (no Leaflet image assets). `.mapFrame` uses `isolation: isolate` to keep Leaflet's z-indexes below the fixed nav. Scroll-wheel zoom is off, and so is one-finger drag on mobile, so the page still scrolls normally.
  - "Gallery" is its own page (`#/gallery`, `Gallery` component). It shows **every image in `public/gallery/`**, newest file first. The list comes from `import galleryPhotos from 'virtual:gallery'`, a virtual module built by the `gallery()` plugin in `vite.config.js`. In dev, the plugin watches the folder and reloads the page on add or remove; for production, rebuild after changing the folder. Don't hard-code photo lists. The grid is a CSS-columns masonry (`.galleryGrid`), and the viewer is a native `<dialog class="lightbox">` with arrow keys, swipe and Esc. Filenames carry no captions, so alt text is generic ("Mineswell site photo N of M").
  - Service slugs: `adhoc`, `maintenance`, `drilling`. To add a service, add the entry to both `services` and `serviceDetails` with the same slug.
  - Clients are a **home-page section** (`#clients`, just above contact), not a separate page. It's an auto-scrolling strip (`.marquee`) that renders the `clients` array twice for a seamless loop; the second copy is `aria-hidden`. It pauses on hover or keyboard focus. With reduced motion, the copy is hidden and the strip becomes manually scrollable.
  - The `clients` array currently holds **placeholder data**, because the user doesn't have real names yet. `logo` is optional (files go in `public/clients/`); without one, the card shows the client's initials.
- Home service cards (`.serviceGrid` / `.card` in CSS) show only the number, icon and title. Hover or focus reveals the text: a blue fill sweeps up and the content expands using a `grid-template-rows` 0fr→1fr transition. Touch devices (`hover: none`) show the content always. Each `services` entry has an `Icon` (lucide component).
- Scroll reveal: one IntersectionObserver in `App` (it re-runs on `servicePage` change) adds `.in` to any `[data-reveal]` element. The values are:
  - `up`: the element fades and rises.
  - `stagger`: the children animate in turn; `--i` comes from nth-child.
  - `group`: no generic style; it's used by `.serviceGrid`, whose cards have their own `.serviceGrid.in .card` rules.
- Motion rules live in the "Motion" block of `styles.css` (keyframes, hero load-in, hover nudges). Keep it subtle. Shared easing is `--ease` on `:root`. A `prefers-reduced-motion` block disables all motion and forces reveal elements visible, so update it when adding new hidden-until-revealed styles.
- The theme is stored in `localStorage.theme`; `useEffect` syncs `data-theme` and the `theme-color` meta tag. All storage access is wrapped in try/catch, so keep it that way.

## Conventions
- Keep everything in `App.jsx` unless it grows substantially. Don't add a router or CSS framework.
- Accessibility is deliberate: aria-labels, `.sr` text, a skip link and `aria-hidden` icons. Preserve these.
- Formatting is handled by Prettier; don't hand-compact JSX onto single lines.
- WhatsApp links are built with `waLink(message)`; don't hard-code encoded wa.me URLs.

## Gotchas
- `dist/` is **committed** (not gitignored). Rebuilding replaces the hashed assets in `dist/assets/`.
- Confirmed contact details (from the user):
  - Phone/WhatsApp: `+91 91992 62531`. The constants `phone` (display) and `tel` (link) are used by the contact section and the footer; `whatsapp` and `talkToUs` hold the wa.me links.
  - Address: 1st Floor, Plot No. 379/3698, Partatoli, Jalda, Rourkela, Odisha 769043 (footer). The hero location is "Rourkela, India".
