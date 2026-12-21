# ABHOY — Local academic prototype completion and acceptance
Date: 2026-12-21

## Scope and preserved boundaries
Incremental upgrade to the developer-confirmed Revision 2.7 local prototype.
No original migration, seed, package lockfile, branding, public directory route,
map consent, offline recovery contract, original admin preview or real/public
directory publication path is replaced. The new dev/003 replaces only the
existing opt-in demo administrative stored function. It does not reset data
or create a new role. No deployment or team review is included.

## Implemented changes
- Hospital admin form: facility type, emergency-department and ambulance-service
  flags (yes/no/unknown). Ambulance form: bounded synthetic area and capabilities.
  Existing subtype values are loaded for editing.
- Review filter, bounded review reason categories and up to 200 synthetic
  verification history events. Verified providers still require reverification
  before modification. Duplicate review and direct verified-to-pending are blocked.
  Timestamp comparisons reject stale edits from the upgraded UI.
- Session recheck includes server-only credential version; changing a password
  revokes the existing token at the next authenticated request. The fingerprint
  is not returned by the HTTP session endpoint. Local-only admin policy, rate
  limiting, hashed bearer tokens and no-store remain. This is not production RBAC
  or a security audit; rotate credentials already disclosed in chat.
- User-initiated share/copy from selected location, with plain-text preview and
  separately opt-in GPS/pin coordinates. No location is persistently stored or
  transmitted by the new feature. Native sharing depends on browser support.
  Manual selection never invents a point. No emergency dispatch or automatic SMS.
- Explicitly save all returned demo hospital/ambulance name and area summaries,
  up to 1,000 per category, with a 24-hour display lifetime. Reconnect for current
  data. Saved list supports bilingual names, text search, category filtering and
  removal. Hotline list deliberately empty. No raw API responses, phone numbers,
  credentials, provider IDs, map tiles or coordinates saved. Stored summaries are
  browser-local, untrusted, and not an encrypted cache. Expired copies are removed
  on offline viewing; storage can be manually cleared at any time. Offline map,
  routing, live availability, calling and admin are intentionally unavailable.
  The service worker still caches exactly two reviewed static assets, version v3.
- Bilingual labels, keyboard focus indicators, responsive review filters and
  accessible app/offline messages. Original branding and layout preserved.

## Verification evidence
On the packaging workspace:
- Frontend Node suite: 132 passed, zero failed.
- Backend Vitest: 104 passed, zero failed using serial workers with a longer
  test timeout (initial parallel run suffered worker timeouts).
- Backend admin Node suite: 7 passed, zero failed.
- Opt-in pwa-local production build passed.
- Offline reader VM checks cover safe text rendering, filter, removal and expiry.
- Browser automation attempted, but the Chromium executable was missing.
- New SQL was prepared but not executed against a real PostgreSQL instance here.
  The new SQL and actual browser/device checks below must pass before sign-off.
- Prior developer-reported baseline: 235 application tests, 58 original DB
  assertions, admin smoke, 21 demo hospitals/11 ambulances and zero published
  real facilities; do not treat these as a new run.

## Local acceptance checklist (developer records results)
1. Backup current local DB and verify archive listing/hash; retain previous Git
   bundle, account and synthetic records. Apply dev/003 only.
2. Run Verify-Completion.ps1 -Database; all nine rollback SQL suites must pass.
   Run Test-CompletionHttp.ps1 with the existing local demo administrator;
   check valid login, no-store workspace, logout and rejected old token.
3. Home, Hospital, Ambulance, Hotlines and detail pages: English/Bangla,
   search, filters, empty/error, reload and history navigation. Confirm
   development warning and calls disabled; no real data.
4. Location: manual area, GPS allow/deny/failure, pin, clear. Open Share
   selected location. Area-only default must omit coordinates. Explicitly
   enable point only for GPS/pin; copy/share preview to a trusted recipient
   or test-only app, cancel native sharing. No automatic transmission.
5. Production preview: close old ABHOY tabs, open home and reload after
   service worker activates. Save offline directory. Open offline copy;
   search English/Bangla; categories hospital, ambulance, empty hotline.
   Network off AND reload /hospitals, /ambulances and /. Search saved entries;
   clear copy and verify no data. Restore connection and verify original route.
   Save again, test expired copy using system/browser test only, not emergency use.
6. Admin: login tab, existing original records retained, edit synthetic fields,
   verify with a reason, inspect history, confirmed provider cannot edit,
   request recheck then edit. Open two tabs and attempt stale edit (must
   return conflict). Login again after password change (previous session denied).
   Verify hotline draft/report workflow, audit and logout.
7. Browser 320, 390, 768 and desktop widths: no sideways page scrolling;
   keyboard Tab and focus, visible labels, contrast, zoom 200%, both languages.
8. Actual Android/iOS device: test if accessible using a local secure test
   origin/USB forwarding, not exposing the local admin backend to the internet.
   Test touch, orientation, native share/cancel, storage, offline transition and
   recovery. Local backend is loopback-only; entering desktop IP on a phone is
   not supported by current architecture. On Android, USB debugging and
   existing Android platform-tools can reverse ports 5173 and 5000 to the
   development computer. Keep debugging disabled afterward; no real GPS/share
   or credentials in screenshots. iOS actual-device support remains unverified.
9. Record exact result and issues; rerun checks after any fixes. Run
   Record-Completion.ps1 only after successful checks; flags reflect actual
   developer confirmation. Team review is separate.

## Explicitly not complete / release gates
Actual-device evidence, real SQL execution for this upgrade and complete browser
end-to-end evidence are pending until developer tests. No production readiness,
full WCAG compliance, public emergency service, operational dispatch, verified
provider dataset, production authentication, hosting or team review is claimed.

## Local Developer Acceptance Results

- Application tests: 243 passed, 0 failed.
- All nine database regression suites passed across verification runs.
- Regression tests 007 and 009 corrected and successfully rerun.
- Original 30 seed providers and two QA providers preserved.
- Production build and live HTTP regression passed.
- Location sharing and offline recovery developer-confirmed.
- Admin workflow and responsive UI developer-confirmed.
- Actual mobile device testing and team review remain outstanding.
- Production deployment and operational emergency use are not approved.

## Actual Android Device Acceptance - December 21, 2026

- Device: CMF Phone 2 Pro.
- Physical Android testing through USB reverse port forwarding.
- Mobile public and admin interfaces verified.
- GPS, manual location, native sharing and directory filters passed.
- Bilingual interface and responsive orientations passed.
- Admin authentication and logout passed.
- Offline directory and connection recovery passed.
- Functional checklist developer-confirmed.
- iOS and production deployment remain unverified.
