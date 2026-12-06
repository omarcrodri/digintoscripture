/* Split from index.html (issue #6). Structure only; behavior unchanged. */
const sponsorEbIcon = pinDot(LAYER_COLORS.sponsor_eb || '#f97316');
function sponsorCtaHtml(p){
  if(!p || !p.sponsor_id) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const bits = [];
  if(p.disclosure) bits.push(`<div class="sponsor-disclosure">${esc(p.disclosure)}</div>`);
  if(p.ministry_label) bits.push(`<p class="muted-src">${esc(p.ministry_label)}</p>`);
  if(p.surveyor_solidity) bits.push(`<p><b>Confidence:</b> ${esc(p.surveyor_solidity)}</p>`);
  if(p.surveyor_caveat) bits.push(`<p class="muted-src">${esc(p.surveyor_caveat)}</p>`);
  const row = [];
  if(p.sponsor_cta_url){
    row.push(`<a class="sponsor-cta-btn" href="${esc(p.sponsor_cta_url)}" target="_blank" rel="noopener">${esc(p.sponsor_cta_label || 'Their content (paywall)')}</a>`);
  }
  if(p.sponsor_cta_alt_url){
    row.push(`<a class="sponsor-cta-btn secondary" href="${esc(p.sponsor_cta_alt_url)}" target="_blank" rel="noopener">${esc(p.sponsor_cta_alt_label || 'More from sponsor')}</a>`);
  }
  if(p.sponsor_book_cta_url){
    row.push(`<a class="sponsor-cta-btn secondary" href="${esc(p.sponsor_book_cta_url)}" target="_blank" rel="noopener">${esc(p.sponsor_book_cta_label || 'Buy their book')}</a>`);
  }
  if(row.length) bits.push(`<div class="sponsor-cta-row">${row.join('')}</div>`);
  if(p.affiliate_disclosed){
    bits.push(`<p class="sponsor-aff-note">${esc(p.affiliate_note || 'Sponsor / affiliate — outbound purchase link; DigIntoScripture affiliate not negotiated yet.')}</p>`);
  }
  return bits.join('');
}
function showSponsorStory(p, label, geom){
  noteStorySite(p, geom);
  const el = storyBodyEl();
  el.innerHTML = `
    ${siteStatusBadgeHtml(p)}
    <div class="tag" style="background:#431407;border-color:#f97316;color:#ffedd5">${label}</div>
    ${siteTitleHtml(p)}
    ${coordsRowHtml(geom)}
    ${sponsorCtaHtml(p)}
    <p class="muted">${escHtml(p.attached_map_pin_id ? ('Attached to core pin: ' + p.attached_map_pin_id) : '')}</p>
    ${storySections({
      props: p,
      desc: (p.found||p.support||''),
      finds: p.support || p.found || '—',
      authors: p.notes || p.surveyor_caveat || '—',
      present: p.notes || '—',
      creationMinistry: '',
      authority: '',
      digHalt: ''
    })}`;
  openStoryPanel();
}
function escHtml(s){
  return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
}
var sponsorEbLayer = digMakeClusterLayer(SPONSOR_EB, {
  filter: featureMatchesEra,
  pointToLayer: (f, latlng) => L.marker(latlng, {icon: sponsorEbIcon}),
  onEachFeature: (f, layer) => {
    const p = f.properties;
    layer.on('click', () => showSponsorStory(p, 'Expedition: Bible (sponsor)', f.geometry));
  }
});



const sponsorSnrIcon = pinDot(LAYER_COLORS.sponsor_snr || '#2dd4bf');
var sponsorSnrLayer = digMakeClusterLayer(SPONSOR_SNR, {
  filter: featureMatchesEra,
  pointToLayer: (f, latlng) => L.marker(latlng, {icon: sponsorSnrIcon}),
  onEachFeature: (f, layer) => {
    const p = f.properties;
    layer.on('click', () => showSponsorStory(p, 'Expedition: Sergio & Rhoda (sponsor)', f.geometry));
  }
});

var otLayer = digMakeClusterLayer(OT, {
  filter: featureMatchesEra,
  pointToLayer: (f, latlng) => L.marker(latlng, {icon: digIcon('OT', f.properties)}),
  onEachFeature: (f, layer) => {
    const p = f.properties;
    layer.on('click', () => showDigStory(p,'OT dig', f.geometry));
  }
});
var ntLayer = digMakeClusterLayer(NT, {
  filter: featureMatchesEra,
  pointToLayer: (f, latlng) => L.marker(latlng, {icon: digIcon('NT', f.properties)}),
  onEachFeature: (f, layer) => {
    const p = f.properties;
    layer.on('click', () => showDigStory(p,'NT dig', f.geometry));
  }
});
var sgLayer = digMakeClusterLayer(SG, {
  filter: featureMatchesEra,
  pointToLayer: (f, latlng) => L.marker(latlng, {icon: sgIcon}),
  onEachFeature: (f, layer) => {
    const p = f.properties;
    layer.on('click', () => showSgStory(p, f.geometry));
  }
});
var chLayer = digMakeClusterLayer(CH, {
  filter: featureMatchesEra,
  pointToLayer: (f, latlng) => L.marker(latlng, {icon: chIcon}),
  onEachFeature: (f, layer) => {
    const p = f.properties;
    layer.on('click', () => showContestedStory(p, f.geometry));
  }
});


var apLayer = digMakeClusterLayer(AP, {
  filter: featureMatchesEra,
  pointToLayer: (f, latlng) => L.marker(latlng, {icon: apIcon}),
  onEachFeature: (f, layer) => {
    const p = f.properties;
    layer.on('click', () => showApostleStory(p, f.geometry));
  }
});


const MIN_COLORS = {paul: LAYER_COLORS.paul, peter: LAYER_COLORS.peter, philip: LAYER_COLORS.philip, john: LAYER_COLORS.john};
/* Ministries path layers removed from Layers tray / map (build 20261001-ae).
   MIN FeatureCollection stays loaded for Discover / findSiteFeatureById (e.g. MIN-PHILIP-ACTS8). */
const minLayers = {};
function ministryEndpointLatLngs(geom){
  if(!geom) return [];
  if(geom.type === 'LineString' && geom.coordinates && geom.coordinates.length){
    const a = geom.coordinates[0];
    const b = geom.coordinates[geom.coordinates.length - 1];
    return [[a[1], a[0]], [b[1], b[0]]];
  }
  if(geom.type === 'MultiLineString'){
    const out = [];
    (geom.coordinates || []).forEach(line => {
      if(!line || !line.length) return;
      const a = line[0], b = line[line.length - 1];
      out.push([a[1], a[0]], [b[1], b[0]]);
    });
    return out;
  }
  return [];
}
function syncMinLayers(){
  /* no-op: Paul/Peter/Philip/John path toggles removed; never paint MIN routes */
  if(typeof syncLegend === 'function') syncLegend();
}
function showMinistryStory(p, geom){
  noteStorySite(p, geom);
  const el = storyBodyEl();
  const col = MIN_COLORS[p.apostle_id]||'#38bdf8';
  el.innerHTML = `
    <div class="tag" style="background:#0c4a6e;border-color:${col};color:#e0f2fe">Apostle Ministries · ${p.source_basis}</div>
    ${siteTitleHtml(p)}
    ${coordsRowHtml(geom)}
    ${siteActionsHtml(p)}
    <p class="muted">${p.acts_refs||''} · ${p.stop_count||''} stops</p>
    ${storySections({
      props: p,
      desc: (p.honesty||'') + ' Stops: ' + (p.stops||[]).join(' → '),
      images: [],
      finds: 'Route is a schematic LineString between named Acts/tradition places — not a surveyed ancient road dig.',
      authors: 'Primary narrative: Acts of the Apostles' + (p.source_basis==='tradition' ? '; later church tradition for dashed legs.' : '.'),
      present: 'Compare with NT dig pins at overlapping cities (Ephesus, Corinth, Caesarea, Rome, etc.).',
      creationMinistry: formatCreationMinistry(p),
      authority: formatSiteAuthority(p),
      digHalt: formatDigHalt(p)
    })}`;
  openStoryPanel();
}


const TRADE_COLOR = LAYER_COLORS.trade;
var tradeLayer = L.geoJSON(TRADE, {
  filter: featureMatchesEra,
  style: (f) => ({
    color: TRADE_COLOR,
    weight: f.properties.feature_kind==='hub' ? 0 : 4,
    opacity: 0.88,
    dashArray: null
  }),
  pointToLayer: (f, latlng) => L.marker(latlng, {icon: tradeHubIcon}),
  onEachFeature: (f, layer) => {
    const p = f.properties;
    const isHub = p.feature_kind==='hub' || f.geometry.type==='Point';
    layer.on('click', () => showTradeStory(p, f.geometry));
  }
});


