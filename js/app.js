/* Customer-facing pages, cart and routing */
const view = () => $('#view');
const STEPS = ['Placed', 'Packing', 'Out for delivery', 'Delivered'];

/* ---------- header, navigation ---------- */
const NAV = () => [['#/', t('home')], ['#/offers', t('dealsNav')], ['#/new', t('fresh')], ['#/coupons', t('offers')], ['#/list', t('list')], ['#/track', t('track')], ['#/contact', t('contact')]];
function chrome() {
  const here = location.hash.split('?')[0] || '#/';
  const link = (href, label, ic) => `<a href="${href}" class="${here === href ? 'on' : ''}">${ic ? icon(ic) : ''}<span>${label}</span></a>`;
  $('#catbar').innerHTML = NAV().map(([h, l]) => link(h, l)).join('');
  $('#menu').innerHTML = `<div class="menu-nav">${NAV().map(([h, l]) => link(h, l)).join('')}${link('#/orders', t('orders'))}${link('#/wishlist', t('wish'))}${link('#/login/staff', 'Employee login')}<button data-act="lang">${S.lang === 'en' ? 'తెలుగు' : 'English'}</button></div>
    <div class="menu-cats">${CATEGORIES.map(c => `<a href="#/c/${c.id}"><i>${c.icon.startsWith('e:') ? c.icon.slice(2) : EMOJI[c.id]}</i>${catName(c)}</a>`).join('')}</div>`;
  $('#bottomnav').innerHTML = link('#/', t('home'), 'home') + link('#/offers', t('dealsNav'), 'tag') +
    `<button data-act="openCart">${icon('cart')}<span>${t('cart')}</span><i class="count" data-count></i></button>` +
    link(S.user ? '#/account' : '#/login', t('account'), 'user');
  $('#accountLabel').textContent = S.user ? S.user.name.split(' ')[0] : t('login') + ' / Sign up';
  $('#accountLink').href = S.user ? '#/account' : '#/login';
  $('#allLabel').textContent = t('all');
  $('#q').placeholder = t('search');
  $('#lang').textContent = S.lang === 'en' ? 'తెలుగు' : 'English';
  badges();
}
function menu(open) {
  $('#menu').hidden = !open;
  $$('[data-act=menu]').forEach(b => b.setAttribute('aria-expanded', open));
}
function badges() {
  const { count } = totals();
  $$('[data-count]').forEach(el => { el.textContent = count; el.hidden = !count; });
  $$('[data-wcount]').forEach(el => { el.textContent = S.wish.length; el.hidden = !S.wish.length; });
}

/* ---------- cart ---------- */
function setQty(id, qty) {
  const p = product(id);
  if (!p) return;
  if (qty > p.stock) { toast(`Only ${p.stock} in stock`); qty = p.stock; }
  if (qty <= 0) delete S.cart[id]; else S.cart[id] = qty;
  save(); refreshCart();
}
function refreshCart() {
  $$('[data-ctl]').forEach(el => { const p = product(el.dataset.ctl); if (p) el.innerHTML = control(p); });
  badges(); drawer(); floatBar();
  if (location.hash.startsWith('#/checkout')) summary();
}
function floatBar() {
  const x = totals(), bar = $('#floatbar');
  const show = x.count > 0 && !/#\/(checkout|staff)/.test(location.hash);
  bar.hidden = !show;
  document.body.classList.toggle('has-float', show);
  if (show) bar.innerHTML = `<span><b>${x.count} item${x.count > 1 ? 's' : ''}</b> · ${money(x.sub)}</span><span>View cart →</span>`;
}
function billRows(x) {
  return `<dl class="bill">
    <div><dt>Items (MRP)</dt><dd>${money(x.mrp)}</dd></div>
    <div class="good"><dt>Store discount</dt><dd>− ${money(x.mrp - x.sub)}</dd></div>
    ${x.discount ? `<div class="good"><dt>Coupon ${esc(S.coupon)}</dt><dd>− ${money(x.discount)}</dd></div>` : ''}
    <div><dt>Delivery</dt><dd>${x.fee ? money(x.fee) : 'FREE'}</dd></div>
    <div class="sum"><dt>To pay</dt><dd>${money(x.total)}</dd></div></dl>
    ${x.saved > 0 ? `<p class="saved">You save ${money(x.saved)} on this order</p>` : ''}`;
}
function drawer() {
  const x = totals(), el = $('#drawerBody');
  if (!x.count) { el.innerHTML = `<div class="empty"><h3>Your cart is empty</h3><p>Add items and they will show here.</p><button class="btn" data-act="closeCart">Continue shopping</button></div>`; return; }
  const left = SHOP.freeAbove - x.sub;
  el.innerHTML = `
    <div class="freebar"><p>${left > 0 ? `Add <b>${money(left)}</b> more for free delivery` : '<b>Free delivery unlocked</b>'}</p><div><i style="width:${Math.min(100, x.sub / SHOP.freeAbove * 100)}%"></i></div></div>
    <ul class="lines">${x.items.map(({ p, qty }) => `<li><div class="mini">${pack(p)}</div><div class="grow"><b>${esc(p.name)}</b><small>${esc(p.brand)} · ${esc(p.size)}</small><span>${money(p.price * qty)}</span></div><div data-ctl="${p.id}">${control(p)}</div></li>`).join('')}</ul>
    <form class="row" data-form="coupon"><input name="code" placeholder="Coupon code" value="${esc(S.coupon || '')}" aria-label="Coupon code"><button class="btn outline">Apply</button></form>
    <div class="chips">${Object.entries(COUPONS).map(([k, c]) => `<button class="chip" data-act="coupon" data-code="${k}" title="${c.label}">${k}</button>`).join('')}</div>
    ${S.coupon && couponError(S.coupon, x.sub) ? `<p class="err">${esc(couponError(S.coupon, x.sub))}</p>` : ''}
    ${billRows(x)}
    <a class="btn block" href="#/checkout" data-act="closeCart">Checkout · ${money(x.total)}</a>`;
}
function openCart(open) {
  $('#drawer').classList.toggle('open', open);
  $('#drawer').inert = !open;
  $('#scrim').hidden = !open;
  document.body.classList.toggle('lock', open);
  if (open) { drawer(); $('#drawer [data-act="closeCart"]').focus(); }
}

