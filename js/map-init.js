/* Split from index.html (issue #6). Structure only; behavior unchanged. */

L.Icon.Default.mergeOptions({
  iconUrl: 'vendor/marker-icon.png',
  iconRetinaUrl: 'vendor/marker-icon-2x.png',
  shadowUrl: 'vendor/marker-shadow.png'
});

var map = L.map('map', { zoomControl: false, maxZoom: 18 }).setView([31.5, 35.2], 7);
window._digMap = map;
window.__bg2DefaultBase = 'en';
window.__bg2EnAttr = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org" target="_blank" rel="noopener">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
window.__digBaseLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
});
(function(){ let s = null; try { s = localStorage.getItem('dig.basemap'); } catch(e){} if((s || window.__bg2DefaultBase) === 'osm') window.__digBaseLayer.addTo(map); })();


var SITE_MEDIA = {"AP-01":{"images":[],"finds":"Vatican Necropolis Scavi (1939–49): 2nd-c. trophy monument under the high altar; contested bones in a niche. Constantinian memoria above earlier cemetery.","authors":"1 Clement 5 (Peter & Paul suffered at Rome); Gaius via Eusebius HE 2.25 (Vatican tropaion); Tertullian Scorpiace 15; non-Christian Tacitus Annals 15.44 describes Nero’s Christian persecution after the fire (does not name Peter). || Extra-biblical workbook: Thomas Horn; Cris Putnam: ","present":"Present St Peter’s is Renaissance/Baroque over medieval/Constantinian footprint. Circus of Nero tradition for martyrdom nearby; necropolis preserved under basilica."},"AP-02":{"images":[],"finds":null,"authors":null,"present":null},"AP-03":{"images":[],"finds":"Cathedral crypt reliquary; archaeologists report early Christian cemetery under/near cathedral — not proven to be James son of Zebedee.","authors":"Acts 12 (death in Jerusalem). Compostela legend appears in medieval sources (e.g. rediscovery under Alfonso II tradition); not in Josephus/Tacitus. || Extra-biblical workbook: Gabriele Boccaccini (Enoch Seminar circle):  | James C. VanderKam: ","present":"Romanesque core with later Gothic/Baroque façades; major pilgrimage terminus (Camino)."},"AP-04":{"images":[],"finds":"Justinianic cross-in-square basilica ruins; traditional tomb chamber found empty in modern excavation.","authors":"Irenaeus (John lived into Trajan’s reign); Eusebius; Polycrates. Roman pagan authors do not narrate John’s burial. || Extra-biblical workbook: L.A. Marzulli:  | Ken Johnson: ","present":"Ruins on Ayasuluk Hill, Selçuk; fortress and İsa Bey Mosque nearby. Basilica ruined after medieval conquests."},"AP-05":{"images":[],"finds":"Octagonal martyrium; nearby early church; 2011 D’Andria announcement of a tomb complex associated with Philip cult (identification debated).","authors":"Polycrates of Ephesus via Eusebius HE 3.31 (Philip at Hierapolis). Foxe’s ‘Heliopolis in Phrygia’ tracks this region.","present":"Ruins inside Hierapolis-Pamukkale UNESCO archaeological park; pilgrimage path to martyrium hill."},"AP-06":{"images":[],"finds":null,"authors":null,"present":null},"AP-07":{"images":[],"finds":null,"authors":null,"present":null},"AP-08":{"images":[],"finds":null,"authors":null,"present":null},"AP-09":{"images":[],"finds":null,"authors":null,"present":null},"AP-10":{"images":[],"finds":null,"authors":null,"present":null},"AP-11":{"images":[],"finds":null,"authors":null,"present":null},"AP-12":{"images":[],"finds":null,"authors":null,"present":null},"AP-13":{"images":[],"finds":"Marble sarcophagus under papal altar; slab tradition PAULO APOSTOLO MART; Constantinian then Theodosian basilica; 2006 window opening to tomb.","authors":"1 Clement 5; Dionysius of Corinth via Eusebius; Tertullian (beheading analogy with John the Baptist); Acts ends with Paul under house arrest (no death scene).","present":"19th-c. reconstruction after 1823 fire; tomb area conserved under altar. Tre Fontane abbey marks traditional beheading site separately."},"AP-14":{"images":[],"finds":"Living Armenian patriarchal cathedral; traditional memorial of James — not a modern forensic excavation of 1st-c. bones.","authors":"Josephus Antiquities 20.9.1 (non-Christian): Ananus has James brother of Jesus stoned. Hegesippus via Eusebius adds fuller-club narrative. || Extra-biblical workbook: Gabriele Boccaccini (Enoch Seminar circle):  | James C. VanderKam: ","present":"Armenian Quarter cathedral complex; continuous liturgical use."},"AP-07b":{"images":[],"finds":null,"authors":null,"present":null}};

function galleryHtml(images){
  if(!images || !images.length) return '';
  return '<div class="story-gallery">' + images.map(im =>
    `<img src="${im.url}" alt="" loading="lazy" referrerpolicy="no-referrer" title="${(im.credit||'').replace(/"/g,'&quot;')}"/>`
  ).join('') + '</div>';
}

const BIBLE_VERSION = 'LSB';
/** Turn verse ref strings into LSB-labeled Bible Gateway links. Refs only — no pasted copyrighted text. */
function formatVersesLsb(verses){ return formatVersesLSB(verses); } /* bh2: same reference links everywhere */


