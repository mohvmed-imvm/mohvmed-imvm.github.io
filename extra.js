(() => {
/* ترجمة الأجزاء الجديدة */
const items = [...document.querySelectorAll('[data-en]')].map(el => ({ el, ar: el.textContent }));
function translateExtra() {
  const en = document.documentElement.lang === 'en';
  items.forEach(i => { i.el.textContent = en ? i.el.dataset.en : i.ar; });
}
new MutationObserver(translateExtra).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
translateExtra();
/* سلة الطلب: بتفتح لما العميل يدوس اطلب على أي قالب */
// تفاصيل الأوردر بقت في ضهر الكارت: الكارت بيلف بدل ما تطلع نافذة
const dlg = document.createElement('div');
dlg.className = 'cart cart-back';
let host = null;
const flipCss = document.createElement('style');
flipCss.textContent = `.template-card.flipped,.template-card.turning{transform:none;transition:none!important}
.template-card.turning{will-change:transform;backface-visibility:hidden}
.template-card.flipped{transform:none!important}
.template-card.flipped>:not(.cart-back){display:none!important}
.cart.cart-back{display:flex;flex-direction:column;position:static;box-sizing:border-box;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;border-radius:0;background:transparent}
.cart-back .c-body{flex:1;min-height:0;max-height:none;overflow-y:auto}
.cart-back .cart-close{flex:none;display:flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:0;background:transparent;color:var(--text)}
.cart-back .c-body{overscroll-behavior:contain}
body.cart-open .wa-float{display:none}
.stepper button{display:inline-flex;align-items:center;justify-content:center;padding:0}
html[dir=ltr] .cart-back .cart-close{order:-1}`;
document.head.append(flipCss);

// لفة ناعمة: نص لفة، نغيّر الوش، ونكمّل
function turn(card, swap, done) {
  const at = (d, s) => ({ transform: `perspective(1400px) rotateY(${d}deg) scale(${s})` });
  if (!card.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { swap(); if (done) done(); return; }
  card.classList.add('turning');
  const out = card.animate([at(0, 1), at(90, .94)], { duration: 320, easing: 'cubic-bezier(.45,0,.9,.6)', fill: 'forwards' });
  out.onfinish = () => {
    swap();
    // فريم واحد عشان المتصفح يرسم الضهر قبل ما يكمّل اللفة
    requestAnimationFrame(() => {
      const back = card.animate([at(-90, .94), at(0, 1)], { duration: 420, easing: 'cubic-bezier(.15,.6,.25,1)', fill: 'backwards' });
      out.cancel();
      back.onfinish = () => { card.classList.remove('turning'); if (done) done(); };
    });
  };
}
function unflip() {
  if (host) { host.classList.remove('flipped'); host.style.height = ''; }
  dlg.remove(); host = null; dlg.open = false;
  document.body.classList.remove('cart-open');
}
function flipTo(card) {
  if (host === card) return;
  unflip(); // كارت واحد بس يبقى مقلوب
  host = card; dlg.open = true;
  // الكارت بيفضل بنفس طوله عشان الصفحة ما تنطّش
  // طول الكارت على قد الشاشة تحت الهيدر، والسكرول جواه
  const headH = document.querySelector('.header')?.offsetHeight || 0;
  const h = Math.min(680, innerHeight - headH - 28);
  turn(card, () => {
    if (host !== card) return;
    card.style.height = h + 'px';
    card.classList.add('flipped'); card.append(dlg);
  }, () => {
    if (host !== card) return;
    scrollTo({ top: card.getBoundingClientRect().top + scrollY - headH - 14, behavior: 'smooth' });
    // تلميح إن فيه سكرول: ننزل شوية ونطلع
    const body = dlg.querySelector('.c-body');
    setTimeout(() => {
      if (host !== card || body.scrollHeight <= body.clientHeight + 10) return;
      body.scrollTo({ top: 80, behavior: 'smooth' });
      setTimeout(() => body.scrollTo({ top: 0, behavior: 'smooth' }), 700);
    }, 500);
  });
  document.body.classList.add('cart-open');
}
dlg.close = () => { const card = host; if (card) turn(card, () => { if (host === card) unflip(); }); };

const toNumber = text => Number(String(text)
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  .replace(/[^\d]/g, ''));

/* معلومات كل ديزاين: بتتقري من وصفه في script.js (أو من freePhotos / passwordIncluded لو كتبتهم) */
function designInfo(text) {
  const list = (typeof templates !== 'undefined' ? templates : [])
    .filter(t => [t.ar.title, t.en.title].some(n => n && text.includes(n)))
    .sort((a, b) => b.en.title.length - a.en.title.length);
  const d = list[0] ? list[0].ar.description : '';
  const m = d.match(/(\d+)\s*صور/);
  const item = list[0] || {};
  return {
    free: item.freePhotos ?? (m ? Number(m[1]) : null),
    pass: item.passwordIncluded ?? d.includes('باسوورد')
  };
}

/* ===== أشكال كود QR ===== */
// الكلام اللي بيظهر فوق الأشكال: عدّله براحتك [عربي, إنجليزي]
const QR_IDEAS = ['عشان الهدية تكون مفاجأة مينفعش تكون متوقعه، اطبع الـ QR على ورقة أو ستيكر والزقه على الهدية، وخلي صاحبها يعمله Scan بنفسه عشان يفتح السايت اللي عملتهوله، أو ابعتهوله في مسدج وخليه يفتحه بنفسه.',
  'The code can open your gift, your photos or a surprise message. Print it on a card, frame or gift box.'];
const QR_NAMES = [['فيونكة', 'Bow'], ['قلوب', 'Hearts'], ['ناعم', 'Soft'], ['برواز بينك', 'Pink frame'], ['أساميكم', 'Your names'], ['أساميكم بقلوب', 'Names & hearts']];
let qrPick = null;
// الأشكال: لون الكود، الخلفية، شكل النقط، الرسمة اللي في النص
const STYLES = [
  { fg:'#b8244e', bg:'#ffffff', dot:'circle', icon:'bow' },
  { fg:'#b4224c', bg:'#fff0f7', dot:'heart', icon:'heart' },
  { fg:'#a43252', bg:'#ffffff', dot:'round', icon:'bow' },
  { fg:'#c02652', bg:'#ffffff', dot:'circle', icon:'heart', frame:'#eda0b6' },
  // الاسم جوه الكود
  { fg:'#b8244e', bg:'#ffffff', dot:'circle', icon:'names' },
  { fg:'#b4224c', bg:'#fff0f7', dot:'heart', icon:'names' }
];

function heart(x, cx, cy, s) {
  x.beginPath();
  x.moveTo(cx, cy + s * .5);
  x.bezierCurveTo(cx - s * .75, cy, cx - s * .5, cy - s * .65, cx, cy - s * .22);
  x.bezierCurveTo(cx + s * .5, cy - s * .65, cx + s * .75, cy, cx, cy + s * .5);
  x.fill();
}
function bow(x, cx, cy, s) {
  x.lineJoin = 'round'; x.lineWidth = s * .06;
  x.fillStyle = '#e886a2'; x.strokeStyle = '#b4224c';
  const shape = pts => {
    x.beginPath(); x.moveTo(cx + pts[0] * s, cy + pts[1] * s);
    for (let i = 2; i < pts.length; i += 6)
      x.bezierCurveTo(...pts.slice(i, i + 6).map((v, k) => (k % 2 ? cy : cx) + v * s));
    x.closePath(); x.fill(); x.stroke();
  };
  for (const d of [-1, 1]) {
    shape([0,0, d*.1,.15, d*.15,.3, d*.34,.45, d*.3,.34, d*.24,.36, d*.2,.46, d*.1,.3, 0,.15, 0,0]);
    shape([0,0, d*.2,-.35, d*.55,-.4, d*.5,0, d*.55,.3, d*.2,.25, 0,0]);
  }
  x.beginPath(); x.arc(cx, cy, s * .12, 0, 7); x.fill(); x.stroke();
}
function box(x, l, t, w, h, r, color) {
  x.fillStyle = color; x.beginPath();
  x.moveTo(l + r, t);
  x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r);
  x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r);
  x.fill();
}

function draw(qr, st, name) {
  const n = qr.getModuleCount();
  const inside = st.icon === 'names';
  if (inside) var lines = name.split(/\s*(&)\s*/).filter(Boolean);
  const W = 1120, H = name && !inside ? 1270 : 1120;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = st.frame || st.bg; x.fillRect(0, 0, W, H);
  if (st.frame) box(x, 30, 30, W - 60, H - 60, 60, st.bg);
  const size = 920, off = 100, m = size / n, mid = W / 2;
  const eye = (r, k) => (r < 7 && (k < 7 || k >= n - 7)) || (r >= n - 7 && k < 7);
  x.fillStyle = st.fg;
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) {
    if (!qr.isDark(r, k) || eye(r, k)) continue;
    const cx = off + (k + .5) * m, cy = off + (r + .5) * m;
    if (st.dot === 'heart') heart(x, cx, cy, m * 1.15);
    else if (st.dot === 'round') box(x, cx - m * .48, cy - m * .48, m * .96, m * .96, m * .3, st.fg);
    else { x.beginPath(); x.arc(cx, cy, m * .47, 0, 7); x.fill(); }
  }
  // المربعات الكبيرة في ٣ أركان
  for (const [r, k] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
    const l = off + k * m, t = off + r * m;
    box(x, l, t, 7 * m, 7 * m, 2 * m, st.fg);
    box(x, l + m, t + m, 5 * m, 5 * m, 1.3 * m, st.bg);
    box(x, l + 2 * m, t + 2 * m, 3 * m, 3 * m, m, st.fg);
  }
  const mc = off + size / 2;
  if (inside) {
    // مساحة صغيرة في النص عشان الكود يفضل يتقرا
    box(x, mc - 200, mc - 145, 400, 290, 50, st.bg);
    x.fillStyle = st.fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    const step = Math.min(88, 260 / lines.length);
    lines.forEach((t, i) => {
      x.font = 'bold ' + (t === '&' ? step * .8 : step * .9) + 'px Tahoma, sans-serif';
      x.fillStyle = t === '&' ? '#e886a2' : st.fg;
      x.fillText(t, mc, mc + (i - (lines.length - 1) / 2) * step, 360);
    });
    return c.toDataURL('image/png');
  }
  x.beginPath(); x.arc(mc, mc, 115, 0, 7); x.fillStyle = st.bg; x.fill();
  if (st.icon === 'bow') bow(x, mc, mc - 8, 195);
  else { x.fillStyle = '#e886a2'; heart(x, mc, mc, 170); }
  if (name) {
    x.fillStyle = st.fg; x.textAlign = 'center'; x.direction = 'rtl';
    x.font = 'bold 72px Tahoma, sans-serif';
    x.fillText(name, mid, 1140, 940);
  }
  return c.toDataURL('image/png');
}


