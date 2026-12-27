'use strict';

(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const LANGS = ['pt', 'en', 'fr'];
  const LANG_NAMES = { pt: 'Português (PT)', en: 'English (EN)', fr: 'Français (FR)' };
  const ASSET_PRESETS = [
    'assets/hero.jpg',
    'assets/platform.jpg',
    'assets/industry.jpg',
    'assets/agro.jpg',
    'assets/luanda.jpg',
    'assets/ocean.jpg',
    'assets/logo.png'
  ];
  const ICON_CHOICES = [
    ['rig', 'Torre / Petróleo'],
    ['leaf', 'Folha / Agropecuária'],
    ['clipboard', 'Gestão / Projectos'],
    ['handshake', 'Negócios / Global'],
    ['cog', 'Engenharia / Materiais'],
    ['truck', 'Distribuição / Logística'],
    ['shield', 'Qualidade / Segurança'],
    ['zap', 'Energia / Execução'],
    ['layers', 'Soluções Integradas']
  ];

  let DATA = null;
  let INQUIRIES = [];
  let LEAD_FILTER = 'all';
  let AUTH_MODE = 'signin';
  let CURRENT_USER = null;
  let LAST_UPDATED = null;

  let activeView = 'dashboard';
  let activeSubTab = 'team';
  let activeExtraTab = 'faq';
  let editLang = 'pt';
  let dirty = false;
  let autosaveTimer = null;

  const esc = s => String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const li = () => LANGS.indexOf(editLang);
  const getT = arr => (Array.isArray(arr) ? (arr[li()] ?? arr[0] ?? '') : (arr ?? ''));
  const ensureTri = v => (Array.isArray(v) ? [v[0] || '', v[1] || '', v[2] || ''] : [v || '', v || '', v || '']);

  function setAtPath(obj, path, value, localized = false) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      const k = parts[i];
      if (cur[k] === undefined) cur[k] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      cur = cur[k];
    }
    const last = parts[parts.length - 1];
    if (localized) {
      cur[last] = ensureTri(cur[last]);
      cur[last][li()] = value;
    } else {
      cur[last] = value;
    }
  }

  function getAtPath(obj, path) {
    return path.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' });
    } catch { return iso; }
  }

  function toast(msg) {
    const el = $('#adm-toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.hidden = true; }, 3400);
  }

  function updateSaveBadge() {
    const pill = $('#save-state');
    if (!pill) return;
    if (dirty) {
      pill.textContent = '● Alterações por publicar na Base de Dados';
      pill.classList.add('dirty');
    } else {
      pill.textContent = LAST_UPDATED
        ? `✓ Sincronizado com Supabase (${fmtDate(LAST_UPDATED)})`
        : '✓ Ligado à Base de Dados Supabase';
      pill.classList.remove('dirty');
    }
  }

  function markDirty() {
    dirty = true;
    updateSaveBadge();
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => JBStore.saveDraft(DATA), 700);
  }

  async function publishLive() {
    const btn = $('#btn-publish-db');
    if (btn) { btn.disabled = true; btn.textContent = 'A publicar…'; }
    try {
      const saved = await JBStore.publishToDatabase(DATA, `Edição via Painel (${VIEW_MAP[activeView]?.[0] || activeView})`);
      DATA = saved;
      dirty = false;
      LAST_UPDATED = new Date().toISOString();
      updateSaveBadge();
      toast('✅ Publicado ao vivo na Base de Dados Supabase!');
      renderView();
    } catch (err) {
      toast('❌ Erro ao publicar: ' + err.message);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Publicar na Base de Dados'; }
    }
  }

  async function refreshInquiries() {
    try {
      INQUIRIES = await JBStore.listInquiries();
      renderSidebar();
      if (activeView === 'inquiries' || activeView === 'dashboard') renderView();
    } catch { /* ignore */ }
  }

  /* Reusable UI Field Builders */
  function fieldText(label, path, localized = false, opts = {}) {
    const raw = getAtPath(DATA, path);
    const val = localized ? getT(raw) : (raw ?? '');
    const type = opts.type || 'text';
    const badge = localized ? `<em>${editLang.toUpperCase()}</em>` : '';
    return `<label class="adm-field">
      <span>${esc(label)} ${badge}</span>
      <input type="${type}" data-path="${esc(path)}" data-loc="${localized ? '1' : '0'}" value="${esc(val)}" placeholder="${esc(opts.placeholder || '')}">
      ${opts.hint ? `<small>${esc(opts.hint)}</small>` : ''}
    </label>`;
  }

  function fieldArea(label, path, localized = false, opts = {}) {
    const raw = getAtPath(DATA, path);
    const val = localized ? getT(raw) : (raw ?? '');
    const badge = localized ? `<em>${editLang.toUpperCase()}</em>` : '';
    return `<label class="adm-field">
      <span>${esc(label)} ${badge}</span>
      <textarea data-path="${esc(path)}" data-loc="${localized ? '1' : '0'}" rows="${opts.rows || 3}" placeholder="${esc(opts.placeholder || '')}">${esc(val)}</textarea>
      ${opts.hint ? `<small>${esc(opts.hint)}</small>` : ''}
    </label>`;
  }

  function fieldSelect(label, path, options) {
    const val = getAtPath(DATA, path) ?? '';
    return `<label class="adm-field">
      <span>${esc(label)}</span>
      <select data-path="${esc(path)}" data-loc="0">
        ${options.map(([v, txt]) => `<option value="${esc(v)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(txt)}</option>`).join('')}
      </select>
    </label>`;
  }

  function fieldColor(label, path) {
    const val = getAtPath(DATA, path) || '#0f1e33';
    return `<label class="adm-field">
      <span>${esc(label)}</span>
      <div class="color-row">
        <input type="color" data-path="${esc(path)}" data-loc="0" value="${esc(val)}">
        <input type="text" data-path="${esc(path)}" data-loc="0" value="${esc(val)}">
      </div>
    </label>`;
  }

  function imgPicker(label, path, contain = false) {
    const val = getAtPath(DATA, path) || '';
    const resolved = JBStore.resolveImgSrc(val);
    const isCloud = String(val).includes('/storage/v1/object/public/');
    const isData = String(val).startsWith('data:');
    const displayInfo = isCloud
      ? '☁️ Alojada no Supabase Storage (CDN)'
      : (isData ? 'Imagem local (será enviada para Supabase Storage ao publicar)' : (val || 'Nenhuma imagem'));
    return `<div class="img-picker" data-img-path="${esc(path)}">
      <div class="img-thumb ${contain ? 'contain' : ''}">
        <img src="${esc(resolved)}" alt="">
      </div>
      <div class="img-controls">
        <strong style="font-size:12.5px;color:var(--navy)">${esc(label)}</strong>
        <div class="row-gap">
          <label class="adm-btn primary sm file-btn">
            Carregar foto (Storage)
            <input type="file" accept="image/*" data-upload-path="${esc(path)}" hidden>
          </label>
          <select class="preset-select" data-preset-path="${esc(path)}" style="padding:6px 8px;border:1px solid var(--line);border-radius:6px;font-size:12px">
            <option value="">Escolher de assets/…</option>
            ${ASSET_PRESETS.map(p => `<option value="${p}" ${val === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <input type="text" data-path="${esc(path)}" data-loc="0" value="${isData ? '' : esc(val)}" placeholder="URL da imagem (Supabase Storage ou assets/...)" style="padding:6px 10px;border:1px solid var(--line);border-radius:6px;font-size:12px">
        <div class="img-meta">${esc(displayInfo)}</div>
      </div>
    </div>`;
  }

  function langBanner() {
    return `<div class="adm-banner-lang">
      <div>A editar textos em: <strong>${LANG_NAMES[editLang]}</strong> — alterne entre PT / EN / FR no topo.</div>
      ${editLang !== 'pt' ? '<button type="button" class="adm-btn outline sm" id="btn-copy-pt">Copiar textos de PT para ' + editLang.toUpperCase() + ' (campos vazios)</button>' : ''}
    </div>`;
  }

  const newLeadsCount = () => INQUIRIES.filter(x => x.status === 'new').length;

  const NAV_GROUPS = [
    {
      label: 'Operação',
      items: [
        { id: 'dashboard', title: 'Visão Geral' },
        { id: 'inquiries', title: 'Pedidos & Orçamentos', count: () => newLeadsCount() || INQUIRIES.length, alert: () => newLeadsCount() > 0 },
        { id: 'brand', title: 'Identidade, Cores & Contactos' }
      ]
    },
    {
      label: 'Página Inicial & Institucional',
      items: [
        { id: 'hero', title: 'Hero & Pilares', count: () => DATA.pillars.length },
        { id: 'about', title: 'Sobre Nós & Valores', count: () => DATA.about.values.length },
        { id: 'services', title: 'Serviços', count: () => DATA.services.length },
        { id: 'sectors', title: 'Sectores', count: () => DATA.sectorsSection.items.length },
        { id: 'presence', title: 'Presença, Métricas & Processo', count: () => DATA.processSection.steps.length }
      ]
    },
    {
      label: 'Conteúdo & Media',
      items: [
        { id: 'catalog', title: 'Catálogo de Produtos', count: () => DATA.catalog.products.length },
        { id: 'portfolio', title: 'Portfólio de Projectos', count: () => DATA.portfolio.items.length },
        { id: 'people', title: 'Equipa, Parceiros & Cert.', count: () => DATA.team.members.length + DATA.partners.items.length + DATA.certifications.items.length },
        { id: 'gallery', title: 'Galeria de Fotos', count: () => DATA.gallery.items.length },
        { id: 'extras', title: 'FAQ, Carreiras, CTA & Legal', count: () => DATA.faqs.length + DATA.careers.openings.length }
      ]
    }
  ];

  function renderSidebar() {
    $('#adm-nav').innerHTML = NAV_GROUPS.map(g => `
      <div class="nav-section-label">${esc(g.label)}</div>
      ${g.items.map(it => {
        const c = it.count ? it.count() : null;
        const isAlert = it.alert ? it.alert() : false;
        return `<button type="button" class="adm-nav-btn ${activeView === it.id ? 'active' : ''}" data-view="${it.id}">
          <span>${esc(it.title)}</span>
          ${c !== null ? `<span class="nav-count ${isAlert ? 'alert' : ''}">${c}</span>` : ''}
        </button>`;
      }).join('')}
    `).join('');

    $$('.adm-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeView = btn.dataset.view;
        $('#adm-sidebar').classList.remove('open');
        renderView();
      });
    });
  }

  /* Views */
  function viewDashboard() {
    const novos = newLeadsCount();
    return `
      <div class="adm-grid-4" style="margin-bottom:22px">
        <div class="kpi-tile" data-jump="inquiries"><b>${INQUIRIES.length}</b><span>Pedidos recebidos (${novos} novos)</span></div>
        <div class="kpi-tile" data-jump="services"><b>${DATA.services.length}</b><span>Serviços activos</span></div>
        <div class="kpi-tile agro" data-jump="portfolio"><b>${DATA.portfolio.items.length}</b><span>Projectos no Portfólio</span></div>
        <div class="kpi-tile agro" data-jump="gallery"><b>${DATA.gallery.items.length}</b><span>Fotos na Galeria</span></div>
      </div>

      <div class="adm-grid-2">
        <div class="adm-card">
          <div class="adm-card-head">
            <div><h2>Ligação Direta à Base de Dados Supabase</h2><p>Todas as alterações vão diretamente para o PostgreSQL e Supabase Storage.</p></div>
          </div>
          <ol style="margin:0;padding-left:20px;display:grid;gap:10px;color:var(--muted);font-size:13.5px">
            <li><strong style="color:var(--navy)">Edite qualquer secção:</strong> Textos em PT / EN / FR, cores, contactos e listas dinâmicas.</li>
            <li><strong style="color:var(--navy)">Carregue fotografias:</strong> Cada upload vai automaticamente para o bucket público <code>media</code> no Supabase Storage (com compressão e CDN rápido).</li>
            <li><strong style="color:var(--navy)">Publique em 1 segundo:</strong> Clique em <strong>Publicar na Base de Dados</strong> no topo — o site atualiza imediatamente para todos os visitantes e guarda um ponto no Histórico de Versões.</li>
          </ol>
          <div class="row-gap" style="margin-top:20px">
            <button type="button" class="adm-btn primary" data-jump="inquiries">Ver Pedidos &amp; Orçamentos</button>
            <button type="button" class="adm-btn outline" data-jump="services">Editar Serviços</button>
            <button type="button" class="adm-btn outline" data-jump="gallery">Carregar Fotos</button>
          </div>
        </div>

        <div class="adm-card">
          <div class="adm-card-head">
            <div><h2>Secções Institucionais</h2><p>Alimente e publique conteúdo real a qualquer momento.</p></div>
          </div>
          <div class="adm-stack">
            <div class="row-gap" style="justify-content:space-between;padding:10px 12px;background:var(--bg);border-radius:8px">
              <span><strong>Portfólio:</strong> ${DATA.portfolio.items.length} projecto(s)</span>
              <button type="button" class="adm-btn sm outline" data-jump="portfolio">Gerir</button>
            </div>
            <div class="row-gap" style="justify-content:space-between;padding:10px 12px;background:var(--bg);border-radius:8px">
              <span><strong>Equipa:</strong> ${DATA.team.members.length} membro(s)</span>
              <button type="button" class="adm-btn sm outline" data-jump="people">Gerir</button>
            </div>
            <div class="row-gap" style="justify-content:space-between;padding:10px 12px;background:var(--bg);border-radius:8px">
              <span><strong>Clientes e Parceiros:</strong> ${DATA.partners.items.length} parceiro(s)</span>
              <button type="button" class="adm-btn sm outline" data-jump="people">Gerir</button>
            </div>
            <div class="row-gap" style="justify-content:space-between;padding:10px 12px;background:var(--bg);border-radius:8px">
              <span><strong>Certificações:</strong> ${DATA.certifications.items.length} certificação(ões)</span>
              <button type="button" class="adm-btn sm outline" data-jump="people">Gerir</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function viewInquiries() {
    const filtered = LEAD_FILTER === 'all' ? INQUIRIES : INQUIRIES.filter(i => i.status === LEAD_FILTER);
    const kindLabels = { quote: 'Orçamento', contact: 'Contacto', careers: 'Carreiras' };
    const statusLabels = { new: 'Novo', in_progress: 'Em análise', resolved: 'Respondido', archived: 'Arquivado' };

    return `
      <div class="row-gap" style="justify-content:space-between;margin-bottom:18px">
        <div class="sub-tabs" style="margin:0">
          ${[['all', 'Todos'], ['new', 'Novos'], ['in_progress', 'Em análise'], ['resolved', 'Respondidos'], ['archived', 'Arquivados']].map(([k, lbl]) => {
            const cnt = k === 'all' ? INQUIRIES.length : INQUIRIES.filter(i => i.status === k).length;
            return `<button type="button" class="sub-tab ${LEAD_FILTER === k ? 'active' : ''}" data-lead-filter="${k}">${lbl} (${cnt})</button>`;
          }).join('')}
        </div>
        <button type="button" class="adm-btn outline sm" id="btn-refresh-leads">↻ Actualizar lista</button>
      </div>

      ${filtered.length === 0
        ? `<div class="adm-card"><p class="muted">Nenhum pedido encontrado neste filtro. Todos os contactos, pedidos de orçamento e candidaturas enviados no site aparecem aqui automaticamente.</p></div>`
        : `<div class="adm-stack">
            ${filtered.map(item => {
              const waDigits = (item.phone || '').replace(/\D+/g, '');
              return `<article class="lead-card status-${esc(item.status)}" data-lead-id="${item.id}">
                <div class="lead-head">
                  <div>
                    <div class="lead-badges" style="margin-bottom:6px">
                      <span class="badge ${esc(item.kind)}">${kindLabels[item.kind] || item.kind}</span>
                      <span class="badge">${statusLabels[item.status] || item.status}</span>
                      ${item.interest ? `<span class="badge">${esc(item.interest)}</span>` : ''}
                      <span style="font-size:12px;color:var(--muted)">${fmtDate(item.created_at)}</span>
                    </div>
                    <h3 style="font-size:17px;color:var(--navy)">${esc(item.name)}${item.organization ? ' · ' + esc(item.organization) : ''}</h3>
                  </div>
                  <div class="row-gap">
                    <select class="lead-status-sel" data-lead-status="${item.id}" style="padding:6px 10px;border:1.5px solid var(--line);border-radius:7px;font-size:12.5px;font-weight:700">
                      ${Object.entries(statusLabels).map(([sv, sl]) => `<option value="${sv}" ${item.status === sv ? 'selected' : ''}>${sl}</option>`).join('')}
                    </select>
                    <button type="button" class="adm-icon-btn danger" data-lead-del="${item.id}" title="Apagar pedido">✕</button>
                  </div>
                </div>
                <div class="lead-meta">
                  <span>E-mail: <a href="mailto:${esc(item.email)}?subject=${encodeURIComponent('Re: ' + (kindLabels[item.kind] || 'Contacto') + ' — Grupo JB')}">${esc(item.email)}</a></span>
                  ${item.phone ? `<span>Telefone: <a href="tel:${esc(item.phone)}">${esc(item.phone)}</a></span>` : ''}
                  ${waDigits.length >= 8 ? `<a href="https://wa.me/${waDigits}" target="_blank" rel="noopener">Responder no WhatsApp ↗</a>` : ''}
                </div>
                <div class="lead-msg">${esc(item.message)}</div>
                <div class="row-gap">
                  <input type="text" class="lead-notes-inp" data-lead-notes="${item.id}" value="${esc(item.notes || '')}" placeholder="Notas internas da equipa (guarda ao sair do campo)…" style="flex:1;padding:7px 11px;border:1px solid var(--line);border-radius:7px;font-size:12.5px">
                </div>
              </article>`;
            }).join('')}
          </div>`
      }
    `;
  }

  function viewBrand() {
    return langBanner() + `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Marca &amp; Logótipo</h2><p>Nome, razão social, NIF e imagem do logótipo apresentados no cabeçalho e rodapé.</p></div></div>
        ${imgPicker('Logótipo da Marca (PNG transparente recomendado)', 'brand.logo', true)}
        <div class="adm-grid-2">
          ${fieldText('Nome da Marca (Wordmark)', 'brand.name')}
          ${fieldText('Subtítulo sob o nome', 'brand.sub')}
        </div>
        <div class="adm-grid-2">
          ${fieldText('Razão Social (Rodapé legal)', 'brand.legalName')}
          ${fieldText('NIF', 'brand.nif')}
        </div>
        <div class="adm-grid-2">
          ${fieldText('Slogan / Posicionamento', 'brand.tagline', true)}
          ${fieldText('Descrição curta no Rodapé', 'brand.footerDesc', true)}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Paleta de Cores do Website</h2><p>Personalize as cores institucionais (aplicadas automaticamente em todo o site).</p></div></div>
        <div class="adm-grid-4">
          ${fieldColor('Azul Principal (Navy)', 'theme.navy')}
          ${fieldColor('Azul Escuro (Footer/Topbar)', 'theme.navyDark')}
          ${fieldColor('Dourado (Destaques/CTAs)', 'theme.gold')}
          ${fieldColor('Verde (Agropecuária)', 'theme.agro')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Contactos, WhatsApp &amp; Mapa</h2></div></div>
        <div class="adm-grid-2">
          ${fieldText('Telefone (formato visível)', 'contact.phone')}
          ${fieldText('Telefone (link tel: sem espaços)', 'contact.phoneRaw')}
        </div>
        <div class="adm-grid-2">
          ${fieldText('E-mail oficial', 'contact.email', false, { type: 'email' })}
          ${fieldText('Número WhatsApp (só dígitos, ex: 244936958894)', 'contact.whatsapp')}
        </div>
        <div class="adm-grid-2">
          ${fieldText('Endereço completo', 'contact.address', true)}
          ${fieldText('Localizações / Actuação', 'contact.location', true)}
        </div>
        ${fieldText('Pesquisa Google Maps (para mapa embutido e botão)', 'contact.mapQuery')}
        ${fieldArea('Texto introdutório de Contactos', 'contact.lead', true)}
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>SEO &amp; Partilha Social (WhatsApp / LinkedIn)</h2></div></div>
        ${fieldText('Título do Website (separador do browser)', 'seo.title', true)}
        ${fieldArea('Meta Descrição (Google & redes)', 'seo.description', true, { rows: 2 })}
        ${imgPicker('Imagem de Partilha (og:image)', 'seo.ogImage')}
      </div>
    `;
  }

  function viewHero() {
    return langBanner() + `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Secção Hero (Capa Principal)</h2></div></div>
        ${imgPicker('Fotografia de Fundo do Hero (16:9 alta resolução)', 'hero.img')}
        ${fieldText('Eyebrow (texto pequeno acima do título)', 'hero.eyebrow', true)}
        <div class="adm-grid-3">
          ${fieldText('Título — Linha 1 (branco)', 'hero.title1', true)}
          ${fieldText('Título — Linha 2 (dourado)', 'hero.title2', true)}
          ${fieldText('Título — Linha 3 (branco)', 'hero.title3', true)}
        </div>
        ${fieldArea('Subtítulo do Hero', 'hero.subtitle', true, { rows: 2 })}
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>Faixa de Pilares (01, 02, 03)</h2></div>
          <button type="button" class="adm-btn primary sm" data-add="pillars">+ Adicionar Pilar</button>
        </div>
        <div class="adm-stack">
          ${DATA.pillars.map((p, i) => `
            <div class="item-box">
              <div class="item-box-head">
                <span class="item-box-title">Pilar ${esc(p.num || ('0' + (i + 1)))} — ${esc(getT(p.title))}</span>
                <div class="item-actions">
                  <button type="button" class="adm-icon-btn" data-move="pillars:${i}:-1">↑</button>
                  <button type="button" class="adm-icon-btn" data-move="pillars:${i}:1">↓</button>
                  <button type="button" class="adm-icon-btn danger" data-del="pillars:${i}">✕</button>
                </div>
              </div>
              <div class="adm-grid-3">
                ${fieldText('Número', `pillars.${i}.num`)}
                ${fieldText('Título', `pillars.${i}.title`, true)}
                ${fieldText('Descrição curta', `pillars.${i}.desc`, true)}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function viewAbout() {
    return langBanner() + `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Sobre Nós — Textos &amp; Fotografias</h2></div></div>
        <div class="adm-grid-2">
          ${imgPicker('Foto da Secção Sobre Nós (Homepage)', 'about.homeImg')}
          ${imgPicker('Foto da Página Sobre Nós', 'about.pageImg')}
        </div>
        ${imgPicker('Foto do Banner da Página Sobre Nós', 'about.bannerImg')}
        ${fieldText('Título principal', 'about.title', true)}
        ${fieldArea('Texto de apresentação', 'about.intro', true, { rows: 4 })}
        <div class="adm-grid-2">
          ${fieldText('Etiqueta flutuante — Título', 'about.floatingTitle', true)}
          ${fieldText('Etiqueta flutuante — Subtítulo', 'about.floatingDesc', true)}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Missão &amp; Visão</h2></div></div>
        <div class="adm-grid-2">
          ${fieldArea('Missão', 'about.mission', true, { rows: 4 })}
          ${fieldArea('Visão', 'about.vision', true, { rows: 4 })}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>Valores Institucionais (${DATA.about.values.length})</h2></div>
          <button type="button" class="adm-btn primary sm" data-add="values">+ Adicionar Valor</button>
        </div>
        <div class="mini-list">
          ${DATA.about.values.map((v, i) => `
            <div class="mini-row">
              <strong style="min-width:26px;color:var(--gold-dark)">${String(i + 1).padStart(2, '0')}</strong>
              <input type="text" data-path="about.values.${i}" data-loc="1" value="${esc(getT(v))}" style="padding:9px 12px;border:1.5px solid #cfd8e1;border-radius:7px">
              <button type="button" class="adm-icon-btn" data-move="about.values:${i}:-1">↑</button>
              <button type="button" class="adm-icon-btn" data-move="about.values:${i}:1">↓</button>
              <button type="button" class="adm-icon-btn danger" data-del="about.values:${i}">✕</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function viewServices() {
    const sectorOpts = [['oil', 'Petróleo e Gás'], ['agro', 'Agropecuária'], ['both', 'Ambos / Transversal']];
    return langBanner() + `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Cabeçalho da Secção Serviços</h2></div></div>
        <div class="adm-grid-2">
          ${fieldText('Título da secção', 'servicesSection.title', true)}
          ${fieldText('Descrição introdutória', 'servicesSection.desc', true)}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>Lista de Serviços (${DATA.services.length})</h2></div>
          <button type="button" class="adm-btn primary sm" data-add="services">+ Novo Serviço</button>
        </div>
        <div class="adm-stack">
          ${DATA.services.map((s, i) => `
            <div class="item-box">
              <div class="item-box-head">
                <span class="item-box-title">${i + 1}. ${esc(getT(s.name) || 'Novo serviço')}</span>
                <div class="item-actions">
                  <button type="button" class="adm-icon-btn" data-move="services:${i}:-1">↑</button>
                  <button type="button" class="adm-icon-btn" data-move="services:${i}:1">↓</button>
                  <button type="button" class="adm-icon-btn danger" data-del="services:${i}">✕</button>
                </div>
              </div>
              ${imgPicker('Fotografia do Serviço', `services.${i}.img`)}
              <div class="adm-grid-3">
                ${fieldText('Nome do Serviço', `services.${i}.name`, true)}
                ${fieldSelect('Sector', `services.${i}.sector`, sectorOpts)}
                ${fieldSelect('Ícone na Homepage', `services.${i}.icon`, ICON_CHOICES)}
              </div>
              <div class="adm-grid-2">
                ${fieldText('Slug URL (ex: oil-consulting)', `services.${i}.id`)}
                ${fieldArea('Descrição', `services.${i}.desc`, true, { rows: 2 })}
              </div>
              <div style="margin-top:12px">
                <div class="row-gap" style="justify-content:space-between;margin-bottom:6px">
                  <strong style="font-size:12px;color:var(--navy)">Pontos / Entregáveis (${(s.items || []).length})</strong>
                  <button type="button" class="adm-btn outline sm" data-add-sub="services.${i}.items">+ Adicionar ponto</button>
                </div>
                <div class="mini-list">
                  ${(s.items || []).map((pt, j) => `
                    <div class="mini-row">
                      <input type="text" data-path="services.${i}.items.${j}" data-loc="1" value="${esc(getT(pt))}" style="padding:8px 11px;border:1.5px solid #cfd8e1;border-radius:7px">
                      <button type="button" class="adm-icon-btn danger" data-del="services.${i}.items:${j}">✕</button>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function viewSectors() {
    return langBanner() + `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Cabeçalho de Sectores de Actuação</h2></div></div>
        <div class="adm-grid-2">
          ${fieldText('Eyebrow', 'sectorsSection.eyebrow', true)}
          ${fieldText('Título principal', 'sectorsSection.title', true)}
        </div>
        ${fieldArea('Subtítulo', 'sectorsSection.subtitle', true, { rows: 2 })}
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>Cartões de Sectores (${DATA.sectorsSection.items.length})</h2></div>
          <button type="button" class="adm-btn primary sm" data-add="sectors">+ Novo Sector</button>
        </div>
        <div class="adm-stack">
          ${DATA.sectorsSection.items.map((s, i) => `
            <div class="item-box">
              <div class="item-box-head">
                <span class="item-box-title">${esc(getT(s.name))}</span>
                <div class="item-actions">
                  <button type="button" class="adm-icon-btn" data-move="sectorsSection.items:${i}:-1">↑</button>
                  <button type="button" class="adm-icon-btn" data-move="sectorsSection.items:${i}:1">↓</button>
                  <button type="button" class="adm-icon-btn danger" data-del="sectorsSection.items:${i}">✕</button>
                </div>
              </div>
              ${imgPicker('Foto do Sector (16:9)', `sectorsSection.items.${i}.img`)}
              <div class="adm-grid-3">
                ${fieldText('Nome do Sector', `sectorsSection.items.${i}.name`, true)}
                ${fieldText('ID / Slug (ex: oil, agro)', `sectorsSection.items.${i}.id`)}
                ${fieldSelect('Cor de destaque', `sectorsSection.items.${i}.accent`, [['gold', 'Dourado / Navy'], ['agro', 'Verde Agropecuária']])}
              </div>
              <div class="adm-grid-2">
                ${fieldSelect('Ícone', `sectorsSection.items.${i}.icon`, ICON_CHOICES)}
                ${fieldArea('Descrição do Sector', `sectorsSection.items.${i}.desc`, true, { rows: 2 })}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function viewPresence() {
    return langBanner() + `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Presença Nacional &amp; Mapa de Angola</h2></div></div>
        <div class="adm-grid-2">
          ${fieldText('Eyebrow', 'presence.eyebrow', true)}
          ${fieldText('Título', 'presence.title', true)}
        </div>
        ${fieldArea('Descrição', 'presence.desc', true, { rows: 2 })}
        <div class="adm-grid-2">
          ${fieldText('Legenda Polo 1 (Luanda)', 'presence.hub1', true)}
          ${fieldText('Legenda Polo 2 (Lubango)', 'presence.hub2', true)}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>Métricas Animadas (${DATA.presence.metrics.length})</h2></div>
          <button type="button" class="adm-btn primary sm" data-add="metrics">+ Nova Métrica</button>
        </div>
        <div class="adm-stack">
          ${DATA.presence.metrics.map((m, i) => `
            <div class="item-box">
              <div class="item-box-head">
                <span class="item-box-title">Métrica ${i + 1}: ${esc(m.value)}${esc(m.suffix || '')}</span>
                <div class="item-actions"><button type="button" class="adm-icon-btn danger" data-del="presence.metrics:${i}">✕</button></div>
              </div>
              <div class="adm-grid-3">
                ${fieldText('Número', `presence.metrics.${i}.value`, false, { type: 'number' })}
                ${fieldText('Sufixo (ex: +, %)', `presence.metrics.${i}.suffix`)}
                ${fieldSelect('Cor do topo', `presence.metrics.${i}.agro`, [['false', 'Dourado'], ['true', 'Verde Agro']])}
              </div>
              ${fieldText('Rótulo da métrica', `presence.metrics.${i}.label`, true)}
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>Processo de Trabalho (${DATA.processSection.steps.length} etapas)</h2></div>
          <button type="button" class="adm-btn primary sm" data-add="process">+ Nova Etapa</button>
        </div>
        <div class="adm-grid-2" style="margin-bottom:16px">
          ${fieldText('Título da Secção', 'processSection.title', true)}
          ${fieldText('Subtítulo da Secção', 'processSection.desc', true)}
        </div>
        <div class="adm-stack">
          ${DATA.processSection.steps.map((st, i) => `
            <div class="item-box">
              <div class="item-box-head">
                <span class="item-box-title">Etapa 0${i + 1} — ${esc(getT(st.title))}</span>
                <div class="item-actions">
                  <button type="button" class="adm-icon-btn" data-move="processSection.steps:${i}:-1">↑</button>
                  <button type="button" class="adm-icon-btn" data-move="processSection.steps:${i}:1">↓</button>
                  <button type="button" class="adm-icon-btn danger" data-del="processSection.steps:${i}">✕</button>
                </div>
              </div>
              <div class="adm-grid-2">
                ${fieldText('Título da Etapa', `processSection.steps.${i}.title`, true)}
                ${fieldText('Descrição curta', `processSection.steps.${i}.desc`, true)}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function viewCatalog() {
    const sectorOpts = DATA.sectorsSection.items.map(s => [s.id, getT(s.name)]);
    const serviceOpts = [['', 'Nenhum'], ...DATA.services.map(s => [s.id, getT(s.name)])];
    return langBanner() + `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Textos da Página Catálogo</h2></div></div>
        <div class="adm-grid-2">
          ${fieldText('Subtítulo do Banner', 'catalog.subtitle', true)}
          ${fieldText('Nota informativa no fundo', 'catalog.note', true)}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>Produtos &amp; Famílias de Soluções (${DATA.catalog.products.length})</h2></div>
          <button type="button" class="adm-btn primary sm" data-add="products">+ Novo Produto</button>
        </div>
        <div class="adm-stack">
          ${DATA.catalog.products.map((p, i) => `
            <div class="item-box">
              <div class="item-box-head">
                <span class="item-box-title">${i + 1}. ${esc(getT(p.name) || 'Novo produto')}</span>
                <div class="item-actions">
                  <button type="button" class="adm-icon-btn" data-move="catalog.products:${i}:-1">↑</button>
                  <button type="button" class="adm-icon-btn" data-move="catalog.products:${i}:1">↓</button>
                  <button type="button" class="adm-icon-btn danger" data-del="catalog.products:${i}">✕</button>
                </div>
              </div>
              ${imgPicker('Foto do Produto (16:10)', `catalog.products.${i}.img`)}
              <div class="adm-grid-3">
                ${fieldText('Nome do Produto / Família', `catalog.products.${i}.name`, true)}
                ${fieldSelect('Sector', `catalog.products.${i}.sector`, sectorOpts)}
                ${fieldSelect('Serviço pré-seleccionado no Orçamento', `catalog.products.${i}.id`, serviceOpts)}
              </div>
              ${fieldArea('Descrição', `catalog.products.${i}.desc`, true, { rows: 2 })}
              <div style="margin-top:10px">
                <div class="row-gap" style="justify-content:space-between;margin-bottom:6px">
                  <strong style="font-size:12px;color:var(--navy)">Especificações / Destaques (${(p.specs || []).length})</strong>
                  <button type="button" class="adm-btn outline sm" data-add-sub="catalog.products.${i}.specs">+ Adicionar especificação</button>
                </div>
                <div class="mini-list">
                  ${(p.specs || []).map((sp, j) => `
                    <div class="mini-row">
                      <input type="text" data-path="catalog.products.${i}.specs.${j}" data-loc="1" value="${esc(getT(sp))}" style="padding:8px 11px;border:1.5px solid #cfd8e1;border-radius:7px">
                      <button type="button" class="adm-icon-btn danger" data-del="catalog.products.${i}.specs:${j}">✕</button>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function viewPortfolio() {
    const sectorOpts = [...DATA.sectorsSection.items.map(s => [s.id, getT(s.name)]), ['both', 'Ambos']];
    return langBanner() + `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Página Portfólio</h2><p>Os projectos publicados aqui aparecem automaticamente na página Portfólio do website.</p></div></div>
        <div class="adm-grid-2">
          ${fieldText('Texto introdutório', 'portfolio.intro', true)}
          ${fieldText('Mensagem se não houver projectos', 'portfolio.emptyNote', true)}
        </div>
      </div>

      <div class="adm-card">
        <div class="adm-card-head">
          <div><h2>Projectos Publicados (${DATA.portfolio.items.length})</h2></div>
          <button type="button" class="adm-btn primary sm" data-add="portfolio">+ Adicionar Projecto</button>
        </div>
        ${DATA.portfolio.items.length === 0 ? '<p class="muted">Ainda não há projectos cadastrados.</p>' : ''}
        <div class="adm-stack">
          ${DATA.portfolio.items.map((p, i) => `
            <div class="item-box">
              <div class="item-box-head">
                <span class="item-box-title">${i + 1}. ${esc(getT(p.title) || 'Novo projecto')}</span>
                <div class="item-actions">
                  <button type="button" class="adm-icon-btn" data-move="portfolio.items:${i}:-1">↑</button>
                  <button type="button" class="adm-icon-btn" data-move="portfolio.items:${i}:1">↓</button>
                  <button type="button" class="adm-icon-btn danger" data-del="portfolio.items:${i}">✕</button>
                </div>
              </div>
              ${imgPicker('Fotografia do Projecto', `portfolio.items.${i}.img`)}
              <div class="adm-grid-2">
                ${fieldText('Título do Projecto', `portfolio.items.${i}.title`, true)}
                ${fieldSelect('Sector', `portfolio.items.${i}.sector`, sectorOpts)}
              </div>
              <div class="adm-grid-3">
                ${fieldText('Cliente / Entidade', `portfolio.items.${i}.client`)}
                ${fieldText('Localização', `portfolio.items.${i}.location`)}
                ${fieldText('Ano', `portfolio.items.${i}.year`)}
              </div>
              ${fieldArea('Resumo do âmbito e resultados', `portfolio.items.${i}.desc`, true, { rows: 3 })}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function viewPeople() {
    let body = '';
    if (activeSubTab === 'team') {
      body = `
        <div class="adm-card">
          <div class="adm-card-head">
            <div><h2>Equipa de Liderança &amp; Técnica (${DATA.team.members.length})</h2></div>
            <button type="button" class="adm-btn primary sm" data-add="team">+ Adicionar Membro</button>
          </div>
          <div class="adm-grid-2" style="margin-bottom:16px">
            ${fieldText('Introdução da página Equipa', 'team.intro', true)}
            ${fieldText('Mensagem se vazio', 'team.emptyNote', true)}
          </div>
          <div class="adm-stack">
            ${DATA.team.members.map((m, i) => `
              <div class="item-box">
                <div class="item-box-head">
                  <span class="item-box-title">${esc(m.name || 'Novo membro')}</span>
                  <div class="item-actions">
                    <button type="button" class="adm-icon-btn" data-move="team.members:${i}:-1">↑</button>
                    <button type="button" class="adm-icon-btn" data-move="team.members:${i}:1">↓</button>
                    <button type="button" class="adm-icon-btn danger" data-del="team.members:${i}">✕</button>
                  </div>
                </div>
                ${imgPicker('Fotografia de Perfil', `team.members.${i}.img`)}
                <div class="adm-grid-3">
                  ${fieldText('Nome Completo', `team.members.${i}.name`)}
                  ${fieldText('Cargo / Função', `team.members.${i}.role`, true)}
                  ${fieldText('E-mail ou LinkedIn', `team.members.${i}.contact`)}
                </div>
                ${fieldArea('Biografia curta', `team.members.${i}.bio`, true, { rows: 2 })}
              </div>
            `).join('')}
          </div>
        </div>`;
    } else if (activeSubTab === 'partners') {
      body = `
        <div class="adm-card">
          <div class="adm-card-head">
            <div><h2>Clientes &amp; Parceiros (${DATA.partners.items.length})</h2></div>
            <button type="button" class="adm-btn primary sm" data-add="partners">+ Adicionar Parceiro</button>
          </div>
          <div class="adm-grid-2" style="margin-bottom:16px">
            ${fieldText('Introdução', 'partners.intro', true)}
            ${fieldText('Mensagem se vazio', 'partners.emptyNote', true)}
          </div>
          <div class="adm-stack">
            ${DATA.partners.items.map((p, i) => `
              <div class="item-box">
                <div class="item-box-head">
                  <span class="item-box-title">${esc(p.name || 'Novo parceiro')}</span>
                  <div class="item-actions"><button type="button" class="adm-icon-btn danger" data-del="partners.items:${i}">✕</button></div>
                </div>
                ${imgPicker('Logótipo do Parceiro', `partners.items.${i}.img`, true)}
                <div class="adm-grid-2">
                  ${fieldText('Nome da Empresa / Parceiro', `partners.items.${i}.name`)}
                  ${fieldText('Descrição curta / Sector', `partners.items.${i}.desc`, true)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>`;
    } else {
      body = `
        <div class="adm-card">
          <div class="adm-card-head">
            <div><h2>Certificações &amp; Qualidade (${DATA.certifications.items.length})</h2></div>
            <button type="button" class="adm-btn primary sm" data-add="certifications">+ Adicionar Certificação</button>
          </div>
          <div class="adm-grid-2" style="margin-bottom:16px">
            ${fieldText('Introdução', 'certifications.intro', true)}
            ${fieldText('Mensagem se vazio', 'certifications.emptyNote', true)}
          </div>
          <div class="adm-stack">
            ${DATA.certifications.items.map((c, i) => `
              <div class="item-box">
                <div class="item-box-head">
                  <span class="item-box-title">${esc(c.code || 'Certificação')} — ${esc(getT(c.title))}</span>
                  <div class="item-actions"><button type="button" class="adm-icon-btn danger" data-del="certifications.items:${i}">✕</button></div>
                </div>
                ${imgPicker('Selo / Imagem (opcional)', `certifications.items.${i}.img`, true)}
                <div class="adm-grid-2">
                  ${fieldText('Código / Norma', `certifications.items.${i}.code`)}
                  ${fieldText('Título', `certifications.items.${i}.title`, true)}
                </div>
                ${fieldArea('Descrição', `certifications.items.${i}.desc`, true, { rows: 2 })}
              </div>
            `).join('')}
          </div>
        </div>`;
    }

    return langBanner() + `
      <div class="sub-tabs">
        <button type="button" class="sub-tab ${activeSubTab === 'team' ? 'active' : ''}" data-subtab="team">Equipa (${DATA.team.members.length})</button>
        <button type="button" class="sub-tab ${activeSubTab === 'partners' ? 'active' : ''}" data-subtab="partners">Clientes &amp; Parceiros (${DATA.partners.items.length})</button>
        <button type="button" class="sub-tab ${activeSubTab === 'cert' ? 'active' : ''}" data-subtab="cert">Certificações (${DATA.certifications.items.length})</button>
      </div>
      ${body}
    `;
  }

  function viewGallery() {
    return langBanner() + `
      <div class="adm-card">
        <div class="adm-card-head"><div><h2>Galeria de Fotografias (${DATA.gallery.items.length})</h2><p>Envie múltiplas fotografias diretamente para o Supabase Storage.</p></div></div>
        ${fieldText('Nota da página Galeria', 'gallery.note', true)}
        <label class="dropzone" id="gallery-dropzone" style="margin-top:16px">
          <strong>Arraste fotografias para aqui ou clique para carregar</strong>
          <span>JPG, PNG e WebP — optimização e upload direto para Supabase Storage CDN</span>
          <input type="file" id="gallery-multi-upload" accept="image/*" multiple hidden>
        </label>
        <div class="adm-stack">
          ${DATA.gallery.items.map((item, i) => `
            <div class="item-box">
              <div class="item-box-head">
                <span class="item-box-title">Foto #${i + 1}</span>
                <div class="item-actions">
                  <button type="button" class="adm-icon-btn" data-move="gallery.items:${i}:-1">↑</button>
                  <button type="button" class="adm-icon-btn" data-move="gallery.items:${i}:1">↓</button>
                  <button type="button" class="adm-icon-btn danger" data-del="gallery.items:${i}">✕</button>
                </div>
              </div>
              ${imgPicker('Imagem da Galeria', `gallery.items.${i}.img`)}
              <div class="adm-grid-2">
                ${fieldText('Legenda', `gallery.items.${i}.caption`, true)}
                ${fieldSelect('Categoria', `gallery.items.${i}.sector`, [['oil', 'Petróleo e Gás'], ['agro', 'Agropecuária'], ['both', 'Institucional']])}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function viewExtras() {
    let body = '';
    if (activeExtraTab === 'faq') {
      body = `
        <div class="adm-card">
          <div class="adm-card-head">
            <div><h2>Perguntas Frequentes (${DATA.faqs.length})</h2></div>
            <button type="button" class="adm-btn primary sm" data-add="faqs">+ Nova Pergunta</button>
          </div>
          <div class="adm-stack">
            ${DATA.faqs.map((f, i) => `
              <div class="item-box">
                <div class="item-box-head">
                  <span class="item-box-title">FAQ #${i + 1}</span>
                  <div class="item-actions">
                    <button type="button" class="adm-icon-btn" data-move="faqs:${i}:-1">↑</button>
                    <button type="button" class="adm-icon-btn" data-move="faqs:${i}:1">↓</button>
                    <button type="button" class="adm-icon-btn danger" data-del="faqs:${i}">✕</button>
                  </div>
                </div>
                ${fieldText('Pergunta', `faqs.${i}.q`, true)}
                ${fieldArea('Resposta', `faqs.${i}.a`, true, { rows: 2 })}
              </div>
            `).join('')}
          </div>
        </div>`;
    } else if (activeExtraTab === 'careers') {
      body = `
        <div class="adm-card">
          <div class="adm-card-head">
            <div><h2>Carreiras &amp; Vagas Abertas (${DATA.careers.openings.length})</h2></div>
            <button type="button" class="adm-btn primary sm" data-add="careers">+ Nova Vaga</button>
          </div>
          ${fieldArea('Texto introdutório da página Carreiras', 'careers.intro', true, { rows: 2 })}
          <div class="adm-stack" style="margin-top:16px">
            ${DATA.careers.openings.map((job, i) => `
              <div class="item-box">
                <div class="item-box-head">
                  <span class="item-box-title">${esc(getT(job.title) || 'Nova vaga')}</span>
                  <div class="item-actions"><button type="button" class="adm-icon-btn danger" data-del="careers.openings:${i}">✕</button></div>
                </div>
                <div class="adm-grid-3">
                  ${fieldText('Título da Vaga', `careers.openings.${i}.title`, true)}
                  ${fieldText('Localização', `careers.openings.${i}.location`)}
                  ${fieldText('Regime', `careers.openings.${i}.type`)}
                </div>
                ${fieldArea('Descrição e requisitos', `careers.openings.${i}.desc`, true, { rows: 3 })}
              </div>
            `).join('')}
          </div>
        </div>`;
    } else {
      body = `
        <div class="adm-card">
          <div class="adm-card-head"><div><h2>Banner CTA Pré-Footer</h2></div></div>
          ${fieldText('Título do Banner Dourado', 'cta.headline', true)}
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><div><h2>Páginas Legais (Privacidade &amp; Termos)</h2></div></div>
          ${fieldText('Aviso de minuta (deixe vazio quando o texto jurídico for definitivo)', 'legal.draftNote', true)}
          ${fieldArea('Política de Privacidade', 'legal.privacy', true, { rows: 6 })}
          ${fieldArea('Termos de Utilização', 'legal.terms', true, { rows: 6 })}
        </div>`;
    }

    return langBanner() + `
      <div class="sub-tabs">
        <button type="button" class="sub-tab ${activeExtraTab === 'faq' ? 'active' : ''}" data-etab="faq">FAQ (${DATA.faqs.length})</button>
        <button type="button" class="sub-tab ${activeExtraTab === 'careers' ? 'active' : ''}" data-etab="careers">Carreiras (${DATA.careers.openings.length})</button>
        <button type="button" class="sub-tab ${activeExtraTab === 'legal' ? 'active' : ''}" data-etab="legal">CTA &amp; Legal</button>
      </div>
      ${body}
    `;
  }

  const VIEW_MAP = {
    dashboard: ['Visão Geral', viewDashboard],
    inquiries: ['Pedidos & Orçamentos', viewInquiries],
    brand: ['Identidade, Cores & Contactos', viewBrand],
    hero: ['Hero & Pilares', viewHero],
    about: ['Sobre Nós, Missão, Visão & Valores', viewAbout],
    services: ['Serviços', viewServices],
    sectors: ['Sectores de Actuação', viewSectors],
    presence: ['Presença, Métricas & Processo', viewPresence],
    catalog: ['Catálogo de Produtos', viewCatalog],
    portfolio: ['Portfólio de Projectos', viewPortfolio],
    people: ['Equipa, Parceiros & Certificações', viewPeople],
    gallery: ['Galeria de Fotos', viewGallery],
    extras: ['FAQ, Carreiras, CTA & Legal', viewExtras]
  };

  function renderView() {
    renderSidebar();
    const [title, fn] = VIEW_MAP[activeView] || VIEW_MAP.dashboard;
    $('#view-title').textContent = title;
    $('#adm-content').innerHTML = fn();
    bindViewEvents();
  }

  function fillEmptyFromPt(node) {
    if (Array.isArray(node)) {
      if (node.length === 3 && typeof node[0] === 'string') {
        if (!node[li()] || !node[li()].trim()) node[li()] = node[0];
        return;
      }
      node.forEach(fillEmptyFromPt);
    } else if (node && typeof node === 'object') {
      Object.values(node).forEach(fillEmptyFromPt);
    }
  }

  function bindViewEvents() {
    const content = $('#adm-content');

    content.querySelectorAll('[data-jump]').forEach(el => {
      el.addEventListener('click', () => { activeView = el.dataset.jump; renderView(); });
    });
    content.querySelectorAll('[data-subtab]').forEach(el => {
      el.addEventListener('click', () => { activeSubTab = el.dataset.subtab; renderView(); });
    });
    content.querySelectorAll('[data-etab]').forEach(el => {
      el.addEventListener('click', () => { activeExtraTab = el.dataset.etab; renderView(); });
    });

    /* Inquiries Inbox Events */
    content.querySelectorAll('[data-lead-filter]').forEach(el => {
      el.addEventListener('click', () => { LEAD_FILTER = el.dataset.leadFilter; renderView(); });
    });
    const refBtn = $('#btn-refresh-leads');
    if (refBtn) refBtn.addEventListener('click', async () => { await refreshInquiries(); toast('Lista actualizada!'); });

    content.querySelectorAll('[data-lead-status]').forEach(sel => {
      sel.addEventListener('change', async () => {
        const id = Number(sel.dataset.leadStatus);
        try {
          await JBStore.updateInquiry(id, { status: sel.value });
          const item = INQUIRIES.find(x => x.id === id);
          if (item) item.status = sel.value;
          renderView();
          toast('Estado do pedido actualizado na Base de Dados.');
        } catch (err) { toast('Erro: ' + err.message); }
      });
    });

    content.querySelectorAll('[data-lead-notes]').forEach(inp => {
      inp.addEventListener('blur', async () => {
        const id = Number(inp.dataset.leadNotes);
        const item = INQUIRIES.find(x => x.id === id);
        if (item && (item.notes || '') === inp.value) return;
        try {
          await JBStore.updateInquiry(id, { notes: inp.value });
          if (item) item.notes = inp.value;
          toast('Nota guardada.');
        } catch (err) { toast('Erro ao guardar nota: ' + err.message); }
      });
    });

    content.querySelectorAll('[data-lead-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Apagar este pedido permanentemente da Base de Dados?')) return;
        const id = Number(btn.dataset.leadDel);
        try {
          await JBStore.deleteInquiry(id);
          INQUIRIES = INQUIRIES.filter(x => x.id !== id);
          renderView();
          toast('Pedido removido.');
        } catch (err) { toast('Erro: ' + err.message); }
      });
    });

    /* Copy PT into empty EN/FR fields */
    const copyPt = $('#btn-copy-pt');
    if (copyPt) {
      copyPt.addEventListener('click', () => {
        fillEmptyFromPt(DATA);
        markDirty();
        renderView();
        toast('Campos vazios preenchidos com base em PT.');
      });
    }

    /* Field input bindings */
    content.querySelectorAll('[data-path]').forEach(inp => {
      const ev = inp.tagName === 'SELECT' || inp.type === 'color' ? 'change' : 'input';
      inp.addEventListener(ev, () => {
        const path = inp.dataset.path;
        const localized = inp.dataset.loc === '1';
        let val = inp.value;
        if (inp.type === 'number') val = Number(val) || 0;
        if (val === 'true' && path.endsWith('.agro')) val = true;
        if (val === 'false' && path.endsWith('.agro')) val = false;

        setAtPath(DATA, path, val, localized);

        if (inp.type === 'color' || inp.closest('.color-row')) {
          const row = inp.closest('.color-row');
          if (row) row.querySelectorAll('input').forEach(other => { if (other !== inp) other.value = val; });
        }
        const picker = inp.closest('.img-picker');
        if (picker && val) {
          const thumb = picker.querySelector('img');
          if (thumb) thumb.src = JBStore.resolveImgSrc(val);
        }
        markDirty();
      });
    });

    /* Direct Supabase Storage Image Upload */
    async function uploadSingle(file, path) {
      toast('A optimizar e enviar foto para Supabase Storage…');
      try {
        const res = await JBStore.uploadImage(file, 'uploads');
        setAtPath(DATA, path, res.url, false);
        markDirty();
        renderView();
        toast(res.uploadedToCloud
          ? `☁️ Foto enviada para Supabase Storage (${res.width}×${res.height}, ~${res.approxKB} KB)!`
          : `Foto carregada localmente (~${res.approxKB} KB).`);
      } catch (err) {
        toast('❌ ' + err.message);
      }
    }

    content.querySelectorAll('[data-upload-path]').forEach(fileInp => {
      fileInp.addEventListener('change', () => {
        const file = fileInp.files[0];
        if (file) uploadSingle(file, fileInp.dataset.uploadPath);
      });
    });

    content.querySelectorAll('[data-preset-path]').forEach(sel => {
      sel.addEventListener('change', () => {
        if (!sel.value) return;
        setAtPath(DATA, sel.dataset.presetPath, sel.value, false);
        markDirty();
        renderView();
      });
    });

    content.querySelectorAll('.img-picker').forEach(box => {
      box.addEventListener('dragover', e => { e.preventDefault(); box.classList.add('dragover'); });
      box.addEventListener('dragleave', () => box.classList.remove('dragover'));
      box.addEventListener('drop', e => {
        e.preventDefault();
        box.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) uploadSingle(file, box.dataset.imgPath);
      });
    });

    /* Gallery Multi-Upload to Supabase Storage */
    const multi = $('#gallery-multi-upload');
    const dz = $('#gallery-dropzone');
    async function handleMultiFiles(files) {
      let added = 0;
      toast('A enviar fotografias para o Supabase Storage…');
      for (const f of Array.from(files)) {
        if (!f.type.startsWith('image/')) continue;
        try {
          const res = await JBStore.uploadImage(f, 'gallery');
          const cleanName = f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
          DATA.gallery.items.unshift({ img: res.url, sector: 'both', caption: [cleanName, cleanName, cleanName] });
          added++;
        } catch (err) {
          toast('Erro numa foto: ' + err.message);
        }
      }
      if (added) {
        markDirty();
        renderView();
        toast(`☁️ ${added} foto(s) adicionada(s) ao Supabase Storage! Clique em "Publicar na Base de Dados" para tornar visível.`);
      }
    }
    if (multi) multi.addEventListener('change', () => handleMultiFiles(multi.files));
    if (dz) {
      dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('dragover'); });
      dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
      dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('dragover'); handleMultiFiles(e.dataTransfer.files); });
    }

    /* CRUD Add / Sub / Delete / Move */
    content.querySelectorAll('[data-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.add;
        if (k === 'pillars') DATA.pillars.push({ num: String(DATA.pillars.length + 1).padStart(2, '0'), title: ['Novo pilar', 'New pillar', 'Nouveau pilier'], desc: ['Descrição curta', 'Short description', 'Description courte'] });
        if (k === 'values') DATA.about.values.push(['Novo valor', 'New value', 'Nouvelle valeur']);
        if (k === 'services') DATA.services.push({ id: 'servico-' + Date.now().toString(36), sector: 'oil', img: 'assets/industry.jpg', icon: 'layers', name: ['Novo serviço', 'New service', 'Nouveau service'], desc: ['Descrição do serviço.', 'Service description.', 'Description du service.'], items: [['Âmbito técnico', 'Technical scope', 'Périmètre technique']] });
        if (k === 'sectors') DATA.sectorsSection.items.push({ id: 'sector-' + Date.now().toString(36), accent: 'gold', icon: 'layers', img: 'assets/hero.jpg', name: ['Novo sector', 'New sector', 'Nouveau secteur'], desc: ['Descrição do sector.', 'Sector description.', 'Description du secteur.'] });
        if (k === 'metrics') DATA.presence.metrics.push({ value: 10, suffix: '+', agro: false, label: ['Nova métrica', 'New metric', 'Nouvelle métrique'] });
        if (k === 'process') DATA.processSection.steps.push({ title: ['Nova etapa', 'New step', 'Nouvelle étape'], desc: ['Descrição da etapa.', 'Step description.', 'Description de l’étape.'] });
        if (k === 'products') DATA.catalog.products.push({ id: 'oil-supply', sector: 'oil', img: 'assets/industry.jpg', name: ['Novo produto', 'New product', 'Nouveau produit'], desc: ['Descrição da solução.', 'Solution description.', 'Description de la solution.'], specs: [['Especificação principal', 'Key specification', 'Spécification clé']] });
        if (k === 'portfolio') DATA.portfolio.items.push({ title: ['Novo projecto em Angola', 'New project in Angola', 'Nouveau projet en Angola'], sector: 'oil', client: 'Cliente Institucional', location: 'Luanda', year: String(new Date().getFullYear()), img: 'assets/platform.jpg', desc: ['Descrição do projecto e entrega.', 'Project scope and delivery.', 'Description du projet et livrables.'] });
        if (k === 'team') DATA.team.members.push({ name: 'Nome Completo', role: ['Direcção Técnica', 'Technical Director', 'Direction Technique'], bio: ['Experiência em projectos em Angola.', 'Experience across projects in Angola.', 'Expérience en projets en Angola.'], img: 'assets/luanda.jpg', contact: '' });
        if (k === 'partners') DATA.partners.items.push({ name: 'Nome do Parceiro', img: 'assets/logo.png', desc: ['Parceiro estratégico', 'Strategic partner', 'Partenaire stratégique'] });
        if (k === 'certifications') DATA.certifications.items.push({ code: 'ISO 9001', title: ['Gestão da Qualidade', 'Quality Management', 'Management de la Qualité'], desc: ['Compromisso com padrões internacionais.', 'Commitment to international standards.', 'Engagement envers les normes internationales.'], img: '' });
        if (k === 'faqs') DATA.faqs.push({ q: ['Nova pergunta?', 'New question?', 'Nouvelle question ?'], a: ['Resposta detalhada.', 'Detailed answer.', 'Réponse détaillée.'] });
        if (k === 'careers') DATA.careers.openings.push({ title: ['Engenheiro de Projectos', 'Project Engineer', 'Ingénieur Projets'], location: 'Luanda', type: 'Tempo inteiro', desc: ['Responsável pelo acompanhamento técnico.', 'Responsible for technical oversight.', 'Responsable du suivi technique.'] });
        markDirty();
        renderView();
      });
    });

    content.querySelectorAll('[data-add-sub]').forEach(btn => {
      btn.addEventListener('click', () => {
        const arr = getAtPath(DATA, btn.dataset.addSub);
        if (Array.isArray(arr)) { arr.push(['Novo ponto', 'New point', 'Nouveau point']); markDirty(); renderView(); }
      });
    });

    content.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [path, idxStr] = btn.dataset.del.split(':');
        const arr = getAtPath(DATA, path);
        if (Array.isArray(arr)) { arr.splice(Number(idxStr), 1); markDirty(); renderView(); }
      });
    });

    content.querySelectorAll('[data-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [path, idxStr, dirStr] = btn.dataset.move.split(':');
        const arr = getAtPath(DATA, path);
        const i = Number(idxStr);
        const target = i + Number(dirStr);
        if (Array.isArray(arr) && target >= 0 && target < arr.length) {
          const [moved] = arr.splice(i, 1);
          arr.splice(target, 0, moved);
          markDirty();
          renderView();
        }
      });
    });
  }

  /* Modal: Revisions & Admin Users */
  async function loadModalLists() {
    const revBox = $('#revisions-list');
    try {
      const revs = await JBStore.listRevisions(15);
      revBox.innerHTML = revs.length
        ? revs.map(r => `
            <div class="rev-row">
              <div>
                <strong>${esc(r.summary || 'Publicação')}</strong>
                <span>${fmtDate(r.created_at)} · por ${esc(r.created_by || 'admin')}</span>
              </div>
              <button type="button" class="adm-btn outline sm" data-restore-rev="${r.id}">Restaurar</button>
            </div>
          `).join('')
        : '<p class="muted">Ainda não existem versões guardadas. Clique em "Publicar na Base de Dados" para criar a primeira versão.</p>';

      revBox.querySelectorAll('[data-restore-rev]').forEach(btn => {
        btn.addEventListener('click', () => {
          const rev = revs.find(x => String(x.id) === btn.dataset.restoreRev);
          if (!rev || !confirm('Carregar esta versão para o editor? (Clique depois em "Publicar na Base de Dados" para confirmar.)')) return;
          DATA = JBStore.deepMerge(window.DEFAULT_SITE_DATA, rev.data);
          markDirty();
          $('#options-modal').hidden = true;
          renderView();
          toast('Versão carregada no editor! Clique em "Publicar na Base de Dados" para aplicar.');
        });
      });
    } catch (err) {
      revBox.innerHTML = `<p class="muted">Erro ao carregar histórico: ${esc(err.message)}</p>`;
    }

    const admBox = $('#admins-list');
    try {
      const admins = await JBStore.listAdmins();
      admBox.innerHTML = admins.map(a => `
        <div class="rev-row">
          <div>
            <strong>${esc(a.email)}</strong>
            <span>${esc(a.role)} · adicionado em ${fmtDate(a.created_at)}</span>
          </div>
          ${a.email.toLowerCase() === (CURRENT_USER?.email || '').toLowerCase()
            ? '<span class="badge">A sua conta</span>'
            : `<button type="button" class="adm-icon-btn danger" data-rm-admin="${a.id}" title="Remover acesso">✕</button>`
          }
        </div>
      `).join('');

      admBox.querySelectorAll('[data-rm-admin]').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!confirm('Remover permissões de administrador deste e-mail?')) return;
          await JBStore.removeAdmin(Number(btn.dataset.rmAdmin));
          toast('Administrador removido.');
          loadModalLists();
        });
      });
    } catch (err) {
      admBox.innerHTML = `<p class="muted">Erro ao carregar administradores: ${esc(err.message)}</p>`;
    }
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function bindShell() {
    $$('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        editLang = btn.dataset.lang;
        $$('.lang-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderView();
      });
    });

    $('#btn-publish-db').addEventListener('click', publishLive);
    $('#side-open').addEventListener('click', () => $('#adm-sidebar').classList.add('open'));
    $('#side-close').addEventListener('click', () => $('#adm-sidebar').classList.remove('open'));
    $('#btn-logout').addEventListener('click', async () => {
      await JBStore.signOut();
      CURRENT_USER = null;
      $('#adm-app').hidden = true;
      $('#lock-screen').hidden = false;
      toast('Sessão terminada.');
    });

    const modal = $('#options-modal');
    $('#btn-options').addEventListener('click', () => {
      modal.hidden = false;
      loadModalLists();
    });
    $('#modal-close').addEventListener('click', () => { modal.hidden = true; });
    modal.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });

    $$('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
        $$('.mtab-pane').forEach(p => { p.hidden = p.dataset.pane !== btn.dataset.mtab; });
      });
    });

    $('#add-admin-form').addEventListener('submit', async e => {
      e.preventDefault();
      const inp = $('#new-admin-email');
      try {
        await JBStore.addAdmin(inp.value);
        inp.value = '';
        toast('Administrador adicionado! Ele pode criar a sua senha na aba "Primeiro Acesso".');
        loadModalLists();
      } catch (err) {
        toast('Erro: ' + err.message);
      }
    });

    $('#btn-dl-datajs').addEventListener('click', () => {
      downloadFile('data.js', JBStore.generateDataJs(DATA), 'application/javascript;charset=utf-8');
      toast('Ficheiro data.js descarregado!');
    });

    $('#btn-dl-json').addEventListener('click', () => {
      downloadFile(`grupo-jb-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(DATA, null, 2), 'application/json;charset=utf-8');
      toast('Backup JSON exportado!');
    });

    $('#input-import-json').addEventListener('change', async e => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        DATA = JBStore.deepMerge(window.DEFAULT_SITE_DATA, parsed);
        markDirty();
        renderView();
        modal.hidden = true;
        toast('Backup importado! Clique em "Publicar na Base de Dados" para guardar.');
      } catch { toast('Ficheiro JSON inválido.'); }
      e.target.value = '';
    });

    $('#btn-reset-draft').addEventListener('click', async () => {
      if (!confirm('Descartar alterações não publicadas e recarregar da Base de Dados?')) return;
      await JBStore.clearDraft();
      const res = await JBStore.loadSiteData({ preferDraft: false });
      DATA = res.data;
      LAST_UPDATED = res.updatedAt;
      dirty = false;
      updateSaveBadge();
      renderView();
      modal.hidden = true;
      toast('Dados recarregados da Base de Dados.');
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !modal.hidden) modal.hidden = true;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        publishLive();
      }
    });
  }

  /* Auth Flow & Boot */
  async function enterAdmin(user) {
    const isAdmin = await JBStore.checkIsAdmin();
    if (!isAdmin) {
      await JBStore.signOut();
      const msg = $('#auth-msg');
      msg.classList.remove('ok');
      msg.textContent = 'Esta conta não está autorizada na lista de administradores do Grupo JB.';
      return;
    }
    CURRENT_USER = user;
    $('#admin-user-email').textContent = user.email;
    const res = await JBStore.loadSiteData({ preferDraft: true });
    DATA = res.data;
    LAST_UPDATED = res.updatedAt;
    dirty = res.hasDraft;
    updateSaveBadge();
    $('#lock-screen').hidden = true;
    $('#adm-app').hidden = false;
    renderView();
    refreshInquiries();
  }

  function bindAuth() {
    const msg = $('#auth-msg');
    $$('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        AUTH_MODE = tab.dataset.authmode;
        $$('.auth-tab').forEach(t => t.classList.toggle('active', t === tab));
        msg.textContent = '';
        if (AUTH_MODE === 'signin') {
          $('#auth-heading').textContent = 'Iniciar Sessão';
          $('#auth-desc').textContent = 'Aceda com o seu e-mail autorizado para editar o website, gerir fotografias e acompanhar pedidos.';
          $('#auth-submit').textContent = 'Entrar no Painel →';
        } else {
          $('#auth-heading').textContent = 'Criar Palavra-passe (1.º Acesso)';
          $('#auth-desc').textContent = 'Defina a sua palavra-passe inicial para a conta autorizada (gil.firmo7@gmail.com).';
          $('#auth-submit').textContent = 'Criar Conta de Admin →';
        }
      });
    });

    $('#auth-form').addEventListener('submit', async e => {
      e.preventDefault();
      const email = $('#auth-email').value.trim();
      const password = $('#auth-password').value;
      const btn = $('#auth-submit');
      msg.classList.remove('ok');
      msg.textContent = '';
      btn.disabled = true;

      try {
        if (AUTH_MODE === 'signin') {
          const { user } = await JBStore.signIn(email, password);
          await enterAdmin(user);
        } else {
          const { user, session } = await JBStore.signUp(email, password);
          if (session && user) {
            await enterAdmin(user);
          } else {
            msg.classList.add('ok');
            msg.textContent = '✓ Conta criada! Verifique o seu e-mail para confirmar a conta e depois faça login em "Entrar".';
          }
        }
      } catch (err) {
        msg.textContent = err.message || 'Erro de autenticação.';
      } finally {
        btn.disabled = false;
      }
    });

    $('#btn-forgot').addEventListener('click', async () => {
      const email = $('#auth-email').value.trim();
      if (!email) { msg.textContent = 'Escreva o seu e-mail acima primeiro.'; return; }
      try {
        await JBStore.resetPassword(email);
        msg.classList.add('ok');
        msg.textContent = '✓ Enviámos um link de recuperação para ' + email + '.';
      } catch (err) {
        msg.classList.remove('ok');
        msg.textContent = err.message;
      }
    });
  }

  async function init() {
    bindAuth();
    bindShell();
    const session = await JBStore.getSession();
    if (session && session.user) {
      await enterAdmin(session.user);
    }
  }

  init();
})();