function formatDecimalDeg(lat, lon, digits){
  const d = (digits==null) ? 5 : digits;
  if(lat==null || lon==null || isNaN(lat) || isNaN(lon)) return null;
  return Number(lat).toFixed(d) + ', ' + Number(lon).toFixed(d);
}
function coordsFromGeometry(geom){
  if(!geom || !geom.type) return null;
  if(geom.type === 'Point'){
    const [lon, lat] = geom.coordinates;
    return { lat, lon, label: 'Decimal degrees (lat, lon)' };
  }
  if(geom.type === 'LineString' && geom.coordinates && geom.coordinates.length){
    const c = geom.coordinates;
    const mid = c[Math.floor((c.length-1)/2)];
    return {
      lat: mid[1], lon: mid[0],
      label: 'Route midpoint (lat, lon)',
      start: formatDecimalDeg(c[0][1], c[0][0]),
      end: formatDecimalDeg(c[c.length-1][1], c[c.length-1][0])
    };
  }
  if(geom.type === 'MultiLineString' && geom.coordinates && geom.coordinates[0]){
    const c = geom.coordinates[0];
    const mid = c[Math.floor((c.length-1)/2)];
    return { lat: mid[1], lon: mid[0], label: 'Route midpoint (lat, lon)' };
  }
  if(geom.type === 'Polygon' && geom.coordinates && geom.coordinates[0] && geom.coordinates[0][0]){
    const ring = geom.coordinates[0];
    let sx=0, sy=0;
    for(const pt of ring){ sx += pt[0]; sy += pt[1]; }
    return { lat: sy/ring.length, lon: sx/ring.length, label: 'Area centroid (lat, lon)' };
  }
  return null;
}
function coordsRowHtml(geomOrCoords){
  let info = null;
  if(geomOrCoords && geomOrCoords.type) info = coordsFromGeometry(geomOrCoords);
  else if(geomOrCoords && geomOrCoords.lat!=null) info = geomOrCoords;
  if(!info || info.lat==null) {
    return '<div class="coords-row"><span class="coords-label">Coordinates</span><span class="muted">Not available for this feature</span></div>';
  }
  const main = formatDecimalDeg(info.lat, info.lon);
  const extra = [];
  if(info.start) extra.push('Start: <code style="user-select:all">' + info.start + '</code>');
  if(info.end) extra.push('End: <code style="user-select:all">' + info.end + '</code>');
  const extraHtml = extra.length ? `<div class="muted" style="font-size:11px;width:100%">${extra.join(' · ')}</div>` : '';
  const label = info.label || 'Decimal degrees (lat, lon)';
  return `<div class="coords-row">
    <span class="coords-label">${label}</span>
    <code style="user-select:all">${main}</code>
    ${extraHtml}
  </div>
  <p class="muted" style="font-size:11px;margin-top:-6px">Select the numbers above and copy — paste into Google Maps, Apple Maps, or similar as latitude, longitude.</p>`;
}



function youtubeSearchUrl(name){
  const q = encodeURIComponent(String(name||'').trim() || 'biblical archaeology');
  return 'https://www.youtube.com/results?search_query=' + q;
}
function youtubeButtonHtml(p){
  const name = (p && (p.name || p.site_name || p.title)) || '';
  const url = youtubeSearchUrl(name);
  const label = name ? ('YouTube: ' + name) : 'YouTube search';
  return `<a class="yt-btn" href="${url}" target="_blank" rel="noopener" title="Search YouTube for this site">${label}</a>`;
}

function resolveOfficialWebsite(p){
  if(!p) return null;
  const a = p.site_authority || {};
  const url = p.official_website || a.official_website || null;
  if(!url) return null;
  const label = p.official_website_label || a.name || 'Official website';
  return { url, label };
}

function officialWebsiteButtonHtml(p){
  const ow = resolveOfficialWebsite(p);
  if(!ow) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  return `<a class="official-web-btn" href="${esc(ow.url)}" target="_blank" rel="noopener" title="Official website">${esc(ow.label)}</a>`;
}

function siteActionsHtml(p){
  const bits = [officialWebsiteButtonHtml(p), youtubeButtonHtml(p)].filter(Boolean);
  if(!bits.length) return '';
  return `<div class="site-actions">${bits.join('')}</div>`;
}

function officialVideoHtml(p){
  if(!p || !p.official_video_embed) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  let src = String(p.official_video_embed);
  // Prefer youtube-nocookie when possible
  src = src.replace('https://www.youtube.com/embed/', 'https://www.youtube-nocookie.com/embed/');
  const provider = esc(p.official_video_provider || 'video');
  const source = p.official_video_source ? `<p class="muted-src">From official site (${provider}): <a href="${esc(p.official_video_source)}" target="_blank" rel="noopener">${esc(p.official_video_source)}</a></p>` : '';
  return `<div class="official-video-wrap">
    <div class="official-video-label">Official site video</div>
    <div class="official-video-frame">
      <iframe src="${esc(src)}" title="Official site video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" loading="lazy" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"></iframe>
    </div>
    ${source}
  </div>`;
}

function relatedVideosHtml(p){
  if(!p || !Array.isArray(p.related_videos) || !p.related_videos.length) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const blocks = p.related_videos.map((v, i) => {
    if(!v) return '';
    if(!v.embed){ if(!v.source) return ''; return `<div class="official-video-wrap related-video-wrap video-linkout"><div class="official-video-label">${esc(v.label || 'Video')}</div><p><a href="${esc(v.source)}" target="_blank" rel="noopener">${esc(v.title || 'Watch the video')}</a> <span class="muted">· ${esc(v.host_label || 'YouTube (youtube.com)')}</span></p>${v.link_note?`<p class="muted-src">${esc(v.link_note)}</p>`:''}</div>`; }
    let src = String(v.embed).replace('https://www.youtube.com/embed/', 'https://www.youtube-nocookie.com/embed/');
    const title = esc(v.title || 'Related video');
    const label = esc(v.label || 'Channel presentation');
    const disclosure = v.disclosure ? `<p class="muted-src">${esc(v.disclosure)}</p>` : '';
    const source = v.source ? `<p class="muted-src"><a href="${esc(v.source)}" target="_blank" rel="noopener">${esc(v.source)}</a></p>` : '';
    return `<div class="official-video-wrap related-video-wrap">
    <div class="official-video-label">${label}</div>
    <div class="official-video-frame">
      <iframe src="${esc(src)}" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" loading="lazy" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"></iframe>
    </div>
    <p class="muted-src">${title}</p>
    ${disclosure}
    ${source}
  </div>`;
  }).filter(Boolean);
  return blocks.join('');
}

function officialWebsiteBlockHtml(p){
  const ow = resolveOfficialWebsite(p);
  if(!ow) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  return `<p class="ow-keep"><b>Official website:</b> <a href="${esc(ow.url)}" target="_blank" rel="noopener">${esc(ow.label)}</a></p>
    <p class="muted ow-keep" style="word-break:break-all">${esc(ow.url)}</p>`;
}



