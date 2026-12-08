/* Employee dashboard: overview, orders, billing counter, inventory */
const staffUser = () => { try { return STAFF.find(s => s.id === sessionStorage.getItem('sst-staff')); } catch (e) { return null; } };
let bill = {};
let stockFilter = { q: '', low: false };

const isToday = at => new Date(at).toDateString() === new Date().toDateString();

function staffPage(tab = 'overview') {
  const me = staffUser();
  const tabs = [['overview', 'Overview'], ['orders', 'Orders'], ['billing', 'Billing counter'], ['stock', 'Inventory']];
  if (!tabs.some(x => x[0] === tab)) tab = 'overview';
  const body = { overview: staffOverview, orders: staffOrders, billing: staffBilling, stock: staffStock }[tab](me);
  return `<div class="staffbar"><div><b>${esc(me.name)}</b><small>${me.id} · ${me.role}</small></div><button class="btn sm outline" data-act="staffOut">Log out</button></div>
    <div class="tabs">${tabs.map(([k, l]) => `<a href="#/staff/${k}" class="${k === tab ? 'on' : ''}">${l}</a>`).join('')}</div>${body}`;
}

function staffOverview(me) {
  const live = S.orders.filter(o => o.status !== 'Cancelled');
  const today = live.filter(o => isToday(o.at));
  const pending = live.filter(o => o.status !== 'Delivered');
  const low = products().filter(p => p.stock <= 5).sort((a, b) => a.stock - b.stock);
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  const sales = days.map(d => live.filter(o => new Date(o.at).toDateString() === d.toDateString()).reduce((s, o) => s + o.total, 0));
  const max = Math.max(1, ...sales);
  return `<div class="tiles">
      ${me.role === 'manager' ? `<a href="#/staff/orders"><b>${money(today.reduce((s, o) => s + o.total, 0))}</b>Sales today</a>` : ''}
      <a href="#/staff/orders"><b>${today.length}</b>Orders today</a>
      <a href="#/staff/orders"><b>${pending.length}</b>Pending orders</a>
      <a href="#/staff/stock"><b>${low.length}</b>Low / out of stock</a></div>
    ${me.role === 'manager' ? `<div class="panel"><h3>Sales, last 7 days</h3><div class="chart">${days.map((d, i) => `<div><small>${sales[i] ? money(sales[i]) : ''}</small><i style="height:${sales[i] / max * 100}px"></i><span>${d.toLocaleDateString('en-IN', { weekday: 'short' })}</span></div>`).join('')}</div></div>` : ''}
    <div class="panel"><h3>Restock soon</h3>${low.length ? `<ul class="plain">${low.slice(0, 8).map(p => `<li><span>${esc(p.brand)} ${esc(p.name)} (${esc(p.size)})</span><b class="low">${p.stock} left</b></li>`).join('')}</ul>` : '<p class="muted">Everything is well stocked.</p>'}</div>`;
}

function staffOrders() {
  if (!S.orders.length) return `<div class="empty"><h2>No orders yet</h2><p>Place an order as a customer, or make a bill at the counter.</p><a class="btn" href="#/staff/billing">New bill</a></div>`;
  return `<div class="scrollx"><table class="data"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead><tbody>
    ${S.orders.map(o => `<tr>
      <td data-th="Order"><b>${o.id}</b><small>${new Date(o.at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })} · ${o.channel}</small></td>
      <td data-th="Customer">${esc(o.name)}<small>${esc(o.phone || '')} ${esc(o.address || '')}</small></td>
      <td data-th="Items">${o.items.map(i => `${esc(i.name)} ${esc(i.size)} × ${i.qty}`).join('<br>')}</td>
      <td data-th="Total"><b>${money(o.total)}</b><small>${esc(o.pay || '')}</small></td>
      <td data-th="Status">${o.status === 'Cancelled' ? '<span class="err">Cancelled</span>' : `<select data-status="${o.id}" aria-label="Status of ${o.id}">${STEPS.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select>`}</td></tr>`).join('')}
    </tbody></table></div>`;
}

