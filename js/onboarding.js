/* Split from index.html (issue #6). Structure only; behavior unchanged. */


(function initAppOnboarding(){
  const splash = document.getElementById('app-splash');
  const overlay = document.getElementById('app-welcome');
  const hint = document.getElementById('layers-hint'); /* legacy single hint kept hidden; tour uses #helpful-hints */
  const tour = document.getElementById('helpful-hints');
  const helpBtn = document.getElementById('btn-app-help');
  const closeBtn = document.getElementById('btn-welcome-close');
  const toursBtn = document.getElementById('btn-welcome-tours');
  const hintOk = document.getElementById('btn-layers-hint-ok');
  const hintsOffChk = document.getElementById('chk-hints-off');
  const welcomeHintsChk = document.getElementById('chk-welcome-hints-on');
  const layersBtn = document.getElementById('btn-layers-tray');
  if(!overlay || !helpBtn) return;

  const KEY_ONBOARD = 'digintoscripture_onboarding_seen_v2';
  const KEY_WELCOME_LEGACY = 'digintoscripture_welcome_seen_v1';
  const KEY_HINTS_OFF = 'digintoscripture_hints_off_v1';
  const KEY_LAYERS_HINT = 'digintoscripture_layers_hint_seen_v1'; /* legacy; tour supersedes */
  const KEY_TOUR_DONE = 'digintoscripture_hints_tour_done_v2';

  function lsGet(k){ try { return localStorage.getItem(k) === '1'; } catch(e){ return false; } }
  function lsSet(k){ try { localStorage.setItem(k, '1'); } catch(e){} }
  function lsClear(k){ try { localStorage.removeItem(k); } catch(e){} }

  function hintsAreOff(){
    return lsGet(KEY_HINTS_OFF);
  }
  function setHintsOff(off){
    if(off){ lsSet(KEY_HINTS_OFF); lsSet(KEY_TOUR_DONE); }
    else { lsClear(KEY_HINTS_OFF); lsClear(KEY_TOUR_DONE); lsClear(KEY_LAYERS_HINT); }
    if(welcomeHintsChk) welcomeHintsChk.checked = !off;
  }

  function syncWelcomeHintsChk(){
    if(welcomeHintsChk) welcomeHintsChk.checked = !hintsAreOff();
  }

  function openWelcome(){
    if(splash) splash.hidden = true;
    overlay.hidden = false;
    helpBtn.setAttribute('aria-expanded', 'true');
    syncWelcomeHintsChk();
  }
  function closeWelcome(fromOnboarding){
    overlay.hidden = true;
    helpBtn.setAttribute('aria-expanded', 'false');
    lsSet(KEY_ONBOARD);
    lsSet(KEY_WELCOME_LEGACY);
    if(welcomeHintsChk){
      setHintsOff(!welcomeHintsChk.checked);
    }
    if(fromOnboarding) maybeStartHintsTour();
  }
  function openSplash(){
    if(!splash){ openWelcome(); return; }
    splash.hidden = false;
  }
  function finishSplash(){
    if(!splash || splash.hidden) return;
    splash.hidden = true;
    openWelcome();
  }

  /* ---- sequential helpful hints ---- */
  const HH_STEPS = [
    { id:'search', sel:'#site-search-input', title:'Search', text:'Search finds digs by modern or ancient names, and opens a Bible reference like John 3:16.' },
    { id:'chips', sel:'#dis-chips', title:'Quick filters', text:'Only Old Testament and New Testament digs are on at first. Tap a chip to add Miracles or Mission Work trips, or narrow pins by era.' },
    { id:'layers', sel:'#btn-layers-tray', title:'Layers', text:'Open Layers for every group of pins and the Era filter.' },
    { id:'checkall', sel:'#btn-layers-check-all', title:'Check / Uncheck all', text:'Inside Layers, Check all turns on most layers (sponsors and Mission Work stay opt-in). Uncheck all clears everything.', openLayers:true },
    { id:'discover', sel:'.dis-discover', title:'Discover', text:'Tap the gold Discover fish to open guided Scripture tours.' },
    { id:'story-tours', sel:'#discover-sheet', title:'Story tours', text:'Expand a category, pick a tour, then walk its stops on the map (about 5–12 per tour). Tap Exit when you are done.', openDiscoverSheet:true },
    { id:'pin', sel:'#map', title:'Tap a dig pin', text:'Tap any pin to open its card: the finds, how strong the evidence is, and the verses. Read, Directions and Note are on the card.' },
    { id:'bible', sel:'#dis-tabs [data-go="bible"], #dis-rail [data-go="bible"]', title:'Bible', text:'Open the Bible reader. Tap a verse to highlight it, add a note, or see related verses and places.' },
    { id:'more', sel:'#dis-tabs [data-go="more"], #dis-rail [data-go="more"]', title:'More', text:'Theme, credits, privacy, feedback, the About card and these hints are under More.' }
  ];
  let hhIndex = 0;
  let hhPulseEl = null;

  function clearHhPulse(){
    if(hhPulseEl){ hhPulseEl.classList.remove('hh-pulse', 'hh-pulse-big'); hhPulseEl = null; }
  }
  function placeHhCard(target){
    const card = tour && tour.querySelector('.hh-card');
    if(!card) return;
    const pad = 12;
    let top = 72, left = pad;
    if(target && target.getBoundingClientRect){
      const r = target.getBoundingClientRect();
      const cardW = Math.min(340, window.innerWidth - 2*pad);
      left = Math.max(pad, Math.min(window.innerWidth - cardW - pad, r.left));
      top = r.bottom + 10;
      if(top + 180 > window.innerHeight){
        top = Math.max(pad, r.top - 190);
      }
    }
    /* bi: hint card clamp — always fully on screen (targets inside the tray or below the fold) */
    const ch = card.offsetHeight || 180;
    if(target && target.getBoundingClientRect){ const r = target.getBoundingClientRect(); if(r.bottom > window.innerHeight || r.top < 0 || r.height > window.innerHeight * 0.6) top = Math.max(pad, (window.innerHeight - ch) / 2); }
    top = Math.max(pad, Math.min(window.innerHeight - ch - pad, top));
    card.style.left = left + 'px';
    card.style.top = top + 'px';
    card.style.right = 'auto';
  }
  function showHhStep(i){
    if(!tour) return;
    if(i < 0 || i >= HH_STEPS.length){ endHhTour(true); return; }
    hhIndex = i;
    const step = HH_STEPS[i];
    if(step.openLayers && layersBtn && typeof window.__digSetLayersTray === 'function'){
      /* open tray via button click if closed */
    }
    if(step.openLayers && layersBtn){
      const tray = document.getElementById('layers-tray');
      if(tray && !tray.classList.contains('is-open')) layersBtn.click();
    } else if(layersBtn){ const tray = document.getElementById('layers-tray'); if(tray && tray.classList.contains('is-open')) layersBtn.click(); } /* bi: close Layers again for later hints */
    if(step.openDiscoverSheet){
      if(typeof window.digOpenDiscoverTours === 'function') window.digOpenDiscoverTours();
      else if(typeof setDiscoverSheetOpen === 'function') setDiscoverSheetOpen(true);
    } else if(typeof setDiscoverSheetOpen === 'function'){
      setDiscoverSheetOpen(false);
    }
    const titleEl = document.getElementById('hh-title');
    const textEl = document.getElementById('hh-text');
    const nextBtn = document.getElementById('btn-hh-next');
    if(titleEl) titleEl.textContent = step.title;
    if(textEl) textEl.textContent = step.text;
    if(nextBtn) nextBtn.textContent = (i === HH_STEPS.length - 1) ? 'Got it' : 'Next';
    clearHhPulse();
    let el = Array.from(document.querySelectorAll(step.sel)).find(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden') || document.querySelector(step.sel); /* shell: first visible match */
    if(step.openDiscoverSheet){
      el = document.querySelector('.discover-cat-toggle') || document.querySelector('.discover-cat') || el;
    }
    if(el && el.scrollIntoView && el.closest && el.closest('#layers-tray')){ try { el.scrollIntoView({block:'center'}); } catch(e){} }
    if(el){ el.classList.add('hh-pulse'); if(el.id === 'map') el.classList.add('hh-pulse-big'); hhPulseEl = el; }
    tour.hidden = false;
    placeHhCard(el);
    setTimeout(() => { if(hhIndex === i && !tour.hidden) placeHhCard(el); }, 420); /* tray slide-in */
  }
  function endHhTour(completed){
    if(tour) tour.hidden = true;
    clearHhPulse();
    const offChk = document.getElementById('chk-hh-off');
    if(offChk && offChk.checked) setHintsOff(true);
    lsSet(KEY_TOUR_DONE); /* bs: skipped or dismissed counts as done, so the tour does not come back; replay: About card "hints" box or window.__digStartHintsTour */
    /* close legacy layers-hint if somehow open */
    if(hint){ hint.hidden = true; }
    if(layersBtn) layersBtn.classList.remove('hint-pulse');
    if(typeof setDiscoverSheetOpen === 'function') setDiscoverSheetOpen(false);
    if(typeof window.__digShowQuickStart === 'function') setTimeout(window.__digShowQuickStart, 300); /* bi: one thing at a time */
  }
  function maybeStartHintsTour(){
    if(hintsAreOff() || lsGet(KEY_TOUR_DONE)) return;
    /* Hints ON by default for first open */
    setTimeout(() => showHhStep(0), 350);
  }

  /* legacy layers-hint path — route into tour instead of standalone */
  function maybeShowLayersHint(){ maybeStartHintsTour(); }
  function closeLayersHint(){
    if(hint) hint.hidden = true;
    if(layersBtn) layersBtn.classList.remove('hint-pulse');
    lsSet(KEY_LAYERS_HINT);
    if(hintsOffChk && hintsOffChk.checked) setHintsOff(true);
  }

  helpBtn.addEventListener('click', () => {
    if(tour && !tour.hidden) endHhTour(false);
    if(hint && !hint.hidden) closeLayersHint();
    if(overlay.hidden) openWelcome(); else closeWelcome(false);
  });
  if(closeBtn) closeBtn.addEventListener('click', () => closeWelcome(true));
  if(toursBtn) toursBtn.addEventListener('click', () => {
    closeWelcome(false);
    if(typeof window.digOpenDiscoverTours === 'function') window.digOpenDiscoverTours();
  });
  if(welcomeHintsChk){
    welcomeHintsChk.addEventListener('change', () => {
      setHintsOff(!welcomeHintsChk.checked);
    });
  }
  overlay.addEventListener('click', (e) => { if(e.target === overlay) closeWelcome(true); });
  if(splash){
    splash.addEventListener('click', finishSplash);
    splash.addEventListener('keydown', (e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finishSplash(); } });
  }
  if(hintOk) hintOk.addEventListener('click', closeLayersHint);
  if(hint){
    hint.addEventListener('click', (e) => {
      if(e.target.classList && e.target.classList.contains('layers-hint-scrim')) closeLayersHint();
    });
  }
  const hhNext = document.getElementById('btn-hh-next');
  const hhSkip = document.getElementById('btn-hh-skip');
  if(hhNext) hhNext.addEventListener('click', () => showHhStep(hhIndex + 1));
  if(hhSkip) hhSkip.addEventListener('click', () => {
    const offChk = document.getElementById('chk-hh-off');
    if(offChk) offChk.checked = true;
    endHhTour(true);
    setHintsOff(true);
  });
  if(tour){
    tour.addEventListener('click', (e) => {
      if(e.target.classList && e.target.classList.contains('hh-scrim')){
        endHhTour(false);
      }
    });
  }
  if(layersBtn){
    layersBtn.addEventListener('click', () => {
      if(hint && !hint.hidden) closeLayersHint();
    }, true);
  }
  document.addEventListener('keydown', (e) => {
    if(e.key !== 'Escape') return;
    if(tour && !tour.hidden){ endHhTour(false); return; }
    if(hint && !hint.hidden){ closeLayersHint(); return; }
    if(!overlay.hidden) closeWelcome(true);
    if(splash && !splash.hidden) finishSplash();
  });

  syncWelcomeHintsChk();
  const onboarded = lsGet(KEY_ONBOARD) || lsGet(KEY_WELCOME_LEGACY);
  if(!onboarded){
    lsSet(KEY_ONBOARD); lsSet(KEY_WELCOME_LEGACY); /* br: the About card shows on the first visit only, even if it is never closed */
    openSplash();
    setTimeout(finishSplash, 1600);
  } else {
    lsSet(KEY_ONBOARD);
    /* Returning visitors: do not auto-restart tour if they opted out or finished */
    if(!hintsAreOff() && !lsGet(KEY_TOUR_DONE)){
      /* First time after upgrade with hints still default-on: offer tour once */
      setTimeout(() => maybeStartHintsTour(), 600);
    }
  }
  window.__digStartHintsTour = function(){ if(!hintsAreOff()) showHhStep(0); };
  window.__digSetHintsOff = setHintsOff;
})();