function pointInRing(lon, lat, ring){
  // Ray cast; ring is [[lon,lat],...]
  let inside = false;
  for(let i = 0, j = ring.length - 1; i < ring.length; j = i++){
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    const intersect = ((yi > lat) !== (yj > lat))
      && (lon < (xj - xi) * (lat - yi) / ((yj - yi) || 1e-12) + xi);
    if(intersect) inside = !inside;
  }
  return inside;
}
function pointInPolygonCoords(lon, lat, coords, type){
  if(!coords) return false;
  if(type === 'Polygon'){
    if(!pointInRing(lon, lat, coords[0] || [])) return false;
    for(let h = 1; h < coords.length; h++){
      if(pointInRing(lon, lat, coords[h])) return false; // hole
    }
    return true;
  }
  if(type === 'MultiPolygon'){
    for(const poly of coords){
      if(pointInPolygonCoords(lon, lat, poly, 'Polygon')) return true;
    }
  }
  return false;
}
function travelAdvisoryForLatLon(lat, lon){
  const fc = window.TRAVEL_ADVISORY_FC;
  if(!fc || !fc.features || lat == null || lon == null) return null;
  for(const f of fc.features){
    const g = f.geometry;
    if(!g) continue;
    if(pointInPolygonCoords(lon, lat, g.coordinates, g.type)) return f.properties || null;
  }
  return null;
}

function normalizePinAdvisoryLayer(p, layerHint){
  const hint = String(layerHint || '').toLowerCase();
  if(hint === 'ot' || hint === 'ot-digs' || hint.indexOf('ot dig') === 0) return 'ot-digs';
  if(hint === 'nt' || hint === 'nt-digs' || hint.indexOf('nt dig') === 0) return 'nt-digs';
  let L = String((p && p.layer) || '').toLowerCase().replace(/_/g, '-').replace('.geojson', '');
  if(L === 'ot-digs' || L === 'ot') return 'ot-digs';
  if(L === 'nt-digs' || L === 'nt') return 'nt-digs';
  if(L.indexOf('nt') >= 0) return 'nt-digs';
  if(L.indexOf('ot') >= 0) return 'ot-digs';
  return L;
}
function pinTravelAdvisoryRow(p, layerHint){
  if(!p) return null;
  const pinId = p.id || p.pin_id;
  if(!pinId) return null;
  const layer = normalizePinAdvisoryLayer(p, layerHint || window._digStoryLayerHint);
  const idx = PIN_TRAVEL_ADVISORY_INDEX || new Map();
  let row = idx.get(pinId + '|' + layer);
  if(row) return row;
  // fallback: unique pin_id only when one row exists
  const matches = [];
  idx.forEach((v, k) => { if(k.startsWith(pinId + '|')) matches.push(v); });
  if(matches.length === 1) return matches[0];
  return null;
}
function travelAdvisoryForProps(p, geom){
  const row = pinTravelAdvisoryRow(p);
  if(row && row.advisory_name != null && row.level != null) return row;
  // legacy polygon fallback only if pack miss
  let lat = null, lon = null;
  if(geom && typeof coordsFromGeometry === 'function'){
    const info = coordsFromGeometry(geom);
    if(info){ lat = info.lat; lon = info.lon; }
  }
  if(lat == null && window._lastStorySite){ lat = window._lastStorySite.lat; lon = window._lastStorySite.lon; }
  return (typeof travelAdvisoryForLatLon === 'function') ? travelAdvisoryForLatLon(lat, lon) : null;
}
function threatLevelBadgeHtml(p, geom){
  const adv = pinTravelAdvisoryRow(p) || travelAdvisoryForProps(p, geom);
  if(!adv || adv.advisory_name == null || adv.level == null) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const lv = adv.level;
  const col = (typeof TRAVEL_ADVISORY_COLORS !== 'undefined' && TRAVEL_ADVISORY_COLORS[lv]) ? TRAVEL_ADVISORY_COLORS[lv] : '#64748b';
  const label = adv.level_label || '';
  const line = label ? (`Travel advisory: Level ${lv}, ${label}`) : (`Travel advisory: Level ${lv}`);
  const blurb = adv.blurb ? `<p class="threat-blurb">${esc(adv.blurb)}</p>` : '';
  const updated = adv.updated ? `<p class="muted threat-updated">State Dept, updated ${esc(adv.updated)}</p>` : '';
  let link = '';
  const url = String(adv.url || '');
  if(url.indexOf('https://travel.state.gov/') === 0){
    link = `<p class="threat-link"><a href="${esc(url)}" target="_blank" rel="noopener">State Department advisory page</a></p>`;
  }
  return `<div class="threat-level-badge" role="status" style="border-color:${esc(col)}"><span class="swatch" style="background:${esc(col)}" aria-hidden="true"></span><span class="badge-text"><span>${esc(line)}</span></span></div><div class="threat-advisory-section">${blurb}${updated}${link}</div>`;
}
window.pinTravelAdvisoryRow = pinTravelAdvisoryRow;
window.travelAdvisoryForProps = travelAdvisoryForProps;
window.threatLevelBadgeHtml = threatLevelBadgeHtml;

function visitorRulesForPin(p){
  if(!p) return [];
  const pinId = p.id || p.pin_id;
  if(!pinId) return [];
  const layer = (typeof normalizePinAdvisoryLayer === 'function')
    ? normalizePinAdvisoryLayer(p, window._digStoryLayerHint)
    : String(p.layer || '').toLowerCase().replace(/_/g,'-').replace('.geojson','');
  const idx = VISITOR_RULES_INDEX || new Map();
  let rows = idx.get(pinId + '|' + layer) || [];
  if(!rows.length){
    // unique pin_id fallback
    const matches = [];
    idx.forEach((v, k) => { if(k.startsWith(pinId + '|')) matches.push(...v); });
    if(matches.length) rows = matches;
  }
  return rows;
}
function visitorRulesHtml(p){
  const rows = visitorRulesForPin(p);
  if(!rows.length) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  return rows.map(row => {
    const line = esc(row.rule_line || '');
    if(!line) return '';
    const asOf = row.as_of ? esc(row.as_of) : '';
    const url = String(row.source_url || '');
    let srcLabel = row.source_name || '';
    try { if(!srcLabel && url) srcLabel = new URL(url).hostname.replace(/^www\\./,''); } catch(e){}
    srcLabel = esc(srcLabel || 'source');
    let meta = '';
    if(asOf && url.indexOf('https://') === 0){
      meta = `<p class="muted visitor-rules-meta">As of ${asOf} · <a href="${esc(url)}" target="_blank" rel="noopener">${srcLabel}</a></p>`;
    } else if(asOf){
      meta = `<p class="muted visitor-rules-meta">As of ${asOf}</p>`;
    } else if(url.indexOf('https://') === 0){
      meta = `<p class="muted visitor-rules-meta"><a href="${esc(url)}" target="_blank" rel="noopener">${srcLabel}</a></p>`;
    }
    return `<div class="visitor-rules-block"><p class="visitor-rules-line"><b>Visitor rules:</b> ${line}</p>${meta}</div>`;
  }).join('');
}
window.visitorRulesHtml = visitorRulesHtml;




