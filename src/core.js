/* =====================================================================
   AI SEARCH & FILTER APP — demo build on the live Your Bra Store theme
   ===================================================================== */
const IMG = 'https://cdn.shopify.com/s/files/1/1343/7429/';
const SITE = 'https://www.yourbrastore.com';
const COLCODE = { P:'plus-size-bras', S:'sale-bras-for-small-boobs', M:'maternity-bras-on-sale' };
const P = RAW.map((r, i) => ({ h:r[0], t:r[1], b:r[2], st:r[3] ? r[3].split('|') : [], c:r[4] || null, pr:r[5], cp:r[6] || 0, sz:r[7].split(' ').filter(Boolean),
  img:IMG + r[8], img2:r[9] ? IMG + r[9] : '', d:r[10], cols:r[11].split('').map(x => COLCODE[x]), i, model:r[1].split('|')[0].trim() }));
P.forEach(p => { p.off = p.cp > p.pr ? Math.round((1 - p.pr / p.cp) * 100) : 0; p.hay = [p.t, p.b, p.st.join(' '), p.c || '', p.model, p.st.includes('Panties') ? 'panty panties underwear thong briefs bundle' : ''].join(' ').toLowerCase().replace(/[|]/g, ' ');
  // manufacturer style code = first token after "|" in the title (2031, EL4340, GD6093, 24-1016-01 …)
  const code = ((p.t.split('|')[1] || '').trim().split(/\s+/)[0] || '').replace(/[^\w-]/g, ''); p.code = /\d/.test(code) ? code : ''; });
const CODES = [...new Set(P.map(p => p.code.toLowerCase()).filter(Boolean))];
const byH = Object.fromEntries(P.map(p => [p.h, p]));
const PMAX = Math.ceil(Math.max(...P.map(p => p.pr)) / 10) * 10;
const CUPS = ['AA','A','B','C','D','DD','DDD','E','F','FF','G','GG','H','HH','I','J','JJ','K','KK','L'];
const band = s => s.slice(0, 2), cup = s => s.slice(2);
const STYLES = ['Plunge','Balconette','Full cup','T-shirt','Push-up','Wireless','Strapless','Sports','Nursing','Minimizer','Longline','Moulded','Bralette','Panties'];
const BRANDS = [...new Set(P.map(p => p.b))].sort((a, b) => a.localeCompare(b));
const isBra = p => !p.st.includes('Panties');

/* ---------- collections: same handles, titles & copy as the live store ---------- */
const meta = h => COL_META[h] || {};
const COLS = {
  'bras':{r:isBra}, 'plunge-bras-on-sale':{r:p => p.st.includes('Plunge')}, 'wireless-bras-on-sale':{r:p => p.st.includes('Wireless')},
  'strapless-bras-on-sale':{r:p => p.st.includes('Strapless')}, 'pushup-bras-on-sale':{r:p => p.st.includes('Push-up')}, 'sports-bras-on-sale':{r:p => p.st.includes('Sports')},
  'maternity-bras-on-sale':{r:p => p.st.includes('Nursing')}, 'plus-size-bras':{r:p => p.cols.includes('plus-size-bras')},
  'sale-bras-for-small-boobs':{r:p => p.cols.includes('sale-bras-for-small-boobs')}, 'shop-all':{r:p => isBra(p) && p.pr <= 20}
};
const NAV = { 'bras':'Bras', 'plunge-bras-on-sale':'Plunge', 'wireless-bras-on-sale':'Wireless', 'strapless-bras-on-sale':'Strapless', 'pushup-bras-on-sale':'Pushup', 'sports-bras-on-sale':'Sports', 'maternity-bras-on-sale':'Maternity', 'plus-size-bras':'Plus size', 'sale-bras-for-small-boobs':'Small boobs', 'shop-all':'$20 or less' };
const BRAND_COL = {};
BRANDS.forEach(b => { const h = b === 'Marie Jo' ? 'marie-jo-bras-on-sale' : b.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '') + '-bra-on-sale'; BRAND_COL[b] = h; COLS[h] = { r:p => p.b === b, brand:b }; });
const colTitle = h => meta(h).t || (COLS[h] && COLS[h].brand ? COLS[h].brand + ' Bra on Sale' : h);

