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
    swedish: { ar: 'المساج السويدي', en: 'Swedish massage', th: 'นวดสวีดิช' },
    deep: { ar: 'مساج الأنسجة العميقة', en: 'Deep tissue massage', th: 'นวดเนื้อเยื่อลึก' },
    hotstone: { ar: 'المساج بالأحجار الساخنة', en: 'Hot stone massage', th: 'นวดหินร้อน' },
    aroma: { ar: 'المساج بالزيوت العطرية', en: 'Aromatherapy massage', th: 'นวดอโรมา' },
    prenatal: { ar: 'مساج الحامل', en: 'Prenatal massage', th: 'นวดคนท้อง' },
    reflex: { ar: 'انعكاسات القدم', en: 'Reflexology', th: 'นวดกดจุดฝ่าเท้า' }
  };
  var CITIES = [
    ['riyadh', 'الرياض', 'Riyadh', 'ริยาด'], ['jeddah', 'جدة', 'Jeddah', 'เจดดาห์'], ['dammam', 'الدمام', 'Dammam', 'ดัมมาม'],
    ['khobar', 'الخبر', 'Khobar', 'โคบาร์'], ['madinah', 'المدينة المنورة', 'Madinah', 'มะดีนะฮ์'], ['yanbu', 'ينبع', 'Yanbu', 'ยันบู']
  ];
  var SCENTS = {
    ginger: { ar: 'زنجبيل وفلفل أسود', en: 'Ginger & black pepper', th: 'ขิงและพริกไทยดำ', season: 'winter' },
    frank: { ar: 'لبان وصندل', en: 'Frankincense & sandalwood', th: 'กำยานและไม้จันทน์', season: 'winter' },
    rose: { ar: 'ورد طائفي', en: 'Taif rose', th: 'กุหลาบไฏฟ์', season: 'winter' },
    mint: { ar: 'نعناع وأوكالبتوس', en: 'Mint & eucalyptus', th: 'มินต์และยูคาลิปตัส', season: 'summer' },
    lemongrass: { ar: 'ليمون عشبي', en: 'Lemongrass', th: 'ตะไคร้', season: 'summer' },
    jasmine: { ar: 'ياسمين', en: 'Jasmine', th: 'มะลิ', season: 'summer' },
    none: { ar: 'بدون رائحة', en: 'No scent', th: 'ไม่ใช้กลิ่น', season: 'all' }
  };
  var PRESSURE = {
    ar: ['خفيف جدًا', 'خفيف', 'متوسط', 'قوي', 'قوي جدًا'],
    en: ['Very light', 'Light', 'Medium', 'Firm', 'Very firm'],
    th: ['เบามาก', 'เบา', 'ปานกลาง', 'แรง', 'แรงมาก']
  };
  var TYPES = { relax: { ar: 'استرخاء', en: 'Relaxing', th: 'ผ่อนคลาย' }, thera: { ar: 'علاجي', en: 'Therapeutic', th: 'บำบัด' } };
  var PAY = { cash: { ar: 'نقدًا', en: 'Cash', th: 'เงินสด' }, transfer: { ar: 'تحويل بنكي', en: 'Bank transfer', th: 'โอนเงิน' } };

  function cityName(id, lang) { for (var i = 0; i < CITIES.length; i++) if (CITIES[i][0] === id) return CITIES[i][lang === 'ar' ? 1 : lang === 'th' ? 3 : 2]; return id || ''; }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function locale(lang) { return lang === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : lang === 'th' ? 'th-TH-u-ca-gregory' : 'en-GB'; }
  function fmtDate(iso, lang) { return new Intl.DateTimeFormat(locale(lang), { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso)); }
  function fmtTime(iso, lang) { return new Intl.DateTimeFormat(locale(lang), { timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit', hour12: lang !== 'th' }).format(new Date(iso)); }
  function fmtShort(iso, lang) { return new Intl.DateTimeFormat(locale(lang), { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: lang !== 'th' }).format(new Date(iso)); }
  function season() { var m = new Date().getMonth() + 1; return (m >= 11 || m <= 3) ? 'winter' : 'summer'; }
  function wa(phone, text) { var p = String(phone || '').replace(/\D/g, '').replace(/^0/, ''); if (p && p.indexOf('966') !== 0) p = '966' + p; return 'https://wa.me/' + p + '?text=' + encodeURIComponent(text); }
  function ics(o) {
    var s = new Date(o.starts_at), e = new Date(s.getTime() + o.duration * 6e4);
    function f(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sabai//Booking//AR', 'BEGIN:VEVENT', 'UID:' + o.ref + '@sabai.pink', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(s), 'DTEND:' + f(e), 'SUMMARY:' + o.title, 'DESCRIPTION:' + (o.desc || ''), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'sabai-' + o.ref + '.ics'; document.body.appendChild(a); a.click(); a.remove();
  }
  window.Sabai = { SB: SB, rpc: rpc, get: get, SERVICES: SERVICES, CITIES: CITIES, SCENTS: SCENTS, PRESSURE: PRESSURE, TYPES: TYPES, PAY: PAY,
    cityName: cityName, esc: esc, fmtDate: fmtDate, fmtTime: fmtTime, fmtShort: fmtShort, season: season, wa: wa, ics: ics };
})();