/* ---------- pages ---------- */
const section = (title, body, href) => `<section><div class="head"><h2>${title}</h2>${href ? `<a href="${href}">See all →</a>` : ''}</div>${body}</section>`;
const rail = list => `<div class="rail">${list.map(card).join('')}</div>`;
/* ---------- home ---------- */
const EMOJI = { staples: '🌾', oils: '🫗', masala: '🌶️', snacks: '🍿', beverages: '🧃', dairy: '🥛', instant: '🍜', hair: '💇', bath: '🧼', oral: '🪥', cleaning: '🧽', home: '🪔', care: '🧴' };
const catEmoji = c => c.icon.startsWith('e:') ? c.icon.slice(2) : EMOJI[c.id];
const catTiles = () => `<div class="cats">${CATEGORIES.map(c => `<a href="#/c/${c.id}" style="--c:${c.color}"><i aria-hidden="true">${catEmoji(c)}</i><b>${catName(c)}</b></a>`).join('')}<a class="more" href="#/categories" style="--c:#146b22"><i aria-hidden="true">➕</i><b>${t('categories')}</b></a></div>`;
const kitItems = k => k.items.map(s => { const [n, z] = s.split('|'); return products().find(p => p.name === n && p.size === z); }).filter(p => p && p.stock > 0);
const kitCards = () => `<div class="kits">${KITS.map(k => {
  const items = kitItems(k), sum = items.reduce((s, p) => s + p.price, 0), mrp = items.reduce((s, p) => s + p.mrp, 0);
  return `<div class="kit"><div class="kitpics">${items.slice(0, 4).map(p => pack(p, true)).join('')}</div><h3>${k.name}</h3><p>${k.desc}</p>
    <div class="row between"><div><b>${money(sum)}</b> <s>${money(mrp)}</s><small class="good">Save ${money(mrp - sum)}</small></div><button class="btn" data-act="kit" data-id="${k.id}">Add ${items.length} items</button></div></div>`;
}).join('')}</div>`;

/* drawn produce basket for the banners, so no picture files are needed */
function basket() {
  const e = (ch, x, y, s) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle">${ch}</text>`;
  return `<svg class="basket" viewBox="0 0 420 300" aria-hidden="true">
    <ellipse cx="210" cy="280" rx="190" ry="14" fill="#000" opacity=".14"/>
    <path d="M105 160C115 40 305 40 315 160" fill="none" stroke="#a86b24" stroke-width="13"/>
    ${e('🥬', 125, 150, 92)}${e('🥦', 195, 122, 96)}${e('🌽', 295, 132, 78)}${e('🍅', 245, 165, 80)}${e('🫑', 165, 180, 72)}${e('🍇', 320, 188, 76)}${e('🥕', 95, 192, 70)}
    <path d="M80 178h260l-26 92a16 16 0 0 1-15 12H121a16 16 0 0 1-15-12z" fill="#c98a3c"/>
    <path d="M90 205h240M98 232h224M106 258h208" stroke="#a86b24" stroke-width="7" stroke-dasharray="22 8"/>
    <rect x="72" y="168" width="276" height="18" rx="9" fill="#a86b24"/>
    ${e('🍎', 62, 280, 70)}${e('🍊', 128, 290, 56)}${e('🍌', 352, 282, 74)}${e('🍋', 300, 292, 46)}</svg>`;
}
const SLIDES = () => {
  const max = Math.max(...products().map(off));
  return [
    { title: 'Fresh Groceries<br>Happy Home!', text: 'Farm Fresh • Best Quality • Great Prices', cta: 'Shop Fresh Now', href: '#/c/veg', art: basket(), sign: max },
    { title: 'Monthly Ration<br>Made Simple', text: 'Rice • Atta • Dal • Oil in one tap', cta: 'See Ration Kits', href: '#/coupons', art: '<div class="bigart">🌾🫗🥛<br>🍚🧂🍵</div>' },
    { title: 'Bath, Hair &amp;<br>Home Care', text: 'Soaps • Shampoos • Hair Oils • Cleaning', cta: 'Shop Care', href: '#/c/bath', art: '<div class="bigart">🧴🧼🪥<br>🧽💆🫧</div>' }
  ];
};
let slide = 0;
function showSlide(n) {
  const all = $$('.slide'); if (!all.length) return;
  slide = (n + all.length) % all.length;
  all.forEach((s, i) => { s.classList.toggle('on', i === slide); s.inert = i !== slide; });
  $$('.dots button').forEach((d, i) => d.classList.toggle('on', i === slide));
}
setInterval(() => { if (!document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches && !$('.carousel:hover, .carousel:focus-within')) showSlide(slide + 1); }, 5000);

