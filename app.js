'use strict';

const $ = s => document.querySelector(s);
const langs = ['pt', 'en', 'fr'];
let lang = localStorage.getItem('jb-lang') || 'pt';
if (!langs.includes(lang)) lang = 'pt';

let DATA = window.DEFAULT_SITE_DATA;
let HAS_DRAFT = false;

const T = a => (Array.isArray(a) ? (a[langs.indexOf(lang)] || a[0] || '') : (a || ''));
const t = k => T((DATA.ui && DATA.ui[k]) || [k, k, k]);
const L = (p, e, f) => T([p, e, f]);

const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const IMG_DIMS = {
  'assets/hero.jpg': [1672, 941],
  'assets/agro.jpg': [1672, 941],
  'assets/industry.jpg': [605, 900],
  'assets/luanda.jpg': [720, 900],
  'assets/ocean.jpg': [606, 900],
  'assets/platform.jpg': [549, 900],
  'assets/logo.png': [669, 373]
};

const ICONS = {
  rig: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v4m-4 14 2.2-11h3.6L16 20M6 20h12M9 12h6M8 16h8M12 6a2 2 0 1 0 0 0"/></svg>',
  leaf: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
  clipboard: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 11h6M9 15h4"/></svg>',
  handshake: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z"/><path d="M2 12h20M12 4a13 13 0 0 1 0 16M12 4a13 13 0 0 0 0 16"/></svg>',
  cog: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  truck: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><path d="M1 4h14v11H1zM15 8h4l3 3v4h-7V8z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
  shield: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 7v6c0 5 3.4 7.7 8 9 4.6-1.3 8-4 8-9V7l-8-4z"/><path d="m9 12 2 2 4-4"/></svg>',
  zap: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>',
  layers: '<svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 10 5-10 5L2 7l10-5z"/><path d="m2 12 10 5 10-5"/><path d="m2 17 10 5 10-5"/></svg>',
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

const imgSrc = src => (window.JBStore ? window.JBStore.resolveImgSrc(src) : src);

const img = (src, cls = '', alt = '', eager = false) => {
  const resolved = imgSrc(src);
  const [w, h] = IMG_DIMS[resolved] || [1200, 800];
  return `<img${cls ? ' class="' + cls + '"' : ''} src="${esc(resolved)}" alt="${esc(alt)}" width="${w}" height="${h}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
};

const btn = (url, label, cls = '') => `<a class="button ${cls}" href="#${url}">${esc(label)} ↗</a>`;
const link = (url, label) => `<a class="link" href="#${url}">${esc(label)}</a>`;
const eye = s => `<div class="eyebrow">${esc(s)}</div>`;
const section = (body, cls = '') => `<section class="section ${cls}"><div class="wrap">${body}</div></section>`;

const heading = (title, desc = '', ey = '', action = '') =>
  `<div class="section-head reveal"><div>${ey ? eye(ey) : ''}<h2>${esc(title)}</h2>${desc ? '<p>' + esc(desc) + '</p>' : ''}</div>${action ? '<div>' + action + '</div>' : ''}</div>`;

const banner = (title, desc = '', photo = 'assets/hero.jpg', crumbs = '') =>
  `<section class="banner">${img(photo, 'banner-img', '', true)}<div class="wrap">${eye(DATA.brand.name)}<h1>${esc(title)}</h1>${desc ? '<p>' + esc(desc) + '</p>' : ''}<div class="crumb"><a href="#home">${esc(t('home'))}</a> <span>/</span> ${crumbs ? crumbs + ' <span>/</span> ' : ''}<span>${esc(title)}</span></div></div></section>`;

const waUrl = () => `https://wa.me/${encodeURIComponent(DATA.contact.whatsapp || '244936958894')}`;
const mapSearchUrl = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DATA.contact.mapQuery || T(DATA.contact.address))}`;
const mapEmbedUrl = () => `https://maps.google.com/maps?q=${encodeURIComponent(DATA.contact.mapQuery || T(DATA.contact.address))}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

function sectorLabel(secId) {
  const found = (DATA.sectorsSection.items || []).find(s => s.id === secId);
  if (found) return T(found.name);
  if (DATA.ui && DATA.ui[secId]) return t(secId);
  return t('services');
}

/* Signature Oeelco Notched-Corner Service Cards (Homepage) */
const homeServiceCards = list =>
  `<div class="grid">${list.map((s, idx) => {
    const isAgro = s.sector === 'agro';
    return `<article class="svc-card ${isAgro ? 'is-agro' : ''} reveal" style="--i:${idx}">
      <a class="svc-notch" href="#service/${esc(s.id)}" aria-label="${esc(T(s.name))}"><span>↗</span></a>
      <div class="svc-top">
        <div class="svc-icon">${ICONS[s.icon] || ICONS.cog}</div>
      </div>
      <div class="tag">${esc(sectorLabel(s.sector))}</div>
      <h3>${esc(T(s.name))}</h3>
      <p>${esc(T(s.desc))}</p>
      ${link('service/' + esc(s.id), t('more'))}
    </article>`;
  }).join('')}</div>`;