function siteStatusBadgeHtml(p, geom){
  if(!p) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  let kind = p.status_kind;
  if(!kind){
    if(p.dig_status) kind = 'dig';
    else if(p.visitor_status) kind = 'visitor';
    else kind = 'none';
  }
  let statusHtml = '';
  if(kind === 'visitor'){
    const s = p.visitor_status;
    if(s && s !== 'unknown'){
      const labels = {open:'Open', closed:'Closed'};
      const label = labels[s] || String(s);
      const hours = p.visitor_hours || p.business_hours || '';
      const hoursHtml = hours ? `<span class="visitor-hours">${esc(hours)}</span>` : '';
      const cls = (s === 'closed') ? 'visitor-closed' : 'visitor-open';
      statusHtml = `<div class="dig-status-badge ${cls}" role="status"><span class="swatch" aria-hidden="true"></span><span class="badge-text"><span>${esc(label)}</span>${hoursHtml}</span></div>`;
    }
  } else if(kind === 'attraction' || kind === 'publisher'){
    // ministry_places: no dig/open badge here; details live in visitor_info section
  } else if(kind !== 'none'){
    const s = p.dig_status || null;
    if(s){
      const labels = {open:'Dig status: OPEN', closed:'Dig status: CLOSED', halted:'Dig status: HALTED'};
      const label = labels[s] || ('Dig status: ' + String(s).toUpperCase());
      statusHtml = `<div class="dig-status-badge ${esc(s)}" role="status"><span class="swatch" aria-hidden="true"></span><span>${esc(label)}</span></div>`;
    }
  }
  // Prefer explicit geom; else last story site coords from noteStorySite
  let g = geom;
  if(!g && window._lastStorySite && window._lastStorySite.lat != null){
    g = { type: 'Point', coordinates: [window._lastStorySite.lon, window._lastStorySite.lat] };
  }
  const threatHtml = (typeof threatLevelBadgeHtml === 'function') ? threatLevelBadgeHtml(p, g) : '';
  const rulesHtml = (typeof visitorRulesHtml === 'function') ? visitorRulesHtml(p) : '';
  return statusHtml + threatHtml + rulesHtml;
}
function digStatusBadgeHtml(p){ return siteStatusBadgeHtml(p); }


function publicSources(s){
  if(!s) return '';
  // Squad-only paths must never appear in the public Sources line.
  return String(s)
    .split(/;|\n/)
    .map(part => part.trim())
    .filter(part => part && !/\/workspace\//i.test(part) && !/^file:\/\//i.test(part))
    .join('; ');
}


function isNonCanonicalAuthors(text){
  if(!text) return false;
  const t = String(text);
  // True non-canonical / pseudepigrapha markers only — never treat Holy Scripture as extra-biblical.
  if(/\b(Holy\s+Bible|Scripture\s+refs?|LSB\s+refs?|Bible\s+Gateway)\b/i.test(t) && !/\b(Enoch|Jubilees|Pseudepigraph|NON-CANONICAL|non-canonical|Apocrypha|1\s*Enoch|2\s*Enoch|3\s*Enoch)\b/i.test(t)){
    // If it only looks like Bible commentary without non-canonical markers, hide.
  }
  return /\b(NON-CANONICAL|non-canonical|Book of Enoch|1\s*Enoch|2\s*Enoch|3\s*Enoch|Jubilees|Pseudepigraph|Apocrypha|Enoch Seminar|noncanonical)\b/i.test(t);
}

function extraBiblicalSectionHtml(authors){
  if(!authors || !String(authors).trim()) return '';
  if(!isNonCanonicalAuthors(authors)) return '';
  return `<p>${authors}</p>`;
}

function formatDigHalt(p){
  const h = p.dig_halt || null;
  if(!h) return '';
  const esc = (s) => String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
  if(h.status === 'no_halt_recorded') return '';
  if(h.status === 'not_applicable'){
    // Only show when there is a real summary; otherwise omit the section entirely.
    return h.summary ? `<p>${esc(h.summary)}</p>` : '';
  }
  if(h.status === 'halt_recorded'){
    const src = (h.sources||[]).map(u => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a></li>`).join('');
    const bits = ['<p><b>A dig was stopped / suspended.</b></p>'];
    if(h.date) bits.push(`<p>Date: <b>${esc(h.date)}</b></p>`);
    if(h.halted_by) bits.push(`<p>Organization/government that stopped it: <b>${esc(h.halted_by)}</b></p>`);
    const summary = h.summary || h.what_stopped || '';
    if(summary) bits.push(`<p>${esc(summary)}</p>`);
    if(src) bits.push(`<p class="muted">Sources:</p><ul>${src}</ul>`);
    return bits.join('\n');
  }
  return h.summary ? `<p>${esc(h.summary)}</p>` : '';
}

function attractionMentionRe(){
  return /Creation Museum|Ark Encounter/i;
}
function stripAttractionMentions(s){
  if(s == null) return '';
  const text = String(s);
  if(!attractionMentionRe().test(text)) return text;
  if(/[.!?]/.test(text)){
    return text.split(/(?<=[.!?])\s+|\n+/).filter(function(sent){
      return sent && !attractionMentionRe().test(sent);
    }).join(' ').replace(/[ \t]{2,}/g, ' ').trim();
  }
  return text.replace(/Creation Museum|Ark Encounter/gi, '')
    .replace(/\s*·\s*(·\s*)+/g, ' · ')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
function scrubAttractionDrawer(root){
  if(!root || typeof document === 'undefined' || !root.querySelectorAll) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function(n){
    if(!n.nodeValue || !attractionMentionRe().test(n.nodeValue)) return;
    const next = stripAttractionMentions(n.nodeValue);
    if(next !== n.nodeValue) n.nodeValue = next;
  });
  ['aria-label','title','alt','data-apa'].forEach(function(attr){
    root.querySelectorAll('[' + attr + ']').forEach(function(el){
      const cur = el.getAttribute(attr);
      if(!cur || !attractionMentionRe().test(cur)) return;
      const next = stripAttractionMentions(cur);
      if(next) el.setAttribute(attr, next);
      else el.removeAttribute(attr);
    });
  });
  root.querySelectorAll('.story-sec').forEach(function(sec){
    const text = (sec.textContent || '').replace(/\s+/g, ' ').trim();
    const h = sec.querySelector('h3');
    const hText = h ? (h.textContent || '').replace(/\s+/g, ' ').trim() : '';
    if(!text || text === hText) sec.remove();
  });
  root.querySelectorAll('p,li').forEach(function(el){
    if(!el.textContent.trim() && !el.querySelector('a,img,iframe,button')) el.remove();
  });
}
window.attractionMentionRe = attractionMentionRe;
window.stripAttractionMentions = stripAttractionMentions;
window.scrubAttractionDrawer = scrubAttractionDrawer;

function formatCreationMinistry(p){
  const cm = p.creation_ministry || null;
  if(!cm) return '';
  const esc = (s) => String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const cleanLinks = (arr) => (arr || []).filter(x => {
    if(!x) return false;
    return !attractionMentionRe().test([x.title, x.summary, x.url, x.kind].join(' '));
  });
  const linkList = (arr, label) => {
    if(!arr || !arr.length) return '';
    const items = arr.map(x => {
      const t = esc(x.title||'Untitled');
      const u = x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${t}</a>` : t;
      const sum = x.summary ? ` — ${esc(x.summary)}` : '';
      return `<li>${u}${sum}</li>`;
    }).join('');
    return `<p><b>${label}:</b></p><ul>${items}</ul>`;
  };
  const covRaw = stripAttractionMentions(cm.coverage || '');
  const cov = covRaw ? `<p class="muted">Coverage tag: ${esc(covRaw)} (ministry view — not dig consensus).</p>` : '';
  const blurb = stripAttractionMentions(cm.blurb || cm.panel_blurb || '');
  const body = (
    (blurb ? `<p>${esc(blurb)}</p>` : '') +
    cov +
    linkList(cleanLinks(cm.aig), 'Answers in Genesis')
  );
  return body.trim() ? body : '';
}

