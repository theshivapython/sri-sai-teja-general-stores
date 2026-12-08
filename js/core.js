/* State, helpers and shared UI pieces */
const KEY = 'sst-store-v1';
const blank = () => ({ cart: {}, wish: [], user: null, orders: [], edits: {}, added: [], coupon: null, pin: '', lang: 'en', recent: [] });
let S = blank();
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* corrupted or blocked storage: start fresh */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');

function products() {
  return BASE_PRODUCTS.concat(S.added).map(p => Object.assign({}, p, S.edits[p.id]));
}
const product = id => products().find(p => p.id === id);
const category = id => CATEGORIES.find(c => c.id === id) || CATEGORIES[0];
const catName = c => S.lang === 'te' ? c.te : c.name;
const off = p => p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;

const T = {
  en: { home: 'Home', categories: 'Categories', dealsNav: 'Deals', fresh: 'New Arrivals', track: 'Track Order', contact: 'Contact', account: 'Account', all: 'All Categories', addCart: 'Add to Cart', offers: 'Offers', list: 'Quick List', orders: 'My Orders', cart: 'Cart', add: 'Add', search: 'Search rice, soap, shampoo, biyyam…', deals: "Today's best savings", best: 'Bestsellers', shop: 'Shop by category', kits: 'One-tap kits', again: 'Buy again', login: 'Login', wish: 'Saved' },
  te: { home: 'హోమ్', categories: 'విభాగాలు', dealsNav: 'డీల్స్', fresh: 'కొత్తవి', track: 'ఆర్డర్ ట్రాక్', contact: 'సంప్రదించండి', account: 'ఖాతా', all: 'అన్ని విభాగాలు', addCart: 'బుట్టలో వేయి', offers: 'ఆఫర్లు', list: 'సరుకుల జాబితా', orders: 'నా ఆర్డర్లు', cart: 'బుట్ట', add: 'చేర్చు', search: 'బియ్యం, సబ్బు, షాంపూ వెతకండి…', deals: 'ఈరోజు ఆఫర్లు', best: 'ఎక్కువగా కొనేవి', shop: 'విభాగాల వారీగా', kits: 'రెడీ కిట్లు', again: 'మళ్ళీ కొనండి', login: 'లాగిన్', wish: 'సేవ్ చేసినవి' }
};
const t = k => (T[S.lang] || T.en)[k] || k;

const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  cart: '<path d="M3 4h2l2.4 11h10.2L20 7H6"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-5.5 8-5.5s6.500 1.500 8 5.5"/>',
  heart: '<path d="M12 20s-8-4.700-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.300 12 20 12 20z"/>',
  home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.500" cy="8.500" r="1.300"/>',
  box: '<path d="M4 8 12 4l8 4v8l-8 4-8-4z"/><path d="m4 8 8 4 8-4M12 12v8"/>',
  mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.500"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.600"/><circle cx="17" cy="18" r="1.600"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.500"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>'
};
const icon = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

/* Product pack illustration drawn in SVG, so the site needs no image files */
function pack(p, drawn) {
  if (drawn !== true && PHOTOS[p.id]) return `<img class="pack photo" src="${esc(PHOTOS[p.id])}" alt="${esc(p.brand + ' ' + p.name)}" loading="lazy" data-id="${p.id}">`;
  const c = category(p.cat).color;
  if (p.shape.startsWith('e:')) return `<svg class="pack" viewBox="0 0 120 124" role="img" aria-label="${esc(p.name)}"><ellipse cx="60" cy="110" rx="38" ry="5" fill="#000" opacity=".08"/><text x="60" y="94" text-anchor="middle" font-size="84">${p.shape.slice(2)}</text></svg>`;
  let h = 0; for (const ch of p.brand) h = (h * 31 + ch.charCodeAt(0)) % 360;
  const body = `hsl(${h} 42% 46%)`;
  const shapes = {
    bottle: `<rect x="48" y="8" width="24" height="14" rx="3" fill="${c}"/><path d="M50 22h20v8c10 5 15 12 15 24v52a8 8 0 0 1-8 8H43a8 8 0 0 1-8-8V54c0-12 5-19 15-24z" fill="${body}"/>`,
    jar: `<rect x="33" y="20" width="54" height="16" rx="4" fill="${c}"/><rect x="28" y="34" width="64" height="80" rx="14" fill="${body}"/>`,
    pouch: `<path d="M34 16h52l-3 8 7 82a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8l7-82z" fill="${body}"/><path d="M36 25h48" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>`,
    sack: `<path d="M42 14h36l-8 14c18 8 24 36 22 76a10 10 0 0 1-10 10H38a10 10 0 0 1-10-10c-2-40 4-68 22-76z" fill="${body}"/><rect x="46" y="25" width="28" height="6" rx="3" fill="${c}"/>`,
    packet: `<path d="m26 22 6-6 7 6 7-6 7 6 7-6 7 6 7-6 7 6 7-6 6 6v86l-6 6-7-6-7 6-7-6-7 6-7-6-7 6-7-6-7 6-7-6-6 6z" fill="${body}"/>`,
    box: `<path d="m28 30 12-14h56l-10 14z" fill="${c}"/><path d="m86 30 10-14v82l-10 16z" fill="${body}" opacity=".7"/><rect x="28" y="30" width="58" height="84" rx="3" fill="${body}"/>`,
    bar: `<rect x="14" y="40" width="92" height="56" rx="16" fill="${body}"/>`,
    tube: `<path d="M40 14h40l-6 82H46z" fill="${body}"/><rect x="44" y="96" width="32" height="20" rx="3" fill="${c}"/>`,
    carton: `<path d="m34 34 14-20h24l14 20z" fill="${c}"/><rect x="34" y="34" width="52" height="80" rx="3" fill="${body}"/>`
  };
  const y = p.shape === 'bar' ? 51 : p.shape === 'tube' ? 38 : 58;
  const brand = p.brand === 'Local' ? 'Store Pack' : p.brand;
  const word = p.name.replace(/\(.*?\)/g, '').trim().split(' ').slice(-2).join(' ');
  const fit = (s, n) => s.length > n ? 'textLength="48" lengthAdjust="spacingAndGlyphs"' : '';
  return `<svg class="pack" viewBox="0 0 120 124" role="img" aria-label="${esc(brand + ' ' + p.name)}">
    <ellipse cx="60" cy="117" rx="36" ry="4" fill="#000" opacity=".07"/>${shapes[p.shape] || shapes.box}
    <rect x="33" y="${y}" width="54" height="34" rx="5" fill="#fff"/>
    <text x="60" y="${y + 13}" text-anchor="middle" font-size="9" font-weight="800" fill="#17231d" ${fit(brand, 10)}>${esc(brand)}</text>
    <text x="60" y="${y + 23}" text-anchor="middle" font-size="7" fill="#4b5a52" ${fit(word, 13)}>${esc(word)}</text>
    <text x="60" y="${y + 31}" text-anchor="middle" font-size="6.500" font-weight="700" fill="${c}">${esc(p.size)}</text></svg>`;
}

