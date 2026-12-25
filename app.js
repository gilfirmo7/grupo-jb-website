'use strict';

const $ = s => document.querySelector(s);
const langs = ['pt', 'en', 'fr'];
let lang = localStorage.getItem('jb-lang') || 'pt';
if (!langs.includes(lang)) lang = 'pt';

const T = a => a[langs.indexOf(lang)] || a[0];
const t = k => T(UI[k]);
const L = (p, e, f) => T([p, e, f]);

const IMG_DIMS = {
  'hero.jpg': [1672, 941],
  'agro.jpg': [1672, 941],
  'industry.jpg': [605, 900],
  'luanda.jpg': [720, 900],
  'ocean.jpg': [606, 900],
  'platform.jpg': [549, 900],
  'logo.png': [669, 373]
};

const ICONS = {
  rig: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v4m-4 14 2.2-11h3.6L16 20M6 20h12M9 12h6M8 16h8M12 6a2 2 0 1 0 0 0"/></svg>',
  leaf: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
  clipboard: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 11h6M9 15h4"/></svg>',
  handshake: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z"/><path d="M2 12h20M12 4a13 13 0 0 1 0 16M12 4a13 13 0 0 0 0 16"/></svg>',
  cog: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  truck: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><path d="M1 4h14v11H1zM15 8h4l3 3v4h-7V8z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
  pin: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-5.7-7-11a7 7 0 1 1 14 0c0 5.3-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  phone: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L9 11a16 16 0 0 0 4 4l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7A2 2 0 0 1 22 16.9z"/></svg>',
  mail: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  globe: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  wa: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5z"/></svg>',
  caret: '<svg class="ico nav-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  step: [
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 7v6c0 5 3.4 7.7 8 9 4.6-1.3 8-4 8-9V7l-8-4z"/></svg>',
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 12 2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>',
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>',
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>'
  ]
};

