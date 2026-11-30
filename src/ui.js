/* =====================================================================
   UI — AI Search & Filter app: search overlay, search page, collection page
   (all pages rendered by the mockup itself; nothing links to the live store)
   ===================================================================== */
/* ---------- cart (mockup only): items live in memory, drawer opens on every add ---------- */
const CART = [];
let cartCount = 0;
function syncCartCount(){
  cartCount = CART.reduce((n, x) => n + x.qty, 0);
  $$('[data-header-cart-count], .site-header-cart--count, .cart-count').forEach(el => { el.setAttribute('data-header-cart-count', cartCount); el.textContent = ''; el.classList.add('visible'); });
}
// quick add uses the first in-stock size (as a store's quick add uses the first available variant)
function quickAdd(h, size, qty = 1){
  const p = byH[h]; if (!p) return;
  const s = size || ([...p.sz].sort(sizeSort)[0] || '');
  const line = CART.find(x => x.h === h && x.size === s);
  if (line) line.qty += qty; else CART.push({ h, size:s, qty });
  // add without leaving the page: the cart icon count updates, and the cart page lists everything added
  syncCartCount(); if (location.hash === '#/cart') renderCartPage(); bumpCart(); toast(`Added to cart · ${cartCount} item${cartCount === 1 ? '' : 's'} in your cart`);
}
/* cart page: same layout as the live store's cart page (no drawer) */
function cartPageHtml(){
  const sub = CART.reduce((n, x) => n + byH[x.h].pr * x.qty, 0);
  if (!CART.length) return `<div class="cp"><h1 class="cp__h">Your cart</h1><p class="cp__empty">Your cart is currently empty.</p><a class="cp__cont" href="#/">Continue shopping ›</a></div>`;
  return `<div class="cp">
    <div class="cp__top"><h1 class="cp__h">Your cart</h1><div class="cp__topsub"><small>Subtotal</small><b>${money(sub)}</b></div><button class="cp__co-sm" data-cart="checkout">${ic('bag')}Check out</button></div>
    <div class="cp__items">${CART.map((x, i) => { const p = byH[x.h], m = (x.size || '').match(/^([0-9]+)(.+)$/); return `<div class="cp__it">
      <a href="#/products/${p.h}" class="cp__img"><img src="${imgW(p.img, 200)}" alt=""></a>
      <div class="cp__info"><a href="#/products/${p.h}" class="cp__t">${esc(p.t)}</a>
        ${x.size ? `<div class="cp__opt">Size: ${esc(x.size)}</div>${m ? `<div class="cp__opt">Band: ${m[1]}</div><div class="cp__opt">Cup: ${esc(m[2])}</div>` : ''}` : ''}
        ${isFinal(p) ? '<div class="cp__opt cp__opt--fs">Final sale</div>' : notRet(p) ? '<div class="cp__opt cp__opt--fs">Not returnable</div>' : ''}
        <div class="cp__price"><span>Price</span>${p.cp > p.pr ? `<s>${money(p.cp)}</s>` : ''}${money(p.pr)}</div></div>
      <div class="cp__qtyw"><small>Quantity</small><div class="cp__qty"><button data-cart="dec" data-i="${i}" aria-label="Decrease">−</button><span>${x.qty}</span><button data-cart="inc" data-i="${i}" aria-label="Increase">+</button></div></div>
      <div class="cp__line">${money(p.pr * x.qty)}</div>
      <button class="cp__rm" data-cart="rm" data-i="${i}" aria-label="Remove">×</button></div>`; }).join('')}</div>
    <div class="cp__sum"><span>Subtotal</span><span>${money(sub)}</span></div>
    <p class="cp__note">Taxes and <u>shipping</u> calculated at checkout</p>
    <button class="cp__co" data-cart="checkout">${ic('bag')}Check out</button>
    <div class="cp__pay"><button class="cp__pay-shop" data-cart="checkout">shop</button><button class="cp__pay-pp" data-cart="checkout"><i>PayPal</i></button><button class="cp__pay-g" data-cart="checkout">G Pay</button></div>
    <a class="cp__cont" href="#/">Continue shopping ›</a></div>`;
}
function openCartPage(){ setBody('template-cart ais-page'); $('#site-main').innerHTML = `<div class="ais">${cartPageHtml()}</div>`; document.title = 'Your cart — Your Bra Store'; }
function renderCartPage(){ const m = $('#site-main .cp'); if (m) m.parentElement.innerHTML = cartPageHtml(); }
function openCart(){ if (location.hash === '#/cart') renderCartPage(); else location.hash = '#/cart'; }
function closeCart(){}
// quick add: one tap straight to the cart (no size picker)
function qaPicker(btn){ quickAdd(btn.dataset.qa); btn.classList.add('qa--done'); btn.innerHTML = '✓'; setTimeout(() => { btn.classList.remove('qa--done'); btn.innerHTML = ic('plus'); }, 1100); }
// cart icon gives a short bounce so the shopper sees the item went in
function bumpCart(){ $$('.site-header-cart--button').forEach(b => { b.classList.remove('ais-bump'); void b.offsetWidth; b.classList.add('ais-bump'); }); }
let LAST_LIST = { label:'Search', hash:'#/search?q=' };
Object.assign(ICONS, { bag:'<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>', plus:'<path d="M12 5v14M5 12h14"/>', mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', chevd:'<path d="m6 9 6 6 6-6"/>', hash:'<path d="M5 9h14M4 15h14M10 3 8 21M16 3l-2 18"/>' });

/* ---------- sister sizes: band up one + cup down one, band down one + cup up one ---------- */
const SIS_CUPS = ['AA','A','B','C','D','DD','E','F','FF','G','GG','H','HH','J','JJ','K'];
function sistersOf(s){
  const b = +band(s), i = SIS_CUPS.indexOf(cup(s)); if (i < 0) return [];
  const out = []; if (i + 1 < SIS_CUPS.length && b - 2 >= 28) out.push((b - 2) + SIS_CUPS[i + 1]); if (i - 1 >= 0) out.push((b + 2) + SIS_CUPS[i - 1]);
  return out;
}

/* ---------- product card: Your Bra Store's card look ---------- */
const hl = (text, terms) => { let s = esc(text); terms.filter(t => t && t.length > 1).forEach(t => { s = s.replace(new RegExp('(' + escRx(esc(t)) + ')', 'ig'), '<mark>$1</mark>'); }); return s; };
const SWATCH = { Black:'#1b1b1b', Nude:'#e2c19f', White:'#ffffff', Pink:'#f3a6c8', Red:'#c8283c', Blue:'#2f5d9a', Purple:'#7d4f9e', Green:'#3f8f6a', Grey:'#9aa0a6', Print:'conic-gradient(#f3a6c8 0 25%,#1b1b1b 0 50%,#e2c19f 0 75%,#2f5d9a 0)' };
// Sean's final sale rule: bras $20 and under, anything tagged NR, and all underwear
const isFinal = p => !isBra(p) || p.pr <= 20 || NR_H.has(p.h);
// demo: products the store marks as not returnable (shown with a "Not returnable" label)
const NOT_RET = new Set(['goddess-keira-softcup-bra-gd6093','charnos-superfit-lace-150503-strapless']);
const notRet = p => NOT_RET.has(p.h) && !isFinal(p);
// one badge per product card, by priority: Not returnable > Final sale > Sale % off
const cardBadge = p => notRet(p) ? '<span class="ais"><span class="pc__badge pc__badge--nr" title="This item cannot be returned">Not returnable</span></span>'
  : isFinal(p) ? '<span class="ais"><span class="pc__badge pc__badge--fs" title="Final sale: no returns">Final sale</span></span>'
  : p.off ? `<span class="ais"><span class="pc__badge">Sale · ${p.off}% off</span></span>` : '';
const MODEL_VARIANTS = {};
P.forEach(p => { if (!p.c) return; const k = p.b + '|' + p.model.toLowerCase(); (MODEL_VARIANTS[k] ||= []).push(p); });
const variantsOf = p => { const list = p.c ? MODEL_VARIANTS[p.b + '|' + p.model.toLowerCase()] || [] : []; const seen = new Set(), out = []; list.forEach(x => { if (!seen.has(x.c)) { seen.add(x.c); out.push(x); } }); return out; };
const swatchRow = (p, opts) => { const vs = variantsOf(p); if (vs.length < 2) return ''; const cur = vs.find(x => x.c === p.c) || p, rest = vs.filter(x => x !== cur), show = [cur, ...rest].slice(0, 4);
  return `<div class="ais"><div class="pc-sw">${show.map(x => `<button class="pc-sw__d ${x.c === p.c ? 'on' : ''}" data-swc="${x.h}" data-opts="${esc(JSON.stringify(opts))}" title="${esc(x.c)}" aria-label="${esc(x.c)}"><i style="background:${SWATCH[x.c] || '#ccc'}"></i></button>`).join('')}${vs.length > 4 ? `<span class="pc-sw__more">+${vs.length - 4}</span>` : ''}</div></div>`; };
const card = (p, opts = {}) => { const {pinned = false, hit = null, qa = false, terms = []} = opts; return `<div class="productgrid--item imagestyle--cropped-medium ${p.cp > p.pr ? 'productitem--sale' : ''} show-actions--mobile" data-product-item style="display:block">
 <div class="productitem itg_custom_product_card" data-product-item-content data-pdp="${p.h}"><div class="productitem__container">
  <div class="productitem__image-container" style="position:relative">${cardBadge(p)}<a class="productitem--image-link" role="link" tabindex="-1">
   <figure class="productitem--image" data-product-item-image><img src="${imgW(p.img, 512)}" alt="${esc(p.t)}" class="productitem--image-primary" loading="lazy"></figure></a>${qa ? `<span class="ais"><button class="qa" data-qa="${p.h}" aria-label="Quick add ${esc(p.t)}" title="Quick add">${ic('plus')}</button></span>` : ''}</div>
  <div class="productitem--info"><h2 class="productitem--title"><a role="link" tabindex="0">${terms.length ? hl(p.t, terms) : esc(p.t)}</a></h2>
   <div class="price productitem__price">${p.cp > p.pr ? `<div class="price__compare-at visible"><span class="visually-hidden">Original price</span><span class="money price__compare-at--single">${money(p.cp)}</span></div>` : ''}
    <div class="price__current ${p.cp > p.pr ? 'price__current--on-sale' : ''}"><span class="visually-hidden">Current price</span><span class="money">${money(p.pr)}</span></div></div>
   ${swatchRow(p, opts)}
   ${hit ? `<div class="ais"><div class="pc__hit">✓ ${hit}</div></div>` : ''}</div>
 </div></div></div>`; };

/* ---------- representative photo per bra type (image swatch filter) ---------- */
const TYPE_IMG = {};
STYLES.forEach(s => { const pick = [...P].filter(p => p.st.includes(s)).sort((a, b) => (b.st[0] === s) - (a.st[0] === s) || b.sz.length - a.sz.length)[0]; if (pick) TYPE_IMG[s] = pick.img; });

/* =====================================================================
   RESULTS VIEW — shared by the search overlay, search page and collection page
   ===================================================================== */
const newFl = () => ({ bands:new Set(), cups:new Set(), types:new Set(), brands:new Set(), colors:new Set(), min:0, max:PMAX, sister:false });
class View {
  constructor(id){ this.id = id; this.q = ''; this.f = parse(''); this.base = []; this.pins = []; this.relaxed = false; this.sort = 'best'; this.fl = newFl(); this.shown = 24; this.more = {}; this.open = {price:true, band:true, cup:true, color:true, type:true, brand:true}; this.mode = 'search'; }
  reset(){ this.fl = newFl(); this.shown = 24; this.sort = 'best'; this.more = {}; this.fit(); }
  setQuery(q){ this.mode = 'search'; this.q = q; this.f = parse(q); const r = runQuery(this.f); this.base = r.res; this.pins = r.pins; this.relaxed = r.relaxed; this.reset(); }
  setCollection(h){ this.mode = 'collection'; this.q = ''; this.f = null; this.pins = (PIN_COL[h] || []).filter(x => byH[x] && COLS[h].r(byH[x])); const rest = P.filter(COLS[h].r).filter(p => !this.pins.includes(p.h)).sort((a, b) => b.d.localeCompare(a.d) || a.i - b.i); this.base = [...this.pins.map(x => byH[x]), ...rest]; this.relaxed = false; this.reset(); }
  setDefault(){ this.mode = 'search'; this.q = ''; this.f = parse(''); this.pins = PIN_DEFAULT.slice(); const rest = P.filter(isBra).filter(p => !this.pins.includes(p.h)).sort((a, b) => b.d.localeCompare(a.d)); this.base = [...this.pins.map(h => byH[h]), ...rest, ...P.filter(p => !isBra(p))]; this.relaxed = false; this.reset(); }
  fit(){ const m = Math.max(5, ...this.base.map(p => p.pr)); this.pmax = Math.ceil(m / 5) * 5; this.fl.max = this.pmax; }
  exact(){ const fl = this.fl, s = new Set(); fl.bands.forEach(b => fl.cups.forEach(c => s.add(b + c))); return s; }
  pairs(){ const ex = this.exact(); if (!this.fl.sister) return ex; const s = new Set(ex); ex.forEach(x => sistersOf(x).forEach(y => s.add(y))); return s; }
  pass(p, ex, pairs){
    const fl = this.fl, B = fl.bands.size, C = fl.cups.size;
    if (ex !== 'band' && ex !== 'cup') {
      if (B && C) { const pr = pairs || this.pairs(); if (!p.sz.some(s => pr.has(s))) return false; }
      else if (B) { if (!p.sz.some(s => fl.bands.has(band(s)))) return false; }
      else if (C) { if (!p.sz.some(s => fl.cups.has(cup(s)))) return false; }
    } else if (ex === 'band') { if (C && !p.sz.some(s => fl.cups.has(cup(s)))) return false; }
    else if (ex === 'cup') { if (B && !p.sz.some(s => fl.bands.has(band(s)))) return false; }
    if (ex !== 'type' && fl.types.size && !p.st.some(s => fl.types.has(s))) return false;
    if (ex !== 'brand' && fl.brands.size && !fl.brands.has(p.b)) return false;
    if (ex !== 'color' && fl.colors.size && !fl.colors.has(p.c)) return false;
    if (ex !== 'price' && (p.pr < fl.min || p.pr > fl.max)) return false;
    return true;
  }
  list(){ const pr = this.pairs(), l = this.base.filter(p => this.pass(p, null, pr)), s = this.sort;
    if (s === 'off') l.sort((a, b) => b.off - a.off || a.pr - b.pr); else if (s === 'pa') l.sort((a, b) => a.pr - b.pr); else if (s === 'pd') l.sort((a, b) => b.pr - a.pr); else if (s === 'new') l.sort((a, b) => b.d.localeCompare(a.d));
    return l; }
  hlTerms(){ if (this.mode !== 'search' || !this.q) return []; const fq = this.f.fixes.length ? fixedQuery(this.q, this.f) : this.q.toLowerCase(); return [...new Set(fq.split(/\s+/).filter(w => w.length > 2 && !STOP.has(w) && (!/\d/.test(w) || CODES.some(c => c.includes(w)))))]; }
  hitFor(p){
    const fl = this.fl;
    if (fl.bands.size && fl.cups.size) { const ex = this.exact(), e = p.sz.find(s => ex.has(s)); if (e) return `${e} in stock`; if (fl.sister) { const pr = this.pairs(), s = p.sz.find(x => pr.has(x)); if (s) return `${s} in stock · sister size`; } return null; }
    const qs = this.f && this.f.size; return qs && p.sz.includes(qs) ? `${qs} in stock` : null;
  }
  filtersHtml(n){
    const fl = this.fl, base = this.base, v = this.id;
    const grp = (k, title, body) => `<details class="fg" data-g="${k}" data-v="${v}" ${this.open[k] ? 'open' : ''}><summary>${title}${ic('chevd')}</summary>${body}</details>`;
    const bSet = base.filter(p => this.pass(p, 'band')), cSet = base.filter(p => this.pass(p, 'cup')), tSet = base.filter(p => this.pass(p, 'type')), brSet = base.filter(p => this.pass(p, 'brand')), coSet = base.filter(p => this.pass(p, 'color'));
    const bands = [...new Set(base.flatMap(p => p.sz.map(band)))].sort();
    const cups = CUPS.filter(x => base.some(p => p.sz.some(s => cup(s) === x)));
    const bandN = b => bSet.filter(p => p.sz.some(s => band(s) === b && (!fl.cups.size || fl.cups.has(cup(s))))).length;
    const cupN = x => cSet.filter(p => p.sz.some(s => cup(s) === x && (!fl.bands.size || fl.bands.has(band(s))))).length;
    // long filters show 6 options + "Show more" (selected options always stay visible)
    const LIM = 6;
    const limit = (k, vals, isOn) => { if (this.more[k] || vals.length <= LIM) return { show:vals, btn:vals.length > LIM ? `<button class="more-b" data-act="more" data-k="${k}" data-v="${v}">Show less</button>` : '' }; const show = vals.slice(0, LIM); vals.slice(LIM).forEach(x => { if (isOn(x)) show.push(x); }); return { show, btn:`<button class="more-b" data-act="more" data-k="${k}" data-v="${v}">Show more (${vals.length - show.length})</button>` }; };
    const sz = (k, vals, nf, set) => { const L = { show:vals, btn:'' }; /* band + cup: always show every size */ return `<div class="opts sizes">${L.show.map(x => { const nn = nf(x), on = set.has(x); return `<button class="chip ${on ? 'chip--on' : ''} ${!nn && !on ? 'dis' : ''}" data-fs="${k}" data-v="${v}" data-x="${x}" title="${nn} in stock">${x}</button>`; }).join('')}</div>${L.btn}`; };
    const opt = (k, val, label, nn, on) => `<label class="fo ${nn || on ? '' : 'dis'}"><input type="checkbox" data-f="${k}" data-v="${v}" value="${esc(val)}" ${on ? 'checked' : ''}><span>${esc(label)}</span><small>${nn}</small></label>`;
    // type = image swatches
    const typesAll = STYLES.filter(s => base.some(p => p.st.includes(s))).sort((a, b) => tSet.filter(p => p.st.includes(b)).length - tSet.filter(p => p.st.includes(a)).length);
    const TL = limit('type', typesAll, s => fl.types.has(s));
    const types = typesAll;
    const typeBody = `<div class="isw">${TL.show.map(s => { const nn = tSet.filter(p => p.st.includes(s)).length, on = fl.types.has(s); return `<button class="isw__i ${on ? 'on' : ''} ${!nn && !on ? 'dis' : ''}" data-ft="${esc(s)}" data-v="${v}" title="${esc(s)} (${nn})"><span class="isw__img"><img src="${imgW(TYPE_IMG[s], 160)}" alt="" loading="lazy"></span><span class="isw__t">${esc(s)}</span><span class="isw__n">${nn}</span></button>`; }).join('')}</div>${TL.btn}`;
    const brands = [...new Set(base.map(p => p.b))].map(b => [b, brSet.filter(p => p.b === b).length]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const BL = limit('brand', brands, x => fl.brands.has(x[0])), brShow = BL.show;
    const colsAll = Object.keys(SWATCH).map(c => [c, coSet.filter(p => p.c === c).length]).filter(([c, nn]) => nn || fl.colors.has(c)).sort((a, b) => b[1] - a[1]);
    const CL = limit('color', colsAll, x => fl.colors.has(x[0])), cols = colsAll;
    const prices = base.map(p => p.pr), lo = prices.length ? Math.min(...prices) : 0, hi = prices.length ? Math.max(...prices) : PMAX, pct = x => x / this.pmax * 100;
    return `<div class="fhead"><b>Filters</b><button class="icb" data-act="close-f" data-v="${v}" aria-label="Close filters">${ic('close')}</button></div>
      ${grp('price', 'Price', `<div class="price-f"><div class="vals"><b class="pmin">${money(fl.min)}</b><b class="pmax">${money(fl.max)}</b></div><div class="range"><div class="fill" style="left:${pct(fl.min)}%;right:${100 - pct(fl.max)}%"></div><input type="range" min="0" max="${this.pmax}" step="5" value="${fl.min}" data-p="min" data-v="${v}" aria-label="Minimum price"><input type="range" min="0" max="${this.pmax}" step="5" value="${fl.max}" data-p="max" data-v="${v}" aria-label="Maximum price"></div><small>Prices from ${money(lo)} to ${money(hi)}</small></div>`)}
      ${bands.length ? grp('band', 'Band size', sz('band', bands, bandN, fl.bands)) : ''}
      ${cups.length ? grp('cup', 'Cup size', sz('cup', cups, cupN, fl.cups)) : ''}
      ${types.length > 1 ? grp('type', 'Type', typeBody) : ''}
      ${cols.length > 1 ? grp('color', 'Colour', `<div class="opts swatches">${CL.show.map(([c, nn]) => `<button class="sw ${fl.colors.has(c) ? 'sw--on' : ''}" data-fc="${c}" data-v="${v}" title="${c} (${nn})" aria-label="${c}"><i style="background:${SWATCH[c]}"></i></button>`).join('')}</div>${CL.btn}`) : ''}
      ${brands.length > 1 ? grp('brand', 'Brand', `<div class="opts">${brShow.map(([b, nn]) => opt('brands', b, b, nn, fl.brands.has(b))).join('')}</div>${BL.btn}`) : ''}
      <div class="ffoot"><button class="btn btn--t" style="width:100%" data-act="close-f" data-v="${v}">Show ${n} results</button></div>`;
  }
  dymHtml(){
    if (this.mode !== 'search' || !this.q) return '';
    const fq = this.f.fixes.length ? fixedQuery(this.q, this.f) : null;
    if (fq && this.base.length) return `<p class="dym">Showing results for <b>${esc(fq)}</b> · you typed “${esc(this.q)}”</p>`;
    if (this.relaxed) return `<p class="dym">No bra matched every word, so here are the closest matches.</p>`;
    return '';
  }
  activeHtml(){
    const fl = this.fl, v = this.id, a = [];
    fl.bands.forEach(b => a.push(['band:' + b, 'Band ' + b])); fl.cups.forEach(x => a.push(['cup:' + x, x + ' cup']));
    fl.types.forEach(s => a.push(['type:' + s, s])); fl.colors.forEach(c => a.push(['color:' + c, c])); fl.brands.forEach(b => a.push(['brand:' + b, b]));
    if (fl.min > 0 || fl.max < this.pmax) a.push(['price', `${money0(fl.min)} – ${money0(fl.max)}`]);
    return a.length ? a.map(([k, l]) => `<button class="chip chip--f" data-unf="${esc(k)}" data-v="${v}">${esc(l)} ${ic('close')}</button>`).join('') + `<button class="chip" data-unf="all" data-v="${v}">Clear all</button>` : '';
  }
  headHtml(n){ const v = this.id; return `<div class="rhead"><h4>${this.mode === 'search' && this.q ? `${n} result${n === 1 ? '' : 's'}` : this.mode === 'collection' ? `${n} bras` : `Products <span>${n}</span>`}</h4>
    <div class="tools"><button class="fbtn" data-act="open-f" data-v="${v}">${ic('filter')}Filters</button>${v === 'ov' ? '' : `<label>Sort<select data-sort data-v="${v}"><option value="best">${this.mode === 'collection' ? 'Featured' : 'Best match'}</option><option value="off">Biggest discount</option><option value="pa">Price, low to high</option><option value="pd">Price, high to low</option><option value="new">Newest</option></select></label>`}</div></div>`; }
  gridHtml(list){
    if (!list.length) {
      const one = this.fl.bands.size === 1 && this.fl.cups.size === 1 ? [...this.fl.bands][0] + [...this.fl.cups][0] : (this.f && this.f.size) || null;
      const recs = P.filter(p => isBra(p) && (!one || p.sz.includes(one))).sort((a, b) => b.off - a.off).slice(0, 8);
      return `<div class="empty"><h4>No bras match ${this.mode === 'search' && this.q && !this.base.length ? `“${esc(this.q)}”` : 'these filters'}</h4><p>Stock changes fast at outlet prices. Try a brand, a style, fewer words, or remove a filter.</p>
        <div class="chips">${POPULAR.slice(0, 4).map(s => `<button class="chip" data-go="${esc(s)}">${esc(s)}</button>`).join('')}</div></div><div class="extra-h">${ic('spark')}${one ? `Biggest discounts in ${one}` : 'Biggest discounts right now'}</div>
        <div class="productgrid--items products-per-row-4 ais-items">${recs.map(p => card(p, {hit:one && p.sz.includes(one) ? `${one} in stock` : null, qa:true})).join('')}</div>`;
    }
    return `<div class="productgrid--items products-per-row-4 ais-items">${list.slice(0, this.shown).map(p => card(p, { pinned:this.sort === 'best' && this.pins.includes(p.h), hit:this.hitFor(p), qa:true, terms:this.hlTerms() })).join('')}</div>
      ${list.length > this.shown ? `<div class="grid-load-more center"><a class="button button--primary load-more_btn" href="#" data-more data-v="${this.id}">Show more (${list.length - this.shown})</a></div>` : ''}`;
  }
  render(el, top = ''){
    const list = this.list();
    el.innerHTML = `${top}${this.dymHtml()}<div class="results"><aside class="filters" data-v="${this.id}">${this.filtersHtml(list.length)}</aside>
      <div class="ais-main">${this.headHtml(list.length)}<div class="chips">${this.activeHtml()}</div>${this.gridHtml(list)}</div></div>`;
    const sel = $(`[data-sort][data-v=${this.id}]`, el); if (sel) sel.value = this.sort;
  }
}
const VIEWS = {};

/* ---------- merchandising banner (top of the search pop-up) ---------- */
const BANNER_PICKS = ['charnos-superfit-lace-150503-strapless','gossard-bra-superboost-7711','goddess-keira-softcup-bra-gd6093'].filter(h => byH[h]);
const bannerHtml = () => `<div class="mbn" role="region" aria-label="Promotion">
  <div class="mbn__main">
    <div class="mbn__stat"><b>30%+</b><span>off every bra</span></div>
    <div class="mbn__copy">
      <div class="mbn__eye">Your Bra Store · Outlet prices</div>
      <h3 class="mbn__h">Premium bras. <em>Never full price.</em></h3>
      <p class="mbn__p">Anita, Chantelle, Elomi, Freya, Prima Donna and more, in sizes 28A to 56I. When it’s gone in your size, it’s gone.</p>
      <div class="mbn__cta"><a class="mbn__btn" href="#/collections/shop-all">Shop now</a></div>
    </div>
    <div class="mbn__imgs">${BANNER_PICKS.map((h, i) => `<span class="mbn__card mbn__card--${i}"><img src="${imgW(byH[h].img, 300)}" alt=""><i>-${byH[h].off}%</i></span>`).join('')}</div>
  </div>
  <div class="mbn__bar"><span>$10 flat rate shipping in Canada</span><span>10-day returns*</span><span>Sizes 28A to 56I</span><span>Panty bundle: 3 for $50</span></div>
</div>`;

const renderOverlayBody = () => VIEWS.ov.render($('#ais-sbody'), VIEWS.ov.q ? '' : bannerHtml());
function renderPage(){
  const v = VIEWS.pg, el = $('#ais-pres'); if (!el) return;
  v.render(el, '');
}
const rerender = id => id === 'ov' ? renderOverlayBody() : renderPage();
const keepOpen = (V, fn) => { const f = $(`.filters[data-v=${V.id}]`), open = f && f.classList.contains('open'); fn(); if (open) { const g = $(`.filters[data-v=${V.id}]`); g && g.classList.add('open'); } };

/* =====================================================================
   SUGGESTIONS DROPDOWN — keywords only (plus style codes)
   ===================================================================== */
const CODE_EXAMPLES = ['2031', 'GD6093', 'EL4340'].filter(c => P.some(p => p.code.toLowerCase() === c.toLowerCase()));
function sugHtml(q){
  q = q.trim(); const ql = q.toLowerCase();
  if (!q) {
    let h = `<div class="sug__l"><div class="sg-h">Popular searches</div>${POPULAR.slice(0, 4).map(s => `<button class="sg ais-nav" data-go="${esc(s)}">${ic('search')}<span>${esc(s)}</span></button>`).join('')}`;
    if (recent.length) h += `<div class="sg-sep"></div><div class="sg-h">Recent searches<button data-act="clear-recent">Clear</button></div>${recent.map(s => `<button class="sg ais-nav" data-go="${esc(s)}">${ic('clock')}<span>${esc(s)}</span></button>`).join('')}`;
    return h + '</div>';
  }
  const f = parse(q), fq = f.fixes.length ? fixedQuery(q, f) : null, needle = fq || ql;
  const nw = needle.split(' ').filter(Boolean), last = nw[nw.length - 1], head = nw.slice(0, -1);
  const fits = s => { const sw = s.split(/\s+/); return head.every(h => sw.some(x => x.startsWith(h))) && sw.some(x => x.startsWith(last)); };
  const pool = SUG_POOL.filter(s => s !== needle && fits(s)).sort((a, b) => (b.startsWith(needle) - a.startsWith(needle)) || a.split(' ').length - b.split(' ').length || a.length - b.length).slice(0, 8);
  const bold = s => s.split(' ').map(w => { const k = nw.find(x => w.startsWith(x)); return k ? '<b>' + esc(k) + '</b>' + esc(w.slice(k.length)) : esc(w); }).join(' ');
  // style codes: "20" → 2031 · Chantelle Hedona
  const cq = ql.replace(/\s+/g, '');
  const codeHits = /\d/.test(ql) ? P.filter(p => p.code && p.code.toLowerCase().includes(cq)).sort((a, b) => (b.code.toLowerCase().startsWith(cq) - a.code.toLowerCase().startsWith(cq)) || a.code.length - b.code.length).reduce((acc, p) => { if (!acc.some(x => x.code === p.code)) acc.push(p); return acc; }, []).slice(0, 5) : [];
  void codeHits; const codeRows = '' && [].map(p => { const c = p.code, i = c.toLowerCase().indexOf(ql.replace(/\s+/g, '')); const cb = i < 0 ? esc(c) : esc(c.slice(0, i)) + '<b>' + esc(c.slice(i, i + ql.replace(/\s+/g, '').length)) + '</b>' + esc(c.slice(i + ql.replace(/\s+/g, '').length)); return `<button class="sg ais-nav" data-go="${esc(c)}">${ic('hash')}<span>${cb} <small class="sg-model">${esc(p.model)}</small></span></button>`; }).join('');
  const kw = (fq ? `<button class="sg ais-nav" data-go="${esc(fq)}">${ic('spark')}<span>Did you mean <b>${esc(fq)}</b>?</span></button>` : '') + pool.map(s => `<button class="sg ais-nav" data-go="${esc(s)}">${ic('search')}<span>${bold(s)}</span></button>`).join('');
  return `<div class="sug__l">${codeRows ? `<div class="sg-h">Style codes</div>${codeRows}` : ''}${kw ? `${codeRows ? '<div class="sg-sep"></div>' : ''}<div class="sg-h">Suggestions</div>${kw}` : ''}${!codeRows && !kw ? `<div class="sg-h">Suggestions</div><button class="sg ais-nav" data-go="${esc(q)}">${ic('search')}<span>Search for <b>${esc(q)}</b></span></button>` : ''}</div>`;
}
function attachSug(input, box, onType){
  let kb = -1;
  const show = () => { box.innerHTML = sugHtml(input.value); box.hidden = false; kb = -1; };
  input.addEventListener('focus', show);
  input.addEventListener('click', show);
  input.addEventListener('input', () => { show(); onType && onType(input.value); });
  input.addEventListener('keydown', e => {
    const items = $$('.ais-nav', box);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (box.hidden) show(); items.forEach(x => x.classList.remove('on')); kb += e.key === 'ArrowDown' ? 1 : -1; if (kb >= items.length) kb = -1; if (kb < -1) kb = items.length - 1; if (kb >= 0) { items[kb].classList.add('on'); items[kb].scrollIntoView({block:'nearest'}); } }
    else if (e.key === 'Enter') { e.preventDefault(); const sel = items[kb]; if (sel && !box.hidden) sel.click(); else goSearch(input.value); }
    else if (e.key === 'Escape') { if (!box.hidden) box.hidden = true; else closeOverlay(); }
  });
}

/* =====================================================================
   SEARCH OVERLAY
   ===================================================================== */
function buildOverlay(){
  const w = document.createElement('div'); w.className = 'ais';
  w.innerHTML = `<div class="ais-scrim" data-act="close-ov"></div>
  <div class="search" role="dialog" aria-label="Search products">
    <div class="search__top"><div class="field">${ic('search')}<input id="ais-q" type="text" autocomplete="off" placeholder="Search bras, brands, sizes…" aria-label="Search"><button class="icb" data-act="clear-q" aria-label="Clear" hidden>${ic('close')}</button><button class="icb" data-mic="ov" aria-label="Search by voice">${ic('mic')}</button></div>
      <button class="icb" data-act="close-ov" aria-label="Close search">${ic('close')}</button><div class="sug" id="ais-sug" hidden></div></div>
    <div class="sbody" id="ais-sbody"></div>
    <div class="spw">${ic('spark')}AI Search &amp; Filter</div></div>`;
  document.body.appendChild(w);
  let t;
  attachSug($('#ais-q'), $('#ais-sug'), val => { $('[data-act=clear-q]').hidden = !val; clearTimeout(t); t = setTimeout(() => { if (val.trim()) VIEWS.ov.setQuery(val); else VIEWS.ov.setDefault(); renderOverlayBody(); }, 120); });
}
function openOverlay(q = ''){
  document.body.classList.add('ais-on');
  const i = $('#ais-q'); i.value = q; $('[data-act=clear-q]').hidden = !q;
  if (q) VIEWS.ov.setQuery(q); else VIEWS.ov.setDefault();
  renderOverlayBody(); $('#ais-sbody').scrollTop = 0;
  // app setting "Focus the search bar when instant search opens" is OFF: popular + recent searches show only after the shopper clicks the bar
  $('#ais-sug').hidden = true;
}
function closeOverlay(){ document.body.classList.remove('ais-on'); $('#ais-sug').hidden = true; }
function goSearch(q){ q = (q || '').trim(); pushRecent(q); closeOverlay(); $$('.sug').forEach(s => s.hidden = true); if (document.activeElement) document.activeElement.blur(); location.hash = '#/search?q=' + encodeURIComponent(q); }

/* =====================================================================
   PAGES — home (store theme), search page + collection page (built by the app)
   ===================================================================== */
function setBody(cls){ const keep = [...document.body.classList].filter(c => c.startsWith('ais-')); document.body.className = cls; keep.forEach(c => document.body.classList.add(c)); }
function openHome(){
  const tpl = document.getElementById('tpl-home'); setBody(tpl.dataset.bodyClass); $('#site-main').innerHTML = tpl.innerHTML; document.title = 'Your Bra Store';
  // images that the theme lazy-loads: swap the blank placeholder for the real image
  $$('#site-main img').forEach(img => { const ss = img.getAttribute('srcset') || ''; if (ss.startsWith('data:')) { img.removeAttribute('srcset'); const t = img.dataset.rimgTemplate, max = img.dataset.rimgMax; if (t && max) img.src = (t.startsWith('//') ? 'https:' : '') + t.replace('{size}', max); } });
  // simple arrows for the home sliders (collection tiles, reviews)
  $$('#site-main .swiper').forEach(sw => {
    const wrap = $('.swiper-wrapper', sw), slides = wrap ? [...wrap.children] : []; if (!slides.length) return;
    const prev = $('.swiper-button-prev', sw), next = $('.swiper-button-next', sw);
    let i = 0; wrap.style.transition = 'transform .4s ease';
    const step = () => { const s = slides[0]; return s.getBoundingClientRect().width + (parseFloat(getComputedStyle(s).marginRight) || 0); };
    const visible = () => Math.max(1, Math.round(sw.getBoundingClientRect().width / step()));
    const go = d => { const maxI = Math.max(0, slides.length - visible()); i = Math.min(maxI, Math.max(0, i + d)); wrap.style.transform = `translate3d(${-i * step()}px,0,0)`; prev && prev.classList.toggle('swiper-button-disabled', i === 0); next && next.classList.toggle('swiper-button-disabled', i >= maxI); };
    prev && prev.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); go(-1); });
    next && next.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); go(1); });
    go(0);
  });
}
function openSearchPage(q){
  setBody('template-search ais-page');
  const v = VIEWS.pg; v.setQuery(q);
  $('#site-main').innerHTML = `<div class="ais"><div class="spage">
    <h1 class="spage__h">${q ? `Results for “${esc(q)}”` : 'Search'}</h1>
    <div class="sbox"><div class="field">${ic('search')}<input id="ais-pq" type="text" autocomplete="off" placeholder="Search bras, brands, sizes…" aria-label="Search" value="${esc(q)}"><button class="icb" data-mic="pg" aria-label="Search by voice">${ic('mic')}</button></div><div class="sug" id="ais-psug" hidden></div></div>
    <div id="ais-pres"></div></div></div>`;
  attachSug($('#ais-pq'), $('#ais-psug'));
  LAST_LIST = { label: q ? `Results for “${q}”` : 'Search', hash: '#/search?q=' + encodeURIComponent(q) };
  document.title = `Search: ${q} — Your Bra Store`;
  renderPage();
}
const DEMO_COLS = ['shop-all'];
function openCollection(h){
  if (!DEMO_COLS.includes(h)) { history.replaceState(null, '', '#/'); return openHome(); }
  setBody('template-collection ais-page');
  const v = VIEWS.pg; v.setCollection(h);
  const t = colTitle(h), d = (meta(h).d || '').replace(/<[^>]+>/g, '').trim();
  $('#site-main').innerHTML = `<div class="ais"><div class="spage spage--col">
    <nav class="crumbs"><a href="#/">Home</a><span>›</span>${esc(t)}</nav>
    <h1 class="col-h">${esc(t)}</h1>${d ? `<p class="col-d">${esc(d)}</p>` : ''}
    <div id="ais-pres"></div></div></div>`;
  LAST_LIST = { label: t, hash: '#/collections/' + h };
  document.title = `${t} — Your Bra Store`;
  renderPage();
}

