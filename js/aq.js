/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* build 20261001-au: Discover zoom-out/pause/zoom-in tour animation; APA 7 Sources with copy */
(function aqTour(){
  const map = window._digMap; if(!map) return;
  let token = 0, target = null;
  window._aqLog = [];
  const log = (phase) => { const e = { t: Math.round(performance.now()), phase, zoom: +map.getZoom().toFixed(2) }; window._aqLog.push(e); };
  function navBtns(dis){ ['discover-back','discover-next'].forEach(id => { const b = document.getElementById(id); if(!b) return; if(dis){ if(b.dataset.aqWas !== undefined) return; b.dataset.aqWas = b.disabled ? '1' : ''; b.disabled = true; } else if(b.dataset.aqWas !== undefined){ b.disabled = b.dataset.aqWas === '1'; delete b.dataset.aqWas; } }); }
  function finish(t){ if(t !== token) return; window._aqAnimating = false; navBtns(false); log('arrived'); }
  function skip(){ if(!window._aqAnimating || !target) return; token++; const t = token; try { map.stop(); } catch(e){} map.setView(target.ll, target.z, { animate: false }); log('skipped'); window._aqAnimating = true; finish(t); }
  function onMoveEnd(t, fn){ map.once('moveend', () => { if(t === token) fn(); }); }
  window.aqTourFly = function(prev, next, isArea){
    token++; const t = token;
    const zIn = isArea ? 9 : Math.min(14, map.getMaxZoom());
    target = { ll: next, z: zIn };
    try { map.stop(); } catch(e){}
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce){ map.setView(next, zIn, { animate: false }); window._aqAnimating = false; log('jump'); return; }
    const phone = window.innerWidth < 600;
    const total = phone ? 2.0 : 3.0, pause = phone ? 0.5 : 0.8, leg = (total - pause) / 2;
    window._aqAnimating = true; navBtns(true);
    setTimeout(() => { if(t === token) navBtns(true); }, 0); /* after drawer re-render */
    log('start');
    if(!prev){ onMoveEnd(t, () => finish(t)); map.flyTo(next, zIn, { duration: phone ? 1.5 : 2.2, easeLinearity: 0.2 }); return; }
    const b = L.latLngBounds([prev, next]);
    let zOut = Math.min(9, map.getBoundsZoom(b.pad(0.35)));
    zOut = Math.max(3, Math.floor(zOut));
    onMoveEnd(t, () => {
      log('out');
      setTimeout(() => { if(t !== token) return; log('pause-end'); onMoveEnd(t, () => finish(t)); map.flyTo(next, zIn, { duration: leg, easeLinearity: 0.2 }); }, pause * 1000);
    });
    map.flyTo(b.getCenter(), zOut, { duration: leg, easeLinearity: 0.2 });
  };
  const hook = (el) => { if(el) el.addEventListener('pointerdown', (ev) => { if(!window._aqAnimating) return; if(ev.target && ev.target.closest && ev.target.closest('#discover-exit,.story-close')) return; skip(); }, true); };
  hook(map.getContainer()); hook(document.getElementById('story'));
})();

