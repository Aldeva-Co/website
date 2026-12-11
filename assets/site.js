/* 12-02 tracking: keep the first ad/campaign source for the visit and send it with the lead */
(function(){try{var q=new URLSearchParams(location.search),k=['utm_source','utm_medium','utm_campaign','utm_content','fbclid'],o={};k.forEach(function(x){if(q.get(x))o[x]=q.get(x);});
if(Object.keys(o).length&&!sessionStorage.getItem('aldeva_src')){o.landing=location.pathname;o.ref=document.referrer||'';sessionStorage.setItem('aldeva_src',JSON.stringify(o));}
if(!sessionStorage.getItem('aldeva_src')&&document.referrer&&document.referrer.indexOf(location.host)<0){sessionStorage.setItem('aldeva_src',JSON.stringify({ref:document.referrer,landing:location.pathname}));}}catch(e){}})();
window.aldevaSrc=function(){try{return JSON.parse(sessionStorage.getItem('aldeva_src')||'{}');}catch(e){return {};}};
/* phone/email taps and video plays -> Meta pixel too */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="tel:"],a[href^="mailto:"]');if(a&&window.fbq)fbq('track','Contact');});
document.addEventListener('play',function(e){if(e.target&&e.target.tagName==='VIDEO'&&!e.target.__aldevaPlayed){e.target.__aldevaPlayed=1;if(window.fbq)fbq('trackCustom','VideoPlay');if(window.gtag)gtag('event','video_play');}},true);
/* 12-11 watch depth for retargeting (8-pager: retarget people who watched most of the video) */
document.addEventListener('timeupdate',function(e){var v=e.target;if(!v||v.tagName!=='VIDEO'||!v.duration||!isFinite(v.duration))return;var pct=v.currentTime/v.duration*100;v.__aldevaDepth=v.__aldevaDepth||{};[25,50,75,95].forEach(function(m){if(pct>=m&&!v.__aldevaDepth[m]){v.__aldevaDepth[m]=1;var vid=(v.currentSrc||'').split('/').pop().split('?')[0];if(window.fbq)fbq('trackCustom','VideoWatch'+m,{percent:m,video:vid});if(window.gtag)gtag('event','video_progress',{video_percent:m,video_title:vid});}});},true);
/* Aldeva Finance — small site behaviours (no libraries). */
(function () {
  // owner opt-out toast (?me=1 / ?me=0, set in <head>)
  if (window.ALDEVA_TOAST) { const d = document.createElement('div'); d.textContent = window.ALDEVA_TOAST;
    d.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:8px;font:14px/1.3 Inter,sans-serif;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,.25)';
    document.body.appendChild(d); setTimeout(() => d.remove(), 4000); }
  // mobile menu
  const mb = document.querySelector('.menu-btn'), nav = document.querySelector('.nav');
  if (mb && nav) mb.addEventListener('click', () => nav.classList.toggle('open'));

  // sticky CTA after the hero leaves the screen
  const sticky = document.querySelector('.sticky-cta'), hero = document.querySelector('.hero, .page-hero, .cx-hero');
  if (sticky && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => sticky.classList.toggle('show', !e.isIntersecting)).observe(hero);
  }

  // signature: 247 transactions -> 7 need you -> closed
  const dev = document.querySelector('[data-exceptions]');
  if (dev) {
    const chip = dev.querySelector('.chip'), rows = dev.querySelectorAll('.tx'), list = dev.querySelector('.tx-list'),
          exc = dev.querySelector('.exc-list'), foot = dev.querySelector('.screen-foot'), closed = dev.querySelector('.closed');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(n, cls, text) { chip.className = 'chip ' + cls; chip.textContent = text; }
    function run() {
      list.style.display = ''; exc.style.display = 'none'; closed.style.display = 'none'; foot.style.display = '';
      rows.forEach(r => r.classList.remove('ok', 'gone'));
      show(0, 'review', '247 to review');
      if (reduce) { finish(); return; }
      const start = performance.now(), dur = 2600;
      (function tick(now) {
        const p = Math.min(1, (now - start) / dur);
        const n = Math.round(247 - 240 * (1 - Math.pow(1 - p, 2)));
        chip.textContent = n + ' to review';
        rows.forEach((r, i) => {
          if (p > 0.08 + i * 0.13) r.classList.add('ok');
          if (p > 0.2 + i * 0.13) r.classList.add('gone');
        });
        if (p < 1) requestAnimationFrame(tick); else finish();
      })(start);
    }
    function finish() {
      list.style.display = 'none'; exc.style.display = '';
      show(0, 'approve', '7 to approve');
      foot.textContent = 'Everything else is already in your books.';
      setTimeout(() => { closed.style.display = 'block'; show(0, 'done', 'October closed'); foot.style.display = 'none'; }, reduce ? 0 : 2600);
      if (!reduce) setTimeout(run, 9000);
    }
    if ('IntersectionObserver' in window) {
      let started = false;
      new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) { started = true; setTimeout(run, 500); } }).observe(dev);
    } else run();
  }

  // "Not sure? 2 questions" router
  const router = document.querySelector('[data-router]');
  if (router) {
    const ans = {};
    router.querySelectorAll('.chips').forEach(g => g.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      g.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on');
      ans[g.dataset.q] = b.dataset.v;
      if (ans.who && ans.rev) {
        const out = router.querySelector('.router-out');
        const growing = ans.who === 'team' || ans.rev === 'big' || (ans.who === 'pro' && ans.rev !== 'small');
        out.innerHTML = growing
          ? 'You\'re a <b>growing company</b>. <a class="link-arrow" href="growing-companies">See what we do for you</a>'
          : 'You\'re a <b>local business</b>. <a class="link-arrow" href="local-business">See what we do for you</a>';
        if (ans.who === 'pro') out.innerHTML += '<br><span class="small">Keeping your bookkeeper? <a href="keep-your-bookkeeper">Here\'s how that works</a>.</span>';
        out.style.display = 'block';
      }
    }));
  }

  // pricing tabs
  document.querySelectorAll('[data-tabs]').forEach(t => t.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    t.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('[data-panel]').forEach(p => p.style.display = p.dataset.panel === b.dataset.tab ? '' : 'none');
    history.replaceState(null, '', '#' + b.dataset.tab);
  }));
  const h = location.hash.slice(1), tb = document.querySelector('[data-tab="' + h + '"]');
  if (tb) tb.click();

  // 2-step free books review form (offline: nothing is sent anywhere yet)
  const form = document.querySelector('[data-review-form]');
  if (form) {
    const steps = form.querySelectorAll('.fstep'), bars = form.querySelectorAll('.progress i'), data = {};
    let cur = 0;
    const go = i => { cur = i; if (window.gtag) gtag('event', 'form_step', { step: i + 1 }); steps.forEach((s, k) => s.classList.toggle('on', k === i)); bars.forEach((b, k) => b.classList.toggle('on', k <= i)); };
    let started = false;
    form.querySelectorAll('.chips').forEach(g => g.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; e.preventDefault();
      if (!started) { started = true; if (window.gtag) gtag('event', 'form_start'); }
      g.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); data[g.dataset.q] = b.textContent;
    }));
    form.addEventListener('click', e => {
      const n = e.target.closest('[data-next]'), p = e.target.closest('[data-back]');
      if (p) { e.preventDefault(); go(cur - 1); }
      if (n) {
        e.preventDefault();
        const need = [...steps[cur].querySelectorAll('.chips')].filter(g => !g.querySelector('.on'));
        const err = steps[cur].querySelector('.err');
        if (need.length) { err.style.display = 'block'; return; }
        err.style.display = 'none'; go(cur + 1);
      }
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const req = [...form.querySelectorAll('[required]')].filter(i => !i.value.trim());
      const err = steps[cur].querySelector('.err');
      if (req.length) { err.style.display = 'block'; return; }
      // send the lead by email (FormSubmit; first submission asks the inbox owner to activate once)
      const v = id => (form.querySelector('#' + id) || {}).value || '';
      const payload = { _subject: 'New free books review request — ' + v('f-name'), _template: 'table', _captcha: 'false',
        name: v('f-name'), email: v('f-email'), phone: v('f-phone'), note: v('f-bug'),
        business_type: data.type || '', who_does_books: data.who || '', software: data.sw || '', hours_per_week: data.hours || '',
        page: location.pathname, source: JSON.stringify(window.aldevaSrc ? aldevaSrc() : {}), lead_id: (window.__aldevaLeadId = 'lead_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8)) };
      fetch('https://formsubmit.co/ajax/michael.pour11@gmail.com', { method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, referrerPolicy: 'origin', body: JSON.stringify(payload) })
        .then(r => r.json()).then(r => { if (String(r.success) !== 'true') throw r; ok(); })
        .catch(() => { err.textContent = 'Sorry — that did not go through. Please try again or call (647) 521-9929.'; err.style.display = 'block'; });
      function ok() {
        if (window.gtag) { gtag('event', 'generate_lead'); if (window.ALDEVA_LEAD) gtag('event', 'conversion', { send_to: window.ALDEVA_LEAD }); }
        if (window.fbq) fbq('track', 'Lead', {}, window.__aldevaLeadId ? { eventID: window.__aldevaLeadId } : {});
        form.querySelector('.form-body').style.display = 'none';
        form.querySelector('.form-done').style.display = 'block';
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    // preselect business type from ?type=
    const t = new URLSearchParams(location.search).get('type');
    if (t) data.type = t;
  }
  // Books Health Check (lead magnet): 6 questions -> score -> contact gate -> fixes + checklist
  const hc = document.querySelector('[data-health]');
  if (hc) {
    const ans = {}, step = n => hc.querySelectorAll('[data-hstep]').forEach(s => s.classList.toggle('on', s.dataset.hstep === n));
    const FIX = {
      h0: 'Your books are behind. Behind books hide problems: missed bills, unpaid invoices, surprise taxes. Fix: post every transaction daily, automatically.',
      h1: 'Too many hours go into bookkeeping. At $40/hour, 10 hours a week is about $20,000 a year. Fix: let software post the routine and approve only the exceptions.',
      h2: 'Accounts are not matched to statements every month. That is how duplicates and missing items slip through. Fix: a monthly match to the bank, to the cent.',
      h3: 'Bills and receipts are not flowing into the books. Fix: pull them from your email automatically and attach them to each entry.',
      h4: "You don't have a reliable monthly profit number. Fix: close the month by the 10th with a CFO review, so the P&L is one you can trust.",
      h5: 'You can\'t see cash ahead. Fix: a simple 13-week cash view with payroll, rent, tax and big bills, so there are no surprises.'
    };
    let score = 0, weak = [];
    hc.querySelectorAll('.chips').forEach(g => g.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; e.preventDefault();
      g.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); ans[g.dataset.q] = +b.dataset.v;
      if (Object.keys(ans).length === 1 && window.gtag) gtag('event', 'health_start');
    }));
    hc.querySelector('[data-hscore]').addEventListener('click', e => {
      e.preventDefault();
      const err = hc.querySelector('[data-hstep="q"] .err');
      if (Object.keys(ans).length < 6) { err.style.display = 'block'; return; }
      err.style.display = 'none';
      const tot = Object.values(ans).reduce((a, b) => a + b, 0);
      score = Math.round(tot / 18 * 100);
      weak = Object.keys(FIX).filter(k => ans[k] <= 1);
      if (!weak.length) weak = Object.keys(FIX).filter(k => ans[k] === 2);
      const band = score >= 80 ? ['In good shape', 'Your books are better than most. A few small fixes would make them run themselves.']
        : score >= 50 ? ['Leaking time and money', 'The basics are there, but hours and money are slipping through. ' + weak.length + ' areas need attention.']
        : ['At risk', 'Your books are likely hiding problems, and they are costing you hours every week. ' + weak.length + ' areas need attention.'];
      hc.querySelector('[data-hnum]').textContent = score;
      hc.querySelector('[data-hband]').textContent = band[0];
      hc.querySelector('[data-hline]').textContent = band[1];
      step('score'); hc.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (window.gtag) gtag('event', 'health_score', { value: score });
    });
    hc.querySelector('[data-hback]').addEventListener('click', e => { e.preventDefault(); step('q'); });
    hc.addEventListener('submit', e => {
      e.preventDefault();
      const v = id => (hc.querySelector('#' + id) || {}).value.trim();
      const err = hc.querySelector('.hgate .err');
      if (!v('h-name') || !v('h-phone') || !v('h-email')) { err.style.display = 'block'; return; }
      const answers = {}; hc.querySelectorAll('.chips').forEach(g => { const o = g.querySelector('.on'); answers[g.previousElementSibling.textContent] = o ? o.textContent : ''; });
      const payload = Object.assign({ _subject: 'New Books Health Check — ' + v('h-name') + ' (score ' + score + ')', _template: 'table', _captcha: 'false',
        name: v('h-name'), email: v('h-email'), phone: v('h-phone'), score: score, page: location.pathname }, answers);
      fetch('https://formsubmit.co/ajax/michael.pour11@gmail.com', { method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, referrerPolicy: 'origin', body: JSON.stringify(payload) })
        .then(r => r.json()).then(r => { if (String(r.success) !== 'true') throw r; done(); })
        .catch(() => { err.textContent = 'Sorry — that did not go through. Please try again or call (647) 521-9929.'; err.style.display = 'block'; });
      function done() {
        if (window.gtag) { gtag('event', 'generate_lead', { method: 'health_check' }); if (window.ALDEVA_LEAD) gtag('event', 'conversion', { send_to: window.ALDEVA_LEAD }); }
        if (window.fbq) fbq('track', 'Lead', {}, window.__aldevaLeadId ? { eventID: window.__aldevaLeadId } : {});
        hc.querySelector('[data-hfix]').innerHTML = '<li><b>Your score: ' + score + '/100.</b></li>' + weak.map(k => '<li>' + FIX[k] + '</li>').join('');
        step('done'); hc.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }
  // booking button clicks (Google Calendar appointment page)
  document.addEventListener('click', e => { if (e.target.closest('[data-book]')) { if (window.gtag) gtag('event', 'book_click'); if (window.fbq) fbq('track', 'Schedule'); } });
})();