/* ---------- product page (built by the mockup, same layout as the store's product page) ---------- */
function openProduct(h){
  const p = byH[h]; if (!p) { history.replaceState(null, '', '#/'); return openHome(); }
  setBody('template-product ais-page');
  const sizes = [...p.sz].sort(sizeSort), finalSale = isFinal(p) || notRet(p), fsTxt = isFinal(p) ? 'Final sale' : 'Not returnable';
  const vs = variantsOf(p), imgs = [p.img, p.img2].filter(Boolean);
  const save = p.cp > p.pr ? p.cp - p.pr : 0;
  const tile = (k, val) => val ? `<div class="pdp__tile"><small>${k}</small><b>${esc(val)}</b></div>` : '';
  $('#site-main').innerHTML = `<div class="ais"><div class="spage pdp">
    <nav class="crumbs"><a href="#/">Home</a><span>/</span><a href="${LAST_LIST.hash}">${esc(LAST_LIST.label)}</a><span>/</span>${esc(p.t)}</nav>
    <div class="pdp__grid">
      <div class="pdp__media">
        <div class="pdp__gal">${imgs.length > 1 ? `<div class="pdp__thumbs">${imgs.map((u, i) => `<button class="pdp__th ${i ? '' : 'on'}" data-pimg="${u}"><img src="${imgW(u, 160)}" alt=""></button>`).join('')}</div>` : ''}
          <div class="pdp__main"><img id="pdp-main" src="${imgW(p.img, 900)}" alt="${esc(p.t)}"></div></div>
        <div class="pdp__acc">
          <details><summary>Product Details</summary><ul><li>Brand: ${esc(p.b)}</li><li>Model: ${esc(p.model)}</li>${p.code ? `<li>Style number: ${esc(p.code)}</li>` : ''}${p.st[0] ? `<li>Type: ${esc(p.st.join(', '))}</li>` : ''}${p.c ? `<li>Colour: ${esc(p.c)}</li>` : ''}</ul></details>
          ${sizes.length ? `<details><summary>Size Help</summary><p>This bra uses UK sizing. Only sizes currently in stock are shown.</p></details>` : ''}
          <details><summary>Shipping &amp; Returns</summary><p>$10 flat-rate shipping Canada-wide. Request a return within 10 days of delivery on eligible items.${finalSale ? ` This item is ${fsTxt.toLowerCase()}.` : ''}</p></details>
        </div>
      </div>
      <div class="pdp__card">
        <div class="pdp__head"><div><div class="pdp__brand">${esc(p.b)}</div><h1 class="pdp__t">${esc(p.t)}</h1></div>
          <div class="pdp__badge ${finalSale ? 'fs' : ''}"><span>${finalSale ? fsTxt : 'Returnable'}</span><small>${finalSale ? 'No returns' : '10 day return window'}</small></div></div>
        <div class="pdp__price"><b>${money(p.pr)}</b>${p.cp > p.pr ? `<s>${money(p.cp)}</s><span class="pdp__save">You save ${money(save)} (${p.off}%)</span>` : ''}</div>
        <div class="pdp__tiles">${tile('Brand', p.b)}${tile(isBra(p) ? 'Bra type' : 'Type', p.st[0])}${tile('Colour', p.c)}${sizes.length ? tile('Size system', 'UK Sizing') : ''}</div>
        ${vs.length > 1 ? `<div class="pdp__lbl">Colour: ${esc(p.c)}</div><div class="pdp__cols">${vs.map(x => `<a class="pdp__col ${x.h === p.h ? 'on' : ''}" href="#/products/${x.h}" title="${esc(x.c)}"><i style="background:${SWATCH[x.c] || '#ccc'}"></i></a>`).join('')}</div>` : ''}
        ${sizes.length ? `<div class="pdp__lbl">Select your size</div><div class="pdp__sizes">${sizes.map((s, i) => `<button class="pdp__sz ${i ? '' : 'on'}" data-psz="${s}">${s}</button>`).join('')}</div>
        <div class="pdp__note">This bra uses <b>UK sizing</b>.</div>` : ''}
        <div class="pdp__lbl">Quantity</div>
        <div class="pdp__buy"><div class="pdp__qty"><button data-pq="-1" aria-label="Decrease">−</button><span id="pdp-q">1</span><button data-pq="1" aria-label="Increase">+</button></div><button class="pdp__add" data-padd="${p.h}">Add to cart</button></div>
        <div class="pdp__stock">⚠ <b>Limited outlet stock</b> · Once a size sells out, it may not be restocked.</div>
        <div class="pdp__perks"><div><b>$10 Flat-Rate Shipping Canada-Wide</b><span>10 provinces, 3 territories, 1 price.</span></div><div><b>In-Store Appointments</b><span>Shop in person at our Toronto store.</span></div><div><b>Easy Online Returns</b><span>Request a return within 10 days of delivery on eligible items.</span></div></div>
      </div>
    </div></div></div>`;
  document.title = `${p.t} — Your Bra Store`;
}
function route(){
  const h = location.hash || '#/';
  closeOverlay(); closeCart();
  if (h.startsWith('#/cart')) openCartPage();
  else if (h.startsWith('#/products/')) openProduct(h.slice(11).split('?')[0]);
  else if (h.startsWith('#/search')) openSearchPage(decodeURIComponent((h.split('q=')[1] || '').replace(/\+/g, ' ')));
  else if (h.startsWith('#/collections/')) openCollection(h.slice(14).split('?')[0]);
  else openHome();
  scrubLinks();
  window.scrollTo(0, 0);
}
/* standalone: no element keeps a live-store URL (nothing on hover, right-click or Ctrl+click can open the real store) */
function scrubLinks(root = document){
  $$('a[href]', root).forEach(a => { const h = a.getAttribute('href'); if (h.startsWith('#')) return; a.dataset.storeHref = h; a.removeAttribute('href'); a.setAttribute('role', 'link'); if (!a.hasAttribute('tabindex')) a.tabIndex = 0; });
  $$('form[action]', root).forEach(f => f.removeAttribute('action'));
  $$('[onclick]', root).forEach(el => el.removeAttribute('onclick'));
}
addEventListener('hashchange', route);

