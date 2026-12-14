/* BIS – App de toma de datos para proyectos de centralización de vacío */
(() => {
'use strict';

const CC_EMAIL = 'martinez@becker-iberica.com';
const MAX_PHOTOS = 5;

// ---------------------------------------------------------------- Cuestionarios
// t: text | num | yn | sel | pumps | stages | othertext
// ref: número que aparece en la hoja de datos (Excel); help: clave del manual
const show = {
  autoDepth: (d) => d.auto_depth === 'yes',
  map: (d) => d.map_o2 === 'yes',
  mapEvac: (d) => d.map_o2 === 'yes' && d.map_method === 'map_evac',
  others: (d) => d.others === 'yes',
  panels: (d) => d.panels === 'yes',
  vent: (d) => d.vent === 'yes'
};

const SCHEMA = {
  thermo: [
    { sec: 's_machine', fields: [
      { k: 'line', t: 'text', ref: '1', help: 't1', ph: 'L1, 1, …' },
      { k: 'manufacturer', t: 'text', ref: '2', help: 't2' },
      { k: 'type', t: 'text', ref: '2', help: 't2' },
      { k: 'serial', t: 'text', ref: '2', help: 't2' } ] },
    { sec: 's_sealing', ref: '3', fields: [
      { k: 'index_length', t: 'num', u: 'mm', ref: '3.1', help: 't3.1', ph: '640' },
      { k: 'width', t: 'num', u: 'mm', ref: '3.2', help: 't3.2', ph: '420' },
      { k: 'max_depth', t: 'num', u: 'mm', ref: '3.3', help: 't3.3', ph: '80' },
      { k: 'auto_depth', t: 'yn', ref: '4', help: 't4' },
      { k: 'chamber_depth', t: 'num', u: 'mm', ref: '4', help: 't4', if: show.autoDepth },
      { k: 'product', t: 'text', ph: 'sausage' },
      { k: 'fill_min', t: 'num', u: '%', ref: '5', help: 't5', ph: '60', min: 0, max: 100 },
      { k: 'product_temp', t: 'num', u: '°C', ph: '4', neg: true },
      { k: 'map_o2', t: 'yn', ref: '6', help: 't6' },
      { k: 'map_method', t: 'sel', opts: ['map_evac', 'map_flush'], ref: '6', help: 't6', if: show.map },
      { k: 'o2_protection', t: 'yn', ref: '6', help: 't6', if: show.mapEvac } ] },
    { sec: 's_perf', ref: '7', help: 't7', fields: [
      { k: 'perf_current', t: 'num', u: 'c/min', ref: '7.1', help: 't7', ph: '6.5' },
      { k: 'perf_desired', t: 'num', u: 'c/min', ref: '7.2', help: 't7', ph: '8' },
      { k: 'evac_time', t: 'num', u: 's', ref: '7.3', help: 't7', ph: '3.2' },
      { k: 'ultimate_pressure', t: 'num', u: 'mbar(a)', ref: '7.4', help: 't7', ph: '5' } ] },
    { sec: 's_forming', fields: [
      { k: 'bottom_foil', t: 'sel', opts: ['bf0', 'bf1', 'bf2', 'bf3', 'bf4', 'bf5'], ref: '8', help: 't8', code: true },
      { k: 'top_foil', t: 'yn', ref: '9', help: 't9' },
      { k: 'others', t: 'yn', ref: '10', help: 't10' },
      { k: 'others_desc', t: 'text', ref: '10', help: 't10', if: show.others } ] },
    { sec: 's_pumps', ref: '11', help: 't11', fields: [
      { k: 'pumps_sealing', t: 'pumps', ref: '11', help: 't11' },
      { k: 'pumps_forming', t: 'pumps', ref: '11', help: 't11' },
      { k: 'pumps_other', t: 'othertext', ref: '11', help: 't11' } ] }
  ],
  chamber: [
    { sec: 's_machine', fields: [
      { k: 'line', t: 'text', ref: '1', help: 'c1', ph: 'L1, 1, …' },
      { k: 'manufacturer', t: 'text', ref: '2', help: 'c2' },
      { k: 'type', t: 'text', ref: '2', help: 'c2' },
      { k: 'serial', t: 'text', ref: '2', help: 'c2' } ] },
    { sec: 's_vchamber', ref: '3', help: 'c3', fields: [
      { k: 'length', t: 'num', u: 'mm', ref: '3.1', help: 'c3', ph: '640' },
      { k: 'width', t: 'num', u: 'mm', ref: '3.2', help: 'c3', label: 'f_cwidth', ph: '420' },
      { k: 'height', t: 'num', u: 'mm', ref: '3.3', help: 'c3', ph: '80' },
      { k: 'volume', t: 'num', u: 'l', ref: '4', help: 'c4', calcVolume: true },
      { k: 'panels', t: 'yn' },
      { k: 'panels_height', t: 'num', u: 'mm', if: show.panels },
      { k: 'product', t: 'text', ph: 'sausage' },
      { k: 'product_temp', t: 'num', u: '°C', ph: '4', neg: true },
      { k: 'map_o2', t: 'yn', ref: '5', help: 'c5' },
      { k: 'map_method', t: 'sel', opts: ['map_evac', 'map_flush'], ref: '5', help: 'c5', if: show.map } ] },
    { sec: 's_perf', ref: '6', help: 'c6', fields: [
      { k: 'perf_current', t: 'num', u: 'c/min', ref: '6.1', help: 'c6', ph: '6.5' },
      { k: 'perf_desired', t: 'num', u: 'c/min', ref: '6.2', help: 'c6', ph: '8' },
      { k: 'evac_time', t: 'num', u: 's', ref: '6.3', help: 'c6', ph: '3.2' },
      { k: 'ultimate_pressure', t: 'num', u: 'mbar(a)', ref: '6.4', help: 'c6', ph: '5' } ] },
    { sec: 's_stages', fields: [
      { k: 'stages', t: 'stages', u: 'mbar' } ] },
    { sec: 's_venting', fields: [
      { k: 'vent', t: 'yn' },
      { k: 'vent_from', t: 'num', u: 'mbar', if: show.vent },
      { k: 'vent_to', t: 'num', u: 'mbar', if: show.vent } ] },
    { sec: 's_pumps', ref: '7', help: 'c7', fields: [
      { k: 'pumps_roots', t: 'pumps', ref: '7', help: 'c7' },
      { k: 'pumps_main', t: 'pumps', ref: '7', help: 'c7' },
      { k: 'pumps_other', t: 'othertext', ref: '7', help: 'c7' } ] }
  ]
};

// ---------------------------------------------------------------- Utilidades
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const today = () => new Date().toISOString().slice(0, 10);
const clone = (o) => JSON.parse(JSON.stringify(o));
const num = (v) => { if (v == null || String(v).trim() === '') return NaN; return Number(String(v).replace(',', '.').trim()); };
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim());
const safeName = (s) => String(s || 'proyecto').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'proyecto';

function lsGet(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }

let uiLang = lsGet('bis_lang', (navigator.language || 'es').slice(0, 2));
if (!I18N[uiLang]) uiLang = 'es';
const T = (k) => (I18N[uiLang] && I18N[uiLang][k]) ?? I18N.en[k] ?? k;
const TL = (lang, k) => (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? k;

// ---------------------------------------------------------------- Almacenamiento (IndexedDB)
const DB = (() => {
  let dbp;
  function open() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open('bis-survey', 1);
      r.onupgradeneeded = () => {
        const db = r.result;
        db.createObjectStore('projects', { keyPath: 'id' });
        db.createObjectStore('blobs', { keyPath: 'id' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(store, mode, fn) {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode);
      const s = t.objectStore(store);
      const out = fn(s);
      t.oncomplete = () => res(out && out.result !== undefined ? out.result : out);
      t.onerror = () => rej(t.error);
    });
  }
  return {
    all: (store) => tx(store, 'readonly', (s) => s.getAll()),
    get: (store, id) => tx(store, 'readonly', (s) => s.get(id)),
    put: (store, v) => tx(store, 'readwrite', (s) => s.put(v)),
    del: (store, id) => tx(store, 'readwrite', (s) => s.delete(id))
  };
})();

// ---------------------------------------------------------------- Estado
const state = { view: 'home', step: 'index', project: null, built: null, showErrors: false };
let saveTimer = null;
function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 400);
}
async function saveNow() {
  clearTimeout(saveTimer);
  if (!state.project) return;
  state.project.updated = Date.now();
  state.built = null;
  await DB.put('projects', clone(state.project));
}

