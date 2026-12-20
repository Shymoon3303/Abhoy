# Abhoy - Full-stack Integration Test Report

- Date: December 21, 2026
- Branch: feature/integration
- Implementation checkpoint: 5fd84b6
- Environment: Local Windows development and production-build preview
- Dataset: Synthetic demonstration records only

## Test results

| Test category | Result |
|---|---|
| Historical database regression | 58/58 passed |
| Backend automated tests | 102/102 passed |
| Frontend baseline tests | 99/99 passed |
| Integrated frontend automated tests | 123/123 passed |
| Initial live HTTP integration | 7/7 passed |
| Complete live integration | 12/12 passed |
| Backend process outage verification | 3/3 passed |
| Hospital road route browser review | Passed |
| Service Worker activation | Verified |
| Offline fallback and online recovery | User-confirmed |
| Post-optimization hospital page | User-confirmed after backend restart |
| Production build | Passed |

The initial and integrated frontend tests overlap. The application automated test total is 225, not the sum of all rows.

## Live dataset verification

- 20 synthetic hospitals.
- 10 synthetic ambulance providers.
- 10 supported directory areas.
- Zero published real directory records.
- Zero callable synthetic provider records.
- Public/demo database isolation verified separately.

## Routing demonstration

The browser successfully visualized a road route between synthetic representative locations.

- Straight-line distance: 7.41 km.
- Road distance: 10.70 km.
- Estimated driving duration: 15.2 minutes.

These values are demonstration results, not ambulance response-time predictions.

## Failure and privacy checks

- API failures return controlled unavailable responses.
- No automatic fallback to mock records in API mode.
- Unsupported origins produce a controlled error.
- Precise GPS coordinates are not sent to external OSRM.
- External demo routing was disabled following verification.
- No cached API responses or precise GPS data in the PWA.

## Performance measurements

| Metric | Before | After |
|---|---:|---:|
| Entry JavaScript chunk | 519.58 kB | 284.04 kB |

Reduction: approximately 45.33 percent.

The measurement concerns the entry chunk only. Total route download size, real-user loading time and low-end device performance were not measured.

## Outstanding verification

- Repeat PWA offline recovery after code splitting.
- Complete ambulance road routing browser review.
- Cross-device, accessibility and full Linux deployment testing.
- Joint team approval.
- Administrative authentication and authorization.
- Production security and real data verification.

## Conclusion

The integrated local demonstration prototype passes the recorded tests. It is not an operational emergency assistance service and must not be relied upon during an actual emergency.
