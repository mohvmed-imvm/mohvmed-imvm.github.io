/* إحصائيات الزوار (Google Analytics). حط الـ Measurement ID بتاعك مكان الـ X */
(() => {
  const GA_ID = 'G-XXXXXXXXXX';
  if (GA_ID.includes('XXXX')) return;
  const s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.append(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_ID);

  // بنسجّل الديزاين اللي العميل فتحه أو داس يطلبه
  addEventListener('click', e => {
    const hit = e.target.closest('[data-preview], .card-btn-order');
    if (!hit) return;
    const card = hit.closest('.template-card');
    const name = card && card.querySelector('h3');
    if (name) gtag('event', hit.matches('.card-btn-order') ? 'order_click' : 'design_view', { design_name: name.textContent.trim() });
  }, true);

  // العميل وصل لأنهي قسم (مرة واحدة لكل قسم)
  const seen = new IntersectionObserver(list => list.forEach(i => {
    if (!i.isIntersecting) return;
    seen.unobserve(i.target);
    gtag('event', 'section_view', { section_name: i.target.id });
  }), { rootMargin: '0px 0px -40% 0px' });
  addEventListener('load', () => document.querySelectorAll('section[id]').forEach(s => seen.observe(s)));
  // أكّد الأوردر
  addEventListener('click', e => { if (e.target.closest('#cSend')) gtag('event', 'order_sent'); }, true);
})();