const urlCache = new Map();
async function blobUrl(id) {
  if (urlCache.has(id)) return urlCache.get(id);
  const rec = await DB.get('blobs', id);
  if (!rec) return '';
  const u = URL.createObjectURL(rec.blob);
  urlCache.set(id, u);
  return u;
}

// ---------------------------------------------------------------- Validación
function fieldMissing(f, d) {
  if (f.if && !f.if(d)) return false;
  const v = d[f.k];
  switch (f.t) {
    case 'text': return !String(v || '').trim();
    case 'num': {
      const n = num(v);
      if (isNaN(n)) return true;
      if (!f.neg && n < 0) return true;
      if (f.max != null && n > f.max) return true;
      return false;
    }
    case 'yn': return v !== 'yes' && v !== 'no';
    case 'sel': return !v;
    case 'pumps': {
      if (!v) return true;
      if (v.none) return false;
      return !(v.items && v.items.length && v.items.every((p) => String(p.model || '').trim() && (p.remove === 'yes' || p.remove === 'no')));
    }
    case 'othertext': return !v || (!v.none && !String(v.text || '').trim());
    case 'stages': return !Array.isArray(v) || !v.length || v.some((x) => isNaN(num(x)));
  }
  return false;
}
function machineMissing(type, m) {
  const out = [];
  SCHEMA[type].forEach((s) => s.fields.forEach((f) => { if (fieldMissing(f, m.data)) out.push(f.k); }));
  return out;
}
function generalMissing(p) {
  const out = [];
  if (!isEmail(p.email)) out.push('userEmail');
  if (!String(p.customer || '').trim()) out.push('customer');
  if (!p.date) out.push('date');
  return out;
}
function projectProblems(p) {
  const probs = [];
  const g = generalMissing(p);
  if (g.length) probs.push({ step: 'general', label: T('general'), n: g.length });
  if (!p.thermo.length && !p.chamber.length) probs.push({ step: 'index', label: T('needMachine') });
  p.thermo.forEach((m, i) => { const n = machineMissing('thermo', m).length; if (n) probs.push({ step: 't:' + m.id, label: machineTitle('thermo', i, m), n }); });
  p.chamber.forEach((m, i) => { const n = machineMissing('chamber', m).length; if (n) probs.push({ step: 'c:' + m.id, label: machineTitle('chamber', i, m), n }); });
  if (!p.plans.length) probs.push({ step: 'plans', label: T('needPlan') });
  return probs;
}
function projectProgress(p) {
  let total = 3, done = 3 - generalMissing(p).length;
  const add = (type, m) => {
    let t = 0;
    SCHEMA[type].forEach((s) => s.fields.forEach((f) => { if (!f.if || f.if(m.data)) t++; }));
    total += t; done += t - machineMissing(type, m).length;
  };
  p.thermo.forEach((m) => add('thermo', m));
  p.chamber.forEach((m) => add('chamber', m));
  total += 1; if (p.plans.length) done += 1;
  if (!p.thermo.length && !p.chamber.length) total += 10;
  return Math.round((done / total) * 100);
}

function machineTitle(type, i, m) {
  const base = T(type === 'thermo' ? 'thermoformer' : 'chamber') + ' ' + (i + 1);
  const extra = [m.data.line, m.data.manufacturer, m.data.type].filter((x) => String(x || '').trim()).join(' · ');
  return extra ? base + ' – ' + extra : base;
}

// ---------------------------------------------------------------- Navegación
function steps(p) {
  return ['general', ...p.thermo.map((m) => 't:' + m.id), ...p.chamber.map((m) => 'c:' + m.id), 'plans', 'photos', 'comments', 'send'];
}
function go(view, step, replace) {
  state.view = view;
  state.step = step || 'index';
  const st = { view: state.view, step: state.step, pid: state.project && state.project.id };
  try { replace ? history.replaceState(st, '') : history.pushState(st, ''); } catch (e) { /* entorno sin historial */ }
  render();
  window.scrollTo(0, 0);
}
window.addEventListener('popstate', async (e) => {
  const st = e.state;
  if (!st) { state.view = 'home'; render(); return; }
  if (st.pid && (!state.project || state.project.id !== st.pid)) {
    const p = await DB.get('projects', st.pid);
    if (!p) { state.view = 'home'; render(); return; }
    state.project = p; uiLang = p.lang;
  }
  if (st.view === 'home') { await saveNow(); state.project = null; uiLang = lsGet('bis_lang', uiLang); }
  state.view = st.view; state.step = st.step;
  render();
});

