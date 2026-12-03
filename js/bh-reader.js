/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* build 20261001-bn: Scripture reader (split view on desktop, bottom sheet on phones).
   Text: World English Bible + King James Version (public domain, via eBible.org), one book per file under ./bible/{web,kjv}/.
   LSB is the lead version but link-only until its text is licensed (READER_LSB_TEXT). */
(function disReader(){
  'use strict';
  const READER_LSB_TEXT = false;           /* flip to true only once LSB text is licensed and bundled under ./bible/lsb/ */
  const CANON = [["GEN","Genesis",50,0],["EXO","Exodus",40,0],["LEV","Leviticus",27,0],["NUM","Numbers",36,0],["DEU","Deuteronomy",34,0],["JOS","Joshua",24,0],["JDG","Judges",21,0],["RUT","Ruth",4,0],["1SA","1 Samuel",31,0],["2SA","2 Samuel",24,0],["1KI","1 Kings",22,0],["2KI","2 Kings",25,0],["1CH","1 Chronicles",29,0],["2CH","2 Chronicles",36,0],["EZR","Ezra",10,0],["NEH","Nehemiah",13,0],["EST","Esther",10,0],["JOB","Job",42,0],["PSA","Psalms",150,0],["PRO","Proverbs",31,0],["ECC","Ecclesiastes",12,0],["SNG","Song of Solomon",8,0],["ISA","Isaiah",66,0],["JER","Jeremiah",52,0],["LAM","Lamentations",5,0],["EZK","Ezekiel",48,0],["DAN","Daniel",12,0],["HOS","Hosea",14,0],["JOL","Joel",3,0],["AMO","Amos",9,0],["OBA","Obadiah",1,0],["JON","Jonah",4,0],["MIC","Micah",7,0],["NAM","Nahum",3,0],["HAB","Habakkuk",3,0],["ZEP","Zephaniah",3,0],["HAG","Haggai",2,0],["ZEC","Zechariah",14,0],["MAL","Malachi",4,0],["TOB","Tobit",14,1],["JDT","Judith",16,1],["ESG","Esther (Greek)",10,1],["WIS","Wisdom of Solomon",19,1],["SIR","Sirach",51,1],["BAR","Baruch",6,1],["1MA","1 Maccabees",16,1],["2MA","2 Maccabees",15,1],["1ES","1 Esdras",9,1],["MAN","Prayer of Manasseh",1,1],["PS2","Psalm 151",1,1],["3MA","3 Maccabees",7,1],["2ES","2 Esdras",16,1],["4MA","4 Maccabees",18,1],["DAG","Daniel (Greek)",14,1],["MAT","Matthew",28,0],["MRK","Mark",16,0],["LUK","Luke",24,0],["JHN","John",21,0],["ACT","Acts",28,0],["ROM","Romans",16,0],["1CO","1 Corinthians",16,0],["2CO","2 Corinthians",13,0],["GAL","Galatians",6,0],["EPH","Ephesians",6,0],["PHP","Philippians",4,0],["COL","Colossians",4,0],["1TH","1 Thessalonians",5,0],["2TH","2 Thessalonians",3,0],["1TI","1 Timothy",6,0],["2TI","2 Timothy",4,0],["TIT","Titus",3,0],["PHM","Philemon",1,0],["HEB","Hebrews",13,0],["JAS","James",5,0],["1PE","1 Peter",5,0],["2PE","2 Peter",3,0],["1JN","1 John",5,0],["2JN","2 John",1,0],["3JN","3 John",1,0],["JUD","Jude",1,0],["REV","Revelation",22,0]];                 /* [code, name, chapters, deuterocanonical] from bible/web/index.json */
  const KJV_HAS = ["GEN","EXO","LEV","NUM","DEU","JOS","JDG","RUT","1SA","2SA","1KI","2KI","1CH","2CH","EZR","NEH","EST","JOB","PSA","PRO","ECC","SNG","ISA","JER","LAM","EZK","DAN","HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL","MAT","MRK","LUK","JHN","ACT","ROM","1CO","2CO","GAL","EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","PHM","HEB","JAS","1PE","2PE","1JN","2JN","3JN","JUD","REV"];
  const CREDIT = {web:'World English Bible (public domain), via eBible.org', kjv:'King James Version (public domain; Crown patent in UK)'};
  const SRC = {web:'https://ebible.org/find/details.php?id=eng-web', kjv:'https://ebible.org/find/details.php?id=eng-kjv2006'};
  const LS = k => { try { return localStorage.getItem('dis.reader.' + k); } catch(e){ return null; } };
  const SS = (k, v) => { try { localStorage.setItem('dis.reader.' + k, String(v)); } catch(e){} };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const BY = {}; CANON.forEach((b, i) => { BY[b[0]] = {code:b[0], name:b[1], chapters:b[2], deut:!!b[3], i}; });

  /* ---------- book names and abbreviations ---------- */
  const AL = {};
  const add = (code, list) => list.split('|').forEach(a => { AL[a] = code; });
  CANON.forEach(b => { AL[b[1].toLowerCase()] = b[0]; });
  add('GEN','gen|ge|gn'); add('EXO','exod|exo|ex'); add('LEV','lev|le|lv'); add('NUM','num|nu|nm|nb');
  add('DEU','deut|deu|dt|de'); add('JOS','josh|jos|jsh'); add('JDG','judg|jdg|jg|jdgs'); add('RUT','ruth|rut|ru|rth');
  add('1SA','1 sam|1 sa|1 sm|1 samuel'); add('2SA','2 sam|2 sa|2 sm|2 samuel'); add('1KI','1 kgs|1 ki|1 kin|1 kg|1 kings');
  add('2KI','2 kgs|2 ki|2 kin|2 kg|2 kings'); add('1CH','1 chr|1 chron|1 ch|1 chronicles'); add('2CH','2 chr|2 chron|2 ch|2 chronicles');
  add('EZR','ezra|ezr'); add('NEH','neh|ne'); add('EST','esth|est|es'); add('JOB','job|jb');
  add('PSA','ps|psa|pss|psalm|psalms|psm|pslm'); add('PRO','prov|pro|pr|prv'); add('ECC','eccl|ecc|eccles|qoh|ecclesiastes|qoheleth');
  add('SNG','song|sos|song of songs|song of sol|canticles|cant|sng'); add('ISA','isa|is'); add('JER','jer|je|jr');
  add('LAM','lam|la'); add('EZK','ezek|eze|ezk'); add('DAN','dan|da|dn'); add('HOS','hos|ho'); add('JOL','joel|jl|joe');
  add('AMO','amos|am|amo'); add('OBA','obad|ob|oba'); add('JON','jonah|jon|jnh'); add('MIC','mic|mi'); add('NAM','nah|na|nam');
  add('HAB','hab|hb'); add('ZEP','zeph|zep|zp'); add('HAG','hag|hg'); add('ZEC','zech|zec|zc'); add('MAL','mal|ml');
  add('MAT','matt|mat|mt|matthew'); add('MRK','mark|mrk|mk|mr'); add('LUK','luke|luk|lk'); add('JHN','john|jhn|jn|joh');
  add('ACT','acts|act|ac'); add('ROM','rom|ro|rm'); add('1CO','1 cor|1 co|1 corinthians'); add('2CO','2 cor|2 co|2 corinthians');
  add('GAL','gal|ga'); add('EPH','eph|ephes'); add('PHP','phil|php|pp|philippians'); add('COL','col|co');
  add('1TH','1 thess|1 thes|1 th|1 thessalonians'); add('2TH','2 thess|2 thes|2 th|2 thessalonians');
  add('1TI','1 tim|1 ti|1 timothy'); add('2TI','2 tim|2 ti|2 timothy'); add('TIT','titus|tit|ti'); add('PHM','phlm|philem|phm|pm');
  add('HEB','heb|he'); add('JAS','jas|jam|jm|james'); add('1PE','1 pet|1 pe|1 pt|1 peter'); add('2PE','2 pet|2 pe|2 pt|2 peter');
  add('1JN','1 john|1 jn|1 jhn|1 jo'); add('2JN','2 john|2 jn|2 jhn|2 jo'); add('3JN','3 john|3 jn|3 jhn|3 jo'); add('JUD','jude|jud|jd');
  add('REV','rev|re|rv|revelation|revelations|apocalypse');
  add('TOB','tobit|tob|tb'); add('JDT','judith|jdt|jth'); add('WIS','wisdom|wis|ws|wisdom of solomon'); add('SIR','sirach|sir|ecclus|ecclesiasticus|ben sira');
  add('BAR','baruch|bar'); add('1MA','1 macc|1 mac|1 ma|1 maccabees'); add('2MA','2 macc|2 mac|2 ma|2 maccabees');
  add('3MA','3 macc|3 mac|3 ma|3 maccabees'); add('4MA','4 macc|4 mac|4 ma|4 maccabees'); add('1ES','1 esd|1 esdras'); add('2ES','2 esd|2 esdras');
  add('MAN','prayer of manasseh|pr man|prman|manasseh'); add('PS2','psalm 151|ps 151'); add('ESG','esther (greek)|additions to esther|add esth|greek esther');
  add('DAG','daniel (greek)|greek daniel');
  const SPECIAL = {'susanna':['DAG',13], 'sus':['DAG',13], 'bel and the dragon':['DAG',14], 'bel':['DAG',14], 'letter of jeremiah':['BAR',6], 'ep jer':['BAR',6], 'epistle of jeremiah':['BAR',6]};
  function normBook(s){
    let b = String(s).toLowerCase().replace(/\./g, ' ').replace(/\s+/g, ' ').trim();
    b = b.replace(/^(iii|3rd|third)\s+/, '3 ').replace(/^(ii|2nd|second)\s+/, '2 ').replace(/^(i|1st|first)\s+/, '1 ');
    b = b.replace(/^([123])\s*(?=[a-z])/, '$1 ');
    b = b.replace(/^the (book|gospel) of /, '').replace(/^(gospel|book) of /, '');
    return b;
  }
  function bookCode(s){ const b = normBook(s); return AL[b] || (SPECIAL[b] ? SPECIAL[b][0] : null); }

  /* ---------- reference parser ---------- */
  /* Returns {code, name, ch, whole, hl:[[ch,v1,v2],...], label} or null. defCode: book carried from the previous chunk. */
  function parseRef(raw, defCode){
    if(!raw) return null;
    let s = String(raw).replace(/\([^)]*\)/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    s = s.replace(/\b(LXX|MT|KJV|LSB|WEB|NASB|ESV|NIV|cf|see|compare)\b\.?/gi, ' ').replace(/^[\s,;:]+|[\s,;:.]+$/g, '').replace(/\s+/g, ' ');
    s = s.replace(/\([^)]*$/, '').split(/\s*\/\s*(?=(?:[123]\s?)?[A-Za-z])/)[0].replace(/^[\s,;:]+|[\s,;:.]+$/g, '');
    if(!s) return null;
    let code = null, chOverride = null, rest = '';
    const m = s.match(/^((?:[123]|i{1,3}|first|second|third|1st|2nd|3rd)?\s*[A-Za-z][A-Za-z .()]*?)\s*(\d[\d\s:.,\-abcf]*)$/i);
    const m2 = m ? null : s.match(/^((?:[123]|i{1,3}|first|second|third|1st|2nd|3rd)?\s*[A-Za-z][A-Za-z .]*?)\s*(\d[\d:.,\-abc]*)\s+[A-Za-z][^\d]*$/i);
    if(m2 && bookCode(m2[1])) return parseRef(m2[1] + ' ' + m2[2], defCode);
    if(m){
      const bn = normBook(m[1]);
      if(SPECIAL[bn] && !AL[bn]){ code = SPECIAL[bn][0]; chOverride = SPECIAL[bn][1]; }
      else code = bookCode(m[1]);
      rest = m[2];
      if(!code) return null;
    } else if(defCode && /^\d+(?::|\.)\d/.test(s) && /^[\d\s:.,\-abcf]+$/.test(s)){ code = defCode; rest = s; }
    else if(defCode && /^\d+$/.test(s)){ code = defCode; rest = s; }
    else return null;
    const bk = BY[code]; if(!bk) return null;
    rest = rest.replace(/\s+/g, '').replace(/(\d)\.(\d)/g, '$1:$2').replace(/f{1,2}\b/g, '').replace(/(\d)[abc](?=$|[-,:])/g, '$1').replace(/[,.:-]+$/, '');
    if(bk.chapters === 1 && !/:/.test(rest)){ rest = '1:' + rest; }       /* Jude 3, Obadiah 1 */
    if(chOverride){ rest = /:/.test(rest) ? rest.replace(/^1:/, chOverride + ':') : chOverride + ':' + rest; }   /* Susanna, Bel, Letter of Jeremiah live inside Daniel (Greek) / Baruch */
    if(!/^\d/.test(rest)) return null;
    const hl = []; let firstCh = null, whole = false, cur = null;
    const okCh = c => c >= 1 && c <= bk.chapters;
    for(const seg of rest.split(',')){
      if(!seg) continue;
      const pr = seg.split('-'); if(pr.length > 2) return null;
      const a = pr[0], b = pr[1];
      let c1, v1, c2, v2;
      if(/^\d+:\d+$/.test(a)){ [c1, v1] = a.split(':').map(Number); cur = c1; }
      else if(/^\d+$/.test(a)){ if(cur != null){ c1 = cur; v1 = +a; } else { c1 = +a; v1 = null; } }
      else return null;
      if(b == null){ c2 = c1; v2 = v1; }
      else if(/^\d+:\d+$/.test(b)){ [c2, v2] = b.split(':').map(Number); if(v1 == null) v1 = 1; cur = c2; }
      else if(/^\d+$/.test(b)){ if(v1 == null){ c2 = +b; v2 = null; } else { c2 = c1; v2 = +b; } }
      else return null;
      if(!okCh(c1) || !okCh(c2) || c2 < c1) return null;
      if(firstCh == null) firstCh = c1;
      if(v1 == null){ whole = whole || hl.length === 0; continue; }
      if(c1 === c2){ if(v2 < v1) return null; hl.push([c1, v1, v2]); }
      else { hl.push([c1, v1, 999]); for(let c = c1 + 1; c < c2; c++) hl.push([c, 1, 999]); hl.push([c2, 1, v2]); }
    }
    if(firstCh == null) return null;
    const label = (bk.code === 'PSA' && !/[-,]/.test(rest) ? 'Psalm' : bk.name) + ' ' + rest.replace(/,/g, ', ');
    return {code, name:bk.name, deut:bk.deut, ch:firstCh, whole:!hl.length, hl, label};
  }

  /* ---------- data loading (one book at a time; the service worker keeps opened books) ---------- */
  const mem = {};
  function getBook(tr, code){
    const k = tr + '/' + code;
    if(!mem[k]) mem[k] = fetch('./bible/' + tr + '/' + code + '.json').then(r => { if(!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).catch(e => { delete mem[k]; throw e; });
    return mem[k];
  }
  /* plain-text verses for panel snippets: [[v, text], ...] (markers stripped) */
  async function verseText(tr, code, ch, v1, v2){
    const d = await getBook(tr, code); const c = d.c[ch - 1] || []; const out = [];
    for(let v = v1; v <= Math.min(v2, c.length); v++) if(c[v - 1]) out.push([v, c[v - 1].replace(/[‹›⸤⸥]/g, '').replace(/^¶\s*/, '').replace(/\s¶\s/g, ' ')]);
    return out;
  }

  /* ---------- state ---------- */
  const st = {open:false, ref:null, code:null, ch:1, tr:null, mode:'half', returnFocus:null, lastPin:null, token:0};
  const fsz = () => { const n = parseInt(LS('fs'), 10); return n >= 14 && n <= 28 ? n : 17; };
  const verPref = () => { const v = LS('ver'); return (v === 'web' || v === 'kjv' || v === 'lsb') ? v : 'lsb'; };
  const redOn = () => LS('red') !== '0';
  const followOn = () => LS('follow') !== '0';
  const isDesk = () => window.matchMedia('(min-width: 900px)').matches;

  /* ---------- DOM ---------- */
  const R = document.createElement('aside');
  R.id = 'reader'; R.hidden = true; R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'false'); R.setAttribute('aria-labelledby', 'rd-title');
  R.innerHTML = `
    <div class="rd-resizer" id="rd-resizer" role="separator" aria-orientation="vertical" aria-label="Resize reader" tabindex="0"></div>
    <div class="rd-grab" id="rd-grab" aria-hidden="true"><span></span></div>
    <div class="rd-head" id="rd-head">
      <button type="button" class="rd-btn" id="rd-prev" aria-label="Previous chapter">&#8249;</button>
      <h2 id="rd-title" tabindex="-1">Scripture</h2>
      <button type="button" class="rd-btn" id="rd-next" aria-label="Next chapter">&#8250;</button>
      <button type="button" class="rd-btn rd-size" id="rd-size" aria-label="Full screen" aria-pressed="false" title="Full screen"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
      <button type="button" class="rd-btn" id="rd-close" aria-label="Close reader" title="Close (Esc)">&#215;</button>
    </div>
    <div class="rd-tools">
      <div class="rd-vers" role="radiogroup" aria-label="Bible version">
        <button type="button" role="radio" data-ver="lsb" aria-label="LSB, Legacy Standard Bible">LSB</button>
        <button type="button" role="radio" data-ver="web" aria-label="WEB, World English Bible">WEB</button>
        <button type="button" role="radio" data-ver="kjv" aria-label="KJV, King James Version">KJV</button>
      </div>
      <div class="rd-fs" role="group" aria-label="Text size">
        <button type="button" class="rd-btn" id="rd-fs-dn" aria-label="Smaller text">A&#8722;</button>
        <button type="button" class="rd-btn" id="rd-fs-up" aria-label="Larger text">A+</button>
      </div>
      <label class="rd-chk" title="Show the words of Jesus in red"><input type="checkbox" id="rd-red"> Red<span class="rd-lw"> letters</span></label>
      <label class="rd-chk" title="When you pick another pin, show its first Scripture reference"><input type="checkbox" id="rd-follow"> Follow<span class="rd-lw"> pin</span></label>
    </div>
    <div class="rd-body" id="rd-body" tabindex="-1">
      <div class="rd-top" id="rd-top"></div>
      <div class="rd-text" id="rd-text" aria-live="polite"></div>
      <div class="rd-foot" id="rd-foot"></div>
    </div>`;
  document.body.appendChild(R);
  const $ = id => document.getElementById(id);
  const body = $('rd-body');

  function applyPrefs(){
    R.style.setProperty('--rd-fs', fsz() + 'px');
    R.classList.toggle('rd-red', redOn());
    $('rd-red').checked = redOn(); $('rd-follow').checked = followOn();
    const v = verPref();
    R.querySelectorAll('.rd-vers [data-ver]').forEach(b => { const on = b.dataset.ver === v; b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    $('rd-fs-dn').disabled = fsz() <= 14; $('rd-fs-up').disabled = fsz() >= 28;
  }
  /* which text to show: LSB shows WEB text until licensed */
  function textTr(code){
    const v = verPref();
    if(v === 'kjv' && KJV_HAS.indexOf(code) >= 0) return 'kjv';
    if(v === 'lsb' && READER_LSB_TEXT && !BY[code].deut) return 'lsb';
    return 'web';
  }
  function lsbHref(ref){ return (typeof lsbUrl === 'function') ? lsbUrl(ref) : 'https://read.lsbible.org/?q=' + encodeURIComponent(ref); }

  function renderVerses(d, ch, hlSet){
    const vs = d.c[ch - 1] || []; const paras = new Set((d.p && d.p[ch - 1]) || [1]);
    let h = ''; let open = false; let wj = false, ad = false;
    if(d.t && d.t[ch]) h += `<p class="rd-ptitle">${fmt(d.t[ch])}</p>`;
    function fmt(t){
      let o = ''; if(wj) o += '<span class="wj">'; if(ad) o += '<i class="add">';
      for(const chr of String(t)){
        if(chr === '‹'){ if(ad) o += '</i>'; o += '<span class="wj">'; if(ad) o += '<i class="add">'; wj = true; }
        else if(chr === '›'){ if(ad) o += '</i>'; if(wj) o += '</span>'; if(ad) o += '<i class="add">'; wj = false; }
        else if(chr === '⸤'){ o += '<i class="add">'; ad = true; }
        else if(chr === '⸥'){ if(ad) o += '</i>'; ad = false; }
        else o += esc(chr);
      }
      if(ad) o += '</i>'; if(wj) o += '</span>';
      return o;
    }
    for(let i = 0; i < vs.length; i++){
      const v = i + 1;
      if(!open || paras.has(v)){ if(open) h += '</p>'; h += '<p>'; open = true; }
      const t = vs[i];
      const cls = 'rd-v' + (hlSet.has(v) ? ' hl' : '');
      h += `<span class="${cls}" id="rdv-${v}" data-v="${v}"><sup class="rd-vn">${v}</sup>${t ? fmt(t) : '<span class="rd-omit">[not in this translation\u2019s main text]</span>'} </span>`;
    }
    if(open) h += '</p>';
    return h;
  }
  function hlFor(ch){
    const s = new Set(); if(!st.ref || st.ref.code !== st.code) return s;
    st.ref.hl.forEach(([c, a, b]) => { if(c === ch) for(let v = a; v <= Math.min(b, 200); v++) s.add(v); });
    return s;
  }
  async function render(scroll){
    const tok = ++st.token; const code = st.code, ch = st.ch, bk = BY[code];
    const tr = textTr(code); const v = verPref();
    const onRef = st.ref && st.ref.code === code && (st.ref.ch === ch || st.ref.hl.some(x => x[0] === ch));
    const refLabel = onRef ? st.ref.label : (bk.name + ' ' + ch);
    $('rd-title').textContent = bk.name + ' ' + ch;
    R.setAttribute('aria-label', 'Scripture reader, ' + bk.name + ' ' + ch);
    let top = '';
    if(!bk.deut){
      top += `<div class="rd-toprow"><a class="rd-lsb" href="${esc(lsbHref(refLabel))}" target="_blank" rel="noopener">Read ${esc(refLabel)} in LSB <span aria-hidden="true">&#8599;</span></a></div>`;
      if(v === 'lsb' && tr === 'web') top += `<p class="rd-note">Temporary public-domain text (WEB) shown until LSB text is licensed.</p>`;
    } else {
      top += `<p class="rd-note">${esc(bk.name)} is not in the LSB${v === 'kjv' ? ' or this KJV edition' : ''}. World English Bible text shown.</p>`;
    }
    if(onRef && st.ref.label && !st.ref.whole) top += `<p class="rd-reflabel">Highlighted: ${esc(st.ref.label)}</p>`;
    $('rd-top').innerHTML = top;
    $('rd-prev').disabled = bk.i === 0 && ch === 1; $('rd-next').disabled = bk.i === CANON.length - 1 && ch === bk.chapters;
    const T = $('rd-text'); T.setAttribute('aria-busy', 'true');
    if(!T.innerHTML) T.innerHTML = '<p class="rd-load">Loading\u2026</p>';
    try {
      const d = await getBook(tr, code); if(tok !== st.token) return;
      T.innerHTML = renderVerses(d, ch, hlFor(ch)); T.lang = 'en';
      $('rd-foot').innerHTML = `<p class="rd-credit">${tr === 'kjv' ? 'Text: ' : 'Text: '}<a href="${SRC[tr] || SRC.web}" target="_blank" rel="noopener">${esc(CREDIT[tr] || CREDIT.web)}</a>${R.classList.contains('rd-red') && /‹/.test(JSON.stringify(d.c[ch - 1] || [])) ? ' \u00b7 Words of Jesus in red' : ''}</p>`;
      if(scroll){
        const first = T.querySelector('.rd-v.hl');
        if(first){ body.scrollTop = Math.max(0, first.offsetTop - body.offsetTop - 24); }
        else body.scrollTop = 0;
      }
    } catch(e){
      if(tok !== st.token) return;
      T.innerHTML = `<p class="rd-load">This chapter isn\u2019t saved on this device yet. Connect to the internet and open it once to keep it for offline reading.</p>`;
    }
    T.removeAttribute('aria-busy');
  }

  /* ---------- open / close / layout ---------- */
  function relayout(){
    const map = window._digMap;
    if(map && map.invalidateSize){ requestAnimationFrame(() => { try { map.invalidateSize({pan:false}); } catch(e){} }); setTimeout(() => { try { map.invalidateSize({pan:false}); } catch(e){} }, 260); }
  }
  function deskWidth(){ const w = parseInt(LS('w'), 10); const max = Math.max(340, Math.min(900, window.innerWidth * 0.6)); return Math.min(max, Math.max(340, w || (document.documentElement.classList.contains('dis-desk') ? 460 : Math.round(Math.min(520, window.innerWidth * 0.4))))); }
  function setMode(m){
    st.mode = m; R.classList.toggle('rd-full', m === 'full'); R.classList.toggle('rd-half', m === 'half');
    const b = $('rd-size'); b.innerHTML = m === 'full' ? '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>' : '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'; b.setAttribute('aria-label', m === 'full' ? 'Exit full screen' : 'Full screen'); b.setAttribute('aria-pressed', m === 'full' ? 'true' : 'false'); b.title = m === 'full' ? 'Exit full screen (Esc)' : 'Full screen';
    fullLeft();
  }
  /* bj: desktop full screen covers the map area (nav rail + side panel stay usable) */
  function fullLeft(){
    if(!isDesk() || st.mode !== 'full'){ R.style.removeProperty('--rd-full-left'); return; }
    const app = document.getElementById('app'); let x = 0; try { x = app ? Math.max(0, Math.round(app.getBoundingClientRect().left)) : 0; } catch(e){}
    if(x > window.innerWidth - 360) x = 0; R.style.setProperty('--rd-full-left', x + 'px');
  }
  function layout(){
    const desk = isDesk();
    document.body.classList.toggle('rd-split', st.open && desk);
    R.classList.toggle('rd-desk', desk); R.classList.toggle('rd-sheet', !desk);
    if(desk) document.documentElement.style.setProperty('--rd-w', deskWidth() + 'px');
    fullLeft(); relayout();
  }
  function open(ref, opts){
    opts = opts || {};
    const p = typeof ref === 'string' ? parseRef(ref, opts.defCode) : ref;
    if(!p) return false;
    const wasOpen = st.open;
    st.ref = p; st.code = p.code; st.ch = p.ch;
    if(!wasOpen){ st.returnFocus = opts.focusBack || document.activeElement; R.hidden = false; st.open = true; setMode('half'); }
    applyPrefs(); layout();
    requestAnimationFrame(() => R.classList.add('rd-in'));
    render(true);
    if(!opts.quiet) setTimeout(() => { try { $('rd-title').focus({preventScroll:true}); } catch(e){} }, 30);
    window.__disReaderLast = p.label;
    return true;
  }
  function close(){
    if(!st.open) return;
    st.open = false; R.classList.remove('rd-in'); setMode('half'); R.hidden = true;
    layout();
    const f = st.returnFocus; st.returnFocus = null;
    if(f && document.contains(f) && f.focus) { try { f.focus({preventScroll:true}); } catch(e){} }
  }
  function step(dir){
    let bk = BY[st.code], ch = st.ch + dir;
    if(ch < 1){ if(bk.i === 0) return; bk = BY[CANON[bk.i - 1][0]]; ch = bk.chapters; }
    else if(ch > bk.chapters){ if(bk.i === CANON.length - 1) return; bk = BY[CANON[bk.i + 1][0]]; ch = 1; }
    st.code = bk.code; st.ch = ch; render(true);
  }

  /* ---------- controls ---------- */
  $('rd-close').addEventListener('click', close);
  $('rd-prev').addEventListener('click', () => step(-1));
  $('rd-next').addEventListener('click', () => step(1));
  $('rd-size').addEventListener('click', () => setMode(st.mode === 'full' ? 'half' : 'full'));
  $('rd-fs-dn').addEventListener('click', () => { SS('fs', Math.max(14, fsz() - 2)); applyPrefs(); });
  $('rd-fs-up').addEventListener('click', () => { SS('fs', Math.min(28, fsz() + 2)); applyPrefs(); });
  $('rd-red').addEventListener('change', e => { SS('red', e.target.checked ? 1 : 0); applyPrefs(); if(st.open) render(false); });
  $('rd-follow').addEventListener('change', e => { SS('follow', e.target.checked ? 1 : 0); });
  R.querySelector('.rd-vers').addEventListener('click', e => { const b = e.target.closest('[data-ver]'); if(!b) return; SS('ver', b.dataset.ver); applyPrefs(); if(st.open) render(false); });
  R.querySelector('.rd-vers').addEventListener('keydown', e => {
    if(!/^Arrow(Left|Right|Up|Down)$/.test(e.key)) return; e.preventDefault();
    const bs = Array.from(R.querySelectorAll('.rd-vers [data-ver]')); const i = bs.findIndex(b => b.dataset.ver === verPref());
    const n = bs[(i + (/Right|Down/.test(e.key) ? 1 : bs.length - 1)) % bs.length]; n.click(); n.focus();
  });
  document.addEventListener('keydown', e => {
    if(e.key !== 'Escape' || !st.open) return;
    const dlg = document.querySelector('#app-welcome:not([hidden]), #app-splash:not([hidden])'); if(dlg) return;
    if(!isDesk() || R.contains(document.activeElement) || document.activeElement === document.body || st.mode === 'full'){ e.preventDefault(); e.stopPropagation(); if(st.mode === 'full') setMode('half'); else close(); }
  }, true);
  window.addEventListener('resize', () => { if(st.open) layout(); });

  /* desktop resize handle */
  (function(){
    const h = $('rd-resizer'); let x0 = 0, w0 = 0, drag = false;
    const setW = w => { const max = Math.max(340, Math.min(900, window.innerWidth * 0.6)); w = Math.round(Math.min(max, Math.max(340, w))); SS('w', w); document.documentElement.style.setProperty('--rd-w', w + 'px'); };
    h.addEventListener('pointerdown', e => { drag = true; x0 = e.clientX; w0 = R.getBoundingClientRect().width; h.setPointerCapture(e.pointerId); document.body.classList.add('rd-dragging'); });
    h.addEventListener('pointermove', e => { if(!drag) return; setW(w0 + (x0 - e.clientX)); });
    const end = () => { if(!drag) return; drag = false; document.body.classList.remove('rd-dragging'); relayout(); };
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
    h.addEventListener('keydown', e => { if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){ e.preventDefault(); setW(R.getBoundingClientRect().width + (e.key === 'ArrowLeft' ? 32 : -32)); relayout(); } });
  })();

  /* phone sheet: drag the handle/header between half and full; drag down to close */
  (function(){
    let y0 = 0, h0 = 0, dragging = false, moved = 0;
    const zones = [$('rd-grab'), $('rd-head')];
    const down = e => { if(isDesk() || e.target.closest('button')) return; dragging = true; moved = 0; y0 = e.clientY; h0 = R.getBoundingClientRect().height; R.classList.add('rd-dragging'); try { e.currentTarget.setPointerCapture(e.pointerId); } catch(x){} };
    const move = e => { if(!dragging) return; moved = e.clientY - y0; const h = Math.max(80, Math.min(window.innerHeight, h0 - moved)); R.style.height = h + 'px'; };
    const up = () => {
      if(!dragging) return; dragging = false; R.classList.remove('rd-dragging'); R.style.height = '';
      if(Math.abs(moved) < 30) return;
      if(moved > 0){ if(st.mode === 'full' && moved < h0 * 0.5) setMode('half'); else close(); }
      else setMode('full');
    };
    zones.forEach(z => { z.addEventListener('pointerdown', down); z.addEventListener('pointermove', move); z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up); });
    /* swipe down on the text when it is scrolled to the top */
    let ty = null, tTop = 0;
    body.addEventListener('touchstart', e => { if(isDesk()) return; ty = e.touches[0].clientY; tTop = body.scrollTop; }, {passive:true});
    body.addEventListener('touchend', e => { if(ty == null) return; const dy = e.changedTouches[0].clientY - ty; ty = null; if(tTop <= 0 && body.scrollTop <= 0 && dy > 120){ if(st.mode === 'full') setMode('half'); else close(); } }, {passive:true});
  })();

  /* ---------- linking verse references in panels, claims and Discover ---------- */
  const NAMES_RX = (() => {
    const keys = Object.keys(AL).filter(k => k.replace(/^[123] /, '').length >= 3 || /^[123] /.test(k)).filter(k => !/^(is|am|ac|re|job|mark|song|cant|sos|bel|sus)$/.test(k));
    keys.sort((a, b) => b.length - a.length);
    const alt = keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/^([123]) /, '(?:$1|I{1,3})\\s?').replace(/ /g, '\\s+')).join('|');
    return new RegExp('(^|[^A-Za-z0-9])((?:' + alt + ')\\.?\\s+\\d{1,3}[:.]\\d{1,3}(?:[abc])?(?:\\s?[-\u2013\u2014]\\s?\\d{1,3}(?::\\d{1,3})?)?(?:,\\s?\\d{1,3}(?:[-\u2013]\\d{1,3})?)*)', 'gi');
  })();
  function markAnchor(a, p){
    a.classList.add('ref-read'); a.dataset.ref = p.label; a.dataset.code = p.code;
    a.title = 'Open ' + p.label + ' in the reader';
  }
  function linkify(root){
    if(!root || !root.querySelectorAll) return;
    root.querySelectorAll('.verses-lsb, .lsb-verses, .dc-verses').forEach(box => {
      if(box.dataset.rdDone) return; box.dataset.rdDone = '1';
      let last = null;
      box.querySelectorAll('a').forEach(a => {
        if(!/read\.lsbible\.org/.test(a.href)) return;
        const p = a.dataset.ref ? parseRef(a.dataset.ref) : parseRef(a.textContent, last); if(!p) return; last = p.code; markAnchor(a, p); if(a.textContent !== p.label) a.textContent = p.label;
      });
      /* plain-text chunks (e.g. deuterocanonical books, not in the LSB) */
      wrapText(box, true);
    });
    if(root.id === 'story-body') wrapText(root, false);   /* any reference in the pin details (claims, sources, name history, events) */
    else root.querySelectorAll('.gr-claim, .gr-ccard').forEach(el => wrapText(el, false));
  }
  const SEEN = new WeakSet();
  function wrapText(el, deutOnly){
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {acceptNode: n => (SEEN.has(n) || (n.parentElement && n.parentElement.closest('a,button,script,style,b,h1,h2,h3,h4,summary,label,.gr-badge,.discover-narration,.discover-truth,#reader'))) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
    const nodes = []; while(w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => SEEN.add(n));
    nodes.forEach(n => {
      const t = n.nodeValue; if(!t || !/\d/.test(t)) return;
      NAMES_RX.lastIndex = 0; let m, last = 0, frag = null;
      while((m = NAMES_RX.exec(t))){
        const refTxt = m[2]; const p = parseRef(refTxt); if(!p) continue; if(deutOnly && !p.deut) continue;
        frag = frag || document.createDocumentFragment();
        const st0 = m.index + m[1].length;
        frag.appendChild(document.createTextNode(t.slice(last, st0)));
        const a = document.createElement('a'); a.textContent = p.label; a.href = p.deut ? '#reader' : lsbHref(p.label); if(!p.deut){ a.target = '_blank'; a.rel = 'noopener'; }
        markAnchor(a, p); frag.appendChild(a); last = st0 + refTxt.length;
      }
      if(frag){ frag.appendChild(document.createTextNode(t.slice(last))); n.parentNode.replaceChild(frag, n); }
    });
  }
  document.addEventListener('click', e => {
    if(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a.ref-read, a[href*="read.lsbible.org"]'); if(!a || R.contains(a)) return;
    let p = a.dataset.ref ? parseRef(a.dataset.ref) : null;
    if(!p){ const box = a.closest('.verses-lsb, .lsb-verses'); linkify(box && box.parentNode || document.getElementById('story-body')); p = a.dataset.ref ? parseRef(a.dataset.ref) : parseRef(a.textContent); }
    if(!p) return;           /* not a reference the reader knows: the link opens the LSB as before */
    e.preventDefault(); e.stopPropagation();
    open(p, {focusBack:a});
  }, true);

  /* ---------- follow the selected pin ---------- */
  function firstRefOf(props){
    if(!props) return null;
    for(const k of ['verses', 'lsb_refs', 'lsb_on_screen', 'refs']){
      let v = props[k]; if(!v) continue; if(Array.isArray(v)) v = v.join('; ');
      let def = null;
      for(const chunk of String(v).split(/\s*;\s*/)){ const p = parseRef(chunk, def); if(p) return p; }
    }
    const sb = document.getElementById('story-body'); const a = sb && sb.querySelector('a.ref-read');
    return a ? parseRef(a.dataset.ref) : null;
  }
  function pinKey(p){ return p ? (p.id || p.name || '') : ''; }
  function onStory(){
    const sb = document.getElementById('story-body'); linkify(sb);
    document.querySelectorAll('#discover-sheet, .discover-chrome, .discover-panel, #discover-panel').forEach(linkify);
    const props = window._digLastStoryProps; const key = pinKey(props);
    if(key && key !== st.lastPin){
      st.lastPin = key;
      if(st.open && followOn()){ const p = firstRefOf(props); if(p) open(p, {quiet:true}); }
    }
  }
  let pend = false;
  new MutationObserver(list => { if(pend || list.every(m => R.contains(m.target))) return; pend = true; setTimeout(() => { pend = false; try { onStory(); } catch(e){ console.warn('reader', e); } }, 60); }).observe(document.body, {childList:true, subtree:true});
  st.lastPin = pinKey(window._digLastStoryProps);

  applyPrefs();
  window.disReader = {open, close, parseRef, getBook, verseText, state:st, config:{READER_LSB_TEXT}, linkify, credits:CREDIT, setMode};
})();