let samples;
function loadSamples() {
  samples = samples || new Promise((done, fail) => {
    const sc = document.createElement('script');
    sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    sc.onload = () => {
      const qr = new QRCode(document.createElement('div'), { text: location.href.split('#')[0], correctLevel: QRCode.CorrectLevel.H })._oQRCode;
      done(STYLES.map(st => draw(qr, st, st.icon === 'names' ? 'Ahmed&Sara' : '')));
    };
    sc.onerror = () => { samples = null; sc.remove(); fail(); };
    document.head.append(sc);
  });
  return samples;
}

const css = document.createElement('style');
css.textContent = `.qr-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
.qr-grid button{padding:4px;background:none;border:2px solid var(--line);border-radius:10px;color:var(--text);font:inherit;font-size:11px;cursor:pointer}
.qr-grid button[aria-pressed=true]{border-color:var(--pink)}
.qr-grid img{display:block;width:100%;border-radius:6px;margin-bottom:4px}
.qr-see{margin-top:8px;padding:6px 12px;background:none;border:1px solid var(--pink);border-radius:20px;color:var(--pink);font:inherit;cursor:pointer}
.qr-glow{margin-top:14px;padding:12px 28px;border:0;border-radius:30px;font:inherit;font-weight:700;color:#0c131c;cursor:pointer;background:#eda0b6;animation:qrPulse 1.6s ease-in-out infinite}
@keyframes qrPulse{0%,100%{box-shadow:0 0 0 #eda0b6;filter:brightness(.8)}50%{box-shadow:0 0 22px #eda0b6;filter:brightness(1.1)}}
@media (prefers-reduced-motion:reduce){.qr-glow{animation:none}}`;
document.head.append(css);
const qrDlg = document.createElement('dialog');
qrDlg.className = 'cart';
document.body.append(qrDlg);