// ---------------------------------------------------------------- Render principal
const app = $('#app');
async function render() {
  document.documentElement.lang = uiLang;
  if (state.view === 'home') return renderHome();
  if (state.view === 'new') return renderNew();
  if (state.view === 'project') return renderProject();
}

function topbar(title, opts = {}) {
  return `<header class="top">
    ${opts.back ? `<button class="iconbtn" data-act="${opts.back}" aria-label="back">‹</button>` : '<img class="brand" src="img/logo-white.png" alt="BECKER">'}
    <div class="ttl">${esc(title)}</div>
    ${opts.right || ''}
  </header>`;
}
function langSwitch(cur, act) {
  return `<div class="langs">${['es', 'en', 'it'].map((l) => `<button data-act="${act}" data-lang="${l}" class="${l === cur ? 'on' : ''}">${l.toUpperCase()}</button>`).join('')}</div>`;
}

// ---------- Inicio
async function renderHome() {
  const projects = (await DB.all('projects')).sort((a, b) => b.updated - a.updated);
  app.innerHTML = `
    ${topbar('', { right: langSwitch(uiLang, 'uilang') })}
    <main class="wrap">
      <div class="hero"><h1>${esc(T('appName'))}</h1><p>${esc(T('appSub'))}</p></div>
      <button class="btn primary big" data-act="new">＋ ${esc(T('newProject'))}</button>
      <div id="install"></div>
      <h2>${esc(T('myProjects'))}</h2>
      ${projects.length ? projects.map((p) => {
        const pr = projectProgress(p);
        return `<div class="card proj">
          <button class="projmain" data-act="openp" data-id="${p.id}">
            <b>${esc(p.customer)}</b>
            <span class="muted">${esc(p.date)} · ${p.lang.toUpperCase()} · ${p.thermo.length + p.chamber.length} ${esc(T('machine').toLowerCase())}${p.thermo.length + p.chamber.length === 1 ? '' : 's'}</span>
            <span class="bar"><i style="width:${pr}%"></i></span>
          </button>
          <button class="iconbtn danger" data-act="delp" data-id="${p.id}" aria-label="${esc(T('del'))}">🗑</button>
        </div>`;
      }).join('') : `<p class="muted">${esc(T('noProjects'))}</p>`}
      <p class="foot muted">✓ ${esc(T('savedLocal'))} · ✓ ${esc(T('offlineReady'))}</p>
    </main>`;
  renderInstall();
}

let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; if (state.view === 'home') renderInstall(); });
function renderInstall() {
  const box = $('#install');
  if (!box) return;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) { box.innerHTML = ''; return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const txt = {
    es: ios ? 'Para instalarla: pulsa Compartir ⬆︎ y luego «Añadir a pantalla de inicio».' : 'Instala la app en este dispositivo para usarla como una app más.',
    en: ios ? 'To install: tap Share ⬆︎ and then "Add to Home Screen".' : 'Install the app on this device to use it like any other app.',
    it: ios ? 'Per installarla: tocca Condividi ⬆︎ e poi «Aggiungi alla schermata Home».' : 'Installa l’app su questo dispositivo per usarla come le altre app.'
  }[uiLang];
  const btn = { es: 'Instalar app', en: 'Install app', it: 'Installa app' }[uiLang];
  if (ios || deferredInstall) box.innerHTML = `<div class="note">${esc(txt)} ${deferredInstall ? `<button class="btn small" data-act="install">${esc(btn)}</button>` : ''}</div>`;
}

// ---------- Nuevo proyecto
function renderNew() {
  const lang = state.newLang || uiLang;
  app.innerHTML = `
    ${topbar(TL(lang, 'newProject'), { back: 'home' })}
    <main class="wrap">
      <div class="field"><label>${esc(TL(lang, 'chooseLang'))}</label>
        <div class="langpick">${[['es', 'Español'], ['en', 'English'], ['it', 'Italiano']].map(([l, n]) => `<button data-act="newlang" data-lang="${l}" class="${l === lang ? 'on' : ''}">${n}</button>`).join('')}</div>
      </div>
      <div class="field"><label for="n_email">${esc(TL(lang, 'userEmail'))}</label>
        <input id="n_email" type="email" inputmode="email" autocomplete="email" value="${esc(lsGet('bis_email', ''))}"></div>
      <div class="field"><label for="n_customer">${esc(TL(lang, 'customer'))}</label>
        <input id="n_customer" type="text" autocomplete="off"></div>
      <div class="field"><label for="n_date">${esc(TL(lang, 'date'))}</label>
        <input id="n_date" type="date" value="${today()}"></div>
      <p id="n_err" class="err"></p>
      <button class="btn primary big" data-act="create">${esc(TL(lang, 'create'))}</button>
    </main>`;
}

// ---------- Proyecto
async function renderProject() {
  const p = state.project;
  const st = state.step;
  let title = p.customer, body = '';
  if (st === 'index') body = renderIndex(p);
  else if (st === 'general') { title = T('general'); body = renderGeneral(p); }
  else if (st.startsWith('t:') || st.startsWith('c:')) {
    const type = st[0] === 't' ? 'thermo' : 'chamber';
    const i = p[type].findIndex((m) => m.id === st.slice(2));
    if (i < 0) { go('project', 'index', true); return; }
    title = T(type === 'thermo' ? 'thermoformer' : 'chamber') + ' ' + (i + 1);
    body = renderMachine(type, i, p[type][i]);
  } else if (st === 'plans') { title = T('plansShort'); body = renderImages('plans'); }
  else if (st === 'photos') { title = T('photos'); body = renderImages('photos'); }
  else if (st === 'comments') { title = T('comments'); body = renderComments(p); }
  else if (st === 'send') { title = T('send'); body = renderSend(p); }

  const nav = st === 'index' ? '' : bottomNav(p, st);
  app.innerHTML = `${topbar(title, { back: st === 'index' ? 'home' : 'index', right: st === 'index' ? langSwitch(p.lang, 'plang') : '' })}
    <main class="wrap ${nav ? 'withnav' : ''}">${body}</main>${nav}`;
  if (st === 'plans' || st === 'photos') fillThumbs(st);
}

function bottomNav(p, st) {
  const s = steps(p), i = s.indexOf(st);
  const prev = i > 0 ? s[i - 1] : null, next = i >= 0 && i < s.length - 1 ? s[i + 1] : null;
  return `<nav class="bnav">
    <button class="btn" ${prev ? `data-act="step" data-step="${prev}"` : 'disabled'}>‹ ${esc(T('prev'))}</button>
    <button class="btn ghost" data-act="index">☰ ${esc(T('index'))}</button>
    <button class="btn primary" ${next ? `data-act="step" data-step="${next}"` : 'disabled'}>${esc(T('next'))} ›</button>
  </nav>`;
}

