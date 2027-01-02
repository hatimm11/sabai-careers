// Landing page: replace the built-in service list with the live one (sections, prices, cover images).
// The static list in the HTML stays as the fallback if this cannot load.
(function(){
  var me = document.currentScript, LANG = me && me.getAttribute('data-lang') === 'en' ? 'en' : 'ar';
  var SB = 'https://wgusgijylnqmtkvraueh.supabase.co', KEY = 'sb_publishable__W5d-sV63oBZ8GI0LzBJjw_S7C-6eOE';
  var T = {ar: {min: 'دقيقة', sar: '⃁', price: '[السعر]', save: 'وفّري {n}', book: 'احجزي الآن', other: 'خدمات أخرى', was: 'السعر قبل', ends: 'العرض حتى {d}', refName: 'جمال المشاركة', refMeta: 'باقة دعوة الصديقات', refFree: 'مجانًا', refNote: 'اللحظات الجميلة تستحق المشاركة. ادعي ثلاثًا من صديقاتكِ لتجربة ساباي، واستمتعي بجلسة باديكير هدية مع حجز المساج القادم، بعد إتمام صديقاتكِ جلساتهن الأولى. ولصديقاتكِ خصم 10٪ على جلستهن الأولى.', refBtn: 'ادعي صديقاتك'},
           en: {min: 'min', sar: '⃁', price: '[PRICE]', save: 'Save {n}', book: 'Book now', other: 'Other services', was: 'Was', ends: 'Offer ends {d}', refName: 'The joy of sharing', refMeta: 'Friends invite package', refFree: 'Free', refNote: 'Beautiful moments are worth sharing. Invite three friends to try Sabai and enjoy a free pedicure with your next massage booking, once your friends have finished their first sessions. Your friends get 10% off their first session too.', refBtn: 'Invite friends'}}[LANG];
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function n(v){ return (+v).toLocaleString('en-US'); }
  // the riyal sign sits to the left of the amount in both languages (Saudi Central Bank rule); in Arabic that is after it in the text
  function withSign(x){ return LANG === 'en' ? T.sar + ' ' + x : x + ' ' + T.sar; }
  function saveText(v){ return T.save.replace('{n}', withSign(n(v))); }
  // today in Riyadh, to tell whether an offer has ended
  function today(){ try { return new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Riyadh'}).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function endsLabel(d){ try { return new Intl.DateTimeFormat(LANG === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(d + 'T12:00:00Z')); } catch (e) { return d; } }
  // a portrait crop of an Unsplash cover for the card
  function cardImg(u){ return /^https:\/\/images\.unsplash\.com\//.test(u) ? u.split('?')[0] + '?w=800&h=1000&fit=crop&q=75&auto=format' : u; }
  // the friends package: invite 3 friends, get a free pedicure. Her invite link lives on her page; without one she books first.
  function refCard(){
    var t = null; try { t = localStorage.getItem('sabai_me'); } catch (e) {}
    var mine = t && /^[0-9a-f]{36}$/.test(t);
    var href = mine ? '/me?k=' + t + (LANG === 'en' ? '&amp;lang=en' : '') + '#invite' : '/book' + (LANG === 'en' ? '?lang=en' : '');
    return '<article class="pc pc-ref"><div class="pc-media"><img src="/assets/friends.webp" alt="" loading="lazy"></div><h3>' + T.refName + '</h3><p class="pc-meta">' + T.refMeta + '</p>'
      + '<p class="pc-desc">' + T.refNote + '</p><div class="pc-price"><div class="pc-now"><b>' + T.refFree + '</b></div></div>'
      + '<a class="btn btn-primary pc-book" href="' + href + '">' + (mine ? T.refBtn : T.book) + '</a></article>';
  }
  var list = document.getElementById('svcList'); if (!list || !window.fetch) return;
  function draw(rows){
    if (!rows || !rows.length) return;
    rows = rows.filter(function(r){ return !r.category_id || r.service_categories; }).sort(function(a, b){
      var ca = a.service_categories ? a.service_categories.sort || 0 : 1e6, cb = b.service_categories ? b.service_categories.sort || 0 : 1e6;
      return (ca - cb) || ((a.sort || 0) - (b.sort || 0));
    });
    if (!rows.length) return;
    var cats = rows.map(function(r){ return r.category_id || ''; }).filter(function(v, i, a){ return a.indexOf(v) === i; }), last = null, h = '', now = today();
    rows.forEach(function(r){
      var ck = r.category_id || '';
      if (cats.length > 1 && ck !== last) { last = ck; var c = r.service_categories; h += '<p class="pc-cat">' + esc(c ? (LANG === 'en' ? c.name_en : c.name_ar) : T.other) + '</p>'; var cd = c && (LANG === 'en' ? c.desc_en : c.desc_ar); if (cd) h += '<p class="pc-cat-l">' + esc(cd) + '</p>'; }
      var name = LANG === 'en' ? r.name_en : r.name_ar, ds = LANG === 'en' ? r.desc_en : r.desc_ar;
      // the card shows the lowest-priced length; its real "before" price only while the offer runs
      var best = null; [30, 45, 50, 60, 90, 120].forEach(function(d){ var v = r['price_' + d]; if (v != null && (best == null || +v < +r['price_' + best])) best = d; });
      var p = best == null ? null : +r['price_' + best], cmp = best == null ? null : r['compare_' + best];
      var live = !r.offer_ends || r.offer_ends >= now, onSale = live && cmp != null && p != null && +cmp > p;
      h += '<article class="pc' + (r.featured ? ' pc-feat' : '') + '">';
      var po = r.video_url && /^\/assets\/.+\.mp4$/.test(r.video_url) ? r.video_url.replace(/\.mp4$/, '.jpg') : cardImg(r.image_url || '');
      if (r.video_url) h += '<div class="pc-media"><video class="svc-v" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true"' + (po ? ' poster="' + esc(po) + '"' : '') + ' data-src="' + esc(r.video_url) + '"></video></div>';
      else if (r.image_url) h += '<div class="pc-media"><img src="' + esc(cardImg(r.image_url)) + '" alt="" loading="lazy"></div>';
      h += '<h3>' + esc(name) + '</h3>';
      // beauty cards show no session length
      if (best && ck !== 'beauty') h += '<p class="pc-meta">' + best + ' ' + T.min + '</p>';
      if (ds) h += '<p class="pc-desc">' + esc(ds) + '</p>';
      h += '<div class="pc-price">';
      if (onSale) h += '<s class="pc-old"><span class="vh">' + T.was + ' </span>' + withSign(n(cmp)) + '</s>';
      var amt = '<b>' + (p == null ? T.price : n(p)) + '</b>', sign = '<span class="pc-cur">' + T.sar + '</span>';
      h += '<div class="pc-now">' + (LANG === 'en' ? sign + amt : amt + sign) + (onSale ? '<span class="pc-save">' + saveText(+cmp - p) + '</span>' : '') + '</div>';
      if (onSale && r.offer_ends) h += '<p class="pc-ends">' + T.ends.replace('{d}', endsLabel(r.offer_ends)) + '</p>';
      h += '</div><a class="btn btn-primary pc-book" href="/book?service=' + encodeURIComponent(r.id) + (LANG === 'en' ? '&amp;lang=en' : '') + '">' + T.book + '</a></article>';
    });
    list.innerHTML = h + refCard();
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
  var KEYC = 'sabai_land_v4';
  try { var c = JSON.parse(localStorage.getItem(KEYC) || 'null'); if (c && c.length) draw(c); } catch (e) {}
  fetch(SB + '/rest/v1/services?select=id,name_ar,name_en,desc_ar,desc_en,for_ar,for_en,image_url,video_url,compare_30,compare_45,compare_50,compare_60,price_30,price_45,price_50,price_60,price_90,price_120,featured,offer_ends,sort,category_id,service_categories(id,name_ar,name_en,desc_ar,desc_en,sort,active)&active=eq.true&order=sort', {headers: {apikey: KEY}})
  .then(function(r){ return r.ok ? r.json() : null; })
  .then(function(rows){ if (!rows || !rows.length) return; try { localStorage.setItem(KEYC, JSON.stringify(rows)); } catch (e) {} draw(rows); })
  .catch(function(){});
})();
