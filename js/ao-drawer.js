/* Split from index.html (issue #6). Structure only; behavior unchanged. */

(function aoDrawer(){
  let NH = {};
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const ORDER = [
    ['location','Location and status'],
    ['story','Story / What was found'],
    ['history','Name & History'],
    ['evidence','Evidence & caveats'],
    ['media','Videos & gallery'],
    ['webcam','Webcam'],
    ['sources','Sources and links'],
    ['cta','Sponsor']
  ];
  function bucketForTitle(t){
    t = (t||'').toLowerCase();
    if(/name & history|name origin|conquest timeline/.test(t)) return 'history';
    if(/cctv|webcam/.test(t)) return 'webcam';
    if(/caveat|extra-biblical|evidence|contested|solidity|honesty|debate/.test(t)) return 'evidence';
    if(/video|gallery|photo|mentioned on|press|audio/.test(t)) return 'media';
    if(/official website|related pins|related layers|source[s]? and|links|sources$|references|citation/.test(t)) return 'sources';
    if(/present site|visitor|location note/.test(t)) return 'location';
    if(/destruction horizon|etymolog|name origin|name &|conquest/.test(t)) return 'history';
    if(/location|present site|visitor|accessib|authority|contact|dig halt|suspension|status|travel|advisory|hours|rules/.test(t)) return 'location';
    if(/sponsor|support us|donat/.test(t)) return 'cta';
    return 'story';
  }
  function bucketForNode(n){
    if(n.nodeType !== 1) return null;
    const c = n.classList;
    if(c.contains('story-sec')){
      const h = n.querySelector('h3');
      if(!h) return 'media';
      return bucketForTitle(h.textContent);
    }
    if(c.contains('coords-row') || c.contains('visitor-hours')) return 'location';
    if(/sponsor-/.test(n.className) || n.querySelector('.sponsor-cta-btn')) return 'cta';
    if(n.querySelector && n.querySelector('iframe,video')) return 'media';
    if(/paraphrased|rehost|outbound|cited by name|sources?:/i.test(textOf(n)) && textOf(n).length < 220) return 'sources';
    return 'location';
  }
  function isMeta(n){
    if(n.nodeType !== 1) return false;
    const c = n.classList;
    return c.contains('tag') || c.contains('dig-status-badge') || c.contains('tag-unconfirmed') ||
      c.contains('honesty-solidity') || c.contains('discover-tag') ||
      (n.tagName === 'SPAN' && !n.textContent.trim().includes('\n') && n.textContent.length < 60);
  }
  function textOf(n){ return (n && n.textContent || '').replace(/\s+/g,' ').trim(); }
  function summaryFrom(story, props){
    let t = '';
    if(props){ t = props.summary || props.what_it_is || props.short || ''; }
    if(!t && story.length){
      for(const n of story){ const p = n.querySelector && n.querySelector('p'); if(p && textOf(p).length > 25){ t = textOf(p); break; } }
    }
    t = String(t||'').replace(/\s+/g,' ').trim();
    if(!t) return '';
    if(t.length > 240){
      const cut = t.slice(0, 240);
      const dot = cut.lastIndexOf('. ');
      t = (dot > 80 ? cut.slice(0, dot+1) : cut.replace(/\s+\S*$/,'') + '…');
    }
    return t;
  }
  function nameHistoryHtml(props){
    if(!props) return '';
    const id = props.id != null ? String(props.id) : '';
    const ext = (id && NH[id]) || (props.name && NH[props.name]) || {};
    let ety = props.etymology || ext.etymology;
    let tl = props.conquest_timeline || ext.conquest_timeline;
    let out = '';
    if(ety){
      if(typeof ety === 'string') ety = { origin: ety };
      const bits = [];
      const form = ety.original_form || ety.original || '';
      if(form) bits.push(`<div class="nh-form"${ety.lang_code ? ` lang="${esc(ety.lang_code)}"` : ''}>${esc(form)}${ety.transliteration ? ` <span class="muted">(${esc(ety.transliteration)})</span>` : ''}</div>`);
      if(ety.language) bits.push(`<p class="muted" style="margin:2px 0">${esc(ety.language)}</p>`);
      if(ety.meaning) bits.push(`<p style="margin:4px 0"><b>Meaning:</b> ${esc(ety.meaning)}</p>`);
      if(ety.origin) bits.push(`<p style="margin:4px 0"><b>Name origin:</b> ${esc(ety.origin)}</p>`);
      if(Array.isArray(ety.later_names) && ety.later_names.length) bits.push(`<p style="margin:4px 0"><b>Later names:</b> ${ety.later_names.map(x => esc(typeof x === 'string' ? x : ((x.name||'') + (x.period ? ' ('+x.period+')' : '')))).join(' · ')}</p>`);
      if(ety.caveat) bits.push(`<p class="muted" style="margin:4px 0">${esc(ety.caveat)}</p>`);
      if(bits.length) out += `<div class="story-sec nh-ety"><h3>Name origin</h3>${bits.join('')}</div>`;
    }
    if(Array.isArray(tl) && tl.length){
      const li = tl.filter(e => e && (e.date || e.power || e.event)).map(e =>
        `<li><span class="nh-date">${esc(e.date||'')}</span>${e.power ? ` · <span class="nh-power">${esc(e.power)}</span>` : ''}${e.event ? `<br>${esc(e.event)}` : ''}${e.source ? ` <span class="muted">(${esc(e.source)})</span>` : ''}</li>`).join('');
      if(li) out += `<div class="story-sec nh-tl"><h3>Destruction &amp; conquest timeline</h3><ul class="nh-timeline">${li}</ul></div>`;
    }
    const srcs = [].concat(props.name_history_sources || [], ext.sources || []).filter(u => /^https:\/\//.test(String(u)) && !/wiki(pedia|media)/i.test(String(u)));
    if(out && srcs.length){
      out += `<div class="story-sec nh-src"><h3>Name &amp; history sources</h3><ul>${srcs.map(u => { let h=''; try{ h=new URL(u).hostname.replace(/^www\./,''); }catch(e){} return `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(h||u)}</a></li>`; }).join('')}</ul><p class="muted">Paraphrased and cited; links only. No photos or text are copied.</p></div>`;
    }
    return out;
  }
  function restructure(body){
    if(!body) return;
    const props = window._digLastStoryProps || null;
    let root = body.querySelector(':scope > .sx-root');
    const loose = Array.from(body.childNodes).filter(n => !(n.nodeType === 1 && (n.classList.contains('sx-root') || n.classList.contains('story-close'))));
    const meaningful = loose.filter(n => n.nodeType === 1 || textOf(n));
    if(!meaningful.length) return;
    const fresh = !root;
    if(fresh){
      root = document.createElement('div');
      root.className = 'sx-root';
      root.innerHTML = '<div class="sx-head"><div class="sx-title"></div><div class="sx-meta"></div></div><div class="sx-pre"></div><p class="sx-summary" hidden></p><div class="sx-sections"></div><div class="sx-post"></div>';
    }
    const head = root.querySelector('.sx-title'), meta = root.querySelector('.sx-meta');
    const pre = root.querySelector('.sx-pre'), post = root.querySelector('.sx-post');
    const secWrap = root.querySelector('.sx-sections');
    const buckets = {};
    ORDER.forEach(([k]) => { buckets[k] = []; });
    let foundTitle = !!head.querySelector('h2');
    meaningful.forEach(n => {
      if(n.nodeType !== 1){ buckets.location.push(n); return; }
      if(!foundTitle && /^H[12]$/.test(n.tagName)){ head.appendChild(n); foundTitle = true; return; }
      if(n.classList.contains('name-lemma') && foundTitle && !head.querySelector('.name-lemma')){ head.appendChild(n); return; }
      if(n.classList.contains('discover-nav')){ post.appendChild(n); return; }
      if(/discover-(chrome|truth|narration|contested)/.test(n.className)){ pre.appendChild(n); return; }
      if(isMeta(n)){ meta.appendChild(n); return; }
      if(n.tagName === 'P' && !textOf(n)) { n.remove(); return; }
      buckets[bucketForNode(n)].push(n);
    });
    if(fresh){
      const nh = nameHistoryHtml(props);
      if(nh){ const tmp = document.createElement('div'); tmp.innerHTML = nh; buckets.history.unshift(...tmp.children); }
      const sum = summaryFrom(buckets.story, props);
      const sp = root.querySelector('.sx-summary');
      if(sum){ sp.textContent = sum; sp.hidden = false; }
    }
    ORDER.forEach(([k, label]) => {
      if(!buckets[k].length) return;
      let d = secWrap.querySelector(`:scope > details.sx-${k}`);
      if(!d){
        d = document.createElement('details');
        d.className = `sx sx-${k}`;
        d.innerHTML = `<summary>${label}</summary><div class="sx-body"></div>`;
        const idx = ORDER.findIndex(o => o[0] === k);
        const next = Array.from(secWrap.children).find(c => ORDER.findIndex(o => c.classList.contains('sx-' + o[0])) > idx);
        secWrap.insertBefore(d, next || null);
      }
      const b = d.querySelector('.sx-body');
      buckets[k].forEach(n => b.appendChild(n));
      const len = textOf(b).length;
      d.open = (k === 'story') || (k === 'cta') || len < 420;
      if(k === 'webcam') d.open = true;
    });
    if(fresh){
      const close = body.querySelector(':scope > .story-close');
      body.appendChild(root);
      if(close) body.insertBefore(close, body.firstChild);
    }
  }
  window.aoRestructureStory = restructure;
  const prevOpen = openStoryPanel;
  openStoryPanel = function(){
    const r = prevOpen.apply(this, arguments);
    try { restructure(storyBodyEl()); } catch(e){ console.warn('ao drawer', e); }
    try { if(typeof scheduleStoryScrollReset === 'function') scheduleStoryScrollReset(); } catch(e){}
    return r;
  };
  window.openStoryPanel = openStoryPanel;
  /* late inserts (e.g. after async loads) slot into their section */
  function arm(){
    const body = document.getElementById('story-body');
    if(!body || typeof MutationObserver !== 'function') return;
    let busy = false;
    new MutationObserver(function(){
      if(busy) return; busy = true;
      try { if(body.querySelector(':scope > .sx-root') || body.querySelector(':scope > h2')) restructure(body); } catch(e){}
      Promise.resolve().then(() => { busy = false; });
    }).observe(body, { childList: true });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm); else arm();
  fetch('./name-history.json', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : {})
    .then(d => {
      NH = (d && (d.pins || d)) || {};
      if(NH && typeof NH === 'object' && NH.schema_version && !d.pins) delete NH.schema_version;
      const body = document.getElementById('story-body');
      const root = body && body.querySelector('.sx-root');
      if(root && !root.querySelector('.nh-ety,.nh-tl,.nh-src')){
        const html = nameHistoryHtml(window._digLastStoryProps);
        if(html){ const tmp = document.createElement('div'); tmp.innerHTML = html; body.append(...tmp.children); }
      }
    })
    .catch(() => { NH = {}; });
})();