/* ---- Event routes (build 20261001-n) — site-truth field notes; unclustered LineStrings; off by default ---- */
var EVENT_ROUTE_LAYER_META = {
  'event_route_exodus_main': { toggle: 'tog-ev-exodus-main', legend: 'ev-exodus-main', color: '#f59e0b', dash: '10 6', label: "Exodus path (main)" },
  'event_route_exodus_branch_aqaba': { toggle: 'tog-ev-exodus-aqaba', legend: 'ev-exodus-aqaba', color: '#fb923c', dash: '4 6', label: "Exodus alt (Aqaba/Midian)" },
  'event_route_exodus_branch_ne_delta': { toggle: 'tog-ev-exodus-nedelta', legend: 'ev-exodus-nedelta', color: '#eab308', dash: '4 6', label: "Exodus alt (NE Delta)" },
  'event_route_assyrian_deportation': { toggle: 'tog-ev-assyrian', legend: 'ev-assyrian', color: '#dc2626', dash: '8 6', label: "Assyrian deportation" },
  'event_route_babylonian_exile': { toggle: 'tog-ev-babylon', legend: 'ev-babylon', color: '#7c3aed', dash: '8 6', label: "Babylonian exile" },
  'event_route_return_from_exile': { toggle: 'tog-ev-return', legend: 'ev-return', color: '#059669', dash: '8 6', label: "Return from exile" },
  'event_route_holy_family_egypt': { toggle: 'tog-ev-holy-family', legend: 'ev-holy-family', color: '#0284c7', dash: '10 6', label: "Holy Family Egypt path" },
  'event_route_passion_week': { toggle: 'tog-ev-passion', legend: 'ev-passion', color: '#be123c', dash: '6 5', label: "Passion Week path" },
  'event_route_abraham_migration': { toggle: 'tog-ev-abraham', legend: 'ev-abraham', color: '#a16207', dash: '10 6', label: "Abraham migration" }
};
var eventRouteLayers = {};

function eventAttachmentsForPin(pinId){
  if(!pinId || !EVENT_ATTACHMENTS || !EVENT_ATTACHMENTS.length) return [];
  return EVENT_ATTACHMENTS.filter(a => a && pinIdsRelated(a.pin_id, pinId));
}

function destructionYearLabel(h){
  if(String(h) === '70') return 'AD 70';
  if(String(h) === '701' || String(h) === '586') return String(h) + ' BC';
  return String(h);
}
function destructionBeatsForPin(pinId){
  if(!pinId) return [];
  const sel = (typeof selectedDestructionHorizons === 'function') ? selectedDestructionHorizons() : null;
  return (DESTRUCTION_HORIZONS || []).filter(t => t && t.pin_id === pinId && (sel == null || sel.indexOf(String(t.horizon)) !== -1));
}
function destructionBeatsHtml(p){
  if(!p || !p.id) return '';
  const atts = destructionBeatsForPin(p.id);
  if(!atts.length) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const blocks = atts.map(a => {
    const year = destructionYearLabel(a.horizon);
    const bits = [];
    bits.push(`<div class="tag" style="background:#0f172a;border-color:#64748b;color:#e2e8f0">Destruction · ${esc(year)}${a.solidity ? ' · ' + esc(a.solidity) : ''}</div>`);
    if(a.claim || a.beat_text) bits.push(`<p>${esc(a.claim || a.beat_text)}</p>`);
    if(a.caveats) bits.push(`<p class="muted"><b>Caveat:</b> ${esc(a.caveats)}</p>`);
    if(a.solidity) bits.push(`<p class="muted"><b>Solidity:</b> ${esc(a.solidity)}</p>`);
    const refs = Array.isArray(a.lsb_refs) ? a.lsb_refs.filter(Boolean).join('; ') : (a.lsb_refs || '');
    if(refs && typeof formatVersesLsb === 'function') bits.push(formatVersesLsb(refs));
    return `<div class="event-attachment-beat">${bits.join('')}</div>`;
  }).join('');
  return `<div class="story-sec"><h3>Destruction horizon</h3><p class="muted">Tag on this existing pin — not a new marker.</p>${blocks}</div>`;
}
function eventAttachmentsHtml(p){
  if(!p || !p.id) return '';
  const atts = eventAttachmentsForPin(p.id);
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const tagLabel = (t) => String(t||'event').replace(/_/g,' ');
  let events = '';
  if(atts.length){
    const blocks = atts.map(a => {
      const bits = [];
      bits.push(`<div class="tag" style="background:#0f172a;border-color:#64748b;color:#e2e8f0">Events · ${esc(tagLabel(a.event_tag))}${a.solidity ? ' · ' + esc(a.solidity) : ''}</div>`);
      if(a.beat_text) bits.push(`<p>${esc(a.beat_text)}</p>`);
      if(a.lsb_refs && a.lsb_refs.length) bits.push(formatVersesLSB(a.lsb_refs));
      if(a.caveats) bits.push(`<p class="muted"><b>Caveat:</b> ${esc(a.caveats)}</p>`);
      if(a.solidity) bits.push(`<p class="muted"><b>Solidity:</b> ${esc(a.solidity)}</p>`);
      return `<div class="event-attachment-beat">${bits.join('')}</div>`;
    }).join('');
    events = `<div class="story-sec"><h3>Events</h3><p class="muted">Story beats attached to this existing pin — no duplicate dig marker.</p>${blocks}</div>`;
  }
  const dest = destructionBeatsHtml(p);
  return events + dest;
}
window.eventAttachmentsForPin = eventAttachmentsForPin;
window.eventAttachmentsHtml = eventAttachmentsHtml;

function showEventRouteStory(p, geom){
  noteStorySite(p, geom);
  const el = storyBodyEl();
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const col = p.color || '#94a3b8';
  const stops = (p.waypoints||[]).map(w => esc(w.name||w.pin_id||'stop')).filter(Boolean);
  const stopLine = stops.length ? `<p class="muted"><b>Stops:</b> ${stops.join(' → ')}</p>` : '';
  const branchBits = [];
  if(p.branch_label) branchBits.push(esc(p.branch_label));
  if(p.branches && p.branches.length){
    branchBits.push(p.branches.map(b => esc(b.branch_label||b.branch_id)).join(' · '));
  }
  const branchHtml = branchBits.length ? `<p class="muted"><b>Branch:</b> ${branchBits.join(' · ')}</p>` : '';
  const solidity = p.solidity ? `<p class="muted"><b>Solidity:</b> ${esc(p.solidity)}</p>` : '';
  const caveats = p.caveats ? `<p class="muted"><b>Caveat:</b> ${esc(p.caveats)}</p>` : '';
  const claim = p.claim ? `<p>${esc(p.claim)}</p>` : (p.short_blurb ? `<p>${esc(p.short_blurb)}</p>` : '');
  const src = publicSources(Array.isArray(p.sources) ? p.sources.join('; ') : (p.sources||''));
  el.innerHTML = `
    <div class="tag" style="background:#0f172a;border-color:${esc(col)};color:#e2e8f0">Event route · ${esc(p.solidity||'schematic')}</div>
    ${siteTitleHtml(p)}
    <p class="muted">Approximate story path — not a surveyed GPS track</p>
    ${coordsRowHtml(geom)}
    ${branchHtml}
    ${solidity}
    ${caveats}
    ${formatVersesLSB(p.lsb_refs)}
    ${stopLine}
    ${storySections({
      props: p,
      desc: claim || p.notes || '',
      images: [],
      finds: 'Schematic LineString / MultiLineString between published map nodes. Pin-gap waypoints are route vertices only — not dig markers.',
      authors: trunc(src,420) || '',
      present: p.notes || 'Compare with dig / wilderness / miracle pins along the path.',
      creationMinistry: '',
      authority: '',
      digHalt: ''
    })}
    ${src ? `<p class="muted"><b>Sources:</b> ${esc(trunc(src,360))}</p>` : ''}`;
  openStoryPanel();
}

Object.keys(EVENT_ROUTE_LAYER_META).forEach(function(lk){
  const meta = EVENT_ROUTE_LAYER_META[lk];
  const feats = {
    type: 'FeatureCollection',
    features: (EVENT_ROUTES.features || []).filter(f => (f.properties && (f.properties.layer_key === lk || f.properties.layer === lk)))
  };
  const layer = L.geoJSON(feats, {
    style: (f) => {
      const p = f.properties || {};
      return {
        color: p.color || meta.color,
        weight: 4,
        opacity: 0.88,
        dashArray: p.dash_array || meta.dash
      };
    },
    onEachFeature: (f, lyr) => {
      lyr.on('click', () => showEventRouteStory(f.properties || {}, f.geometry));
    }
  });
  eventRouteLayers[lk] = layer;
});

