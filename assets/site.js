// Kodex shared site script: menus, contact form, WhatsApp button.
{
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Mobile menu
  const burger = $('.burger'), mnav = $('#mobileNav');
  const setMenu = open => {
    mnav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  if (burger && mnav) {
    burger.addEventListener('click', () => setMenu(!mnav.classList.contains('open')));
    mnav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  }

  // Dropdown menus (tap and keyboard; hover is in CSS)
  const closeDrops = () => $$('.nav-dd.open').forEach(d => { d.classList.remove('open'); $('.nav-dd-btn', d).setAttribute('aria-expanded', 'false'); });
  $$('.nav-dd-btn').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const open = !b.parentElement.classList.contains('open');
    closeDrops();
    b.parentElement.classList.toggle('open', open);
    b.setAttribute('aria-expanded', open);
  }));
  document.addEventListener('click', closeDrops);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrops(); if (mnav?.classList.contains('open')) { setMenu(false); burger.focus(); } } });

  // Contact form: FormSubmit first. If it fails or takes over 12 seconds, offer the same message by WhatsApp or email.
  const form = $('#kodex-contact-form');
  if (form) {
    const status = $('.form-status', form), btn = $('.c-submit', form);
    // "Ask about Growth" style links fill in the message
    $$('[data-ask]').forEach(a => a.addEventListener('click', () => { if (!form.message.value) form.message.value = a.dataset.ask; }));
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const d = new FormData(form);
      if (d.get('_honey')) return;
      btn.disabled = true; status.textContent = 'Sending your message…';
      try {
        d.append('_subject', 'Kodex website enquiry'); d.append('_captcha', 'false'); d.append('_template', 'table');
        const res = await fetch('https://formsubmit.co/ajax/accounts@kodex.lk', { method: 'POST', body: d, headers: { Accept: 'application/json' }, signal: AbortSignal.timeout?.(12000) });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || String(out.success) === 'false') throw new Error('send failed');
        form.reset();
        status.textContent = 'Message sent. We reply within one business day.';
      } catch (err) {
        const line = (k, l) => d.get(k) ? l + ': ' + d.get(k) + '\n' : '', pick = form.interest.selectedOptions[0].text;
        const body = 'Hi Kodex,\n' + line('name', 'Name') + line('company', 'Company') + line('email', 'Email') + line('phone', 'Phone') + line('country', 'Country') + 'Interested in: ' + pick + '\n' + (d.get('message') ? '\n' + d.get('message') : '');
        const link = (text, href) => { const a = document.createElement('a'); a.textContent = text; a.href = href; return a; };
        const wa = link('Send on WhatsApp', 'https://wa.me/94768611160?text=' + encodeURIComponent(body)); wa.target = '_blank'; wa.rel = 'noopener';
        status.replaceChildren('Our form is not responding, but your message is ready. Send it one of these ways:', wa, link('Send by email', 'mailto:accounts@kodex.lk?subject=' + encodeURIComponent('Kodex enquiry: ' + pick) + '&body=' + encodeURIComponent(body)));
      }
      btn.disabled = false;
    });
  }

  // Floating WhatsApp button
  const wa = document.createElement('a');
  wa.className = 'wa-float'; wa.target = '_blank'; wa.rel = 'noopener';
  wa.href = 'https://wa.me/94768611160?text=' + encodeURIComponent('Hi Kodex, I would like to know more about your ERP systems.');
  wa.setAttribute('aria-label', 'Chat with Kodex on WhatsApp');
  wa.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.4 8.4 0 01-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.4 8.4 0 013.8-.9h.5a8.5 8.5 0 018 8v.5z"/></svg>';
  const side = document.createElement('aside'); side.setAttribute('aria-label', 'Chat'); side.append(wa);
  document.body.append(side);
}