function status(n) {
  return n ? `<span class="pill warn">${esc(T('pending'))}: ${n}</span>` : '<span class="pill ok">✓</span>';
}

function renderIndex(p) {
  const g = generalMissing(p).length;
  const row = (step, label, st) => `<button class="row" data-act="step" data-step="${step}"><span>${esc(label)}</span>${st}</button>`;
  const machines = (type) => p[type].map((m, i) => row((type === 'thermo' ? 't:' : 'c:') + m.id, machineTitle(type, i, m), status(machineMissing(type, m).length))).join('');
  const pr = projectProgress(p);
  return `
    <div class="card"><div class="meta"><b>${esc(p.customer)}</b><span class="muted">${esc(p.date)} · ${esc(p.email)}</span></div>
      <span class="bar"><i style="width:${pr}%"></i></span></div>
    <div class="card list">${row('general', T('general'), status(g))}</div>
    <h2>1 · ${esc(T('thermoformers'))}</h2>
    <div class="card list">${machines('thermo')}<button class="row add" data-act="addm" data-type="thermo">＋ ${esc(T('addThermo'))}</button></div>
    <h2>2 · ${esc(T('chambers'))}</h2>
    <div class="card list">${machines('chamber')}<button class="row add" data-act="addm" data-type="chamber">＋ ${esc(T('addChamber'))}</button></div>
    <h2>3–5</h2>
    <div class="card list">
      ${row('plans', '3 · ' + T('plansShort') + ` (${p.plans.length})`, status(p.plans.length ? 0 : 1))}
      ${row('photos', '4 · ' + T('photos') + ` (${p.photos.length}/${MAX_PHOTOS})`, '<span class="pill">' + p.photos.length + '</span>')}
      ${row('comments', '5 · ' + T('comments'), p.comments ? '<span class="pill ok">✓</span>' : '<span class="pill">–</span>')}
    </div>
    <button class="btn primary big" data-act="step" data-step="send">6 · ${esc(T('send'))} ›</button>`;
}

function renderGeneral(p) {
  const g = generalMissing(p);
  const cls = (k) => (state.showErrors && g.includes(k) ? 'field bad' : 'field');
  return `
    <div class="${cls('userEmail')}"><label>${esc(T('userEmail'))}</label>
      <input type="email" inputmode="email" data-gen="email" value="${esc(p.email)}"></div>
    <div class="${cls('customer')}"><label>${esc(T('customer'))}</label>
      <input type="text" data-gen="customer" value="${esc(p.customer)}"></div>
    <div class="${cls('date')}"><label>${esc(T('date'))}</label>
      <input type="date" data-gen="date" value="${esc(p.date)}"></div>
    <div class="field"><label>${esc(T('language'))}</label>${langSwitch(p.lang, 'plang')}</div>`;
}

// ---------- Formulario de máquina
function labelHtml(f) {
  return `<label><span>${esc(T(f.label || 'f_' + f.k))}${f.u && f.t !== 'stages' ? ` <small class="unit">[${esc(f.u)}]</small>` : ''}</span>
    ${f.ref ? `<span class="ref">(${esc(f.ref)})</span>` : ''}
    ${f.help ? `<button class="help" data-act="help" data-help="${f.help}" aria-label="${esc(T('help'))}">?</button>` : ''}</label>`;
}

function renderField(type, m, f) {
  const d = m.data;
  if (f.if && !f.if(d)) return '';
  const bad = state.showErrors && fieldMissing(f, d);
  const v = d[f.k];
  let input = '';
  switch (f.t) {
    case 'text':
      input = `<input type="text" data-k="${f.k}" value="${esc(v || '')}" placeholder="${esc(f.ph || '')}" autocomplete="off">`;
      break;
    case 'num': {
      input = `<div class="unitwrap"><input type="text" inputmode="decimal" data-k="${f.k}" value="${esc(v || '')}" placeholder="${esc(f.ph || '')}" autocomplete="off"><span>${esc(f.u)}</span></div>`;
      if (f.calcVolume) {
        const L = num(d.length), W = num(d.width), H = num(d.height);
        if (!isNaN(L) && !isNaN(W) && !isNaN(H)) {
          const vol = Math.round((L * W * H) / 1e6 * 10) / 10;
          input += `<button class="linkbtn" data-act="usevol" data-v="${vol}">${esc(T('volumeCalc'))}${vol} l</button>`;
        }
      }
      break;
    }
    case 'yn':
      input = `<div class="seg">${['yes', 'no'].map((o) => `<button data-act="set" data-k="${f.k}" data-v="${o}" class="${v === o ? 'on' : ''}">${esc(T(o))}</button>`).join('')}</div>`;
      break;
    case 'sel':
      input = `<div class="opts">${f.opts.map((o) => `<button data-act="set" data-k="${f.k}" data-v="${o}" class="${v === o ? 'on' : ''}">${esc(T('o_' + o))}</button>`).join('')}</div>`;
      break;
    case 'pumps': {
      const val = v || { none: false, items: [] };
      input = `<label class="chk"><input type="checkbox" data-act="pnone" data-k="${f.k}" ${val.none ? 'checked' : ''}> ${esc(T('noneAvailable'))}</label>`;
      if (!val.none) {
        input += (val.items || []).map((p, i) => `<div class="pump">
          <div class="pumphead"><b>#${i + 1}</b><button class="linkbtn danger" data-act="pdel" data-k="${f.k}" data-i="${i}">${esc(T('remove'))}</button></div>
          <input type="text" placeholder="${esc(T('pumpModel'))} (RBP 500, U5.300…)" data-pump="${f.k}|${i}|model" value="${esc(p.model || '')}">
          <input type="text" inputmode="decimal" placeholder="${esc(T('pumpCap'))}" data-pump="${f.k}|${i}|cap" value="${esc(p.cap || '')}">
          <div class="mini">${esc(T('pumpRemove'))}</div>
          <div class="seg">${['yes', 'no'].map((o) => `<button data-act="pset" data-k="${f.k}" data-i="${i}" data-v="${o}" class="${p.remove === o ? 'on' : ''}">${esc(T(o))}</button>`).join('')}</div>
        </div>`).join('');
        input += `<button class="btn small" data-act="padd" data-k="${f.k}">＋ ${esc(T('addPump'))}</button>`;
      }
      break;
    }
    case 'othertext': {
      const val = v || { none: false, text: '' };
      input = `<label class="chk"><input type="checkbox" data-act="onone" data-k="${f.k}" ${val.none ? 'checked' : ''}> ${esc(T('noneAvailable'))}</label>`;
      if (!val.none) input += `<textarea rows="3" data-other="${f.k}" placeholder="${esc(T('f_otherpumps_text'))}">${esc(val.text || '')}</textarea>`;
      break;
    }
    case 'stages': {
      const arr = Array.isArray(v) && v.length ? v : [''];
      input = arr.map((x, i) => `<div class="stage"><span>${esc(T('stage'))} ${i + 1}</span>
        <div class="unitwrap"><input type="text" inputmode="decimal" data-stage="${f.k}|${i}" value="${esc(x)}"><span>mbar</span></div>
        ${i > 0 ? `<button class="iconbtn danger" data-act="sdel" data-k="${f.k}" data-i="${i}">✕</button>` : ''}</div>`).join('');
      input += `<button class="btn small" data-act="sadd" data-k="${f.k}">＋ ${esc(T('addStage'))}</button>`;
      break;
    }
  }
  return `<div class="field ${bad ? 'bad' : ''} ${fieldMissing(f, d) ? 'todo' : ''}" id="f_${f.k}">${labelHtml(f)}${input}</div>`;
}