const img = (name, cls = '', alt = '', eager = false) => {
  const [w, h] = IMG_DIMS[name] || [1200, 800];
  return `<img${cls ? ' class="' + cls + '"' : ''} src="assets/${name}" alt="${alt}" width="${w}" height="${h}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
};

const btn = (url, label, cls = '') => `<a class="button ${cls}" href="#${url}">${label} ↗</a>`;
const link = (url, label) => `<a class="link" href="#${url}">${label}</a>`;
const eye = s => `<div class="eyebrow">${s}</div>`;
const section = (body, cls = '') => `<section class="section ${cls}"><div class="wrap">${body}</div></section>`;

const heading = (title, desc = '', ey = '', action = '') =>
  `<div class="section-head reveal"><div>${ey ? eye(ey) : ''}<h2>${title}</h2>${desc ? '<p>' + desc + '</p>' : ''}</div>${action ? '<div>' + action + '</div>' : ''}</div>`;

const banner = (title, desc = '', photo = 'hero.jpg', crumbs = '') =>
  `<section class="banner">${img(photo, 'banner-img', '', true)}<div class="wrap">${eye('Grupo JB')}<h1>${title}</h1>${desc ? '<p>' + desc + '</p>' : ''}<div class="crumb"><a href="#home">${t('home')}</a> <span>/</span> ${crumbs ? crumbs + ' <span>/</span> ' : ''}<span>${title}</span></div></div></section>`;

/* Signature Oeelco Notched-Corner Service Cards (Homepage) */
const homeServiceCards = list =>
  `<div class="grid">${list.map((s, idx) => {
    const isAgro = s.sector === 'agro';
    return `<article class="svc-card ${isAgro ? 'is-agro' : ''} reveal" style="--i:${idx}">
      <a class="svc-notch" href="#service/${s.id}" aria-label="${T(s.name)}"><span>↗</span></a>
      <div class="svc-top">
        <div class="svc-icon">${ICONS[s.icon] || ICONS.cog}</div>
      </div>
      <div class="tag">${UI[s.sector] ? t(s.sector) : t('services')}</div>
      <h3>${T(s.name)}</h3>
      <p>${T(s.desc)}</p>
      ${link('service/' + s.id, t('more'))}
    </article>`;
  }).join('')}</div>`;

/* Fixed Full-Bleed Photo Service Cards (Inner Pages) */
const cards = list =>
  `<div class="grid">${list.map((s, idx) => {
    const isAgro = s.sector === 'agro';
    return `<article class="card ${isAgro ? 'is-agro' : ''} reveal" style="--i:${idx}">
      <a class="card-img" href="#service/${s.id}">${img(s.img, '', T(s.name))}</a>
      <div class="card-content">
        <div class="tag">${UI[s.sector] ? t(s.sector) : t('services')}</div>
        <h3>${T(s.name)}</h3>
        <p>${T(s.desc)}</p>
        ${link('service/' + s.id, t('more'))}
      </div>
    </article>`;
  }).join('')}</div>`;

/* Fixed Pre-Footer CTA Banner (Dark Navy Button + Dark Eyebrow on Gold) */
const cta = () =>
  `<section class="cta">
    <div class="wrap">
      <div>${eye('Grupo JB')}<h2>${t('cta')}</h2></div>
      <div class="cta-actions">
        ${btn('quote', t('quote'), 'dark')}
        <a class="button outline" href="https://wa.me/244936958894" target="_blank" rel="noopener">${ICONS.wa} ${t('whatsapp')}</a>
      </div>
    </div>
  </section>`;

/* Fixed Single Address Contact Details with Gold Icons */
const details = () =>
  `<div class="contact-list">
    <div class="contact-row">
      <div class="contact-ico">${ICONS.pin}</div>
      <div><strong>${t('addressLabel')}</strong><span>${t('address')}</span></div>
    </div>
    <div class="contact-row">
      <div class="contact-ico">${ICONS.phone}</div>
      <div><strong>${t('phone')}</strong><a href="tel:+244936958894">+244 936 958 894</a></div>
    </div>
    <div class="contact-row">
      <div class="contact-ico">${ICONS.mail}</div>
      <div><strong>E-mail</strong><a href="mailto:geral@grupojbrothers.com">geral@grupojbrothers.com</a></div>
    </div>
    <div class="contact-row">
      <div class="contact-ico">${ICONS.globe}</div>
      <div><strong>${t('reach')}</strong><span>${t('location')}</span></div>
    </div>
  </div>`;

const pending = (title, description) =>
  banner(title) +
  section(`<div class="placeholder reveal"><h2>${title}</h2><p>${description}</p>${btn('contact', t('contact'), 'dark')}</div>`) +
  cta();

/* Navigation with Oeelco/Greenio Dropdowns & Mobile Quote CTA */
function nav(route) {
  const isAbout = ['about', 'team', 'partners', 'cert', 'portfolio', 'faq'].includes(route);
  const isServices = route === 'services' || route.startsWith('service/') || route.startsWith('sector/');
  const isCatalog = route === 'catalog' || route.startsWith('catalog/');

  const aboutSub = ['about', 'team', 'partners', 'cert', 'portfolio', 'faq']
    .map(k => `<a class="${route === k ? 'active' : ''}" href="#${k}"><span>${t(k)}</span></a>`).join('');

  const servicesSub =
    `<a class="${route === 'services' ? 'active' : ''}" href="#services"><span>${t('allServices')}</span></a>` +
    SERVICES.map(s => `<a class="${route === 'service/' + s.id ? 'active' : ''}" href="#service/${s.id}"><span>${T(s.name)}</span><i class="dd-dot ${s.sector === 'agro' ? 'agro' : ''}"></i></a>`).join('');

  $('#nav').innerHTML = `
    <a class="nav-link ${route === 'home' ? 'active' : ''}" href="#home">${t('home')}</a>
    <div class="nav-group">
      <a class="nav-link ${isAbout ? 'active' : ''}" href="#about">${t('about')} ${ICONS.caret}</a>
      <div class="nav-dropdown">${aboutSub}</div>
    </div>
    <div class="nav-group">
      <a class="nav-link ${isServices ? 'active' : ''}" href="#services">${t('services')} ${ICONS.caret}</a>
      <div class="nav-dropdown">${servicesSub}</div>
    </div>
    <a class="nav-link ${isCatalog ? 'active' : ''}" href="#catalog">${t('catalog')}</a>
    <a class="nav-link ${route === 'contact' || route.startsWith('quote') ? 'active' : ''}" href="#contact">${t('contact')}</a>
    <a class="button nav-mobile-cta" href="#quote">${t('quote')} ↗</a>
  `;

  $('#nav-quote').textContent = t('quote') + ' ↗';
  $('#lang').value = lang;
  closeMenu();
}

function closeMenu() {
  const navEl = $('#nav');
  const toggle = $('#menu-toggle');
  if (!navEl || !toggle) return;
  navEl.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.textContent = '☰';
}

/* Footer with Oeelco Gold Column Underlines & Transparent Brand Lockup */
function footer() {
  return `<div class="footer">
    <div class="wrap footer-grid">
      <div>
        <a href="#home" class="footer-brand">
          <span class="footer-logo-badge">${img('logo.png', '', 'Grupo JB')}</span>
          <span><strong>GRUPO JB</strong><small>ANGOLA</small></span>
        </a>
        <p class="footer-about">${t('position')}. ${L('Consultoria, serviços e fornecimento em Petróleo & Gás e Agropecuária.', 'Consulting, services and supply across Oil & Gas and Agribusiness.', 'Conseil, services et fournitures en Pétrole & Gaz et Agro-industrie.')}</p>
        <a class="button small wa-btn" href="https://wa.me/244936958894" target="_blank" rel="noopener">${ICONS.wa} ${t('whatsapp')}</a>
      </div>
      <div class="footer-links">
        <h3>${t('discover')}</h3>
        ${['about', 'team', 'services', 'catalog', 'portfolio', 'partners', 'cert'].map(k => `<a href="#${k}">${t(k)}</a>`).join('')}
      </div>
      <div class="footer-links">
        <h3>${t('more')}</h3>
        ${['gallery', 'careers', 'faq', 'quote', 'privacy', 'terms'].map(k => `<a href="#${k}">${t(k)}</a>`).join('')}
      </div>
      <div>
        <h3>${t('contact')}</h3>
        ${details()}
      </div>
    </div>
    <div class="wrap footer-bottom">
      <span>© ${new Date().getFullYear()} Grupo J. Broders-Comércio Geral, Lda · NIF 5401139918</span>
      <div class="footer-legal-links">
        <a href="#privacy">${t('privacy')}</a>
        <a href="#terms">${t('terms')}</a>
      </div>
    </div>
  </div>`;
}

/* Greenio-Inspired Overlapping Dual-Sector Showcase */
function sectorShowcase() {
  const sectors = [
    { key: 'oil', imgName: 'platform.jpg', icon: ICONS.rig, btnCls: 'dark' },
    { key: 'agro', imgName: 'agro.jpg', icon: ICONS.leaf, btnCls: 'agro-btn' }
  ];

  return `<section class="sectors-band">
    <div class="sectors-banner">
      <div class="wrap reveal">
        ${eye(t('sectors'))}
        <h2>${t('sectorTitle')}</h2>
        <p>${t('sectorSub')}</p>
      </div>
    </div>
    <div class="wrap sectors-overlap">
      <div class="sectors">
        ${sectors.map((s, idx) => `
          <article class="sector-card ${s.key === 'agro' ? 'is-agro' : ''} reveal" style="--i:${idx}">
            <a class="sector-media" href="#sector/${s.key}">
              ${img(s.imgName, '', t(s.key))}
              <span class="sector-pill">${t(s.key)}</span>
            </a>
            <div class="sector-body">
              <div class="sector-head">
                <div class="sector-ico">${s.icon}</div>
                <h3>${t(s.key)}</h3>
              </div>
              <p>${T(SECTOR_DESC[s.key])}</p>
              <div>${btn('sector/' + s.key, t('exploreSector'), s.btnCls)}</div>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  </section>`;
}

/* Oeelco National Presence & Animated Verified Counters + Dotted Angola SVG Map */
function presenceBand() {
  return section(`
    <div class="presence-grid">
      <div class="reveal">
        ${eye(t('presenceEyebrow'))}
        <h2>${t('presenceTitle')}</h2>
        <p class="desc">${t('presenceDesc')}</p>
        <div class="stats-grid">
          ${METRICS.map((m, idx) => `
            <div class="stat-card ${m.agro ? 'is-agro' : ''} reveal" style="--i:${idx}">
              <div class="stat-num" data-count="${m.value}" data-suffix="${m.suffix}">0${m.suffix}</div>
              <p>${T(m.label)}</p>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="map-panel reveal" style="--i:1">
        <svg class="angola-svg" viewBox="0 0 320 340" role="img" aria-label="Mapa de actuação em Angola: Luanda e Lubango">
          <defs>
            <pattern id="angola-dots" width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1.7" fill="rgba(255,255,255,0.28)"/>
            </pattern>
          </defs>
          <!-- Stylized Angola Silhouette filled with Oeelco dot matrix -->
          <path d="M88,28 L108,24 L112,44 L94,48 Z" fill="url(#angola-dots)" stroke="rgba(231,168,47,0.45)" stroke-width="1.2"/>
          <path d="M90,60 L152,58 L175,66 L208,64 L238,76 L248,108 L266,134 L256,168 L268,205 L246,242 L262,286 L236,306 L178,298 L138,292 L106,302 L82,272 L86,232 L98,196 L94,158 L84,120 L78,86 Z"
                fill="url(#angola-dots)" stroke="rgba(231,168,47,0.55)" stroke-width="1.6"/>
          <!-- Connection arc between Luanda and Lubango -->
          <path d="M95,120 Q124,182 114,242" fill="none" stroke="#e7a82f" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.8"/>
          <!-- Luanda Pin -->
          <g transform="translate(95,120)">
            <circle class="pin-pulse" r="11" fill="rgba(231,168,47,0.35)"/>
            <circle r="5.5" fill="#e7a82f" stroke="#091322" stroke-width="2"/>
            <rect x="12" y="-12" width="76" height="24" rx="5" fill="rgba(9,19,34,0.88)" stroke="rgba(231,168,47,0.55)" stroke-width="1"/>
            <text x="50" y="4" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">LUANDA</text>
          </g>
          <!-- Lubango Pin -->
          <g transform="translate(114,242)">
            <circle class="pin-pulse" r="11" fill="rgba(79,168,126,0.38)" style="animation-delay:.7s"/>
            <circle r="5.5" fill="#4fa87e" stroke="#091322" stroke-width="2"/>
            <rect x="12" y="-12" width="84" height="24" rx="5" fill="rgba(9,19,34,0.88)" stroke="rgba(79,168,126,0.65)" stroke-width="1"/>
            <text x="54" y="4" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">LUBANGO</text>
          </g>
        </svg>
        <div class="map-legend">
          <span><i></i> Luanda · ${L('Sede & Oil & Gas', 'HQ & Oil & Gas', 'Siège & Pétrole & Gaz')}</span>
          <span><i class="agro"></i> Lubango · ${L('Polo Agropecuário', 'Agribusiness Hub', 'Pôle Agro-industriel')}</span>
        </div>
      </div>
    </div>
  `, 'bg-topo');
}

/* Inquiry Form (Supports pre-selected service & 1-click Copy Fallback!) */
function form(kind, preselect = '') {
  const matched = SERVICES.find(s => s.id === preselect);
  const selectedName = matched ? T(matched.name) : '';
  const options = SERVICES.map(s => {
    const label = T(s.name);
    return `<option value="${label}" ${label === selectedName ? 'selected' : ''}>${label}</option>`;
  }).join('');

  return `<form id="inquiry" class="form" data-kind="${kind}">
    <div class="form-row">
      <label class="field">${t('name')}<input name="name" required autocomplete="name"></label>
      <label class="field">${t('email')}<input name="email" type="email" required autocomplete="email"></label>
    </div>
    <div class="form-row">
      <label class="field">${t('phone')}<input name="phone" autocomplete="tel"></label>
      <label class="field">${t('org')}<input name="org" autocomplete="organization"></label>
    </div>
    ${kind === 'careers' ? '' : `<label class="field">${t('interest')}<select name="interest"><option value="">—</option>${options}</select></label>`}
    <label class="field">${t('message')}<textarea name="message" rows="5" required></textarea></label>
    <label class="consent"><input required type="checkbox"><span>${t('agree')} <a href="#privacy">${t('privacy')}</a></span></label>
    <div class="form-actions">
      <button class="button dark" type="submit">${t('send')} ↗</button>
      <button class="button outline" type="button" id="copy-form">${t('copyMsg')}</button>
    </div>
    <p class="note">${t('formNote')}</p>
    <div class="status" role="status" aria-live="polite"></div>
  </form>`;
}

/* Homepage */
function home() {
  const pillars = [
    [L('Consultoria', 'Consulting', 'Conseil'), L('Soluções técnicas e comerciais', 'Technical and commercial solutions', 'Solutions techniques et commerciales'), '01'],
    [L('Fornecimento', 'Supply', 'Fourniture'), L('Materiais e equipamentos', 'Materials and equipment', 'Matériaux et équipements'), '02'],
    [L('Gestão de projectos', 'Project management', 'Gestion de projets'), L('Fiscalização e acompanhamento', 'Supervision and monitoring', 'Supervision et suivi'), '03']
  ];

  return `
    <section class="hero">
      ${img('hero.jpg', 'hero-img', '', true)}
      <div class="wrap">
        ${eye(t('position'))}
        <h1>${t('title1')}<br><span>${t('title2')}</span><br>${t('title3')}</h1>
        <p>${t('hero')}</p>
        <div class="hero-buttons">
          ${btn('services', t('services'))}
          ${btn('about', t('about'), 'ghost')}
        </div>
      </div>
      <div class="hero-meta">${t('location')}</div>
    </section>

    <div class="feature-band">
      <div class="wrap">
        <div class="feature-grid">
          ${pillars.map(v => `<div class="feature"><span class="number">${v[2]}</span><div><h3>${v[0]}</h3><p>${v[1]}</p></div></div>`).join('')}
        </div>
      </div>
    </div>

    ${section(`
      <div class="split">
        <div class="image-frame reveal">
          <div class="image-frame-media">${img('industry.jpg', '', L('Contexto industrial ilustrativo', 'Illustrative industrial setting', 'Contexte industriel illustratif'))}</div>
          <div class="floating-badge">
            <strong>${t('floatingTitle')}</strong>
            <span>${t('floatingDesc')}</span>
          </div>
        </div>
        <div class="reveal" style="--i:1">
          ${eye(t('about'))}
          <h2>${t('introTitle')}</h2>
          <p class="desc">${t('intro')}</p>
          <div class="actions">
            ${btn('about', t('more'), 'dark')}
            ${btn('quote', t('quote'), 'outline')}
          </div>
        </div>
      </div>
    `, 'bg-pinstripe')}

    ${section(
      heading(t('serveTitle'), t('serveDesc'), t('services'), btn('services', t('allServices'), 'outline')) +
      homeServiceCards(SERVICES),
      'gray'
    )}

    ${sectorShowcase()}

    ${presenceBand()}

    ${section(
      heading(t('why'), t('whyDesc'), 'Grupo JB') +
      `<div class="process-wrap">
        <div class="process-line" aria-hidden="true"></div>
        <div class="process">
          ${PROCESS.map((p, i) => `
            <div class="step reveal" style="--i:${i}">
              <div class="step-top">
                <b>0${i + 1}</b>
                <span class="step-ico">${ICONS.step[i]}</span>
              </div>
              <h3>${T(p)}</h3>
              <p>${T(PROCESS_DESC[i])}</p>
            </div>
          `).join('')}
        </div>
      </div>`,
      'dark'
    )}

    ${section(`
      <div class="contact-grid">
        <div class="contact-panel reveal">
          ${eye('Grupo JB')}
          <h2>${t('talkToUs')}</h2>
          <p class="desc">${t('contactLead')}</p>
          ${details()}
          <div class="actions">
            <a class="button wa-btn" href="https://wa.me/244936958894" target="_blank" rel="noopener">${ICONS.wa} ${t('whatsapp')}</a>
            ${btn('contact', t('contact'), 'outline')}
          </div>
        </div>
        <div class="form-panel reveal" style="--i:1">
          <h2>${t('quickQuote')}</h2>
          <p class="muted">${L('Preencha os campos essenciais e prepare o seu pedido em segundos.', 'Fill in the essential fields and prepare your request in seconds.', 'Remplissez les champs essentiels et préparez votre demande en quelques secondes.')}</p>
          ${form('quote')}
        </div>
      </div>
    `, 'bg-pinstripe')}
  `;
}

function about() {
  return banner(t('about'), t('position'), 'hero.jpg') +
    section(`
      <div class="split">
        <div class="reveal">
          ${eye('Grupo JB')}
          <h2>${t('introTitle')}</h2>
          <p class="desc">${t('intro')}</p>
          <div class="legal-meta">Grupo J. Broders-Comércio Geral, Lda · NIF 5401139918</div>
          <div class="actions">
            ${btn('team', t('team'), 'dark')}
            ${btn('services', t('services'), 'outline')}
          </div>
        </div>
        <div class="image-frame reveal" style="--i:1">
          <div class="image-frame-media">${img('luanda.jpg', '', 'Luanda')}</div>
          <div class="floating-badge">
            <strong>Luanda · Lubango</strong>
            <span>${t('position')}</span>
          </div>
        </div>
      </div>
    `, 'bg-pinstripe') +
    section(`
      <div class="info-grid">
        <article class="info-box reveal">${eye(t('company'))}<h2>${t('mission')}</h2><p>${T(MISSION)}</p></article>
        <article class="info-box reveal" style="--i:1">${eye(t('company'))}<h2>${t('vision')}</h2><p>${T(VISION)}</p></article>
      </div>
    `, 'gray') +
    section(
      heading(t('values'), '', 'Grupo JB') +
      `<div class="grid">${VALUES.map((v, i) => `<div class="info-box value-card reveal" style="--i:${i}"><span class="value-num">0${i + 1}</span><h3>${T(v)}</h3></div>`).join('')}</div>`
    ) +
    cta();
}

function service(id) {
  const s = SERVICES.find(x => x.id === id);
  if (!s) return home();
  return banner(T(s.name), T(s.desc), s.img, `<a href="#services">${t('services')}</a>`) +
    section(`
      <div class="split align-top">
        <div class="reveal">
          ${eye(t('services'))}
          <h2>${T(s.name)}</h2>
          <p class="desc">${T(s.desc)}</p>
          <ul class="checks">${s.items.map(i => `<li>${T(i)}</li>`).join('')}</ul>
          <div class="actions">
            ${btn('quote/' + s.id, t('quote'), 'dark')}
            <a class="button wa-btn" href="https://wa.me/244936958894" target="_blank" rel="noopener">${ICONS.wa} ${t('whatsapp')}</a>
          </div>
        </div>
        <div class="image-frame reveal" style="--i:1">
          <div class="image-frame-media">${img(s.img, '', T(s.name))}</div>
        </div>
      </div>
    `, 'bg-pinstripe') +
    section(heading(t('services'), '', 'Grupo JB') + cards(SERVICES.filter(x => x.id !== id).slice(0, 3)), 'gray') +
    cta();
}

function sector(k) {
  if (!UI[k]) return home();
  return banner(t(k), T(SECTOR_DESC[k]), k === 'oil' ? 'platform.jpg' : 'agro.jpg', `<a href="#services">${t('sectors')}</a>`) +
    section(heading(t('services'), '', t(k)) + cards(SERVICES.filter(s => s.sector === k || s.sector === 'both'))) +
    cta();
}

function catalogItemsHtml(filter) {
  return PRODUCTS.filter(p => filter === 'all' || p.sector === filter).map((p, idx) => `
    <article class="card ${p.sector === 'agro' ? 'is-agro' : ''} reveal visible" style="--i:${idx}">
      <div class="card-img">${img(p.img, '', T(p.name))}</div>
      <div class="card-content">
        <div class="tag">${t(p.sector)}</div>
        <h3>${T(p.name)}</h3>
        <p>${T(p.desc)}</p>
        ${p.specs ? `<ul class="card-specs">${p.specs.map(sp => `<li>${T(sp)}</li>`).join('')}</ul>` : ''}
        ${link('quote/' + p.id, t('quote'))}
      </div>
    </article>
  `).join('');
}

function catalog(filter = 'all') {
  return banner(
    t('catalog'),
    L('Famílias de soluções para consulta comercial.', 'Solution families for commercial enquiries.', 'Familles de solutions pour demandes commerciales.'),
    'hero.jpg'
  ) +
  section(`
    <div class="pills" role="tablist" aria-label="${t('catalog')}">
      ${['all', 'oil', 'agro'].map(k => `<a class="pill ${filter === k ? 'active' : ''} ${k === 'agro' ? 'agro-pill' : ''}" href="#catalog/${k}" data-cat="${k}">${t(k)}</a>`).join('')}
    </div>
    <div class="grid" id="catalog-grid">${catalogItemsHtml(filter)}</div>
    <p class="note">${L('Categorias ilustrativas, sujeitas a confirmação de especificações e disponibilidade.', 'Illustrative categories subject to specification and availability confirmation.', 'Catégories indicatives, sous réserve de confirmation des spécifications et disponibilités.')}</p>
  `) +
  cta();
}

function contact(kind, preselect = '') {
  const rightTitle = kind === 'quote' ? t('quote') : (kind === 'careers' ? t('careers') : t('sendMessage'));
  return banner(t(kind), t('contactLead'), 'hero.jpg') +
    section(`
      <div class="contact-grid">
        <div class="contact-panel reveal">
          ${eye('Grupo JB')}
          <h2>${t('talkToUs')}</h2>
          ${details()}
          <iframe class="map-frame" title="Mapa — Rua Manuel Augusto dos Santos, Maculusso, Luanda" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=Rua%20Manuel%20Augusto%20dos%20Santos%2C%20Maculusso%2C%20Luanda%2C%20Angola&t=&z=15&ie=UTF8&iwloc=&output=embed"></iframe>
          <div class="actions">
            <a class="button dark" href="https://www.google.com/maps/search/?api=1&query=Rua%20Manuel%20Augusto%20dos%20Santos%2C%20Maculusso%2C%20Luanda%2C%20Angola" target="_blank" rel="noopener">${t('viewMap')} ↗</a>
            <a class="button wa-btn" href="https://wa.me/244936958894" target="_blank" rel="noopener">${ICONS.wa} ${t('whatsapp')}</a>
          </div>
        </div>
        <div class="form-panel reveal" style="--i:1">
          ${eye(t(kind))}
          <h2>${rightTitle}</h2>
          <p class="muted">${L('Preencha o formulário abaixo para preparar o seu contacto directo.', 'Complete the form below to prepare your direct enquiry.', 'Remplissez le formulaire ci-dessous pour préparer votre demande directe.')}</p>
          ${form(kind, preselect)}
        </div>
      </div>
    `, 'bg-pinstripe');
}

function gallery() {
  return banner(t('gallery'), '', 'hero.jpg') +
    section(
      heading(
        t('gallery'),
        L('Imagens ilustrativas dos sectores de actuação; não representam projectos próprios confirmados.', 'Illustrative sector imagery; not confirmed company projects.', 'Images illustratives des secteurs, sans attribution à des projets confirmés.'),
        'Grupo JB'
      ) +
      `<div class="gallery">${['hero.jpg', 'platform.jpg', 'industry.jpg', 'luanda.jpg', 'agro.jpg', 'ocean.jpg'].map((p, i) =>
        `<button type="button" data-photo="${p}" aria-label="${t('image')} ${i + 1}">${img(p, '', t('image') + ' ' + (i + 1))}</button>`
      ).join('')}</div>`
    ) +
    cta();
}

function faq() {
  const faqs = [
    [L('Em que sectores actuam?', 'Which sectors do you serve?', 'Dans quels secteurs intervenez-vous ?'), L('Petróleo e gás e agropecuária, com consultoria, fiscalização, gestão de projectos e fornecimento.', 'Oil and gas and agribusiness, with consulting, supervision, project management and supply.', 'Pétrole et gaz et agro-industrie, avec conseil, supervision, gestion de projets et fourniture.')],
    [L('Onde actuam?', 'Where do you operate?', 'Où intervenez-vous ?'), L('Em Angola, com foco em Luanda e Lubango.', 'In Angola, with a focus on Luanda and Lubango.', 'En Angola, notamment à Luanda et Lubango.')],
    [L('Como solicitar orçamento?', 'How do I request a quote?', 'Comment demander un devis ?'), L('Preencha o formulário de orçamento ou contacte-nos por telefone, WhatsApp ou e-mail.', 'Complete the quote form or contact us by phone, WhatsApp or email.', 'Remplissez le formulaire de devis ou contactez-nous par téléphone, WhatsApp ou e-mail.')],
    [L('Como confirmar os produtos disponíveis?', 'How can I confirm available products?', 'Comment confirmer les produits disponibles ?'), L('As especificações e disponibilidade são confirmadas mediante consulta comercial.', 'Specifications and availability are confirmed on enquiry.', 'Les spécifications et disponibilités sont confirmées sur demande.')]
  ];
  return banner(t('faq'), '', 'hero.jpg') +
    section(`<div class="faq">${faqs.map((v, i) => `<details class="reveal" style="--i:${i}" ${i === 0 ? 'open' : ''}><summary>${v[0]}</summary><p>${v[1]}</p></details>`).join('')}</div>`) +
    cta();
}

function legal(k) {
  return banner(t(k), '', 'hero.jpg') +
    section(`<div class="content">
      <p class="note">${L('Texto provisório, sujeito a validação jurídica antes da publicação.', 'Draft text, subject to legal review before publication.', 'Texte provisoire, soumis à validation juridique avant publication.')}</p>
      <h2>${t(k)}</h2>
      <p>${k === 'privacy'
        ? L('Os formulários preparam uma mensagem no cliente de e-mail do visitante; o website não guarda os dados submetidos. Os dados enviados por e-mail serão tratados para responder ao pedido. Contacte geral@grupojbrothers.com para esclarecimentos.', 'Forms prepare a message in the visitor’s email client; the website does not store submitted data. Data sent by email will be used to respond to the request. Contact geral@grupojbrothers.com for enquiries.', 'Les formulaires préparent un message dans le client de messagerie du visiteur ; le site ne conserve pas les données. Les données envoyées par e-mail servent à répondre à la demande. Contact : geral@grupojbrothers.com.')
        : L('Os conteúdos têm finalidade informativa. A disponibilidade de serviços e produtos depende de confirmação e acordo comercial. As imagens são ilustrativas.', 'Content is provided for information. Service and product availability depends on confirmation and commercial agreement. Images are illustrative.', 'Les contenus sont informatifs. La disponibilité des services et produits dépend de la confirmation et de l’accord commercial. Les images sont illustratives.')
      }</p>
    </div>`);
}

let observer;
let counterObserver;
let lastPageKey = '';
let lastLightboxTrigger = null;

function animateCounters() {
  if (counterObserver) counterObserver.disconnect();
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const run = el => {
    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = target + suffix; return; }
    const start = performance.now();
    const dur = 850;
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  counterObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { run(e.target); counterObserver.unobserve(e.target); }
    });
  }, { threshold: 0.25 });
  els.forEach(el => counterObserver.observe(el));
}

function bindForm() {
  const f = $('#inquiry');
  if (!f) return;
  const buildBody = () => Array.from(new FormData(f).entries())
    .filter(([, v]) => String(v).trim() !== '')
    .map(([a, b]) => `${a}: ${b}`).join('\n');

  f.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(f);
    const subject = `${t(f.dataset.kind)} – ${fd.get('name')}`;
    const body = buildBody();
    location.href = `mailto:geral@grupojbrothers.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    f.querySelector('.status').textContent = L(
      'A mensagem foi preparada. Confirme o envio na sua aplicação de e-mail.',
      'Your message is prepared. Confirm sending in your email application.',
      'Votre message est préparé. Confirmez l’envoi dans votre messagerie.'
    );
  });

  const copyBtn = $('#copy-form');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const summary = `${t(f.dataset.kind)} — Grupo JB\n${buildBody() || '(preencha o formulário)'}`;
      try {
        await navigator.clipboard.writeText(summary);
        f.querySelector('.status').textContent = t('copied');
      } catch {
        f.querySelector('.status').textContent = 'geral@grupojbrothers.com · +244 936 958 894';
      }
    });
  }
}

