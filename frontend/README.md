# Abhoy Frontend

Responsive Bengali and English interface for the Abhoy emergency assistance platform.

**Status:** Integrated local demonstration prototype, December 21, 2026.

## Technology

- React and Vite
- React Router
- Custom CSS and Lucide React
- Leaflet and OpenStreetMap
- Custom Service Worker and Web App Manifest
- Node.js built-in test runner

## Implemented features

- Responsive bilingual homepage and public navigation
- Consent-based GPS detection and manual area selection
- Map preview and user-selected map pins
- Hospital and ambulance directories with search, filters and pagination
- Provider detail pages and verification information
- Mock and local HTTP API data sources
- Distance estimates and opt-in synthetic road routes
- Development-only administrative workspace previews
- Static offline fallback and automatic online recovery
- Route-based lazy loading

## Prerequisites

Install Node.js and npm. The verified environment uses Node.js v26.15.0 and npm 11.21.3.

API mode additionally requires a provisioned development PostgreSQL database and a running Abhoy backend.

See [Backend setup](../backend/README.md).

## Installation

From the frontend directory:

```powershell
npm.cmd ci
```

## Mock development mode

```powershell
$env:VITE_DIRECTORY_SOURCE = "mock"
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Mock mode supports independent frontend development using synthetic fixtures.

## Integrated API mode

Start the backend separately using DATA_MODE=demo and the restricted abhoy_demo_reader database account.

The default routing configuration is disabled.

```powershell
$env:VITE_DIRECTORY_SOURCE = "api"
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Frontend address: http://127.0.0.1:5173/

Local API address: http://127.0.0.1:5000/api

The HTTP adapter currently accepts demo responses only. There is no automatic mock fallback when the API fails.

Do not expose this local configuration as an operational public emergency platform.

## Production-build PWA preview

```powershell
$env:VITE_DIRECTORY_SOURCE = "api"
npm.cmd run build -- --mode pwa-local
npm.cmd run preview -- --host 127.0.0.1 --port 5173 --strictPort
```

Stop the development server before starting preview on the same port.

The custom Service Worker registers in a production build on a compatible secure origin.

The offline implementation caches reviewed static recovery assets only. It does not cache private locations, live API responses, user credentials or map tiles.

## Routing

GPS and selected map coordinates are used for local straight-line distance calculations.

Road routing through OSRM is available only for supported synthetic area origins when the backend explicitly enables osrm_demo and the user authorizes the request.

Precise user GPS coordinates are never sent to the external OSRM demo server.

Estimated driving time is not an ambulance arrival prediction.

## Testing

```powershell
node --test tests/*.test.mjs
npm.cmd run build -- --mode pwa-local
```

Latest verified frontend result: 123 passed, 0 failed.

Route-based code splitting reduced the measured entry JavaScript chunk from 519.58 kB to 284.04 kB. Other modules remain in separate chunks.

## Documentation

- [Master project context](../docs/PROJECT_CONTEXT.md)
- [Directory API contract](../docs/api/01-api-contract.md)
- [Routing API contract](../docs/api/02-routing-contract.md)
- [Full-stack integration report](../docs/testing/02-full-stack-integration-report.md)

## Limitations

This is a local academic and portfolio prototype.

No verified real provider records are published. Calling, booking, dispatch, live tracking and authenticated administrative writes are not enabled.

The PWA does not provide an offline provider directory or offline maps.

Production deployment, accessibility auditing, cross-device verification and security review remain outstanding.

## Frontend quality improvement milestone

- Date: December 21, 2026.
- Implementation checkpoint: c272223.
- Automated tests: 123 passed, 0 failed.
- Manual accessibility and visual checks: 10/10 passed.
- Production build: passed.
- Lighthouse Performance: 92.
- Accessibility: 100.
- Best Practices: 100.
- SEO: 66 with intentional indexing restrictions.
- Latest CLS: 0.
- Latest LCP: 3.2 seconds.
- Optimized branding asset size: 31923 bytes.
- Branding asset reduction: 82.15 percent.
- Original artwork preserved.

See the [Frontend Quality Assurance Report](../docs/testing/03-frontend-quality-assurance-report.md).

These local results do not establish full accessibility compliance
or production readiness.

## Authenticated local demonstration

The opt-in /admin/live workspace uses the local synthetic admin API.
Set VITE_ADMIN_DEMO_ENABLED=true only after completing the documented database
and API setup. The historical /admin design preview is unchanged.
See [local admin setup](../docs/admin/01-local-admin-workspace.md).