/* Full-Bleed Photo Service Cards (Inner Pages) */
const cards = list =>
  `<div class="grid">${list.map((s, idx) => {
    const isAgro = s.sector === 'agro';
    return `<article class="card ${isAgro ? 'is-agro' : ''} reveal" style="--i:${idx}">
      <a class="card-img" href="#service/${esc(s.id)}">${img(s.img, '', T(s.name))}</a>
      <div class="card-content">
        <div class="tag">${esc(sectorLabel(s.sector))}</div>
        <h3>${esc(T(s.name))}</h3>
        <p>${esc(T(s.desc))}</p>
        ${link('service/' + esc(s.id), t('more'))}
      </div>
    </article>`;
  }).join('')}</div>`;

/* High-Contrast Pre-Footer CTA Banner */
const cta = () =>
  `<section class="cta">
    <div class="wrap">
      <div>${eye(DATA.brand.name)}<h2>${esc(T(DATA.cta.headline))}</h2></div>
      <div class="cta-actions">
        ${btn('quote', t('quote'), 'dark')}
        <a class="button outline" href="${waUrl()}" target="_blank" rel="noopener">${ICONS.wa} ${esc(t('whatsapp'))}</a>
      </div>
    </div>
  </section>`;

/* Single Clean Address Contact Details */
const details = () =>
  `<div class="contact-list">
    <div class="contact-row">
      <div class="contact-ico">${ICONS.pin}</div>
      <div><strong>${esc(t('addressLabel'))}</strong><span>${esc(T(DATA.contact.address))}</span></div>
    </div>
    <div class="contact-row">
      <div class="contact-ico">${ICONS.phone}</div>
      <div><strong>${esc(t('phone'))}</strong><a href="tel:${esc(DATA.contact.phoneRaw || DATA.contact.phone)}">${esc(DATA.contact.phone)}</a></div>
    </div>
    <div class="contact-row">
      <div class="contact-ico">${ICONS.mail}</div>
      <div><strong>E-mail</strong><a href="mailto:${esc(DATA.contact.email)}">${esc(DATA.contact.email)}</a></div>
    </div>
    <div class="contact-row">
      <div class="contact-ico">${ICONS.globe}</div>
      <div><strong>${esc(t('reach'))}</strong><span>${esc(T(DATA.contact.location))}</span></div>
    </div>
  </div>`;

function syncGlobalChrome() {
  if (window.JBStore) window.JBStore.applyTheme(DATA.theme);

  const locEl = $('#top-location span');
  if (locEl) locEl.textContent = T(DATA.contact.location);

  const phoneLink = $('.top-links a[href^="tel:"]');
  if (phoneLink) {
    phoneLink.href = 'tel:' + (DATA.contact.phoneRaw || DATA.contact.phone);
    const sp = phoneLink.querySelector('span');
    if (sp) sp.textContent = DATA.contact.phone;
  }

  const mailLink = $('.top-email');
  if (mailLink) {
    mailLink.href = 'mailto:' + DATA.contact.email;
    const sp = mailLink.querySelector('span');
    if (sp) sp.textContent = DATA.contact.email;
  }

  const waLink = $('.top-wa');
  if (waLink) waLink.href = waUrl();

  const brandImg = $('.brand img');
  if (brandImg) {
    brandImg.src = imgSrc(DATA.brand.logo);
    brandImg.alt = DATA.brand.name;
  }
  const brandStrong = $('.brand-text strong');
  if (brandStrong) brandStrong.textContent = DATA.brand.name;
  const brandSmall = $('.brand-text small');
  if (brandSmall) brandSmall.textContent = DATA.brand.sub;

  const metaDesc = $('meta[name="description"]');
  if (metaDesc && DATA.seo && DATA.seo.description) {
    metaDesc.setAttribute('content', T(DATA.seo.description));
  }

  /* Preview Banner when local CMS draft is active */
  let bar = $('#cms-preview-bar');
  const forceLive = new URLSearchParams(location.search).get('live') === '1';
  if (HAS_DRAFT && !forceLive) {
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'cms-preview-bar';
      bar.className = 'cms-preview-bar';
      document.body.prepend(bar);
    }
    bar.innerHTML = `
      <span>● Modo Pré-visualização CMS (a mostrar o seu rascunho local)</span>
      <a href="admin.html">Voltar ao Painel Admin</a>
      <button type="button" id="cms-exit-preview">Ver versão publicada</button>
    `;
    const exitBtn = $('#cms-exit-preview');
    if (exitBtn) {
      exitBtn.onclick = () => {
        const u = new URL(location.href);
        u.searchParams.set('live', '1');
        location.href = u.toString();
      };
    }
  } else if (bar) {
    bar.remove();
  }
}