function render() {
  const route = location.hash.slice(1) || 'home';
  const [k, sub] = route.split('/');
  if (document.activeElement && document.activeElement.closest('#nav')) {
    document.activeElement.blur();
  }
  document.documentElement.lang = lang;
  nav(route);
  document.title = 'Grupo JB | ' + (UI[k] ? t(k) : t('services'));

  /* In-place catalog filtering without jumping back to top! */
  if (k === 'catalog' && lastPageKey === 'catalog' && $('#catalog-grid')) {
    const activeFilter = sub || 'all';
    $('#catalog-grid').innerHTML = catalogItemsHtml(activeFilter);
    document.querySelectorAll('.pills .pill').forEach(p => {
      p.classList.toggle('active', p.dataset.cat === activeFilter);
    });
    return;
  }

  let html;
  switch (k) {
    case 'home': html = home(); break;
    case 'about': html = about(); break;
    case 'services': html = banner(t('services'), t('serveDesc'), 'hero.jpg') + section(cards(SERVICES)) + cta(); break;
    case 'service': html = service(sub); break;
    case 'sector': html = sector(sub); break;
    case 'catalog': html = catalog(sub || 'all'); break;
    case 'contact': case 'quote': case 'careers': html = contact(k, sub || ''); break;
    case 'gallery': html = gallery(); break;
    case 'faq': html = faq(); break;
    case 'privacy': case 'terms': html = legal(k); break;
    case 'portfolio':
      html = pending(t(k), L(
        'As fichas dos projectos serão disponibilizadas após validação dos dados e autorização de divulgação.',
        'Project profiles will be available after data validation and publication approval.',
        'Les fiches de projets seront disponibles après validation et autorisation de publication.'
      ));
      break;
    case 'team': case 'partners': case 'cert': html = pending(t(k), t('pending')); break;
    default: html = home();
  }

  lastPageKey = k;
  $('#main').innerHTML = html;
  $('#footer').innerHTML = footer();

  if (observer) observer.disconnect();
  observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -24px 0px' });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  animateCounters();
  bindForm();

  document.querySelectorAll('[data-photo]').forEach(el => {
    el.addEventListener('click', () => {
      lastLightboxTrigger = el;
      const lb = $('#lightbox');
      lb.querySelector('img').src = 'assets/' + el.dataset.photo;
      lb.hidden = false;
      lb.querySelector('button').focus();
    });
  });

  window.scrollTo({ top: 0, behavior: 'instant' });
  parallax();
}

