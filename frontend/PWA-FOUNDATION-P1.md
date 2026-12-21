# ABHOY P1 — PWA foundation

> Historical milestone: P2 supersedes the v1 offline cache and reconnect instructions. See [PWA-RECOVERY-P2.md](PWA-RECOVERY-P2.md) for the current behavior and verification checklist.

Scope: root-origin, development prototype; not operational emergency service. This package intentionally uses a small native service worker rather than adding the planned vite-plugin-pwa dependency. Review that choice with Member 1 before production integration. No public directory, demo dataset, app JavaScript, admin route, API response, map tile, precise location, session or credential is written to Cache Storage by this worker. Only a static bilingual offline notice is precached. This is not a full offline app shell. Browser HTTP caching is a separate mechanism and must be governed by deployment/API headers. The public directory cache is deferred until approved public-mode, verified data and freshness rules exist.

## Install (frontend root)

1. Extract this archive into frontend.
2. `node scripts/install-pwa-foundation.mjs` (patches index.html only; fails closed on unexpected existing metadata).
3. `node --test tests/*.test.mjs`
4. `npm.cmd run build`
5. `npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort`
6. Open http://localhost:4173/ in a fresh browser profile or inspect Application > Service Workers and Cache Storage. Wait until activated and reload. The service worker is registered only in the production build, not by Vite dev server. Production requires HTTPS and a dedicated root origin. Do not deploy this prototype publicly as an operational service.
7. Confirm online site and manifest icons. Use browser install UI if offered (browser/platform dependent). In DevTools Network switch to Offline, then reload / and /hospitals. The static fallback should appear. Inspect Cache Storage: `abhoy-offline-static-v1` should contain only `/pwa/offline-v1.html`. API/admin routes do not receive a cached fallback. Restore Online and click Try reconnecting. A loaded app displays a connection warning on the browser offline event, which is not an API availability check.
8. If removing this feature, revert index metadata and remove these package files; unregister the worker in Application > Service Workers and delete only its cache from Cache Storage. Do not clear unrelated origin storage. Future releases must increment the versioned fallback filename and cache key together; no forced activation of a waiting update.

Full React build and real browser install/offline tests must be run on the local project. The package's isolated Node tests use a mocked service worker environment and validate policy and installer behavior, not browser interoperability. No backend or React route changed.

References: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable and https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers
