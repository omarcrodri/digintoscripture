/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* build 20261001-bn (bg2): offline mode, multilingual search terms, claims for built-in layers */
(function bg2Offline(){
  const pill = document.getElementById('bg2-offline');
  function upd(){ if(pill) pill.hidden = navigator.onLine !== false; }
  window.addEventListener('online', upd); window.addEventListener('offline', upd); upd();
  if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(err => console.warn('offline cache unavailable', err)); });
  }
})();
(function bg2SearchTerms(){
  /* Native-script and local names already in the data, plus app/search-terms.json (pin id -> [{lang, term}]). */
  const EXTRA = {}; const HIDDEN = {};
  const PLACE = {};
  window.__digHiddenTerms = function(p){ const s = p && p.id != null && HIDDEN[String(p.id)]; return s ? Array.from(s.entries()).map(([term, place]) => ({ term, place })) : []; };
  window.__digPlaceNames = function(p){ const s = p && p.id != null && PLACE[String(p.id)]; return s ? Array.from(s) : []; };
  const add = (id, term, lang) => { if(!id || !term) return; String(id).split(',').map(s => s.trim()).filter(Boolean).concat([String(id)]).forEach(k => { (EXTRA[k] = EXTRA[k] || []).push({ term: String(term), lang: lang || '' }); }); };
  window.__digNativeTerms = function(p){
    if(!p) return [];
    const out = [];
    ['strongs_lemma','name_native','name_he','name_ar','name_el','name_tr','native_name','original_form'].forEach(k => { const v = p[k]; if(typeof v === 'string' && v.trim()) out.push(v.trim()); });
    const id = p.id ? String(p.id) : '';
    (EXTRA[id] || []).forEach(x => out.push(x.term));
    return Array.from(new Set(out));
  };
  const j = (u) => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
  Promise.all([j('./name-history.json'), j('./biblical-place-strongs.json'), j('./search-terms.json')]).then(([nh, bps, st]) => {
    Object.entries((nh && nh.pins) || {}).forEach(([id, rec]) => {
      const e = rec && rec.etymology; if(!e) return;
      if(e.original_form) add(id, e.original_form, e.lang_code);
      /* primary transliteration only: text before the first ';' or '(' (e.g. 'Yerushalayim (written ...)' -> 'Yerushalayim') */
      String(e.transliteration || '').split(';')[0].split('(')[0].split('/').forEach(t => { t = t.trim(); if(t && t.length < 40) add(id, t, 'translit'); });
      (e.later_names || []).forEach(n => { const m = String(n).match(/^([^()]+?)\s*(\(|$)/); if(m && m[1].length < 60) m[1].split('/').forEach(x => add(id, x.trim(), 'later')); });
    });
    ['ot','nt'].forEach(t => Object.entries((bps && bps[t]) || {}).forEach(([id, rec]) => { if(rec && rec.lemma) add(id, rec.lemma, rec.lang === 'G' ? 'grc' : 'hbo'); }));
    Object.entries((st && st.pins) || {}).forEach(([id, arr]) => (Array.isArray(arr) ? arr : []).forEach(x => { if(x && x.term) add(id, x.term, x.lang); }));
    /* place-name search data (schema 2): aliases only, never shown as labels */
    ((st && st.places) || []).forEach(pl => { const terms = (pl.terms || []).map(t => t && t.term).filter(Boolean); (pl.pins || []).forEach(id => String(id).split(',').map(x => x.trim()).concat([String(id)]).forEach(k => { const a = HIDDEN[k] || (HIDDEN[k] = new Map()); terms.forEach(t => { if(!a.has(t)) a.set(t, pl.place || ''); }); if(pl.place) (PLACE[k] || (PLACE[k] = new Set())).add(pl.place); })); });
    if(typeof window.__digRebuildSiteSearch === 'function') window.__digRebuildSiteSearch();
    window.__bg2TermsReady = true;
  });
})();
(function bg2Claims(){
  /* Built-in layers are inlined without their claims; claims-index.json carries them (and a few fields the inline copy lacks). */
  const CONSTS = ["OT", "NT", "SG", "CH", "AP", "MIN", "TRADE", "EVENT_ROUTES", "PROPHETS", "MIRACLES", "WILDERNESS"];
  fetch('./claims-index.json').then(r => r.ok ? r.json() : null).then(ix => {
    if(!ix || !ix.layers) return;
    let n = 0;
    CONSTS.forEach(name => {
      let fc; try { fc = (0, eval)(name); } catch(e){ return; }
      const rows = ix.layers[name]; if(!fc || !rows) return;
      (fc.features || []).forEach(f => { const p = f && f.properties; const r = p && rows[p.id]; if(!r) return; Object.keys(r).forEach(k => { if(k === 'claims' || p[k] == null) { p[k] = r[k]; } }); n++; });
    });
    window.__bg2ClaimsMerged = n;
  }).catch(() => {});
})();
(function bg2Credits(){
  /* Credits for the place-name search data, shown in Layers -> Base Maps */
  const box = document.getElementById('ap-basemaps'); if(!box || document.getElementById('bg2-credits')) return;
  const d = document.createElement('div'); d.id = 'bg2-credits'; d.className = 'bg2-credits';
  d.innerHTML = '<h3>Place-name search data</h3><p class="muted">Search also matches local and historic place names (Hebrew, Arabic, Greek, Turkish and more). Name data: Pleiades (CC BY 3.0); GeoNames (CC BY 4.0); \u00a9 OpenStreetMap contributors (ODbL).</p>'+'<h3 id="bh-bible-credits">Bible text</h3><p class="muted">Reader text: World English Bible (public domain), via eBible.org; King James Version (public domain; Crown patent in UK). Legacy Standard Bible (LSB): links to read.lsbible.org only; no LSB text is stored in the app.</p>'+'<p class="muted" id="bi-study-credits">Strong’s numbers in the KJV: eBible.org KJV (public domain). Strong’s Hebrew and Greek dictionaries: James Strong (public domain), data by Open Scriptures (CC BY-SA). Cross-references: OpenBible.info (CC BY). Audio: World English Bible recordings on eBible.org (public domain), link-out only.</p>';
  box.appendChild(d);
})();
(function bg2AttrLift(){
  /* Keep the map credit line visible: when the story sheet peeks over the bottom of the map (phones), lift the bottom-right map controls above it. */
  const map = window._digMap; if(!map) return;
  const box = map.getContainer().querySelector('.leaflet-bottom.leaflet-right'); if(!box) return;
  const story = document.getElementById('story');
  function upd(){
    let lift = 0;
    if(story && !story.hidden){
      const r = story.getBoundingClientRect(), m = map.getContainer().getBoundingClientRect();
      const cover = m.bottom - r.top;
      if(r.width > 0 && r.left < m.right - 40 && cover > 0 && cover < m.height * 0.8) lift = Math.round(cover);
    }
    box.style.bottom = lift ? lift + 'px' : '';
  }
  let raf = 0; const q = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(upd); };
  if(story){
    new MutationObserver(q).observe(story, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    if(window.ResizeObserver) new ResizeObserver(q).observe(story);
    story.addEventListener('transitionend', q);
  }
  window.addEventListener('resize', q); q();
})();