const trackBox = () => `<div class="trackbox"><span class="tb-icon">${icon('pin')}</span><div class="grow"><h3>Track Your Order</h3><p>Enter your order ID to track your delivery</p></div>
  <form data-form="track"><input name="id" required maxlength="12" placeholder="Enter Order ID" aria-label="Order ID"><button class="btn">Track</button></form><span class="scooter" aria-hidden="true">🛵</span></div>`;

function home() {
  slide = 0;
  const all = products();
  const deals = all.filter(p => p.stock > 0).sort((a, b) => (b.shape.startsWith('e:') - a.shape.startsWith('e:')) || off(b) - off(a)).slice(0, 12);
  const bought = S.user ? [...new Set(S.orders.filter(o => o.phone === S.user.phone).flatMap(o => o.items.map(i => i.id)))].map(product).filter(Boolean) : [];
  const shots = list => [...list].sort((a, b) => !!PHOTOS[b.id] - !!PHOTOS[a.id]);
  return `
  <div class="carousel" aria-roledescription="carousel" aria-label="Store highlights">
    ${SLIDES().map((s, i) => `<div class="slide ${i ? '' : 'on'}" ${i ? 'inert' : ''}>
      <div class="copy"><h${i ? 2 : 1}>${s.title}</h${i ? 2 : 1}><p>${s.text}</p><a class="btn pill" href="${s.href}">${s.cta} →</a></div>
      <div class="art">${s.art}</div>${s.sign ? `<div class="sign">Up to<b>${s.sign}%</b>OFF</div>` : ''}</div>`).join('')}
    <button class="arrow prev" data-act="slide" data-step="-1" aria-label="Previous">‹</button><button class="arrow next" data-act="slide" data-step="1" aria-label="Next">›</button>
    <div class="dots">${SLIDES().map((s, i) => `<button class="${i ? '' : 'on'}" data-act="slideTo" data-n="${i}" aria-label="Slide ${i + 1}"></button>`).join('')}</div>
  </div>
  <section class="first">${catTiles()}</section>
  ${bought.length ? section(t('again'), rail(bought.slice(0, 12)), '#/orders') : ''}
  ${section('🔥 Best Deals for You', rail(deals), '#/offers')}
  <section><div class="head"><h2>Why Choose Sri Sai Teja?</h2></div><ul class="why">
    <li>${icon('check')}<span>Quality<br>Products</span></li><li>${icon('cash')}<span>Pay on<br>Delivery</span></li>
    <li>${icon('truck')}<span>Home<br>Delivery</span></li><li>${icon('clock')}<span>Open 7 AM<br>to 10 PM</span></li></ul></section>
  <div class="healthy"><div><h2>Healthy Living<br>Made Easy!</h2><p>Eat Fresh. Stay Healthy.</p><a class="btn pill yellow" href="#/c/fruits">Explore More →</a></div><div class="bigart" aria-hidden="true">🍎🥗🥝<br>🍊🥑🍓</div></div>
  ${trackBox()}
  ${section(t('kits'), kitCards())}
  ${section('Bath, hair &amp; home care', rail(all.filter(p => PHOTOS[p.id] && p.stock > 0).slice(0, 14)), '#/categories')}
  ${section(t('best'), grid(shots(all.filter(p => p.best)).slice(0, 15)))}
  ${S.recent.length ? section('Recently viewed', rail(S.recent.map(product).filter(Boolean))) : ''}`;
}

function couponsPage() {
  return `<div class="head"><h1>Offers</h1></div>
    <div class="kits">${Object.entries(COUPONS).map(([k, c]) => `<div class="kit coupon"><h3>${k}</h3><p>${c.label}</p><button class="btn" data-act="coupon" data-code="${k}">Apply to cart</button></div>`).join('')}</div>
    ${section(t('kits'), kitCards())}`;
}
function trackPage(id) {
  const o = id && S.orders.find(x => x.id === id.toUpperCase());
  return `<div class="head"><h1>${t('track')}</h1></div>${trackBox()}${o ? orderCard(o, true) : id ? '<p class="err">No order with that ID was found on this device.</p>' : ''}`;
}
function contactPage() {
  return `<div class="head"><h1>${t('contact')}</h1></div><div class="panel"><h3>${SHOP.name}</h3>
    <p>Open ${esc(SHOP.hours)}</p><p>${SHOP.address ? esc(SHOP.address) : 'Shop address will be added soon.'}</p>
    <p>${SHOP.phone ? `Phone: <a href="tel:+91${SHOP.phone}">${SHOP.phone}</a>` : 'Phone number will be added soon.'}</p></div>`;
}

