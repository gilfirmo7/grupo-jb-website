# Comprehensive Visual Analysis — Grupo JB (`https://grupo-jb-website.vercel.app/`)

> **Site Architecture:** Client-side hash-routed SPA (`styles.css`, `data.js`, `app.js`) with Portuguese (`PT`), English (`EN`), and French (`FR`) language switching, covering `#home`, `#about`, `#services`, `#service/:slug`, `#sector/:slug`, `#catalog`, `#catalog/:filter`, `#portfolio`, `#contact`, `#quote`, `#team`, `#partners`, `#cert`, `#gallery`, `#careers`, `#faq`, `#privacy`, and `#terms`.  
> **Viewports Tested:** Desktop (`1440×900`) and Mobile (`375×812`, touch).  
> **Console / Network Check:** Zero JS runtime errors and zero failed HTTP requests (all assets return `200`/`304`). DevTools flagged **1 persistent audit issue**: `Lazy-loaded images should have explicit dimensions (count: 7 on home, up to 13 across views)` — which risks Cumulative Layout Shift (CLS). No custom web fonts are loaded via network requests.

---

## 1. First Impression, Visual Identity, Color Palette & Typography

- **First Impression:** Authoritative, corporate industrial B2B aesthetic anchored by a dark offshore-platform dusk hero, deep navy surfaces, and warm amber-gold accents. Above the fold it clearly communicates "Oil & Gas / Industrial Engineering", though the agribusiness pillar is visually absent until scrolling down. On closer inspection across sections and subpages, several noticeable CSS/media bugs (broken card image aspect ratios, an invisible yellow-on-yellow CTA button, double arrows on links, low-res scanned/moiré photography, and unfinished placeholder pages) undercut the solid layout foundation.
- **Color Palette:**
  - **Primary Dark Navy (`#0B162C` / `#0F1E36`):** Top utility bar, hero overlays, 3-pillar strip, 5-step process section, footer, secondary buttons. High authority and strong contrast.
  - **Accent Amber/Gold (`#E5A92E` / `#C88A1E`):** Primary CTAs, eyebrow markers, hero highlight words, active nav state, CTA banner background.
  - **Neutral Surfaces:** Crisp white (`#FFFFFF`) alternating with soft light gray (`#F4F5F7`) for clear section rhythm; muted slate gray for body copy.
  - **Brand Logo Mark:** A colorful geometric mesh/ribbon (`assets/logo.png`) containing yellow, orange, red, magenta, and purple — visually disconnected from the restrained navy-and-gold UI palette, and displayed **without a "Grupo JB" wordmark** beside it.
- **Typography:**
  - **No custom web fonts are loaded** — network requests show zero `.woff2` or Google Fonts files. On Windows Chrome, display headings fall back to **Arial Black** (ultra-wide, chunky letterforms) paired with system sans-serif (`Arial`/`Segoe UI`) for body text.
  - The Arial Black fallback makes multi-line display headings look overly wide, heavy, and dated compared to a refined modern corporate typeface (e.g., Plus Jakarta Sans, Montserrat, or Inter/Manrope).

---

## 2. Section-by-Section Visual Breakdown (Desktop `1440×900`)

1. **Top Utility Bar & Sticky Header:**
   - Slim dark navy utility bar (`Luanda · Lubango · Angola` on the left; phone & email on the right) scrolls away while the white main header stays sticky — good hierarchy and clean spacing.
   - Left logo displays only the abstract ribbon mark (no company name). Center nav (`Início`, `Sobre nós`, `Serviços`, `Catálogo`, `Portfólio`, `Contactos`) uses a gold underline for the active state. Right side has a clean `PT` language dropdown and gold `Pedir orçamento ↗` button.
   - Switching to `EN` works smoothly and translates navigation, hero, and buttons immediately.

