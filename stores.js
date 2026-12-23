// 매장 찾기: 검색과 목록은 stores.json, 지도는 네이버 지도. 지도를 못 불러와도 목록은 그대로 쓴다
(async () => {
  const box = document.querySelector('.finder');
  const $ = (s) => box.querySelector(s);
  const input = $('input'), region = $('select'), list = $('ol'), count = $('.found'), more = $('.more'), near = $('.near'), canvas = $('.map');
  const all = await fetch('stores.json?v=1222').then((r) => r.json()).catch(() => null);
  if (!all) { count.textContent = '매장 정보를 불러오지 못했습니다. 새로고침해 주세요.'; return; }
  let shown = all, limit = 30, picked = null, me = null, map = null, marks = [], meMark = null;

  const order = ['서울', '경기', '인천', '강원', '세종', '대전', '충남', '충북', '전북', '전남', '광주', '경북', '경남', '대구', '울산', '부산', '제주'];
  order.filter((r) => all.some((s) => s.r === r)).forEach((r) => region.add(new Option(r, r)));

  const far = (s) => {
    const k = Math.PI / 180, p = (s.y - me.y) * k, q = (s.x - me.x) * k;
    const h = Math.sin(p / 2) ** 2 + Math.cos(s.y * k) * Math.cos(me.y * k) * Math.sin(q / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  const row = (s) => {
    const li = el('li', s === picked ? 'on' : '');
    const b = el('button');
    b.type = 'button';
    b.setAttribute('aria-expanded', s === picked);
    b.append(el('strong', '', s.n), el('span', '', s.a));
    if (me) b.append(el('em', '', far(s) < 1 ? `${Math.round(far(s) * 1000)}m` : `${far(s).toFixed(1)}km`));
    b.addEventListener('click', () => pick(s === picked ? null : s));
    li.append(b);
    if (s === picked) {
      const d = el('div');
      if (s.c) d.append(el('p', '', '시설 안에 있는 매장입니다. 방문 전에 출입할 수 있는지 시설에 확인해 주세요.'));
      const copy = el('button', 'pill', '주소 복사');
      copy.type = 'button';
      copy.addEventListener('click', () => navigator.clipboard.writeText(s.a).then(() => { copy.textContent = '복사했습니다'; }, () => { copy.textContent = '주소를 길게 눌러 복사해 주세요'; }));
      const way = el('a', 'pill', '네이버지도 길찾기');
      way.href = `https://map.naver.com/p/directions/-/${s.x},${s.y},${encodeURIComponent(s.n)}/-/transit`;
      way.target = '_blank';
      way.rel = 'noopener';
      d.append(copy, way);
      li.append(d);
    }
    return li;
  };
  const draw = () => {
    list.replaceChildren(...shown.slice(0, limit).map(row));
    more.hidden = shown.length <= limit;
    count.textContent = !shown.length ? '찾는 매장이 없습니다. 지역이나 매장 이름을 바꿔 보세요.' : me ? '가까운 순서입니다.' : shown === all ? '' : `${shown.length}곳을 찾았습니다.`;
  };
  const pick = (s, fromMap) => {
    picked = s;
    if (s && shown.indexOf(s) >= limit) limit = shown.indexOf(s) + 10;
    draw();
    if (s && map) { map.setCenter(new naver.maps.LatLng(s.y, s.x)); if (map.getZoom() < 15) map.setZoom(15); }
    marksOn();
    if (fromMap) list.querySelector('.on')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    else if (s && map && innerWidth <= 900) canvas.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  const fit = (stores) => {
    if (!map || !stores.length) return;
    const N = naver.maps, b = new N.LatLngBounds(new N.LatLng(stores[0].y, stores[0].x), new N.LatLng(stores[0].y, stores[0].x));
    stores.forEach((s) => b.extend(new N.LatLng(s.y, s.x)));
    map.fitBounds(b, { top: 60, right: 50, bottom: 50, left: 50, maxZoom: 16 });
  };
  const search = () => {
    const words = input.value.replace(/만월경/g, ' ').trim().split(/\s+/).filter(Boolean);
    shown = !words.length && !region.value ? all : all.filter((s) => (!region.value || s.r === region.value) && words.every((w) => `${s.n} ${s.a} ${s.r}`.replace(/\s/g, '').includes(w)));
    if (me) shown = [...shown].sort((a, b) => far(a) - far(b));
    limit = 30;
    picked = null;
    draw();
    fit(shown);
    marksOn();
  };

  // 가까이 겹치는 매장은 숫자로 묶는다
  const marksOn = () => {
    if (!map) return;
    const N = naver.maps, proj = map.getProjection(), area = map.getBounds(), zoom = map.getZoom(), groups = new Map();
    marks.forEach((m) => { N.Event.clearInstanceListeners(m); m.setMap(null); });
    marks = [];
    shown.forEach((s) => {
      const at = new N.LatLng(s.y, s.x);
      if (!area.hasLatLng(at)) return;
      const px = proj.fromCoordToOffset(at), key = s === picked ? 'picked' : `${Math.floor(px.x / 85)}:${Math.floor(px.y / 75)}`;
      groups.set(key, [...(groups.get(key) || []), s]);
    });
    groups.forEach((g, key) => {
      const one = g.length === 1, mid = (k) => g.reduce((n, s) => n + s[k], 0) / g.length;
      const pin = el('div', `pin${one ? ' one' : ''}${key === 'picked' ? ' on' : ''}`, one ? (zoom >= 11 || key === 'picked' ? g[0].n.replace(/^만월경 /, '') : '1') : String(g.length));
      const m = new N.Marker({ map, position: new N.LatLng(mid('y'), mid('x')), title: one ? g[0].n : `만월경 ${g.length}곳`, zIndex: key === 'picked' ? 100 : 1, icon: { content: pin.outerHTML, anchor: new N.Point(0, 0) } });
      N.Event.addListener(m, 'click', () => {
        if (one) pick(g[0], true);
        else if (zoom >= 17) { shown = g; draw(); } else { const z = map.getZoom(); fit(g); if (map.getZoom() <= z) { map.setCenter(m.getPosition()); map.setZoom(z + 2); } }
      });
      marks.push(m);
    });
  };

  let wait;
  input.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(search, 250); });
  region.addEventListener('change', search);
  $('form').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(wait); search(); });
  more.addEventListener('click', () => { limit += 30; draw(); });
  // 내 위치와 가까운 매장 다섯 곳이 함께 보이게 맞춘다
  const around = () => {
    if (!map) return;
    const at = new naver.maps.LatLng(me.y, me.x);
    if (meMark) meMark.setPosition(at);
    else meMark = new naver.maps.Marker({ map, position: at, clickable: false, icon: { content: '<div class="here"></div>', anchor: new naver.maps.Point(10, 10) } });
    fit([{ ...me }, ...shown.slice(0, 5)]);
  };
  near.addEventListener('click', () => {
    if (!navigator.geolocation) { count.textContent = '이 브라우저에서는 위치를 확인할 수 없습니다. 지역으로 찾아 주세요.'; return; }
    count.textContent = '위치를 확인하고 있습니다.';
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      me = { y: coords.latitude, x: coords.longitude };
      input.value = region.value = '';
      search();
      around();
    }, () => { count.textContent = '위치를 확인하지 못했습니다. 브라우저의 위치 허용을 확인하거나 지역으로 찾아 주세요.'; }, { timeout: 10000 });
  });
  draw();
  if (location.hash === '#near') near.click();  // 첫 화면의 가까운 매장 찾기로 들어온 경우

  const off = () => { map = null; box.classList.add('nomap'); };
  const late = setTimeout(off, 12000);
  window.navermap_authFailure = () => { clearTimeout(late); off(); };
  window.mapReady = () => setTimeout(() => {  // 콜백이 naver 전역보다 먼저 불린다
    clearTimeout(late);
    box.classList.remove('nomap');
    map = new naver.maps.Map(canvas, { center: new naver.maps.LatLng(36.4, 127.8), zoom: 7, minZoom: 6, scrollWheel: false, mapDataControl: false, scaleControl: false, zoomControl: true, zoomControlOptions: { position: naver.maps.Position.TOP_RIGHT, style: naver.maps.ZoomControlStyle.SMALL } });
    naver.maps.Event.addListener(map, 'idle', marksOn);
    naver.maps.Event.once(map, 'init', marksOn);  // 처음 열릴 때는 idle이 오지 않는다
    setTimeout(() => { if (!marks.length) marksOn(); }, 1500);
    if (me && !input.value && !region.value) around(); else if (shown !== all) fit(shown);
  });
  const js = el('script');
  js.src = `https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${box.dataset.key}&callback=mapReady`;
  js.onerror = off;
  document.head.append(js);
})();
