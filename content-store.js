'use strict';

/* Shared CMS & Supabase Layer (Database + Storage + Auth + Leads + Local Draft Cache)
 * Used by both index.html (public website) and admin.html (CMS Admin Panel).
 */
window.JBStore = (() => {
  const SUPABASE_URL = 'https://yaksuxkwjvywbczwyhlb.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_ZRxilrPXpXzovh0oWWD3QQ_wNleSCja';
  const MEDIA_BUCKET = 'media';

  const DB_NAME = 'jb_cms_db_v2';
  const STORE = 'kv';
  const DRAFT_KEY = 'site_data_draft';
  const CLOUD_CACHE_KEY = 'site_data_cloud_cache';

  let sbClient = null;
  function getClient() {
    if (sbClient) return sbClient;
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    }
    return sbClient;
  }

  /* IndexedDB Helpers */
  function openDB() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { resolve(null); return; }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGet(key) {
    try {
      const db = await openDB();
      if (!db) return null;
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readonly');
        const req = tx.objectStore(STORE).get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror = () => reject(req.error);
      });
    } catch { return null; }
  }

  async function idbSet(key, value) {
    try {
      const db = await openDB();
      if (!db) return false;
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(value, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch { return false; }
  }

  async function idbDel(key) {
    try {
      const db = await openDB();
      if (!db) return false;
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    } catch { return false; }
  }

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function deepMerge(base, over) {
    if (Array.isArray(over)) return clone(over);
    if (over && typeof over === 'object' && base && typeof base === 'object' && !Array.isArray(base)) {
      const out = clone(base);
      for (const k of Object.keys(over)) {
        out[k] = k in base ? deepMerge(base[k], over[k]) : clone(over[k]);
      }
      return out;
    }
    return over !== undefined ? over : clone(base);
  }

  function resolveImgSrc(src) {
    if (!src) return 'assets/hero.jpg';
    const s = String(src).trim();
    if (s.startsWith('data:') || s.startsWith('http://') || s.startsWith('https://') || s.startsWith('blob:') || s.startsWith('assets/') || s.startsWith('/')) {
      return s;
    }
    return 'assets/' + s;
  }

  function applyTheme(theme) {
    if (!theme) return;
    const root = document.documentElement.style;
    if (theme.navy) root.setProperty('--navy', theme.navy);
    if (theme.navyDark) root.setProperty('--navy2', theme.navyDark);
    if (theme.gold) root.setProperty('--gold', theme.gold);
    if (theme.agro) root.setProperty('--agro', theme.agro);
  }

  /* Load Site Data:
   * 1. Fetch live content from Supabase `public.site_content` (id='main')
   * 2. Fallback to cached cloud snapshot -> DEFAULT_SITE_DATA
   * 3. Overlay local unpublished draft only if preferDraft=true (preview/admin)
   */
  async function loadSiteData({ preferDraft = false } = {}) {
    const defaults = clone(window.DEFAULT_SITE_DATA || {});
    let cloudData = null;
    let updatedAt = null;
    let source = 'default';

    const sb = getClient();
    if (sb) {
      try {
        const { data: row, error } = await sb
          .from('site_content')
          .select('data, updated_at, updated_by')
          .eq('id', 'main')
          .maybeSingle();
        if (!error && row && row.data) {
          cloudData = row.data;
          updatedAt = row.updated_at;
          source = 'supabase';
          idbSet(CLOUD_CACHE_KEY, { data: cloudData, updatedAt });
        }
      } catch { /* fallback below */ }
    }

    if (!cloudData) {
      const cached = await idbGet(CLOUD_CACHE_KEY);
      if (cached && cached.data) {
        cloudData = cached.data;
        updatedAt = cached.updatedAt || null;
        source = 'cache';
      }
    }

    const published = cloudData ? deepMerge(defaults, cloudData) : defaults;

    if (preferDraft) {
      const draft = await idbGet(DRAFT_KEY);
      if (draft && typeof draft === 'object') {
        return { data: deepMerge(published, draft), hasDraft: true, source, updatedAt };
      }
    }
    return { data: published, hasDraft: false, source, updatedAt };
  }

  async function saveDraft(data) {
    await idbSet(DRAFT_KEY, clone(data));
    try { localStorage.setItem('jb-cms-updated', String(Date.now())); } catch {}
  }

  async function clearDraft() {
    await idbDel(DRAFT_KEY);
    try { localStorage.setItem('jb-cms-updated', String(Date.now())); } catch {}
  }

  /* Image Compression (returns both Blob for Supabase Storage & DataURL fallback) */
  function compressImage(file, maxWidth = 1600, quality = 0.84) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Falha ao ler o ficheiro.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Ficheiro de imagem inválido.'));
        img.onload = () => {
          const isPng = file.type === 'image/png' && (file.size < 400000 || img.width <= 900);
          let w = img.naturalWidth;
          let h = img.naturalHeight;
          if (w > maxWidth) {
            h = Math.round((h * maxWidth) / w);
            w = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          const mime = isPng ? 'image/png' : 'image/jpeg';
          const ext = isPng ? 'png' : 'jpg';
          const dataUrl = isPng ? canvas.toDataURL('image/png') : canvas.toDataURL(mime, quality);
          canvas.toBlob(blob => {
            resolve({
              blob,
              dataUrl,
              mime,
              ext,
              width: w,
              height: h,
              approxKB: Math.round((blob ? blob.size : dataUrl.length * 0.75) / 1024)
            });
          }, mime, isPng ? undefined : quality);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function dataUrlToBlob(dataUrl) {
    const [head, b64] = dataUrl.split(',');
    const mime = (head.match(/data:([^;]+)/) || ['', 'image/jpeg'])[1];
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { blob: new Blob([bytes], { type: mime }), mime, ext: mime.includes('png') ? 'png' : (mime.includes('webp') ? 'webp' : 'jpg') };
  }

  /* Upload image directly to Supabase Storage `media` bucket */
  async function uploadImage(file, folder = 'uploads') {
    const compressed = await compressImage(file, 1600, 0.84);
    const sb = getClient();
    if (sb) {
      const { data: { session } } = await sb.auth.getSession();
      if (session && compressed.blob) {
        const safeBase = (file.name || 'foto')
          .replace(/\.[^.]+$/, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 32) || 'foto';
        const path = `${folder}/${Date.now()}-${safeBase}.${compressed.ext}`;
        const { error } = await sb.storage
          .from(MEDIA_BUCKET)
          .upload(path, compressed.blob, { contentType: compressed.mime, upsert: true, cacheControl: '31536000' });
        if (error) throw new Error('Falha no upload para Supabase Storage: ' + error.message);
        const { data: pub } = sb.storage.from(MEDIA_BUCKET).getPublicUrl(path);
        return {
          url: pub.publicUrl,
          uploadedToCloud: true,
          width: compressed.width,
          height: compressed.height,
          approxKB: compressed.approxKB
        };
      }
    }
    return {
      url: compressed.dataUrl,
      uploadedToCloud: false,
      width: compressed.width,
      height: compressed.height,
      approxKB: compressed.approxKB
    };
  }

  /* Ensure any remaining data:image strings are uploaded to Supabase Storage before saving DB */
  async function migrateDataImagesToStorage(node) {
    const sb = getClient();
    if (!sb) return;
    const refs = [];
    const walk = cur => {
      if (Array.isArray(cur)) {
        cur.forEach((v, i) => {
          if (typeof v === 'string' && v.startsWith('data:image/')) refs.push({ parent: cur, key: i, value: v });
          else walk(v);
        });
      } else if (cur && typeof cur === 'object') {
        Object.keys(cur).forEach(k => {
          const v = cur[k];
          if (typeof v === 'string' && v.startsWith('data:image/')) refs.push({ parent: cur, key: k, value: v });
          else walk(v);
        });
      }
    };
    walk(node);
    const cache = new Map();
    let idx = 0;
    for (const item of refs) {
      if (cache.has(item.value)) { item.parent[item.key] = cache.get(item.value); continue; }
      idx++;
      const { blob, mime, ext } = dataUrlToBlob(item.value);
      const path = `uploads/${Date.now()}-img-${idx}.${ext}`;
      const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: mime, upsert: true, cacheControl: '31536000' });
      if (error) throw new Error('Erro ao enviar imagem para Storage: ' + error.message);
      const { data: pub } = sb.storage.from(MEDIA_BUCKET).getPublicUrl(path);
      cache.set(item.value, pub.publicUrl);
      item.parent[item.key] = pub.publicUrl;
    }
  }

  /* Publish full CMS content directly to Supabase Postgres + log revision */
  async function publishToDatabase(data, summary = 'Actualização pelo Painel Admin') {
    const sb = getClient();
    if (!sb) throw new Error('Cliente Supabase indisponível.');
    const { data: { user } } = await sb.auth.getUser();
    if (!user) throw new Error('Sessão expirada. Inicie sessão novamente.');

    const clean = clone(data);
    await migrateDataImagesToStorage(clean);

    const { error: upsertErr } = await sb
      .from('site_content')
      .upsert({ id: 'main', data: clean, updated_by: user.email }, { onConflict: 'id' });
    if (upsertErr) throw new Error(upsertErr.message);

    /* Save version history snapshot (non-blocking if fails) */
    await sb.from('site_content_revisions').insert({
      content_id: 'main',
      data: clean,
      summary,
      created_by: user.email
    });

    await idbSet(CLOUD_CACHE_KEY, { data: clean, updatedAt: new Date().toISOString() });
    await clearDraft();
    return clean;
  }

  /* Auth & Admin Verification */
  async function getSession() {
    const sb = getClient();
    if (!sb) return null;
    const { data: { session } } = await sb.auth.getSession();
    return session;
  }

  async function signIn(email, password) {
    const sb = getClient();
    if (!sb) throw new Error('Supabase não carregado.');
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    return data;
  }

  async function signUp(email, password) {
    const sb = getClient();
    if (!sb) throw new Error('Supabase não carregado.');
    const { data, error } = await sb.auth.signUp({ email: email.trim(), password });
    if (error) throw error;
    return data;
  }

  async function resetPassword(email) {
    const sb = getClient();
    if (!sb) throw new Error('Supabase não carregado.');
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: location.origin + location.pathname
    });
    if (error) throw error;
  }

  async function signOut() {
    const sb = getClient();
    if (!sb) return;
    await sb.auth.signOut();
  }

  async function checkIsAdmin() {
    const sb = getClient();
    if (!sb) return false;
    const { data: { user } } = await sb.auth.getUser();
    if (!user || !user.email) return false;
    const { data, error } = await sb
      .from('admin_users')
      .select('id, email, role, active')
      .ilike('email', user.email)
      .eq('active', true)
      .maybeSingle();
    return !error && Boolean(data);
  }

  /* Admin Users CRUD */
  async function listAdmins() {
    const sb = getClient();
    const { data, error } = await sb.from('admin_users').select('id, email, role, active, created_at').order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  }

  async function addAdmin(email) {
    const sb = getClient();
    const { error } = await sb.from('admin_users').insert({ email: email.trim().toLowerCase(), role: 'admin', active: true });
    if (error) throw error;
  }

  async function removeAdmin(id) {
    const sb = getClient();
    const { error } = await sb.from('admin_users').delete().eq('id', id);
    if (error) throw error;
  }

  /* Revision History */
  async function listRevisions(limit = 15) {
    const sb = getClient();
    const { data, error } = await sb
      .from('site_content_revisions')
      .select('id, summary, created_by, created_at, data')
      .eq('content_id', 'main')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data || [];
  }

  /* Inquiries / Leads (Public submit + Admin inbox management) */
  async function submitInquiry(payload) {
    const sb = getClient();
    if (!sb) throw new Error('Supabase indisponível');
    const { error } = await sb.from('inquiries').insert({
      kind: payload.kind || 'contact',
      name: String(payload.name || '').trim(),
      email: String(payload.email || '').trim(),
      phone: String(payload.phone || '').trim() || null,
      organization: String(payload.org || '').trim() || null,
      interest: String(payload.interest || '').trim() || null,
      message: String(payload.message || '').trim(),
      lang: payload.lang || 'pt'
    });
    if (error) throw error;
    return true;
  }

  async function listInquiries() {
    const sb = getClient();
    const { data, error } = await sb
      .from('inquiries')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) throw error;
    return data || [];
  }

  async function updateInquiry(id, patch) {
    const sb = getClient();
    const { error } = await sb.from('inquiries').update(patch).eq('id', id);
    if (error) throw error;
  }

  async function deleteInquiry(id) {
    const sb = getClient();
    const { error } = await sb.from('inquiries').delete().eq('id', id);
    if (error) throw error;
  }

  function generateDataJs(data) {
    return `/* Grupo JB — Dados do Website (exportado pelo Painel Administrativo) */\nwindow.DEFAULT_SITE_DATA = ${JSON.stringify(clone(data), null, 2)};\n`;
  }

  return {
    SUPABASE_URL,
    clone,
    deepMerge,
    resolveImgSrc,
    applyTheme,
    loadSiteData,
    saveDraft,
    clearDraft,
    compressImage,
    uploadImage,
    publishToDatabase,
    getSession,
    signIn,
    signUp,
    resetPassword,
    signOut,
    checkIsAdmin,
    listAdmins,
    addAdmin,
    removeAdmin,
    listRevisions,
    submitInquiry,
    listInquiries,
    updateInquiry,
    deleteInquiry,
    generateDataJs
  };
})();
