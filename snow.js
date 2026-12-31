/* تلج الشتا: نقط صغيرة بتنوّر ورا محتوى الموقع.
   بيقف لوحده بعد آخر الشتا. عايز تشيله بدري؟ امسح سطر snow.js من index.html */
(() => {
  const END = new Date(2027, 2, 20); // 20 مارس 2027
  if (new Date() >= END) return;

  const c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  document.body.prepend(c);
  const x = c.getContext('2d');

  // نقطة منوّرة بتترسم مرة واحدة وتتكرر (أخف على الموبايل)
  const dot = color => {
    const d = document.createElement('canvas'); d.width = d.height = 32;
    const g = d.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, color); r.addColorStop(0.35, color); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 32, 32);
    return d;
  };
  const white = dot('rgba(255,255,255,.95)'), blue = dot('rgba(130,160,235,.9)');

  let W = 0, H = 0, flakes = [];
  function resize() {
    const k = Math.min(devicePixelRatio || 1, 2), newW = innerWidth !== W;
    W = innerWidth; H = innerHeight;
    c.width = W * k; c.height = H * k; x.setTransform(k, 0, 0, k, 0, 0);
    if (!newW) return; // شريط المتصفح في الموبايل بيغيّر الطول بس
    flakes = Array.from({ length: W < 700 ? 45 : 90 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      s: 4 + Math.random() * 5,        // الحجم
      v: 12 + Math.random() * 25,      // سرعة النزول
      p: Math.random() * 6.28          // للتمايل واللمعان
    }));
  }
  addEventListener('resize', resize); resize();

  // الكروت والزراير: التلج مش بيترسم فوق مكانها، فيبان إنه وراها
  const SOLID = '.ny-btn,.sf label,.header,.template-card,.addon,.price-box,.price-base,.feature,.step,.faq,.qr-box,.showcase,.floating-badge,.contact-banner,.footer,.btn,.filter-btn,.price-tag,.social-section a,.rv-card,img';
  let solid = [];
  const findSolid = () => { solid = document.querySelectorAll(SOLID); };
  addEventListener('load', findSolid); findSolid();
  setInterval(findSolid, 1500); // الكروت بتتغيّر مع الفلاتر واللغة

  let last = 0;
  let on = true;
  try { on = localStorage.getItem('4u-snow') !== 'off'; } catch (e) {}
  function frame(now) {
    if (!on) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    x.clearRect(0, 0, W, H);
    const img = document.body.classList.contains('light-mode') ? blue : white;
    flakes.forEach(f => {
      f.y += f.v * dt; f.p += dt * 1.4;
      f.x += Math.sin(f.p * 0.7) * 10 * dt;
      if (f.y > H + 10) { f.y = -10; f.x = Math.random() * W; }
      x.globalAlpha = 0.65 + 0.35 * Math.sin(f.p);
      x.drawImage(img, f.x, f.y, f.s, f.s);
    });
    x.globalAlpha = 1;
    solid.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width && r.bottom > 0 && r.top < H) x.clearRect(r.left, r.top, r.width, r.height);
    });
    requestAnimationFrame(frame);
  }
  if (on) requestAnimationFrame(frame); else c.style.display = 'none';

  // زرار تشغيل وقفل التلج جوه الإعدادات
  const panel = document.getElementById('settingsPanel');
  if (panel) {
    const label = document.createElement('label'); label.className = 'settings-label';
    const box = document.createElement('div'); box.className = 'settings-options';
    const btns = [true, false].map(v => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'settings-option';
      b.onclick = () => {
        if (on === v) return;
        on = v;
        try { localStorage.setItem('4u-snow', v ? 'on' : 'off'); } catch (e) {}
        c.style.display = v ? 'block' : 'none';
        if (v) requestAnimationFrame(frame);
        paint();
      };
      box.append(b); return b;
    });
    const paint = () => {
      const en = document.documentElement.lang === 'en';
      label.textContent = en ? 'Snow effect' : 'تأثير التلج';
      btns[0].textContent = en ? '❄ On' : '❄ شغال';
      btns[1].textContent = en ? 'Off' : 'مقفول';
      btns[0].classList.toggle('active', on); btns[1].classList.toggle('active', !on);
    };
    panel.append(label, box);
    document.addEventListener('4u:languagechange', paint);
    paint();
  }
  console.log('4U snow: on');
})();
