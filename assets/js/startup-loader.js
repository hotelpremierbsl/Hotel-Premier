/* Initial startup only: no artificial wait, URL change or persistent guest data. */
(() => {
  'use strict';
  const host = document.getElementById('content-startup-status');
  if (!host) return;
  const message = host.querySelector('[data-startup-message]');
  const retry = host.querySelector('[data-startup-retry]');
  const paused = [];
  let finished = false, watchdog, removal;
  const copy = {
    en: { welcome: 'WELCOME TO', loading: 'Preparing your Premier experience', slow: 'This is taking longer than expected. Check your connection or try again.', error: 'We couldn’t load the page. Check your connection and try again.', retry: 'Try again', stays: 'REFINED STAYS', dining: 'PURE VEG CUISINE' },
    hi: { welcome: 'आपका स्वागत है', loading: 'आपके प्रीमियर अनुभव की तैयारी हो रही है', slow: 'लोड होने में थोड़ा समय लग रहा है। कनेक्शन जाँचें या फिर प्रयास करें।', error: 'पृष्ठ लोड नहीं हो सका। इंटरनेट कनेक्शन जाँचकर फिर प्रयास करें।', retry: 'फिर प्रयास करें', stays: 'सुविधाजनक ठहराव', dining: 'शुद्ध शाकाहारी भोजन' },
    mr: { welcome: 'आपले स्वागत आहे', loading: 'आपल्या प्रीमियर अनुभवाची तयारी सुरू आहे', slow: 'पृष्ठ उघडण्यास थोडा वेळ लागत आहे. कनेक्शन तपासा किंवा पुन्हा प्रयत्न करा.', error: 'पृष्ठ उघडता आले नाही. इंटरनेट कनेक्शन तपासून पुन्हा प्रयत्न करा.', retry: 'पुन्हा प्रयत्न करा', stays: 'निवांत मुक्काम', dining: 'शुद्ध शाकाहारी भोजन' }
  };
  let language = 'en';
  try { const saved = localStorage.getItem('hotel_premier_language'); if (copy[saved]) language = saved; } catch (_) { /* Private browsing can disable preference storage. */ }
  const words = copy[language];
  host.lang = language;
  for (const key of ['welcome', 'stays', 'dining']) host.querySelector('[data-startup-' + key + ']').textContent = words[key];
  message.textContent = words.loading; retry.textContent = words.retry;
  for (const element of Array.from(document.body.children)) {
    if (element === host || /^(SCRIPT|STYLE|LINK|NOSCRIPT)$/.test(element.tagName) || element.hasAttribute('inert')) continue;
    element.setAttribute('inert', ''); paused.push(element);
  }
  function release() { paused.splice(0).forEach(element => element.removeAttribute('inert')); }
  function fail(slow = false) {
    if (finished) return;
    clearTimeout(watchdog);
    host.dataset.state = 'error'; host.setAttribute('aria-busy', 'false');
    message.textContent = slow ? words.slow : words.error;
    retry.hidden = false;
  }
  function armWatchdog() { clearTimeout(watchdog); watchdog = setTimeout(() => fail(true), 12000); }
  function complete() {
    if (finished) return;
    finished = true; clearTimeout(watchdog); release();
    host.setAttribute('aria-busy', 'false'); host.setAttribute('aria-hidden', 'true'); host.dataset.state = 'ready';
    const remove = () => { clearTimeout(removal); host.remove(); };
    host.addEventListener('transitionend', event => { if (event.target === host) remove(); }, { once: true });
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) remove();
    else removal = setTimeout(remove, 350);
  }
  retry.addEventListener('click', () => window.location.reload());
  window.addEventListener('pagehide', () => clearTimeout(watchdog));
  window.addEventListener('pageshow', () => {
    if (document.documentElement.dataset.appState === 'ready') complete();
    else if (!finished) armWatchdog();
  });
  window.HotelStartup = Object.freeze({ complete, fail });
  if (document.documentElement.dataset.appState === 'ready') complete();
  else armWatchdog();
})();
