# ABHOY - Initial REST API Test Report

- Date: December 20, 2026
- Milestone: B13 and B14
- Tester: Md. Tayamul Islam Shymoon

## Endpoint Coverage

| Endpoint | Status |
|---|---|
| GET /api/health | Verified |
| GET /api/hospitals | Verified |
| GET /api/hospitals/:id | Verified |
| GET /api/ambulances | Verified |
| GET /api/ambulances/:id | Verified |
| GET /api/hotlines | Verified |
| GET /api/locations | Verified |

## Test Summary

| Category | Result |
|---|---|
| Automated backend tests | 81/81 passed |
| Automated test suites | 8 passed |
| Hotline and locations tests | 12/12 passed |
| Complete public integration | 8/8 passed |
| Demo supported locations | 10 distinct areas |
| Demo hotline records | 0 |
| Locations during outage | HTTP 503 |
| Demo hotline during outage | HTTP 200, empty array |
| Locations after recovery | HTTP 200 |

## Safety Verification

- Restricted database roles retained.
- Demo data remains isolated from public directories.
- All development calling remains disabled.
- No synthetic hotline numbers published.
- Public directory currently contains no published records.
- Unsupported query parameters rejected.

## Limitations

Non-empty public directory mapping was tested with fixtures.
Public hotline outage behavior was tested using mocks.
Live outage tests used demo mode.
The platform is an academic prototype, not an operational
emergency dispatch service.

## Next Milestone

B15 - Frontend and Backend Integration.
