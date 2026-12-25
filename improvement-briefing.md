# Grupo JB Website — Visual & Functional Improvement Briefing

After inspecting both the live site (`https://grupo-jb-website.vercel.app/`) and the source code (`index.html`, `styles.css`, `app.js`, `data.js`), here is a structured briefing of **what to improve**, **why it happens**, and **how to fix/upgrade it** — divided into Visual Design, Functionality/UX, and Production Readiness.

---

## Phase 1 — Immediate Bug Fixes (Quick Wins, Highest Visual Impact)

These are exact code mismatches currently breaking the live UI. All of them can be fixed in under an hour:

| # | Issue | Root Cause in Code | How to Fix |
|---|---|---|---|
| **1** | **Broken card images** (blank white void on `#home`/`#services`; stretched/squashed images on `#catalog`) | `styles.css` expects `<div class="card-img"><img></div>`, but `app.js` applies `class="card-img"` directly to `<img>` (so `width: 100%; object-fit: cover;` never applies). | Wrap card images in `<div class="card-img">...</div>` in `cards()` and `catalog()`, or add `width: 100%; object-fit: cover;` directly onto `img.card-img` in `styles.css`. |
| **2** | **Invisible CTA button & indented eyebrow** on the gold pre-footer banner | `cta()` in `app.js` calls `btn('quote', t('quote'))` without `'dark'`, placing a gold button on a gold background. `.cta .eyebrow:before` is also gold-on-gold. | Change to `btn('quote', t('quote'), 'dark')` in `app.js`, and style `.cta .eyebrow { color: var(--navy); }` + `.cta .eyebrow:before { background: var(--navy); }` in `styles.css`. |
| **3** | **Double arrows (`Saber mais → ↗`, `Pedir orçamento → ↗`)** | `app.js` appends `' →'` inside `link()` and `sectorCards()`, while `styles.css` also adds `.link:after { content: '↗'; }`. | Remove `' →'` from `app.js` (keep only the CSS `↗` icon, or vice versa). |
| **4** | **Duplicated street address** in Footer & Contact pages | `details()` in `app.js` prints `<strong>t('address')</strong>` above the hardcoded address — but `UI.address` in `data.js` contains the street address itself instead of a label. | Add an `addressLabel: ['Endereço', 'Address', 'Adresse']` key in `data.js` (or update `UI.address` to the label) and use it in `details()`. |
| **5** | **Catalog filter buttons show no active state** | `catalog()` in `app.js` adds class `active` (`pill active`), while `styles.css` styles `.pill.on`. | Standardize both to `.pill.active` (or `.pill.on`). |
| **6** | **Navbar loses active underline on filtered Catalog (`#catalog/agro`)** | `nav()` in `app.js` only checks `route.startsWith('service/')`, not `catalog/`. | Add `\|\| (k === 'catalog' && route.startsWith('catalog/'))` (and `sector/` if desired). |
| **7** | **Process numbers (`01–05`) appear muted gray instead of bold gold** | `styles.css` styles `.step b { color: #f3bd5c; font-size: 32px; }`, but `home()` in `app.js` renders `<span class="number">`. | Change `<span class="number">` to `<b>` in `home()` (or style `.step .number` in `styles.css`). |
| **8** | **Mobile menu missing "Pedir orçamento" CTA** | `.nav-actions .button` is hidden below `1050px`, and `#nav` doesn't include a quote link on mobile. | Render a mobile-only CTA button inside `#nav` (visible on `@media (max-width: 1050px)`) and toggle `#menu-toggle` text between `☰` and `✕`. |

---

## Phase 2 — Visual & UI Polish

### 1. Typography Upgrade
- **Current state:** `body` uses `Arial, Helvetica, sans-serif` with `font-weight: 800`, causing Chrome on Windows to render heavy, wide **Arial Black** headings that wrap awkwardly across 5–6 lines in the hero.
- **How to improve:**
  - Load a crisp modern corporate pairing via Google Fonts or self-hosted `.woff2` (e.g., **Plus Jakarta Sans** or **Montserrat** for headings + **Inter** for body copy).
  - Tighten hero `h1` scale (`clamp(36px, 4.8vw, 68px)`) and constrain `max-width: 680px` so the headline lands cleanly in **3 lines** on desktop, keeping the hero CTA buttons well above the fold and clear of the bright oil-rig lights on the right.

