/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* build 20261001-bn: study tools. Tabs (Home, Notes, Timeline, Plans, Era, About), notes and highlights saved on this device
   (export/import), deep links (#pin= #tour= #ref= #view=), share link and share image, install button, light/dark theme,
   map <-> verse pins in the reader, Strong's word tap (KJV), cross-references, reading plans, audio link-out.
   Data is lazy-loaded per book; the service worker keeps each file once opened. No accounts, no keys, nothing sent anywhere. */
(function biStudy(){
  'use strict';
  const RD = window.disReader; if(!RD || !window._digMap) return;
  const map = window._digMap;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const $ = id => document.getElementById(id);
  const isDesk = () => window.matchMedia('(min-width: 900px)').matches;
  const BASE_URL = location.origin + location.pathname;

  /* ---------- storage (this device only) ---------- */
  const KEY = 'dis.study.v1';
  function load(){ try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return Object.assign({notes:{}, hl:{}, plans:{}, recent:[], lastTour:null}, o); } catch(e){ return {notes:{}, hl:{}, plans:{}, recent:[], lastTour:null}; } }
  let S = load();
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){ toast('Could not save on this device (storage full or blocked).'); } }
  function toast(msg){
    let t = $('bi-toast'); if(!t){ t = document.createElement('div'); t.id = 'bi-toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
  }

  /* ---------- book names ---------- */
  let BOOKS = null; const BOOKP = fetch('./bible/web/index.json').then(r => r.json()).then(d => { BOOKS = {}; d.books.forEach((b, i) => { BOOKS[b[0]] = {name:b[1], chapters:b[2], deut:!!b[3], i}; }); return BOOKS; }).catch(() => null);
  const bname = code => (BOOKS && BOOKS[code] ? BOOKS[code].name : code);
  function vlabel(code, ch, v){ const n = bname(code); return (code === 'PSA' ? 'Psalm' : n) + ' ' + ch + (v ? ':' + v : ''); }
  function xrefLabel(t){ const m = /^([1-3]?[A-Z]+)(\d+):(\d+)(?:-(\d+)(?::(\d+))?)?$/.exec(t); if(!m) return t; const n = vlabel(m[1], +m[2], +m[3]); return m[5] ? n + '-' + m[4] + ':' + m[5] : (m[4] ? n + '-' + m[4] : n); }

  /* ---------- pin index (all point layers the app can open by id) ---------- */
  function bags(){
    const out = []; const add = (kind, fc) => { if(fc && fc.features) out.push({kind, fc}); };
    try { add('ot', typeof OT !== 'undefined' ? OT : null); add('nt', typeof NT !== 'undefined' ? NT : null); add('sg', typeof SG !== 'undefined' ? SG : null); add('ch', typeof CH !== 'undefined' ? CH : null);
      add('ap', typeof AP !== 'undefined' ? AP : null); add('trade', typeof TRADE !== 'undefined' ? TRADE : null); add('prophets', typeof PROPHETS !== 'undefined' ? PROPHETS : null);
      add('miracles', typeof MIRACLES !== 'undefined' ? MIRACLES : null); add('wilderness', typeof WILDERNESS !== 'undefined' ? WILDERNESS : null);
      add('artifacts', typeof ARTIFACTS !== 'undefined' ? ARTIFACTS : null); add('ministry-places', typeof MINISTRY_PLACES !== 'undefined' ? MINISTRY_PLACES : null);
      add('creature-finds', typeof CREATURE_FINDS !== 'undefined' ? CREATURE_FINDS : null); } catch(e){}
    (window.__digPackLayers || []).forEach(d => add('pack:' + d.key, d.fc));
    return out;
  }
  const KIND_LABEL = {ot:'OT dig', nt:'NT dig', sg:'Research claim', ch:'Contested', ap:'Apostle martyrdom', trade:'Trade route', prophets:'Prophet', miracles:'Jesus miracle', wilderness:'Exodus wilderness', artifacts:'Artifact', 'ministry-places':'Ministry place', 'creature-finds':'Creature find'};
  let PINS = null, PINSIG = '';
  function refsOf(p){
    const out = [];
    for(const k of ['verses', 'lsb_refs', 'refs']){
      let v = p[k]; if(!v) continue; if(Array.isArray(v)) v = v.join('; ');
      let def = null;
      String(v).split(/\s*;\s*/).forEach(ch => { const r = RD.parseRef(ch, def); if(r){ def = r.code; out.push(r); } });
    }
    return out;
  }
  function pins(){
    const bs = bags(); const sig = bs.map(b => b.fc.features.length).join(',');
    if(PINS && sig === PINSIG) return PINS;
    PINSIG = sig; PINS = []; const seen = new Set();
    bs.forEach(b => b.fc.features.forEach(f => {
      const p = f.properties || {}; const g = f.geometry; if(!p.id || !g || g.type !== 'Point' || !g.coordinates || g.coordinates[0] == null) return;
      const id = String(p.id).split(',')[0].trim(); if(seen.has(id)) return; seen.add(id);
      PINS.push({id, name:p.name || id, kind:b.kind, label:KIND_LABEL[b.kind] || (b.kind.indexOf('pack:') === 0 ? 'Layer' : b.kind), p, lat:g.coordinates[1], lon:g.coordinates[0], eras:p.eras || [], refs:refsOf(p)});
    }));
    NAMERX = null; return PINS;
  }
  const byId = id => pins().find(x => x.id === id);
  /* chapter / verse lookups */
  function pinsForChapter(code, ch){
    return pins().filter(x => x.refs.some(r => r.code === code && (r.ch === ch || r.hl.some(h => h[0] === ch))));
  }
  function pinsForVerse(code, ch, v){
    return pins().filter(x => x.refs.some(r => r.code === code && r.hl.some(h => h[0] === ch && v >= h[1] && v <= h[2])));
  }
  /* place names in verse text */
  const STOP = new Set(['God','Lord','Jesus','Christ','Israel','Judah','David','Moses','Abraham','Isaac','Jacob','Joseph','Paul','Peter','John','Mary','Temple','House','Church','Mount','River','Valley','Spirit','King','Holy','Great','Upper','Lower','Old','New','North','South','East','West','City','Saint','Pool','Gate','Tower','Sea','Lake','Cave','Tomb','Church','Agora','Ancient','Herod','Solomon','Elijah','Elisha','Jonah','Daniel','Ezekiel','Jeremiah','Isaiah','Samuel','Saul','Aaron','Joshua','Noah','Adam','Eve']);
  let NAMERX = null, NAMEMAP = null;
  function nameIndex(){
    if(NAMERX) return;
    NAMEMAP = new Map();
    pins().forEach(x => {
      if(!['ot','nt','prophets','miracles','wilderness','sg','ch','ap'].includes(x.kind)) return;
      const cands = [];
      if(x.p.biblical_name) String(x.p.biblical_name).split(/[\/,;]| or /).forEach(s => cands.push(s));
      let head = String(x.name).split(/\s*[(\u2014\u2013,\/]|\s-\s/)[0].replace(/^(Tel|Tell|Khirbet|Horvat|Ancient|Old|Biblical)\s+/i, '').trim();
      cands.push(head);
      cands.forEach(c => { c = String(c).trim(); if(!/^[A-Z][a-z]{3,}(?: [A-Z][a-z]+)?$/.test(c) || STOP.has(c) || STOP.has(c.split(' ')[0])) return;
        if(!NAMEMAP.has(c)) NAMEMAP.set(c, []); const l = NAMEMAP.get(c); if(l.length < 3 && !l.includes(x)) l.push(x); });
    });
    const keys = Array.from(NAMEMAP.keys()).sort((a, b) => b.length - a.length).map(k => k.replace(/ /g, '\\s+'));
    NAMERX = keys.length ? new RegExp('\\b(' + keys.join('|') + ')\\b', 'g') : /$^/g;
  }
  function pinsInText(t){
    nameIndex(); const out = []; NAMERX.lastIndex = 0; let m;
    while((m = NAMERX.exec(t))){ (NAMEMAP.get(m[1].replace(/\s+/g, ' ')) || []).forEach(x => { if(!out.includes(x)) out.push(x); }); }
    return out;
  }
  function flyToPin(x, open){
    if(!x) return;
    if(open && window.openSiteById) { window.openSiteById(x.id); return; }
    if(window.openSiteById) window.openSiteById(x.id, {skipStory:true});
    toast(x.name + ' — tap the pin for its details');
  }

  /* ---------- sheet (one panel at a time) ---------- */
  const sheet = document.createElement('section');
  sheet.id = 'bi-sheet'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'false'); sheet.setAttribute('aria-labelledby', 'bi-sheet-title');
  sheet.innerHTML = '<div class="bi-sheet-head"><h2 id="bi-sheet-title" tabindex="-1"></h2><button type="button" class="bi-btn" id="bi-sheet-close" aria-label="Close">&#215;</button></div><div class="bi-sheet-body" id="bi-sheet-body"></div>';
  document.body.appendChild(sheet);
  let VIEW = null, mapMarks = null;
  function clearMarks(){ if(mapMarks){ try { map.removeLayer(mapMarks); } catch(e){} mapMarks = null; } }
  function openView(name){
    if(name === 'about') name = 'more'; const V = VIEWS[name]; if(!V) return;
    VIEW = name; $('bi-sheet-title').textContent = V.title; sheet.hidden = false; sheet.dataset.view = name;
    document.querySelectorAll('#bi-nav [data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === name ? 'true' : 'false'));
    V.render($('bi-sheet-body'));
    try { $('bi-sheet-title').focus({preventScroll:true}); } catch(e){}
    $('bi-sheet-body').scrollTop = 0;
  }
  function closeView(){ sheet.hidden = true; VIEW = null; document.querySelectorAll('#bi-nav [data-view]').forEach(b => b.setAttribute('aria-pressed', 'false')); }
  $('bi-sheet-close').addEventListener('click', closeView);
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && !sheet.hidden && (sheet.contains(document.activeElement) || document.activeElement === document.body)){ closeView(); } });
  const leaveSheetOnPhone = () => { if(!isDesk()) closeView(); };

  /* ---------- nav (tabs) ---------- */
  const nav = document.createElement('nav'); nav.id = 'bi-nav'; nav.setAttribute('aria-label', 'Study tools');
  nav.innerHTML = [['home', 'Home', '&#8962;'], ['notes', 'Notes', '&#9998;'], ['timeline', 'Timeline', '&#8987;'], ['plans', 'Plans', '&#128214;'], ['more', 'More', '&#8943;']].map(([v, t, ic]) => `<button type="button" class="bi-tab" data-view="${v}" aria-pressed="false"><span class="bi-ic" aria-hidden="true">${ic}</span>${t}</button>`).join('')
    + '<button type="button" class="bi-tab" id="bi-era-btn" aria-controls="era-filter" title="Era filter"><span class="bi-ic" aria-hidden="true">&#9201;</span><span id="bi-era-lbl">Era</span></button>'
    + '<button type="button" class="bi-tab" id="bi-theme-btn" title="Theme"><span class="bi-ic" aria-hidden="true" id="bi-theme-ic">&#9790;</span><span id="bi-theme-lbl">Dark</span></button>'
    + '<button type="button" class="bi-tab" id="bi-install-btn" hidden><span class="bi-ic" aria-hidden="true">&#8681;</span>Install</button>';
  const top = $('discover-top'); (top && top.parentNode ? top.parentNode.insertBefore(nav, top.nextSibling) : document.body.appendChild(nav));
  nav.addEventListener('click', e => { const b = e.target.closest('[data-view]'); if(!b) return; if(VIEW === b.dataset.view) closeView(); else openView(b.dataset.view); });

  /* ---------- era chip ---------- */
  function eraState(){ const all = (typeof erasPresentInData === 'function') ? erasPresentInData() : []; const sel = (typeof selectedEras === 'function') ? selectedEras() : all; return {all, sel}; }
  function syncEra(){ const s = eraState(); const l = $('bi-era-lbl'); if(l) l.textContent = s.sel.length === s.all.length ? 'Era: all' : 'Era: ' + s.sel.length + '/' + s.all.length; $('bi-era-btn').classList.toggle('bi-on', s.sel.length !== s.all.length); }
  $('bi-era-btn').addEventListener('click', () => {
    closeView(); const tray = $('layers-tray'); if(tray && !tray.classList.contains('is-open')) $('btn-layers-tray').click();
    setTimeout(() => { const f = $('era-filter'); if(f){ f.scrollIntoView({block:'start', behavior:'smooth'}); f.classList.add('bi-flash'); setTimeout(() => f.classList.remove('bi-flash'), 1400); } }, 250);
  });
  document.addEventListener('change', e => { if(e.target && e.target.classList && e.target.classList.contains('era-toggle')) setTimeout(() => { syncEra(); if(VIEW === 'timeline') openView('timeline'); }, 0); });
  document.addEventListener('click', e => { if(e.target && /^btn-eras-(un)?check-all$/.test(e.target.id || '')) setTimeout(syncEra, 30); });
  syncEra();

  /* ---------- theme ---------- */
  const THEMES = ['dark', 'light', 'system'];
  const themePref = () => { try { const t = localStorage.getItem('dis.theme'); return THEMES.includes(t) ? t : 'dark'; } catch(e){ return 'dark'; } };
  const mq = window.matchMedia('(prefers-color-scheme: light)');
  function applyTheme(){
    const t = themePref(); const light = t === 'light' || (t === 'system' && mq.matches);
    document.documentElement.classList.toggle('bi-light', light);
    const m = document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content', light ? '#f8fafc' : '#0f172a');
    $('bi-theme-lbl').textContent = t === 'system' ? 'Auto' : (t === 'light' ? 'Light' : 'Dark'); $('bi-theme-ic').innerHTML = light ? '&#9728;' : '&#9790;';
    $('bi-theme-btn').setAttribute('aria-label', 'Theme: ' + $('bi-theme-lbl').textContent + '. Tap to change.');
  }
  function setTheme(t){ try { localStorage.setItem('dis.theme', t); } catch(e){} applyTheme(); }
  $('bi-theme-btn').addEventListener('click', () => setTheme(THEMES[(THEMES.indexOf(themePref()) + 1) % 3]));
  if(mq.addEventListener) mq.addEventListener('change', applyTheme);
  applyTheme();

  /* ---------- install (PWA) ---------- */
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('bi-install-btn').hidden = false; });
  window.addEventListener('appinstalled', () => { installEvt = null; $('bi-install-btn').hidden = true; toast('Installed. Open DigIntoScripture from your home screen.'); });
  $('bi-install-btn').addEventListener('click', async () => { if(!installEvt){ openView('about'); return; } installEvt.prompt(); try { await installEvt.userChoice; } catch(e){} installEvt = null; $('bi-install-btn').hidden = true; });
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  /* ---------- links ---------- */
  function linkFor(kind, val){ return BASE_URL + '#' + kind + '=' + encodeURIComponent(val); }
  async function copyText(t){
    try { await navigator.clipboard.writeText(t); return true; } catch(e){}
    try { const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch(e){ return false; }
  }
  async function shareLink(title, url){
    if(navigator.share && !isDesk()){ try { await navigator.share({title, url}); return; } catch(e){ if(e && e.name === 'AbortError') return; } }
    const ok = await copyText(url); toast(ok ? 'Link copied: ' + url : url);
    window.__biLastLink = url;
  }

  /* ---------- share image (made on this device) ---------- */
  function wrap(ctx, text, maxW){ const words = String(text).split(/\s+/); const lines = []; let cur = ''; words.forEach(w => { const t = cur ? cur + ' ' + w : w; if(ctx.measureText(t).width > maxW && cur){ lines.push(cur); cur = w; } else cur = t; }); if(cur) lines.push(cur); return lines; }
  function shareImage(x){
    return new Promise(resolve => {
      const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const g = c.getContext('2d');
      const grd = g.createLinearGradient(0, 0, 0, 630); grd.addColorStop(0, '#0f172a'); grd.addColorStop(1, '#1e3a5f'); g.fillStyle = grd; g.fillRect(0, 0, 1200, 630);
      g.fillStyle = '#fbbf24'; g.fillRect(60, 60, 8, 510);
      g.fillStyle = '#94a3b8'; g.font = '600 30px system-ui, sans-serif'; g.fillText('DigIntoScripture · ' + (x.label || 'Bible place'), 100, 110);
      g.fillStyle = '#f8fafc'; g.font = '800 64px system-ui, sans-serif'; let y = 200; wrap(g, x.name, 1000).slice(0, 2).forEach(l => { g.fillText(l, 100, y); y += 74; });
      const loc = x.p && (x.p.location || x.p.region) || ''; g.fillStyle = '#cbd5e1'; g.font = '32px system-ui, sans-serif'; wrap(g, loc, 1000).slice(0, 2).forEach(l => { g.fillText(l, 100, y + 10); y += 42; });
      const refs = x.refs.slice(0, 4).map(r => r.label).join(' · '); if(refs){ g.fillStyle = '#7dd3fc'; g.font = '600 32px system-ui, sans-serif'; wrap(g, refs, 1000).slice(0, 2).forEach(l => { g.fillText(l, 100, y + 40); y += 42; }); }
      g.fillStyle = '#e2e8f0'; g.font = '28px system-ui, sans-serif'; g.fillText(linkFor('pin', x.id).replace(/^https?:\/\//, ''), 100, 560);
      c.toBlob(b => resolve(b), 'image/png');
    });
  }
  async function doShareImage(x){
    const blob = await shareImage(x); if(!blob){ toast('Could not make the image.'); return; }
    window.__biLastImage = blob.size;
    const file = new File([blob], 'digintoscripture-' + x.id + '.png', {type:'image/png'});
    if(!isDesk() && navigator.canShare && navigator.canShare({files:[file]})){ try { await navigator.share({files:[file], title:x.name, url:linkFor('pin', x.id)}); return; } catch(e){ if(e && e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    toast('Image saved: ' + file.name);
  }

  /* ---------- site card additions (actions, your note, nearby pins) ---------- */
  function km(a, b){ const R = 6371, t = Math.PI / 180; const dl = (b.lat - a.lat) * t, dn = (b.lon - a.lon) * t; const h = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
  function currentPin(){ const p = window._digLastStoryProps; if(!p || !p.id) return null; const id = String(p.id).split(',')[0].trim(); return byId(id) || null; }
  function decorateStory(){
    const body = document.getElementById('story-body'); if(!body || !body.innerHTML) return;
    const x = currentPin(); if(!x) return;
    if(body.dataset.biCard === x.id && body.querySelector('.bi-card-actions')) return;
    body.dataset.biCard = x.id;
    body.querySelectorAll('.bi-card-actions,.bi-card-note,.bi-near').forEach(e => e.remove());
    const n = S.notes['P:' + x.id];
    const bar = document.createElement('div'); bar.className = 'bi-card-actions';
    const r0 = x.refs && x.refs[0];
    bar.innerHTML = `<div class="bi-card-main">${r0 ? `<button type="button" class="bi-btn bi-primary" data-act="read" data-ref="${esc(r0.label)}" aria-label="Read ${esc(r0.label)}">&#128214; Read</button>` : ''}<button type="button" class="bi-btn" data-act="dir" aria-label="Add ${esc(x.name)} to Directions">&#10148; Directions</button><button type="button" class="bi-btn" data-act="note">&#9998; ${n ? 'Edit note' : 'Note'}</button></div>`
      + `<div class="bi-card-more"><button type="button" class="bi-btn" data-act="link" aria-label="Share a link to ${esc(x.name)}">&#128279; Share link</button><button type="button" class="bi-btn" data-act="img" aria-label="Make a share image for ${esc(x.name)}">&#128444; Share image</button></div>`;
    const secs = body.querySelector('.sx-root > .sx-sections');
    const anchor = secs ? null : (body.querySelector('.coords-row') || body.querySelector('h2'));
    if(secs) secs.parentNode.insertBefore(bar, secs);
    else if(anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor.nextSibling); else body.insertBefore(bar, body.firstChild);
    if(n){ const d = document.createElement('div'); d.className = 'bi-card-note'; d.innerHTML = `<b>Your note</b> <span class="muted">(saved on this device)</span><p>${esc(n.t)}</p>`; bar.parentNode.insertBefore(d, bar.nextSibling); }
    const near = pins().filter(y => y.id !== x.id && Math.abs(y.lat - x.lat) < 0.5 && Math.abs(y.lon - x.lon) < 0.5).map(y => [y, km(x, y)]).filter(a => a[1] > 0.05 && a[1] <= 25).sort((a, b) => a[1] - b[1]).slice(0, 5);
    if(near.length){ const s = document.createElement('div'); s.className = 'story-sec bi-near'; s.innerHTML = '<h3>Related pins nearby</h3><ul>' + near.map(([y, d]) => `<li><button type="button" class="bi-link" data-pin="${esc(y.id)}">${esc(y.name)}</button> <span class="muted">${esc(y.label)} · ${d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(1) + ' km'}</span></li>`).join('') + '</ul>'; body.appendChild(s); }
    S.recent = [x.id].concat((S.recent || []).filter(i => i !== x.id)).slice(0, 8); save();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.bi-card-actions [data-act], .bi-near [data-pin]'); if(!b) return;
    const x = currentPin();
    if(b.dataset.pin){ e.preventDefault(); window.openSiteById(b.dataset.pin); return; }
    if(!x) return;
    if(b.dataset.act === 'link') shareLink(x.name + ' — DigIntoScripture', linkFor('pin', x.id));
    else if(b.dataset.act === 'img') doShareImage(x);
    else if(b.dataset.act === 'read') RD.open(b.dataset.ref);
    else if(b.dataset.act === 'dir'){ try { directionsAddStop({id:x.id, name:x.name, lat:x.lat, lon:x.lon}, {force:true}); setDirectionsSheetOpen(true); toast(x.name + ' added to Directions'); } catch(err){ toast('Directions are not available.'); } }
    else if(b.dataset.act === 'note') noteEditor('P:' + x.id, x.name, () => { const body = $('story-body'); if(body) body.dataset.biCard = ''; decorateStory(); });
  });
  try {
    const _o = openStoryPanel;
    openStoryPanel = function(){ const r = _o.apply(this, arguments); try { decorateStory(); } catch(e){ console.warn('site card', e); } return r; };
  } catch(e){}

  /* ---------- note editor (small dialog) ---------- */
  function noteEditor(key, label, done){
    let d = $('bi-note-dlg'); if(d) d.remove();
    d = document.createElement('div'); d.id = 'bi-note-dlg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'bi-note-h');
    const cur = S.notes[key];
    d.innerHTML = `<div class="bi-note-card"><h3 id="bi-note-h">Note: ${esc(label)}</h3><textarea id="bi-note-t" rows="5" maxlength="4000" aria-label="Your note">${esc(cur ? cur.t : '')}</textarea>
      <p class="muted">Saved on this device only. Use Notes \u2192 Export to keep a copy.</p>
      <div class="bi-row"><button type="button" class="bi-btn" id="bi-note-del"${cur ? '' : ' hidden'}>Delete</button><span style="flex:1"></span><button type="button" class="bi-btn" id="bi-note-cancel">Cancel</button><button type="button" class="bi-btn bi-primary" id="bi-note-save">Save</button></div></div>`;
    document.body.appendChild(d); const ta = $('bi-note-t'); setTimeout(() => ta.focus(), 30);
    const close = () => { d.remove(); };
    $('bi-note-cancel').onclick = close;
    $('bi-note-save').onclick = () => { const t = ta.value.trim(); if(t) S.notes[key] = {t, label, ts:Date.now()}; else delete S.notes[key]; save(); close(); toast(t ? 'Note saved on this device' : 'Note removed'); if(done) done(); if(VIEW === 'notes') openView('notes'); };
    $('bi-note-del').onclick = () => { delete S.notes[key]; save(); close(); toast('Note deleted'); if(done) done(); if(VIEW === 'notes') openView('notes'); };
    d.addEventListener('keydown', e => { if(e.key === 'Escape'){ e.stopPropagation(); close(); } });
  }

  /* ---------- reader: highlights, notes, verse pins, places, Strong's, cross-refs, audio ---------- */
  const R = $('reader');
  const tools = document.createElement('div'); tools.id = 'bi-vt'; tools.hidden = true; tools.setAttribute('role', 'region'); tools.setAttribute('aria-label', 'Verse tools');
  R.appendChild(tools);
  const strongsChk = document.createElement('label'); strongsChk.className = 'rd-chk'; strongsChk.title = "Tap a word to see its Hebrew or Greek word (Strong's numbers, KJV)";
  strongsChk.innerHTML = '<input type="checkbox" id="bi-strongs"> Strong\u2019s<span class="rd-lw"> (KJV)</span>';
  const rtools = R.querySelector('.rd-tools'); if(rtools) rtools.appendChild(strongsChk);
  const strongsOn = () => { try { return localStorage.getItem('dis.reader.strongs') === '1'; } catch(e){ return false; } };
  $('bi-strongs').checked = strongsOn();
  $('bi-strongs').addEventListener('change', e => {
    try { localStorage.setItem('dis.reader.strongs', e.target.checked ? '1' : '0'); } catch(x){}
    if(e.target.checked && verNow() !== 'kjv'){ const k = R.querySelector('.rd-vers [data-ver="kjv"]'); if(k){ k.click(); return; } }
    decorate();
  });
  const verNow = () => { try { return localStorage.getItem('dis.reader.ver') || 'lsb'; } catch(e){ return 'lsb'; } };
  const showingKJV = () => /King James/.test(($('rd-foot') || {}).textContent || '');
  const cache = {};
  const getJSON = u => cache[u] || (cache[u] = fetch(u).then(r => { if(!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete cache[u]; throw e; }));
  const AUDIO = ['01_Genesis','02_Exodus','03_Leviticus','04_Numbers','05_Deuteronomy','06_Joshua','07_Judges','08_Ruth','09_First_Samuel','10_Second_Samuel','11_First_Kings','12_Second_Kings','13_First_Chronicles','14_Second_Chronicles','15_Ezra','16_Nehemiah','17_Esther','18_Job','19_Psalms','20_Proverbs','21_Ecclesiastes','22_Song_of_Solomon','23_Isaiah','24_Jeremiah','25_Lamentations','26_Ezekiel','27_Daniel','28_Hosea','29_Joel','30_Amos','31_Obadiah','32_Jonah','33_Micah','34_Nahum','35_Habakkuk','36_Zephaniah','37_Haggai','38_Zechariah','39_Malachi','40_Matthew','41_Mark','42_Luke','43_John','44_Acts','45_Romans','46_First_Corinthians','47_Second_Corinthians','48_Galatians','49_Ephesians','50_Philippians','51_Colossians','52_First_Thessalonians','53_Second_Thessalonians','54_First_Timothy','55_Second_Timothy','56_Titus','57_Philemon','58_Hebrews','59_James','60_First_Peter','61_Second_Peter','62_First_John','63_Second_John','64_Third_John','65_Jude','66_Revelations'];
  function fmtS(t, s){
    let o = ''; if(s.wj) o += '<span class="wj">'; if(s.ad) o += '<i class="add">';
    const re = /\{([^|}]*)\|([HG]\d+)\}|[\u2039\u203a\u2e24\u2e25]|[^{\u2039\u203a\u2e24\u2e25]+/g; let m;
    while((m = re.exec(t))){
      const x = m[0];
      if(m[1] !== undefined) o += `<span class="bi-w" data-s="${m[2]}">${esc(m[1])}</span>`;
      else if(x === '\u2039'){ if(s.ad) o += '</i>'; o += '<span class="wj">'; if(s.ad) o += '<i class="add">'; s.wj = true; }
      else if(x === '\u203a'){ if(s.ad) o += '</i>'; if(s.wj) o += '</span>'; if(s.ad) o += '<i class="add">'; s.wj = false; }
      else if(x === '\u2e24'){ o += '<i class="add">'; s.ad = true; }
      else if(x === '\u2e25'){ if(s.ad) o += '</i>'; s.ad = false; }
      else o += esc(x);
    }
    if(s.ad) o += '</i>'; if(s.wj) o += '</span>';
    return o;
  }
  let decoTok = 0; let PLACES_OPEN = false;
  async function decorate(){
    const tok = ++decoTok; const st = RD.state; if(!st || !st.open || !st.code) return;
    const code = st.code, ch = st.ch, T = $('rd-text'); if(!T || !T.querySelector('.rd-v')) return;
    if(S.lastRef !== code + ' ' + ch){ S.lastRef = code + ' ' + ch; save(); }
    await BOOKP; if(tok !== decoTok) return;
    /* Strong's words (KJV only) */
    if(strongsOn() && showingKJV()){
      try {
        const d = await getJSON('./bible/kjv-s/' + code + '.json'); if(tok !== decoTok || st.code !== code || st.ch !== ch) return;
        const vs = d.c[ch - 1] || []; const s = {wj:false, ad:false};
        T.querySelectorAll('.rd-v').forEach(sp => { const v = +sp.dataset.v; const t = vs[v - 1]; if(t == null || !t) return; const sup = sp.querySelector('.rd-vn'); sp.innerHTML = (sup ? sup.outerHTML : '') + fmtS(t, s) + ' '; });
        T.classList.add('bi-strongs-on');
      } catch(e){ T.classList.remove('bi-strongs-on'); }
    } else T.classList.remove('bi-strongs-on');
    /* highlights + note marks */
    const pre = code + '.' + ch + '.';
    T.querySelectorAll('.rd-v').forEach(sp => {
      const k = pre + sp.dataset.v; sp.classList.remove('bi-hl-yellow', 'bi-hl-green', 'bi-hl-blue', 'bi-hl-pink');
      if(S.hl[k]) sp.classList.add('bi-hl-' + S.hl[k].c);
      sp.querySelectorAll('.bi-nmark,.bi-vpin').forEach(e => e.remove());
      if(S.notes['V:' + k]) sp.insertAdjacentHTML('beforeend', '<span class="bi-nmark" title="You have a note on this verse" aria-label="Has a note">&#9998;</span>');
    });
    /* places: verse pins (by reference or by place name) + chapter chips */
    const chapterPins = new Map();
    T.querySelectorAll('.rd-v').forEach(sp => {
      const v = +sp.dataset.v; const txt = sp.textContent;
      const hits = pinsForVerse(code, ch, v); pinsInText(txt).forEach(x => { if(!hits.includes(x)) hits.push(x); });
      hits.slice(0, 2).forEach(x => { chapterPins.set(x.id, x); sp.insertAdjacentHTML('beforeend', `<button type="button" class="bi-vpin" data-pin="${esc(x.id)}" aria-label="Show ${esc(x.name)} on the map" title="${esc(x.name)}">&#128205;</button>`); });
      hits.slice(2).forEach(x => chapterPins.set(x.id, x));
    });
    pinsForChapter(code, ch).forEach(x => { if(!chapterPins.has(x.id)) chapterPins.set(x.id, x); });
    const topEl = $('rd-top'); let pl = $('bi-places'); if(pl) pl.remove(); { const og = $('bi-places-tg'); if(og) og.remove(); }
    if(chapterPins.size && topEl){
      /* bj: one chip per place name, collapsed by default so the verses stay first */
      const seen = new Set(); const list = [];
      chapterPins.forEach(x => { const nm = x.name.split(/\s+[\u2014(]/)[0].trim(); const k = nm.toLowerCase(); if(seen.has(k)) return; seen.add(k); list.push([x, nm]); });
      const shown = list.slice(0, 12);
      let row = topEl.querySelector('.rd-toprow'); if(!row){ row = document.createElement('div'); row.className = 'rd-toprow'; topEl.insertBefore(row, topEl.firstChild); }
      const tg = document.createElement('button'); tg.type = 'button'; tg.id = 'bi-places-tg'; tg.className = 'bi-chip bi-places-tg';
      tg.setAttribute('aria-controls', 'bi-places'); tg.setAttribute('aria-expanded', PLACES_OPEN ? 'true' : 'false');
      tg.setAttribute('aria-label', 'Places in this chapter (' + shown.length + ')'); tg.title = 'Places in this chapter';
      tg.innerHTML = `<span aria-hidden="true">&#128205;</span> Places<span class="bi-places-lw"> in this chapter</span> (${shown.length}) <span class="bi-places-car" aria-hidden="true">&#9656;</span>`;
      row.appendChild(tg);
      pl = document.createElement('div'); pl.id = 'bi-places'; pl.className = 'bi-places'; pl.setAttribute('role', 'group'); pl.setAttribute('aria-label', 'Places in this chapter'); pl.hidden = !PLACES_OPEN;
      pl.innerHTML = shown.map(([x, nm]) => `<button type="button" class="bi-chip" data-pin="${esc(x.id)}" title="${esc(x.name)}">&#128205; ${esc(nm)}</button>`).join('');
      row.insertAdjacentElement('afterend', pl);
      tg.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); PLACES_OPEN = !PLACES_OPEN; pl.hidden = !PLACES_OPEN; tg.setAttribute('aria-expanded', PLACES_OPEN ? 'true' : 'false'); });
    }
    /* audio link-out */
    const foot = $('rd-foot');
    if(foot && !foot.querySelector('.bi-audio')){
      const i = BOOKS && BOOKS[code] ? BOOKS[code].i : -1;
      if(i >= 0 && i < 66 && !BOOKS[code].deut) foot.insertAdjacentHTML('beforeend', `<p class="bi-audio"><a href="https://ebible.org/eng-web/audio/${AUDIO[i]}/" target="_blank" rel="noopener">&#128266; Listen to ${esc(bname(code))} ${ch} (World English Bible audio, public domain, eBible.org) <span aria-hidden="true">&#8599;</span></a></p>`);
    }
    if(SEL && (SEL.code !== code || SEL.ch !== ch)) closeTools();
    else if(SEL){ const sp = $('rdv-' + SEL.v); if(sp) sp.classList.add('bi-sel'); }
  }
  new MutationObserver(() => { decorate(); }).observe($('rd-text'), {childList:true});
  /* verse selection */
  let SEL = null;
  function closeTools(){ SEL = null; tools.hidden = true; tools.innerHTML = ''; R.querySelectorAll('.rd-v.bi-sel').forEach(e => e.classList.remove('bi-sel')); }
  function selectVerse(v, mode, extra){
    const st = RD.state; SEL = {code:st.code, ch:st.ch, v}; const k = st.code + '.' + st.ch + '.' + v; const label = vlabel(st.code, st.ch, v);
    R.querySelectorAll('.rd-v.bi-sel').forEach(e => e.classList.remove('bi-sel')); const sp = $('rdv-' + v); if(sp) sp.classList.add('bi-sel');
    const hl = S.hl[k] && S.hl[k].c;
    tools.innerHTML = `<div class="bi-vt-head"><b id="bi-vt-label">${esc(label)}</b><button type="button" class="bi-btn" id="bi-vt-close" aria-label="Close verse tools">&#215;</button></div>
      <div class="bi-vt-row" role="group" aria-label="Highlight">${['yellow', 'green', 'blue', 'pink'].map(c => `<button type="button" class="bi-btn bi-sw bi-sw-${c}" data-hl="${c}" aria-label="Highlight ${c}" aria-pressed="${hl === c}"></button>`).join('')}<button type="button" class="bi-btn" data-hl="" aria-label="Remove highlight"${hl ? '' : ' disabled'}>&#10005;</button></div>
      <div class="bi-vt-row"><button type="button" class="bi-btn" data-t="note">&#9998; Note</button><button type="button" class="bi-btn" data-t="xref" aria-pressed="${mode === 'xref'}">Related</button><button type="button" class="bi-btn" data-t="words"${showingKJV() ? '' : ' title="Switch to KJV for Strong\u2019s words"'}>Words</button><button type="button" class="bi-btn" data-t="places">Places</button><button type="button" class="bi-btn" data-t="link">&#128279; Link</button></div>
      <div class="bi-vt-body" id="bi-vt-body"></div>`;
    tools.hidden = false;
    if(mode === 'strong') showStrong(extra); else if(mode === 'words') showWords(v); else if(mode === 'places') showPlaces(v); else showXref(v);
  }
  tools.addEventListener('click', e => {
    const b = e.target.closest('button, a'); if(!b || !SEL) return;
    const k = SEL.code + '.' + SEL.ch + '.' + SEL.v; const label = vlabel(SEL.code, SEL.ch, SEL.v);
    if(b.id === 'bi-vt-close'){ closeTools(); return; }
    if(b.dataset.hl !== undefined){ if(b.dataset.hl) S.hl[k] = {c:b.dataset.hl, label, ts:Date.now()}; else delete S.hl[k]; save(); const v = SEL.v; decorate().then(() => selectVerse(v, 'xref')); toast(b.dataset.hl ? 'Highlighted ' + label : 'Highlight removed'); return; }
    if(b.dataset.t === 'note'){ noteEditor('V:' + k, label, () => { const v = SEL && SEL.v; decorate().then(() => v && selectVerse(v, 'xref')); }); return; }
    if(b.dataset.t === 'xref'){ showXref(SEL.v); return; }
    if(b.dataset.t === 'words'){ showWords(SEL.v); return; }
    if(b.dataset.t === 'places'){ showPlaces(SEL.v); return; }
    if(b.dataset.t === 'link'){ shareLink(label + ' — DigIntoScripture', linkFor('ref', label)); return; }
    if(b.dataset.ref){ e.preventDefault(); RD.open(b.dataset.ref, {quiet:true}); return; }
    if(b.dataset.s){ showStrong(b.dataset.s); return; }
    if(b.dataset.pin){ flyToPin(byId(b.dataset.pin)); return; }
    if(b.dataset.more){ const box = $('bi-occ'); if(box) box.innerHTML = occHtml(box.dataset.o, 400); return; }
  });
  R.addEventListener('click', e => {
    const vp = e.target.closest('.bi-vpin, .bi-places [data-pin]'); if(vp){ e.preventDefault(); e.stopPropagation(); flyToPin(byId(vp.dataset.pin)); return; }
    const w = e.target.closest('#rd-text .bi-w'); const sp = e.target.closest('#rd-text .rd-v');
    if(w && sp){ selectVerse(+sp.dataset.v, 'strong', w.dataset.s); return; }
    if(sp && !e.target.closest('a,button')){ if(SEL && SEL.v === +sp.dataset.v && SEL.code === RD.state.code){ closeTools(); return; } selectVerse(+sp.dataset.v, 'xref'); }
  });
  function body(){ return $('bi-vt-body'); }
  async function showXref(v){
    const b = body(); if(!b) return; b.innerHTML = '<p class="muted">Loading related verses\u2026</p>'; setPressed('xref');
    try {
      const d = await getJSON('./bible/xref/' + SEL.code + '.json'); const list = (d[SEL.ch + ':' + v] || '').split(' ').filter(Boolean);
      b.innerHTML = list.length ? `<p class="bi-vt-h">Related verses</p><div class="bi-refs">${list.map(t => { const l = xrefLabel(t); return `<button type="button" class="bi-chip" data-ref="${esc(l)}">${esc(l)}</button>`; }).join('')}</div><p class="bi-credit">Cross-references: OpenBible.info (CC BY), drawn from the Treasury of Scripture Knowledge and other sources.</p>` : '<p class="muted">No related verses listed for this verse.</p>';
    } catch(e){ b.innerHTML = '<p class="muted">Related verses for this book are not saved on this device yet. Connect once to keep them for offline use.</p>'; }
  }
  async function showWords(v){
    const b = body(); if(!b) return; setPressed('words');
    if(!showingKJV()){ b.innerHTML = '<p class="muted">Strong\u2019s words come with the KJV text. <button type="button" class="bi-btn" id="bi-to-kjv">Switch to KJV</button></p>'; $('bi-to-kjv').onclick = () => { const x = R.querySelector('.rd-vers [data-ver="kjv"]'); const keep = SEL && SEL.v; if(x) x.click(); setTimeout(() => keep && selectVerse(keep, 'words'), 700); }; return; }
    try {
      const d = await getJSON('./bible/kjv-s/' + SEL.code + '.json'); const t = (d.c[SEL.ch - 1] || [])[v - 1] || '';
      const ws = []; t.replace(/\{([^|}]*)\|([HG]\d+)\}/g, (m, w, s) => { ws.push([w, s]); return m; });
      b.innerHTML = ws.length ? `<p class="bi-vt-h">Words in this verse (tap one)</p><div class="bi-refs">${ws.map(([w, s]) => `<button type="button" class="bi-chip" data-s="${s}">${esc(w)} <span class="muted">${s}</span></button>`).join('')}</div>` : '<p class="muted">No Strong\u2019s numbers in this verse.</p>';
    } catch(e){ b.innerHTML = '<p class="muted">Not saved on this device yet. Connect once to keep it for offline use.</p>'; }
  }
  function showPlaces(v){
    const b = body(); if(!b) return; setPressed('places');
    const sp = $('rdv-' + v); const hits = pinsForVerse(SEL.code, SEL.ch, v); pinsInText(sp ? sp.textContent : '').forEach(x => { if(!hits.includes(x)) hits.push(x); });
    b.innerHTML = hits.length ? `<p class="bi-vt-h">Places on the map</p><div class="bi-refs">${hits.slice(0, 10).map(x => `<button type="button" class="bi-chip" data-pin="${esc(x.id)}">&#128205; ${esc(x.name)}</button>`).join('')}</div>` : '<p class="muted">No mapped place in this verse.</p>';
  }
  function setPressed(t){ tools.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x.dataset.t === t ? 'true' : 'false')); }
  function occHtml(o, max){ const list = String(o || '').split(' ').filter(Boolean); const show = list.slice(0, max); return show.map(t => { const l = xrefLabel(t); return `<button type="button" class="bi-chip" data-ref="${esc(l)}">${esc(l)}</button>`; }).join('') + (list.length > show.length ? `<button type="button" class="bi-btn" data-more="1">Show more (${list.length - show.length})</button>` : ''); }
  async function showStrong(s){
    const b = body(); if(!b) return; b.innerHTML = '<p class="muted">Loading\u2026</p>';
    const n = parseInt(s.slice(1), 10); const bucket = s[0] + Math.floor(n / 100);
    try {
      const d = await getJSON('./bible/strongs/' + bucket + '.json'); const e = d[s[0] + n];
      if(!e){ b.innerHTML = '<p class="muted">No entry for ' + esc(s) + '.</p>'; return; }
      const he = s[0] === 'H';
      b.innerHTML = `<div class="bi-strong" id="bi-strong" data-s="${esc(s)}"><p class="bi-vt-h">${he ? 'Hebrew' : 'Greek'} \u00b7 Strong\u2019s ${esc(s)}</p>
        <p class="bi-lemma"><span lang="${he ? 'he' : 'grc'}" dir="${he ? 'rtl' : 'ltr'}">${esc(e.lemma || '')}</span> <span class="muted">${esc(e.xlit || e.translit || '')}${e.pron ? ' \u00b7 ' + esc(e.pron) : ''}</span></p>
        ${e.strongs_def ? `<p><b>Meaning:</b> ${esc(String(e.strongs_def).trim())}</p>` : ''}${e.kjv_def ? `<p><b>KJV renders it:</b> ${esc(e.kjv_def)}</p>` : ''}${e.derivation ? `<p class="muted">${esc(e.derivation)}</p>` : ''}
        <p class="bi-vt-h">Used in ${e.n} KJV verse${e.n === 1 ? '' : 's'}</p><div class="bi-refs" id="bi-occ" data-o="${esc(e.o)}">${occHtml(e.o, 40)}</div>
        <p class="bi-credit">Strong\u2019s dictionary (public domain); data by Open Scriptures (CC BY-SA). Numbers from the eBible.org KJV.</p></div>`;
    } catch(x){ b.innerHTML = '<p class="muted">This word list is not saved on this device yet. Connect once to keep it for offline use.</p>'; }
  }

  /* ---------- views ---------- */
  const FEATURED = ['MEG-01', 'JER-01', 'LAC-01', 'JER-NT-01', 'CAP-01', 'EPH-01'];
  const PLANS = [
    {id:'exodus', title:'Out of Egypt', blurb:'From Egypt to the Jordan in 7 readings.', days:['Exodus 1-2', 'Exodus 12-14', 'Exodus 15-17', 'Exodus 19-20', 'Numbers 13-14', 'Numbers 20-21', 'Joshua 3-6']},
    {id:'jesus', title:'Where Jesus walked', blurb:'The life of Jesus place by place in 10 readings.', days:['Luke 1-2', 'Matthew 2-3', 'Luke 4-5', 'John 2-4', 'Mark 4-6', 'Matthew 16-17', 'John 11-12', 'Luke 19', 'Matthew 26-27', 'Luke 24']},
    {id:'paul', title:'Paul\u2019s journeys', blurb:'Acts on the map in 8 readings.', days:['Acts 9', 'Acts 13-14', 'Acts 15-16', 'Acts 17-18', 'Acts 19-20', 'Acts 21-23', 'Acts 27', 'Acts 28']}
  ];
  function dayChapters(lbl){ const m = /^(.+?) (\d+)(?:-(\d+))?$/.exec(lbl); if(!m) return null; const r = RD.parseRef(m[1] + ' ' + m[2]); if(!r) return null; const a = +m[2], b = m[3] ? +m[3] : a; const out = []; for(let c = a; c <= b; c++) out.push(c); return {code:r.code, chs:out, first:m[1] + ' ' + a}; }
  async function dayPins(lbl){
    const d = dayChapters(lbl); if(!d) return [];
    const found = new Map(); d.chs.forEach(c => pinsForChapter(d.code, c).forEach(x => found.set(x.id, x)));
    try { const bk = await RD.getBook('web', d.code); d.chs.forEach(c => pinsInText((bk.c[c - 1] || []).join(' ')).forEach(x => found.set(x.id, x))); } catch(e){}
    return Array.from(found.values());
  }
  function showPinsOnMap(list){
    clearMarks(); if(!list.length){ toast('No mapped places for this reading yet.'); return; }
    mapMarks = L.layerGroup(list.map(x => L.circleMarker([x.lat, x.lon], {radius:14, color:'#fbbf24', weight:3, fillOpacity:0.15}).bindTooltip(x.name).on('click', () => window.openSiteById(x.id))));
    mapMarks.addTo(map); list.forEach(x => { try { discoverEnsureLayerOn(x.kind, x.p); } catch(e){} });
    try { map.fitBounds(L.latLngBounds(list.map(x => [x.lat, x.lon])).pad(0.3), {maxZoom:9}); } catch(e){}
    leaveSheetOnPhone(); toast(list.length + ' place' + (list.length === 1 ? '' : 's') + ' marked in gold');
  }
  const planState = id => (S.plans[id] = S.plans[id] || {done:[]});
  function nextDay(pl){ const st = S.plans[pl.id]; if(!st) return null; const i = pl.days.findIndex((d, k) => !st.done.includes(k)); return i < 0 ? null : i; }
  function noteItems(){
    const out = [];
    Object.entries(S.notes).forEach(([k, n]) => out.push({k, kind:k[0] === 'P' ? 'pin' : 'verse', label:n.label, t:n.t, ts:n.ts || 0}));
    Object.entries(S.hl).forEach(([k, h]) => { if(!S.notes['V:' + k]) out.push({k:'V:' + k, kind:'verse', label:h.label, hl:h.c, ts:h.ts || 0}); else { const it = out.find(o => o.k === 'V:' + k); if(it) it.hl = h.c; } });
    return out.sort((a, b) => b.ts - a.ts);
  }
  function openItem(k){
    if(k[0] === 'P'){ closeView(); window.openSiteById(k.slice(2)); return; }
    const m = /^V:([1-3]?[A-Z0-9]+)\.(\d+)\.(\d+)$/.exec(k); if(!m) return; leaveSheetOnPhone(); RD.open(vlabel(m[1], +m[2], +m[3]));
  }
  const VIEWS = {
    home:{title:'Home', render(el){
      const ps = pins(); const feat = FEATURED.map(id => ps.find(x => x.id === id)).filter(Boolean);
      const lt = S.lastTour && (typeof findDiscoverPath === 'function') ? findDiscoverPath(S.lastTour) : null;
      const active = PLANS.filter(p => S.plans[p.id] && nextDay(p) != null);
      const notes = noteItems().slice(0, 3);
      const recent = (S.recent || []).map(id => ps.find(x => x.id === id)).filter(Boolean).slice(0, 4);
      el.innerHTML = `<p class="bi-lead">Bible places, what archaeology found there, and the Scripture they connect to.</p>
        <div class="bi-grid">
          ${lt ? `<div class="bi-card"><h3>Continue tour</h3><p>${esc(lt.title || lt.id)}</p><button type="button" class="bi-btn bi-primary" data-go="tour" data-id="${esc(lt.id)}">Continue</button></div>` : `<div class="bi-card"><h3>Guided tours</h3><p>Walk the map stop by stop with Scripture.</p><button type="button" class="bi-btn bi-primary" data-go="tours">Browse tours</button></div>`}
          ${active.length ? active.map(p => { const i = nextDay(p); return `<div class="bi-card"><h3>Today\u2019s reading</h3><p>${esc(p.title)} \u00b7 Day ${i + 1}: <b>${esc(p.days[i])}</b></p><button type="button" class="bi-btn bi-primary" data-go="read" data-ref="${esc(dayChapters(p.days[i]).first)}">Read</button> <button type="button" class="bi-btn" data-go="plans">Plans</button></div>`; }).join('') : `<div class="bi-card"><h3>Reading plans</h3><p>Short plans whose readings light up on the map.</p><button type="button" class="bi-btn bi-primary" data-go="plans">See plans</button></div>`}
        </div>
        <h3 class="bi-h">Featured digs</h3><div class="bi-refs">${feat.map(x => `<button type="button" class="bi-chip" data-pin="${esc(x.id)}">${esc(x.name.split(/\s+\(/)[0])}</button>`).join('')}</div>
        ${recent.length ? `<h3 class="bi-h">Recently opened</h3><div class="bi-refs">${recent.map(x => `<button type="button" class="bi-chip" data-pin="${esc(x.id)}">${esc(x.name.split(/\s+\(/)[0])}</button>`).join('')}</div>` : ''}
        <h3 class="bi-h">Recent notes</h3>${notes.length ? '<ul class="bi-list">' + notes.map(n => `<li><button type="button" class="bi-link" data-item="${esc(n.k)}">${esc(n.label)}</button>${n.t ? ' <span class="muted">' + esc(n.t.slice(0, 80)) + '</span>' : ''}</li>`).join('') + '</ul>' : '<p class="muted">No notes yet. Tap a verse in the reader, or use Note on a pin.</p>'}
        <div class="bi-row bi-wrap"><button type="button" class="bi-btn" data-go="timeline">Timeline</button><button type="button" class="bi-btn" data-go="notes">My notes</button><button type="button" class="bi-btn" data-go="more">About</button>${installEvt ? '<button type="button" class="bi-btn" data-go="install">Install app</button>' : ''}</div>`;
    }},
    notes:{title:'My notes', render(el){
      const items = noteItems();
      el.innerHTML = `<p class="muted">Notes and highlights are saved on this device only. Clearing your browser data deletes them, so export a copy now and then.</p>
        <div class="bi-row bi-wrap"><button type="button" class="bi-btn" id="bi-export">Export (.json)</button><label class="bi-btn bi-file">Import<input type="file" id="bi-import" accept="application/json,.json"></label></div>
        ${items.length ? '<ul class="bi-list bi-notes">' + items.map(n => `<li>${n.hl ? `<span class="bi-dot bi-sw-${esc(n.hl)}" aria-label="${esc(n.hl)} highlight"></span>` : ''}<button type="button" class="bi-link" data-item="${esc(n.k)}">${esc(n.label)}</button> <span class="muted">${n.kind === 'pin' ? 'Pin' : 'Verse'} \u00b7 ${new Date(n.ts).toLocaleDateString()}</span>${n.t ? `<p>${esc(n.t)}</p>` : ''}<button type="button" class="bi-btn bi-small" data-del="${esc(n.k)}" aria-label="Delete ${esc(n.label)}">Delete</button></li>`).join('') + '</ul>' : '<p class="muted">Nothing saved yet. In the reader, tap a verse to highlight it or add a note. On a pin, use Note.</p>'}`;
      $('bi-export').onclick = () => { const blob = new Blob([JSON.stringify({app:'DigIntoScripture', kind:'notes', version:1, exported:new Date().toISOString(), notes:S.notes, hl:S.hl, plans:S.plans}, null, 1)], {type:'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'digintoscripture-notes-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); window.__biLastExport = blob.size; toast('Exported ' + items.length + ' items'); };
      $('bi-import').onchange = e => { const f = e.target.files[0]; if(!f) return; const r = new FileReader(); r.onload = () => { const n = importData(r.result); toast(n < 0 ? 'That file is not a DigIntoScripture notes export.' : 'Imported ' + n + ' items'); openView('notes'); decorate(); }; r.readAsText(f); };
    }},
    timeline:{title:'Timeline', render(el){
      const ORDER = [['Neolithic / Chalcolithic', 'Earliest towns (before the Bronze Age)'], ['Bronze Age', 'c. 3300\u20131200 BC'], ['Exodus / Wilderness', 'date debated (15th or 13th century BC)'], ['Iron Age', 'c. 1200\u2013539 BC'], ['Persian / Hellenistic', '539\u201363 BC'], ['New Testament era', 'c. 4 BC \u2013 AD 100'], ['Roman / Byzantine', '63 BC \u2013 AD 640'], ['Other / multi-period unspecified', 'several periods']];
      const EV = {'Bronze Age':[['Abraham\u2019s journey', 'traditional date c. 2000 BC (debated)', 'Genesis 11:31-12:9', 'tog-ev-abraham']],
        'Exodus / Wilderness':[['The Exodus', 'date debated', 'Exodus 12:37-14:31', 'tog-ev-exodus-main']],
        'Iron Age':[['Fall of Samaria; Israel deported to Assyria', '722 BC', '2 Kings 17:5-6', 'tog-ev-assyrian'], ['Sennacherib\u2019s campaign against Judah', '701 BC', '2 Kings 18:13-16', 'tog-emp-701'], ['Fall of Jerusalem; exile to Babylon', '586 BC', '2 Kings 25:8-11', 'tog-ev-babylon']],
        'Persian / Hellenistic':[['Return from exile under Cyrus', 'c. 538 BC', 'Ezra 1:1-4', 'tog-ev-return']],
        'New Testament era':[['Holy Family flees to Egypt', 'c. 5\u20134 BC', 'Matthew 2:13-15', 'tog-ev-holy-family'], ['Passion Week in Jerusalem', 'c. AD 30\u201333', 'Luke 19:28-24:53', 'tog-ev-passion'], ['The Roman world, c. AD 30', 'empire snapshot', 'Luke 2:1', 'tog-emp-30']],
        'Roman / Byzantine':[['First Council of Nicaea', 'AD 325', null, null, 'NIC-01']]};
      const st = eraState(); const ps = pins();
      el.innerHTML = `<p class="muted">Sites and events in date order. Dates are the usual archaeological ranges; some are debated. The era checkboxes here are the same as the map\u2019s Era filter.</p>
        <div class="bi-row bi-wrap" role="group" aria-label="Era filter">${st.all.map(e => `<label class="bi-erachk"><input type="checkbox" data-era="${esc(e)}"${st.sel.includes(e) ? ' checked' : ''}> ${esc(e)}</label>`).join('')}</div>` +
        ORDER.filter(([e]) => st.all.includes(e) || EV[e]).map(([e, when]) => {
          const on = st.sel.includes(e) || !st.all.includes(e); if(!on) return `<section class="bi-era bi-off"><h3>${esc(e)} <span class="muted">\u00b7 ${esc(when)} \u00b7 hidden by the Era filter</span></h3></section>`;
          const list = ps.filter(x => x.eras.includes(e)).sort((a, b) => a.name.localeCompare(b.name));
          const evs = (EV[e] || []).map(([t, d, ref, tog, pin]) => `<li class="bi-ev"><b>${esc(t)}</b> <span class="muted">${esc(d)}</span> ${ref ? `<button type="button" class="bi-chip" data-ref="${esc(ref)}">${esc(ref)}</button>` : ''}${tog ? `<button type="button" class="bi-chip" data-tog="${esc(tog)}">Show on map</button>` : ''}${pin ? `<button type="button" class="bi-chip" data-pin="${esc(pin)}">Open pin</button>` : ''}</li>`).join('');
          return `<section class="bi-era"><h3>${esc(e)} <span class="muted">\u00b7 ${esc(when)}</span></h3>${evs ? '<ul class="bi-list">' + evs + '</ul>' : ''}${list.length ? `<details><summary>${list.length} site${list.length === 1 ? '' : 's'}</summary><div class="bi-refs">${list.map(x => `<button type="button" class="bi-chip" data-pin="${esc(x.id)}">${esc(x.name.split(/\s+\(/)[0])}</button>`).join('')}</div></details>` : ''}</section>`;
        }).join('');
      el.querySelectorAll('input[data-era]').forEach(i => i.addEventListener('change', () => { const box = document.getElementById(eraSlug(i.dataset.era)); if(box){ box.checked = i.checked; box.dispatchEvent(new Event('change', {bubbles:true})); } }));
    }},
    plans:{title:'Reading plans', render(el){
      el.innerHTML = '<p class="muted">Short plans whose readings show their places on the map. Progress is saved on this device.</p>' + PLANS.map(p => {
        const st = S.plans[p.id]; const done = st ? st.done.length : 0; const pct = Math.round(done / p.days.length * 100);
        return `<section class="bi-plan" data-plan="${p.id}"><h3>${esc(p.title)}</h3><p class="muted">${esc(p.blurb)}</p>
          <div class="bi-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${p.days.length}" aria-valuenow="${done}" aria-label="${esc(p.title)} progress"><span style="width:${pct}%"></span></div><p class="muted">${done} of ${p.days.length} days</p>
          ${st ? '<ol class="bi-days">' + p.days.map((d, i) => `<li><label class="bi-daychk"><input type="checkbox" data-plan="${p.id}" data-day="${i}"${st.done.includes(i) ? ' checked' : ''}> Day ${i + 1}</label> <button type="button" class="bi-chip" data-go="read" data-ref="${esc(dayChapters(d).first)}">${esc(d)}</button><button type="button" class="bi-chip" data-places="${esc(d)}">Places on map</button></li>`).join('') + '</ol>' + `<button type="button" class="bi-btn bi-small" data-reset="${p.id}">Reset plan</button>` : `<button type="button" class="bi-btn bi-primary" data-start="${p.id}">Start plan</button>`}</section>`;
      }).join('');
      el.querySelectorAll('input[data-day]').forEach(i => i.addEventListener('change', () => { const st = planState(i.dataset.plan); const d = +i.dataset.day; st.done = st.done.filter(x => x !== d); if(i.checked) st.done.push(d); save(); openView('plans'); }));
    }},
    more:{title:'More', render(el){
      const credits = ($('bg2-credits') || {}).innerHTML || '';
      el.innerHTML = `<div class="bi-more-links" role="list">
          <button type="button" class="bi-more-item" data-go="home">&#8962; Study home <span aria-hidden="true">›</span></button>
          <button type="button" class="bi-more-item" data-go="timeline">&#8987; Timeline <span aria-hidden="true">›</span></button>
          <button type="button" class="bi-more-item" data-go="plans">&#128214; Reading plans <span aria-hidden="true">›</span></button>
          <button type="button" class="bi-more-item" data-go="era">&#9201; Era filter <span aria-hidden="true">›</span></button>
          <button type="button" class="bi-more-item" data-go="mission">Mission trips list <span aria-hidden="true">›</span></button>
          <button type="button" class="bi-more-item" data-go="directions">&#10148; Directions list <span aria-hidden="true">›</span></button>
          <button type="button" class="bi-more-item" data-go="quickstart">Quick start <span aria-hidden="true">›</span></button>
          <button type="button" class="bi-more-item" data-go="welcome">About card and helpful hints <span aria-hidden="true">›</span></button>
        </div>
        <h3 class="bi-h" id="bi-more-about">About</h3><p>DigIntoScripture maps the places of the Bible and what archaeology has found there. Tap a pin to see the dig, the finds, how strong the evidence is, and the Scripture it connects to. Pin details show verse references; tap one to read it.</p>
        <h3 class="bi-h">How to use it</h3><ul class="bi-list"><li><b>Search</b> finds places by modern or ancient names, and opens a Bible reference like \u201cJohn 3:16\u201d.</li><li><b>Layers</b> turns groups of pins on and off; the <b>Era filter</b> narrows them by time period.</li><li><b>Reader</b>: tap a verse to highlight it, add a note, see related verses, or the places it names. In KJV, turn on Strong\u2019s and tap a word.</li><li><b>Discover</b> tours and <b>Plans</b> walk the map with Scripture.</li></ul>
        <h3 class="bi-h" id="bi-more-theme">Theme</h3><div class="bi-row" role="radiogroup" aria-label="Theme">${THEMES.map(t => `<label class="bi-erachk"><input type="radio" name="bi-theme" value="${t}"${themePref() === t ? ' checked' : ''}> ${t === 'system' ? 'Match system' : t[0].toUpperCase() + t.slice(1)}</label>`).join('')}</div>
        <h3 class="bi-h">Install</h3><p>${standalone() ? 'Installed on this device.' : (installEvt ? '<button type="button" class="bi-btn bi-primary" data-go="install">Install DigIntoScripture</button>' : 'On iPhone or iPad: tap Share, then \u201cAdd to Home Screen\u201d. On Android or desktop Chrome/Edge: use the browser menu, then \u201cInstall app\u201d.')} After the first visit the map, data and any book you open work offline.</p>
        <h3 class="bi-h" id="bi-more-privacy">Privacy</h3><p>No account and no sign-in. Notes, highlights, reading-plan progress and settings stay in this browser on this device; the app does not send them anywhere. Links to other sites open in a new tab and follow those sites\u2019 own rules.</p>
        <h3 class="bi-h" id="bi-more-feedback">Feedback</h3><p>Contact us at <a href="mailto:support@digscripture.com">support@digscripture.com</a>. Found a wrong pin, a broken link, or have an idea? <a href="https://github.com/omarcrodri/digintoscripture/issues/new" target="_blank" rel="noopener">Send feedback on GitHub <span aria-hidden="true">&#8599;</span></a> (needs a free GitHub account). Please do not include personal details.</p>
        <h3 class="bi-h" id="bi-more-credits">Credits: Bible text and study data</h3><p class="muted">World English Bible and King James Version (public domain) via eBible.org. Legacy Standard Bible: link-out to read.lsbible.org only; no LSB text is stored in the app. Strong\u2019s numbers in the KJV: eBible.org (public domain). Strong\u2019s Hebrew and Greek dictionaries: James Strong (public domain), data by Open Scriptures (CC BY-SA). Cross-references: OpenBible.info (CC BY). Audio: World English Bible recordings on eBible.org (public domain), link-out only.</p>
        ${credits ? '<h3 class="bi-h">Maps and place names</h3><div class="muted bi-credits">' + credits + '</div>' : ''}
        <p class="muted">Build ${esc((document.querySelector('.brand-kicker') || {}).textContent || '').replace(/^.*build\s*/, '')}</p>`;
      el.querySelectorAll('input[name="bi-theme"]').forEach(r => r.addEventListener('change', () => setTheme(r.value)));
    }}
  };
  function importData(txt){
    let o; try { o = JSON.parse(txt); } catch(e){ return -1; } if(!o || o.app !== 'DigIntoScripture' || typeof o.notes !== 'object') return -1;
    let n = 0; const take = (src, dst) => Object.entries(src || {}).forEach(([k, v]) => { if(!v || typeof v !== 'object') return; if(!dst[k] || (v.ts || 0) >= (dst[k].ts || 0)){ dst[k] = v; n++; } });
    take(o.notes, S.notes); take(o.hl, S.hl); Object.entries(o.plans || {}).forEach(([k, v]) => { if(v && Array.isArray(v.done)){ const st = planState(k); st.done = Array.from(new Set(st.done.concat(v.done))).filter(x => typeof x === 'number'); } });
    save(); return n;
  }
  sheet.addEventListener('click', async e => {
    const b = e.target.closest('button, a'); if(!b) return;
    if(b.dataset.pin){ e.preventDefault(); closeView(); window.openSiteById(b.dataset.pin); return; }
    if(b.dataset.item){ openItem(b.dataset.item); return; }
    if(b.dataset.del){ const k = b.dataset.del; delete S.notes[k]; if(k[0] === 'V') delete S.hl[k.slice(2)]; save(); openView('notes'); decorate(); return; }
    if(b.dataset.ref){ leaveSheetOnPhone(); RD.open(b.dataset.ref); return; }
    if(b.dataset.tog){ const t = $(b.dataset.tog); if(t && !t.checked){ t.checked = true; t.dispatchEvent(new Event('change', {bubbles:true})); } leaveSheetOnPhone(); toast('Layer turned on'); return; }
    if(b.dataset.start){ planState(b.dataset.start); save(); openView('plans'); return; }
    if(b.dataset.reset){ delete S.plans[b.dataset.reset]; save(); openView('plans'); return; }
    if(b.dataset.places){ b.disabled = true; const list = await dayPins(b.dataset.places); b.disabled = false; window.__biLastPlanPins = list.map(x => x.id); showPinsOnMap(list); return; }
    const go = b.dataset.go;
    if(go === 'tours'){ closeView(); if(window.digOpenDiscoverTours) window.digOpenDiscoverTours(); }
    else if(go === 'tour'){ closeView(); startDiscoverPath(b.dataset.id); }
    else if(go === 'read'){ leaveSheetOnPhone(); RD.open(b.dataset.ref); }
    else if(go === 'install'){ $('bi-install-btn').click(); }
    else if(go === 'era'){ $('bi-era-btn').click(); }
    else if(go === 'mission'){ closeView(); const m = $('btn-mission'); if(m) m.click(); }
    else if(go === 'directions'){ closeView(); try { setDirectionsSheetOpen(true); } catch(err){} }
    else if(go === 'quickstart'){ closeView(); const q = $('onboarding-tip'); if(q){ q.hidden = false; q.classList.remove('hidden'); } }
    else if(go === 'welcome'){ closeView(); const h = $('btn-app-help'); if(h) h.click(); }
    else if(go && VIEWS[go]) openView(go);
  });
  map.on('click', () => { if(mapMarks && !VIEW) clearMarks(); });

  /* remember the last tour for Home */
  try { const _s = startDiscoverPath; startDiscoverPath = function(id){ S.lastTour = id; save(); return _s.apply(this, arguments); }; } catch(e){}

  /* ---------- better search: Scripture references + words in descriptions ---------- */
  (function(){
    const input = $('site-search-input'); const ul = $('site-search-results'); if(!input || !ul) return;
    const box = document.createElement('div'); box.id = 'bi-search-more'; box.hidden = true; box.className = 'bi-search-more'; box.setAttribute('aria-live', 'polite');
    ul.parentNode.insertBefore(box, ul.nextSibling);
    const fold = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let h = null;
    function run(){
      const q = input.value.trim(); if(q.length < 3){ box.hidden = true; box.innerHTML = ''; return; }
      let html = '';
      const r = /\d/.test(q) ? RD.parseRef(q) : null;
      if(r){
        html += `<button type="button" class="bi-sr" data-ref="${esc(r.label)}">&#128214; Read ${esc(r.label)}</button>`;
        pins().filter(x => x.refs.some(y => y.code === r.code && (y.ch === r.ch || y.hl.some(z => z[0] === r.ch)))).slice(0, 5).forEach(x => { html += `<button type="button" class="bi-sr" data-pin="${esc(x.id)}">&#128205; ${esc(x.name)} <span class="muted">cites ${esc(x.refs.find(y => y.code === r.code).label)}</span></button>`; });
      } else {
        const f = fold(q); const named = new Set(Array.from(ul.querySelectorAll('[data-id],[data-pin-id],li')).map(li => li.dataset.id || li.dataset.pinId || ''));
        const hits = pins().filter(x => !fold(x.name).includes(f) && !named.has(x.id) && fold([x.p.found, x.p.support, x.p.notes, x.p.location, x.p.summary, x.p.verses].filter(Boolean).join(' ')).includes(f)).slice(0, 6);
        if(hits.length) html += '<p class="bi-sr-h">In descriptions</p>' + hits.map(x => `<button type="button" class="bi-sr" data-pin="${esc(x.id)}">${esc(x.name)} <span class="muted">${esc(x.label)}</span></button>`).join('');
      }
      box.innerHTML = html; box.hidden = !html;
    }
    input.addEventListener('input', () => { clearTimeout(h); h = setTimeout(run, 120); });
    input.addEventListener('keydown', e => { if(e.key === 'Enter'){ const r = RD.parseRef(input.value.trim()); if(r && /\d/.test(input.value)){ e.preventDefault(); RD.open(r); box.hidden = true; } } });
    box.addEventListener('click', e => { const b = e.target.closest('.bi-sr'); if(!b) return; box.hidden = true; if(b.dataset.ref) RD.open(b.dataset.ref); else if(b.dataset.pin){ input.value = ''; ul.hidden = true; window.openSiteById(b.dataset.pin); } });
    document.addEventListener('click', e => { if(!e.target.closest('#site-search')) box.hidden = true; });
  })();

  /* ---------- deep links: #pin=ID  #tour=ID  #ref=John%203:16  #view=notes ---------- */
  function startupBusy(){ return Array.from(document.querySelectorAll('#app-splash, #app-welcome, #helpful-hints')).some(d => !d.hidden); }
  function whenClear(cb, tries){ tries = tries || 0; if(startupBusy() && tries < 600) return setTimeout(() => whenClear(cb, tries + 1), 300); cb(); }
  function routeHash(){
    const m = /^#(pin|tour|ref|view)=(.+)$/.exec(location.hash || ''); if(!m) return false;
    const k = m[1], v = decodeURIComponent(m[2]);
    if(k === 'pin'){ let n = 0; (function tryOpen(){ const hit = (typeof findSiteFeatureById === 'function') && findSiteFeatureById(v); if(hit){ window.openSiteById(v); window.__biDeep = {pin:v, ok:true}; } else if(n++ < 40) setTimeout(tryOpen, 250); else { window.__biDeep = {pin:v, ok:false}; toast('That pin was not found.'); } })(); }
    else if(k === 'tour'){ const go = () => { if(typeof findDiscoverPath === 'function' && findDiscoverPath(v)){ startDiscoverPath(v); window.__biDeep = {tour:v, ok:true}; } else { window.__biDeep = {tour:v, ok:false}; toast('That tour was not found.'); } }; if(typeof loadDiscoverPaths === 'function'){ Promise.resolve(loadDiscoverPaths()).then(go, go); } else go(); }
    else if(k === 'ref'){ window.__biDeep = {ref:v, ok:RD.open(v)}; }
    else if(k === 'view' && (VIEWS[v] || v === 'about')){ openView(v); window.__biDeep = {view:v, ok:true}; }
    return true;
  }
  window.addEventListener('hashchange', () => routeHash());
  if(/^#(pin|tour|ref|view)=/.test(location.hash || '')) setTimeout(() => whenClear(routeHash), 400);
  /* storyboard (1): one welcome card, then a clean map; Quick start lives under More */
  window.__digShowQuickStart = function(){};

  window.__biStudy = {get lastRef(){ const l = S.lastRef; if(!l) return 'Genesis 1'; const [c, n] = l.split(' '); return bname(c) + ' ' + n; }, toast, pins, byId, pinsForVerse, pinsForChapter, pinsInText, openView, closeView, decorate, selectVerse, importData, noteItems, get store(){ return S; }, reload(){ S = load(); }, shareImage, linkFor, dayPins, PLANS};
})();

