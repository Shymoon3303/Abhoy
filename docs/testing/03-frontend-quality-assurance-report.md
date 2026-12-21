# ABHOY - Frontend Quality Assurance Report

Date: December 21, 2026
Branch: feature/integration
Implementation checkpoint: c272223
Environment: Local production-build preview
Dataset: Synthetic demonstration records

## Automated and manual testing

| Test | Result |
|---|---|
| Frontend automated tests | 123/123 passed |
| Previously verified backend tests | 102/102 passed |
| Manual accessibility and visual checks | 10/10 passed |
| Production build | Passed |
| Post-code-splitting PWA recovery | Passed |
| Mobile and tablet layout review | Completed |
| Ambulance route visualization | Passed |

Manual test results are developer-confirmed.

## Lighthouse results

| Metric | Baseline | Layout update | Branding update |
|---|---:|---:|---:|
| Performance | 80 | 87 | 92 |
| Accessibility | 100 | 100 | 100 |
| Best Practices | 100 | 100 | 100 |
| SEO | 83 | 66 | 66 |
| CLS | 0.445 | 0 | 0 |
| LCP | 0.9 s | 3.9 s | 3.2 s |

These are local laboratory audit results for the hospital directory.
SEO indexing restrictions are intentional.

## Latest performance metrics

- FCP: 0.9 seconds.
- LCP: 3.2 seconds.
- TBT: 120 milliseconds.
- CLS: 0.
- Speed Index: 0.9 seconds.

## Branding optimization

- Original dimensions: 512 x 511 pixels.
- Optimized dimensions: 160 x 160 pixels.
- Original size: 178796 bytes.
- Optimized size: 31923 bytes.
- File size reduction: 82.15 percent.
- Original artwork preserved.

## Ambulance route demonstration

- Straight-line distance: 8.04 km.
- Road distance: 12.32 km.
- Estimated driving duration: 16.2 minutes.

These are synthetic travel estimates, not ambulance arrival predictions.

## Security and accessibility

- Browser extension-related CSP issues were investigated.
- Security settings were not weakened.
- Valid robots.txt and metadata were verified.
- Demo calling remains disabled.
- Location privacy boundaries remain unchanged.
- All ten manual accessibility and visual checks were developer-confirmed.
- Lighthouse Accessibility 100 does not establish full WCAG compliance.

## Remaining work

- Latest optimized-build PWA browser regression.
- Physical device and cross-browser testing.
- Further LCP improvement.
- Joint team review.
- Secure administrative authentication and authorization.
- Verified real-world provider information.
- Production security and deployment.

## Conclusion

The integrated demonstration prototype has achieved a documented
frontend quality improvement milestone. It remains unsuitable for
operational emergency assistance until production requirements are met.