function renderMachine(type, i, m) {
  const miss = machineMissing(type, m).length;
  return `
    <div class="mhead">${status(miss)}
      <span class="spacer"></span>
      <button class="btn small" data-act="dupm">⧉ ${esc(T('duplicate'))}</button>
      <button class="btn small danger" data-act="delm">🗑 ${esc(T('del'))}</button></div>
    ${SCHEMA[type].map((s) => `<section class="sec">
      <h3>${esc(T(s.sec))}${s.ref ? ` <span class="ref">(${s.ref})</span>` : ''}${s.help ? ` <button class="help" data-act="help" data-help="${s.help}">?</button>` : ''}</h3>
      ${s.fields.map((f) => renderField(type, m, f)).join('')}
    </section>`).join('')}`;
}

function currentMachine() {
  const st = state.step;
  if (!st.startsWith('t:') && !st.startsWith('c:')) return null;
  const type = st[0] === 't' ? 'thermo' : 'chamber';
  const m = state.project[type].find((x) => x.id === st.slice(2));
  return m ? { type, m } : null;
}

// ---------- Planos y fotos
function renderImages(kind) {
  const p = state.project;
  const list = p[kind];
  const full = kind === 'photos' && list.length >= MAX_PHOTOS;
  const accept = kind === 'plans' ? 'image/*,application/pdf' : 'image/*';
  return `
    <p class="muted">${esc(T(kind === 'plans' ? 'plansHint' : 'photosHint'))}</p>
    ${state.showErrors && kind === 'plans' && !list.length ? `<p class="err">${esc(T('needPlan'))}</p>` : ''}
    <div class="thumbs" id="thumbs">${list.map((it, i) => `<div class="thumb" data-id="${it.id}">
      ${it.type === 'application/pdf' ? `<div class="pdf">PDF<br><small>${esc(it.name)}</small></div>` : '<img alt="">'}
      <button class="x" data-act="imgdel" data-kind="${kind}" data-i="${i}" aria-label="${esc(T('remove'))}">✕</button></div>`).join('')}</div>
    ${full ? `<p class="muted">${esc(T('photosMax'))}</p>` : `
    <div class="btnrow">
      <label class="btn primary">📷 ${esc(T('takePhoto'))}<input type="file" accept="image/*" capture="environment" data-upload="${kind}" hidden></label>
      <label class="btn">🖼 ${esc(T('fromGallery'))}<input type="file" accept="${accept}" ${kind === 'plans' || MAX_PHOTOS - list.length > 1 ? 'multiple' : ''} data-upload="${kind}" hidden></label>
    </div>`}`;
}
async function fillThumbs(kind) {
  const box = $('#thumbs');
  if (!box) return;
  for (const el of box.querySelectorAll('.thumb')) {
    const img = el.querySelector('img');
    if (img) img.src = await blobUrl(el.dataset.id);
  }
}

function loadImage(file) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => { res(im); };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); };
    im.src = u;
  });
}
async function compress(file, maxSide, quality) {
  try {
    const im = await loadImage(file);
    let w = im.naturalWidth, h = im.naturalHeight;
    const s = Math.min(1, maxSide / Math.max(w, h));
    w = Math.round(w * s); h = Math.round(h * s);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(im, 0, 0, w, h);
    URL.revokeObjectURL(im.src);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', quality));
    return blob || file;
  } catch (e) { return file; }
}
async function addFiles(kind, files) {
  const p = state.project;
  for (const file of files) {
    if (kind === 'photos' && p.photos.length >= MAX_PHOTOS) { toast(T('photosMax')); break; }
    const isPdf = file.type === 'application/pdf';
    const blob = isPdf ? file : await compress(file, kind === 'plans' ? 2400 : 1800, kind === 'plans' ? 0.88 : 0.82);
    const id = uid();
    await DB.put('blobs', { id, blob });
    p[kind].push({ id, type: isPdf ? 'application/pdf' : 'image/jpeg', name: file.name || (kind + '.jpg') });
  }
  await saveNow();
  render();
}

// ---------- Comentarios
function renderComments(p) {
  return `<p class="muted">🎙 ${esc(T('commentsHint'))}</p>
    <textarea class="big" rows="14" data-gen="comments">${esc(p.comments || '')}</textarea>`;
}

// ---------- Enviar
function renderSend(p) {
  state.showErrors = true;
  const probs = projectProblems(p);
  if (probs.length) {
    return `<div class="card warnbox"><h3>⚠ ${esc(T('missing'))}</h3><p class="muted">${esc(T('missingHint'))}</p></div>
      <div class="card list">${probs.map((x) => `<button class="row" data-act="step" data-step="${x.step}"><span>${esc(x.label)}</span>${x.n ? status(x.n) : '<span class="pill warn">!</span>'}</button>`).join('')}</div>`;
  }
  const b = state.built;
  return `<div class="card okbox"><h3>✓ ${esc(T('allOk'))}</h3>
      <p class="muted">${esc(p.email)} · CC ${esc(CC_EMAIL)}</p></div>
    ${!b ? `<button class="btn primary big" data-act="build">${esc(T('generate'))}</button>` : `
      <div class="card files">${b.files.map((f) => `<div>📄 ${esc(f.path)}</div>`).join('')}</div>
      <button class="btn primary big" data-act="sharezip">☁ ${esc(T('shareZip'))}</button>
      <p class="muted small">${esc(T('shareZipHint'))}</p>
      <button class="btn big" data-act="sharemail">✉ ${esc(T('shareMail'))}</button>
      <p class="muted small">${esc(T('shareMailHint'))}</p>
      <button class="btn ghost" data-act="download">⬇ ${esc(T('download'))}</button>`}`;
}

