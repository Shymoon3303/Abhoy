# ABHOY — REST API Contract

**Version:** 0.1 | **Date:** 2026-12-10 | **Status:** Draft for team review
**Owner:** Member 1 — Backend Development | **Reviewer:** Member 2 — Frontend Development

## 1. Purpose

Define the shared React–Express interface using the existing PostgreSQL directory views. This is a proposed contract, not an implemented API.

## 2. Development environment

| Component | Proposed configuration |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| API base URL | http://localhost:5000/api |
| Database | PostgreSQL, abhoy_dev, port 5432 |
| Format | JSON, UTF-8 |

Bind development services to loopback by default. Each teammate's localhost refers to their own machine. Production requires HTTPS and separately approved infrastructure.

## 3. Data access and safety

- Server configuration selects exactly one mode: `demo` or `public`. Requests cannot select modes, roles, schemas or tables.
- Demo mode uses `abhoy_demo_reader` and only `demo.hospital_directory` and `demo.ambulance_directory`. It must be disabled in production.
- Public mode uses `abhoy_app` and only `public.public_hospital_directory`, `public.public_ambulance_directory`, and `public.public_hotline_directory`.
- Never use the database owner or superuser as the application account. No direct base-table access or write grants in this milestone.
- Demo records always have `is_demo: true`, `calling_enabled: false`, `public_phone: null`, `source_url: null`, and `last_verified_at: null`.
- Public provider views contain only published, verified, non-demo records. Public hotline views contain published, verified records; the hotline schema lacks a demo flag, so synthetic hotlines must never be inserted there.
- Calling remains disabled in both modes during development. Operational calling requires a separately reviewed safety and publication policy.
- Demo responses must not enter the operational offline cache. No precise user GPS logging or persistence by default.

## 4. Endpoint summary

All initial endpoints are read-only and require no user account.

| ID | Method | Endpoint | Purpose |
|---|---|---|---|
| API-01 | GET | /api/health | Backend and database readiness |
| API-02 | GET | /api/hospitals | Hospital list |
| API-03 | GET | /api/hospitals/:id | Hospital details |
| API-04 | GET | /api/ambulances | Ambulance list |
| API-05 | GET | /api/ambulances/:id | Ambulance details |
| API-06 | GET | /api/hotlines | Hotline list |
| API-07 | GET | /api/locations | Directory-supported areas |

## 5. Response envelope

Successful response: HTTP 200, JSON with `success`, `data`, and `meta`. The `meta.data_mode` value is always `demo` or `public`.

```json
{
  "success": true,
  "data": [],
  "meta": { "data_mode": "demo" }
}
```

An empty directory returns HTTP 200 and an empty array, not an error. Detail and health endpoints return objects instead of arrays.

## 6. Health endpoint

`GET /api/health` checks backend availability and required database connectivity.

```json
{
  "success": true,
  "data": { "status": "ok", "database": "connected" },
  "meta": { "data_mode": "demo" }
}
```

Return HTTP 503 when the required database connection is unavailable. Do not disclose internal paths, connection strings or stack traces. Reject unsupported query parameters with HTTP 400. Health responses include Cache-Control: no-store.

## 7. Hospital list

`GET /api/hospitals` supports the shared query parameters in Section 15.

Example: `GET /api/hospitals?area=Dhanmondi&page=1&limit=20`

Illustrative fixture (not actual operational data):

```json
{
  "success": true,
  "data": [
    {
      "id": "00000000-0000-4000-8000-000000000001",
      "name_bn": "ডেমো হাসপাতাল",
      "name_en": "Demo Hospital",
      "address": "Synthetic address",
      "district": "Dhaka",
      "area": "Dhanmondi",
      "latitude": 23.75,
      "longitude": 90.38,
      "hospital_type": "Demo facility",
      "emergency_department": null,
      "ambulance_service": null,
      "public_phone": null,
      "verification_status": "PENDING_VERIFICATION",
      "last_verified_at": null,
      "source_url": null,
      "is_demo": true,
      "calling_enabled": false
    }
  ],
  "meta": {
    "data_mode": "demo",
    "pagination": { "page": 1, "limit": 20, "total": 1, "total_pages": 1 }
  }
}
```

## 8. Hospital details