function syncEventRouteLayer(lk){
  const meta = EVENT_ROUTE_LAYER_META[lk];
  const lyr = eventRouteLayers[lk];
  if(!meta || !lyr) return;
  const on = !!document.getElementById(meta.toggle)?.checked;
  if(on){ if(!map.hasLayer(lyr)) lyr.addTo(map); }
  else { if(map.hasLayer(lyr)) map.removeLayer(lyr); }
}
function syncAllEventRouteLayers(){
  Object.keys(EVENT_ROUTE_LAYER_META).forEach(syncEventRouteLayer);
  syncLegend();
}
window.syncAllEventRouteLayers = syncAllEventRouteLayers;
window.eventRouteLayers = eventRouteLayers;

var prophetsLayer = digMakeClusterLayer(PROPHETS, {
  filter: featureMatchesEra,
  pointToLayer: (f, latlng) => {
    const u = (f.properties.confidence==='unconfirmed');
    return L.marker(latlng, {icon: u ? prophetIconUnconfirmed : prophetIcon});
  },
  onEachFeature: (f, layer) => {
    const p = f.properties;
    layer.on('click', () => showProphetStory(p, f.geometry));
  }
});

var miraclesLayer = digMakeClusterLayer(MIRACLES, {
  filter: featureMatchesEra,
  pointToLayer: (f, latlng) => {
    if (f.properties.marker_style === 'wooden_cross') {
      return L.marker(latlng, {icon: woodenCrossIcon});
    }
    const u = (f.properties.confidence==='unconfirmed');
    return L.marker(latlng, {icon: u ? miracleIconUnconfirmed : miracleIcon});
  },
  onEachFeature: (f, layer) => {
    const p = f.properties;
    layer.on('click', () => showMiracleStory(p, f.geometry));
  }
});

function showTradeStory(p, geom){
  noteStorySite(p, geom);
  const el = storyBodyEl();
  const sites = (p.connected_sites||[]).join(', ');
  el.innerHTML = `
    <div class="tag" style="background:#7c2d12;border-color:#c2410c;color:#ffedd5">Trade routes · ${p.confidence||''}</div>
    ${unconfirmedBadge(p)}
    ${honestySolidityHtml(p)}
    ${siteTitleHtml(p)}
    <p class="muted">${p.period||''}${p.feature_kind==='hub'?' · hub':''}</p>
    ${coordsRowHtml(geom)}
    ${siteActionsHtml(p)}
    ${formatVersesLSB(p.verses)}${typeof divineNameHtml==='function'?divineNameHtml(p):''}
    ${storySections({
      props: p,
      desc: (p.goods_ideas||'') + (sites ? ' Connected map sites: ' + sites + '.' : '') + ' ' + (p.notes||''),
      images: [],
      finds: 'Schematic corridor / hub — not a single excavated roadbed unless a dig pin says otherwise. ' + (p.notes||''),
      authors: trunc(publicSources(p.sources),420) || '',
      present: p.notes || 'Compare with OT/NT dig pins along the corridor.',
      creationMinistry: formatCreationMinistry(p),
      authority: formatSiteAuthority(p),
    digHalt: false
    })}
    ${p.sources ? `<p class="muted"><b>Sources:</b> ${trunc(publicSources(p.sources),360)}</p>` : ''}`;
  openStoryPanel();
}

function showProphetStory(p, geom){
  noteStorySite(p, geom);
  window._digStoryLayerHint = 'prophets';
  const el = storyBodyEl();
  el.innerHTML = `
    <div class="tag" style="background:#312e81;border-color:#4338ca;color:#e0e7ff">Prophets · ${p.confidence||''}</div>
    ${unconfirmedBadge(p)}
    ${honestySolidityHtml(p)}
    ${siteTitleHtml(p)}
    ${strongsLine(p)}
    ${_bgDotLine(p.location, p.prophet)}
    ${coordsRowHtml(geom)}
    ${siteActionsHtml(p)}
    ${formatVersesLSB(p.verses)}${typeof divineNameHtml==='function'?divineNameHtml(p):''}
    ${storySections({
      props: p,
      desc: p.what_ministered || '',
      images: [],
      findsHtml: _bgFindsHtml(p),
      finds: p.notes || 'Ministry location pin — tradition vs dig honesty in notes.',
      authors: trunc(publicSources(p.sources),420) || '',
      present: p.notes || p.location || '—',
      creationMinistry: formatCreationMinistry(p),
      authority: formatSiteAuthority(p),
    digHalt: formatDigHalt(p)
    })}
    ${typeof eventAttachmentsHtml === 'function' ? eventAttachmentsHtml(p) : ''}
    ${p.sources ? `<p class="muted"><b>Sources:</b> ${trunc(publicSources(p.sources),360)}</p>` : ''}`;
  openStoryPanel();
}

function showMiracleStory(p, geom){
  noteStorySite(p, geom);
  const el = storyBodyEl();
  el.innerHTML = `
    <div class="tag" style="background:#713f12;border-color:#D4AF37;color:#fef3c7">Jesus miracles · ${p.confidence||''}</div>
    ${unconfirmedBadge(p)}
    ${honestySolidityHtml(p)}
    ${siteTitleHtml(p)}
    ${strongsLine(p)}
    ${_bgDotLine(p.location, p.gospel_refs)}
    ${coordsRowHtml(geom)}
    ${siteActionsHtml(p)}
    ${p.marker_style==='wooden_cross' ? '<p class="muted"><b>Map marker:</b> wooden cross (Golgotha / Calvary crucifixion site).</p>' : ''}
    ${formatVersesLSB(p.verses)}${typeof divineNameHtml==='function'?divineNameHtml(p):''}
    ${storySections({
      props: p,
      desc: p.miracle_summary || '',
      images: [],
      findsHtml: _bgFindsHtml(p),
      finds: p.notes || 'Gospel event place — see honesty notes for contested site IDs.',
      authors: trunc(publicSources(p.sources),420) || '',
      present: p.notes || p.location || '—',
      creationMinistry: formatCreationMinistry(p),
      authority: formatSiteAuthority(p),
    digHalt: formatDigHalt(p)
    })}
    ${typeof eventAttachmentsHtml === 'function' ? eventAttachmentsHtml(p) : ''}
    ${p.sources ? `<p class="muted"><b>Sources:</b> ${trunc(publicSources(p.sources),360)}</p>` : ''}`;
  openStoryPanel();
}



var wildernessLayer = digMakeClusterLayer(WILDERNESS, {
  filter: featureMatchesEra,
  pointToLayer: (f, latlng) => {
    const c = f.properties.confidence || '';
    const u = (c === 'unconfirmed' || c === 'debated');
    return L.marker(latlng, {icon: u ? wildernessIconUnconfirmed : wildernessIcon});
  },
  onEachFeature: (f, layer) => {
    const p = f.properties;
    const stage = p.wilderness_stage ? ` · ${p.wilderness_stage}` : '';
    const order = (p.itinerary_order != null) ? ` · Num33 #${p.itinerary_order}` : '';
    layer.on('click', () => showWildernessStory(p, f.geometry));
  }
});

function showWildernessStory(p, geom){
  noteStorySite(p, geom);
  window._digStoryLayerHint = 'exodus-wilderness';
  const el = storyBodyEl();
  const stage = p.wilderness_stage ? ` · ${p.wilderness_stage}` : '';
  const order = (p.itinerary_order != null) ? ` · itinerary #${p.itinerary_order}` : '';
  el.innerHTML = `
    <div class="tag" style="background:#5c4033;border-color:#C19A6B;color:#f5e6d3">Exodus wilderness · ${p.confidence||''}${stage}${order}</div>
    ${unconfirmedBadge(p)}
    ${honestySolidityHtml(p)}
    ${siteTitleHtml(p)}
    ${strongsLine(p)}
    <p class="muted">${p.location||''}${p.biblical_name ? ' · ' + p.biblical_name : ''}</p>
    ${coordsRowHtml(geom)}
    ${siteActionsHtml(p)}
    ${formatVersesLSB(p.verses)}${typeof divineNameHtml==='function'?divineNameHtml(p):''}
    ${storySections({
      props: p,
      desc: p.what_happened || '',
      images: [],
      findsHtml: _bgFindsHtml(p),
      finds: p.notes || 'Wilderness itinerary pin — see confidence and notes for coordinate honesty.',
      authors: trunc(publicSources(p.sources),420) || '',
      present: p.notes || p.location || '—',
      creationMinistry: formatCreationMinistry(p),
      authority: formatSiteAuthority(p),
    digHalt: formatDigHalt(p)
    })}
    ${typeof eventAttachmentsHtml === 'function' ? eventAttachmentsHtml(p) : ''}
    ${p.sources ? `<p class="muted"><b>Sources:</b> ${trunc(publicSources(p.sources),360)}</p>` : ''}`;
  openStoryPanel();
}



