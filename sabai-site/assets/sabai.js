/* Shared helpers for Sabai pages */
(function () {
  var SB = { url: 'https://wgusgijylnqmtkvraueh.supabase.co', key: 'sb_publishable__W5d-sV63oBZ8GI0LzBJjw_S7C-6eOE' };

  function rpc(fn, args) {
    return fetch(SB.url + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: SB.key, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) { var err = new Error((d && d.message) || 'network'); err.code = (d && d.message) || 'network'; throw err; }
        return d;
      });
    });
  }
  function get(path) {
    return fetch(SB.url + '/rest/v1/' + path, { headers: { apikey: SB.key } }).then(function (r) { if (!r.ok) throw new Error('network'); return r.json(); });
  }

  var SERVICES = {
    swedish: { ar: 'المساج السويدي', en: 'Swedish massage', fil: 'Swedish massage' },
    deep: { ar: 'مساج الأنسجة العميقة', en: 'Deep tissue massage', fil: 'Deep tissue massage' },
    hotstone: { ar: 'مساج الأحجار الساخنة', en: 'Hot stone massage', fil: 'Hot stone massage' },
    aroma: { ar: 'مساج الزيوت العطرية', en: 'Aromatherapy massage', fil: 'Aromatherapy massage' },
    prenatal: { ar: 'مساج الحامل', en: 'Prenatal massage', fil: 'Prenatal massage' },
    reflex: { ar: 'مساج القدمين – الريفلكسولوجي', en: 'Foot massage – reflexology', fil: 'Foot massage – reflexology' }
  };
  var CITIES = [
    ['riyadh', 'الرياض', 'Riyadh', 'Riyadh'], ['jeddah', 'جدة', 'Jeddah', 'Jeddah'], ['dammam', 'الدمام', 'Dammam', 'Dammam'],
    ['khobar', 'الخبر', 'Khobar', 'Khobar'], ['madinah', 'المدينة المنورة', 'Madinah', 'Madinah'], ['yanbu', 'ينبع', 'Yanbu', 'Yanbu']
  ];
  var SCENTS = {
    ginger: { ar: 'زنجبيل وفلفل أسود', en: 'Ginger & black pepper', fil: 'Luya at black pepper', season: 'winter' },
    frank: { ar: 'لبان وصندل', en: 'Frankincense & sandalwood', fil: 'Frankincense at sandalwood', season: 'winter' },
    rose: { ar: 'ورد طائفي', en: 'Taif rose', fil: 'Taif rose', season: 'winter' },
    mint: { ar: 'نعناع وأوكالبتوس', en: 'Mint & eucalyptus', fil: 'Mint at eucalyptus', season: 'summer' },
    lemongrass: { ar: 'ليمون عشبي', en: 'Lemongrass', fil: 'Tanglad (lemongrass)', season: 'summer' },
    jasmine: { ar: 'ياسمين', en: 'Jasmine', fil: 'Sampaguita (jasmine)', season: 'summer' },
    none: { ar: 'بدون رائحة', en: 'No scent', fil: 'Walang amoy', season: 'all' }
  };
  var PRESSURE = {
    ar: ['خفيف جدًا', 'خفيف', 'متوسط', 'قوي', 'قوي جدًا'],
    en: ['Very light', 'Light', 'Medium', 'Firm', 'Very firm'],
    fil: ['Napakagaan', 'Magaan', 'Katamtaman', 'Madiin', 'Napakadiin']
  };
  var TYPES = { relax: { ar: 'استرخاء', en: 'Relaxing', fil: 'Pampa-relax' }, thera: { ar: 'تخفيف الشد', en: 'Tension relief', fil: 'Pang-alis ng tensyon' } };
  var PAY = { cash: { ar: 'نقدًا', en: 'Cash', fil: 'Cash' }, transfer: { ar: 'تحويل بنكي', en: 'Bank transfer', fil: 'Bank transfer' } };

  function cityName(id, lang) { for (var i = 0; i < CITIES.length; i++) if (CITIES[i][0] === id) return CITIES[i][lang === 'ar' ? 1 : lang === 'fil' ? 3 : 2]; return id || ''; }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function locale(lang) { return lang === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : lang === 'fil' ? 'fil-PH' : 'en-GB'; }
  function fmtDate(iso, lang) { return new Intl.DateTimeFormat(locale(lang), { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso)); }
  function fmtTime(iso, lang) { return new Intl.DateTimeFormat(locale(lang), { timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(iso)); }
  function fmtShort(iso, lang) { return new Intl.DateTimeFormat(locale(lang), { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(iso)); }
  function season() { var m = new Date().getMonth() + 1; return (m >= 11 || m <= 3) ? 'winter' : 'summer'; }
  function wa(phone, text) { var p = String(phone || '').replace(/\D/g, '').replace(/^0/, ''); if (p && p.indexOf('966') !== 0) p = '966' + p; return 'https://wa.me/' + p + '?text=' + encodeURIComponent(text); }
  function ics(o) {
    var s = new Date(o.starts_at), e = new Date(s.getTime() + o.duration * 6e4);
    function f(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sabai//Booking//AR', 'BEGIN:VEVENT', 'UID:' + o.ref + '@sabai.pink', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(s), 'DTEND:' + f(e), 'SUMMARY:' + o.title, 'DESCRIPTION:' + (o.desc || ''), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'sabai-' + o.ref + '.ics'; document.body.appendChild(a); a.click(); a.remove();
  }
  // stamp mark for the Sabai card (pages that use it include the #ink filter)
  var STAMP = '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" filter="url(#ink)"><circle cx="24" cy="24" r="22" stroke-width="1.7"/><circle cx="24" cy="24" r="18.6" stroke-width=".8"/><path d="M24 12.5c3.3 3.5 4.8 7.4 4.8 10.9 0 3.7-2.1 6.6-4.8 8.1-2.7-1.5-4.8-4.4-4.8-8.1 0-3.5 1.5-7.4 4.8-10.9z" stroke-width="1.5"/><path d="M19.5 20.6c-3.2-.7-6.3.1-8.4 1.6 1.1 4.8 4.9 8.5 12.9 9.6M28.5 20.6c3.2-.7 6.3.1 8.4 1.6-1.1 4.8-4.9 8.5-12.9 9.6" stroke-width="1.5"/><path d="M15.5 34.6h17" stroke-width="1.2"/></g></svg>';
  // her private page: remembered on this device per mobile number
  function normPhone(p) { return String(p || '').replace(/\D/g, '').replace(/^(966|0)/, ''); }
  function rememberMe(phone, tok) {
    if (!tok || !/^[0-9a-f]{36}$/.test(tok)) return;
    try { var m = JSON.parse(localStorage.getItem('sabai_me_map') || '{}'); if (phone) m[normPhone(phone)] = tok; localStorage.setItem('sabai_me_map', JSON.stringify(m)); localStorage.setItem('sabai_me', tok); } catch (e) {}
  }
  function meFor(phone) { try { return JSON.parse(localStorage.getItem('sabai_me_map') || '{}')[normPhone(phone)] || null; } catch (e) { return null; } }
  window.Sabai = { SB: SB, rpc: rpc, get: get, SERVICES: SERVICES, CITIES: CITIES, SCENTS: SCENTS, PRESSURE: PRESSURE, TYPES: TYPES, PAY: PAY,
    cityName: cityName, esc: esc, fmtDate: fmtDate, fmtTime: fmtTime, fmtShort: fmtShort, season: season, wa: wa, ics: ics,
    STAMP: STAMP, normPhone: normPhone, rememberMe: rememberMe, meFor: meFor };
})();
