/* ABHOY_OFFLINE_RECOVERY_V2 */
(() => {
  'use strict';
  const uuid = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
  const publicRoute = new RegExp('^/(?:hospitals(?:/'+uuid+')?|ambulances(?:/'+uuid+')?|hotlines)?/?$', 'i');
  const pathname = window.location.pathname;
  const target = publicRoute.test(pathname) && !pathname.includes('//') && !window.location.search ? pathname : '/';
  const status = document.getElementById('recovery-status');
  const retryLink = document.getElementById('retry-link');
  if (!status || !retryLink) return;
  retryLink.href = target;

  const delays = [0, 2000, 5000];
  let generation = 0;
  let pending = null;
  let controller = null;
  let timeout = null;
  let navigating = false;
  const message = value => { status.textContent = value; };

  function stop() {
    generation += 1;
    clearTimeout(pending);
    clearTimeout(timeout);
    if (controller) controller.abort();
    controller = null;
  }
  function offline() {
    stop();
    if (!navigating) message('Waiting for internet… / ইন্টারনেট সংযোগের অপেক্ষায়…');
  }
  function online() {
    if (navigating || navigator.onLine === false) return;
    stop();
    const run = generation;
    message('Checking connection… / সংযোগ পরীক্ষা করা হচ্ছে…');

    async function attempt(index) {
      if (run !== generation || navigating || navigator.onLine === false) return;
      const requestController = new AbortController();
      controller = requestController;
      const requestTimeout = setTimeout(() => requestController.abort(), 4000);
      timeout = requestTimeout;
      let reachedApp = false;
      try {
        // Public page only. No API, location, credentials, query or stored directory content.
        // This is a non-navigation request; the worker does not intercept or cache it.
        const response = await fetch(target, {
          method: 'GET',
          cache: 'no-store',
          credentials: 'omit',
          redirect: 'error',
          mode: 'same-origin',
          signal: requestController.signal
        });
        if (response.ok && /^text\/html(?:;|$)/i.test(response.headers.get('content-type') || '')) {
          const html = await response.text();
          reachedApp = /\bid\s*=\s*["']root["']/i.test(html) && !html.includes('ABHOY_OFFLINE_STATIC_V2');
        }
      } catch { /* Connection may be reported online even while the site is unreachable. */ }
      finally {
        clearTimeout(requestTimeout);
        if (controller === requestController) controller = null;
        if (timeout === requestTimeout) timeout = null;
      }
      if (run !== generation || navigating || navigator.onLine === false) return;
      if (reachedApp) {
        navigating = true;
        message('Connection restored. Opening ABHOY… / সংযোগ ফিরেছে। অভয় চালু হচ্ছে…');
        window.location.replace(target);
      } else if (index + 1 < delays.length) {
        pending = setTimeout(() => attempt(index + 1), delays[index + 1]);
      } else {
        message('Site still unavailable. Try reconnecting when ready. / সাইটে পৌঁছানো যাচ্ছে না। আবার চেষ্টা করুন।');
      }
    }

    pending = setTimeout(() => attempt(0), delays[0]);
  }

  window.addEventListener('offline', offline);
  window.addEventListener('online', online);
  // Do not repeatedly reload if the server remains unreachable while the device
  // reports online. A real online transition triggers a bounded check; the manual
  // retry remains available even if the browser does not emit that event.
  if (navigator.onLine === false) offline();
  else message('Connection unavailable. Try reconnecting, or wait for the network to return. / সংযোগ নেই। আবার চেষ্টা করুন বা সংযোগ ফেরার অপেক্ষা করুন।');
})();
