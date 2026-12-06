/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* build 20261001-av: global rules framework — source tiers, last verified, privacy note, graphic warning, KJV-first verses */
(function avGlobalRules(){
  const KEY='dis_source_tier';
  /* bg E1 tiers */
  const LEVELS={tanakh:['tanakh','nt'],oral:['tanakh','nt','oral'],all:['tanakh','nt','oral','contested']};
  const TIERS=['tanakh','nt','oral','contested','scholarship']; const KEY2='dis_source_tiers';
  const ALWAYS=['interpretive']; /* shown under every setting, but labeled */
  const LABEL={tanakh:'Tanakh',nt:'NT',oral:'Oral Tradition',contested:'Contested',scholarship:'Archaeology/Scholarship',interpretive:'Interpretation'};
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function getOn(){ try{ const v=JSON.parse(localStorage.getItem(KEY2)||'null'); if(Array.isArray(v)) return v.filter(t=>TIERS.includes(t)); const lv=localStorage.getItem(KEY); if(LEVELS[lv]) return LEVELS[lv].concat(['scholarship']); }catch(e){} return TIERS.slice(); }
  function setOn(a){ try{ localStorage.setItem(KEY2,JSON.stringify(a.filter(t=>TIERS.includes(t)))); }catch(e){} apply(); }
  function getLevel(){ const on=getOn(); return on.includes('contested')?'all':on.includes('oral')?'oral':'tanakh'; }
  function setLevel(v){ if(LEVELS[v]) setOn(LEVELS[v].concat(['scholarship'])); }
  /* untagged content (no tier) shows under every setting */
  function allowed(tier){ if(!tier || ALWAYS.includes(tier)) return true; const on=getOn(); return String(tier).split('/').some(t=>on.includes(t)); }
  function apply(root){
    root=root||document;
    root.querySelectorAll('[data-tier]').forEach(el=>{ if(allowed(el.dataset.tier)) el.removeAttribute('data-gr-hidden'); else el.setAttribute('data-gr-hidden',''); });
    const on=getOn(); document.querySelectorAll('input[data-tier-toggle]').forEach(c=>{ const v=on.includes(c.dataset.tierToggle); if(c.checked!==v) c.checked=v; });
  }
  function lsbYHWH(t){ return String(t).replace(/\bLORD\b/g,'YHWH'); } /* LSB text only; KJV stays as printed */
  function renderRules(p){
    if(!p) return '';
    let h='';
    if(p.graphic===true) h+=`<p class="gr-warn" data-gr="warn">Content note: this entry describes graphic scenes (for example, animal sacrifice).</p>`;
    if(p.privacy==='city_only') h+=`<p class="gr-privacy">City-level pin. Contact for exact location.</p>`;
    else if(p.privacy==='approximate_area') h+=`<p class="gr-privacy">Approximate area only. Contact for exact location.</p>`;
    const claims=Array.isArray(p.claims)?p.claims:[];
    const shown=claims.filter(c=>!c.untraceable);
    if(shown.length){
      h+='<details class="gr-claims"><summary class="gr-meta">Sources by tier ('+shown.length+')</summary>'+shown.map(c=>`<p class="gr-claim" data-tier="${esc(c.tier||'')}">${c.tier?`<span class="gr-badge t-${esc(c.tier)}">${esc(LABEL[c.tier]||c.tier)}</span>`:''}${c.solidity==='debated'?'<span class="gr-badge">debated</span>':''}${(c.strength_reason!=null&&String(c.strength_reason).trim())?`<span class="gr-why">Why this rating: ${esc(String(c.strength_reason).trim())}</span>`:''}${c.tier==='interpretive'?'<i>Interpretation:</i> ':''}${c.solidity==='debated'?'<i>Caveat:</i> ':''}${esc(c.solidity==='debated'?(c.caveat||c.text):c.text)}${c.caveat&&c.solidity!=='debated'?` <i class="gr-meta">(${esc(c.caveat)})</i>`:''}${(c.source||c.named_source)?` <span class="gr-meta">(${esc(c.source||c.named_source)})</span>`:''}${c.lsb_text?`<br><span class="gr-meta">LSB: ${esc(lsbYHWH(c.lsb_text))}</span>`:''}</p>`).join('')+'</details>';
    }
    const card=c=>`<div class="gr-ccard"><div class="gr-clabel"><span class="gr-badge t-contested">Contested</span>${esc(c.label)}</div><div>${esc(c.text)}</div><div class="gr-csrc">Source: ${c.needs_source||!(c.source||c.named_source)?'<i>Source pending</i>':esc(c.source||c.named_source).replace(/https?:\/\/[^\s;)&]+[^\s;)&.,]/g,u=>`<a href="${u}" target="_blank" rel="noopener">${u}</a>`)}</div></div>`;
    if(Array.isArray(p.contested_sets) && p.contested_sets.length){
      h+=p.contested_sets.map(cs=>`<div class="gr-cset" data-tier="contested"><p class="gr-claim"><span class="gr-badge t-contested">Contested</span><b>${esc(cs.question)}</b></p><div class="gr-contested">${cs.contested.slice(0,2).map(card).join('')}</div><p class="gr-meta">Two sources, side by side. No verdict is given.${cs.last_verified?` Last verified: ${esc(cs.last_verified)}.`:''}</p></div>`).join('');
    } else
    if(Array.isArray(p.contested) && p.contested.length>=2){
      h+=`<div class="gr-contested" data-tier="contested" aria-label="Contested: two sources, no verdict">`+p.contested.slice(0,2).map(c=>`<div class="gr-ccard"><div class="gr-clabel"><span class="gr-badge t-contested">Contested</span>${esc(c.label)}</div>${c.text?`<div>${esc(c.text)}</div>`:''}<div class="gr-csrc">Source: ${esc(c.source||c.named_source)}</div></div>`).join('')+`</div>`;
    }
    if(p.location_caveat) h+=`<p class="gr-meta muted">${esc(p.location_caveat)}</p>`;
    h+=p.last_verified?`<p class="gr-meta">Last verified: ${esc(p.last_verified)}</p>`:(p.source_status==='live'?`<p class="gr-meta muted">Source live (checked ${esc(p.source_checked||'')})</p>`:p.source_status==='found_unopened'?`<p class="gr-meta muted">Source found, not yet opened</p>`:`<p class="gr-meta muted">Not yet re-verified</p>`);
    return `<div class="gr-block" data-gr="block"${p.tier?` data-tier="${esc(p.tier)}"`:''}>${h}</div>`;
  }
  window.grRenderRules=renderRules;
  /* KJV text, fetched lazily from the local public-domain cache */
  /* bh: KJV from bible/kjv (per-book files shared with the Scripture reader) */
  const ALIAS={'Psalm':'Psalms','Song of Songs':'Song of Solomon','Canticles':'Song of Solomon'};
  function parseRef(s){
    const m=String(s).replace(/[–—]/g,'-').match(/^\s*((?:[123]\s)?[A-Za-z][A-Za-z ]*?)\s+(\d+)(?::(\d+)(?:-(\d+))?)?/);
    if(!m) return null; let b=m[1].trim(); b=ALIAS[b]||b;
    return {book:b,ch:+m[2],v1:m[3]?+m[3]:null,v2:m[4]?+m[4]:(m[3]?+m[3]:null)};
  }
  function post(){
    const body=document.getElementById('story-body'); if(!body) return;
    const p=window._digLastStoryProps;
    if(p && !body.querySelector('[data-gr="block"]')){
      const w=document.createElement('div'); w.innerHTML=renderRules(p); const blk=w.firstChild;
      const warn=blk.querySelector('[data-gr="warn"]');
      const close=body.querySelector('.story-close');
      if(warn){ (close&&close.nextSibling)?body.insertBefore(warn,close.nextSibling):body.prepend(warn); }
      body.appendChild(blk);
    }
    apply(body); /* bh2: no inline verse text */
    try { scrubAttractionDrawer(body); } catch(e) {}
  }
  let HID=[]; fetch('./data/hidden-claims.json').then(r=>r.ok?r.json():{texts:[]}).then(d=>{HID=d.texts||[]; scrub(document.body);}).catch(()=>{});
  function scrub(root){
    if(!HID.length||!root) return;
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); const ns=[]; while(w.nextNode()) ns.push(w.currentNode);
    ns.forEach(n=>{ let t=n.nodeValue; if(!t||t.length<12) return; if(n.parentElement && n.parentElement.closest('.discover-narration,.discover-truth')) return; let c=false; HID.forEach(h=>{ if(t.indexOf(h)>=0){ t=t.split(h).join(''); c=true; } }); if(c){ n.nodeValue=t; const e=n.parentElement; if(e && !e.textContent.trim() && e!==document.body) e.setAttribute('data-gr-hidden',''); } });
  }
  window.grScrub=scrub;
  if(typeof MutationObserver==='function'){ let b2=false; new MutationObserver(()=>{ if(b2) return; b2=true; setTimeout(()=>{ try{ scrub(document.getElementById('story-body')); document.querySelectorAll('[id^="discover"]').forEach(scrub);}catch(e){} b2=false; },40); }).observe(document.body,{childList:true,subtree:true}); }
  window.grPostStory=post;
  /* Tier toggle in Layers tray */
  function addToggle(){
    const tb=document.querySelector('#layers-tray .toolbar'); if(!tb||document.getElementById('gr-tier-row')) return;
    const d=document.createElement('div'); d.className='gr-tier-row'; d.id='gr-tier-row';
    const on=getOn();
    d.innerHTML=`<b>Sources shown</b><div class="gr-tier-chips" role="group" aria-label="Source tiers">${TIERS.map(t=>`<label class="gr-tier-chip"><input type="checkbox" id="gr-tier-${t}" data-tier-toggle="${t}"${on.includes(t)?' checked':''}/> <span class="gr-badge t-${t}">${LABEL[t]}</span></label>`).join('')}</div>
      <details class="gr-tier-legend"><summary>What the tiers mean</summary><ul>
      <li><span class="gr-badge t-tanakh">Tanakh</span> Hebrew Bible verses.</li>
      <li><span class="gr-badge t-nt">NT</span> New Testament verses (Matthew–Revelation).</li>
      <li><span class="gr-badge t-oral">Oral Tradition</span> Rabbinic or church tradition.</li>
      <li><span class="gr-badge t-contested">Contested</span> Two sides shown, no verdict.</li>
      <li><span class="gr-badge t-scholarship">Archaeology/Scholarship</span> Excavation reports, journals, museums, universities.</li>
      <li><span class="gr-badge t-interpretive">Interpretation</span> Always shown, labeled.</li>
      <li>Untagged lines always show.</li></ul></details>`;
    tb.prepend(d);
    d.querySelectorAll('input[data-tier-toggle]').forEach(c=>c.addEventListener('change',()=>setOn(TIERS.filter(t=>{ const x=document.getElementById('gr-tier-'+t); return x&&x.checked; }))));
  }
  window.grSetLevel=setLevel; window.grGetLevel=getLevel; window.grSetTiers=setOn; window.grGetTiers=getOn;
  addToggle();
  const body=document.getElementById('story-body');
  if(body && typeof MutationObserver==='function'){ let busy=false; new MutationObserver(()=>{ if(busy) return; busy=true; setTimeout(()=>{ try{post();}catch(e){console.warn('av',e);} busy=false; },30); }).observe(body,{childList:true,subtree:true}); }
})();