/* ---------- merchandising: pinned products ---------- */
const PIN_DEFAULT = ['chantelle-hedona-minimizer-2031','goddess-keira-softcup-bra-gd6093','gossard-bra-superboost-7711','charnos-superfit-lace-150503-strapless','royce-fearne-comfort-1425-wireless-bra','cake-croissant-24-1016-01-beige'].filter(h => byH[h]);
const PIN_STYLE = {
  'Plunge':['gossard-bra-superboost-7711','freya-signature-aa400502-plunge-bra'], 'Strapless':['charnos-superfit-lace-150503-strapless','chantelle-hedona-2035-strapless'],
  'Wireless':['goddess-keira-softcup-bra-gd6093','royce-fearne-comfort-1425-wireless-bra'], 'Nursing':['cake-croissant-24-1016-01-beige','cake-mousse-25-1023-52-nursing'],
  'Sports':['shock-absorber-multiway-b5021-sports','freya-high-octane-ac401003-bra'], 'Push-up':['gossard-bra-superboost-7711','panache-atlantis-5945-wireless'],
  'Minimizer':['chantelle-hedona-minimizer-2031'], 'T-shirt':['chantelle-merci-2942-bra']
};
const PIN_BRAND = { 'Chantelle':['chantelle-hedona-minimizer-2031','chantelle-c-magnifique-minimizer-1891-nude'], 'Elomi':['elomi-morgan-el4111-full-cup'], 'Freya':['freya-signature-aa400502-plunge-bra'] };
const PIN_COL = {
  'bras':['chantelle-hedona-minimizer-2031','goddess-keira-softcup-bra-gd6093','charnos-superfit-lace-150503-strapless'],
  'plunge-bras-on-sale':PIN_STYLE.Plunge, 'strapless-bras-on-sale':PIN_STYLE.Strapless, 'wireless-bras-on-sale':PIN_STYLE.Wireless, 'maternity-bras-on-sale':PIN_STYLE.Nursing,
  'sports-bras-on-sale':PIN_STYLE.Sports, 'pushup-bras-on-sale':PIN_STYLE['Push-up'], 'plus-size-bras':['goddess-keira-softcup-bra-gd6093','aviana-floral-2353-wireless'],
  'sale-bras-for-small-boobs':['cake-mousse-25-1023-52-nursing','ewa-michalak-syrena-791-bra'], 'chantelle-bra-on-sale':PIN_BRAND.Chantelle
};
const pinsFor = f => { if (!f) return []; const o = []; if (f.brand && PIN_BRAND[f.brand]) o.push(...PIN_BRAND[f.brand]); f.styles.forEach(s => PIN_STYLE[s] && o.push(...PIN_STYLE[s])); if (f.col && PIN_COL[f.col]) o.push(...PIN_COL[f.col]); return [...new Set(o)].filter(h => byH[h]); };

/* =====================================================================
   HELPERS
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => '$' + (+n).toFixed(2);
const money0 = n => '$' + Math.round(n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escRx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ICONS = {
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', close:'<path d="M6 6l12 12M18 6 6 18"/>', spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  trend:'<path d="M4 16l6-6 4 4 6-6M15 8h5v5"/>', clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', pin:'<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 16v5"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', check:'<path d="m5 12 5 5 9-10"/>', grid:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  tag:'<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>', play:'<path d="M7 5v14l12-7z"/>', filter:'<path d="M4 6h16M7 12h10M10 18h4"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const fx = l => `<span class="ais-fx">${ic('spark')}${esc(l)}</span>`;
const imgW = (u, w) => u + '?width=' + w;
const pdp = h => `${SITE}/products/${h}`;
const sizeSort = (a, b) => band(a) - band(b) || CUPS.indexOf(cup(a)) - CUPS.indexOf(cup(b));
let toastT;
function toast(m){ let t = $('.ais-toast'); if (!t) { t = document.createElement('div'); t.className = 'ais ais-toast'; document.body.appendChild(t); } t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); }

/* =====================================================================
   AI QUERY UNDERSTANDING — sizes, styles, colours, brands, budgets, typos
   ===================================================================== */
