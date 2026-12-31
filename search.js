/* بحث ذكي + فلتر القسم + فلتر السعر فوق القوالب */
(() => {
  const grid = document.getElementById('templatesGrid');
  const chips = document.getElementById('filters');
  if (!grid || !chips) return;
  const t = (ar, en) => (document.documentElement.lang === 'en' ? en : ar);

  // كلام عربي (أو فرانكو) ومقابله في أسامي الديزاينات. زوّد براحتك
  const WORDS = {
    'ميلاد': 'birthday', 'تورته': 'cake birthday', 'كيك': 'cake', 'امنيه': 'wish', 'ويش': 'wish',
    'جواب': 'letter', 'رساله': 'letter message', 'ليتر': 'letter', 'مسج': 'message', 'كتاب': 'book', 'بوك': 'book',
    'شات': 'chat', 'محادثه': 'chat', 'كوره': 'football', 'فوتبول': 'football', 'راديو': 'radio',
    'بوكس': 'box', 'صندوق': 'box', 'علبه': 'box', 'كريسماس': 'christmas', 'شجره': 'tree', 'سنه': 'year', 'جديده': 'new', 'نيو': 'new',
    'تخرج': 'graduation', 'نجاح': 'graduation', 'حب': 'love', 'لوف': 'love', 'فالنتين': 'valentine', 'سوري': 'sorry', 'اسف': 'sorry',
    'مكالمه': 'call', 'كول': 'call', 'سري': 'secure', 'سيكيور': 'secure', 'باسورد': 'password', 'باسوورد': 'password',
    'منتصف': 'midnight', 'ميدنايت': 'midnight', 'ازرق': 'blue', 'بينك': 'pink', 'وردي': 'pink', 'بنفسجي': 'purple', 'احمر': 'burgundy', 'ولد': 'boy'
  };
  const norm = s => String(s || '').toLowerCase().replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^a-z0-9\u0621-\u064A]+/g, ' ').trim();
  const bare = w => (w.length > 4 && w.startsWith('ال') ? w.slice(2) : w);
  // عدد الحروف المختلفة بين كلمتين (بيحسب تبديل حرفين غلطة واحدة)
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  const allowed = w => (w.length <= 2 ? 0 : w.length <= 5 ? 1 : 2);
  const close = (w, list) => list.some(x => distance(w, x) <= allowed(w));
  // قد إيه كلمة البحث مطابقة للكارت (0 = مش مطابقة)
  function score(word, card) {
    const w = bare(word);
    if (card.title.join(' ').includes(w)) return 10;
    const key = Object.keys(WORDS).find(k => k === w) || Object.keys(WORDS).find(k => w.length > 2 && distance(w, k) <= (w.length > 4 ? 1 : 0));
    if (key && WORDS[key].split(' ').some(x => card.title.includes(x))) return 8;
    if (card.all.includes(w)) return 5;
    if (close(w, card.title)) return 6;
    if (key && WORDS[key].split(' ').some(x => card.all.includes(x))) return 3;
    return w.length > 4 && close(w, card.words) ? 2 : 0;
  }

  const css = document.createElement('style');
  css.textContent = `.sf{display:flex;gap:8px;max-width:560px;margin:0 auto 12px}
.sf label{display:flex;align-items:center;gap:8px;box-sizing:border-box;height:40px;min-width:0;padding:0 14px;border:1px solid rgba(237,160,182,.35);border-radius:12px;color:var(--muted);transition:border-color .2s}
.sf label:focus-within{border-color:var(--pink)}
.sf input{width:100%;min-width:0;height:100%;padding:0;border:0;outline:0;background:none;color:var(--text);font:inherit;font-size:16px}
.sf input::placeholder{color:var(--muted);font-size:13px}
.sf svg{flex:none}
.sf .sf-qw{flex:1}
.sf .sf-pw{flex:0 0 112px}
.sf-pw span{flex:none;font-size:11px}
#filters{display:flex;flex-wrap:nowrap;justify-content:safe center;gap:6px;max-width:100%;margin:0 0 20px;padding:2px 0;overflow-x:auto;scrollbar-width:none}
#filters::-webkit-scrollbar{display:none}
#filters .filter-btn{flex:none;min-height:0;padding:6px 13px;border:1px solid var(--line);border-radius:20px;background:transparent;box-shadow:none;color:var(--muted);font-size:12px;font-weight:600;white-space:nowrap}
#filters .filter-btn.active{border-color:var(--pink);background:rgba(237,160,182,.12);color:var(--text)}
#filters .filter-btn[data-filter=all]{display:none}
.sf-note{margin:0 0 14px;text-align:center;color:var(--muted);font-size:13px}
.sf-note:empty{display:none}
.template-card.sf-hide{display:none!important}
/* الشكل والحركة */
.sf label{height:46px;border:1px solid transparent;border-radius:16px;background:linear-gradient(var(--bg),var(--bg)) padding-box,linear-gradient(120deg,rgba(237,160,182,.7),rgba(183,180,231,.35),rgba(237,160,182,.15)) border-box;box-shadow:0 6px 20px rgba(0,0,0,.14);transition:transform .25s,box-shadow .25s;animation:sfIn .6s cubic-bezier(.2,.8,.3,1) both}
.sf .sf-pw{animation-delay:.08s}
.sf label:focus-within{transform:translateY(-2px);box-shadow:0 0 0 3px rgba(237,160,182,.18),0 10px 26px rgba(237,160,182,.22)}
.sf label svg{transition:transform .3s,color .3s}
.sf label:focus-within>svg{color:var(--pink);transform:rotate(-12deg) scale(1.15)}
.sf input::-webkit-search-cancel-button{display:none}
.sf .sf-x{display:flex;flex:none;align-items:center;justify-content:center;width:22px;height:22px;margin-inline-end:-6px;padding:0;border:0;border-radius:50%;background:rgba(237,160,182,.18);color:var(--pink);cursor:pointer;animation:sfPop .25s ease both}
.sf .sf-x[hidden]{display:none}
.sf .sf-pw{flex-basis:128px;gap:6px;padding:0 12px}
#filters .filter-btn{transition:transform .2s,background .25s,color .25s,border-color .25s}
#filters .filter-btn:hover{transform:translateY(-2px);border-color:var(--pink);color:var(--text)}
#filters .filter-btn:active{transform:scale(.94)}
#filters .filter-btn.active{border-color:transparent;background:linear-gradient(120deg,#eda0b6,#bab7e8);color:#141d29;animation:sfPop .35s ease}
.template-card.sf-in{animation:sfIn .45s cubic-bezier(.2,.8,.3,1) both}
/* شفافين: لون بيتحرك وراهم، ولما العميل يكتب نور بيلف حوالين الإطار */
@property --sfa{syntax:'<angle>';inherits:false;initial-value:0deg}
.sf label{position:relative;background:transparent;border:1px solid rgba(237,160,182,.3);box-shadow:none}
.sf label:focus-within{border-color:rgba(237,160,182,.3);box-shadow:none;transform:none}
.sf label::before{content:'';position:absolute;inset:0;z-index:-1;border-radius:16px;background:linear-gradient(90deg,#eda1b6, #f2baca, #f2baca, #e8b5c3, #f0aec1);background-size:300% 100%;filter:blur(10px);opacity:.2;animation:sfFlow 10s linear infinite;transition:opacity .35s;pointer-events:none}
.sf label:focus-within::before{opacity:0}
.sf label::after{content:'';position:absolute;inset:-1px;padding:1.5px;border-radius:16px;background:conic-gradient(from var(--sfa),transparent 0 60%,rgba(237,160,182,.85) 82%,rgba(186,183,232,.6) 93%,transparent);-webkit-mask:linear-gradient(#000000 0 0) content-box,linear-gradient(#000000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity .3s;pointer-events:none}
.sf label:focus-within::after{opacity:1;animation:sfSpin 3.5s linear infinite}
@keyframes sfFlow{to{background-position:300% 0}}
@keyframes sfSpin{to{--sfa:360deg}}
@media (prefers-reduced-motion:reduce){.sf label::before,.sf label:focus-within::after{animation:none}}
@keyframes sfIn{from{opacity:0;translate:0 14px}}
@keyframes sfPop{50%{scale:1.08}}
@media (prefers-reduced-motion:reduce){.sf label,.sf .sf-x,#filters .filter-btn.active,.template-card.sf-in{animation:none}}`;
  document.head.append(css);

  const bar = document.createElement('div'); bar.className = 'sf';
  bar.innerHTML = `<label class="sf-qw"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input class="sf-q" type="search" autocomplete="off"><button type="button" class="sf-x" hidden><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></label>
    <label class="sf-pw"><input class="sf-p" type="text" inputmode="numeric"><span></span><button type="button" class="sf-x" hidden><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></label>`;
  const note = document.createElement('div'); note.className = 'sf-note'; note.setAttribute('role', 'status');
  chips.before(bar);
  grid.before(note);
  const q = bar.querySelector('.sf-q'), price = bar.querySelector('.sf-p');

  function labels() {
    q.placeholder = t('بتدور على ديزاين معين؟', 'Search designs');
    price.placeholder = t('السعر', 'Price');
    bar.querySelector('.sf-pw span').textContent = t('ج.م', 'EGP');
    q.setAttribute('aria-label', q.placeholder); price.setAttribute('aria-label', price.placeholder);
  }

  function apply() {
    bar.querySelectorAll('label').forEach(l => { l.querySelector('.sf-x').hidden = !l.querySelector('input').value; });
    const words = norm(q.value).split(' ').filter(Boolean);
    const wanted = Number(norm(price.value).replace(/\D/g, ''));
    const items = [...grid.querySelectorAll('.template-card')].map(el => {
      const title = norm(el.querySelector('.card-content h3')?.textContent).split(' ');
      const all = norm(el.textContent);
      const cost = Number(norm(el.querySelector('.card-price strong')?.textContent).replace(/\D/g, ''));
      const card = { title, all, words: all.split(' ') };
      const scores = words.map(w => score(w, card));
      const inPrice = !wanted || (cost && Math.abs(cost - wanted) <= 50);
      const inCategory = !el.classList.contains('hidden');
      return { el, cost, ok: inPrice && inCategory, all: scores.every(s => s > 0), total: scores.reduce((a, b) => a + b, 0) };
    });
    let shown = items.filter(i => i.ok && i.all);
    let message = '';
    // مفيش حاجة مطابقة لكل الكلام: نعرض أقرب حاجة
    if (words.length && !shown.length) {
      shown = items.filter(i => i.ok && i.total > 0);
      if (shown.length) message = t('دي أقرب نتايج للي كتبته', 'Closest matches');
    }
    // الأقرب في البحث الأول، ولو فيه سعر: الأقرب للسعر
    const rank = i => -i.total * 1000 + (wanted ? Math.abs(i.cost - wanted) : 0);
    items.forEach(i => {
      const show = shown.includes(i);
      i.el.classList.toggle('sf-hide', !show);
      i.el.style.order = show && (words.length || wanted) ? String(Math.round(rank(i))) : '';
      if (show && (words.length || wanted)) i.el.classList.add('visible', 'active', 'show');
    });
    if (!shown.length) message = t('مفيش ديزاين بالمواصفات دي، جرّب كلمة أو سعر تاني.', 'No designs match. Try another word or price.');
    note.textContent = message;
  }

  // الكروت بتطلع بحركة خفيفة كل ما النتيجة تتغيّر
  const animate = () => {
    const cards = [...grid.querySelectorAll('.template-card:not(.sf-hide):not(.hidden):not(.flipped)')];
    cards.forEach(c => c.classList.remove('sf-in'));
    void grid.offsetWidth;
    cards.forEach(c => c.classList.add('sf-in'));
  };
  let timer;
  const changed = () => { apply(); clearTimeout(timer); timer = setTimeout(animate, 250); };
  q.oninput = price.oninput = changed;
  // زرار ✕ بيمسح الخانة
  bar.querySelectorAll('.sf-x').forEach(b => {
    b.setAttribute('aria-label', 'Clear');
    b.onclick = e => { e.preventDefault(); b.parentElement.querySelector('input').value = ''; changed(); };
  });
  // الكارت يرجع لطبيعته بعد الحركة عشان قلبة الأوردر تشتغل
  grid.addEventListener('animationend', e => e.target.classList.remove('sf-in'));
  // دوسة تانية على القسم المختار بتلغيه وترجّع كل الديزاينز
  chips.addEventListener('click', e => {
    const b = e.target.closest('.filter-btn');
    if (!b) return;
    if (b.dataset.filter !== 'all' && b.classList.contains('active')) {
      e.stopPropagation();
      chips.querySelector('[data-filter="all"]')?.click();
    }
    setTimeout(changed);
  }, true);
  new MutationObserver(apply).observe(grid, { childList: true });
  new MutationObserver(() => setTimeout(() => { labels(); apply(); })).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  labels(); apply();
})();