/* store links stay inside the mockup: collection / brand links run an app search */
function storeLink(u){
  if (u.pathname === '/' || u.pathname === '') return () => { location.hash = '#/'; };
  const m = u.pathname.match(/^\/collections\/([^/]+)\/?$/);
  if (m) {
    const h = m[1];
    if (DEMO_COLS.includes(h)) return () => { location.hash = '#/collections/' + h; };
    if (h === 'bras') return () => goSearch('bras');
    if (COLS[h]) return () => goSearch(COLS[h].brand || NAV[h].toLowerCase());
    return null;
  }
  if (u.pathname.startsWith('/products/panty')) return () => goSearch('panties');
  if (u.pathname === '/search') return () => goSearch(u.searchParams.get('q') || '');
  return null;
}

/* =====================================================================
   EVENTS
   ===================================================================== */
document.addEventListener('click', e => {
  const t = e.target;
  const hdrIn = t.closest('.site-header input[name=q], .site-header .live-search-button, .site-header [data-live-search-submit]');
  if (hdrIn) {
    // search page: the header bar is a normal search field with suggestions (no pop-up)
    if (onSearchPage()) { if (hdrIn.matches('input')) return; e.preventDefault(); return goSearch($('.site-header input[name=q]').value); }
    e.preventDefault(); $('.site-header input[name=q]').blur(); return openOverlay('');
  }
  const cb = t.closest('[data-cart]');
  if (cb) { e.preventDefault(); const k = cb.dataset.cart, i = +cb.dataset.i;
    if (k === 'close') { location.hash = '#/'; return; }
    if (k === 'checkout') return toast('Checkout is not part of this mockup');
    if (k === 'inc') CART[i].qty = Math.min(9, CART[i].qty + 1);
    if (k === 'dec') { CART[i].qty--; if (CART[i].qty < 1) CART.splice(i, 1); }
    if (k === 'rm') CART.splice(i, 1);
    syncCartCount(); renderCartPage(); return; }
  if (t.closest('.site-header-cart--button, .site-header-cart')) { e.preventDefault(); return openCart(); }
  const swc = t.closest('[data-swc]'); if (swc) { e.preventDefault(); e.stopPropagation(); swc.closest('.productgrid--item').outerHTML = card(byH[swc.dataset.swc], JSON.parse(swc.dataset.opts)); return; }
  const qa = t.closest('[data-qa]'); if (qa) { e.preventDefault(); e.stopPropagation(); return qaPicker(qa); }
  const qs = t.closest('[data-qas]'); if (qs) { e.preventDefault(); e.stopPropagation(); quickAdd(qs.dataset.qah, qs.dataset.qas); $$('.qa-pop').forEach(x => x.closest('.ais').remove()); return; }
  if (t.closest('.qa-pop')) { e.preventDefault(); return; }
  $$('.qa-pop').forEach(x => x.closest('.ais').remove());
  const mic = t.closest('[data-mic]'); if (mic) { e.preventDefault(); return voice(mic); }
  const go = t.closest('[data-go]'); if (go) { e.preventDefault(); return goSearch(go.dataset.go); }
  const pd = t.closest('[data-pdp]'); if (pd) { e.preventDefault(); closeOverlay(); location.hash = '#/products/' + pd.dataset.pdp; return; }
  // product page controls
  const pim = t.closest('[data-pimg]'); if (pim) { e.preventDefault(); $('#pdp-main').src = imgW(pim.dataset.pimg, 900); $$('.pdp__th').forEach(x => x.classList.toggle('on', x === pim)); return; }
  const psz = t.closest('[data-psz]'); if (psz) { e.preventDefault(); $$('.pdp__sz').forEach(x => x.classList.toggle('on', x === psz)); return; }
  const pq = t.closest('[data-pq]'); if (pq) { e.preventDefault(); const q = $('#pdp-q'); q.textContent = Math.max(1, Math.min(9, +q.textContent + +pq.dataset.pq)); return; }
  const padd = t.closest('[data-padd]'); if (padd) { e.preventDefault(); const sz = $('.pdp__sz.on'), n = +$('#pdp-q').textContent; quickAdd(padd.dataset.padd, sz ? sz.dataset.psz : '', n); padd.classList.add('qa--done'); padd.textContent = 'Added ✓'; setTimeout(() => { padd.classList.remove('qa--done'); padd.textContent = 'Add to cart'; }, 1200); return; }
  const V = VIEWS[(t.closest('[data-v]') || {dataset:{}}).dataset.v];
  const act = t.closest('[data-act]');
  if (act) { const a = act.dataset.act; e.preventDefault();
    if (a === 'close-ov') return closeOverlay();
    if (a === 'clear-q') { const i = $('#ais-q'); i.value = ''; i.dispatchEvent(new Event('input')); i.focus(); return; }
    if (a === 'clear-recent') { recent.length = 0; localStorage.setItem('ybs-ais-recent', '[]'); $$('.sug:not([hidden])').forEach(s => s.innerHTML = sugHtml('')); return; }
    if (a === 'open-f' && V) return $(`.filters[data-v=${V.id}]`).classList.add('open');
    if (a === 'close-f' && V) return $(`.filters[data-v=${V.id}]`).classList.remove('open');
    if (a === 'more' && V) return keepOpen(V, () => { V.more[act.dataset.k] = !V.more[act.dataset.k]; rerender(V.id); });
  }
  const fs = t.closest('[data-fs]'); if (fs && V) { e.preventDefault(); return keepOpen(V, () => { const set = fs.dataset.fs === 'band' ? V.fl.bands : V.fl.cups, x = fs.dataset.x; set.has(x) ? set.delete(x) : set.add(x); V.shown = 24; rerender(V.id); }); }
  const ft = t.closest('[data-ft]'); if (ft && V) { e.preventDefault(); return keepOpen(V, () => { const x = ft.dataset.ft; V.fl.types.has(x) ? V.fl.types.delete(x) : V.fl.types.add(x); V.shown = 24; rerender(V.id); }); }
  const fc = t.closest('[data-fc]'); if (fc && V) { e.preventDefault(); return keepOpen(V, () => { const c = fc.dataset.fc; V.fl.colors.has(c) ? V.fl.colors.delete(c) : V.fl.colors.add(c); V.shown = 24; rerender(V.id); }); }
  const un = t.closest('[data-unf]'); if (un && V) { e.preventDefault(); const k = un.dataset.unf, fl = V.fl; if (k === 'all') { V.fl = newFl(); V.fl.max = V.pmax; } else if (k === 'price') { fl.min = 0; fl.max = V.pmax; } else if (k === 'sister') fl.sister = false; else { const i = k.indexOf(':'); ({band:fl.bands, cup:fl.cups, type:fl.types, brand:fl.brands, color:fl.colors})[k.slice(0, i)].delete(k.slice(i + 1)); } return rerender(V.id); }
  const mo = t.closest('[data-more]'); if (mo && V) { e.preventDefault(); V.shown += 24; return rerender(V.id); }
  if (!t.closest('.sug') && !t.closest('#ais-q') && !t.closest('#ais-pq') && !t.closest('.site-header input[name=q]')) $$('.sug').forEach(s => s.hidden = true);
  // links: keep every click inside the mockup
  const a = t.closest('a[href], a[data-store-href]');
  if (a) {
    const href = a.dataset.storeHref || a.getAttribute('href');
    if (href.startsWith('#/')) { closeOverlay(); return; }
    e.preventDefault();
    if (href.startsWith('#')) return;
    let u; try { u = new URL(href, SITE); } catch (err) { return; }
    if (u.hostname.replace('www.', '') !== 'yourbrastore.com') return;
    const fn = storeLink(u); if (fn) fn();
  }
});
document.addEventListener('focusin', e => { if (e.target.matches('.site-header input[name=q]') && !onSearchPage()) { e.target.blur(); openOverlay(''); } });
document.addEventListener('change', e => {
  const i = e.target, V = i.dataset && VIEWS[i.dataset.v]; if (!V) return;
  if (i.matches('[data-sort]')) { V.sort = i.value; return rerender(V.id); }
  if (i.dataset.f) return keepOpen(V, () => { const set = V.fl[i.dataset.f]; i.checked ? set.add(i.value) : set.delete(i.value); V.shown = 24; rerender(V.id); });
  if (i.dataset.p) { V.shown = 24; return keepOpen(V, () => rerender(V.id)); }
});
document.addEventListener('input', e => {
  const i = e.target, V = i.dataset && VIEWS[i.dataset.v]; if (!V || !i.dataset.p) return; const fl = V.fl;
  if (i.dataset.p === 'min') fl.min = Math.min(+i.value, fl.max - 5); else fl.max = Math.max(+i.value, fl.min + 5);
  i.value = i.dataset.p === 'min' ? fl.min : fl.max;
  const g = i.closest('.price-f'); $('.pmin', g).textContent = money(fl.min); $('.pmax', g).textContent = money(fl.max);
  const fill = $('.fill', g); fill.style.left = fl.min / V.pmax * 100 + '%'; fill.style.right = (100 - fl.max / V.pmax * 100) + '%';
});
document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details.fg')) { const V = VIEWS[d.dataset.v]; if (V) V.open[d.dataset.g] = d.open; } }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('ais-on') && document.activeElement !== $('#ais-q')) closeOverlay(); });
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.closest('.site-header') && f.querySelector('input[name=q]')) { if (onSearchPage()) goSearch(f.querySelector('input[name=q]').value); else openOverlay(''); } });