function formatSiteAuthority(p){
  const a = (p && p.site_authority) || null;
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  if(!a || (!a.name && (a.type==='unknown' || !a.type))) return '';
  const rows = [];
  if(a.name) rows.push(`<p><b>Authority:</b> ${esc(a.name)}</p>`);
  if(a.type && a.type !== 'unknown') rows.push(`<p class="muted"><b>Type:</b> ${esc(a.type)}${a.role ? ' — ' + esc(a.role) : ''}</p>`);
  const contactBits = [];
  if(a.contact_name) contactBits.push(esc(a.contact_name) + (a.contact_title ? ' (' + esc(a.contact_title) + ')' : ''));
  else if(a.contact_title) contactBits.push(esc(a.contact_title));
  if(a.contact_email) contactBits.push(`Email: <a href="mailto:${esc(a.contact_email)}">${esc(a.contact_email)}</a>`);
  if(a.contact_phone) contactBits.push(`Phone: ${esc(a.contact_phone)}`);
  if(a.contact_url) contactBits.push(`Web: <a href="${esc(a.contact_url)}" target="_blank" rel="noopener">${esc(a.contact_url)}</a>`);
  const owUrl = (p && p.official_website) || a.official_website || null;
  const owLabel = (p && p.official_website_label) || a.name || 'Official website';
  if(owUrl) rows.push(`<p><b>Official website:</b> <a href="${esc(owUrl)}" target="_blank" rel="noopener">${esc(owLabel)}</a></p>`);
  if(contactBits.length){
    rows.push('<p><b>Contact:</b></p><ul>' + contactBits.map(b => `<li>${b}</li>`).join('') + '</ul>');
  }
  if(a.notes) rows.push(`<p class="muted">${esc(a.notes)}</p>`);
  return rows.length ? rows.join('\n') : '';
}

function _bgFindsHtml(p){ /* bg E4: sourced finds, tier-badged; contested pairs render as cards under the panel */
  const a = (p && Array.isArray(p.finds_sourced)) ? p.finds_sourced : []; if(!a.length) return '';
  const L = {tanakh:'Tanakh', nt:'NT', oral:'Oral Tradition', contested:'Contested', scholarship:'Archaeology/Scholarship'};
  const lk = u => /^https?:\/\//.test(u||'') ? `<a href="${escHtml(u)}" target="_blank" rel="noopener">${escHtml(u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0])}</a>` : escHtml(u||'');
  return a.map(c => c.contested
    ? `<p class="gr-claim" data-tier="contested"><span class="gr-badge t-contested">Contested</span> Two named sources disagree on where this was; both are shown side by side below, with no verdict.${c.source ? ' Background: ' + lk(c.source) + '.' : ''}</p>`
    : `<p class="gr-claim" data-tier="${escHtml(c.tier||'')}">${c.tier ? `<span class="gr-badge t-${escHtml(c.tier)}">${L[c.tier]||escHtml(c.tier)}</span> ` : ''}${escHtml(c.text)} <span class="gr-meta">(${[c.source].concat(c.also||[]).filter(Boolean).map(lk).join('; ')})</span></p>`).join('');
}
function storySections(parts){
  // parts: {desc, images, finds, authors, present, creationMinistry, authority, digHalt, props}
  // Omit any section whose body is null/empty — never show empty placeholders.
  const has = (body) => !!(body && String(body).replace(/<[^>]+>/g,'').trim());
  const sec = (title, body) => has(body) ? `<div class="story-sec"><h3>${title}</h3>${body}</div>` : '';
  const p = parts.props || {};
  const video = (parts.officialVideo || officialVideoHtml(p)) + relatedVideosHtml(p);
  const owBlock = (parts.officialWebsite !== undefined) ? parts.officialWebsite : officialWebsiteBlockHtml(p);
  const para = (t) => (t && String(t).trim()) ? `<p>${t}</p>` : '';
  return (
    sec('1. Description', para(parts.desc)) +
    (video ? `<div class="story-sec">${video}</div>` : '') +
    sec('2. Gallery', galleryHtml(parts.images)) +
    sec('3. Source material / finds', parts.findsHtml || para(parts.finds)) + /* bg E4 */
    sec('4. Extra-biblical (non-canonical only)', extraBiblicalSectionHtml(parts.authors)) +
    sec('5. Present site (build / destruction)', para(parts.present)) +
    sec('6. Creation ministries (Answers in Genesis)', parts.creationMinistry || formatCreationMinistry(p)) +
    sec('7. Official website', owBlock) +
    sec('8. Site authority / contact', parts.authority || formatSiteAuthority(p)) +
    sec('9. Dig halt / suspension', parts.digHalt === false ? '' : (parts.digHalt || formatDigHalt(p))) /* bg E2 */
  );
}