/* ---- Gallery + Artifacts v1 (build 20261001-k); site status (build 20261001-l); cluster (build 20261001-m); event routes (build 20261001-n) ---- */
var ARTIFACTS = {type:'FeatureCollection', features:[]};
var SITE_GALLERIES = [];
const CAUTION_GALLERY_HOSTS = new Set(['cityofdavid.org.il','magdala.org']);
window.ARTIFACTS = ARTIFACTS;
window.SITE_GALLERIES = SITE_GALLERIES;

function pinIdTokens(id){
  return String(id == null ? '' : id).split(',').map(x => x.trim()).filter(Boolean);
}
function pinIdsRelated(a, b){
  if(!a || !b) return false;
  if(a === b) return true;
  const ta = pinIdTokens(a), tb = pinIdTokens(b);
  if(!ta.length || !tb.length) return false;
  return ta.some(t => tb.includes(t)) || tb.some(t => ta.includes(t));
}
window.pinIdsRelated = pinIdsRelated;

function hostFromUrl(url){
  if(!url) return '';
  try { return new URL(url).hostname.replace(/^www\./,''); } catch(e){ return ''; }
}

function matchSiteGalleriesForPin(pinId){
  const rows = SITE_GALLERIES || [];
  return rows.filter(g => g && pinIdsRelated(g.pin_id, pinId));
}

function artifactsForDigPin(pinId){
  const feats = (ARTIFACTS && ARTIFACTS.features) || [];
  return feats.filter(f => {
    const p = f.properties || {};
    return pinIdsRelated(p.found_at_pin_id, pinId)
      || pinIdsRelated(p.also_findspot_pin, pinId)
      || pinIdsRelated(p.depicts_pin_id, pinId);
  }).map(f => f.properties);
}

function cautionNoteHtml(host, extraNote){
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const h = (host || '').replace(/^www\./,'');
  const bits = [];
  if(CAUTION_GALLERY_HOSTS.has(h)){
    bits.push('CAUTION host: ' + h + ' — tourism/pilgrimage lean; outbound OK, not dig consensus.');
  }
  if(extraNote) bits.push(String(extraNote));
  if(!bits.length) return '';
  return `<div class="caution-host-note" role="note">${bits.map(esc).join(' ')}</div>`;
}

function digPhotoGalleryHtml(p){
  if(!p || !p.id) return '';
  let matches = matchSiteGalleriesForPin(p.id).slice();
  /* Optional inline outbound gallery on the feature (no invented URLs; link-out only) */
  if(!matches.length){
    const inlineUrl = p.gallery_url || (p.photo_gallery && p.photo_gallery.url) || null;
    if(inlineUrl){
      matches = [{
        pin_id: p.id,
        gallery_url: inlineUrl,
        gallery_host: p.gallery_host || (p.photo_gallery && p.photo_gallery.host) || hostFromUrl(inlineUrl),
        gallery_label: p.gallery_label || (p.photo_gallery && p.photo_gallery.label) || 'Photo gallery',
        gallery_cite: p.gallery_cite || (p.photo_gallery && p.photo_gallery.cite) || null,
        gallery_note: p.gallery_note || (p.photo_gallery && p.photo_gallery.note) || null
      }];
    }
  }
  if(!matches.length) return '';
  matches = matches.filter(g => !attractionMentionRe().test([g.gallery_cite, g.gallery_note, g.gallery_label].join(' ')));
  if(!matches.length) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const blocks = matches.map(g => {
    if(!g.gallery_url) return '';
    const host = (g.gallery_host || hostFromUrl(g.gallery_url) || '').replace(/^www\./,'');
    const label = g.gallery_label || 'Photo gallery';
    const cite = g.gallery_cite ? ` · ${esc(g.gallery_cite)}` : '';
    const btn = `<a class="gallery-btn" href="${esc(g.gallery_url)}" target="_blank" rel="noopener">${esc(label)}${cite}</a>`;
    const note = cautionNoteHtml(host, g.gallery_note);
    return `<div class="site-actions">${btn}</div>${note}`;
  }).filter(Boolean);
  if(!blocks.length) return '';
  return `<div class="story-sec"><h3>Photo gallery</h3><p class="muted">Outbound links only — DigIntoScripture does not rehost site photos.</p>${blocks.join('')}</div>`;
}

function digInMuseumHtml(p){
  if(!p || !p.id) return '';
  const arts = artifactsForDigPin(p.id);
  if(!arts.length) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const items = arts.map(a => {
    const museum = esc(a.displayed_at_museum || 'Museum');
    const city = a.displayed_at_city ? ` · ${esc(a.displayed_at_city)}` : '';
    const link = a.museum_url
      ? `<a href="${esc(a.museum_url)}" target="_blank" rel="noopener">${esc(a.name)}</a>`
      : esc(a.name);
    const replica = a.replica_on_findspot ? ' <span class="muted">(replica may be on-site)</span>' : '';
    const depicts = (a.depicts_pin_id && pinIdsRelated(a.depicts_pin_id, p.id))
      ? ' <span class="muted">(scene depicts this site; panels found elsewhere)</span>' : '';
    const foundHere = pinIdsRelated(a.found_at_pin_id, p.id) || pinIdsRelated(a.also_findspot_pin, p.id);
    const role = foundHere ? '' : (depicts ? '' : '');
    return `<li><b>${link}</b>${replica}${depicts}<br/><span class="muted">In museum: ${museum}${city}</span></li>`;
  }).join('');
  return `<div class="story-sec"><h3>In museum</h3><ul class="in-museum-list">${items}</ul></div>`;
}

function relatedScriptureHtml(refs){
  if(!refs) return '';
  if(Array.isArray(refs)) return formatVersesLSB(refs.join('; '));
  return formatVersesLSB(refs);
}

function showArtifactStory(p, geom){
  noteStorySite(p, geom);
  window._digStoryLayerHint = 'artifacts';
  const el = storyBodyEl();
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const museum = esc(p.displayed_at_museum || '');
  const city = esc(p.displayed_at_city || '');
  const host = (p.museum_host || hostFromUrl(p.museum_url) || '').replace(/^www\./,'');
  const findId = p.found_at_pin_id || '';
  const findName = p.found_at_name || findId;
  const findBtn = findId
    ? `<button type="button" class="findspot-btn" onclick="window.openSiteById(${JSON.stringify(String(findId).split(',')[0].trim())})">Open findspot: ${esc(findName)}</button>`
    : '';
  const museumBtn = p.museum_url
    ? `<a class="museum-btn" href="${esc(p.museum_url)}" target="_blank" rel="noopener">Museum: ${museum || 'collection page'}</a>`
    : '';
  const galleryBtn = p.gallery_url
    ? `<a class="gallery-btn" href="${esc(p.gallery_url)}" target="_blank" rel="noopener">Photo gallery</a>`
    : '';
  const caveat = p.surveyor_caveat
    ? `<div class="story-sec"><h3>Caveat</h3><p>${esc(p.surveyor_caveat)}</p>${cautionNoteHtml(host)}</div>`
    : cautionNoteHtml(host);
  const depicts = p.depicts_pin_id
    ? `<p class="muted">Depicts site pin: <button type="button" class="findspot-btn" onclick="window.openSiteById(${JSON.stringify(p.depicts_pin_id)})">${esc(p.depicts_pin_id)}</button></p>`
    : '';
  const replica = p.replica_on_findspot ? '<p class="muted">Replica may be shown at the findspot; original is in the museum.</p>' : '';
  el.innerHTML = `
    ${siteStatusBadgeHtml(p)}
    <div class="tag" style="background:#4a044e;border-color:#e879f9;color:#fdf4ff">Artifact · museum display</div>
    ${honestySolidityHtml(p)}
    ${siteTitleHtml(p)}
    ${coordsRowHtml(geom)}
    <p class="muted">${museum}${city ? ' · ' + city : ''}</p>
    <div class="site-actions">${[museumBtn, galleryBtn, findBtn].filter(Boolean).join('')}</div>
    ${replica}
    ${depicts}
    <div class="story-sec"><h3>Support</h3><p>${esc(p.support || '')}</p></div>
    ${caveat}
    ${relatedScriptureHtml(p.related_scripture)}${typeof divineNameHtml==='function'?divineNameHtml(p,'artifacts'):''}
    ${p.sources ? `<p class="muted"><b>Sources:</b> ${esc(publicSources(p.sources))}</p>` : ''}
    <p class="muted">Outbound museum/gallery links only — no scraped photo rehost.</p>`;
  openStoryPanel();
}
window.showArtifactStory = showArtifactStory;

var artifactsLayer = digMakeClusterLayer(ARTIFACTS, {
  pointToLayer: (f, latlng) => L.marker(latlng, {icon: artifactsIcon}),
  onEachFeature: (f, layer) => {
    layer.on('click', () => showArtifactStory(f.properties, f.geometry));
  }
});

window.artifactsLayer = artifactsLayer;