/* a missing or broken photo file falls back to the drawing */
document.addEventListener('error', e => {
  const el = e.target;
  if (!el.classList || !el.classList.contains('photo')) return;
  const id = el.dataset.id; delete PHOTOS[id];
  const p = product(id); if (p) el.outerHTML = pack(p);
}, true);

function control(p) {
  const q = S.cart[p.id] || 0;
  if (p.stock <= 0) return '<button class="btn sm" disabled>Sold out</button>';
  if (!q) return `<button class="btn sm add" data-act="inc" data-id="${p.id}">${icon('cart')} ${t('addCart')}</button>`;
  return `<div class="stepper"><button data-act="dec" data-id="${p.id}" aria-label="Remove one">−</button><span aria-live="polite">${q}</span><button data-act="inc" data-id="${p.id}" aria-label="Add one">+</button></div>`;
}

function card(p) {
  const liked = S.wish.includes(p.id);
  return `<article class="card">
    ${off(p) >= 5 ? `<span class="badge">-${off(p)}%</span>` : ''}
    <button class="like ${liked ? 'on' : ''}" data-act="like" data-id="${p.id}" aria-pressed="${liked}" aria-label="Save ${esc(p.name)}">${icon('heart')}</button>
    <a href="#/p/${p.id}" class="thumb">${pack(p)}</a>
    <a href="#/p/${p.id}" class="title">${esc(p.brand === 'Local' ? '' : p.brand + ' ')}${esc(p.name)}</a>
    <div class="size">${esc(p.size)}${p.stock > 0 && p.stock <= 5 ? ` · <b class="low">Only ${p.stock} left</b>` : ''}</div>
    <div class="buy"><div><b>${money(p.price)}</b>${p.mrp > p.price ? `<s>${money(p.mrp)}</s>` : ''}</div><div data-ctl="${p.id}">${control(p)}</div></div>
  </article>`;
}
const grid = list => `<div class="grid">${list.map(card).join('')}</div>`;
const empty = (title, text, href = '#/', label = 'Start shopping') => `<div class="empty"><h2>${title}</h2><p>${text}</p><a class="btn" href="${href}">${label}</a></div>`;

/* Search with typo tolerance and local-language words */
function score(p, q) {
  const hay = `${p.name} ${p.brand} ${p.type} ${category(p.cat).name} ${category(p.cat).te} ${p.alias}`.toLowerCase();
  const words = hay.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  let total = 0;
  for (const term of q.toLowerCase().split(/\s+/).filter(Boolean)) {
    if (words.includes(term)) total += 5;
    else if (words.some(w => w.startsWith(term) || (term.endsWith('s') && w === term.slice(0, -1)))) total += 3;
    else if (term.length > 2 && hay.includes(term)) total += 2;
    else if (term.length > 3 && words.some(w => near(w, term))) total += 1;
    else return 0;
  }
  return total + (p.best ? .5 : 0);
}
function near(a, b) { // one typo apart
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
const search = q => products().map(p => [score(p, q), p]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(x => x[1]);

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200);
}

function totals() {
  const items = Object.entries(S.cart).map(([id, qty]) => ({ p: product(id), qty })).filter(x => x.p);
  const sub = items.reduce((s, x) => s + x.p.price * x.qty, 0);
  const mrp = items.reduce((s, x) => s + x.p.mrp * x.qty, 0);
  const count = items.reduce((s, x) => s + x.qty, 0);
  const c = COUPONS[S.coupon];
  const discount = c && !couponError(S.coupon, sub) ? c.calc(sub) : 0;
  const fee = !sub || sub >= SHOP.freeAbove ? 0 : SHOP.deliveryFee;
  return { items, sub, mrp, count, discount, fee, total: sub - discount + fee, saved: mrp - sub + discount };
}
function couponError(code, sub) {
  const c = COUPONS[code];
  if (!c) return 'That coupon code is not valid';
  if (sub < c.min) return `Add ${money(c.min - sub)} more to use ${code}`;
  if (c.first && S.user && S.orders.some(o => o.phone === S.user.phone)) return `${code} is only for the first order`;
  return '';
}