function lev(a, b){ const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9; let prev = Array.from({length:n + 1}, (_, j) => j); for (let i = 1; i <= m; i++){ const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; }
const STYLE_SYN = [
  ['Panties', ['panties','panty','underwear','thongs','thong','briefs']],
  ['Wireless', ['wire free','wire-free','wirefree','no wire','non wired','non-wired','without wire','soft cup','softcup','wireless']],
  ['Push-up', ['push up','push-up','pushup','padded','cleavage','lift','boost']],
  ['Plunge', ['deep v','low cut','low-cut','plunging','plunge']],
  ['Strapless', ['off the shoulder','off shoulder','backless','multiway','convertible','strapless','tube']],
  ['Sports', ['high impact','work out','workout','running','gym','yoga','fitness','athletic','active','sports','sport']],
  ['Nursing', ['breast feeding','breastfeeding','pregnancy','pregnant','postpartum','maternity','nursing']],
  ['T-shirt', ['t-shirt','t shirt','tshirt','seamless','invisible','everyday','smooth']],
  ['Minimizer', ['minimizer','minimiser','minimizing','minimising']],
  ['Balconette', ['balconette','balcony','half cup','demi']],
  ['Full cup', ['full coverage','full-coverage','full cup','coverage']],
  ['Longline', ['longline','long line','bustier','corset']],
  ['Moulded', ['moulded','molded','contour','spacer','foam']],
  ['Bralette', ['bralette','bralettes']]
];
const COL_SYN = [
  ['plus-size-bras', ['plus size','plus-size','full bust','large bust','big bust','big boobs','large boobs','curvy','large cup','big cup']],
  ['sale-bras-for-small-boobs', ['small boobs','small bust','small chest','flat chest','petite','small cup']]
];
const COLOR_SYN = [
  ['Nude', ['skin tone','nude','beige','skin','neutral','tan','sand','natural','latte']], ['Black', ['black','noir']], ['White', ['white','ivory','cream']],
  ['Pink', ['pink','blush','rose']], ['Red', ['red','burgundy','wine']], ['Blue', ['navy','blue','teal']], ['Purple', ['purple','lilac','plum','violet','mauve']],
  ['Green', ['green','emerald','mint']], ['Grey', ['grey','gray','charcoal','silver']], ['Print', ['print','floral','leopard','patterned','pattern']]
];
const STOP = new Set('a an the for me my show find i i\'m im want need looking look some something with and or of in on to size sizes sale bra bras please any that is are can you do have what which there good nice best new one ones it its get buy like love under over price priced cost dollars cad shop from by'.split(' '));
const VOCAB = new Set();
P.forEach(p => p.hay.split(/[^a-z0-9]+/).forEach(w => { if (w.length > 2 && !/^\d+$/.test(w)) VOCAB.add(w); }));
STYLE_SYN.forEach(([, l]) => l.forEach(w => w.split(' ').forEach(x => x.length > 2 && VOCAB.add(x.replace(/[^a-z]/g, '')))));
COLOR_SYN.forEach(([, l]) => l.forEach(w => VOCAB.add(w)));
function fixWord(w){
  if (VOCAB.has(w)) return w;
  if (w.endsWith('s') && VOCAB.has(w.slice(0, -1))) return w.slice(0, -1);
  const max = w.length >= 7 ? 2 : w.length >= 4 ? 1 : 0; if (!max) return w;
  let best = null, bd = 9;
  for (const v of VOCAB){ const d = lev(w, v); if (d < bd){ bd = d; best = v; } if (bd === 1 && max === 1) break; }
  return bd <= max ? best : w;
}
const BRAND_KEYS = BRANDS.map(b => [b, b.toLowerCase(), b.toLowerCase().replace(/[^a-z]/g, '')]).sort((a, b) => b[1].length - a[1].length);
function fuzzyBrand(s){
  const w = s.split(/\s+/).filter(Boolean); let best = null;
  for (let n = 3; n >= 1; n--) for (let i = 0; i + n <= w.length; i++){
    const seg = w.slice(i, i + n).join(''); if (seg.length < 4 || /\d/.test(seg)) continue;
    for (const [b, , k] of BRAND_KEYS){ const max = k.length >= 7 ? 2 : k.length >= 5 ? 1 : 0; if (!max) continue; const d = lev(seg, k); if (d <= max && (!best || d < best.d)) best = {b, hit:w.slice(i, i + n).join(' '), d}; }
  }
  return best;
}
const SIZE_RX = /(^|\s)(2[89]|[3-5]\d)\s*-?\s*(aa|ddd|dd|ff|gg|hh|jj|a|b|c|d|e|f|g|h|i|j|k)(?=\s|$)/;
function parse(q){
  let s = ' ' + q.toLowerCase().replace(/[’`]/g, "'").replace(/["“”]/g, ' ').replace(/\s+/g, ' ') + ' ';
  const f = { brand:null, styles:[], col:null, color:null, size:null, band:null, cup:null, min:null, max:null, minOff:null, deals:false, terms:[], fixes:[] };
  let m; const cut = x => { s = s.replace(x, ' '); };
  if ((m = s.match(/\$?\s*(\d{1,3})\s*(?:-|to|and)\s*\$\s*(\d{1,3})|between\s*\$?\s*(\d{1,3})\s*(?:and|to|-)\s*\$?\s*(\d{1,3})/))) { f.min = +(m[1] || m[3]); f.max = +(m[2] || m[4]); cut(m[0]); }
  if ((m = s.match(/(?:under|below|less than|max(?:imum)?|up to|cheaper than|<)\s*\$?\s*(\d{1,3})\b|\$\s*(\d{1,3})\s*(?:or less|or under|and under|max)/))) { f.max = +(m[1] || m[2]); cut(m[0]); }
  if ((m = s.match(/(?:over|above|more than|at least|>)\s*\$\s*(\d{1,3})\b/))) { f.min = +m[1]; cut(m[0]); }
  if ((m = s.match(/(\d{2})\s*(?:%|percent)\s*(?:off)?|\bhalf (?:price|off)\b/))) { f.minOff = m[1] ? +m[1] : 50; cut(m[0]); }
  if ((m = s.match(/\b(cheap|cheapest|budget|affordable|bargain|inexpensive)\b/))) { f.max = f.max || 30; cut(m[0]); }
  if ((m = s.match(/\b(best deals?|biggest (?:discount|savings?)|clearance|deals?)\b/))) { f.deals = true; cut(m[0]); }
  if ((m = s.match(SIZE_RX))) { f.size = m[2] + m[3].toUpperCase(); cut(m[0]); }
  else {
    if ((m = s.match(/\b(?:band\s*(2[89]|[3-5]\d)|(2[89]|[3-5]\d)\s*band)\b/))) { f.band = m[1] || m[2]; cut(m[0]); }
    if ((m = s.match(/(^|\s)(aa|ddd|dd|ff|gg|hh|jj|[a-k])\s*cups?\b/))) { f.cup = m[2].toUpperCase(); cut(m[0]); }
    // a bare band number on its own ("36") means band 36
    if (!f.band && (m = s.match(/(^|\s)(28|[3-5][02468])(?=\s|$)/))) { f.band = m[2]; cut(m[0]); }
  }
  for (const [b, bl] of BRAND_KEYS) { const rx = new RegExp('(^|\\s)' + escRx(bl) + '(?=\\s|$)'); if (rx.test(s)) { f.brand = b; cut(rx); break; } }
  for (const [c, l] of COL_SYN) { for (const w of l) { const rx = new RegExp('(^|\\s)' + escRx(w) + '(?=\\s|$)'); if (rx.test(s)) { f.col = c; cut(rx); break; } } if (f.col) break; }
  for (const [st, l] of STYLE_SYN) for (const w of l) { const rx = new RegExp('(^|\\s)' + escRx(w) + 's?(?=\\s|$)'); if (rx.test(s)) { if (!f.styles.includes(st)) f.styles.push(st); cut(rx); break; } }
  for (const [c, l] of COLOR_SYN) { for (const w of l) { const rx = new RegExp('(^|\\s)' + escRx(w) + '(?=\\s|$)'); if (rx.test(s)) { f.color = c; cut(rx); break; } } if (f.color) break; }
  s = s.replace(/\s+/g, ' ');
  if (!f.brand) { const br = fuzzyBrand(s.trim()); if (br) { f.brand = br.b; if (br.d) f.fixes.push([br.hit, br.b.toLowerCase()]); s = (' ' + s + ' ').replace(' ' + br.hit + ' ', ' '); } }
  s.split(/[^a-z0-9']+/).forEach(w => {
    // short style-code prefixes like "GD" or "EL" still search: they match the start of a style number
    if (w && w.length >= 2 && !/[0-9]/.test(w) && !STOP.has(w) && CODES.some(c => c.startsWith(w))) { f.codePre = f.codePre || []; if (!f.codePre.includes(w)) f.codePre.push(w); return; }
    if (!w || STOP.has(w)) return;
    if (w.length < 3) { f.unknown = true; return; }
    if (/\d/.test(w)) { if (CODES.some(c => c.includes(w))) { if (!f.terms.includes(w)) f.terms.push(w); } else f.unknown = true; return; }
    const fixed = fixWord(w);
    const st = STYLE_SYN.find(([, l]) => l.includes(fixed)); if (st) { if (!f.styles.includes(st[0])) f.styles.push(st[0]); if (fixed !== w) f.fixes.push([w, fixed]); return; }
    const co = COLOR_SYN.find(([, l]) => l.includes(fixed)); if (co && !f.color) { f.color = co[0]; if (fixed !== w) f.fixes.push([w, fixed]); return; }
    if (fixed !== w) f.fixes.push([w, fixed]); if (!f.terms.includes(fixed)) f.terms.push(fixed);
  });
  return f;
}
function matchF(p, f){
  if (f.brand && p.b !== f.brand) return false;
  if (f.styles.length && !f.styles.every(s => p.st.includes(s))) return false;
  if (f.col && !COLS[f.col].r(p)) return false;
  if (f.color && p.c !== f.color) return false;
  if (f.size && !p.sz.includes(f.size)) return false;
  if (f.band && !p.sz.some(s => band(s) === f.band)) return false;
  if (f.cup && !p.sz.some(s => cup(s) === f.cup)) return false;
  if (f.max != null && p.pr > f.max) return false;
  if (f.min != null && p.pr < f.min) return false;
  if (f.minOff != null && p.off < f.minOff) return false;
  return true;
}
function runQuery(f){
  // a search with nothing usable ("G", "qq") shows no results, never the whole catalogue
  const known = f.terms.length || (f.codePre && f.codePre.length) || f.brand || f.styles.length || f.col || f.color || f.size || f.band || f.cup || f.min != null || f.max != null || f.minOff != null || f.deals;
  if (f.unknown && !known) return { res:[], pins:[], relaxed:false };
  // short style-code prefix ("GD", "EL"): only products whose style number starts with it
  const base = P.filter(p => matchF(p, f) && (!f.codePre || !f.codePre.length || f.codePre.some(c => p.code.toLowerCase().startsWith(c)))); let relaxed = false, res = base;
  if (f.terms.length) {
    res = base.filter(p => f.terms.every(t => p.hay.includes(t)));
    if (!res.length && f.terms.length > 1) { res = base.filter(p => f.terms.some(t => p.hay.includes(t))); relaxed = res.length > 0; }
  }
  const pins = pinsFor(f).filter(h => res.some(p => p.h === h));
  const score = p => { let s = 0; f.terms.forEach(t => { const c = p.code.toLowerCase(); if (c && (c === t || c.endsWith(t) || c.startsWith(t))) s += 8; else if (p.model.toLowerCase().includes(t)) s += 3; else if (p.hay.includes(t)) s += 1; }); return s + Math.min(p.sz.length, 8) * .05 + p.off * .002; };
  res = res.map(p => ({p, s:score(p)})).sort((a, b) => b.s - a.s || a.p.i - b.p.i).map(x => x.p);
  res = [...pins.map(h => byH[h]), ...res.filter(p => !pins.includes(p.h))];
  if (f.deals) res.sort((a, b) => b.off - a.off);
  return { res, pins, relaxed };
}
function chipsOf(f){
  const c = [];
  if (f.size) c.push(['size', 'Size ' + f.size]); if (f.band) c.push(['band', 'Band ' + f.band]); if (f.cup) c.push(['cup', f.cup + ' cup']);
  f.styles.forEach(s => c.push(['style:' + s, s])); if (f.brand) c.push(['brand', f.brand]); if (f.col) c.push(['col', NAV[f.col]]);
  if (f.color) c.push(['color', f.color === 'Nude' ? 'Nude / beige' : f.color]);
  if (f.min != null && f.max != null) c.push(['price', `${money0(f.min)} – ${money0(f.max)}`]);
  else { if (f.max != null) c.push(['max', 'Under ' + money0(f.max)]); if (f.min != null) c.push(['min', 'Over ' + money0(f.min)]); }
  if (f.minOff != null) c.push(['minOff', f.minOff + '%+ off']); if (f.deals) c.push(['deals', 'Biggest discounts']);
  f.terms.forEach(t => c.push(['term:' + t, '“' + t + '”']));
  return c;
}
function dropChip(f, k){
  if (k.startsWith('term:')) f.terms = f.terms.filter(t => t !== k.slice(5));
  else if (k.startsWith('style:')) f.styles = f.styles.filter(s => s !== k.slice(6));
  else if (k === 'price') { f.min = null; f.max = null; } else if (k === 'deals') f.deals = false; else f[k] = null;
}
const fixedQuery = (q, f) => { let s = q.toLowerCase(); f.fixes.forEach(([a, b]) => { s = s.replace(a, b); }); return s; };

/* ---------- suggestions ---------- */
const POPULAR = ['strapless','wireless','nursing bra','sports bra','36DD','chantelle','plunge','minimizer'];
const SUG_POOL = [...new Set([
  ...POPULAR.map(s => s.toLowerCase()), ...STYLES.filter(s => s !== 'Panties').map(s => s.toLowerCase() + ' bra'), ...BRANDS.map(b => b.toLowerCase()), 'panty bundle',
  'black strapless bra','nude t-shirt bra','wire free bra','bras for small boobs','plus size bras','maternity bras','black plunge bra','white bra','bras under $30','high impact sports bra','full coverage bra','push up bra',
  ...BRANDS.flatMap(b => STYLES.filter(s => P.some(p => p.b === b && p.st.includes(s))).map(s => (b + ' ' + s).toLowerCase())),
  ...P.map(p => p.model.toLowerCase())
])];
const recent = JSON.parse(localStorage.getItem('ybs-ais-recent') || '[]');
const pushRecent = q => { q = q.trim(); if (!q) return; const i = recent.findIndex(x => x.toLowerCase() === q.toLowerCase()); if (i > -1) recent.splice(i, 1); recent.unshift(q); recent.length = Math.min(recent.length, 4); localStorage.setItem('ybs-ais-recent', JSON.stringify(recent)); };