2. **Hero Section (`#home`):**
   - Full-bleed dusk offshore oil rig background (`hero.jpg`) with a left-side dark gradient scrim.
   - **Typography & Vertical Footprint:** The H1 (`Soluções adequadas. Parcerias credíveis. Valor em Angola.`) wraps onto **5 massive lines**, pushing the two CTA buttons (`Serviços ↗`, `Sobre nós ↗`) down to the bottom edge of a `1440×900` viewport and pushing the 3-pillar strip below the fold.
   - **Foreground/Background Collision:** The last line (`Valor em Angola.`) extends rightward over the brightly lit oil rig (similarly in English with `Trusted partnerships.` / `Value in Angola.`), and the bottom-right `LUANDA · LUBANGO · ANGOLA` watermark sits directly over bright golden rig lights, reducing legibility.

3. **3-Pillar Value Strip (`01 Consultoria`, `02 Fornecimento`, `03 Gestão de projectos`):**
   - Clean 3-column dark navy band with subtle vertical dividers, bold gold numerals, crisp white titles, and muted subtitles. One of the strongest visual sections on the site.

4. **Sobre Nós Preview Section:**
   - 2-column split: tall industrial pipe/valve photo (`industry.jpg`) on the left with a gold `GRUPO JB • ANGOLA` badge overlay at bottom-left; text block + dark navy `Saber mais ↗` button on the right. Clean balance once faded in.

5. **Serviços Grid ("O que fazemos") — Major Visual Defects:**
   - 3×2 card grid on a light gray background.
   - **Broken Image Sizing:** 4 of 6 cards (`Consultoria petrolífera`, `Fiscalização e gestão de projectos`, `Captação de clientes`, `Serviços e materiais Oil & Gas`) render narrow portrait thumbnails flush-left, leaving **55–60% empty white space** to the right of the image inside each card header. The 2 agribusiness cards (`agro.jpg`) fill ~95% width with slight white margins.
   - **Double-Arrow Bug:** Every card link renders **`Saber mais → ↗`** (two arrows side-by-side).
   - **Heavy Asset Recycling:** The entire website reuses only **5 photos total** (`hero.jpg`, `platform.jpg`, `industry.jpg`, `agro.jpg`, `luanda.jpg`), so `industry.jpg` and `agro.jpg` repeat inside the same viewport.

6. **Sectores de Actuação ("Dois sectores. Uma visão integrada."):**
   - 2 large side-by-side full-bleed photo cards (`Petróleo e Gás` and `Agropecuária`).
   - Strong concept, but the small gold eyebrow `SECTORES DE ACTUAÇÃO` sits directly over bright sunlit/green regions of the photos with low readability, and both cards repeat the **`Saber mais → ↗`** double-arrow bug.

7. **5-Step Process Band ("Da necessidade à solução"):**
   - Dark navy band with 5 evenly spaced columns (`01 Identificar` through `05 Acompanhar`), crisp horizontal top rules, and clear white typography. Clean and well-proportioned (step numbers `01–05` are muted gray rather than gold like the hero strip).

8. **Pre-Footer Yellow CTA Banner ("Vamos desenvolver o seu próximo projecto?") — Critical Visibility Defect:**
   - **Invisible Button:** On the right side, `Pedir orçamento ↗` uses the **same gold/yellow background as the banner itself**, so the button container disappears completely and looks like unstyled floating black text.
   - **Invisible Eyebrow Dash:** The gold leading horizontal rule before `GRUPO JB` disappears against the gold banner, leaving `GRUPO JB` mysteriously indented ~35–40px from the left edge of the headline.

9. **Footer:**
   - 4-column dark navy layout (`Logo + tagline`, `Conhecer serviços`, `Saber mais`, `Contactos`) + legal copyright bar.
   - **Stark White Box Around Logo:** `logo.png` sits inside an abrupt, sharp-edged solid white rectangle on the dark navy background.
   - **Duplicated Address Bug:** Under `Contactos`, the street address (`Rua Manuel Augusto dos Santos, n.º 34, Maculusso, 1725, Luanda, Angola`) is printed **twice back-to-back** — once in bold (where a label like "Endereço" or "Sede" should be) and immediately again in regular weight underneath.
   - **Name/Domain Discrepancy:** Copyright reads `Grupo J. Broders-Comércio Geral, Lda` ("Broders") while the email is `geral@grupojbrothers.com` ("brothers") — worth verifying whether "Broders" is the exact legal registration or a typo.