function trunc(s, n){ s=(s||''); return s.length>n ? s.slice(0,n-1)+'…' : s; }

var LAYER_COLORS = {
  ot: '#fbbf24', ot_u: '#a8a29e',
  nt: '#34d399', nt_u: '#6b7280',
  sg: '#f472b6', ch: '#a78bfa', ap: '#B01030',
  trade: '#c2410c', prophets: '#4338ca', prophets_u: '#6366f1',
  miracles: '#D4AF37', wilderness: '#C19A6B',
  paul: '#38bdf8', peter: '#fb923c', philip: '#c084fc', john: '#e11d48',
  sponsor_eb: '#f97316',
  sponsor_snr: '#2dd4bf',
  artifacts: '#e879f9',
  ministry_places: '#a78bfa',
  creature_finds: '#84cc16',
  'ev-exodus-main': '#f59e0b',
  'ev-exodus-aqaba': '#fb923c',
  'ev-exodus-nedelta': '#eab308',
  'ev-assyrian': '#dc2626',
  'ev-babylon': '#7c3aed',
  'ev-return': '#059669',
  'ev-holy-family': '#0284c7',
  'ev-passion': '#be123c',
  'ev-abraham': '#a16207'
};
function pinDot(color, opts){
  opts = opts || {};
  const size = opts.size || 16;
  const dashed = opts.dashed ? 'dashed' : 'solid';
  const extra = opts.extra || '';
  const r = Math.round(size/2);
  return L.divIcon({
    className: 'dig-pin',
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2px ${dashed} #0f172a;${extra}"></div>`,
    iconSize: [size, size],
    iconAnchor: [r, r]
  });
}
const otIcon = pinDot(LAYER_COLORS.ot);
const otIconUnconfirmed = pinDot(LAYER_COLORS.ot_u);
const ntIcon = pinDot(LAYER_COLORS.nt);
const ntIconUnconfirmed = pinDot(LAYER_COLORS.nt_u);
var sgIcon = pinDot(LAYER_COLORS.sg);
var chIcon = pinDot(LAYER_COLORS.ch);
var apIcon = pinDot(LAYER_COLORS.ap, {extra: 'box-shadow:0 0 5px #B01030'});
var tradeHubIcon = pinDot(LAYER_COLORS.trade, {size: 13});
var prophetIcon = pinDot(LAYER_COLORS.prophets);
var prophetIconUnconfirmed = pinDot(LAYER_COLORS.prophets_u, {dashed: true, extra: 'opacity:.85'});
const minPinIcons = {
  paul: pinDot(LAYER_COLORS.paul, {size: 12}),
  peter: pinDot(LAYER_COLORS.peter, {size: 12}),
  philip: pinDot(LAYER_COLORS.philip, {size: 12}),
  john: pinDot(LAYER_COLORS.john, {size: 12})
};

var woodenCrossIcon = L.divIcon({
  className: 'dig-pin',
  iconSize: [14, 18],
  iconAnchor: [7, 18],
  html: `<div class="wooden-cross-pin" title="Golgotha / Calvary">
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="18" viewBox="0 0 28 36" aria-hidden="true">
      <defs>
        <linearGradient id="woodBeam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#c4a574"/>
          <stop offset="45%" stop-color="#8b5a2b"/>
          <stop offset="100%" stop-color="#5c3a1e"/>
        </linearGradient>
        <linearGradient id="woodGrain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d2b48c"/>
          <stop offset="100%" stop-color="#6b4226"/>
        </linearGradient>
      </defs>
      <rect x="11" y="2" width="6" height="32" rx="1.2" fill="url(#woodGrain)" stroke="#4a2f18" stroke-width="0.6"/>
      <rect x="3" y="9" width="22" height="5.5" rx="1.1" fill="url(#woodBeam)" stroke="#4a2f18" stroke-width="0.6"/>
      <line x1="12.5" y1="4" x2="12.5" y2="32" stroke="#5c3a1e" stroke-width="0.4" opacity="0.35"/>
      <line x1="5" y1="11.5" x2="23" y2="11.5" stroke="#5c3a1e" stroke-width="0.35" opacity="0.3"/>
    </svg>
  </div>`
});

var miracleIcon = L.divIcon({className:'dig-pin', html:'<div class="miracle-gold" style="width:16px;height:16px;border-radius:50%"></div>', iconSize:[16,16], iconAnchor:[8,8]});
var miracleIconUnconfirmed = L.divIcon({className:'dig-pin', html:'<div class="miracle-gold" style="width:16px;height:16px;border-radius:50%;opacity:.75;border-style:dashed"></div>', iconSize:[16,16], iconAnchor:[8,8]});
var wildernessIcon = pinDot(LAYER_COLORS.wilderness, {extra: 'box-shadow:inset 0 0 0 1px #e8d4b0'});
var wildernessIconUnconfirmed = pinDot(LAYER_COLORS.wilderness, {dashed: true, extra: 'opacity:.8'});
var artifactsIcon = pinDot(LAYER_COLORS.artifacts, {extra: 'box-shadow:0 0 5px rgba(232,121,249,.55)'});

function digIcon(kind, p){
  const u = (p && p.confidence) === 'unconfirmed';
  if(kind==='OT') return u ? otIconUnconfirmed : otIcon;
  if(kind==='NT') return u ? ntIconUnconfirmed : ntIcon;
  return otIcon;
}

