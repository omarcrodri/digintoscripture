/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* build 20261001-ap: Base Maps tab, layer categories, Era line + Scripture (LSB) section in drawer, Discover line dedupe */
(function apUi(){
  const BASEMAPS = [
    { id:'en', name:'English labels (OpenFreeMap)', note:'Modern map with place names in English where mapped', gl:true, attr: window.__bg2EnAttr },
    { id:'osm', name:'OpenStreetMap Standard', note:'Modern roads, towns and borders',
      url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png', o:{maxZoom:19},
      attr:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors' },
    { id:'topo', name:'OpenTopoMap (terrain)', note:'Hills, valleys and wilderness routes',
      url:'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', o:{maxZoom:17, subdomains:'abc'},
      attr:'Map data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors, SRTM | Style &copy; <a href="https://opentopomap.org" target="_blank" rel="noopener">OpenTopoMap</a> (CC-BY-SA)' },
    { id:'dare', name:'Imperium Romanum (DARE, ancient world)', note:'Roman-era roads, provinces and ancient place names',
      url:'https://dh.gu.se/tiles/imperium/{z}/{x}/{y}.png', o:{maxZoom:11},
      attr:'<a href="https://imperium.ahlfeldt.se/" target="_blank" rel="noopener">Digital Atlas of the Roman Empire</a> (DARE), Johan &Aring;hlfeldt, CC BY 4.0' }
  ];
  const map = window._digMap; if(!map || !window.L) return;
  let current = window.__digBaseLayer;
  const layers = {};
  const osmFallback = () => L.tileLayer(BASEMAPS[1].url, Object.assign({attribution:BASEMAPS[1].attr}, BASEMAPS[1].o));
  BASEMAPS.forEach(b => { layers[b.id] = b.gl ? window.__bg2MakeEnglishLayer(b, osmFallback) : ((b.id === 'osm' && current) ? current : L.tileLayer(b.url, Object.assign({attribution:b.attr}, b.o))); });
  function setBase(id){
    const nl = layers[id]; if(!nl) return;
    if(current && current !== nl && map.hasLayer(current)) map.removeLayer(current);
    if(!map.hasLayer(nl)) { nl.addTo(map); if(nl.bringToBack) nl.bringToBack(); }
    current = nl;
    try { localStorage.setItem('dig.basemap', id); } catch(e){}
  }
  window.apSetBase = setBase;

  const tray = document.querySelector('#layers-tray .layers-tray-scroll');
  const toolbar = tray && tray.querySelector('.toolbar');
  if(!tray || !toolbar) return;
  /* Tabs */
  const tabs = document.createElement('div');
  tabs.className = 'ap-tabs'; tabs.setAttribute('role','tablist');
  tabs.innerHTML = '<button type="button" role="tab" id="ap-tab-layers" aria-selected="true">Layers</button><button type="button" role="tab" id="ap-tab-base" aria-selected="false">Base Maps</button>';
  const bm = document.createElement('div');
  bm.className = 'ap-bm'; bm.id = 'ap-basemaps'; bm.hidden = true;
  let saved = window.__bg2DefaultBase || 'osm'; try { saved = localStorage.getItem('dig.basemap') || saved; } catch(e){}
  if(!layers[saved]) saved = layers[window.__bg2DefaultBase] ? window.__bg2DefaultBase : 'osm';
  bm.innerHTML = '<h3>Base map (pick one)</h3>' + BASEMAPS.map(b =>
    `<label><input type="radio" name="ap-basemap" value="${b.id}" ${b.id===saved?'checked':''}/> <span><b>${b.name}</b><br><span class="muted">${b.note}</span></span></label>`).join('') +
    '<div id="ap-pef-slot"></div>';
  tray.insertBefore(tabs, toolbar);
  tray.insertBefore(bm, toolbar.nextSibling);
  const tools = toolbar.querySelector('.toolbar-tools');
  if(tools) bm.querySelector('#ap-pef-slot').appendChild(tools);
  bm.addEventListener('change', e => {
    const t = e.target;
    if(t.name === 'ap-basemap') setBase(t.value);
  });
  if(saved !== 'osm') setBase(saved);
  function show(which){
    const base = which === 'base';
    toolbar.hidden = base; bm.hidden = !base;
    tabs.children[0].setAttribute('aria-selected', String(!base));
    tabs.children[1].setAttribute('aria-selected', String(base));
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; e.stopPropagation(); show(b.id === 'ap-tab-base' ? 'base' : 'layers'); });

  /* Layer categories */
  const CATS = [
    ['Old Testament', ['ot','prophets','wilderness','ev-abraham','ev-exodus-main','ev-exodus-aqaba','ev-exodus-nedelta','tribal-allotments']],
    ['New Testament', ['nt','miracles','ev-holy-family','ev-passion','ap']],
    ['Routes & Empires', ['trade','ev-assyrian','ev-babylon','ev-return','emp-722','emp-701','emp-586','emp-30']],
    ['Creation & Science', ['sg','creature-finds','ministry-places']],
    ['People & Teachers', ['pack-ck','pack-kh','pack-brk']],
    ['Research & Claims', ['ch','pack-ori','pack-wsj','artifacts']],
    ['Sponsors', ['sponsor-eb','sponsor-snr']],
    ['Tools', ['cctv','travel-advisory']]
  ];
  const host = toolbar.querySelector('#layer-chips-primary');
  if(host){
    const wraps = {}; host.querySelectorAll('.layer-chip-wrap[data-layer]').forEach(w => { wraps[w.dataset.layer] = w; });
    const frag = document.createDocumentFragment();
    const used = new Set();
    const mk = (label, ids) => {
      const els = ids.map(i => wraps[i]).filter(Boolean); if(!els.length) return;
      const d = document.createElement('details'); d.className = 'ap-cat';
      d.open = (label === 'Old Testament' || label === 'New Testament');
      d.innerHTML = `<summary>${label} <span class="muted">(${els.length})</span></summary><div class="layer-chips" role="group" aria-label="${label} layers"></div>`;
      els.forEach(w => { d.lastChild.appendChild(w); used.add(w.dataset.layer); });
      frag.appendChild(d);
    };
    CATS.forEach(([l, ids]) => mk(l, ids));
    mk('Other', Object.keys(wraps).filter(k => !used.has(k)));
    host.innerHTML = '';
    host.appendChild(frag);
  }

  /* Drawer: Era line, Scripture (LSB) section, YouTube search in Videos */
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const norm = (t) => String(t||'').replace(/\s+/g,' ').trim().toLowerCase().replace(/[.…\s]+$/,'');
  function apPost(body){
    const root = body && body.querySelector(':scope > .sx-root'); if(!root) return;
    const props = window._digLastStoryProps || {};
    const secWrap = root.querySelector('.sx-sections');
    const meta = root.querySelector('.sx-meta');
    const eras = Array.isArray(props.eras) ? props.eras.filter(Boolean) : (props.era ? [props.era] : []);
    if(eras.length && !root.querySelector('.sx-era')){
      const p = document.createElement('p'); p.className = 'sx-era'; p.innerHTML = '<b>Era:</b> ' + eras.map(esc).join(' · ');
      meta.parentNode.insertBefore(p, meta.nextSibling);
    } else if(!eras.length){ const x = root.querySelector('.sx-era'); if(x) x.remove(); }
    /* Latest dig update (recent_updates) at the top of Story */
    if(Array.isArray(props.recent_updates) && props.recent_updates.length && !root.querySelector('.ap-upd')){
      const host = (u) => { try { return new URL(u).hostname.replace(/^www\./,''); } catch(e){ return u; } };
      const html = props.recent_updates.map(u => `<div class="story-sec ap-upd"><h3>Latest dig update · ${esc(u.date||'')}</h3>${u.title?`<p><b>${esc(u.title)}</b></p>`:''}<p>${esc(u.text||'')}</p>${u.solidity?`<p class="muted"><b>How solid:</b> ${esc(u.solidity)}</p>`:''}${u.caveat?`<p class="muted"><b>Caveat:</b> ${esc(u.caveat)}</p>`:''}<p class="muted">Sources: ${(u.sources||[]).map(x=>`<a href="${esc(x)}" target="_blank" rel="noopener noreferrer">${esc(host(x))}</a>`).join(' · ')}${(u.secondary_sources||[]).length?` · secondary: ${(u.secondary_sources).map(x=>`<a href="${esc(x)}" target="_blank" rel="noopener noreferrer">${esc(host(x))}</a>`).join(' · ')}`:''}</p></div>`).join('');
      let d = secWrap.querySelector(':scope > details.sx-story');
      if(!d){ d = document.createElement('details'); d.className='sx sx-story'; d.open=true; d.innerHTML='<summary>Story / What was found</summary><div class="sx-body"></div>'; const sc = secWrap.querySelector(':scope > details.sx-scripture'); secWrap.insertBefore(d, sc ? sc.nextSibling : secWrap.firstChild); }
      d.querySelector('.sx-body').insertAdjacentHTML('afterbegin', html);
    }
    const verses = Array.from(secWrap.querySelectorAll('.verses-lsb, .lsb-verses')).filter(v => !v.closest('.sx-scripture, .nh-tl, .nh-ety') && !/destruction/i.test((v.closest('.story-sec')||{}).textContent||''));
    if(verses.length){
      let d = secWrap.querySelector(':scope > details.sx-scripture');
      if(!d){ d = document.createElement('details'); d.className = 'sx sx-scripture'; d.open = true; d.innerHTML = '<summary>Scripture (LSB)</summary><div class="sx-body"></div>'; secWrap.insertBefore(d, secWrap.firstChild); }
      const b = d.querySelector('.sx-body'); const seen = new Set(Array.from(b.children).map(c => norm(c.textContent)));
      verses.forEach(v => { const k = norm(v.textContent); if(seen.has(k)) { v.remove(); return; } seen.add(k); b.appendChild(v); });
    }
    const yts = Array.from(root.querySelectorAll('a.yt-btn')).filter(a => !a.closest('.sx-media'));
    if(yts.length){
      let d = secWrap.querySelector(':scope > details.sx-media');
      if(!d){
        d = document.createElement('details'); d.className = 'sx sx-media'; d.open = true;
        d.innerHTML = '<summary>Videos &amp; gallery</summary><div class="sx-body"></div>';
        const after = secWrap.querySelector(':scope > details.sx-webcam, :scope > details.sx-sources, :scope > details.sx-cta');
        secWrap.insertBefore(d, after || null);
      }
      const b = d.querySelector('.sx-body');
      yts.forEach(a => { const par = a.parentElement; b.appendChild(a); if(par && !par.textContent.trim() && !par.querySelector('*')) par.remove(); });
    }
    /* empty sections vanish */
    secWrap.querySelectorAll(':scope > details.sx').forEach(d => { const bd = d.querySelector('.sx-body'); if(bd && !bd.textContent.trim() && !bd.querySelector('iframe,video,img,a')) d.remove(); });
    /* No repeated lines anywhere in the drawer */
    const summ = root.querySelector('.sx-summary');
    const blocks = Array.from(root.querySelectorAll('.sx-head p, .sx-pre p, .sx-sections p, .sx-sections li')).sort((a,b)=>(b.classList.contains('ow-keep')?1:0)-(a.classList.contains('ow-keep')?1:0)); /* bg E3 */
    const h2 = root.querySelector('.sx-title h2');
    const seen = new Set(); if(h2) seen.add(norm(h2.textContent));
    blocks.forEach(p => {
      if(p.querySelector('p,li,ul')) return;
      const k = norm(p.textContent); if(!k) return;
      if(seen.has(k)){ p.remove(); return; }
      seen.add(k);
    });
    if(summ && !summ.hidden){
      const sk = norm(summ.textContent).replace(/…$/,'');
      const dup = blocks.some(p => p.isConnected && norm(p.textContent).indexOf(sk.slice(0, Math.min(sk.length, 120))) !== -1);
      if(dup || root.querySelector('.sx-pre .discover-truth, .sx-pre .discover-narration')) summ.hidden = true;
    }
    /* Discover narration: drop lines repeating the truth line or each other */
    root.querySelectorAll('.discover-narration').forEach(n => {
      const truth = root.querySelector('.discover-truth'); const tk = truth ? norm(truth.textContent) : '';
      const s2 = new Set(); if(tk) s2.add(tk);
      const lines = n.textContent.split(/\n+/).filter(l => { const k = norm(l); if(!k) return false; if(s2.has(k)) return false; s2.add(k); return true; });
      const nj = lines.join('\n'); if(nj !== n.textContent) n.textContent = nj;
      if(!nj.trim()) n.remove();
    });
    root.querySelectorAll('.sx-head p.muted').forEach(p => { if(h2 && norm(p.textContent) === norm(h2.textContent)) p.remove(); });
  }
  /* Fresh drawer on every pin open: nothing carries over from the previous pin */
  if(typeof noteStorySite === 'function'){
    const _ns = noteStorySite;
    noteStorySite = function(p){
      try {
        const body = document.getElementById('story-body');
        if(body) Array.from(body.childNodes).forEach(n => { if(!(n.nodeType === 1 && n.classList.contains('story-close'))) n.remove(); });
        window._digLastStoryProps = null;
        if(body) body.scrollTop = 0;
      } catch(e){}
      return _ns.apply(this, arguments);
    };
  }
  window.apPostStory = apPost;
  const prev = window.aoRestructureStory;
  if(typeof prev === 'function'){
    window.aoRestructureStory = function(b){ const r = prev.apply(this, arguments); try{ apPost(b); }catch(e){ console.warn('ap', e); } return r; };
  }
  const prevOpen = window.openStoryPanel;
  if(typeof prevOpen === 'function'){
    openStoryPanel = window.openStoryPanel = function(){ const r = prevOpen.apply(this, arguments); try{ apPost(document.getElementById('story-body')); }catch(e){} return r; };
  }
  const body = document.getElementById('story-body');
  if(body && typeof MutationObserver === 'function'){
    let busy = false;
    new MutationObserver(() => { if(busy) return; busy = true; setTimeout(() => { try{ apPost(body); }catch(e){} busy = false; }, 0); }).observe(body, {childList:true, subtree:true});
  }
})();
