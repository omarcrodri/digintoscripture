/* Split from index.html (issue #6). Structure only; behavior unchanged. */
function storyBodyEl(){
  return document.getElementById('story-body') || document.getElementById('story');
}
function setStoryDrawerMode(mode){
  const el = document.getElementById('story');
  const app = document.getElementById('app');
  if(!el) return;
  el.classList.remove('is-open','is-peek','is-full','is-collapsed');
  if(app){ app.classList.remove('story-peek','story-full'); }
  if(mode === 'full'){
    el.classList.add('is-open','is-full');
    if(app) app.classList.add('story-full');
  } else if(mode === 'peek' || mode === 'open'){
    el.classList.add('is-open','is-peek');
    if(app) app.classList.add('story-peek');
  } else {
    el.classList.add('is-collapsed');
  }
  setTimeout(function(){ if(window._digMap) window._digMap.invalidateSize(); }, 200);
}
function resetStoryScroll(){
  const story = document.getElementById('story');
  const body = storyBodyEl();
  const reset = function(node){
    if(!node) return;
    try { node.scrollTop = 0; } catch(e) {}
    try { node.scrollLeft = 0; } catch(e) {}
    try {
      if(typeof node.scrollTo === 'function'){
        try { node.scrollTo({ left: 0, top: 0, behavior: 'instant' }); }
        catch(e1){ node.scrollTo(0, 0); }
      }
    } catch(e) {}
  };
  /* kill iOS momentum so scrollTop=0 sticks */
  if(body){ try { body.style.overflowY='hidden'; void body.offsetHeight; reset(body); body.style.overflowY=''; } catch(e) {} }
  reset(body);
  reset(story);
  if(body){
    try {
      const nodes = body.querySelectorAll('*');
      for(let i = 0; i < nodes.length; i++){
        const n = nodes[i];
        if(!n) continue;
        let should = false;
        try { if(n.scrollTop > 0 || n.scrollLeft > 0) should = true; } catch(e) {}
        if(!should){
          try {
            const st = window.getComputedStyle(n);
            if(st){
              const oy = st.overflowY, ox = st.overflowX;
              if(oy === 'auto' || oy === 'scroll' || oy === 'overlay') should = true;
              if(ox === 'auto' || ox === 'scroll' || ox === 'overlay') should = true;
            }
          } catch(e) {}
        }
        if(should) reset(n);
      }
    } catch(e) {}
  }
}
function scheduleStoryScrollReset(){
  resetStoryScroll();
  if(typeof requestAnimationFrame === 'function'){
    requestAnimationFrame(function(){
      resetStoryScroll();
      requestAnimationFrame(resetStoryScroll);
    });
  }
  setTimeout(resetStoryScroll, 0);
  setTimeout(resetStoryScroll, 50);
  setTimeout(resetStoryScroll, 150);
  setTimeout(resetStoryScroll, 300);
}
window.resetStoryScroll = resetStoryScroll;
(function watchStoryBodySwap(){
  /* al: any content swap in the details drawer (new pin) resets to top */
  function arm(){
    const body = document.getElementById('story-body');
    if(!body || typeof MutationObserver !== 'function') return;
    let lastKey = '';
    new MutationObserver(function(){
      const h = body.querySelector('h2');
      const key = h ? h.textContent : '';
      if(key !== lastKey){ lastKey = key; scheduleStoryScrollReset(); }
    }).observe(body, { childList: true });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm); else arm();
})();
window.scheduleStoryScrollReset = scheduleStoryScrollReset;
function openStoryPanel(){
  const el = document.getElementById('story');
  const body = storyBodyEl();
  if(!el || !body) return;
  setStoryDrawerMode('peek');
  if(body.innerHTML && !body.querySelector('.story-close')){
    body.insertAdjacentHTML('afterbegin', '<button type="button" class="story-close" id="story-close" aria-label="Close story">Close</button>');
    const btn = document.getElementById('story-close');
    if(btn) btn.onclick = closeStoryPanel;
  }
  scheduleStoryScrollReset();
  try { scrubAttractionDrawer(body); } catch(e) {}
  try { refreshDirectionsStoryBtn(); } catch(e) {}
}
function closeStoryPanel(){
  const el = document.getElementById('story');
  const body = storyBodyEl();
  if(!el) return;
  setStoryDrawerMode('closed');
  if(body) body.innerHTML = '';
  window._lastStorySite = null;
  if(typeof clearSelectedPinHighlight === 'function') clearSelectedPinHighlight();
  if(window._discoverState && window._discoverState.active){
    window._discoverState.active = false;
    window._discoverState.pathId = null;
    window._discoverState.stopIndex = 0;
    const dbtn = document.getElementById('btn-discover');
    if(dbtn) dbtn.classList.remove('active');
    const sheet = document.getElementById('discover-sheet');
    if(sheet){ sheet.hidden = true; sheet.classList.remove('is-open'); sheet.setAttribute('hidden',''); }
  }
}
function setStoryHtml(html){
  const body = storyBodyEl();
  if(!body) return;
  resetStoryScroll();
  body.innerHTML = html;
  openStoryPanel();
  scheduleStoryScrollReset();
}
(function initLayerChips(){
  /* More/Fewer layers removed — all layer chips always visible in the tray. */
  try { window._digMap = map; } catch(e) {}
})();