// ---------------------------------------------------------------- PDF
async function dataUrl(src) {
  const r = await fetch(src);
  const b = await r.blob();
  return new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); });
}
const pdfTxt = (s) => String(s ?? '').replace(/₂/g, '2').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x00-\xFF–—…€]/g, '');

function pdfHeader(doc, logo, title, p, lang, sheet) {
  const W = 210;
  doc.addImage(logo, 'PNG', 75, 8, 60, 14.3, 'beckerlogo', 'FAST');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(200, 16, 46);
  doc.text('BIS', 190, 13, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6); doc.setTextColor(90);
  doc.text('Vakuumtechnik GmbH', 190, 16.5, { align: 'right' });
  doc.setFillColor(162, 0, 106); doc.rect(10, 26, W - 20, 6, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
  doc.text(pdfTxt(title), W / 2, 30.2, { align: 'center' });
  doc.setDrawColor(18, 54, 91); doc.setLineWidth(0.2);
  doc.setTextColor(18, 54, 91); doc.setFontSize(7); doc.setFont('helvetica', 'bold');
  const y = 33;
  doc.rect(10, y, 110, 12); doc.rect(120, y, 50, 12); doc.rect(170, y, 30, 12);
  doc.text(pdfTxt(TL(lang, 'customer')), 12, y + 4);
  doc.text(pdfTxt(TL(lang, 'date')), 122, y + 4);
  doc.text(pdfTxt(TL(lang, 'sheet')), 172, y + 4);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(20);
  doc.text(pdfTxt(p.customer), 12, y + 9.5, { maxWidth: 106 });
  doc.text(pdfTxt(p.date), 122, y + 9.5);
  doc.text(String(sheet), 172, y + 9.5);
  doc.setFontSize(7); doc.setTextColor(90);
  doc.text(pdfTxt(TL(lang, 'salesRep') + ': ' + p.email), 10, y + 16);
  return y + 20;
}

function fmtValue(f, d, lang) {
  if (f.if && !f.if(d)) return '–';
  const v = d[f.k];
  switch (f.t) {
    case 'text': return String(v || '');
    case 'num': return (v ?? '') + ' ' + f.u;
    case 'yn': return v ? TL(lang, v) : '';
    case 'sel': return f.code ? String(v || '').replace('bf', '') : (f.opts.indexOf(v) + 1 || '') + '';
    case 'pumps':
      if (!v) return '';
      if (v.none) return TL(lang, 'none');
      return v.items.map((p) => p.model + (p.cap ? ' (' + p.cap + ' m³/h)' : '') + (p.remove ? ' – ' + TL(lang, 'pumpRemove') + ' ' + TL(lang, p.remove) : '')).join('\n');
    case 'othertext': return !v ? '' : v.none ? TL(lang, 'none') : String(v.text || '');
    case 'stages': return (v || []).map((x, i) => (i + 1) + ': ' + x + ' mbar').join('\n');
  }
  return '';
}

function buildDatasheet(type, p, logo) {
  const { jsPDF } = window.jspdf;
  const lang = p.lang;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const machines = p[type];
  const title = TL(lang, type === 'thermo' ? 'thermoformers' : 'chambers');
  const per = 5;
  const sheets = Math.ceil(machines.length / per);
  const X0 = 10, LW = 62, RW = 13, CW = (190 - LW - RW) / per;
  for (let s = 0; s < sheets; s++) {
    if (s) doc.addPage();
    const group = machines.slice(s * per, s * per + per);
    let y = pdfHeader(doc, logo, title, p, lang, `${s + 1} / ${sheets}`);
    const drawHeadRow = () => {
      doc.setFillColor(18, 54, 91); doc.rect(X0, y, 190, 7, 'F');
      doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(8);
      doc.text(pdfTxt(TL(lang, 'machine')), X0 + 2, y + 4.8);
      group.forEach((m, j) => doc.text(String(s * per + j + 1), X0 + LW + RW + CW * j + CW / 2, y + 4.8, { align: 'center' }));
      y += 7;
    };
    drawHeadRow();
    for (const sec of SCHEMA[type]) {
      if (y > 270) { doc.addPage(); y = pdfHeader(doc, logo, title, p, lang, `${s + 1} / ${sheets}`); drawHeadRow(); }
      doc.setFillColor(232, 236, 241); doc.rect(X0, y, 190, 6, 'F');
      doc.setTextColor(18, 54, 91); doc.setFont('helvetica', 'bold'); doc.setFontSize(8);
      doc.text(pdfTxt(TL(lang, sec.sec)) + (sec.ref ? '  (' + sec.ref + ')' : ''), X0 + 2, y + 4.2);
      y += 6;
      for (const f of sec.fields) {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5);
        const label = TL(lang, f.label || 'f_' + f.k) + (f.u && f.t === 'num' ? ' [' + f.u + ']' : '');
        const lab = doc.splitTextToSize(pdfTxt(label), LW - 3);
        const cells = group.map((m) => doc.splitTextToSize(pdfTxt(fmtValue(f, m.data, lang)), CW - 2));
        const lines = Math.max(lab.length, ...cells.map((c) => c.length), 1);
        const h = Math.max(6, lines * 3.3 + 2.4);
        if (y + h > 285) { doc.addPage(); y = pdfHeader(doc, logo, title, p, lang, `${s + 1} / ${sheets}`); drawHeadRow(); }
        doc.setDrawColor(200); doc.setLineWidth(0.15);
        doc.rect(X0, y, 190, h);
        for (let j = 0; j < per; j++) doc.line(X0 + LW + RW + CW * j, y, X0 + LW + RW + CW * j, y + h);
        doc.setTextColor(30); doc.text(lab, X0 + 2, y + 4);
        if (f.ref) { doc.setTextColor(200, 16, 46); doc.setFont('helvetica', 'bold'); doc.text('(' + f.ref + ')', X0 + LW + RW / 2, y + 4, { align: 'center' }); }
        doc.setFont('helvetica', 'normal'); doc.setTextColor(20);
        cells.forEach((c, j) => doc.text(c, X0 + LW + RW + CW * j + 1, y + 4));
        y += h;
      }
    }
    // Leyenda
    doc.setFontSize(6.5); doc.setTextColor(80);
    let ly = Math.min(y + 5, 278);
    const legend = [];
    if (type === 'thermo') legend.push(TL(lang, 'f_bottom_foil') + ': ' + ['bf0', 'bf1', 'bf2', 'bf3', 'bf4', 'bf5'].map((o) => TL(lang, 'o_' + o)).join(' | '));
    legend.push('MAP O2: 1 = ' + TL(lang, 'o_map_evac') + ' | 2 = ' + TL(lang, 'o_map_flush'));
    legend.forEach((l) => { const t = doc.splitTextToSize(pdfTxt(l), 190); if (ly + t.length * 3 > 292) { doc.addPage(); ly = 15; } doc.text(t, X0, ly); ly += t.length * 3 + 1; });
  }
  return doc.output('blob');
}

