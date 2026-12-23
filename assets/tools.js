// Kodex working tools: till, salary slip, tax invoice, W-Tally, fleet cost, empties.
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
  // [picture, English, Sinhala, price incl. VAT, flour kg, ingredient cost, in stock]
  const menu = [
    ['fish', 'Fish bun', 'මාළු පාන්', 120, .055, 46, 38],
    ['croc', 'Kimbula banis', 'කිඹුලා බනිස්', 100, .06, 31, 26],
    ['seeni', 'Seeni sambol bun', 'සීනි සම්බල් බනිස්', 110, .06, 40, 31],
    ['roll', 'Fish roll', 'මාළු රෝල්ස්', 130, .04, 52, 44],
    ['cake', 'Butter cake', 'බටර් කේක්', 150, .03, 61, 18],
    ['tea', 'Milk tea', 'කිරි තේ', 100, 0, 34, 0]
  ];
  tools.till = el => {
    const cart = { 0: 2, 1: 1, 5: 2 }, day = { sales: 79350, cost: 27900, flour: 41.3, no: 418 }, FLOAT = 5000;
    const stock = menu.map(m => m[6]), books = $('[data-books]');
    el.innerHTML = `<div class="device"><div class="keys">${menu.map((m, i) => `<button type="button" class="key" data-i="${i}" aria-label="Add ${m[1]}, Rs. ${m[3]}"><svg viewBox="0 0 120 72" aria-hidden="true">${art[m[0]]}</svg><b>${m[1]}</b><span lang="si">${m[2]}</span><em>Rs. ${m[3]} <i></i></em></button>`).join('')}</div>
      <div class="tbar"><b aria-live="polite"></b><button type="button" class="ghost">Clear</button><button type="button" class="print">Print bill</button></div></div><div class="bill paper"></div>`;
    const bill = $('.bill', el);
    const sum = f => Object.entries(cart).reduce((a, [i, q]) => a + q * f(menu[i]), 0);
    const draw = last => {
      const tot = sum(m => m[3]), cost = sum(m => m[5]), flour = sum(m => m[4]), vat = t => t - t / (1 + RATE.vat);
      $$('.key i', el).forEach((s, i) => { const l = stock[i] - (cart[i] || 0); s.textContent = i == 5 ? '' : l + ' left'; });
      $('.tbar b', el).textContent = 'Rs. ' + n0(tot);
      bill.innerHTML = `<strong class="th">Sample Bakery</strong><p class="c">Bill ${day.no}</p><table>${Object.entries(cart).map(([i, q]) => `<tr class="${i == last ? 'fresh' : ''}"><td>${q} × ${menu[i][1]}<small lang="si">${menu[i][2]}</small></td><td class="r">${n0(q * menu[i][3])}</td></tr>`).join('') || '<tr><td class="c">Tap an item to start a bill</td></tr>'}
        <tr class="sum"><td>VAT included</td><td class="r">${n2(vat(tot))}</td></tr><tr class="big"><td>Total <span lang="si">එකතුව</span></td><td class="r">${n0(tot)}</td></tr></table>`;
      if (!books) return;
      const profit = (s, c) => s / (1 + RATE.vat) - c, now = tot ? '+ Rs. ' + n2(vat(tot)) + ' from this bill' : 'No open bill';
      books.innerHTML = [
        ['Flour in the store', n2(day.flour - flour) + ' kg', tot ? '− ' + n0(flour * 1000) + ' g, by recipe' : 'No open bill'],
        ['Cash drawer', 'Rs. ' + n0(FLOAT + day.sales + tot), tot ? '+ Rs. ' + n0(tot) + ' from this bill' : 'No open bill'],
        ['VAT to pay', 'Rs. ' + n0(vat(day.sales + tot)), now],
        ['Gross profit today', 'Rs. ' + n0(profit(day.sales + tot, day.cost + cost)), tot ? '+ Rs. ' + n0(profit(tot, cost)) + ' from this bill' : 'No open bill']
      ].map(b => `<div><dt>${b[0]}</dt><dd class="${last != null ? 'pop' : ''}">${b[1]}</dd><dd>${b[2]}</dd></div>`).join('');
    };
    el.addEventListener('click', e => {
      const k = e.target.closest('.key');
      if (k) { const i = +k.dataset.i; if (i !== 5 && stock[i] - (cart[i] || 0) <= 0) return; cart[i] = (cart[i] || 0) + 1; draw(i); }
      else if (e.target.closest('.ghost')) { for (const i in cart) delete cart[i]; draw(); }
      else if (e.target.closest('.print') && Object.keys(cart).length) {
        day.sales += sum(m => m[3]); day.cost += sum(m => m[5]); day.flour -= sum(m => m[4]); day.no++;
        for (const i in cart) { if (i != 5) stock[i] -= cart[i]; delete cart[i]; }
        draw(); bill.classList.remove('go'); void bill.offsetWidth; bill.classList.add('go');
      }
    });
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
    const rows = [['Fish bun', 12, 120, 104, 3, 25], ['Kimbula banis', 8, 90, 81, 2, 11], ['Fish roll', 15, 100, 92, 4, 19], ['Butter cake', 6, 40, 33, 1, 12]];
    el.innerHTML = `<div class="tool-card"><strong class="th">W-Tally, tonight's count</strong><p>Change the counted figure to see what goes missing.</p><table><thead><tr><th>Item</th><th class="wide">Open</th><th class="wide">Made</th><th class="wide">Sold</th><th class="wide">Waste</th><th>Expected</th><th>Counted</th><th>Diff</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${r[0]}</td>${r.slice(1, 5).map(x => `<td class="wide">${x}</td>`).join('')}<td>${r[1] + r[2] - r[3] - r[4]}</td><td><input type="number" id="tc${i}" inputmode="numeric" min="0" max="999" value="${r[5]}" aria-label="Counted ${r[0]}"></td><td></td></tr>`).join('')}</tbody></table><p class="verdict" aria-live="polite"></p></div>`;
    const draw = () => {
      const short = [];
      $$('tbody tr', el).forEach((tr, i) => {
        const r = rows[i], d = num($('input', tr), 999) - (r[1] + r[2] - r[3] - r[4]), c = tr.lastElementChild;
        c.textContent = d > 0 ? '+' + d : d < 0 ? '−' + -d : '0'; c.className = d < 0 ? 'bad' : 'ok';
        if (d < 0) short.push(-d + ' ' + r[0].toLowerCase());
      });
      $('.verdict', el).innerHTML = short.length ? '<b>Short tonight:</b> ' + short.join(', ') + '. The owner sees it before the shutters close.' : '<b>Everything balances.</b> Nothing to chase tonight.';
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
      $('.verdict', el).innerHTML = km && g('l') ? `<b>${(km / g('l')).toFixed(1)} km a litre.</b> The system works this out at every fill-up and warns you when it drops.` : 'Enter distance and fuel to see km per litre.';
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
