# Harmony IT Consultancy (`harmonyitc.dev`)

Company website and client showcase for **Harmony IT Consultancy**, built with **Vue 3**, **Vite**, **Vue Router 4**, and a **Vercel Function** inquiry endpoint, deployed to **Vercel** via GitHub integration.

## Routes

| Path | View | Description |
| :--- | :--- | :--- |
<!-- Gene - Dec, 19, 2026: update routes summary to match current Home and Projects views -->
<!--
| `/` | `HomeView` | Hero with Pitch Focus Switcher + `HarmonyMotionStage` kinetic showcase, 4 Core Pillars, Comparison Matrix, and unified closing CTA |
| `/about` | `AboutView` | Founding Team showcase (Paulo, Gene, Bry), 4-step working process, and unified bottom CTA |
| `/projects` | `ProjectsView` | Platform-filtered SwitchFiber portfolio (`Web Portals`, `Admin Console`, `Mobile App`), deep-link support (`?case=<id>`), and Case Study modal with screenshot zoom + prefilled Contact CTA |
-->
<!-- Gene - Dec, 26, 2026: document dedicated /projects/:slug routes, SwitchFiberEcosystem, CommandPalette, and hardened Contact Studio -->
| `/` | `HomeView` | Editorial hero with `HeroWaveField`, drag-to-orbit `HeroParticleOrb`, kinetic marquee, Capabilities accordion, interactive `SwitchFiberEcosystem`, SwitchFiber work bento, and unified closing CTA |
| `/about` | `AboutView` | Founding Team showcase (Paulo, Gene, Bry) with anchor links, 4-step working process, and unified bottom CTA |
| `/projects` | `ProjectsView` | Interactive `SwitchFiberEcosystem` loop + alternating SwitchFiber showcase rows linking to dedicated case studies (with `?case=<id>` redirect compatibility) |
| `/projects/:slug` | `ProjectDetailView` | Dedicated shareable SwitchFiber case study pages (`switchfiber-admin`, `switchfiber-subscriber`, `switchfiber-mobile`) with lightbox zoom, architecture notes, shipped modules, and static prerendered SEO |
| `/contact` | `ContactView` | Open architectural Contact Studio with scope/type/timeline selectors, session draft persistence, live brief preview, live PHT studio clock, and hardened `/api/contact` delivery |

## Minimal Text Toggle

All copy, links, founder profiles, project case studies, and display flags live in [`src/data/siteContent.js`](src/data/siteContent.js).

- Set `DISPLAY_CONFIG.showExtendedCopy` to `false` (default) to keep the minimal layout with verbose descriptions, subleads, and long founder bios hidden.
- Set `DISPLAY_CONFIG.showExtendedCopy` to `true` to display full explanatory paragraphs across all views.
- `DISPLAY_CONFIG.showHeaderCta` and `DISPLAY_CONFIG.showHomeMetrics` toggle the header CTA button and home impact strip.

## Project Structure