const filters = { sort: 'pop', brands: [], max: 0, deal: false, stock: false };
let filterKey = '';
function listing(title, base, types) {
  const key = location.hash.split('?')[0] + title;
  if (key !== filterKey) Object.assign(filters, { sort: 'pop', brands: [], max: 0, deal: false, stock: false }), filterKey = key;
  const type = new URLSearchParams(location.hash.split('?')[1]).get('type');
  const scoped = type ? base.filter(p => p.type === type) : base;
  const brands = [...new Set(scoped.map(p => p.brand))].sort();
  let list = scoped.filter(p => (!filters.brands.length || filters.brands.includes(p.brand)) && (!filters.max || p.price <= filters.max) && (!filters.deal || off(p) >= 10) && (!filters.stock || p.stock > 0));
  const sorters = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, off: (a, b) => off(b) - off(a), pop: null };
  if (filters.sort === 'pop') { if (!location.hash.startsWith('#/search')) list = [...list].sort((a, b) => b.best - a.best); }
  else list = [...list].sort(sorters[filters.sort]);
  const path = location.hash.split('?')[0], q = new URLSearchParams(location.hash.split('?')[1]).get('q');
  const href = ty => path + (q ? '?q=' + encodeURIComponent(q) + (ty ? '&type=' + encodeURIComponent(ty) : '') : ty ? '?type=' + encodeURIComponent(ty) : '');
  return `<nav class="crumbs"><a href="#/">Home</a> / <span>${esc(title)}</span></nav>
  <div class="head"><h1>${esc(title)} <small>${list.length} items</small></h1></div>
  ${types ? `<div class="chips scroll"><a class="chip ${!type ? 'on' : ''}" href="${href('')}">All</a>${types.map(ty => `<a class="chip ${type === ty ? 'on' : ''}" href="${href(ty)}">${esc(ty)}</a>`).join('')}</div>` : ''}
  <div class="listing">
    <aside class="filters" id="filters">
      <div class="row between"><h3>Filters</h3><button class="link" data-act="clearFilters">Clear all</button></div>
      <label class="check"><input type="checkbox" data-filter="deal" ${filters.deal ? 'checked' : ''}> 10% off or more</label>
      <label class="check"><input type="checkbox" data-filter="stock" ${filters.stock ? 'checked' : ''}> In stock only</label>
      <h4>Price</h4>${[0, 50, 100, 200, 500].map(v => `<label class="check"><input type="radio" name="max" data-filter="max" value="${v}" ${filters.max === v ? 'checked' : ''}> ${v ? 'Under ' + money(v) : 'Any price'}</label>`).join('')}
      <h4>Brand</h4>${brands.map(b => `<label class="check"><input type="checkbox" data-filter="brand" value="${esc(b)}" ${filters.brands.includes(b) ? 'checked' : ''}> ${esc(b)}</label>`).join('')}
      <button class="btn block only-mobile" data-act="toggleFilters">Show ${list.length} items</button>
    </aside>
    <div>
      <div class="toolbar"><button class="btn outline sm only-mobile" data-act="toggleFilters">${icon('filter')} Filters</button>
        <label>Sort by <select data-filter="sort">${[['pop', 'Popularity'], ['low', 'Price: low to high'], ['high', 'Price: high to low'], ['off', 'Biggest discount']].map(([v, l]) => `<option value="${v}" ${filters.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
      ${list.length ? grid(list) : `<div class="empty"><h2>Nothing matches</h2><p>Try removing a filter or searching another word.</p><button class="btn" data-act="clearFilters">Clear filters</button></div>`}
    </div>
  </div>`;
}

function productPage(id) {
  const p = product(id);
  if (!p) return empty('Product not found', 'It may have been removed.');
  S.recent = [id, ...S.recent.filter(x => x !== id)].slice(0, 10); save();
  const all = products(), c = category(p.cat);
  const sizes = all.filter(x => x.name === p.name && x.brand === p.brand);
  const similar = all.filter(x => x.type === p.type && x.id !== p.id).concat(all.filter(x => x.cat === p.cat && x.type !== p.type)).slice(0, 10);
  return `<nav class="crumbs"><a href="#/">Home</a> / <a href="#/c/${c.id}">${c.name}</a> / <span>${esc(p.name)}</span></nav>
  <div class="product">
    <div class="stage">${pack(p)}${PHOTOS[p.id] ? '<small>Photo may show a different pack size or variant. <a href="credits.html">Credits</a></small>' : ''}</div>
    <div>
      <p class="eyebrow">${esc(p.brand === 'Local' ? 'Store Pack' : p.brand)}</p><h1>${esc(p.name)}</h1>
      <p class="price"><b>${money(p.price)}</b>${p.mrp > p.price ? `<s>${money(p.mrp)}</s><span class="tagoff">${off(p)}% off</span>` : ''}</p>
      <small>Inclusive of all taxes</small>
      <h4>Pack size</h4><div class="chips">${sizes.map(s => `<a class="chip ${s.id === p.id ? 'on' : ''}" href="#/p/${s.id}">${esc(s.size)} · ${money(s.price)}</a>`).join('')}</div>
      <div class="row wrap actions"><div data-ctl="${p.id}" class="big">${control(p)}</div>
        <button class="btn outline" data-act="like" data-id="${p.id}">${S.wish.includes(p.id) ? 'Saved ✓' : 'Save for later'}</button></div>
      <ul class="facts"><li>${icon('truck')} Home delivery or shop pickup</li><li>${icon('cash')} Pay on delivery</li><li>${icon('check')} ${p.stock > 0 ? 'In stock' : 'Currently sold out'}</li></ul>
      <h4>Details</h4><table class="spec"><tr><th>Category</th><td>${c.name}</td></tr><tr><th>Type</th><td>${esc(p.type)}</td></tr><tr><th>Net quantity</th><td>${esc(p.size)}</td></tr></table>
    </div>
  </div>
  ${section('You may also need', rail(similar))}`;
}

/* ---------- quick list: type or paste a shopping list ---------- */
let listText = '';
function quickList() {
  const lines = listText.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
  const rows = lines.map(line => {
    const m = line.match(/^(.*?)(?:\s*[x×*]\s*(\d+))?$/i);
    return { line, qty: Math.min(20, +m[2] || 1), hits: search(m[1].trim()).filter(p => p.stock > 0).slice(0, 5) };
  });
  const found = rows.filter(r => r.hits.length);
  return `<div class="head"><h1>Quick List</h1></div>
  <p class="muted">Write your list the way you would send it to the shop — one item per line or separated by commas. Add “x2” for quantity. English and common Telugu / Hindi words work.</p>
  <form class="panel" data-form="list"><textarea name="text" rows="6" placeholder="biyyam&#10;toor dal x2&#10;coconut oil&#10;sabbu x3&#10;shampoo" aria-label="Shopping list">${esc(listText)}</textarea>
    <div class="row wrap"><button class="btn">Find my items</button><button type="button" class="btn outline" data-act="sample">Try a sample list</button></div></form>
  ${rows.length ? `<div class="panel">${rows.map((r, i) => r.hits.length ? `
    <div class="match"><span class="said">“${esc(r.line)}”</span>
      <select data-pick="${i}" data-qty="${r.qty}" aria-label="Match for ${esc(r.line)}">${r.hits.map(p => `<option value="${p.id}">${esc(p.brand + ' ' + p.name)} · ${esc(p.size)} · ${money(p.price)}</option>`).join('')}<option value="">Skip this item</option></select>
      <b>× ${r.qty}</b></div>` : `<div class="match"><span class="said">“${esc(r.line)}”</span><span class="err">Not found — try another word</span></div>`).join('')}
    ${found.length ? `<button class="btn block" data-act="addList">Add ${found.length} item${found.length > 1 ? 's' : ''} to cart</button>` : ''}</div>` : ''}`;
}

/* ---------- login & account ---------- */
let otp = null;
function loginPage(tab) {
  const staff = tab === 'staff';
  return `<div class="auth panel">
    <div class="tabs"><a href="#/login" class="${!staff ? 'on' : ''}">Customer</a><a href="#/login/staff" class="${staff ? 'on' : ''}">Employee</a></div>
    ${staff ? `<h1>Employee login</h1><form data-form="staff">
        <label>Employee ID<input name="id" required autocomplete="off" placeholder="EMP001"></label>
        <label>PIN<input name="pin" type="password" required inputmode="numeric" maxlength="6" autocomplete="off" placeholder="4-digit PIN"></label>
        <button class="btn block">Open staff dashboard</button></form>
        <p class="demo">Demo access — Manager: <b>ADMIN / 9999</b><br>Staff: <b>EMP001 / 1234</b></p>`
    : otp ? `<h1>Enter OTP</h1><form data-form="otp"><label>4-digit code sent to ${esc(otp.phone)}<input name="code" required inputmode="numeric" maxlength="4" autocomplete="one-time-code"></label>
        <button class="btn block">Verify and continue</button></form>
        <p class="demo">Demo mode: no SMS is sent. Your code is <b>${otp.code}</b></p><button class="link" data-act="otpBack">Change number</button>`
    : `<h1>Customer login</h1><form data-form="phone">
        <label>Your name<input name="name" required maxlength="40" autocomplete="name"></label>
        <label>Mobile number<input name="phone" required inputmode="numeric" pattern="[6-9][0-9]{9}" maxlength="10" title="10-digit mobile number" autocomplete="tel-national"></label>
        <button class="btn block">Get OTP</button></form><p class="muted center">New here? Your account is created automatically.</p>`}
  </div>`;
}
function account() {
  if (!S.user) return loginPage();
  const mine = S.orders.filter(o => o.phone === S.user.phone);
  return `<div class="head"><h1>Hello, ${esc(S.user.name)}</h1></div>
  <div class="tiles">
    <a href="#/orders"><b>${mine.length}</b>My orders</a><a href="#/wishlist"><b>${S.wish.length}</b>Saved items</a>
    <a href="#/orders"><b>${money(mine.reduce((s, o) => s + (o.saved || 0), 0))}</b>Total saved</a>
    <a href="#/list"><b>${icon('list')}</b>Quick List</a>
  </div>
  <div class="panel"><p>Mobile: <b>${esc(S.user.phone)}</b></p>${S.user.address ? `<p>Address: <b>${esc(S.user.address)}</b></p>` : ''}<button class="btn outline" data-act="logout">Log out</button></div>`;
}

/* ---------- checkout & orders ---------- */
function checkout() {
  const x = totals();
  if (!x.count) return empty('Your cart is empty', 'Add a few items before checking out.');
  if (!S.user) return `<div class="empty"><h2>Login to place your order</h2><p>Your cart is saved.</p><a class="btn" href="#/login">Login with mobile</a></div>`;
  const slots = ['Today, 5 PM – 8 PM', 'Tomorrow, 8 AM – 11 AM', 'Tomorrow, 5 PM – 8 PM'].slice(new Date().getHours() >= 17 ? 1 : 0);
  return `<div class="head"><h1>Checkout</h1></div>
  <div class="checkout"><form data-form="order">
    <fieldset class="panel"><legend>1. How do you want it?</legend>
      <label class="opt"><input type="radio" name="mode" value="Home delivery" checked> Home delivery</label>
      <label class="opt"><input type="radio" name="mode" value="Shop pickup"> Pick up at shop</label></fieldset>
    <fieldset class="panel" id="addressBox"><legend>2. Address</legend>
      <label>Name<input name="name" required value="${esc(S.user.name)}" maxlength="40"></label>
      <label>House no, street, area<textarea name="address" rows="3" required maxlength="200">${esc(S.user.address || '')}</textarea></label>
      <label>Pincode<input name="pin" required inputmode="numeric" pattern="[1-9][0-9]{5}" maxlength="6" value="${esc(S.pin)}"></label></fieldset>
    <fieldset class="panel"><legend>3. Time slot</legend>${slots.map((s, i) => `<label class="opt"><input type="radio" name="slot" value="${s}" ${i ? '' : 'checked'}> ${s}</label>`).join('')}</fieldset>
    <fieldset class="panel"><legend>4. Payment</legend>
      <label class="opt"><input type="radio" name="pay" value="Cash on delivery" checked> Cash on delivery</label>
      <label class="opt"><input type="radio" name="pay" value="UPI on delivery"> UPI on delivery</label></fieldset>
    <button class="btn block">Place order</button></form>
    <aside class="panel" id="summary"></aside></div>`;
}
function summary() {
  const el = $('#summary'); if (!el) return;
  const x = totals();
  if (!x.count) return route();
  if ($('[name=mode]:checked')?.value === 'Shop pickup') { x.total -= x.fee; x.fee = 0; }
  el.innerHTML = `<h3>Order summary</h3><ul class="plain">${x.items.map(({ p, qty }) => `<li><span>${esc(p.name)} (${esc(p.size)}) × ${qty}</span><b>${money(p.price * qty)}</b></li>`).join('')}</ul>${billRows(x)}<button class="link" data-act="openCart">Edit cart</button>`;
}
function takeStock(items) {
  items.forEach(i => { const p = product(i.id); if (p) S.edits[p.id] = Object.assign({}, S.edits[p.id], { stock: Math.max(0, p.stock - i.qty) }); });
}
function orderCard(o, viewOnly) {
  const step = STEPS.indexOf(o.status);
  const share = `${SHOP.name}\nOrder ${o.id} (${o.status})\n${o.items.map(i => `${i.name} ${i.size} × ${i.qty}`).join('\n')}\nTotal: ${money(o.total)}`;
  return `<article class="panel order">
    <div class="row between wrap"><div><b>Order ${o.id}</b><small>${new Date(o.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} · ${esc(o.mode)} · ${esc(o.slot || '')}</small></div><b>${money(o.total)}</b></div>
    ${o.status === 'Cancelled' ? '<p class="err">Cancelled</p>' : `<ol class="track">${STEPS.map((s, i) => `<li class="${i <= step ? 'done' : ''}"><i></i>${o.mode === 'Shop pickup' && i === 2 ? 'Ready to collect' : s}</li>`).join('')}</ol>`}
    <p class="muted">${o.items.map(i => `${esc(i.name)} × ${i.qty}`).join(', ')}</p>
    <div class="row wrap" ${viewOnly ? 'hidden' : ''}><button class="btn sm" data-act="reorder" data-id="${o.id}">Reorder all</button>
      <a class="btn sm outline" target="_blank" rel="noopener" href="https://wa.me/${SHOP.phone ? '91' + SHOP.phone : ''}?text=${encodeURIComponent(share)}">Share on WhatsApp</a>
      ${o.status === 'Placed' ? `<button class="btn sm danger" data-act="cancel" data-id="${o.id}">Cancel order</button>` : ''}</div></article>`;
}
function ordersPage() {
  if (!S.user) return empty('Login to see your orders', 'Track delivery and reorder in one tap.', '#/login', 'Login');
  const mine = S.orders.filter(o => o.phone === S.user.phone);
  return `<div class="head"><h1>${t('orders')}</h1></div>${mine.length ? mine.map(orderCard).join('') : empty('No orders yet', 'Your orders will appear here.')}`;
}

/* ---------- router ---------- */
function route() {
  const [path, query] = (location.hash.slice(1) || '/').split('?');
  const [, page, arg] = path.split('/');
  const params = new URLSearchParams(query);
  openCart(false); menu(false); $('#suggest').hidden = true;
  let html;
  document.body.classList.toggle('staff-mode', page === 'staff');
  if (!page) html = home();
  else if (page === 'categories') html = `<div class="head"><h1>${t('categories')}</h1></div>${catTiles()}`;
  else if (page === 'c' && CATEGORIES.some(c => c.id === arg)) { const base = products().filter(p => p.cat === arg); html = listing(catName(category(arg)), base, [...new Set(base.map(p => p.type))]); }
  else if (page === 'offers') html = listing(t('dealsNav'), products().filter(p => off(p) >= 10));
  else if (page === 'new') html = listing(t('fresh'), products().slice(-16).reverse());
  else if (page === 'coupons') html = couponsPage();
  else if (page === 'track') html = trackPage(arg && decodeURIComponent(arg));
  else if (page === 'contact') html = contactPage();
  else if (page === 'search') { const q = params.get('q') || ''; html = listing(`Results for “${q}”`, search(q)); $('#q').value = q; }
  else if (page === 'p') html = productPage(arg);
  else if (page === 'wishlist') { const w = S.wish.map(product).filter(Boolean); html = w.length ? `<div class="head"><h1>${t('wish')}</h1></div>${grid(w)}` : empty('Nothing saved yet', 'Tap the heart on any product to keep it here.'); }
  else if (page === 'list') html = quickList();
  else if (page === 'login') html = loginPage(arg);
  else if (page === 'account') html = account();
  else if (page === 'checkout') html = checkout();
  else if (page === 'orders') html = ordersPage();
  else if (page === 'staff') { if (!staffUser()) { location.replace('#/login/staff'); return; } html = staffPage(arg); }
  else html = empty('Page not found', 'That page does not exist.');
  if (page !== 'search') $('#q').value = '';
  view().innerHTML = html;
  if (page === 'checkout') summary();
  if (page === 'staff') staffAfter(arg);
  chrome(); floatBar(); tick();
}
/* re-render in place without losing scroll position */
function redraw() { const y = scrollY; route(); scrollTo(0, y); }

function tick() {
  const el = $('#timer'); if (!el) return;
  const end = new Date(); end.setHours(23, 59, 59, 999);
  const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
  el.textContent = `ends in ${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/* ---------- events ---------- */
const actions = {
  inc: d => setQty(d.id, (S.cart[d.id] || 0) + 1),
  dec: d => setQty(d.id, (S.cart[d.id] || 0) - 1),
  like: (d) => { const on = S.wish.includes(d.id); S.wish = on ? S.wish.filter(x => x !== d.id) : [d.id, ...S.wish]; save(); toast(on ? 'Removed from saved' : 'Saved for later'); redraw(); },
  openCart: () => openCart(true),
  closeCart: () => openCart(false),
  coupon: d => applyCoupon(d.code),
  kit: d => { const items = kitItems(KITS.find(k => k.id === d.id)); items.forEach(p => S.cart[p.id] = Math.min(p.stock, (S.cart[p.id] || 0) + 1)); save(); refreshCart(); openCart(true); },
  clearFilters: () => { Object.assign(filters, { brands: [], max: 0, deal: false, stock: false }); redraw(); },
  toggleFilters: () => { const f = $('#filters'); f.classList.toggle('open'); document.body.classList.toggle('lock', f.classList.contains('open')); },
  sample: () => { listText = 'biyyam\ntoor dal x2\nsunflower oil\ncoconut hair oil\nsabbu x3\nshampoo\ntoothpaste'; redraw(); },
  addList: () => { let n = 0; $$('[data-pick]').forEach(s => { const p = product(s.value); if (!p) return; S.cart[p.id] = Math.min(p.stock, (S.cart[p.id] || 0) + +s.dataset.qty); n++; }); save(); refreshCart(); if (n) openCart(true); },
  otpBack: () => { otp = null; redraw(); },
  logout: () => { S.user = null; save(); toast('Logged out'); location.hash = '#/'; },
  reorder: d => { const o = S.orders.find(x => x.id === d.id); let n = 0; o.items.forEach(i => { const p = product(i.id); if (p && p.stock > 0) { S.cart[p.id] = Math.min(p.stock, i.qty); n++; } }); save(); refreshCart(); n ? openCart(true) : toast('These items are sold out'); },
  cancel: d => { if (!confirm('Cancel this order?')) return; const o = S.orders.find(x => x.id === d.id); o.status = 'Cancelled'; o.items.forEach(i => { const p = product(i.id); if (p) S.edits[p.id] = Object.assign({}, S.edits[p.id], { stock: p.stock + i.qty }); }); save(); redraw(); },
  lang: () => { S.lang = S.lang === 'en' ? 'te' : 'en'; save(); redraw(); },
  menu: () => menu($('#menu').hidden),
  slide: d => showSlide(slide + +d.step),
  slideTo: d => showSlide(+d.n)
};
function applyCoupon(code) {
  code = code.trim().toUpperCase();
  const err = code ? couponError(code, totals().sub) : '';
  S.coupon = code && COUPONS[code] ? code : null; save(); refreshCart();
  toast(err || (code ? `${code} applied` : 'Coupon removed'));
}

const forms = {
  search: f => { const q = f.q.value.trim(); if (q) { location.hash = '#/search?q=' + encodeURIComponent(q); $('#q').blur(); } },
  coupon: f => applyCoupon(f.code.value),
  track: f => { const h = '#/track/' + encodeURIComponent(f.elements.id.value.trim().toUpperCase()); location.hash === h ? redraw() : location.hash = h; },
  list: f => { listText = f.text.value; redraw(); },
  phone: f => { otp = { name: f.elements.name.value.trim(), phone: f.phone.value, code: String(Math.floor(1000 + Math.random() * 9000)) }; redraw(); },
  otp: f => {
    if (f.code.value !== otp.code) return toast('Wrong code, please check');
    const old = S.user && S.user.phone === otp.phone ? S.user : {};
    S.user = Object.assign({}, old, { name: otp.name, phone: otp.phone }); otp = null; save();
    toast('Welcome, ' + S.user.name);
    location.hash = totals().count ? '#/checkout' : '#/account';
  },
  order: f => {
    const x = totals(), v = Object.fromEntries(new FormData(f));
    const short = x.items.find(i => i.qty > i.p.stock);
    if (short) return toast(`Only ${short.p.stock} of ${short.p.name} left`);
    const order = {
      id: 'SST' + Date.now().toString().slice(-6), at: Date.now(), status: 'Placed', channel: 'Online',
      name: v.name, phone: S.user.phone, address: v.mode === 'Shop pickup' ? '' : `${v.address}, ${v.pin}`, mode: v.mode, slot: v.slot, pay: v.pay,
      items: x.items.map(({ p, qty }) => ({ id: p.id, name: p.name, size: p.size, price: p.price, qty })),
      total: v.mode === 'Shop pickup' ? x.total - x.fee : x.total, saved: x.saved
    };
    S.orders.unshift(order); takeStock(order.items);
    if (v.mode === 'Home delivery') { S.user.address = v.address; S.pin = v.pin; } S.cart = {}; S.coupon = null; save();
    view().innerHTML = `<div class="empty success"><div class="tick">${icon('check')}</div><h2>Order placed!</h2><p>Order <b>${order.id}</b> · ${money(order.total)} · ${esc(order.slot)}</p><a class="btn" href="#/orders">Track order</a> <a class="btn outline" href="#/">Keep shopping</a></div>`;
    chrome(); floatBar(); scrollTo(0, 0);
  }
};

document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (a && actions[a.dataset.act]) { if (a.tagName !== 'A') e.preventDefault(); actions[a.dataset.act](a.dataset, a); }
  if (!e.target.closest('.searchbox')) $('#suggest').hidden = true;
  if (!e.target.closest('#menu, [data-act=menu]')) menu(false);
});
document.addEventListener('submit', e => {
  const name = e.target.dataset.form;
  if (forms[name]) { e.preventDefault(); forms[name](e.target); }
});
document.addEventListener('change', e => {
  const el = e.target, k = el.dataset.filter;
  if (el.name === 'mode') { const home = el.value === 'Home delivery'; $$('[name=address], [name=pin]').forEach(i => { i.required = home; i.closest('label').hidden = !home; }); $('#addressBox legend').textContent = home ? '2. Address' : '2. Your name'; summary(); }
  if (!k) return;
  if (k === 'sort') filters.sort = el.value;
  else if (k === 'max') filters.max = +el.value;
  else if (k === 'brand') filters.brands = el.checked ? [...filters.brands, el.value] : filters.brands.filter(b => b !== el.value);
  else filters[k] = el.checked;
  const open = $('#filters').classList.contains('open'), y = $('#filters').scrollTop;
  redraw();
  if (open) { $('#filters').classList.add('open'); document.body.classList.add('lock'); $('#filters').scrollTop = y; }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { menu(false); openCart(false); $('#suggest').hidden = true; }
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); }
});

