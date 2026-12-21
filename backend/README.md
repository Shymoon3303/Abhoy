# Abhoy Backend

Express REST API foundation for the Abhoy emergency assistance platform. Backend checkpoint: `d385500`; integrated application checkpoint: `5fd84b6`, December 21, 2026. Application package version: 0.1.0.

## Prerequisites

Verified local environment: Windows PowerShell 5.1, Node.js v26.15.0, npm 11.21.3 and PostgreSQL 19.0. PostgreSQL must already contain the development database, migrations and restricted roles described in the [project context](../docs/PROJECT_CONTEXT.md). Fresh-machine database provisioning is not yet a verified one-command process.

## Local setup

From the repository root on the reviewed backend branch:

```powershell
cd backend
npm.cmd ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
code .env
```

Set your own restricted account password in `.env`. Never commit or share the file. Do not use `postgres` or the database owner as the application account.

| Setting | Local development value |
|---|---|
| NODE_ENV | development |
| PORT | 5000 |
| DATA_MODE | public (default) or demo |
| DB_HOST | localhost |
| DB_PORT | 5432 |
| DB_NAME | abhoy_dev |
| DB_USER | abhoy_app for public; abhoy_demo_reader for demo |
| DB_PASSWORD | Local secret; required |
| ROUTING_MODE | disabled (default); osrm_demo for authorized local synthetic demonstrations |
| DB_POOL_MAX | 5 (maximum permitted 10) |
| DB_CONNECTION_TIMEOUT_MS | 5000 |
| DB_IDLE_TIMEOUT_MS | 30000 |

Demo mode requires a local database named `abhoy_dev` and is forbidden when NODE_ENV is production. Restart the process after changing mode; use only the matching role and password. Public mode must never fall back to synthetic data.

## Run and verify

```powershell
npm.cmd run db:check
npm.cmd start
```

The server binds to `127.0.0.1:5000` and starts only after database identity verification. In another terminal:

```powershell
Invoke-WebRequest -Uri http://127.0.0.1:5000/ -UseBasicParsing
```

Expected HTTP 200 with the Abhoy API name, version and development status. The root endpoint is not a database readiness endpoint. Stop using Ctrl+C; graceful SIGINT shutdown and pool cleanup have been verified locally.

## Commands

| Command | Purpose |
|---|---|
| npm.cmd start | Start local server |
| npm.cmd run dev | Start watch mode |
| npm.cmd test | Run Vitest and Supertest suite |
| npm.cmd run test:watch | Watch tests |
| npm.cmd run db:check | Verify configured database identity |
| npm.cmd run db:check-demo | Run demo isolation checks in demo mode |
| npm.cmd run db:check-public | Run public isolation checks in public mode |

The demo isolation script expects the current seed dataset (20 hospitals and 10 ambulance providers). The public script reports counts without requiring zero. Both are read-only verification scripts.

## Structure

```text
backend/
├── .env.example
├── package.json
├── package-lock.json
├── src/
│   ├── app.js
│   ├── server.js
│   └── config/
│       ├── env.js
│       └── database.js
├── scripts/
│   ├── check-database.js
│   ├── check-demo-isolation.js
│   └── check-public-isolation.js
└── tests/
    ├── app.test.js
    ├── rate-limit.test.js
    └── env.test.js
```

The implemented backend also contains controllers, repositories, services, validators and routing utilities. Inspect src/ and tests/ for the current complete module inventory.

## API status

| Endpoint | Status |
|---|---|
| GET / | Implemented and tested |
| GET /api/health | Implemented and tested (B10) |
| GET /api/hospitals | Implemented and tested (B11) |
| GET /api/hospitals/:id | Implemented and tested (B11) |
| GET /api/ambulances | Implemented and tested (B12) |
| GET /api/ambulances/:id | Implemented and tested (B12) |
| GET /api/hotlines | Implemented and tested (B13) |
| GET /api/locations | Implemented and tested (B14) |

See the [REST API contract v0.1](../docs/api/01-api-contract.md), reviewed by Member 2; joint approval remains pending. Administrative endpoints and GPS-based discovery are outside the current milestone.

## Security and testing

The development server uses Helmet, explicit localhost frontend CORS origins, a 16 KB JSON body limit, controlled JSON errors and an in-memory rate limiter of 120 requests per IP per minute. CORS is not authentication. PostgreSQL connections use restricted reader roles, validated environment settings, connection and query timeouts, and identity verification.

Latest verified results: 102 automated backend tests passed across ten suites, including 7 distance and 14 routing tests; 7 demo and 9 public isolation checks passed separately. npm audit reported zero vulnerabilities at installation, not a permanent security guarantee.

Production TLS, extended outage and recovery testing, distributed rate limiting as needed, authenticated administrative writes, concurrency hardening and frontend calling enforcement remain pending. No real emergency records are published; demo data must never trigger calls.

## Next task

B15 frontend integration has been implemented and locally tested. Next: joint review, remaining security work and release preparation. Maintain the [development log](../docs/development-log.md) and [project context](../docs/PROJECT_CONTEXT.md) at each checkpoint.

## Route Estimation API

| Endpoint | Status |
|---|---|
| POST /api/routes/estimate | Implemented and tested |

See the [Routing API Contract](../docs/api/02-routing-contract.md).

Local precise-coordinate calculations are supported.
External demo routing requires explicit configuration
and authorization for synthetic area-based routes.

ROUTING_MODE defaults to disabled.

## Opt-in local synthetic administration

The separate demo admin API is disabled unless explicitly enabled. See
[local admin setup and safety boundaries](../docs/admin/01-local-admin-workspace.md).
Do not configure this demo administration role in production.