function nav(route) {
  const isAbout = ['about', 'team', 'partners', 'cert', 'portfolio', 'faq'].includes(route);
  const isServices = route === 'services' || route.startsWith('service/') || route.startsWith('sector/');
  const isCatalog = route === 'catalog' || route.startsWith('catalog/');

  const aboutSub = ['about', 'team', 'partners', 'cert', 'portfolio', 'faq']
    .map(k => `<a class="${route === k ? 'active' : ''}" href="#${k}"><span>${esc(t(k))}</span></a>`).join('');

  const servicesSub =
    `<a class="${route === 'services' ? 'active' : ''}" href="#services"><span>${esc(t('allServices'))}</span></a>` +
    (DATA.services || []).map(s => `<a class="${route === 'service/' + s.id ? 'active' : ''}" href="#service/${esc(s.id)}"><span>${esc(T(s.name))}</span><i class="dd-dot ${s.sector === 'agro' ? 'agro' : ''}"></i></a>`).join('');

  $('#nav').innerHTML = `
    <a class="nav-link ${route === 'home' ? 'active' : ''}" href="#home">${esc(t('home'))}</a>
    <div class="nav-group">
      <a class="nav-link ${isAbout ? 'active' : ''}" href="#about">${esc(t('about'))} ${ICONS.caret}</a>
      <div class="nav-dropdown">${aboutSub}</div>
    </div>
    <div class="nav-group">
      <a class="nav-link ${isServices ? 'active' : ''}" href="#services">${esc(t('services'))} ${ICONS.caret}</a>
      <div class="nav-dropdown">${servicesSub}</div>
    </div>
    <a class="nav-link ${isCatalog ? 'active' : ''}" href="#catalog">${esc(t('catalog'))}</a>
    <a class="nav-link ${route === 'contact' || route.startsWith('quote') ? 'active' : ''}" href="#contact">${esc(t('contact'))}</a>
    <a class="button nav-mobile-cta" href="#quote">${esc(t('quote'))} ↗</a>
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

function footer() {
  return `<div class="footer">
    <div class="wrap footer-grid">
      <div>
        <a href="#home" class="footer-brand">
          <span class="footer-logo-badge">${img(DATA.brand.logo, '', DATA.brand.name)}</span>
          <span><strong>${esc(DATA.brand.name)}</strong><small>${esc(DATA.brand.sub)}</small></span>
        </a>
        <p class="footer-about">${esc(T(DATA.brand.tagline))}. ${esc(T(DATA.brand.footerDesc))}</p>
        <a class="button small wa-btn" href="${waUrl()}" target="_blank" rel="noopener">${ICONS.wa} ${esc(t('whatsapp'))}</a>
      </div>
      <div class="footer-links">
        <h3>${esc(t('discover'))}</h3>
        ${['about', 'team', 'services', 'catalog', 'portfolio', 'partners', 'cert'].map(k => `<a href="#${k}">${esc(t(k))}</a>`).join('')}
      </div>
      <div class="footer-links">
        <h3>${esc(t('more'))}</h3>
        ${['gallery', 'careers', 'faq', 'quote', 'privacy', 'terms'].map(k => `<a href="#${k}">${esc(t(k))}</a>`).join('')}
      </div>
      <div>
        <h3>${esc(t('contact'))}</h3>
        ${details()}
      </div>
    </div>
    <div class="wrap footer-bottom">
      <span>© ${new Date().getFullYear()} ${esc(DATA.brand.legalName)} · NIF ${esc(DATA.brand.nif)}</span>
      <div class="footer-legal-links">
        <a href="#privacy">${esc(t('privacy'))}</a>
        <a href="#terms">${esc(t('terms'))}</a>
        <a href="admin.html">${esc(t('admin'))}</a>
      </div>
    </div>
  </div>`;
}

function sectorShowcase() {
  const items = DATA.sectorsSection.items || [];
  return `<section class="sectors-band">
    <div class="sectors-banner">
      <div class="wrap reveal">
        ${eye(T(DATA.sectorsSection.eyebrow))}
        <h2>${esc(T(DATA.sectorsSection.title))}</h2>
        <p>${esc(T(DATA.sectorsSection.subtitle))}</p>
      </div>
    </div>
    <div class="wrap sectors-overlap">
      <div class="sectors">
        ${items.map((s, idx) => {
          const isAgro = s.accent === 'agro' || s.id === 'agro';
          return `
            <article class="sector-card ${isAgro ? 'is-agro' : ''} reveal" style="--i:${idx}">
              <a class="sector-media" href="#sector/${esc(s.id)}">
                ${img(s.img, '', T(s.name))}
                <span class="sector-pill">${esc(T(s.name))}</span>
              </a>
              <div class="sector-body">
                <div class="sector-head">
                  <div class="sector-ico">${ICONS[s.icon] || (isAgro ? ICONS.leaf : ICONS.rig)}</div>
                  <h3>${esc(T(s.name))}</h3>
                </div>
                <p>${esc(T(s.desc))}</p>
                <div>${btn('sector/' + esc(s.id), t('exploreSector'), isAgro ? 'agro-btn' : 'dark')}</div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </div>
  </section>`;
}

function presenceBand() {
  const p = DATA.presence;
  return section(`
    <div class="presence-grid">
      <div class="reveal">
        ${eye(T(p.eyebrow))}
        <h2>${esc(T(p.title))}</h2>
        <p class="desc">${esc(T(p.desc))}</p>
        <div class="stats-grid">
          ${(p.metrics || []).map((m, idx) => `
            <div class="stat-card ${m.agro ? 'is-agro' : ''} reveal" style="--i:${idx}">
              <div class="stat-num" data-count="${Number(m.value) || 0}" data-suffix="${esc(m.suffix || '')}">0${esc(m.suffix || '')}</div>
              <p>${esc(T(m.label))}</p>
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
          <path d="M88,28 L108,24 L112,44 L94,48 Z" fill="url(#angola-dots)" stroke="rgba(231,168,47,0.45)" stroke-width="1.2"/>
          <path d="M90,60 L152,58 L175,66 L208,64 L238,76 L248,108 L266,134 L256,168 L268,205 L246,242 L262,286 L236,306 L178,298 L138,292 L106,302 L82,272 L86,232 L98,196 L94,158 L84,120 L78,86 Z"
                fill="url(#angola-dots)" stroke="rgba(231,168,47,0.55)" stroke-width="1.6"/>
          <path d="M95,120 Q124,182 114,242" fill="none" stroke="#e7a82f" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.8"/>
          <g transform="translate(95,120)">
            <circle class="pin-pulse" r="11" fill="rgba(231,168,47,0.35)"/>
            <circle r="5.5" fill="#e7a82f" stroke="#091322" stroke-width="2"/>
            <rect x="12" y="-12" width="76" height="24" rx="5" fill="rgba(9,19,34,0.88)" stroke="rgba(231,168,47,0.55)" stroke-width="1"/>
            <text x="50" y="4" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">LUANDA</text>
          </g>
          <g transform="translate(114,242)">
            <circle class="pin-pulse" r="11" fill="rgba(79,168,126,0.38)" style="animation-delay:.7s"/>
            <circle r="5.5" fill="#4fa87e" stroke="#091322" stroke-width="2"/>
            <rect x="12" y="-12" width="84" height="24" rx="5" fill="rgba(9,19,34,0.88)" stroke="rgba(79,168,126,0.65)" stroke-width="1"/>
            <text x="54" y="4" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">LUBANGO</text>
          </g>
        </svg>
        <div class="map-legend">
          <span><i></i> ${esc(T(p.hub1))}</span>
          <span><i class="agro"></i> ${esc(T(p.hub2))}</span>
        </div>
      </div>
    </div>
  `, 'bg-topo');
}

function form(kind, preselect = '') {
  const services = DATA.services || [];
  const matched = services.find(s => s.id === preselect);
  const selectedName = matched ? T(matched.name) : '';
  const options = services.map(s => {
    const label = T(s.name);
    return `<option value="${esc(label)}" ${label === selectedName ? 'selected' : ''}>${esc(label)}</option>`;
  }).join('');

  return `<form id="inquiry" class="form" data-kind="${esc(kind)}">
    <div class="form-row">
      <label class="field">${esc(t('name'))}<input name="name" required autocomplete="name"></label>
      <label class="field">${esc(t('email'))}<input name="email" type="email" required autocomplete="email"></label>
    </div>
    <div class="form-row">
      <label class="field">${esc(t('phone'))}<input name="phone" autocomplete="tel"></label>
      <label class="field">${esc(t('org'))}<input name="org" autocomplete="organization"></label>
    </div>
    ${kind === 'careers' ? '' : `<label class="field">${esc(t('interest'))}<select name="interest"><option value="">—</option>${options}</select></label>`}
    <label class="field">${esc(t('message'))}<textarea name="message" rows="5" required></textarea></label>
    <label class="consent"><input required type="checkbox"><span>${esc(t('agree'))} <a href="#privacy">${esc(t('privacy'))}</a></span></label>
    <div class="form-actions">
      <button class="button dark" type="submit">${esc(t('send'))} ↗</button>
      <button class="button outline" type="button" id="copy-form">${esc(t('copyMsg'))}</button>
    </div>
    <p class="note">${esc(t('formNote'))}</p>
    <div class="status" role="status" aria-live="polite"></div>
  </form>`;
}

function home() {
  const h = DATA.hero;
  const partnersHtml = (DATA.partners.items || []).length
    ? section(
        heading(t('partners'), T(DATA.partners.intro), DATA.brand.name, btn('partners', t('more'), 'outline')) +
        `<div class="partners-grid">${DATA.partners.items.slice(0, 8).map((p, i) => `
          <div class="partner-card reveal" style="--i:${i}">
            ${p.img ? `<img class="partner-logo" src="${esc(imgSrc(p.img))}" alt="${esc(p.name)}" loading="lazy">` : ''}
            <h3>${esc(p.name)}</h3>
            ${T(p.desc) ? `<p>${esc(T(p.desc))}</p>` : ''}
          </div>
        `).join('')}</div>`,
        'gray tight'
      )
    : '';

  return `
    <section class="hero">
      ${img(h.img, 'hero-img', '', true)}
      <div class="wrap">
        ${eye(T(h.eyebrow))}
        <h1>${esc(T(h.title1))}<br><span>${esc(T(h.title2))}</span><br>${esc(T(h.title3))}</h1>
        <p>${esc(T(h.subtitle))}</p>
        <div class="hero-buttons">
          ${btn('services', t('services'))}
          ${btn('about', t('about'), 'ghost')}
        </div>
      </div>
      <div class="hero-meta">${esc(T(DATA.contact.location))}</div>
    </section>

    <div class="feature-band">
      <div class="wrap">
        <div class="feature-grid">
          ${(DATA.pillars || []).map((v, i) => `<div class="feature"><span class="number">${esc(v.num || ('0' + (i + 1)))}</span><div><h3>${esc(T(v.title))}</h3><p>${esc(T(v.desc))}</p></div></div>`).join('')}
        </div>
      </div>
    </div>

    ${section(`
      <div class="split">
        <div class="image-frame reveal">
          <div class="image-frame-media">${img(DATA.about.homeImg, '', L('Contexto industrial ilustrativo', 'Illustrative industrial setting', 'Contexte industriel illustratif'))}</div>
          <div class="floating-badge">
            <strong>${esc(T(DATA.about.floatingTitle))}</strong>
            <span>${esc(T(DATA.about.floatingDesc))}</span>
          </div>
        </div>
        <div class="reveal" style="--i:1">
          ${eye(t('about'))}
          <h2>${esc(T(DATA.about.title))}</h2>
          <p class="desc">${esc(T(DATA.about.intro))}</p>
          <div class="actions">
            ${btn('about', t('more'), 'dark')}
            ${btn('quote', t('quote'), 'outline')}
          </div>
        </div>
      </div>
    `, 'bg-pinstripe')}

    ${section(
      heading(T(DATA.servicesSection.title), T(DATA.servicesSection.desc), t('services'), btn('services', t('allServices'), 'outline')) +
      homeServiceCards(DATA.services || []),
      'gray'
    )}

    ${sectorShowcase()}

    ${presenceBand()}

    ${partnersHtml}

    ${section(
      heading(T(DATA.processSection.title), T(DATA.processSection.desc), DATA.brand.name) +
      `<div class="process-wrap">
        <div class="process-line" aria-hidden="true"></div>
        <div class="process">
          ${(DATA.processSection.steps || []).map((p, i) => `
            <div class="step reveal" style="--i:${i}">
              <div class="step-top">
                <b>0${i + 1}</b>
                <span class="step-ico">${ICONS.step[i % ICONS.step.length]}</span>
              </div>
              <h3>${esc(T(p.title))}</h3>
              <p>${esc(T(p.desc))}</p>
            </div>
          `).join('')}
        </div>
      </div>`,
      'dark'
    )}

    ${section(`
      <div class="contact-grid">
        <div class="contact-panel reveal">
          ${eye(DATA.brand.name)}
          <h2>${esc(t('talkToUs'))}</h2>
          <p class="desc">${esc(T(DATA.contact.lead))}</p>
          ${details()}
          <div class="actions">
            <a class="button wa-btn" href="${waUrl()}" target="_blank" rel="noopener">${ICONS.wa} ${esc(t('whatsapp'))}</a>
            ${btn('contact', t('contact'), 'outline')}
          </div>
        </div>
        <div class="form-panel reveal" style="--i:1">
          <h2>${esc(t('quickQuote'))}</h2>
          <p class="muted">${esc(L('Preencha os campos essenciais e prepare o seu pedido em segundos.', 'Fill in the essential fields and prepare your request in seconds.', 'Remplissez les champs essentiels et préparez votre demande en quelques secondes.'))}</p>
          ${form('quote')}
        </div>
      </div>
    `, 'bg-pinstripe')}
  `;
}

function about() {
  const a = DATA.about;
  return banner(t('about'), T(DATA.brand.tagline), a.bannerImg || DATA.hero.img) +
    section(`
      <div class="split">
        <div class="reveal">
          ${eye(DATA.brand.name)}
          <h2>${esc(T(a.title))}</h2>
          <p class="desc">${esc(T(a.intro))}</p>
          <div class="legal-meta">${esc(DATA.brand.legalName)} · NIF ${esc(DATA.brand.nif)}</div>
          <div class="actions">
            ${btn('team', t('team'), 'dark')}
            ${btn('services', t('services'), 'outline')}
          </div>
        </div>
        <div class="image-frame reveal" style="--i:1">
          <div class="image-frame-media">${img(a.pageImg, '', 'Luanda')}</div>
          <div class="floating-badge">
            <strong>${esc(T(a.floatingTitle))}</strong>
            <span>${esc(T(a.floatingDesc))}</span>
          </div>
        </div>
      </div>
    `, 'bg-pinstripe') +
    section(`
      <div class="info-grid">
        <article class="info-box reveal">${eye(t('company'))}<h2>${esc(t('mission'))}</h2><p>${esc(T(a.mission))}</p></article>
        <article class="info-box reveal" style="--i:1">${eye(t('company'))}<h2>${esc(t('vision'))}</h2><p>${esc(T(a.vision))}</p></article>
      </div>
    `, 'gray') +
    section(
      heading(t('values'), '', DATA.brand.name) +
      `<div class="grid">${(a.values || []).map((v, i) => `<div class="info-box value-card reveal" style="--i:${i}"><span class="value-num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(T(v))}</h3></div>`).join('')}</div>`
    ) +
    cta();
}

function service(id) {
  const s = (DATA.services || []).find(x => x.id === id);
  if (!s) return home();
  return banner(T(s.name), T(s.desc), s.img, `<a href="#services">${esc(t('services'))}</a>`) +
    section(`
      <div class="split align-top">
        <div class="reveal">
          ${eye(t('services'))}
          <h2>${esc(T(s.name))}</h2>
          <p class="desc">${esc(T(s.desc))}</p>
          <ul class="checks">${(s.items || []).map(i => `<li>${esc(T(i))}</li>`).join('')}</ul>
          <div class="actions">
            ${btn('quote/' + esc(s.id), t('quote'), 'dark')}
            <a class="button wa-btn" href="${waUrl()}" target="_blank" rel="noopener">${ICONS.wa} ${esc(t('whatsapp'))}</a>
          </div>
        </div>
        <div class="image-frame reveal" style="--i:1">
          <div class="image-frame-media">${img(s.img, '', T(s.name))}</div>
        </div>
      </div>
    `, 'bg-pinstripe') +
    section(heading(t('services'), '', DATA.brand.name) + cards((DATA.services || []).filter(x => x.id !== id).slice(0, 3)), 'gray') +
    cta();
}

function sector(k) {
  const sec = (DATA.sectorsSection.items || []).find(s => s.id === k);
  if (!sec) return home();
  return banner(T(sec.name), T(sec.desc), sec.img, `<a href="#services">${esc(t('sectors'))}</a>`) +
    section(heading(t('services'), '', T(sec.name)) + cards((DATA.services || []).filter(s => s.sector === k || s.sector === 'both'))) +
    cta();
}

function catalogItemsHtml(filter) {
  return (DATA.catalog.products || []).filter(p => filter === 'all' || p.sector === filter).map((p, idx) => `
    <article class="card ${p.sector === 'agro' ? 'is-agro' : ''} reveal visible" style="--i:${idx}">
      <div class="card-img">${img(p.img, '', T(p.name))}</div>
      <div class="card-content">
        <div class="tag">${esc(sectorLabel(p.sector))}</div>
        <h3>${esc(T(p.name))}</h3>
        <p>${esc(T(p.desc))}</p>
        ${(p.specs || []).length ? `<ul class="card-specs">${p.specs.map(sp => `<li>${esc(T(sp))}</li>`).join('')}</ul>` : ''}
        ${link('quote/' + esc(p.id || ''), t('quote'))}
      </div>
    </article>
  `).join('');
}

function catalog(filter = 'all') {
  const filterKeys = ['all', ...(DATA.sectorsSection.items || []).map(s => s.id)];
  return banner(t('catalog'), T(DATA.catalog.subtitle), DATA.hero.img) +
    section(`
      <div class="pills" role="tablist" aria-label="${esc(t('catalog'))}">
        ${filterKeys.map(k => `<a class="pill ${filter === k ? 'active' : ''} ${k === 'agro' ? 'agro-pill' : ''}" href="#catalog/${esc(k)}" data-cat="${esc(k)}">${esc(k === 'all' ? t('all') : sectorLabel(k))}</a>`).join('')}
      </div>
      <div class="grid" id="catalog-grid">${catalogItemsHtml(filter)}</div>
      <p class="note">${esc(T(DATA.catalog.note))}</p>
    `) +
    cta();
}

function portfolioPage() {
  const items = DATA.portfolio.items || [];
  const body = items.length
    ? `<div class="grid">${items.map((p, idx) => `
        <article class="card ${p.sector === 'agro' ? 'is-agro' : ''} reveal" style="--i:${idx}">
          <div class="card-img">${img(p.img || 'assets/hero.jpg', '', T(p.title))}</div>
          <div class="card-content">
            <div class="tag">${esc(sectorLabel(p.sector))}</div>
            <h3>${esc(T(p.title))}</h3>
            <div class="meta-row">
              ${p.client ? `<span class="meta-chip">${esc(p.client)}</span>` : ''}
              ${p.location ? `<span class="meta-chip">${esc(p.location)}</span>` : ''}
              ${p.year ? `<span class="meta-chip">${esc(p.year)}</span>` : ''}
            </div>
            <p>${esc(T(p.desc))}</p>
            ${link('quote', t('quote'))}
          </div>
        </article>
      `).join('')}</div>`
    : `<div class="placeholder reveal"><h2>${esc(t('portfolio'))}</h2><p>${esc(T(DATA.portfolio.emptyNote))}</p>${btn('contact', t('contact'), 'dark')}</div>`;

  return banner(t('portfolio'), T(DATA.portfolio.intro), DATA.hero.img) + section(body) + cta();
}

function teamPage() {
  const members = DATA.team.members || [];
  const body = members.length
    ? `<div class="team-grid">${members.map((m, idx) => `
        <article class="team-card reveal" style="--i:${idx}">
          <div class="team-photo">${img(m.img || 'assets/luanda.jpg', '', m.name)}</div>
          <div class="team-body">
            <h3>${esc(m.name)}</h3>
            <div class="team-role">${esc(T(m.role))}</div>
            ${T(m.bio) ? `<p>${esc(T(m.bio))}</p>` : ''}
            ${m.contact ? `<a class="team-contact" href="${m.contact.includes('@') ? 'mailto:' + esc(m.contact) : esc(m.contact)}" target="_blank" rel="noopener">${esc(m.contact)}</a>` : ''}
          </div>
        </article>
      `).join('')}</div>`
    : `<div class="placeholder reveal"><h2>${esc(t('team'))}</h2><p>${esc(T(DATA.team.emptyNote))}</p>${btn('contact', t('contact'), 'dark')}</div>`;

  return banner(t('team'), T(DATA.team.intro), DATA.hero.img) + section(body) + cta();
}

function partnersPage() {
  const items = DATA.partners.items || [];
  const body = items.length
    ? `<div class="partners-grid">${items.map((p, idx) => `
        <article class="partner-card reveal" style="--i:${idx}">
          ${p.img ? `<img class="partner-logo" src="${esc(imgSrc(p.img))}" alt="${esc(p.name)}" loading="lazy">` : ''}
          <h3>${esc(p.name)}</h3>
          ${T(p.desc) ? `<p>${esc(T(p.desc))}</p>` : ''}
        </article>
      `).join('')}</div>`
    : `<div class="placeholder reveal"><h2>${esc(t('partners'))}</h2><p>${esc(T(DATA.partners.emptyNote))}</p>${btn('contact', t('contact'), 'dark')}</div>`;

  return banner(t('partners'), T(DATA.partners.intro), DATA.hero.img) + section(body) + cta();
}

function certPage() {
  const items = DATA.certifications.items || [];
  const body = items.length
    ? `<div class="info-grid">${items.map((c, idx) => `
        <article class="cert-card reveal" style="--i:${idx}">
          ${c.img ? `<img class="cert-badge" src="${esc(imgSrc(c.img))}" alt="${esc(T(c.title))}" loading="lazy">` : ''}
          <div>
            ${c.code ? `<span class="cert-code">${esc(c.code)}</span>` : ''}
            <h3>${esc(T(c.title))}</h3>
            <p class="muted" style="margin-top:8px">${esc(T(c.desc))}</p>
          </div>
        </article>
      `).join('')}</div>`
    : `<div class="placeholder reveal"><h2>${esc(t('cert'))}</h2><p>${esc(T(DATA.certifications.emptyNote))}</p>${btn('contact', t('contact'), 'dark')}</div>`;

  return banner(t('cert'), T(DATA.certifications.intro), DATA.hero.img) + section(body) + cta();
}

function contact(kind, preselect = '') {
  const rightTitle = kind === 'quote' ? t('quote') : (kind === 'careers' ? t('careers') : t('sendMessage'));
  const desc = kind === 'careers' ? T(DATA.careers.intro) : T(DATA.contact.lead);
  const openings = (kind === 'careers' && (DATA.careers.openings || []).length)
    ? `<div class="careers-list">${DATA.careers.openings.map((job, i) => `
        <article class="career-card reveal" style="--i:${i}">
          <div>
            <div class="meta-row">
              ${job.location ? `<span class="meta-chip">${esc(job.location)}</span>` : ''}
              ${job.type ? `<span class="meta-chip">${esc(job.type)}</span>` : ''}
            </div>
            <h3>${esc(T(job.title))}</h3>
            <p>${esc(T(job.desc))}</p>
          </div>
          <a class="button dark small" href="#careers" onclick="const m=document.querySelector('#inquiry textarea');if(m){m.value='Candidatura: ${esc(T(job.title)).replace(/'/g, '')}\\n';m.focus();}">${esc(L('Candidatar-se', 'Apply', 'Postuler'))} ↗</a>
        </article>
      `).join('')}</div>`
    : '';

  return banner(t(kind), desc, DATA.hero.img) +
    section(openings + `
      <div class="contact-grid">
        <div class="contact-panel reveal">
          ${eye(DATA.brand.name)}
          <h2>${esc(t('talkToUs'))}</h2>
          ${details()}
          <iframe class="map-frame" title="Mapa — ${esc(T(DATA.contact.address))}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${mapEmbedUrl()}"></iframe>
          <div class="actions">
            <a class="button dark" href="${mapSearchUrl()}" target="_blank" rel="noopener">${esc(t('viewMap'))} ↗</a>
            <a class="button wa-btn" href="${waUrl()}" target="_blank" rel="noopener">${ICONS.wa} ${esc(t('whatsapp'))}</a>
          </div>
        </div>
        <div class="form-panel reveal" style="--i:1">
          ${eye(t(kind))}
          <h2>${esc(rightTitle)}</h2>
          <p class="muted">${esc(L('Preencha o formulário abaixo para preparar o seu contacto directo.', 'Complete the form below to prepare your direct enquiry.', 'Remplissez le formulaire ci-dessous pour préparer votre demande directe.'))}</p>
          ${form(kind, preselect)}
        </div>
      </div>
    `, 'bg-pinstripe');
}

function gallery() {
  const items = DATA.gallery.items || [];
  return banner(t('gallery'), '', DATA.hero.img) +
    section(
      heading(t('gallery'), T(DATA.gallery.note), DATA.brand.name) +
      `<div class="gallery">${items.map((item, i) => `
        <button type="button" data-photo="${esc(imgSrc(item.img))}" data-caption="${esc(T(item.caption))}" aria-label="${esc(T(item.caption) || (t('image') + ' ' + (i + 1)))}">
          ${img(item.img, '', T(item.caption) || (t('image') + ' ' + (i + 1)))}
          ${T(item.caption) ? `<span class="gallery-cap">${esc(T(item.caption))}</span>` : ''}
        </button>
      `).join('')}</div>`
    ) +
    cta();
}

function faq() {
  const items = DATA.faqs || [];
  return banner(t('faq'), '', DATA.hero.img) +
    section(`<div class="faq">${items.map((v, i) => `<details class="reveal" style="--i:${i}" ${i === 0 ? 'open' : ''}><summary>${esc(T(v.q))}</summary><p>${esc(T(v.a))}</p></details>`).join('')}</div>`) +
    cta();
}

function legal(k) {
  const raw = k === 'privacy' ? T(DATA.legal.privacy) : T(DATA.legal.terms);
  const paragraphs = String(raw || '').split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('');
  const draftNote = T(DATA.legal.draftNote);
  return banner(t(k), '', DATA.hero.img) +
    section(`<div class="content">
      ${draftNote ? `<p class="note">${esc(draftNote)}</p>` : ''}
      <h2>${esc(t(k))}</h2>
      ${paragraphs}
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

  f.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(f);
    const submitBtn = f.querySelector('button[type="submit"]');
    const statusEl = f.querySelector('.status');
    const payload = {
      kind: f.dataset.kind || 'contact',
      name: fd.get('name'),
      email: fd.get('email'),
      phone: fd.get('phone'),
      org: fd.get('org'),
      interest: fd.get('interest'),
      message: fd.get('message'),
      lang
    };

    if (submitBtn) submitBtn.disabled = true;
    statusEl.textContent = L('A enviar o seu pedido…', 'Sending your request…', 'Envoi de votre demande…');

    try {
      if (window.JBStore) {
        await window.JBStore.submitInquiry(payload);
        f.reset();
        statusEl.textContent = L(
          '✓ Pedido enviado com sucesso! A nossa equipa responderá brevemente.',
          '✓ Request sent successfully! Our team will reply shortly.',
          '✓ Demande envoyée avec succès ! Notre équipe vous répondra rapidement.'
        );
        return;
      }
      throw new Error('offline');
    } catch {
      const subject = `${t(f.dataset.kind)} – ${fd.get('name')}`;
      const body = buildBody();
      location.href = `mailto:${encodeURIComponent(DATA.contact.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      statusEl.textContent = L(
        'Não foi possível enviar online agora — preparámos o e-mail no seu cliente de correio.',
        'Could not send online right now — we prepared the message in your email client.',
        'Envoi en ligne indisponible — nous avons préparé le message dans votre messagerie.'
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  const copyBtn = $('#copy-form');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const summary = `${t(f.dataset.kind)} — ${DATA.brand.name}\n${buildBody() || '(preencha o formulário)'}`;
      try {
        await navigator.clipboard.writeText(summary);
        f.querySelector('.status').textContent = t('copied');
      } catch {
        f.querySelector('.status').textContent = `${DATA.contact.email} · ${DATA.contact.phone}`;
      }
    });
  }
}

function render() {
  const route = location.hash.slice(1) || 'home';
  if (route === 'admin') { location.href = 'admin.html'; return; }

  const [k, sub] = route.split('/');
  if (document.activeElement && document.activeElement.closest('#nav')) {
    document.activeElement.blur();
  }
  document.documentElement.lang = lang;
  syncGlobalChrome();
  nav(route);
  document.title = k === 'home' && DATA.seo && DATA.seo.title
    ? T(DATA.seo.title)
    : `${DATA.brand.name} | ${DATA.ui && DATA.ui[k] ? t(k) : t('services')}`;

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
    case 'services': html = banner(t('services'), T(DATA.servicesSection.desc), DATA.hero.img) + section(cards(DATA.services || [])) + cta(); break;
    case 'service': html = service(sub); break;
    case 'sector': html = sector(sub); break;
    case 'catalog': html = catalog(sub || 'all'); break;
    case 'contact': case 'quote': case 'careers': html = contact(k, sub || ''); break;
    case 'gallery': html = gallery(); break;
    case 'faq': html = faq(); break;
    case 'privacy': case 'terms': html = legal(k); break;
    case 'portfolio': html = portfolioPage(); break;
    case 'team': html = teamPage(); break;
    case 'partners': html = partnersPage(); break;
    case 'cert': html = certPage(); break;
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
      lb.querySelector('img').src = el.dataset.photo;
      let cap = lb.querySelector('.lightbox-cap');
      if (!cap) {
        cap = document.createElement('div');
        cap.className = 'lightbox-cap';
        lb.appendChild(cap);
      }
      cap.textContent = el.dataset.caption || '';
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

/* Auto-sync live when admin.html saves a draft in another browser tab */
window.addEventListener('storage', async e => {
  if (e.key === 'jb-cms-updated') {
    await initApp(false);
  }
});

async function initApp(initial = true) {
  const params = new URLSearchParams(location.search);
  const preferDraft = params.get('preview') === '1';
  if (window.JBStore) {
    const res = await window.JBStore.loadSiteData({ preferDraft });
    DATA = res.data;
    HAS_DRAFT = preferDraft && res.hasDraft;
  } else {
    DATA = window.DEFAULT_SITE_DATA;
    HAS_DRAFT = false;
  }
  if (!initial) lastPageKey = '';
  render();
}

initApp(true);