10. **Key Subpages Inspected (Desktop):**
    - **`#about` (Sobre nós):** Uses `luanda.jpg` in both the hero banner and the content image immediately below it. `luanda.jpg` is **visibly low-resolution with strong vertical moiré / scan-line artifacts** across the sky and buildings (looks photographed/scanned from print). Vertical spacing between the legal NIF line and the `Equipa ↗` button is cramped.
    - **`#services` (Serviços):** Repeats the same narrow portrait-card image bug (huge white void on right) and `Saber mais → ↗` double arrows.
    - **`#service/oil-consulting` (Service Detail):** `platform.jpg` has a **visible light-blue/white diagonal triangle artifact in its top-left corner** and print-scan grain, and looks pixelated when stretched into the wide hero banner. Vertically centering short copy against a tall portrait image leaves a ~300px empty white gap above the left-column text. Breadcrumb skips `Serviços` (`Início / Consultoria petrolífera`).
    - **`#catalog` & `#catalog/agro` (Catálogo):**
      - **Severe Image Distortion:** Unlike `#services`, `#catalog` forces full width **without `object-fit: cover`**, visibly **stretching/squashing** `industry.jpg` (round valve wheels become wide ovals) and `platform.jpg` horizontally.
      - **Missing Active Filter State:** `Todos`, `Petróleo e Gás`, and `Agropecuária` buttons look completely identical even when filtered (`#catalog/agro`).
      - **Lost Active Nav Highlight:** Navigating to `#catalog/agro` drops the gold active underline on `Catálogo` in the top navbar.
      - Card CTAs also show double arrows (`Pedir orçamento → ↗`).
    - **`#portfolio` & `#team`:** Both are **unfinished dashed-border placeholder boxes** ("As fichas dos projectos serão disponibilizadas após validação..." / "Conteúdo em validação institucional..."), despite `Portfólio` being a primary top-level navigation link.
    - **`#contact` & `#quote`:**
      - On `#contact`, **"Contactos" appears as a large heading 3 times** simultaneously (banner H1, left-column H2, right-column H2), and the left/right column headings are vertically misaligned because the left column has an eyebrow (`— GRUPO JB`) while the right column does not.
      - Both pages repeat the **duplicated address bug** in the left column.
      - The privacy policy link (`Política de privacidade`) next to the checkbox lacks an underline or accent color to distinguish it as clickable.
      - Form uses a `mailto:` builder ("Preparar e-mail ↗") with a clear yellow disclaimer box explaining nothing is sent automatically.
    - **`#gallery`:** Uses `object-fit: cover` properly (proving the fix is straightforward), with clean 3-column framing, though it recycles the same 5 photos.
    - **`#faq`:** Functional 4-item native `<details>` accordion, though default browser disclosure triangles (`▶`) look unstyled.

---

## 3. Mobile Responsiveness Findings (`375×812`)

- **Overall Layout & Overflow:** No horizontal overflow detected across `#home`, `#contact`, or `#catalog`. Grids stack sensibly (3-pillar strip stacks vertically; 5-step process uses a clean 2-column grid; contact form stacks cleanly to 1 column with comfortable touch-sized inputs).
- **Header & Hamburger Menu:**
  - Top bar smartly hides the email to avoid wrapping, showing location + phone.
  - Header pairs the logo, `PT` selector, and hamburger button with comfortable tap targets.
  - **Missing Primary CTA in Mobile Navigation:** The gold `Pedir orçamento ↗` CTA from the desktop header disappears on mobile and is **not included inside the opened hamburger menu**, leaving mobile users without header access to quote requests.
  - Hamburger icon stays `≡` instead of toggling to `×` when open, and leaves a heavy orange/gold focus outline rectangle after tap.
- **Hero & Typography on Mobile:**
  - H1 wraps to 6 lines (`Soluções / adequadas. / Parcerias / credíveis. / Valor em / Angola.`), still fitting both CTA buttons side-by-side above the fold.
  - Minor wrap flaw: eyebrow wraps with a **dangling trailing dot** (`TECNOLOGIA · INVESTIMENTO ·` / `CONTEÚDO LOCAL`).
  - Last characters of the hero subtitle overlap bright yellow oil-rig lights on the right edge.