`GET /api/hospitals/:id` returns one hospital object in `data` with the same fields as Section 7. The identifier must be a UUID. Invalid UUID: 400. Record absent from the configured directory: 404. No fallback to protected tables.

## 9. Ambulance list

`GET /api/ambulances` supports the shared query parameters in Section 15.

```json
{
  "success": true,
  "data": [
    {
      "id": "00000000-0000-4000-8000-000000000002",
      "name_bn": "ডেমো অ্যাম্বুলেন্স",
      "name_en": "Demo Ambulance",
      "address": "Synthetic address",
      "district": "Dhaka",
      "area": "Mirpur",
      "latitude": 23.80,
      "longitude": 90.36,
      "service_area": "Synthetic service area",
      "service_capabilities": null,
      "public_phone": null,
      "verification_status": "PENDING_VERIFICATION",
      "last_verified_at": null,
      "source_url": null,
      "is_demo": true,
      "calling_enabled": false
    }
  ],
  "meta": {
    "data_mode": "demo",
    "pagination": { "page": 1, "limit": 20, "total": 1, "total_pages": 1 }
  }
}
```

Ambulance categories are not exposed by the current views. Category filtering and live availability are deferred.

## 10. Ambulance details

`GET /api/ambulances/:id` returns one ambulance object using Section 9 fields. UUID validation and error handling follow Section 8.

## 11. Emergency hotline directory

`GET /api/hotlines` returns an array of records with these fields in public mode:

| Field | Type |
|---|---|
| id | UUID string |
| name_bn | string |
| name_en | string |
| phone_number | string |
| verification_status | string |
| last_verified_at | ISO 8601 datetime |
| source_url | string |
| is_demo | boolean |
| calling_enabled | boolean |

Map `service_name_bn` and `service_name_en` to `name_bn` and `name_en`. Public hotline `is_demo: false` is a derived API value, not a database column. Demo mode returns an empty array without querying the public hotline view.

```json
{
  "success": true,
  "data": [],
  "meta": { "data_mode": "demo" }
}
```

Frontend-only hotline fixtures must have no dialable numbers and calling disabled. Official hotline information must be verified before publication.

## 12. Supported locations

`GET /api/locations` returns distinct district/area pairs from the hospital and ambulance views permitted in the configured mode, sorted by district and area.

```json
{
  "success": true,
  "data": [
    { "district": "Dhaka", "area": "Dhanmondi" },
    { "district": "Dhaka", "area": "Mirpur" }
  ],
  "meta": { "data_mode": "demo" }
}
```

These are directory-supported areas, not a complete administrative geography. An empty directory yields an empty location list. Do not grant direct access to the locations base table.

## 13. Data types and mapping

- Map `provider_id` or `hotline_id` to string `id`.
- Use snake_case JSON keys. Include defined keys consistently.
- Convert PostgreSQL numeric coordinates to JSON numbers; preserve nulls.
- Use ISO 8601 UTC datetime strings or null where unknown.
- Nullable provider text and capability booleans remain null when unknown; do not substitute false for unknown capabilities.
- Provider `name_en`, `district`, `area`, `verification_status` are strings; `name_bn` may be null. `address`, `public_phone`, `source_url`, `hospital_type`, `service_area`, `service_capabilities` may be null.
- `is_demo` and `calling_enabled` are booleans. Derive public provider `is_demo: false` from the view's predicate.
- Demo-only missing phone, source and date fields are null.
- Clients must not infer call permission from verification status or presence of a phone number.

## 14. Verification status

| Status | Meaning |
|---|---|
| VERIFIED | Information verification recorded |
| PENDING_VERIFICATION | Awaiting verification |
| NEEDS_REVERIFICATION | Requires another review |

Verification does not establish live availability, hospital capacity, medical suitability or emergency response times. Public views expose only published verified information; freshness rules remain pending.

## 15. Search, filtering, pagination and sorting

Applies to hospital and ambulance list endpoints only.

| Parameter | Rule |
|---|---|
| q | Optional literal substring search across Bengali and English names, case-insensitive where applicable; maximum 100 characters |
| district | Optional case-insensitive exact match; maximum 100 characters |
| area | Optional case-insensitive exact match; maximum 100 characters |
| page | Positive integer; default 1; proposed maximum 10000 |
| limit | Integer 1–100; default 20 |
| sort | name_asc (default) or name_desc |

