// Shareable service page: /s/<service-id>  (rewritten to /api/s?id=<service-id>)
// Built on the server so link previews (WhatsApp, X, iMessage) show the service's cover image.
const SB_URL = 'https://wgusgijylnqmtkvraueh.supabase.co';
const SB_KEY = 'sb_publishable__W5d-sV63oBZ8GI0LzBJjw_S7C-6eOE';
const SITE = 'https://sabai.pink';

const T = {
  ar: { dir: 'rtl', home: 'الرئيسية', other: 'English', book: 'احجزي هذه الجلسة', all: 'كل الخدمات', bestFor: 'مناسب لـ:', min: 'دقيقة', sar: '⃁', price: '[السعر]',
        pay: 'الدفع عند وصول الأخصائية. أخصائيات معتمدات يصلن إلى منزلك.', durations: 'المدة والسعر', notFound: 'هذه الخدمة غير متاحة حاليًا.', browse: 'تصفحي الخدمات', site: 'ساباي', tagline: 'مساج منزلي للسيدات' },
  en: { dir: 'ltr', home: 'Home', other: 'العربية', book: 'Book this session', all: 'All services', bestFor: 'Best for:', min: 'minutes', sar: '⃁', price: '[PRICE]',
        pay: 'Pay when your therapist arrives. Certified therapists come to your home.', durations: 'Length and price', notFound: 'This service is not available right now.', browse: 'Browse services', site: 'Sabai', tagline: 'In-home massage for women' }
};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// riyal sign to the left of the amount in both languages (Saudi Central Bank rule); in Arabic that is after it in the text
const money = (v, L) => { const x = v == null ? L.price : Math.round(+v).toLocaleString('en-US'); return L.dir === 'rtl' ? x + ' ' + L.sar : L.sar + ' ' + x; };

module.exports = async (req, res) => {
  const q = req.query || {};
  const id = String(q.id || '').toLowerCase();
  const lang = q.lang === 'en' ? 'en' : 'ar';
  const L = T[lang];
  let s = null;
  if (/^[a-z0-9-]{2,40}$/.test(id)) {
    try {
      const r = await fetch(`${SB_URL}/rest/v1/services?id=eq.${encodeURIComponent(id)}&active=eq.true&select=*,service_categories(name_ar,name_en,active)`, { headers: { apikey: SB_KEY } });
      const rows = r.ok ? await r.json() : [];
      s = rows && rows[0] ? rows[0] : null;
    } catch (e) { s = null; }
  }
  const self = `${SITE}/s/${id}${lang === 'en' ? '?lang=en' : ''}`;
  const otherHref = `/s/${id}${lang === 'en' ? '' : '?lang=en'}`;
  const homeHref = lang === 'en' ? '/en' : '/';
  const name = s ? (lang === 'en' ? s.name_en : s.name_ar) : '';
  const desc = s ? (lang === 'en' ? s.desc_en : s.desc_ar) || '' : '';
  const forTxt = s ? (lang === 'en' ? s.for_en : s.for_ar) || '' : '';
  const cat = s && s.service_categories && s.service_categories.active ? (lang === 'en' ? s.service_categories.name_en : s.service_categories.name_ar) : '';
  const image = (s && s.image_url) || `${SITE}/assets/og-${lang}.jpg?v=4`;
  const title = s ? `${name} · ${L.site}` : `${L.site} · ${L.tagline}`;
  const ogDesc = (desc || L.tagline).slice(0, 180);
  const bookHref = `/book?service=${encodeURIComponent(id)}${lang === 'en' ? '&lang=en' : ''}`;

  let body;
  if (!s) {
    body = `<h1>${esc(L.notFound)}</h1><a class="btn full" style="display:flex;align-items:center;justify-content:center;text-decoration:none;margin-top:18px" href="/book${lang === 'en' ? '?lang=en' : ''}">${esc(L.browse)}</a>`;
  } else {
    const lens = [30, 45, 50, 60, 90, 120].filter((d) => s['price_' + d] != null);
    const rows = (lens.length ? lens : [30, 50]).map((d) => { const p = s['price_' + d], c = s['compare_' + d]; const was = c != null && p != null && +c > +p ? `<s class="was">${esc(String(+c))}</s>` : ''; return `<div class="kv"><span>${d} ${esc(L.min)}</span><span>${was}${esc(money(p, L))}</span></div>`; }).join('');
    body = `${s.image_url ? `<img class="sp-cover" src="${esc(s.image_url)}" alt="${esc(name)}" width="1200" height="630">` : ''}
${cat ? `<p class="step-no">${esc(cat)}</p>` : ''}
<h1>${esc(name)}</h1>
${desc ? `<p class="lead" style="margin-bottom:10px">${esc(desc)}</p>` : ''}
${forTxt ? `<p class="sp-for"><b>${esc(L.bestFor)}</b> ${esc(forTxt)}</p>` : ''}
<div class="card"><h2>${esc(L.durations)}</h2>${rows}</div>
<p class="note">${esc(L.pay)}</p>
<a class="btn full sp-book" href="${esc(bookHref)}">${esc(L.book)}</a>
<p style="text-align:center;margin:16px 0 0"><a class="lang" style="display:inline-flex" href="${homeHref}#services">${esc(L.all)}</a></p>`;
  }

  const html = `<!doctype html>
<html lang="${lang}" dir="${L.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(ogDesc)}">
<link rel="canonical" href="${esc(self)}">
<link rel="alternate" hreflang="ar" href="${SITE}/s/${esc(id)}">
<link rel="alternate" hreflang="en" href="${SITE}/s/${esc(id)}?lang=en">
<meta name="theme-color" content="#E6DAF8">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(L.site)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(ogDesc)}">
<meta property="og:url" content="${esc(self)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${lang === 'en' ? 'en_US' : 'ar_SA'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(ogDesc)}">
<meta name="twitter:image" content="${esc(image)}">
<link rel="icon" type="image/png" href="/assets/favicon.png?v=3">
<link rel="preload" href="/assets/fonts/alexandria-arabic-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/montserrat-latin-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/fonts.css?v=2">
<link rel="stylesheet" href="/assets/app.css?v=40">
</head>
<body>
<header class="top"><div class="top-in">
<a class="back" href="${homeHref}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg><span>${esc(L.home)}</span></a>
<a class="brand" href="${homeHref}" aria-label="Sabai"><img class="brand-logo" src="/assets/logo.svg?v=3" alt=""><img src="/assets/wordmark.png?v=2" alt="Sabai" style="height:19px"></a>
<a class="lang" href="${esc(otherHref)}">${esc(L.other)}</a>
</div></header>
<main>${body}</main>
</body>
</html>`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400');
  res.status(s ? 200 : 404).send(html);
};