function openQr(t, picked) {
  qrDlg.innerHTML = `<header class="c-head"><h3>${t('شوف شكل الكود اللي هتعمله', 'Choose your QR style')}</h3>
    <button type="button" class="cart-close" aria-label="${t('إغلاق', 'Close')}">✕</button></header>
    <div class="c-body"><p>${t(...QR_IDEAS)}</p><div class="qr-grid">${t('بيحمّل…', 'Loading…')}</div></div>
    ${picked ? '' : `<footer class="c-foot"><button type="button" class="btn btn-primary qr-go">${t('اعمل كود QR', 'Make a QR code')}</button></footer>`}`;
  qrDlg.onclick = e => {
    if (e.target === qrDlg || e.target.closest('.cart-close')) return qrDlg.close();
    if (e.target.closest('.qr-go')) {
      qrDlg.close();
      return document.getElementById('templates').scrollIntoView({ behavior: 'smooth' });
    }
    const b = picked && e.target.closest('[data-n]');
    if (b) { qrPick = Number(b.dataset.n); qrDlg.close(); picked(); }
  };
  qrDlg.showModal();
  const grid = qrDlg.querySelector('.qr-grid');
  loadSamples().then(list => {
    grid.innerHTML = list.map((src, i) =>
      `<button type="button" data-n="${i}" aria-pressed="${qrPick === i}"><img src="${src}" alt="">${i + 1}. ${t(...QR_NAMES[i])}</button>`).join('');
  }).catch(() => { grid.textContent = t('الصور ماحملتش، اقفل وجرب تاني', 'Could not load, close and retry'); });
}