function buildComments(p, logo) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = pdfHeader(doc, logo, TL(p.lang, 'comments'), p, p.lang, 1) + 4;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.setTextColor(20);
  const lines = doc.splitTextToSize(pdfTxt(p.comments || '–'), 190);
  for (const ln of lines) {
    if (y > 285) { doc.addPage(); y = 15; }
    doc.text(ln, 10, y); y += 5.5;
  }
  return doc.output('blob');
}

const FOLDERS = {
  es: { plans: 'Planos', photos: 'Fotos', comments: 'Comentarios', thermo: 'Termoformadoras', chamber: 'Envasadoras_campana' },
  en: { plans: 'Plans', photos: 'Photos', comments: 'Comments', thermo: 'Thermoformers', chamber: 'Chamber_machines' },
  it: { plans: 'Planimetrie', photos: 'Foto', comments: 'Commenti', thermo: 'Termoformatrici', chamber: 'Confezionatrici_campana' }
};

async function buildAll() {
  const p = state.project;
  const F = FOLDERS[p.lang];
  const logo = await dataUrl('img/logo-pdf.png');
  const root = safeName(p.customer) + '_' + p.date;
  const files = [];
  for (const type of ['thermo', 'chamber']) {
    if (p[type].length) files.push({ path: `${root}/${root}_${F[type]}.pdf`, blob: buildDatasheet(type, p, logo), type: 'application/pdf' });
  }
  files.push({ path: `${root}/${F.comments}/${root}_${F.comments}.pdf`, blob: buildComments(p, logo), type: 'application/pdf' });
  let n = 1;
  for (const it of p.plans) {
    const rec = await DB.get('blobs', it.id);
    const ext = it.type === 'application/pdf' ? 'pdf' : 'jpg';
    files.push({ path: `${root}/${F.plans}/${root}_${F.plans}_${n++}.${ext}`, blob: rec.blob, type: it.type });
  }
  n = 1;
  for (const it of p.photos) {
    const rec = await DB.get('blobs', it.id);
    files.push({ path: `${root}/${F.photos}/${root}_${F.photos}_${n++}.jpg`, blob: rec.blob, type: 'image/jpeg' });
  }
  const zip = new JSZip();
  files.forEach((f) => zip.file(f.path, f.blob));
  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
  state.built = { root, files, zip: new File([zipBlob], root + '.zip', { type: 'application/zip' }) };
}

function toFile(f) { return new File([f.blob], f.path.split('/').pop(), { type: f.type }); }

