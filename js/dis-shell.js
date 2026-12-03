/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* DigIntoScripture app shell (build bi): App Storyboard items 1-8 (review 2026-11-01).
   Desktop (>= 900px): 72px icon rail, 400px left panel (search, filter chips, site card), map, reader on the right (unchanged).
   Phone: top search + Layers, filter chips, bottom tabs Map / Bible / Discover (raised gold fish) / Notes / More.
   Each piece is a flag in window.DIS_SHELL_FLAGS and an html class "dis-f-<flag>", so any one can be turned off in one place. */
(function disShell(){
  'use strict';
  const FLAGS = window.DIS_SHELL_FLAGS = Object.assign({rail:true, sidePanel:true, bottomTabs:true, chips:true, discoverOpensTours:true, typeScale:true, discoverLabel:true}, window.DIS_SHELL_FLAGS || {});
  const html = document.documentElement; const $ = id => document.getElementById(id);
  html.classList.add('dis-shell'); Object.keys(FLAGS).forEach(k => html.classList.toggle('dis-f-' + k, !!FLAGS[k]));
  const DESK = window.matchMedia('(min-width: 900px)');
  const B = () => window.__biStudy; const RD = () => window.disReader;
  const I = {
    map:'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M9 4l6 2 5-2v14l-5 2-6-2-5 2V6z M9 4v14 M15 6v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    layers:'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    book:'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    note:'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 3h10l4 4v14H5z M14 3v5h5 M8 13h8 M8 17h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    more:'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>',
    fish:'<svg viewBox="0 0 32 20" width="32" height="20" aria-hidden="true"><path d="M2 10C8 1 20 1 25 10 20 19 8 19 2 10zM25 10l6-7v14z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>'
  };
  /* ---------- actions ---------- */
  function closeStory(){ const st = $('story'); if(st && st.classList.contains('is-open')){ const c = st.querySelector('.story-close'); if(c) c.click(); } }
  function closeTours(){ try { if(typeof setDiscoverSheetOpen === 'function') setDiscoverSheetOpen(false); } catch(e){} }
  function closeTray(){ const t = $('layers-tray'); if(t && t.classList.contains('is-open')){ const b = $('btn-layers-tray'); if(b) b.click(); } }
  function openTours(){
    const inp = $('site-search-input'); if(inp && inp.value){ inp.value = ''; inp.dispatchEvent(new Event('input', {bubbles:true})); }
    const ul = $('site-search-results'); if(ul) ul.hidden = true;
    if(B()) B().closeView(); closeTray();
    if(!DESK.matches){ closeStory(); try { RD() && RD().state.open && RD().close(); } catch(e){} }
    if(typeof window.digOpenDiscoverTours === 'function') window.digOpenDiscoverTours();
    setActive('tours');
  }
  const ACT = {
    map(){ if(B()) B().closeView(); closeTours(); closeTray(); if(!DESK.matches){ closeStory(); try { RD() && RD().state.open && RD().close(); } catch(e){} } setActive('map'); },
    layers(){ if(B()) B().closeView(); closeTours(); const b = $('btn-layers-tray'); if(b) b.click(); setActive('layers'); },
    tours: openTours,
    bible(){ if(B()) B().closeView(); closeTours(); closeTray(); if(!DESK.matches) closeStory(); try { RD().open(B() ? B().lastRef : 'Genesis 1'); } catch(e){} setActive('bible'); },
    notes(){ closeTours(); closeTray(); if(B()) B().openView('notes'); setActive('notes'); },
    more(){ closeTours(); closeTray(); if(B()) B().openView('more'); setActive('more'); }
  };
  function setActive(k){ document.querySelectorAll('#dis-rail [data-go], #dis-tabs [data-go]').forEach(b => { if(b.dataset.go === k) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); }
  /* ---------- desktop rail ---------- */
  if(FLAGS.rail){
    const rail = document.createElement('nav'); rail.id = 'dis-rail'; rail.setAttribute('aria-label', 'Main');
    rail.innerHTML = '<div class="dis-logo" aria-hidden="true">DiS</div>'
      + [['map', 'Map', I.map], ['layers', 'Layers', I.layers], ['tours', 'Tours', I.fish], ['bible', 'Bible', I.book], ['notes', 'Notes', I.note]].map(([k, t, ic]) => `<button type="button" data-go="${k}">${ic}<span>${t}</span></button>`).join('')
      + '<div class="dis-spacer"></div>' + `<button type="button" data-go="more" id="dis-more-rail">${I.more}<span>More</span></button>`;
    document.body.appendChild(rail);
  }
  /* ---------- phone bottom tabs ---------- */
  if(FLAGS.bottomTabs){
    const tabs = document.createElement('nav'); tabs.id = 'dis-tabs'; tabs.setAttribute('aria-label', 'Main');
    tabs.innerHTML = `<button type="button" data-go="map">${I.map}<span>Map</span></button><button type="button" data-go="bible">${I.book}<span>Bible</span></button>`
      + `<button type="button" data-go="tours" class="dis-disc dis-discover" aria-label="Discover tours"><span class="dis-fish">${I.fish}</span><span>Discover</span></button>`
      + `<button type="button" data-go="notes">${I.note}<span>Notes</span></button><button type="button" data-go="more" id="dis-more-tab">${I.more}<span>More</span></button>`;
    document.body.appendChild(tabs);
  }
  /* ---------- desktop left panel + Discover button ---------- */
  if(FLAGS.sidePanel){
    const side = document.createElement('aside'); side.id = 'dis-side'; side.setAttribute('aria-label', 'Site details');
    side.innerHTML = '<div class="dis-side-empty" id="dis-side-empty"><h2>Pick a place</h2><p>Tap a pin on the map, or search above, to see the dig, the finds, how strong the evidence is, and the verses that go with it.</p><button type="button" class="bi-btn bi-primary" data-go="tours">Discover a tour</button></div>';
    document.body.appendChild(side);
    const fab = document.createElement('button'); fab.type = 'button'; fab.id = 'dis-fab'; fab.className = 'dis-discover'; fab.dataset.go = 'tours'; fab.innerHTML = I.fish + '<span>Discover a tour</span>';
    document.body.appendChild(fab);
  }
  /* ---------- filter chips (Mission Work is a chip now) ---------- */
  const CHIPS = [['tog-ot', 'OT digs', '#E8B04A'], ['tog-nt', 'NT digs', '#4CC38A'], ['tog-miracles', 'Miracles', null], ['tog-mission-work', 'Mission Work', null]];
  if(FLAGS.chips){
    const c = document.createElement('div'); c.id = 'dis-chips'; c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Quick filters');
    c.innerHTML = CHIPS.filter(([id]) => $(id)).map(([id, t, col]) => `<button type="button" class="dis-chip" data-tog="${id}" aria-pressed="false">${col ? `<i class="dis-dot" style="background:${col}"></i>` : ''}${t}</button>`).join('')
      + '<button type="button" class="dis-chip" id="dis-chip-era" data-act="era" aria-pressed="false">Era: all</button><button type="button" class="dis-chip" data-act="layers">+ More</button>';
    const hdr = document.querySelector('header'); (hdr || document.body).appendChild(c);
    c.addEventListener('click', e => { const b = e.target.closest('.dis-chip'); if(!b) return;
      if(b.dataset.tog){ const t = $(b.dataset.tog); if(t) t.click(); syncChips(); }
      else if(b.dataset.act === 'era'){ const x = $('bi-era-btn'); if(x) x.click(); }
      else if(b.dataset.act === 'layers'){ ACT.layers(); } });
  }
  function syncChips(){
    document.querySelectorAll('#dis-chips [data-tog]').forEach(b => { const t = $(b.dataset.tog); b.setAttribute('aria-pressed', t && t.checked ? 'true' : 'false'); });
    const el = $('bi-era-lbl'), ec = $('dis-chip-era'); if(el && ec){ ec.textContent = el.textContent || 'Era'; ec.setAttribute('aria-pressed', /\d/.test(el.textContent) ? 'true' : 'false'); }
  }
  document.addEventListener('change', e => { if(e.target && /^tog-|era-toggle/.test((e.target.id || '') + ' ' + (e.target.className || ''))) setTimeout(syncChips, 0); });
  document.addEventListener('click', e => { if(e.target && /^btn-(eras|layers)-/.test(e.target.id || '')) setTimeout(syncChips, 60); });
  /* ---------- nav clicks ---------- */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#dis-rail [data-go], #dis-tabs [data-go], #dis-side [data-go], #dis-fab'); if(!b) return; e.preventDefault(); const f = ACT[b.dataset.go]; if(f) f(); });
  /* ---------- storyboard 7: a tap on Discover opens the Tours sheet (no random jump) ---------- */
  if(FLAGS.discoverOpensTours){
    document.addEventListener('click', e => { const d = e.target.closest && e.target.closest('#btn-discover'); if(!d) return; e.preventDefault(); e.stopImmediatePropagation(); const sh = $('discover-sheet'); if(sh && sh.classList.contains('is-open')) closeTours(); else openTours(); }, true);
  }
  /* ---------- layout ---------- */
  function sideTop(){ const c = $('dis-chips'); if(!c || !DESK.matches) return; const r = c.getBoundingClientRect(); if(r.height) html.style.setProperty('--dis-side-top', Math.round(r.bottom + 12) + 'px'); }
  function layout(){
    html.classList.toggle('dis-desk', DESK.matches); html.classList.toggle('dis-mob', !DESK.matches);
    sideTop(); syncChips();
    setTimeout(() => { try { window._digMap && window._digMap.invalidateSize(); } catch(e){} sideTop(); }, 80);
  }
  if(DESK.addEventListener) DESK.addEventListener('change', layout); window.addEventListener('resize', () => { clearTimeout(layout._t); layout._t = setTimeout(layout, 120); });
  /* reader split changes the map width */
  new MutationObserver(() => { setTimeout(() => { try { window._digMap && window._digMap.invalidateSize(); } catch(e){} }, 60); }).observe(document.body, {attributes:true, attributeFilter:['class']});
  /* site card open/close: the desktop panel shows the card or the empty state */
  const story = $('story');
  if(story) new MutationObserver(() => { html.classList.toggle('dis-has-card', story.classList.contains('is-open') && !story.hidden); }).observe(story, {attributes:true, attributeFilter:['class', 'hidden']});
  layout(); setActive('map');
  window.__disShell = {FLAGS, ACT, openTours, layout, syncChips};
})();