function showMinistryPlaceStory(p, geom){
  noteStorySite(p, geom);
  const el = storyBodyEl();
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const kind = (p.status_kind || 'attraction').toLowerCase();
  const isPub = kind === 'publisher';
  const tagLabel = isPub ? 'Ministry · publisher' : 'Ministry · attraction';
  const tagStyle = 'background:#2e1065;border-color:#a78bfa;color:#f5f3ff';

  // Solidity: pack uses literal n/a labels
  let solidity = (p.solidity || '').toString().trim();
  if(!solidity) solidity = honestySolidityLabel(p);
  const solidityHtml = solidity
    ? `<p class="muted honesty-solidity"><b>Solidity:</b> ${esc(solidity)}</p>`
    : '';

  const what = p.what_it_is
    ? `<div class="story-sec"><h3>What it is</h3><p>${esc(p.what_it_is)}</p></div>`
    : '';

  let openedOp = '';
  if(!isPub){
    const bits = [];
    if(p.opened_label || p.opened) bits.push('Opened ' + (p.opened_label || p.opened));
    if(p.operator) bits.push(p.operator);
    if(bits.length) openedOp = `<p class="muted">${esc(bits.join(' · '))}</p>`;
  }

  const locBits = [];
  if(p.location) locBits.push(p.location);
  if(!isPub && p.address) locBits.push(p.address);
  if(isPub && p.mailing_address_public) locBits.push('Mail: ' + p.mailing_address_public);
  const locHtml = locBits.length ? `<p class="muted">${esc(locBits.join(' · '))}</p>` : '';

  const website = p.official_website
    ? `<a class="museum-btn" href="${esc(p.official_website)}" target="_blank" rel="noopener">Official website</a>`
    : '';

  // Verses — LSB link-outs only
  const versesHtml = ((typeof formatVersesLSB === 'function') ? formatVersesLSB(p.verses) : '') + ((typeof divineNameHtml === 'function') ? divineNameHtml(p) : '');

  // Ark specs (ARK-ENC-01)
  let arkHtml = '';
  if(p.ark_specs && typeof p.ark_specs === 'object'){
    const a = p.ark_specs;
    const dims = a.dimensions_ft || {};
    const dimLine = (dims.length && dims.width && dims.height)
      ? `${dims.length} × ${dims.width} × ${dims.height} ft`
      : '';
    const claims = Array.isArray(a.structure_claims_paraphrased)
      ? '<ul>' + a.structure_claims_paraphrased.map(c => `<li>${esc(c)}</li>`).join('') + '</ul>'
      : '';
    arkHtml = `<div class="story-sec"><h3>Ark specs</h3>
      <p class="muted">${esc(a.attribution || '')}</p>
      ${a.biblical_dims_stated ? `<p>${esc(a.biblical_dims_stated)}${a.cubit_used ? ' · cubit: ' + esc(a.cubit_used) : ''}</p>` : ''}
      ${dimLine ? `<p>${esc(dimLine)}</p>` : ''}
      ${claims}</div>`;
  }

  // Top exhibits
  let exhibitsHtml = '';
  if(Array.isArray(p.top_exhibits) && p.top_exhibits.length){
    exhibitsHtml = `<div class="story-sec"><h3>Top exhibits</h3><ul>${
      p.top_exhibits.map(x => `<li>${esc(x)}</li>`).join('')
    }</ul></div>`;
  }

  // Editions (publisher)
  let editionsHtml = '';
  if(Array.isArray(p.editions_and_materials) && p.editions_and_materials.length){
    editionsHtml = `<div class="story-sec"><h3>Editions &amp; materials</h3><ul>${
      p.editions_and_materials.map(x => `<li>${esc(x)}</li>`).join('')
    }</ul></div>`;
  }

  // Location privacy (publisher city-centroid)
  const privacy = p.location_privacy_note
    ? `<div class="story-sec"><h3>Location note</h3><p>${esc(p.location_privacy_note)}</p>
       ${p.coord_precision === 'city_centroid' ? '<p class="muted">Pin is city-centroid only — no street address.</p>' : ''}
       </div>`
    : (p.coord_precision === 'city_centroid'
      ? '<p class="muted">Pin is city-centroid only — no street address.</p>' : '');

  // Visitor info
  let visitorHtml = '';
  const vi = p.visitor_info;
  if(vi && typeof vi === 'object'){
    const parts = [];
    if(vi.check_before_you_go) parts.push('<p><b>Check before you go</b> — hours and prices change.</p>');
    if(vi.as_of) parts.push(`<p class="muted">Visitor info as of ${esc(vi.as_of)}</p>`);
    if(vi.address) parts.push(`<p>${esc(vi.address)}</p>`);
    if(vi.note) parts.push(`<p>${esc(vi.note)}</p>`);
    const hours = vi.typical_hours_et || vi.typical_hours;
    if(hours && typeof hours === 'object'){
      if(hours.current_window) parts.push(`<p>${esc(hours.current_window)}</p>`);
      if(hours.next_window) parts.push(`<p>${esc(hours.next_window)}</p>`);
      if(hours.note) parts.push(`<p class="muted">${esc(hours.note)}</p>`);
    } else if(typeof hours === 'string'){
      parts.push(`<p>${esc(hours)}</p>`);
    }
    const prices = vi.ticket_price_range_usd;
    if(prices && typeof prices === 'object'){
      const pl = [];
      if(prices.one_day_adult_online_from != null) pl.push(`Adult online from $${prices.one_day_adult_online_from}`);
      if(prices.one_day_adult_gate_up_to != null) pl.push(`gate up to $${prices.one_day_adult_gate_up_to}`);
      if(prices.combo_adult_online_from != null) pl.push(`combo from $${prices.combo_adult_online_from}`);
      if(prices.kids_4_and_under) pl.push(`kids 4 & under: ${prices.kids_4_and_under}`);
      if(pl.length) parts.push(`<p>${esc(pl.join(' · '))}</p>`);
      if(prices.note) parts.push(`<p class="muted">${esc(prices.note)}</p>`);
    }
    const park = vi.parking_usd;
    if(park && typeof park === 'object'){
      parts.push(`<p>Parking: $${park.standard}${park.oversized != null ? ' (oversized $' + park.oversized + ')' : ''}${park.note ? ' — ' + esc(park.note) : ''}</p>`);
    }
    if(vi.distance_to_sister && vi.distance_to_sister.stated_by_ministry){
      const sis = vi.distance_to_sister.sister_pin_id
        ? ` <button type="button" class="findspot-btn" onclick="window.openSiteById(${JSON.stringify(vi.distance_to_sister.sister_pin_id)})">Open ${esc(vi.distance_to_sister.sister_pin_id)}</button>`
        : '';
      parts.push(`<p>${esc(vi.distance_to_sister.stated_by_ministry)}${sis}</p>`);
    }
    if(vi.guest_services_phone) parts.push(`<p>Guest services: ${esc(vi.guest_services_phone)}</p>`);
    if(parts.length) visitorHtml = `<div class="story-sec"><h3>Visitor info</h3>${parts.join('')}</div>`;
  }

  const accessHtml = p.accessibility_note
    ? `<div class="story-sec"><h3>Accessibility</h3><p>${esc(p.accessibility_note)}</p></div>`
    : '';

  // Travel advisory + visitor rules come from siteStatusBadgeHtml (avoid duplicate)

  // Gallery link-outs only
  let galleryHtml = '';
  if(Array.isArray(p.gallery_links) && p.gallery_links.length){
    const links = p.gallery_links.map(g => {
      if(!g || !g.url) return '';
      const u = String(g.url);
      if(u.indexOf('https://') !== 0) return '';
      return `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(g.label || u)}</a></li>`;
    }).filter(Boolean).join('');
    if(links) galleryHtml = `<div class="story-sec"><h3>Photo / press galleries</h3><p class="muted">Outbound links only — nothing embedded.</p><ul>${links}</ul></div>`;
  }

  // Press kit: /press/ page + terms only — no download button
  let pressHtml = '';
  const pk = p.press_kit;
  if(pk && typeof pk === 'object' && pk.page_url){
    const u = String(pk.page_url);
    if(u.indexOf('https://') === 0){
      pressHtml = `<div class="story-sec"><h3>Press room</h3>
        <p><a href="${esc(u)}" target="_blank" rel="noopener">Official press page</a>${pk.as_of ? ` <span class="muted">(as of ${esc(pk.as_of)})</span>` : ''}</p>
        ${pk.terms_summary ? `<p class="muted">${esc(pk.terms_summary)}</p>` : ''}
        <p class="muted">No media-kit download in this app.</p></div>`;
    }
  }

  // Official video — YouTube/Vimeo embeds only; caption from source when not a URL
  let videoHtml = '';
  if(p.official_video_embed){
    const esc2 = esc;
    let src = String(p.official_video_embed);
    src = src.replace('https://www.youtube.com/embed/', 'https://www.youtube-nocookie.com/embed/');
    const okYt = src.indexOf('https://www.youtube-nocookie.com/embed/') === 0 || src.indexOf('https://www.youtube.com/embed/') === 0;
    const okVim = src.indexOf('https://player.vimeo.com/video/') === 0;
    if(okYt || okVim){
      const cap = p.official_video_source && !/^https?:\/\//i.test(String(p.official_video_source))
        ? `<p class="muted">${esc2(p.official_video_source)}</p>`
        : '';
      videoHtml = `<div class="story-sec"><h3>Official video</h3>${cap}
        <div class="official-video-frame"><iframe src="${esc2(src)}" title="Official video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" loading="lazy" sandbox="allow-scripts allow-same-origin allow-presentation"></iframe></div></div>`;
    }
  }

  // Related pins (public IDs only)
  let relatedHtml = '';
  if(Array.isArray(p.related_pins) && p.related_pins.length){
    const items = p.related_pins.map(r => {
      if(!r || !r.pin_id) return '';
      const rel = r.relation ? ` <span class="muted">(${esc(r.relation.replace(/_/g,' '))})</span>` : '';
      return `<li><button type="button" class="findspot-btn" onclick="window.openSiteById(${JSON.stringify(r.pin_id)})">${esc(r.pin_id)}</button>${rel}</li>`;
    }).filter(Boolean).join('');
    if(items) relatedHtml = `<div class="story-sec"><h3>Related pins</h3><ul>${items}</ul></div>`;
  }

  // related_packs — never expose /workspace paths
  let packsHtml = '';
  if(Array.isArray(p.related_packs) && p.related_packs.length){
    const notes = p.related_packs.map(rp => {
      if(!rp) return '';
      const note = rp.note || 'Related layer';
      const st = rp.status ? ` [${rp.status}]` : '';
      return `<li>${esc(note + st)}</li>`;
    }).filter(Boolean).join('');
    if(notes) packsHtml = `<div class="story-sec"><h3>Related layers</h3><ul>${notes}</ul></div>`;
  }

  const caveat = p.caveat
    ? `<div class="story-sec"><h3>Caveat</h3><p>${esc(p.caveat)}</p></div>`
    : '';

  const src = p.sources ? `<p class="muted"><b>Sources:</b> ${esc(publicSources(p.sources))}</p>` : '';

  el.innerHTML = `
    ${siteStatusBadgeHtml(p)}
    <div class="tag" style="${tagStyle}">${tagLabel}</div>
    ${solidityHtml}
    ${siteTitleHtml(p)}
    ${coordsRowHtml(geom)}
    ${locHtml}
    ${openedOp}
    <div class="site-actions">${website}</div>
    ${what}
    ${versesHtml}
    ${arkHtml}
    ${exhibitsHtml}
    ${editionsHtml}
    ${privacy}
    ${visitorHtml}
    ${accessHtml}
    ${galleryHtml}
    ${pressHtml}
    ${videoHtml}
    ${(typeof relatedVideosHtml === 'function' && p.channel_mentions) ? `<div class="story-sec"><h3>Mentioned on Ken Ham's channel</h3><ul>${p.channel_mentions.map(m => `<li><span class="muted">~${esc(m.t)}</span> ${esc(m.paraphrase)}</li>`).join('')}</ul>${p.channel_mentions_note ? `<p class="muted">${esc(p.channel_mentions_note)}${p.channel_mentions_source ? ` <a href="${esc(p.channel_mentions_source)}" target="_blank" rel="noopener">Source</a>` : ''}</p>` : ''}${relatedVideosHtml(p)}<p class="muted">Paraphrased; YouTube embeds only. <a href="${esc(p.channel_mentions_channel)}" target="_blank" rel="noopener">Ken Ham on YouTube</a></p></div>` : ''}
    ${relatedHtml}
    ${packsHtml}
    ${caveat}
    ${src}`;
  openStoryPanel();
}
window.showMinistryPlaceStory = showMinistryPlaceStory;

const ministryPlacesIcon = pinDot(LAYER_COLORS.ministry_places || '#a78bfa', {extra: 'box-shadow:0 0 5px rgba(167,139,250,.55)'});
var MINISTRY_PLACES = {type:'FeatureCollection', features:[]};
var ministryPlacesLayer = digMakeClusterLayer(MINISTRY_PLACES, {
  pointToLayer: (f, latlng) => L.marker(latlng, {icon: ministryPlacesIcon}),
  onEachFeature: (f, layer) => {
    layer.on('click', () => showMinistryPlaceStory(f.properties, f.geometry));
  }
});
window.ministryPlacesLayer = ministryPlacesLayer;
function applyMinistryPlacesData(fc){
  if(!fc || !fc.features) return;
  MINISTRY_PLACES.type = 'FeatureCollection';
  MINISTRY_PLACES.features = fc.features;
  try { if(ministryPlacesLayer._digIsCluster && typeof ministryPlacesLayer._digRebuild === 'function') ministryPlacesLayer._digRebuild(MINISTRY_PLACES); else { ministryPlacesLayer.clearLayers(); ministryPlacesLayer.addData(MINISTRY_PLACES); } } catch(e){ console.warn('ministry places', e); } /* bi: ministry rebuild */
  if(typeof window.__digRebuildSiteSearch === 'function') window.__digRebuildSiteSearch();
}
function loadMinistryPlacesPack(){
  return fetch('./ministry-places.geojson', { cache: 'no-store' }).then(r => {
    if(!r.ok) throw new Error('ministry-places '+r.status);
    return r.json();
  }).then(fc => { applyMinistryPlacesData(fc); return fc; })
  .catch(err => console.warn('Ministry places pack load failed', err));
}
window.loadMinistryPlacesPack = loadMinistryPlacesPack;
loadMinistryPlacesPack();

/* ===== creature_finds layer (build 20261001-ab; source creature-finds.geojson; off by default; CRF-01 held, no coords) ===== */
function showCreatureFindStory(p, geom){
  noteStorySite(p, geom);
  window._digStoryLayerHint = 'creature-finds';
  const el = storyBodyEl();
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const link = (url, text) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text || url)}</a>` : esc(text || '');
  const SUB = { dig_site: 'Dig site', specimen: 'Specimen', soft_tissue_claim: 'Soft-tissue report', bone_bed: 'Bone bed' };
  const tagLabel = 'Creature find' + (p.subtype ? ' · ' + (SUB[p.subtype] || String(p.subtype).replace(/_/g,' ')) : '');
  const tagStyle = 'background:#1a2e05;border-color:#84cc16;color:#f7fee7';
  const cm = p.cm_ae_evidence || {};
  // Attraction names are omitted from the drawer; find facts stay.
  let cmBody = '';
  const line1 = stripAttractionMentions(cm.drawer_line_1 || '');
  if(line1){
    const cites = [];
    if(cm.cite_url && !attractionMentionRe().test(cm.cite_url)) cites.push(link(cm.cite_url, 'source'));
    (cm.cite_urls_more || []).forEach((u, i) => { if(!attractionMentionRe().test(u)) cites.push(link(u, 'more ' + (i+1))); });
    const citeBit = cites.length ? ` <span class="muted">(${cites.join(' · ')}; young-earth creation ministry)</span>` : '';
    cmBody = `<p><b>${esc(line1)}</b>${citeBit}</p>`;
  }
  const cmNote = stripAttractionMentions(cm.note || '');
  if(cmNote) cmBody += `<p class="muted">${esc(cmNote)}</p>`;
  if(p.cm_ae_related_talk && p.cm_ae_related_talk.title && !attractionMentionRe().test([p.cm_ae_related_talk.title, p.cm_ae_related_talk.url].join(' '))){
    const t = p.cm_ae_related_talk;
    cmBody += `<p class="muted">Related talk (not an exhibit): ${link(t.url, t.title)} — young-earth creation ministry</p>`;
  }
  const srcItem = (s) => {
    if(!s) return '';
    const head = s.source ? esc(s.source) + ': ' : '';
    const title = s.url ? link(s.url, s.title || s.url) : esc(s.title || '');
    const disc = s.disclosure ? ` <span class="muted">— ${esc(s.disclosure)}</span>` : '';
    const lab = s.label_note ? ` <span class="muted">(${esc(s.label_note)})</span>` : '';
    const note = s.note ? `<br><span class="muted">${esc(s.note)}</span>` : '';
    return `<li>${head}${title}${lab}${disc}${note}</li>`;
  };
  const occ = (p.other_christian_coverage || []).filter(s => {
    if(!s) return false;
    return !attractionMentionRe().test([s.source, s.title, s.note, s.disclosure, s.label_note, s.url].join(' '));
  }).map(srcItem).join('');
  if(occ) cmBody += (cmBody ? '' : '') + `<p><b>Other Christian coverage</b></p><ul>${occ}</ul>`;
  // Find facts → Source material / finds
  const ff = p.find_facts || {};
  const FF = [['creature','Creature'],['formation','Formation'],['year','Year'],['discoverer','Discoverer'],['held_at','Held at'],['scale','Scale']];
  const ffRows = FF.filter(([k]) => ff[k]).map(([k,l]) => `<li><b>${l}:</b> ${esc(ff[k])}</li>`).join('');
  let findsBody = ffRows ? `<ul>${ffRows}</ul>` : '';
  if(p.research_history) findsBody += `<p class="muted">${esc(p.research_history)}</p>`;
  // Description = summary + views + related note
  let desc = p.summary ? esc(p.summary) : '';
  if(p.views && typeof p.views === 'object'){
    const VL = { mainstream: 'Mainstream reading', collagen_fiber_view_non_creationist: 'Alternative (non-creationist) reading', reply: 'Reply', ministry_view: 'Ministry view (attributed)' };
    const li = Object.keys(p.views).map(k => `<li><b>${esc(VL[k] || k.replace(/_/g,' '))}:</b> ${esc(p.views[k])}</li>`).join('');
    if(li) desc += (desc ? '<br><br>' : '') + `<b>Views</b><ul>${li}</ul>`;
  }
  if(p.related_note) desc += (desc ? '<br>' : '') + `<span class="muted">${esc(p.related_note)}</span>`;
  // Present / findspot + neutral sources
  const fs = p.findspot || {};
  let present = '';
  if(fs.place) present += `<p>${esc(fs.place)}</p>`;
  if(fs.precision_note) present += `<p class="muted">Map pin: ${esc((fs.coord_status||'').replace(/_/g,' '))}${fs.coord_status ? ' — ' : ''}${esc(fs.precision_note)}</p>`;
  const ns = (p.neutral_sources || []).map(s => {
    const kind = s && s.kind ? ` <span class="muted">(${esc(String(s.kind).replace(/_/g,' '))})</span>` : '';
    return srcItem(Object.assign({}, s, {source: null, disclosure: null})).replace('</li>', kind + '</li>');
  }).join('');
  if(ns) present += `<p><b>Other sources</b></p><ul>${ns}</ul>`;
  if(p.solidity_caveat) present += `<p class="muted"><b>Caveat:</b> ${esc(p.solidity_caveat)}</p>`;
  // Related pins after storySections
  let relHtml = '';
  if(Array.isArray(p.related_points) && p.related_points.length){
    const items = p.related_points.map(r => {
      if(!r || !r.ref) return '';
      const hit = (typeof findSiteFeatureById === 'function') ? findSiteFeatureById(r.ref) : null;
      const label = hit && hit.props && hit.props.name ? hit.props.name : r.ref;
      const why = r.why ? ` <span class="muted">— ${esc(r.why)}</span>` : '';
      return `<li><button type="button" class="findspot-btn" onclick="window.openSiteById(${esc(JSON.stringify(r.ref))})">${esc(label)}</button>${why}</li>`;
    }).filter(Boolean).join('');
    if(items) relHtml = `<div class="story-sec"><h3>Related pins</h3><ul>${items}</ul></div>`;
  }
  // Dig-style chrome: NO strongsLine / divineNameHtml / Hebrew-Greek
  el.innerHTML = `
    <div class="tag" style="${tagStyle}">${tagLabel}</div>
    ${honestySolidityHtml(p)}
    ${siteTitleHtml(p)}
    ${coordsRowHtml(geom)}
    ${siteActionsHtml(p)}
    ${storySections({
      props: p,
      desc: desc || null,
      images: null,
      finds: findsBody || null,
      authors: null,
      present: present || null,
      creationMinistry: cmBody || null,
      authority: formatSiteAuthority(p),
      digHalt: null
    })}
    ${digPhotoGalleryHtml(p)}
    ${relHtml}
    <p class="muted">Link-out only; no rehosted images. Christian ministry cites are labeled young-earth creation ministry. No creation-vs-evolution tags.</p>`;
  openStoryPanel();
}
window.showCreatureFindStory = showCreatureFindStory;
const creatureFindsIcon = L.divIcon({
  className: 'dig-pin',
  iconSize: [26, 26],
  iconAnchor: [13, 13],
  html: `<div class="creature-bone-pin" title="Creature find"><span class="bone-glyph" aria-hidden="true">🦴</span></div>`
});
var CREATURE_FINDS = {type:'FeatureCollection', features:[]};
window.CREATURE_FINDS = CREATURE_FINDS;
var creatureFindsLayer = digMakeClusterLayer(CREATURE_FINDS, {
  pointToLayer: (f, latlng) => L.marker(latlng, {icon: creatureFindsIcon}),
  onEachFeature: (f, layer) => {
    layer.on('click', () => showCreatureFindStory(f.properties, f.geometry));
  }
});
window.creatureFindsLayer = creatureFindsLayer;
function applyCreatureFindsData(fc){
  if(!fc || !fc.features) return;
  CREATURE_FINDS.type = 'FeatureCollection';
  CREATURE_FINDS.features = fc.features.filter(f => f && f.geometry && Array.isArray(f.geometry.coordinates) && f.geometry.coordinates[0] != null && f.geometry.coordinates[1] != null);
  try {
    if(creatureFindsLayer._digIsCluster && typeof creatureFindsLayer._digRebuild === 'function') creatureFindsLayer._digRebuild(CREATURE_FINDS);
    else { creatureFindsLayer.clearLayers(); creatureFindsLayer.addData(CREATURE_FINDS); }
  } catch(e){}
  if(typeof window.__digRebuildSiteSearch === 'function') window.__digRebuildSiteSearch();
}
function loadCreatureFindsPack(){
  return fetch('./creature-finds.geojson', { cache: 'no-store' }).then(r => {
    if(!r.ok) throw new Error('creature-finds '+r.status);
    return r.json();
  }).then(fc => { applyCreatureFindsData(fc); return fc; })
  .catch(err => console.warn('Creature finds pack load failed', err));
}
window.loadCreatureFindsPack = loadCreatureFindsPack;
loadCreatureFindsPack();