/* header search bar on the search page: type in place with the same suggestions dropdown */
function onSearchPage(){ return document.body.classList.contains('template-search'); }
(function headerSuggestions(){
  const input = $('.site-header input[name=q]'); if (!input) return;
  const wrap = document.createElement('div'); wrap.className = 'ais ais-hsug'; wrap.innerHTML = '<div class="sug" id="ais-hsug" hidden></div>';
  input.closest('.form-field').appendChild(wrap);
  const box = $('#ais-hsug');
  attachSug(input, box);
  // only active on the search page; everywhere else the bar opens the pop-up
  ['focus', 'click', 'input'].forEach(ev => input.addEventListener(ev, () => { if (!onSearchPage()) box.hidden = true; }));
  addEventListener('hashchange', () => { box.hidden = true; input.value = ''; });
})();

/* voice search (simulated in the mockup) */
async function typeInto(input, text, speed = 30){ input.focus(); input.value = ''; input.dispatchEvent(new Event('input')); for (let k = 1; k <= text.length; k++) { input.value = text.slice(0, k); input.dispatchEvent(new Event('input')); await sleep(speed); } }
function voice(btn){
  const input = btn.dataset.mic === 'pg' ? $('#ais-pq') : $('#ais-q'); if (!input) return;
  const ph = input.placeholder; btn.classList.add('rec'); input.value = ''; input.placeholder = 'Listening…';
  setTimeout(async () => { btn.classList.remove('rec'); input.placeholder = ph; await typeInto(input, 'black strapless bra in 36D'); if (btn.dataset.mic === 'pg') goSearch(input.value); }, 1400);
}

/* ---------- boot ---------- */
(() => { const list = [...new Set([...PIN_DEFAULT.map(h => byH[h]), ...P])]; let i = 0; const step = () => { for (let k = 0; k < 12 && i < list.length; k++, i++) { const im = new Image(); im.src = imgW(list[i].img, 120); } if (i < list.length) setTimeout(step, 300); }; setTimeout(step, 1500); })();
VIEWS.ov = new View('ov'); VIEWS.pg = new View('pg');
buildOverlay();
route();
