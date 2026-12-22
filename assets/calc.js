(() => {
  const root = document.querySelector('#calc'); if (!root) return;
  const q = s => root.querySelector(s);
  // rate, dft: теоретический расход из технических описаний; use: толщина слоя по умолчанию; kit: кг в комплекте
  const M = {
    p211: {name: 'Грунт УниЭпокс 211', rate: 250, dft: 100, use: 80, kit: 2.74},
    p222: {name: 'Грунт-эмаль ИП 222', rate: 115, dft: 40, use: 40, kit: 2.19},
    mat: {name: 'Грунт-эмаль ИП 222 матовая', rate: 115, dft: 40, use: 40, kit: 2.19},
    p232: {name: 'Эмаль PUR 232', rate: 240, dft: 100, use: 60, kit: 2.04},
    // у «Ковки» толщина задана для всего покрытия: 90 мкм в два слоя, 120 мкм в три
    kovka: {name: 'Грунт-эмаль «Ковка»', rate: 200, dft: 90, total: {2: 90, 3: 120}, kit: 1.67}
  };
  const S = {
    s222: [['p222', 2]], smat: [['mat', 2]], s232: [['p211', 1], ['p232', 1]],
    s211_222: [['p211', 1], ['p222', 1]], s211: [['p211', 2]], skovka: [['kovka', 2]]
  };
  const LOSS = {brush: 10, roller: 15, spray: 35}; // предварительно, подтвердить у технолога
  const MAX = 5000, range = q('#calc-range'), area = q('#calc-area'), sys = q('#calc-system'), layers = q('#calc-layers');
  const fromRange = v => Math.round(Math.pow(MAX, v / 1000));
  const toRange = a => Math.round(1000 * Math.log(a) / Math.log(MAX));
  const num = v => v.toLocaleString('ru-RU', {maximumFractionDigits: 1});
  // Текст в закрытом поле переносится, выбор остаётся в нативном select.
  const systemLabel = q('.calc-system-value');
  function drawLayers() {
    if (systemLabel) systemLabel.textContent = sys.selectedOptions[0].text;
    layers.innerHTML = S[sys.value].map(([k, n]) => `<label>Слоёв: ${M[k].name}<select data-m="${k}">${(M[k].total ? [2, 3] : [1, 2, 3]).map(i => `<option${i === n ? ' selected' : ''}>${i}</option>`).join('')}</select></label>`).join('');
  }
  function calc() {
    const a = Math.min(MAX, Math.max(1, Number(area.value) || 1));
    const loss = LOSS[root.querySelector('input[name="calc-tool"]:checked').value];
    let kits = 0;
    const lines = [];
    q('#calc-out').innerHTML = [...layers.querySelectorAll('select')].map(s => {
      const m = M[s.dataset.m], kg = a * m.rate * ((m.total ? m.total[s.value] : m.use * Number(s.value)) / m.dft) / 1000 * (1 + loss / 100), n = Math.ceil(kg / m.kit);
      kits += n;
      lines.push(`${m.name}: слоёв ${s.value}, ${num(kg)} кг, комплектов по ${m.kit.toLocaleString('ru-RU')} кг: ${n}`);
      return `<li><span>${m.name}</span><strong>${num(kg)} кг</strong><em>комплектов по ${m.kit.toLocaleString("ru-RU")} кг: ${n}</em></li>`;
    }).join('');
    q('#calc-opt').textContent = kits < 10 ? 'От 10 комплектов доступны оптовые цены и статус «Серебро».' : 'Вам доступны скидка за опт и статус «Серебро».';
    const tool = root.querySelector('input[name="calc-tool"]:checked').nextElementSibling.textContent;
    summary = [`Расчёт с сайта. Площадь: ${num(a)} м². Система: ${sys.options[sys.selectedIndex].text}. Нанесение: ${tool}.`, ...lines].join('\n');
  }
  // Переносим расчёт в поле комментария формы Битрикс24, не затирая то, что человек написал сам
  const host = document.querySelector('#crm-preview');
  let summary = '', pending = '', filled = '';
  function fill() {
    const field = pending && host.querySelector('.b24-form-field-text textarea');
    if (!field || (field.value && field.value !== filled)) return;
    field.value = filled = pending; pending = '';
    field.dispatchEvent(new Event('input', {bubbles: true}));
  }
  new MutationObserver(fill).observe(host, {childList: true, subtree: true});
  q('#calc-request').addEventListener('click', () => { pending = summary; fill(); });
  document.querySelector('#tech-request')?.addEventListener('click', () => {
    pending = 'Нужна консультация технолога.'; fill();
  });
  document.querySelector('#ob-request')?.addEventListener('click', () => {
    pending = 'Нужен расчёт для похожего объекта: ' + document.querySelector('#obx h3 strong').textContent + '.'; fill();
  });
  range.addEventListener('input', () => { area.value = fromRange(range.value); calc(); });
  area.addEventListener('input', () => { if (area.value > 0) range.value = toRange(Math.min(MAX, area.value)); calc(); });
  area.addEventListener('change', () => { area.value = Math.min(MAX, Math.max(1, Math.round(area.value) || 1)); calc(); });
  sys.addEventListener('change', () => { drawLayers(); calc(); });
  layers.addEventListener('change', calc);
  root.querySelectorAll('input[name="calc-tool"]').forEach(r => r.addEventListener('change', calc));
  range.value = toRange(area.value); drawLayers(); calc();
})();

// Кнопка в блоке «Где купить» сразу отмечает в форме пробную партию
(() => {
  const host = document.querySelector('#crm-preview');
  if (!host) return;
  let want = null, auto = false;
  function apply() {
    if (want === null) return;
    const box = [...host.querySelectorAll('input[type="checkbox"]')].find(i =>
      ((i.labels && i.labels[0]) || i.closest('label') || i.parentElement).textContent.includes('пробная партия'));
    if (!box) return;
    if (want && !box.checked) { box.click(); auto = true; }
    else if (!want && auto) { if (box.checked) box.click(); auto = false; }
    want = null;
  }
  new MutationObserver(apply).observe(host, {childList: true, subtree: true});
  document.addEventListener('click', e => {
    const b = e.target.closest('#hero-offer-btn, #wh-open, #calc-request, #bx-request, #loyalty-request, #tech-request, #ob-request');
    if (b) { want = b.id === 'bx-request'; apply(); }
  });
})();
