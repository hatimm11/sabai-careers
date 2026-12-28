// Landing page: replace the built-in service list with the live one (sections, prices, cover images).
// The static list in the HTML stays as the fallback if this cannot load.
(function(){
  var me = document.currentScript, LANG = me && me.getAttribute('data-lang') === 'en' ? 'en' : 'ar';
  var SB = 'https://wgusgijylnqmtkvraueh.supabase.co', KEY = 'sb_publishable__W5d-sV63oBZ8GI0LzBJjw_S7C-6eOE';
  var T = {ar: {from: 'يبدأ من ', sar: ' ر.س', price: '[السعر]', bestFor: 'مناسب لـ:', book: 'احجزي هذه الجلسة', other: 'خدمات أخرى'},
           en: {from: 'From ', sar: ' SAR', price: '[PRICE]', bestFor: 'Best for:', book: 'Book this session', other: 'Other services'}}[LANG];
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function num(i){ var n = (i < 10 ? '0' : '') + i; return LANG === 'ar' ? n.replace(/\d/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }) : n; }
  var list = document.getElementById('svcList'); if (!list || !window.fetch) return;
  function draw(rows){
    if (!rows || !rows.length) return;
    rows = rows.filter(function(r){ return !r.category_id || r.service_categories; }).sort(function(a, b){
      var ca = a.service_categories ? a.service_categories.sort || 0 : 1e6, cb = b.service_categories ? b.service_categories.sort || 0 : 1e6;
      return (ca - cb) || ((a.sort || 0) - (b.sort || 0));
    });
    if (!rows.length) return;
    var cats = rows.map(function(r){ return r.category_id || ''; }).filter(function(v, i, a){ return a.indexOf(v) === i; }), last = null, h = '', i = 0;
    rows.forEach(function(r){
      var ck = r.category_id || '';
      if (cats.length > 1 && ck !== last) { last = ck; var c = r.service_categories; h += '<div style="flex: 1 1 100%; margin-bottom: -24px; font-size: 14px; font-weight: 600; color: #0E7A85">' + esc(c ? (LANG === 'en' ? c.name_en : c.name_ar) : T.other) + '</div>'; }
      var name = LANG === 'en' ? r.name_en : r.name_ar, desc = LANG === 'en' ? r.desc_en : r.desc_ar, fr = LANG === 'en' ? r.for_en : r.for_ar;
      var best = null; [30, 45, 60].forEach(function(d){ var v = r['price_' + d]; if (v != null && (best == null || +v < +r['price_' + best])) best = d; });
      var from = best == null ? T.price : (+r['price_' + best]).toLocaleString('en-US'), cmp = best == null ? null : r['compare_' + best];
      if (cmp != null && +cmp > +r['price_' + best]) from = '<s style="color: #7D7598; font-weight: 400; margin-inline-end: 6px">' + (+cmp).toLocaleString('en-US') + '</s>' + from;
      h += '<article style="flex: 1 1 320px; background: rgba(255,255,255,.5); border: 1px solid rgba(255,255,255,.8); border-radius: 22px; padding: 16px 16px 22px; box-shadow: 0 12px 34px rgba(62,38,120,.12); -webkit-backdrop-filter: blur(18px) saturate(1.4); backdrop-filter: blur(18px) saturate(1.4); display: flex; flex-direction: column; gap: 14px">';
      var po = r.video_url && /^\/assets\/.+\.mp4$/.test(r.video_url) ? r.video_url.replace(/\.mp4$/, '.jpg') : (r.image_url || '');
      if (r.video_url) h += '<div style="width: 100%; aspect-ratio: 4 / 5; border-radius: 16px; overflow: hidden; background: rgba(36,26,64,.12)"><video class="svc-v" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true"' + (po ? ' poster="' + esc(po) + '"' : '') + ' data-src="' + esc(r.video_url) + '" style="display: block; width: 100%; height: 100%; object-fit: cover"></video></div>';
      else if (r.image_url) h += '<img src="' + esc(r.image_url) + '" alt="" loading="lazy" style="display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 16px; background: rgba(36,26,64,.12)">';
      h += '<span style="font-family: \'Alexandria\', sans-serif; font-weight: 300; font-size: 22px; color: #A8358F">' + num(++i) + '</span>';
      h += '<h3 style="margin: 0; font-family: \'Alexandria\', sans-serif; font-weight: 500; font-size: 26px; line-height: 1.4; color: #241A40">' + esc(name) + '</h3>';
      if (desc) h += '<p style="margin: 0; font-size: 15.5px; color: #4F4670">' + esc(desc) + '</p>';
      if (fr) h += '<span style="font-size: 14px; color: #0E7A85"><span style="font-weight: 600">' + T.bestFor + '</span> ' + esc(fr) + '</span>';
      h += '<span style="margin-top: 6px; font-size: 14.5px; font-weight: 500; color: #241A40">' + T.from + from + T.sar + '</span>';
      h += '<a class="btn btn-primary svc-book" href="/book?service=' + encodeURIComponent(r.id) + (LANG === 'en' ? '&amp;lang=en' : '') + '" style="align-self: flex-start; display: inline-flex; align-items: center; justify-content: center; gap: 10px; height: 50px; margin-top: auto; padding: 0 30px; background: #6A3FD6; color: #FFFFFF; font-size: 16px; font-weight: 500; text-decoration: none; border-radius: 12px">' + T.book + '</a></article>';
    });
    list.innerHTML = h;
    // each card's video plays only while it is on screen (data saver keeps the still frames)
    var save = !!(navigator.connection && navigator.connection.saveData), vids = list.querySelectorAll('video.svc-v');
    if (!save && vids.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function(es){ es.forEach(function(e){ var v = e.target;
        if (e.isIntersecting) { v._on = true; if (!v.getAttribute('src')) v.src = v.getAttribute('data-src'); v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function(){ blocked(v); }); }
        else { v._on = false; v.pause(); } }); }, {rootMargin: '500px 0px', threshold: 0.01});
      Array.prototype.forEach.call(vids, function(v){ io.observe(v); });
      // iPhone Low Power Mode blocks autoplay until the first touch: then start every card that is on screen
      var waiting = false;
      function blocked(){ if (waiting) return; waiting = true;
        var f = function(){ document.removeEventListener('touchend', f); document.removeEventListener('click', f); waiting = false;
          Array.prototype.forEach.call(vids, function(v){ if (v._on) { var p = v.play(); if (p && p.catch) p.catch(function(){}); } }); };
        document.addEventListener('touchend', f, {passive: true}); document.addEventListener('click', f); }
    }
    // the quick-booking bar offers the same services
    var sel = document.querySelector('select[name="service"]');
    if (sel) { var cur = sel.value; sel.innerHTML = rows.map(function(r){ return '<option value="' + esc(r.id) + '">' + esc(LANG === 'en' ? r.name_en : r.name_ar) + '</option>'; }).join(''); if (rows.some(function(r){ return r.id === cur; })) sel.value = cur; }
  }
  var KEYC = 'sabai_land_v1';
  try { var c = JSON.parse(localStorage.getItem(KEYC) || 'null'); if (c && c.length) draw(c); } catch (e) {}
  fetch(SB + '/rest/v1/services?select=id,name_ar,name_en,desc_ar,desc_en,for_ar,for_en,image_url,video_url,compare_30,compare_45,compare_60,price_30,price_45,price_60,sort,category_id,service_categories(id,name_ar,name_en,sort,active)&active=eq.true&order=sort', {headers: {apikey: KEY}})
  .then(function(r){ return r.ok ? r.json() : null; })
  .then(function(rows){ if (!rows || !rows.length) return; try { localStorage.setItem(KEYC, JSON.stringify(rows)); } catch (e) {} draw(rows); })
  .catch(function(){});
})();
