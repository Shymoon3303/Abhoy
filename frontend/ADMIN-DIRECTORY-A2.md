# ABHOY — A2 directory management preview

Apply only after A1 was installed successfully. Extract this archive into `frontend` (not repository root). No dependency installation or A1 route installer rerun is needed. Only the admin workspace route mapping is replaced; four new implementation/test files are included. Public pages, map, App.jsx and backend are unchanged.

## Scope
Read-only development preview for hospital, ambulance and hotline records from the existing demo directory service. Search names (English/Bengali), exact area filter for providers, verification-status filter, sorting, ten records per display page and inline read-only details. All provider demo records are fetched with contract pagination (100 per request; preview ceiling 1,000 records per category). Live or callable records are rejected and phone/source fields are not displayed. No database writes, credentials, verification mutation or publication. Hotlines intentionally have zero demo records. Authentication remains pending.

## Verification
Run `node --test tests/*.test.mjs` and `npm.cmd run build` in frontend. A2 adapter adds 10 tests. A1 archive tests and A2 tests passed together in the packaging environment; full Vite build and browser behavior must be checked locally. Open `/admin/hospitals`, `/admin/ambulances`, `/admin/hotlines` in Vite development mode. Check 8/6/0 counts, search, Mirpur filtering, sort, View and Close, reset, language toggle and mobile layout. Confirm `/` and `/hospitals` still work. Do not enable admin preview in production.