- **Cards, CTA & Floating Controls on Mobile:**
  - The `#home` / `#services` card image bug is **even more conspicuous on mobile**: portrait thumbnails occupy ~38% width on the left with a 62% blank white gap to the right.
  - The `#catalog` card image squashing persists identically on mobile; filter buttons wrap onto 2 uneven rows with no active-state indicator.
  - The invisible yellow-on-yellow `Pedir orçamento ↗` button in the CTA banner looks like stray indented black text in a tall gold band.
  - The fixed yellow `↑` back-to-top square overlaps the bottom-right corner of the `#contact` form's textarea when scrolled.

---

## 4. Key Visual Strengths

- **Clear Corporate Visual Hierarchy:** Strong alternating section rhythm (dark navy → white → soft gray → white → dark navy → gold CTA → dark navy footer) gives the page clear structure and scannability.
- **Zero Layout Overflow on Mobile:** Responsive breakpoints collapse grids, simplify the top bar, and stack forms cleanly with no horizontal scrollbars.
- **Lightweight Architecture & Zero Runtime Errors:** Fast vanilla HTML/CSS/JS SPA with instant hash navigation and working `PT`/`EN`/`FR` language switching.
- **Clean Structured Bands:** The `01–03` hero pillars strip and `01–05` process band look polished, disciplined, and executive-ready once settled.
- **Transparent Microcopy:** Clear disclaimers on illustrative gallery photos and on the `mailto:` contact form build institutional credibility.

---

## 5. Specific Visual Issues, Bugs & Rough Edges (Summary by Severity)

| Severity | Location | Issue |
|---|---|---|
| **Critical** | `#home` & `#services` cards (Desktop & Mobile) | Portrait card images (`platform.jpg`, `industry.jpg`, `luanda.jpg`) don't fill card width, leaving 55–62% blank white void inside each card top. |
| **Critical** | `#catalog` cards (Desktop & Mobile) | Card images stretch to 100% width without `object-fit: cover`, severely squashing/distorting aspect ratios (round valves become wide ovals). |
| **Critical** | Pre-footer CTA Banner (All pages) | `Pedir orçamento ↗` button has the same yellow fill as the yellow banner, making the button container completely invisible; leading eyebrow dash (`::before`) is also invisible gold-on-gold, awkwardly indenting `GRUPO JB`. |
| **High** | `#home`, `#services`, `#catalog` cards & Sector cards | **Double-arrow bug** on every card CTA link: `Saber mais → ↗` and `Pedir orçamento → ↗`. |
| **High** | Footer & `#contact` / `#quote` left column | **Duplicated address:** Street address is printed twice in a row (bold label slot + normal text slot) instead of an `"Endereço"` / `"Sede"` heading followed by the address. |
| **High** | Mobile Header / Hamburger Menu (`375×812`) | Primary `Pedir orçamento ↗` CTA is omitted from both the mobile bar and the opened mobile menu. |
| **High** | `#about`, `#service/oil-consulting`, `#home` cards | **Low-res / artifacted photography:** `luanda.jpg` shows heavy vertical print-scan moiré lines; `platform.jpg` has a diagonal white/blue corner wedge artifact in the top-left sky and pixelates in wide banners. |
| **Medium** | Primary Nav (`#portfolio`) & Footer (`#team`, etc.) | Unfinished dashed-border placeholder pages linked directly from top-level navigation (`Portfólio`). |
| **Medium** | `#catalog` & `#catalog/:filter` | No visual active state on filter buttons (`Todos` / `Petróleo e Gás` / `Agropecuária`); active underline on `Catálogo` in navbar disappears when a filter route (`#catalog/agro`) is selected. |
| **Medium** | Footer (All pages) | Logo (`logo.png`) sits inside a stark, unstyled solid white rectangle against dark navy. |
| **Medium** | `#contact` (Desktop) | Heading `"Contactos"` repeated 3 times in view; left/right column H2s misaligned vertically; `Política de privacidade` link lacks visual link styling. |
| **Medium** | Global Scroll-Reveal & Images | Sluggish `IntersectionObserver` fade-ins leave sections appearing washed-out or blank during brisk scrolling; 7–13 lazy-loaded `<img>` elements lack explicit `width`/`height` attributes (DevTools CLS audit warning). |
| **Low** | Hero (`#home`) & Sector Cards | Hero H1 wraps to 5 lines (desktop) / 6 lines (mobile) and overlaps bright rig lights; `LUANDA · LUBANGO · ANGOLA` hero watermark and `SECTORES DE ACTUAÇÃO` sector-card eyebrows have low contrast over bright image regions. |
| **Low** | Footer Legal Line | Spelling mismatch to confirm: `Grupo J. Broders-Comércio Geral, Lda` vs `geral@grupojbrothers.com`. |

