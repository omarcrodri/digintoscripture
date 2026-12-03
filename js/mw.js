/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* bf: Mission Work — upcoming trips from organizations' own pages (mission-trips.json); opt-in layer */
(function mwInit(){
  const map = window._digMap || (typeof window.map !== 'undefined' ? window.map : null);
  if(!map || !window.L) return;
  const esc = s => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const TYPE = { 'medical':'Medical', 'building':'Building', 'teaching-evangelism':'Teaching / evangelism', 'disaster-relief':'Disaster relief', 'other':'Other' };
  const btn = document.getElementById('btn-mission'), sheet = document.getElementById('mission-sheet');
  const tog = document.getElementById('tog-mission-work');
  const listEl = document.getElementById('mw-list'), countEl = document.getElementById('mw-count');
  const F = { month: document.getElementById('mw-f-month'), region: document.getElementById('mw-f-region'), type: document.getElementById('mw-f-type'), org: document.getElementById('mw-f-org') };
  let ALL = [], SHOWN = [];
  const today = new Date(); const todayIso = today.getFullYear() + '-' + String(today.getMonth()+1).padStart(2,'0') + '-' + String(today.getDate()).padStart(2,'0');
  const endKey = t => t.end || (t.month_end ? t.month_end + '-31' : '');
  const startKey = t => t.start || (t.month_start ? t.month_start + '-01' : '');
  const ym = s => { const [y,m] = String(s).split('-'); return MON[(+m)-1] + ' ' + y; };
  const fmtD = s => { const [y,m,d] = String(s).split('-'); return MON[(+m)-1] + ' ' + (+d) + ', ' + y; };
  function when(t){
    if(t.creative_access) return t.month_start === t.month_end ? ym(t.month_start) : ym(t.month_start) + ' – ' + ym(t.month_end);
    return fmtD(t.start) + ' – ' + fmtD(t.end);
  }
  function status(t){ return endKey(t) && endKey(t) < todayIso ? 'Past' : (t.status || 'Upcoming'); }
  function monthsOf(t){ const out = []; let s = startKey(t).slice(0,7), e = endKey(t).slice(0,7); let [y,m] = s.split('-').map(Number); while(s <= e && out.length < 24){ out.push(s); m++; if(m>12){m=1;y++;} s = y + '-' + String(m).padStart(2,'0'); } return out; }
  const layer = (typeof digMakeClusterLayer === 'function')
    ? digMakeClusterLayer({ type:'FeatureCollection', features:[] }, { pointToLayer:(f, ll) => L.marker(ll, { icon: mkIcon(f.properties), title: f.properties.org + ' — ' + f.properties.place }), onEachFeature:(f, lyr) => lyr.on('click', () => showTrip(f.properties)) })
    : L.geoJSON(null, { pointToLayer:(f, ll) => L.marker(ll, { icon: mkIcon(f.properties) }), onEachFeature:(f, lyr) => lyr.on('click', () => showTrip(f.properties)) });
  function mkIcon(p){ return L.divIcon({ className:'dig-pin', iconSize:[26,26], iconAnchor:[13,13], html:`<div class="mw-pin${p.creative_access?' ca':''}" title="Mission Work">✚</div>` }); }
  function fc(trips){ return { type:'FeatureCollection', features: trips.filter(t => Array.isArray(t.coords)).map(t => ({ type:'Feature', geometry:{ type:'Point', coordinates:t.coords }, properties:t })) }; }
  function repaint(){
    const data = fc(SHOWN);
    try { if(layer._digIsCluster && typeof layer._digRebuild === 'function') layer._digRebuild(data); else { layer.clearLayers(); layer.addData(data); } } catch(e){ console.warn('mw paint', e); }
  }
  function setPins(on){
    if(tog && tog.checked !== on){ tog.checked = on; }
    if(on){ if(!map.hasLayer(layer)) layer.addTo(map); } else if(map.hasLayer(layer)) map.removeLayer(layer);
    const hb = document.getElementById('mw-hide-pins'); if(hb) hb.textContent = on ? 'Hide trip pins' : 'Show trip pins';
  }
  if(tog) tog.addEventListener('change', e => setPins(e.target.checked));
  function fillSelect(sel, vals, label){ if(!sel) return; const cur = sel.value; sel.innerHTML = `<option value="">${label}</option>` + vals.map(([v,t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join(''); sel.value = cur; }
  function applyFilters(){
    const f = { month:F.month.value, region:F.region.value, type:F.type.value, org:F.org.value };
    SHOWN = ALL.filter(t => (!f.month || monthsOf(t).indexOf(f.month) >= 0) && (!f.region || t.region === f.region) && (!f.type || t.type === f.type) && (!f.org || t.org === f.org));
    const unmapped = SHOWN.filter(t => !Array.isArray(t.coords)).length;
    countEl.textContent = SHOWN.length + ' upcoming trip' + (SHOWN.length===1?'':'s') + (unmapped ? ` · ${unmapped} listed without a map pin (region only, for safety)` : '');
    listEl.innerHTML = SHOWN.map(t => `<li class="mw-item" tabindex="0" data-id="${esc(t.id)}"><b>${esc(t.org)}</b><span class="mw-sub">${esc(t.place)} · ${esc(when(t))}</span><br><span class="mw-badge s-${esc(status(t))}">${esc(status(t))}</span><span class="mw-badge">${esc(TYPE[t.type]||t.type)}</span>${t.creative_access?'<span class="mw-badge ca">Country/month only</span>':''}</li>`).join('') || '<li class="mw-sub">No trips match these filters.</li>';
    repaint();
  }
  Object.values(F).forEach(s => s && s.addEventListener('change', applyFilters));
  listEl.addEventListener('click', e => { const li = e.target.closest('.mw-item'); if(!li) return; const t = ALL.find(x => x.id === li.dataset.id); if(t) openTrip(t); });
  listEl.addEventListener('keydown', e => { if(e.key !== 'Enter') return; const li = e.target.closest('.mw-item'); if(!li) return; const t = ALL.find(x => x.id === li.dataset.id); if(t) openTrip(t); });
  function openTrip(t){
    closeSheet();
    if(Array.isArray(t.coords)){ setPins(true); try { map.flyTo([t.coords[1], t.coords[0]], Math.max(map.getZoom(), t.pin_precision === 'approximate city' ? 7 : 5), { duration: .8 }); } catch(e){} }
    showTrip(t);
  }
  function showTrip(t){
    const el = (typeof storyBodyEl === 'function') ? storyBodyEl() : document.getElementById('story-body');
    if(!el) return;
    const p = Object.assign({}, t, { name: t.org + ' — ' + t.place, source_status: 'live', source_checked: t.last_checked });
    window._digStoryLayerHint = 'mission-work';
    try { if(typeof noteStorySite === 'function') noteStorySite(p, Array.isArray(t.coords) ? { type:'Point', coordinates:t.coords } : null); } catch(e){ window._digLastStoryProps = p; }
    const st = status(t);
    const li = (k, v) => v ? `<li><b>${k}:</b> ${esc(v)}</li>` : '';
    const near = (t.near||[]).map(n => `<li><a href="#" class="mw-near" data-id="${esc(n.id)}">${esc(n.name)}</a> <span class="muted">(${esc(n.kind)}, about ${esc(n.km)} km)</span></li>`).join('');
    const minLink = t.ministries_pin ? `<p><a href="#" class="mw-near" data-id="${esc(t.ministries_pin)}">Open this organization in the Ministries layer</a></p>` : '';
    el.innerHTML = `<div class="tag" style="background:#0f172a;border-color:#22c55e;color:#f0fdf4">Mission Work</div>
      <h2 style="margin:6px 0 2px">${esc(t.org)}</h2>
      <p style="margin:0 0 6px">${esc(t.place)} · ${esc(when(t))}</p>
      <p><span class="mw-badge s-${esc(st)}">${esc(st)}</span><span class="mw-badge">${esc(TYPE[t.type]||t.type)}</span>${t.creative_access?'<span class="mw-badge ca">Country and month only</span>':''}</p>
      <div class="story-sec"><h3>About this trip</h3><p>${esc(t.summary)}</p><ul>
        ${li('Dates', when(t))}${li('Trip type', TYPE[t.type]||t.type)}${li('Cost', t.cost || 'Not listed on the trip page')}${li('Who can go', t.who)}${t.status_note?li('Status note', t.status_note):''}${li('Map pin', t.pin_precision)}
      </ul>${t.creative_access?'<p class="muted">This trip goes to a place where Christian work is restricted, so only the country (or region) and month are shown here. Details are on the official page.</p>':''}</div>
      <div class="story-sec"><h3>Join</h3><p><a class="mw-signup" href="${esc(t.signup_url)}" target="_blank" rel="noopener noreferrer">Sign up on the official page</a></p><p class="muted">Dates, cost and openings can change. Confirm everything on the organization’s page.</p></div>
      <div class="story-sec"><h3>Nearby Bible places</h3>${near ? '<ul>' + near + '</ul>' : '<p class="muted">No Bible-place pins within about 300 km.</p>'}${minLink}</div>
      <div class="story-sec"><h3>Sources</h3><ul><li><a href="${esc(t.source_url)}" target="_blank" rel="noopener noreferrer">${esc(t.org)} trip page</a> <span class="muted">(last checked ${esc(t.last_checked)})</span></li>${t.org_url && t.org_url !== t.source_url ? `<li><a href="${esc(t.org_url)}" target="_blank" rel="noopener noreferrer">${esc(t.org)}: all trips</a></li>` : ''}</ul>
      <p class="muted">Summary written for this map. Links only; no organization logos or copied text.</p></div>
      <p><button type="button" class="mw-back" style="appearance:none;border:1px solid #22c55e;background:#052e16;color:#bbf7d0;border-radius:8px;padding:6px 12px;font-weight:600">Back to Mission Work list</button></p>`;
    el.querySelectorAll('.mw-near').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); if(window.openSiteById) window.openSiteById(a.dataset.id); }));
    const back = el.querySelector('.mw-back'); if(back) back.addEventListener('click', () => openSheet());
    if(typeof openStoryPanel === 'function') openStoryPanel();
  }
  function openSheet(){
    if(!sheet) return; sheet.hidden = false; btn.setAttribute('aria-expanded','true');
    if(!map.hasLayer(layer)) setPins(true);
    if(window._mwLoaded === false) load();
  }
  function closeSheet(){ if(!sheet) return; sheet.hidden = true; btn.setAttribute('aria-expanded','false'); }
  window.__mwOpenSheet = openSheet; window.__mwCloseSheet = closeSheet;
  if(btn) btn.addEventListener('click', () => { if(sheet.hidden) openSheet(); else closeSheet(); });
  const closeBtn = document.getElementById('mw-close'); if(closeBtn) closeBtn.addEventListener('click', closeSheet);
  const hideBtn = document.getElementById('mw-hide-pins'); if(hideBtn) hideBtn.addEventListener('click', () => setPins(!map.hasLayer(layer)));
  window._mwLoaded = false;
  function load(){
    window._mwLoaded = null;
    fetch('./mission-trips.json', { cache:'no-store' }).then(r => { if(!r.ok) throw new Error('mission-trips.json ' + r.status); return r.json(); }).then(d => {
      ALL = (d.trips||[]).filter(t => status(t) !== 'Past').sort((a,b) => startKey(a) < startKey(b) ? -1 : 1);
      const months = [...new Set(ALL.flatMap(monthsOf))].sort();
      fillSelect(F.month, months.map(m => [m, ym(m)]), 'All months');
      fillSelect(F.region, [...new Set(ALL.map(t => t.region))].sort().map(v => [v, v]), 'All regions');
      fillSelect(F.type, [...new Set(ALL.map(t => t.type))].sort().map(v => [v, TYPE[v]||v]), 'All types');
      fillSelect(F.org, [...new Set(ALL.map(t => t.org))].sort().map(v => [v, v]), 'All organizations');
      window._mwLoaded = true; window.__mwCount = ALL.length;
      applyFilters();
    }).catch(err => { window._mwLoaded = false; countEl.textContent = 'Trips could not load. Try again later.'; console.warn('Mission Work load failed', err); });
  }
  load();
})();
