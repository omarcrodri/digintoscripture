/* Split from index.html (issue #6). Structure only; behavior unchanged. */
(function initSiteSearch(){
  const input = document.getElementById('site-search-input');
  const list = document.getElementById('site-search-results');
  if(!input || !list || !window._digMap) return;

  const LAYER_META = {
    ot: { label: 'OT digs', toggle: 'tog-ot', layer: () => otLayer },
    nt: { label: 'NT digs', toggle: 'tog-nt', layer: () => ntLayer },
    sg: { label: 'Research claim', toggle: 'tog-sg', layer: () => sgLayer },
    ch: { label: 'Contested', toggle: 'tog-ch', layer: () => chLayer },
    ap: { label: 'Apostle Martyrdom', toggle: 'tog-ap', layer: () => apLayer },
    trade: { label: 'Trade routes', toggle: 'tog-trade', layer: () => tradeLayer },
    prophets: { label: 'Prophets', toggle: 'tog-prophets', layer: () => prophetsLayer },
    miracles: { label: 'Jesus miracles', toggle: 'tog-miracles', layer: () => miraclesLayer },
    wilderness: { label: 'Exodus wilderness', toggle: 'tog-wilderness', layer: () => wildernessLayer },
    artifacts: { label: 'Artifacts', toggle: 'tog-artifacts', layer: () => artifactsLayer },
    'ministry-places': { label: 'Ministry places', toggle: 'tog-ministry-places', layer: () => ministryPlacesLayer },
    'creature-finds': { label: 'Creature finds', toggle: 'tog-creature-finds', layer: () => creatureFindsLayer },
    'ev-exodus-main': { label: "Exodus path (main)", toggle: 'tog-ev-exodus-main', layer: () => eventRouteLayers["event_route_exodus_main"] },
    'ev-exodus-aqaba': { label: "Exodus alt (Aqaba/Midian)", toggle: 'tog-ev-exodus-aqaba', layer: () => eventRouteLayers["event_route_exodus_branch_aqaba"] },
    'ev-exodus-nedelta': { label: "Exodus alt (NE Delta)", toggle: 'tog-ev-exodus-nedelta', layer: () => eventRouteLayers["event_route_exodus_branch_ne_delta"] },
    'ev-assyrian': { label: "Assyrian deportation", toggle: 'tog-ev-assyrian', layer: () => eventRouteLayers["event_route_assyrian_deportation"] },
    'ev-babylon': { label: "Babylonian exile", toggle: 'tog-ev-babylon', layer: () => eventRouteLayers["event_route_babylonian_exile"] },
    'ev-return': { label: "Return from exile", toggle: 'tog-ev-return', layer: () => eventRouteLayers["event_route_return_from_exile"] },
    'ev-holy-family': { label: "Holy Family Egypt path", toggle: 'tog-ev-holy-family', layer: () => eventRouteLayers["event_route_holy_family_egypt"] },
    'ev-passion': { label: "Passion Week path", toggle: 'tog-ev-passion', layer: () => eventRouteLayers["event_route_passion_week"] },
    'ev-abraham': { label: "Abraham migration", toggle: 'tog-ev-abraham', layer: () => eventRouteLayers["event_route_abraham_migration"] },
    'travel-advisory': { label: 'Travel advisories (U.S. State)', toggle: 'tog-travel-advisory', layer: () => travelAdvisoryLayer },
    'emp-722': { label: 'Empire snapshot · ~722 BC', toggle: 'tog-emp-722', layer: () => empireLayers.empire_snapshot_722 },
    'emp-701': { label: 'Empire snapshot · ~701 BC', toggle: 'tog-emp-701', layer: () => empireLayers.empire_snapshot_701 },
    'emp-586': { label: 'Empire snapshot · ~586 BC', toggle: 'tog-emp-586', layer: () => empireLayers.empire_snapshot_586 },
    'emp-30': { label: 'Empire snapshot · ~AD 30', toggle: 'tog-emp-30', layer: () => empireLayers.empire_snapshot_30 },
    min: { label: 'Apostle ministry route', toggle: null, layer: null },
    'sponsor-eb': { label: 'Expedition: Bible (sponsor)', toggle: 'tog-sponsor-eb', layer: () => sponsorEbLayer },
    'sponsor-snr': { label: 'Expedition: Sergio & Rhoda (sponsor)', toggle: 'tog-sponsor-snr', layer: () => sponsorSnrLayer }
  };


  /* bg2: multilingual fold (Latin/Turkish, Greek, Hebrew, Arabic); keeps every script's letters and digits */
  const FOLD_MAP = {'\u05da':'\u05db','\u05dd':'\u05de','\u05df':'\u05e0','\u05e3':'\u05e4','\u05e5':'\u05e6',
    '\u0623':'\u0627','\u0625':'\u0627','\u0622':'\u0627','\u0671':'\u0627','\u0649':'\u064a','\u06cc':'\u064a','\u0626':'\u064a','\u0624':'\u0648','\u0629':'\u0647','\u06a9':'\u0643',
    '\u03c2':'\u03c3','\u00df':'ss','\u00e6':'ae','\u0153':'oe','\u00f8':'o','\u0131':'i','\u0142':'l','\u0111':'d','\u00f0':'d','\u00fe':'th'};
  function foldNorm(s){
    return String(s || '')
      .replace(/\u0130/g, 'i').replace(/\u0131/g, 'i')
      .replace(/[\u05be\u05c0\u05c3\u05c6]/g, ' ')
      .normalize('NFKD')
      .replace(/[\u0591-\u05c7]/g, '')
      .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
      .replace(/[\u0300-\u036f\u034f\u200c-\u200f\u202a-\u202e\u2066-\u2069]/g, '')
      .replace(/[ʿʾʼ'\u2018\u2019`´\u05f3\u05f4]/g, '')
      .replace(/[-\u2010-\u2015_]/g, ' ')
      .toLowerCase()
      .replace(/[\u05da\u05dd\u05df\u05e3\u05e5\u0623\u0625\u0622\u0671\u0649\u06cc\u0626\u0624\u0629\u06a9\u03c2\u00df\u00e6\u0153\u00f8\u0131\u0142\u0111\u00f0\u00fe]/g, c => FOLD_MAP[c] || c)
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .normalize('NFC');
  }
  /* Hebrew plene/defective spelling: compare without inner vav/yod (e.g. ירושלים / ירושלם) */
  function hebSkel(f){ return /[\u05d0-\u05ea]/.test(f) ? f.split(' ').map(w => w.length > 2 ? w[0] + w.slice(1).replace(/[\u05d5\u05d9]/g, '') : w).join(' ') : ''; }
  /* leading article / site-word variants: Arabic al-/el-/et-/es-/ed- and attached al, Hebrew he, Jebel/Jabal/Har/Mount, Tel/Khirbet */
  function articleVariants(f){
    const out = [];
    let m = f.match(/^(al|el|et|es|ed|ad|ar|as|at|az|an|ash|en|er) (.+)$/); if(m) out.push(m[2]);
    if(/^\u0627\u0644./.test(f) && f.length > 4) out.push(f.slice(2));
    if(/^\u05d4[\u05d0-\u05ea]{3,}/.test(f)) out.push(f.slice(1));
    m = f.match(/^(jebel|jabal|gebel|har|mount|mt|tel|tell|tall|khirbet|khirbat|horvat|horbat) (.+)$/); if(m) out.push(m[2]);
    return out;
  }
  window.__digFold = foldNorm;
  function expandPrefixKeys(folded){
    const keys = new Set([folded]);
    if(!folded) return keys;
    const tell = ['tell', 'tel', 'tall'];
    const khir = ['khirbet', 'khirbat', 'horvat'];
    function swapPrefix(forms){
      for(const a of forms){
        if(folded === a){
          forms.forEach(b => keys.add(b));
          return;
        }
        if(folded.startsWith(a + ' ')){
          const rest = folded.slice(a.length);
          forms.forEach(b => keys.add(b + rest));
          return;
        }
      }
    }
    swapPrefix(tell);
    swapPrefix(khir);
    return keys;
  }
  function aliasRowsForPin(pinId, kind){
    const sites = (SEARCH_ALIASES && SEARCH_ALIASES.sites) || [];
    const wantLayer = kind === 'ot' ? 'ot-digs.geojson' : (kind === 'nt' ? 'nt-digs.geojson' : null);
    const out = [];
    sites.forEach(row => {
      if(!row || row.pin_id !== pinId) return;
      if(wantLayer && row.layer && row.layer !== wantLayer) return;
      out.push(row);
    });
    return out;
  }

  function descBits(p){
    const bits = [];
    if(!p) return bits;
    const strKeys = [
      'support','found','notes','desc','description','summary','keywords','layer',
      'verses','biblical_name','also_known_as','location','region','claim','period',
      'era','hypothesis','divergence','shows','does_not','genesis_link','death_claim',
      'death_place','burial','structure','method','foxe','competing','status','status_tag',
      'tag','testament','mechanism','dig','years','gospel_hook','ministry_label',
      'sponsor_label','disclosure','surveyor_caveat','apostle_name','prophet','id',
      'found_at_name','displayed_at_museum','displayed_at_city','museum_host','gallery_url','sources'
    ];
    if(p.find_facts && typeof p.find_facts === 'object') Object.keys(p.find_facts).forEach(k => { if(p.find_facts[k]) bits.push(String(p.find_facts[k])); });
    strKeys.forEach(k => { if(p[k] != null && p[k] !== '') bits.push(String(p[k])); });
    ['tags','eras','keywords','connected_sites','stops'].forEach(k => {
      const v = p[k];
      if(Array.isArray(v)) bits.push(v.join(' '));
      else if(typeof v === 'string' && v) bits.push(v);
    });
    if(p.dig_halt && typeof p.dig_halt === 'object'){
      if(p.dig_halt.summary) bits.push(String(p.dig_halt.summary));
      if(p.dig_halt.status) bits.push(String(p.dig_halt.status));
    }
    if(p.status_kind === 'dig' && p.dig_status) bits.push(String(p.dig_status));
    else if(!p.status_kind && p.dig_status) bits.push(String(p.dig_status));
    if(p.status_kind === 'visitor' && p.visitor_status && p.visitor_status !== 'unknown'){
      bits.push(String(p.visitor_status));
      bits.push(p.visitor_status === 'open' ? 'open' : 'closed');
      if(p.visitor_hours) bits.push(String(p.visitor_hours));
      if(p.business_hours) bits.push(String(p.business_hours));
    }
    return bits;
  }

  function aliasBits(p){
    const bits = [];
    if(!p) return bits;
    ['also_known_as','biblical_name','apostle_name','prophet','location','region','id'].forEach(k => {
      if(p[k]) bits.push(String(p[k]));
    });
    if(Array.isArray(p.connected_sites)) bits.push(p.connected_sites.join(' '));
    if(Array.isArray(p.stops)) bits.push(p.stops.join(' '));
    if(Array.isArray(p.aliases)) p.aliases.forEach(a => { if(a) bits.push(String(a)); });
    return bits;
  }

  function pushFeature(arr, feat, kind){
    if(!feat || !feat.properties) return;
    const p = feat.properties;
    const name = p.name || p.biblical_name || p.id;
    if(!name) return;
    const aliases = aliasBits(p);
    const extra = descBits(p);
    const nat = (typeof window.__digNativeTerms === 'function') ? window.__digNativeTerms(p) : [];
    const natFolds = [];
    const hid = (typeof window.__digHiddenTerms === 'function') ? window.__digHiddenTerms(p) : [];
    const nf0 = foldNorm(name); const nfs = [nf0].concat(articleVariants(nf0));
    const leads = (pl) => { const f = foldNorm(String(pl || '').split(' (')[0]); return !!f && nfs.some(x => x.indexOf(f) === 0); };
    const pushF = (n, hide, lead) => { const f = foldNorm(n); if(!f) return; const fs = new Set([f]); const sk = hebSkel(f); if(sk) fs.add(sk); articleVariants(f).forEach(v => { fs.add(v); const s2 = hebSkel(v); if(s2) fs.add(s2); }); fs.forEach(x => natFolds.push({ name: n, fold: x, hide, lead: !!lead })); };
    nat.forEach(n => pushF(n, false));
    /* place-name pack terms: matched, never displayed; a pin whose own name starts with that place's name ranks first */
    hid.forEach(h => pushF(h.term, true, leads(h.place)));
    const hay = (name + ' ' + aliases.join(' ') + ' ' + nat.join(' ') + ' ' + hid.map(h => h.term).join(' ') + ' ' + extra.join(' ')).toLowerCase();
    arr.push({ kind, name, aliases, hay, props: p, geom: feat.geometry, id: p.id || name, aliasFolds: natFolds, nativeTerms: nat });
  }

  function galleryHayForPin(pinId){
    const bits = [];
    (SITE_GALLERIES || []).forEach(g => {
      if(!g || !pinIdsRelated(g.pin_id, pinId)) return;
      ['gallery_cite','gallery_note','gallery_host','gallery_label','gallery_url'].forEach(k => {
        if(g[k]) bits.push(String(g[k]));
      });
      bits.push('photo gallery');
    });
    (ARTIFACTS && ARTIFACTS.features || []).forEach(f => {
      const p = f.properties || {};
      if(!(pinIdsRelated(p.found_at_pin_id, pinId) || pinIdsRelated(p.also_findspot_pin, pinId) || pinIdsRelated(p.depicts_pin_id, pinId))) return;
      ['name','support','displayed_at_museum','displayed_at_city','sources','surveyor_caveat','id'].forEach(k => {
        if(p[k]) bits.push(String(p[k]));
      });
      bits.push('in museum', 'artifact');
    });
    return bits;
  }

  function buildIndex(){
    const arr = [];
    function pushDig(f, kind){
      pushFeature(arr, f, kind);
      if(!arr.length) return;
      const item = arr[arr.length - 1];
      const rows = aliasRowsForPin(item.id, kind);
      const packNames = [];
      let disputed = false;
      rows.forEach(row => {
        if(row.disputed_identification) disputed = true;
        (row.aliases || []).forEach(a => {
          const n = a && a.name ? String(a.name) : '';
          if(n) packNames.push(n);
        });
      });
      item.packAliases = packNames;
      item.disputedIdentification = disputed;
      if(packNames.length){
        item.aliases = item.aliases.concat(packNames);
        const folded = packNames.map(foldNorm).join(' ');
        item.hay = (item.hay + ' ' + packNames.join(' ') + ' ' + folded).toLowerCase();
        item.aliasFolds = (item.aliasFolds || []).concat(packNames.map(n => ({ name: n, fold: foldNorm(n) })));
      } else {
        item.aliasFolds = item.aliasFolds || [];
      }
      const extra = galleryHayForPin(item.id);
      if(extra.length){
        item.hay = (item.hay + ' ' + extra.join(' ')).toLowerCase();
      }
    }
    (OT && OT.features || []).forEach(f => pushDig(f, 'ot'));
    (NT && NT.features || []).forEach(f => pushDig(f, 'nt'));
    (SG && SG.features || []).forEach(f => pushFeature(arr, f, 'sg'));
    (CH && CH.features || []).forEach(f => pushFeature(arr, f, 'ch'));
    (AP && AP.features || []).forEach(f => pushFeature(arr, f, 'ap'));
    (TRADE && TRADE.features || []).forEach(f => pushFeature(arr, f, 'trade'));
    (PROPHETS && PROPHETS.features || []).forEach(f => pushFeature(arr, f, 'prophets'));
    (MIRACLES && MIRACLES.features || []).forEach(f => pushFeature(arr, f, 'miracles'));
    (WILDERNESS && WILDERNESS.features || []).forEach(f => pushFeature(arr, f, 'wilderness'));
    (MIN && MIN.features || []).forEach(f => pushFeature(arr, f, 'min'));
    (SPONSOR_EB && SPONSOR_EB.features || []).forEach(f => pushFeature(arr, f, 'sponsor-eb'));
    (SPONSOR_SNR && SPONSOR_SNR.features || []).forEach(f => pushFeature(arr, f, 'sponsor-snr'));
    (ARTIFACTS && ARTIFACTS.features || []).forEach(f => pushFeature(arr, f, 'artifacts'));
    (MINISTRY_PLACES && MINISTRY_PLACES.features || []).forEach(f => pushFeature(arr, f, 'ministry-places'));
    (CREATURE_FINDS && CREATURE_FINDS.features || []).forEach(f => pushFeature(arr, f, 'creature-finds'));
    (window.__digPackLayers || []).forEach(d => (d.fc && d.fc.features || []).forEach(f => pushFeature(arr, f, 'pack:' + d.key)));
    return arr;
  }

  const INDEX = buildIndex();
  window.__digRebuildSiteSearch = function(){
    const next = buildIndex();
    INDEX.length = 0;
    next.forEach(x => INDEX.push(x));
  };
  let active = -1;
  let currentHits = [];

  function hideResults(){
    list.hidden = true;
    list.innerHTML = '';
    input.setAttribute('aria-expanded', 'false');
    active = -1;
    currentHits = [];
  }

  function render(hits, q){
    currentHits = hits;
    active = hits.length ? 0 : -1;
    if(!q){ hideResults(); return; }
    if(!hits.length){
      list.innerHTML = '<li class="hit-empty" dir="auto">No sites match “<bdi>' + q.replace(/[<>&]/g,'') + '</bdi>”</li>';
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      return;
    }
    list.innerHTML = hits.map((h, i) => {
      const meta = LAYER_META[h.kind]?.label || h.kind;
      let also = '';
      if(h.matchedAlias && foldNorm(h.matchedAlias) !== foldNorm(h.name)){
        also = ' · also called <bdi>' + String(h.matchedAlias).replace(/[<>&]/g,'') + '</bdi>';
      } else {
        const aka = (h.aliases || []).filter(a => a && foldNorm(a) !== foldNorm(h.name)).slice(0,2).map(a => '<bdi>' + String(a).replace(/[<>&]/g,'') + '</bdi>').join(' · ');
        if(aka) also = ' · ' + aka;
      }
      const disp = h.disputedIdentification ? ' · ID disputed' : '';
      return `<li role="option" dir="auto"><button type="button" dir="auto" data-i="${i}" aria-selected="${i===0?'true':'false'}"><bdi class="hit-name">${h.name}</bdi><span class="hit-meta">${meta}${also}${disp}</span></button></li>`;
    }).join('');
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function search(qRaw){
    const qOrig = (qRaw || '').trim();
    const q = qOrig.toLowerCase();
    const qFold = foldNorm(qOrig);
    if(qFold.length < 1){ hideResults(); return; }
    const qKeys = expandPrefixKeys(qFold);
    const qSkel = hebSkel(qFold); if(qSkel) qKeys.add(qSkel);
    articleVariants(qFold).forEach(v => { qKeys.add(v); const s2 = hebSkel(v); if(s2) qKeys.add(s2); });
    const stop = new Set(['a','an','the','of','and','or','to','in','on','for','by','at','as','is','from','with']);
    const words = qFold.split(/\s+/).filter(w => w && (w.length > 2 || !stop.has(w))).filter(w => !stop.has(w) || w.length > 3);
    const wordsUse = words.length ? words : qFold.split(/\s+/).filter(Boolean);
    const scored = [];
    INDEX.forEach(item => {
      let score = 0;
      let matchedAlias = null;
      const nameL = item.name.toLowerCase();
      const nameFold = foldNorm(item.name);
      const nameKeys = expandPrefixKeys(nameFold);
      if([...nameKeys].some(k => qKeys.has(k))) score += 100;
      else if([...nameKeys].some(k => [...qKeys].some(qk => k.startsWith(qk) || qk.startsWith(k)))) score += 60;
      else if(nameFold.includes(qFold) || nameL.includes(q)) score += 40;

      (item.aliasFolds || []).forEach(af => {
        const aKeys = af.keys || (af.keys = expandPrefixKeys(af.fold));
        let aScore = 0;
        if([...aKeys].some(k => qKeys.has(k))) aScore = af.hide ? (af.lead ? 96 : 88) : 95;
        else if([...aKeys].some(k => [...qKeys].some(qk => k.startsWith(qk) && qk.length >= 3))) aScore = af.hide ? (af.lead ? 56 : 50) : 55;
        else if(af.fold.includes(qFold) && qFold.length >= 3) aScore = af.hide ? 30 : 35;
        if(aScore > 0 && aScore >= score - 5){
          if(aScore > score) score = aScore;
          if(af.hide) matchedAlias = null; else if(foldNorm(af.name) !== nameFold) matchedAlias = af.name;
        }
      });

      const hayFold = item.hayFold || (item.hayFold = foldNorm(item.hay));
      const all = wordsUse.every(w => hayFold.includes(w) || item.hay.includes(w));
      if(!all && score === 0) return;
      if(all) score += 20;
      wordsUse.forEach(w => {
        if(hayFold.includes(w) || item.hay.includes(w)) score += 5;
        if(nameFold.includes(w) || nameL.includes(w)) score += 15;
      });
      if(qFold.length >= 4 && (hayFold.includes(qFold) || item.hay.includes(q))) score += 25;
      if(score >= 95 && [...nameKeys].some(k => qKeys.has(k))) matchedAlias = null;
      const out = Object.assign({}, item, { matchedAlias });
      scored.push({ item: out, score });
    });
    scored.sort((a,b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
    render(scored.slice(0, 12).map(s => s.item), qOrig);
  }

  function ensureLayerOn(kind, props){
    const meta = LAYER_META[kind];
    if(!meta) return;
    if((String(kind).indexOf('sponsor-') === 0 || kind === 'artifacts') && typeof window.__digSetMoreOpen === 'function'){
      window.__digSetMoreOpen(true);
    }
    if(meta.toggle){
      const tog = document.getElementById(meta.toggle);
      if(tog){
        tog.checked = true;
        tog.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    if(meta.layer){
      try{
        const lyr = meta.layer();
        if(lyr && window._digMap && !window._digMap.hasLayer(lyr)) lyr.addTo(window._digMap);
      }catch(err){}
    }
    /* min path toggles removed — Discover/search still open showMinistryStory */
  }

  function openHit(hit){
    if(!hit) return;
    ensureLayerOn(hit.kind, hit.props);
    const info = coordsFromGeometry(hit.geom);
    if(info && info.lat != null && info.lon != null){
      const z = (hit.geom && hit.geom.type === 'Point') ? 12 : 9;
      window._digMap.setView([info.lat, info.lon], z, { animate: true });
    }
    const p = hit.props;
    const g = hit.geom;
    if(hit.kind === 'ot') showDigStory(p, 'OT dig', g);
    else if(hit.kind === 'nt') showDigStory(p, 'NT dig', g);
    else if(hit.kind === 'sg') showSgStory(p, g);
    else if(hit.kind === 'ch') showContestedStory(p, g);
    else if(hit.kind === 'ap') showApostleStory(p, g);
    else if(hit.kind === 'trade') showTradeStory(p, g);
    else if(hit.kind === 'prophets') showProphetStory(p, g);
    else if(hit.kind === 'miracles') showMiracleStory(p, g);
    else if(hit.kind === 'wilderness') showWildernessStory(p, g);
    else if(hit.kind === 'artifacts') showArtifactStory(p, g);
    else if(hit.kind === 'ministry-places') showMinistryPlaceStory(p, g);
    else if(hit.kind === 'creature-finds') showCreatureFindStory(p, g);
    else if(String(hit.kind).indexOf('pack:') === 0){ if(window.__digEnsurePackLayerOn) window.__digEnsurePackLayerOn(hit.kind.slice(5)); window.__digShowPackStory(hit.kind.slice(5), p, g); }
    else if(hit.kind === 'min') showMinistryStory(p, g);
    else if(hit.kind === 'sponsor-eb') showSponsorStory(p, 'Expedition: Bible (sponsor)', g);
    else if(hit.kind === 'sponsor-snr') showSponsorStory(p, 'Expedition: Sergio & Rhoda (sponsor)', g);
    else openStoryPanel();
    hideResults();
    input.value = hit.name;
    input.blur();
  }

  input.addEventListener('input', () => search(input.value));
  input.addEventListener('keydown', (e) => {
    if(list.hidden) return;
    const buttons = [...list.querySelectorAll('button[data-i]')];
    if(e.key === 'ArrowDown'){
      e.preventDefault();
      if(!buttons.length) return;
      active = (active + 1) % buttons.length;
      buttons.forEach((b,i)=> b.setAttribute('aria-selected', i===active ? 'true':'false'));
      buttons[active].focus();
      input.focus();
    } else if(e.key === 'ArrowUp'){
      e.preventDefault();
      if(!buttons.length) return;
      active = (active - 1 + buttons.length) % buttons.length;
      buttons.forEach((b,i)=> b.setAttribute('aria-selected', i===active ? 'true':'false'));
    } else if(e.key === 'Enter'){
      e.preventDefault();
      if(active >= 0 && currentHits[active]) openHit(currentHits[active]);
    } else if(e.key === 'Escape'){
      hideResults();
    }
  });
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-i]');
    if(!btn) return;
    const i = Number(btn.getAttribute('data-i'));
    openHit(currentHits[i]);
  });
  document.addEventListener('click', (e) => {
    if(!e.target.closest('#site-search')) hideResults();
  });
})();
