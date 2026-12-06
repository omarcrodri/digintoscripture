/* Split from index.html (issue #6). Structure only; behavior unchanged. */

/* build 20261001-bn (bg2): English-label base map (OpenFreeMap vector tiles, drawn with MapLibre GL inside Leaflet). Falls back to OpenStreetMap Standard when WebGL or the tiles are unavailable. */
(function bg2EnglishBase(){
  const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
  const ATTR = window.__bg2EnAttr;
  const EN = ['coalesce', ['get','name:en'], ['get','name_en'], ['get','name:latin'], ['get','name']];
  function loadScript(src){ return new Promise((res, rej) => { if(document.querySelector('script[data-bg2="'+src+'"]')) return res(); const s = document.createElement('script'); s.src = src; s.async = false; s.dataset.bg2 = src; s.onload = () => res(); s.onerror = () => rej(new Error(src)); document.head.appendChild(s); }); }
  function loadCss(href){ if(document.querySelector('link[data-bg2="'+href+'"]')) return; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.dataset.bg2 = href; document.head.appendChild(l); }
  let libP = null;
  function loadLib(){
    if(libP) return libP;
    loadCss('vendor/maplibre/maplibre-gl.css');
    libP = loadScript('vendor/maplibre/maplibre-gl.js').then(() => loadScript('vendor/maplibre/leaflet-maplibre-gl.js'));
    return libP;
  }
  function webglOk(){ try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch(e){ return false; } }
  function englishStyle(style){
    (style.layers || []).forEach(l => { if(l.type === 'symbol' && l.layout && l.layout['text-field'] && JSON.stringify(l.layout['text-field']).indexOf('name') >= 0) l.layout['text-field'] = EN; });
    return style;
  }
  window.__bg2MakeEnglishLayer = function(b, fallbackFactory){
    const Proxy = L.Layer.extend({
      options: { attribution: b.attr },
      getAttribution(){ return this.options.attribution; },
      onAdd(map){
        this._map = map; this._gone = false;
        const useFallback = () => {
          if(this._gone) return;
          if(this._inner && map.hasLayer(this._inner)) map.removeLayer(this._inner);
          if(map.attributionControl) map.attributionControl.removeAttribution(this.options.attribution);
          this._inner = fallbackFactory(); this._inner._bg2Fallback = true; this._inner.addTo(map); if(this._inner.bringToBack) this._inner.bringToBack();
          window.__bg2BaseState = 'fallback-osm';
        };
        if(!webglOk()){ useFallback(); return; }
        window.__bg2BaseState = 'loading';
        Promise.all([loadLib(), fetch(STYLE_URL).then(r => { if(!r.ok) throw new Error('style ' + r.status); return r.json(); })]).then(([, style]) => {
          if(this._gone) return;
          if(!L.maplibreGL) throw new Error('maplibre binding missing');
          this._inner = L.maplibreGL({ style: englishStyle(style), attributionControl: { customAttribution: '' }, interactive: false });
          this._inner.addTo(map);
          const gl = this._inner.getMaplibreMap && this._inner.getMaplibreMap();
          if(gl){ gl.on('error', e => { window.__bg2GlErrors = (window.__bg2GlErrors || 0) + 1; }); gl.once('load', () => { window.__bg2BaseState = 'ready'; }); }
          const pane = this._inner.getContainer && this._inner.getContainer(); if(pane) pane.style.zIndex = 1;
        }).catch(err => { console.warn('English base map unavailable, using OpenStreetMap', err); useFallback(); });
      },
      onRemove(map){ this._gone = true; if(this._inner && map.hasLayer(this._inner)) map.removeLayer(this._inner); this._inner = null; },
      bringToBack(){ return this; }
    });
    return new Proxy();
  };
})();
