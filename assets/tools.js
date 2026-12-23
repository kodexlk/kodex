// Kodex working tools: till (four businesses), fuel check, FleetX samples, part finder, gym check-in and renewals,
// salary slip, tax invoice, evening count, fleet cost, empties.
// Each renders into an element with data-tool="name". All shop data is sample data.
{
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const n0 = v => Math.round(v).toLocaleString('en-LK'), n2 = v => v.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = (el, max = 1e9) => Math.min(max, Math.max(0, parseFloat(el.value) || 0));
  const tools = {};

  /* Rates. Update here when the IRD changes them. */
  const RATE = {
    vat: .18, sscl: .025, epfEmp: .08, epfCo: .12, etf: .03,
    apitFree: 150000,                                    // per month, tax year 2026/27
    apit: [[83333.33, .06], [41666.67, .18], [41666.67, .24], [41666.67, .30], [Infinity, .36]]
  };
  const apit = gross => {
    let left = Math.max(0, gross - RATE.apitFree), tax = 0;
    for (const [band, r] of RATE.apit) { const part = Math.min(left, band); tax += part * r; left -= part; if (left <= 0) break; }
    return tax;
  };

  /* ── Till ── */
  const art = {
    fish: '<path d="M22 60Q18 54 26 46L54 16Q60 10 66 16L95 46Q102 54 98 60Q92 66 60 66T22 60Z" fill="#c9782a"/><path d="M26 50L55 19Q60 14 65 19L93 49Q80 58 60 57T26 50Z" fill="#eda63b"/><path d="M42 40L56 24Q60 20 64 24L70 31Q56 32 42 40Z" fill="#ffd07a"/><path d="M60 57Q58 40 60 16M60 57Q42 56 26 50M60 57Q78 57 93 49" stroke="#a65c1a" stroke-width="2" fill="none"/>',
    croc: '<path d="M6 50Q14 34 38 30Q62 22 84 32Q106 38 115 52Q104 58 88 58Q60 66 34 60Q16 60 6 50Z" fill="#c9782a"/><path d="M10 47Q18 34 40 31Q62 24 83 33Q102 38 110 49Q96 52 84 51Q60 57 36 53Q20 54 10 47Z" fill="#eda63b"/><path d="M30 34Q36 44 32 54M44 30Q52 42 47 56M59 28Q67 41 62 56M74 30Q81 41 76 54M88 35Q93 43 90 51" stroke="#a65c1a" stroke-width="2.4" fill="none"/><g fill="#fff"><circle cx="38" cy="37" r="1.7"/><circle cx="54" cy="36" r="1.7"/><circle cx="51" cy="45" r="1.5"/><circle cx="69" cy="36" r="1.7"/><circle cx="70" cy="46" r="1.5"/><circle cx="83" cy="40" r="1.6"/><circle cx="24" cy="44" r="1.5"/><circle cx="37" cy="48" r="1.4"/><circle cx="98" cy="45" r="1.4"/></g>',
    seeni: '<ellipse cx="60" cy="48" rx="40" ry="21" fill="#c9782a"/><path d="M20 46Q22 18 60 17T100 46Q90 57 60 57T20 46Z" fill="#eda63b"/><path d="M32 34Q42 22 60 22Q50 26 42 36Z" fill="#ffd07a"/><path d="M43 41Q52 30 62 38T80 36M46 47Q58 40 67 46T82 43M54 34Q62 28 72 32" stroke="#7a2616" stroke-width="3.6" stroke-linecap="round" fill="none"/>',
    roll: '<rect x="18" y="26" width="84" height="32" rx="16" fill="#b5651d"/><rect x="18" y="24" width="84" height="26" rx="13" fill="#d98a2b"/><path d="M32 30H78" stroke="#f3bd66" stroke-width="5" stroke-linecap="round"/><g fill="#93501a"><circle cx="38" cy="42" r="2"/><circle cx="52" cy="38" r="1.8"/><circle cx="64" cy="44" r="2"/><circle cx="78" cy="39" r="1.8"/><circle cx="90" cy="44" r="1.8"/><circle cx="28" cy="38" r="1.6"/></g><ellipse cx="97" cy="39" rx="7" ry="13" fill="#f0cf94"/><path d="M95 33Q100 38 96 45" stroke="#8a3b1c" stroke-width="3" fill="none"/>',
    cake: '<path d="M18 36L82 18L102 34V56L36 64L18 54Z" fill="#c9782a"/><path d="M18 36L36 44V64L18 54Z" fill="#e8b04f"/><path d="M36 44L102 34V56L36 64Z" fill="#f8d983"/><path d="M18 36L82 18L102 34L36 44Z" fill="#b5651d"/><path d="M28 36L80 21L88 27L40 39Z" fill="#cf8436"/><g fill="#e8b650"><circle cx="52" cy="53" r="1.8"/><circle cx="68" cy="47" r="1.6"/><circle cx="82" cy="50" r="1.8"/><circle cx="92" cy="43" r="1.4"/></g>',
    tea: '<ellipse cx="58" cy="62" rx="36" ry="7" fill="#ccd7dd"/><path d="M84 28Q104 26 101 40T82 50" stroke="#093655" stroke-width="5" fill="none"/><path d="M30 22H86Q86 52 72 61H44Q30 52 30 22Z" fill="#fff" stroke="#093655" stroke-width="3"/><ellipse cx="58" cy="23" rx="27" ry="7" fill="#b9733c" stroke="#093655" stroke-width="3"/><path d="M42 22Q54 18 66 21" stroke="#e0a878" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M33 40Q58 48 83 40" stroke="#1fe3c0" stroke-width="4" fill="none"/>'
  };
  Object.assign(art, {
    fuel: '<rect x="34" y="12" width="36" height="52" rx="5" fill="#c8322b"/><rect x="40" y="18" width="24" height="16" rx="2" fill="#fff"/><path d="M70 28Q90 30 86 46T94 56" fill="none" stroke="#16202a" stroke-width="5"/><path d="M52 40Q60 50 52 56Q44 50 52 40Z" fill="#ffd07a"/><rect x="28" y="62" width="48" height="6" rx="2" fill="#16202a"/>',
    toll: '<rect x="26" y="20" width="26" height="44" rx="3" fill="#093655"/><rect x="31" y="26" width="16" height="13" fill="#8fdcee"/><path d="M52 40L106 26V33L52 47Z" fill="#fff" stroke="#16202a" stroke-width="1.5"/><path d="M62 37l9-2v7l-9 2zM80 33l9-2v7l-9 2z" fill="#c8322b"/>',
    batta: '<rect x="22" y="20" width="76" height="38" rx="4" fill="#0a6f5e"/><rect x="27" y="25" width="66" height="28" rx="2" fill="#1fe3c0"/><circle cx="60" cy="39" r="10" fill="#0a6f5e"/><circle cx="60" cy="39" r="5" fill="#fff"/>',
    park: '<rect x="36" y="8" width="48" height="48" rx="8" fill="#0b7f8f"/><path d="M52 46V18H64Q74 18 74 28T64 38H56" fill="none" stroke="#fff" stroke-width="7"/><rect x="57" y="56" width="6" height="12" fill="#5d6a73"/>',
    tyre: '<circle cx="60" cy="37" r="31" fill="#1a242c"/><circle cx="60" cy="37" r="19" fill="#b8c6cf"/><circle cx="60" cy="37" r="6" fill="#1a242c"/><g stroke="#1a242c" stroke-width="4"><path d="M60 20v9M60 45v9M43 37h9M68 37h9"/></g>',
    oil: '<path d="M38 20H70L84 32V64Q84 68 80 68H40Q36 68 36 64V24Z" fill="#eda63b"/><rect x="44" y="8" width="16" height="12" rx="2" fill="#16202a"/><rect x="42" y="36" width="36" height="22" rx="2" fill="#fff"/><path d="M60 39Q68 49 60 55Q52 49 60 39Z" fill="#c9782a"/>',
    pads: '<path d="M20 46Q24 18 56 16L58 32Q40 34 36 50Z" fill="#5d6a73"/><path d="M24 44Q29 23 54 21L55 29Q37 32 33 47Z" fill="#c9782a"/><path d="M100 46Q96 18 64 16L62 32Q80 34 84 50Z" fill="#5d6a73"/><path d="M96 44Q91 23 66 21L65 29Q83 32 87 47Z" fill="#c9782a"/><rect x="42" y="50" width="36" height="14" rx="2" fill="#093655"/>',
    filter: '<rect x="38" y="14" width="44" height="50" rx="7" fill="#c8322b"/><rect x="38" y="28" width="44" height="18" fill="#fff"/><path d="M46 14v-4h28v4" fill="#5d6a73"/><path d="M46 52v8M54 52v8M62 52v8M70 52v8" stroke="#8f1f1a" stroke-width="3"/>',
    batt: '<rect x="22" y="22" width="76" height="42" rx="4" fill="#16202a"/><rect x="32" y="14" width="12" height="9" fill="#c8322b"/><rect x="76" y="14" width="12" height="9" fill="#8fa6b5"/><rect x="28" y="34" width="64" height="22" fill="#1fe3c0"/><path d="M62 35L52 47h8l-3 8 11-12h-8z" fill="#093655"/>',
    plug: '<g transform="rotate(-24 60 36)"><rect x="54" y="2" width="12" height="10" fill="#8fa6b5"/><rect x="51" y="12" width="18" height="22" rx="3" fill="#fff" stroke="#b8c6cf" stroke-width="2"/><rect x="46" y="34" width="28" height="11" fill="#5d6a73"/><rect x="52" y="45" width="16" height="16" fill="#b8c6cf"/><path d="M52 50h16M52 55h16" stroke="#5d6a73" stroke-width="2"/><path d="M60 61v5M66 61v9h-9" stroke="#16202a" stroke-width="3" fill="none"/></g>',
    bulb: '<path d="M30 36Q30 12 56 12Q80 12 80 36T56 60Q30 60 30 36Z" fill="#ffe3a0"/><path d="M40 36Q42 22 55 20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="78" y="22" width="16" height="28" rx="3" fill="#5d6a73"/><rect x="94" y="28" width="9" height="5" fill="#16202a"/><rect x="94" y="39" width="9" height="5" fill="#16202a"/>'
  });
  const card = (n, c, t) => `<rect x="24" y="10" width="72" height="52" rx="7" fill="${c}"/><path d="M24 24H96V32H24Z" fill="#fff" opacity=".25"/><text x="60" y="54" text-anchor="middle" font-family="Yaldevi" font-weight="700" font-size="24" fill="${t}">${n}</text>`;
  Object.assign(art, { g1: card('30', '#1fe3c0', '#062840'), g3: card('90', '#0b7f8f', '#fff'), g12: card('365', '#093655', '#fff'), stu: card('30', '#eda63b', '#062840'), duo: card('x2', '#c8322b', '#fff'), day1: card('1', '#ccd7dd', '#062840') });

  const vatIn = t => t - t / (1 + RATE.vat), rs = v => 'Rs. ' + n0(v), cnt = (v, one, many) => v + ' ' + (v === 1 ? one : many);
  // One till, four businesses. item: [picture, English, Sinhala, price, cost, in stock (null = not counted), amount used]
  const shops = {
    bakery: {
      name: 'Sample Bakery', no: 'Bill ', print: 'Print bill', empty: 'Tap an item to start a bill', none: 'No open bill', vat: true, cart: { 0: 2, 1: 1, 5: 2 },
      day: { sales: 10280, cost: 3615, used: 41.3, no: 418 },
      menu: [['fish', 'Fish bun', 'මාළු පාන්', 120, 46, 38, .055], ['croc', 'Kimbula banis', 'කිඹුලා බනිස්', 100, 31, 26, .06], ['seeni', 'Seeni sambol bun', 'සීනි සම්බල් බනිස්', 110, 40, 31, .06], ['roll', 'Fish roll', 'මාළු රෝල්ස්', 130, 52, 44, .04], ['cake', 'Butter cake', 'බටර් කේක්', 150, 61, 18, .03], ['tea', 'Milk tea', 'කිරි තේ', 100, 34, null, 0]],
      books: (d, t) => [['Flour in the store', n2(d.used - t.used) + ' kg', '− ' + n0(t.used * 1000) + ' g, by recipe'], ['Cash drawer', rs(5000 + d.sales + t.tot), '+ ' + rs(t.tot) + ' from this bill'], ['VAT to pay', rs(vatIn(d.sales + t.tot)), '+ Rs. ' + n2(vatIn(t.tot)) + ' from this bill'], ['Gross profit today', rs((d.sales + t.tot) / (1 + RATE.vat) - d.cost - t.cost), '+ ' + rs(t.tot / (1 + RATE.vat) - t.cost) + ' from this bill']]
    },
    fleet: {
      name: 'Sample Transport', no: 'Trip ', sub: 'Lorry 1, Colombo to Kandy and back, 236 km', print: 'Close trip', empty: 'Tap a cost to start the next trip', none: 'No open trip', cart: { 0: 3, 1: 1, 2: 1 },
      day: { sales: 21400, cost: 0, used: 112, no: 1207 },
      menu: [['fuel', 'Diesel, 10 L', 'ඩීසල්', 3000, 0, null, 10], ['toll', 'Highway toll', 'අධිවේගී ගාස්තු', 700, 0, null, 0], ['batta', 'Driver batta', 'බටා', 2500, 0, null, 0], ['park', 'Parking', 'රථ ගාල් ගාස්තු', 300, 0, null, 0], ['tyre', 'Tyre repair', 'ටයර්', 1500, 0, null, 0], ['oil', 'Engine oil', 'එන්ජින් ඔයිල්', 4800, 0, null, 0]],
      books: (d, t) => [['Diesel used today', n0(d.used + t.used) + ' L', t.used ? '+ ' + t.used + ' L, ' + (236 / t.used).toFixed(1) + ' km a litre' : 'No fuel on this trip yet'], ['Trip costs today', rs(d.sales + t.tot), '+ ' + rs(t.tot) + ' from this trip'], ['Cost per km, this trip', 'Rs. ' + n2(t.tot / 236), 'Over 236 km'], ['Left from this trip', rs(28000 - t.tot), 'After Rs. 28,000 freight charge']]
    },
    parts: {
      name: 'Sample Auto Parts', no: 'Bill ', print: 'Print bill', empty: 'Tap a part to start a bill', none: 'No open bill', vat: true, cart: { 0: 1, 5: 1, 1: 1 },
      day: { sales: 48900, cost: 30300, used: 0, no: 2954 },
      menu: [['pads', 'Brake pads', 'බ්‍රේක් පෑඩ්', 6800, 4100, 7, 0], ['filter', 'Oil filter', 'ඔයිල් ෆිල්ටර්', 1450, 780, 14, 0], ['batt', 'Battery', 'බැටරිය', 28500, 21000, 5, 0], ['plug', 'Spark plug', 'ස්පාර්ක් ප්ලග්', 950, 520, 32, 0], ['bulb', 'Headlamp bulb', 'හෙඩ්ලයිට් බල්බ්', 1200, 610, 12, 0], ['oil', 'Engine oil, 4 L', 'එන්ජින් ඔයිල්', 9800, 7300, 11, 0]],
      books: (d, t) => { const low = t.left.filter(x => x[1] < 5); return [['Cash drawer', rs(5000 + d.sales + t.tot), '+ ' + rs(t.tot) + ' from this bill'], ['VAT to pay', rs(vatIn(d.sales + t.tot)), '+ Rs. ' + n2(vatIn(t.tot)) + ' from this bill'], ['Gross profit today', rs((d.sales + t.tot) / (1 + RATE.vat) - d.cost / (1 + RATE.vat) - t.cost / (1 + RATE.vat)), '+ ' + rs((t.tot - t.cost) / (1 + RATE.vat)) + ' from this bill'], ['To reorder', cnt(low.length, 'part', 'parts'), low.length ? low.map(x => x[0] + ', ' + x[1] + ' left').join('; ') : 'Sell a battery and watch']]; }
    },
    gym: {
      name: 'Sample Fitness', no: 'Invoice ', print: 'Print invoice', empty: 'Tap a plan to start an invoice', none: 'No open invoice', cart: { 0: 1, 5: 1 },
      day: { sales: 23500, cost: 0, used: 0, no: 731, members: 214, inside: 22 },
      menu: [['g1', 'Monthly', 'මාසික', 5000, 0, null, 0], ['g3', 'Three months', 'මාස තුනක්', 13500, 0, null, 0], ['g12', 'Annual', 'වාර්ෂික', 48000, 0, null, 0], ['stu', 'Student, monthly', 'ශිෂ්‍ය', 3500, 0, null, 0], ['duo', 'Couple, monthly', 'යුවල', 8500, 0, null, 0], ['day1', 'Day pass', 'දිනක්', 800, 0, null, 0]],
      books: (d, t) => { const day = t.cart[5] || 0, m = t.count - day + (t.cart[4] || 0); return [['Active members', n0(d.members + m), m ? '+ ' + cnt(m, 'member', 'members') + ' on this invoice' : 'No plan on this invoice'], ['Collected today', rs(d.sales + t.tot), '+ ' + rs(t.tot) + ' from this invoice'], ['Checked in today', n0(d.inside + day), day ? '+ ' + cnt(day, 'day pass', 'day passes') : 'Members and day passes'], ['Due this week', rs(27000), '5 members to remind']]; },
      close: (d, t) => { const day = t.cart[5] || 0; d.members += t.count - day + (t.cart[4] || 0); d.inside += day; }
    }
  };
  tools.till = el => {
    const S = shops[el.dataset.shop || 'bakery'], { menu } = S, cart = { ...S.cart }, day = { ...S.day };
    const stock = menu.map(m => m[5]), books = $('[data-books]', el.closest('section, .page-hero') || document);
    el.innerHTML = `<div class="device"><div class="keys">${menu.map((m, i) => `<button type="button" class="key" data-i="${i}" aria-label="Add ${m[1]}, ${rs(m[3])}"><svg viewBox="0 0 120 72" aria-hidden="true">${art[m[0]]}</svg><b>${m[1]}</b><span lang="si">${m[2]}</span><em>${rs(m[3])} <i></i></em></button>`).join('')}</div>
      <div class="tbar"><b aria-live="polite"></b><button type="button" class="ghost">Clear</button><button type="button" class="print">${S.print}</button></div></div><div class="bill paper"></div>`;
    const bill = $('.bill', el), sum = f => Object.entries(cart).reduce((a, [i, q]) => a + q * f(menu[i]), 0);
    const totals = () => ({ tot: sum(m => m[3]), cost: sum(m => m[4]), used: sum(m => m[6]), count: sum(() => 1), cart, left: menu.map((m, i) => [m[1], stock[i] - (cart[i] || 0)]) });
    const draw = last => {
      const t = totals();
      $$('.key i', el).forEach((s, i) => { s.textContent = stock[i] == null ? '' : t.left[i][1] + ' left'; });
      $('.tbar b', el).textContent = rs(t.tot);
      bill.innerHTML = `<strong class="th">${S.name}</strong><p class="c">${S.no}${day.no}${S.sub ? '<br>' + S.sub : ''}</p><table>${Object.entries(cart).map(([i, q]) => `<tr class="${i == last ? 'fresh' : ''}"><td>${q} × ${menu[i][1]}<small lang="si">${menu[i][2]}</small></td><td class="r">${n0(q * menu[i][3])}</td></tr>`).join('') || `<tr><td class="c">${S.empty}</td></tr>`}
        ${S.vat ? `<tr class="sum"><td>VAT included</td><td class="r">${n2(vatIn(t.tot))}</td></tr>` : ''}<tr class="big${S.vat ? '' : ' sum'}"><td>Total <span lang="si">එකතුව</span></td><td class="r">${n0(t.tot)}</td></tr></table>`;
      if (books) books.innerHTML = S.books(day, t).map(b => `<div><dt>${b[0]}</dt><dd class="${last != null ? 'pop' : ''}">${b[1]}</dd><dd>${t.tot ? b[2] : S.none}</dd></div>`).join('');
    };
    el.addEventListener('click', e => {
      const k = e.target.closest('.key');
      if (k) { const i = +k.dataset.i; if (stock[i] != null && stock[i] - (cart[i] || 0) <= 0) return; cart[i] = (cart[i] || 0) + 1; draw(i); }
      else if (e.target.closest('.ghost')) { for (const i in cart) delete cart[i]; draw(); }
      else if (e.target.closest('.print') && Object.keys(cart).length) {
        const t = totals(); S.close?.(day, t);
        day.sales += t.tot; day.cost += t.cost; day.used += S === shops.bakery ? -t.used : t.used; day.no++;
        for (const i in cart) { if (stock[i] != null) stock[i] -= cart[i]; delete cart[i]; }
        draw(); bill.classList.remove('go'); void bill.offsetWidth; bill.classList.add('go');
      }
    });
    draw();
  };

  /* ── Fuel check: which vehicle is using too much ── */
  tools.thirst = el => {
    const rows = [['Lorry 1', 236, 30, 7.8], ['Lorry 2', 198, 38, 7.6], ['Van 3', 142, 13, 11]], PRICE = 300;
    const draw = () => {
      const over = rows.map(r => r[2] - r[1] / r[3]), bad = rows.map((r, i) => [r[0], over[i]]).filter(x => x[1] > 3);
      el.innerHTML = `<div class="tool-card"><strong class="th">Today's fuel check</strong><p>Tap to change the litres at the pump.</p><table><thead><tr><th>Vehicle</th><th class="wide">Km today</th><th>Litres</th><th>Km a litre</th><th>Rated</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${r[0]}</td><td class="wide">${r[1]}</td><td><span class="step-btns"><button type="button" data-i="${i}" data-d="-1" aria-label="${r[0]}, one litre less">−</button><output>${r[2]}</output><button type="button" data-i="${i}" data-d="1" aria-label="${r[0]}, one litre more">+</button></span></td><td class="${over[i] > 3 ? 'bad' : 'ok'}">${(r[1] / r[2]).toFixed(1)}</td><td>${r[3].toFixed(1)}</td></tr>`).join('')}</tbody></table><p class="verdict">${bad.length ? bad.map(b => `<b>${b[0]} used ${n0(b[1])} litres too many.</b> That is ${rs(Math.round(b[1]) * PRICE)} to check today.`).join(' ') : '<b>Every fill matches the rated figure.</b>'}</p></div>`;
    };
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { i, d } = b.dataset; rows[i][2] = Math.max(1, rows[i][2] + +d); draw(); $(`button[data-i="${i}"][data-d="${d}"]`, el).focus({ preventScroll: true }); });
    draw();
  };

  /* ── FleetX: eight fleet problems, each with a small working sample ── */
  const sample = (t, p, body, v, stop) => `<div class="tool-card"><strong class="th">${t}</strong><p>${p}</p>${body}<div class="verdict${stop ? ' stop' : ''}" role="status">${v}</div></div>`;
  // Redraw after a tap and put focus back on the same control.
  const tap = (el, draw, act) => { el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; act(k); draw(); ($(`[data-k="${k}"]`, el) || $('button', el))?.focus({ preventScroll: true }); }); draw(); };

  tools.odo = el => {
    const o = [['148,456', 'An ordinary day', '+ 236 km'], ['184,456', 'Two digits swapped', '+ 36,236 km'], ['12', 'Meter was replaced', '+ 12 km']]; let at = 1;
    const say = ['<b>Saved.</b> 236 km since yesterday, which is normal for this lorry.', '<b>Please check this reading.</b> 36,236 km in one day is not possible. Did you mean 148,456?', '<b>New meter noted.</b> The lorry has still done 148,232 km in its life, so services and costs stay correct.'];
    tap(el, () => el.innerHTML = sample('Odometer, Lorry 1', 'Tap what the driver typed this evening.', `<div class="picks">${o.map((x, i) => `<button type="button" data-k="${i}" aria-pressed="${i === at}"><b>${x[0]}</b><span>${x[1]}</span></button>`).join('')}</div><table><thead><tr><th>Day</th><th>Reading</th><th>Change</th></tr></thead><tbody><tr><td>Monday</td><td>147,991</td><td>+ 214 km</td></tr><tr><td>Tuesday</td><td>148,220</td><td>+ 229 km</td></tr><tr><td><b>Today</b></td><td><b>${o[at][0]}</b></td><td class="${at === 1 ? 'bad' : 'ok'}">${o[at][2]}</td></tr></tbody></table>`, say[at], at === 1), k => at = +k);
  };

  tools.job = el => {
    const p = [['Brake lining', 'Your store', 12500], ['Grease', 'Your store', 900], ['Fitting labour', 'Outside garage', 4000], ['Drum skimming', 'Outside garage', 3500]], on = new Set([0, 1, 2]), before = 186400;
    const sum = w => p.reduce((a, x, i) => a + (on.has(i) && x[1] === w ? x[2] : 0), 0);
    tap(el, () => { const a = sum('Your store'), b = sum('Outside garage'); el.innerHTML = sample('Repair job 318, Lorry 2', 'Tap to add or remove work from this visit.', `<div class="picks">${p.map((x, i) => `<button type="button" data-k="${i}" aria-pressed="${on.has(i)}"><b>${x[0]}</b><span>${x[1]}, ${n0(x[2])}</span></button>`).join('')}</div><table><tbody><tr><td>Parts from your store</td><td>${n0(a)}</td></tr><tr><td>Outside service bills</td><td>${n0(b)}</td></tr><tr><td><b>This repair job</b></td><td><b>${rs(a + b)}</b></td></tr></tbody></table>`, `<b>Lorry 2 has cost ${rs(before + a + b)} in repairs this year.</b> Every job is behind that number.`); }, k => on.has(+k) ? on.delete(+k) : on.add(+k));
  };

  tools.service = el => {
    const r = [['Van 3', 5000, 62140, 62000], ['Bus 4', 10000, 209870, 210000], ['Lorry 1', 5000, 148456, 151200]]; let done = '';
    tap(el, () => { const late = r.filter(x => x[2] > x[3]); el.innerHTML = sample('Services', 'Tap to close a service once it is done.', `<table><thead><tr><th>Vehicle</th><th class="wide">Every</th><th>Now at</th><th>Due at</th><th>Service</th></tr></thead><tbody>${r.map((x, i) => `<tr><td>${x[0]}</td><td class="wide">${n0(x[1])} km</td><td>${n0(x[2])}</td><td class="${x[2] > x[3] ? 'bad' : ''}">${n0(x[3])}</td><td>${x[3] - x[2] < 1000 ? `<button type="button" class="send" data-k="${i}" aria-label="Close the service for ${x[0]}">Close</button>` : '<span class="ok">Set</span>'}</td></tr>`).join('')}</tbody></table>`, done || `<b>${late[0][0]} is ${n0(late[0][2] - late[0][3])} km late.</b> The interval comes from the vehicle model.`); }, k => { const x = r[k]; x[3] = x[2] + x[1]; done = `<b>Closed.</b> The next service for ${x[0]} is set for ${n0(x[3])} km.`; });
  };

  tools.papers = el => {
    const r = [['Lorry 1', 'Revenue licence', 9], ['Bus 4', 'Insurance', 24], ['Van 3', 'Insurance', 61], ['Lorry 2', 'Revenue licence', 118]]; let done = '';
    tap(el, () => el.innerHTML = sample('What is due next', 'Tap to record a renewal.', `<table><thead><tr><th>Vehicle</th><th>Document</th><th>Days left</th><th>Renewal</th></tr></thead><tbody>${r.map((x, i) => `<tr><td>${x[0]}</td><td>${x[1]}</td><td class="${x[2] < 14 ? 'bad' : ''}">${x[2]}</td><td>${x[2] < 100 ? `<button type="button" class="send" data-k="${i}" aria-label="Renew ${x[1].toLowerCase()} for ${x[0]}">Renew</button>` : '<span class="ok">Fine</span>'}</td></tr>`).join('')}</tbody></table>`, done || '<b>Lorry 1 has nine days left.</b> Sort it out before it is stopped on the road.'), k => { const x = r[k]; x[2] += 365; done = `<b>${x[0]} is covered for another year.</b> The old ${x[1].toLowerCase()} stays in its history.`; });
  };

  tools.tyres = el => {
    const y = [['Front left', 'TY-0412', 31200, 68000, 0, 24, 21], ['Front right', 'TY-0413', 31200, 68000, 0, 24, 73], ['Rear left outer', 'TY-0288', 74800, 91000, 1, 68, 9], ['Rear left inner', 'TY-0291', 74800, 91000, 1, 68, 27], ['Rear right inner', 'TY-0455', 9400, 68000, 0, 68, 67], ['Rear right outer', 'TY-0302', 88100, 114000, 2, 68, 85]]; let at = 2;
    tap(el, () => { const x = y[at]; el.innerHTML = sample('Tyres on Lorry 2', 'Tap a tyre.', `<div class="rig"><div class="rig-map"><svg viewBox="0 0 200 330" aria-hidden="true"><path d="M52 26Q56 10 100 10T148 26V92H52Z" fill="#eda63b"/><path d="M60 34Q100 22 140 34L136 54H64Z" fill="#0d3a4c"/><path d="M92 92h16v14H92z" fill="#142433"/><path d="M42 104H158V320H42Z" fill="#f6f3ea" stroke="#c9d6dc" stroke-width="3"/><path d="M42 142H158M42 180H158M42 218H158M42 256H158" stroke="#dfe6e9" stroke-width="3"/></svg>${y.map((t, i) => `<button type="button" data-k="${i}" aria-pressed="${i === at}" aria-label="${t[0]}" style="top:${t[5]}%;left:${t[6]}%"></button>`).join('')}</div><table><tbody><tr><td>Position</td><td><b>${x[0]}</b></td></tr><tr><td>Serial</td><td>${x[1]}</td></tr><tr><td>Has done</td><td>${n0(x[2])} km</td></tr><tr><td>Has cost</td><td>${rs(x[3])}</td></tr><tr><td>Retreads</td><td>${x[4] || 'None'}</td></tr></tbody></table></div>`, x[2] < 10000 ? `<b>${x[1]} was fitted recently.</b> If this serial turns up on another vehicle, you will know.` : `<b>Rs. ${n2(x[3] / x[2])} a kilometre so far.</b> Compare it before you buy the next one.`); }, k => at = +k);
  };

  tools.tripbill = el => {
    el.innerHTML = sample('Trip 1207, Colombo to Kandy', 'Choose a customer and move the diesel price.', '<div class="ctrl two"><label class="field" for="tbc">Customer<select id="tbc"><option value="1">Sample Mills, fuel-linked</option><option value="0">Sample Stores, fixed</option></select></label><label class="field" for="tbp"><span>Diesel, <output></output> a litre</span><input type="range" id="tbp" min="240" max="400" step="5" value="320"></label></div><table></table>', '');
    const draw = () => {
      const link = $('#tbc', el).value === '1', p = +$('#tbp', el).value, base = link ? 28000 : 27500, add = link ? Math.round(base * .4 * (p - 300) / 300) : 0;
      $('output', el).textContent = rs(p);
      $('table', el).innerHTML = `<tbody><tr><td>${link ? 'Agreed rate, diesel at Rs. 300' : 'Agreed rate for this route'}</td><td>${n0(base)}</td></tr>${link ? `<tr><td>Fuel price change</td><td>${add < 0 ? '− ' : ''}${n0(Math.abs(add))}</td></tr>` : ''}<tr><td><b>Sales order</b></td><td><b>${rs(base + add)}</b></td></tr></tbody>`;
      $('.verdict', el).innerHTML = link ? '<b>The order follows the fuel price.</b> 40% of this sample rate moves with diesel.' : '<b>This customer pays a fixed rate.</b> FleetX remembers who is on which.';
    };
    el.addEventListener('input', draw); draw();
  };

  tools.handover = el => {
    const c = [['Lights and horn', 1], ['Tyres and jack', 1], ['Left door', 0], ['Seats and floor', 1]], who = ['Ruwan', 'Nuwan'], sig = [true, false];
    tap(el, () => { const bad = c.filter(x => !x[1]).map(x => x[0].toLowerCase()); el.innerHTML = sample('Handover, Bus 4', 'Tap to mark damage, then sign for both drivers.', `<div class="picks">${c.map((x, i) => `<button type="button" data-k="${i}" aria-pressed="${!x[1]}"><b>${x[0]}</b><span class="${x[1] ? 'ok' : 'bad'}">${x[1] ? 'Good' : 'Damaged'}</span></button>`).join('')}</div><div class="signs">${who.map((w, i) => `<button type="button" data-k="s${i}" aria-pressed="${sig[i]}"><span>${i ? 'Taking over' : 'Handing over'}</span>${sig[i] ? `<i>${w}</i>` : `<b>${w}, sign here</b>`}</button>`).join('')}</div>`, sig[0] && sig[1] ? `<b>Nuwan has Bus 4 from 5.40 am.</b> ${bad.length ? 'Both drivers agree the damage was there before: ' + bad.join(', ') + '.' : 'Both drivers agree it left in good condition.'}` : '<b>Waiting for a signature.</b> The bus is still in the other driver’s name.'); }, k => { if (k[0] === 's') sig[k[1]] = !sig[k[1]]; else { c[k][1] ^= 1; sig[0] = sig[1] = false; } });
  };

  // The list of problems: one open at a time.
  for (const box of $$('.probs')) box.addEventListener('click', e => {
    const b = e.target.closest('h3 button'); if (!b) return;
    const y = b.getBoundingClientRect().top;
    $$('.prob', box).forEach(p => { const on = p.contains(b); p.classList.toggle('on', on); $('h3 button', p).setAttribute('aria-expanded', on); });
    scrollBy({ top: b.getBoundingClientRect().top - y, behavior: 'instant' });   // keep the tapped line where the thumb is
  });

  /* ── Part finder: vehicle + part → stock in every branch, and what else fits ── */
  tools.finder = el => {
    const cars = ['Toyota Axio', 'Suzuki Alto', 'Bajaj three-wheeler', 'Isuzu Elf lorry'], kinds = ['Brake pads', 'Oil filter', 'Air filter', 'Clutch plate'], base = [6800, 1450, 2600, 14500], size = [1, .8, .45, 1.7];
    const stock = [[[6, 2, 4], [0, 3, 1], [9, 5, 0], [2, 0, 1]], [[4, 6, 2], [12, 8, 5], [0, 2, 0], [1, 1, 3]], [[18, 9, 12], [24, 10, 16], [7, 0, 5], [0, 4, 2]], [[0, 1, 3], [5, 2, 0], [3, 3, 1], [1, 0, 0]]];
    el.innerHTML = `<div class="tool-card"><strong class="th">Find the part</strong><p>Choose a vehicle and a part, as your counter staff would.</p><div class="ctrl two"><label class="field" for="pv">Vehicle<select id="pv">${cars.map((c, i) => `<option value="${i}">${c}</option>`).join('')}</select></label><label class="field" for="pk">Part<select id="pk">${kinds.map((c, i) => `<option value="${i}">${c}</option>`).join('')}</select></label></div><div class="hit"></div><p class="verdict" aria-live="polite"></p></div>`;
    const draw = () => {
      const v = +$('#pv', el).value, k = +$('#pk', el).value, s = stock[v][k], alt = s.map((x, i) => (x * 2 + i + k + 1) % 7), price = Math.round(base[k] * size[v] / 50) * 50, ap = Math.round(price * .64 / 50) * 50, code = ['BP', 'OF', 'AF', 'CP'][k] + '-' + (1040 + v * 100 + k * 7);
      const row = (n, c, p, q) => `<tr><td>${n}<small>${c}</small></td>${q.map(x => `<td class="${x ? '' : 'bad'}">${x}</td>`).join('')}<td><b>${n0(p)}</b></td></tr>`;
      $('.hit', el).innerHTML = `<table><thead><tr><th>Fits the ${cars[v]}</th><th>Here</th><th>Kandy</th><th>Galle</th><th>Rs.</th></tr></thead><tbody>${row('Genuine', code + ', shelf ' + 'ABCD'[k] + (v * 6 + 4), price, s)}${row('Alternative', code + 'A, shelf ' + 'ABCD'[k] + (v * 6 + 5), ap, alt)}</tbody></table>`;
      const b = s[1] >= s[2] ? 1 : 2;
      $('.verdict', el).innerHTML = s[0] ? `<b>${cnt(s[0], 'genuine piece', 'genuine pieces')} on the shelf.</b> Bill it, or offer the alternative at ${rs(ap)}.` : `<b>None here, but ${['', 'Kandy', 'Galle'][b]} has ${s[b]}.</b> ${alt[0] ? 'Transfer it, or sell the alternative now.' : 'Raise the transfer before the customer leaves.'}`;
    };
    el.addEventListener('change', draw); draw();
  };

  /* ── Gym check-in ── */
  tools.gate = el => {
    const m = [['Nimali', 'Monthly', 18, '#c8322b', '#8a5a3b'], ['Kasun', 'Annual', 141, '#0b7f8f', '#6e452c'], ['Dinesh', 'Monthly', -3, '#eda63b', '#7a4a2e'], ['Fathima', 'Student', 2, '#093655', '#a06a45']]; let inside = 31, taken = 0, at = 0; const seen = new Set([0]);
    const face = x => `<svg viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" fill="#dff3f4"/><path d="M12 80Q14 56 40 56T68 80Z" fill="${x[3]}"/><rect x="34" y="46" width="12" height="14" fill="${x[4]}"/><circle cx="40" cy="36" r="17" fill="${x[4]}"/><path d="${x[0] === 'Fathima' ? 'M20 60Q14 14 40 14T60 60Q54 58 55 38Q52 24 40 24T25 38Q26 58 20 60Z' : x[0] === 'Nimali' ? 'M21 52Q14 14 40 15T59 52L55 40Q56 28 42 27Q28 28 25 40Z' : 'M22 34Q20 16 40 16T58 34Q50 24 38 26Q26 27 22 34Z'}" fill="${x[0] === 'Fathima' ? '#0b7f8f' : '#1d1512'}"/></svg>`;
    const draw = () => {
      const x = m[at], ok = x[2] >= 0;
      el.innerHTML = `<div class="tool-card"><strong class="th">At the front desk</strong><p>Tap a member as they walk in.</p><div class="faces">${m.map((y, i) => `<button type="button" data-i="${i}" aria-pressed="${i === at}">${face(y)}<b>${y[0]}</b><span>${y[1]}</span></button>`).join('')}</div><div class="verdict ${ok ? '' : 'stop'}" role="status">${ok ? `<b>Welcome, ${x[0]}.</b> Checked in. ${x[2] < 7 ? 'The plan ends in ' + cnt(x[2], 'day', 'days') + ', so a reminder is due.' : x[2] + ' days left on the plan.'}` : `<b>${x[0]}'s plan ended ${-x[2]} days ago.</b> Your staff see it before the workout starts.<br><button type="button" class="renew">Take Rs. 5,000 and renew</button>`}</div><div class="two-nums"><p><b>${inside}</b> inside now</p><p><b>${rs(taken)}</b> collected just now</p></div></div>`;
    };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.className === 'renew') { m[at][2] = 30; taken += 5000; if (!seen.has(at)) { seen.add(at); inside++; } }
      else { at = +b.dataset.i; if (m[at][2] >= 0 && !seen.has(at)) { seen.add(at); inside++; } }
      draw(); $(`[data-i="${at}"]`, el).focus({ preventScroll: true });
    });
    draw();
  };

  /* ── Gym renewals ── */
  tools.renew = el => {
    const m = [['Fathima', 'Student', 'Thursday', 3500], ['Ruwan', 'Monthly', 'Friday', 5000], ['Ishara', 'Monthly', 'Friday', 5000], ['Pradeep', 'Monthly', 'Saturday', 5000], ['Sanduni and Amal', 'Couple', 'Sunday', 8500]], sent = new Set([0]);
    const draw = () => {
      const left = m.reduce((a, x, i) => a + (sent.has(i) ? 0 : x[3]), 0), all = m.reduce((a, x) => a + x[3], 0);
      el.innerHTML = `<div class="tool-card"><strong class="th">Plans ending this week</strong><p>${rs(all)} in renewals. Tap to send a reminder.</p><table><thead><tr><th>Member</th><th class="wide">Plan</th><th>Ends</th><th>Rs.</th><th>Reminder</th></tr></thead><tbody>${m.map((x, i) => `<tr><td>${x[0]}</td><td class="wide">${x[1]}</td><td>${x[2]}</td><td>${n0(x[3])}</td><td>${sent.has(i) ? '<span class="ok">Sent</span>' : `<button type="button" class="send" data-i="${i}" aria-label="Send ${x[0]} a reminder">Send</button>`}</td></tr>`).join('')}</tbody></table><p class="verdict" aria-live="polite" tabindex="-1">${left ? `<b>${rs(left)} still to chase.</b> Or let the reminders go out on their own.` : '<b>Everyone has been reminded.</b> You did not make one phone call.'}</p></div>`;
    };
    el.addEventListener('click', e => { const b = e.target.closest('.send'); if (!b) return; sent.add(+b.dataset.i); draw(); ($('.send', el) || $('.verdict', el)).focus({ preventScroll: true }); });
    draw();
  };

  /* ── Salary slip ── */
  tools.payslip = el => {
    const full = el.dataset.full != null, id = 'ps';
    el.innerHTML = `<div class="slip paper"><div class="ctrl ${full ? 'two' : ''}">
      <label class="field" for="${id}b">Basic salary (LKR a month)<input type="number" id="${id}b" min="0" max="5000000" step="1000" value="185000" inputmode="numeric"></label>
      ${full ? `<label class="field" for="${id}a">Allowances outside EPF<input type="number" id="${id}a" min="0" max="5000000" step="1000" value="20000" inputmode="numeric"></label>` : `<input type="range" id="${id}r" min="30000" max="600000" step="5000" value="185000" aria-label="Basic salary">`}</div>
      <div class="slip-top"><div><strong class="th">Salary slip</strong><p lang="si">වැටුප් පත්‍රිකාව</p></div><p class="r">Sample employee<br>Monthly</p></div><table></table></div>`;
    const b = $('#psb', el), a = $('#psa', el), r = $('#psr', el), t = $('table', el);
    const row = (l, s, v, c = '') => `<tr class="${c}"><td>${l}${s ? `<small>${s}</small>` : ''}</td><td class="r">${v}</td></tr>`;
    const draw = () => {
      const basic = num(b, 5e6), all = a ? num(a, 5e6) : 0, epf = basic * RATE.epfEmp, tax = apit(basic + all);
      t.innerHTML = row('Basic salary', '', n2(basic)) + (a ? row('Allowances', '', n2(all)) : '') + row('EPF, employee', '8% of basic', '− ' + n2(epf)) +
        row('APIT', basic + all > RATE.apitFree ? 'On earnings above Rs. 150,000' : 'Below the Rs. 150,000 monthly relief', tax ? '− ' + n2(tax) : '0.00') +
        row('Net salary', '', n2(basic + all - epf - tax), 'net') + row('EPF, employer 12%', '', n2(basic * RATE.epfCo), 'sub') + row('ETF, employer 3%', '', n2(basic * RATE.etf), 'sub') +
        row('Total cost to the company', '', n2(basic * (1 + RATE.epfCo + RATE.etf) + all), 'sub');
    };
    el.addEventListener('input', e => { if (e.target === r) b.value = r.value; else if (r) r.value = b.value; draw(); });
    draw();
  };

  /* ── Tax invoice ── */
  tools.invoice = el => {
    el.innerHTML = `<div class="slip paper"><div class="ctrl two"><label class="field" for="iv">Value before tax (LKR)<input type="number" id="iv" min="0" step="1000" value="250000" inputmode="numeric"></label>
      <label class="field" for="is">SSCL<select id="is"><option value="1">Show on the invoice</option><option value="0">Absorb, do not show</option></select></label></div>
      <div class="slip-top"><div><strong class="th">Tax invoice</strong><p>TIN printed for both parties</p></div><p class="r">Sample Company<br>LKR</p></div><table></table></div>`;
    const v = $('#iv', el), s = $('#is', el);
    const draw = () => {
      const val = num(v), on = s.value === '1', levy = val * RATE.sscl, base = val + (on ? levy : 0), vat = base * RATE.vat;
      $('table', el).innerHTML = [['Consulting services', '', n2(val)], ...(on ? [['SSCL', '2.5%, charged before VAT', n2(levy)]] : []), ['VAT', '18% of Rs. ' + n2(base), n2(vat)]].map(x => `<tr><td>${x[0]}${x[1] ? `<small>${x[1]}</small>` : ''}</td><td class="r">${x[2]}</td></tr>`).join('') +
        `<tr class="net"><td>Total</td><td class="r">${n2(base + vat)}</td></tr><tr class="sub"><td>Posts to VAT Output (Payable)</td><td class="r">${n2(vat)}</td></tr><tr class="sub"><td>${on ? 'Posts to SSCL Payable' : 'SSCL you absorb as an expense'}</td><td class="r">${n2(levy)}</td></tr>`;
    };
    el.addEventListener('input', draw); draw();
  };

  /* ── W-Tally: opening + production − sales − wastage = expected closing ── */
  tools.tally = el => {
    const shop = el.dataset.set === 'parts', short0 = shop ? 'Missing tonight:' : 'Short tonight:', end = shop ? 'You find out today, not at the yearly count.' : 'The owner sees it before the shutters close.';
    const rows = shop ? [['Brake pads', 9, 20, 7, 1, 21], ['Battery', 5, 4, 3, 0, 5], ['Oil filter', 14, 50, 22, 0, 42], ['Spark plug', 32, 0, 12, 0, 20]] : [['Fish bun', 12, 120, 104, 3, 25], ['Kimbula banis', 8, 90, 81, 2, 11], ['Fish roll', 15, 100, 92, 4, 19], ['Butter cake', 6, 40, 33, 1, 12]];
    el.innerHTML = `<div class="tool-card"><strong class="th">${shop ? "Tonight's shelf count" : "W-Tally, tonight's count"}</strong><p>Change the counted figure to see what goes missing.</p><table><thead><tr><th>Item</th><th class="wide">Open</th><th class="wide">${shop ? "In" : "Made"}</th><th class="wide">Sold</th><th class="wide">${shop ? "Damaged" : "Waste"}</th><th>Expected</th><th>Counted</th><th>Diff</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${r[0]}</td>${r.slice(1, 5).map(x => `<td class="wide">${x}</td>`).join('')}<td>${r[1] + r[2] - r[3] - r[4]}</td><td><input type="number" id="tc${shop ? "p" : ""}${i}" inputmode="numeric" min="0" max="999" value="${r[5]}" aria-label="Counted ${r[0]}"></td><td></td></tr>`).join('')}</tbody></table><p class="verdict" aria-live="polite"></p></div>`;
    const draw = () => {
      const short = [];
      $$('tbody tr', el).forEach((tr, i) => {
        const r = rows[i], d = num($('input', tr), 999) - (r[1] + r[2] - r[3] - r[4]), c = tr.lastElementChild;
        c.textContent = d > 0 ? '+' + d : d < 0 ? '−' + -d : '0'; c.className = d < 0 ? 'bad' : 'ok';
        if (d < 0) short.push(-d + ' ' + r[0].toLowerCase());
      });
      $('.verdict', el).innerHTML = short.length ? `<b>${short0}</b> ${short.join(', ')}. ${end}` : '<b>Everything balances.</b> Nothing to chase tonight.';
    };
    el.addEventListener('input', draw); draw();
  };

  /* ── Fleet cost per kilometre ── */
  tools.fleet = el => {
    const f = [['km', 'Distance (km)', 3200], ['l', 'Fuel (litres)', 410], ['p', 'Fuel price (Rs. a litre)', 300], ['m', 'Repairs and tyres (Rs.)', 38000], ['i', 'Insurance and licence (Rs.)', 14000], ['d', 'Driver (Rs.)', 85000]];
    const col = { Fuel: '#093655', Repairs: '#eda63b', Insurance: '#8fa6b5', Driver: '#1fe3c0' };
    el.innerHTML = `<div class="tool-card"><strong class="th">What one lorry costs you per km</strong><p>Put in last month's figures for one vehicle.</p><div class="odo"><b></b><span>per km</span></div><div class="stack-bar"></div><div class="keyline"></div><div class="ctrl two" style="margin:20px 0 0">${f.map(x => `<label class="field" for="f${x[0]}">${x[1]}<input type="number" id="f${x[0]}" min="0" value="${x[2]}" inputmode="decimal"></label>`).join('')}</div><p class="verdict" aria-live="polite"></p></div>`;
    const g = k => num($('#f' + k, el));
    const draw = () => {
      const c = { Fuel: g('l') * g('p'), Repairs: g('m'), Insurance: g('i'), Driver: g('d') }, tot = Object.values(c).reduce((a, b) => a + b, 0), km = g('km');
      $('.odo b', el).textContent = km ? 'Rs. ' + n2(tot / km) : 'Rs. –';
      $('.stack-bar', el).innerHTML = Object.entries(c).map(([k, v]) => `<i style="flex-basis:${tot ? v / tot * 100 : 0}%;background:${col[k]}"></i>`).join('');
      $('.keyline', el).innerHTML = Object.entries(c).map(([k, v]) => `<span><i style="background:${col[k]}"></i>${k} ${tot ? Math.round(v / tot * 100) : 0}%</span>`).join('');
      $('.verdict', el).innerHTML = km && g('l') ? `<b>${(km / g('l')).toFixed(1)} km a litre.</b> The system works this out at every fill and flags it when it drops.` : 'Enter distance and fuel to see km per litre.';
    };
    el.addEventListener('input', draw); draw();
  };

  /* ── Returnable bottles ── */
  tools.empties = el => {
    const rows = [['Lake View Hotel', 24, 40, 38], ['Sunil Stores', 11, 20, 14], ['Green Leaf Office', 6, 10, 10]], DEP = 1000;
    const st = (i, j, v) => `<span class="step-btns"><button type="button" data-i="${i}" data-j="${j}" data-d="-1" aria-label="One less">−</button><output>${v}</output><button type="button" data-i="${i}" data-j="${j}" data-d="1" aria-label="One more">+</button></span>`;
    el.innerHTML = '<div class="tool-card"></div>';
    const draw = () => {
      const out = rows.map(r => r[1] + r[2] - r[3]), tot = out.reduce((a, b) => a + b, 0);
      $('.tool-card', el).innerHTML = `<strong class="th">Today's route: Negombo 2</strong><p>19-litre bottles. Tap to change what the driver collected.</p><div style="overflow-x:auto"><table><thead><tr><th>Customer</th><th class="wide">Before</th><th>Full out</th><th>Empties back</th><th>Now holds</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${r[0]}</td><td class="wide">${r[1]}</td><td>${r[2]}</td><td>${st(i, 3, r[3])}</td><td><b>${out[i]}</b></td></tr>`).join('')}</tbody></table></div><p class="verdict"><b>${tot} bottles are with customers</b>, holding Rs. ${n0(tot * DEP)} in deposits at a sample Rs. ${n0(DEP)} each.</p>`;
    };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const { i, j, d } = b.dataset, r = rows[i]; r[j] = Math.max(0, Math.min(r[1] + r[2], r[j] + +d)); draw();
      $(`button[data-i="${i}"][data-d="${d}"]`, el).focus({ preventScroll: true });
    });
    draw();
  };

  $$('[data-tool]').forEach(el => tools[el.dataset.tool]?.(el));
}
