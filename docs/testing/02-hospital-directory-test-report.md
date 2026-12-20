# ABHOY - Hospital Directory API Test Report

- Date: December 20, 2026
- Milestone: B11
- Tester: Md. Tayamul Islam Shymoon

## Automated Testing

| Test category | Passed | Failed |
|---|---:|---:|
| Previous backend tests | 29 | 0 |
| Directory validation | 12 | 0 |
| Hospital API | 14 | 0 |
| Total | 55 | 0 |

## Live Integration Results

| Verification | Result |
|---|---|
| Hospital repository checks | 8/8 passed |
| Public hospital integration | 6/6 passed |
| Hospital list and details | HTTP 200 |
| Invalid pagination | HTTP 400 |
| Missing hospital | HTTP 404 |
| Hospital list during outage | HTTP 503 |
| Hospital details during outage | HTTP 503 |
| Hospital list after recovery | HTTP 200 |
| Hospital details after recovery | HTTP 200 |

## Safety Verification

- All 20 demo hospital records remain synthetic.
- Demo calling remains disabled.
- Published public hospital count remains zero.
- Public database role cannot access the demo directory.
- Request-based data mode switching is rejected.
- Internal database error details are not disclosed in tested responses.

## Limitations

Live public-mode verification used an empty directory.
Non-empty public mapping was verified using test fixtures.
Live outage testing used the demo environment.
Frontend integration and production deployment remain pending.

## Conclusion

The hospital directory API passed the required development
verification scenarios. Continue with B12 - Ambulance
Directory API.
