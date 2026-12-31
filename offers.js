/* عروض آخر السنة: زرار 3D فوق + شارة على الديزاينز اللي عليها discount في script.js */
(() => {
  const SHOW_UNTIL = new Date(2027, 0, 8); // الزرار والشارة بيختفوا لوحدهم يوم 8 يناير 2027
  const note = document.querySelector('.price-tag');
  const grid = document.getElementById('templatesGrid');
  if (new Date() >= SHOW_UNTIL || !note || !grid) return;
  const en = () => document.documentElement.lang === 'en';

  const css = document.createElement('style');
  css.textContent = `.ny-btn{display:block;width:fit-content;max-width:100%;margin:0 0 20px;padding:12px 26px;border:0;border-radius:14px;cursor:pointer;font:inherit;font-size:17px;font-weight:800;color:#ffffff;text-shadow:0 2px 0 rgba(37,57,83,.45);
  background:linear-gradient(180deg,#e57695,#d32859);
  box-shadow:1px 1px 0 #b4224c,2px 2px 0 #b4224c,3px 3px 0 #b4224c,4px 4px 0 #b4224c,5px 5px 0 #b4224c,6px 6px 0 #2b425f,10px 14px 22px rgba(211,40,89,.4),inset 0 2px 0 rgba(255,255,255,.4);
  position:relative;overflow:hidden;transition:transform .15s,box-shadow .15s;animation:nyFloat 2.4s ease-in-out infinite}
.ny-btn::after{content:'';position:absolute;top:0;bottom:0;width:36px;left:-60px;background:rgba(255,255,255,.4);transform:skewX(-20deg);animation:nyShine 3s ease-in-out infinite}
.ny-btn:active{transform:translate(5px,5px);box-shadow:1px 1px 0 #2b425f,0 4px 10px rgba(211,40,89,.4);animation:none}
@keyframes nyFloat{50%{translate:0 -3px}}
@keyframes nyShine{0%,55%{left:-60px}90%,100%{left:115%}}
.template-card.ny-offer{border-color:#d32859;box-shadow:0 0 0 1px #d32859,0 10px 30px rgba(211,40,89,.28)}
.ny-tag{position:relative;z-index:3;width:fit-content;margin:-36px auto 14px;padding:6px 16px;border-radius:10px;background:linear-gradient(180deg,#e57695,#d32859);color:#ffffff;font-size:12px;font-weight:800;box-shadow:1px 1px 0 #b4224c,2px 2px 0 #b4224c,3px 3px 0 #2b425f,6px 8px 14px rgba(0,0,0,.3)}
@media (prefers-reduced-motion:reduce){.ny-btn,.ny-btn::after{animation:none}}`;
  document.head.append(css);

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'ny-btn';
  note.before(btn);

  // شارة "عرض السنة الجديدة" على أي كارت عليه خصم
  function mark() {
    const offers = typeof templates !== 'undefined' ? templates.filter(item => Number(item.discount) > 0) : [];
    grid.querySelectorAll('.template-card').forEach(card => {
      const name = card.querySelector('.card-content h3')?.textContent.trim();
      const on = offers.some(o => o.ar.title === name || o.en.title === name);
      card.classList.toggle('ny-offer', on);
      card.querySelector('.ny-tag')?.remove();
      if (!on) return;
      const tag = document.createElement('div');
      tag.className = 'ny-tag';
      tag.textContent = en() ? 'New Year offer' : 'عرض السنة الجديدة';
      card.querySelector('.card-content').prepend(tag);
    });
  }
  const label = () => { btn.textContent = en() ? 'Year-end offers' : 'عروض آخر السنة'; };

  btn.onclick = () => {
    // نرجّع كل الأقسام، ونطلّع ديزاينز العروض الأول
    document.querySelector('#filters [data-filter="all"]')?.click();
    const cards = [...grid.querySelectorAll('.template-card')];
    cards.forEach(c => { c.style.order = c.classList.contains('ny-offer') ? '-1' : ''; });
    cards.filter(c => c.classList.contains('ny-offer')).forEach(c => c.classList.add('visible', 'active', 'show'));
    document.getElementById('templates').scrollIntoView({ behavior: 'smooth' });
  };

  const fit = () => { btn.style.width = note.offsetWidth ? note.offsetWidth + 'px' : ''; };
  label(); mark(); fit();
  addEventListener('load', fit); addEventListener('resize', fit);
  new MutationObserver(mark).observe(grid, { childList: true });
  new MutationObserver(() => setTimeout(() => { label(); mark(); })).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
