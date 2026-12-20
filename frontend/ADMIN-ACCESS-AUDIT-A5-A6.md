# ABHOY — A5/A6 internal preview
Apply after A1–A4. Extract into `frontend/`. No package installs or route installer needed.
- `/admin/activity`: synthetic, read-only audit examples; category/outcome filters, search, chronological sorting, details. No real audit events or live counts.
- `/admin/login`: disabled sign-in design inside the existing development workspace. No credential capture, submission, storage, session or simulated authorization.
- Only the admin layout and new admin files are modified. App.jsx, public routes, map, and backend are unchanged. Existing DEV-only route registration must remain in place.
- The actual authentication contract, role checks, session lifecycle, server-generated audit events and production deployment are pending Member 1 coordination. These preview pages are not security controls.

Run `node --test tests/*.test.mjs` and `npm.cmd run build` locally. Open both routes and verify English/Bengali, filters/details and disabled sign-in. Check mobile navigation and public homepage before committing. Expected 78 tests if all prior packs are installed unchanged.
