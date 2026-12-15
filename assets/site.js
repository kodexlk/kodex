// Kodex shared site JS — nav, reveal, form handling
function toggleMenu() {
    document.getElementById('mobileNav').classList.toggle('open');
}

// Scroll reveal
document.addEventListener('DOMContentLoaded', function () {
    const revealEls = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) { el.classList.add('visible'); }
        else { io.observe(el); }
    });

    // Contact form -> FormSubmit AJAX endpoint (works with accounts@kodex.lk, no signup needed)
    const form = document.getElementById('kodex-contact-form');
    if (form) {
        form.addEventListener('submit', async function (e) {
            e.preventDefault();
            const btn = form.querySelector('.c-submit');
            const original = btn.textContent;
            btn.textContent = 'Sending…';
            btn.disabled = true;
            try {
                const data = new FormData(form);
                data.append('_subject', 'Kodex website enquiry');
                data.append('_captcha', 'false');
                data.append('_template', 'table');
                const res = await fetch('https://formsubmit.co/ajax/accounts@kodex.lk', {
                    method: 'POST',
                    body: data,
                    headers: { 'Accept': 'application/json' }
                });
                if (!res.ok) throw new Error('send failed');
                form.reset();
                btn.textContent = '✓ Message sent — we\'ll reply within 1 business day';
                setTimeout(() => { btn.textContent = original; btn.disabled = false; }, 6000);
            } catch (err) {
                // Fallback: open mail client pre-filled
                const d = new FormData(form);
                const subject = encodeURIComponent('Kodex enquiry — ' + (d.get('interest') || 'general'));
                const body = encodeURIComponent(
                    'Name: ' + (d.get('name') || '') + '\n' +
                    'Company: ' + (d.get('company') || '') + '\n' +
                    'Phone: ' + (d.get('phone') || '') + '\n' +
                    'Country: ' + (d.get('country') || '') + '\n' +
                    'Interest: ' + (d.get('interest') || '') + '\n\n' +
                    (d.get('message') || '')
                );
                window.location.href = 'mailto:accounts@kodex.lk?subject=' + subject + '&body=' + body;
                btn.textContent = original;
                btn.disabled = false;
            }
        });
    }
});

// Floating WhatsApp click-to-chat
(function(){
    if (document.querySelector('.wa-float')) return;
    var a = document.createElement('a');
    a.className = 'wa-float';
    a.href = 'https://wa.me/94768611160?text=' + encodeURIComponent('Hi Kodex, I would like to know more about your ERP systems.');
    a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', 'Chat with Kodex on WhatsApp');
    a.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"></path></svg><span>WhatsApp us</span>';
    document.body.appendChild(a);
})();

// Dropdown nav (click/tap + keyboard)
document.querySelectorAll('.nav-dd-btn').forEach(function(b){
    b.addEventListener('click',function(e){
        e.stopPropagation();
        var dd=b.parentElement, open=!dd.classList.contains('open');
        document.querySelectorAll('.nav-dd.open').forEach(function(x){x.classList.remove('open');x.querySelector('.nav-dd-btn').setAttribute('aria-expanded','false');});
        if(open){dd.classList.add('open');b.setAttribute('aria-expanded','true');}
    });
});
document.addEventListener('click',function(){document.querySelectorAll('.nav-dd.open').forEach(function(x){x.classList.remove('open');x.querySelector('.nav-dd-btn').setAttribute('aria-expanded','false');});});
document.addEventListener('keydown',function(e){if(e.key==='Escape')document.querySelectorAll('.nav-dd.open').forEach(function(x){x.classList.remove('open');});});
