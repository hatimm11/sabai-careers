// Invite link: /i/<code>  (rewritten to /api/i?code=<code>)
// A page of its own so WhatsApp and other apps show the friends' invite preview;
// visitors go straight on to the site with the code, which then applies the friend's discount.
const SITE = 'https://sabai.pink';
const T = {
  ar: { dir: 'rtl', title: 'دعوة من صديقتك إلى ساباي', desc: 'خصم 10٪ على أول جلسة في ساباي مع كود الدعوة {c}. مساج وعناية منزلية للسيدات بأخصائيات معتمدات.',
        alt: 'أربع صديقات يضحكن بأرواب وردية حريرية، مع شعار ساباي', go: 'متابعة إلى ساباي' },
  en: { dir: 'ltr', title: 'An invite to Sabai from your friend', desc: '10% off your first Sabai session with invite code {c}. In-home massage and care for women by certified therapists.',
        alt: 'Four friends laughing in pink satin robes, with the Sabai logo', go: 'Continue to Sabai' }
};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = (req, res) => {
  const code = String(req.query.code || '').toUpperCase();
  const ok = /^[A-Z2-9]{6}$/.test(code);
  const lang = req.query.lang === 'en' ? 'en' : 'ar', L = T[lang];
  const dest = (lang === 'en' ? '/en' : '/') + (ok ? '?r=' + code : '');
  const self = SITE + '/i/' + (ok ? code : '') + (lang === 'en' ? '?lang=en' : '');
  const desc = ok ? L.desc.replace('{c}', code) : L.desc.replace(/ ?(مع كود الدعوة|with invite code) \{c\}/, '');
  const img = SITE + '/assets/og-invite.jpg?v=1';
  const html = `<!doctype html>
<html lang="${lang}" dir="${L.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(L.title)}</title>
<meta name="robots" content="noindex">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Sabai">
<meta property="og:url" content="${esc(self)}">
<meta property="og:title" content="${esc(L.title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(L.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(L.title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${img}">
<link rel="icon" type="image/png" href="/assets/favicon.png?v=3">
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;background:#F1E8FB;color:#241A40}a{color:#6A3FD6}</style>
<script>location.replace(${JSON.stringify(dest)});</script>
</head>
<body><a href="${esc(dest)}">${esc(L.go)}</a></body>
</html>`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=86400');
  res.status(200).send(html);
};