---

## 6. Practical, High-Impact UI/UX & Visual Polish Recommendations

1. **Fix Card Image Containers Globally (`object-fit: cover` + `aspect-ratio`):**
   - Apply `width: 100%; aspect-ratio: 16 / 10; object-fit: cover; display: block;` consistently across `#home` service cards, `#services`, and `#catalog` cards, and add explicit `width`/`height` attributes to all `<img>` tags to eliminate both the white-gap/squashing bugs and the DevTools CLS issue.
2. **Fix the Pre-Footer CTA Banner Contrast Immediately:**
   - Style the `Pedir orçamento ↗` button inside the yellow CTA band as **dark navy (`#0B162C`) with crisp white text**, and change the eyebrow `::before` dash to dark navy so `GRUPO JB` aligns cleanly.
3. **Remove Duplicate Arrows & Duplicate Addresses:**
   - Remove either the literal `→` in `app.js` / `data.js` strings or the CSS `::after` `↗` icon so card links read cleanly (`Saber mais ↗` or `Saber mais →`).
   - Replace the bold duplicate street address label in `data.js` with `"Sede"` or `"Endereço"`.
4. **Upgrade Typography & Tighten Hero Scale:**
   - Load a clean corporate web font pairing (e.g., **Plus Jakarta Sans** or **Montserrat** 700–800 for headings + **Inter** 400–600 for body).
   - Reduce hero H1 font-size slightly and constrain max-width so it sits cleanly in **3 lines** on desktop, keeping the hero buttons comfortably above the fold and clear of the oil rig. Darken the scrim slightly behind hero text, the bottom-right location tag, and sector-card eyebrows.
5. **Polish Brand Logo Presentation:**
   - Use a transparent PNG/SVG version of `logo.png` (plus a dark-background variant if needed) and pair the ribbon mark with a clean **"GRUPO JB"** wordmark in the header and footer so the brand name is immediately legible without a stark white rectangle in the footer.
6. **Replace Scanned/Artifacted Photos & Expand Visual Library:**
   - Replace `luanda.jpg` (moiré scan lines) and `platform.jpg` (diagonal corner wedge) with clean, high-resolution landscape photos, and add 4–6 distinct photos so cards in the same grid don't repeat identical images side-by-side.
7. **Complete Mobile Navigation & Interactive States:**
   - Add a full-width gold `Pedir orçamento ↗` button at the bottom of the mobile hamburger menu, toggle the icon to `×` when open, and use `:focus-visible` instead of `:focus` so touch taps don't leave a thick focus box stuck on the button.
   - Add clear active styling (e.g., dark navy fill + white text) to the selected `#catalog` filter button, and match prefix routes (`hash.startsWith('#catalog')`) so `Catálogo` stays underlined in the navbar when filtered.
8. **Handle Placeholder Pages & Forms Strategically:**
   - Until `Portfólio` and `Equipa` have real content, either replace placeholder boxes with concise capability/leadership summaries or temporarily remove `Portfólio` from the top-level navbar so visitors don't hit an empty "coming soon" wall.
   - Consider wiring `#contact` / `#quote` to a lightweight form endpoint (e.g., Formspree, Web3Forms, or a Vercel serverless function) instead of relying solely on `mailto:`.
   - Speed up scroll-reveal transitions (`0.25–0.35s`, lower threshold / `rootMargin`) so content never looks washed out while scrolling.
