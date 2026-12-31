/* الشكل الجديد لـ 4U: ألوان هادية وحركة (مستوحى من Magic UI) + قسم العرض + شريط تحت للموبايل */
(() => {
  const OFFER_END = new Date(2027, 0, 8); // نفس تاريخ offers.js
  const add = (tag, cls, html) => { const n = document.createElement(tag); n.className = cls; n.innerHTML = html || ''; return n; };
  const en = () => document.documentElement.lang === 'en';
  const t = (ar, e) => (en() ? e : ar);

  // خلفية: نقط بتكوّن شكل، ومع السكرول بتتفكك وتتركّب شكل جديد
  const S = 240, N = innerWidth < 700 ? 420 : 700;
  const box = (g, x, y, w, h, r) => { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); };
  const line = (g, ...p) => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); };
  const dot = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); };
  const heart = (g, x, y, s) => { g.moveTo(x, y + s); g.bezierCurveTo(x - s * 2, y - s * .2, x - s * .7, y - s * 1.4, x, y - s * .4); g.bezierCurveTo(x + s * .7, y - s * 1.4, x + s * 2, y - s * .2, x, y + s); };
  const designs = [
    g => { box(g, 20, 55, 200, 140, 22); box(g, 45, 130, 150, 38, 14); for (let i = 0; i < 4; i++) dot(g, 80 + i * 27, 149, 5); box(g, 98, 85, 44, 30, 7); g.moveTo(107, 85); g.arc(120, 80, 13, Math.PI, 0); g.lineTo(133, 85); }, // مربع الباسوورد
    g => { line(g, 55, 25, 160, 25, 190, 55, 190, 215, 55, 215, 55, 25); line(g, 160, 25, 160, 55, 190, 55); for (let y = 85; y < 170; y += 24) line(g, 78, y, 167, y); heart(g, 122, 190, 12); }, // ورقة الرسالة
    g => { box(g, 45, 110, 150, 105, 8); box(g, 33, 80, 174, 32, 8); line(g, 120, 80, 120, 215); g.moveTo(120, 80); g.bezierCurveTo(40, 55, 80, 5, 120, 80); g.bezierCurveTo(160, 5, 200, 55, 120, 80); }, // صندوق هدايا
    g => { box(g, 40, 140, 160, 70, 12); box(g, 65, 100, 110, 40, 10); for (const x of [90, 120, 150]) { line(g, x, 100, x, 68); dot(g, x, 55, 8); } line(g, 40, 170, 70, 185, 100, 170, 130, 185, 160, 170, 200, 185); }, // تورتة
    g => { box(g, 25, 60, 190, 130, 14); line(g, 30, 68, 120, 138, 210, 68); heart(g, 120, 150, 17); }, // ظرف
    g => { box(g, 50, 30, 140, 180, 10); box(g, 65, 45, 110, 110, 4); line(g, 68, 145, 105, 100, 130, 128, 148, 112, 172, 145); dot(g, 148, 75, 11); heart(g, 120, 183, 11); } // صورة
  ];
  const shapes = designs.map(draw => {
    const o = document.createElement('canvas'); o.width = o.height = S;
    const g = o.getContext('2d'); g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; g.beginPath(); draw(g); g.stroke();
    const d = g.getImageData(0, 0, S, S).data, pts = [];
    for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) if (d[(y * S + x) * 4 + 3] > 90) pts.push([x / S - .5, y / S - .5]);
    // ترتيب ثابت حسب الزاوية عشان الفك والتركيب يبقى ناعم
    pts.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
    return Array.from({ length: N }, (_, i) => pts[Math.floor(i * pts.length / N)]);
  });
  const c = add('canvas', ''); c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-2;pointer-events:none';
  document.body.prepend(c);
  const x = c.getContext('2d');
  let W, H;
  const resize = () => { const k = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * k; c.height = H * k; x.setTransform(k, 0, 0, k, 0, 0); };
  addEventListener('resize', resize); resize();
  const seeds = Array.from({ length: N }, () => [Math.random() - .5, Math.random() - .5, Math.random() * 6.3]);
  const colors = ['#f1b5c8', '#b9b6ea', '#9fd8cb', '#f0cba8'], light = ['#ae4a6c', '#6660b0', '#27796b', '#98602f'];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let p = 0;
  const frame = time => {
    p += (scrollY / (innerHeight * .85) - p) * .09;
    const i = Math.floor(p), f = p - i;
    let m = Math.min(1, Math.max(0, (f - .25) / .7)); m = m * m * (3 - 2 * m); // الشكل بيثبت شوية وبعدين يتفك
    const from = shapes[i % shapes.length], to = shapes[(i + 1) % shapes.length];
    const burst = Math.sin(m * Math.PI), size = Math.min(W * .9, H * .65, 520);
    const palette = document.body.classList.contains('light-mode') ? light : colors;
    x.clearRect(0, 0, W, H);
    for (let n = 0; n < N; n++) {
      const [sx, sy, ph] = seeds[n], wob = still ? 0 : Math.sin(time / 900 + ph) * 1.5;
      const px = W / 2 + (from[n][0] + (to[n][0] - from[n][0]) * m) * size + sx * burst * W * .9 + wob;
      const py = H / 2 + (from[n][1] + (to[n][1] - from[n][1]) * m) * size + sy * burst * H * .8 + wob;
      x.globalAlpha = .32 - burst * .12; x.fillStyle = palette[n % 4];
      x.beginPath(); x.arc(px, py, n % 9 ? 1.7 : 2.8, 0, 7); x.fill();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  const bar = add('div', 'progress'); document.body.append(bar);
  addEventListener('scroll', () => { bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; }, { passive: true });
  addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.template-card,.feature,.step,.qr-box,.price-box,.faq,.rv-card,.contact-banner,.o-row');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
  }, { passive: true });
  document.querySelector('.showcase')?.classList.add('beam');

  // شريط تحت للموبايل: أهم ٥ حاجات بدوسة واحدة
  const icon = d => `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const dock = add('nav', 'dock'); document.body.append(dock);
  const paintDock = () => {
    dock.innerHTML = [
      ['index.html', 'M3 11 12 4l9 7M5 10v10h14V10', 'الرئيسية', 'Home'],
      ['index.html#templates', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', 'الديزاينز', 'Designs'],
      ['index.html#how', 'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18h.01', 'تطلب إزاي', 'How'],
      ['orders.html', 'M6 8h12l-1 12H7L6 8ZM9 8a3 3 0 0 1 6 0', 'أوردراتي', 'Orders'],
      ['contact.html', 'M4 5h16v11H9l-5 4V5Z', 'كلمنا', 'Contact']
    ].map(([u, d, a, e]) => `<a href="${u}">${icon(d)}<span>${t(a, e)}</span></a>`).join('');
  };

  // قسم العرض وسببه
  const target = document.getElementById('templates');
  let deal = null;
  function paintDeal() {
    deal?.remove(); deal = null;
    if (!target || new Date() >= OFFER_END || typeof templates === 'undefined') return;
    const list = templates.filter(x => Number(x.discount) > 0);
    if (!list.length) return;
    deal = add('section', 'deal beam container', `<h2>${t('عرض بداية 2027', 'New Year 2027 offer')}</h2>
      <p>${t('عشان من حقكو تفرحو في بداية 2027 عملنالكو خصومات علي الديزاينز الاكثر طلبا عشان تكملو الفرحه بويبسايت من 4U', 'A new year is starting, so we discounted selected designs for your first gift of the year.')}</p>
      <div class="clock"></div>
      <ul>${list.map(x => `<li>${en() ? x.en.title : x.ar.title}<b>-${Number(x.discount)}%</b></li>`).join('')}</ul>
      <button type="button" class="btn btn-primary">${t('شوف ديزاينز العرض', 'See the offer designs')}</button>`);
    deal.id = 'offer';
    deal.querySelector('button').onclick = () => (document.querySelector('.ny-btn') || { click: () => target.scrollIntoView() }).click();
    target.before(deal);
    tick();
  }
  function tick() {
    const box = deal && deal.querySelector('.clock');
    if (!box) return;
    let s = Math.max(0, (OFFER_END - Date.now()) / 1000 | 0);
    box.innerHTML = [[86400, t('يوم', 'days')], [3600, t('ساعة', 'hours')], [60, t('دقيقة', 'min')], [1, t('ثانية', 'sec')]]
      .map(([u, l]) => { const v = s / u | 0; s %= u; return `<span><b>${v}</b>${l}</span>`; }).join('');
  }
  setInterval(tick, 1000);
  paintDock(); paintDeal();
  new MutationObserver(() => setTimeout(() => { paintDock(); paintDeal(); })).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
