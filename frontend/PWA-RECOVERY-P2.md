# ABHOY — PWA recovery and responsive map (P2)

**Date:** 2026-12-20  
**Owner:** Member 2 — Frontend Development  
**Status:** Source update and isolated tests prepared; local project build and browser acceptance tests pending.

## Implemented

- The existing local map and offline/paused illustration use the same responsive viewport and panel structure. The map remains visible on small screens when the preview is enabled. The SVG retains its proportions. Text and error feedback may expand the panel rather than being clipped.
- The online default map stays enabled; the pause setting is respected during disconnection and reconnection while the public layout remains mounted.
- Leaflet is mounted only when the browser reports online and the map is enabled. No automatic geolocation request is added. Existing GPS, manual-area, map-pin, demo-data and privacy workflows remain unchanged.
- Ordinary production builds still show the illustration. Only development and the explicit `pwa-local` loopback preview enable the interactive development map.
- A versioned, bilingual static offline notice can recover after a browser online event. It checks a public route with a credential-free, same-origin, no-store request, validates the expected app HTML shell, and returns to that public route if reachable. Automatic checks are bounded (three attempts per online event); a manual retry remains available. If the browser reports online during a server outage without a later online event, the manual link is the fallback.
- P2 preserves the existing network status indicator, native installation manifest and static-only PWA approach.
- The service worker caches only `/pwa/offline-v2.html` and `/pwa/offline-recovery-v2.js` in `abhoy-offline-static-v2`. Both are checked before installation. The script is served from Cache Storage only for its exact same-origin script request. Old versions of this worker's cache namespace are cleaned on activation. The P1 asset remains available in the repository for previously installed workers.
- No API, demo or public directory, admin page, GPS coordinates, credentials, map tiles or application bundle is added to Cache Storage. No new persistent user preference, location or tracking data is added. No backend changes.

## Verification performed on supplied source snapshot

- Seven recovery/source-policy unit tests passed.
- Twelve isolated worker and manifest tests passed.
- The two existing P1 index-installer tests are preserved in the delivered suite but could not be rerun here: `scripts/install-pwa-foundation.mjs` was not included in the source ZIP.
- The complete React project and its dependencies were not supplied. A real browser run was attempted but the available Chromium executable was not installed completely. Neither the complete build nor visual/installed PWA acceptance testing is claimed.
- With the previously reported 89 tests and this update's ten additional tests, the expected complete local test count is 99 (if the suite has not otherwise changed).

## Local acceptance (Windows, frontend root)

1. `node --test tests/*.test.mjs` — all tests must pass.
2. `npm.cmd run build -- --mode pwa-local` — local map test build.
3. `npm.cmd run preview -- --host 127.0.0.1 --port 4175 --strictPort` — use a fresh local origin at http://127.0.0.1:4175/ to avoid the previously installed v1 worker. Wait until the worker activates and controls the page, then reload online.
4. Confirm homepage Map loads automatically with Wi-Fi on. Pause/resume it and compare the illustration and map. In mobile DevTools, verify width, viewport size, controls, English/Bengali text and navigation.
5. On the loaded homepage, switch offline and online without refreshing. Confirm illustration appears in the same frame, and map returns automatically. A paused map must remain paused. A real GPS permission prompt is only expected after an explicit GPS action.
6. With the activated worker, navigate/reload a public route such as `/hospitals` offline using DevTools. Confirm the bilingual P2 notice appears and current data is not claimed available. Switch online and allow the app to recover; it should return to the original public route upon a successful check. If browser online detection does not fire or checks fail, the manual link remains available.
7. Inspect Application > Cache Storage. `abhoy-offline-static-v2` must contain exactly the two reviewed assets above. Verify API/admin/tile requests are not intercepted. Check the PWA install option and standalone launch if offered by the browser. Browser/platform support varies.
8. Existing v1 worker clients may need all affected tabs closed before v2 activates; no forced activation is added.
9. Stop preview with Ctrl+C. `npm.cmd run build` ensures a regular production build, where the preview map is disabled. Do not deploy the local-map build.

## Remaining integration/production gates

- Verify the full build, responsive behavior, network transitions and installation on the actual project/browser.
- Coordinate with Member 1 on deployment HTTPS, response/CSP and cache policies, approved map provider, public data verification and backend failure behavior. V1 remains an information directory, not booking/dispatch.
- The offline screen is a safety notice, not a full app shell or offline directory. Do not add offline emergency/provider data without approved freshness, privacy and verified-data rules. OSM public tile service does not authorize bulk downloads/offline tile packs.
- The previously observed bundle-size warning is a separate optimization task; this patch does not claim to resolve it.
