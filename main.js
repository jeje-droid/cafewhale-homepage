const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const boot = () => {

  // 앱과 같이 크리스마스 장식은 11월 15일부터 12월 25일까지만 보인다
  const day = new Date(Date.now() + 324e5).toISOString().slice(5, 10);
  document.documentElement.classList.toggle('xmas-off', day < '11-15' || day > '12-25');

  // 주소로 들어올 때는 그 자리에서 바로 시작하고, 그 뒤 이동만 부드럽게 한다
  addEventListener('load', () => setTimeout(() => document.documentElement.classList.add('glide-on'), 300));

  // 휴대폰의 창업문의 단추: 내리면 숨고 올리면 나온다. 맨 위와 맨 아래에서는 늘 보인다
  const call = document.querySelector('.quick');
  let from = scrollY;
  addEventListener('scroll', () => {
    const end = document.documentElement.scrollHeight - innerHeight;
    const y = Math.min(end, Math.max(0, scrollY));
    if (y < 40 || y > end - 40) { call.classList.remove('down'); from = y; }
    else if (Math.abs(y - from) > 8) { call.classList.toggle('down', y > from); from = y; }
  }, { passive: true });
  addEventListener('leap', () => { call.classList.remove('down'); from = scrollY; });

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
      new IntersectionObserver((es) => { const was = on; on = es[es.length - 1].isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(loop); } }).observe(sky);
      const move = (e) => { const r = sky.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (hand.x > -900) { hand.vx = x - hand.x; hand.vy = y - hand.y; } hand.x = x; hand.y = y; };
      const away = () => { hand.x = hand.y = -999; };
      sky.parentElement.addEventListener('pointermove', move);
      sky.parentElement.addEventListener('pointerdown', move);
      ['pointerleave', 'pointercancel', 'pointerup'].forEach((n) => sky.parentElement.addEventListener(n, (e) => { if (n !== 'pointerup' || e.pointerType !== 'mouse') away(); }));
    }
  }

  const nav = document.getElementById('nav');
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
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

  // 첫 화면: 고래 컵, 김 나는 크레마 커피, 솟는 고래를 짧게 이어 저절로 반복한다
  // 세 장면이 같은 속도로 다가오고, 초점이 풀린 사이에 다음 장면으로 바뀐다. 영상이 준비되지 않으면 컵에 머문다
  const reel = document.querySelector('.reel');
  if (reel && !calm) {
    const cuts = [...reel.querySelectorAll('.rl')], stay = [2.2, 2.6, 3.6];
    const melt = 1.6;
    const clip = cuts.map((c) => c.querySelector('video'));
    const mist = cuts[1].querySelector('canvas'), g = mist.getContext('2d'), puff = document.createElement('canvas');
    puff.width = puff.height = 128;
    const m = puff.getContext('2d'), q = m.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, '#ffffff'); q.addColorStop(0.45, '#ffffff66'); q.addColorStop(1, '#ffffff00');
    m.fillStyle = q; m.fillRect(0, 0, 128, 128);
    let w = 0, h = 0, on = false, last = 0, cur = 0, t = 0, due = 0, puffs = [], prev = -1;
    const size = () => { w = reel.clientWidth; h = reel.clientHeight; mist.width = w / 2; mist.height = h / 2; g.setTransform(0.5, 0, 0, 0.5, 0, 0); };
    size();
    addEventListener('resize', size);
    const blow = (life) => {
      const b = reel.getBoundingClientRect(), v = clip[1].getBoundingClientRect(), k = Math.max(v.width / 960, v.height / 540), up = k * (110 + Math.random() * 90), span = 1.7 + Math.random() * 1.1;
      puffs.push({ x: v.left - b.left + v.width / 2 + (Math.random() - 0.5) * 340 * k, y: v.top - b.top + v.height / 2 - 30 * k - up * span * life, r: k * (45 + Math.random() * 40), up, a: Math.random() * 6.3, life, span });
    };
    const steam = (dt) => {
      for (due += dt * 20; due > 1; due -= 1) blow(0);
      g.clearRect(0, 0, w, h);
      puffs = puffs.filter((p) => (p.life += dt / p.span) < 1);
      puffs.forEach((p) => {
        p.y -= p.up * dt; p.a += dt * 1.8; p.x += Math.sin(p.a) * p.r * 0.5 * dt;
        const r = p.r * (0.7 + p.life * 1.9);
        g.globalAlpha = 0.32 * Math.sin(Math.PI * p.life ** 0.7);
        g.drawImage(puff, p.x - r * 0.62, p.y - r * 1.25, r * 1.24, r * 2.5);
      });
    };
    const drift = (i) => { const n = stay[i] + melt; cuts[i].querySelector('.near').animate([{ transform: 'scale(1.01)' }, { transform: `scale(${1.01 * Math.exp(0.03 * n)})` }], { duration: n * 1000, easing: 'linear', fill: 'both' }); };
    // 바뀌는 동안 초점이 살짝 풀렸다가 다음 장면에서 맞는다. 두 장면은 가장 흐릴 때만 섞인다
    const haze = document.createElement('i');
    haze.className = 'haze';
    reel.append(haze);
    const bloom = (c, u) => {
      const n = Math.max(0, Math.min(1, (u - 0.26) / 0.44)), b = Math.sin(Math.PI * u) ** 2 * Math.max(w, h) * 0.024;
      c.style.opacity = (n * n * (3 - 2 * n)).toFixed(3);
      haze.style.webkitBackdropFilter = haze.style.backdropFilter = b > 0.2 ? `blur(${b.toFixed(1)}px)` : 'none';
    };
    const show = (i) => {
      const old = cur;
      prev = old; cur = i; t = 0;
      cuts.forEach((c, k) => { c.style.zIndex = k === i ? 3 : k === old ? 2 : 1; c.style.visibility = k === i || k === old ? 'visible' : 'hidden'; });
      reel.classList.toggle('go-on', i > 0);
      if (i === 1) { puffs = []; for (let k = 0; k < 34; k += 1) blow(Math.random()); }
      const v = clip[i];
      // 기기가 자동 재생을 막으면 컵에 머문다
      if (v) { v.muted = true; v.currentTime = 0; v.play().catch((e) => { if (e.name === 'NotAllowedError' && cur) { stay[0] = Infinity; show(0); } }); }
      drift(i);
      bloom(cuts[i], 0);
    };
    const step = (now) => {
      if (!on) return;
      const dt = Math.min(1, Math.max(0, (now - last) / 1000)), next = (cur + 1) % 3;
      last = now; t += dt;
      if (cur === 1 || (cur === 2 && t < melt)) steam(Math.min(0.1, dt));
      if (prev >= 0) { bloom(cuts[cur], Math.min(1, t / melt)); if (t >= melt) { cuts[prev].style.visibility = 'hidden'; prev = -1; } }
      if (t > stay[cur] && (!clip[next] || clip[next].readyState >= 3)) show(next);
      requestAnimationFrame(step);
    };
    drift(0);
    new IntersectionObserver((es) => {
      const seen = es[es.length - 1].isIntersecting;
      if (seen === on) return;
      on = seen;
      reel.getAnimations({ subtree: true }).forEach((a) => { if (a.playState !== 'finished') a[on ? 'play' : 'pause'](); });
      if (on) {
        clip.forEach((v) => { if (v) v.preload = 'auto'; });
        if (clip[cur]) clip[cur].play().catch(() => {});
        last = performance.now(); requestAnimationFrame(step);
      } else clip.forEach((v) => { if (v) v.pause(); });
    }, { threshold: 0.1 }).observe(reel);
  }

  // 영상은 화면에 보일 때만 재생하고, 유튜브는 가까이 왔을 때 불러온다
  const vids = [...document.querySelectorAll('video[data-play]')];
  if (calm) vids.forEach((v) => { v.controls = true; });
  else {
    const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) v.play().catch((e) => { if (e.name === 'NotAllowedError') v.controls = true; }); else v.pause();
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

  // 실제 앱 체험 화면(kiosk/)을 1280x720으로 띄워 자리에 맞게 줄인다
  const embed = (box) => {
    if (box.querySelector('iframe')) return;
    const f = document.createElement('iframe');
    f.src = 'kiosk/index.html';
    f.title = '만월경 머신 앱 체험';
    f.addEventListener('load', () => box.classList.add('ready'));
    new ResizeObserver(() => box.style.setProperty('--fit', box.clientWidth / 1280)).observe(box);
    box.append(f);
  };
  // 머신 모형의 시점. 스크롤 위치가 곧 카메라 위치라서 따로 움직이는 구간이 없다
  // 휠이 한 칸씩 끊겨 들어와도 속도가 이어지게 따라간다
  const follow = (o, goal, dt) => {
    const w = 15, c = o.x - goal, q = (o.v + w * c) * dt, d = Math.exp(-w * dt);
    o.v = (o.v - w * q) * d; o.x = goal + (c + q) * d;
    if (Math.abs(o.x - goal) < 0.0004 && Math.abs(o.v) < 0.004) { o.x = goal; o.v = 0; }
    return o.x;
  };
  const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const view = (rig, key) => {
    const spot = [...rig.querySelectorAll('.spot')].find((s) => s.hash.slice(1) === key), till = key === 'earn' || key === 'paper';
    const [x, y, z] = till ? [49.3, 25.5, 3.7] : spot ? spot.dataset.cam.split(' ').map(Number) : [50, 50, 1];
    return { x, y, s: Math.log(z), k: spot || till ? 1 : 0, live: key === 'screen' || key === 'remote' || till ? 1 : 0, earn: key === 'earn' ? 1 : 0, paper: key === 'paper' ? 1 : 0, brew: key === 'brew' ? 1 : 0, care: key === 'care' ? 1 : 0, solo: key === 'customer' || key === 'owner' ? 1 : 0 };
  };
  const late = (n) => Math.max(0, Math.min(1, (n - 0.45) / 0.5));
  const between = (a, b, t) => {
    const e = smooth(t), o = {};
    if (e <= 0) return a;
    if (e >= 1) return b;
    // 가까이 본 곳에서 다른 곳으로 옮길 때는 살짝 물러났다가 다가간다
    const away = Math.min(a.s, b.s, Math.hypot(a.x - b.x, a.y - b.y) / 100) * 4 * e * (1 - e);
    o.s = a.s + (b.s - a.s) * e - away;
    ['x', 'y'].forEach((q) => { o[q] = b.s >= a.s ? b[q] - (b[q] - a[q]) * (1 - e) * Math.exp(a.s - o.s) : a[q] - (a[q] - b[q]) * e * Math.exp(b.s - o.s); });
    o.k = a.k + (b.k - a.k) * e;
    ['live', 'brew', 'care', 'solo', 'earn', 'paper'].forEach((q) => { o[q] = a[q] && b[q] ? 1 : Math.max(a[q] * late(1 - e), b[q] * late(e)); });
    return o;
  };
  const along = (views, f) => { const i = Math.min(views.length - 2, Math.max(0, Math.floor(f))); return between(views[i], views[i + 1], Math.max(0, Math.min(1, f - i))); };
  const pose = (rig, v, key) => {
    const z = Math.exp(v.s);
    rig.querySelector('.world').style.transform = `translate(${(50 - v.x * z).toFixed(3)}%,${(50 - v.y * z).toFixed(3)}%) scale(${z.toFixed(4)})`;
    ['k', 'live', 'brew', 'care', 'solo', 'earn', 'paper'].forEach((q) => rig.parentElement.style.setProperty(`--${q}`, v[q].toFixed(3)));
    rig.classList.toggle('close', v.k > 0.3);
    if (rig.dataset.at !== key) rig.dataset.at = key;
  };
  const ready = (rig) => {
    const tills = rig.querySelector('.tills');
    if (tills) new ResizeObserver(() => tills.style.setProperty('--fit', tills.clientWidth / 1280)).observe(tills);
    new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); embed(rig.querySelector('.live')); } }, { rootMargin: '600px' }).observe(rig);
  };
  // 손님 쪽지를 화면 폭에 맞춰 네 줄이나 세 줄로 나눈다. 끊김 없이 이어지게 줄마다 두 벌씩 놓는다
  const slope = document.querySelector('.slope'), slim = matchMedia('(max-width: 560px)');
  if (slope) {
    const notes = [...slope.children];
    const deal = () => {
      const n = slim.matches ? 3 : 4;
      slope.style.setProperty('--lines', n);
      slope.style.setProperty('--len', (notes.length / n).toFixed(2));
      slope.replaceChildren(...Array.from({ length: n }, (_, k) => {
        const line = document.createElement('div'), own = notes.filter((_, i) => i % n === k);
        line.append(...own, ...own.map((s) => { const c = s.cloneNode(true); c.firstElementChild.alt = ''; return c; }));
        return line;
      }));
    };
    deal();
    slim.addEventListener('change', deal);
    // 가까이 왔을 때 사진을 받고, 보일 때만 흐른다
    new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); slope.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); } }, { rootMargin: '900px' }).observe(slope.parentElement);
    new IntersectionObserver((es) => slope.classList.toggle('flow-on', es[es.length - 1].isIntersecting)).observe(slope.parentElement);
  }
  // 머신과 앱: 설명을 내리고 올리는 만큼 머신의 시점과 글의 밝기가 따라간다. 번호를 누르면 그곳으로 바로 다가간다
  const lab = document.getElementById('lab');
  if (lab) {
    const rig = lab.querySelector('.rig'), bay = lab.querySelector('.bay'), panes = [...lab.querySelectorAll('.pane')], views = panes.map((p) => view(rig, p.id));
    const where = () => {
      const b = bay.getBoundingClientRect(), beside = b.width < lab.clientWidth * 0.9;
      const from = innerHeight * 0.92, to = beside ? innerHeight * 0.3 : b.bottom + (innerHeight - b.bottom) * 0.12;
      let f = 0;
      panes.forEach((p, i) => { if (i) f += Math.max(0, Math.min(1, (from - p.getBoundingClientRect().top) / (from - to))); });
      return f;
    };
    let f = null, soft = null, last = 0, run = false, now = null, fly = null;
    const flyTo = (i) => { if (i >= 0) { fly = { i, from: now, t0: performance.now() }; wake(); } };
    const tick = (time) => {
      const goal = where(), dt = Math.min(0.1, (time - last) / 1000);
      last = time;
      if (!soft || calm) soft = { x: goal, v: 0 };
      f = follow(soft, goal, Math.max(0.001, dt));
      const seen = calm ? Math.round(f) : f;
      panes.forEach((p, i) => p.style.setProperty('--on', Math.max(0, Math.min(1, 1.25 - Math.abs(seen - i) * 1.25)).toFixed(3)));
      let at = Math.round(seen);
      if (fly) {
        const u = calm || !fly.from ? 1 : Math.min(1, (time - fly.t0) / 1100);
        now = u < 1 ? between(fly.from, views[fly.i], u) : views[fly.i];
        at = fly.i;
        // 고른 칸에 닿으면 다시 스크롤에 맡긴다
        if (u === 1 && (Math.abs(f - fly.i) < 0.01 || time - fly.t0 > 2500)) fly = null;
      } else now = along(views, seen);
      pose(rig, now, panes[at].id);
      run = !!fly || f !== goal || soft.v !== 0;
      if (run) requestAnimationFrame(tick);
    };
    const wake = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); } };
    lab.addEventListener('click', (e) => { const a = e.target.closest('a[href*="#"]'); if (a) flyTo(panes.findIndex((p) => `#${p.id}` === a.hash)); });
    ['wheel', 'touchmove'].forEach((n) => addEventListener(n, () => { if (fly && fly.from) { fly = null; } }, { passive: true }));
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    ready(rig);
    const land = () => { soft = null; fly = null; now = null; flyTo(panes.findIndex((p) => `#${p.id}` === location.hash)); wake(); };
    addEventListener('leap', land);
    land();
    tick(performance.now());
  }
  document.querySelectorAll('[data-app=now]').forEach((box) => new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); embed(box); } }, { rootMargin: '400px' }).observe(box));
  const wideApp = document.querySelector('.wide-app');
  if (wideApp) {
    document.querySelector('.full').addEventListener('click', () => { wideApp.showModal(); embed(wideApp.querySelector('.app')); });
    wideApp.querySelector('.shut').addEventListener('click', () => wideApp.close());
  }

  if (calm) return;

  // 화면에 들어오면 나타나는 요소 [고르기, 방향]
  const enter = [
    ['.main h1, .main p, .whisper, .best h2, .all h2, .why-head > *, .tag, .mid, .vision h2, .interior > h2, .history header > *, .rail h2, .crema .wrap > div > *, .note, .ask .call, .year li, .try h2, .try h2 + p, .next h2, .qa header, .qa .big, .qa .big + p, .ans details, .desk h2, .desk .can div, .owner h3, .whale h2, .whale p', ''],
    ['.leaf.sea, .gold > img:first-child, .gold > .cozy, .crema img, .help article:first-child', 'left'],
    ['.leaf.moon, .gold > div:not(.cozy), .gold > img:last-child, .help article:last-child', 'right'],
    ['.till, .ans .sms, .quotes li, .arches li, .grid img, .cards article, .why article, .steps li, .feature, .tube, .wide, .years h3', 'zoom'],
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
  const tour = document.querySelector('.show');
  const acts = tour ? [...tour.querySelectorAll('.acts article')] : [], rigs = tour && tour.querySelector('.rig'), stops = ['all', ...(tour ? [...tour.querySelectorAll('.stops a')].flatMap((a) => (a.hash === '#screen' ? ['screen', 'earn', 'paper'] : a.hash.slice(1))) : [])], shots = tour ? stops.map((k) => view(rigs, k)) : [];
  if (tour) ready(rigs);
  // 번호 일곱 개를 차례로 지난다. 1번은 주문, 포인트 적립, 영수증 세 구간이다. 번호를 누르면 사이를 건너뛰고 바로 다가간다
  const last = stops.length - 1, gap = 0.964 / Math.max(1, last), span = gap * 0.8, knobs = tour ? [...tour.querySelectorAll('.stops a')] : [];
  let hop = null, spotNow = null, words = 0, tall = [];
  // 휴대폰에서 장면마다 글이 차지하는 높이를 재서, 짧은 장면은 글을 내리고 그림을 키운다
  if (tour) {
    const room = tour.querySelector('.acts'), bay = tour.querySelector('.bay'), put = (k, v) => tour.style.setProperty(k, v);
    const gauge = () => {
      const most = Math.max(...acts.map((a) => a.offsetHeight));
      tall = acts.map((a) => most - a.offsetHeight);
      put('--bh', bay.offsetHeight); put('--ah', room.offsetHeight); put('--rw', rigs.offsetWidth); put('--lf', parseFloat(getComputedStyle(room, '::after').height) || 0);
      slide();
    };
    const ro = new ResizeObserver(gauge);
    [bay, ...acts].forEach((e) => ro.observe(e));
  }
  const slide = () => {
    if (!tall.length) return;
    const x = clamp(words, 0, tall.length - 1), n = Math.floor(x);
    tour.style.setProperty('--sl', (tall[n] + ((tall[n + 1] ?? tall[n]) - tall[n]) * (x - n)).toFixed(1));
  };
  const setAct = (p) => {
    const f = stops.slice(1).reduce((n, _, k) => n + clamp((p - 0.02 - k * gap) / span, 0, 1), 0), i = Math.min(last - 1, Math.floor(f)), e = i + smooth(f - i);
    const u = hop ? Math.min(1, (performance.now() - hop.t0) / 1000) : 1;
    acts.forEach((a, n) => {
      const past = hop && u < 0.5, d = (past ? hop.words : e) - n, o = clamp(1 - Math.abs(d) * 2, 0, 1) * (hop ? Math.abs(u * 2 - 1) : 1);
      a.style.opacity = o.toFixed(3);
      a.style.transform = `translateY(${(-d * 70).toFixed(1)}px)`;
      a.style.visibility = o > 0.01 ? 'visible' : 'hidden';
    });
    const goal = along(shots, f), at = Math.round(f);
    spotNow = u < 1 ? between(hop.from, goal, u) : goal;
    if (u === 1) { hop = null; words = e; slide(); } else { const t = smooth(u), keep = words; words = keep + (e - keep) * t; slide(); words = keep; }
    pose(rigs, spotNow, stops[at]);
    const lit = stops[at] === 'earn' || stops[at] === 'paper' ? 'screen' : stops[at];
    knobs.forEach((a) => { const me = a.hash.slice(1) === lit; a.classList.toggle('on', me); if (me) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  if (tour) tour.addEventListener('click', (e) => {
    const a = e.target.closest('.stops a, .spot');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const r = tour.getBoundingClientRect(), hh = top.offsetHeight, k = stops.indexOf(a.hash.slice(1)) - 1;
    hop = { from: spotNow, words, t0: performance.now() };
    scrollTo({ top: scrollY + r.top - hh + (r.height - innerHeight + hh) * (0.02 + k * gap + (span + gap) / 2), behavior: 'instant' });
    wake();
  });
  // 전체 메뉴판에서 세트로 다가가 훑고, 메뉴판 속 보름달로 다가가면 그 달이 금액권의 달이 된다
  const part = (p, a, b) => clamp((p - a) / (b - a), 0, 1), ease = (t) => t * t * (3 - 2 * t);
  const board = (counter) => {
    const stick = counter.querySelector('.stick'), kb = stick.querySelector('.kb'), sets = [...kb.querySelectorAll('.set')], ad = kb.querySelector('.ad'), tab = kb.querySelectorAll('.kb-top span')[5], pile = stick.querySelector('.passes');
    const [sea, navy, luna] = pile.children, [all, set, pass] = stick.querySelectorAll('article'), steps = [...pass.querySelectorAll('li')];
    // 카드 너비를 1로 볼 때 금액권 밤바다의 달 자리(가로, 세로, 지름)와 700x783 광고 그림 속 달 자리
    const inCard = [0.749, 0.09, 0.121], inAd = [451, 137, 65];
    let W = 0, H, L, T, P, big, cx, cy, veil, home, row, end, moon, now = 0;
    const sizeCounter = () => {
      const w = stick.clientWidth, h = stick.clientHeight, tall = w <= h;
      W = kb.offsetWidth; H = kb.offsetHeight; L = kb.offsetLeft; T = kb.offsetTop;
      const rw = tall ? w : w * 0.55, rh = tall ? pass.offsetTop : h, rowH = tall ? set.offsetTop : h;
      veil = tall ? [h - rowH + 8, h - rh + 8] : null;
      cx = tall ? w / 2 : w * 0.7; cy = rh / 2;
      const at = (el) => { const g = kb.getBoundingClientRect(), r = el.getBoundingClientRect(), k = g.width / W; return { x: (r.left - g.left) / k, y: (r.top - g.top) / k, w: r.width / k, h: r.height / k }; };
      const a = at(sets[0]), b = at(sets[4]), d = at(ad), z = Math.min(rw / (a.w * (tall ? 2.2 : 2.7)), (rowH * 0.74) / a.h);
      const cam = (x, y, m, X, Y) => ({ x: (x / W) * 100, y: (y / H) * 100, s: Math.log(m), k: 0, X, Y });
      const pad = (rw / 2 - Math.min(24, rw * 0.05)) / z, mid = (a.x + b.x + b.w) / 2;
      home = cam(W / 2, H / 2, 1, L + W / 2, T + H / 2);
      row = cam(Math.min(mid, tall ? a.x + pad : a.x + (cx - w * 0.525) / z), a.y + a.h / 2, z, cx, rowH / 2); end = cam(Math.max(mid, b.x + b.w - pad), a.y + a.h / 2, z, cx, rowH / 2);
      P = Math.min(620, rw * 0.92, (rh * (tall ? 0.86 : 0.94)) / 0.84);
      pile.style.width = `${P}px`; pile.style.left = `${cx - P / 2}px`; pile.style.top = `${cy - P * 0.42}px`;
      const c = P * 0.72, ch = c * 0.63, q = Math.max(d.w / 700, d.h / 783);
      big = Math.min(1.5, (rw * 0.92) / c, (rh * 0.9) / ch);
      const m = (inCard[2] * c * big) / (inAd[2] * q);
      moon = cam(d.x + inAd[0] * q + (d.w - 700 * q) * 0.6 - ((inCard[0] - 0.5) * c * big) / m, d.y + inAd[1] * q - ((inCard[1] * c - ch / 2) * big) / m, m, cx, cy);
    };
    // 확대할 때 빈 칸이 보이지 않게 메뉴 사진은 가까이 왔을 때 한꺼번에 받는다
    new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); stick.querySelectorAll('img').forEach((m) => { m.loading = 'eager'; }); } }, { rootMargin: '1800px' }).observe(counter);
    const fly = (a, b, t) => ({ ...between(a, b, t), X: a.X + (b.X - a.X) * smooth(t), Y: a.Y + (b.Y - a.Y) * smooth(t) });
    const say = (a, o, y) => { a.style.opacity = o.toFixed(3); a.style.visibility = o > 0.01 ? 'visible' : 'hidden'; a.style.transform = `translateY(${y.toFixed(1)}px)`; };
    const setCounter = (p = now) => {
      now = p;
      if (!W) sizeCounter();
      const pan = part(p, 0.24, 0.52), v = p < 0.24 ? fly(home, row, part(p, 0.07, 0.24)) : p < 0.52 ? { ...row, x: row.x + (end.x - row.x) * (0.5 - Math.cos(Math.PI * pan) / 2) } : fly(end, moon, part(p, 0.52, 0.68));
      const z = Math.exp(v.s), melt = ease(part(p, 0.665, 0.715)), fan = ease(part(p, 0.72, 0.85)), near = ease(part(p, 0.1, 0.19));
      kb.style.transform = `translate(${(v.X - L - (v.x / 100) * W * z).toFixed(2)}px,${(v.Y - T - (v.y / 100) * H * z).toFixed(2)}px) scale(${z.toFixed(4)})`;
      kb.style.opacity = (1 - ease(part(p, 0.695, 0.735))).toFixed(3);
      kb.style.visibility = p < 0.735 ? 'visible' : 'hidden';
      stick.style.setProperty('--k', near.toFixed(3));
      if (veil) stick.style.setProperty('--veil', `${(veil[0] + (veil[1] - veil[0]) * ease(part(p, 0.54, 0.68))).toFixed(1)}px`);
      const lit = p > 0.2 && p < 0.55 ? Math.min(4, Math.floor(pan * 5)) : -1;
      sets.forEach((c, i) => c.classList.toggle('on', i === lit));
      tab.classList.toggle('on', p > 0.08);
      kb.style.setProperty('--dim', ease(part(p, 0.58, 0.67)).toFixed(3));
      pile.style.opacity = melt.toFixed(3);
      pile.style.visibility = melt > 0 ? 'visible' : 'hidden';
      const c = P * 0.72, back = 1 - fan;
      const put = (el, x, y, k, r) => { el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${k.toFixed(4)})`; };
      put(sea, -0.14 * P * back, (P * 0.42 - c * 0.315) * back, 1 + (big - 1) * back, 7 * fan);
      put(navy, 0, P * 0.4 * back, 1, 1 + 5 * back); put(luna, -P * 0.1 * back, P * 0.5 * back, 1, -5 - 9 * back);
      navy.style.opacity = luna.style.opacity = part(fan, 0.05, 0.45).toFixed(3);
      const gone = ease(part(p, 0.07, 0.13)), into = ease(part(p, 0.15, 0.23)), out = ease(part(p, 0.54, 0.61)), come = ease(part(p, 0.68, 0.76));
      say(all, 1 - gone, -40 * gone); say(set, into * (1 - out), 50 * (1 - into) - 50 * out); say(pass, come, 50 * (1 - come));
      steps.forEach((li, i) => { li.style.opacity = (0.3 + 0.7 * part(p, 0.77 + i * 0.04, 0.81 + i * 0.04)).toFixed(3); });
    };
    return { size: sizeCounter, set: setCounter };
  };
  const boards = new Map([...document.querySelectorAll('.counter')].map((c) => [c, board(c)]));
  // 큰 금액은 화면에 들어올 때 올라간다
  const count = new IntersectionObserver((es) => es.forEach(({ target: b, isIntersecting }) => {
    if (!isIntersecting) return;
    count.unobserve(b);
    const end = b.textContent, max = Number(end.replace(/,/g, '')), t0 = performance.now();
    const run = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / 1300)); b.textContent = p < 1 ? Math.round(max * (1 - (1 - p) ** 4)).toLocaleString('ko-KR') : end; if (p < 1) requestAnimationFrame(run); };
    requestAnimationFrame(run);
  }), { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach((b) => count.observe(b));
  let busy = false;
  let past = 0;
  const frame = (time = 0) => {
    const dt = Math.min(0.1, Math.max(0.001, (time - past) / 1000));
    past = time;
    const hh = top.offsetHeight;
    let moving = false;
    const goal = items.map((it) => read[it.k](it.el.getBoundingClientRect(), innerHeight, hh));
    items.forEach((it, i) => {
      const [name, v] = goal[i];
      const leap = hop && it.el === tour;
      if (!it.soft || leap) it.soft = { x: v, v: 0 };
      if (leap) moving = true;
      const next = follow(it.soft, v, dt);
      if (it.soft.v !== 0) moving = true;
      if (next === it.now && !leap) return;
      it.now = next;
      it.el.style.setProperty(name, next.toFixed(4));
      if (it.el === stage) setStep(next);
      if (it.el === tour) setAct(next);
      if (boards.has(it.el)) boards.get(it.el).set(next);
    });
    busy = moving;
    if (moving) requestAnimationFrame(frame);
  };
  const wake = () => { if (!busy) { busy = true; past = performance.now() - 8; requestAnimationFrame(frame); } };
  // 다른 화면으로 건너뛰면 그 자리의 모습으로 바로 맞춘다
  addEventListener('leap', () => { hop = null; items.forEach((it) => { it.soft = null; }); if (!busy) frame(performance.now()); });
  const tracks = [...document.querySelectorAll('.track')];
  const size = () => { tracks.forEach((t) => t.style.setProperty('--w', `${Math.max(0, t.offsetWidth - innerWidth)}px`)); boards.forEach((b) => { b.size(); b.set(); }); wake(); };
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', size);
  addEventListener('load', size);
  frame();
  size();

  document.querySelectorAll('.sub').forEach((sub) => {
    const links = [...sub.querySelectorAll('a')];
    const spy = () => {
      let cur = null;
      links.forEach((a) => { if (document.querySelector(a.hash).getBoundingClientRect().top < innerHeight * 0.45) cur = a; });
      links.forEach((a) => a.classList.toggle('on', a === cur));
    };
    addEventListener('scroll', spy, { passive: true });
    spy();
  });
};

// 여섯 화면을 위쪽 메뉴 순서대로 한 스크롤에 잇는다. 어느 주소로 들어와도 올리면 앞 화면, 내리면 다음 화면이 나온다
// 검색 로봇과 조각을 받지 못한 기기에는 화면마다 따로 있는 원래 구성을 보여 준다
(() => {
  const main = document.getElementById('main'), own = main.querySelector('.page'), top = document.querySelector('.top'), root = document.documentElement;
  const file = `flow.json${new URL(document.currentScript.src).search}`;
  const go = (y) => scrollTo({ top: y, behavior: 'instant' });
  const hold = (act) => { const y = own.getBoundingClientRect().top; act(); go(scrollY + own.getBoundingClientRect().top - y); };

  const join = (parts) => {
    const before = document.createDocumentFragment(), after = document.createDocumentFragment();
    let seen = false;
    parts.forEach(({ page, html }) => {
      if (page === own.dataset.page) { seen = true; return; }
      const t = document.createElement('template');
      t.innerHTML = html;
      t.content.querySelectorAll('img').forEach((i) => { i.loading = 'lazy'; });
      (seen ? after : before).append(t.content);
    });
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    hold(() => { main.prepend(before); main.append(after); root.classList.add('joined'); });
  };

  const steer = () => {
    const pages = [...main.children], byKey = (k) => pages.find((p) => p.dataset.page === k);
    const keyOf = (path) => path.split('/').pop().replace(/\.html$/, '') || 'index';
    const urlOf = (p) => (p.dataset.page === 'index' ? './' : `${p.dataset.page}.html`);
    let cur = own, mark = null, wait = 0, queued = false, w = innerWidth, h = innerHeight, turned = 0;

    // 지금 보는 자리를 화면, 구역, 구역 안의 비율로 기억한다. 창 크기가 바뀌거나 되돌아올 때 쓴다
    const note = () => {
      const hh = top.offsetHeight, p = pages.find((x) => x.getBoundingClientRect().bottom > hh + 1) || pages[pages.length - 1];
      const list = [...p.children], i = list.findIndex((s) => { const r = s.getBoundingClientRect(); return r.height > 1 && r.bottom > hh + 1; });
      if (i < 0) return;
      const r = list[i].getBoundingClientRect();
      mark = { page: p.dataset.page, i, f: (hh - r.top) / r.height };
    };
    const back = (m) => {
      const s = byKey(m.page)?.children[m.i];
      if (!s) return;
      const r = s.getBoundingClientRect();
      go(scrollY + r.top + r.height * m.f - top.offsetHeight);
    };
    const save = () => { clearTimeout(wait); wait = 0; if (mark) history.replaceState({ mark }, ''); };
    const enter = (p) => {
      cur = p;
      document.title = p.dataset.title;
      document.querySelectorAll('#nav > a').forEach((a) => { if (keyOf(a.pathname) === p.dataset.page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    };
    const look = () => {
      queued = false;
      note();
      const line = top.offsetHeight + (innerHeight - top.offsetHeight) * 0.45, p = pages.find((x) => x.getBoundingClientRect().bottom > line) || pages[pages.length - 1];
      if (p !== cur) { enter(p); history.replaceState({ mark }, '', urlOf(p)); }
      clearTimeout(wait);
      wait = setTimeout(save, 300);
    };
    const leap = (act) => {
      const all = () => { act(); note(); dispatchEvent(new Event('leap')); };
      if (calm || !document.startViewTransition || document.hidden) { all(); return; }
      const t = document.startViewTransition(all);
      [t.ready, t.finished].forEach((x) => x.catch(() => {}));
    };

    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin) return;
      const inner = a.getAttribute('href').startsWith('#');
      if (a.hash === '#main') { e.preventDefault(); cur.tabIndex = -1; cur.focus({ preventScroll: true }); return; }
      const p = inner ? a.closest('.page') : byKey(keyOf(a.pathname));
      if (!p) return;
      e.preventDefault();
      const spot = a.hash && p.querySelector(`#${CSS.escape(a.hash.slice(1))}`);
      if (e.detail) a.blur();
      note(); save();
      history.pushState(null, '', urlOf(p) + a.hash);
      enter(p);
      if (inner) (spot || p).scrollIntoView();
      else leap(() => (spot || p).scrollIntoView({ behavior: 'instant' }));
      if (a.hash === '#near') p.querySelector('.finder ol li') && p.querySelector('.near').click();
    });
    addEventListener('popstate', (e) => {
      const p = byKey(keyOf(location.pathname)) || own;
      clearTimeout(wait);
      enter(p);
      leap(() => { if (e.state?.mark) back(e.state.mark); else p.scrollIntoView({ behavior: 'instant' }); });
    });
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(look); } }, { passive: true });
    addEventListener('pagehide', save);
    // 화면을 돌리거나 접어 앞 화면들의 길이가 달라져도 보던 자리를 지킨다
    addEventListener('resize', () => {
      if (innerWidth === w && Math.abs(innerHeight - h) < 130) return;
      w = innerWidth; h = innerHeight; turned = performance.now();
      if (mark) { back(mark); dispatchEvent(new Event('leap')); }
    });
    if (!CSS.supports('overflow-anchor', 'auto')) {
      const tall = new Map(pages.map((p) => [p, p.offsetHeight]));
      const ro = new ResizeObserver((es) => es.forEach(({ target: p }) => {
        const d = p.offsetHeight - tall.get(p);
        tall.set(p, p.offsetHeight);
        if (d && performance.now() - turned > 600 && p.getBoundingClientRect().bottom - d < top.offsetHeight + 1) go(scrollY + d);
      }));
      pages.forEach((p) => ro.observe(p));
    }
    // 지도는 매장 찾기에 가까워졌을 때 불러온다
    if (own.dataset.page !== 'stores') new IntersectionObserver((es, io) => {
      if (!es.some((x) => x.isIntersecting)) return;
      io.disconnect();
      const js = document.createElement('script');
      js.src = file.replace('flow.json', 'stores.js');
      document.body.append(js);
    }, { rootMargin: '1200px' }).observe(byKey('stores'));

    const m = history.state?.mark, spot = location.hash && own.querySelector(`#${CSS.escape(location.hash.slice(1))}`);
    const land = () => {
      if (m) back(m);
      else if (spot) spot.scrollIntoView({ behavior: 'instant' });
      else if (own !== pages[0]) go(scrollY + own.getBoundingClientRect().top - top.offsetHeight);
    };
    if (m || spot) land();
    note();
    dispatchEvent(new Event('leap'));
    // 사파리는 여는 동안 자리를 한 번 더 옮길 때가 있다. 손대기 전이면 처음 자리로 돌려놓는다
    const acts = ['touchstart', 'pointerdown', 'mousedown', 'wheel', 'keydown', 'popstate'], timers = [250, 700, 1300, 2000].map((ms) => setTimeout(() => {
      const y = scrollY;
      land();
      if (Math.abs(scrollY - y) > 2) { note(); dispatchEvent(new Event('leap')); }
      if (ms === 2000) free();
    }, ms));
    const free = () => { timers.forEach(clearTimeout); acts.forEach((n) => removeEventListener(n, free, true)); };
    acts.forEach((n) => addEventListener(n, free, { capture: true, passive: true }));
  };

  const robot = /bot|crawl|spider|slurp|yeti/i.test(navigator.userAgent);
  const parts = robot ? Promise.resolve(null) : Promise.race([fetch(file).then((r) => (r.ok ? r.json() : null)), new Promise((ok) => { setTimeout(ok, 3000); })]).catch(() => null);
  parts.then((list) => {
    if (list) join(list); else document.documentElement.classList.remove('onescroll');
    hold(boot);
    if (list) steer();
  });
})();

// 서버가 잠깐 바빠 받지 못한 사진은 조금 뒤 다시 받는다
(() => {
  const again = (m) => {
    const n = +(m.dataset.again || 0);
    if (n >= 4) return;
    m.dataset.again = n + 1;
    setTimeout(() => { m.src = m.getAttribute('src'); }, 700 * (n + 1));
  };
  document.addEventListener('error', (e) => { if (e.target instanceof HTMLImageElement) again(e.target); }, true);
  document.querySelectorAll('img').forEach((m) => { if (m.complete && !m.naturalWidth && m.loading !== 'lazy' && m.getAttribute('src')) again(m); });
})();
