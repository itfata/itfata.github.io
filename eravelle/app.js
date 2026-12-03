(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const P = window.ERAVELLE_PRODUCTS, app = $('#app');
  const U = (id, w = 800, h = 1066, extra = '') => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=80&auto=format${extra}`;
  const ZOOM = (id, w, h, y = .55, z = 1.9) => U(id, w, h, `&crop=focalpoint&fp-x=.5&fp-y=${y}&fp-z=${z}`);
  const eur = n => '€' + n.toLocaleString('en-US');
  const CATS = { all: 'All Pieces', coats: 'Coats & Trenches', tailoring: 'Tailoring', knitwear: 'Knitwear', dresses: 'Dresses & Sets', men: 'Men', bags: 'Leather Goods' };
  const SW = { Camel: '#b98d5f', Oat: '#d8c8ad', Sand: '#cdb48f', Taupe: '#8f7e6c', Stone: '#bdb3a2', Ivory: '#efe8d8', Chestnut: '#7a4a2e', Mocha: '#6b4d3a', White: '#f6f4ee', Grey: '#8d8f8c', Black: '#151515', Cream: '#eee5d2', Chocolate: '#4b2e22', Sage: '#9aa58d', Champagne: '#e6d2b0', Ruby: '#9c1e2c', Emerald: '#1f5a43', Ecru: '#e7dcc6', Navy: '#1d2a44', Midnight: '#151b2c', 'Royal blue': '#264a9c', Blue: '#3b5b8c', Cognac: '#9a5b2c', Brown: '#6b4128', Tan: '#b07e4f' };
  const SIZES = c => c === 'bags' ? ['One size'] : c === 'men' ? ['44', '46', '48', '50', '52', '54'] : ['XS', 'S', 'M', 'L', 'XL'];
  const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } };
  const lw = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } };
  let bag = ls('erv-bag', []), wish = ls('erv-wish', []);

  const card = p => `<article class="pc" data-id="${p.id}">
    <div class="im"><img loading="lazy" src="${U(p.img, 600, 800)}" alt="${p.name}"><img class="b" loading="lazy" src="${ZOOM(p.img, 600, 800)}" alt="">
    ${p.tag ? `<span class="tg">${p.tag}</span>` : ''}<button class="w ${wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Add to wishlist">${wish.includes(p.id) ? '♥' : '♡'}</button></div>
    <h3>${p.name}</h3><div class="pr">${eur(p.price)}</div></article>`;

  function home() {
    const nw = P.filter(p => p.tag === 'New').concat(P.filter(p => !p.tag).slice(0, 6));
    app.innerHTML = `
    <section class="hero"><div class="ph" style="background-image:url(${U('1762605135012-56a59a059e60', 1200, 1500)})"></div><div class="ph" style="background-image:url(${U('1571513800374-df1bbe650e56', 1200, 1500)})"></div>
      <div class="cap fade"><small>Winter 2026</small><h1>The Quiet Season</h1><div class="l"><a class="ulink" href="#/shop/coats">Coats &amp; Trenches</a><a class="ulink" href="#/shop/tailoring">Tailoring</a></div></div></section>
    <section class="sel"><div class="eyb">New in</div><h2>Discover the Winter Wardrobe</h2>
      <div class="tiles">${[['coats', '1668952135120-7d997b1b3778', 'Coats & Trenches'], ['dresses', '1742794559863-c5f9711a46dd', 'Evening & Silk'], ['knitwear', '1571139627661-cf707929f465', 'Cashmere Knitwear'], ['bags', '1682745230951-8a5aa9a474a0', 'Leather Goods']].map(([c, i, t]) => `<a class="tile" href="#/shop/${c}"><div class="im"><div class="ph" style="background-image:url(${U(i, 700, 875)})"></div></div><p>${t}</p></a>`).join('')}</div></section>
    <section class="row-s"><div class="hd"><div><div class="eyb">Selected for you</div><h2 class="h2">This Season's Pieces</h2></div><a class="ulink" href="#/shop/all">View all</a></div><div class="scroller">${nw.map(card).join('')}</div></section>
    <section class="edit"><div class="ph" style="background-image:url(${U('1659522761084-79196b64abe4', 1200, 1400)})"></div>
      <div class="t"><div class="eyb">The Atelier</div><h2>Cut by hand in Milan, finished to order.</h2><p>Every coat is cut by a single tailor and finished over three weeks. Book a private appointment for made-to-measure fittings, alterations and styling advice.</p><a class="btn" href="#/appointment">Book an appointment</a></div></section>
    <section class="row-s"><div class="hd"><div><div class="eyb">Men</div><h2 class="h2">Tailoring for Him</h2></div><a class="ulink" href="#/shop/men">View all</a></div><div class="scroller">${P.filter(p => p.cat === 'men').map(card).join('')}</div></section>
    <section class="svc"><div><h4>Complimentary delivery</h4><p>Express delivery in 2–3 days, signature packaging included.</p></div><div><h4>Free alterations</h4><p>Hems and sleeves adjusted in any boutique at no cost.</p></div><div><h4>Returns within 30 days</h4><p>Collected from your door, refunded in five working days.</p></div></section>`;
  }

  function shop(cat, opts = {}) {
    const st = { color: opts.color || null, sort: opts.sort || 'feat' };
    const base = cat === 'all' ? P : P.filter(p => p.cat === cat);
    const colors = [...new Set(base.map(p => p.color))];
    const draw = () => {
      let list = base.filter(p => !st.color || p.color === st.color);
      if (st.sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
      if (st.sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
      if (st.sort === 'new') list = [...list].sort((a, b) => (b.tag === 'New') - (a.tag === 'New'));
      $('#pgrid').innerHTML = list.map(card).join('');
      $('#cnt').textContent = `${list.length} items`;
      $$('.cols button').forEach(b => b.classList.toggle('on', (b.dataset.c || null) === st.color));
    };
    app.innerHTML = `<section class="shop"><div class="shop-h fade"><div class="eyb">Winter 2026</div><h1>${CATS[cat]}</h1><p>${base.length} pieces · complimentary delivery and returns</p></div>
      <div class="tabs">${Object.entries(CATS).map(([k, v]) => `<a href="#/shop/${k}" class="${k === cat ? 'on' : ''}">${v}</a>`).join('')}</div>
      <div class="fbar"><div class="cols"><button data-c="">All colours</button>${colors.map(c => `<button data-c="${c}"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${SW[c] || '#ccc'};margin-right:6px;vertical-align:-1px;border:1px solid #0002"></span>${c}</button>`).join('')}</div>
      <div style="display:flex;gap:14px;align-items:center"><span class="count" id="cnt"></span><select id="sort" aria-label="Sort"><option value="feat">Featured</option><option value="new">New in</option><option value="asc">Price: low to high</option><option value="desc">Price: high to low</option></select></div></div>
      <div class="pgrid" id="pgrid"></div></section>`;
    $$('.cols button').forEach(b => b.onclick = () => { st.color = b.dataset.c || null; draw() });
    $('#sort').onchange = e => { st.sort = e.target.value; draw() };
    draw();
  }

  function pdp(id) {
    const p = P.find(x => x.id === id); if (!p) return home();
    const sizes = SIZES(p.cat), na = sizes.length > 1 ? sizes[sizes.length - 1] : null;
    let size = sizes.length === 1 ? sizes[0] : null;
    const rel = P.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
    app.innerHTML = `<section class="pdp">
      <div class="gal"><div class="im"><img src="${U(p.img, 1100, 1210)}" alt="${p.name}"></div><div class="im"><img loading="lazy" src="${ZOOM(p.img, 700, 933, .35, 1.7)}" alt="${p.name} detail"></div><div class="im"><img loading="lazy" src="${ZOOM(p.img, 700, 933, .7, 2.2)}" alt="${p.name} fabric detail"></div></div>
      <div class="info fade">
        <div class="crumb"><a href="#/">Home</a> / <a href="#/shop/${p.cat}">${CATS[p.cat]}</a></div>
        <div class="ref">REF. ER-${p.id.slice(1)}-${p.color.slice(0, 2).toUpperCase()}</div>
        <h1>${p.name}</h1><div class="price">${eur(p.price)}</div>
        <div class="colr">Colour: <b>${p.color}</b></div>
        <div class="sw"><i class="on" style="background:${SW[p.color] || '#ccc'}" title="${p.color}"></i>${Object.keys(SW).filter(c => c !== p.color).slice(p.id.charCodeAt(3) % 6, p.id.charCodeAt(3) % 6 + 2).map(c => `<i style="background:${SW[c]}" title="${c}"></i>`).join('')}</div>
        <div style="font-size:13px">Size</div>
        <div class="sizes">${sizes.map(s => `<button class="${s === na ? 'na' : ''} ${s === size ? 'on' : ''}" data-s="${s}" ${s === na ? 'disabled title="Sold out"' : ''}>${s}</button>`).join('')}</div>
        <div class="sizehint" id="hint"><span>${na ? `${na} sold out · notify me` : 'Single size'}</span><a>Size guide</a></div>
        <button class="btn full" id="addBag">Add to bag</button>
        <a class="btn o full" href="#/appointment">Book an in-store appointment</a>
        <div class="acc">
          <details open><summary>Product details</summary><p>${p.mat}. ${p.cat === 'bags' ? 'Hand-stitched edges, brushed brass hardware and a suede-lined interior.' : 'Cut in Milan and finished by hand. Relaxed fit — we recommend taking your usual size.'} Made in Italy.</p></details>
          <details><summary>Delivery &amp; returns</summary><p>Complimentary express delivery in 2–3 working days in signature packaging. Returns within 30 days, collected from your door.</p></details>
          <details><summary>Care</summary><p>${p.cat === 'bags' ? 'Store in the dust bag provided, away from direct sunlight.' : 'Dry clean only. Brush gently after wear and store on a shaped hanger.'}</p></details>
        </div>
      </div></section>
      <section class="rel"><div class="eyb">You may also like</div><h2 class="h2" style="margin-bottom:30px">From ${CATS[p.cat]}</h2><div class="pgrid">${rel.map(card).join('')}</div></section>`;
    $$('.sizes button:not(.na)').forEach(b => b.onclick = () => { size = b.dataset.s; $$('.sizes button').forEach(x => x.classList.toggle('on', x === b)); $('#hint').classList.remove('err') });
    $('#addBag').onclick = () => {
      if (!size) { $('#hint').classList.add('err'); $('#hint span').textContent = 'Please select a size'; return }
      const it = bag.find(b => b.id === p.id && b.s === size); it ? it.q++ : bag.push({ id: p.id, s: size, q: 1 }); lw('erv-bag', bag); paintBag(); toast(`${p.name} added to your bag`); openBag();
    };
  }

  function appointment() {
    app.innerHTML = `<section class="appt"><div class="ph" style="background-image:url(${U('1617137968427-85924c800a22', 1200, 1400)})"></div>
      <form id="apf" class="fade" novalidate><div class="eyb">Private appointment</div><h1>Book a fitting at the Atelier</h1><p>A client advisor will prepare a selection in your size and take measurements for made-to-measure pieces.</p>
      <div class="f2"><label>Name<input required autocomplete="name"></label><label>Email<input required type="email" autocomplete="email"></label></div>
      <div class="f2"><label>Boutique<select><option>Milan · Via della Spiga</option><option>Paris · Rue Saint-Honoré</option><option>Online video call</option></select></label><label>Preferred date<input type="date" required></label></div>
      <label>Interested in<select><option>Coats &amp; outerwear</option><option>Tailoring &amp; made-to-measure</option><option>Evening wear</option><option>Leather goods</option></select></label>
      <button class="btn full">Request appointment</button><p class="note">Demo store — requests are not sent.</p></form></section>`;
    $('#apf').onsubmit = e => { e.preventDefault(); if (validate($('#apf'))) $('#apf').innerHTML = '<div class="eyb">Thank you</div><h1>Your request is received</h1><p>In a live store, a client advisor would confirm your appointment by email within 24 hours.</p><a class="btn" href="#/">Back to home</a>' };
  }

  // router
  const hdr = $('#hdr');
  function route() {
    const h = location.hash.replace(/^#\/?/, '').split('/');
    hdr.classList.toggle('over', !h[0]);
    if (h[0] === 'shop') shop(CATS[h[1]] ? h[1] : 'all');
    else if (h[0] === 'p') pdp(h[1]);
    else if (h[0] === 'appointment') appointment();
    else home();
    scrollTo(0, 0); closeAll(); onScroll();
  }
  const onScroll = () => { const top = !location.hash.replace(/^#\/?/, ''); const s = scrollY > innerHeight * .75; hdr.classList.toggle('over', top && !s); hdr.classList.toggle('scrolled', scrollY > 10) };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('hashchange', route);

  // global clicks
  document.addEventListener('click', e => {
    const w = e.target.closest('[data-wish]');
    if (w) { e.stopPropagation(); const id = w.dataset.wish; wish = wish.includes(id) ? wish.filter(x => x !== id) : [...wish, id]; lw('erv-wish', wish); $$(`[data-wish="${id}"]`).forEach(b => { b.classList.toggle('on', wish.includes(id)); b.textContent = wish.includes(id) ? '♥' : '♡' }); paintWish(); toast(wish.includes(id) ? 'Saved to your wishlist' : 'Removed from wishlist'); return }
    const c = e.target.closest('.pc'); if (c) { location.hash = '#/p/' + c.dataset.id; return }
    if (e.target.closest('[data-close]')) closeAll();
  });
  const closeAll = () => { ['#menu', '#bag', '#co', '#search'].forEach(s => $(s).hidden = true); document.body.style.overflow = '' };
  const openO = s => { $(s).hidden = false; document.body.style.overflow = 'hidden' };
  $('#menuBtn').onclick = () => openO('#menu');
  $$('#menu a').forEach(a => a.addEventListener('click', closeAll));
  $('#searchBtn').onclick = () => { openO('#search'); $('#sq').value = ''; $('#sr').innerHTML = P.slice(0, 8).map(card).join(''); setTimeout(() => $('#sq').focus(), 50) };
  $('#sq').oninput = e => { const q = e.target.value.toLowerCase(); $('#sr').innerHTML = P.filter(p => (p.name + p.mat + p.color + CATS[p.cat]).toLowerCase().includes(q)).slice(0, 12).map(card).join('') || '<p style="color:#6f756f">No results.</p>' };
  $('#wishBtn').onclick = () => { openO('#search'); $('#sq').value = ''; $('#sr').innerHTML = wish.length ? P.filter(p => wish.includes(p.id)).map(card).join('') : '<p style="color:#6f756f">Your wishlist is empty. Tap ♡ on any piece to save it.</p>' };
  addEventListener('keydown', e => { if (e.key === 'Escape') closeAll() });

  // bag
  const openBag = () => openO('#bag');
  $('#bagBtn').onclick = openBag;
  const sub = () => bag.reduce((s, b) => s + P.find(p => p.id === b.id).price * b.q, 0);
  function paintBag() {
    const n = bag.reduce((s, b) => s + b.q, 0); $('#bagCount').textContent = n ? `(${n})` : '';
    $('#bagSub').textContent = eur(sub()); $('#coTotal').textContent = eur(sub());
    $('#checkoutBtn').disabled = !n; $('#checkoutBtn').style.opacity = n ? 1 : .4;
    $('#bagItems').innerHTML = n ? bag.map((b, i) => { const p = P.find(x => x.id === b.id); return `<div class="bi"><img src="${U(p.img, 180, 240)}" alt=""><div><h4>${p.name}</h4><small>${p.color} · Size ${b.s}</small><small>${eur(p.price)}</small>
      <div class="ctl"><span class="q"><button data-bq="${i}" data-d="-1" aria-label="Decrease">−</button>${b.q}<button data-bq="${i}" data-d="1" aria-label="Increase">+</button></span><button class="rm" data-brm="${i}">Remove</button></div></div></div>` }).join('') : '<div class="bag-empty">Your bag is empty.</div>';
  }
  const paintWish = () => $('#wishCount').textContent = wish.length || '';
  $('#bagItems').onclick = e => { const q = e.target.closest('[data-bq]'), r = e.target.closest('[data-brm]'); if (q) { const b = bag[+q.dataset.bq]; b.q += +q.dataset.d; if (b.q < 1) bag.splice(+q.dataset.bq, 1) } if (r) bag.splice(+r.dataset.brm, 1); lw('erv-bag', bag); paintBag() };
  $('#checkoutBtn').onclick = () => { if (!bag.length) return; closeAll(); $('#coForm').hidden = false; $('#coDone').hidden = true; openO('#co') };
  const validate = f => { let ok = true; f.querySelectorAll('[required]').forEach(i => { const bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)); i.classList.toggle('err', bad); if (bad) ok = false; i.oninput = () => i.classList.remove('err') }); if (!ok) toast('Please complete the highlighted fields'); return ok };
  $('#coForm').onsubmit = e => { e.preventDefault(); if (!validate($('#coForm'))) return; $('#coForm').hidden = true; $('#coDone').hidden = false; bag = []; lw('erv-bag', bag); paintBag() };
  let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200) };

  paintBag(); paintWish(); route();
})();
