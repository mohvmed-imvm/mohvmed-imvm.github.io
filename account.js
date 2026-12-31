/* حساب العميل + صفحة أوردراتي - 4U celebrations */
(() => {
  const SB_URL = 'https://dgnigcvomzhpdfzccbem.supabase.co';
  const SB_KEY = 'sb_publishable_T74_kXAmaMD9sv08ux4yFA_lM90nzpr';
  const isEn = () => document.documentElement.lang === 'en';
  const t = (ar, en) => (isEn() ? en : ar);
  const onOrdersPage = () => !!document.getElementById('myOrders');
  // أيقونة هدية بخط واحد ولون واحد (بتاخد لون الموقع)
  const gift = size => {
    const s = document.createElement('span'); s.className = 'gi';
    s.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8"/><path d="M12 8C10.5 4 6 4 7 7c.6 1.8 3.5 1 5 1Zm0 0c1.5-4 6-4 5-1-.6 1.8-3.5 1-5 1Z"/></svg>`;
    return s;
  };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  let db = null, user = null, token = null, orders = null, loadError = false, ready = false;

  const css = document.createElement('style');
  css.textContent = `
.header-actions{display:flex;gap:8px;align-items:center}
.login-cta,.orders-cta{gap:8px;padding:12px 22px;font-size:14px;font-weight:800;font-family:inherit;cursor:pointer;white-space:nowrap}
.login-cta{min-width:160px}
.orders-cta{background:transparent}
.login-cta svg,.orders-cta svg{flex:none}
@media (max-width:620px){.login-cta,.orders-cta{min-width:0;padding:9px 12px;font-size:12px}.header-actions{gap:6px}}
@media (max-width:430px){.login-cta svg,.orders-cta svg{display:none}}
.acct{width:min(380px,calc(100% - 32px))}
.acct input{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:13px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--text);font:inherit;font-size:16px}
.acct input:focus{outline:none;border-color:var(--pink)}
.a-note{margin-bottom:14px;padding:11px 13px;border-radius:12px;border:1px solid var(--pink);background:rgba(237,160,182,.1);font-size:13px;line-height:1.7}
.a-field{position:relative;margin-top:14px}
.a-field label{display:block;font-size:12px;color:var(--muted)}
.a-field.bad input{border-color:#ff7a7a}
.a-wrap{position:relative;margin-top:6px}
.a-wrap input{margin-top:0}
.a-field.pw input{padding-right:46px}
.a-eye{position:absolute;right:6px;left:auto;top:50%;transform:translateY(-50%);width:38px;height:38px;border:0;background:none;color:var(--muted);font-size:17px;cursor:pointer}
.f-err{margin-top:6px;color:#ff7a7a;font-size:12px;line-height:1.7}
.f-err button{margin-inline-start:4px;padding:0;border:0;background:none;color:var(--pink);font:inherit;font-weight:700;text-decoration:underline;cursor:pointer}
.a-fail{margin-top:14px;padding:10px 12px;border-radius:12px;border:1px solid #ff7a7a;background:rgba(255,122,122,.1);color:#ff7a7a;font-size:13px;line-height:1.7}
.a-fail button{padding:0;border:0;background:none;color:var(--pink);font:inherit;font-weight:700;text-decoration:underline;cursor:pointer}
.a-hint{margin-top:6px;font-size:12px;color:var(--muted)}
.a-toast{position:fixed;z-index:1200;bottom:24px;inset-inline:16px;max-width:360px;margin-inline:auto;padding:13px 16px;border-radius:14px;background:var(--bg2);border:1px solid var(--pink);color:var(--text);text-align:center;font-size:14px;box-shadow:0 12px 40px rgba(0,0,0,.35)}
.acct .tabs{display:flex;gap:8px}
.acct .tabs button{flex:1;padding:10px;border-radius:10px;border:1px solid var(--line);background:none;color:var(--text);font:inherit;cursor:pointer}
.acct .tabs button[aria-pressed=true]{border-color:var(--pink);color:var(--pink)}
.acct .go{width:100%;margin-top:12px}
.acct .skip{display:block;margin:10px auto 0;background:none;border:0;color:var(--muted);font:inherit;text-decoration:underline;cursor:pointer}
.acct-hint{margin-top:10px;font-size:13px;color:var(--muted)}
.acct-hint button{margin-inline-start:6px;background:none;border:0;color:var(--pink);font:inherit;text-decoration:underline;cursor:pointer}
/* صفحة أوردراتي */
.o-hello{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:16px}
.o-hello h2{margin:0;font-size:20px}
.o-hello small{display:block;margin-top:4px;color:var(--muted);direction:ltr;text-align:start;overflow-wrap:anywhere}
.o-link{background:none;border:0;color:var(--pink);font:inherit;text-decoration:underline;cursor:pointer;flex:none}
.o-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px}
.o-stat{padding:14px 8px;text-align:center;border:1px solid var(--line);border-radius:16px;background:var(--card)}
.o-stat strong{display:block;font-size:24px;color:var(--pink)}
.o-stat span{font-size:12px;color:var(--muted)}
.o-btn{display:inline-block;padding:13px 28px;border:0;border-radius:30px;background:var(--pink);color:#141d29;font:inherit;font-weight:800;text-decoration:none;cursor:pointer}
.o-empty{padding:40px 20px;text-align:center;border:1px dashed var(--line);border-radius:22px;background:var(--card)}
.gi{display:inline-block;vertical-align:-3px;margin-inline-end:6px;color:var(--pink)}
.o-ico .gi{margin:0;vertical-align:0}
.o-ico{font-size:52px;line-height:1.2}
.o-empty h2{margin:10px 0 6px;font-size:20px}
.o-empty p{margin:0 0 18px;color:var(--muted);line-height:1.8}
.o-row{margin-top:14px;padding:18px;border:1px solid var(--line);border-radius:20px;background:var(--card)}
.o-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.o-name{font-weight:800;font-size:16px}
.o-date{margin-top:3px;font-size:12px;color:var(--muted)}
.o-badge{flex:none;padding:4px 12px;border-radius:20px;border:1px solid var(--pink);color:var(--pink);font-size:12px;font-weight:700}
.o-badge.done{border-color:#4cd18a;color:#4cd18a}
.o-badge.bad{border-color:#ff7a7a;color:#ff7a7a}
.o-steps{display:flex;margin:18px 0 8px}
.o-st{flex:1;position:relative;text-align:center;font-size:11px;color:var(--muted)}
.o-st i{position:relative;z-index:1;display:block;width:24px;height:24px;margin:0 auto 6px;border-radius:50%;border:2px solid var(--line);background:var(--bg2);font-style:normal;font-size:12px;line-height:20px}
.o-st+.o-st::before{content:'';position:absolute;top:11px;inset-inline-start:-50%;width:100%;height:2px;background:var(--line)}
.o-st.done,.o-st.active{color:var(--text)}
.o-st.done i{background:var(--pink);border-color:var(--pink);color:#141d29}
.o-st.active i{border-color:var(--pink);animation:oPulse 1.4s ease-in-out infinite}
.o-st.done::before,.o-st.active::before{background:var(--pink)}
@keyframes oPulse{50%{box-shadow:0 0 0 6px rgba(237,160,182,.25)}}
@media (prefers-reduced-motion:reduce){.o-st.active i{animation:none}}
.o-done{margin-top:14px;padding:14px;border-radius:14px;border:1px solid #4cd18a;background:rgba(76,209,138,.08)}
.o-done h4{margin:0 0 8px;font-size:15px}
.o-done .rw{display:flex;justify-content:space-between;gap:10px;padding:4px 0;font-size:14px}
.o-done .rw span{color:var(--muted)}
.o-done .acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.o-done .o-btn{padding:10px 20px;font-size:14px}
.o-done .o-ghost{padding:10px 18px;border:1px solid var(--line);border-radius:30px;background:none;color:var(--text);font:inherit;font-size:14px;cursor:pointer}
.ac-field{margin-bottom:12px;padding:12px 16px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.ac-field span{display:block;font-size:12px;color:var(--muted)}
.ac-value{margin-top:4px;font-weight:800;text-align:start;overflow-wrap:anywhere}
html[dir=rtl] .ac-value[dir=ltr]{text-align:right}
.ac-main{display:block;text-align:center;margin-top:18px}
.ac-out{display:block;width:100%;margin-top:48px;padding:13px;border:0;border-radius:30px;background:#e5484d;color:#ffffff;font:inherit;font-weight:800;cursor:pointer}
.o-badge.wait{border-color:#ffd166;color:#ffd166}
.o-st{font-size:10px}
.o-st.done i{background:var(--bg2);border-color:#4cd18a;color:#4cd18a}
.o-st.done::before,.o-st.active::before{background:#4cd18a}
.o-st.active i{background:var(--bg2);border-color:#ffd166;color:#ffd166;animation:oRing 1.4s ease-in-out infinite}
.o-st.stop i{background:var(--bg2);border-color:#ff7a7a;color:#ff7a7a}
.o-st.stop::before{background:#ff7a7a}
@keyframes oRing{50%{box-shadow:0 0 0 6px rgba(255,209,102,.28)}}
body.light-mode .o-st.active i{border-color:#a35c26;color:#703f1a}
.o-steps{padding:8px 0 2px;overflow:visible}
.o-st{min-width:0;line-height:1.5}
.o-st i{box-sizing:border-box;width:26px;height:26px;line-height:22px;z-index:2}
.o-st.active i{box-shadow:none;animation:none}
.o-st.active i::after{content:'';position:absolute;inset:-7px;border:5px solid rgba(255,209,102,.3);border-radius:50%;animation:oRingSoft 1.4s ease-in-out infinite;pointer-events:none}
@keyframes oRingSoft{0%,100%{opacity:.25;transform:scale(.9)}50%{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.o-st.active i::after{animation:none}}
.o-st+.o-st::before{top:12px;inset-inline-start:calc(-50% + 15px);width:calc(100% - 30px)}
body.light-mode .o-badge.wait{border-color:#703f1a;color:#703f1a}
body.light-mode .o-badge.done{border-color:#14803f;color:#14803f}
.o-cancel{display:block;width:100%;margin-top:14px;padding:11px;border:0;border-radius:30px;background:#e5484d;color:#ffffff;font:inherit;font-weight:800;cursor:pointer}
.o-det{margin-top:10px;padding-top:10px;border-top:1px solid var(--line);white-space:pre-line;line-height:1.8;font-size:14px;color:var(--muted)}
.o-total{margin-top:10px;font-weight:800}
.o-msg{padding:20px;text-align:center;color:var(--muted)}
/* رسالة جاري التجهيز */
.o-banner{position:fixed;z-index:900;top:86px;inset-inline:12px;max-width:420px;margin-inline:auto;padding:14px 16px;border-radius:16px;border:1px solid var(--pink);background:var(--bg2);color:var(--text);box-shadow:0 12px 40px rgba(0,0,0,.3);font-size:14px;line-height:1.6;touch-action:pan-y;cursor:grab;user-select:none;animation:oNudge 2.6s ease-in-out .7s}
.o-banner>div{padding-left:30px}
.o-banner b{display:block}
.o-banner a{display:block;width:max-content;margin:10px 0 0 auto;padding:8px 18px;border-radius:20px;background:var(--pink);color:#141d29;font-weight:800;text-decoration:none}
.o-banner button{position:absolute;top:8px;left:10px;width:30px;height:30px;padding:0;border:0;background:none;color:var(--muted);font-size:16px;cursor:pointer}
@keyframes oNudge{45%,55%{transform:translateX(90px);opacity:.4}}`;
  document.head.append(css);

  /* ---------- الزراير اللي فوق ---------- */
  const hb = document.getElementById('loginBtn');
  const ob = document.getElementById('ordersBtn');
  if (hb) hb.onclick = () => { if (user) openLogout(); else openLogin({ mode: 'up' }); };
  if (ob) ob.onclick = () => {
    if (user) location.href = 'orders.html';
    else openLogin({ mode: 'in', note: t('لازم تسجّل دخول الأول عشان تشوف أوردراتك اللي اشتريتها.', 'Please log in first to see the orders you purchased.') });
  };
  function renderHeaderBtn() {
    if (hb) hb.querySelector('span').textContent = user ? t('تسجيل الخروج', 'Log out') : t('تسجيل الدخول', 'Log in');
    if (ob) ob.querySelector('span').textContent = t('أوردراتي', 'My orders');
  }
  function toast(text) {
    const n = el('div', 'a-toast', text); n.setAttribute('role', 'status'); document.body.append(n);
    setTimeout(() => n.remove(), 3200);
  }

  /* ---------- نافذة الدخول / الحساب الجديد ---------- */
  const dlg = document.createElement('dialog');
  dlg.className = 'cart acct';
  document.body.append(dlg);
  let mode = 'up', skippable = false, note = '', mail = '', phoneVal = '';

  const TYPOS = { 'gmial.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.cm': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'icloud.con': 'icloud.com' };
  // بيرجّع { err, fix } : الغلط بالعربي + اقتراح لو فيه
  function checkEmail(v) {
    if (!v) return { err: t('اكتب الإيميل بتاعك.', 'Enter your email.') };
    if (/\s/.test(v)) return { err: t('الإيميل مينفعش يكون فيه مسافات.', 'The email cannot contain spaces.') };
    if (!v.includes('@')) {
      // لو كاتب اسم الموقع من غير @ (ahmedgmail.com) بنحط @ في مكانها، وإلا بنكمّل بـ @gmail.com
      const m = v.match(/^(.+?)(gmail\.com|hotmail\.com|yahoo\.com|outlook\.com|icloud\.com)$/i);
      return { err: t('الإيميل ناقص علامة @ ، مثال: name@gmail.com', 'The email is missing the @ sign, e.g. name@gmail.com'), fix: m ? m[1] + '@' + m[2] : v + '@gmail.com' };
    }
    const parts = v.split('@');
    if (parts.length > 2) return { err: t('الإيميل فيه أكتر من علامة @ .', 'The email has more than one @ sign.') };
    const [name, dom] = parts;
    if (!name) return { err: t('اكتب اسم الإيميل قبل علامة @ .', 'Enter the name before the @ sign.') };
    if (!dom) return { err: t('الإيميل ناقص اللي بعد @ ، زي gmail.com', 'The email is missing what comes after @, like gmail.com'), fix: name + '@gmail.com' };
    if (TYPOS[dom.toLowerCase()]) return { err: t(`هل قصدك ${TYPOS[dom.toLowerCase()]} ؟ شكل الكتابة فيها غلطة.`, `Did you mean ${TYPOS[dom.toLowerCase()]}? It looks like a typo.`), fix: name + '@' + TYPOS[dom.toLowerCase()] };
    if (!dom.includes('.')) return { err: t(`الإيميل ناقص النهاية بعد ${dom} ، زي .com`, `The email is missing the ending after ${dom}, like .com`), fix: `${name}@${dom}.com` };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v)) return { err: t('شكل الإيميل غلط، راجعه وجرب تاني.', 'The email format looks wrong, please check it.') };
    return {};
  }
  // رقم موبايل مصري: بيقبل +20 و0020 وبيرجّعه 01xxxxxxxxx
  function checkPhone(v) {
    let d = String(v || '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[\s\-()]/g, '');
    if (!d) return { err: t('اكتب رقم الواتساب بتاعك.', 'Enter your WhatsApp number.') };
    d = d.replace(/^(\+|00)20/, '0');
    if (/[^\d]/.test(d)) return { err: t('الرقم لازم يكون أرقام بس، من غير حروف أو رموز.', 'The number must contain digits only.') };
    if (/^1\d{9}$/.test(d)) d = '0' + d;
    if (d.length < 11) return { err: t(`الرقم ناقص. لازم 11 رقم (انت كاتب ${d.length}).`, `The number is too short: 11 digits needed (you typed ${d.length}).`) };
    if (d.length > 11) return { err: t(`الرقم زيادة. لازم 11 رقم (انت كاتب ${d.length}).`, `The number is too long: 11 digits needed (you typed ${d.length}).`) };
    if (!/^01[0125]\d{8}$/.test(d)) return { err: t('الرقم لازم يبدأ بـ 010 أو 011 أو 012 أو 015.', 'The number must start with 010, 011, 012 or 015.') };
    return { value: d };
  }
  function checkPass(p, p2) {
    const out = {};
    if (!p) out.pass = t('اكتب الباسوورد.', 'Enter your password.');
    else if (mode === 'up' && p.length < 6) out.pass = t(`الباسوورد قصير. لازم 6 حروف على الأقل (انت كاتب ${p.length}).`, `Password is too short: at least 6 characters (you typed ${p.length}).`);
    if (mode === 'up' && !out.pass && p !== p2) out.pass2 = t('الباسوورد مش متطابق مع اللي فوق.', 'The passwords do not match.');
    return out;
  }
  const eyeIcon = '👁';

  function drawDialog() {
    dlg.innerHTML = `<header class="c-head"><h3>${mode === 'up' ? t('إنشاء حساب جديد', 'Create an account') : t('تسجيل الدخول', 'Log in')}</h3>
      <button type="button" class="cart-close" aria-label="${t('إغلاق', 'Close')}">✕</button></header>
      <form class="c-body" novalidate>
        ${note ? `<div class="a-note" role="note"></div>` : ''}
        <div class="tabs">
          <button type="button" data-mode="up" aria-pressed="${mode === 'up'}">${t('حساب جديد', 'Sign up')}</button>
          <button type="button" data-mode="in" aria-pressed="${mode === 'in'}">${t('عندي حساب', 'I have an account')}</button></div>
        <div class="a-field" data-f="mail"><label for="aMail">${t('الإيميل', 'Email')}</label>
          <input id="aMail" type="email" dir="ltr" autocomplete="email" inputmode="email" placeholder="name@gmail.com"><div class="f-err" role="alert"></div></div>
        ${mode === 'up' ? `<div class="a-field" data-f="phone"><label for="aPhone">${t('رقم الواتساب', 'WhatsApp number')}</label>
          <input id="aPhone" type="tel" dir="ltr" autocomplete="tel" inputmode="tel" placeholder="01012345678"><div class="f-err" role="alert"></div>
          <div class="a-hint">${t('اكتب رقم الواتساب اللي هتبعتلنا منه، عشان نتواصل معاك.', 'Enter the WhatsApp number you will message us from, so we can reach you.')}</div></div>` : ''}
        <div class="a-field pw" data-f="pass"><label for="aPass">${t('الباسوورد', 'Password')}</label>
          <div class="a-wrap"><input id="aPass" type="password" dir="ltr" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" placeholder="••••••">
          <button type="button" class="a-eye" data-eye aria-label="${t('إظهار الباسوورد', 'Show password')}">${eyeIcon}</button></div><div class="f-err" role="alert"></div>
          ${mode === 'up' ? `<div class="a-hint">${t('6 حروف على الأقل', 'At least 6 characters')}</div>` : ''}</div>
        ${mode === 'up' ? `<div class="a-field pw" data-f="pass2"><label for="aPass2">${t('أكّد الباسوورد', 'Confirm password')}</label>
          <input id="aPass2" type="password" dir="ltr" autocomplete="new-password" placeholder="••••••"><div class="f-err" role="alert"></div></div>` : ''}
        <div id="aFail" hidden></div>
        ${mode === 'up' ? `<div class="a-hint">${t('رقمك وبياناتك في مسؤوليتنا الكاملة.', 'We only use your email and number for your account, your orders and contacting you.')}</div>` : ''}
        <button type="submit" class="btn btn-primary go" id="aGo">${mode === 'in' ? t('دخول', 'Log in') : t('إنشاء الحساب', 'Create account')}</button>
        ${skippable ? `<button type="button" class="skip" data-skip>${t('كمّل من غير حساب', 'Continue without an account')}</button>` : ''}
      </form>`;
    if (note) dlg.querySelector('.a-note').textContent = note;
    dlg.querySelector('#aMail').value = mail;
    const ph = dlg.querySelector('#aPhone'); if (ph) ph.value = phoneVal;
    setTimeout(() => dlg.querySelector('#aMail').focus(), 50);
  }
  const fieldErr = (name, text, fix) => {
    const f = dlg.querySelector(`[data-f="${name}"]`); if (!f) return;
    f.classList.toggle('bad', !!text);
    const box = f.querySelector('.f-err'); box.textContent = text || '';
    if (text && fix) {
      const b = el('button', '', t('استخدم ', 'Use ') + fix); b.type = 'button';
      b.onclick = () => { dlg.querySelector('#aMail').value = fix; mail = fix; fieldErr('mail', ''); };
      box.append(' ', b);
    }
  };
  const failBox = (text, action) => {
    const b = dlg.querySelector('#aFail'); b.hidden = !text; b.className = text ? 'a-fail' : ''; b.textContent = text || '';
    if (text) b.setAttribute('role', 'alert');
    if (action) { b.append(' '); const x = el('button', '', action[0]); x.type = 'button'; x.onclick = action[1]; b.append(x); }
  };
  const serverError = m => {
    m = String(m || '');
    const go = (md) => () => { mail = dlg.querySelector('#aMail').value.trim(); mode = md; drawDialog(); };
    if (/already registered|already been registered/i.test(m)) return [t('في حساب تاني مسجّل بنفس الإيميل ده.', 'An account with this email already exists.'), [t('ادخل بيه', 'Log in instead'), go('in')]];
    if (/invalid login/i.test(m)) return [mode === 'in' ? t('الإيميل أو الباسوورد غلط. راجعهم وجرب تاني.', 'Wrong email or password. Please check and try again.') : t('الإيميل أو الباسوورد غلط.', 'Wrong email or password.'), mode === 'in' ? [t('معنديش حساب', 'Create an account'), go('up')] : null];
    if (/email not confirmed/i.test(m)) return [t('لازم تفعّل الإيميل الأول من الرسالة اللي وصلتلك.', 'Please confirm your email from the message we sent you.')];
    if (/at least 6|weak/i.test(m)) return [t('الباسوورد ضعيف. لازم 6 حروف على الأقل.', 'Password is too weak. Use at least 6 characters.')];
    if (/valid email|invalid email|unable to validate email/i.test(m)) return [t('الإيميل ده مش مقبول. اكتبه بشكل صح، مثال: name@gmail.com', 'This email is not accepted. Example: name@gmail.com')];
    if (/rate limit|too many/i.test(m)) return [t('محاولات كتير في وقت قصير. استنى دقيقة وجرب تاني.', 'Too many attempts. Wait a minute and try again.')];
    if (/signups? (are )?(not allowed|disabled)/i.test(m)) return [t('إنشاء الحسابات متوقف مؤقتًا.', 'Sign-ups are temporarily disabled.')];
    if (/failed to fetch|network|load failed/i.test(m)) return [t('مفيش اتصال بالإنترنت أو الخدمة مش متاحة دلوقتي. جرب تاني.', 'No connection right now. Please try again.')];
    return [t('حصلت مشكلة غير متوقعة. جرب تاني بعد شوية.', 'Something unexpected happened. Please try again shortly.')];
  };

  dlg.onclick = e => {
    if (e.target === dlg || e.target.closest('.cart-close') || e.target.closest('[data-skip]')) return dlg.close();
    const tab = e.target.closest('[data-mode]');
    if (tab && tab.dataset.mode !== mode) { mail = dlg.querySelector('#aMail').value.trim(); mode = tab.dataset.mode; return drawDialog(); }
    if (e.target.closest('[data-eye]')) {
      const p = dlg.querySelector('#aPass'), show = p.type === 'password';
      p.type = show ? 'text' : 'password'; const p2 = dlg.querySelector('#aPass2'); if (p2) p2.type = p.type;
    }
  };
  dlg.addEventListener('input', e => { if (e.target.id === 'aMail') mail = e.target.value; if (e.target.id === 'aPhone') phoneVal = e.target.value; const f = e.target.closest('.a-field'); if (f) { f.classList.remove('bad'); f.querySelector('.f-err').textContent = ''; } failBox(''); });
  dlg.addEventListener('submit', async e => {
    e.preventDefault();
    const email = dlg.querySelector('#aMail').value.trim(), pass = dlg.querySelector('#aPass').value;
    const pass2 = mode === 'up' ? dlg.querySelector('#aPass2').value : '';
    const em = checkEmail(email), pw = checkPass(pass, pass2);
    const ph = mode === 'up' ? checkPhone(dlg.querySelector('#aPhone').value) : {};
    fieldErr('phone', ph.err);
    fieldErr('mail', em.err, em.fix); fieldErr('pass', pw.pass); fieldErr('pass2', pw.pass2);
    failBox('');
    if (em.err || ph.err || pw.pass || pw.pass2) { const bad = dlg.querySelector('.a-field.bad input'); if (bad) bad.focus(); return; }
    if (!db) return failBox(t('الخدمة لسه بتحمّل، جرب بعد ثانية.', 'Still loading, try again in a second.'));
    const go = dlg.querySelector('#aGo'); go.disabled = true; go.textContent = t('لحظة...', 'One moment...');
    try {
      const { data, error } = mode === 'in'
        ? await db.auth.signInWithPassword({ email, password: pass })
        : await db.auth.signUp({ email, password: pass, options: { data: { phone: ph.value, ...(clientId ? { display_name: String(clientId) } : {}) } } });
      if (error) throw error;
      // لو التأكيد بالإيميل شغال، سوبابيس بيرجّع مستخدم فاضي لو الإيميل متسجل قبل كده
      if (mode === 'up' && data.user && data.user.identities && !data.user.identities.length) throw new Error('already registered');
      if (!data.session) { failBox(t('اتبعتلك رسالة على الإيميل. دوس على رابط التفعيل وبعدين ادخل.', 'We sent you an email. Open the confirmation link, then log in.')); go.disabled = false; go.textContent = t('إنشاء الحساب', 'Create account'); return; }
      const wasUp = mode === 'up';
      dlg.close();
      toast(wasUp ? t('تم إنشاء حسابك، أهلاً بيك 🎉', 'Your account is ready, welcome 🎉') : t('تم تسجيل الدخول بنجاح ✓', 'Logged in ✓'));
    } catch (err) {
      const [text, action] = serverError(err.message);
      failBox(text, action);
      go.disabled = false; go.textContent = mode === 'in' ? t('دخول', 'Log in') : t('إنشاء الحساب', 'Create account');
    }
  });
  // لو العميل قفل النافذة مش هنسأله تاني في نفس الزيارة
  dlg.addEventListener('close', () => { try { sessionStorage.setItem('4u-skip-login', '1'); } catch (e) {} });
  /* ---------- تأكيد تسجيل الخروج بالباسوورد ---------- */
  const odlg = document.createElement('dialog');
  odlg.className = 'cart acct';
  document.body.append(odlg);
  function openLogout() {
    odlg.innerHTML = `<header class="c-head"><h3>${t('تسجيل الخروج', 'Log out')}</h3>
      <button type="button" class="cart-close" aria-label="${t('إغلاق', 'Close')}">✕</button></header>
      <form class="c-body" novalidate>
        <div class="a-note">${t('متأكد إنك عايز تسجّل خروج؟ اكتب الباسوورد بتاعك عشان تأكّد.', 'Are you sure you want to log out? Enter your password to confirm.')}</div>
        <div class="a-field pw"><label for="oPass">${t('الباسوورد', 'Password')}</label>
          <div class="a-wrap"><input id="oPass" type="password" dir="ltr" autocomplete="current-password" placeholder="••••••">
          <button type="button" class="a-eye" data-eye aria-label="${t('إظهار الباسوورد', 'Show password')}">${eyeIcon}</button></div><div class="f-err" role="alert"></div></div>
        <button type="submit" class="btn btn-primary go">${t('تسجيل الخروج', 'Log out')}</button>
        <button type="button" class="skip" data-skip>${t('لأ، خليني مسجّل', 'No, keep me logged in')}</button>
      </form>`;
    odlg.showModal();
    setTimeout(() => odlg.querySelector('#oPass').focus(), 50);
  }
  const outErr = text => { const f = odlg.querySelector('.a-field'); f.classList.toggle('bad', !!text); f.querySelector('.f-err').textContent = text || ''; };
  odlg.onclick = e => {
    if (e.target === odlg || e.target.closest('.cart-close') || e.target.closest('[data-skip]')) return odlg.close();
    if (e.target.closest('[data-eye]')) { const p = odlg.querySelector('#oPass'); p.type = p.type === 'password' ? 'text' : 'password'; }
  };
  odlg.addEventListener('input', () => outErr(''));
  odlg.addEventListener('submit', async e => {
    e.preventDefault();
    const pass = odlg.querySelector('#oPass').value;
    if (!pass) return outErr(t('اكتب الباسوورد عشان تأكّد.', 'Enter your password to confirm.'));
    if (!db || !user) return;
    const go = odlg.querySelector('.go'); go.disabled = true; go.textContent = t('لحظة...', 'One moment...');
    try {
      // بنتأكد من الباسوورد الأول، ولو صح بنخرّجه
      const { error } = await db.auth.signInWithPassword({ email: user.email, password: pass });
      if (error) throw error;
      odlg.close();
      await db.auth.signOut();
      toast(t('تم تسجيل الخروج', 'Logged out'));
    } catch (err) {
      const m = String(err.message || '');
      outErr(/invalid login/i.test(m) ? t('الباسوورد غلط، جرب تاني.', 'Wrong password, try again.') : serverError(m)[0]);
      go.disabled = false; go.textContent = t('تسجيل الخروج', 'Log out');
    }
  });

  function openLogin(o = {}) {
    mode = o.mode || 'up'; skippable = !!o.skip; note = o.note || '';
    drawDialog(); if (!dlg.open) dlg.showModal();
  }

  /* ---------- صفحة أوردراتي ---------- */
  // الحالة: أي قيمة غير "تم التسليم" و"ملغي" بتظهر "جاري العمل عليه"
  // 5 مراحل: تأكيد الأوردر (بتخلص لوحدها) ← تأكيد البيانات ← جاري العمل ← جاهز (انتظار تأكيد الحساب) ← تم التسليم
  function statusInfo(raw, from) {
    const v = String(raw || '').trim();
    if (/^(تم التسليم|delivered|done)$/i.test(v)) return { step: 5, text: t('تم التسليم ✓', 'Delivered ✓'), cls: 'done' };
    if (/^(ملغي|ملغى|cancelled|canceled)$/i.test(v)) return { step: from ? statusInfo(from).step : 2, text: t('ملغي', 'Cancelled'), cls: 'bad' };
    if (/^(جاهز|ready|في انتظار (تأكيد|تاكيد) الحساب)$/i.test(v)) return { step: 4, text: t('في انتظار تأكيد الحساب', 'Awaiting payment confirmation'), cls: 'wait' };
    if (!v || /^(قيد المراجعة|في انتظار (تأكيد|تاكيد) البيانات|pending)$/i.test(v)) return { step: 2, text: t('في انتظار تأكيد البيانات', 'Awaiting details confirmation'), cls: 'wait' };
    return { step: 3, text: t('يتم العمل على أوردرك', 'We are working on your order'), cls: 'wait' };
  }
  // اسم الديزاين بس من غير "عايز اطلب ديزاين" أو "I want to order"
  const designName = line => String(line || '').replace(/^\s*(عايز\s+اطلب(\s+ديزاين)?|I want to order)\s*/i, '').trim();
  function renderOrders() {
    const box = document.getElementById('myOrders');
    if (!box) return;
    box.textContent = '';
    if (!ready) return box.append(el('div', 'o-msg', t('لحظة...', 'One moment...')));
    if (!user) {
      const e = el('div', 'o-empty');
      e.append(el('div', 'o-ico', '🔒'), el('h2', '', t('سجّل دخول الأول', 'Log in first')),
        el('p', '', t('لازم تسجّل دخول عشان أوردراتك تظهر هنا وتتابع حالة أوردرك.', 'Log in to see your orders and track their status.')));
      const b = el('button', 'o-btn', t('تسجيل الدخول', 'Log in')); b.type = 'button'; b.onclick = () => openLogin({ mode: 'in' });
      e.append(b); box.append(e); return;
    }
    const hello = el('div', 'o-hello'), who = el('div');
    who.append(el('h2', '', t('أهلاً بيك 👋', 'Welcome 👋')), el('small', '', user.email));
    hello.append(who); box.append(hello);
    if (loadError) return box.append(el('div', 'o-msg', t('مش قادرين نجيب الطلبات دلوقتي، جرب تاني.', 'Could not load orders, try again.')));
    if (orders === null) return box.append(el('div', 'o-msg', t('بنحمّل أوردراتك...', 'Loading your orders...')));
    const stats = el('div', 'o-stats');
    const count = f => orders.filter(o => f(statusInfo(o.status))).length;
    [[orders.length, t('كل الأوردرات', 'All orders')], [count(s => s.cls === 'wait'), t('لسه ما اتسلمتش', 'Open')], [count(s => s.cls === 'done'), t('تم تسليمها', 'Delivered')]]
      .forEach(([n, label]) => { const s = el('div', 'o-stat'); s.append(el('strong', '', String(n)), el('span', '', label)); stats.append(s); });
    box.append(stats);
    if (!orders.length) {
      const e = el('div', 'o-empty');
      e.append((() => { const d = el('div', 'o-ico'); d.append(gift(56)); return d; })(), el('h2', '', t('مفيش أوردرات متسجّلة على الحساب ده', 'No orders on this account yet')),
        el('p', '', t('اختار ديزاين من الموقع، وأول ما تأكد الأوردر هتلاقيه هنا وتتابع حالته خطوة بخطوة.', 'Pick a design on the site. Once you confirm an order it shows up here.')));
      const a = el('a', 'o-btn', t('شوف الديزاينز', 'Browse designs')); a.href = 'index.html#templates';
      e.append(a); return box.append(e);
    }
    const labels = [t('تأكيد الأوردر', 'Order confirmed'), t('تأكيد البيانات', 'Details'), t('جاري العمل', 'In progress'), t('جاهز', 'Ready'), t('تم التسليم', 'Delivered')];
    orders.forEach(o => {
      const st = statusInfo(o.status, o.cancelled_from), lines = String(o.details || '').split('\n');
      const row = el('div', 'o-row'), top = el('div', 'o-top'), name = el('div');
      name.append(el('div', 'o-name', designName(lines[0]) || t('أوردر', 'Order')),
        o.order_code ? (() => { const d = el('div', 'o-date', t('رقم الطلب: ', 'Order ID: ')), c = el('bdi', '', o.order_code); c.style.whiteSpace = 'nowrap'; d.append(c); return d; })() : el('div'),
        el('div', 'o-date', new Date(o.created_at).toLocaleDateString(isEn() ? 'en-GB' : 'ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })));
      top.append(name, el('span', 'o-badge ' + st.cls, st.text)); row.append(top);
      if (st.step) {
        const steps = el('div', 'o-steps');
        labels.forEach((l, i) => {
          const n = i + 1, passed = n < st.step || st.step === 5;
          const state = passed ? ' done' : n === st.step ? (st.cls === 'bad' ? ' stop' : ' active') : '';
          const s = el('div', 'o-st' + state);
          s.append(el('i', '', passed ? '✓' : state === ' stop' ? '✕' : String(n)), l); steps.append(s);
        });
        row.append(steps);
      }
      if (st.step === 5 && st.cls === 'done') {
        const box = el('div', 'o-done');
        { const h4 = el('h4'); h4.append(gift(20), t('موقعك جاهز', 'Your site is ready')); box.append(h4); }
        const rw = (k, v) => { const r = el('div', 'rw'); r.append(el('span', '', k), el('strong', '', v)); box.append(r); };
        rw(t('التصميم', 'Design'), designName(lines[0]) || '-');
        if (o.delivered_at) rw(t('تاريخ التسليم', 'Delivered on'), new Date(o.delivered_at).toLocaleDateString(isEn() ? 'en-GB' : 'ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }));
        const link = String(o.site_url || '').trim();
        if (/^https?:\/\/\S+$/i.test(link)) {
          const acts = el('div', 'acts');
          const open = el('a', 'o-btn', t('افتح موقعك', 'Open your site')); open.href = link; open.target = '_blank'; open.rel = 'noopener noreferrer';
          const copy = el('button', 'o-ghost', t('نسخ اللينك', 'Copy link')); copy.type = 'button';
          copy.onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => { copy.textContent = t('اتنسخ ✓', 'Copied ✓'); }).catch(() => { copy.textContent = link; }); };
          acts.append(open, copy); box.append(acts);
        } else box.append(el('div', 'a-hint', t('رابط موقعك هيظهر هنا خلال وقت قصير.', 'Your site link will appear here shortly.')));
        row.append(box);
      }
      if (lines.length > 1) row.append(el('div', 'o-det', lines.slice(1).join('\n')));
      row.append(el('div', 'o-total', t('الإجمالي: ', 'Total: ') + o.total + t(' ج.م', ' EGP')));
      if (st.step === 2 && st.cls !== 'bad') {
        const c = el('button', 'o-cancel', t('إلغاء الأوردر', 'Cancel order')); c.type = 'button';
        c.onclick = async () => {
          // دوسة أولى للتأكيد، والتانية تلغي
          if (!c.dataset.sure) { c.dataset.sure = '1'; c.textContent = t('متأكد؟ دوس تاني للإلغاء', 'Sure? Tap again'); return; }
          c.disabled = true;
          const { data, error } = await db.rpc('cancel_order', { p_id: o.id });
          if (error || !data) { console.error('4U cancel:', error && error.message); c.disabled = false; c.textContent = t('مقدرناش نلغيه، كلمنا', 'Could not cancel, contact us'); return; }
          loadOrders();
        };
        row.append(c);
      }
      box.append(row);
    });
  }

  /* ---------- رسالة "جاري تجهيز أوردرك" في الموقع الرئيسي ---------- */
  let bannerShown = false;
  const closedByUser = () => { try { sessionStorage.setItem('4u-banner-closed', '1'); } catch (e) {} };
  function maybeBanner() {
    if (onOrdersPage() || !user || !orders || bannerShown) return;
    try { if (sessionStorage.getItem('4u-banner-closed')) return; } catch (e) {}
    const open = orders.filter(o => statusInfo(o.status).cls === 'wait');
    if (!open.length) return;
    const name = designName(String(open[0].details || '').split('\n')[0]);
    showBanner(t('بنجهّز أوردرك دلوقتي', 'We are preparing your order'),
      open.length > 1 ? t(`عندك ${open.length} أوردرات جاري العمل عليها.`, `You have ${open.length} orders in progress.`) : name);
  }
  function showBanner(title, body) {
    bannerShown = true;
    document.querySelectorAll('.o-banner').forEach(n => n.remove());
    const b = el('div', 'o-banner'), txt = el('div');
    const bt = el('b'); bt.append(gift(18), title);
    txt.append(bt, document.createTextNode(body));
    const a = el('a', '', t('أوردراتي', 'My orders')); a.href = 'orders.html';
    const x = el('button', '', '✕'); x.type = 'button'; x.setAttribute('aria-label', t('إغلاق', 'Close')); x.onclick = () => { closedByUser(); b.remove(); };
    b.append(txt); if (user) b.append(a); b.append(x); document.body.append(b);
    // سحب يمين أو شمال بيمسح الرسالة
    let from = null, dx = 0;
    b.onpointerdown = e => { if (e.target.closest('a,button')) return; from = e.clientX; dx = 0; b.style.animation = 'none'; b.style.transition = 'none'; b.setPointerCapture(e.pointerId); };
    b.onpointermove = e => { if (from === null) return; dx = e.clientX - from; b.style.transform = `translateX(${dx}px)`; b.style.opacity = String(Math.max(0.2, 1 - Math.abs(dx) / 260)); };
    b.onpointerup = b.onpointercancel = () => {
      if (from === null) return; from = null; b.style.transition = 'transform .25s, opacity .25s';
      if (Math.abs(dx) > 80) { closedByUser(); b.style.transform = `translateX(${Math.sign(dx) * 500}px)`; b.style.opacity = '0'; setTimeout(() => b.remove(), 250); }
      else { b.style.transform = ''; b.style.opacity = ''; }
    };
  }

  async function loadOrders() {
    if (!db || !user) { orders = null; loadError = false; return renderAll(); }
    const { data, error } = await db.from('my_orders').select('*').order('created_at', { ascending: false });
    if (error) console.error('4U orders:', error.message);
    // مشكلة النت بس هي اللي بتظهر كخطأ، غير كده بنعرض "مفيش أوردرات"
    loadError = !!error && /fetch|network/i.test(error.message);
    orders = error ? [] : data;
    // العميل المسجّل: المتصفح ياخد نفس رقم حسابه
    const own = (orders || []).find(o => o.client_id); if (own) keepClientId(own.client_id);
    renderAll(); maybeBanner();
  }
  /* ---------- آراء العملاء (في الموقع الرئيسي بس) ---------- */
  let reviews = null, rvBox = null, rvStars = 5, rvAnon = false, rvText = '', rvMsg = '';
  const faq = document.getElementById('faq');
  if (faq) {
    rvBox = el('section', 'container section rv');
    rvBox.id = 'reviews';
    faq.insertAdjacentElement('afterend', rvBox);
    const st = document.createElement('style');
    st.textContent = `.rv h2{text-align:center;margin-bottom:18px}
.rv-wrap{max-width:640px;margin:0 auto}
.rv-card{margin-top:12px;padding:16px;border:1px solid var(--line);border-radius:18px;background:var(--card)}
.rv-card input,.rv-card textarea{display:block;width:100%;box-sizing:border-box;margin-top:10px;padding:12px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--text);font:inherit;font-size:16px}
.rv-rate{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;font-weight:700}
.rv-stars button{padding:0 3px;border:0;background:none;color:var(--muted);font-size:26px;cursor:pointer}
.rv-stars button.on{color:var(--pink)}
.rv-head{display:flex;justify-content:space-between;gap:10px}
.rv-head span{color:var(--pink);letter-spacing:2px}
.rv-card p{margin:8px 0 0;line-height:1.8;overflow-wrap:anywhere;white-space:pre-line}
.rv-card small{color:var(--muted)}
.rv-card .rv-anon{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:14px;cursor:pointer}
.rv-card .rv-anon input{display:inline;width:18px;height:18px;margin:0;accent-color:var(--pink)}
.rv-card .o-btn{margin-top:12px}`;
    document.head.append(st);
  }
  function renderReviews() {
    if (!rvBox) return;
    rvBox.textContent = '';
    const wrap = el('div', 'rv-wrap');
    rvBox.append(el('h2', '', t('آراء عملائنا', 'What our customers say')), wrap);
    const form = el('div', 'rv-card');
    let guestDone = false; try { guestDone = !user && !!localStorage.getItem('4u-reviewed'); } catch (e) {}
    if (guestDone) {
      form.append(el('div', '', rvMsg || t('انت كتبت رأيك قبل كده، شكرًا ليك ♡', 'You already posted a review, thank you ♡')));
    } else {
      const stars = el('div', 'rv-stars'); stars.dir = 'ltr';
      const paint = () => [...stars.children].forEach((s, i) => s.classList.toggle('on', i < rvStars));
      for (let n = 1; n <= 5; n++) {
        const s = el('button', '', '★'); s.type = 'button'; s.setAttribute('aria-label', String(n));
        s.onclick = () => { rvStars = n; paint(); };
        stars.append(s);
      }
      paint();
      const body = el('textarea'); body.rows = 3; body.maxLength = 300; body.placeholder = t('اكتب رأيك...', 'Write your review...'); body.value = rvText; body.oninput = () => { rvText = body.value; };
      const rate = el('div', 'rv-rate');
      rate.append(el('span', '', t('حابب تدينا كام نجمة؟', 'How many stars?')), stars);
      form.append(rate, body);
      if (user) {
        const label = el('label', 'rv-anon'), box = el('input'); box.type = 'checkbox'; box.checked = rvAnon;
        box.onchange = () => { rvAnon = box.checked; };
        label.append(box, t('انشر من غير اسمي (Anonymous)', 'Post as Anonymous'));
        form.append(label);
      } else {
        form.append(el('div', 'a-hint', t('هيظهر رأيك باسم Guest.', 'Your review will appear as Guest with a number.')));
      }
      const msg = el('div', 'a-hint', rvMsg);
      const send = el('button', 'o-btn', t('انشر رأيك', 'Post review')); send.type = 'button';
      send.onclick = async () => {
        if (rvText.trim().length < 3) { msg.textContent = t('اكتب رأيك الأول.', 'Write your review first.'); return; }
        if (!db) { msg.textContent = t('لسه بيحمّل، جرب بعد ثانية.', 'Still loading, try again.'); return; }
        send.disabled = true;
        const { error } = await db.from('reviews').insert({ body: rvText.trim(), stars: rvStars, anonymous: !!user && rvAnon, ...(clientId ? { client_id: clientId } : {}) });
        send.disabled = false;
        if (error) {
          console.error('4U review:', error.message);
          msg.textContent = error.code === '23505' ? t('انت كتبت رأيك قبل كده، شكرًا ليك.', 'You already posted a review, thank you.') : t('مقدرناش ننشر رأيك، جرب تاني.', 'Could not post, please try again.');
          return;
        }
        if (!user) try { localStorage.setItem('4u-reviewed', '1'); } catch (e) {}
        rvText = ''; rvMsg = t('رأيك اتنشر، شكرًا ليك ♡', 'Posted, thank you ♡');
        loadReviews();
      };
      form.append(msg, send);
    }
    wrap.append(form);
    if (reviews && !reviews.length) wrap.append(el('div', 'o-msg', t('لسه مفيش آراء، كن أول واحد يكتب رأيه.', 'No reviews yet, be the first.')));
    (reviews || []).forEach(r => {
      const c = el('div', 'rv-card'), head = el('div', 'rv-head');
      const s = el('span', '', '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars)); s.dir = 'ltr';
      const who = el('strong', '', r.display_name); who.dir = 'auto';
      head.append(who, s);
      c.append(head, el('p', '', r.body), el('small', '', new Date(r.created_at).toLocaleDateString(isEn() ? 'en-GB' : 'ar-EG')));
      wrap.append(c);
    });
  }
  async function loadReviews() {
    if (!db || !rvBox) return;
    const { data, error } = await db.from('reviews').select('id,display_name,body,stars,created_at').order('created_at', { ascending: false }).limit(30);
    if (error) console.error('4U reviews:', error.message);
    reviews = error ? null : data;
    renderReviews();
  }

  /* ---------- صفحة حسابي (account.html) ---------- */
  function renderAccount() {
    const box = document.getElementById('myAccount');
    if (!box) return;
    box.textContent = '';
    if (!ready) return box.append(el('div', 'o-msg', t('لحظة...', 'One moment...')));
    const card = el('div', 'o-empty');
    const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
    if (!user) {
      card.append(el('h2', '', t('مش مسجّل دخول', 'You are not logged in')),
        el('p', '', t('سجّل دخول أو اعمل حساب عشان تشوف بياناتك وأوردراتك.', 'Log in or sign up to see your details and orders.')),
        btn('o-btn', t('تسجيل الدخول / حساب جديد', 'Log in / Sign up'), () => openLogin({ mode: 'up' })));
      return box.append(card);
    }
    const meta = user.user_metadata || {};
    const field = (label, value, ltr) => {
      const f = el('div', 'ac-field'); const v = el('div', 'ac-value', value || '—'); if (ltr) v.dir = 'ltr';
      f.append(el('span', '', label), v); box.append(f);
    };
    field(t('اسم المستخدم', 'Username'), String(user.email).split('@')[0], true);
    field(t('الإيميل', 'Email'), user.email, true);
    field(t('رقم الواتساب', 'WhatsApp number'), meta.phone, true);
    field(t('رقم العميل', 'Customer ID'), meta.display_name, true);
    const n = orders ? orders.length : null;
    field(t('الأوردرات', 'Orders'), n === null ? t('بنشوف...', 'Checking...') : n ? t(`${n} أوردر على حسابك`, `${n} order(s)`) : t('مفيش أوردرات لسه', 'No orders yet'));
    if (n !== null) {
      const a = el('a', 'o-btn ac-main', n ? t('أوردراتي', 'My orders') : t('اعمل أوردر', 'Place an order'));
      a.href = n ? 'orders.html' : 'index.html#templates'; box.append(a);
    }
    box.append(btn('ac-out', t('تسجيل الخروج', 'Log out'), () => openLogout()));
  }
  /* ---------- تحديث تلقائي ---------- */
  // كل 7 ثواني والصفحة مفتوحة قدام العميل، ومبيعيدش الرسم إلا لو فيه حاجة اتغيّرت فعلًا
  let busy = false;
  async function refresh() {
    if (busy || !db || document.hidden) return;
    busy = true;
    try {
      if (user) {
        const { data, error } = await db.from('my_orders').select('*').order('created_at', { ascending: false });
        if (!error && JSON.stringify(data) !== JSON.stringify(orders)) {
          orders = data; loadError = false; renderAll();
          if (!data.some(o => statusInfo(o.status).cls === 'wait')) document.querySelectorAll('.o-banner').forEach(n => n.remove());
        }
      }
      if (rvBox && !rvBox.contains(document.activeElement)) {
        const { data, error } = await db.from('reviews').select('id,display_name,body,stars,created_at').order('created_at', { ascending: false }).limit(30);
        if (!error && !rvText && JSON.stringify(data) !== JSON.stringify(reviews)) { reviews = data; renderReviews(); }
      }
    } catch (e) {} finally { busy = false; }
  }
  setInterval(refresh, 7000);
  document.addEventListener('visibilitychange', refresh);
  addEventListener('online', refresh);

  function renderAll() { renderAccount(); renderHeaderBtn(); renderOrders(); }

  /* ---------- تسجيل الأوردر (بيتبعت وانت بتفتح الواتساب) ---------- */
  // رقم الطلب: عشوائي، 8 حروف وأرقام من غير الحروف المتشابهة (I O 0 1). مثال: 4U-K7M2-QX9D
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function newCode() {
    const b = new Uint8Array(8); crypto.getRandomValues(b);
    const s = Array.from(b, x => ALPHA[x % 32]).join('');
    return '4U-' + s.slice(0, 4) + '-' + s.slice(4);
  }
  // بيسجّل الأوردر لأي حد: عنده حساب أو لأ
  // رقم العميل: أرقام بس، بيتاخد من Supabase مرة واحدة ويتحفظ في المتصفح
  let clientId = null;
  try { clientId = Number(localStorage.getItem('4u-client-id')) || null; } catch (e) {}
  function keepClientId(n) {
    clientId = Number(n) || null;
    try { if (clientId) localStorage.setItem('4u-client-id', String(clientId)); } catch (e) {}
  }
  if (!clientId) {
    fetch(`${SB_URL}/rest/v1/rpc/new_client_id`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: '{}' })
      .then(r => (r.ok ? r.json() : null)).then(n => { if (n && !clientId) keepClientId(n); }).catch(() => {});
  }
  // لما العميل يرجع من الواتساب الرسالة بتعيد حركة السحب
  document.addEventListener('visibilitychange', () => {
    const b = document.querySelector('.o-banner');
    if (document.hidden || !b) return;
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  });
  function save(details, total, code) {
    try { sessionStorage.removeItem('4u-banner-closed'); } catch (e) {}
    showBanner(t('أوردرك اتسجل، وبنجهّزه', 'Your order is in'),
      designName(String(details).split('\n')[0]) + (code ? ' · ' + code : ''));
    const headers = { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
    if (user && token) headers.Authorization = 'Bearer ' + token;
    const body = { details, total }; if (code) body.order_code = code; if (clientId) body.client_id = clientId;
    fetch(`${SB_URL}/rest/v1/my_orders`, { method: 'POST', keepalive: true, headers, body: JSON.stringify(body) })
      .then(async r => { if (r.ok) { if (user) setTimeout(loadOrders, 800); } else console.error('4U save:', r.status, await r.text()); })
      .catch(e => console.error('4U save:', e));
    return true;
  }
  window.fourU = { open: () => openLogin({ mode: 'up' }), user: () => user, save, newCode };

  /* ---------- تشغيل ---------- */
  const lib = document.createElement('script');
  lib.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js';
  lib.onload = () => {
    db = window.supabase.createClient(SB_URL, SB_KEY);
    loadReviews();
    let first = true;
    db.auth.onAuthStateChange((_ev, session) => {
      const isFirst = first; first = false; ready = true;
      user = session ? session.user : null;
      token = session ? session.access_token : null;
      // مهم: مفيش await جوه الدالة دي عشان مكتبة supabase متتعلقش
      setTimeout(() => {
        loadOrders(); window.dispatchEvent(new Event('fouru-auth'));
        if (_ev !== 'TOKEN_REFRESHED' && !rvText) renderReviews();
        if (!isFirst || user) return;
        if (!onOrdersPage() && !document.getElementById('templates')) return; // صفحات المعلومات من غير نافذة
        if (onOrdersPage()) {
          setTimeout(() => openLogin({ mode: 'in', note: t('لازم تسجّل دخول الأول عشان تشوف أوردراتك اللي اشتريتها.', 'Please log in first to see the orders you purchased.') }), 600);
          return;
        }
        let skipped = false; try { skipped = !!sessionStorage.getItem('4u-skip-login'); } catch (e) {}
        if (!skipped) setTimeout(() => openLogin({ mode: 'up', skip: true, note: t('اعمل حساب عشان تتابع أوردراتك في صفحة أوردراتي.', 'Create an account to track your orders on the My Orders page.') }), 1200);
      });
    });
  };
  document.head.append(lib);
  renderAll();
  addEventListener('focus', refresh);
  renderReviews();
  new MutationObserver(() => { renderAll(); renderReviews(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
