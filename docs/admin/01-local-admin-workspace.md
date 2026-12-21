# Local synthetic administration workspace

## Scope and architectural decision

Baseline: af11bba (integration branch). The original public routes, directory
adapter, demo dataset, map, PWA, branding and preview components remain intact.
A new opt-in route, /admin/live, uses a separate local backend administration
router and PostgreSQL login. Existing /admin remains the historical UI preview
in Vite development mode. Never use that preview as evidence of authentication.

The application remains a non-operational academic prototype. Admin writes are
restricted to existing synthetic providers and newly created synthetic providers.
There is no publication, deletion, real hotline handling, credential enrollment
via HTTP, dispatch, public account signup, or GPS storage. Hotline drafts and
reports are isolated in admin_demo schema (not operational tables). A synthetic
approval appends an existing verification-history record and is not real evidence.
The public demo directory may reflect explicitly entered synthetic provider
changes. It remains non-callable. Existing seed records are not modified by
installation. For demonstration only; no personal information should be entered.

## Security contract

- Explicit ADMIN_DEMO_ENABLED=true, development + demo mode + local abhoy_dev only.
- Separate VITE_ADMIN_DEMO_ENABLED=true frontend build; no credentials in Vite env.
- Dedicated abhoy_demo_admin database login with no direct table grants.
- Explicit enrollment of users with active ADMIN role, checked at every request
  and again inside each write function. Account creation requires database owner.
- Scrypt with random salt, N=131072, r=8, p=1; bounded password length and
  concurrent hash work, generic credential failure and login rate limiting.
- Random opaque bearer sessions, stored only in server memory as SHA-256 digests;
  frontend memory only, absolute 30-minute lifetime, previous login invalidated,
  logout revokes tokens. Restart loses all sessions. No browser persistence.
- Explicit no-store responses, local origin allowlist, no cookies, no URL tokens.
- Fixed actions and bound parameters, restricted SECURITY DEFINER functions,
  explicit search path, no dynamic SQL. Existing verification triggers maintain
  history. The target provider is locked for review/edit/report creation.
  Legacy deferred constraints are flushed inside the owner function.
- Every successful mutation has an atomic audit entry. State transitions are
  enforced in SQL. Audit listing and overview counts cover at most 200 records
  per category (appropriate only for the local synthetic pilot).

The database login is trusted to be used only by the backend; it can invoke the
functions with an enrolled actor ID, so compromise of its credentials is a
security boundary breach. Keep it secret and local. No production-grade
authorization assurance, MFA, account recovery, durable session management,
distributed rate limiting, audit retention, full concurrency hardening or HTTPS
deployment review is claimed. Existing migration 005/007 concurrency concerns
for unrestricted owner operations are not resolved by this limited API.

References for implementation review:
- https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- https://www.postgresql.org/docs/current/sql-createfunction.html

## Setup (Windows PowerShell 5.1)

Prerequisites: existing migrated abhoy_dev database with the original demo data,
Node and npm versions compatible with the unchanged package locks, and psql.
Run from the original project only after applying the reviewed development package.
Back up the live PostgreSQL database separately before executing SQL. The existing
Git bundle does not include it. Do not rerun migrations 001–009 or demo seed.

1. Stop the existing backend and frontend preview with Ctrl+C (leave PostgreSQL running).
2. From repository root, install locked dependencies and run regression checks:

       .\scripts\Verify-Development.ps1

   If script execution policy blocks the file, use:
       powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Verify-Development.ps1
   This is a process-level setting, not a permanent system change.

3. Open psql as the cluster administrator on the existing local database:
       psql -U postgres -d abhoy_dev
   If psql is not on PATH, use your existing PostgreSQL installation's full psql.exe path.
   Set a strong separate database password when prompted by the password command.
   From the psql prompt, execute exactly once (adjust drive path if necessary):
       \i D:/Abhoy/database/dev/002_admin_workspace.sql
       \password abhoy_demo_admin
   Verify success before proceeding. If the role/schema exists, stop and review.
   Never drop roles or rerun the migration blindly.

4. In a separate PowerShell window:
       cd D:\Abhoy\backend
       node .\scripts\generate-demo-admin.js
   This prints a unique random synthetic account email, strong password, and a
   provisioning SQL statement using a salted hash. Keep all output private.
   Paste only the SQL statement into the authenticated psql session and verify COMMIT.
   Save the generated app credentials in a private password manager. Do not share
   them with ChatGPT or put them in Git. Database login password and app login
   password are different.

5. In psql run the disposable smoke test:
       \i D:/Abhoy/tests/database/008_demo_admin_test.sql
   It must finish with ROLLBACK and a success message. If it fails, stop; do not
   enable admin. Use a fresh connection (no temporary tables) and verify that
   original SQL regression suites and reader-isolation checks still pass.
       \q

6. In your existing backend .env add (do not replace existing configuration):
       ADMIN_DEMO_ENABLED=true
       ADMIN_DB_PASSWORD=<separate PostgreSQL role password>
   Use your existing development demo DB_USER, DB_PASSWORD, DATA_MODE=demo,
   DB_NAME=abhoy_dev, ROUTING_MODE=disabled. Never set NODE_ENV=production.
   Keep .env ignored. Use dotenv quoting if the database password needs it.

7. Start backend in its own PowerShell:
       cd D:\Abhoy\backend
       npm.cmd start

8. Build and start frontend in a separate PowerShell:
       cd D:\Abhoy\frontend
       $env:VITE_DIRECTORY_SOURCE = "api"
       $env:VITE_ADMIN_DEMO_ENABLED = "true"
       npm.cmd run build -- --mode pwa-local
       npm.cmd run preview -- --host 127.0.0.1 --port 5173 --strictPort

9. Open http://127.0.0.1:5173/admin/live and sign in with the generated app
   credentials. Open / separately to confirm public UI. Admin login is not linked
   from public navigation.

## Acceptance checklist (required on the actual Windows PostgreSQL environment)

- Default backend configuration: /api/admin/workspace returns 404.
- Local enabled backend: unauthenticated /api/admin/workspace returns 401.
- Sign in with invalid credentials => 401, no session.
- Sign in with approved local account => overview from database.
- Create/edit obviously synthetic hospital and ambulance; original rows remain.
- Approve a demo record; edit is blocked until recheck; no real publication.
- Create draft hotline without a number; review/archive; public hotline stays empty.
- Create synthetic report; pending -> in review -> resolved/rejected; observe audit.
- Sign out then request with prior token => 401. Reload requires login.
- Turn off admin flags and rebuild; public routes and offline recovery remain usable.
- Run older SQL suites against a disposable database when possible, check
  public/demo reader permissions, and review Git diff together before committing.

## Disable / rollback

Unset ADMIN_DEMO_ENABLED or set it to false and restart backend. Remove
VITE_ADMIN_DEMO_ENABLED from the shell and rebuild frontend. The old public
application and preview work without the admin schema. Keep schema and audit
history until an explicit data retention decision; do not drop existing tables.
The package is additive except for a few small routing/startup hooks and docs.
Use Git review and a separate branch; no force push or automatic main merge.
