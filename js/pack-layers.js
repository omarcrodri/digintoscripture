/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* ===== Oct 10 pack layers (build 20261001-am): Charlie Kirk, Jesus' death sources, RHB sponsor, Breakout pastors, Oriental findings, CCTV enabled. All off by default. ===== */
(function(){
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const link = (u, t) => {
    if(!u) return '';
    if(String(u).indexOf('NAME:') === 0) return esc(String(u).slice(5)) + ' <span class="muted">(cited by name)</span>';
    return `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t || u)}</a>`;
  };
  const yt = (embed, title) => {
    if(!embed || String(embed).indexOf('https://www.youtube.com/embed/') !== 0) return '';
    const src = String(embed).replace('https://www.youtube.com/embed/', 'https://www.youtube-nocookie.com/embed/');
    return `<div class="official-video-frame"><iframe src="${esc(src)}" title="${esc(title||'Video')}" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  };
  const sec = (t, b) => (b && String(b).replace(/<[^>]+>/g,'').trim()) ? `<div class="story-sec"><h3>${t}</h3>${b}</div>` : '';
  const RATING = { strong:'#16a34a', supported:'#16a34a', moderate:'#ca8a04', contested:'#ea580c', weak:'#dc2626' };
  const ratingBadge = (r) => r ? `<div class="tag" style="background:#0b1220;border-color:${RATING[String(r).toLowerCase()]||'#64748b'};color:#f8fafc">Evidence rating: ${esc(String(r).toUpperCase())}</div>` : '';
  const srcList = (arr) => { const li = (arr||[]).filter(Boolean).map(u => `<li>${/^https?:/.test(u)||String(u).indexOf('NAME:')===0 ? link(u) : esc(u)}</li>`).join(''); return li ? `<ul>${li}</ul>` : ''; };
  const vids = (p) => (p.related_videos||[]).map(v => `<div class="official-video-wrap"><div class="official-video-label">${esc(v.title||'Video')}${v.label?` <span class="muted">— ${esc(v.label)}</span>`:''}</div>${v.embed ? yt(v.embed, v.title) + (v.source?`<p class="muted-src">${link(v.source,'Watch on YouTube')}</p>`:'') : (v.source?`<p class="video-linkout">${link(v.source, v.title||'Watch the video')} <span class="muted">· ${esc(v.host_label||'YouTube (youtube.com)')}</span></p>${v.link_note?`<p class="muted-src">${esc(v.link_note)}</p>`:''}`:'')}</div>`).join('');
  const caveats = (p) => { const c = Array.isArray(p.caveats) ? p.caveats : []; let h = c.length ? `<ul>${c.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>` : ''; if(p.caveat) h += `<p class="muted">${esc(p.caveat)}</p>`; return h; };

  function genericStory(def, p, g){
    noteStorySite(p, g);
    window._digStoryLayerHint = 'pack-' + def.key;
    const el = storyBodyEl();
    let head = `<div class="tag" style="background:#0f172a;border-color:${def.color};color:#f8fafc">${esc(def.label)}</div>`;
    if(p.solidity) head += ratingBadge(p.solidity);
    if(p.died) head += `<div class="tag" style="background:#1e293b;border-color:#94a3b8;color:#f1f5f9">${esc(p.died)}</div>`;
    if(p.approximate) head += `<div class="tag" style="background:#1e293b;border-color:#fbbf24;color:#fef3c7">${esc(p.approximate)}</div>`;
    let facts = '';
    const F = [['author','Author'],['language','Language'],['written_at','Written at'],['date_range','Date']];
    const fr = F.filter(([k])=>p[k]).map(([k,l])=>`<li><b>${l}:</b> ${esc(p[k])}</li>`).join('');
    if(fr) facts = `<ul>${fr}</ul>`;
    let desc = '';
    if(p.found) desc += `<p>${esc(p.found)}</p>`;
    if(p.support) desc += `<p>${esc(p.support)}</p>`;
    if(p.attribution) desc += `<p class="muted">${esc(p.attribution)}</p>`;
    if(p.notes) desc += `<p class="muted">${esc(p.notes)}</p>`;
    let video = vids(p);
    if(p.channel_link) video += `<p>Official channel: ${link(p.channel_link[1], p.channel_link[0])}</p>`;
    if(p.official_website) video += `<p>Official website: ${link(p.official_website)}</p>`;
    const srcs = srcList([].concat(p.sources||[], (p.verified_sources||[]).filter(u => (p.sources||[]).indexOf(u) < 0)));
    el.innerHTML = `${head}${siteTitleHtml(p)}${coordsRowHtml(g)}${siteActionsHtml(p)}
      ${p.related_scripture && typeof relatedScriptureHtml==='function' ? relatedScriptureHtml(p.related_scripture) : ''}
      ${sec('1. Description', desc)}${sec('Details', facts)}
      ${video ? `<div class="story-sec">${video}</div>` : ''}
      ${sec(p.solidity ? 'Evidence and caveats' : 'Notes', caveats(p) + (p.confidence && !p.solidity ? `<p class="muted">Confidence: ${esc(p.confidence)}</p>` : ''))}
      ${sec('Sources', srcs)}
      <p class="muted">Paraphrased and cited; videos are YouTube embeds only. No rehosted text or images.</p>`;
    openStoryPanel();
  }

  function ckStory(def, p, g){
    noteStorySite(p, g);
    window._digStoryLayerHint = 'pack-ck';
    const el = storyBodyEl();
    const fm = (p.faith_mentions||[]).map(m => `<li>${m.t?`<span class="muted">~${esc(m.t)}</span> `:''}${esc(m.paraphrase)}</li>`).join('');
    const facts = `<ul><li><b>Venue:</b> ${esc(p.venue)}</li><li><b>City:</b> ${esc(p.city)}</li><li><b>Date:</b> ${esc(p.date)}</li></ul>`;
    const video = `<div class="official-video-wrap"><div class="official-video-label">Event video</div>${yt(p.embed_url, p.name)}<p class="muted-src">${link(p.video_url,'Watch on YouTube')} · ${link(p.channel,'Charlie Kirk on YouTube')}</p></div>`;
    el.innerHTML = `<div class="tag" style="background:#0f172a;border-color:${def.color};color:#f8fafc">${esc(def.label)}</div>${siteTitleHtml(p)}${coordsRowHtml(g)}${siteActionsHtml(p)}
      ${sec('Event', facts)}
      ${sec('1. Description', (p.summary?`<p>${esc(p.summary)}</p>`:'') + (fm?`<p><b>Faith mentions (paraphrased)</b></p><ul>${fm}</ul>`:''))}
      <div class="story-sec">${video}</div>
      ${sec('Sources', srcList(p.source_url))}
      ${sec('Notes', p.caveats?`<p class="muted">${esc(p.caveats)}</p>`:'')}
      <p class="muted">${esc(def.note||'')}</p>`;
    openStoryPanel();
  }

  /* aw: Temple Mount drawer — Tanakh spots, Messianic lens, Catholic lens (interpretive, parallel only) */
  function tmStory(def, p, g){
    noteStorySite(p, g);
    window._digStoryLayerHint = 'pack-tm';
    const el = storyBodyEl();
    const emb = id => id ? yt('https://www.youtube.com/embed/' + id, '') : '';
    const lsb = refs => (typeof formatVersesLSB === 'function') ? formatVersesLSB(refs) : '';
    const badge = t => `<span class="gr-badge t-${t}">${t==='tanakh'?'Tanakh':'Interpretation'}</span>`;
    const cset = c => `<div class="tm-cset" data-tier="contested"><p><span class="gr-badge t-contested">Contested</span><b>${esc(c.question)}</b></p>
      <div data-tier="tanakh"><p class="gr-meta"><span class="gr-badge t-tanakh">Tanakh</span>Base text: ${esc(c.base.source)}</p>${formatVersesLSB(c.base.refs)}</div>
      <div class="gr-contested">${c.contested.map(x => `<div class="gr-ccard"><div class="gr-clabel"><span class="gr-badge t-${x.tier==='oral'?'oral':'contested'}">${x.tier==='oral'?'Oral Tradition':'Oral Tradition / Contested'}</span>${esc(x.label)}</div><div>${esc(x.text)}</div><div class="gr-csrc">Source: ${esc(x.source)}</div></div>`).join('')}</div>
      <p class="muted">Two sources, shown side by side. No verdict is given.</p>
      ${c.hebrew_terms ? `<p class="gr-meta">Hebrew terms: <span lang="he">${esc(c.hebrew_terms)}</span> ${c.hebrew_status?`<i>(${esc(c.hebrew_status)})</i>`:''}</p>` : ''}</div>`;
    const tags = (p.tags||[]).map(t => `<span class="tag" style="background:#1c1917;border-color:#f59e0b;color:#fef3c7">${esc(t)}</span>`).join(' ');
    const spots = (p.spots||[]).map(s => `<div class="story-sec" data-tier="${esc(s.tier)}"><h3>${badge(s.tier)}${esc(s.title)}</h3>
      ${s.graphic ? '<p class="gr-warn">Content note: this video shows an animal offering reenactment.</p>' : ''}
      <div class="official-video-wrap">${emb(s.video_id)}<p class="muted-src">${esc(s.video_title)} · ${esc(s.channel)} (YouTube)</p></div>
      ${lsb(s.refs)}${s.note ? `<p class="muted">${esc(s.note)}</p>` : ''}${(s.contested_sets||[]).map(cset).join('')}</div>`).join('');
    const mess = (p.messianic||[]).map(m => `<div data-tier="interpretive"><p><b>${esc(m.title)}</b> · ${esc(m.channel)}${m.confidence==='medium'?' <span class="muted">(medium-confidence match)</span>':''}</p>${m.video_id ? emb(m.video_id) : '<p class="muted">Video pending</p>'}</div>`).join('');
    const cath = (p.catholic||[]).map(c => `<li data-tier="interpretive">${link(c.url, 'Catechism of the Catholic Church, para. ' + c.paragraph)}: ${esc(c.paraphrase)} <span class="muted">(paraphrased)</span></li>`).join('');
    const heb = p.catholic_hebrews ? `<div data-tier="interpretive">${lsb(p.catholic_hebrews.refs)}<p class="muted">${esc(p.catholic_hebrews.note)}</p></div>` : '';
    el.innerHTML = `<div class="tag" style="background:#0f172a;border-color:${def.color};color:#f8fafc">${esc(def.label)}</div>${siteTitleHtml(p)}${coordsRowHtml(g)}
      <p>${tags}</p>${spots}
      ${sec(badge('interpretive') + 'Messianic lens', '<p class="muted">Interpretation: how Messianic ministries read the Temple service.</p>' + mess)}
      ${sec(badge('interpretive') + 'Catholic lens', '<p class="muted">Interpretation, shown as a parallel only, with no verdict.</p><ul>' + cath + '</ul>' + heb)}
      ${sec('Sources', srcList(p.sources||[]))}
      <p class="muted">YouTube embeds only; Catechism paraphrased and cited by paragraph.</p>`;
    openStoryPanel();
  }

  /* av: Ministries layer drawer (paraphrased focus, links only, no logos or copied text) */
  let MIN_HOLD = [];
  function minStory(def, p, g){
    noteStorySite(p, g);
    window._digStoryLayerHint = 'pack-min';
    const el = storyBodyEl();
    const host = u => { try { return new URL(u).hostname.replace(/^www\./,''); } catch(e){ return ''; } };
    const held = u => !u || MIN_HOLD.indexOf(host(u)) >= 0;
    const U = '<span class="muted">unconfirmed</span>';
    const tags = (p.tags||[]).map(t => `<span class="tag" style="background:#1e1b4b;border-color:#c084fc;color:#ede9fe">${esc(t)}</span>`).join(' ');
    const facts = `<ul><li><b>Headquarters:</b> ${esc(p.hq_city)}, ${esc(p.hq_country)}</li><li><b>This pin:</b> ${esc(p.pin_role||'')} (${esc(p.pin_city)})</li></ul>`;
    const video = p.embed_url ? `<div class="official-video-wrap"><div class="official-video-label">Sample video</div>${yt(p.embed_url, p.sample_video_title||p.name)}${p.youtube_channel_url?`<p class="muted-src">${link(p.youtube_channel_url,'Official YouTube channel')}</p>`:''}</div>` : `<p><b>Sample video:</b> ${U}</p>`;
    const site = held(p.official_website) ? `<p><b>Website:</b> <span class="muted">link pending safety review</span></p>` : `<p><b>Website:</b> ${link(p.official_website)}</p>`;
    const contact = p.contact_page_url ? (held(p.contact_page_url) ? `<p><b>Contact:</b> <span class="muted">link pending safety review</span></p>` : `<p><b>Contact:</b> ${link(p.contact_page_url,'Contact page')}</p>`) : `<p><b>Contact:</b> ${U}</p>`;
    const gi = held(p.official_website) ? '' : `<p><a class="primary min-get-involved" href="${esc(p.official_website)}" target="_blank" rel="noopener" style="display:inline-block;padding:8px 14px;border-radius:8px;background:#7c3aed;color:#fff;text-decoration:none;font-weight:700">Get Involved</a></p>`;
    const unc = (p.unconfirmed||[]).length ? `<ul>${p.unconfirmed.map(u=>`<li><span class="muted">Unconfirmed:</span> ${esc(u)}</li>`).join('')}</ul>` : '';
    el.innerHTML = `<div class="tag" style="background:#0f172a;border-color:${def.color};color:#f8fafc">${esc(def.label)}</div>${siteTitleHtml(p)}${coordsRowHtml(g)}
      ${sec('Ministry', facts + (p.focus?`<p>${esc(p.focus)}</p>`:'') + (tags?`<p>${tags}</p>`:''))}
      <div class="story-sec">${video}</div>
      ${sec('Connect', site + contact + gi)}
      ${sec('Unconfirmed items', unc)}
      ${sec('Sources', srcList(p.sources||[]))}
      <p class="muted">Summary written for this map. Links and YouTube embeds only; no ministry logos, photos or copied text.</p>`;
    openStoryPanel();
  }

  const DEFS = [
    { key:'ck', file:'./charlie-kirk.geojson', label:'Charlie Kirk', color:'#ef4444', glyph:'🎤', story: ckStory },
    { key:'wsj', file:'./jesus-death-sources.geojson', label:"Jesus' death in early sources", color:'#a855f7', glyph:'📜', story: genericStory },
    { key:'brk', file:'./breakout-pastors.geojson', label:'21st-Century Breakout Pastors', color:'#0ea5e9', glyph:'⛪', story: genericStory },
    { key:'ori', file:'./oriental-findings.geojson', label:'Oriental findings', color:'#eab308', glyph:'🏮', story: genericStory },
    { key:'kh', file:'./ken-ham.geojson', label:'Ken Ham (Answers in Genesis)', color:'#22c55e', glyph:'🦕', story: genericStory },
    { key:'min', file:'./ministries.geojson', label:'Ministries', color:'#c084fc', glyph:'🕊', story: minStory }
  ];
  window.__digPackLayers = [];
  const byKey = {};
  DEFS.forEach(def => {
    const fc = { type:'FeatureCollection', features:[] };
    const icon = L.divIcon({ className:'dig-pin', iconSize:[26,26], iconAnchor:[13,13],
      html:`<div title="${esc(def.label)}" style="width:24px;height:24px;border-radius:50%;background:#0f172a;border:2px solid ${def.color};display:flex;align-items:center;justify-content:center;font-size:13px">${def.glyph}</div>` });
    const layer = digMakeClusterLayer(fc, {
      pointToLayer: (f, ll) => L.marker(ll, { icon }),
      onEachFeature: (f, lyr) => lyr.on('click', () => def.story(def, f.properties, f.geometry))
    });
    def.fc = fc; def.layer = layer; byKey[def.key] = def;
    window.__digPackLayers.push(def);
    bindToggle('tog-pack-' + def.key, (e) => { if(e.target.checked) layer.addTo(map); else map.removeLayer(layer); });
    fetch(def.file, { cache:'no-store' }).then(r => { if(!r.ok) throw new Error(def.file+' '+r.status); return r.json(); }).then(data => {
      fc.features = (data.features||[]).filter(f => f && f.geometry && f.geometry.coordinates && f.geometry.coordinates[0] != null);
      if(def.key === 'ck') def.note = data.layer_note || '';
      if(def.key === 'min') MIN_HOLD = (data.metadata && data.metadata.link_hold) || [];
      try { if(layer._digIsCluster && typeof layer._digRebuild === 'function') layer._digRebuild(fc); else { layer.clearLayers(); layer.addData(fc); } } catch(e){}
      if(typeof window.__digRebuildSiteSearch === 'function') window.__digRebuildSiteSearch();
    }).catch(err => console.warn('Pack layer load failed', def.key, err));
  });
  window.__digShowPackStory = function(key, p, g){ const d = byKey[key]; if(d) d.story(d, p, g); };
  window.__digEnsurePackLayerOn = function(key){ const t = document.getElementById('tog-pack-' + key); if(t && !t.checked){ t.checked = true; t.dispatchEvent(new Event('change')); } };

  /* CCTV enabled: filter overlay of pins with an official public webcam nearby (link-out only). */
  let CCTV = [];
  const cctvLayer = L.layerGroup();
  const camIcon = L.divIcon({ className:'dig-pin', iconSize:[22,22], iconAnchor:[11,11],
    html:`<div title="CCTV enabled" style="width:20px;height:20px;border-radius:50%;background:#022c22;border:2px solid #10b981;display:flex;align-items:center;justify-content:center;font-size:11px">📷</div>` });
  function cctvFor(p){
    if(!p || !p.id) return null;
    const ids = String(p.id).split(',').map(s=>s.trim());
    return CCTV.find(c => String(c.pin_id).split(',').map(s=>s.trim()).some(x => ids.indexOf(x) >= 0)) || null;
  }
  window.__digCctvFor = cctvFor;
  function cctvSectionHtml(c){
    const li = c.cameras.map(x => `<li>${link(x.url, x.name)}${x.label?` <span class="muted">(${esc(x.label)})</span>`:''} <span class="muted">— about ${esc(x.km)} km away</span></li>`).join('');
    return `<div class="story-sec cctv-sec"><h3>📷 CCTV enabled — public webcam</h3><ul>${li}</ul><p class="muted">Opens the camera operator's public page in a new tab. Link-out only; nothing is embedded or saved here. Live view may be unavailable, and the camera spot is approximate.</p></div>`;
  }
  const _noteStorySite = window.noteStorySite || noteStorySite;
  noteStorySite = function(p, geom){ window._digLastStoryProps = p; return _noteStorySite.apply(this, arguments); };
  const _openStoryPanel = openStoryPanel;
  openStoryPanel = function(){
    try {
      const body = storyBodyEl(); const c = cctvFor(window._digLastStoryProps);
      if(body && c && !body.querySelector('.cctv-sec')) body.insertAdjacentHTML('beforeend', cctvSectionHtml(c));
    } catch(e){}
    return _openStoryPanel.apply(this, arguments);
  };
  fetch('./cctv-webcams.json', { cache:'no-store' }).then(r => r.json()).then(data => {
    CCTV = data.pins || [];
    CCTV.forEach(c => {
      const want = String(c.pin_id).split(',')[0].trim();
      const hit = (typeof findSiteFeatureById === 'function') ? findSiteFeatureById(want) : null;
      const co = hit && hit.geom && hit.geom.type === 'Point' ? hit.geom.coordinates : null;
      if(!co) return;
      const m = L.marker([co[1], co[0]], { icon: camIcon, title: c.pin_name });
      m.on('click', () => { if(window.openSiteById) window.openSiteById(want); });
      cctvLayer.addLayer(m);
    });
    const n = document.getElementById('cctv-count'); if(n) n.textContent = '(' + cctvLayer.getLayers().length + ')'; /* bi: cctv count = pins shown */
  }).catch(err => console.warn('CCTV list load failed', err));
  bindToggle('tog-cctv', (e) => { if(e.target.checked) cctvLayer.addTo(map); else map.removeLayer(cctvLayer); });
})();