function honestySolidityLabel(p){
  if(!p) return '';
  const rawFull = (p.solidity || p.surveyor_solidity || '').toString().trim();
  const raw = rawFull.toLowerCase();
  if(raw === 'strong' || raw === 'mixed' || raw === 'weak') return raw;
  if(raw.startsWith('n/a')) return rawFull;
  const c = (p.confidence || '').toString().trim().toLowerCase();
  if(c === 'confirmed') return 'strong';
  if(c === 'probable' || c === 'traditional') return 'mixed';
  if(c === 'unconfirmed' || c === 'debated') return 'weak';
  const st = (p.status_tag || '').toString().toLowerCase();
  if(st.includes('ongoing_debate') || st.includes('debate')) return 'mixed';
  return '';
}
function honestySolidityHtml(p){
  const s = honestySolidityLabel(p);
  if(!s) return '';
  const esc = (t) => String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  return `<p class="muted honesty-solidity"><b>Solidity:</b> ${esc(s)}</p>`;
}
window.honestySolidityLabel = honestySolidityLabel;
window.honestySolidityHtml = honestySolidityHtml;

function unconfirmedBadge(p){
  if(!p || !p.confidence) return '';
  if(p.confidence === 'unconfirmed') return '<span class="tag-unconfirmed">Unconfirmed</span>';
  if(p.confidence === 'debated') return '<span class="tag-unconfirmed">Debated</span>';
  if(p.confidence === 'traditional') return '<span class="tag-unconfirmed" style="opacity:.85">Traditional</span>';
  return '';
}


function siteTitleHtml(p, tag){
  tag = tag || 'h2';
  if(!p) return '';
  const esc = (s) => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const name = esc(p.name || '');
  let strongsBit = '';
  if(p.strongs_id){
    const sid = esc(p.strongs_id);
    if(p.strongs_url){
      strongsBit = ` <span class="title-strongs">· <a href="${esc(p.strongs_url)}" target="_blank" rel="noopener">${sid}</a></span>`;
    } else {
      strongsBit = ` <span class="title-strongs">· ${sid}</span>`;
    }
  }
  let lemmaLine = '';
  if(p.strongs_lemma){
    const lang = (p.strongs_lang === 'G' || String(p.strongs_id||'').charAt(0) === 'G') ? 'el' : 'he';
    lemmaLine = `<p class="name-lemma" lang="${lang}"><span class="lemma-script">${esc(p.strongs_lemma)}</span></p>`;
  }
  return `<${tag}>${name}${strongsBit}</${tag}>${lemmaLine}`;
}

function strongsLine(p){
  // Strong’s id + Hebrew/Greek now sit in siteTitleHtml next to the display name.
  return '';
}

function lsbUrl(ref){
  // Build Legacy Standard Bible reader link for a single reference chunk
  const q = encodeURIComponent(ref.replace(/\s*\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim());
  return `https://read.lsbible.org/?q=${q}`;
}

function formatVersesLSB(verses){ /* bh2: references only, no verse text */
  if(!verses) return '';
  if(Array.isArray(verses)) verses = verses.filter(Boolean).join('; ');
  const RD = window.disReader;
  const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  let last = null;
  const out = String(verses).split(/\s*;\s*/).map(c => c.replace(/\s+/g,' ').trim()).filter(Boolean).map(chunk => {
    const p = RD ? RD.parseRef(chunk, last) : null;
    if(!p) return esc(chunk);
    last = p.code;
    const notes = (chunk.match(/\([^)]*\)/g) || []).join(' ');
    const href = p.deut ? '#reader' : lsbUrl(p.label);
    return `<a class="ref-read" href="${esc(href)}" data-ref="${esc(p.label)}" data-code="${p.code}" title="Open ${esc(p.label)} in the reader (Ctrl/Cmd-click: LSB)"${p.deut ? '' : ' target="_blank" rel="noopener"'}>${esc(p.label)}</a>${notes ? ' ' + esc(notes) : ''}`;
  });
  if(!out.length) return '';
  return `<p class="verses-lsb"><b>Bible (LSB):</b> ${out.join('; ')}</p>`;
}

function digPopup(p, kind){
  return `<div class="popup">${unconfirmedBadge(p)}${siteTitleHtml(p, 'h3')}
    ${strongsLine(p)}
    <p><b>${kind}</b> · ${p.region||''} · ${p.years||''}</p>
    <p>${trunc(p.found,180)}</p>
    <p><i>${trunc(p.support,160)}</i></p>
    ${formatVersesLSB(p.verses)}${typeof divineNameHtml==='function'?divineNameHtml(p):''}
    <p class="muted">${p.mgrs||''}</p></div>`;
}


/* ---- Era filter (in-layer; AND with layer toggles) ---- */
const ERA_CANON = [
  "Bronze Age",
  "Iron Age",
  "New Testament era",
  "Neolithic / Chalcolithic",
  "Persian / Hellenistic",
  "Roman / Byzantine",
  "Exodus / Wilderness",
  "Other / multi-period unspecified"
];
function eraSlug(label){
  return 'era-' + label.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}
