(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const P = window.SELA_PRODUCTS;
  const IMG = (id, w = 700, h = 760) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=80&auto=format`;
  const uah = n => n.toLocaleString('uk-UA').replace(/ /g, ' ') + ' грн';
  const CATS = { all: 'Усі', candles: 'Свічки', ceramics: 'Кераміка', diffusers: 'Дифузори', incense: 'Пахощі', gifts: 'Подарункові набори' };
  const DESC = {
    candles: 'Соєвий віск, бавовняний ґніт і парфумерна олія без парабенів. Горить рівно й без кіптяви. Перед першим запаленням дайте свічці горіти 2 години, щоб віск розплавився рівно.',
    ceramics: 'Кераміка ручної роботи: кожен виріб трохи відрізняється формою й відтінком глазурі. Можна мити в посудомийній машині.',
    diffusers: 'Аромат поширюється рівно без вогню. Переверніть палички раз на тиждень, щоб аромат став насиченішим.',
    incense: 'Натуральні смоли й деревина без ароматизаторів. Для медитації, йоги чи просто тихого вечора.',
    gifts: 'Готовий подарунок у фірмовій коробці з листівкою. Напишіть побажання при оформленні — ми впишемо його від руки.'
  };
  let state = { cat: 'all', q: '', sort: 'pop', tag: null };
  let cart = []; try { cart = JSON.parse(localStorage.getItem('sela-cart') || '[]') } catch (e) { }
  const save = () => { try { localStorage.setItem('sela-cart', JSON.stringify(cart)) } catch (e) { } };

  // countdown
  const cd = () => {
    const now = new Date(), ny = new Date(now.getFullYear() + 1, 0, 1);
    const d = Math.ceil((ny - now) / 864e5);
    const w = d % 10 === 1 && d % 100 !== 11 ? 'день' : (d % 10 >= 2 && d % 10 <= 4 && (d % 100 < 10 || d % 100 >= 20)) ? 'дні' : 'днів';
    $('#cd').textContent = `${d} ${w}`;
  }; cd();

  // garland
  const g = $('.garland'); const cols = ['#e8b04a', '#d64b3c', '#7fc6a4', '#f3ead9', '#e8b04a'];
  for (let i = 0; i < 60; i++) { const b = document.createElement('i'); b.style.left = (i * 1.7 + .5) + '%'; b.style.background = b.style.color = cols[i % cols.length]; b.style.animationDelay = (i % 7) * .23 + 's'; g.appendChild(b) }

  // snow
  const cv = $('#snow'), cx = cv.getContext('2d'); let flakes = [], snowOn = true, W, H;
  try { snowOn = localStorage.getItem('sela-snow') !== 'off' } catch (e) { }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; if (reduce) snowOn = false;
  const rs = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; const n = Math.round(W / 14); flakes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.4 + .8, s: Math.random() * .6 + .3, d: Math.random() * 6.28 })) };
  rs(); addEventListener('resize', rs);
  const tick = () => { cx.clearRect(0, 0, W, H); if (snowOn) { cx.fillStyle = 'rgba(255,255,255,.85)'; cx.shadowColor = 'rgba(160,150,140,.6)'; cx.shadowBlur = 3; for (const f of flakes) { f.y += f.s; f.d += .01; f.x += Math.sin(f.d) * .4; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W } cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.28); cx.fill() } } requestAnimationFrame(tick) };
  tick();
  const st = $('#snowToggle'); st.classList.toggle('off', !snowOn);
  st.onclick = () => { snowOn = !snowOn; st.classList.toggle('off', !snowOn); try { localStorage.setItem('sela-snow', snowOn ? 'on' : 'off') } catch (e) { } };

  // nav
  $('#burger').onclick = () => $('#nav').classList.toggle('open');
  $$('[data-cat]').forEach(a => a.addEventListener('click', () => { state.cat = a.dataset.cat; state.tag = null; $('#nav').classList.remove('open'); render() }));
  $$('[data-tag]').forEach(a => a.addEventListener('click', () => { state.tag = a.dataset.tag; state.cat = 'all'; render() }));

  // gifts
  $('#giftGrid').innerHTML = P.filter(p => p.cat === 'gifts').map(p => `
    <article class="gift" data-id="${p.id}"><span class="ribbon">−${Math.round((1 - p.price / p.old) * 100)}%</span>
      <div class="im"><img loading="lazy" src="${IMG(p.img, 600, 600)}" alt="${p.name}"></div>
      <div class="b"><h3>${p.name}</h3><div class="s">${p.sub}</div><div class="pr"><b>${uah(p.price)}</b><s>${uah(p.old)}</s></div></div></article>`).join('');

  // catalog
  const chips = () => $('#chips').innerHTML = Object.entries(CATS).map(([k, v]) => {
    const n = k === 'all' ? P.length : P.filter(p => p.cat === k).length;
    return `<button class="chip ${state.cat === k && !state.tag ? 'on' : ''}" data-c="${k}">${v}<small>${n}</small></button>`
  }).join('') + `<button class="chip ${state.tag === 'Зима' ? 'on' : ''}" data-t="Зима">❄ Зимова серія</button>`;
  $('#chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; if (b.dataset.t) { state.tag = state.tag ? null : b.dataset.t; state.cat = 'all' } else { state.cat = b.dataset.c; state.tag = null } render() });
  $('#q').addEventListener('input', e => { state.q = e.target.value.trim().toLowerCase(); render() });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; render() });

  function render() {
    chips();
    let list = P.filter(p => (state.cat === 'all' || p.cat === state.cat) && (!state.tag || p.tags.includes(state.tag)) && (!state.q || (p.name + ' ' + p.sub + ' ' + CATS[p.cat]).toLowerCase().includes(state.q)));
    if (state.sort === 'asc') list.sort((a, b) => a.price - b.price);
    if (state.sort === 'desc') list.sort((a, b) => b.price - a.price);
    if (state.sort === 'new') list.sort((a, b) => (b.tags.includes('Новинка') || b.tags.includes('Зима')) - (a.tags.includes('Новинка') || a.tags.includes('Зима')));
    if (state.sort === 'pop') list.sort((a, b) => b.tags.includes('Хіт') - a.tags.includes('Хіт'));
    $('#empty').hidden = list.length > 0;
    $('#grid').innerHTML = list.map(p => `
      <article class="card" data-id="${p.id}">
        <div class="im"><img loading="lazy" src="${IMG(p.img)}" alt="${p.name}">${p.tags[0] ? `<span class="tag ${p.tags[0] === 'Зима' ? 'w' : ''}">${p.tags[0] === 'Зима' ? '❄ Зима' : p.tags[0]}</span>` : ''}<span class="quick">Швидкий перегляд</span></div>
        <h3>${p.name}</h3><div class="s">${p.sub}</div>
        <div class="r"><b>${uah(p.price)}</b><button class="add" data-add="${p.id}">У кошик</button></div>
      </article>`).join('');
  }
  render();

  // product modal
  let cur = null, qty = 1;
  const open = id => { cur = P.find(p => p.id === id); qty = 1; $('#pmImg').src = IMG(cur.img, 900, 980); $('#pmImg').alt = cur.name; $('#pmCat').textContent = CATS[cur.cat]; $('#pmName').textContent = cur.name; $('#pmSub').textContent = cur.sub; $('#pmPrice').textContent = uah(cur.price); $('#pmOld').textContent = cur.old ? uah(cur.old) : ''; $('#pmDesc').textContent = DESC[cur.cat]; $('#pmQty').textContent = 1; show('#pm') };
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]'); if (add) { e.stopPropagation(); addToCart(add.dataset.add, 1, add); return }
    const c = e.target.closest('.card,.gift'); if (c) open(c.dataset.id);
  });
  $$('#pm [data-q]').forEach(b => b.onclick = () => { qty = Math.max(1, qty + +b.dataset.q); $('#pmQty').textContent = qty });
  $('#pmAdd').onclick = () => { addToCart(cur.id, qty, $('#pmImg')); hide('#pm') };

  const show = s => { $(s).hidden = false; document.body.style.overflow = 'hidden' };
  const hide = s => { $(s).hidden = true; if ($$('.modal:not([hidden]),.drawer:not([hidden])').length === 0) document.body.style.overflow = '' };
  $$('.modal,.drawer').forEach(m => m.addEventListener('click', e => { if (e.target.closest('[data-close]')) hide('#' + m.id) }));
  addEventListener('keydown', e => { if (e.key === 'Escape') $$('.modal,.drawer').forEach(m => !m.hidden && hide('#' + m.id)) });

  // cart
  function addToCart(id, n, from) {
    const it = cart.find(c => c.id === id); it ? it.q += n : cart.push({ id, q: n }); save(); paint();
    const p = P.find(x => x.id === id);
    if (from && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const r = from.getBoundingClientRect(), t = $('#cartBtn').getBoundingClientRect();
      const f = document.createElement('img'); f.src = IMG(p.img, 120, 120); f.className = 'fly'; f.style.left = r.left + r.width / 2 - 30 + 'px'; f.style.top = r.top + r.height / 2 - 30 + 'px'; document.body.appendChild(f);
      requestAnimationFrame(() => { f.style.left = t.left + t.width / 2 - 15 + 'px'; f.style.top = t.top + 'px'; f.style.width = f.style.height = '30px'; f.style.opacity = '.3' });
      setTimeout(() => { f.remove(); $('#cartBtn').classList.add('bump'); setTimeout(() => $('#cartBtn').classList.remove('bump'), 400) }, 700);
    }
    toast(`«${p.name}» у кошику`);
  }
  const total = () => cart.reduce((s, c) => s + P.find(p => p.id === c.id).price * c.q, 0);
  function paint() {
    $('#cartCount').textContent = cart.reduce((s, c) => s + c.q, 0);
    const t = total(), left = 1500 - t;
    $('#shipTxt').textContent = left > 0 ? `Ще ${uah(left)} — і доставка безкоштовна` : '🎉 Доставка безкоштовна';
    $('#shipBar').style.width = Math.min(100, t / 15) + '%';
    $('#drTotal').textContent = uah(t); $('#coTotal').textContent = uah(t);
    $('#toCheckout').disabled = !cart.length; $('#toCheckout').style.opacity = cart.length ? 1 : .4;
    $('#drItems').innerHTML = cart.length ? cart.map(c => { const p = P.find(x => x.id === c.id); return `
      <div class="ci"><img src="${IMG(p.img, 150, 150)}" alt=""><div><h4>${p.name}</h4><small>${p.sub}</small><div><span class="qty"><button data-cq="${p.id}" data-d="-1" aria-label="Менше">−</button><span>${c.q}</span><button data-cq="${p.id}" data-d="1" aria-label="Більше">+</button></span></div></div>
      <div style="text-align:right"><b>${uah(p.price * c.q)}</b><br><button class="rm" data-rm="${p.id}">Видалити</button></div></div>` }).join('') : '<div class="dr-empty">Кошик поки порожній.<br>Додайте щось тепле 🕯</div>';
  }
  $('#drItems').addEventListener('click', e => {
    const q = e.target.closest('[data-cq]'), r = e.target.closest('[data-rm]');
    if (q) { const it = cart.find(c => c.id === q.dataset.cq); it.q += +q.dataset.d; if (it.q < 1) cart = cart.filter(c => c !== it) }
    if (r) cart = cart.filter(c => c.id !== r.dataset.rm);
    save(); paint();
  });
  $('#cartBtn').onclick = () => show('#drawer');
  $('#toCheckout').onclick = () => { if (!cart.length) return; hide('#drawer'); $('#coForm').hidden = false; $('#coDone').hidden = true; show('#co') };
  $('#coForm').addEventListener('submit', e => {
    e.preventDefault(); let ok = true;
    $$('#coForm [required]').forEach(i => { const bad = !i.value.trim(); i.classList.toggle('err', bad); if (bad) ok = false });
    if (!ok) return toast('Заповніть, будь ласка, обовʼязкові поля');
    $('#coForm').hidden = true; $('#coDone').hidden = false; cart = []; save(); paint();
  });
  $$('#coForm [required]').forEach(i => i.addEventListener('input', () => i.classList.remove('err')));
  let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200) };
  paint();
})();
