// The street through one working day. Time runs 4.5 to 22 (hours).
{
  const el = document.querySelector('.day');
  if (el) {
    const names = 's1 s2 s3 far near leaf leaf2 trunk wa wa2 wb wb2 wc wc2 roof roof2 shutter glass glass2 shop shop2 steel steel2 pave'.split(' ');
    const K = [ // hour, then one colour for each name
      [4.5, '06142b 0d2a4d 2b4a72 16335a 10294a 0c3040 09283a 1c2a3c 324a6b 263c5b 28456a 1f3857 2a4163 20344f 4a3550 3a2a43 1f5668 24405f ffd27a ffc766 ffd27a 5b7188 4a5f76 2a3e58'],
      [6.2, '17315f 7a4a78 ff9a5a 5a4573 3d3a63 2f5556 22444c 4a3a40 d9a183 a8767a 9a87a0 78688a b08d9a 866b84 a04a44 7a3640 1f6f78 ffcf7a 6b5a80 ffd58a ffdc9a 9a96a8 7f7b92 6a5f7a'],
      [9, '0a5788 1879a1 a9e0e6 7fb9c6 4f9a8c 2f8a55 1f6e45 7a5636 ffe7c2 e8c090 d6e9ec aecbd2 f6f3ea d5cfbf c8553a a13f2b 14907f 2f6a80 3b7c92 ffe2a6 f7cf86 aebcc6 93a3af b9b3a6'],
      [13, '075a92 1274a3 8fdcec 86c4d2 57a68c 35965a 21774a 80593a fff0d2 ecc898 e2f1f3 b8d3d9 ffffff dcd7ca d45d3f ab452f 14998a 2f7088 418aa2 ffe8b4 fad892 b6c4cd 9aaab5 c6c0b2'],
      [17, '284a86 9a5f7f ffb25e b98a86 7a7a6c 4b7a45 356238 6d4a32 ffcf94 d99a6a dcbf9e b3937f f1cfa4 c7a07f b8482f 8c3426 1f7d72 ffd98c 7a7f8a ffdb95 ffd085 b8a898 9a8b80 a8937f'],
      [18.8, '1a2453 5b3566 f2694a 4c3560 33305a 2a4a4e 1f3b44 3d2f3a a5727a 7c5468 6d6086 544a72 7e6a8c 5f4f76 7a3640 5c2a38 1d5a66 ffcf7a 4a4672 ffce7a ffd58a 7d7a92 65637e 54496a'],
      [22, '040f24 081f3e 1a3a62 102a4c 0c2140 0b2c3a 082433 18253a 2b4263 20334f 223c60 1a2f4d 24395a 1a2c47 422f4b 32243c 1b4d5e ffce73 1f3855 ffc766 ffd27a 52677d 43576c 223550']
    ].map(([h, c]) => [h, c.split(' ').map(x => [0, 2, 4].map(i => parseInt(x.substr(i, 2), 16)))]);
    const events = [
      [4.5, 'Baking starts', '120 fish buns go in the oven. 6.6 kg of flour leaves stock, by recipe.'],
      [7, 'Shutters up', 'Staff check in by fingerprint. Their hours are already in payroll.'],
      [8.5, 'The morning rush', 'Every bill updates stock, cash, VAT and profit as it prints.'],
      [11, 'The van goes out', '70 full bottles on board, 62 empties to collect, all on one dispatch note.'],
      [14, 'A supplier bill arrives', 'Someone photographs it. The purchase invoice is drafted, ready to check.'],
      [17, 'The owner asks', '"Which outlet wasted the most this week?" The answer comes from live data.'],
      [20, 'Shutters down', 'The count says four kimbula banis are missing. You know tonight, not next month.']
    ];
    const $ = s => el.querySelector(s), range = $('#hour'), play = $('.play'), clock = $('.clock'), title = $('.now b'), text = $('.now span'), sales = $('.sales');
    const ease = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
    let shown = -1, raf = 0, t = 9, painted = -1;
    const label = t => { let m = Math.round(t * 12) * 5, h = Math.floor(m / 60); m %= 60; return ((h + 11) % 12 + 1) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); };
    const set = x => {
      t = x; let i = K.findIndex(k => k[0] >= t); if (i < 1) i = 1;
      const [h0, a] = K[i - 1], [h1, b] = K[i], f = Math.min(1, Math.max(0, (t - h0) / (h1 - h0)));
      // Repaint colours in small steps, not on every frame, to stay smooth on slower phones.
      if (Math.abs(t - painted) > .04) { painted = t; names.forEach((n, j) => el.style.setProperty('--' + n, 'rgb(' + a[j].map((c, k) => Math.round(c + (b[j][k] - c) * f)) + ')')); }
      const arc = (t - 5.4) / 13.2, up = Math.sin(Math.PI * arc);
      el.style.setProperty('--sunx', arc * 100 + '%'); el.style.setProperty('--suny', up * 100);
      el.style.setProperty('--dark', 1 - ease(t, 5.4, 7) + ease(t, 18, 19.6));
      el.style.setProperty('--open', ease(t, 6.6, 7.4) * (1 - ease(t, 20, 20.8)));
      el.style.setProperty('--crowd', ease(t, 7.4, 8.4) * (1 - ease(t, 19, 20)));
      el.style.setProperty('--van', -300 + ease(t, 10.4, 13.6) * 2200 + 'px');
      el.style.setProperty('--tuk', (1 - ease(t, 7, 8.6)) * -1500 + ease(t, 14.6, 16.6) * 900 + 'px');
      range.value = t; range.setAttribute('aria-valuetext', label(t)); range.style.setProperty('--p', (t - 4.5) / 17.5 * 100 + '%');
      clock.textContent = label(t); sales.textContent = 'Rs. ' + (Math.round(79350 * (ease(t, 7, 12) * .6 + ease(t, 12, 20) * .4) / 10) * 10).toLocaleString('en-LK');
      const e = events.findLastIndex(e => t >= e[0]);
      if (e !== shown) { shown = e; title.textContent = events[e][1]; text.textContent = events[e][2]; }
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; play.textContent = t > 21.9 ? 'Start again' : 'Run the day'; };
    const run = (to, ms) => {
      cancelAnimationFrame(raf); const from = t, t0 = performance.now(); play.textContent = 'Pause';
      const step = now => { const f = Math.min(1, (now - t0) / ms); set(from + (to - from) * f); if (f < 1) raf = requestAnimationFrame(step); else stop(); };
      raf = requestAnimationFrame(step);
    };
    play.addEventListener('click', () => { if (raf) return stop(); if (t > 21.9) set(4.5); run(22, (22 - t) * 1500); });
    range.addEventListener('input', () => { const x = +range.value; stop(); set(x); });
    // Opening moment: first light to the morning rush, once. Still for anyone who prefers less motion.
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { set(9); stop(); }
    else { set(5.2); run(9, 6500); }
    const io = new IntersectionObserver(([e]) => { document.body.classList.toggle('at-day', e.isIntersecting); if (!e.isIntersecting && raf) stop(); }); io.observe(el);
    const header = document.querySelector('header'), solid = () => header.classList.toggle('clear', scrollY < 12);
    addEventListener('scroll', solid, { passive: true }); solid();
  }
}