<!-- Gene - Nov, 29, 2026: Updated Project Structure annotations from Resend to Gmail SMTP (Nodemailer) -->
<!-- Previous lines:
│   └── contact.js              # Vercel Node Function (Resend email delivery + Custom Metrics)
│   │   └── contactInquiry.js   # Form validation, HTML escaping, Resend payload builder, query parsing
-->
<!-- Gene - Dec, 19, 2026: list current SEO prerender script, public metadata files, utilities, and logo component -->
<!-- Previous lines:
├── public/                     # Static root files (favicons, OG logo, robots.txt, sitemap.xml)
│   ├── utils/
│   │   ├── briefBuilder.js     # Brief formatting, fallback mailto builder, and platform filtering
│   │   └── contactInquiry.js   # Form validation, HTML escaping, Nodemailer options builder, query parsing
│   ├── components/             # AmbientBackdrop, SiteHeader, SiteFooter, HarmonyMotionStage, PillarArtwork, UnifiedCtaStrip, CaseStudyModal, BackToTop
-->
```text
harmonyitc/
├── api/
│   └── contact.js              # Vercel Node Function (Gmail SMTP via Nodemailer + Custom Metrics)
├── scripts/
│   └── prerender-seo.mjs       # Post-build static HTML SEO prerenderer (meta, canonical, JSON-LD)
├── index.html                  # Vite SPA entry point (SEO, Open Graph, favicons, Plus Jakarta Sans)
├── package.json                # Vue 3, Vue Router 4, nodemailer, @vercel/functions, Vite scripts
├── vite.config.js              # Vite configuration (@ alias -> src/)
├── vercel.json                 # Legacy .html -> clean route 301 redirects, SPA rewrite (excluding /api/), headers
├── public/                     # Static root files (favicons, OG logo, llms.txt, site.webmanifest, robots.txt, sitemap.xml)
├── src/
│   ├── main.js                 # App mount + modular CSS imports
│   ├── App.vue                 # Root shell (scroll progress bar, backdrop, header, route transition, footer, BackToTop, toast)
│   ├── router/index.js         # History routes + per-route canonical/meta updates
│   ├── data/
│   │   ├── siteContent.js      # Single source of truth for text, team, projects, and toggles
│   │   └── mediaAssets.js      # Vite-bundled image imports
│   ├── utils/
│   │   ├── briefBuilder.js     # Brief formatting, fallback mailto builder, and platform filtering
│   │   ├── contactInquiry.js   # Form validation, HTML escaping, Nodemailer options builder, query parsing
│   │   ├── particleOrbGeometry.js # 3D orb particle layout and geodesic shell helpers
│   │   └── seoMeta.js          # Shared route SEO metadata, JSON-LD builders, and prerender HTML
│   ├── composables/            # Clipboard toast, scroll lock, scroll-reveal/parallax, 3D tilt
│   ├── components/             # AmbientBackdrop, SiteHeader, SiteFooter, HarmonyLogoMark, HeroWaveField, HeroParticleOrb, HarmonyMotionStage, PillarArtwork, UnifiedCtaStrip, CaseStudyModal, BackToTop
│   ├── views/                  # HomeView, AboutView, ProjectsView, ContactView, NotFoundView
│   └── styles/                 # Modular CSS (tokens, base, components, pages, motion)
└── tests/siteLogic.test.js     # Node built-in unit tests for content config, inquiry validation, and filters
```

## Development

Requires **Node.js 20+** and **npm**.

```bash
# Install dependencies
npm install

# Start local Vite dev server
npm run dev

# Run unit tests
npm test

# Build production bundle to dist/
npm run build

# Preview production build locally
npm run preview
```

## Vercel Deployment (`https://harmonyitc.dev`)

- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
<!-- Gene - Nov, 29, 2026: Switched /api/contact documentation from Resend to free Gmail SMTP via Nodemailer -->
<!-- - **Environment Variables (for `/api/contact` email delivery via Resend):** -->
<!--   - `RESEND_API_KEY` — Resend API key -->
<!--   - `CONTACT_FROM_EMAIL` — Verified sender address on Resend (e.g. `HarmonyITC Website <noreply@harmonyitc.dev>`) -->
- **Environment Variables (for `/api/contact` free Gmail SMTP delivery via Nodemailer):**
  - `GMAIL_USER` — Gmail address authenticating SMTP (e.g. `harmonyitco@gmail.com`)
  - `GMAIL_APP_PASSWORD` — 16-character Google App Password (requires 2-Step Verification enabled on the Gmail account)
  - `CONTACT_FROM_NAME` *(optional)* — Display name in the `From` header (defaults to `HarmonyITC Website`)
  <!-- Gene - Nov, 24, 2026: Updated default/contact email to harmonyitco@gmail.com -->
  <!-- - `CONTACT_TO_EMAIL` *(optional)* — Recipient address (defaults to `inquiries@harmonyitc.com`) -->
  - `CONTACT_TO_EMAIL` *(optional)* — Recipient address (defaults to `harmonyitco@gmail.com`)
<!-- - If `RESEND_API_KEY` or `CONTACT_FROM_EMAIL` are not configured yet, the Contact form falls back cleanly to 1-click **Open Prefilled Email** and **Copy Brief**. -->
- If `GMAIL_USER` or `GMAIL_APP_PASSWORD` are not configured yet, the Contact form falls back cleanly to 1-click **Open Prefilled Email** and **Copy Brief**.
<!-- - `api/contact.js` emits low-cardinality Vercel Custom Metrics: `contact.submissions` and `contact.resend_duration_ms`. -->
- `api/contact.js` emits low-cardinality Vercel Custom Metrics: `contact.submissions` and `contact.smtp_duration_ms`.

## Contact

- **Website:** [https://harmonyitc.dev](https://harmonyitc.dev)
<!-- Gene - Nov, 24, 2026: Updated default/contact email to harmonyitco@gmail.com -->
<!-- - **Email:** `inquiries@harmonyitc.com` -->
- **Email:** `harmonyitco@gmail.com`
