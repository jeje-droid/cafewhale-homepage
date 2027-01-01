// 창업비용 계산기. 금액은 화면에 적힌 값(data-used, data-new)만 쓴다
document.querySelectorAll('.g-calc').forEach((f) => {
  const show = () => {
    let sum = +f.dataset[f.m.value];
    if (f.ship.checked) sum += 500000;
    if (f.spare.checked) sum *= 1.1;
    if (f.vat.checked) sum *= 1.1;
    f.querySelector('output b').textContent = Math.round(sum).toLocaleString('ko-KR');
  };
  f.addEventListener('change', show);
  f.addEventListener('submit', (e) => e.preventDefault());
  show();
});