Trim string input, reject empty supplied filters, duplicate parameters, unsupported parameters and invalid values with HTTP 400. Escape SQL wildcard characters for literal substring search. Combine supplied filters with AND. Sort by English name with UUID ascending as stable tie-breaker. Use parameterized SQL and an allowlist for sort clauses.

`meta.pagination` contains `page`, `limit`, `total`, and `total_pages`. `total` counts filtered records before pagination. `total_pages` is zero if total is zero. A valid page beyond the result set returns an empty array. Hotlines, locations, health and detail endpoints do not support these query parameters.

## 16. Error response format

```json
{
  "success": false,
  "error": { "code": "INVALID_REQUEST", "message": "Invalid query parameter." }
}
```

| HTTP status | Code |
|---|---|
| 400 | INVALID_REQUEST |
| 401 | UNAUTHENTICATED |
| 403 | FORBIDDEN |
| 404 | NOT_FOUND |
| 429 | RATE_LIMITED |
| 500 | INTERNAL_ERROR |
| 503 | SERVICE_UNAVAILABLE |

401 and 403 are reserved for future protected endpoints. Frontend translations should use stable error codes, not parse English messages. Database connectivity failure returns controlled 503; unexpected internal failures return controlled 500.

## 17. Security and request validation

Validate UUIDs and query parameters; use parameterized queries and fixed view identifiers. Configure explicit allowed frontend CORS origins, secure headers and rate limiting. Do not expose SQL errors or credentials. Do not log sensitive request data. All initial endpoints are read-only. Keep production secrets outside Git; frontend must never connect directly to PostgreSQL.

## 18. Location and routing roadmap

GPS input, geographic radius filtering, straight-line distance, road distance, travel duration and routing failure handling require a later contract. Road travel duration is not an ambulance response-time prediction. Do not fabricate estimates if routing fails.

## 19. Administrative API roadmap

Future endpoints include `POST /api/admin/login`, `POST /api/admin/logout`, protected provider management, verification, publication, reports and audit history. Authentication and authorization require a separate contract. Resolve known transient verification-state manipulation and concurrency issues before enabling administrative writes. No administrative write access is granted by this draft.

## 20. Frontend integration guidelines

Member 2 can prepare mock service modules following this draft, subject to joint review. Support loading, empty, error, offline, null information, bilingual names, verification labels, visible demo labels and disabled calls. Configure the frontend API base URL through development environment settings. A shared integration environment must be separately approved; do not expose local database credentials or ports to the internet.

## 21. Acceptance criteria

- Correct response envelopes, mappings, UTF-8 Bengali text and nullable fields.
- Demo/public isolation and disabled demo calling.
- Valid search, filtering, sorting, pagination and detail results.
- Controlled invalid-input, missing-record and database-failure responses.
- Protected tables remain inaccessible to application readers.
- Automated backend integration tests pass.
- Member 2 reviews and agrees to the contract before dependent data models are finalized.

## 22. Verified prerequisites and current status

As of December 10, 2026: nine migrations, five directory views with 63 exposed columns in total, 20 demo hospitals, 10 demo ambulance providers, and zero published public directory records were confirmed. Backend application and all proposed endpoints remain unimplemented. Earlier database regression testing passed 58 cases before formatting cleanup. Runtime API tests were pending at that checkpoint.

As of December 20, 2026: GET /api/health is implemented. All 29 automated backend tests passed, including seven health API tests. Live demo-mode database outage and recovery tests passed. Hospital list and detail endpoints are implemented and tested. All 55 automated backend tests passed. Public-mode hospital isolation and live demo-mode outage recovery were verified. Ambulance list and detail endpoints are implemented and tested. All 69 automated backend tests passed. Public ambulance isolation and live demo-mode outage recovery passed. Hotline and supported location endpoints are implemented and tested. All seven initial REST endpoints are implemented. All 81 automated backend tests and eight complete public integration checks passed. Frontend integration and Member 2 contract review remain pending.

## 23. Next milestone

Review this contract jointly. Continue with frontend-backend integration under B15. Record approved contract changes in version control. No operational emergency publication is authorized by this document.