/* تنبيه تسجيل الدخول جوه السلة */
function hintAccount(t) {
  const box = dlg.querySelector('#cAcct');
  if (!box) return;
  const u = window.fourU;
  if (!u) { box.hidden = true; return; }
  box.textContent = '';
  if (u.user()) {
    box.textContent = t('الأوردر هيتسجل في أوردراتك تلقائي ✓', 'Your order will be saved to My Orders ✓');
  } else {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'acct-open';
    b.textContent = t('سجّل دخول', 'Log in');
    box.append(t('عايز الأوردر يظهر في أوردراتك؟', 'Want this order in My Orders?'), b);
  }
  box.hidden = false;
}
window.addEventListener('fouru-auth', () => {
  if (dlg.open) hintAccount((ar, eng) => (document.documentElement.lang === 'en' ? eng : ar));
});

/* ===== أمثلة صورة اللينك ===== */
// عندك صور حقيقية؟ ارفعها جنب الموقع واكتب أساميها هنا، مثلًا ['link1.jpg', 'link2.jpg']
const LINK_IMAGES = ['link1.jpg', 'link2.jpg', 'link3.jpg' , 'link4.jpg', 'link5.jpg', 'link6.jpg'];
const LINK_SAMPLES = [
  { icon: '♡', ar: 'هدية ليكي ♡', en: 'A gift for you ♡', bg: 'linear-gradient(135deg,#eda0b6,#f2baca)' },
  { icon: '✦', ar: 'Ahmed & Sara', en: 'Ahmed & Sara', bg: 'linear-gradient(135deg,#1f2f45,#554fa8)' },
  { icon: '❀', ar: 'كل سنة وانت طيب', en: 'Happy birthday', bg: 'linear-gradient(135deg,#edccb2,#f0aec1)' }
];
const linkCss = document.createElement('style');
linkCss.textContent = `.lk{margin-top:12px;padding:6px;border-radius:14px;background:#dcf8c6;color:#111111;text-align:start}
.lk-img{display:flex;align-items:center;justify-content:center;height:130px;border-radius:10px;color:#ffffff;font-size:54px;text-shadow:0 2px 8px rgba(0,0,0,.25)}
.lk-txt{padding:8px 6px 4px;line-height:1.6}
.lk-txt b{display:block;font-size:14px}
.lk-txt small{display:block;color:#666677;font-size:11px;direction:ltr;text-align:start}
.lk-pic{display:block;width:100%;margin-top:12px;border-radius:14px}`;
document.head.append(linkCss);
const linkDlg = document.createElement('dialog');
linkDlg.className = 'cart';
document.body.append(linkDlg);

function openLink(t) {
  const list = LINK_IMAGES.length
    ? LINK_IMAGES.map(src => `<img class="lk-pic" src="${src}" alt="">`).join('')
    : LINK_SAMPLES.map(s => `<div class="lk"><div class="lk-img" style="background:${s.bg}">${s.icon}</div>
        <div class="lk-txt"><b>${t(s.ar, s.en)}</b><small>your-gift-link.com</small></div></div>`).join('');
  linkDlg.innerHTML = `<header class="c-head"><h3>${t('صورة للينك', 'Link preview image')}</h3>
    <button type="button" class="cart-close" aria-label="${t('إغلاق', 'Close')}">✕</button></header>
    <div class="c-body"><p>${t('دي الصورة اللي بتظهر مع اللينك لما تبعته على واتساب او انستجرام.', 'This is the picture shown with your link when you send it on WhatsApp.')}</p>${list}</div>`;
  linkDlg.onclick = e => { if (e.target === linkDlg || e.target.closest('.cart-close')) linkDlg.close(); };
  linkDlg.showModal();
}