(function aqApa(){
  const HOSTS = {'israelmuseum.org.il':'The Israel Museum, Jerusalem','antiquities.org.il':'Israel Antiquities Authority','biblicalarchaeology.org':'Biblical Archaeology Society','britishmuseum.org':'The British Museum','louvre.fr':'Musée du Louvre','youtube.com':'YouTube','perseus.tufts.edu':'Perseus Digital Library','answersingenesis.org':'Answers in Genesis','creation.com':'Creation Ministries International','icr.org':'Institute for Creation Research','asor.org':'American Society of Overseas Research','penn.museum':'Penn Museum','metmuseum.org':'The Metropolitan Museum of Art','loc.gov':'Library of Congress','biblegateway.com':'Bible Gateway','nationalgeographic.com':'National Geographic','smithsonianmag.com':'Smithsonian Magazine','haaretz.com':'Haaretz','timesofisrael.com':'The Times of Israel','jpost.com':'The Jerusalem Post','tiles.arcgis.com':'Esri ArcGIS'};
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const bad = (u) => /wiki(pedia|media)\.org/i.test(u) || /\/workspace\//i.test(u) || /^file:/i.test(u) || /^\/(home|tmp|Users)\//.test(u) || /^[A-Z]:\\/.test(u);
  const AR_HID = new Set(window.AR_APA_HIDDEN || []);
  function arNorm(u){ return String(u).trim().replace(/oi\.uchicago\.edu/i,'isac.uchicago.edu').replace(/^https?:\/\/(www\.)?/i,'').replace(/\/+$/,'').toLowerCase(); }
  function host(u){ try { return new URL(u).hostname.replace(/^www\./,''); } catch(e){ return ''; } }
  function siteName(u){ const h = host(u); if(!h) return ''; for(const k in HOSTS){ if(h === k || h.endsWith('.' + k)) return HOSTS[k]; } return h; }
  function apaDate(d){
    if(!d) return 'n.d.';
    const m = String(d).match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?/);
    if(!m) return /^\d{4}/.test(d) ? String(d) : 'n.d.';
    let o = m[1]; if(m[2]) o += ', ' + MON[+m[2]-1]; if(m[3]) o += ' ' + (+m[3]); return o;
  }
  const dot = (s) => /[.?!]$/.test(s) ? s : s + '.';
  function urlIsTitle(t, u){ return !t || t === u || /^https?:/i.test(t) || t === host(u); }
  /* returns {text, html} */
  function build(src){
    if(typeof src === 'string'){
      const s = src.trim(); if(!s) return null;
      if(/^https?:\/\//i.test(s)){ const mu = s.match(/^https?:\/\/[^\s;]+/)[0]; return build({ url: mu }); }
      if(bad(s) || /wikipedia/i.test(s)) return null;
      return { text: dot(s), html: esc(dot(s)) };
    }
    if(!src || typeof src !== 'object') return null;
    const url = src.url || src.href || '';
    if(url && bad(url)) return null;
    if(url){ const n = arNorm(url); if(AR_HID.has(n)) return null; if(!src.apa && window.AR_APA_REFS && window.AR_APA_REFS[n]) src = Object.assign({}, src, { apa: window.AR_APA_REFS[n] }); }
    if(src.apa && String(src.apa).trim()){ const a = String(src.apa).trim(); return { text: a.replace(/\*/g, ''), html: esc(a).replace(/(https?:\/\/[^\s<;]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>').replace(/\*([^*]+)\*/g, '<i>$1</i>') }; }
    const site = src.publisher || src.site || src.host || (url ? siteName(url) : '');
    const author = src.author || src.authors || site || '';
    const title = urlIsTitle(src.title, url) ? '' : String(src.title).trim();
    const date = apaDate(src.date || src.published || src.year);
    const parts = [], hp = [];
    if(author){ parts.push(dot(author)); hp.push(esc(dot(author))); }
    parts.push(`(${date}).`); hp.push(esc(`(${date}).`));
    if(title){ parts.push(dot(title)); hp.push(`<i>${esc(title)}</i>${/[.?!]$/.test(title)?'':'.'}`); }
    if(site && site !== author){ parts.push(dot(site)); hp.push(esc(dot(site))); }
    if(url){ parts.push(url); hp.push(`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>`); }
    if(!author && !title && !url) return null;
    return { text: parts.join(' '), html: hp.join(' ') };
  }
  function collect(props, secBody){
    let raw = [];
    const add = (v) => { if(v == null) return; if(Array.isArray(v)) v.forEach(add); else if(typeof v === 'string') v.split(/;|\n/).forEach(x => { x = x.trim(); if(x) raw.push(x); }); else raw.push(v); };
    if(props){ add(props.sources); add(props.verified_sources); add(props.source_url); if(props.dig_halt) add(props.dig_halt.sources); }
    if(!raw.length && secBody){
      secBody.querySelectorAll('a[href^="http"]').forEach(a => { const t = a.textContent.trim(); raw.push({ url: a.href, title: urlIsTitle(t, a.href) ? '' : t }); });
    }
    const seen = new Set(), out = [];
    raw.forEach(r => { const c = build(r); if(!c) return; const k = c.text.toLowerCase(); if(seen.has(k)) return; seen.add(k); out.push(c); });
    out.sort((a, b) => a.text.localeCompare(b.text, 'en', { sensitivity: 'base' }));
    return out;
  }
  async function copy(text){
    try { if(navigator.clipboard && navigator.clipboard.writeText){ await navigator.clipboard.writeText(text); return true; } } catch(e){}
    try { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch(e){ return false; }
  }
  window.aqApaBuild = build; window.aqApaCopy = copy;
  function render(body){
    if(!body || body.querySelector('.apa-block')) return;
    const props = window._digLastStoryProps || null;
    const dEl = body.querySelector('details.sx-sources .sx-body');
    const list = collect(props, dEl || body);
    if(!list.length) return;
    let host = dEl;
    if(!host){
      const root = body.querySelector('.sx-sections') || body;
      const d = document.createElement('details'); d.className = 'sx sx-sources'; d.open = true;
      d.innerHTML = '<summary>Sources and links</summary><div class="sx-body"></div>';
      root.appendChild(d); host = d.querySelector('.sx-body');
    }
    /* hide the old raw Sources lines (they are now in APA) */
    host.querySelectorAll('.story-sec').forEach(sec => { const h = sec.querySelector('h3'); if(h && /^sources$/i.test(h.textContent.trim())) sec.classList.add('apa-orig'); });
    body.querySelectorAll('p.muted').forEach(p => { if(/^\s*Sources:/i.test(p.textContent)){ p.classList.add('apa-orig'); const n = p.nextElementSibling; if(n && n.tagName === 'UL' && p.textContent.trim() === 'Sources:') n.classList.add('apa-orig'); } });
    const div = document.createElement('div'); div.className = 'apa-block';
    div.innerHTML = `<h3>Sources (APA 7th)</h3><ol>${list.map((c, i) => `<li data-apa="${esc(c.text)}">${c.html} <button type="button" class="apa-copy1" aria-label="Copy citation ${i+1}">Copy</button></li>`).join('')}</ol><button type="button" class="apa-copyall">Copy all (APA)</button><span class="apa-status muted" role="status"></span>`;
    host.insertBefore(div, host.firstChild);
    const status = div.querySelector('.apa-status');
    const say = (ok) => { status.textContent = ok ? 'Copied' : 'Copy failed — select and copy'; setTimeout(() => { status.textContent = ''; }, 2200); };
    div.querySelector('.apa-copyall').onclick = async () => say(await copy(list.map(c => c.text).join('\n')));
    div.querySelectorAll('.apa-copy1').forEach(b => { b.onclick = async () => say(await copy(b.closest('li').dataset.apa)); });
    const det = host.closest('details'); if(det) det.open = true;
  }
  window.aqRenderApa = render;
  const prev = window.openStoryPanel || openStoryPanel;
  openStoryPanel = function(){ const r = prev.apply(this, arguments); try { render(storyBodyEl()); } catch(e){ console.warn('aq apa', e); } return r; };
  window.openStoryPanel = openStoryPanel;
})();
