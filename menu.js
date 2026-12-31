// الشكل الجديد (امسح السطرين دول لو عايز ترجّع الشكل القديم)
document.head.append(Object.assign(document.createElement('script'), { src: 'theme.js' }));
/* قايمة ☰ الجانبية: بتخرج من الشمال بطول الشاشة */
(() => {
  const head = document.querySelector('.header .header-inner');
  if (!head) return;
  const LINKS = [
    ['account.html', 'حسابي', 'My account'],
    ['orders.html', 'أوردراتي', 'My orders'],
    ['about.html', 'من احنا', 'About us'],
    ['index.html#faq', 'الأسئلة الشائعة', 'FAQ'],
    ['terms.html', 'الشروط والأحكام', 'Terms & conditions'],
    ['privacy.html', 'سياسة الخصوصية', 'Privacy policy'],
    ['refund.html', 'سياسة الاسترجاع والتعديل', 'Refunds & changes'],
    ['contact.html', 'تواصل معنا', 'Contact us']
  ];
  const css = document.createElement('style');
  // البرواز الأزرق: بيظهر بس للي بيستخدم الكيبورد (Tab)
  addEventListener('keydown', e => { if (e.key === 'Tab') document.documentElement.classList.add('kb'); });
  addEventListener('pointerdown', () => document.documentElement.classList.remove('kb'));
  css.textContent = `*{-webkit-tap-highlight-color:transparent}
html:not(.kb) :is(button,a,summary,label,dialog,[role=button],[tabindex]):is(:focus,:focus-visible){outline:none!important}
.social-link{justify-content:center}
.social-link span{transform:none}
.social-link svg{display:block}
.cart-close,.pm-icon-btn{display:inline-flex;align-items:center;justify-content:center;line-height:1}
.hdr-tools{display:flex;flex:none;align-items:center;gap:10px;margin-inline-start:auto}
.hdr-tools .settings-wrap{display:flex;margin:0}
.hdr-tools .settings-btn,.hdr-tools .menu-btn{display:flex;align-items:center;justify-content:center;width:42px;height:42px;margin:0;box-sizing:border-box;line-height:1}
.header .hdr-tools .settings-btn,.header .hdr-tools .settings-btn:hover{border:0;background:none;box-shadow:none;color:var(--text)}
.hdr-tools .settings-btn svg{width:23px;height:23px}
.menu-btn{flex:none;width:42px;height:42px;padding:0;border:0;background:none;color:var(--text);font-size:24px;cursor:pointer}
.drawer{position:fixed;top:0;bottom:0;left:0;right:auto;margin:0;width:min(290px,82vw);height:100%;height:100dvh;max-height:none;max-width:none;box-sizing:border-box;padding:0;border:0;background:var(--bg);color:var(--text);box-shadow:8px 0 40px rgba(0,0,0,.45);overflow-y:auto}
.drawer[open]{animation:drawerIn .32s cubic-bezier(.22,.8,.3,1)}
.drawer.closing{animation:drawerIn .25s ease-in reverse forwards}
.drawer::backdrop{background:rgba(0,0,0,.55)}
@keyframes drawerIn{from{transform:translateX(-100%)}to{transform:none}}
.drawer-top{display:flex;direction:ltr;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid var(--line);font-weight:800;font-size:17px}
.drawer a{display:block;padding:13px 20px;border-bottom:1px solid var(--line);color:var(--text);text-decoration:none;font-size:15px}
.drawer a:active,.drawer a[aria-current]{color:var(--pink)}
@media (prefers-reduced-motion:reduce){.drawer,.drawer.closing{animation-duration:.01s}}`;
  document.head.append(css);

  const make = () => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'menu-btn'; b.textContent = '☰';
    b.setAttribute('aria-label', 'Menu');
    return b;
  };
  const btn = make();
  // زرار الإعدادات يبقى لازق في زرار القايمة
  const settings = head.querySelector('.settings-wrap');
  const tools = document.createElement('div');
  tools.className = 'hdr-tools';
  if (settings) tools.append(settings);
  tools.append(btn);
  head.append(tools);
  const dlg = document.createElement('dialog');
  dlg.className = 'drawer';
  document.body.append(dlg);

  const close = () => {
    dlg.classList.add('closing');
    setTimeout(() => { dlg.classList.remove('closing'); if (dlg.open) dlg.close(); }, 240);
  };
  btn.onclick = () => {
    const en = document.documentElement.lang === 'en';
    const here = location.pathname.split('/').pop();
    dlg.innerHTML = `<div class="drawer-top"><span>4U celebrations</span></div>
      <nav dir="${en ? 'ltr' : 'rtl'}">${LINKS.map(([url, ar, eng]) => `<a href="${url}"${here === url ? ' aria-current="page"' : ''}>${en ? eng : ar}</a>`).join('')}</nav>`;
    const again = make(); again.onclick = close;
    dlg.querySelector('.drawer-top').prepend(again);
    dlg.showModal();
  };
  // دوسة برّه القايمة أو على لينك بتقفلها
  dlg.onclick = e => { if (e.target === dlg || e.target.closest('a')) close(); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
})();
