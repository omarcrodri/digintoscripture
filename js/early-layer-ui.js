/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* Early layer UI — must work even if the big map script later throws */
(function(){
  function setMoreOpen(/* wantOpen */){
    /* More/Fewer layers control removed — all layers always listed in the tray. */
    return;
  }
  function closeAllLayerInfo(){
    document.querySelectorAll('.layer-blurb').forEach(function(el){
      el.classList.remove('is-open');
      el.hidden = true;
      el.setAttribute('hidden','');
      el.style.display = 'none';
    });
    document.querySelectorAll('.layer-info-btn').forEach(function(btn){
      btn.setAttribute('aria-expanded','false');
    });
    document.querySelectorAll('.layer-chip-wrap.is-info-open').forEach(function(w){
      w.classList.remove('is-info-open');
    });
  }
  function toggleLayerInfo(btn){
    if(!btn) return;
    var wrap = btn.closest('.layer-chip-wrap');
    var id = btn.getAttribute('aria-controls');
    var el = id ? document.getElementById(id) : (wrap && wrap.querySelector('.layer-blurb'));
    if(!el) return;
    var open = btn.getAttribute('aria-expanded') === 'true';
    closeAllLayerInfo();
    if(!open){
      btn.setAttribute('aria-expanded','true');
      el.hidden = false;
      el.removeAttribute('hidden');
      el.classList.add('is-open');
      el.style.display = 'block';
      if(wrap) wrap.classList.add('is-info-open');
    }
  }
  document.addEventListener('click', function(e){
    var t = e.target;
    if(!t || !t.closest) return;
    /* More/Fewer layers removed */
    var infoBtn = t.closest('.layer-info-btn');
    if(infoBtn){
      e.preventDefault();
      e.stopPropagation();
      toggleLayerInfo(infoBtn);
      return;
    }
  }, true);
  function refreshMoreLayerSelect(){
    var sel = document.getElementById('more-layer-select');
    if(!sel) return;
    Array.prototype.forEach.call(sel.options, function(opt){
      if(!opt.value) return;
      var base = opt.getAttribute('data-base') || opt.textContent.replace(/^[✓✗]\s*/, '');
      opt.setAttribute('data-base', base);
      var box = document.getElementById(opt.value);
      var on = !!(box && box.checked);
      opt.textContent = (on ? '✓ ' : '') + base;
    });
  }
  function blurbIdForToggle(togId){
    if(!togId || togId.indexOf('tog-') !== 0) return null;
    return 'blurb-' + togId.slice(4);
  }
  function wireMoreLayerSelect(){
    var sel = document.getElementById('more-layer-select');
    var infoBtn = document.getElementById('btn-more-layer-info');
    if(!sel) return; /* select UI removed */
    refreshMoreLayerSelect();
    sel.addEventListener('change', function(){
      var id = sel.value;
      if(!id) return;
      var box = document.getElementById(id);
      if(!box) { sel.value = ''; return; }
      box.checked = !box.checked;
      box.dispatchEvent(new Event('change', { bubbles: true }));
      if(infoBtn){
        infoBtn.setAttribute('data-last-tog', id);
        var bid = blurbIdForToggle(id);
        if(bid) infoBtn.setAttribute('aria-controls', bid);
        var base = '';
        Array.prototype.forEach.call(sel.options, function(o){ if(o.value === id) base = o.getAttribute('data-base') || ''; });
        if(base){
          infoBtn.title = 'About ' + base;
          infoBtn.setAttribute('aria-label', 'About ' + base);
        }
      }
      refreshMoreLayerSelect();
      /* Reset so the same layer can be toggled again immediately on phones */
      sel.value = '';
    });
    /* Keep labels in sync if checkboxes change elsewhere (chips / check-all) */
    document.querySelectorAll('.more-layer-toggles-sr input.layer-toggle').forEach(function(el){
      el.addEventListener('change', function(){ refreshMoreLayerSelect(); });
    });
    if(infoBtn){
      infoBtn.addEventListener('click', function(e){
        /* Handled by delegated .layer-info-btn listener; ensure aria-controls points at last layer */
        var last = infoBtn.getAttribute('data-last-tog') || 'tog-ap';
        var bid = blurbIdForToggle(last);
        if(bid) infoBtn.setAttribute('aria-controls', bid);
      }, true);
    }
  }
  wireMoreLayerSelect();
  window.__digRefreshMoreLayerSelect = refreshMoreLayerSelect;
  window.__digSetMoreOpen = setMoreOpen;
  
  /* Early Check/Uncheck (document-level) so tray works even if map script errors */
  if(!window.__digBulkBoundEarly){
    window.__digBulkBoundEarly = true;
    document.addEventListener('click', function(e){
      var t = e.target && e.target.closest ? e.target.closest('button') : null;
      if(!t || !t.id) return;
      if(t.id === 'btn-layers-check-all' || t.id === 'btn-more-check-all'){
        e.preventDefault(); e.stopPropagation();
        if(typeof window.setAllLayerToggles === 'function') window.setAllLayerToggles(true);
        else {
          document.querySelectorAll('input.layer-toggle').forEach(function(el){
            if(el.id && (el.id.indexOf('tog-sponsor-') === 0 || el.id === 'tog-mission-work')) return;
            el.checked = true;
            el.dispatchEvent(new Event('change', { bubbles: true }));
          });
        }
      } else if(t.id === 'btn-layers-uncheck-all' || t.id === 'btn-more-uncheck-all'){
        e.preventDefault(); e.stopPropagation();
        if(typeof window.setAllLayerToggles === 'function') window.setAllLayerToggles(false);
        else {
          document.querySelectorAll('input.layer-toggle').forEach(function(el){
            el.checked = false;
            el.dispatchEvent(new Event('change', { bubbles: true }));
          });
        }
      }
    }, true);
  }
window.__digToggleLayerInfo = toggleLayerInfo;
})();