function openCart(title, base, card) {
  const en = document.documentElement.lang === 'en';
  const t = (ar, eng) => (en ? eng : ar);
  const cur = t(' ج.م', ' EGP');
  const { free, pass } = designInfo(title);
  const row = (id, label, price, on) =>
    `<label class="c-row"><span>${label}</span>${price ? `<em>${price}</em>` : ''}<input type="checkbox" id="${id}" ${on ? 'checked' : ''}></label>`;

  dlg.innerHTML = `
    <header class="c-head">
      <div><h3></h3><small>${t('السعر يبدأ من', 'Starts from')} ${base}${cur}</small></div>
      <button type="button" class="cart-close" aria-label="${t('رجوع', 'Back')}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
    </header>
    <div class="c-body">
      ${free === null ? '' : `<div class="c-row">
        <div><span>${t('عدد الصور', 'Photos')}</span><small>${t(`فيه ${free} مجانًا، والزيادة بـ 15 للصورة`, `${free} included, then 15 each`)}</small></div>
        <div class="stepper"><button type="button" data-step="-1"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><output id="cPhotos">${free}</output><button type="button" data-step="1"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>
      </div>`}
      ${row('cSong', t('أغنية', 'Song'), '', true)}
      ${row('cPass', t('باسوورد', 'Password'), pass ? t('مجاني', 'Free') : '+50')}
      ${row('cVideo', t('فيديو', 'Video'), '+40')}
      ${row('cLink', t('صورة للينك', 'Link preview image'), '+20')}
      <button type="button" class="qr-see link-see">${t('شوف شكل صورة اللينك', 'See link preview examples')}</button>
      ${row('cQr', t('كود QR', 'QR code'), '+40')}
      <small id="cQrPick"></small>
      <button type="button" class="qr-see">${t('شوف شكل كود QR', 'See QR styles')}</button>
      <div class="acct-hint" id="cAcct" hidden></div>
      <textarea id="cNotes" rows="2" placeholder="${t('أي ملاحظة تانية؟', 'Any notes?')}"></textarea>
    </div>
    <footer class="c-foot">
      <div class="c-total"><span>${t('الإجمالي', 'Total')}</span><strong id="cTotal"></strong></div>
      <button type="button" class="btn btn-primary" id="cSend">${t('أكّد الأوردر', 'Send order on WhatsApp')}</button>
    </footer>`;
  dlg.querySelector('h3').textContent = title;

  const $ = id => dlg.querySelector('#' + id);
  const photos = () => (free === null ? 0 : Number($('cPhotos').textContent));
  const extra = () => Math.max(0, photos() - (free || 0));
  const paid = [['cPass', pass ? 0 : 50, t('باسوورد', 'Password')], ['cVideo', 40, t('فيديو', 'Video')], ['cLink', 20, t('صورة للينك', 'Link preview image')], ['cQr', 40, t('كود QR', 'QR code')]];
  const total = () => paid.reduce((sum, [id, p]) => sum + ($(id).checked ? p : 0), base + extra() * 15);
  const money = () => total() + cur;
  const update = () => { $('cTotal').textContent = money(); };

  hintAccount(t);
  qrPick = null;
  const qrLabel = () => `${t('شكل', 'style')} ${qrPick + 1} - ${t(...QR_NAMES[qrPick])}`;
  const picked = () => {
    $('cQr').checked = true;
    $('cQrPick').textContent = t('اخترت: ', 'Selected: ') + qrLabel();
    update();
  };
  dlg.oninput = e => {
    if (e.target.id === 'cQr') {
      if (e.target.checked) openQr(t, picked);
      else { qrPick = null; $('cQrPick').textContent = ''; }
    }
    update();
  };
  dlg.onclick = e => {
    e.stopPropagation(); // عشان الكارت نفسه ما يتأثرش
    if (e.target.closest('.cart-close')) return dlg.close();
    if (e.target.closest('.acct-open')) return window.fourU && window.fourU.open();
    if (e.target.closest('.link-see')) return openLink(t);
    if (e.target.closest('.qr-see')) return openQr(t, picked);
    const step = e.target.closest('[data-step]')?.dataset.step;
    if (step) {
      $('cPhotos').textContent = Math.min(40, Math.max(0, photos() + Number(step)));
      update();
    }
    if (e.target.id === 'cSend') {
      const yes = v => (v ? t('أيوه', 'Yes') : t('لأ', 'No'));
      const lines = [title,
        free === null ? '' : `${t('الصور', 'Photos')}: ${photos()}${extra() ? ` (${t('زيادة', 'extra')}: ${extra()})` : ''}`,
        `${t('أغنية', 'Song')}: ${yes($('cSong').checked)}`,
        ...paid.filter(([id]) => $(id).checked).map(([id, p, name]) => (id === 'cQr' && qrPick !== null ? `${name}: ${qrLabel()}` : name) + (p ? ` (+${p})` : '')),
        $('cNotes').value.trim() ? `${t('ملاحظات', 'Notes')}: ${$('cNotes').value.trim()}` : '',
        `${t('الإجمالي', 'Total')}: ${money()}`];
      const text = lines.filter(Boolean).join('\n');
      // رقم الطلب بيتكتب في أول الرسالة وبيتسجل في الجدول، لأي عميل (عنده حساب أو لأ)
      const code = window.fourU && window.fourU.newCode ? window.fourU.newCode() : '';
      if (window.fourU) window.fourU.save(text, total(), code);
      openWhatsApp((code ? `${t('رقم الطلب', 'Order ID')}: ${code}\n` : '') + text);
    }
  };
  update();
  flipTo(card);
}