function suggestions() {
  const q = $('#q').value.trim(), box = $('#suggest');
  if (q.length < 2) { box.hidden = true; return; }
  const hits = search(q).slice(0, 6);
  box.innerHTML = hits.length ? hits.map(p => `<a href="#/p/${p.id}"><span class="mini">${pack(p)}</span><span class="grow"><b>${esc(p.name)}</b><small>${esc(p.brand)} · ${esc(p.size)}</small></span><b>${money(p.price)}</b></a>`).join('') +
    `<a class="all" href="#/search?q=${encodeURIComponent(q)}">See all results →</a>` : '<p>No matches. Try another word.</p>';
  box.hidden = false;
}

function voice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, btn = $('#mic');
  if (!SR) { btn.hidden = true; return; }
  btn.addEventListener('click', () => {
    const r = new SR(); r.lang = S.lang === 'te' ? 'te-IN' : 'en-IN';
    r.onstart = () => { btn.classList.add('live'); toast('Listening… say an item name'); };
    r.onend = () => btn.classList.remove('live');
    r.onerror = () => toast('Could not hear that. Check microphone permission.');
    r.onresult = ev => { const q = ev.results[0][0].transcript.replace(/[.?!]$/, ''); location.hash = '#/search?q=' + encodeURIComponent(q); };
    r.start();
  });
}

