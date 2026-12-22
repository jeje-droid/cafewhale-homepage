(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 앱과 같이 크리스마스 장식은 11월 15일부터 12월 25일까지만 보인다
  const day = new Date(Date.now() + 324e5).toISOString().slice(5, 10);
  document.documentElement.classList.toggle('xmas-off', day < '11-15' || day > '12-25');

  // 첫 화면에 내리는 눈. 손끝이나 마우스가 지나가면 흩어진다
  const sky = document.querySelector('canvas.snow');
  if (sky) {
    const g = sky.getContext('2d');
    const flakes = [];
    // 눈송이 두 가지: 또렷한 것과 눈앞을 지나는 흐린 것
    const puff = (edge) => {
      const c = document.createElement('canvas');
      c.width = c.height = 48;
      const p = c.getContext('2d'), q = p.createRadialGradient(24, 24, 0, 24, 24, 24);
      q.addColorStop(0, '#fff'); q.addColorStop(edge, '#ffffffe0'); q.addColorStop(1, '#fff0');
      p.fillStyle = q; p.fillRect(0, 0, 48, 48);
      return c;
    };
    const dot = puff(0.5), blur = puff(0.12);
    const hand = { x: -999, y: -999, vx: 0, vy: 0 };
    let w = 0, h = 0, last = 0, on = false;
    const fit = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      const r = sky.parentElement;
      w = r.clientWidth; h = r.clientHeight;
      sky.width = w * d; sky.height = h * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      const want = Math.round(Math.min(230, Math.max(80, w * h / 5200)));
      while (flakes.length < want) {
        const z = Math.random() ** 1.7;
        flakes.push({ x: Math.random() * w, y: Math.random() * h, z, s: 20 + z * 74, a: Math.random() * 6.3, vx: 0, vy: 0, r: z > 0.86 ? 5 + z * 7 : 0.9 + z * 3, soft: z > 0.86 });
      }
      flakes.length = want;
      draw(0);
    };
    const draw = (dt) => {
      g.clearRect(0, 0, w, h);
      flakes.forEach((f) => {
        f.a += dt * (0.5 + f.z);
        const dx = f.x - hand.x, dy = f.y - hand.y, near = 1 - Math.hypot(dx, dy) / 130;
        if (near > 0) { f.vx += (dx * 5 + hand.vx * 7) * near * dt; f.vy += (dy * 5 + hand.vy * 7) * near * dt; }
        f.vx *= 1 - Math.min(1, dt * 1.6); f.vy *= 1 - Math.min(1, dt * 1.6);
        f.x += (Math.sin(f.a) * 16 + 8 + f.vx) * dt; f.y += (f.s + f.vy) * dt;
        if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
        if (f.x > w + 8) f.x = -8; else if (f.x < -8) f.x = w + 8;
        g.globalAlpha = f.soft ? 0.34 : 0.45 + f.z * 0.55;
        g.drawImage(f.soft ? blur : dot, f.x - f.r * 1.5, f.y - f.r * 1.5, f.r * 3, f.r * 3);
      });
      hand.vx *= 0.8; hand.vy *= 0.8;
    };
    const loop = (t) => { if (!on) return; draw(Math.min(0.05, (t - last) / 1000)); last = t; requestAnimationFrame(loop); };
    fit();
    addEventListener('resize', fit);
    if (!calm) {
      new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(loop); } }).observe(sky);
      const move = (e) => { const r = sky.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (hand.x > -900) { hand.vx = x - hand.x; hand.vy = y - hand.y; } hand.x = x; hand.y = y; };
      const away = () => { hand.x = hand.y = -999; };
      sky.parentElement.addEventListener('pointermove', move);
      sky.parentElement.addEventListener('pointerdown', move);
      ['pointerleave', 'pointercancel', 'pointerup'].forEach((n) => sky.parentElement.addEventListener(n, (e) => { if (n !== 'pointerup' || e.pointerType !== 'mouse') away(); }));
    }
  }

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

  // 영상은 화면에 보일 때만 재생하고, 유튜브는 가까이 왔을 때 불러온다
  const vids = [...document.querySelectorAll('video[data-play]')];
  if (calm) vids.forEach((v) => { v.controls = true; });
  else {
    const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) v.play().catch(() => { v.controls = true; }); else v.pause();
    }), { threshold: 0.15 });
    vids.forEach((v) => { v.muted = true; io.observe(v); });
    const near = new IntersectionObserver((es) => es.forEach(({ target: t, isIntersecting }) => {
      if (!isIntersecting) return;
      near.unobserve(t);
      const f = document.createElement('iframe');
      const id = t.dataset.tube;
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&playsinline=1&rel=0`;
      f.title = t.dataset.title;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      t.append(f);
    }), { threshold: 0.35 });
    document.querySelectorAll('[data-tube]').forEach((t) => near.observe(t));
  }

  const turn = document.querySelector('.turn');
  if (turn) turn.addEventListener('click', () => {
    const on = document.querySelector('.flip').classList.toggle('on');
    turn.setAttribute('aria-pressed', String(on));
    turn.textContent = on ? '한글로 보기' : '고래어로 보기';
  });

  // 안내 음성. 한 번에 하나만 재생한다
  const talk = document.querySelectorAll('[data-voice]');
  if (talk.length) {
    const voice = new Audio();
    voice.preload = 'none';
    let now = null;
    const mark = () => talk.forEach((b) => b.setAttribute('aria-pressed', String(b === now && !voice.paused && !voice.ended)));
    ['play', 'pause', 'ended', 'error'].forEach((e) => voice.addEventListener(e, mark));
    talk.forEach((b) => b.addEventListener('click', () => {
      if (b === now && !voice.paused) { voice.pause(); return; }
      now = b;
      voice.src = b.dataset.voice;
      voice.play().catch(mark);
    }));
  }

  document.querySelectorAll('.stack article').forEach((a, i) => a.style.setProperty('--i', i));
  if (calm) return;

  // 화면에 들어오면 나타나는 요소 [고르기, 방향]
  const enter = [
    ['.hero-copy > h1, .hero-copy > p, .whisper, .best h2, .all h2, .why-head > *, .tag, .mid, .vision h2, .interior > h2, .history header > *, .rail h2, .crema .wrap > div > *, .note, .ask .call, .year li, .newapp .en, .newapp h2, .newapp h2 + p, .hello h3, .hello h3 + p, .duo dl div, .owner h3, .whale h2, .whale p', ''],
    ['.leaf.sea, .gold > img:first-child, .gold > .cozy, .crema img, .help article:first-child', 'left'],
    ['.leaf.moon, .gold > div:not(.cozy), .gold > img:last-child, .help article:last-child', 'right'],
    ['.screen, .voices li, .duo figure, .quotes li, .cost table, .arches li, .grid img, .cards article, .why article, .steps li, .feature, .tube, .wide, .spread, .years h3', 'zoom'],
  ];
  const seen = new IntersectionObserver((es) => es.forEach(({ target: t, isIntersecting }) => {
    if (!isIntersecting) return;
    seen.unobserve(t);
    t.classList.add('in');
    setTimeout(() => { t.classList.remove('r', 'in', 'left', 'right', 'zoom'); t.style.removeProperty('--d'); }, 2000);
  }), { threshold: 0.08, rootMargin: '0px 0px -7% 0px' });
  enter.forEach(([sel, dir]) => document.querySelectorAll(sel).forEach((t) => {
    if (t.classList.contains('r')) return;
    t.classList.add('r');
    if (dir) t.classList.add(dir);
    const same = [...t.parentElement.children].filter((c) => c.tagName === t.tagName);
    t.style.setProperty('--d', `${Math.min(same.indexOf(t) % 5, 4) * 0.11}s`);
    seen.observe(t);
  }));

  // 스크롤 위치를 CSS 변수로 넘긴다. 휠이 끊겨도 부드럽게 따라가도록 조금씩 좁힌다
  const top = document.querySelector('.top');
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const read = {
    pin: (r, vh, hh) => ['--p', clamp((hh - r.top) / Math.max(1, r.height - (vh - hh)), 0, 1)],
    y: (r, vh) => ['--y', clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1)],
    in: (r, vh, hh) => ['--e', clamp((vh - r.top) / (vh - hh), 0, 1)],
    out: (r) => ['--o', clamp(-r.top / r.height, 0, 1)],
    line: (r, vh) => ['--l', clamp((vh * 0.6 - r.top) / r.height, 0, 1)],
  };
  const items = Object.keys(read).flatMap((k) => [...document.querySelectorAll(`[data-${k}]`)].map((el) => ({ el, k, now: null })));
  const stage = document.querySelector('.values');
  let step = -1;
  const setStep = (p) => {
    const n = Math.min(2, Math.floor(p * 3));
    if (n === step) return;
    step = n;
    stage.style.setProperty('--rows', [0, 1, 2].map((i) => (i === n ? '2fr' : '1fr')).join(' '));
    stage.querySelectorAll('.stick > div:not(.views)').forEach((d, i) => d.classList.toggle('on', i === n));
    stage.querySelectorAll('.view').forEach((d, i) => d.classList.toggle('on', i === n));
  };
  if (stage) stage.querySelectorAll('.stick > div:not(.views)').forEach((d, i) => d.addEventListener('click', () => {
    const r = stage.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top - top.offsetHeight + (r.height - innerHeight + top.offsetHeight) * (i + 0.5) / 3, behavior: 'smooth' });
  }));
  let busy = false;
  const frame = () => {
    const hh = top.offsetHeight;
    let moving = false;
    const goal = items.map((it) => read[it.k](it.el.getBoundingClientRect(), innerHeight, hh));
    items.forEach((it, i) => {
      const [name, v] = goal[i];
      const next = it.now === null || Math.abs(v - it.now) < 0.0008 ? v : it.now + (v - it.now) * 0.16;
      if (next === it.now) return;
      it.now = next;
      if (next !== v) moving = true;
      it.el.style.setProperty(name, next.toFixed(4));
      if (it.el === stage) setStep(next);
    });
    busy = moving;
    if (moving) requestAnimationFrame(frame);
  };
  const wake = () => { if (!busy) { busy = true; requestAnimationFrame(frame); } };
  const track = document.querySelector('.track');
  const size = () => { if (track) track.style.setProperty('--w', `${Math.max(0, track.offsetWidth - innerWidth)}px`); wake(); };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', size);
  addEventListener('load', size);
  frame();
  size();

  const links = [...document.querySelectorAll('.sub a')];
  if (links.length) {
    const spy = () => {
      let cur = null;
      links.forEach((a) => { if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * 0.45) cur = a; });
      links.forEach((a) => a.classList.toggle('on', a === cur));
    };
    addEventListener('scroll', spy, { passive: true });
    spy();
  }
})();
