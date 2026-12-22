(() => {
  document.documentElement.classList.add('js');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const nav = document.getElementById('nav');
  const burger = document.querySelector('.burger');
  const setNav = (open) => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  burger.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); burger.focus(); }
  });

  const tabs = [...document.querySelectorAll('[role=tab]')];
  const show = (tab) => tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      show(next);
      next.focus();
    });
  });
  if (tabs.length) show(tabs[0]);

  const slides = [...document.querySelectorAll('#slides > img')];
  if (slides.length) {
    let at = 0;
    let timer;
    const go = (n) => {
      slides[at].classList.remove('on');
      at = (n + slides.length) % slides.length;
      slides[at].classList.add('on');
      document.getElementById('now').textContent = at + 1;
    };
    const run = () => { clearInterval(timer); if (!calm) timer = setInterval(() => go(at + 1), 5000); };
    document.getElementById('prev').addEventListener('click', () => { go(at - 1); run(); });
    document.getElementById('next').addEventListener('click', () => { go(at + 1); run(); });
    run();
  }

  const cups = [...document.querySelectorAll('#cups img')];
  if (cups.length) {
    let shift = 0;
    const place = () => cups.forEach((c, i) => {
      const n = cups.length;
      let p = (i + shift) % n;
      if (p > n / 2) p -= n;
      c.dataset.pos = Math.max(-3, Math.min(3, p));
    });
    place();
    if (!calm) setInterval(() => { shift += 1; place(); }, 2800);
  }
})();