function downloadBlob(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

async function shareFiles(files, text) {
  const p = state.project;
  const data = { files, title: 'BIS – ' + p.customer, text };
  if (navigator.canShare && navigator.canShare({ files })) {
    try { await navigator.share(data); return true; } catch (e) { if (e.name === 'AbortError') return true; }
  }
  return false;
}

// ---------------------------------------------------------------- Ayuda (pop-up)
function openHelp(key) {
  const h = HELP[key];
  if (!h) return;
  let html = h.html[uiLang] || h.html.en;
  html = html.replace(/\[\[([\w-]+)\]\]/g, (_, n) => `<img src="img/help/${n}.jpg" alt="">`);
  const imgs = (h.img || []).map((s) => `<img src="${s}" alt="">`).join('');
  const dlg = document.createElement('div');
  dlg.className = 'modal';
  dlg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">
    <div class="sheethead"><b>(${esc(h.ref)}) ${esc(T(h.title))}</b><button class="iconbtn" data-close>✕</button></div>
    <div class="sheetbody">${html}${imgs}</div></div>`;
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.remove(); });
  document.body.appendChild(dlg);
}

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// ---------------------------------------------------------------- Eventos
function rerenderKeepScroll() {
  const y = window.scrollY;
  render().then(() => window.scrollTo(0, y));
}
function updateStatusOnly() {
  const cm = currentMachine();
  if (!cm) return;
  const head = $('.mhead .pill');
  if (head) head.outerHTML = status(machineMissing(cm.type, cm.m).length);
  SCHEMA[cm.type].forEach((s) => s.fields.forEach((f) => {
    const el = document.getElementById('f_' + f.k);
    if (el) {
      const miss = fieldMissing(f, cm.m.data);
      el.classList.toggle('todo', miss);
      if (!miss) el.classList.remove('bad');
    }
  }));
}

app.addEventListener('input', (e) => {
  const el = e.target;
  if (el.type === 'checkbox' || el.type === 'file') return;
  const p = state.project;
  if (el.dataset.gen) { p[el.dataset.gen] = el.value; if (el.dataset.gen === 'email') lsSet('bis_email', el.value.trim()); saveSoon(); return; }
  const cm = currentMachine();
  if (!cm) return;
  const d = cm.m.data;
  if (el.dataset.k) { d[el.dataset.k] = el.value; }
  else if (el.dataset.pump) { const [k, i, prop] = el.dataset.pump.split('|'); d[k].items[+i][prop] = el.value; }
  else if (el.dataset.other) { d[el.dataset.other] = d[el.dataset.other] || { none: false, text: '' }; d[el.dataset.other].text = el.value; }
  else if (el.dataset.stage) { const [k, i] = el.dataset.stage.split('|'); if (!Array.isArray(d[k]) || !d[k].length) d[k] = ['']; d[k][+i] = el.value; }
  else return;
  saveSoon();
  updateStatusOnly();
});
app.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.dataset.upload) {
    const files = Array.from(el.files || []);
    if (files.length) await addFiles(el.dataset.upload, files);
    return;
  }
  if (el.dataset.gen === 'date') { state.project.date = el.value; saveSoon(); }
  if (el.dataset.act === 'pnone' || el.dataset.act === 'onone') {
    const cm = currentMachine(); const d = cm.m.data; const k = el.dataset.k;
    if (el.dataset.act === 'pnone') { d[k] = d[k] || { none: false, items: [] }; d[k].none = el.checked; if (!el.checked && !d[k].items.length) d[k].items.push({ model: '', cap: '', remove: '' }); }
    else { d[k] = d[k] || { none: false, text: '' }; d[k].none = el.checked; }
    await saveNow(); rerenderKeepScroll();
  }
});

app.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]');
  if (!b || b.tagName === 'INPUT') return;
  const act = b.dataset.act;
  const p = state.project;
  switch (act) {
    case 'home': await saveNow(); state.project = null; state.showErrors = false; uiLang = lsGet('bis_lang', uiLang); go('home'); break;
    case 'uilang': uiLang = b.dataset.lang; lsSet('bis_lang', uiLang); render(); break;
    case 'new': state.newLang = uiLang; go('new'); break;
    case 'newlang': state.newLang = b.dataset.lang; renderNew(); break;
    case 'install': if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; renderInstall(); } break;
    case 'create': {
      const lang = state.newLang || uiLang;
      const email = $('#n_email').value.trim(), customer = $('#n_customer').value.trim(), date = $('#n_date').value;
      if (!isEmail(email)) { $('#n_err').textContent = TL(lang, 'userEmail') + ' ✕'; return; }
      if (!customer) { $('#n_err').textContent = TL(lang, 'customer') + ' ✕'; return; }
      lsSet('bis_email', email);
      state.project = { id: uid(), created: Date.now(), updated: Date.now(), lang, email, customer, date: date || today(), thermo: [], chamber: [], plans: [], photos: [], comments: '' };
      uiLang = lang; state.showErrors = false;
      await saveNow();
      go('project', 'index', true);
      break;
    }
    case 'openp': {
      const pr = await DB.get('projects', b.dataset.id);
      if (!pr) return;
      state.project = pr; uiLang = pr.lang; state.showErrors = false; state.built = null;
      go('project', 'index');
      break;
    }
    case 'delp':
      if (confirm(T('confirmDelete'))) {
        const pr = await DB.get('projects', b.dataset.id);
        if (pr) for (const it of [...pr.plans, ...pr.photos]) await DB.del('blobs', it.id);
        await DB.del('projects', b.dataset.id);
        render();
      }
      break;
    case 'plang': p.lang = b.dataset.lang; uiLang = p.lang; await saveNow(); render(); break;
    case 'index': await saveNow(); go('project', 'index'); break;
    case 'step': await saveNow(); go('project', b.dataset.step); break;
    case 'addm': {
      const type = b.dataset.type;
      const m = { id: uid(), data: {} };
      p[type].push(m); await saveNow();
      go('project', (type === 'thermo' ? 't:' : 'c:') + m.id);
      break;
    }
    case 'dupm': {
      const cm = currentMachine();
      const m = { id: uid(), data: clone(cm.m.data) };
      m.data.serial = '';
      const arr = p[cm.type]; arr.splice(arr.indexOf(cm.m) + 1, 0, m);
      await saveNow();
      go('project', (cm.type === 'thermo' ? 't:' : 'c:') + m.id);
      break;
    }
    case 'delm': {
      if (!confirm(T('confirmDeleteMachine'))) return;
      const cm = currentMachine();
      p[cm.type] = p[cm.type].filter((x) => x !== cm.m);
      await saveNow(); go('project', 'index', true);
      break;
    }
    case 'set': {
      const cm = currentMachine();
      cm.m.data[b.dataset.k] = b.dataset.v;
      await saveNow(); rerenderKeepScroll();
      break;
    }
    case 'usevol': { const cm = currentMachine(); cm.m.data.volume = b.dataset.v; await saveNow(); rerenderKeepScroll(); break; }
    case 'padd': { const cm = currentMachine(); const k = b.dataset.k; cm.m.data[k] = cm.m.data[k] || { none: false, items: [] }; cm.m.data[k].items.push({ model: '', cap: '', remove: '' }); await saveNow(); rerenderKeepScroll(); break; }
    case 'pdel': { const cm = currentMachine(); cm.m.data[b.dataset.k].items.splice(+b.dataset.i, 1); await saveNow(); rerenderKeepScroll(); break; }
    case 'pset': { const cm = currentMachine(); cm.m.data[b.dataset.k].items[+b.dataset.i].remove = b.dataset.v; await saveNow(); rerenderKeepScroll(); break; }
    case 'sadd': { const cm = currentMachine(); const k = b.dataset.k; if (!Array.isArray(cm.m.data[k]) || !cm.m.data[k].length) cm.m.data[k] = ['']; cm.m.data[k].push(''); await saveNow(); rerenderKeepScroll(); break; }
    case 'sdel': { const cm = currentMachine(); cm.m.data[b.dataset.k].splice(+b.dataset.i, 1); await saveNow(); rerenderKeepScroll(); break; }
    case 'help': openHelp(b.dataset.help); break;
    case 'imgdel': {
      const kind = b.dataset.kind, i = +b.dataset.i;
      const [it] = p[kind].splice(i, 1);
      if (it) await DB.del('blobs', it.id);
      await saveNow(); render();
      break;
    }
    case 'build': {
      b.disabled = true; b.textContent = T('generating');
      try { await buildAll(); } catch (err) { console.error(err); toast('Error: ' + err.message); }
      render();
      break;
    }
    case 'sharezip': {
      const ok = await shareFiles([state.built.zip], state.built.root);
      if (!ok) { toast(T('shareUnsupported')); downloadBlob(state.built.zip); }
      break;
    }
    case 'sharemail': {
      const rcpt = p.email + '; ' + CC_EMAIL;
      try { navigator.clipboard && navigator.clipboard.writeText(rcpt); } catch (err) { /* sin portapapeles */ }
      toast(T('copied') + rcpt);
      const files = state.built.files.map(toFile);
      const ok = await shareFiles(files, `To: ${p.email}\nCC: ${CC_EMAIL}\n\n${state.built.root}`);
      if (!ok) { toast(T('shareUnsupported')); downloadBlob(state.built.zip); }
      break;
    }
    case 'download': downloadBlob(state.built.zip); break;
  }
});

// ---------------------------------------------------------------- Arranque
(async () => {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* opcional */ }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    try { navigator.serviceWorker.register('sw.js'); } catch (e) { /* sin modo offline */ }
  }
  try { history.replaceState({ view: 'home', step: 'index' }, ''); } catch (e) { /* entorno sin historial */ }
  render();
})();
})();
