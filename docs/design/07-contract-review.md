# ABHOY — Frontend API Contract Review

## 1. Document Information

- Version: 1.0
- Date: 2026-12-11
- Prepared by: Ayman Nehar Siddiqa Sayma
- Role: Member 2 — Frontend Developer and UI/UX Designer
- Frontend Branch: feature/frontend
- Frontend Checkpoint: fce3d9c
- Backend Branch: feature/backend
- Observed Backend Checkpoint: 44fd897
- Reviewed API Contract: Version 0.1
- Status: Frontend review completed; joint approval pending.

## 2. Review Objective

Ensure that frontend development follows the shared REST
API contract while backend development continues
independently.

The frontend will use contract-compatible mock data
until the backend APIs are implemented, tested and
confirmed ready for integration.

## 3. Current Development Status

### Frontend

- React and Vite environment configured.
- Design system documented.
- Branding assets integrated.
- Reusable UI components implemented.
- Public layout and navigation implemented.
- Homepage implemented.
- Basic bilingual support implemented.
- GPS and manual location selection implemented.
- Experimental reverse geocoding added.
- Production build completed successfully.
- Frontend checkpoint committed and pushed.

Full functional, responsive and accessibility
testing remains pending.


### Backend

The database connectivity milestone (B09) has been
completed as reported on December 11, 2026.

Latest observed backend commit: 44fd897.

Completed work includes:

- Secure environment configuration and validation.
- Restricted PostgreSQL reader accounts.
- Database connection pooling.
- Demo and public data isolation.
- Express and PostgreSQL integration.
- Graceful shutdown and connection pool cleanup.

Reported verification results:

- Automated backend tests: 22/22 passed.
- Demo isolation checks: 7/7 passed.
- Public isolation checks: 9/9 passed.
- Integrated Express startup: successful.
- Graceful shutdown: successful.

Current limitations:

- Database health endpoint is not implemented.
- Directory API endpoints are not implemented.
- Database outage and recovery testing is pending.
- Production security hardening is pending.
- Real emergency provider information is unverified.

Next backend milestone:

B10 - Database Health API.

Frontend development will continue using
contract-compatible mock data.
## 4. API Contract Review

The API contract defines seven initial read-only
endpoints.

| Method | Endpoint | Frontend Purpose |
|---|---|---|
| GET | /api/health | Backend readiness |
| GET | /api/hospitals | Hospital directory |
| GET | /api/hospitals/:id | Hospital details |
| GET | /api/ambulances | Ambulance directory |
| GET | /api/ambulances/:id | Ambulance details |
| GET | /api/hotlines | Emergency hotline directory |
| GET | /api/locations | Directory-supported locations |

The contract remains at Version 0.1.

Comparison between commits 6004eaa and 44fd897
shows no functional API contract changes.

## 5. Frontend Data Requirements

The frontend will follow these conventions:

- UUID string identifiers.
- Snake_case JSON field names.
- Bengali and English provider names.
- Numeric or nullable geographic coordinates.
- ISO 8601 UTC timestamps.
- Null values for unknown information.
- Boolean values for demo and calling permissions.
- Standard response envelopes.
- Stable API error codes.

Unknown capabilities must not be represented
as confirmed negative capabilities.

## 6. Response Structure

Successful responses must contain:

- success
- data
- meta

The meta object must contain data_mode.

Paginated directory responses must additionally
contain meta.pagination with:

- page
- limit
- total
- total_pages

Error responses must contain:

- success: false
- error.code
- error.message

The frontend will translate stable error codes
instead of parsing English error messages.

## 7. Search and Filtering

Hospital and ambulance directory pages will support:

- q: Bengali and English name search.
- district: Exact district filtering.
- area: Exact area filtering.
- page: Current page.
- limit: Records per page.
- sort: name_asc or name_desc.

Default values:

- page: 1
- limit: 20
- sort: name_asc

Unsupported parameters will not be sent.

Empty optional filters will be omitted.

## 8. Mock Data Strategy

Contract-compatible synthetic data will be maintained
separately from UI components.

Proposed locations:

- frontend/src/data/mock/
- frontend/src/services/

The mock service layer will reproduce:

- Successful list responses.
- Successful detail responses.
- Search results.
- Area filtering.
- Sorting and pagination.
- Empty results.
- Invalid request errors.
- Missing record errors.
- Simulated service failures.