function applyArtifactsData(fc){
  if(!fc || !fc.features) return;
  ARTIFACTS.type = 'FeatureCollection';
  ARTIFACTS.features = fc.features.slice();
  window.ARTIFACTS = ARTIFACTS;
  const wasOn = !!(typeof map !== 'undefined' && map && map.hasLayer(artifactsLayer));
  if(artifactsLayer && artifactsLayer._digIsCluster && typeof artifactsLayer._digRebuild === 'function'){
    artifactsLayer._digRebuild(ARTIFACTS);
  } else if(artifactsLayer && typeof artifactsLayer.clearLayers === 'function'){
    artifactsLayer.clearLayers();
    artifactsLayer.addData(ARTIFACTS);
  }
  if(wasOn && map && !map.hasLayer(artifactsLayer)) artifactsLayer.addTo(map);
  if(typeof window.__digRebuildSiteSearch === 'function') window.__digRebuildSiteSearch();
}

function applySiteGalleriesData(data){
  const rows = (data && data.site_galleries) ? data.site_galleries : (Array.isArray(data) ? data : []);
  SITE_GALLERIES = rows.slice();
  window.SITE_GALLERIES = SITE_GALLERIES;
  if(typeof window.__digRebuildSiteSearch === 'function') window.__digRebuildSiteSearch();
}