function erasPresentInData(){
  const bag = new Set();
  const collections = [OT, NT, SG, CH, AP, MIN, TRADE, PROPHETS, MIRACLES, WILDERNESS];
  collections.forEach(fc => {
    (fc.features||[]).forEach(f => {
      (f.properties && f.properties.eras || []).forEach(e => bag.add(e));
    });
  });
  return ERA_CANON.filter(e => bag.has(e));
}
function selectedEras(){
  const present = erasPresentInData();
  const boxes = present.map(e => document.getElementById(eraSlug(e)));
  // Before UI mounts, default to all eras (matches "all checked" UX)
  if(boxes.every(el => !el)) return present.slice();
  return present.filter((e, i) => boxes[i] && boxes[i].checked);
}
function selectedDestructionHorizons(){
  /* null = chips absent or all off: do not narrow the map. */
  const ids = ['701','586','70'];
  const boxes = ids.map(h => document.getElementById('tog-dest-'+h));
  if(boxes.every(el => !el)) return null;
  const on = ids.filter((h, i) => boxes[i] && boxes[i].checked);
  if(!on.length) return null;
  return on;
}
function featureMatchesDestruction(feature){
  const sel = selectedDestructionHorizons();
  if(sel == null) return true;
  const id = feature && feature.properties && feature.properties.id;
  if(!id) return false;
  return (DESTRUCTION_HORIZONS || []).some(t => t && t.pin_id === id && sel.indexOf(String(t.horizon)) !== -1);
}
function featureMatchesEra(feature){
  const eras = (feature.properties && feature.properties.eras) || [];
  const sel = selectedEras();
  let eraOk = false;
  if(!sel.length) eraOk = false;
  else if(!eras.length){
    // Untagged: only when every available era is checked
    eraOk = sel.length === erasPresentInData().length;
  } else {
    eraOk = eras.some(e => sel.indexOf(e) !== -1);
  }
  if(!eraOk) return false;
  return featureMatchesDestruction(feature);
}
function digClusterOpts(){
  /* Tight radius: mainly exact/near-duplicate stacks; spiderfy on click at max zoom. */
  return {
    showCoverageOnHover: false,
    maxClusterRadius: 34,
    spiderfyOnMaxZoom: true,
    zoomToBoundsOnClick: true,
    /* Keep clustering through maxZoom so exact/near stacks spiderfy on click (not unreadable piles). */
    spiderfyDistanceMultiplier: 1.65,
    animate: false,
    chunkedLoading: true,
    removeOutsideVisibleBounds: true,
    iconCreateFunction: function(cluster){
      const n = cluster.getChildCount();
      let size = 'small';
      if(n >= 25) size = 'large';
      else if(n >= 8) size = 'medium';
      return L.divIcon({
        html: '<div><span>' + n + '</span></div>',
        className: 'marker-cluster marker-cluster-' + size + ' dig-cluster',
        iconSize: L.point(40, 40)
      });
    }
  };
}
function digMakeClusterLayer(data, geoJsonOptions){
  /* Point layers: MarkerClusterGroup with spiderfy for stacked pins. Falls back to plain GeoJSON. */
  if(typeof L.markerClusterGroup !== 'function'){
    return L.geoJSON(data, geoJsonOptions);
  }
  const cluster = L.markerClusterGroup(digClusterOpts());
  cluster._digData = data;
  cluster._digGeoOpts = geoJsonOptions;
  cluster._digIsCluster = true;
  cluster._digRebuild = function(nextData){
    if(nextData) cluster._digData = nextData;
    cluster.clearLayers();
    const gj = L.geoJSON(cluster._digData, cluster._digGeoOpts);
    gj.eachLayer(function(lyr){ cluster.addLayer(lyr); });
  };
  cluster._digRebuild();
  return cluster;
}
function refillEraLayer(layer, data){
  if(!layer || !data) return;
  if(layer._digIsCluster && typeof layer._digRebuild === 'function'){
    layer._digRebuild(data);
    return;
  }
  if(typeof layer.clearLayers !== 'function' || typeof layer.addData !== 'function') return;
  layer.clearLayers();
  layer.addData(data);
}
function refillMinLayersForEra(){
  /* no-op build 20261001-ae — Ministries path layers not painted */
}
function setAllLayerToggles(checked){
  /* Check all skips sponsors (opt-in); Uncheck all clears sponsors too. */
  document.querySelectorAll('input.layer-toggle').forEach(el => {
    const isSponsor = !!(el.id && (el.id.indexOf('tog-sponsor-') === 0 || el.id === 'tog-mission-work'));
    if(checked && isSponsor) return;
    if(el.checked === checked) return;
    el.checked = checked;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}
window.setAllLayerToggles = setAllLayerToggles;

function applyOtNtOnlyLayerDefaults(opts){
  /* Nested-labels / layers-tray expand + startup lock: only tog-ot and tog-nt on. */
  opts = opts || {};
  const keep = { 'tog-ot': true, 'tog-nt': true };
  document.querySelectorAll('input.layer-toggle').forEach(el => {
    const want = !!keep[el.id];
    if(el.checked === want) return;
    el.checked = want;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  if(opts.syncMap !== false){
    try {
      if(typeof otLayer !== 'undefined' && otLayer && typeof map !== 'undefined' && map && !map.hasLayer(otLayer)) otLayer.addTo(map);
      if(typeof ntLayer !== 'undefined' && ntLayer && typeof map !== 'undefined' && map && !map.hasLayer(ntLayer)) ntLayer.addTo(map);
    } catch(e){}
  }
}
window.applyOtNtOnlyLayerDefaults = applyOtNtOnlyLayerDefaults;

function setAllEraToggles(checked){
  /* Every era checkbox in the Era filter section. */
  document.querySelectorAll('#era-filter-boxes input.era-toggle, input.era-toggle').forEach(el => {
    el.checked = checked;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  if(typeof refreshEraFilters === 'function') refreshEraFilters();
}
window.setAllEraToggles = setAllEraToggles;
(function(){
  /* Single delegated path for Check/Uncheck all (layers + eras). Bind on document — layers tray is not in header. */
  if(window.__digBulkBound) return;
  window.__digBulkBound = true;
  document.addEventListener('click', function(e){
    const t = e.target && e.target.closest ? e.target.closest('button') : null;
    if(!t || !t.id) return;
    if(t.id === 'btn-layers-check-all' || t.id === 'btn-more-check-all'){ e.preventDefault(); e.stopPropagation(); window.setAllLayerToggles(true); }
    else if(t.id === 'btn-layers-uncheck-all' || t.id === 'btn-more-uncheck-all'){ e.preventDefault(); e.stopPropagation(); window.setAllLayerToggles(false); }
    else if(t.id === 'btn-eras-check-all'){ e.preventDefault(); e.stopPropagation(); window.setAllEraToggles(true); }
    else if(t.id === 'btn-eras-uncheck-all'){ e.preventDefault(); e.stopPropagation(); window.setAllEraToggles(false); }
  }, true);
})();
function refreshEraFilters(){
  refillEraLayer(otLayer, OT);
  refillEraLayer(ntLayer, NT);
  refillEraLayer(sgLayer, SG);
  refillEraLayer(chLayer, CH);
  refillEraLayer(apLayer, AP);
  refillEraLayer(tradeLayer, TRADE);
  refillEraLayer(prophetsLayer, PROPHETS);
  refillEraLayer(miraclesLayer, MIRACLES);
  refillEraLayer(wildernessLayer, WILDERNESS);
  refillEraLayer(sponsorEbLayer, SPONSOR_EB);
  refillEraLayer(sponsorSnrLayer, SPONSOR_SNR);
  refillMinLayersForEra();
  syncMinLayers();
}
function initEraFilterUI(){
  const box = document.getElementById('era-filter-boxes');
  if(!box) return;
  box.innerHTML = '';
  erasPresentInData().forEach(label => {
    const id = eraSlug(label);
    const lab = document.createElement('label');
    lab.innerHTML = `<input type="checkbox" id="${id}" class="era-toggle" checked/> ${label}`;
    box.appendChild(lab);
  });
  box.querySelectorAll('.era-toggle').forEach(el => {
    el.addEventListener('change', () => refreshEraFilters());
  });
}