Mock responses must not be represented as live
backend responses.

## 9. Emergency Safety Requirements

All synthetic provider records must contain:

- is_demo: true
- calling_enabled: false
- public_phone: null
- source_url: null
- last_verified_at: null

Demo records must be clearly labelled.

Calling must remain disabled during development,
including public-mode development responses.

The mock hotline directory will return an empty array
in accordance with the demo-mode API contract.

Any separate UI-only hotline examples must contain
no dialable numbers.

Verification status must not imply:

- Current service availability.
- Hospital capacity.
- Medical suitability.
- Ambulance response time.

The frontend must not invent distances, travel times,
prices or availability information.

## 10. Location Integration Review

The current frontend includes:

- Browser-based geolocation.
- Manual location selection.
- Bengali and English area search.
- Experimental reverse geocoding.

The current manual location dataset represents
development geography, not confirmed service coverage.

The locations endpoint returns only supported
district and area pairs from directory records.

Exact area matching must follow the API contract.

Frontend location state should be shared across
relevant public pages in a later development step.

Precise coordinates must not be displayed unnecessarily,
persisted or logged by default.

Map-based pin selection is planned for the map
integration phase.

## 11. Required Coordination with Member 1

### 11.1 Location Mapping

Confirm how detailed frontend areas will map to
backend-supported district and area values.

For example, Mirpur 10 must not automatically be
treated as an exact match for Mirpur.

### 11.2 Reverse Geocoding

Review and approve the third-party reverse geocoding
provider, consent mechanism and privacy requirements.

Until approval, the current integration remains
experimental and must not be publicly released.

### 11.3 Geographic Discovery

A separate contract is required for:

- GPS-based service discovery.
- Radius filtering.
- Geographic distance.
- Road distance.
- Estimated travel duration.
- Routing errors.

### 11.4 Ambulance Categories

Ambulance category filtering is deferred because
categories are not exposed by the current API contract.

### 11.5 Administrative APIs

Authentication, authorization, record management,
verification and publication require separate
administrative API contracts.

### 11.6 Emergency Calling

Confirm the publication and calling safety policy
before enabling operational emergency actions.

Review the existing static emergency banner
against that policy.

### 11.7 Integration Environment

Confirm the backend base URL, approved CORS origins,
development data and API testing evidence before
connecting live HTTP requests.

## 12. Service Layer Architecture

The frontend will use a common service interface.

During development:

React Components
    -> Directory Service
    -> Mock Data

After API readiness is confirmed:

React Components
    -> Directory Service
    -> HTTP API
    -> Backend

This approach minimizes changes to UI components
during backend integration.

## 13. Frontend Implementation Order

1. Contract-compatible mock datasets.
2. Reusable directory service layer.
3. Hospital discovery page.
4. Hospital details page.
5. Ambulance discovery page.
6. Ambulance details page.
7. Emergency hotline directory.
8. Shared location context.
9. Interactive map interface.
10. Administrative UI.
11. Live API integration.
12. Accessibility and system testing.

## 14. Integration Acceptance Checklist

- [x] API contract v0.1 reviewed.
- [x] Contract changes checked.
- [x] Existing frontend checkpoint committed.
- [x] Frontend production build passed.
- [x] Latest project context reconciled.
- [x] Latest backend development log reviewed.
- [x] Relevant sections of latest project context reconciled.
- [ ] Joint contract approval completed.
- [ ] Mock datasets implemented.
- [ ] Mock service layer tested.
- [ ] Backend API readiness confirmed.
- [ ] HTTP integration tested.
- [ ] Emergency safety requirements validated.


## 15. Conclusion

Frontend development can proceed independently
using the existing API contract and synthetic data.

The existing design system, branding, modular
architecture and emergency safety requirements
will remain unchanged.

Live backend integration and operational emergency
functionality require separately verified readiness
and joint approval.
## 16. Review Decision

API Contract v0.1 is suitable for continuing
frontend development using contract-compatible
mock data.

Frontend review is complete, subject to joint
approval and resolution of the coordination
items identified in Section 11.

The frontend checkpoint fce3d9c has been
successfully built, committed and pushed.

The latest observed backend checkpoint is 44fd897.
Database connectivity has been implemented and
tested, as reported in the development log.

Live API integration remains pending.

Shared project documentation updates must be
coordinated with Member 1.