### 2. Brand Identity & Logo Integration
- **Current state:** `assets/logo.png` is an abstract colorful ribbon with no company name beside it, and in the dark navy footer it sits inside an abrupt solid white rectangle (`.footer-logo { background: white; padding: 8px; }`).
- **How to improve:**
  - Pair the logo mark with a clean **"GRUPO JB"** wordmark in the header and footer for instant brand recall.
  - Export a transparent PNG/SVG logo (with subtle rounded container or dark-theme variant in the footer) so it blends naturally on `#0d1727`.

### 3. Photography Quality & Variety
- **Current state:** Only 5–6 photos are recycled across the whole site; `luanda.jpg` has strong vertical moiré/scan lines, and `platform.jpg` has a visible light-blue diagonal wedge artifact in the top-left corner and pixelates in wide hero banners.
- **How to improve:**
  - Replace `luanda.jpg` and `platform.jpg` with clean, high-resolution, properly licensed landscape photos (minimum `1600px` wide for banners, `800px` wide for cards) compressed as **WebP/JPEG**.
  - Add **4–6 additional sector-specific photos** (e.g., industrial valves/pumps, automation/control room, commercial agriculture/logistics, engineering supervision) so neighboring cards never repeat the exact same image.
  - Add explicit `width` and `height` attributes (or CSS `aspect-ratio`) to all images to resolve the DevTools `Lazy-loaded images should have explicit dimensions` CLS warning.

### 4. Contrast, Alignment & Micro-Polish
- **Hero & Sector Cards:** Strengthen the dark gradient overlay (`::after`) behind the bottom-right `LUANDA · LUBANGO · ANGOLA` tag and behind the gold `SECTORES DE ACTUAÇÃO` eyebrows on sector cards so text passes WCAG AA contrast over bright image regions.
- **Contact Page (`#contact`):** Remove the triple `"Contactos"` repetition — use distinct, aligned subheadings (e.g., Left: `"Fale connosco"` / Right: `"Enviar mensagem"`), align both column tops vertically, and underline/accent the `"Política de privacidade"` link inside the consent checkbox.
- **Scroll-Reveal Animations:** Shorten `.reveal` transition from `0.65s` to `0.3s` with `rootMargin: "0px 0px -40px 0px"` (or reveal above-the-fold elements immediately) so fast scrollers never see washed-out or blank sections.
- **FAQ Accordion (`#faq`):** Replace raw browser triangles (`▶`) with custom `+` / `−` or chevron indicators and subtle hover/open borders.

---

## Phase 3 — Functionality, UX & Conversion Improvements

### 1. Real Form Submission (Upgrade from `mailto:` Only)
- **Current limitation:** Forms only trigger `location.href = 'mailto:...'`. Many corporate desktop users rely on webmail (Gmail/Outlook Web) with no local default mail app configured, causing form submissions to fail silently.
- **How to improve:**
  - Connect `#inquiry` to a zero-backend or serverless submission handler (**Formspree**, **Web3Forms**, **Resend**, or a lightweight **Vercel Serverless Function** `/api/contact`) with instant inline success/error feedback — keeping `mailto:` only as a fallback.
  - Add client-side validation styling (inline field error messages instead of browser-only tooltips) and a honeypot field for spam protection.

### 2. Context-Aware Quote Requests
- **Current limitation:** Clicking *"Pedir orçamento"* from a specific service (`#service/oil-consulting`) or catalog item opens `#quote` with an empty *"Área de interesse"* dropdown.
- **How to improve:**
  - Support pre-filled quote routes such as `#quote/oil-consulting` or `#quote?item=Bombas` so the dropdown (and optional subject line) automatically pre-selects the service or product family the user just clicked.