function staffBilling() {
  return `<div class="pos">
    <div class="panel"><h3>Add items</h3><input id="posSearch" type="search" placeholder="Type item name…" autocomplete="off" aria-label="Find item"><div id="posResults"></div></div>
    <div class="panel" id="posBill"></div></div>`;
}
function posResults() {
  const q = $('#posSearch').value.trim();
  const list = (q ? search(q) : products().filter(p => p.best)).slice(0, 8);
  $('#posResults').innerHTML = list.map(p => `<button class="posrow" data-act="posAdd" data-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}><span class="grow"><b>${esc(p.name)}</b><small>${esc(p.brand)} · ${esc(p.size)} · stock ${p.stock}</small></span><b>${money(p.price)}</b></button>`).join('') || '<p class="muted">No matching item.</p>';
}
function billLines() { return Object.entries(bill).map(([id, qty]) => ({ p: product(id), qty })).filter(x => x.p); }
function posBill() {
  const lines = billLines(), total = lines.reduce((s, x) => s + x.p.price * x.qty, 0);
  $('#posBill').innerHTML = `<h3>Current bill</h3>${lines.length ? `
    <ul class="plain">${lines.map(({ p, qty }) => `<li><span>${esc(p.name)} <small>${esc(p.size)} · ${money(p.price)}</small></span><span class="stepper"><button data-act="posDec" data-id="${p.id}" aria-label="Remove one">−</button><span>${qty}</span><button data-act="posAdd" data-id="${p.id}" aria-label="Add one">+</button></span><b>${money(p.price * qty)}</b></li>`).join('')}</ul>
    <dl class="bill"><div class="sum"><dt>Total</dt><dd>${money(total)}</dd></div></dl>
    <form data-form="bill"><label>Customer name (optional)<input name="customer" maxlength="40"></label>
      <label>Payment<select name="pay"><option>Cash</option><option>UPI</option><option>Card machine</option></select></label>
      <button class="btn block">Save & print bill</button></form>` : '<p class="muted">Tap items on the left to start a bill.</p>'}`;
}

function staffStock(me) {
  return `<div class="row wrap toolbar"><input id="stockSearch" type="search" placeholder="Find product…" value="${esc(stockFilter.q)}" aria-label="Find product">
      <label class="check"><input type="checkbox" id="stockLow" ${stockFilter.low ? 'checked' : ''}> Low stock only</label></div>
    ${me.role === 'manager' ? `<details class="panel"><summary>Add a new product</summary><form data-form="product" class="formgrid">
      <label>Product name<input name="title" required maxlength="60"></label><label>Brand<input name="brand" required maxlength="30"></label>
      <label>Category<select name="cat">${CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
      <label>Pack size<input name="size" required maxlength="20" placeholder="500 g"></label>
      <label>MRP (₹)<input name="mrp" type="number" min="1" required></label><label>Selling price (₹)<input name="price" type="number" min="1" required></label>
      <label>Stock<input name="stock" type="number" min="0" required></label><button class="btn">Add product</button></form></details>` : '<p class="muted">Staff can update stock. Prices can be changed by the manager.</p>'}
    <div class="scrollx"><table class="data"><thead><tr><th>Product</th><th>MRP</th><th>Price (₹)</th><th>Stock</th></tr></thead><tbody id="stockRows"></tbody></table></div>`;
}
function stockRows() {
  const manager = staffUser().role === 'manager';
  let list = stockFilter.q ? search(stockFilter.q) : products();
  if (stockFilter.low) list = list.filter(p => p.stock <= 5);
  $('#stockRows').innerHTML = list.map(p => `<tr>
    <td data-th="Product"><b>${esc(p.name)}</b><small>${esc(p.brand)} · ${esc(p.size)}</small></td><td data-th="MRP">${money(p.mrp)}</td>
    <td data-th="Price (₹)"><input type="number" min="1" max="${p.mrp}" value="${p.price}" data-edit="price" data-id="${p.id}" ${manager ? '' : 'disabled'} aria-label="Price of ${esc(p.name)}"></td>
    <td data-th="Stock"><input type="number" min="0" value="${p.stock}" data-edit="stock" data-id="${p.id}" class="${p.stock <= 5 ? 'warn' : ''}" aria-label="Stock of ${esc(p.name)}"></td></tr>`).join('') || '<tr><td colspan="4">No products match.</td></tr>';
}

function staffAfter(tab) {
  if (tab === 'billing') { posResults(); posBill(); $('#posSearch').addEventListener('input', posResults); }
  if (tab === 'stock') {
    stockRows();
    $('#stockSearch').addEventListener('input', e => { stockFilter.q = e.target.value.trim(); stockRows(); });
    $('#stockLow').addEventListener('change', e => { stockFilter.low = e.target.checked; stockRows(); });
  }
}

document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.status) { const o = S.orders.find(x => x.id === el.dataset.status); o.status = el.value; save(); toast(`${o.id} marked ${el.value}`); }
  if (el.dataset.edit) {
    const p = product(el.dataset.id), v = Math.floor(+el.value), key = el.dataset.edit;
    if (el.value === '' || v < (key === 'price' ? 1 : 0) || (key === 'price' && v > p.mrp)) { el.value = p[key]; return toast(key === 'price' ? 'Price must be between ₹1 and MRP' : 'Enter a valid stock number'); }
    S.edits[p.id] = Object.assign({}, S.edits[p.id], { [key]: v }); save(); el.classList.toggle('warn', key === 'stock' && v <= 5); toast('Saved');
  }
});

