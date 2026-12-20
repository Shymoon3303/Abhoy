# ABHOY - Ambulance Directory API Test Report

- Date: December 20, 2026
- Milestone: B12
- Tester: Md. Tayamul Islam Shymoon

## Verification Summary

| Scenario | Result |
|---|---|
| Total automated backend tests | 69/69 passed |
| Ambulance API tests | 14/14 passed |
| Demo ambulance directory | 10 records |
| Public ambulance integration | 5/5 passed |
| Ambulance list and details | HTTP 200 |
| Invalid query or identifier | HTTP 400 |
| Database outage | HTTP 503 |
| Database recovery | HTTP 200 |

## Safety

Demo calling remains disabled.
No real ambulance providers are published.
Public readers cannot access synthetic ambulance records.
Request-based data mode switching is rejected.
Controlled error responses protect internal details.

## Limitations

Live public verification used an empty directory.
Non-empty public mapping was tested using fixtures.
Live outage testing used demo mode.
Operational dispatch, booking and availability are not implemented.

## Next Milestone

B13 and B14 - Hotline and Supported Locations APIs.