document.querySelector('.qr-glow')?.addEventListener('click', () => {
  const en = document.documentElement.lang === 'en';
  qrPick = null;
  openQr((ar, eng) => (en ? eng : ar));
});

document.addEventListener('click', e => {
  const link = e.target.closest('.card-btn-order, .pm-order');
  if (!link) return;
  const box = link.classList.contains('pm-order') ? link.closest('.pm-sheet') : link.closest('.template-card');
  const price = box && box.querySelector(link.classList.contains('pm-order') ? '.pm-price strong' : '.card-price strong');
  const base = price ? toNumber(price.textContent) : 0;
  if (!base) return; // لو القالب من غير سعر يفتح واتساب عادي
  const title = new URL(link.href).searchParams.get('text');
  let card = link.closest('.template-card');
  if (!card) {
    // الطلب من نافذة المعاينة: نقفلها ونلف كارت نفس التصميم
    const same = [...document.querySelectorAll('.card-btn-order')].find(a => new URL(a.href).searchParams.get('text') === title);
    card = same && same.closest('.template-card');
    if (!card) return; // مش لاقيين الكارت: يفتح واتساب عادي
    document.querySelector('.pm-close')?.click();
  }
  e.preventDefault();
  e.stopPropagation();
  openCart(title, base, card);
}, true);
})();

/* ===== الموبايل: اللينكات بتتلاشى من الطرف اللي فيه باقي + حركة تلميح مرة واحدة ===== */
(() => {
  const nav = document.querySelector('.header .nav');
  if (!nav) return;
  const css = document.createElement('style');
  css.textContent = `@media (max-width:620px){
.header .nav.more-rtl{-webkit-mask-image:linear-gradient(to right,transparent,#000000 44px);mask-image:linear-gradient(to right,transparent,#000000 44px)}
.header .nav.more-ltr{-webkit-mask-image:linear-gradient(to left,transparent,#000000 44px);mask-image:linear-gradient(to left,transparent,#000000 44px)}}`;
  document.head.append(css);
  const check = () => {
    const last = nav.lastElementChild.getBoundingClientRect();
    const box = nav.getBoundingClientRect();
    const rtl = getComputedStyle(nav).direction === 'rtl';
    const more = rtl ? last.left < box.left - 4 : last.right > box.right + 4;
    nav.classList.toggle('more-rtl', more && rtl);
    nav.classList.toggle('more-ltr', more && !rtl);
    return more;
  };
  nav.addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check);
  new MutationObserver(() => setTimeout(check)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  addEventListener('load', () => {
    if (!check()) return;
    // الناف بار بتتحرك حركة صغيرة مرة واحدة عشان العميل يفهم إنها بتتسحب
    try { if (sessionStorage.getItem('4u-nav-hint')) return; sessionStorage.setItem('4u-nav-hint', '1'); } catch (e) {}
    const dir = getComputedStyle(nav).direction === 'rtl' ? -1 : 1;
    setTimeout(() => {
      nav.scrollBy({ left: dir * 70, behavior: 'smooth' });
      setTimeout(() => nav.scrollBy({ left: dir * -70, behavior: 'smooth' }), 800);
    }, 900);
  });
  check();
})();