/* ---------- intro animation (once per visit, skippable) ---------- */
function intro() {
  const el = $('#intro');
  let seen = false;
  try { seen = sessionStorage.getItem('sst-intro'); sessionStorage.setItem('sst-intro', '1'); } catch (e) { /* ignore */ }
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches) return el.remove();
  let n = 0;
  $$('[data-letters]', el).forEach(line => {
    line.innerHTML = line.textContent.split(' ').map(w => `<span class="word">${[...w].map(c => `<span style="--i:${n++}">${c}</span>`).join('')}</span>`).join(' ');
  });
  document.body.classList.add('lock');
  const done = () => { if (el.classList.contains('out')) return; el.classList.add('out'); document.body.classList.remove('lock'); setTimeout(() => el.remove(), 700); };
  el.addEventListener('click', done);
  setTimeout(done, 3400);
}

/* ---------- start ---------- */
$$('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
$('#q').addEventListener('input', suggestions);
$('#q').addEventListener('focus', suggestions);
addEventListener('hashchange', () => { document.body.classList.remove('lock'); route(); scrollTo(0, 0); });
addEventListener('storage', e => { if (e.key === KEY) { S = Object.assign(blank(), JSON.parse(e.newValue || '{}')); redraw(); } });
setInterval(tick, 1000);
if (SHOP.address) $('#shopAddress').textContent = SHOP.address;
if (SHOP.phone) $('#shopPhone').innerHTML = `Call: <a href="tel:+91${SHOP.phone}">${SHOP.phone}</a>`;
$('#shopHours').textContent = SHOP.hours;
intro();
document.addEventListener('DOMContentLoaded', () => { voice(); route(); });