### 3. Direct B2B Communication Channels (Angola Market Fit)
- **How to improve:**
  - Add a **WhatsApp Business** direct link/button on `#contact`, `#quote`, and optionally the top utility bar — in Angola's B2B and commercial sectors, WhatsApp + phone are frequently the fastest conversion paths.
  - Embed an interactive **Google Maps** iframe (or clean styled map card) directly on `#contact` instead of only an external button, since `.map` CSS already exists in `styles.css`!

### 4. Catalog & Search/Filter Usability
- **Current limitation:** `#catalog` has only 4 broad illustrative items and clicking a filter scrolls back to the top of the page (due to `window.scrollTo(0, 0)` on every hash change).
- **How to improve:**
  - Avoid resetting scroll to top when switching filter pills within `#catalog/*` — update the grid in place for a snappy app-like experience.
  - Expand product cards with **bullet specs / typical applications** or downloadable PDF capability sheets (e.g., *Brochura Institucional PDF*) to turn browsers into qualified leads.

### 5. Accessibility & Interaction Details
- **Lightbox (`#lightbox`):** Trap focus inside the modal when open and return focus to the triggering gallery button when closed.
- **Mobile Menu:** Close the menu automatically when tapping outside it or pressing `Escape`.
- **Back-to-Top Button (`#back-top`):** Hide or slightly reposition on mobile when the user is focused inside a form input/textarea so it doesn't cover the bottom-right corner of the message field.

---

## Phase 4 — Content, SEO & Production Readiness

1. **Resolve Unfinished Placeholder Pages (`#portfolio`, `#team`, `#partners`, `#cert`):**
   - `Portfólio` is in the primary top navigation bar, yet leads to an empty dashed-border "coming soon" box — this hurts credibility with B2B clients.
   - **Action:** Either populate `Portfólio` with anonymized sector case studies / capability highlights (e.g., *"Projecto típico — Mobilização de válvulas e instrumentação"* without disclosing confidential client names) or temporarily remove `Portfólio` from the main top nav until real project cards are approved.
2. **Verify Legal Company Name vs. Domain Spelling:**
   - Confirm whether `Grupo J. Broders-Comércio Geral, Lda` (`"Broders"`) is the official legal registration vs. `geral@grupojbrothers.com` (`"brothers"`).
3. **Final Legal Text:**
   - Replace the *"Texto provisório, sujeito a validação jurídica"* draft notice on `#privacy` and `#terms` before official launch.
4. **SEO, Open Graph & Routing:**
   - Add Open Graph (`og:title`, `og:description`, `og:image`, `og:url`) and Twitter Card meta tags to `index.html` so links shared on **WhatsApp and LinkedIn** render a rich branded preview instead of a bare URL.
   - Add `robots.txt`, `sitemap.xml`, and structured data (`JSON-LD Organization` schema with Luanda address, phone, NIF, and sectors).
   - Longer-term: consider moving from hash URLs (`/#services`) to clean History API routes (`/services`) with Vercel rewrites (or static pre-rendered pages) so each page and language can be indexed cleanly by Google.

---

## Suggested Action Plan (Priority Order)

1. **Sprint 1 — Fix Broken UI & Quick Wins (1–2 hours):** All 8 items in Phase 1 (card images, CTA button contrast, double arrows, duplicated address, catalog pill active state, navbar active state, process numbers, mobile menu CTA).
2. **Sprint 2 — Visual Upgrade (Half day):** Load web fonts, refine hero sizing & scrims, clean up footer logo + header wordmark, replace moiré/artifacted photos, align `#contact` headings, polish FAQ & reveal timing.
3. **Sprint 3 — Lead Conversion & Functionality (1 day):** Real form submission endpoint, context-aware `#quote` pre-selection, in-place catalog filtering, WhatsApp CTA, embedded map on `#contact`, and Open Graph tags.
4. **Sprint 4 — Launch Readiness:** Finalize or hide placeholder pages (`Portfólio`, `Equipa`, etc.), confirm `"Broders"` vs. `"Brothers"`, and publish final legal copy.