function loadGalleryArtifactsPack(){
  return Promise.all([
    fetch('./artifacts.geojson', { cache: 'no-store' }).then(r => { if(!r.ok) throw new Error('artifacts '+r.status); return r.json(); }),
    fetch('./site-galleries.json', { cache: 'no-store' }).then(r => { if(!r.ok) throw new Error('site-galleries '+r.status); return r.json(); })
  ]).then(([arts, gals]) => {
    applyArtifactsData(arts);
    applySiteGalleriesData(gals);
    return { arts, gals };
  }).catch(err => {
    console.warn('Gallery/Artifacts pack load failed', err);
  });
}
window.loadGalleryArtifactsPack = loadGalleryArtifactsPack;

var SEARCH_ALIASES = { sites: [] };
function applySearchAliasesData(data){
  SEARCH_ALIASES = data && typeof data === 'object' ? data : { sites: [] };
  if(typeof window.__digRebuildSiteSearch === 'function') window.__digRebuildSiteSearch();
}
function loadSearchAliasesPack(){
  return fetch('./search-aliases.json', { cache: 'no-store' }).then(r => {
    if(!r.ok) throw new Error('search-aliases '+r.status);
    return r.json();
  }).then(data => {
    applySearchAliasesData(data);
    return data;
  }).catch(err => {
    console.warn('Search aliases pack load failed', err);
  });
}
window.loadSearchAliasesPack = loadSearchAliasesPack;
loadSearchAliasesPack();