Object.assign(actions, {
  staffOut: () => { sessionStorage.removeItem('sst-staff'); bill = {}; location.hash = '#/login/staff'; },
  posAdd: d => { const p = product(d.id); if ((bill[d.id] || 0) >= p.stock) return toast(`Only ${p.stock} in stock`); bill[d.id] = (bill[d.id] || 0) + 1; posBill(); },
  posDec: d => { if (--bill[d.id] <= 0) delete bill[d.id]; posBill(); }
});

Object.assign(forms, {
  staff: f => {
    const s = STAFF.find(x => x.id === f.elements.id.value.trim().toUpperCase() && x.pin === f.pin.value);
    if (!s) return toast('Wrong employee ID or PIN');
    sessionStorage.setItem('sst-staff', s.id); location.hash = '#/staff';
  },
  bill: f => {
    const lines = billLines(); if (!lines.length) return;
    const order = {
      id: 'SST' + Date.now().toString().slice(-6), at: Date.now(), status: 'Delivered', channel: 'Counter', mode: 'Counter sale', slot: '',
      name: f.customer.value.trim() || 'Walk-in customer', phone: '', pay: f.pay.value,
      items: lines.map(({ p, qty }) => ({ id: p.id, name: p.name, size: p.size, price: p.price, qty })),
      total: lines.reduce((s, x) => s + x.p.price * x.qty, 0), saved: 0
    };
    S.orders.unshift(order); takeStock(order.items); save();
    $('#receipt').innerHTML = `<h2>${SHOP.name}</h2><p>Bill ${order.id}<br>${new Date(order.at).toLocaleString('en-IN')}<br>${esc(order.name)}</p>
      <table>${order.items.map(i => `<tr><td>${esc(i.name)} ${esc(i.size)}<br>${i.qty} × ${money(i.price)}</td><td>${money(i.qty * i.price)}</td></tr>`).join('')}<tr><th>Total (${esc(order.pay)})</th><th>${money(order.total)}</th></tr></table><p>Thank you, visit again!</p>`;
    bill = {}; posBill(); posResults(); toast(`Bill ${order.id} saved`); print();
  },
  product: f => {
    const v = Object.fromEntries(new FormData(f)), mrp = +v.mrp, price = +v.price;
    if (price > mrp) return toast('Selling price cannot be above MRP');
    const c = category(v.cat);
    S.added.push({ id: 'n' + Date.now(), cat: v.cat, type: 'New arrivals', brand: v.brand.trim(), name: v.title.trim(), size: v.size.trim(), mrp, price, stock: +v.stock, shape: c.icon, alias: '', best: false });
    save(); f.reset(); stockRows(); toast('Product added to the store');
  }
});