function closeLightbox() {
  const lb = $('#lightbox');
  if (!lb || lb.hidden) return;
  lb.hidden = true;
  if (lastLightboxTrigger) { lastLightboxTrigger.focus(); lastLightboxTrigger = null; }
}

function parallax() {
  const y = window.scrollY;
  const top = $('#back-top');
  if (top) top.classList.toggle('show', y > 420);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.hero-img, .banner-img').forEach(x => {
      x.style.transform = `translateY(${Math.min(y * 0.2, 100)}px)`;
    });
  }
}

$('#lang').addEventListener('change', e => {
  lang = e.target.value;
  localStorage.setItem('jb-lang', lang);
  lastPageKey = '';
  render();
});

$('#menu-toggle').addEventListener('click', e => {
  e.stopPropagation();
  const open = $('#nav').classList.toggle('open');
  $('#menu-toggle').setAttribute('aria-expanded', String(open));
  $('#menu-toggle').textContent = open ? '✕' : '☰';
});

document.addEventListener('click', e => {
  if ($('#nav').classList.contains('open') && !e.target.closest('#nav') && !e.target.closest('#menu-toggle')) {
    closeMenu();
  }
});

$('#back-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
$('#lightbox').addEventListener('click', e => { if (e.target.tagName !== 'IMG') closeLightbox(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeLightbox(); closeMenu(); }
});

document.addEventListener('focusin', e => {
  if (e.target.matches('input, textarea, select')) document.body.classList.add('input-focused');
});
document.addEventListener('focusout', () => {
  setTimeout(() => {
    if (!document.activeElement || !document.activeElement.matches('input, textarea, select')) {
      document.body.classList.remove('input-focused');
    }
  }, 60);
});

window.addEventListener('hashchange', render);
window.addEventListener('scroll', () => requestAnimationFrame(parallax), { passive: true });
render();