let PIN_TRAVEL_ADVISORY = { rows: [] };
let PIN_TRAVEL_ADVISORY_INDEX = new Map();
function rebuildPinTravelAdvisoryIndex(){
  PIN_TRAVEL_ADVISORY_INDEX = new Map();
  ((PIN_TRAVEL_ADVISORY && PIN_TRAVEL_ADVISORY.rows) || []).forEach(row => {
    if(!row || !row.pin_id) return;
    const layer = String(row.layer || '').toLowerCase();
    PIN_TRAVEL_ADVISORY_INDEX.set(row.pin_id + '|' + layer, row);
  });
}
function applyPinTravelAdvisoryData(data){
  PIN_TRAVEL_ADVISORY = data && typeof data === 'object' ? data : { rows: [] };
  rebuildPinTravelAdvisoryIndex();
}
function loadPinTravelAdvisoryPack(){
  return fetch('./pin-travel-advisory.json', { cache: 'no-store' }).then(r => {
    if(!r.ok) throw new Error('pin-travel-advisory '+r.status);
    return r.json();
  }).then(data => {
    applyPinTravelAdvisoryData(data);
    return data;
  }).catch(err => console.warn('Pin travel advisory pack load failed', err));
}
window.loadPinTravelAdvisoryPack = loadPinTravelAdvisoryPack;
loadPinTravelAdvisoryPack();

let VISITOR_RULES = { rows: [] };
let VISITOR_RULES_INDEX = new Map(); // pin_id|layer -> [rows in file order]
function rebuildVisitorRulesIndex(){
  VISITOR_RULES_INDEX = new Map();
  ((VISITOR_RULES && VISITOR_RULES.rows) || []).forEach(row => {
    if(!row || !row.pin_id) return;
    const layer = String(row.layer || '').toLowerCase();
    const key = row.pin_id + '|' + layer;
    if(!VISITOR_RULES_INDEX.has(key)) VISITOR_RULES_INDEX.set(key, []);
    VISITOR_RULES_INDEX.get(key).push(row);
  });
}
function applyVisitorRulesData(data){
  VISITOR_RULES = data && typeof data === 'object' ? data : { rows: [] };
  rebuildVisitorRulesIndex();
}
function loadVisitorRulesPack(){
  return fetch('./visitor-rules.json', { cache: 'no-store' }).then(r => {
    if(!r.ok) throw new Error('visitor-rules '+r.status);
    return r.json();
  }).then(data => {
    applyVisitorRulesData(data);
    return data;
  }).catch(err => console.warn('Visitor rules pack load failed', err));
}
window.loadVisitorRulesPack = loadVisitorRulesPack;
loadVisitorRulesPack();





/* Startup lock (build 20261001-ab): OT + NT only — do not flood map with other layers */
otLayer.addTo(map); ntLayer.addTo(map);
if(typeof window.applyOtNtOnlyLayerDefaults === 'function') window.applyOtNtOnlyLayerDefaults({skipIfUserTouched:false, syncMap:false});
syncMinLayers();
initEraFilterUI();
(function initDestructionFilterUI(){
  document.querySelectorAll('#destruction-filter-boxes input.dest-horizon-toggle').forEach(el => {
    el.addEventListener('change', () => { if(typeof refreshEraFilters === 'function') refreshEraFilters(); });
  });
})();
try { refreshEraFilters(); } catch (err) { console.warn('refreshEraFilters init', err); }
/* bulk toggles bound next to setAll* helpers */


const histUrl = 'https://tiles.arcgis.com/tiles/8lB32dT1LAPsoSlg/arcgis/rest/services/PEF_Map/MapServer/tile/{z}/{y}/{x}';
var pefBounds = L.latLngBounds(
  L.CRS.EPSG3857.unproject(L.point(3271947.600792311, 3639496.8549386957)),
  L.CRS.EPSG3857.unproject(L.point(4519387.958739055, 3959985.3711547144))
);
var histLayer = window.__digHistLayer = L.tileLayer(histUrl, {
  maxZoom: 19, opacity: 0.55, pane: 'overlayPane', zIndex: 450,
  attribution: 'PEF 1880 Survey · NLI · N. Levin / Ramat Hanadiv'
});


function showApostleStory(p, geom){
  noteStorySite(p, geom);
  const el = storyBodyEl();
  const media = SITE_MEDIA[p.id] || {};
  el.innerHTML = `
    ${siteStatusBadgeHtml(p)}
    <div class="tag" style="background:#4a0a14;border-color:#B01030;color:#fecaca">Apostle Martyrdom · ${p.confidence||''}</div>
    ${honestySolidityHtml(p)}
    ${siteTitleHtml(p)}
    ${coordsRowHtml(geom)}
    ${siteActionsHtml(p)}
    ${_bgDotLine(p.structure, p.mgrs)}
    ${storySections({
      props: p,
      desc: `<b>Death claim:</b> ${p.death_claim||''} (${p.death_place||''}). <b>Burial:</b> ${p.burial||''}. <b>Method:</b> ${p.method||''}. <b>Last statements:</b> ${p.last_statements||'not attested'}. Foxe: ${trunc(p.foxe,280)}`,
      images: media.images,
      finds: media.finds || p.notes || 'Traditional memoria / relic shrine; see honesty notes — not automatic dig proof.',
      authors: media.authors || (p.biblical_or_early_refs ? ('Early refs: ' + p.biblical_or_early_refs) : 'See workbook method_sources / biblical_or_early_refs.'),
      present: media.present || (p.competing ? ('Competing traditions: ' + p.competing + ' ') : '') + (p.notes||''),
      creationMinistry: formatCreationMinistry(p),
      authority: formatSiteAuthority(p),
      digHalt: formatDigHalt(p)
    })}
    <p class="muted"><b>Sources:</b> ${trunc(publicSources(p.sources),320)}</p>`;
  openStoryPanel(); /* bg: moved out of the desc template so it runs as code */
  const [lon,lat] = (AP.features.find(f => f.properties.id===p.id)||{geometry:{coordinates:[null,null]}}).geometry.coordinates;
  if(lat!=null) map.flyTo([lat,lon], 8, {duration:0.8});
}

function showSgStory(p, geom){
  if(!geom && p){ const f = (SG.features || []).concat(CH.features || []).find(x => x.properties && x.properties.id === p.id); if(f) geom = f.geometry; } /* bi: coordinates fallback */
  noteStorySite(p, geom);
  const el = storyBodyEl();
  const media = SITE_MEDIA[p.id] || SITE_MEDIA[p.name] || {};
  el.innerHTML = `
    ${siteStatusBadgeHtml(p)}
    <div class="tag">${p.tag || 'candidate'}</div>
    ${honestySolidityHtml(p)}
    ${siteTitleHtml(p)}
    ${coordsRowHtml(geom)}
    ${siteActionsHtml(p)}
    <p class="muted">${p.location||''}</p>
    ${storySections({
      props: p,
      desc: (p.shows||'') + (p.genesis_link ? ' Genesis 19 link: ' + p.genesis_link : ''),
      images: media.images,
      finds: media.finds || p.shows || '—',
      authors: media.authors || trunc(p.researchers,400) || '—',
      present: media.present || (p.does_not ? ('Limits: ' + p.does_not) : '—'),
      creationMinistry: formatCreationMinistry(p),
      authority: formatSiteAuthority(p),
      digHalt: formatDigHalt(p)
    })}`;
  openStoryPanel();
  SG.features.forEach(f => {
    if (f.properties.name === p.name) {
      const [lon,lat]=f.geometry.coordinates;
      map.flyTo([lat,lon], 10, {duration:0.8});
    }
  });
}
function showContestedStory(p, geom){
  noteStorySite(p, geom);
  window._digStoryLayerHint = 'contested-hypotheses';
  const el = storyBodyEl();
  const media = SITE_MEDIA[p.id] || {};
  el.innerHTML = `
    ${siteStatusBadgeHtml(p)}
    <div class="tag" style="background:#2e1065;border-color:#a78bfa;color:#ddd6fe">Contested dig · ${p.status_tag||''}</div>
    ${honestySolidityHtml(p)}
    ${siteTitleHtml(p)}
    ${coordsRowHtml(geom)}
    ${siteActionsHtml(p)}
    <p class="muted">${p.location||''}</p>
    ${typeof divineNameHtml==='function'?divineNameHtml(p,'contested-hypotheses'):''}
    ${storySections({
      props: p,
      desc: trunc(p.hypothesis,420),
      images: media.images,
      finds: media.finds || trunc(p.found,420),
      authors: media.authors || trunc(publicSources(p.sources),420) || '',
      present: media.present || trunc(p.divergence,420),
      creationMinistry: formatCreationMinistry(p),
      authority: formatSiteAuthority(p),
      digHalt: formatDigHalt(p)
    })}`;
  openStoryPanel();
}

