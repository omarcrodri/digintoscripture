/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* build 20261001-bt: Discover badges. A tour's badge is earned when its last stop is reached.
   Saved in localStorage 'digintoscripture_badges_v1' as {"v":1,"earned":{"<tour id>":"YYYY-MM-DD"}} (no other keys touched).
   Art and optional video come from badges.json ({tourId:{image, video}}), so new files need no code change.
   Video: created only when the badge moment opens (preload none, muted, inline); never precached or cached by sw.js.
   Static image when there is no video, offline, or reduced motion. Badge images are decorative (alt=""); the tour title is the label. */
(function disBadges(){
  var KEY = 'digintoscripture_badges_v1';
  var B = window.__disBadges = { manifest: null, videoRequests: 0 };
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function today(){ var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function load(){ try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if(o && o.earned && typeof o.earned === 'object') return o; } catch(e){} return { v: 1, earned: {} }; }
  function save(o){ try { localStorage.setItem(KEY, JSON.stringify(o)); } catch(e){} }
  function earned(){ return load().earned; }
  function entry(id){ var m = B.manifest || {}; var e = m[id] || {}; return { image: e.image || ('art/badges/' + id + '.webp'), video: e.video || null, audio: (typeof e.audio === 'boolean') ? e.audio : null }; }
  function paths(){
    var data = (typeof getDiscoverPaths === 'function') ? getDiscoverPaths() : null; if(!data || !data.paths) return [];
    var cats = (data.categories || []).slice().sort(function(a, b){ return (a.order || 0) - (b.order || 0); });
    var order = {}; cats.forEach(function(c, i){ order[c.id] = i; });
    return data.paths.map(function(p, i){ return { p: p, i: i }; }).sort(function(a, b){
      var ca = order[a.p.category] != null ? order[a.p.category] : 99, cb = order[b.p.category] != null ? order[b.p.category] : 99;
      return ca - cb || a.i - b.i; }).map(function(x){ return x.p; });
  }
  function findPath(id){ return paths().filter(function(p){ return p.id === id; })[0] || null; }
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z"/></svg>';
  function renderShelf(){
    var sheet = document.getElementById('discover-sheet'), list = document.getElementById('discover-path-list');
    if(!sheet || !list) return;
    var shelf = document.getElementById('dis-badge-shelf');
    if(!shelf){ shelf = document.createElement('section'); shelf.id = 'dis-badge-shelf'; shelf.setAttribute('aria-labelledby', 'dis-badge-h'); list.parentNode.insertBefore(shelf, list); }
    var all = paths(), got = earned();
    var have = all.filter(function(p){ return got[p.id]; }).sort(function(a, b){ return String(got[a.id]).localeCompare(String(got[b.id])); });
    var rest = all.filter(function(p){ return !got[p.id]; });
    var items = have.concat(rest).map(function(p){
      var e = entry(p.id), on = !!got[p.id];
      return '<div class="bs-item" role="listitem">' + (on
        ? '<button type="button" class="bs-badge is-earned" data-badge-id="' + esc(p.id) + '" aria-label="' + esc(p.title) + ' — badge earned ' + esc(got[p.id]) + '" title="' + esc(p.title) + '"><img src="' + esc(e.image) + '" alt="" aria-hidden="true" width="44" height="44" loading="lazy" decoding="async"></button>'
        : '<span class="bs-badge is-locked" role="img" aria-label="' + esc(p.title) + ' — locked" title="' + esc(p.title) + ' (locked)"><img src="' + esc(e.image) + '" alt="" aria-hidden="true" width="44" height="44" loading="lazy" decoding="async"><span class="bs-lock">' + LOCK + '</span></span>') + '</div>';
    }).join('');
    var expanded = shelf.classList.contains('is-expanded');
    shelf.innerHTML = '<div class="bs-head"><h3 id="dis-badge-h">My badges</h3><span class="bs-count">' + have.length + ' of ' + all.length + '</span></div>'
      + '<div class="bs-grid" role="list">' + items + '</div>'
      + '<button type="button" class="bs-more" aria-expanded="' + (expanded ? 'true' : 'false') + '">' + (expanded ? 'Show fewer' : 'Show all ' + all.length) + '</button>';
  }
  var lastFocus = null;
  function closeMoment(){
    var ov = document.getElementById('dis-badge-moment'); if(!ov) return;
    var v = ov.querySelector('video'); if(v){ try { v.pause(); v.removeAttribute('src'); v.load(); } catch(e){} }
    ov.hidden = true; ov.querySelector('.bm-media').innerHTML = '';
    if(lastFocus && lastFocus.focus){ try { lastFocus.focus(); } catch(e){} } lastFocus = null;
  }
  function staticImg(e){ return '<img src="' + esc(e.image) + '" alt="" aria-hidden="true" width="150" height="150" decoding="async">'; }
  function openMoment(id){
    var p = findPath(id); if(!p) return;
    var e = entry(id);
    var ov = document.getElementById('dis-badge-moment');
    if(!ov){
      ov = document.createElement('div'); ov.id = 'dis-badge-moment'; ov.hidden = true;
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'bm-kicker'); ov.setAttribute('aria-describedby', 'bm-title');
      ov.innerHTML = '<div class="bm-card"><div class="bm-media"></div><p class="bm-kicker" id="bm-kicker">Badge earned</p><p class="bm-title" id="bm-title"></p>'
        + '<div class="bm-actions"><button type="button" class="bm-sound" hidden>Tap for sound</button><button type="button" class="bm-skip" hidden>Skip</button><button type="button" class="primary bm-close">Close</button></div></div>';
      document.body.appendChild(ov);
      ov.addEventListener('click', function(ev){
        if(ev.target === ov || ev.target.closest('.bm-close')) return closeMoment();
        if(ev.target.closest('.bm-sound')){ var v = ov.querySelector('video'); if(v){ v.muted = false; try { v.play(); } catch(e){} } ev.target.closest('.bm-sound').hidden = true; return; }
        if(ev.target.closest('.bm-skip')){ var cur = B.cur; var vv = ov.querySelector('video'); if(vv){ try { vv.pause(); vv.removeAttribute('src'); vv.load(); } catch(e){} }
          ov.querySelector('.bm-media').innerHTML = staticImg(cur); ov.querySelector('.bm-sound').hidden = true; ov.querySelector('.bm-skip').hidden = true; }
      });
      document.addEventListener('keydown', function(ev){ if(ev.key === 'Escape' && !ov.hidden) closeMoment(); });
    }
    B.cur = e;
    lastFocus = document.activeElement;
    ov.querySelector('.bm-title').textContent = p.title;
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var online = navigator.onLine !== false;
    var media = ov.querySelector('.bm-media'), useVideo = !!(e.video && online && !reduce);
    ov.querySelector('.bm-sound').hidden = true; ov.querySelector('.bm-skip').hidden = !useVideo; /* bv: sound button only once audio is confirmed */
    if(useVideo){
      var v = document.createElement('video');
      v.preload = 'none'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true');
      v.poster = e.image; v.src = e.video; B.videoRequests++;
      if(e.audio !== false){
        var tries = 0, sb = ov.querySelector('.bm-sound');
        var hasAudio = function(){ try { if(v.mozHasAudio) return true; if(v.audioTracks && v.audioTracks.length > 0) return true; if(typeof v.webkitAudioDecodedByteCount === 'number' && v.webkitAudioDecodedByteCount > 0) return true; } catch(x){} return false; };
        var check = function(){ if(!v.isConnected || !sb.hidden) return; if(e.audio === true || hasAudio()){ if(v.muted) sb.hidden = false; return; } if(++tries < 12) setTimeout(check, 250); };
        v.addEventListener('loadeddata', check); v.addEventListener('playing', check);
      }
      v.addEventListener('ended', function(){ media.innerHTML = staticImg(e); ov.querySelector('.bm-sound').hidden = true; ov.querySelector('.bm-skip').hidden = true; });
      v.addEventListener('error', function(){ media.innerHTML = staticImg(e); ov.querySelector('.bm-sound').hidden = true; ov.querySelector('.bm-skip').hidden = true; });
      media.innerHTML = ''; media.appendChild(v);
      var pr = v.play(); if(pr && pr.catch) pr.catch(function(){});
    } else {
      media.innerHTML = staticImg(e);
    }
    ov.hidden = false;
    var c = ov.querySelector('.bm-close'); if(c) c.focus();
  }
  /* called by showDiscoverStop when the last stop of a tour is shown */
  window.__disBadgeReached = function(path){
    if(!path || !path.id) return;
    var o = load(); var isNew = !o.earned[path.id];
    if(isNew){ o.earned[path.id] = today(); o.v = 1; save(o); }
    renderShelf();
    if(!isNew) return;
    var t0 = Date.now();
    (function wait(){ if(window._aqAnimating && Date.now() - t0 < 4000) return void setTimeout(wait, 150); openMoment(path.id); })();
  };
  window.__disBadgeShelf = renderShelf;
  window.__disBadgeOpen = openMoment;
  document.addEventListener('click', function(ev){
    var b = ev.target.closest && ev.target.closest('#dis-badge-shelf .bs-badge.is-earned');
    if(b){ ev.preventDefault(); openMoment(b.getAttribute('data-badge-id')); return; }
    var m = ev.target.closest && ev.target.closest('#dis-badge-shelf .bs-more');
    if(m){ document.getElementById('dis-badge-shelf').classList.toggle('is-expanded'); renderShelf(); }
  });
  fetch('badges.json', { cache: 'no-cache' }).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){ if(j){ B.manifest = j.badges || j; renderShelf(); } }).catch(function(){});
  renderShelf();
})();
